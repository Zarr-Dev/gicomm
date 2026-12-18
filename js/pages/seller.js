import { platform } from "../core/platform.js";
import { getTheme, setTheme } from "../components/storage.js";
import { bindCurrencyControl, formatPrice } from "../components/currency.js";
import { initMotion } from "../components/interactions.js";

initMotion();
const $ = (selector) => document.querySelector(selector);
const state = {
  user: null,
  profile: null,
  products: [],
  types: [],
  categories: [],
  mappings: [],
  editingId: null,
  busy: false,
};

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;",
  }[character]));
}

function toast(text) {
  const node = $("#sellerToast");
  node.textContent = text;
  node.classList.add("show");
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => node.classList.remove("show"), 2800);
}

function showInline(node, text, kind = "info") {
  node.hidden = !text;
  node.textContent = text;
  node.dataset.kind = kind;
}

function setThemeUI(theme) {
  document.body.classList.toggle("dark", theme === "dark");
}

async function requireSeller() {
  const { data: { user }, error } = await platform.auth.getUser();
  if (error) throw error;
  if (!user) {
    window.location.replace("login.html?next=" + encodeURIComponent("/seller.html"));
    return false;
  }
  state.user = user;
  const role = user.app_metadata?.role || "buyer";
  if (role === "admin") {
    window.location.replace("admin.html");
    return false;
  }
  if (role !== "seller") {
    window.location.replace("seller-onboarding.html");
    return false;
  }
  return true;
}

async function loadWorkspace() {
  const [profileResult, productsResult, typesResult, categoriesResult, mappingsResult] = await Promise.all([
    platform.from("seller_profiles").select("user_id,store_name,bio,categories_json,created_at").eq("user_id", state.user.id).maybeSingle(),
    platform.from("products").select("id,title,slug,description,price,currency,status,created_at,product_type_id,category_id")
      .eq("seller_id", state.user.id).order("created_at", { ascending: false }),
    platform.from("product_types").select("id,name").eq("is_active", true).order("name"),
    platform.from("categories").select("id,name,description").eq("is_active", true).order("name"),
    platform.from("product_type_categories").select("product_type_id,category_id"),
  ]);

  const failure = profileResult.error || productsResult.error || typesResult.error || categoriesResult.error || mappingsResult.error;
  if (failure) throw failure;
  if (!profileResult.data) throw new Error("Profil Seller tidak ditemukan. Hubungi dukungan Gicomm.");

  state.profile = profileResult.data;
  state.products = productsResult.data || [];
  state.types = typesResult.data || [];
  state.categories = categoriesResult.data || [];
  state.mappings = mappingsResult.data || [];

  const storeName = state.profile.store_name || "Seller Studio";
  $("#sellerStoreName").textContent = storeName;
  $("#sellerSidebarStore").textContent = storeName;
  $("#sellerStoreAvatar").textContent = storeName.trim().slice(0, 1).toUpperCase() || "G";
  $("#sellerWelcome").textContent = "Halo, " + (state.user.user_metadata?.display_name || storeName) + ".";
  $("#sellerStoreBio").textContent = state.profile.bio || "Perkenalkan karya digitalmu kepada komunitas Gicomm.";
  const categoryIds = JSON.parse(state.profile.categories_json || "[]");
  const chosenCategories = state.categories.filter((category) => categoryIds.includes(category.id));
  $("#sellerStoreCategories").innerHTML = chosenCategories.map((category) =>
    "<span>" + escapeHTML(category.name) + "</span>"
  ).join("");

  renderStats();
  renderProducts();
  prepareProductForm();
}

function renderStats() {
  const count = (status) => state.products.filter((product) => product.status === status).length;
  $("#sellerStatTotal").textContent = String(state.products.length);
  $("#sellerStatDrafts").textContent = String(count("draft"));
  $("#sellerStatReview").textContent = String(count("pending_review"));
  $("#sellerStatPublished").textContent = String(count("published"));
}

function statusLabel(status) {
  return ({
    draft: "Draft",
    pending_review: "Menunggu review",
    published: "Terbit",
    archived: "Diarsipkan",
  })[status] || status;
}

