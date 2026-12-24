import {
  createSupabasePublicSignedUrl,
  querySupabasePublicCatalog,
} from "../adapters/supabase-public.js";
import { DEMO_PRODUCTS } from "../components/demo-products.js";
import { FALLBACK_CATEGORIES, canonicalCategorySlug } from "../core/category-taxonomy.js";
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

const STORY_CATEGORIES = [
  { slug: "applications", label: "Apps", icon: "▦", color: "#6D5CE7" },
  { slug: "design-assets", label: "Design", icon: "✧", color: "#C05289" },
  { slug: "ebooks", label: "Learning", icon: "▤", color: "#B77A2E" },
  { slug: "games", label: "Games", icon: "⌘", color: "#397FC0" },
  { slug: "music-audio", label: "Audio", icon: "♫", color: "#17877F" },
  { slug: "films-media", label: "Video", icon: "▷", color: "#D26943" },
  { slug: "web-development", label: "Web & Apps", icon: "</>", color: "#34765F" },
  { slug: "writing-translation", label: "Writing", icon: "Aa", color: "#AF5B51" },
];

const state = {
  products: [],
  query: new URLSearchParams(window.location.search).get("q") || "",
  category: "",
  visibleCount: 12,
  loading: true,
  error: false,
};
let inputFrame = 0;
let storyButtonsBound = false;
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

function productCategory(product) {
  return canonicalCategorySlug(product.category_slug || product.category_name || product.category || "");
}

function fallbackDemoProducts() {
  return DEMO_PRODUCTS.map((product) => ({
    ...product,
    is_demo: true,
    cover_path: null,
    category_name: product.category_name || FALLBACK_CATEGORIES.find((category) => category.slug === product.category_slug)?.name || "Digital",
    seller_name: product.seller_name || "Gicomm Demo Studio",
  }));
}

function buildStoryRail() {
  const rail = $("#searchStoryRail");
  const availableCategories = new Set(state.products.map(productCategory).filter(Boolean));
  const visibleStories = STORY_CATEGORIES.filter((story) => availableCategories.has(story.slug));
  const stories = visibleStories.length ? visibleStories : STORY_CATEGORIES;
  rail.innerHTML = stories.map((story) => {
    const selected = state.category === story.slug;
    return '<button class="search-story" type="button" data-search-category="' + escapeHTML(story.slug) +
      '" aria-pressed="' + String(selected) + '" style="--story-accent:' + story.color + '">' +
      '<span class="search-story-ring"><span class="search-story-core">' + escapeHTML(story.icon) + '</span></span>' +
      '<span>' + escapeHTML(t(story.label, story.label === "Learning" ? "Belajar" : story.label)) + '</span>' +
      '</button>';
  }).join("");
}

function filteredProducts() {
  const query = normalizeMarketplaceSearchQuery(state.query);
  return state.products.filter((product) => {
    if (state.category && productCategory(product) !== state.category) return false;
    if (!query) return true;
    const haystack = normalizeMarketplaceSearchQuery([
      product.title, product.description, product.tagline,
      product.category_name, product.category_slug, product.seller_name,
      product.type_name, product.slug,
    ].join(" "));
    return haystack.includes(query);
  });
}

