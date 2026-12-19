import { formatCurrency, t } from "../core/i18n.js";
import { platform } from "../core/platform.js";
import { getTheme, setTheme } from "../components/storage.js";
import { initMotion } from "../components/interactions.js";
import { inspectMarketplaceContent } from "../core/content-safety.js";

initMotion();

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(window.location.search);
const productId = params.get("id");
const state = { user: null, product: null, saved: false, reviews: [], files: [] };
const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, (c) => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));
const money = (value, currency = "IDR") => formatCurrency(value,currency);
const dateLabel = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Tanggal tidak tersedia" :
    new Intl.DateTimeFormat("id-ID",{dateStyle:"medium"}).format(date);
};

document.body.classList.toggle("dark", getTheme() === "dark");

async function loadIdentity() {
  const { data: { user }, error } = await platform.auth.getUser();
  if (error) throw error;
  state.user = user;
  if (!user) return;
  $("productSignIn").hidden = true;
  $("productAccount").hidden = false;
  $("productAccount").textContent = user.user_metadata?.display_name || user.email?.split("@")[0] || "Akun";
}

async function loadProduct() {
  if (!productId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(productId)) {
    throw new Error("Tautan produk tidak valid.");
  }

  const { data: product, error } = await platform
    .from("products")
    .select("id,seller_id,product_type_id,category_id,title,slug,description,details,price,currency,created_at")
    .eq("id", productId)
    .eq("status", "published")
    .maybeSingle();
  if (error) throw error;
  if (!product) throw new Error("Produk tidak ditemukan atau belum dipublikasikan.");

  const [category, type, seller, asset] = await Promise.all([
    platform.from("categories").select("name").eq("id", product.category_id).maybeSingle(),
    platform.from("product_types").select("name").eq("id", product.product_type_id).maybeSingle(),
    platform.from("profiles").select("display_name").eq("id", product.seller_id).maybeSingle(),
    platform.from("product_assets").select("asset_path").eq("product_id", product.id).eq("asset_kind", "cover").maybeSingle(),
  ]);

  $("productTitle").textContent = product.title;
  $("productDescription").textContent = product.description || "Kreator belum menambahkan ringkasan produk.";
  $("productDetails").textContent = product.details || "Kreator belum menambahkan rincian tambahan untuk produk ini.";
  $("productPrice").textContent = money(product.price, product.currency);
  $("productType").textContent = type.data?.name || "Produk digital";
  $("productCategory").textContent = category.data?.name || "Digital";
  const creatorName = seller.data?.display_name || t("Kreator Gicomm");
  $("productSeller").dataset.creatorName = creatorName;
  $("productSeller").textContent = t("Dibuat oleh") + " " + creatorName;

  if (asset.data?.asset_path) {
    const { data: signed, error: signedError } = await platform.storage
      .from("product-assets").createSignedUrl(asset.data.asset_path, 3600);
    if (!signedError && signed?.signedUrl) {
      $("productCover").innerHTML = '<img src="' + escapeHTML(signed.signedUrl) + '" alt="' + escapeHTML(product.title) + '">';
    }
  }

  state.product = product;
  if (state.user) {
    const { data: saved, error: savedError } = await platform
      .from("saved_products").select("product_id")
      .eq("user_id", state.user.id).eq("product_id", product.id).maybeSingle();
    if (savedError) throw savedError;
    state.saved = Boolean(saved);
  }
  updateSaveButton();
  await loadProductCommunityData();
  updateReviewComposer();
  $("productStatus").hidden = true;
  $("productDetail").hidden = false;
  $("productExtraSections").hidden = false;
  initMotion();
}

async function loadProductCommunityData() {
  const [reviewsResult, filesResult] = await Promise.all([
    platform.from("product_reviews")
      .select("id,product_id,reviewer_name,rating,title,body,status,created_at")
      .eq("product_id",state.product.id).order("created_at",{ascending:false}),
    platform.from("product_files")
      .select("id,product_id,relative_path,file_name,mime_type,size_bytes,version,created_at")
      .eq("product_id",state.product.id).order("relative_path",{ascending:true}),
  ]);
  if (!reviewsResult.error) state.reviews = reviewsResult.data || [];
  else {
    state.reviews = [];
    $("reviewStatus").textContent = "Ulasan belum dapat dimuat saat ini.";
  }
  if (!filesResult.error) state.files = filesResult.data || [];
  else state.files = [];
  renderReviews();
  renderFileTree();
}

function updateSaveButton() {
  $("saveProduct").textContent = state.saved ? "♥ Tersimpan di wishlist" : "♡ Simpan ke wishlist";
}

