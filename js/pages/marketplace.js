import { platform } from "../core/platform.js";
import { getTheme, setTheme } from "../components/storage.js";
import { initMotion, initMarketMenu } from "../components/interactions.js";

initMotion();
initMarketMenu();

const FALLBACK_CATEGORIES = [
  { id:"fallback-applications", slug:"applications", name:"Applications", description:"Aplikasi dan perangkat lunak untuk produktivitas, kreasi, dan kebutuhan sehari-hari." },
  { id:"fallback-ebooks", slug:"ebooks", name:"E-books", description:"Buku digital, panduan, dan bahan belajar dari para penulis." },
  { id:"fallback-games", slug:"games", name:"Games", description:"Game dan konten interaktif dari kreator digital." },
  { id:"fallback-films-media", slug:"films-media", name:"Films & Media", description:"Film, video, audio, dan media digital lainnya." }
];

const CATEGORY_VISUALS = {
  applications: { icon:"⌘", detail:"Aplikasi dan perangkat lunak" },
  ebooks: { icon:"▤", detail:"Buku dan panduan digital" },
  games: { icon:"◈", detail:"Game dan konten interaktif" },
  "films-media": { icon:"▷", detail:"Film dan media digital" }
};

const state = {
  user:null,
  products:[],
  categories:FALLBACK_CATEGORIES,
  saved:new Set(),
  category:"all",
  query:"",
  sort:"newest",
  catalogError:false
};

const el = (id) => document.getElementById(id);
const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, (c) => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));

const formatPrice = (value, currency = "IDR") => {
  try {
    return new Intl.NumberFormat("id-ID", {
      style:"currency",currency,maximumFractionDigits:0
    }).format(Number(value || 0));
  } catch {
    return String(value || 0) + " " + currency;
  }
};

let toastTimer;
function toast(message) {
  const node = el("toast");
  node.textContent = message;
  node.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove("show"), 2600);
}

function setThemeUI(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.setAttribute("aria-label", theme === "dark" ? "Ganti ke tema terang" : "Ganti ke tema gelap");
    button.title = theme === "dark" ? "Gunakan tema terang" : "Gunakan tema gelap";
  });
}

async function loadIdentity() {
  const { data: { user } = {}, error } = await platform.auth.getUser();
  if (error || !user) return;

  state.user = user;
  el("signInLink").hidden = true;
  el("accountLink").hidden = false;
  el("accountLink").textContent = user.user_metadata?.display_name || user.email?.split("@")[0] || "Akun";
  if (user.app_metadata?.role === "admin") el("adminLink").hidden = false;

  const { data, error: savedError } = await platform
    .from("saved_products")
    .select("product_id")
    .eq("user_id", user.id);

  if (!savedError) state.saved = new Set((data || []).map((row) => row.product_id));
}

function categoryVisual(category) {
  const slug = String(category.slug || "").toLowerCase();
  return CATEGORY_VISUALS[slug] || { icon:"✧", detail:category.description || "Temukan karya digital pilihan" };
}

function renderCategories() {
  const all = [
    { id:"all", name:"Semua karya", slug:"all", description:"Jelajahi seluruh etalase." },
    ...state.categories
  ];

  el("categoryList").innerHTML = all.map((category) => {
    const visual = categoryVisual(category);
    const count = category.id === "all"
      ? state.products.length
      : state.products.filter((product) => product.category_id === category.id).length;
    const detail = state.products.length
      ? (count + " karya")
      : visual.detail;

    return '<button type="button" class="market-category-card ' +
      (state.category === category.id ? "active" : "") +
      '" data-category="' + escapeHTML(category.id) +
      '" aria-pressed="' + String(state.category === category.id) + '">' +
      '<span class="market-category-icon">' + (category.id === "all" ? "✦" : visual.icon) + '</span>' +
      '<span class="market-category-copy"><strong>' + escapeHTML(category.name) +
      '</strong><small>' + escapeHTML(detail) + '</small></span>' +
      '<span class="market-category-arrow" aria-hidden="true">↗</span></button>';
  }).join("");
}

function visibleProducts() {
  const items = state.products.filter((product) => {
    const category = state.categories.find((item) => item.id === product.category_id);
    const haystack = [
      product.title,
      product.description,
      product.type_name,
      product.seller_name,
      category?.name
    ].join(" ").toLowerCase();

    return (!state.query || haystack.includes(state.query)) &&
      (state.category === "all" || product.category_id === state.category);
  });

  if (state.sort === "title") items.sort((a,b) => a.title.localeCompare(b.title,"id"));
  if (state.sort === "price-low") items.sort((a,b) => Number(a.price)-Number(b.price));
  if (state.sort === "price-high") items.sort((a,b) => Number(b.price)-Number(a.price));
  if (state.sort === "newest") items.sort((a,b) => new Date(b.created_at)-new Date(a.created_at));
  return items;
}

