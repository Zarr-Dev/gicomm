import { getTheme, setTheme } from "../components/storage.js";
import { platform } from "../core/platform.js";
import { requireUser, signOut } from "../lib/auth.js";
import { initMotion } from "../components/interactions.js";
initMotion();

const authContext = await requireUser();
if (!authContext) throw new Error("Redirecting to sign in.");

const user = authContext.user;
const role = user.app_metadata?.role || "buyer";
const displayName =
  authContext.profile?.display_name ||
  user.user_metadata?.display_name ||
  user.email?.split("@")[0] || "Gicomm user";
const initials = displayName.split(/\s+/).filter(Boolean).slice(0, 2)
  .map((part) => part[0].toUpperCase()).join("") || "G";

document.querySelector("#accountWelcome").textContent = ", " + displayName + ".";
document.querySelector("#dashboardAvatar").textContent = initials;
document.querySelector("#profileAvatar").textContent = initials;
document.querySelector("#profileDisplayName").textContent = displayName;
document.querySelector("#profileEmail").textContent = user.email || "";

const sections = {
  Overview: {
    title: "Account overview",
    subtitle: "Your Gicomm identity is running in local demo mode.",
    content: "<div><b>Local demo session</b><p>Your session is limited to this browser tab. This is not production authentication.</p></div>",
  },
  "My Library": {
    title: "My Library",
    subtitle: "The digital library is reserved for a future purchase-entitlement phase.",
    content: "<p>Purchased digital products will appear here after trusted order and entitlement workflows are implemented.</p>",
  },
  Saved: {
    title: "Saved products",
    subtitle: "Wishlist data is kept temporarily in this local demo session.",
    content: "<p>Use the bookmark action on a product to add or remove it from your saved list.</p>",
  },
  Orders: {
    title: "Orders",
    subtitle: "Checkout and payment processing are not enabled.",
    content: "<p>No payment is being requested or processed in this development preview.</p>",
  },
  Selling: {
    title: "Seller workspace",
    subtitle: "Create a draft listing and submit it for Admin review.",
    content: "",
  },
  Settings: {
    title: "Account settings",
    subtitle: "Profile editing is not enabled in the P0 demo.",
    content: "<p>Your current demo identity is active in this tab. Profile management will be implemented behind the trusted backend adapter.</p>",
  },
};

const tabTitle = document.querySelector("#tabTitle");
const tabSubtitle = document.querySelector("#tabSub");
const activitiesContainer = document.querySelector(".activities");

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
}