async function toggleSaved() {
  if (!state.user) {
    const next = "/product.html?id=" + encodeURIComponent(productId);
    window.location.href = "login.html?next=" + encodeURIComponent(next);
    return;
  }
  if (!state.product) return;

  const result = state.saved
    ? await platform.from("saved_products").delete()
        .eq("user_id", state.user.id).eq("product_id", state.product.id)
    : await platform.from("saved_products").insert({
        user_id: state.user.id,
        product_id: state.product.id,
      });
  if (result.error) {
    $("reviewStatus").textContent = result.error.message;
    return;
  }
  state.saved = !state.saved;
  updateSaveButton();
}

function buildFileTree(rows) {
  const root = { name: "Paket produk", folders: new Map(), files: [] };
  for (const row of rows) {
    const rawPath = String(row.relative_path || row.file_name || "").replace(/\\/g,"/");
    const segments = rawPath.split("/").filter((part) =>
      part && part !== "." && part !== ".." && !part.startsWith(".")
    ).slice(0,8);
    if (!segments.length) continue;
    let current = root;
    for (const folder of segments.slice(0,-1)) {
      if (!current.folders.has(folder)) current.folders.set(folder,{ name:folder,folders:new Map(),files:[] });
      current = current.folders.get(folder);
    }
    current.files.push({...row,name:segments[segments.length-1]});
  }
  return root;
}

function renderTreeNode(node, level = 0) {
  const folders = [...node.folders.values()].sort((a,b)=>a.name.localeCompare(b.name));
  const files = node.files.slice().sort((a,b)=>a.name.localeCompare(b.name));
  const folderMarkup = folders.map((folder) =>
    '<details class="product-tree-folder" ' + (level===0?'open':'') + '><summary><span class="tree-folder-icon" aria-hidden="true">▰</span><span>'+escapeHTML(folder.name)+'</span><small>Folder</small></summary><div class="product-tree-children">'+renderTreeNode(folder,level+1)+'</div></details>'
  ).join("");
  const fileMarkup = files.map((file) =>
    '<div class="product-tree-file"><span class="tree-file-icon" aria-hidden="true">▤</span><span class="tree-file-copy"><b>'+escapeHTML(file.name)+'</b><small>'+escapeHTML(file.mime_type||"Tipe berkas belum dicantumkan")+'</small></span><span class="tree-file-size">'+formatBytes(file.size_bytes)+'</span></div>'
  ).join("");
  return folderMarkup + fileMarkup;
}

function formatBytes(value) {
  const bytes = Number(value);
  if (!Number.isFinite(bytes) || bytes <= 0) return "Ukuran —";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes/1024).toFixed(1) + " KB";
  return (bytes/1048576).toFixed(1) + " MB";
}

function renderFileTree() {
  const container = $("productFileTree");
  const tree = buildFileTree(state.files);
  if (!tree.folders.size && !tree.files.length) {
    container.innerHTML = '<div class="product-tree-empty"><span aria-hidden="true">▤</span><b>Struktur berkas belum tersedia</b><p>Kreator belum mencantumkan metadata berkas untuk paket ini.</p></div>';
    return;
  }
  container.innerHTML = '<div class="product-tree-root"><div class="product-tree-root-label"><span aria-hidden="true">▣</span><b>'+escapeHTML(tree.name)+'</b><small>Root</small></div><div class="product-tree-children">'+renderTreeNode(tree)+'</div></div>';
}

function renderReviews() {
  const reviews = state.reviews.filter((review)=>review.status==="published");
  const count = reviews.length;
  const average = count ? reviews.reduce((sum,review)=>sum+Number(review.rating),0)/count : 0;
  $("reviewCount").textContent = count + (count===1 ? " ulasan" : " ulasan");
  $("reviewAverage").textContent = count ? average.toFixed(1) : "—";
  $("reviewAverageStars").textContent = count ? "★".repeat(Math.round(average)) + "☆".repeat(5-Math.round(average)) : "☆☆☆☆☆";
  $("reviewAverageStars").setAttribute("aria-label",count ? "Rata-rata rating "+average.toFixed(1)+" dari 5" : "Belum ada rating");
  $("reviewSummaryText").textContent = count ? "Berdasarkan " + count + " ulasan akun." : "Belum ada ulasan untuk produk ini.";
  $("reviewList").innerHTML = count ? reviews.map((review) =>
    '<article class="product-review-card"><div class="product-review-card-head"><div><b>'+escapeHTML(review.reviewer_name||"Pengguna Gicomm")+'</b><small>'+dateLabel(review.created_at)+'</small></div><span class="review-card-stars" aria-label="'+Number(review.rating)+' dari 5">'+("★".repeat(Number(review.rating)))+("☆".repeat(5-Number(review.rating)))+'</span></div>' +
    (review.title ? '<h4>'+escapeHTML(review.title)+'</h4>' : '') +
    '<p>'+escapeHTML(review.body)+'</p><small class="review-account-label">Ulasan akun · Pembelian belum diverifikasi</small></article>'
  ).join("") : '<div class="product-tree-empty"><span aria-hidden="true">☆</span><b>Jadilah pengulas pertama</b><p>Ulasan yang relevan dan jujur membantu pengguna lain memahami produk digital.</p></div>';
}

