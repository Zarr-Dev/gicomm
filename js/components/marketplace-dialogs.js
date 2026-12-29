import { platform } from "../core/platform.js?v=2";
import {
  clearGuestWishlist,
  isPersistentProductId,
  migrateGuestWishlist,
  readGuestWishlist,
  removeGuestProduct,
} from "./wishlist.js";
import { getCurrentLanguage, translate } from "./i18n.js?v=2";
import { browserTranslationAvailable, translateIncomingMessage } from "./chat-translation.js";
import { renderDocxDocument } from "./docx-reader.js?v=1";
import { renderEpubDocument, renderTextDocument } from "./epub-reader.js?v=1";

const dialog = document.getElementById("marketplaceDialog");
const body = document.getElementById("marketplaceDialogBody");
const title = document.getElementById("marketplaceDialogTitle");
const subtitle = document.getElementById("marketplaceDialogSubtitle");
const kicker = document.getElementById("marketplaceDialogKicker");
const status = document.getElementById("marketplaceDialogStatus");
const expandButton = document.getElementById("marketplaceDialogExpand");
const closeButton = document.getElementById("marketplaceDialogClose");
const standaloneMessages = document.body.classList.contains("messages-workspace");

if (!dialog || !body || !title || !subtitle || !kicker || !status || !closeButton) {
  console.warn("Gicomm marketplace dialog markup is incomplete.");
} else {
  let dialogRequestSequence = 0;
  const serviceSlugs = new Set([
    "design-branding", "web-development", "writing-translation",
    "marketing-social", "consulting-coaching", "other-digital-services",
  ]);
  const demoStorageKey = () => "gicomm.demo-inbox.v1:" + (inbox.user?.id || "guest");
  const demoContacts = [
    {
      id: "demo-studio",
      name: "Gicomm Demo Studio",
      username: "demo-studio",
      role: "Seller",
      intro: "Contoh percakapan antara pembeli dan studio kreator.",
      messages: [
        { id: "demo-studio-1", sender: "contact", body: "Halo! Selamat datang di contoh inbox Gicomm. Di sini kamu bisa melihat alur chat dengan penjual digital.", created_at: "2026-12-15T08:00:00.000Z" },
        { id: "demo-studio-2", sender: "contact", body: "Untuk memulai percakapan nyata, masuk ke akun lalu cari pengguna atau kreator Gicomm.", created_at: "2026-12-15T08:01:00.000Z" },
      ],
    },
    {
      id: "demo-naya",
      name: "Naya Creative",
      username: "naya-demo",
      role: "Seller",
      intro: "Demo seller untuk kebutuhan desain dan aset digital.",
      messages: [
        { id: "demo-naya-1", sender: "contact", body: "Hai! Saya Naya dari contoh toko kreatif. Ada yang ingin ditanyakan tentang layanan desain?", created_at: "2026-12-15T07:45:00.000Z" },
      ],
    },
    {
      id: "demo-raka",
      name: "Raka Digital",
      username: "raka-demo",
      role: "Buyer",
      intro: "Demo buyer untuk melihat tampilan percakapan.",
      messages: [
        { id: "demo-raka-1", sender: "contact", body: "Saya sedang membandingkan beberapa produk digital. Boleh minta detail fitur dan lisensinya?", created_at: "2026-12-15T07:30:00.000Z" },
      ],
    },
  ];

  const wishlist = {
    user: null,
    ids: [],
    persisted: new Set(),
    guestIds: new Set(),
    guestItems: [],
    products: [],
    categories: new Map(),
    types: new Map(),
    filter: "all",
    sort: "newest",
    query: "",
    selectedId: null,
    loading: false,
    loadToken: 0,
  };
  const library = {
    user: null,
    items: [],
    loading: false,
    loadToken: 0,
    query: "",
    viewer: null,
    storageReady: false,
    demo: false,
  };
  const inbox = {
    user: null,
    conversations: [],
    demos: [],
    current: null,
    messages: [],
    query: "",
    contactQuery: "",
    contactResults: [],
    loading: false,
    sending: false,
    poll: null,
    expanded: false,
    loadToken: 0,
    pendingFile: null,
    pendingPreviewUrl: null,
    imageUrls: new Map(),
    demoImageUrls: new Set(),
    selectionSequence: 0,
    drafts: new Map(),
    pinnedIds: new Set(),
    pinnedStorageKey: "gicomm.pinned-messages.v1:guest",
    threadQuery: "",
    threadSearchOpen: false,
    translations: new Map(),
    hiddenTranslations: new Set(),
  };

  const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[character]));

  function formatPrice(value, currency = "IDR") {
    try {
      return new Intl.NumberFormat("id-ID", {
        style: "currency", currency, maximumFractionDigits: 0,
      }).format(Number(value || 0));
    } catch {
      return String(value || 0) + " " + currency;
    }
  }

  function formatTime(value) {
    const date = new Date(value || Date.now());
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit", minute: "2-digit",
    }).format(date);
  }

  function setStatus(message, kind = "") {
    status.textContent = String(message || "");
    status.dataset.kind = kind;
    status.hidden = !message;
  }

  function animateDialogContent(element) {
    if (!element || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
        typeof element.animate !== "function") return;
    const animation = element.animate(
      [{ opacity: 0, transform: "translateY(7px)" }, { opacity: 1, transform: "translateY(0)" }],
      { duration: 180, easing: "cubic-bezier(.2,.72,.2,1)" },
    );
    animation.addEventListener("finish", () => animation.cancel(), { once: true });
  }

  function setDialogMode(mode) {
    const isMessages = mode === "messages";
    const isLibrary = mode === "library";
    dialog.dataset.mode = mode;
    dialog.classList.toggle("is-expanded", inbox.expanded);
    title.textContent = isMessages ? "Messages" : isLibrary ? "Your Product" : "Wishlist";
    kicker.textContent = isMessages ? "GICOMM INBOX" : isLibrary ? "YOUR DIGITAL LIBRARY" : "YOUR SAVED COLLECTION";
    subtitle.textContent = isMessages
      ? "Percakapan dengan pembeli dan kreator."
      : isLibrary
        ? "Produk digital yang sudah kamu beli dan terverifikasi."
        : "Item digital yang kamu simpan.";
    dialog.querySelectorAll("[data-dialog-mode]").forEach((tab) => {
      const active = tab.dataset.dialogMode === mode;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    if (expandButton) {
      expandButton.hidden = standaloneMessages;
      expandButton.setAttribute("aria-pressed", String(inbox.expanded));
      expandButton.setAttribute("aria-label", inbox.expanded ? "Collapse dialog" : "Expand dialog");
      expandButton.title = inbox.expanded ? "Kecilkan dialog" : "Perluas dialog";
      expandButton.textContent = inbox.expanded ? "↙" : "⛶";
    }
  }

  function setDialogExpanded(expanded) {
    inbox.expanded = Boolean(expanded);
    dialog.classList.toggle("is-expanded", inbox.expanded);
    if (expandButton) {
      expandButton.setAttribute("aria-pressed", String(inbox.expanded));
      expandButton.setAttribute("aria-label", inbox.expanded ? "Collapse dialog" : "Expand dialog");
      expandButton.title = inbox.expanded ? "Kecilkan dialog" : "Perluas dialog";
      expandButton.textContent = inbox.expanded ? "↙" : "⛶";
    }
    if (dialog.dataset.mode === "wishlist") renderWishlist();
    if (dialog.dataset.mode === "library") renderLibrary();
    if (dialog.dataset.mode === "messages") renderConversationList();
    animateDialogContent(body);
  }

  function openDialog(mode) {
    closeMessageMenu(false);
    if (standaloneMessages) mode = "messages";
    if (mode !== "wishlist" && mode !== "messages" && mode !== "library") return;
    if (dialog.open && dialog.dataset.mode === mode) {
      setDialogExpanded(true);
      return;
    }
    if (dialog.open && dialog.dataset.mode === "messages") saveCurrentDraft();
    const requestSequence = ++dialogRequestSequence;
    stopInboxPolling();
    inbox.selectionSequence += 1;
    if (mode !== "messages") clearPendingImage();
    inbox.expanded = false;
    inbox.current = null;
    setDialogMode(mode);
    if (!dialog.open) {
      if (standaloneMessages) dialog.setAttribute("open", "");
      else dialog.showModal();
    }
    if (mode === "messages") void loadInbox(requestSequence);
    else if (mode === "library") void loadLibrary(requestSequence);
    else void loadWishlist(requestSequence);
    syncHeaderButtons(mode, true);
  }

  function syncHeaderButtons(mode, open) {
    const wishlistButton = document.getElementById("headerWishlistToggle");
    const messageButton = document.getElementById("headerMessagesToggle");
    if (wishlistButton) wishlistButton.setAttribute("aria-expanded", String(open && mode === "wishlist"));
    if (messageButton) messageButton.setAttribute("aria-expanded", String(open && mode === "messages"));
  }

  function closeDialog() {
    closeMessageMenu(false);
    if (standaloneMessages) {
      if (dialog.dataset.mode === "messages") saveCurrentDraft();
      stopInboxPolling();
      window.location.assign("index.html#home");
      return;
    }
    if (dialog.dataset.mode === "messages") saveCurrentDraft();
    dialogRequestSequence += 1;
    stopInboxPolling();
    inbox.selectionSequence += 1;
    inbox.expanded = false;
    library.viewer = null;
    if (dialog.open) dialog.close();
    dialog.classList.remove("is-expanded");
    syncHeaderButtons("", false);
    setStatus("");
  }

  function productKind(product) {
    const category = wishlist.categories.get(product.category_id);
    return serviceSlugs.has(category?.slug) ? "services" : "products";
  }

  async function loadWishlist(requestSequence = dialogRequestSequence) {
    const loadToken = ++wishlist.loadToken;
    const isCurrent = () => requestSequence === dialogRequestSequence &&
      loadToken === wishlist.loadToken && dialog.open && dialog.dataset.mode === "wishlist";
    wishlist.loading = true;
    setStatus("Memuat wishlist…");
    body.innerHTML = '<div class="dialog-loading"><span class="dialog-spinner" aria-hidden="true"></span><strong>Menyiapkan koleksi kamu</strong><small>Memuat item tersimpan.</small></div>';
    try {
      const local = readGuestWishlist();
      let identityUser = null;
      let identityUnavailable = false;
      try {
        const identity = await platform.auth.getUser();
        if (!isCurrent()) return;
        identityUser = identity.error ? null : identity.data?.user || null;
        identityUnavailable = Boolean(identity.error);
      } catch {
        if (!isCurrent()) return;
        identityUnavailable = true;
      }
      if (!isCurrent()) return;
      wishlist.user = identityUser;
      wishlist.guestItems = local.items || [];
      wishlist.guestIds = new Set(wishlist.guestItems.map((item) => item.id));
      if (wishlist.user) {
        const migration = await migrateGuestWishlist(platform, wishlist.user);
        if (!isCurrent()) return;
        if (!migration.error) wishlist.guestItems = migration.items || wishlist.guestItems;
        const saved = await platform.from("saved_products")
          .select("product_id,created_at").eq("user_id", wishlist.user.id)
          .order("created_at", { ascending: false });
        if (!isCurrent()) return;
        if (saved.error) throw saved.error;
        wishlist.persisted = new Set((saved.data || []).map((row) => row.product_id));
        wishlist.guestIds = new Set(wishlist.guestItems.map((item) => item.id));
        wishlist.ids = [...new Set([
          ...(saved.data || []).map((row) => row.product_id),
          ...wishlist.guestItems.map((item) => item.id),
        ])];
      } else {
        wishlist.persisted = new Set();
        wishlist.ids = wishlist.guestItems.map((item) => item.id);
      }

      wishlist.products = [];
      wishlist.categories = new Map();
      wishlist.types = new Map();
      if (wishlist.ids.length) {
        const persistentIds = wishlist.ids.filter(isPersistentProductId);
        const [productsResult, categoriesResult, typesResult] = await Promise.all([
          persistentIds.length
            ? platform.from("products")
                .select("id,product_type_id,category_id,title,slug,description,price,currency")
                .in("id", persistentIds).eq("status", "published")
            : Promise.resolve({ data: [], error: null }),
          platform.from("categories").select("id,name,slug"),
          platform.from("product_types").select("id,name"),
        ]);
        if (!isCurrent()) return;
        if (productsResult.error) {
          if (wishlist.user) throw productsResult.error;
        } else {
          wishlist.products = productsResult.data || [];
        }
        if (!categoriesResult.error) {
          wishlist.categories = new Map((categoriesResult.data || []).map((item) => [item.id, item]));
        }
        if (!typesResult.error) {
          wishlist.types = new Map((typesResult.data || []).map((item) => [item.id, item]));
        }
      }
      if (!isCurrent()) return;
      for (const item of wishlist.guestItems) {
        if (!item.snapshot) continue;
        const snapshot = item.snapshot;
        if (snapshot.category_id && !wishlist.categories.has(snapshot.category_id)) {
          wishlist.categories.set(snapshot.category_id, {
            id: snapshot.category_id, name: snapshot.category_name, slug: snapshot.category_slug,
          });
        }
        if (snapshot.product_type_id && !wishlist.types.has(snapshot.product_type_id)) {
          wishlist.types.set(snapshot.product_type_id, {
            id: snapshot.product_type_id, name: snapshot.product_type_name,
          });
        }
      }
      renderWishlist();
      if (wishlist.user) setStatus(wishlist.ids.length + " item tersimpan.");
      else setStatus(identityUnavailable
        ? "Mode guest aktif; layanan akun belum tersambung. Koleksi lokal tetap dapat dikelola."
        : "Wishlist guest tersimpan di perangkat ini.", "warning");
    } catch (error) {
      if (!isCurrent()) return;
      body.innerHTML = '<div class="dialog-empty"><strong>Wishlist belum dapat dimuat</strong><p>' +
        escapeHTML(error.message || "Periksa koneksi lalu coba kembali.") +
        '</p><button type="button" class="dialog-primary" data-wishlist-retry>Try again</button></div>';
      setStatus(error.message || "Wishlist tidak tersedia.", "error");
    } finally {
      if (loadToken === wishlist.loadToken) wishlist.loading = false;
    }
  }


  function libraryFileKind(file) {
    const mime = String(file.mime_type || "").toLowerCase();
    const extension = String(file.file_name || "").split(".").pop().toLowerCase();
    if (mime === "application/pdf" || extension === "pdf") return "pdf";
    if (mime.startsWith("audio/") || ["mp3","wav","ogg","m4a","aac"].includes(extension)) return "audio";
    if (mime.startsWith("video/") || ["mp4","webm","mov"].includes(extension)) return "video";
    if (mime.startsWith("image/") || ["png","jpg","jpeg","webp","gif"].includes(extension)) return "image";
    if (["doc","docx","rtf","odt"].includes(extension) || mime.includes("word") || mime.includes("officedocument.word")) return "document";
    if (extension === "epub" || mime === "application/epub+zip") return "ebook";
    if (["txt", "md", "csv", "log"].includes(extension) || ["text/plain", "text/markdown", "text/csv"].includes(mime)) return "text";
    return "download";
  }

  function formatLibrarySize(value) {
    const bytes = Math.max(0, Number(value) || 0);
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
  }

  function formatLibraryDate(value) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    try {
      return new Intl.DateTimeFormat(document.documentElement.lang || "id-ID", {
        day: "numeric", month: "short", year: "numeric",
      }).format(date);
    } catch {
      return date.toLocaleDateString();
    }
  }

  async function loadLibrary(requestSequence = dialogRequestSequence) {
    const loadToken = ++library.loadToken;
    const isCurrent = () => requestSequence === dialogRequestSequence &&
      loadToken === library.loadToken && dialog.open && dialog.dataset.mode === "library";
    library.loading = true;
    library.viewer = null;
    setStatus("Memuat koleksi pembelian…");
    body.innerHTML = '<div class="dialog-loading"><span class="dialog-spinner" aria-hidden="true"></span><strong>Menyiapkan Your Product</strong><small>Memeriksa pesanan yang sudah terverifikasi.</small></div>';
    try {
      const identity = await platform.auth.getUser();
      if (!isCurrent()) return;
      if (identity.error) throw identity.error;
      const user = identity.data?.user || null;
      library.user = user;
      library.demo = Boolean(identity.data?.demo || user?.app_metadata?.demo_mode);
      if (!user) {
        library.items = [];
        library.storageReady = false;
        renderLibrary();
        setStatus("Masuk ke akun Gicomm untuk melihat produk yang sudah kamu beli.", "warning");
        return;
      }
      if (library.demo) {
        library.items = [];
        library.storageReady = false;
        renderLibrary();
        setStatus("Akun demo tidak memiliki riwayat pembelian nyata. Your Product hanya menampilkan pesanan terverifikasi.", "warning");
        return;
      }
      const result = await platform.commerce.getLibrary();
      if (!isCurrent()) return;
      if (result.error) throw result.error;
      library.items = Array.isArray(result.data?.items) ? result.data.items : [];
      library.storageReady = result.data?.storage_ready === true;
      renderLibrary();
      if (!library.items.length) {
        setStatus("Belum ada pembelian terverifikasi. Produk akan muncul di sini setelah pembayaran dikonfirmasi.", "info");
      } else {
        setStatus(library.items.length + " produk dalam koleksi pembelian kamu.");
      }
    } catch (error) {
      if (!isCurrent()) return;
      body.innerHTML = '<div class="dialog-empty"><strong>Your Product belum dapat dimuat</strong><p>' +
        escapeHTML(error?.message || "Periksa koneksi akun lalu coba kembali.") +
        '</p><button type="button" class="dialog-primary" data-library-retry>Try again</button></div>';
      setStatus(error?.message || "Library tidak tersedia.", "error");
    } finally {
      if (loadToken === library.loadToken) library.loading = false;
    }
  }

  function renderLibrary() {
    if (dialog.dataset.mode !== "library" || library.viewer) return;
    const query = library.query.trim().toLocaleLowerCase(getCurrentLanguage() === "id" ? "id-ID" : "en");
    const filtered = library.items.filter((item) => {
      const files = Array.isArray(item.files) ? item.files : [];
      return [item.product_title, ...files.map((file) => file.file_name)].join(" ")
        .toLocaleLowerCase(getCurrentLanguage() === "id" ? "id-ID" : "en").includes(query);
    });
    const storageNotice = library.items.length && !library.storageReady
      ? '<div class="library-notice" role="status"><strong>Akses file privat belum aktif</strong><p>Daftar pembelian tetap aman. Admin perlu mengatur secret key Supabase khusus server sebelum file dapat dibuka di Gicomm.</p></div>'
      : "";
    const cards = filtered.map((item) => {
      const files = Array.isArray(item.files) ? item.files : [];
      const fileMarkup = files.length
        ? files.map((file) => {
            const kind = libraryFileKind(file);
            const canOpen = file.open_enabled === true && library.storageReady;
            const label = kind === "pdf" ? "PDF reader" : kind === "audio" ? "Audio player" :
              kind === "video" ? "Video player" : kind === "image" ? "Image viewer" :
              kind === "document" ? "Word document" : kind === "ebook" ? "E-book file" : "Digital file";
            return '<div class="library-file-row">' +
              '<span class="library-file-type" aria-hidden="true">' + escapeHTML(kind.toUpperCase()) + '</span>' +
              '<span class="library-file-copy"><strong>' + escapeHTML(file.file_name || "Digital file") + '</strong><small>' +
                escapeHTML(label + " · " + formatLibrarySize(file.size_bytes)) + '</small></span>' +
              '<button type="button" class="library-file-open" data-library-file-open="' + escapeHTML(file.id) +
                '" data-library-order="' + escapeHTML(item.id) + '" ' + (canOpen ? "" : "disabled") + '>' +
                (canOpen ? "Open" : "Unavailable") + '</button></div>';
          }).join("")
        : '<p class="library-no-files">File belum ditambahkan untuk produk ini. Hubungi kreator melalui Gicomm bila file seharusnya tersedia.</p>';
      return '<article class="library-product-card">' +
        '<div class="library-product-heading"><div><span class="library-product-kicker">PURCHASED DIGITAL PRODUCT</span>' +
        '<h3>' + escapeHTML(item.product_title || "Digital product") + '</h3></div><span class="library-purchase-check" aria-label="Verified purchase">✓</span></div>' +
        '<div class="library-product-meta"><span>' + escapeHTML(formatPrice(item.amount, item.currency)) + '</span>' +
        '<span>Purchased ' + escapeHTML(formatLibraryDate(item.paid_at || item.created_at) || "—") + '</span></div>' +
        '<div class="library-file-list">' + fileMarkup + '</div></article>';
    }).join("");
    body.innerHTML =
      '<section class="library-workspace">' +
        '<div class="library-toolbar"><div><strong>Your digital collection</strong><small>File pribadi dari pesanan yang sudah dibayar.</small></div>' +
          '<label class="library-search"><span aria-hidden="true">⌕</span><input id="librarySearch" type="search" value="' + escapeHTML(library.query) + '" placeholder="Search your products" aria-label="Search your products"></label>' +
          '<button type="button" class="library-refresh" data-library-retry aria-label="Refresh library" title="Refresh library">↻</button></div>' +
        storageNotice +
        (cards ? '<div class="library-product-grid">' + cards + '</div>' :
          '<div class="library-empty"><span aria-hidden="true">▤</span><strong>' +
            (library.items.length ? "No matching products" : "Your library is ready for its first purchase") +
          '</strong><p>' + (library.items.length
            ? "Try another product or file name."
            : "Setiap produk digital yang sudah dibeli dan dikonfirmasi Gicomm akan tersimpan di sini.") +
          '</p>' + (!library.user ? '<a href="login.html">Sign in to continue ↗</a>' : '<a href="#catalog" data-dialog-explore>Explore the marketplace ↗</a>') + '</div>') +
      '</section>';
    const search = document.getElementById("librarySearch");
    search?.addEventListener("input", () => {
      library.query = search.value;
      const cursor = search.selectionStart;
      renderLibrary();
      const refreshed = document.getElementById("librarySearch");
      refreshed?.focus();
      refreshed?.setSelectionRange(cursor, cursor);
    });
  }

  async function loadDocxPreview(viewer) {
    const target = body.querySelector("[data-library-docx-content]");
    if (!target) return;
    target.textContent = "Opening this Word document in Gicomm…";
    try {
      const markup = await renderDocxDocument(viewer.signedUrl, { fileSize: viewer.file.size_bytes });
      if (library.viewer !== viewer || !body.contains(target)) return;
      target.innerHTML = markup;
    } catch (error) {
      if (library.viewer !== viewer || !body.contains(target)) return;
      const url = escapeHTML(viewer.signedUrl);
      target.innerHTML = '<div class="library-download-stage"><span aria-hidden="true">W</span><strong>Word preview unavailable</strong><p>' +
        escapeHTML(error?.message || "This document cannot be previewed in this browser.") +
        '</p><a class="library-download-button" href="' + url + '" target="_blank" rel="noopener noreferrer">Open / download with Word ↗</a></div>';
    }
  }

  async function loadEpubPreview(viewer) {
    const target = body.querySelector("[data-library-epub-content]");
    if (!target) return;
    target.textContent = "Preparing this e-book in Gicomm…";
    try {
      const markup = await renderEpubDocument(viewer.signedUrl);
      if (library.viewer !== viewer || !body.contains(target)) return;
      target.innerHTML = markup;
    } catch (error) {
      if (library.viewer !== viewer || !body.contains(target)) return;
      const url = escapeHTML(viewer.signedUrl);
      target.innerHTML = '<div class="library-download-stage"><span aria-hidden="true">EPUB</span><strong>In-app e-book preview unavailable</strong><p>' +
        escapeHTML(error?.message || "This EPUB cannot be previewed in this browser.") +
        '</p><a class="library-download-button" href="' + url + '" target="_blank" rel="noopener noreferrer">Open / download EPUB ↗</a></div>';
    }
  }

  async function loadTextPreview(viewer) {
    const target = body.querySelector("[data-library-text-content]");
    if (!target) return;
    target.textContent = "Opening this file in Gicomm…";
    try {
      const markup = await renderTextDocument(viewer.signedUrl, {
        fileSize: viewer.file.size_bytes,
        fileName: viewer.file.file_name,
      });
      if (library.viewer !== viewer || !body.contains(target)) return;
      target.innerHTML = markup;
    } catch (error) {
      if (library.viewer !== viewer || !body.contains(target)) return;
      const url = escapeHTML(viewer.signedUrl);
      target.innerHTML = '<div class="library-download-stage"><strong>Text preview unavailable</strong><p>' +
        escapeHTML(error?.message || "This file cannot be previewed in the browser.") +
        '</p><a class="library-download-button" href="' + url + '" target="_blank" rel="noopener noreferrer">Download file ↗</a></div>';
    }
  }

  function renderLibraryViewer() {
    const viewer = library.viewer;
    if (!viewer) return renderLibrary();
    const file = viewer.file;
    const url = escapeHTML(viewer.signedUrl);
    const titleText = escapeHTML(file.file_name || "Digital file");
    const kind = libraryFileKind(file);
    const extension = String(file.file_name || "").split(".").pop().toLowerCase();
    const isDocx = kind === "document" && extension === "docx";
    let content;
    if (kind === "pdf") {
      content = '<iframe class="library-native-frame" src="' + url + '" title="' + titleText + '" loading="lazy"></iframe>';
    } else if (kind === "audio") {
      content = '<div class="library-media-stage"><span aria-hidden="true">♫</span><strong>' + titleText +
        '</strong><audio controls preload="metadata" src="' + url + '">Audio playback is not supported in this browser.</audio></div>';
    } else if (kind === "video") {
      content = '<video class="library-native-video" controls playsinline preload="metadata" src="' + url + '">Video playback is not supported in this browser.</video>';
    } else if (kind === "image") {
      content = '<div class="library-image-stage"><img src="' + url + '" alt="' + titleText + '" loading="lazy"></div>';
    } else if (isDocx) {
      content = '<div class="library-docx-loading" data-library-docx-content role="status">Preparing Word preview…</div>';
    } else if (kind === "ebook") {
      content = '<div class="library-docx-loading" data-library-epub-content role="status">Preparing EPUB reader…</div>';
    } else if (kind === "text") {
      content = '<div class="library-docx-loading" data-library-text-content role="status">Preparing text reader…</div>';
    } else {
      const description = kind === "document"
        ? "Legacy .doc files are not rendered by the browser's native document engine. Open the private file with a document app on your device."
        : "This format is available as a private download.";
      content = '<div class="library-download-stage"><span aria-hidden="true">⇩</span><strong>' + titleText +
        '</strong><p>' + escapeHTML(description) + '</p><a class="library-download-button" href="' + url +
        '" target="_blank" rel="noopener noreferrer">Open / download file ↗</a></div>';
    }
    body.innerHTML = '<section class="library-viewer">' +
      '<div class="library-viewer-toolbar"><button type="button" class="library-back-button" data-library-back>← Your Product</button>' +
      '<div><strong>' + titleText + '</strong><small>' + escapeHTML(formatLibrarySize(file.size_bytes)) + ' · Private Gicomm file</small></div></div>' +
      '<div class="library-viewer-stage">' + content + '</div></section>';
    if (isDocx) void loadDocxPreview(viewer);
    if (kind === "ebook") void loadEpubPreview(viewer);
    if (kind === "text") void loadTextPreview(viewer);
  }

  async function openLibraryFile(orderId, fileId) {
    const button = body.querySelector('[data-library-file-open="' + CSS.escape(String(fileId)) + '"]');
    if (button) button.disabled = true;
    setStatus("Memverifikasi akses file…");
    try {
      const result = await platform.commerce.openLibraryFile(orderId, fileId);
      if (result.error) throw result.error;
      const signedUrl = String(result.data?.signed_url || "");
      const parsed = new URL(signedUrl);
      if (parsed.protocol !== "https:" || parsed.hostname !== "ozuvawktzvfhofsmqrkg.supabase.co") {
        throw new Error("Alamat file privat tidak valid.");
      }
      library.viewer = { signedUrl, file: result.data.file };
      renderLibraryViewer();
      setStatus("File dibuka dengan akses privat sementara.");
    } catch (error) {
      setStatus(error?.message || "File tidak dapat dibuka.", "error");
      if (button) button.disabled = false;
    }
  }

  function getWishlistItems() {
    const live = new Map(wishlist.products.map((product) => [product.id, product]));
    const snapshots = new Map(wishlist.guestItems.filter((item) => item.snapshot)
      .map((item) => [item.id, { id: item.id, ...item.snapshot }]));
    return wishlist.ids.map((id) => live.get(id) || snapshots.get(id)).filter(Boolean);
  }

  function renderWishlist() {
    const items = getWishlistItems();
    const query = wishlist.query.trim().toLocaleLowerCase("id-ID");
    const filtered = items.filter((item) => {
      const kind = productKind(item);
      const category = wishlist.categories.get(item.category_id)?.name || "";
      const matchesKind = wishlist.filter === "all" || wishlist.filter === kind;
      const haystack = [item.title, item.description, category].join(" ").toLocaleLowerCase("id-ID");
      return matchesKind && (!query || haystack.includes(query));
    });
    if (wishlist.sort === "name") {
      filtered.sort((a, b) => String(a.title || "").localeCompare(String(b.title || ""), "id-ID"));
    } else if (wishlist.sort === "price-asc") {
      filtered.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (wishlist.sort === "price-desc") {
      filtered.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    }
    const expanded = inbox.expanded;
    const visible = expanded ? filtered : filtered.slice(0, 3);
    const filters = [
      ["all", "All", items.length],
      ["products", "Products", items.filter((item) => productKind(item) === "products").length],
      ["services", "Services", items.filter((item) => productKind(item) === "services").length],
    ];
    const shareText = items.map((item) => "• " + item.title + " — " + formatPrice(item.price, item.currency)).join("\n");
    body.innerHTML =
      (expanded
        ? '<div class="wishlist-dialog-tools">' +
            '<label class="dialog-search"><span aria-hidden="true">⌕</span><input id="wishlistDialogSearch" type="search" placeholder="' + escapeHTML(translate("Search saved items", getCurrentLanguage())) + '" value="' + escapeHTML(wishlist.query) + '"></label>' +
            '<div class="wishlist-dialog-toolbar-row">' +
              '<div class="dialog-filter-group" role="group" aria-label="' + escapeHTML(translate("Filter wishlist", getCurrentLanguage())) + '">' +
                filters.map((filter) => '<button type="button" data-wishlist-filter="' + filter[0] + '" aria-pressed="' + String(wishlist.filter === filter[0]) + '">' + escapeHTML(translate(filter[1], getCurrentLanguage())) + '<span>' + filter[2] + '</span></button>').join("") +
              '</div>' +
              '<label class="wishlist-dialog-sort"><span>' + escapeHTML(translate("Sort by", getCurrentLanguage())) + '</span><select id="wishlistDialogSort">' +
                '<option value="newest"' + (wishlist.sort === "newest" ? " selected" : "") + '>Recently saved</option>' +
                '<option value="price-asc"' + (wishlist.sort === "price-asc" ? " selected" : "") + '>Lowest price</option>' +
                '<option value="price-desc"' + (wishlist.sort === "price-desc" ? " selected" : "") + '>Highest price</option>' +
                '<option value="name"' + (wishlist.sort === "name" ? " selected" : "") + '>Name A–Z</option>' +
              '</select></label>' +
            '</div>' +
            '<div class="wishlist-dialog-toolbar-actions">' +
              '<button type="button" class="dialog-quiet-button" data-wishlist-share ' + (items.length ? "" : "disabled") + '>' + escapeHTML(translate("Share wishlist", getCurrentLanguage())) + '</button>' +
              '<button type="button" class="dialog-quiet-button" data-wishlist-clear ' + (items.length ? "" : "disabled") + '>Clear all</button>' +
            '</div>' +
          '</div>'
        : '<div class="wishlist-compact-heading"><div><strong>' + items.length + ' saved items</strong><small>Terakhir kamu simpan di Gicomm</small></div><button type="button" data-wishlist-expand>See all <span aria-hidden="true">↗</span></button></div>') +
      (!wishlist.user ? '<div class="dialog-note"><span aria-hidden="true">☁</span><span>Guest wishlist tersimpan di perangkat ini. <a href="login.html">Sign in</a> untuk sinkronisasi lintas perangkat.</span></div>' : "") +
      '<div class="wishlist-dialog-list' + (expanded ? ' is-expanded' : ' is-compact') + '" id="wishlistDialogList" aria-live="polite">' +
        (visible.length ? visible.map((item) => {
          const category = wishlist.categories.get(item.category_id);
          const type = wishlist.types.get(item.product_type_id);
          const kind = productKind(item);
          const isLive = wishlist.products.some((product) => product.id === item.id);
          const selected = wishlist.selectedId === item.id;
          return '<article class="wishlist-dialog-item' + (selected ? ' is-selected' : '') + '" data-wishlist-item="' + escapeHTML(item.id) + '">' +
            '<div class="wishlist-dialog-mark" aria-hidden="true">' + (kind === "services" ? "✦" : "▤") + '</div>' +
            '<div class="wishlist-dialog-item-copy">' +
              '<div class="wishlist-dialog-item-meta"><span>' + escapeHTML(kind === "services" ? "DIGITAL SERVICE" : "DIGITAL PRODUCT") + '</span><span>' + escapeHTML(category?.name || type?.name || "Digital") + '</span></div>' +
              '<h3>' + escapeHTML(item.title || "Saved digital item") + '</h3>' +
              (expanded || selected ? '<p>' + escapeHTML(item.description || "Digital work saved for later.") + '</p>' : '') +
              '<strong>' + escapeHTML(formatPrice(item.price, item.currency)) + '</strong>' +
            '</div>' +
            '<div class="wishlist-dialog-item-actions">' +
              '<button type="button" class="wishlist-item-open" data-wishlist-open="' + escapeHTML(item.id) + '">' + (expanded ? (isLive ? 'View item' : 'Details') : 'Open') + '</button>' +
              '<button type="button" data-wishlist-remove="' + escapeHTML(item.id) + '" aria-label="Remove ' + escapeHTML(item.title) + '">×</button>' +
            '</div>' +
          '</article>';
        }).join("") : '<div class="dialog-empty"><strong>' + (items.length ? "No matching items" : "Wishlist masih kosong") + '</strong><p>' +
          (items.length ? "Coba kata pencarian atau filter lain." : "Tekan ikon hati pada produk atau layanan untuk menyimpannya di sini.") +
          '</p><a href="#catalog" data-dialog-explore>Explore marketplace ↗</a></div>') +
      '</div>' +
      (expanded && filtered.length > 0 ? '<div class="wishlist-dialog-footer"><span>Showing ' + visible.length + ' of ' + filtered.length + ' items</span><button type="button" data-wishlist-collapse>Minimize</button></div>' : '');
    const search = document.getElementById("wishlistDialogSearch");
    if (search) search.addEventListener("input", () => {
      wishlist.query = search.value;
      const cursor = search.selectionStart;
      renderWishlist();
      const refreshed = document.getElementById("wishlistDialogSearch");
      refreshed?.focus();
      refreshed?.setSelectionRange(cursor, cursor);
    });
    const sort = document.getElementById("wishlistDialogSort");
    sort?.addEventListener("change", () => {
      wishlist.sort = sort.value;
      renderWishlist();
    });
  }

  async function shareWishlist() {
    const items = getWishlistItems();
    if (!items.length) {
      setStatus("Wishlist is empty.", "warning");
      return;
    }
    const lines = items.map((item) => "• " + item.title + " — " + formatPrice(item.price, item.currency));
    const text = "Gicomm wishlist\n" + lines.join("\n");
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: "Gicomm wishlist", text });
        setStatus("Wishlist shared.");
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const field = document.createElement("textarea");
        field.value = text;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.append(field);
        field.select();
        const copied = document.execCommand("copy");
        field.remove();
        if (!copied) throw new Error("Clipboard access is unavailable in this browser.");
      }
      setStatus(translate("Wishlist copied.", getCurrentLanguage()), "success");
    } catch (error) {
      if (error?.name === "AbortError") return;
      setStatus(error.message || "Wishlist could not be shared.", "error");
    }
  }

  async function removeWishlistItem(id) {
    try {
      if (wishlist.persisted.has(id) && wishlist.user) {
        const result = await platform.from("saved_products").delete()
          .eq("user_id", wishlist.user.id).eq("product_id", id);
        if (result.error) throw result.error;
        wishlist.persisted.delete(id);
      }
      if (wishlist.guestIds.has(id)) {
        const result = removeGuestProduct(id);
        if (result.error) throw result.error;
        wishlist.guestIds.delete(id);
        wishlist.guestItems = wishlist.guestItems.filter((item) => item.id !== id);
      }
      wishlist.ids = wishlist.ids.filter((itemId) => itemId !== id);
      wishlist.products = wishlist.products.filter((item) => item.id !== id);
      renderWishlist();
      setStatus("Item dihapus dari wishlist.");
    } catch (error) {
      setStatus(error.message || "Item tidak dapat dihapus.", "error");
    }
  }

  async function clearWishlist() {
    if (!wishlist.ids.length || !window.confirm("Hapus semua item dari wishlist?")) return;
    try {
      if (wishlist.user && wishlist.persisted.size) {
        const result = await platform.from("saved_products").delete().eq("user_id", wishlist.user.id);
        if (result.error) throw result.error;
      }
      if (wishlist.guestIds.size) {
        const result = clearGuestWishlist();
        if (result.error) throw result.error;
      }
      wishlist.ids = [];
      wishlist.persisted.clear();
      wishlist.guestIds.clear();
      wishlist.guestItems = [];
      wishlist.products = [];
      renderWishlist();
      setStatus("Wishlist berhasil dikosongkan.");
    } catch (error) {
      setStatus(error.message || "Wishlist tidak dapat dikosongkan.", "error");
    }
  }

  function readDemoInbox() {
    try {
      const stored = JSON.parse(localStorage.getItem(demoStorageKey()) || "{}");
      return demoContacts.map((contact) => ({
        ...contact,
        messages: Array.isArray(stored[contact.id]) ? stored[contact.id] : contact.messages,
      }));
    } catch {
      return demoContacts.map((contact) => ({ ...contact, messages: contact.messages }));
    }
  }

  function saveDemoInbox() {
    try {
      const record = {};
      inbox.demos.forEach((contact) => { record[contact.id] = contact.messages.filter((message) => !message.attachment).slice(-100); });
      localStorage.setItem(demoStorageKey(), JSON.stringify(record));
    } catch {
      setStatus("Demo chat hanya dapat disimpan selama halaman ini terbuka.", "warning");
    }
  }

  function unsafeLinkText(text) {
    const bodyText = String(text || "").replace(/[\u200B-\u200F\uFEFF]/g, "");
    if (/\b(?:javascript|data|file|vbscript|blob|ftp)\s*:/i.test(bodyText)) return true;
    const tokens = bodyText.match(/(?:https?:\/\/|www\.)[^\s<>"']+/gi) || [];
    for (const token of tokens) {
      const candidate = token.replace(/[),.!?;:]+$/g, "");
      if (!/^https:\/\//i.test(candidate)) return true;
      try {
        const url = new URL(candidate);
        const host = url.hostname.toLowerCase().replace(/\.$/, "");
        if (url.protocol !== "https:" || url.username || url.password || url.port ||
            /^(?:localhost|127\.|10\.|192\.168\.|169\.254\.)/.test(host) ||
            /\.(?:local|internal|test|example|invalid)$/.test(host) ||
            ["bit.ly","tinyurl.com","t.co","goo.gl","ow.ly","is.gd","rb.gy","cutt.ly"].includes(host) ||
            host.includes(":")) return true;
      } catch {
        return true;
      }
    }
    return false;
  }


  function syncDrawerAccount(user) {
    const nameNode = document.getElementById("gicommDrawerAccountName");
    const roleNode = document.getElementById("gicommDrawerAccountRole");
    const signIn = document.getElementById("gicommDrawerSignIn");
    const signOut = document.getElementById("gicommDrawerSignOut");
    const seller = document.getElementById("gicommDrawerSellerStudio");
    const admin = document.getElementById("gicommDrawerAdmin");
    if (!nameNode || !roleNode) return;

    const displayName = user
      ? (user.user_metadata?.display_name || user.email?.split("@")[0] || "Account")
      : "Welcome to Gicomm";
    const role = user?.app_metadata?.role || "buyer";
    nameNode.textContent = displayName;
    roleNode.textContent = user
      ? (role === "admin" ? "Administrator" : role === "seller" ? "Seller" : "Buyer")
      : "Explore digital work";
    if (signIn) signIn.hidden = Boolean(user);
    if (signOut) signOut.hidden = !user;
    if (seller) seller.hidden = role !== "seller";
    if (admin) admin.hidden = role !== "admin";

    if (signOut && !signOut.dataset.bound) {
      signOut.dataset.bound = "true";
      signOut.addEventListener("click", async () => {
        signOut.disabled = true;
        try {
          const result = await platform.auth.signOut();
          if (result.error) throw result.error;
          window.location.assign("index.html");
        } catch (error) {
          setStatus(error.message || "Could not sign out.", "error");
        } finally {
          signOut.disabled = false;
        }
      });
    }
  }

  async function loadInbox(requestSequence = dialogRequestSequence) {
    const loadToken = ++inbox.loadToken;
    const isCurrent = () => requestSequence === dialogRequestSequence &&
      loadToken === inbox.loadToken && dialog.open && dialog.dataset.mode === "messages";
    inbox.user = null;
    inbox.demos = [];
    inbox.conversations = [];
    inbox.pinnedIds = new Set();
    inbox.threadQuery = "";
    inbox.threadSearchOpen = false;
    inbox.contactResults = [];
    inbox.current = null;
    document.body.classList.remove("message-thread-active");
    inbox.messages = [];
    inbox.query = "";
    inbox.contactQuery = "";
    inbox.expanded = false;
    try {
      const identity = await platform.auth.getUser();
      if (!isCurrent()) return;
      if (!identity.error) inbox.user = identity.data?.user || null;
      syncDrawerAccount(inbox.user);
      inbox.pinnedStorageKey = "gicomm.pinned-messages.v1:" + (inbox.user?.id || "guest");
      try {
        const savedPins = JSON.parse(localStorage.getItem(inbox.pinnedStorageKey) || "[]");
        inbox.pinnedIds = new Set(Array.isArray(savedPins) ? savedPins.filter((item) => typeof item === "string") : []);
      } catch {
        inbox.pinnedIds = new Set();
      }
      if (inbox.user && inbox.user.app_metadata?.demo_mode !== true) {
        const result = await platform.messages.listConversations();
        if (!isCurrent()) return;
        if (result.error) throw result.error;
        inbox.conversations = result.data || [];
      }
    } catch (error) {
      if (!isCurrent()) return;
      syncDrawerAccount(null);
      setStatus(error.message || "Daftar pesan belum dapat dimuat.", "error");
    }
    if (!isCurrent()) return;
    inbox.demos = readDemoInbox();
    renderMessageWorkspace();
    setDialogExpanded(false);
  }

  function conversationPreview(conversation) {
    const text = conversation.type === "demo"
      ? conversation.messages[conversation.messages.length - 1]?.body
      : conversation.last_message;
    return String(text || "Belum ada pesan").slice(0, 54);
  }

  function renderConversationList() {
    const list = document.getElementById("messageConversationList");
    if (!list) return;
    const query = inbox.query.trim().toLocaleLowerCase("id-ID");
    const demos = inbox.demos.map((item) => ({ ...item, type: "demo" }));
    const live = inbox.conversations.map((item) => ({ ...item, type: "real", id: item.id, name: item.contact_name }));
    const items = [...demos, ...live].filter((item) =>
      !query || [item.name || item.contact_name, item.username, item.last_message, conversationPreview(item)]
        .join(" ").toLocaleLowerCase("id-ID").includes(query));
    items.sort((a, b) => {
      const aPinned = inbox.pinnedIds.has(a.type + ":" + a.id) ? 1 : 0;
      const bPinned = inbox.pinnedIds.has(b.type + ":" + b.id) ? 1 : 0;
      return bPinned - aPinned;
    });
    const visibleItems = inbox.expanded ? items : items.slice(0, 4);
    list.innerHTML = visibleItems.length ? visibleItems.map((item) => {
      const active = inbox.current?.id === item.id && inbox.current?.type === item.type;
      const unread = item.type === "real" ? Number(item.unread_count || 0) : 0;
      const lastTime = item.type === "demo"
        ? item.messages[item.messages.length - 1]?.created_at
        : item.last_message_at;
      const initials = String(item.name || item.contact_name || "G")
        .split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
      return '<button type="button" class="message-contact-row ' + (active ? "is-active" : "") +
        '" data-select-' + item.type + '="' + escapeHTML(item.id) + '" aria-pressed="' + String(active) + '">' +
        '<span class="message-contact-avatar">' + escapeHTML(initials || "G") + '</span>' +
        '<span class="message-contact-copy"><span class="message-contact-name">' + escapeHTML(item.name || item.contact_name || "Gicomm contact") +
          (item.type === "demo" ? '<em>DEMO</em>' : "") +
          (inbox.pinnedIds.has(item.type + ":" + item.id) ? '<em class="message-pinned-mark">PINNED</em>' : "") +
          '</span><small>' + escapeHTML(conversationPreview(item)) + '</small></span>' +
        '<span class="message-contact-meta"><time>' + escapeHTML(formatTime(lastTime)) + '</time>' +
          (unread ? '<b>' + unread + '</b>' : "") + '</span></button>';
    }).join("") : '<div class="message-list-empty">' + (inbox.user ? "No conversations found. Search for a Gicomm member below." : "Demo contacts will appear here. Sign in to message Gicomm members.") + '</div>';
    if (!inbox.expanded && items.length > visibleItems.length) {
      list.insertAdjacentHTML("beforeend", '<button type="button" class="message-show-all" data-messages-expand>View all ' + items.length + ' conversations <span>↗</span></button>');
    }
  }

  function renderMessageWorkspace() {
    document.body.classList.remove("message-thread-active");
    body.innerHTML =
      '<div class="message-workspace">' +
        '<aside class="message-sidebar" aria-label="Conversation list">' +
          '<div class="message-sidebar-top"><label class="dialog-search"><span aria-hidden="true">⌕</span><input id="messageConversationSearch" type="search" placeholder="Cari percakapan"></label></div>' +
          '<div class="message-list-caption">CONVERSATIONS</div><div class="message-conversation-list" id="messageConversationList"></div>' +
          '<div class="message-find-people">' +
            '<div><strong>Find people</strong><small>Mulai percakapan dengan anggota Gicomm.</small></div>' +
            (inbox.user?.app_metadata?.demo_mode
              ? '<div class="message-demo-note">Demo account: these sample conversations work in this browser. Real member search and cross-account messages require the connected Gicomm service.</div>'
              : inbox.user
                ? '<div class="message-find-form"><input id="messageContactSearch" type="search" placeholder="Nama atau username"><button type="button" id="messageFindContacts" aria-label="Search contacts" title="Cari anggota">⌕</button></div><div class="message-contact-results" id="messageContactResults"></div>'
                : '<a href="login.html">Sign in untuk mencari anggota ↗</a>') +
          '</div>' +
        '</aside>' +
        '<section class="message-chat-panel" aria-label="Message conversation">' +
          '<div class="message-chat-empty" id="messageChatEmpty"><span aria-hidden="true">✉</span><strong>Percakapan ada di satu tempat</strong><p>Pilih kontak untuk membuka ruang chat. Kontak demo bisa digunakan untuk mencoba antarmuka.</p></div>' +
          '<div class="message-thread" id="messageThread" hidden>' +
            '<header class="message-thread-head">' +
              '<button type="button" class="message-back-button" data-message-back aria-label="Kembali ke daftar percakapan" title="Kembali ke inbox">←</button>' +
              '<div class="message-thread-person"><span class="message-thread-avatar" id="messagePeerAvatar">G</span><div><strong id="messagePeerName">Contact</strong><small id="messagePeerRole">Marketplace member</small></div></div>' +
              '<div class="message-thread-actions" id="messageThreadActions"></div>' +
            '</header>' +
            '<div class="message-thread-search" id="messageThreadSearchBar" hidden><label class="dialog-search"><span aria-hidden="true">⌕</span><input id="messageThreadSearch" type="search" placeholder="' + escapeHTML(translate("Search in conversation", getCurrentLanguage())) + '"></label><small id="messageSearchCount" aria-live="polite"></small><button type="button" class="message-search-close" data-message-search-close aria-label="Tutup pencarian percakapan" title="Tutup pencarian">×</button></div>' +
            '<div class="message-feed" id="messageFeed" role="log" aria-live="polite" aria-relevant="additions text"></div>' +
            '<div class="message-composer-wrap" id="messageComposerWrap">' +
              '<div class="message-image-preview" id="messageImagePreview" hidden></div>' +
              '<form class="message-composer" id="messageComposer">' +
                '<button type="button" class="message-image-button" id="messageAttachButton" aria-label="Lampirkan gambar" title="Lampirkan gambar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.5 12 20a5 5 0 0 1-7.1-7.1L14.8 3a3.5 3.5 0 0 1 5 5L9.9 17.9a2 2 0 0 1-2.8-2.8l8.5-8.5" /></svg></button>' +
                '<input id="messageImageInput" type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden>' +
                '<textarea id="messageInput" maxlength="2000" rows="1" placeholder="Tulis pesan…" aria-label="Tulis pesan"></textarea>' +
                '<button type="submit" class="message-send-button" id="messageSendButton" aria-label="Kirim pesan" title="Kirim pesan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 20.2 21 12 3.5 3.8 3 10.1l11.2 1.9L3 13.9l.5 6.3Z" /></svg></button>' +
              '</form>' +
              '<small class="message-character-hint" id="messageCharacterHint">↵ · Shift+↵ baris baru</small>' +
            '</div>' +
          '</div>' +
        '</section>' +
      '</div>';
    renderConversationList();
    bindMessageWorkspace();
    animateDialogContent(body);
  }

  function findAttachmentMessage(attachmentId) {
    const messages = inbox.current?.type === "demo"
      ? inbox.current.demoMessages
      : inbox.messages;
    for (const message of messages || []) {
      const attachments = message.attachments || (message.attachment ? [message.attachment] : []);
      const attachment = attachments.find((item) => item.id === attachmentId);
      if (attachment) return { message, attachment };
    }
    return null;
  }

  function renderThreadMessages() {
    const feed = document.getElementById("messageFeed");
    if (!feed) return;
    const current = inbox.current;
    const messages = current?.type === "demo" ? inbox.current.demoMessages : inbox.messages;
    const previousTop = feed.scrollTop;
    const wasNearBottom = feed.scrollHeight - feed.clientHeight - previousTop < 72;
    const query = String(inbox.threadQuery || "").trim().toLocaleLowerCase("id-ID");
    const visibleMessages = query
      ? (messages || []).filter((message) => String(message.body || "").toLocaleLowerCase("id-ID").includes(query))
      : (messages || []);
    const count = document.getElementById("messageSearchCount");
    if (count) count.textContent = query ? visibleMessages.length + " / " + messages.length : "";
    if (!messages?.length) {
      feed.innerHTML = '<div class="message-feed-empty">Belum ada pesan. Mulai percakapan dengan menyapa kontak ini.</div>';
      return;
    }
    if (!visibleMessages.length) {
      feed.innerHTML = '<div class="message-feed-empty">Tidak ada pesan yang cocok dengan pencarian.</div>';
      return;
    }
    feed.innerHTML = visibleMessages.map((message) => {
      const mine = current.type === "demo" ? message.sender === "me" : message.sender_id === inbox.user?.id;
      const report = current.type === "real" && !mine
        ? '<button type="button" class="message-report-button" data-report-message="' + escapeHTML(message.id) + '">Report</button>' : "";
      const attachments = message.attachments || (message.attachment ? [message.attachment] : []);
      const attachmentMarkup = attachments.map((attachment) =>
        '<div class="message-attachment" data-attachment-container="' + escapeHTML(attachment.id) + '">' +
          '<button type="button" class="message-attachment-open" data-open-image="' + escapeHTML(attachment.id) + '" aria-label="Buka gambar" title="Buka gambar">' +
            '<span aria-hidden="true">▧</span><span>Lihat gambar</span><small>Image attachment</small>' +
          '</button></div>'
      ).join("");
      let translationMarkup = "";
      if (!mine && message.body) {
        const targetLanguage = getCurrentLanguage();
        const translationKey = String(message.id) + "|" + targetLanguage;
        const translation = inbox.translations.get(translationKey);
        const hidden = inbox.hiddenTranslations.has(translationKey);
        translationMarkup =
          '<div class="message-translation-tools" data-i18n-skip>' +
            '<button type="button" class="message-translate-button" data-translate-message="' + escapeHTML(message.id) + '" title="' + escapeHTML(translate("Translate", targetLanguage)) + '">' +
              escapeHTML(translate("Translate", targetLanguage)) +
            '</button>' +
            (translation
              ? '<div class="message-translation-result"' + (hidden ? ' hidden' : '') + '>' +
                  '<small>' + escapeHTML(translation.alreadyInTarget
                    ? translate("Already in selected language", targetLanguage)
                    : translate("Translated to", targetLanguage) + " · " + targetLanguage) + '</small>' +
                  (translation.alreadyInTarget ? "" :
                    '<p data-i18n-skip lang="' + escapeHTML(targetLanguage) + '" dir="' + (targetLanguage === "ar" ? "rtl" : "ltr") + '">' + escapeHTML(translation.text) + '</p>') +
                '</div>' +
                '<button type="button" class="message-translation-toggle" data-toggle-translation="' + escapeHTML(message.id) + '">' +
                  escapeHTML(translate(hidden ? "Show translation" : "Hide translation", targetLanguage)) +
                '</button>'
              : '') +
          '</div>';
      }
      return '<article class="message-row ' + (mine ? "is-mine" : "is-theirs") + '">' +
        '<div class="message-bubble">' + (message.body ? '<p data-i18n-skip>' + escapeHTML(message.body) + '</p>' : '') +
          attachmentMarkup +
          '<div class="message-bubble-meta"><time>' + escapeHTML(formatTime(message.created_at)) + '</time>' +
          (message.edited_at ? '<span>edited</span>' : '') + report + '</div>' +
          translationMarkup + '</div></article>';
    }).join("");
    if (wasNearBottom || query) feed.scrollTop = feed.scrollHeight;
    else feed.scrollTop = previousTop;
  }

  async function translateMessage(messageId, button) {
    const current = inbox.current;
    if (!current) return;
    const sourceMessages = current.type === "demo" ? current.demoMessages : inbox.messages;
    const message = (sourceMessages || []).find((item) => String(item.id) === String(messageId));
    if (!message?.body) return;
    const targetLanguage = getCurrentLanguage();
    const key = String(message.id) + "|" + targetLanguage;
    if (inbox.translations.has(key)) {
      inbox.hiddenTranslations.delete(key);
      renderThreadMessages();
      return;
    }
    if (button) {
      button.disabled = true;
      button.setAttribute("aria-busy", "true");
    }
    const container = button?.closest(".message-translation-tools");
    let progress = container?.querySelector(".message-translation-progress");
    if (!progress && container) {
      progress = document.createElement("small");
      progress.className = "message-translation-progress";
      progress.setAttribute("role", "status");
      progress.setAttribute("aria-live", "polite");
      container.append(progress);
    }
    if (progress) progress.textContent = translate("Checking message language on this device…", targetLanguage);
    try {
      const result = await translateIncomingMessage(message.body, targetLanguage, (detail) => {
        if (!progress?.isConnected) return;
        const percent = Math.max(0, Math.min(100, Math.round(Number(detail.progress || 0) * 100)));
        progress.textContent = translate(detail.phase === "detect" ? "Detecting language…" : "Preparing translation on this device…", targetLanguage) +
          (percent > 0 ? " " + percent + "%" : "");
      });
      if (result.alreadyInTarget) {
        inbox.translations.set(key, result);
        inbox.hiddenTranslations.delete(key);
      } else {
        inbox.translations.set(key, result);
        inbox.hiddenTranslations.delete(key);
      }
      renderThreadMessages();
      setStatus(result.alreadyInTarget
        ? translate("This message is already in the selected language.", targetLanguage)
        : translate("Translation appears below the original message. It stays on this device.", targetLanguage), "success");
    } catch (error) {
      if (progress?.isConnected) progress.textContent = error.message || translate("Translation is unavailable.", targetLanguage);
      setStatus(error.message || translate("Translation is unavailable.", targetLanguage), "warning");
    } finally {
      if (button?.isConnected) {
        button.disabled = false;
        button.removeAttribute("aria-busy");
      }
    }
  }

  function toggleTranslation(messageId) {
    const key = String(messageId) + "|" + getCurrentLanguage();
    if (!inbox.translations.has(key)) return;
    if (inbox.hiddenTranslations.has(key)) inbox.hiddenTranslations.delete(key);
    else inbox.hiddenTranslations.add(key);
    renderThreadMessages();
  }

  async function openMessageImage(attachmentId, container) {
    const found = findAttachmentMessage(attachmentId);
    if (!found || !container || container.dataset.loading === "true") return;
    const { attachment } = found;
    const button = container.querySelector("[data-open-image]");
    container.dataset.loading = "true";
    if (button) button.disabled = true;
    try {
      let imageUrl = "";
      if (inbox.current?.type === "demo") {
        imageUrl = attachment.demoUrl;
      } else {
        const result = await platform.messages.openImage(attachment.id);
        if (result.error) throw result.error;
        imageUrl = URL.createObjectURL(result.blob);
        inbox.imageUrls.set(attachment.id, imageUrl);
      }
      if (!imageUrl) throw new Error("Gambar tidak tersedia.");
      container.replaceChildren();
      const frame = document.createElement("div");
      frame.className = "message-attachment-frame";
      const image = document.createElement("img");
      image.src = imageUrl;
      image.alt = "Lampiran gambar";
      image.decoding = "async";
      image.loading = "eager";
      frame.append(image);
      const footer = document.createElement("div");
      footer.className = "message-attachment-frame-actions";
      const info = document.createElement("small");
      info.textContent = "Gambar";
      const close = document.createElement("button");
      close.type = "button";
      close.dataset.closeImage = attachment.id;
      close.textContent = "×";
      close.setAttribute("aria-label", "Tutup gambar");
      close.title = "Tutup gambar";
      footer.append(info, close);
      container.append(frame, footer);
    } catch (error) {
      container.innerHTML = '<div class="message-attachment-expired">' + escapeHTML(error.message || "Gambar tidak dapat dibuka.") + '</div>';
    } finally {
      delete container.dataset.loading;
      if (button?.isConnected) button.disabled = false;
    }
  }

  function closeMessageImage(attachmentId, container) {
    const url = inbox.imageUrls.get(attachmentId);
    if (url) {
      URL.revokeObjectURL(url);
      inbox.imageUrls.delete(attachmentId);
    }
    const found = findAttachmentMessage(attachmentId);
    if (!found || !container) return;
    container.innerHTML =
      '<button type="button" class="message-attachment-open" data-open-image="' + escapeHTML(attachmentId) + '" aria-label="Buka gambar" title="Buka gambar">' +
        '<span aria-hidden="true">▧</span><span>Lihat gambar</span><small>Image attachment</small>' +
      '</button>';
  }

  function togglePinnedConversation() {
    if (!inbox.current) return;
    const key = inbox.current.type + ":" + inbox.current.id;
    const wasPinned = inbox.pinnedIds.has(key);
    if (wasPinned) inbox.pinnedIds.delete(key);
    else inbox.pinnedIds.add(key);
    try {
      localStorage.setItem(inbox.pinnedStorageKey, JSON.stringify([...inbox.pinnedIds]));
    } catch {
      setStatus("Pin preference could not be saved in this browser.", "warning");
    }
    renderConversationList();
    const button = document.querySelector('[data-message-menu-action="pin"]');
    if (button) {
      const pinned = inbox.pinnedIds.has(key);
      button.setAttribute("aria-checked", String(pinned));
      const label = button.querySelector("span:last-child");
      if (label) label.textContent = pinned ? "Lepas sematan" : "Sematkan percakapan";
    }
    setStatus(wasPinned ? "Conversation unpinned." : "Conversation pinned to the top.");
  }

  function messageKebabMenu(selection) {
    const pinned = inbox.pinnedIds.has(selection.type + ":" + selection.id);
    const isReal = selection.type === "real";
    const items = [
      '<button type="button" role="menuitemcheckbox" aria-checked="' + String(pinned) + '" data-message-menu-action="pin"><span class="message-menu-item-icon" aria-hidden="true">⌖</span><span>' + (pinned ? "Lepas sematan" : "Sematkan percakapan") + '</span></button>',
      '<button type="button" role="menuitem" data-message-menu-action="search"><span class="message-menu-item-icon" aria-hidden="true">⌕</span><span>Cari dalam percakapan</span></button>',
      '<button type="button" role="menuitem" data-message-menu-action="copy-contact"><span class="message-menu-item-icon" aria-hidden="true">⧉</span><span>Salin informasi kontak</span></button>',
      '<button type="button" role="menuitem" data-message-menu-action="export"><span class="message-menu-item-icon" aria-hidden="true">⇩</span><span>Ekspor riwayat chat (.txt)</span></button>',
      '<button type="button" role="menuitem" data-message-menu-action="clear-draft"><span class="message-menu-item-icon" aria-hidden="true">⌫</span><span>Hapus draft pesan</span></button>',
    ];
    if (isReal) {
      items.push(
        '<button type="button" role="menuitem" data-message-menu-action="report"><span class="message-menu-item-icon" aria-hidden="true">⚑</span><span>Laporkan pesan terbaru</span></button>',
        '<button type="button" role="menuitem" data-message-menu-action="archive"><span class="message-menu-item-icon" aria-hidden="true">▣</span><span>Arsipkan percakapan</span></button>',
        '<button type="button" role="menuitem" data-message-menu-action="block"><span class="message-menu-item-icon" aria-hidden="true">⊘</span><span>Blokir kontak</span></button>',
      );
    }
    return '<div class="message-menu-wrap">' +
      '<button type="button" class="message-kebab-button" data-message-menu-toggle aria-label="Buka menu percakapan" title="Menu percakapan" aria-haspopup="menu" aria-expanded="false" aria-controls="messageConversationMenu">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>' +
      '</button>' +
      '<div class="message-menu-dropdown" id="messageConversationMenu" role="menu" aria-label="Menu percakapan" hidden>' +
        items.join("") +
      '</div></div>';
  }

  function closeMessageMenu(restoreFocus = false) {
    const wrap = document.querySelector(".message-menu-wrap");
    if (!wrap) return false;
    const toggle = wrap.querySelector("[data-message-menu-toggle]");
    const menu = wrap.querySelector(".message-menu-dropdown");
    const wasOpen = Boolean(menu && !menu.hidden);
    if (menu) menu.hidden = true;
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    if (restoreFocus && wasOpen) toggle?.focus({ preventScroll: true });
    return wasOpen;
  }

  function setMessageMenuOpen(open, focusFirst = false) {
    const wrap = document.querySelector(".message-menu-wrap");
    if (!wrap) return;
    const toggle = wrap.querySelector("[data-message-menu-toggle]");
    const menu = wrap.querySelector(".message-menu-dropdown");
    if (!toggle || !menu) return;
    menu.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open && focusFirst) menu.querySelector("button:not(:disabled)")?.focus({ preventScroll: true });
    if (!open) toggle.focus({ preventScroll: true });
  }

  async function copyMessageContactDetails() {
    const current = inbox.current;
    if (!current) return;
    const contact = current.contact || {};
    const name = String(contact.name || contact.contact_name || current.name || "Gicomm contact");
    const username = String(contact.username || contact.contact_username || "");
    const role = String(contact.role || (contact.contact_role === "seller" ? "Seller" : contact.contact_role === "buyer" ? "Buyer" : contact.role) || "Gicomm member");
    const lines = ["Gicomm contact", "Name: " + name];
    if (username) lines.push("Username: @" + username.replace(/^@/, ""));
    lines.push("Role: " + role, "Conversation ID: " + current.id);
    const value = lines.join("\n");
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const field = document.createElement("textarea");
        field.value = value;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.append(field);
        field.select();
        const copied = document.execCommand("copy");
        field.remove();
        if (!copied) throw new Error("Clipboard tidak tersedia di browser ini.");
      }
      setStatus("Informasi kontak berhasil disalin.");
    } catch (error) {
      setStatus(error.message || "Informasi kontak tidak dapat disalin.", "error");
    }
  }

  function exportConversationHistory() {
    const current = inbox.current;
    if (!current) return;
    const messages = current.type === "demo" ? (current.demoMessages || []) : inbox.messages;
    const contact = current.contact || {};
    const name = String(contact.name || contact.contact_name || "Gicomm contact");
    const rows = (messages || []).map((message) => {
      const sender = current.type === "demo"
        ? (message.sender === "me" ? "You" : name)
        : (message.sender_id === inbox.user?.id ? "You" : name);
      const time = new Date(message.created_at || Date.now()).toLocaleString("id-ID");
      const attachments = message.attachments || (message.attachment ? [message.attachment] : []);
      const attachmentText = attachments.length ? " [Lampiran gambar: " + attachments.length + "]" : "";
      return "[" + time + "] " + sender + ": " + String(message.body || "") + attachmentText;
    });
    const contents = ["Gicomm chat export", "Contact: " + name, "Conversation ID: " + current.id, "", ...rows].join("\n");
    const blob = new Blob([contents], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeName = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "contact";
    link.href = url;
    link.download = "gicomm-chat-" + safeName + ".txt";
    link.style.display = "none";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("Ekspor riwayat chat berhasil dibuat.");
  }

  function clearCurrentDraft() {
    const key = conversationDraftKey(inbox.current);
    if (!key) return;
    inbox.drafts.delete(key);
    const input = document.getElementById("messageInput");
    if (input) {
      input.value = "";
      input.style.height = "auto";
    }
    clearPendingImage();
    updateComposerControls();
    setStatus("Draft pesan dihapus. Riwayat chat tetap tersimpan.");
  }

  function setConversationSearchOpen(open) {
    inbox.threadSearchOpen = Boolean(open && inbox.current);
    const bar = document.getElementById("messageThreadSearchBar");
    const input = document.getElementById("messageThreadSearch");
    if (bar) bar.hidden = !inbox.threadSearchOpen;
    if (!inbox.threadSearchOpen) {
      inbox.threadQuery = "";
      if (input) input.value = "";
      renderThreadMessages();
      return;
    }
    requestAnimationFrame(() => {
      if (!inbox.threadSearchOpen || !input?.isConnected) return;
      input.focus({ preventScroll: true });
      bar?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  }

  function handleMessageMenuAction(action) {
    const current = inbox.current;
    if (!current) return;
    closeMessageMenu(false);
    if (action === "pin") {
      togglePinnedConversation();
      return;
    }
    if (action === "search") {
      setConversationSearchOpen(true);
      return;
    }
    if (action === "copy-contact") {
      void copyMessageContactDetails();
      return;
    }
    if (action === "export") {
      exportConversationHistory();
      return;
    }
    if (action === "clear-draft") {
      clearCurrentDraft();
      return;
    }
    if (action === "archive" && current.type === "real") {
      void archiveCurrentConversation();
      return;
    }
    if (action === "block" && current.type === "real") {
      void blockCurrentConversation();
      return;
    }
    if (action === "report" && current.type === "real") {
      const latestReceived = [...inbox.messages].reverse().find((message) => message.sender_id !== inbox.user?.id);
      if (latestReceived) void reportMessage(latestReceived.id);
      else setStatus("Belum ada pesan masuk yang dapat dilaporkan.", "warning");
    }
  }

  function conversationDraftKey(selection) {
    return selection?.type && selection?.id ? selection.type + ":" + selection.id : "";
  }

  function saveCurrentDraft() {
    const key = conversationDraftKey(inbox.current);
    if (!key) return;
    const text = String(document.getElementById("messageInput")?.value || "");
    const file = inbox.pendingFile;
    if (text || file) inbox.drafts.set(key, { text, file });
    else inbox.drafts.delete(key);
  }

  function restoreConversationDraft(selection) {
    const draft = inbox.drafts.get(conversationDraftKey(selection));
    const input = document.getElementById("messageInput");
    if (input) {
      input.value = draft?.text || "";
      input.style.height = "auto";
      input.style.height = Math.min(input.scrollHeight, 132) + "px";
    }
    if (draft?.file) {
      inbox.pendingFile = draft.file;
      inbox.pendingPreviewUrl = URL.createObjectURL(draft.file);
      renderPendingImagePreview();
    }
    const hint = document.getElementById("messageCharacterHint");
    if (hint) hint.textContent = (input?.value.length ? input.value.length + " / 2,000 · " : "") + "↵ · Shift+↵ baris baru";
    updateComposerControls();
  }

  function appendMessageOnce(message) {
    if (!message?.id) return;
    if (!inbox.messages.some((item) => item.id === message.id)) {
      inbox.messages.push(message);
      inbox.messages.sort((a, b) =>
        String(a.created_at).localeCompare(String(b.created_at)) ||
        String(a.id).localeCompare(String(b.id)));
    }
  }

  async function selectConversation(selection) {
    closeMessageMenu(false);
    if (!selection?.id || !["demo","real"].includes(selection.type)) {
      setStatus("Pilih percakapan Gicomm yang valid.", "error");
      return;
    }
    if (inbox.current?.id === selection.id && inbox.current?.type === selection.type) return;
    const contact = selection.type === "demo"
      ? inbox.demos.find((item) => item.id === selection.id)
      : inbox.conversations.find((item) => item.id === selection.id);
    if (!contact) {
      setStatus("Percakapan sudah tidak tersedia. Segarkan daftar lalu coba lagi.", "warning");
      renderConversationList();
      return;
    }
    saveCurrentDraft();
    const selectionToken = ++inbox.selectionSequence;
    stopInboxPolling();
    const input = document.getElementById("messageInput");
    if (input) input.value = "";
    clearPendingImage();
    for (const url of inbox.imageUrls.values()) URL.revokeObjectURL(url);
    inbox.imageUrls.clear();
    inbox.current = selection;
    document.body.classList.add("message-thread-active");
    inbox.messages = [];
    inbox.threadQuery = "";
    inbox.threadSearchOpen = false;
    const threadSearch = document.getElementById("messageThreadSearch");
    const threadSearchBar = document.getElementById("messageThreadSearchBar");
    if (threadSearch) threadSearch.value = "";
    if (threadSearchBar) threadSearchBar.hidden = true;
    const thread = document.getElementById("messageThread");
    const empty = document.getElementById("messageChatEmpty");
    if (!thread || !empty) return;
    setDialogExpanded(true);
    empty.hidden = true;
    thread.hidden = false;

    if (selection.type === "demo") {
      inbox.current = { type: "demo", id: contact.id, contact, demoMessages: contact.messages };
      document.getElementById("messageThreadActions").innerHTML = '<span class="message-demo-pill">DEMO CHAT</span>' + messageKebabMenu(inbox.current);
      document.getElementById("messagePeerRole").textContent = contact.role + " · Demo account";
      document.getElementById("messageComposerWrap").hidden = false;
      inbox.messages = [];
    } else {
      inbox.current = { type: "real", id: contact.id, contact };
      document.getElementById("messagePeerRole").textContent =
        (contact.contact_role === "seller" ? "Seller" : "Buyer") +
        (contact.contact_username ? " · @" + contact.contact_username : "");
      document.getElementById("messageThreadActions").innerHTML = messageKebabMenu(inbox.current);
      document.getElementById("messageComposerWrap").hidden = Boolean(contact.blocked_by_me);
    }

    const peerName = contact.name || contact.contact_name;
    document.getElementById("messagePeerName").textContent = peerName;
    const initials = String(peerName).split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
    document.getElementById("messagePeerAvatar").textContent = initials || "G";
    const feed = document.getElementById("messageFeed");
    if (feed) feed.scrollTop = 0;
    if (selection.type === "real" && feed) {
      feed.innerHTML = '<div class="message-feed-empty">Memuat pesan…</div>';
    } else {
      renderThreadMessages();
    }
    renderConversationList();
    restoreConversationDraft(inbox.current);

    if (selection.type === "real") {
      const result = await platform.messages.listMessages(selection.id);
      if (selectionToken !== inbox.selectionSequence || !dialog.open || dialog.dataset.mode !== "messages") return;
      if (result.error) {
        const feed = document.getElementById("messageFeed");
        if (feed) feed.innerHTML = '<div class="message-feed-empty">Pesan belum dapat dimuat.<br><button type="button" class="message-retry-button" data-message-retry>Coba lagi</button></div>';
        setStatus(result.error.message || "Pesan tidak dapat dimuat.", "error");
      } else {
        inbox.messages = result.data || [];
        renderThreadMessages();
      }
      void platform.messages.markRead(selection.id);
      startInboxPolling(selectionToken);
    }

    if (selectionToken !== inbox.selectionSequence || !dialog.open || dialog.dataset.mode !== "messages") return;
    if (!document.getElementById("messageComposerWrap").hidden) input?.focus({ preventScroll: true });
  }

  function updateComposerControls() {
    const input = document.getElementById("messageInput");
    const sendButton = document.getElementById("messageSendButton");
    const attachButton = document.getElementById("messageAttachButton");
    const fileInput = document.getElementById("messageImageInput");
    const hasContent = Boolean(String(input?.value || "").trim() || inbox.pendingFile);
    if (input) input.disabled = inbox.sending;
    if (attachButton) attachButton.disabled = inbox.sending;
    if (fileInput) fileInput.disabled = inbox.sending;
    if (!sendButton) return;
    sendButton.disabled = inbox.sending || !hasContent;
    sendButton.setAttribute("aria-disabled", String(sendButton.disabled));
  }

  function bindMessageWorkspace() {
    const search = document.getElementById("messageConversationSearch");
    search?.addEventListener("input", () => {
      inbox.query = search.value;
      renderConversationList();
    });
    const threadSearch = document.getElementById("messageThreadSearch");
    threadSearch?.addEventListener("input", () => {
      inbox.threadQuery = threadSearch.value;
      renderThreadMessages();
    });
    const contactSearch = document.getElementById("messageContactSearch");
    const findButton = document.getElementById("messageFindContacts");
    const performSearch = () => void searchMarketplaceContacts(contactSearch?.value || "");
    findButton?.addEventListener("click", performSearch);
    contactSearch?.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        performSearch();
      }
    });

    const input = document.getElementById("messageInput");
    input?.addEventListener("input", () => {
      input.style.height = "auto";
      input.style.height = Math.min(input.scrollHeight, 132) + "px";
      const hint = document.getElementById("messageCharacterHint");
      if (hint) hint.textContent = input.value.length + " / 2,000 · ↵ · Shift+↵ baris baru";
      updateComposerControls();
    });
    input?.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        void sendCurrentMessage();
      }
    });

    const fileInput = document.getElementById("messageImageInput");
    document.getElementById("messageAttachButton")?.addEventListener("click", () => fileInput?.click());
    fileInput?.addEventListener("change", () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
        setStatus("Pilih gambar JPG, PNG, WebP, atau AVIF.", "error");
        fileInput.value = "";
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        setStatus("Ukuran gambar maksimal 8 MB.", "error");
        fileInput.value = "";
        return;
      }
      clearPendingImage();
      inbox.pendingFile = file;
      inbox.pendingPreviewUrl = URL.createObjectURL(file);
      renderPendingImagePreview();
      updateComposerControls();
      setStatus("Gambar siap dikirim.");
    });

    document.getElementById("messageComposer")?.addEventListener("submit", (event) => {
      event.preventDefault();
      void sendCurrentMessage();
    });
    updateComposerControls();
  }

  function renderPendingImagePreview() {
    const preview = document.getElementById("messageImagePreview");
    if (!preview || !inbox.pendingFile || !inbox.pendingPreviewUrl) return;
    preview.hidden = false;
    preview.innerHTML =
      '<img src="' + escapeHTML(inbox.pendingPreviewUrl) + '" alt="Image preview">' +
      '<span><strong>' + escapeHTML(inbox.pendingFile.name) + '</strong><small>' +
        escapeHTML((inbox.pendingFile.size / (1024 * 1024)).toFixed(2) + " MB") +
      '</small></span><button type="button" data-image-remove aria-label="Remove selected image">×</button>';
  }

  function clearPendingImage() {
    if (inbox.pendingPreviewUrl) URL.revokeObjectURL(inbox.pendingPreviewUrl);
    inbox.pendingPreviewUrl = null;
    inbox.pendingFile = null;
    const preview = document.getElementById("messageImagePreview");
    if (preview) {
      preview.hidden = true;
      preview.replaceChildren();
    }
    const fileInput = document.getElementById("messageImageInput");
    if (fileInput) fileInput.value = "";
    updateComposerControls();
  }

  async function searchMarketplaceContacts(query) {
    if (!inbox.user) {
      setStatus("Sign in untuk mencari kontak Gicomm.", "warning");
      return;
    }
    const results = document.getElementById("messageContactResults");
    const button = document.getElementById("messageFindContacts");
    if (button) button.disabled = true;
    if (results) results.innerHTML = '<small>Searching contacts…</small>';
    try {
      const response = await platform.messages.listContacts(String(query || "").trim());
      if (response.error) throw response.error;
      inbox.contactResults = response.data || [];
      if (!results) return;
      results.innerHTML = inbox.contactResults.length
        ? inbox.contactResults.map((contact) =>
          '<button type="button" data-start-conversation="' + escapeHTML(contact.id) + '">' +
            '<span class="message-contact-avatar">' + escapeHTML(String(contact.display_name || "G").slice(0, 1).toUpperCase()) + '</span>' +
            '<span><strong>' + escapeHTML(contact.display_name) + '</strong><small>' +
              escapeHTML(contact.role === "seller" ? "Seller" : "Buyer") +
              (contact.username ? " · @" + escapeHTML(contact.username) : "") + '</small></span><b>+</b></button>'
        ).join("")
        : '<small>No active buyers or sellers matched that search.</small>';
    } catch (error) {
      if (results) results.innerHTML = '<small>' + escapeHTML(error.message || "Contact search failed.") + '</small>';
    } finally {
      if (button) button.disabled = false;
    }
  }

  async function startConversation(contactId) {
    try {
      const result = await platform.messages.createConversation(contactId);
      if (result.error) throw result.error;
      const created=result.data;
      if(!created?.id) throw new Error("Server did not confirm the conversation.");
      try {
        await refreshConversations();
      } catch(error) {
        setStatus("Percakapan sudah dibuat, tetapi daftar inbox belum dapat diperbarui: "+(error.message||"coba lagi."),"warning");
      }
      if(!inbox.conversations.some((item)=>item.id===created.id)) {
        inbox.conversations.unshift({
          id:created.id,
          contact_id:created.contact_id||contactId,
          contact_name:created.contact_name||inbox.contactResults.find((item)=>item.id===contactId)?.display_name||"Gicomm member",
          contact_role:created.contact_role||inbox.contactResults.find((item)=>item.id===contactId)?.role||"buyer",
          created_at:new Date().toISOString(),
          updated_at:new Date().toISOString(),
          last_message:"",
          last_message_at:null,
          unread_count:0,
        });
      }
      await selectConversation({ type: "real", id: created.id });
      const results = document.getElementById("messageContactResults");
      if (results) results.innerHTML = "";
      setStatus("Conversation ready.");
    } catch (error) {
      setStatus(error.message || "Percakapan tidak dapat dibuat.", "error");
    }
  }

  async function refreshConversations(selectionToken = inbox.selectionSequence) {
    if (!inbox.user) return;
    const result = await platform.messages.listConversations();
    if (result.error) throw result.error;
    if (selectionToken !== inbox.selectionSequence || !dialog.open || dialog.dataset.mode !== "messages") return;
    inbox.conversations = result.data || [];
    renderConversationList();
  }

  async function sendCurrentMessage() {
    if (inbox.sending || !inbox.current) return;
    const input = document.getElementById("messageInput");
    const sendButton = document.getElementById("messageSendButton");
    const text = String(input?.value || "").trim();
    const file = inbox.pendingFile;
    const viewMode = "full";
    if (!text && !file) return;
    if (text && unsafeLinkText(text)) {
      setStatus("Tautan tidak aman. Gunakan HTTPS publik dan hindari URL lokal atau pemendek tautan.", "error");
      return;
    }

    const current = { ...inbox.current };
    const draftKey = conversationDraftKey(current);
    const selectionToken = inbox.selectionSequence;
    const isStillCurrent = () =>
      selectionToken === inbox.selectionSequence &&
      inbox.current?.id === current.id &&
      inbox.current?.type === current.type &&
      dialog.open && dialog.dataset.mode === "messages";
    let textSent = false;
    let imageSent = false;
    let conversationRefreshFailed = false;

    inbox.sending = true;
    inbox.drafts.delete(draftKey);
    if (input) input.value = "";
    clearPendingImage();
    const hintAtStart = document.getElementById("messageCharacterHint");
    if (hintAtStart) hintAtStart.textContent = "↵ · Shift+↵ baris baru";
    if (sendButton) {
      sendButton.disabled = true;
      sendButton.setAttribute("aria-busy", "true");
    }

    try {
      if (text) {
        if (current.type === "demo") {
          const contact = inbox.demos.find((item) => item.id === current.id);
          if (!contact) throw new Error("Kontak demo tidak tersedia.");
          contact.messages.push({
            id: "demo-" + crypto.randomUUID(),
            sender: "me",
            body: text,
            created_at: new Date().toISOString(),
          });
          textSent = true;
          if (isStillCurrent()) inbox.current.demoMessages = contact.messages;
          saveDemoInbox();
        } else {
          const result = await platform.messages.sendMessage(current.id, text);
          if (result.error) throw result.error;
          if (!result.data?.id) throw new Error("Pesan belum mendapat konfirmasi dari server.");
          textSent = true;
          if (isStillCurrent()) appendMessageOnce(result.data);
          try { await refreshConversations(selectionToken); }
          catch { conversationRefreshFailed = true; }
        }
      }

      if (file) {
        if (current.type === "demo") {
          const contact = inbox.demos.find((item) => item.id === current.id);
          if (!contact) throw new Error("Kontak demo tidak tersedia.");
          const demoUrl = URL.createObjectURL(file);
          inbox.demoImageUrls.add(demoUrl);
          contact.messages.push({
            id: "demo-image-" + crypto.randomUUID(),
            sender: "me",
            body: "",
            created_at: new Date().toISOString(),
            attachment: {
              id: "demo-attachment-" + crypto.randomUUID(),
              mime_type: file.type,
              size_bytes: file.size,
              view_mode: "full",
              demoUrl,
            },
          });
          if (isStillCurrent()) inbox.current.demoMessages = contact.messages;
          saveDemoInbox();
          imageSent = true;
        } else {
          const result = await platform.messages.uploadImage(current.id, file, viewMode);
          if (result.error) throw result.error;
          if (!result.data?.id) throw new Error("Gambar belum mendapat konfirmasi dari server.");
          imageSent = true;
          if (isStillCurrent()) appendMessageOnce(result.data);
          try { await refreshConversations(selectionToken); }
          catch { conversationRefreshFailed = true; }
        }
      }

      if (isStillCurrent()) {
        const hint = document.getElementById("messageCharacterHint");
        if (hint) hint.textContent = "↵ · Shift+↵ baris baru";
        const sentMessage=textSent&&imageSent?"Pesan dan gambar terkirim.":imageSent?"Gambar terkirim.":"Pesan terkirim.";
        setStatus(conversationRefreshFailed?sentMessage+" Inbox belum sempat diperbarui; pesan tetap tersimpan.":sentMessage,conversationRefreshFailed?"warning":"");
        renderThreadMessages();
      } else if (dialog.open && dialog.dataset.mode === "messages") {
        const contactName = current.contact?.contact_name || inbox.demos.find((item) => item.id === current.id)?.name || "kontak sebelumnya";
        setStatus("Pesan terkirim ke " + contactName + ".");
      }
    } catch (error) {
      const remainingDraft = { text: textSent ? "" : text, file: imageSent ? null : file };
      if (remainingDraft.text || remainingDraft.file) inbox.drafts.set(draftKey, remainingDraft);
      else inbox.drafts.delete(draftKey);

      if (isStillCurrent()) {
        if (input) input.value = remainingDraft.text;
        if (remainingDraft.file) {
          inbox.pendingFile = remainingDraft.file;
          inbox.pendingPreviewUrl = URL.createObjectURL(remainingDraft.file);
          renderPendingImagePreview();
        }
        if (textSent) renderThreadMessages();
        updateComposerControls();
        const failureMessage = textSent && file && !imageSent
          ? "Pesan teks terkirim, tetapi gambar belum berhasil. Lampiran tetap tersimpan sebagai draft: " + (error.message || "coba lagi.")
          : textSent
            ? "Pesan terkirim, tetapi daftar percakapan belum berhasil diperbarui: " + (error.message || "coba lagi.")
            : file && !text
              ? "Gambar tidak dapat dikirim. Lampiran tetap tersimpan sebagai draft: " + (error.message || "coba lagi.")
              : error.message || "Pesan tidak dapat dikirim. Draft tetap tersimpan.";
        setStatus(failureMessage, textSent ? "warning" : "error");
      } else {
        setStatus("Pengiriman ke kontak sebelumnya gagal. Draft tetap tersimpan saat kamu kembali ke percakapan tersebut.", "warning");
      }
    } finally {
      inbox.sending = false;
      if (sendButton?.isConnected) sendButton.removeAttribute("aria-busy");
      updateComposerControls();
      if (isStillCurrent()) input?.focus({ preventScroll: true });
    }
  }

  function returnToConversationList() {
    closeMessageMenu(false);
    setConversationSearchOpen(false);
    document.body.classList.remove("message-thread-active");
    saveCurrentDraft();
    stopInboxPolling();
    inbox.selectionSequence += 1;
    inbox.current = null;
    inbox.messages = [];
    const input = document.getElementById("messageInput");
    if (input) input.value = "";
    clearPendingImage();
    const thread = document.getElementById("messageThread");
    const empty = document.getElementById("messageChatEmpty");
    if (thread) thread.hidden = true;
    if (empty) empty.hidden = false;
    setDialogExpanded(false);
    renderConversationList();
    setStatus("Draft percakapan tersimpan. Pilih kontak untuk melanjutkan.");
  }

  async function archiveCurrentConversation() {
    const current=inbox.current;
    if (!current || current.type !== "real") return;
    if (!window.confirm("Archive this conversation from your inbox?")) return;
    const selectionToken=inbox.selectionSequence;
    const result = await platform.messages.archiveConversation(current.id);
    if (result.error) {
      setStatus(result.error.message || "Percakapan tidak dapat diarsipkan.", "error");
      return;
    }
    let refreshFailed=false;
    try { await refreshConversations(); } catch { refreshFailed=true; }
    if(selectionToken===inbox.selectionSequence&&inbox.current?.id===current.id) {
      inbox.current = null;
      document.body.classList.remove("message-thread-active");
      stopInboxPolling();
      document.getElementById("messageThread").hidden = true;
      document.getElementById("messageChatEmpty").hidden = false;
    }
    setStatus(refreshFailed?"Conversation archived, but the inbox list could not be refreshed.":"Conversation archived.",refreshFailed?"warning":"");
  }

  async function blockCurrentConversation() {
    const current=inbox.current;
    if (!current || current.type !== "real") return;
    if (!window.confirm("Block this contact? They will no longer be able to message you.")) return;
    const selectionToken=inbox.selectionSequence;
    const result = await platform.messages.blockConversation(current.id);
    if (result.error) {
      setStatus(result.error.message || "Kontak tidak dapat diblokir.", "error");
      return;
    }
    let refreshFailed=false;
    try { await refreshConversations(); } catch { refreshFailed=true; }
    if(selectionToken===inbox.selectionSequence&&inbox.current?.id===current.id) {
      inbox.current = null;
      document.body.classList.remove("message-thread-active");
      stopInboxPolling();
      document.getElementById("messageThread").hidden = true;
      document.getElementById("messageChatEmpty").hidden = false;
    }
    setStatus(refreshFailed?"Contact blocked, but the inbox list could not be refreshed.":"Contact blocked.",refreshFailed?"warning":"");
  }

  async function reportMessage(messageId) {
    const reason = window.prompt("Report reason: spam, scam, illegal_link, harassment, or other", "spam");
    if (!reason) return;
    const normalized = reason.trim().toLowerCase();
    if (!["spam", "scam", "illegal_link", "harassment", "other"].includes(normalized)) {
      setStatus("Report reason is not valid.", "error");
      return;
    }
    const result = await platform.messages.reportMessage(messageId, normalized);
    if (result.error) {
      setStatus(result.error.message || "Report could not be submitted.", "error");
      return;
    }
    setStatus("Report submitted to Gicomm moderation.");
  }

  function startInboxPolling(selectionToken = inbox.selectionSequence) {
    stopInboxPolling();
    if (!inbox.current || inbox.current.type !== "real") return;
    const conversationId = inbox.current.id;
    inbox.poll = window.setInterval(async () => {
      const isActive = () => selectionToken === inbox.selectionSequence &&
        dialog.open && dialog.dataset.mode === "messages" &&
        inbox.current?.type === "real" && inbox.current.id === conversationId;
      if (!isActive()) return;
      try {
        await refreshConversations(selectionToken);
        if (!isActive()) return;
        const result = await platform.messages.listMessages(conversationId);
        if (result.error || !isActive()) return;
        const nextMessages = result.data || [];
        const fingerprint = (items) => items.map((item) => [
          item.id, item.body, item.edited_at,
          (item.attachments || (item.attachment ? [item.attachment] : [])).map((attachment) => attachment.id).join(","),
        ].join(":")).join("|");
        if (fingerprint(nextMessages) !== fingerprint(inbox.messages)) {
          inbox.messages = nextMessages;
          renderThreadMessages();
        }
      } catch {
        // Keep the current thread visible during a transient polling failure.
      }
    }, 10000);
  }

  function stopInboxPolling() {
    if (inbox.poll) window.clearInterval(inbox.poll);
    inbox.poll = null;
  }

  function handleDialogClick(event) {
    const target = event.target.closest("button, a");
    if (!target) return;
    if (target.id === "messageFindContacts" || target.id === "messageSendButton") return;
    if (target.hasAttribute("data-message-menu-toggle")) {
      const menu = target.parentElement?.querySelector(".message-menu-dropdown");
      setMessageMenuOpen(Boolean(menu?.hidden), Boolean(menu?.hidden));
      return;
    }
    if (target.hasAttribute("data-message-menu-action")) {
      handleMessageMenuAction(target.dataset.messageMenuAction);
      return;
    }
    if (target.hasAttribute("data-message-search-close")) {
      setConversationSearchOpen(false);
      return;
    }
    if (target.hasAttribute("data-wishlist-filter")) {
      wishlist.filter = target.dataset.wishlistFilter;
      renderWishlist();
      return;
    }
    if (target.hasAttribute("data-wishlist-open")) {
      wishlist.selectedId = target.dataset.wishlistOpen;
      setDialogExpanded(true);
      renderWishlist();
      return;
    }
    if (target.hasAttribute("data-wishlist-expand")) {
      setDialogExpanded(true);
      return;
    }
    if (target.hasAttribute("data-wishlist-collapse")) {
      setDialogExpanded(false);
      return;
    }
    if (target.hasAttribute("data-wishlist-remove")) {
      void removeWishlistItem(target.dataset.wishlistRemove);
      return;
    }
    if (target.hasAttribute("data-wishlist-clear")) {
      void clearWishlist();
      return;
    }
    if (target.hasAttribute("data-wishlist-share")) {
      void shareWishlist();
      return;
    }
    if (target.hasAttribute("data-wishlist-retry")) {
      void loadWishlist();
      return;
    }
    if (target.hasAttribute("data-library-retry")) {
      void loadLibrary();
      return;
    }
    if (target.hasAttribute("data-library-back")) {
      library.viewer = null;
      renderLibrary();
      return;
    }
    if (target.hasAttribute("data-library-file-open")) {
      void openLibraryFile(target.dataset.libraryOrder, target.dataset.libraryFileOpen);
      return;
    }
    if (target.hasAttribute("data-messages-expand")) {
      setDialogExpanded(true);
      return;
    }
    if (target.hasAttribute("data-message-back")) {
      returnToConversationList();
      return;
    }
    if (target.hasAttribute("data-message-retry")) {
      const current = inbox.current ? { ...inbox.current } : null;
      saveCurrentDraft();
      inbox.current = null;
      if (current) void selectConversation(current);
      return;
    }
    if (target.hasAttribute("data-translate-message")) {
      void translateMessage(target.dataset.translateMessage, target);
      return;
    }
    if (target.hasAttribute("data-toggle-translation")) {
      toggleTranslation(target.dataset.toggleTranslation);
      return;
    }
    if (target.hasAttribute("data-image-remove")) {
      clearPendingImage();
      return;
    }
    if (target.hasAttribute("data-open-image")) {
      const container = target.closest("[data-attachment-container]");
      void openMessageImage(target.dataset.openImage, container);
      return;
    }
    if (target.hasAttribute("data-close-image")) {
      const container = target.closest("[data-attachment-container]");
      closeMessageImage(target.dataset.closeImage, container);
      return;
    }
    if (target.hasAttribute("data-dialog-explore")) closeDialog();
    if (target.hasAttribute("data-select-demo")) {
      void selectConversation({ type: "demo", id: target.dataset.selectDemo });
      return;
    }
    if (target.hasAttribute("data-select-real")) {
      void selectConversation({ type: "real", id: target.dataset.selectReal });
      return;
    }
    if (target.hasAttribute("data-start-conversation")) {
      void startConversation(target.dataset.startConversation);
      return;
    }
    if (target.hasAttribute("data-report-message")) {
      void reportMessage(target.dataset.reportMessage);
      return;
    }
    if (target.hasAttribute("data-message-archive")) {
      void archiveCurrentConversation();
      return;
    }
    if (target.hasAttribute("data-message-block")) {
      void blockCurrentConversation();
    }
  }

  document.getElementById("headerWishlistToggle")?.addEventListener("click", () => openDialog("wishlist"));
  document.getElementById("headerMessagesToggle")?.addEventListener("click", () => openDialog("messages"));
  dialog.querySelectorAll("[data-dialog-mode]").forEach((tab) => {
    tab.addEventListener("click", () => openDialog(tab.dataset.dialogMode));
  });
  document.querySelectorAll("[data-open-wishlist]").forEach((button) => {
    button.addEventListener("click", () => {
      document.getElementById("accountMenu").hidden = true;
      document.getElementById("accountMenuToggle").setAttribute("aria-expanded", "false");
      openDialog("wishlist");
    });
  });
  closeButton.addEventListener("click", closeDialog);
  expandButton?.addEventListener("click", () => setDialogExpanded(!inbox.expanded));
  dialog.addEventListener("click", (event) => {
    if (!event.target.closest(".message-menu-wrap")) closeMessageMenu(false);
    if (event.target === dialog) closeDialog();
    else handleDialogClick(event);
  });
  dialog.addEventListener("keydown", (event) => {
    const menu = document.querySelector(".message-menu-dropdown:not([hidden])");
    if (!menu) {
      if (event.key === "ArrowDown" && event.target.closest("[data-message-menu-toggle]")) {
        event.preventDefault();
        setMessageMenuOpen(true, true);
      }
      return;
    }
    const items = [...menu.querySelectorAll('button:not(:disabled)')];
    const currentIndex = items.indexOf(document.activeElement);
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeMessageMenu(true);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = event.key === "ArrowDown"
        ? (currentIndex + 1) % items.length
        : (currentIndex - 1 + items.length) % items.length;
      items[next]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items.at(-1)?.focus();
    }
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    if (closeMessageMenu(true)) return;
    closeDialog();
  });
  dialog.addEventListener("close", () => {
    if (dialog.dataset.mode === "messages") saveCurrentDraft();
    stopInboxPolling();
    inbox.selectionSequence += 1;
    inbox.expanded = false;
    dialog.classList.remove("is-expanded");
    syncHeaderButtons("", false);
    clearPendingImage();
    for (const url of inbox.imageUrls.values()) URL.revokeObjectURL(url);
    inbox.imageUrls.clear();
    for (const url of inbox.demoImageUrls) URL.revokeObjectURL(url);
    inbox.demoImageUrls.clear();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && dialog.open) closeDialog();
  });

  window.addEventListener("gicomm:languagechange", () => {
    if (!dialog.open) return;
    if (dialog.dataset.mode === "library") {
      renderLibrary();
      return;
    }
    if (dialog.dataset.mode !== "messages") return;
    const search = document.getElementById("messageThreadSearch");
    if (search) search.placeholder = translate("Search in conversation", getCurrentLanguage());
    renderConversationList();
    renderThreadMessages();
  });

  const requestedPanel = new URLSearchParams(window.location.search).get("panel");
  if (standaloneMessages) {
    openDialog("messages");
  } else if (requestedPanel === "wishlist" || requestedPanel === "messages" || requestedPanel === "library") {
    openDialog(requestedPanel);
  }
}