function renderProducts() {
  const items = visibleProducts();
  const hasFilters = Boolean(state.query) || state.category !== "all";

  el("resultText").textContent = state.products.length
    ? items.length + " dari " + state.products.length + " karya tersedia"
    : "Etalase Gicomm";
  el("productGrid").setAttribute("aria-busy", "false");
  el("productGrid").innerHTML = items.map((product) => {
    const category = state.categories.find((item) => item.id === product.category_id)?.name || "Digital";
    const cover = product.cover_url
      ? '<img src="' + escapeHTML(product.cover_url) + '" alt="' + escapeHTML(product.title) + '" loading="lazy">'
      : '<span aria-hidden="true">G</span>';

    return '<article class="market-product-card">' +
      '<a class="market-product-cover" href="product.html?id=' + encodeURIComponent(product.id) + '" aria-label="Lihat ' + escapeHTML(product.title) + '">' + cover + '</a>' +
      '<div class="market-product-info">' +
        '<div class="market-product-tags"><span>' + escapeHTML(product.type_name || "Produk digital") + '</span><span>' + escapeHTML(category) + '</span></div>' +
        '<h3><a href="product.html?id=' + encodeURIComponent(product.id) + '">' + escapeHTML(product.title) + '</a></h3>' +
        '<p>' + escapeHTML(product.description || "Karya digital dari kreator Gicomm.") + '</p>' +
        '<div class="market-product-bottom"><span class="market-product-price">' + formatPrice(product.price,product.currency) + '</span>' +
          '<div class="market-product-actions"><a href="product.html?id=' + encodeURIComponent(product.id) + '">Detail</a>' +
          '<button type="button" data-save="' + escapeHTML(product.id) + '" aria-label="' + (state.saved.has(product.id) ? "Hapus dari wishlist" : "Simpan ke wishlist") + '" aria-pressed="' + String(state.saved.has(product.id)) + '">' + (state.saved.has(product.id) ? "♥" : "♡") + '</button></div>' +
        '</div>' +
        '<span class="market-product-seller">Karya ' + escapeHTML(product.seller_name || "Kreator Gicomm") + '</span>' +
      '</div></article>';
  }).join("");

  el("emptyState").hidden = state.catalogError || items.length > 0 || hasFilters;
  el("searchEmpty").hidden = state.catalogError || !hasFilters || items.length > 0;
  el("catalogStatus").hidden = !state.catalogError;
  if (state.catalogError) {
    el("resultText").textContent = "Layanan katalog belum tersambung";
    el("emptyState").hidden = true;
    el("searchEmpty").hidden = true;
  }
}

function showCatalogError(error) {
  console.error("Gicomm catalog failed to load:", error);
  state.catalogError = true;
  state.categories = FALLBACK_CATEGORIES;
  state.products = [];
  renderCategories();
  renderProducts();
  el("catalogStatus").hidden = false;
  el("productGrid").innerHTML = "";
  el("catalogStatus").querySelector("strong").textContent = "Etalase belum terhubung ke layanan katalog.";
  el("catalogStatus").querySelector("p").textContent =
    "Kategori tetap bisa dijelajahi, tetapi data produk dan akun belum tersedia di alamat ini. Periksa koneksi layanan lalu coba lagi.";
}

