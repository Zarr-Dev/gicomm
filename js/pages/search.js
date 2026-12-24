import {
  createSupabasePublicSignedUrl,
  querySupabasePublicCatalog,
} from "../adapters/supabase-public.js";
import { DEMO_PRODUCTS } from "../components/demo-products.js";
import {
  FALLBACK_CATEGORIES,
  canonicalCategorySlug,
  completeCategoryTaxonomy,
  isServiceCategory,
} from "../core/category-taxonomy.js";
import { isSensitiveSearchQuery, normalizeMarketplaceSearchQuery } from "../core/search-moderation.js";
import { formatPrice } from "../components/currency.js";
import { initSitePreferences } from "../components/i18n.js";

initSitePreferences();

const $ = (selector) => document.querySelector(selector);
const input = $("#searchPageInput");
const form = $("#searchPageForm");
const feed = $("#searchProductFeed");
const status = $("#searchPageStatus");
const sentinel = $("#searchFeedSentinel");
const loadMoreButton = $("#searchLoadMore");
const clearButton = $("#clearSearchPage");
const clearCategoryButton = $("#clearSearchCategory");
const feedTitle = $("#searchFeedTitle");
const feedMeta = $("#searchFeedMeta");
const feedTabs = $("#searchFeedTabs");

const FEED_MODES = Object.freeze({
  all: { label: "All results", id: "Semua hasil" },
  products: { label: "Digital products", id: "Produk digital" },
  services: { label: "Digital services", id: "Jasa digital" },
  latest: { label: "Latest releases", id: "Rilis terbaru" },
});

const CATEGORY_VISUALS = Object.freeze({
  applications: { icon: "▦", color: "#6D5CE7", en: "Apps", id: "Aplikasi" },
  ebooks: { icon: "▤", color: "#B77A2E", en: "Learning", id: "Belajar" },
  "design-assets": { icon: "✧", color: "#C05289", en: "Design", id: "Desain" },
  games: { icon: "⌘", color: "#397FC0", en: "Games", id: "Game" },
  "music-audio": { icon: "♫", color: "#17877F", en: "Audio", id: "Audio" },
  "films-media": { icon: "▷", color: "#D26943", en: "Video", id: "Video" },
  "design-branding": { icon: "◈", color: "#9670C9", en: "Branding", id: "Branding" },
  "web-development": { icon: "</>", color: "#34765F", en: "Web & Apps", id: "Web & Aplikasi" },
  "writing-translation": { icon: "Aa", color: "#AF5B51", en: "Writing", id: "Penulisan" },
  "marketing-social": { icon: "↗", color: "#A77A27", en: "Marketing", id: "Pemasaran" },
  "consulting-coaching": { icon: "✦", color: "#4C79A5", en: "Consulting", id: "Konsultasi" },
  "other-digital-services": { icon: "⋯", color: "#78883B", en: "Other services", id: "Layanan lain" },
});

const state = {
  products: [],
  categories: completeCategoryTaxonomy([]).categories,
  query: new URLSearchParams(window.location.search).get("q") || "",
  category: "",
  feedMode: "all",
  visibleCount: 12,
  loading: true,
  error: false,
  categoryError: false,
};

let inputTimer = 0;
let coverObserver = null;
let activeCoverLoads = 0;
const coverQueue = [];
const coverByElement = new WeakMap();

const isIndonesian = () => (document.documentElement.lang || "").toLowerCase().startsWith("id");
const t = (en, id) => isIndonesian() ? id : en;

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function categoryForProduct(product) {
  const slug = canonicalCategorySlug(product?.category_slug || product?.category_name || product?.category || "");
  return state.categories.find((category) => canonicalCategorySlug(category.slug) === slug) || null;
}

function isServiceProduct(product) {
  const category = categoryForProduct(product);
  return product?.category_group === "services" ||
    isServiceCategory(category) ||
    normalizeMarketplaceSearchQuery(product?.type_name || "") === "digital services";
}

