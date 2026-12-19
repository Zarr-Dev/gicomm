import { getTheme, setTheme } from "../components/storage.js";
import { platform } from "../core/platform.js";
import { requireUser, signOut } from "../lib/auth.js";
import { initMotion } from "../components/interactions.js";
import { inspectMarketplaceContent } from "../core/content-safety.js";
initMotion();

const authContext = await requireUser();
if (!authContext) throw new Error("Redirecting to sign in.");

const user = authContext.user;
const role = user.app_metadata?.role || "buyer";
const displayName =
  authContext.profile?.display_name ||
  user.user_metadata?.display_name ||
  user.email?.split("@")[0] || "Gicomm user";
const initials = displayName.split(/\s+/).filter(Boolean).slice(0,2)
  .map((part) => part[0].toUpperCase()).join("") || "G";

document.querySelector("#accountWelcome").textContent = ", " + displayName + ".";
document.querySelector("#dashboardAvatar").textContent = initials;
document.querySelector("#profileAvatar").textContent = initials;
document.querySelector("#profileDisplayName").textContent = displayName;
document.querySelector("#profileEmail").textContent = user.email || "";

const $ = (selector) => document.querySelector(selector);
const activities = $(".activities");
const tabTitle = $("#tabTitle");
const tabSubtitle = $("#tabSub");
let sellerListings = [];
let editingProductId = null;

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[character]));
}

function money(value) {
  return new Intl.NumberFormat("id-ID", {
    style:"currency",currency:"IDR",maximumFractionDigits:0,
  }).format(Number(value || 0));
}

function showContent(title, subtitle, content) {
  tabTitle.textContent = title;
  tabSubtitle.textContent = subtitle;
  activities.innerHTML = content;
}

function setStat(index, label, value, note) {
  const card = document.querySelectorAll(".stats>div")[index];
  if (!card) return;
  card.querySelector("small").textContent = label;
  card.querySelector("strong").textContent = value;
  card.querySelector("span").textContent = note;
}

setStat(0,"Library","—","Belum ada transaksi");
setStat(1,"Saved","—","Memuat wishlist");
setStat(2,"Orders","—","Belum diaktifkan");
setStat(3,role === "seller" ? "Listings" : "Workspace","—",role === "seller" ? "Produk kreator" : "Akses sesuai role");

const sections = {
  Overview:{
    title:"Ringkasan akun",
    subtitle:"Identitas Gicomm dan aktivitas lokapasar digital.",
    content:"<div><b>Akun Gicomm aktif</b><p>Jelajahi produk digital, simpan karya favorit, atau kelola listing sesuai peran akunmu.</p></div>",
  },
  "My Library":{
    title:"Library saya",
    subtitle:"Koleksi produk yang kamu peroleh akan muncul di sini.",
    content:"<div class='seller-empty'><b>Library belum tersedia</b><p>Riwayat pembelian dan hak akses unduhan akan diaktifkan setelah sistem transaksi selesai dibangun.</p><a href='index.html#catalog'>Jelajahi produk ↗</a></div>",
  },
  Saved:{
    title:"Produk tersimpan",
    subtitle:"Wishlist produk digital yang ingin kamu kunjungi lagi.",
    content:"<p class='muted'>Memuat wishlist...</p>",
  },
  Orders:{
    title:"Pesanan",
    subtitle:"Sistem checkout dan pembayaran belum diaktifkan.",
    content:"<div class='seller-empty'><b>Belum ada sistem pesanan</b><p>Gicomm belum meminta atau memproses pembayaran pada tahap P0.</p></div>",
  },
  Selling:{
    title:"Seller Studio",
    subtitle:"Kelola listing produk digital dan ajukan untuk moderasi.",
    content:"",
  },
  Settings:{
    title:"Pengaturan akun",
    subtitle:"Informasi identitas akun Gicomm.",
    content:"<div class='seller-empty'><b>Profil akun</b><p>Nama: "+escapeHTML(displayName)+"</p><p>Email: "+escapeHTML(user.email || "—")+"</p><p>Role: "+escapeHTML(role)+"</p></div>",
  },
};

