import { supabase } from "../lib/supabase.js";
import { getTheme, setTheme } from "../components/storage.js";
import { requireUser, signOut } from "../lib/auth.js";
import { initMotion } from "../components/interactions.js";

initMotion();

const authContext = await requireUser();
if (!authContext) throw new Error("Redirecting to sign in.");

const user = authContext.user;
const profile = authContext.profile;
const displayName = profile?.display_name || user.user_metadata?.display_name ||
  user.email?.split("@")[0] || "Pengguna Gicomm";
const role = user.app_metadata?.role === "admin" ? "Administrator" : "Member";
const createdAt = user.created_at
  ? new Date(user.created_at).toLocaleDateString("id-ID", { dateStyle: "medium" })
  : "—";

const state = { savedProducts: [], savedError: null };
const $ = (selector) => document.querySelector(selector);
const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]));

function formatPrice(value, currency = "IDR") {
  try {
    return new Intl.NumberFormat("id-ID", {
      style: "currency", currency, maximumFractionDigits: 0,
    }).format(Number(value || 0));
  } catch {
    return String(value || 0) + " " + currency;
  }
}

const initials = displayName.split(" ").filter(Boolean).slice(0, 2)
  .map((part) => part[0].toUpperCase()).join("") || "G";
$("#accountWelcome").textContent = displayName;
$("#dashboardAvatar").textContent = initials;
$("#profileAvatar").textContent = initials;
$("#profileDisplayName").textContent = displayName;
$("#profileEmail").textContent = user.email || "Email tidak tersedia";