function renderProducts() {
  const host = $("#sellerProductsList");
  if (!state.products.length) {
    host.innerHTML = "<div class='seller-empty-state'><span>✧</span><strong>Etalasemu masih kosong.</strong><p>Tambahkan produk digital pertama. Kamu bisa menyimpannya sebagai draft sebelum mengajukannya untuk ditinjau.</p><button type='button' data-seller-create>Tambah produk pertama</button></div>";
    return;
  }

  host.innerHTML = state.products.map((product) => {
    const canEdit = product.status === "draft";
    return "<article class='seller-product-row'>" +
      "<div class='seller-product-row-main'><span class='seller-product-mark'>G</span><div><strong>" + escapeHTML(product.title) +
      "</strong><small>" + escapeHTML(product.description || "Belum ada deskripsi.") +
      "</small><span class='seller-product-price'>" + escapeHTML(formatPrice(product.price, product.currency || "IDR")) + "</span></div></div>" +
      "<span class='seller-status-chip seller-status-" + escapeHTML(product.status) + "'>" + escapeHTML(statusLabel(product.status)) + "</span>" +
      "<div class='seller-product-row-actions'>" +
        (canEdit ? "<button type='button' data-seller-edit='" + escapeHTML(product.id) + "'>Edit draft</button><button type='button' data-seller-submit='" + escapeHTML(product.id) + "'>Ajukan review</button>" : "<span class='seller-muted seller-no-action'> " + (product.status === "published" ? "Tayang di marketplace" : "Menunggu proses moderasi") + "</span>") +
      "</div></article>";
  }).join("");
}

function prepareProductForm() {
  const typeSelect = $("#sellerProductType");
  const categorySelect = $("#sellerProductCategory");
  typeSelect.innerHTML = state.types.map((type) =>
    "<option value='" + escapeHTML(type.id) + "'>" + escapeHTML(type.name) + "</option>"
  ).join("");

  const syncCategories = (preferred = "") => {
    const allowed = new Set(state.mappings
      .filter((mapping) => mapping.product_type_id === typeSelect.value)
      .map((mapping) => mapping.category_id));
    const available = state.categories.filter((category) => allowed.has(category.id));
    categorySelect.innerHTML = available.map((category) =>
      "<option value='" + escapeHTML(category.id) + "'>" + escapeHTML(category.name) + "</option>"
    ).join("");
    if (available.some((category) => category.id === preferred)) categorySelect.value = preferred;
    if (!available.length) categorySelect.innerHTML = "<option value=''>Kategori belum tersedia</option>";
    categorySelect.disabled = !available.length;
  };

  typeSelect.addEventListener("change", () => syncCategories());
  syncCategories();
}

function openProductDialog(product = null) {
  state.editingId = product?.id || null;
  $("#sellerProductForm").reset();
  $("#sellerProductFormMessage").hidden = true;
  $("#sellerFormTitle").textContent = product ? "Edit draft produk" : "Tambah produk";
  $("#sellerSaveProduct").textContent = product ? "Simpan perubahan" : "Simpan draft";
  if (product) {
    $("#sellerProductTitle").value = product.title;
    $("#sellerProductType").value = product.product_type_id;
    $("#sellerProductType").dispatchEvent(new Event("change"));
    $("#sellerProductCategory").value = product.category_id;
    $("#sellerProductDescription").value = product.description || "";
    $("#sellerProductPrice").value = product.price;
  }
  $("#sellerProductDialog").showModal();
}

function closeProductDialog() {
  $("#sellerProductDialog").close();
  state.editingId = null;
}