function updateReviewComposer() {
  const next = "/product.html?id=" + encodeURIComponent(productId) + "#productReviewsHeading";
  $("reviewLoginLink").href = "login.html?next=" + encodeURIComponent(next);
  $("reviewLoginPrompt").hidden = Boolean(state.user);
  const role = state.user?.app_metadata?.role || "buyer";
  const isOwner = Boolean(state.user && state.product && state.user.id===state.product.seller_id);
  const unsupportedRole = Boolean(state.user && !["buyer","seller"].includes(role));
  const cannotReview = isOwner || unsupportedRole;
  $("reviewSellerNotice").hidden = !cannotReview;
  if (cannotReview) {
    $("reviewSellerNotice").querySelector("p").textContent = isOwner
      ? "Kreator tidak dapat memberikan ulasan pada produknya sendiri."
      : "Peran akun ini tidak diizinkan mengirim ulasan.";
  }
  $("productReviewForm").hidden = !state.user || cannotReview;
}

async function submitReview(event) {
  event.preventDefault();
  if (!state.user) {
    updateReviewComposer();
    return;
  }
  if (state.user.id===state.product.seller_id) {
    $("reviewStatus").textContent = "Kreator tidak dapat mengulas produk miliknya sendiri.";
    return;
  }
  const rating = Number($("reviewRating").value);
  const title = $("reviewTitle").value.trim();
  const body = $("reviewBody").value.trim();
  if (body.length < 20 || body.length > 2000) {
    $("reviewStatus").textContent = "Ulasan harus berisi 20–2.000 karakter.";
    return;
  }
  const scan = inspectMarketplaceContent(title,body);
  if (scan.blocked) {
    $("reviewStatus").textContent = scan.message;
    return;
  }
  const button = $("submitReview");
  button.disabled = true;
  $("reviewStatus").textContent = "Mengirim ulasan…";
  try {
    const result = await platform.from("product_reviews")
      .insert({product_id:state.product.id,rating,title,body})
      .select("id,product_id,reviewer_name,rating,title,body,status,created_at")
      .single();
    if (result.error) throw result.error;
    $("productReviewForm").reset();
    $("reviewStatus").textContent = "Ulasan berhasil dikirim dan kini tampil pada daftar ulasan.";
    await loadProductCommunityData();
  } catch (error) {
    $("reviewStatus").textContent = error?.message || "Ulasan belum dapat dikirim.";
  } finally {
    button.disabled = false;
  }
}

$("saveProduct").addEventListener("click", toggleSaved);
$("productReviewForm").addEventListener("submit", submitReview);
$("reviewBody").addEventListener("input", () => {
  const scan = inspectMarketplaceContent($("reviewTitle").value,$("reviewBody").value);
  $("reviewSafetyMessage").textContent = scan.message || "Jangan memuat ancaman, data pribadi orang lain, atau konten yang melanggar hak pihak lain.";
  $("reviewSafetyMessage").classList.toggle("is-warning",scan.flagged);
});
$("reviewTitle").addEventListener("input", () => $("reviewBody").dispatchEvent(new Event("input")));
document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const next = document.body.classList.contains("dark") ? "light" : "dark";
    setTheme(next);
    document.body.classList.toggle("dark", next === "dark");
  });
});

try {
  await loadIdentity();
  await loadProduct();
} catch (error) {
  $("productStatus").textContent = error?.message || "Detail produk gagal dimuat.";
}

document.addEventListener("gicomm:languagechange", () => {
  if (state.product) $("productPrice").textContent = money(state.product.price,state.product.currency);
  const creatorName = $("productSeller").dataset.creatorName;
  if (creatorName) $("productSeller").textContent = t("Dibuat oleh") + " " + creatorName;
  updateSaveButton();
});