async function renderSavedProducts() {
  showContent("Produk tersimpan","Wishlist produk digital yang ingin kamu kunjungi lagi.","<p class='muted'>Memuat wishlist...</p>");
  const savedResult = await platform.from("saved_products")
    .select("product_id,created_at").order("created_at",{ascending:false});
  if (savedResult.error) {
    activities.innerHTML = "<div class='seller-empty'><b>Wishlist belum dapat dimuat</b><p>"+escapeHTML(savedResult.error.message)+"</p></div>";
    return;
  }
  const ids = (savedResult.data || []).map((row) => row.product_id);
  setStat(1,"Saved",String(ids.length),"Produk dalam wishlist");
  if (!ids.length) {
    activities.innerHTML = "<div class='seller-empty'><b>Wishlist masih kosong</b><p>Simpan produk dari etalase untuk menemukannya kembali di sini.</p><a href='index.html#catalog'>Jelajahi produk ↗</a></div>";
    return;
  }
  const productsResult = await platform.from("products")
    .select("id,title,slug,description,price,currency,category_id,product_type_id")
    .in("id",ids).eq("status","published");
  if (productsResult.error) {
    activities.innerHTML = "<div class='seller-empty'><b>Produk belum dapat dimuat</b><p>"+escapeHTML(productsResult.error.message)+"</p></div>";
    return;
  }
  const products = productsResult.data || [];
  const namesResult = await platform.from("categories").select("id,name");
  const categories = new Map((namesResult.data || []).map((row) => [row.id,row.name]));
  activities.innerHTML = products.length
    ? "<div class='saved-product-list'>"+products.map((product) =>
        "<a class='saved-product-row' href='product.html?id="+encodeURIComponent(product.id)+"'>"+
          "<span class='saved-product-mark'>G</span>"+
          "<span class='saved-product-copy'><b>"+escapeHTML(product.title)+"</b><small>"+escapeHTML(categories.get(product.category_id) || "Produk digital")+" · "+money(product.price)+"</small></span>"+
          "<span class='saved-product-open'>Lihat ↗</span>"+
        "</a>"
      ).join("")+"</div>"
    : "<div class='seller-empty'><b>Produk tidak lagi tersedia</b><p>Produk yang ditarik dari etalase tidak ditampilkan dalam wishlist publik.</p></div>";
}