function fallbackDemoProducts() {
  return DEMO_PRODUCTS.map((product) => ({
    ...product,
    is_demo: true,
    cover_path: null,
    category_slug: canonicalCategorySlug(product.category_slug || ""),
    category_name: product.category_name ||
      FALLBACK_CATEGORIES.find((category) => category.slug === product.category_slug)?.name ||
      "Digital",
    category_group: FALLBACK_CATEGORIES.some((category) =>
      category.slug === canonicalCategorySlug(product.category_slug || "") && isServiceCategory(category)
    ) ? "services" : "products",
    seller_name: product.seller_name || "Gicomm Demo Studio",
  }));
}

/* Always render the complete canonical taxonomy. Availability of products must
   never determine whether a category tab exists in the Search experience. */
function buildStoryRail() {
  const rail = $("#searchStoryRail");
  if (!rail) return;

  const counts = new Map();
  state.products.forEach((product) => {
    const slug = canonicalCategorySlug(product.category_slug || "");
    if (slug) counts.set(slug, (counts.get(slug) || 0) + 1);
  });

  const orderedCategories = FALLBACK_CATEGORIES.map((fallback) =>
    state.categories.find((category) => canonicalCategorySlug(category.slug) === fallback.slug) || fallback
  );
  const stories = [
    { slug: "", label: t("All", "Semua"), icon: "✦", color: "#7554F6" },
    ...orderedCategories.map((category) => {
      const slug = canonicalCategorySlug(category.slug);
      const visual = CATEGORY_VISUALS[slug] || { icon: "✧", color: "#8068C8", en: category.name, id: category.name };
      return {
        slug,
        label: isIndonesian() ? visual.id : visual.en,
        icon: visual.icon,
        color: visual.color,
      };
    }),
  ];

  rail.innerHTML = stories.map((story) => {
    const selected = state.category === story.slug;
    return '<button class="search-story" type="button" data-search-category="' + escapeHTML(story.slug) +
      '" aria-pressed="' + String(selected) + '" aria-label="' +
      escapeHTML(t("Show category: ", "Tampilkan kategori: ") + story.label) +
      '" style="--story-accent:' + story.color + '">' +
      '<span class="search-story-ring"><span class="search-story-core">' + escapeHTML(story.icon) + '</span></span>' +
      '<span class="search-story-label">' + escapeHTML(story.label) + '</span>' +
      '</button>';
  }).join("");
}

function syncFeedTabs() {
  if (!feedTabs) return;
  feedTabs.querySelectorAll("[data-feed-mode]").forEach((button) => {
    const mode = FEED_MODES[button.dataset.feedMode];
    const selected = button.dataset.feedMode === state.feedMode;
    button.setAttribute("aria-selected", String(selected));
    button.tabIndex = selected ? 0 : -1;
    if (mode) button.textContent = mode[isIndonesian() ? "id" : "label"];
  });
}

function filteredProducts() {
  const query = normalizeMarketplaceSearchQuery(state.query);
  const matching = state.products.filter((product) => {
    const categorySlug = canonicalCategorySlug(product.category_slug || "");
    if (state.category && categorySlug !== state.category) return false;

    const service = isServiceProduct(product);
    if (state.feedMode === "products" && service) return false;
    if (state.feedMode === "services" && !service) return false;

    if (!query) return true;
    const category = categoryForProduct(product);
    const haystack = normalizeMarketplaceSearchQuery([
      product.title, product.description, product.tagline,
      product.category_name, category?.name, product.category_slug,
      product.seller_name, product.type_name, product.slug,
    ].join(" "));
    return haystack.includes(query);
  });

  if (state.feedMode === "latest") {
    matching.sort((a, b) => {
      const aTime = Date.parse(a.created_at || a.last_updated || "") || 0;
      const bTime = Date.parse(b.created_at || b.last_updated || "") || 0;
      return bTime - aTime;
    });
  }
  return matching;
}