function money(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function setTab(button) {
  document.querySelectorAll("[data-tab]").forEach((item) => item.classList.remove("active"));
  button.classList.add("active");
  const tabData = sections[button.dataset.tab];
  if (!tabData) return;
  tabTitle.textContent = tabData.title;
  tabSubtitle.textContent = tabData.subtitle;
  if (button.dataset.tab === "Selling") {
    void renderSellerWorkspace();
  } else {
    activitiesContainer.innerHTML = tabData.content;
  }
}

document.querySelectorAll("[data-tab]").forEach((button) => {
  button.addEventListener("click", () => setTab(button));
});

async function renderSellerWorkspace() {
  if (role !== "seller") {
    activitiesContainer.innerHTML =
      '<div class="seller-empty"><b>Ruang kreator belum aktif</b><p>Akun ini terdaftar sebagai Buyer. Untuk menguji Seller Studio, keluar terlebih dahulu lalu buat akun demo Seller menggunakan email berbeda.</p><button type="button" data-create-seller-account>Keluar dan buat akun Seller ↗</button></div>';
    return;
  }

  activitiesContainer.innerHTML = '<p class="muted">Memuat ruang kreator...</p>';
  const [typesResult, categoriesResult, mappingsResult, productsResult] = await Promise.all([
    platform.from("product_types").select("id,name").eq("is_active", true).order("name"),
    platform.from("categories").select("id,name").eq("is_active", true).order("name"),
    platform.from("product_type_categories").select("product_type_id,category_id"),
    platform.from("products").select("id,title,slug,description,price,status,created_at,product_type_id,category_id")
      .eq("seller_id", user.id).order("created_at", { ascending: false }),
  ]);

  const failure = typesResult.error || categoriesResult.error || mappingsResult.error || productsResult.error;
  if (failure) {
    activitiesContainer.innerHTML = '<p class="muted">Ruang kreator belum dapat dimuat: ' + escapeHTML(failure.message) + '</p>';
    return;
  }

  const types = typesResult.data || [];
  const categories = categoriesResult.data || [];
  const mappings = mappingsResult.data || [];
  const products = productsResult.data || [];

  const typeOptions = types.map((type) =>
    '<option value="' + escapeHTML(type.id) + '">' + escapeHTML(type.name) + '</option>'
  ).join("");
  const categoryOptions = categories.map((category) =>
    '<option value="' + escapeHTML(category.id) + '">' + escapeHTML(category.name) + '</option>'
  ).join("");

  const statusLabel = (status) => ({
    draft: "Draft",
    pending_review: "Menunggu review",
    published: "Terbit",
    archived: "Diarsipkan",
  }[status] || status);

  activitiesContainer.innerHTML =
    '<form id="sellerProductForm" class="seller-workspace-form">' +
      '<div class="seller-form-heading"><div><span class="eyebrow">SELLER STUDIO</span><h3>Buat listing produk</h3><p>Produk baru disimpan sebagai draft. Kirim ke antrean review sebelum tampil di etalase.</p></div></div>' +
      '<label>Nama produk<input id="sellerTitle" name="title" maxlength="120" required placeholder="Contoh: Template desain digital"></label>' +
      '<div class="seller-form-row"><label>Jenis produk<select id="sellerType" name="type" required>' + typeOptions + '</select></label>' +
      '<label>Kategori<select id="sellerCategory" name="category" required>' + categoryOptions + '</select></label></div>' +
      '<label>Deskripsi<textarea id="sellerDescription" name="description" maxlength="3000" rows="3" placeholder="Jelaskan isi dan manfaat produk"></textarea></label>' +
      '<label>Harga (IDR)<input id="sellerPrice" name="price" type="number" min="0" step="1000" required value="0"></label>' +
      '<div class="seller-form-actions"><button type="submit" class="primary">Simpan sebagai draft</button><small>Upload file dan pembayaran belum diaktifkan.</small></div>' +
    '</form>' +
    '<div class="seller-list-heading"><h3>Produk saya</h3><span>' + products.length + ' listing</span></div>' +
    '<div class="seller-product-list">' +
      (products.length ? products.map((product) => {
        const canSubmit = product.status === "draft";
        return '<article class="seller-product-row"><div><b>' + escapeHTML(product.title) + '</b><small>' + escapeHTML(product.slug || "") + ' · ' + money(product.price) + '</small></div>' +
          '<span class="seller-status seller-status-' + escapeHTML(product.status) + '">' + escapeHTML(statusLabel(product.status)) + '</span>' +
          (canSubmit ? '<button type="button" data-submit-product="' + escapeHTML(product.id) + '">Ajukan review</button>' : '<small class="seller-no-action">Status dikelola melalui proses moderasi</small>') +
        '</article>';
      }).join("") : '<div class="seller-empty"><b>Belum ada produk</b><p>Buat listing pertama untuk memulai etalase kreatormu.</p></div>') +
    '</div>';

  const typeSelect = document.querySelector("#sellerType");
  const categorySelect = document.querySelector("#sellerCategory");
  const syncCategories = () => {
    const allowed = new Set(mappings.filter((m) => m.product_type_id === typeSelect.value).map((m) => m.category_id));
    const available = categories.filter((category) => allowed.has(category.id));
    categorySelect.innerHTML = available.map((category) =>
      '<option value="' + escapeHTML(category.id) + '">' + escapeHTML(category.name) + '</option>'
    ).join("") || '<option value="">Belum ada kategori untuk jenis ini</option>';
  };
  typeSelect.addEventListener("change", syncCategories);
  syncCategories();
}

activitiesContainer.addEventListener("submit", async (event) => {
  if (event.target.id !== "sellerProductForm") return;
  event.preventDefault();
  const title = document.querySelector("#sellerTitle").value.trim();
  const typeId = document.querySelector("#sellerType").value;
  const categoryId = document.querySelector("#sellerCategory").value;
  const price = Number(document.querySelector("#sellerPrice").value);
  const description = document.querySelector("#sellerDescription").value.trim();
  if (!title || !typeId || !categoryId || !Number.isFinite(price) || price < 0) {
    window.alert("Lengkapi nama, jenis, kategori, dan harga produk dengan benar.");
    return;
  }
  const mapping = await platform.from("product_type_categories").select("product_type_id")
    .eq("product_type_id", typeId).eq("category_id", categoryId).maybeSingle();
  if (mapping.error || !mapping.data) {
    window.alert("Kategori belum dipetakan ke jenis produk yang dipilih.");
    return;
  }
  const slug = title.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const result = await platform.from("products").insert({
    seller_id: user.id,
    product_type_id: typeId,
    category_id: categoryId,
    title,
    slug,
    description,
    price,
    currency: "IDR",
    status: "draft",
  }).select("id").single();
  if (result.error) {
    window.alert(result.error.message || "Produk gagal disimpan.");
    return;
  }
  await renderSellerWorkspace();
});

activitiesContainer.addEventListener("click", async (event) => {
  const createSeller = event.target.closest("[data-create-seller-account]");
  if (createSeller) {
    createSeller.disabled = true;
    try {
      await signOut();
      window.location.replace("login.html?mode=creator");
    } catch (error) {
      createSeller.disabled = false;
      window.alert(error.message || "Tidak dapat keluar dari akun demo.");
    }
    return;
  }

  const button = event.target.closest("[data-submit-product]");
  if (!button) return;
  const result = await platform.from("products")
    .update({ status: "pending_review" })
    .eq("id", button.dataset.submitProduct)
    .eq("seller_id", user.id)
    .eq("status", "draft");
  if (result.error) {
    window.alert(result.error.message || "Produk gagal diajukan.");
    return;
  }
  await renderSellerWorkspace();
});

document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const nextTheme = document.body.classList.contains("dark") ? "light" : "dark";
    setTheme(nextTheme);
    document.body.classList.toggle("dark", nextTheme === "dark");
  });
});

document.querySelector("#logout").addEventListener("click", async () => {
  const button = document.querySelector("#logout");
  button.disabled = true;
  try {
    await signOut();
    window.location.replace("index.html");
  } catch (error) {
    console.error("Gicomm sign-out failed:", error);
    button.disabled = false;
    window.alert("Could not sign out. Please try again.");
  }
});

document.body.classList.toggle("dark", getTheme() === "dark");
