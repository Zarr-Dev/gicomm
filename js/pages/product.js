import { platform } from "../core/platform.js";
import { initMotion } from "../components/interactions.js";
import { migrateGuestWishlist, readGuestWishlist, removeGuestProduct, saveGuestProduct } from "../components/wishlist.js";
import { initSitePreferences } from "../components/i18n.js";
import { initCommercePreview } from "../components/commerce-preview.js";
initSitePreferences();
initMotion();
const commercePreview = initCommercePreview();


const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(window.location.search);
const productId = params.get("id");
const state = { user: null, product: null, saved: false, accountSaved: false, guestSaved: false, coverUrl: null };
const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, (c) => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));
const money = (value, currency = "IDR") => {
  try {
    return new Intl.NumberFormat("id-ID", { style:"currency", currency, maximumFractionDigits:0 }).format(Number(value || 0));
  } catch {
    return String(value || 0) + " " + currency;
  }
};

async function loadIdentity() {
  const { data: { user }, error } = await platform.auth.getUser();
  if (error) throw error;
  state.user = user;
  if (!user) return;
  const migration = await migrateGuestWishlist(platform, user);
  if (migration.error) {
    console.warn("Some guest wishlist items could not be moved to the account:", migration.error);
  }
  $("productSignIn").hidden = true;
  $("productAccount").hidden = false;
  $("productAccount").textContent = user.user_metadata?.display_name || user.email?.split("@")[0] || "Account";
}

async function loadProduct() {
  if (!productId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(productId)) {
    throw new Error("This product link is invalid.");
  }

  const { data: product, error } = await platform
    .from("products")
    .select("id,seller_id,product_type_id,category_id,title,slug,description,price,currency,created_at")
    .eq("id", productId)
    .eq("status", "published")
    .maybeSingle();
  if (error) throw error;
  if (!product) throw new Error("This product was not found or is not published.");

  const [category, type, seller, asset] = await Promise.all([
    platform.from("categories").select("name,slug").eq("id", product.category_id).maybeSingle(),
    platform.from("product_types").select("name").eq("id", product.product_type_id).maybeSingle(),
    platform.from("profiles").select("display_name").eq("id", product.seller_id).maybeSingle(),
    platform.from("product_assets").select("asset_path").eq("product_id", product.id).eq("asset_kind", "cover").maybeSingle(),
  ]);

  $("productTitle").textContent = product.title;
  $("productDescription").textContent = product.description || "The creator has not added a description for this product.";
  $("productPrice").textContent = money(product.price, product.currency);
  $("productType").textContent = type.data?.name || "Digital product";
  $("productCategory").textContent = category.data?.name || "Digital";
  const sellerName = seller.data?.display_name || "Gicomm creator";
  $("productSeller").textContent = "Created by " + sellerName;

  if (asset.data?.asset_path) {
    const { data: signed, error: signedError } = await platform.storage
      .from("product-assets").createSignedUrl(asset.data.asset_path, 3600);
    if (!signedError && signed?.signedUrl) {
      state.coverUrl = signed.signedUrl;
      $("productCover").innerHTML = '<img src="' + escapeHTML(signed.signedUrl) + '" alt="' + escapeHTML(product.title) + '">';
    }
  }

  state.product = {
    ...product,
    category_name: category.data?.name || "Digital",
    category_slug: category.data?.slug || "",
    product_type_name: type.data?.name || "Digital product",
    seller_name: sellerName,
    cover_url: state.coverUrl,
  };
  const guestWishlist = readGuestWishlist();
  if (guestWishlist.error) console.warn("Temporary guest wishlist is unavailable:", guestWishlist.error);
  state.guestSaved = guestWishlist.items.some((item) => item.id === product.id);
  if (state.user) {
    const { data: saved, error: savedError } = await platform
      .from("saved_products").select("product_id")
      .eq("user_id", state.user.id).eq("product_id", product.id).maybeSingle();
    if (savedError) throw savedError;
    state.accountSaved = Boolean(saved);
  }
  state.saved = state.accountSaved || state.guestSaved;
  updateSaveButton();
  $("productStatus").hidden = true;
  $("productDetail").hidden = false;
}

function updateSaveButton() {
  $("saveProduct").textContent = state.saved ? "♥ Tersimpan di wishlist" : "♡ Simpan ke wishlist";
}

async function toggleSaved() {
  if (!state.product) return;

  if (state.user) {
    if (state.saved) {
      if (state.accountSaved) {
        const result = await platform.from("saved_products").delete()
          .eq("user_id", state.user.id).eq("product_id", state.product.id);
        if (result.error) {
          $("productStatus").hidden = false;
          $("productStatus").textContent = result.error.message;
          return;
        }
        state.accountSaved = false;
      }
      if (state.guestSaved) {
        const result = removeGuestProduct(state.product.id);
        if (result.error) {
          $("productStatus").hidden = false;
          $("productStatus").textContent = result.error.message;
          return;
        }
        state.guestSaved = false;
      }
    } else {
      const result = await platform.from("saved_products").insert({
        user_id: state.user.id,
        product_id: state.product.id,
      });
      if (result.error) {
        $("productStatus").hidden = false;
        $("productStatus").textContent = result.error.message;
        return;
      }
      state.accountSaved = true;
    }
  } else {
    const result = state.saved
      ? removeGuestProduct(state.product.id)
      : saveGuestProduct(state.product.id, state.product);
    if (result.error) {
      $("productStatus").hidden = false;
      $("productStatus").textContent = result.error.message;
      return;
    }
    state.guestSaved = result.items.some((item) => item.id === state.product.id);
  }
  state.saved = state.accountSaved || state.guestSaved;
  updateSaveButton();
  $("productStatus").hidden = !state.saved || Boolean(state.user);
  $("productStatus").textContent = state.saved && !state.user
    ? "Saved on this device for 30 days. Sign in to keep it in your account."
    : "";
}

$("saveProduct").addEventListener("click", toggleSaved);
$("productBuyNow")?.addEventListener("click", () => {
  if (!state.product) return;
  commercePreview.openProductPreview(state.product, { startAtCheckout: true });
});
try {
  await loadIdentity();
  await loadProduct();
} catch (error) {
  $("productStatus").textContent = error?.message || "Detail produk gagal dimuat.";
}
