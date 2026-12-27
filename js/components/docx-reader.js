const WORD_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const MAX_PREVIEW_BYTES = 20 * 1024 * 1024;
const MAX_XML_BYTES = 32 * 1024 * 1024;

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[character]));
}

function findEndOfCentralDirectory(view) {
  const minimum = Math.max(0, view.byteLength - 22 - 65535);
  for (let offset = view.byteLength - 22; offset >= minimum; offset -= 1) {
    if (view.getUint32(offset, true) === 0x06054b50) return offset;
  }
  throw new Error("This Word file does not contain a readable ZIP directory.");
}

async function inflateRaw(bytes) {
  if (typeof DecompressionStream !== "function") {
    throw new Error("This browser does not support the built-in Word document reader.");
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function readZipEntry(buffer, requestedName) {
  const view = new DataView(buffer);
  const decoder = new TextDecoder();
  const eocd = findEndOfCentralDirectory(view);
  const entryCount = view.getUint16(eocd + 10, true);
  const centralSize = view.getUint32(eocd + 12, true);
  const centralOffset = view.getUint32(eocd + 16, true);
  if (entryCount > 10000 || centralSize > buffer.byteLength || centralOffset + centralSize > buffer.byteLength) {
    throw new Error("The Word document has an invalid file directory.");
  }

  let offset = centralOffset;
  for (let index = 0; index < entryCount; index += 1) {
    if (offset + 46 > buffer.byteLength || view.getUint32(offset, true) !== 0x02014b50) {
      throw new Error("The Word document directory is incomplete.");
    }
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

    if (name !== requestedName) continue;
    if (uncompressedSize > MAX_XML_BYTES || compressedSize > buffer.byteLength) {
      throw new Error("The Word document content is too large to preview safely.");
    }
    if (localOffset + 30 > buffer.byteLength || view.getUint32(localOffset, true) !== 0x04034b50) {
      throw new Error("The Word document content is damaged.");
    }
    const localNameLength = view.getUint16(localOffset + 26, true);
    const localExtraLength = view.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + localNameLength + localExtraLength;
    if (dataStart + compressedSize > buffer.byteLength) throw new Error("The Word document content is incomplete.");
    const compressed = new Uint8Array(buffer, dataStart, compressedSize);
    if (method === 0) return compressed.slice();
    if (method === 8) return await inflateRaw(compressed);
    throw new Error("The Word document uses an unsupported compression method.");
  }
  throw new Error("The Word document does not contain its main text file.");
}

function readWordText(node) {
  if (!node) return "";
  if (node.nodeType === 3) return node.nodeValue || "";
  if (node.nodeType !== 1) return "";
  const localName = node.localName;
  if (localName === "t" || localName === "delText" || localName === "instrText") return node.textContent || "";
  if (localName === "tab") return "    ";
  if (localName === "br" || localName === "cr") return "\n";
  if (["rPr", "pPr", "tblPr", "tblGrid", "tcPr", "trPr", "proofErr", "bookmarkStart", "bookmarkEnd"].includes(localName)) return "";
  return Array.from(node.childNodes).map(readWordText).join("");
}

function renderParagraph(paragraph) {
  const text = readWordText(paragraph).replace(/\u00a0/g, " ").trim();
  if (!text) return "";
  const style = paragraph.getElementsByTagNameNS(WORD_NS, "pStyle")[0]?.getAttributeNS(WORD_NS, "val") || "";
  const headingMatch = style.match(/heading([1-6])/i);
  const tag = headingMatch ? "h" + headingMatch[1] : "p";
  return "<" + tag + ">" + escapeHTML(text).replace(/\n/g, "<br>") + "</" + tag + ">";
}

function renderTable(table) {
  const rows = Array.from(table.getElementsByTagNameNS(WORD_NS, "tr"));
  const markup = rows.map((row) => {
    const cells = Array.from(row.getElementsByTagNameNS(WORD_NS, "tc"));
    return "<tr>" + cells.map((cell) => {
      const paragraphs = Array.from(cell.getElementsByTagNameNS(WORD_NS, "p")).map(renderParagraph).join("");
      return "<td>" + (paragraphs || "<p></p>") + "</td>";
    }).join("") + "</tr>";
  }).join("");
  return markup ? '<div class="library-docx-table-wrap"><table><tbody>' + markup + "</tbody></table></div>" : "";
}

export async function renderDocxDocument(signedUrl, options = {}) {
  const expectedSize = Number(options.fileSize || 0);
  if (expectedSize > MAX_PREVIEW_BYTES) {
    throw new Error("This Word file is too large for an in-page preview. Download it to open with Word.");
  }
  const response = await fetch(signedUrl, { cache: "no-store", credentials: "omit" });
  if (!response.ok) throw new Error("Gicomm could not retrieve this private Word file.");
  const contentLength = Number(response.headers.get("content-length") || expectedSize);
  if (contentLength > MAX_PREVIEW_BYTES) {
    throw new Error("This Word file is too large for an in-page preview. Download it to open with Word.");
  }
  const buffer = await response.arrayBuffer();
  if (buffer.byteLength > MAX_PREVIEW_BYTES) {
    throw new Error("This Word file is too large for an in-page preview. Download it to open with Word.");
  }
  const documentBytes = await readZipEntry(buffer, "word/document.xml");
  const xml = new TextDecoder("utf-8").decode(documentBytes);
  const parsed = new DOMParser().parseFromString(xml, "application/xml");
  if (parsed.querySelector("parsererror")) throw new Error("The Word document text could not be read.");
  const body = parsed.getElementsByTagNameNS(WORD_NS, "body")[0];
  if (!body) throw new Error("The Word document does not contain readable body text.");
  const blocks = Array.from(body.children).map((element) => {
    if (element.localName === "p") return renderParagraph(element);
    if (element.localName === "tbl") return renderTable(element);
    return "";
  }).filter(Boolean);
  if (!blocks.length) throw new Error("This Word document has no text available for preview.");
  return '<article class="library-docx-page">' + blocks.join("") + "</article>";
}