function renderFeed() {
  const products = filteredProducts();
  const visible = products.slice(0, state.visibleCount);
  const blocked = isSensitiveSearchQuery(state.query);
  feed.setAttribute("aria-busy", "false");
  clearButton.hidden = !state.query;
  clearCategoryButton.hidden = !state.category;
  clearCategoryButton.textContent = t("Clear category", "Hapus kategori");
  feedTitle.textContent = state.query
    ? t("Search results", "Hasil pencarian")
    : state.category
      ? t("More in this category", "Lainnya dalam kategori ini")
      : t("Picks you might like", "Pilihan untukmu");
  feedMeta.textContent = blocked
    ? t("This search topic is not available on Gicomm.", "Topik pencarian ini tidak tersedia di Gicomm.")
    : state.loading
      ? t("Finding useful digital work...", "Mencari karya digital...")
      : t(visible.length + " of " + products.length + " recommendations", visible.length + " dari " + products.length + " rekomendasi");

  if (blocked) {
    feed.innerHTML = '<div class="search-empty">' +
      escapeHTML(t("This topic cannot be searched on the Gicomm marketplace. Try tools, learning resources, or creative work instead.", "Topik ini tidak dapat dicari di marketplace Gicomm. Coba cari tools, materi belajar, atau karya kreatif.")) +
      '</div>';
    loadMoreButton.hidden = true;
    $("#searchFeedEnd").hidden = true;
    return;
  }

  if (!visible.length && !state.loading) {
    feed.innerHTML = '<div class="search-empty">' +
      escapeHTML(t("No matching items yet. Try a different keyword or browse the recommendations above.", "Belum ada hasil yang cocok. Coba kata kunci lain atau jelajahi rekomendasi di atas.")) +
      '</div>';
  } else {
    feed.innerHTML = visible.map((product) => {
      const cover = product.cover_url
        ? '<img src="' + escapeHTML(product.cover_url) + '" alt="' + escapeHTML(product.title) + '" loading="lazy" decoding="async">'
        : product.cover_path
          ? '<span class="search-product-placeholder" data-search-cover-placeholder="true">G</span>'
          : '<span class="search-product-placeholder">G</span>';
      const category = product.category_name || product.category_slug || "Digital";
      const seller = product.seller_name || "Gicomm creator";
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

  loadMoreButton.hidden = visible.length >= products.length || blocked;
  $("#searchFeedEnd").hidden = !products.length || visible.length < products.length || blocked;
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

async function loadCatalog() {
  state.loading = true;
  renderFeed();
  const result = await querySupabasePublicCatalog({
    table: "products",
    columns: "id,seller_id,product_type_id,category_id,title,slug,description,price,currency,created_at",
    filters: [{ column: "status", op: "eq", value: "published" }],
    orders: [{ column: "created_at", ascending: false }],
  });

  if (result.error) {
    state.error = true;
    state.products = fallbackDemoProducts();
    state.loading = false;
    status.textContent = t("Showing sample discoveries while the live catalog reconnects.", "Menampilkan rekomendasi contoh sementara katalog aktif tersambung kembali.");
    buildStoryRail();
    renderFeed();
    return;
  }

  const rows = Array.isArray(result.data) ? result.data.slice(0, 80) : [];
  const sellerIds = [...new Set(rows.map((row) => row.seller_id).filter(Boolean))].slice(0, 80);
  const productIds = rows.map((row) => row.id).filter(Boolean).slice(0, 80);
  const [assetsResult, profilesResult, categoriesResult] = await Promise.all([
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
    querySupabasePublicCatalog({
      table: "categories",
      columns: "id,name,slug",
      filters: [{ column: "is_active", op: "eq", value: true }],
      orders: [{ column: "name", ascending: true }],
    }),
  ]);

  const categoryById = new Map((categoriesResult.data || FALLBACK_CATEGORIES).map((category) => [category.id, category]));
  const sellers = new Map((profilesResult.data || []).map((profile) => [profile.id, profile.display_name || profile.username || "Gicomm creator"]));
  const assets = new Map();
  (assetsResult.data || []).forEach((asset) => {
    if (asset.asset_kind !== "image" || assets.has(asset.product_id)) return;
    assets.set(asset.product_id, asset.asset_path);
  });

  const live = rows.map((product) => {
    const category = categoryById.get(product.category_id);
    return {
      ...product,
      category_name: category?.name || "Digital",
      category_slug: canonicalCategorySlug(category?.slug || ""),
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
  if (state.error) status.textContent = t("Some seller or cover details are still loading.", "Sebagian detail penjual atau gambar masih dimuat.");
  else status.textContent = t("Fresh finds from Gicomm creators and the demo studio.", "Temuan baru dari kreator Gicomm dan studio demo.");
  buildStoryRail();
  renderFeed();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  applySearch(input.value);
  input.blur();
});
input.addEventListener("input", () => {
  window.clearTimeout(inputFrame);
  inputFrame = window.setTimeout(() => applySearch(input.value), 120);
});
clearButton.addEventListener("click", () => {
  input.value = "";
  applySearch("");
  input.focus({ preventScroll: true });
});
$("#searchStoryRail").addEventListener("click", (event) => {
  const button = event.target.closest("[data-search-category]");
  if (!button) return;
  state.category = state.category === button.dataset.searchCategory ? "" : button.dataset.searchCategory;
  state.visibleCount = 12;
  buildStoryRail();
  renderFeed();
});
clearCategoryButton.addEventListener("click", () => {
  state.category = "";
  state.visibleCount = 12;
  buildStoryRail();
  renderFeed();
});
loadMoreButton.addEventListener("click", () => {
  state.visibleCount += 8;
  renderFeed();
});
if ("IntersectionObserver" in window) {
  const feedObserver = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting) && !loadMoreButton.hidden) {
      state.visibleCount += 8;
      renderFeed();
    }
  }, { rootMargin: "260px 0px", threshold: 0.01 });
  feedObserver.observe(sentinel);
}

buildStoryRail();
input.value = state.query;
if (state.query) status.textContent = t("Loading matching discoveries...", "Memuat rekomendasi yang cocok...");
void loadCatalog();