function renderSkeletons() {
  return Array.from({ length: 4 }, () =>
    '<div class="search-product-skeleton" aria-hidden="true"><span></span><span><i></i><i></i><i></i></span></div>'
  ).join("");
}

function renderFeed() {
  const products = filteredProducts();
  const visible = products.slice(0, state.visibleCount);
  const blocked = isSensitiveSearchQuery(state.query);
  feed.setAttribute("aria-busy", String(state.loading));
  clearButton.hidden = !state.query;
  clearCategoryButton.hidden = !state.category;
  clearCategoryButton.textContent = t("Clear category", "Hapus kategori");
  syncFeedTabs();

  const modeLabel = FEED_MODES[state.feedMode]?.[isIndonesian() ? "id" : "label"] || FEED_MODES.all.label;
  feedTitle.textContent = state.query
    ? t("Search results", "Hasil pencarian")
    : state.category
      ? t("Category results", "Hasil kategori")
      : state.feedMode === "latest"
        ? t("Latest releases", "Rilis terbaru")
        : state.feedMode === "all"
          ? t("Picks you might like", "Pilihan untukmu")
          : modeLabel;
  feedMeta.textContent = blocked
    ? t("This search topic is not available on Gicomm.", "Topik pencarian ini tidak tersedia di Gicomm.")
    : state.loading
      ? t("Finding useful digital work...", "Mencari karya digital...")
      : state.error
        ? t("Showing sample discoveries while live catalog data is unavailable.", "Menampilkan rekomendasi contoh karena katalog aktif belum tersedia.")
        : t(visible.length + " of " + products.length + " recommendations", visible.length + " dari " + products.length + " rekomendasi");

  if (blocked) {
    feed.innerHTML = '<div class="search-empty">' +
      escapeHTML(t("This topic cannot be searched on the Gicomm marketplace. Try tools, learning resources, or creative work instead.", "Topik ini tidak dapat dicari di marketplace Gicomm. Coba cari tools, materi belajar, atau karya kreatif.")) +
      '</div>';
    loadMoreButton.hidden = true;
    $("#searchFeedEnd").hidden = true;
    return;
  }

  if (!visible.length && state.loading) {
    feed.innerHTML = renderSkeletons();
  } else if (!visible.length) {
    feed.innerHTML = '<div class="search-empty">' +
      escapeHTML(t("No matching items yet. Try a different keyword, switch the feed tab, or browse another category.", "Belum ada hasil yang cocok. Coba kata kunci lain, ganti tab feed, atau jelajahi kategori lain.")) +
      '</div>';
  } else {
    feed.innerHTML = visible.map((product) => {
      const cover = product.cover_url
        ? '<img src="' + escapeHTML(product.cover_url) + '" alt="' + escapeHTML(product.title) + '" loading="lazy" decoding="async">'
        : product.cover_path
          ? '<span class="search-product-placeholder" data-search-cover-placeholder="true">G</span>'
          : '<span class="search-product-placeholder">G</span>';
      const category = product.category_name || product.category_slug || t("Digital", "Digital");
      const seller = product.seller_name || t("Gicomm creator", "Kreator Gicomm");
      const price = formatPrice(product.price, product.currency || "IDR");
      const rating = Number.isFinite(Number(product.rating))
        ? '<span class="search-product-rating">★ ' + escapeHTML(String(product.rating)) + '</span>'
        : "";
      const demo = product.is_demo ? '<span class="search-product-demo">DEMO</span>' : "";
      return '<a class="search-product-card" href="product.html?id=' + encodeURIComponent(product.id) +
        '" aria-label="' + escapeHTML(t("View ", "Lihat ") + product.title) + '">' +
        '<span class="search-product-cover" data-search-cover="' + escapeHTML(product.id) + '">' + cover + '</span>' +
        '<span class="search-product-copy">' +
          '<span class="search-product-category">' + escapeHTML(category) + '</span>' +
          '<h3>' + escapeHTML(product.title) + '</h3>' +
          '<span class="search-product-seller">' + escapeHTML(t("By ", "Oleh ") + seller) + '</span>' +
          '<span class="search-product-bottom"><span class="search-product-price">' + escapeHTML(price) + '</span>' + rating + demo + '</span>' +
        '</span></a>';
    }).join("");
  }

  loadMoreButton.hidden = visible.length >= products.length || blocked || state.loading;
  $("#searchFeedEnd").hidden = !products.length || visible.length < products.length || blocked || state.loading;
  hydrateVisibleCovers(visible);
}

