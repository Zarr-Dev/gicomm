import { setTheme } from "../components/storage.js";
import { platform } from "../core/platform.js";
import { requireUser, signOut } from "../lib/auth.js";
import { initMotion } from "../components/interactions.js";
initMotion();

const authContext = await requireUser();
if (!authContext) throw new Error("Redirecting to sign in.");

const user = authContext.user;
const role = user.app_metadata?.role || "buyer";
const isDemo = Boolean(user.app_metadata?.is_demo);
let displayName =
  authContext.profile?.display_name ||
  user.user_metadata?.display_name ||
  user.email?.split("@")[0] || "Gicomm user";
let initials = displayName.split(/\s+/).filter(Boolean).slice(0,2)
  .map((part) => part[0].toUpperCase()).join("") || "G";
let profileRecord = authContext.profile || {};
let accountPreferences = {
  theme:"light",accentColor:"violet",fontScale:"100",density:"comfortable",
  reduceMotion:false,highContrast:false,defaultView:"grid",defaultSort:"newest",
  showDescriptions:true,showSellerInfo:true,showLicenseInfo:true,showProductType:true,
  showCategoryLabel:true,confirmWishlistRemoval:true,animateProductCards:true,preloadProductImages:false,
  showCampaignBanners:true,showCategoryBrowser:true,hideAccountEmail:false,confirmSignOut:true,
  openProductsInNewTab:false,searchDescriptions:true,stickyHeader:true,catalogColumns:"auto"
};
const preferenceOptions = {
  theme:[["light","Terang"],["dark","Gelap"]],
  accentColor:[["violet","Violet"],["blue","Biru"],["rose","Rose"],["green","Hijau"]],
  fontScale:[["90","Kecil"],["100","Normal"],["110","Besar"],["125","Sangat besar"]],
  density:[["compact","Ringkas"],["comfortable","Nyaman"],["spacious","Lapang"]],
  defaultView:[["grid","Grid"],["list","Daftar"]],
  defaultSort:[["newest","Terbaru"],["title","Nama A–Z"],["price-low","Harga terendah"],["price-high","Harga tertinggi"]],
  catalogColumns:[["auto","Otomatis"],["2","2 kolom"],["3","3 kolom"],["4","4 kolom"]]
};
function applyAccountPreferences(preferences=accountPreferences) {
  accountPreferences={...accountPreferences,...preferences};
  const body=document.body;
  document.documentElement.style.fontSize=accountPreferences.fontScale+"%";
  body.classList.toggle("dark",accountPreferences.theme==="dark");
  body.dataset.accent=accountPreferences.accentColor;
  body.dataset.fontScale=accountPreferences.fontScale;
  body.dataset.density=accountPreferences.density;
  body.classList.toggle("pref-reduce-motion",Boolean(accountPreferences.reduceMotion));
  body.classList.toggle("pref-high-contrast",Boolean(accountPreferences.highContrast));
  body.dataset.animateCards=String(Boolean(accountPreferences.animateProductCards));
  body.dataset.columns=accountPreferences.catalogColumns;
  body.classList.toggle("pref-hide-email",Boolean(accountPreferences.hideAccountEmail));
  body.classList.toggle("pref-sticky-header",Boolean(accountPreferences.stickyHeader));
}
const initialPreferences=await platform.getPreferences();
if(!initialPreferences.error&&initialPreferences.data) applyAccountPreferences(initialPreferences.data);
if(role!=="seller") {
  const sellerTab=document.querySelector('[data-tab="Selling"]');
  if(sellerTab) sellerTab.hidden=true;
}


document.querySelector("#accountWelcome").textContent = ", " + displayName + ".";
document.querySelector("#dashboardAvatar").textContent = initials;
document.querySelector("#profileAvatar").textContent = initials;
document.querySelector("#profileDisplayName").textContent = displayName;
document.querySelector("#profileEmail").textContent = user.email || "";
document.querySelector("#accountModeBadge").hidden = !isDemo;
if(isDemo) document.querySelector("#accountModeBadge").textContent = "DEMO ACCOUNT · TEMPORARY";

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

function updateProfileCompletion() {
  const fields=[profileRecord.display_name,profileRecord.username,profileRecord.bio,profileRecord.website_url];
  const complete=fields.filter(value=>String(value||"").trim()).length;
  const percent=Math.round(complete/fields.length*100);
  const label=$("#profileCompletionText");
  const value=$("#profileCompletionPercent");
  const bar=document.querySelector(".progress .line i");
  if(label) label.textContent=complete===fields.length?"Profil lengkap":"Identitas profil "+complete+" dari "+fields.length;
  if(value) value.textContent=percent+"%";
  if(bar) bar.style.width=percent+"%";
}
updateProfileCompletion();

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