async function renderSellerWorkspace() {
  if (role !== "seller") {
    showContent("Seller Studio","Ruang kreator tersedia untuk akun Seller.",
      "<div class='seller-empty'><b>Mulai sebagai kreator</b><p>Akun ini terdaftar sebagai Buyer. Keluar lalu buat akun Seller dengan alamat email berbeda untuk mengelola produk digital.</p><button type='button' data-create-seller-account>Keluar dan buat akun Seller ↗</button></div>");
    return;
  }

  activities.innerHTML = "<p class='muted'>Memuat ruang kreator...</p>";
  const [typesResult,categoriesResult,mappingsResult,productsResult] = await Promise.all([
    platform.from("product_types").select("id,name").eq("is_active",true).order("name"),
    platform.from("categories").select("id,name").eq("is_active",true).order("name"),
    platform.from("product_type_categories").select("product_type_id,category_id"),
    platform.from("products").select("id,title,slug,description,details,price,status,created_at,product_type_id,category_id")
      .eq("seller_id",user.id).order("created_at",{ascending:false}),
  ]);
  const failure = typesResult.error || categoriesResult.error || mappingsResult.error || productsResult.error;
  if (failure) {
    activities.innerHTML = "<div class='seller-empty'><b>Seller Studio belum dapat dimuat</b><p>"+escapeHTML(failure.message)+"</p></div>";
    return;
  }

  const types=typesResult.data||[];
  const categories=categoriesResult.data||[];
  const mappings=mappingsResult.data||[];
  sellerListings=productsResult.data||[];
  setStat(3,"Listings",String(sellerListings.length),"Listing milik kreator");

  const typeOptions=types.map((type)=>"<option value='"+escapeHTML(type.id)+"'>"+escapeHTML(type.name)+"</option>").join("");
  const categoryOptions=categories.map((category)=>"<option value='"+escapeHTML(category.id)+"'>"+escapeHTML(category.name)+"</option>").join("");
  const statusLabel=(status)=>({
    draft:"Draft",pending_review:"Menunggu review",published:"Terbit",archived:"Diarsipkan",
  }[status]||status);

  activities.innerHTML =
    "<form id='sellerProductForm' class='seller-workspace-form'>"+
      "<div class='seller-form-heading'><div><span class='eyebrow'>SELLER STUDIO</span><h3 id='sellerFormTitle'>Buat listing produk</h3><p>Lengkapi informasi produk digital. Listing baru akan disimpan sebagai draft.</p></div></div>"+
      "<label>Nama produk<input id='sellerTitle' name='title' maxlength='120' required placeholder='Contoh: Template desain digital'></label>"+
      "<div class='seller-form-row'><label>Jenis produk<select id='sellerType' name='type' required>"+typeOptions+"</select></label>"+
      "<label>Kategori<select id='sellerCategory' name='category' required>"+categoryOptions+"</select></label></div>"+
      "<label>Ringkasan produk<textarea id='sellerDescription' name='description' maxlength='5000' rows='3' placeholder='Buat overview singkat yang tampil pada kartu dan bagian atas detail produk'></textarea></label>"+
      "<label>Detail lengkap<textarea id='sellerDetails' name='details' maxlength='10000' rows='6' placeholder='Jelaskan fitur, format, kebutuhan, batasan, lisensi, dan hal yang termasuk dalam produk'></textarea></label>"+
      "<div id='sellerSafetyStatus' class='seller-safety-status' role='status' aria-live='polite'>Konten akan diperiksa sebelum dapat disimpan.</div>"+
      "<label>Harga (IDR)<input id='sellerPrice' name='price' type='number' min='0' step='1000' required value='0'></label>"+
      "<div class='seller-form-actions'><button type='submit' class='primary' id='sellerSaveButton'>Simpan sebagai draft</button><button type='button' class='secondary' id='sellerCancelEdit' hidden>Batal edit</button><small>Upload file, checkout, dan unduhan belum diaktifkan.</small></div>"+
    "</form>"+
    "<div class='seller-list-heading'><h3>Produk saya</h3><span>"+sellerListings.length+" listing</span></div>"+
    "<div class='seller-product-list'>"+
      (sellerListings.length?sellerListings.map((product)=>{
        const canEdit=product.status==="draft";
        const canSubmit=product.status==="draft";
        return "<article class='seller-product-row'><div><b>"+escapeHTML(product.title)+"</b><small>"+escapeHTML(product.slug||"")+" · "+money(product.price)+"</small></div>"+
          "<span class='seller-status seller-status-"+escapeHTML(product.status)+"'>"+escapeHTML(statusLabel(product.status))+"</span>"+
          (canEdit?"<button type='button' class='seller-secondary-action' data-edit-product='"+escapeHTML(product.id)+"'>Edit draft</button>":"")+
          (canSubmit?"<button type='button' data-submit-product='"+escapeHTML(product.id)+"'>Ajukan review</button>":"<small class='seller-no-action'>Menunggu proses moderasi atau telah diterbitkan</small>")+
        "</article>";
      }).join(""):"<div class='seller-empty'><b>Belum ada produk</b><p>Buat listing pertama untuk memulai etalase kreatormu.</p></div>")+
    "</div>";

  const typeSelect=$("#sellerType");
  const categorySelect=$("#sellerCategory");
  const syncCategories=()=>{
    const allowed=new Set(mappings.filter((item)=>item.product_type_id===typeSelect.value).map((item)=>item.category_id));
    const available=categories.filter((category)=>allowed.has(category.id));
    const previous=categorySelect.value;
    categorySelect.innerHTML=available.map((category)=>"<option value='"+escapeHTML(category.id)+"'>"+escapeHTML(category.name)+"</option>").join("")
      || "<option value=''>Belum ada kategori untuk jenis ini</option>";
    if(available.some((category)=>category.id===previous)) categorySelect.value=previous;
  };
  typeSelect.addEventListener("change",syncCategories);
  syncCategories();
  const safetyFields=[$("#sellerTitle"),$("#sellerDescription"),$("#sellerDetails")];
  const updateSafety=()=>{
    const scan=inspectMarketplaceContent(...safetyFields.map((field)=>field.value));
    const status=$("#sellerSafetyStatus");
    status.textContent=scan.message || "Pemeriksaan konten awal tidak menemukan pola berisiko. Listing tetap dapat ditinjau oleh moderator.";
    status.classList.toggle("is-warning",scan.flagged);
    status.classList.toggle("is-blocked",scan.blocked);
    $("#sellerSaveButton").disabled=scan.blocked;
  };
  safetyFields.forEach((field)=>field.addEventListener("input",updateSafety));
  updateSafety();
  editingProductId=null;
  $("#sellerProductForm").addEventListener("submit",submitSellerProduct);
  $("#sellerCancelEdit").addEventListener("click",resetSellerForm);
}

function resetSellerForm() {
  const form=$("#sellerProductForm");
  if(!form) return;
  form.reset();
  editingProductId=null;
  $("#sellerFormTitle").textContent="Buat listing produk";
  $("#sellerSaveButton").textContent="Simpan sebagai draft";
  $("#sellerCancelEdit").hidden=true;
  const typeSelect=$("#sellerType");
  if(typeSelect) typeSelect.dispatchEvent(new Event("change"));
}