function hydrateVisibleCovers(products) {
  if (!("IntersectionObserver" in window)) {
    products.filter((product) => product.cover_path && !product.cover_url && !product.coverFailed)
      .slice(0, 2)
      .forEach((product) => {
        const node = [...feed.querySelectorAll("[data-search-cover]")].find((element) => element.dataset.searchCover === String(product.id));
        if (node) enqueueCover(product, node);
      });
    return;
  }
  if (!coverObserver) {
    coverObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        coverObserver.unobserve(entry.target);
        const product = coverByElement.get(entry.target);
        if (product) enqueueCover(product, entry.target);
      });
    }, { rootMargin: "220px 0px", threshold: 0.01 });
  }
  products.forEach((product) => {
    if (!product.cover_path || product.cover_url || product.coverFailed || product.coverLoading) return;
    const node = [...feed.querySelectorAll("[data-search-cover]")].find((element) => element.dataset.searchCover === String(product.id));
    if (!node || node.dataset.coverObserved) return;
    node.dataset.coverObserved = "true";
    coverByElement.set(node, product);
    coverObserver.observe(node);
  });
}

function enqueueCover(product, node) {
  if (product.coverLoading || product.coverQueued || product.cover_url || product.coverFailed) return;
  product.coverQueued = true;
  coverQueue.push({ product, node });
  pumpCoverQueue();
}

function pumpCoverQueue() {
  while (activeCoverLoads < 2 && coverQueue.length) {
    const item = coverQueue.shift();
    if (!item.node.isConnected || item.product.coverFailed || item.product.cover_url) {
      item.product.coverQueued = false;
      continue;
    }
    item.product.coverQueued = false;
    item.product.coverLoading = true;
    activeCoverLoads += 1;
    void loadCover(item.product, item.node);
  }
}

async function loadCover(product, node) {
  try {
    const result = await createSupabasePublicSignedUrl("product-assets", product.cover_path, 900);
    if (result.error) throw result.error;
    const image = document.createElement("img");
    image.src = result.data.signedUrl;
    image.alt = product.title;
    image.loading = "lazy";
    image.decoding = "async";
    image.fetchPriority = "low";
    if (node.isConnected) node.replaceChildren(image);
  } catch {
    product.coverFailed = true;
    if (node.isConnected) node.textContent = "G";
  } finally {
    product.coverLoading = false;
    activeCoverLoads = Math.max(0, activeCoverLoads - 1);
    pumpCoverQueue();
  }
}

function updateQueryUrl() {
  const url = new URL(window.location.href);
  if (state.query) url.searchParams.set("q", state.query);
  else url.searchParams.delete("q");
  history.replaceState({}, "", url.pathname + url.search + url.hash);
}

function applySearch(value) {
  state.query = String(value || "").slice(0, 120);
  state.visibleCount = 12;
  updateQueryUrl();
  status.textContent = isSensitiveSearchQuery(state.query)
    ? t("This search topic is unavailable.", "Topik pencarian ini tidak tersedia.")
    : state.query
      ? t("Searching the Gicomm catalog for “" + state.query + "”.", "Mencari “" + state.query + "” di katalog Gicomm.")
      : t("Explore fresh finds and recommended digital work.", "Jelajahi temuan baru dan rekomendasi karya digital.");
  renderFeed();
}