setStat(0,"Library","0","Koleksi & unduhan masuk P1");
setStat(1,"Saved","…","Memuat wishlist");
setStat(2,"Orders","P1","Checkout belum diaktifkan");
setStat(3,role === "seller" ? "Listings" : "Account","—",role === "seller" ? "Produk kreator" : isDemo ? "Buyer demo aktif" : "Buyer aktif");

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
    subtitle:"Kelola profil publik dan preferensi keamanan akun Gicomm.",
    content:"",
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
    showContent("Seller Studio","Ruang kreator belum dibuka untuk akun Buyer.",
      "<div class='seller-empty'><b>Perjalanan Buyer terlebih dahulu</b><p>Semua akun baru Gicomm dimulai sebagai Buyer. Pendaftaran Seller akan dibuka melalui proses verifikasi, penilaian, dan onboarding resmi pada fase berikutnya.</p><span class='seller-status'>Seller onboarding · segera hadir</span></div>");
    return;
  }

  activities.innerHTML = "<p class='muted'>Memuat ruang kreator...</p>";
  const [typesResult,categoriesResult,mappingsResult,productsResult] = await Promise.all([
    platform.from("product_types").select("id,name").eq("is_active",true).order("name"),
    platform.from("categories").select("id,name").eq("is_active",true).order("name"),
    platform.from("product_type_categories").select("product_type_id,category_id"),
    platform.from("products").select("id,title,slug,description,price,status,created_at,product_type_id,category_id,license_type,license_terms")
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
      "<label>Deskripsi<textarea id='sellerDescription' name='description' maxlength='3000' rows='3' placeholder='Jelaskan isi, format, dan manfaat produk'></textarea></label>"+
      "<label>Harga (IDR)<input id='sellerPrice' name='price' type='number' min='0' step='1000' required value='0'></label>"+
      "<label>Lisensi penggunaan<select id='sellerLicenseType' name='license_type' required>"+
        "<option value='personal'>Personal Use</option><option value='commercial'>Commercial Use</option>"+
        "<option value='mit'>MIT License</option><option value='apache-2.0'>Apache License 2.0</option>"+
        "<option value='gpl-3.0-only'>GNU GPL 3.0</option><option value='cc-by-4.0'>CC BY 4.0</option>"+
        "<option value='cc-by-nc-4.0'>CC BY-NC 4.0</option><option value='custom'>Lisensi khusus kreator</option>"+
      "</select></label>"+
      "<label>Ketentuan lisensi tambahan<textarea id='sellerLicenseTerms' name='license_terms' maxlength='4000' rows='2' placeholder='Jelaskan izin penggunaan, atribusi, modifikasi, redistribusi, dan batasannya'></textarea></label>"+
      "<small class='license-helper'>Deklarasi lisensi ini akan ikut diperiksa Admin sebelum listing diterbitkan. Pastikan kamu memiliki hak untuk menawarkan produk.</small>"+
      "<div class='seller-form-actions'><button type='submit' class='primary' id='sellerSaveButton'>Simpan sebagai draft</button><button type='button' class='secondary' id='sellerCancelEdit' hidden>Batal edit</button><small>Upload file dan pembayaran belum diaktifkan.</small></div>"+
    "</form>"+
    "<div class='seller-list-heading'><h3>Produk saya</h3><span>"+sellerListings.length+" listing</span></div>"+
    "<div class='seller-product-list'>"+
      (sellerListings.length?sellerListings.map((product)=>{
        const canEdit=product.status==="draft";
        const canSubmit=product.status==="draft";
        return "<article class='seller-product-row'><div><b>"+escapeHTML(product.title)+"</b><small>"+escapeHTML(product.slug||"")+" · "+money(product.price)+"</small></div>"+
          "<span class='seller-status seller-status-"+escapeHTML(product.status)+"'>"+escapeHTML(statusLabel(product.status))+"</span>"+
          "<small class='seller-license-meta'>Lisensi: "+escapeHTML(product.license_type||"personal")+"</small>"+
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
    price,
    currency:"IDR",
    license_type:$("#sellerLicenseType").value,
    license_terms:$("#sellerLicenseTerms").value.trim(),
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
    $("#sellerPrice").value=product.price;
    $("#sellerLicenseType").value=product.license_type||"personal";
    $("#sellerLicenseTerms").value=product.license_terms||"";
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

async function refreshAccountStats() {
  const [savedResult,listingResult] = await Promise.all([
    platform.from("saved_products").select("product_id",{count:"exact",head:true}),
    role==="seller"
      ?platform.from("products").select("id",{count:"exact",head:true}).eq("seller_id",user.id)
      :Promise.resolve({count:null,error:null})
  ]);
  if(!savedResult.error) setStat(1,"Saved",String(savedResult.count??0),"Produk dalam wishlist");
  if(role==="seller"&&!listingResult.error) setStat(3,"Listings",String(listingResult.count??0),"Listing milik kreator");
  else setStat(3,"Account",isDemo?"Demo":"Buyer",isDemo?"Sesi demonstrasi sementara":"Akun Buyer aktif");
}

function preferenceSelectMarkup(key,label,options) {
  return "<label class='preference-select'><span>"+label+"</span><select name='"+key+"' data-preference='"+key+"'>"+
    options.map(([value,text])=>"<option value='"+value+"' "+(accountPreferences[key]===value?"selected":"")+">"+text+"</option>").join("")+
    "</select></label>";
}
function preferenceCheckboxMarkup(key,label) {
  return "<label class='preference-toggle'><span>"+label+"</span><input type='checkbox' name='"+key+"' data-preference='"+key+"' "+(accountPreferences[key]?"checked":"")+"><i aria-hidden='true'></i></label>";
}

function renderSettings() {
  const profile=profileRecord||{};
  const fallbackUsername=(user.email||"gicomm-user").split("@")[0].toLowerCase().replace(/[^a-z0-9_-]/g,"").slice(0,24)||"gicomm-user";
  activities.innerHTML=
    (isDemo
      ?"<div class='account-demo-notice'><strong>Akun demonstrasi sementara</strong><p>Profil dan wishlist terisolasi untuk sesi ini. Jangan masukkan data pribadi atau memakai akun ini untuk transaksi nyata. Sesi demo akan dibersihkan secara berkala.</p></div>"
      :"")+
    "<form id='accountPreferencesForm' class='seller-workspace-form account-preferences-form'>"+
      "<div class='seller-form-heading'><div><span class='eyebrow'>PREFERENCES CENTER</span><h3>Preferensi pengalaman</h3><p>Atur tampilan dan perilaku marketplace. Perubahan disimpan pada akunmu.</p></div></div>"+
      "<section class='preference-group'><h4>Tampilan & visual</h4>"+
        preferenceSelectMarkup("theme","Tema",preferenceOptions.theme)+
        preferenceSelectMarkup("accentColor","Warna aksen",preferenceOptions.accentColor)+
        preferenceSelectMarkup("fontScale","Ukuran teks",preferenceOptions.fontScale)+
        preferenceSelectMarkup("density","Kepadatan tampilan",preferenceOptions.density)+
      "</section>"+
      "<section class='preference-group'><h4>Etalase & produk</h4>"+
        preferenceSelectMarkup("defaultView","Tampilan katalog",preferenceOptions.defaultView)+
        preferenceSelectMarkup("defaultSort","Urutan awal",preferenceOptions.defaultSort)+
        preferenceCheckboxMarkup("showDescriptions","Tampilkan deskripsi produk")+
        preferenceCheckboxMarkup("showSellerInfo","Tampilkan identitas kreator")+
        preferenceCheckboxMarkup("showLicenseInfo","Tampilkan informasi lisensi")+
        preferenceCheckboxMarkup("showProductType","Tampilkan jenis produk")+
        preferenceCheckboxMarkup("showCategoryLabel","Tampilkan kategori produk")+
        preferenceCheckboxMarkup("confirmWishlistRemoval","Konfirmasi saat menghapus wishlist")+
        preferenceCheckboxMarkup("preloadProductImages","Muat gambar produk lebih awal")+
        preferenceCheckboxMarkup("showCategoryBrowser","Tampilkan pintasan kategori")+
        preferenceCheckboxMarkup("showCampaignBanners","Tampilkan banner kampanye")+
        preferenceCheckboxMarkup("searchDescriptions","Cari juga di deskripsi produk")+
        preferenceCheckboxMarkup("openProductsInNewTab","Buka detail produk di tab baru")+
        preferenceSelectMarkup("catalogColumns","Jumlah kolom katalog",preferenceOptions.catalogColumns)+
      "</section>"+
      "<section class='preference-group'><h4>Privasi & keamanan</h4>"+
        preferenceCheckboxMarkup("hideAccountEmail","Sembunyikan email di area akun")+
        preferenceCheckboxMarkup("confirmSignOut","Konfirmasi sebelum keluar akun")+
      "</section>"+
      "<section class='preference-group'><h4>Navigasi</h4>"+
        preferenceCheckboxMarkup("stickyHeader","Pertahankan header saat menggulir")+
      "</section>"+
      "<section class='preference-group'><h4>Aksesibilitas & performa</h4>"+
        preferenceCheckboxMarkup("reduceMotion","Kurangi animasi antarmuka")+
        preferenceCheckboxMarkup("highContrast","Tingkatkan kontras antarmuka")+
        preferenceCheckboxMarkup("animateProductCards","Aktifkan animasi kartu produk")+
      "</section>"+
      "<div class='seller-form-actions'><button type='submit' class='primary' id='saveAccountPreferences'>Simpan preferensi</button><small id='accountPreferencesStatus' role='status' aria-live='polite'>24 pengaturan aktif dan tersimpan per akun.</small></div>"+
    "</form>"+
    "<form id='profileSettingsForm' class='seller-workspace-form account-settings-form'>"+
      "<div class='seller-form-heading'><div><span class='eyebrow'>ACCOUNT PROFILE</span><h3>Profil Gicomm</h3><p>Identitas publik dan informasi dasar akunmu.</p></div></div>"+
      "<label>Nama tampilan<input name='display_name' id='settingsDisplayName' required minlength='2' maxlength='80' value='"+escapeHTML(profile.display_name||displayName)+"'></label>"+
      "<label>Username<input name='username' id='settingsUsername' required minlength='3' maxlength='30' pattern='[a-zA-Z0-9][a-zA-Z0-9_-]{2,29}' value='"+escapeHTML(profile.username||fallbackUsername)+"'><small>3–30 karakter; huruf, angka, garis bawah, atau tanda hubung.</small></label>"+
      "<label>Bio<textarea name='bio' id='settingsBio' maxlength='280' rows='3' placeholder='Ceritakan sedikit tentang dirimu'>"+escapeHTML(profile.bio||"")+"</textarea></label>"+
      "<label>Website<input name='website_url' id='settingsWebsite' type='url' maxlength='300' placeholder='https://example.com' value='"+escapeHTML(profile.website_url||"")+"' /></label>"+
      "<div class='account-readonly-grid'><div><small>EMAIL</small><strong>"+escapeHTML(user.email||"—")+"</strong></div><div><small>ROLE</small><strong>"+escapeHTML(role.toUpperCase())+"</strong></div></div>"+
      "<div class='seller-form-actions'><button type='submit' class='primary' id='saveProfileSettings'>Simpan profil</button><small id='profileSettingsStatus' role='status' aria-live='polite'>Perubahan disimpan pada backend Gicomm.</small></div>"+
    "</form>"+
    "<section class='account-security-card'><div><span class='eyebrow'>SECURITY</span><h3>Keamanan akun</h3></div>"+
      (isDemo
        ?"<p>Akun ini memakai kredensial demo bersama untuk peninjauan. Jangan gunakan untuk data pribadi, mengganti kredensial, atau transaksi nyata.</p>"
        :"<form id='accountPasswordForm'><label>Password baru<input id='newAccountPassword' type='password' minlength='12' maxlength='128' autocomplete='new-password' required></label><label>Ulangi password<input id='confirmAccountPassword' type='password' minlength='12' maxlength='128' autocomplete='new-password' required></label><button type='submit' class='secondary' id='changeAccountPassword'>Ganti password</button></form>")+
    "</section>";
  const preferencesForm=$("#accountPreferencesForm");
  preferencesForm.addEventListener("submit",async(event)=>{
    event.preventDefault();
    const button=$("#saveAccountPreferences");
    const status=$("#accountPreferencesStatus");
    const patch={};
    preferencesForm.querySelectorAll("[data-preference]").forEach((control)=>{
      patch[control.dataset.preference]=control.type==="checkbox"?control.checked:control.value;
    });
    button.disabled=true;button.textContent="Menyimpan…";status.textContent="";
    try {
      const result=await platform.updatePreferences(patch);
      if(result.error) throw result.error;
      applyAccountPreferences(result.data||patch);
      status.textContent="Preferensi berhasil disimpan dan diterapkan.";
    } catch(error) {
      status.textContent=error.message||"Preferensi tidak dapat disimpan.";
    } finally {
      button.disabled=false;button.textContent="Simpan preferensi";
    }
  });
  const form=$("#profileSettingsForm");
  form.addEventListener("submit",async(event)=>{
    event.preventDefault();
    const button=$("#saveProfileSettings");
    const status=$("#profileSettingsStatus");
    button.disabled=true;button.textContent="Menyimpan…";
    status.textContent="";
    try{
      const result=await platform.updateProfile(user.id,{
        display_name:$("#settingsDisplayName").value.trim(),
        username:$("#settingsUsername").value.trim(),
        bio:$("#settingsBio").value.trim(),
        website_url:$("#settingsWebsite").value.trim()
      });
      if(result.error) throw result.error;
      profileRecord=result.data||profileRecord;
      authContext.profile=profileRecord;
      updateProfileCompletion();
      displayName=profileRecord.display_name||displayName;
      initials=displayName.split(/\s+/).filter(Boolean).slice(0,2).map(part=>part[0].toUpperCase()).join("")||"G";
      $("#accountWelcome").textContent=", "+displayName+".";
      $("#dashboardAvatar").textContent=initials;
      $("#profileAvatar").textContent=initials;
      $("#profileDisplayName").textContent=displayName;
      status.textContent="Profil berhasil diperbarui.";
    }catch(error){
      status.textContent=error.message||"Profil tidak dapat disimpan.";
    }finally{
      button.disabled=false;button.textContent="Simpan profil";
    }
  });
  const passwordForm=$("#accountPasswordForm");
  passwordForm?.addEventListener("submit",async(event)=>{
    event.preventDefault();
    const button=$("#changeAccountPassword");
    const password=$("#newAccountPassword").value;
    const confirm=$("#confirmAccountPassword").value;
    if(password.length<12){window.alert("Password minimal 12 karakter.");return;}
    if(password!==confirm){window.alert("Konfirmasi password belum sama.");return;}
    button.disabled=true;button.textContent="Memproses…";
    try{
      const result=await platform.auth.updateUser({password});
      if(result.error) throw result.error;
      window.alert("Password berhasil diperbarui. Silakan masuk kembali.");
      window.location.replace("login.html");
    }catch(error){
      window.alert(error.message||"Password tidak dapat diperbarui.");
      button.disabled=false;button.textContent="Ganti password";
    }
  });
}

async function exportAccountSummary() {
  const button=$("#exportAccountSummary");
  button.disabled=true;button.textContent="Preparing…";
  try{
    const saved=await platform.from("saved_products").select("product_id,created_at").order("created_at",{ascending:false});
    if(saved.error) throw saved.error;
    const ids=(saved.data||[]).map(row=>row.product_id);
    const products=ids.length
      ?await platform.from("products").select("id,title,slug,price,currency,status,license_type").in("id",ids)
      :{data:[],error:null};
    if(products.error) throw products.error;
    const exportData={
      exported_at:new Date().toISOString(),
      account:{id:user.id,email:user.email,display_name:displayName,role,is_demo:isDemo,created_at:user.created_at},
      profile:profileRecord,
      wishlist:(saved.data||[]).map(row=>({...row,product:(products.data||[]).find(item=>item.id===row.product_id)||null})),
      p0_scope:{library:"not available: purchase entitlements are planned for P1",orders:"not available: checkout and payment are not active"}
    };
    const blob=new Blob([JSON.stringify(exportData,null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob);
    const link=document.createElement("a");
    link.href=url;
    link.download="gicomm-account-summary-"+new Date().toISOString().slice(0,10)+".json";
    document.body.append(link);link.click();link.remove();URL.revokeObjectURL(url);
  }catch(error){
    window.alert(error.message||"Ringkasan akun gagal diekspor.");
  }finally{
    button.disabled=false;button.textContent="Export summary";
  }
}

$("#exportAccountSummary").addEventListener("click",exportAccountSummary);
$("#openProfileSettings").addEventListener("click",()=>document.querySelector('[data-tab="Settings"]')?.click());
void refreshAccountStats();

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
      if(button.dataset.tab==="Settings") renderSettings();
    }
  });
});

document.querySelectorAll("[data-theme-toggle]").forEach((button)=>{
  button.addEventListener("click",()=>{
    const next=document.body.classList.contains("dark")?"light":"dark";
    setTheme(next);
    accountPreferences.theme=next;
    applyAccountPreferences(accountPreferences);
    void platform.updatePreferences({theme:next});
  });
});

$("#logout").addEventListener("click",async()=>{
  const button=$("#logout");
  button.disabled=true;
  try {
    if(accountPreferences.confirmSignOut&&!window.confirm("Keluar dari akun Gicomm?")) {button.disabled=false;return;}
    await signOut();
    window.location.replace("index.html");
  } catch(error) {
    console.error("Gicomm sign-out failed:",error);
    button.disabled=false;
    window.alert(error.message||"Tidak dapat keluar.");
  }
});

applyAccountPreferences(accountPreferences);
const initialTab=new URLSearchParams(window.location.search).get("tab");
if(["Saved","Selling","Settings","My Library","Orders"].includes(initialTab)) {
  document.querySelector('[data-tab="'+initialTab+'"]')?.click();
}