async function saveProduct(event) {
  event.preventDefault();
  if (state.busy) return;
  const title = $("#sellerProductTitle").value.trim();
  const typeId = $("#sellerProductType").value;
  const categoryId = $("#sellerProductCategory").value;
  const price = Number($("#sellerProductPrice").value);
  const description = $("#sellerProductDescription").value.trim();
  if (title.length < 3 || title.length > 120 || !typeId || !categoryId ||
      !Number.isSafeInteger(price) || price < 0 || price > 2_000_000_000 || description.length > 5000) {
    showInline($("#sellerProductFormMessage"), "Periksa nama, kategori, deskripsi, dan harga produk.", "error");
    return;
  }

  const slug = title.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const payload = { title, slug, description, price, currency: "IDR", product_type_id: typeId, category_id: categoryId };
  const wasEditing = Boolean(state.editingId);
  state.busy = true;
  $("#sellerSaveProduct").disabled = true;
  try {
    const result = state.editingId
      ? await platform.from("products").update(payload).eq("id", state.editingId).eq("seller_id", state.user.id).eq("status", "draft")
      : await platform.from("products").insert({ ...payload, seller_id: state.user.id, status: "draft" }).select("id").single();
    if (result.error) throw result.error;
    closeProductDialog();
    await refreshProducts();
    toast(wasEditing ? "Perubahan draft disimpan." : "Draft produk berhasil dibuat.");
  } catch (error) {
    showInline($("#sellerProductFormMessage"), error?.message || "Produk gagal disimpan.", "error");
  } finally {
    state.busy = false;
    $("#sellerSaveProduct").disabled = false;
  }
}

async function refreshProducts() {
  const result = await platform.from("products")
    .select("id,title,slug,description,price,currency,status,created_at,product_type_id,category_id")
    .eq("seller_id", state.user.id).order("created_at", { ascending: false });
  if (result.error) throw result.error;
  state.products = result.data || [];
  renderStats();
  renderProducts();
}

async function submitForReview(productId, button) {
  if (button) button.disabled = true;
  try {
    const result = await platform.from("products").update({ status: "pending_review" })
      .eq("id", productId).eq("seller_id", state.user.id).eq("status", "draft");
    if (result.error) throw result.error;
    await refreshProducts();
    toast("Produk berhasil diajukan untuk peninjauan.");
  } catch (error) {
    toast(error?.message || "Produk gagal diajukan.");
  } finally {
    if (button?.isConnected) button.disabled = false;
  }
}

$("#sellerAddProduct").addEventListener("click", () => openProductDialog());
$("#sellerAddProductSecondary").addEventListener("click", () => openProductDialog());
$("#sellerProductsList").addEventListener("click", (event) => {
  const create = event.target.closest("[data-seller-create]");
  if (create) return openProductDialog();
  const edit = event.target.closest("[data-seller-edit]");
  if (edit) {
    const product = state.products.find((item) => item.id === edit.dataset.sellerEdit);
    if (product?.status === "draft") openProductDialog(product);
    return;
  }
  const submit = event.target.closest("[data-seller-submit]");
  if (submit) void submitForReview(submit.dataset.sellerSubmit, submit);
});
$("#sellerProductForm").addEventListener("submit", saveProduct);
$("#sellerCloseDialog").addEventListener("click", closeProductDialog);
$("#sellerCancelDialog").addEventListener("click", closeProductDialog);
$("#sellerProductDialog").addEventListener("click", (event) => {
  if (event.target === $("#sellerProductDialog")) closeProductDialog();
});
$("#sellerSignOut").addEventListener("click", async () => {
  const button = $("#sellerSignOut");
  button.disabled = true;
  const result = await platform.auth.signOut();
  if (result.error) {
    button.disabled = false;
    toast(result.error.message || "Tidak dapat keluar dari akun.");
    return;
  }
  window.location.replace("index.html");
});

document.querySelectorAll("[data-seller-nav]").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll("[data-seller-nav]").forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  });
});

document.body.classList.toggle("dark", getTheme() === "dark");
bindCurrencyControl("sellerCurrencyPreference", () => renderProducts());
window.addEventListener("gicomm:currencyrate", () => renderProducts());
window.addEventListener("gicomm:currencyrateerror", () => {
  toast("Kurs USD belum tersedia; harga tetap ditampilkan dalam IDR.");
});

try {
  if (await requireSeller()) {
    await loadWorkspace();
    if (new URLSearchParams(window.location.search).get("welcome") === "1") {
      toast("Selamat datang di Seller Studio Gicomm!");
    }
  }
} catch (error) {
  showInline($("#sellerProductsStatus"), error?.message || "Seller Dashboard gagal dimuat.", "error");
  $("#sellerProductsList").innerHTML = "<div class='seller-empty-state'><strong>Ruang Seller belum dapat dimuat.</strong><p>Periksa koneksi backend lalu muat ulang halaman.</p></div>";
}