function activateFeedMode(mode) {
  if (!Object.prototype.hasOwnProperty.call(FEED_MODES, mode)) return;
  state.feedMode = mode;

  if (state.category && (mode === "products" || mode === "services")) {
    const selectedCategory = state.categories.find((category) =>
      canonicalCategorySlug(category.slug) === state.category
    );
    if (selectedCategory && isServiceCategory(selectedCategory) !== (mode === "services")) {
      state.category = "";
    }
  }

  state.visibleCount = 12;
  buildStoryRail();
  renderFeed();
}

function activateCategory(slug) {
  const categorySlug = canonicalCategorySlug(slug || "");
  state.category = categorySlug;

  if (!categorySlug) {
    state.feedMode = "all";
  } else {
    const category = state.categories.find((item) => canonicalCategorySlug(item.slug) === categorySlug);
    state.feedMode = category && isServiceCategory(category) ? "services" : "products";
  }

  state.visibleCount = 12;
  buildStoryRail();
  renderFeed();
}

async function loadCatalog() {
  state.loading = true;
  renderFeed();

  try {
    const [productResult, categoriesResult] = await Promise.all([
      querySupabasePublicCatalog({
        table: "products",
        columns: "id,seller_id,product_type_id,category_id,title,slug,description,price,currency,status,created_at",
        filters: [{ column: "status", op: "eq", value: "published" }],
        orders: [{ column: "created_at", ascending: false }],
      }),
      querySupabasePublicCatalog({
        table: "categories",
        columns: "id,name,slug,description",
        filters: [{ column: "is_active", op: "eq", value: true }],
        orders: [{ column: "name", ascending: true }],
      }),
    ]);

    if (productResult.error) throw productResult.error;

    const liveCategories = Array.isArray(categoriesResult.data) ? categoriesResult.data : [];
    const taxonomy = completeCategoryTaxonomy(liveCategories);
    state.categories = taxonomy.categories.length ? taxonomy.categories : FALLBACK_CATEGORIES;
    const categoryById = new Map(state.categories.map((category) => [category.id, category]));
    state.categoryError = Boolean(categoriesResult.error || !liveCategories.length);

    const rows = Array.isArray(productResult.data) ? productResult.data.slice(0, 80) : [];
    const sellerIds = [...new Set(rows.map((row) => row.seller_id).filter(Boolean))].slice(0, 80);
    const productIds = rows.map((row) => row.id).filter(Boolean).slice(0, 80);

    const [assetsResult, profilesResult] = await Promise.all([
      productIds.length ? querySupabasePublicCatalog({
        table: "product_assets",
        columns: "product_id,asset_path,asset_kind,sort_order",
        filters: [{ column: "product_id", op: "in", value: productIds }],
        orders: [{ column: "sort_order", ascending: true }],
      }) : Promise.resolve({ data: [], error: null }),
      sellerIds.length ? querySupabasePublicCatalog({
        table: "profiles",
        columns: "id,display_name,username",
        filters: [{ column: "id", op: "in", value: sellerIds }],
      }) : Promise.resolve({ data: [], error: null }),
    ]);

    const sellers = new Map((profilesResult.data || []).map((profile) =>
      [profile.id, profile.display_name || profile.username || "Gicomm creator"]
    ));
    const assets = new Map();
    (assetsResult.data || []).forEach((asset) => {
      if (asset.asset_kind !== "image" && asset.asset_kind !== "cover") return;
      if (assets.has(asset.product_id)) return;
      assets.set(asset.product_id, asset.asset_path);
    });

    const live = rows.map((product) => {
      const resolvedCategoryId = taxonomy.idAliases.get(product.category_id) || product.category_id;
      const category = categoryById.get(resolvedCategoryId) ||
        state.categories.find((item) => canonicalCategorySlug(item.slug) === canonicalCategorySlug(product.category_slug || ""));
      const categorySlug = canonicalCategorySlug(category?.slug || product.category_slug || "");
      return {
        ...product,
        category_id: category?.id || resolvedCategoryId,
        category_name: category?.name || product.category_name || t("Digital", "Digital"),
        category_slug: categorySlug,
        category_group: category && isServiceCategory(category) ? "services" : "products",
        seller_name: sellers.get(product.seller_id) || "Gicomm creator",
        cover_path: assets.get(product.id) || null,
        is_demo: false,
      };
    });

    const demos = fallbackDemoProducts();
    const liveIds = new Set(live.map((product) => String(product.id)));
    state.products = [...live, ...demos.filter((product) => !liveIds.has(String(product.id)))];
    state.loading = false;
    state.error = Boolean(assetsResult.error || profilesResult.error);
    if (state.categoryError) {
      status.textContent = t(
        "The full category list is shown; some live category details could not be loaded.",
        "Semua kategori tetap ditampilkan; sebagian detail kategori aktif belum dapat dimuat."
      );
    } else if (state.error) {
      status.textContent = t(
        "Some seller or cover details are still loading.",
        "Sebagian detail penjual atau gambar masih dimuat."
      );
    } else {
      status.textContent = t(
        "Fresh finds from Gicomm creators and the demo studio.",
        "Temuan baru dari kreator Gicomm dan studio demo."
      );
    }
    buildStoryRail();
    renderFeed();
  } catch (error) {
    console.error("Gicomm Search catalog failed:", error);
    state.error = true;
    state.categoryError = true;
    state.categories = completeCategoryTaxonomy([]).categories;
    state.products = fallbackDemoProducts();
    state.loading = false;
    status.textContent = t(
      "Live catalog is temporarily unavailable. Sample discoveries are shown instead.",
      "Katalog aktif sementara tidak tersedia. Rekomendasi contoh ditampilkan sebagai pengganti."
    );
    buildStoryRail();
    renderFeed();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  applySearch(input.value);
  input.blur();
});

