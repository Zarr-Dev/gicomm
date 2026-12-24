const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024;
const MAX_ENTRY_BYTES = 16 * 1024 * 1024;
const decoder = new TextDecoder("utf-8");

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[character]));
}

function getZipDirectory(view) {
  const lowerBound = Math.max(0, view.byteLength - 22 - 65535);
  for (let offset = view.byteLength - 22; offset >= lowerBound; offset -= 1) {
    if (view.getUint32(offset, true) === 0x06054b50) return offset;
  }
  throw new Error("This e-book does not contain a readable ZIP directory.");
}

async function inflateRaw(bytes) {
  if (typeof DecompressionStream !== "function") {
    throw new Error("This browser does not support the built-in EPUB reader.");
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function normalizeArchivePath(value) {
  const parts = [];
  for (const rawPart of String(value || "").replace(/\\/g, "/").split("/")) {
    if (!rawPart || rawPart === ".") continue;
    let part;
    try { part = decodeURIComponent(rawPart); }
    catch { part = rawPart; }
    if (part === "..") {
      if (!parts.length) throw new Error("The e-book contains an invalid file path.");
      parts.pop();
    } else {
      parts.push(part);
    }
  }
  return parts.join("/");
}

function resolveArchivePath(baseDirectory, href) {
  const raw = String(href || "").split("#")[0].split("?")[0];
  if (!raw || /^(?:https?:|data:|javascript:)/i.test(raw)) {
    throw new Error("The e-book references an unsupported external chapter.");
  }
  const base = String(baseDirectory || "");
  return normalizeArchivePath((base ? base + "/" : "") + raw.replace(/^\/+/, ""));
}

async function readZipEntries(buffer) {
  const view = new DataView(buffer);
  const eocd = getZipDirectory(view);
  const entryCount = view.getUint16(eocd + 10, true);
  const centralSize = view.getUint32(eocd + 12, true);
  const centralOffset = view.getUint32(eocd + 16, true);
  if (entryCount > 10000 || centralSize > buffer.byteLength || centralOffset + centralSize > buffer.byteLength) {
    throw new Error("The e-book archive has an invalid file directory.");
  }

  const entries = new Map();
  let totalExtractedBytes = 0;
  let offset = centralOffset;
  for (let index = 0; index < entryCount; index += 1) {
    if (offset + 46 > buffer.byteLength || view.getUint32(offset, true) !== 0x02014b50) {
      throw new Error("The e-book archive directory is incomplete.");
    }
    const flags = view.getUint16(offset + 8, true);
    const method = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const uncompressedSize = view.getUint32(offset + 24, true);
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const localOffset = view.getUint32(offset + 42, true);
    const nameStart = offset + 46;
    const name = decoder.decode(new Uint8Array(buffer, nameStart, nameLength));
    offset = nameStart + nameLength + extraLength + commentLength;

    if (!name || name.endsWith("/")) continue;
    const archivePath = normalizeArchivePath(name);
    // EPUB text preview only needs its container, package and XHTML chapter entries.
    // Skip images, fonts, audio and stylesheets so a large archive cannot inflate
    // unnecessary media assets into memory.
    if (!/^(?:META-INF\/container\.xml|.+\.(?:xml|opf|xhtml|html))$/i.test(archivePath)) continue;
    if ((flags & 1) !== 0) throw new Error("Password-protected EPUB files are not supported.");
    if (compressedSize === 0xffffffff || uncompressedSize === 0xffffffff || localOffset === 0xffffffff) {
      throw new Error("This EPUB uses an unsupported ZIP64 archive.");
    }
    if (uncompressedSize > MAX_ENTRY_BYTES || compressedSize > buffer.byteLength) {
      throw new Error("A chapter in this e-book is too large to preview safely.");
    }
    if (localOffset + 30 > buffer.byteLength || view.getUint32(localOffset, true) !== 0x04034b50) {
      throw new Error("The e-book contains a damaged chapter entry.");
    }
    const localNameLength = view.getUint16(localOffset + 26, true);
    const localExtraLength = view.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + localNameLength + localExtraLength;
    if (dataStart + compressedSize > buffer.byteLength) throw new Error("An e-book chapter is incomplete.");
    const compressed = new Uint8Array(buffer, dataStart, compressedSize);
    let bytes;
    if (method === 0) bytes = compressed.slice();
    else if (method === 8) bytes = await inflateRaw(compressed);
    else continue;
    if (bytes.byteLength > MAX_ENTRY_BYTES) throw new Error("A chapter expands beyond the safe preview limit.");
    totalExtractedBytes += bytes.byteLength;
    if (totalExtractedBytes > 24 * 1024 * 1024) {
      throw new Error("This e-book expands beyond the safe text preview limit.");
    }
    entries.set(archivePath, decoder.decode(bytes));
  }
  return entries;
}

function getElements(node, name) {
  return Array.from(node.getElementsByTagNameNS("*", name));
}

function parseXML(source, label) {
  const document = new DOMParser().parseFromString(source, "application/xml");
  if (document.getElementsByTagName("parsererror").length) {
    throw new Error("The e-book " + label + " could not be parsed.");
  }
  return document;
}

const ALLOWED_TAGS = new Set([
  "p","h1","h2","h3","h4","h5","h6","strong","b","em","i","u","s",
  "sub","sup","code","pre","blockquote","ul","ol","li","table",
  "thead","tbody","tfoot","tr","td","th","hr","br","section","div"
]);
const IGNORED_TAGS = new Set([
  "script","style","iframe","object","embed","svg","math","form","button",
  "textarea","input","select","audio","video","canvas","noscript"
]);

function sanitizeXHTMLNode(node) {
  if (node.nodeType === 3) return escapeHTML(node.nodeValue || "");
  if (node.nodeType !== 1) return "";
  const name = String(node.localName || node.nodeName || "").toLowerCase();
  if (IGNORED_TAGS.has(name)) return "";
  if (name === "img") {
    const alt = String(node.getAttribute("alt") || "").trim();
    return alt ? '<span class="library-epub-image-note">[' + escapeHTML(alt) + "]</span>" : "";
  }
  const children = Array.from(node.childNodes).map(sanitizeXHTMLNode).join("");
  if (!ALLOWED_TAGS.has(name)) return children;
  if (name === "td" || name === "th") {
    const span = Math.min(8, Math.max(1, Number(node.getAttribute("colspan")) || 1));
    return "<" + name + (span > 1 ? ' colspan="' + span + '"' : "") + ">" + children + "</" + name + ">";
  }
  return "<" + name + ">" + children + "</" + name + ">";
}

export async function renderEpubDocument(signedUrl) {
  const response = await fetch(signedUrl, { cache: "no-store", credentials: "omit" });
  if (!response.ok) throw new Error("Gicomm could not retrieve this private EPUB file.");
  const declaredSize = Number(response.headers.get("content-length") || 0);
  if (declaredSize > MAX_DOCUMENT_BYTES) throw new Error("This EPUB is too large for the in-page reader.");
  const buffer = await response.arrayBuffer();
  if (buffer.byteLength > MAX_DOCUMENT_BYTES) throw new Error("This EPUB is too large for the in-page reader.");

  const entries = await readZipEntries(buffer);
  const containerText = entries.get("META-INF/container.xml");
  if (!containerText) throw new Error("This EPUB is missing its container information.");
  const container = parseXML(containerText, "container");
  const rootfile = getElements(container, "rootfile")[0];
  const packagePath = normalizeArchivePath(rootfile?.getAttribute("full-path") || "");
  if (!packagePath) throw new Error("This EPUB does not identify its book package.");
  const packageText = entries.get(packagePath);
  if (!packageText) throw new Error("The EPUB book package could not be found.");

  const packageXML = parseXML(packageText, "book package");
  const packageDirectory = packagePath.includes("/") ? packagePath.slice(0, packagePath.lastIndexOf("/")) : "";
  const titleNode = getElements(packageXML, "title")[0];
  const bookTitle = String(titleNode?.textContent || "E-book").trim();
  const manifest = new Map();
  for (const item of getElements(packageXML, "item")) {
    const id = String(item.getAttribute("id") || "");
    const href = String(item.getAttribute("href") || "");
    const mediaType = String(item.getAttribute("media-type") || "").toLowerCase();
    if (!id || !href) continue;
    if (!["application/xhtml+xml", "text/html"].includes(mediaType)) continue;
    manifest.set(id, resolveArchivePath(packageDirectory, href));
  }

  const spine = getElements(packageXML, "itemref");
  if (!spine.length) throw new Error("This EPUB does not contain a readable chapter order.");
  const chapters = [];
  for (let index = 0; index < spine.length; index += 1) {
    const id = String(spine[index].getAttribute("idref") || "");
    const chapterPath = manifest.get(id);
    if (!chapterPath) continue;
    const chapterText = entries.get(chapterPath);
    if (!chapterText) continue;
    const chapterXML = parseXML(chapterText, "chapter");
    const body = getElements(chapterXML, "body")[0] || chapterXML.documentElement;
    const content = Array.from(body.childNodes).map(sanitizeXHTMLNode).join("").trim();
    if (content) chapters.push('<section class="library-epub-chapter"><h3>Chapter ' + (chapters.length + 1) + "</h3>" + content + "</section>");
  }
  if (!chapters.length) throw new Error("No readable chapter text was found in this EPUB.");
  return '<article class="library-epub-book"><header><h2>' + escapeHTML(bookTitle) +
    "</h2></header>" + chapters.join("") + "</article>";
}

function parseCSV(text, delimiter) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const input = String(text || "").replace(/^\uFEFF/, "");
  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    if (char === '"' && quoted && input[index + 1] === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === delimiter && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && input[index + 1] === "\n") index += 1;
      row.push(cell);
      if (row.some((value) => value.length)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  row.push(cell);
  if (row.some((value) => value.length)) rows.push(row);
  return rows.slice(0, 2000).map((items) => items.slice(0, 40));
}

export async function renderTextDocument(signedUrl, options = {}) {
  const maxBytes = 10 * 1024 * 1024;
  if (Number(options.fileSize || 0) > maxBytes) throw new Error("This text file is too large for the in-page reader.");
  const response = await fetch(signedUrl, { cache: "no-store", credentials: "omit" });
  if (!response.ok) throw new Error("Gicomm could not retrieve this private text file.");
  const declaredSize = Number(response.headers.get("content-length") || options.fileSize || 0);
  if (declaredSize > maxBytes) throw new Error("This text file is too large for the in-page reader.");
  const text = await response.text();
  if (new Blob([text]).size > maxBytes) throw new Error("This text file is too large for the in-page reader.");

  const extension = String(options.fileName || "").split(".").pop().toLowerCase();
  if (extension === "csv") {
    const firstLine = text.split(/\r?\n/, 1)[0] || "";
    const delimiter = [",", ";", "\t"].sort((left, right) => firstLine.split(right).length - firstLine.split(left).length)[0];
    const rows = parseCSV(text, delimiter);
    if (!rows.length) throw new Error("No rows were found in this CSV file.");
    const header = rows[0];
    const body = rows.slice(1).map((row) => "<tr>" + header.map((_, index) => "<td>" + escapeHTML(row[index] || "") + "</td>").join("") + "</tr>").join("");
    return '<div class="library-csv-wrap"><table class="library-csv-table"><thead><tr>' +
      header.map((cell) => "<th>" + escapeHTML(cell) + "</th>").join("") +
      "</tr></thead><tbody>" + body + "</tbody></table></div>";
  }
  return '<pre class="library-plain-text">' + escapeHTML(text) + "</pre>";
}