async function submitSellerProduct(event) {
  event.preventDefault();
  const title=$("#sellerTitle").value.trim();
  const typeId=$("#sellerType").value;
  const categoryId=$("#sellerCategory").value;
  const price=Number($("#sellerPrice").value);
  const description=$("#sellerDescription").value.trim();
  const details=$("#sellerDetails").value.trim();
  const scan=inspectMarketplaceContent(title,description,details);
  if(scan.blocked) {
    $("#sellerSafetyStatus").textContent=scan.message;
    $("#sellerSafetyStatus").classList.add("is-blocked");
    window.alert("Konten perlu diperbaiki sebelum disimpan.");
    return;
  }
  if(title.length<3||!typeId||!categoryId||!Number.isSafeInteger(price)||price<0) {
    window.alert("Lengkapi nama, jenis, kategori, dan harga produk dengan benar.");
    return;
  }
  const payload={
    product_type_id:typeId,
    category_id:categoryId,
    title,
    slug:title.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),
    description,
    details,
    price,
    currency:"IDR",
  };
  const button=$("#sellerSaveButton");
  button.disabled=true;
  try {
    let result;
    if(editingProductId) {
      result=await platform.from("products").update(payload)
        .eq("id",editingProductId).eq("seller_id",user.id).eq("status","draft");
    } else {
      result=await platform.from("products").insert({...payload,seller_id:user.id,status:"draft"})
        .select("id").single();
    }
    if(result.error) throw result.error;
    await renderSellerWorkspace();
  } catch(error) {
    window.alert(error.message||"Listing gagal disimpan.");
  } finally {
    if(button.isConnected) button.disabled=false;
  }
}

activities.addEventListener("click",async(event)=>{
  const createSeller=event.target.closest("[data-create-seller-account]");
  if(createSeller) {
    createSeller.disabled=true;
    try {
      await signOut();
      window.location.replace("login.html?mode=creator");
    } catch(error) {
      createSeller.disabled=false;
      window.alert(error.message||"Tidak dapat keluar dari akun.");
    }
    return;
  }

  const edit=event.target.closest("[data-edit-product]");
  if(edit) {
    const product=sellerListings.find((item)=>item.id===edit.dataset.editProduct);
    if(!product) return;
    editingProductId=product.id;
    $("#sellerTitle").value=product.title;
    $("#sellerType").value=product.product_type_id;
    $("#sellerType").dispatchEvent(new Event("change"));
    $("#sellerCategory").value=product.category_id;
    $("#sellerDescription").value=product.description||"";
    $("#sellerDetails").value=product.details||"";
    $("#sellerTitle").dispatchEvent(new Event("input"));
    $("#sellerDescription").dispatchEvent(new Event("input"));
    $("#sellerDetails").dispatchEvent(new Event("input"));
    $("#sellerPrice").value=product.price;
    $("#sellerFormTitle").textContent="Edit draft produk";
    $("#sellerSaveButton").textContent="Simpan perubahan";
    $("#sellerCancelEdit").hidden=false;
    $("#sellerProductForm").scrollIntoView({behavior:"smooth",block:"start"});
    return;
  }

  const submit=event.target.closest("[data-submit-product]");
  if(!submit) return;
  submit.disabled=true;
  const result=await platform.from("products").update({status:"pending_review"})
    .eq("id",submit.dataset.submitProduct).eq("seller_id",user.id).eq("status","draft");
  submit.disabled=false;
  if(result.error) {
    window.alert(result.error.message||"Produk gagal diajukan.");
    return;
  }
  await renderSellerWorkspace();
});

document.querySelectorAll("[data-tab]").forEach((button)=>{
  button.addEventListener("click",()=>{
    document.querySelectorAll("[data-tab]").forEach((item)=>item.classList.remove("active"));
    button.classList.add("active");
    const data=sections[button.dataset.tab];
    if(!data) return;
    if(button.dataset.tab==="Selling") {
      showContent(data.title,data.subtitle,"");
      void renderSellerWorkspace();
    } else if(button.dataset.tab==="Saved") {
      showContent(data.title,data.subtitle,"");
      void renderSavedProducts();
    } else {
      showContent(data.title,data.subtitle,data.content);
    }
  });
});

document.querySelectorAll("[data-theme-toggle]").forEach((button)=>{
  button.addEventListener("click",()=>{
    const next=document.body.classList.contains("dark")?"light":"dark";
    setTheme(next);
    document.body.classList.toggle("dark",next==="dark");
  });
});

$("#logout").addEventListener("click",async()=>{
  const button=$("#logout");
  button.disabled=true;
  try {
    await signOut();
    window.location.replace("index.html");
  } catch(error) {
    console.error("Gicomm sign-out failed:",error);
    button.disabled=false;
    window.alert(error.message||"Tidak dapat keluar.");
  }
});

document.body.classList.toggle("dark",getTheme()==="dark");
document.addEventListener("gicomm:languagechange", () => {
  const activeTab = document.querySelector("[data-tab].active")?.dataset.tab;
  if (activeTab === "Saved") void renderSavedProducts();
});

const initialTab=new URLSearchParams(window.location.search).get("tab");
if(initialTab==="Saved"||initialTab==="Selling") {
  document.querySelector('[data-tab="'+initialTab+'"]')?.click();
}