input.addEventListener("input", () => {
  window.clearTimeout(inputTimer);
  inputTimer = window.setTimeout(() => applySearch(input.value), 160);
});

clearButton.addEventListener("click", () => {
  input.value = "";
  applySearch("");
  input.focus({ preventScroll: true });
});

$("#searchStoryRail").addEventListener("click", (event) => {
  const button = event.target.closest("[data-search-category]");
  if (!button) return;
  activateCategory(button.dataset.searchCategory || "");
});

clearCategoryButton.addEventListener("click", () => activateCategory(""));

feedTabs?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-feed-mode]");
  if (!button) return;
  activateFeedMode(button.dataset.feedMode);
});

feedTabs?.addEventListener("keydown", (event) => {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  const tabs = [...feedTabs.querySelectorAll("[data-feed-mode]")];
  const current = tabs.indexOf(document.activeElement);
  if (current < 0) return;
  event.preventDefault();
  const next = event.key === "Home" ? 0
    : event.key === "End" ? tabs.length - 1
      : (current + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
  tabs[next].focus();
  activateFeedMode(tabs[next].dataset.feedMode);
});

loadMoreButton.addEventListener("click", () => {
  state.visibleCount += 8;
  renderFeed();
});

if ("IntersectionObserver" in window) {
  const feedObserver = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting) && !loadMoreButton.hidden && !state.loading) {
      state.visibleCount += 8;
      renderFeed();
    }
  }, { rootMargin: "260px 0px", threshold: 0.01 });
  feedObserver.observe(sentinel);
}

buildStoryRail();
syncFeedTabs();
input.value = state.query;
if (state.query) status.textContent = t("Loading matching discoveries...", "Memuat rekomendasi yang cocok...");
void loadCatalog();
