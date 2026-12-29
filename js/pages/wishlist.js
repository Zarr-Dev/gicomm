import { platform } from "../core/platform.js";
import { querySupabasePublicCatalog } from "../adapters/supabase-public.js";
import {
  clearGuestWishlist,
  isPersistentProductId,
  migrateGuestWishlist,
  readGuestWishlist,
  removeGuestProduct,
} from "../components/wishlist.js";
import { initSitePreferences } from "../components/i18n.js?v=2";
import { initMarketplaceHeaderScroll } from "../components/interactions.js";

initSitePreferences();
initMarketplaceHeaderScroll();
const $ = (id) => document.getElementById(id);
const serviceCategories = new Set([
  "design-branding", "web-development", "writing-translation",
  "marketing-social", "consulting-coaching", "other-digital-services",
]);
const state = {
  user: null,
  savedIds: [],
  persistedIds: new Set(),
  guestIds: new Set(),
  guestItems: [],
  products: [],
  liveIds: new Set(),
  categories: new Map(),
  types: new Map(),
  filter: "all",
  query: "",
  sort: "newest",
  coverUrls: new Map(),
  offline: false,
};

const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[character]));

function formatPrice(value, currency = "IDR") {
  try {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(Number(value || 0));
  } catch {
    return String(value || 0) + " " + currency;
  }
}

function setStatus(message, kind = "") {
  const status = $("wishlistStatus");
  status.textContent = message;
  status.dataset.kind = kind;
  $("wishlistGrid").setAttribute("aria-busy", "false");
}