async function loadSavedProducts() {
  state.savedError = null;
  const savedResult = await supabase.from("saved_products")
    .select("product_id").eq("user_id", user.id);
  if (savedResult.error) throw savedResult.error;

  const savedIds = [...new Set((savedResult.data || []).map((row) => row.product_id))];
  if (!savedIds.length) {
    state.savedProducts = [];
    return;
  }

  const productResult = await supabase.from("products")
    .select("id,seller_id,title,description,price,currency,category_id")
    .in("id", savedIds).eq("status", "published");
  if (productResult.error) throw productResult.error;

  const products = productResult.data || [];
  const productIds = products.map((product) => product.id);
  const sellerIds = [...new Set(products.map((product) => product.seller_id).filter(Boolean))];
  const categoryIds = [...new Set(products.map((product) => product.category_id).filter(Boolean))];

  const [assetResult, categoryResult, sellerResult] = await Promise.all([
    productIds.length
      ? supabase.from("product_assets").select("product_id,asset_path")
          .in("product_id", productIds).eq("asset_kind", "cover")
      : Promise.resolve({ data: [], error: null }),
    categoryIds.length
      ? supabase.from("categories").select("id,name").in("id", categoryIds)
      : Promise.resolve({ data: [], error: null }),
    sellerIds.length
      ? supabase.from("profiles").select("id,display_name").in("id", sellerIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  const categoryNames = new Map((categoryResult.data || []).map((item) => [item.id, item.name]));
  const sellerNames = new Map((sellerResult.data || []).map((item) => [item.id, item.display_name]));
  const coverAssets = assetResult.data || [];
  const signedCovers = await Promise.all(coverAssets.map(async (asset) => {
    const result = await supabase.storage.from("product-assets")
      .createSignedUrl(asset.asset_path, 3600);
    return [asset.product_id, result.error ? null : result.data?.signedUrl || null];
  }));
  const coverUrls = new Map(signedCovers);
  const productMap = new Map(products.map((product) => [product.id, {
    ...product,
    categoryName: categoryNames.get(product.category_id) || "Produk digital",
    sellerName: sellerNames.get(product.seller_id) || "Kreator Gicomm",
    coverUrl: coverUrls.get(product.id) || null,
  }]));

  state.savedProducts = savedIds.map((id) => productMap.get(id)).filter(Boolean);
}

function updateStats() {
  const cards = document.querySelectorAll(".stats > div");
  const values = [
    ["Pembelian", "—", "Library aktif setelah pembelian tersedia"],
    ["Wishlist", String(state.savedProducts.length), "Produk tersimpan"],
    ["Pesanan", "—", "Checkout belum diaktifkan"],
    ["Penjualan", "—", "Ruang kreator sedang disiapkan"],
  ];
  cards.forEach((card, index) => {
    const item = values[index];
    if (!item) return;
    card.querySelector("small").textContent = item[0];
    card.querySelector("strong").textContent = item[1];
    card.querySelector("span").textContent = item[2];
  });
}

const activities = $(".activities");

function feedPanel(title, description, action = "") {
  return '<section class="dash-feed-panel">' +
    '<div class="dash-feed-mark" aria-hidden="true">✦</div>' +
    '<div class="dash-feed-copy"><b>' + escapeHTML(title) + '</b><p>' +
    escapeHTML(description) + '</p>' + action + '</div></section>';
}

function renderOverview() {
  activities.innerHTML = [
    feedPanel("Sesi akun terverifikasi",
      "Kamu masuk menggunakan Supabase Auth. Sesi akun dikelola oleh sistem autentikasi Gicomm."),
    feedPanel("Wishlist tersambung",
      state.savedProducts.length
        ? "Ada " + state.savedProducts.length + " produk yang tersimpan di wishlist akunmu."
        : "Simpan produk dari etalase dan produk tersebut akan muncul di tab Wishlist.",
      '<a class="dash-feed-link" href="index.html#catalog">Jelajahi produk →</a>'),
    feedPanel("Marketplace sedang berkembang",
      "Detail produk dan katalog publik sudah tersedia. Checkout, pesanan, dan penjualan belum diaktifkan."),
  ].join("");
}

function renderSavedProducts() {
  if (state.savedError) {
    activities.innerHTML = feedPanel("Wishlist belum dapat dimuat", state.savedError,
      '<button class="dash-inline-action" type="button" id="retrySaved">Coba lagi</button>');
    $("#retrySaved")?.addEventListener("click", async () => {
      await refreshSavedProducts();
      renderSavedProducts();
    });
    return;
  }

  if (!state.savedProducts.length) {
    activities.innerHTML = feedPanel("Wishlist masih kosong",
      "Simpan produk yang menarik dari etalase Gicomm. Semua produk tersimpan akan ditampilkan di sini.",
      '<a class="dash-feed-link" href="index.html#catalog">Temukan produk digital →</a>');
    return;
  }

  const cards = state.savedProducts.map((product) => {
    const cover = product.coverUrl
      ? '<img src="' + escapeHTML(product.coverUrl) + '" alt="Sampul ' +
        escapeHTML(product.title) + '" loading="lazy">'
      : '<span class="dash-saved-fallback" aria-hidden="true">G</span>';

    return '<article class="dash-saved-card">' +
      '<a class="dash-saved-cover" href="product.html?id=' + encodeURIComponent(product.id) +
      '" aria-label="Lihat ' + escapeHTML(product.title) + '">' + cover + '</a>' +
      '<div class="dash-saved-copy"><span class="dash-saved-category">' +
      escapeHTML(product.categoryName) + '</span><h4>' + escapeHTML(product.title) +
      '</h4><p>' + escapeHTML(product.description || "Belum ada deskripsi produk.") +
      '</p><div class="dash-saved-meta"><strong>' +
      escapeHTML(formatPrice(product.price, product.currency)) + '</strong><span>Oleh ' +
      escapeHTML(product.sellerName) + '</span></div><div class="dash-saved-actions">' +
      '<a href="product.html?id=' + encodeURIComponent(product.id) + '">Lihat detail</a>' +
      '<button type="button" data-remove-saved="' + escapeHTML(product.id) + '">Hapus</button>' +
      '</div></div></article>';
  }).join("");

  activities.innerHTML = '<div class="dash-saved-list">' + cards + '</div>';
}

async function refreshSavedProducts() {
  try {
    await loadSavedProducts();
    state.savedError = null;
  } catch (error) {
    state.savedError = error?.message || "Terjadi kesalahan saat memuat wishlist.";
  }
  updateStats();
}

async function renderTab(tabName) {
  document.querySelectorAll("[data-tab]").forEach((button) => {
    const active = button.dataset.tab === tabName;
    button.classList.toggle("active", active);
    button.setAttribute("aria-current", active ? "page" : "false");
  });

  const views = {
    Overview: {
      title: "Ringkasan akun",
      subtitle: "Status akun dan aktivitas marketplace kamu.",
      render: renderOverview,
    },
    "My Library": {
      title: "Library saya",
      subtitle: "Produk yang kamu miliki akan muncul setelah sistem pembelian tersedia.",
      render: () => {
        activities.innerHTML = feedPanel("Library belum tersedia",
          "Gicomm belum mengaktifkan checkout dan hak akses unduhan. Belum ada transaksi atau pembelian yang dibuat secara otomatis.",
          '<a class="dash-feed-link" href="index.html#catalog">Jelajahi etalase →</a>');
      },
    },
    Saved: {
      title: "Wishlist",
      subtitle: state.savedProducts.length + " produk tersimpan di akunmu.",
      render: renderSavedProducts,
    },
    Orders: {
      title: "Pesanan",
      subtitle: "Riwayat transaksi akan muncul setelah checkout diaktifkan.",
      render: () => {
        activities.innerHTML = feedPanel("Checkout belum diaktifkan",
          "Gicomm sedang memprioritaskan katalog, akun, dan moderasi produk. Belum ada pemrosesan pembayaran atau pesanan.",
          '<a class="dash-feed-link" href="index.html#catalog">Lihat katalog →</a>');
      },
    },
    Selling: {
      title: "Ruang kreator",
      subtitle: "Fitur pengajuan dan pengelolaan produk oleh kreator sedang disiapkan.",
      render: () => {
        activities.innerHTML = feedPanel("Jadi kreator Gicomm",
          "Alur pendaftaran kreator, pengajuan produk, revisi, dan pemantauan moderasi belum dibuka. Katalog publik saat ini dikelola melalui Admin Control Center.",
          '<a class="dash-feed-link" href="index.html#creator">Pelajari area kreator →</a>');
      },
    },
    Settings: {
      title: "Pengaturan akun",
      subtitle: "Informasi dasar identitas akun Gicomm.",
      render: () => {
        activities.innerHTML = '<section class="dash-settings-card">' +
          '<div><span>Nama tampilan</span><b>' + escapeHTML(displayName) + '</b></div>' +
          '<div><span>Email</span><b>' + escapeHTML(user.email || "—") + '</b></div>' +
          '<div><span>Peran akun</span><b>' + role + '</b></div>' +
          '<div><span>Bergabung sejak</span><b>' + createdAt + '</b></div>' +
          '<p>Pengubahan profil belum tersedia. Hak akses Admin tidak dapat diubah melalui pengaturan akun.</p>' +
          '</section>';
      },
    },
  };

  const view = views[tabName] || views.Overview;
  $("#tabTitle").textContent = view.title;
  $("#tabSub").textContent = view.subtitle;
  view.render();
}

activities.addEventListener("click", async (event) => {
  const button = event.target.closest?.("[data-remove-saved]");
  if (!button) return;

  button.disabled = true;
  const productId = button.dataset.removeSaved;
  const result = await supabase.from("saved_products").delete()
    .eq("user_id", user.id).eq("product_id", productId);

  if (result.error) {
    button.disabled = false;
    state.savedError = result.error.message;
    renderSavedProducts();
    return;
  }

  state.savedProducts = state.savedProducts.filter((product) => product.id !== productId);
  state.savedError = null;
  updateStats();
  $("#tabSub").textContent = state.savedProducts.length + " produk tersimpan di akunmu.";
  renderSavedProducts();
});

document.querySelectorAll("[data-tab]").forEach((button) => {
  button.addEventListener("click", () => renderTab(button.dataset.tab));
});

document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const nextTheme = document.body.classList.contains("dark") ? "light" : "dark";
    setTheme(nextTheme);
    document.body.classList.toggle("dark", nextTheme === "dark");
    button.setAttribute("aria-label", nextTheme === "dark" ? "Ganti ke tema terang" : "Ganti ke tema gelap");
  });
});

$("#logout").addEventListener("click", async () => {
  const button = $("#logout");
  button.disabled = true;
  try {
    await signOut();
    window.location.replace("index.html");
  } catch (error) {
    console.error("Gicomm sign-out failed:", error);
    button.disabled = false;
    window.alert("Tidak dapat keluar. Silakan coba lagi.");
  }
});

document.body.classList.toggle("dark", getTheme() === "dark");
await refreshSavedProducts();
renderTab("Overview");
