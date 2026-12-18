import { platform } from "../core/platform.js";
import { initMotion } from "../components/interactions.js";

initMotion();

const $ = (selector) => document.querySelector(selector);
const form = $("#sellerOnboardingForm");
const message = $("#sellerOnboardingMessage");
const submitButton = $("#sellerOnboardingSubmit");
let currentUser = null;

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;",
  }[character]));
}

function showMessage(text, kind = "info") {
  message.hidden = !text;
  message.textContent = text;
  message.dataset.kind = kind;
}

async function loadIdentity() {
  const { data: { user }, error } = await platform.auth.getUser();
  if (error) throw error;
  if (!user) {
    const next = "/seller-onboarding.html";
    window.location.replace("login.html?mode=creator&next=" + encodeURIComponent(next));
    return false;
  }

  currentUser = user;
  const role = user.app_metadata?.role || "buyer";
  if (role === "admin") {
    window.location.replace("admin.html");
    return false;
  }
  if (role === "seller") {
    window.location.replace("seller.html");
    return false;
  }

  const identity = $("#sellerOnboardingIdentity");
  identity.hidden = false;
  identity.innerHTML = "<span class='seller-identity-avatar'>G</span><span><strong>" +
    escapeHTML(user.user_metadata?.display_name || user.email?.split("@")[0] || "Buyer") +
    "</strong><small>" + escapeHTML(user.email || "") + "</small></span><span class='seller-buyer-pill'>Buyer</span>";
  return true;
}

async function loadCategories() {
  const result = await platform.from("categories")
    .select("id,name,description")
    .eq("is_active", true)
    .order("name", { ascending: true });
  if (result.error) throw result.error;

  const categories = result.data || [];
  const host = $("#sellerCategoryOptions");
  if (!categories.length) {
    host.innerHTML = "<p class='seller-muted'>Belum ada kategori aktif. Coba kembali nanti.</p>";
    submitButton.disabled = true;
    return;
  }
  host.innerHTML = categories.map((category) =>
    "<label class='seller-category-option'><input type='checkbox' name='category' value='" +
      escapeHTML(category.id) + "'><span><strong>" + escapeHTML(category.name) +
      "</strong><small>" + escapeHTML(category.description || "Produk digital") +
      "</small></span></label>"
  ).join("");
}

function selectedValues(name) {
  return [...form.querySelectorAll('input[name="' + name + '"]:checked')].map((input) => input.value);
}

function setBusy(busy) {
  submitButton.disabled = busy;
  submitButton.textContent = busy ? "Menyimpan profil…" : "Aktifkan akun Seller ↗";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage("");

  if (!currentUser) {
    showMessage("Sesi akun tidak ditemukan. Masuk kembali sebelum melanjutkan.", "error");
    return;
  }

  const categoryIds = selectedValues("category");
  const motivations = selectedValues("motivation");
  if (categoryIds.length < 1 || categoryIds.length > 4) {
    showMessage("Pilih minimal 1 dan maksimal 4 kategori karya.", "error");
    return;
  }
  if (motivations.length < 1 || motivations.length > 3) {
    showMessage("Pilih minimal 1 dan maksimal 3 alasan menjadi Seller.", "error");
    return;
  }
  if (!$("#sellerAcceptTerms").checked) {
    showMessage("Persetujuan ketentuan Seller wajib diberikan.", "error");
    return;
  }

  setBusy(true);
  try {
    const result = await platform.auth.applyAsSeller({
      store_name: $("#sellerStoreName").value.trim(),
      bio: $("#sellerBio").value.trim(),
      category_ids: categoryIds,
      motivations,
      experience: $("#sellerExperience").value.trim(),
      accept_terms: true,
    });
    if (result.error) throw result.error;
    showMessage("Profil berhasil disimpan. Membuka Seller Dashboard…", "success");
    window.location.assign("seller.html?welcome=1");
  } catch (error) {
    showMessage(error?.message || "Profil Seller gagal disimpan. Periksa kembali data dan koneksi.", "error");
  } finally {
    setBusy(false);
  }
});

try {
  if (await loadIdentity()) await loadCategories();
} catch (error) {
  showMessage(error?.message || "Data kategori belum dapat dimuat. Coba muat ulang halaman.", "error");
}