async function loadCatalog() {
  state.catalogError = false;
  el("catalogStatus").hidden = true;
  el("resultText").textContent = "Memuat karya digital...";
  el("productGrid").setAttribute("aria-busy", "true");

  const [categoryResult, productResult] = await Promise.all([
    platform.from("categories")
      .select("id,name,slug,description")
      .eq("is_active", true)
      .order("name"),
    platform.from("products")
      .select("id,seller_id,product_type_id,category_id,title,slug,description,price,currency,created_at")
      .eq("status", "published")
      .order("created_at", { ascending:false })
  ]);

  if (categoryResult.error) throw categoryResult.error;
  if (productResult.error) throw productResult.error;

  const liveCategories = categoryResult.data || [];
  state.categories = liveCategories.length ? liveCategories : FALLBACK_CATEGORIES;
  state.products = productResult.data || [];

  const productIds = state.products.map((product) => product.id);
  if (productIds.length) {
    const sellerIds = [...new Set(state.products.map((product) => product.seller_id))];
    const typeIds = [...new Set(state.products.map((product) => product.product_type_id))];

    const [assetResult, profileResult, typeResult] = await Promise.all([
      platform.from("product_assets")
        .select("product_id,asset_path,asset_kind,sort_order")
        .in("product_id", productIds)
        .eq("asset_kind", "cover"),
      platform.from("profiles").select("id,display_name").in("id", sellerIds),
      platform.from("product_types").select("id,name").in("id", typeIds)
    ]);

    if (!assetResult.error) {
      const signed = await Promise.all((assetResult.data || []).map(async (asset) => {
        const { data } = await platform.storage.from("product-assets").createSignedUrl(asset.asset_path, 3600);
        return [asset.product_id, data?.signedUrl || null];
      }));
      const assetMap = new Map(signed);
      state.products.forEach((product) => { product.cover_url = assetMap.get(product.id) || null; });
    }

    const sellers = new Map((profileResult.data || []).map((profile) => [profile.id, profile.display_name]));
    const types = new Map((typeResult.data || []).map((type) => [type.id, type.name]));
    state.products.forEach((product) => {
      product.seller_name = sellers.get(product.seller_id) || "Kreator Gicomm";
      product.type_name = types.get(product.product_type_id) || "Produk digital";
    });
  }

  renderCategories();
  renderProducts();
}

async function toggleSaved(productId) {
  if (!state.user) {
    window.location.href = "login.html?next=" + encodeURIComponent(window.location.pathname + window.location.search);
    return;
  }

  const exists = state.saved.has(productId);
  const result = exists
    ? await platform.from("saved_products").delete().eq("user_id",state.user.id).eq("product_id",productId)
    : await platform.from("saved_products").insert({user_id:state.user.id,product_id:productId});

  if (result.error) {
    toast(result.error.message);
    return;
  }

  if (exists) state.saved.delete(productId);
  else state.saved.add(productId);

  renderProducts();
  if (!el("productModal").hidden) {
    el("modalSave").textContent = state.saved.has(productId) ? "Hapus dari wishlist" : "Simpan ke wishlist";
  }
  toast(exists ? "Produk dihapus dari wishlist." : "Produk disimpan ke wishlist.");
}

el("searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  state.query = el("search").value.trim().toLowerCase();
  renderProducts();
  el("catalog").scrollIntoView({ behavior:"smooth", block:"start" });
});

el("search").addEventListener("input", (event) => {
  state.query = event.target.value.trim().toLowerCase();
  renderProducts();
});

el("categoryList").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  state.category = button.dataset.category;
  renderCategories();
  renderProducts();
  el("catalog").scrollIntoView({ behavior:"smooth", block:"start" });
});

el("sort").addEventListener("change", (event) => {
  state.sort = event.target.value;
  renderProducts();
});

el("productGrid").addEventListener("click", (event) => {
  const save = event.target.closest("[data-save]");
  if (save) {
    event.preventDefault();
    toggleSaved(save.dataset.save);
  }
});

el("modalSave").addEventListener("click", () => toggleSaved(el("modalSave").dataset.save));
document.querySelectorAll("[data-close-modal]").forEach((node) => {
  node.addEventListener("click", () => { el("productModal").hidden = true; });
});

el("clearSearch").addEventListener("click", () => {
  state.query = "";
  state.category = "all";
  el("search").value = "";
  renderCategories();
  renderProducts();
});

el("retryCatalog").addEventListener("click", async () => {
  const button = el("retryCatalog");
  button.disabled = true;
  button.textContent = "Memeriksa...";
  try {
    await loadIdentity();
    await loadCatalog();
    toast("Koneksi katalog berhasil diperbarui.");
  } catch (error) {
    showCatalogError(error);
    toast("Layanan katalog masih belum tersedia.");
  } finally {
    button.disabled = false;
    button.innerHTML = 'Coba lagi <span>↗</span>';
  }
});

document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const next = document.body.classList.contains("dark") ? "light" : "dark";
    setTheme(next);
    setThemeUI(next);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    el("productModal").hidden = true;
    document.body.classList.remove("market-menu-open");
    el("marketMenuToggle")?.setAttribute("aria-expanded","false");
  }
});

setThemeUI(getTheme());
renderCategories();

try {
  await loadIdentity();
  await loadCatalog();
} catch (error) {
  showCatalogError(error);
}