let wishlistToastTimer;
function toast(message) {
  const node = $("wishlistToast");
  if (!node) return;
  node.textContent = String(message ?? "");
  node.setAttribute("aria-hidden", "false");
  node.classList.add("show");
  window.clearTimeout(wishlistToastTimer);
  wishlistToastTimer = window.setTimeout(() => {
    node.classList.remove("show");
    node.setAttribute("aria-hidden", "true");
  }, 2800);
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

function productKind(product) {
  const category = state.categories.get(product.category_id);
  return serviceCategories.has(category?.slug) ? "services" : "products";
}

function render() {
  const productsById = new Map(state.products.map((product) => [product.id, product]));
  const cachedById = new Map(state.guestItems.filter((item) => item.snapshot)
    .map((item) => [item.id, { id: item.id, ...item.snapshot }]));
  const products = state.savedIds.map((id) => productsById.get(id) || cachedById.get(id)).filter(Boolean);
  const productItems = products.filter((product) => productKind(product) === "products");
  const serviceItems = products.filter((product) => productKind(product) === "services");

  $("wishlistCountAll").textContent = String(products.length);
  $("wishlistCountProducts").textContent = String(productItems.length);
  $("wishlistCountServices").textContent = String(serviceItems.length);
  $("clearWishlistButton").hidden = state.savedIds.length === 0;
  $("wishlistRetention").hidden = Boolean(state.user);

  const query = state.query.trim().toLocaleLowerCase("id-ID");
  let visible = state.filter === "products" ? productItems
    : state.filter === "services" ? serviceItems : products;
  visible = visible.filter((product) => {
    const category = state.categories.get(product.category_id)?.name || "";
    const type = state.types.get(product.product_type_id)?.name || "";
    const haystack = [product.title, product.description, category, type].join(" ").toLocaleLowerCase("id-ID");
    return !query || haystack.includes(query);
  });
  if (state.sort === "name") {
    visible.sort((a, b) => String(a.title || "").localeCompare(String(b.title || ""), "id-ID"));
  } else if (state.sort === "price-asc") {
    visible.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
  } else if (state.sort === "price-desc") {
    visible.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
  }

  if (!visible.length) {
    const noSearchMatches = Boolean(query) && products.length > 0;
    const title = noSearchMatches ? "No saved work matches"
      : state.filter === "products" ? "No digital products here yet"
        : state.filter === "services" ? "No digital services here yet"
          : state.savedIds.length ? "Your saved finds are unavailable"
            : "Your wishlist is ready for its first find";
    const detail = noSearchMatches
      ? "Try another keyword or clear the search to see your saved items."
      : state.filter !== "all"
        ? "Save a digital " + (state.filter === "products" ? "product" : "service") + " from the marketplace to see it here."
        : state.savedIds.length
          ? "Some saved items may have been unpublished or removed. Explore the marketplace to find something new."
          : "Tap the heart on any product or service to save it for later.";
    $("wishlistGrid").innerHTML = '<div class="wishlist-empty"><strong>' + escapeHTML(title) +
      '</strong>' + escapeHTML(detail) +
      (noSearchMatches ? '<button type="button" class="wishlist-clear-filters" data-clear-wishlist-filters>Clear search and filters</button>' : '') +
      '<br><a href="index.html#catalog">Explore the marketplace ↗</a></div>';
    setStatus(noSearchMatches ? "No matching saved items." : state.savedIds.length ? "No available items in this tab." : "Nothing saved yet.");
    return;
  }

  $("wishlistGrid").innerHTML = visible.map((product) => {
    const category = state.categories.get(product.category_id);
    const type = state.types.get(product.product_type_id);
    const kind = productKind(product);
    const icon = kind === "services" ? "✦" : "▤";
    const cover = state.coverUrls.get(product.id);
    const media = cover
      ? '<img src="' + escapeHTML(cover) + '" alt="' + escapeHTML(product.title || "Saved digital work") + '" loading="lazy" decoding="async">'
      : '<div class="wishlist-card-media-fallback" aria-hidden="true"><span>' + icon + '</span><small>GICOMM DIGITAL WORK</small></div>';
    return '<article class="wishlist-card" data-wishlist-product="' + escapeHTML(product.id) + '">' +
      '<div class="wishlist-card-media">' + media +
        '<span class="wishlist-card-kind">' + (kind === "services" ? "SERVICE" : "PRODUCT") + '</span>' +
      '</div>' +
      '<div class="wishlist-card-content">' +
        '<div class="wishlist-card-meta"><span>' + escapeHTML(category?.name || type?.name || "Digital work") + '</span><span>Saved</span></div>' +
        '<h2>' + escapeHTML(product.title || "Saved digital work") + '</h2>' +
        '<p class="wishlist-card-description">' + escapeHTML(product.description || "A digital find from Gicomm.") + '</p>' +
        '<div class="wishlist-card-bottom"><strong>' + escapeHTML(formatPrice(product.price, product.currency)) + '</strong>' +
          '<div class="wishlist-card-actions">' +
            (state.liveIds.has(product.id)
              ? '<a href="product.html?id=' + encodeURIComponent(product.id) + '">View <span aria-hidden="true">↗</span></a>'
              : '<span class="wishlist-card-offline">Saved details</span>') +
            '<button class="wishlist-remove" type="button" data-remove-wishlist="' + escapeHTML(product.id) +
              '" aria-label="Remove ' + escapeHTML(product.title || "item") + ' from wishlist" title="Remove from wishlist">×</button>' +
          '</div>' +
        '</div>' +
      '</div></article>';
  }).join("");

  const unavailable = state.savedIds.length - products.length;
  setStatus(state.offline
    ? "Showing details saved on this device. The marketplace is offline, so this information may be out of date."
    : unavailable > 0
      ? products.length + " saved " + (products.length === 1 ? "item" : "items") +
        " · " + unavailable + " item details are unavailable."
      : products.length + " " + (products.length === 1 ? "item" : "items") + " saved.");
}

function showGuestSnapshots(items) {
  const snapshots = items.filter((item) => item.snapshot);
  if (!snapshots.length) return false;
  state.user = null;
  syncDrawerAccount(null);
  state.savedIds = items.map((item) => item.id);
  state.guestIds = new Set(state.savedIds);
  state.guestItems = items;
  state.products = [];
  state.liveIds = new Set();
  state.offline = true;
  state.categories = new Map(snapshots.filter((item) => item.snapshot.category_id).map((item) => [
    item.snapshot.category_id,
    { id: item.snapshot.category_id, name: item.snapshot.category_name, slug: item.snapshot.category_slug },
  ]));
  state.types = new Map(snapshots.filter((item) => item.snapshot.product_type_id).map((item) => [
    item.snapshot.product_type_id,
    { id: item.snapshot.product_type_id, name: item.snapshot.product_type_name },
  ]));
  $("wishlistAccountLink").textContent = "Sign in";
  $("wishlistAccountLink").href = "login.html";
  render();
  return true;
}

async function loadWishlist() {
  $("wishlistGrid").setAttribute("aria-busy", "true");
  state.offline = false;
  const local = readGuestWishlist();
  const identity = await platform.auth.getUser();
  if (identity.error) {
    if (local.error || !showGuestSnapshots(local.items)) throw identity.error;
    return;
  }
  state.user = identity.data.user;
  syncDrawerAccount(state.user);
  if (local.error && !state.user) throw local.error;
  if (local.error) console.warn("Temporary guest wishlist is unavailable:", local.error);
  $("wishlistAccountLink").textContent = state.user
    ? (state.user.user_metadata?.display_name || state.user.email?.split("@")[0] || "Account")
    : "Sign in";
  $("wishlistAccountLink").href = state.user ? "dashboard.html" : "login.html";

  if (state.user) {
    const migration = await migrateGuestWishlist(platform, state.user);
    if (migration.error) {
      console.warn("Some guest wishlist items could not be moved to the account:", migration.error);
    }
    state.guestItems = migration.items;
    const saved = await platform.from("saved_products")
      .select("product_id,created_at").order("created_at", { ascending: false });
    if (saved.error) throw saved.error;
    state.persistedIds = new Set((saved.data || []).map((row) => row.product_id));
    state.guestIds = new Set(migration.items.map((item) => item.id));
    state.savedIds = [...new Set([...(saved.data || []).map((row) => row.product_id), ...migration.items.map((item) => item.id)])];
  } else {
    state.persistedIds = new Set();
    state.guestIds = new Set(local.items.map((item) => item.id));
    state.guestItems = local.items;
    state.savedIds = local.items.map((item) => item.id);
  }

  if (!state.savedIds.length) {
    state.products = [];
    render();
    return;
  }

  const persistentIds = state.savedIds.filter(isPersistentProductId);
  const assetIds = persistentIds.slice(0, 100);
  const [products, categories, types, assets] = await Promise.all([
    persistentIds.length
      ? platform.from("products")
          .select("id,product_type_id,category_id,title,slug,description,price,currency,created_at")
          .in("id", persistentIds).eq("status", "published")
      : Promise.resolve({ data: [], error: null }),
    querySupabasePublicCatalog({table:"categories",columns:"id,name,slug"}),
    querySupabasePublicCatalog({table:"product_types",columns:"id,name"}),
    assetIds.length
      ? querySupabasePublicCatalog({
          table:"product_assets",
          columns:"product_id,asset_path,asset_kind,sort_order",
          filters:[{column:"product_id",op:"in",value:assetIds}],
          orders:[{column:"sort_order",ascending:true}],
        })
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (products.error) {
    if (state.user) throw products.error;
    if (!showGuestSnapshots(state.guestItems)) throw products.error;
    return;
  }
  if (categories.error) throw categories.error;
  if (types.error) throw types.error;
  state.products = products.data || [];
  state.liveIds = new Set(state.products.map((product) => product.id));
  state.coverUrls.clear();
  if (assets.error) {
    console.warn("Wishlist cover assets could not be loaded:", assets.error);
  } else {
    const coverAssets = new Map();
    for (const asset of assets.data || []) {
      if (asset.asset_kind === "cover" && !coverAssets.has(asset.product_id)) {
        coverAssets.set(asset.product_id, asset.asset_path);
      }
    }
    await Promise.all([...coverAssets.entries()].map(async ([productId, assetPath]) => {
      const path = String(assetPath || "").trim();
      if (!path || path.startsWith("/") || path.includes("..") || path.split("/").some((part) => !part)) return;
      try {
        const signed = await platform.storage.from("product-assets").createSignedUrl(path, 3600);
        const url = signed?.data?.signedUrl;
        if (!signed?.error && typeof url === "string" && new URL(url).protocol === "https:") {
          state.coverUrls.set(productId, url);
        }
      } catch (error) {
        console.warn("A wishlist cover could not be resolved:", error);
      }
    }));
  }
  state.categories = new Map([
    ...state.guestItems.filter((item) => item.snapshot?.category_id).map((item) => [
      item.snapshot.category_id,
      { id: item.snapshot.category_id, name: item.snapshot.category_name, slug: item.snapshot.category_slug },
    ]),
    ...(categories.data || []).map((category) => [category.id, category]),
  ]);
  state.types = new Map([
    ...state.guestItems.filter((item) => item.snapshot?.product_type_id).map((item) => [
      item.snapshot.product_type_id,
      { id: item.snapshot.product_type_id, name: item.snapshot.product_type_name },
    ]),
    ...(types.data || []).map((type) => [type.id, type]),
  ]);
  render();
}

async function removeSavedProduct(productId) {
  const button = [...document.querySelectorAll("[data-remove-wishlist]")]
    .find((item) => item.dataset.removeWishlist === productId);
  if (button) button.disabled = true;
  try {
    if (state.persistedIds.has(productId)) {
      const result = await platform.from("saved_products").delete()
        .eq("user_id", state.user.id).eq("product_id", productId);
      if (result.error) throw result.error;
      state.persistedIds.delete(productId);
    }
    if (state.guestIds.has(productId)) {
      const result = removeGuestProduct(productId);
      if (result.error) throw result.error;
      state.guestIds.delete(productId);
      state.guestItems = state.guestItems.filter((item) => item.id !== productId);
    }
    state.savedIds = state.savedIds.filter((id) => id !== productId);
    state.products = state.products.filter((product) => product.id !== productId);
    state.liveIds.delete(productId);
    render();
    toast("Removed from your wishlist.");
  } catch (error) {
    setStatus(error.message || "This item could not be removed.", "error");
    if (button) button.disabled = false;
  }
}

async function clearWishlist() {
  const button = $("clearWishlistButton");
  button.disabled = true;
  try {
    if (state.user && state.persistedIds.size) {
      const result = await platform.from("saved_products").delete().eq("user_id", state.user.id);
      if (result.error) throw result.error;
    }
    if (state.guestIds.size) {
      const result = clearGuestWishlist();
      if (result.error) throw result.error;
    }
    state.savedIds = [];
    state.persistedIds.clear();
    state.guestIds.clear();
    state.guestItems = [];
    state.products = [];
    state.liveIds.clear();
    render();
    toast("Your wishlist is clear.");
  } catch (error) {
    setStatus(error.message || "The wishlist could not be cleared.", "error");
  } finally {
    button.disabled = false;
  }
}

document.querySelectorAll("[data-wishlist-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    state.filter = button.dataset.wishlistFilter;
    document.querySelectorAll("[data-wishlist-filter]").forEach((tab) => {
      tab.setAttribute("aria-selected", String(tab === button));
    });
    render();
  });
});
const wishlistSearchInput = $("wishlistSearchInput");
wishlistSearchInput?.addEventListener("input", () => {
  state.query = wishlistSearchInput.value;
  render();
});
const wishlistSortSelect = $("wishlistSortSelect");
wishlistSortSelect?.addEventListener("change", () => {
  state.sort = wishlistSortSelect.value;
  render();
});

$("wishlistGrid").addEventListener("click", (event) => {
  const clearFilters = event.target.closest("[data-clear-wishlist-filters]");
  if (clearFilters) {
    state.query = "";
    state.filter = "all";
    state.sort = "newest";
    if (wishlistSearchInput) wishlistSearchInput.value = "";
    if (wishlistSortSelect) wishlistSortSelect.value = "newest";
    document.querySelectorAll("[data-wishlist-filter]").forEach((tab) => {
      tab.setAttribute("aria-selected", String(tab.dataset.wishlistFilter === "all"));
    });
    render();
    return;
  }
  const button = event.target.closest("[data-remove-wishlist]");
  if (button) void removeSavedProduct(button.dataset.removeWishlist);
});
$("clearWishlistButton").addEventListener("click", () => void clearWishlist());
try {
  await loadWishlist();
} catch (error) {
  console.error("Gicomm wishlist could not be loaded:", error);
  setStatus(error.message || "The wishlist service is currently unavailable.", "error");
  $("wishlistGrid").innerHTML = '<div class="wishlist-empty"><strong>Wishlist is temporarily unavailable</strong>' +
    'Please check the marketplace connection and try again.</div>';
}
