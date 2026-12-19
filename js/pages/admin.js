import { platform } from "../core/platform.js";
import { requireAdmin, signOut } from "../lib/auth.js";
import { initMotion } from "../components/interactions.js";
import { inspectMarketplaceContent } from "../core/content-safety.js";
initMotion();


const context = await requireAdmin();
if (!context) throw new Error("Admin authorization required.");
const currentUser = context.user;
const state = { products:[], categories:[], types:[], mappings:[], revisions:[], productReviews:[], users:[], banners:[], editingProduct:null, editingBanner:null };
const $ = (id) => document.getElementById(id);
const esc = (v="") => String(v).replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const slugify = (v="") => String(v).normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const money = (v,c="IDR") => { try { return new Intl.NumberFormat("id-ID",{style:"currency",currency:c,maximumFractionDigits:0}).format(Number(v||0)); } catch { return String(v)+" "+c; } };
let toastTimer;

$("adminEmail").textContent = currentUser.email || "Administrator";

function notify(message) {
  const node = $("adminToast");
  node.textContent = message;
  node.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove("show"), 3200);
}

function notice(message) {
  const node = $("adminNotice");
  node.hidden = !message;
  node.textContent = message;
}

function setPanel(name) {
  document.querySelectorAll(".admin-nav-item").forEach((button) => button.classList.toggle("active",button.dataset.panel===name));
  document.querySelectorAll(".admin-panel").forEach((panel) => panel.classList.toggle("active",panel.id==="panel-"+name));
  const labels = {
    overview:["Ringkasan","Pantau katalog dan kelola operasional marketplace."],
    banners:["Banner & Kampanye","Kelola gambar banner umum dan komersial di beranda."],
    products:["Produk","Buat, edit, publikasikan, dan arsipkan produk digital."],
    categories:["Kategori","Kelola kelompok produk yang tampil di etalase."],
    types:["Jenis produk","Atur jenis produk digital dan pemetaan kategorinya."],
    reviews:["Moderasi revisi","Periksa perubahan produk yang diajukan kreator."],
    users:["Pengguna & Admin","Kelola role dan akses administratif."],
  };
  $("adminPageTitle").textContent = labels[name][0];
  $("adminPageSubtitle").textContent = labels[name][1];
  if(name==="users") loadUsers();
  if(name==="reviews") { loadReviews(); loadCommunityReviews(); }
  if(name==="banners") loadCampaignBanners();
}
document.querySelectorAll("[data-panel]").forEach((button) => button.addEventListener("click",() => setPanel(button.dataset.panel)));
document.querySelectorAll("[data-go]").forEach((button) => button.addEventListener("click",() => setPanel(button.dataset.go)));

async function loadProducts() {
  const {data,error}=await platform.from("products").select("id,seller_id,product_type_id,category_id,title,slug,description,price,currency,status,created_at,updated_at").order("created_at",{ascending:false});
  if(error) throw error;
  state.products=data||[];
  renderProducts();
}
async function loadTaxonomy() {
  const [cats,types,maps]=await Promise.all([
    platform.from("categories").select("id,name,slug,description,is_active,created_at").order("name"),
    platform.from("product_types").select("id,name,slug,description,is_active,created_at").order("name"),
    platform.from("product_type_categories").select("product_type_id,category_id").order("product_type_id"),
  ]);
  if(cats.error) throw cats.error;
  if(types.error) throw types.error;
  if(maps.error) throw maps.error;
  state.categories=cats.data||[];
  state.types=types.data||[];
  state.mappings=maps.data||[];
  renderTaxonomy();
}
async function loadOverview() {
  const [products,published,pending,categories]=await Promise.all([
    platform.from("products").select("id",{count:"exact",head:true}),
    platform.from("products").select("id",{count:"exact",head:true}).eq("status","published"),
    platform.from("products").select("id",{count:"exact",head:true}).eq("status","pending_review"),
    platform.from("categories").select("id",{count:"exact",head:true}).eq("is_active",true),
  ]);
  $("statProducts").textContent=products.count??"—";
  $("statPublished").textContent=published.count??"—";
  $("statPending").textContent=pending.count??"—";
  $("statCategories").textContent=categories.count??"—";
}


function campaignBannerTemplate(type) {
  return type==="commercial"?"/campaign-templates/commercial.svg":"/campaign-templates/general.svg";
}

function renderCampaignBanners() {
  const rows=$("campaignBannerRows");
  rows.innerHTML=state.banners.length?state.banners.map((banner)=>{
    const type=banner.type==="commercial"?"Komersial":"Umum";
    const status=banner.is_active?"Aktif":"Nonaktif";
    return '<article class="admin-campaign-banner-card">'+
      '<div class="admin-campaign-banner-image"><img src="'+esc(banner.image_url)+'" alt="'+esc(banner.alt_text||"Banner Gicomm")+'"></div>'+
      '<div class="admin-campaign-banner-meta">'+
        '<span class="admin-campaign-banner-type">'+type+'</span>'+
        '<strong>'+esc(banner.alt_text||"Banner tanpa deskripsi")+'</strong>'+
        '<small>'+status+' · Urutan '+Number(banner.sort_order||0)+'</small>'+
        (banner.target_href?'<small>Tujuan: '+esc(banner.target_href)+'</small>':'<small>Tanpa tautan tujuan</small>')+
      '</div>'+
      '<div class="admin-campaign-banner-actions"><button type="button" data-edit-campaign-banner="'+esc(banner.id)+'">Edit</button><button type="button" data-delete-campaign-banner="'+esc(banner.id)+'">Hapus</button></div>'+
    '</article>';
  }).join(""):'<div class="admin-empty-state"><strong>Belum ada banner</strong><p>Tambahkan banner umum atau komersial untuk mulai mengisi slot kampanye beranda.</p></div>';
}

async function loadCampaignBanners() {
  $("campaignBannerRows").innerHTML="<p>Memuat banner…</p>";
  const {data,error}=await platform.from("campaign_banners")
    .select("id,type,image_url,alt_text,target_href,is_active,sort_order,created_at,updated_at")
    .order("sort_order",{ascending:true});
  if(error) {
    $("campaignBannerRows").innerHTML='<div class="admin-empty-state"><strong>Banner tidak dapat dimuat</strong><p>'+esc(error.message)+'</p></div>';
    notify(error.message);
    return;
  }
  state.banners=data||[];
  renderCampaignBanners();
}

function openCampaignBannerForm(banner=null) {
  state.editingBanner=banner;
  $("campaignBannerForm").hidden=false;
  $("campaignBannerFormTitle").textContent=banner?"Edit banner":"Banner baru";
  $("campaignBannerId").value=banner?.id||"";
  $("campaignBannerType").value=banner?.type||"general";
  $("campaignBannerAlt").value=banner?.alt_text||"";
  $("campaignBannerTarget").value=banner?.target_href||"";
  $("campaignBannerOrder").value=banner?.sort_order??state.banners.length*10;
  $("campaignBannerActive").checked=banner?Boolean(banner.is_active):true;
  $("campaignBannerImage").value="";
  $("campaignBannerPreview").src=banner?.image_url||campaignBannerTemplate($("campaignBannerType").value);
  $("campaignBannerPreview").alt=banner?.alt_text||"Pratinjau banner polos";
  $("campaignBannerForm").scrollIntoView({behavior:"smooth",block:"start"});
}
function closeCampaignBannerForm() {
  $("campaignBannerForm").hidden=true;
  $("campaignBannerForm").reset();
  $("campaignBannerImage").value="";
  $("campaignBannerPreview").src=campaignBannerTemplate("general");
  if(bannerPreviewUrl) URL.revokeObjectURL(bannerPreviewUrl);
  bannerPreviewUrl=null;
  state.editingBanner=null;
}
$("newCampaignBanner").addEventListener("click",()=>openCampaignBannerForm());
$("cancelCampaignBanner").addEventListener("click",closeCampaignBannerForm);
$("campaignBannerType").addEventListener("change",()=>{
  if(!state.editingBanner||!$("campaignBannerImage").files[0]) {
    $("campaignBannerPreview").src=campaignBannerTemplate($("campaignBannerType").value);
  }
});
let bannerPreviewUrl=null;
$("campaignBannerImage").addEventListener("change",()=>{
  const file=$("campaignBannerImage").files[0];
  if(bannerPreviewUrl) URL.revokeObjectURL(bannerPreviewUrl);
  bannerPreviewUrl=null;
  if(!file) {
    $("campaignBannerPreview").src=state.editingBanner?.image_url||campaignBannerTemplate($("campaignBannerType").value);
    return;
  }
  if(!["image/jpeg","image/png","image/webp","image/avif"].includes(file.type)||file.size>8*1024*1024) {
    notify("Pilih JPG, PNG, WebP, atau AVIF dengan ukuran maksimal 8 MB.");
    $("campaignBannerImage").value="";
    return;
  }
  bannerPreviewUrl=URL.createObjectURL(file);
  $("campaignBannerPreview").src=bannerPreviewUrl;
});

$("campaignBannerForm").addEventListener("submit",async(event)=>{
  event.preventDefault();
  const button=$("saveCampaignBanner");
  const file=$("campaignBannerImage").files[0];
  const current=state.editingBanner;
  const type=$("campaignBannerType").value;
  const payload={
    type,
    image_url:current?.image_url||campaignBannerTemplate(type),
    alt_text:$("campaignBannerAlt").value.trim(),
    target_href:$("campaignBannerTarget").value.trim(),
    sort_order:Number($("campaignBannerOrder").value),
    is_active:$("campaignBannerActive").checked
  };
  if(!payload.alt_text||payload.alt_text.length<3) {notify("Isi teks alternatif banner.");return;}
  if(!Number.isInteger(payload.sort_order)||payload.sort_order<0||payload.sort_order>9999) {notify("Urutan banner tidak valid.");return;}
  button.disabled=true;button.textContent="Menyimpan…";
  try {
    let id=current?.id||"";
    if(id) {
      if(file) {
        const upload=await platform.campaignBanners.upload(id,file);
        if(upload.error) throw upload.error;
        payload.image_url=upload.data.image_url;
      }
      const result=await platform.from("campaign_banners").update(payload).eq("id",id);
      if(result.error) throw result.error;
    } else {
      const result=await platform.from("campaign_banners").insert(payload).select("id").single();
      if(result.error) throw result.error;
      id=result.data.id;
      if(file) {
        const upload=await platform.campaignBanners.upload(id,file);
        if(upload.error) throw upload.error;
      }
    }
    closeCampaignBannerForm();
    await loadCampaignBanners();
    notify("Banner berhasil disimpan.");
  } catch(error) {
    notify(error.message||"Banner gagal disimpan.");
  } finally {
    button.disabled=false;button.textContent="Simpan banner";
  }
});
$("campaignBannerRows").addEventListener("click",async(event)=>{
  const edit=event.target.closest("[data-edit-campaign-banner]");
  const remove=event.target.closest("[data-delete-campaign-banner]");
  if(edit) {
    const banner=state.banners.find((item)=>item.id===edit.dataset.editCampaignBanner);
    if(banner) openCampaignBannerForm(banner);
    return;
  }
  if(remove) {
    const banner=state.banners.find((item)=>item.id===remove.dataset.deleteCampaignBanner);
    if(!banner||!window.confirm("Hapus banner "+(banner.type==="general"?"Umum":"Komersial")+" ini secara permanen?")) return;
    remove.disabled=true;
    const result=await platform.from("campaign_banners").delete().eq("id",banner.id);
    if(result.error) {notify(result.error.message);remove.disabled=false;return;}
    if(state.editingBanner?.id===banner.id) closeCampaignBannerForm();
    await loadCampaignBanners();
    notify("Banner berhasil dihapus.");
  }
});
$("refreshCampaignBanners").addEventListener("click",loadCampaignBanners);

function statusBadge(status) {
  const labels = {
    draft:"Draft",
    pending_review:"Menunggu review",
    published:"Dipublikasikan",
    archived:"Diarsipkan",
    active:"Aktif",
    inactive:"Nonaktif",
  };
  const label = labels[status] || status.replaceAll("_"," ");
  return '<span class="admin-status '+esc(status)+'">'+esc(t(label))+'</span>';
}

function renderProducts() {
  const filter=($("productFilter").value||"").trim().toLowerCase();
  const categories=new Map(state.categories.map((c)=>[c.id,c.name]));
  const types=new Map(state.types.map((t)=>[t.id,t.name]));
  const items=state.products.filter((p)=>(p.title+" "+p.slug).toLowerCase().includes(filter));
  $("productRows").innerHTML=items.length?items.map((p)=>
    '<tr><td><strong>'+esc(p.title)+'</strong><small>'+esc(types.get(p.product_type_id)||"Jenis tidak diketahui")+' · '+esc(p.slug)+'</small></td>'+
    '<td>'+esc(categories.get(p.category_id)||"—")+'</td><td>'+money(p.price,p.currency)+'</td><td>'+statusBadge(p.status)+'</td>'+
    '<td><button data-edit-product="'+p.id+'">Edit</button>'+
    (p.status==="published"?'<button data-product-status="'+p.id+'" data-next-status="archived">Arsipkan</button>':
    p.status==="archived"?'<button data-product-status="'+p.id+'" data-next-status="draft">Pulihkan</button>':
    p.status==="pending_review"?'<small>Menunggu moderasi</small>':
    '<button data-product-status="'+p.id+'" data-next-status="published">Terbitkan</button>')+
    '</td></tr>'
  ).join(""):'<tr><td colspan="5">Belum ada produk. Tambahkan produk pertama untuk mulai membangun katalog.</td></tr>';
}

function renderTaxonomy() {
  const activeTypes=state.types.filter((t)=>t.is_active);
  const activeCats=state.categories.filter((c)=>c.is_active);
  $("productType").innerHTML=activeTypes.map((t)=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join("");
  $("mappingType").innerHTML=activeTypes.map((t)=>'<option value="'+t.id+'">'+esc(t.name)+'</option>').join("");
  $("mappingCategory").innerHTML=activeCats.map((c)=>'<option value="'+c.id+'">'+esc(c.name)+'</option>').join("");
  updateProductCategories();
  const typeNames=new Map(state.types.map((t)=>[t.id,t.name]));
  const catNames=new Map(state.categories.map((c)=>[c.id,c.name]));
  $("categoryRows").innerHTML=state.categories.map((c)=>
    '<tr><td><strong>'+esc(c.name)+'</strong><small>'+esc(c.description)+'</small></td><td>'+esc(c.slug)+'</td><td>'+statusBadge(c.is_active?"active":"inactive")+'</td><td><button data-category-toggle="'+c.id+'" data-active="'+c.is_active+'">'+(c.is_active?"Nonaktifkan":"Aktifkan")+'</button></td></tr>'
  ).join("")||'<tr><td colspan="4">Belum ada kategori.</td></tr>';
  $("typeRows").innerHTML=state.types.map((t)=>
    '<tr><td><strong>'+esc(t.name)+'</strong><small>'+esc(t.description)+'</small></td><td>'+esc(t.slug)+'</td><td>'+statusBadge(t.is_active?"active":"inactive")+'</td><td><button data-type-toggle="'+t.id+'" data-active="'+t.is_active+'">'+(t.is_active?"Nonaktifkan":"Aktifkan")+'</button></td></tr>'
  ).join("")||'<tr><td colspan="4">Belum ada jenis produk.</td></tr>';
  $("mappingRows").innerHTML=state.mappings.map((m)=>
    '<tr><td>'+esc(typeNames.get(m.product_type_id)||"—")+'</td><td>'+esc(catNames.get(m.category_id)||"—")+'</td><td><button data-remove-mapping="'+m.product_type_id+'" data-category-id="'+m.category_id+'">Hapus hubungan</button></td></tr>'
  ).join("")||'<tr><td colspan="3">Belum ada pemetaan.</td></tr>';
}

function updateProductCategories() {
  const typeId=$("productType").value;
  const allowed=new Set(state.mappings.filter((m)=>m.product_type_id===typeId).map((m)=>m.category_id));
  const cats=state.categories.filter((c)=>c.is_active&&allowed.has(c.id));
  const current=$("productCategory").value;
  $("productCategory").innerHTML=cats.map((c)=>'<option value="'+c.id+'">'+esc(c.name)+'</option>').join("");
  if(cats.some((c)=>c.id===current)) $("productCategory").value=current;
  if(!cats.length) $("productCategory").innerHTML='<option value="">Hubungkan jenis dan kategori terlebih dahulu</option>';
}
$("productType").addEventListener("change",updateProductCategories);

function openProductForm(product=null) {
  state.editingProduct=product;
  $("productForm").hidden=false;
  $("productFormTitle").textContent=product?"Edit produk":"Tambah produk";
  $("productId").value=product?.id||"";
  $("productSlug").dataset.edited = "";
  $("productTitle").value=product?.title||"";
  $("productSlug").value=product?.slug||"";
  $("productDescription").value=product?.description||"";
  $("productPrice").value=product?.price??0;
  $("productStatus").value=product?.status||"draft";
  if(product){
    $("productType").value=product.product_type_id;
    updateProductCategories();
    $("productCategory").value=product.category_id;
  }else{
    updateProductCategories();
  }
  $("productCover").value="";
  $("productFile").value="";
  $("productForm").scrollIntoView({behavior:"smooth",block:"start"});
}
$("newProduct").addEventListener("click",()=>openProductForm());
$("cancelProduct").addEventListener("click",()=>{$("productForm").hidden=true;state.editingProduct=null;});

function safeFileName(name) {
  return name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g,"-").replace(/^-+|-+$/g,"").slice(-180)||"digital-file";
}

async function replaceCover(product,file) {
  if(!file) return;
  const allowed=["image/jpeg","image/png","image/webp","image/avif"];
  if(!allowed.includes(file.type)||file.size>10*1024*1024) throw new Error("Sampul harus JPG, PNG, WebP, atau AVIF dan maksimal 10 MB.");
  const path=product.seller_id+"/"+product.id+"/"+crypto.randomUUID()+"-"+safeFileName(file.name);
  const upload=await platform.storage.from("product-assets").upload(path,file,{contentType:file.type,upsert:false});
  if(upload.error) throw upload.error;
  const old=await platform.from("product_assets").select("id,asset_path").eq("product_id",product.id).eq("asset_kind","cover").maybeSingle();
  if(old.error){await platform.storage.from("product-assets").remove([path]);throw old.error;}
  if(old.data){
    const del=await platform.from("product_assets").delete().eq("id",old.data.id);
    if(del.error){await platform.storage.from("product-assets").remove([path]);throw del.error;}
  }
  const insert=await platform.from("product_assets").insert({product_id:product.id,asset_path:path,asset_kind:"cover",alt_text:product.title,sort_order:0});
  if(insert.error){await platform.storage.from("product-assets").remove([path]);throw insert.error;}
  if(old.data) await platform.storage.from("product-assets").remove([old.data.asset_path]);
}

async function replaceDigitalFile(product,file) {
  if(!file) return;
  const allowed=["application/pdf","application/epub+zip","application/zip","application/x-zip-compressed","application/x-7z-compressed","application/octet-stream","application/vnd.android.package-archive","application/vnd.microsoft.portable-executable","video/mp4","audio/mpeg"];
  if(!allowed.includes(file.type)||file.size<=0||file.size>500*1024*1024) throw new Error("File tidak sesuai allowlist atau melebihi batas 500 MB.");
  const path=currentUser.id+"/"+product.id+"/"+crypto.randomUUID()+"-"+safeFileName(file.name);
  const upload=await platform.storage.from("product-files").upload(path,file,{contentType:file.type,upsert:false});
  if(upload.error) throw upload.error;
  const old=await platform.from("product_files").select("id,object_path").eq("product_id",product.id).eq("is_primary",true).maybeSingle();
  if(old.error){await platform.storage.from("product-files").remove([path]);throw old.error;}
  if(old.data){
    const del=await platform.from("product_files").delete().eq("id",old.data.id);
    if(del.error){await platform.storage.from("product-files").remove([path]);throw del.error;}
  }
  const insert=await platform.from("product_files").insert({product_id:product.id,object_path:path,file_name:file.name.slice(0,255),mime_type:file.type,size_bytes:file.size,version:1,is_primary:true});
  if(insert.error){await platform.storage.from("product-files").remove([path]);throw insert.error;}
  if(old.data) await platform.storage.from("product-files").remove([old.data.object_path]);
}

$("productForm").addEventListener("submit",async(event)=>{
  event.preventDefault();
  const button=$("saveProduct");
  button.disabled=true;button.textContent="Menyimpan...";
  try{
    const title=$("productTitle").value.trim();
    const typeId=$("productType").value;
    const categoryId=$("productCategory").value;
    if(!typeId||!categoryId) throw new Error("Jenis produk dan kategori harus memiliki pemetaan aktif.");
    const payload={product_type_id:typeId,category_id:categoryId,title,slug:slugify($("productSlug").value||title),description:$("productDescription").value.trim(),price:Number($("productPrice").value),currency:"IDR",status:$("productStatus").value};
    if(!Number.isFinite(payload.price)||payload.price<0) throw new Error("Harga tidak valid.");
    let saved;
    if($("productId").value){
      const result=await platform.from("products").update(payload).eq("id",$("productId").value).select().single();
      if(result.error) throw result.error;
      saved=result.data;
    }else{
      const result=await platform.from("products").insert({...payload,seller_id:currentUser.id}).select().single();
      if(result.error) throw result.error;
      saved=result.data;
    }
    await replaceCover(saved,$("productCover").files[0]);
    await replaceDigitalFile(saved,$("productFile").files[0]);
    $("productForm").hidden=true;
    state.editingProduct=null;
    await Promise.all([loadProducts(),loadOverview()]);
    notify("Produk berhasil disimpan.");
  }catch(error){notify(error.message||"Produk gagal disimpan.");}
  finally{button.disabled=false;button.textContent="Simpan produk";}
});

$("productTitle").addEventListener("input",()=>{if(!$("productId").value||!$("productSlug").dataset.edited)$("productSlug").value=slugify($("productTitle").value);});
$("productSlug").addEventListener("input",()=>{$("productSlug").dataset.edited="true";});
$("productFilter").addEventListener("input",renderProducts);
$("productRows").addEventListener("click",async(event)=>{
  const edit=event.target.closest("[data-edit-product]");
  const status=event.target.closest("[data-product-status]");
  if(edit){openProductForm(state.products.find((p)=>p.id===edit.dataset.editProduct));return;}
  if(status){
    const result=await platform.from("products").update({status:status.dataset.nextStatus}).eq("id",status.dataset.productStatus);
    if(result.error){notify(result.error.message);return;}
    await Promise.all([loadProducts(),loadOverview()]);
    notify("Status produk diperbarui.");
  }
});

$("categoryForm").addEventListener("submit",async(event)=>{
  event.preventDefault();
  const name=$("categoryName").value.trim();
  const result=await platform.from("categories").insert({name,slug:slugify(name),description:$("categoryDescription").value.trim(),is_active:true});
  if(result.error){notify(result.error.message);return;}
  $("categoryForm").reset();
  await Promise.all([loadTaxonomy(),loadOverview()]);
  notify("Kategori ditambahkan.");
});
$("categoryRows").addEventListener("click",async(event)=>{
  const button=event.target.closest("[data-category-toggle]");
  if(!button)return;
  const result=await platform.from("categories").update({is_active:button.dataset.active!=="true"}).eq("id",button.dataset.categoryToggle);
  if(result.error){notify(result.error.message);return;}
  await Promise.all([loadTaxonomy(),loadOverview()]);
  notify("Status kategori diperbarui.");
});

$("typeForm").addEventListener("submit",async(event)=>{
  event.preventDefault();
  const name=$("typeName").value.trim();
  const result=await platform.from("product_types").insert({name,slug:slugify(name),description:$("typeDescription").value.trim(),is_active:true});
  if(result.error){notify(result.error.message);return;}
  $("typeForm").reset();
  await loadTaxonomy();
  notify("Jenis produk ditambahkan.");
});
$("typeRows").addEventListener("click",async(event)=>{
  const button=event.target.closest("[data-type-toggle]");
  if(!button)return;
  const result=await platform.from("product_types").update({is_active:button.dataset.active!=="true"}).eq("id",button.dataset.typeToggle);
  if(result.error){notify(result.error.message);return;}
  await loadTaxonomy();
  notify("Status jenis produk diperbarui.");
});
$("mappingForm").addEventListener("submit",async(event)=>{
  event.preventDefault();
  const result=await platform.from("product_type_categories").insert({product_type_id:$("mappingType").value,category_id:$("mappingCategory").value});
  if(result.error){notify(result.error.message);return;}
  await loadTaxonomy();notify("Pemetaan kategori ditambahkan.");
});
$("mappingRows").addEventListener("click",async(event)=>{
  const button=event.target.closest("[data-remove-mapping]");
  if(!button)return;
  if(!window.confirm("Hapus hubungan jenis dan kategori ini? Produk yang masih menggunakan hubungan tersebut dapat mencegah penghapusan."))return;
  const result=await platform.from("product_type_categories").delete().eq("product_type_id",button.dataset.removeMapping).eq("category_id",button.dataset.categoryId);
  if(result.error){notify(result.error.message);return;}
  await loadTaxonomy();notify("Pemetaan dihapus.");
});

async function loadReviews(){
  $("reviewRows").innerHTML='<tr><td colspan="5">Memuat antrean...</td></tr>';
  const {data,error}=await platform.from("product_revisions").select("id,product_id,seller_id,proposed_title,proposed_slug,proposed_description,proposed_details,proposed_price,proposed_currency,seller_note,status,created_at").eq("status","pending_review").order("created_at",{ascending:true});
  if(error){$("reviewRows").innerHTML='<tr><td colspan="5">'+esc(error.message)+'</td></tr>';return;}
  state.revisions=data||[];
  const productIds=[...new Set(state.revisions.map((r)=>r.product_id))];
  const sellerIds=[...new Set(state.revisions.map((r)=>r.seller_id))];
  const [products,profiles]=await Promise.all([
    productIds.length?platform.from("products").select("id,title").in("id",productIds):Promise.resolve({data:[]}),
    sellerIds.length?platform.from("profiles").select("id,display_name").in("id",sellerIds):Promise.resolve({data:[]}),
  ]);
  const pmap=new Map((products.data||[]).map((p)=>[p.id,p.title]));
  const smap=new Map((profiles.data||[]).map((p)=>[p.id,p.display_name]));
  $("reviewRows").innerHTML=state.revisions.length?state.revisions.map((r)=>
    '<tr><td><strong>'+esc(pmap.get(r.product_id)||"Produk")+'</strong><small>Usulan: '+esc(r.proposed_title)+' · '+esc(r.proposed_slug)+'</small>'+
      '<details class="admin-review-details"><summary>Lihat ringkasan dan detail</summary><p><b>Ringkasan:</b> '+esc(r.proposed_description||"Belum diisi")+'</p><p><b>Detail:</b> '+esc(r.proposed_details||"Belum diisi")+'</p></details></td>'+
    '<td>'+esc(smap.get(r.seller_id)||"Kreator")+'</td><td>'+money(r.proposed_price,r.proposed_currency)+'</td>'+
    '<td><input class="admin-review-note" data-review-note="'+r.id+'" maxlength="2000" placeholder="Catatan, wajib jika ditolak"></td>'+
    '<td><button data-review="'+r.id+'" data-decision="approved">Setujui</button><button data-review="'+r.id+'" data-decision="rejected">Tolak</button></td></tr>'
  ).join(""):'<tr><td colspan="5">Tidak ada revisi yang menunggu persetujuan.</td></tr>';
}
$("reviewRows").addEventListener("click",async(event)=>{
  const button=event.target.closest("[data-review]");
  if(!button)return;
  const revision=state.revisions.find((r)=>r.id===button.dataset.review);
  const note=document.querySelector('[data-review-note="'+button.dataset.review+'"]').value.trim();
  if(button.dataset.decision==="rejected"&&!note){notify("Catatan wajib diisi saat menolak revisi.");return;}
  const result=await platform.from("product_revisions").update({status:button.dataset.decision,review_note:note||null}).eq("id",button.dataset.review);
  if(result.error){notify(result.error.message);return;}
  await Promise.all([loadReviews(),loadProducts(),loadOverview()]);
  notify(button.dataset.decision==="approved"?"Revisi disetujui.":"Revisi ditolak.");
});

$("refreshReviews").addEventListener("click",loadReviews);

async function loadCommunityReviews() {
  const body=$("productReviewRows");
  body.innerHTML='<tr><td colspan="4">Memuat ulasan…</td></tr>';
  const {data,error}=await platform.from("product_reviews")
    .select("id,product_id,reviewer_name,rating,title,body,status,created_at")
    .order("created_at",{ascending:false});
  if(error) {
    body.innerHTML='<tr><td colspan="4">'+esc(error.message)+'</td></tr>';
    return;
  }
  state.productReviews=data||[];
  const productIds=[...new Set(state.productReviews.map((review)=>review.product_id))];
  const products=productIds.length
    ? await platform.from("products").select("id,title").in("id",productIds)
    : {data:[]};
  if(products.error) {
    body.innerHTML='<tr><td colspan="4">'+esc(products.error.message)+'</td></tr>';
    return;
  }
  const names=new Map((products.data||[]).map((product)=>[product.id,product.title]));
  body.innerHTML=state.productReviews.length ? state.productReviews.map((review)=>{
    const next=review.status==="published"?"hidden":"published";
    const action=next==="hidden"?"Sembunyikan":"Pulihkan";
    const stars="★".repeat(Number(review.rating))+"☆".repeat(5-Number(review.rating));
    return '<tr><td><strong>'+esc(names.get(review.product_id)||"Produk")+'</strong><small>'+formatDate(review.created_at)+'</small></td>'+
      '<td><strong>'+esc(review.reviewer_name||"Pengguna Gicomm")+'</strong><small class="admin-review-stars">'+stars+'</small></td>'+
      '<td><strong>'+esc(review.title||"Tanpa judul")+'</strong><small class="admin-review-body">'+esc(review.body)+'</small></td>'+
      '<td>'+statusBadge(review.status==="published"?"active":"inactive")+'<button type="button" data-community-review="'+review.id+'" data-next-status="'+next+'">'+action+'</button></td></tr>';
  }).join("") : '<tr><td colspan="4">Belum ada ulasan komunitas.</td></tr>';
}
$("refreshProductReviews").addEventListener("click",loadCommunityReviews);
$("productReviewRows").addEventListener("click",async(event)=>{
  const button=event.target.closest("[data-community-review]");
  if(!button)return;
  button.disabled=true;
  const result=await platform.from("product_reviews")
    .update({status:button.dataset.nextStatus})
    .eq("id",button.dataset.communityReview);
  if(result.error) {
    notify(result.error.message);
    button.disabled=false;
    return;
  }
  await loadCommunityReviews();
  notify(button.dataset.nextStatus==="hidden"?"Ulasan disembunyikan dari publik.":"Ulasan dipulihkan.");
});


async function loadUsers(){
  $("userRows").innerHTML='<tr><td colspan="5">Memuat akun pengguna...</td></tr>';
  const {data,error}=await platform.functions.invoke("gicomm-admin",{body:{action:"list_users"}});
  if(error){$("userRows").innerHTML='<tr><td colspan="5">Direktori pengguna demo belum tersedia pada sesi ini.</td></tr>';notify(error.message);return;}
  state.users=data?.users||[];
  $("userRows").innerHTML=state.users.map((user)=>{
    const role=user.role==="admin"?"admin":"member";
    const created=user.created_at?formatDate(user.created_at):"—";
    const last=user.last_sign_in_at?formatDate(user.last_sign_in_at,{hour:"2-digit",minute:"2-digit"}):"Belum pernah";
    const roleAction = user.id === currentUser.id
      ? '<small>Admin utama yang sedang digunakan</small>'
      : role === "admin"
        ? '<select data-user-role="'+user.id+'"><option value="admin" disabled selected>Admin utama / legacy</option><option value="member">Turunkan ke Member</option></select><button data-save-role="'+user.id+'">Turunkan role</button>'
        : '<small>Role Member standar · tidak dapat dipromosikan menjadi Admin</small>';
    return '<tr><td><strong>'+esc(user.email||"Tanpa email")+'</strong><small>'+esc(user.id)+'</small></td><td>'+created+'</td><td>'+last+'</td><td>'+statusBadge(role)+'</td><td>'+roleAction+'</td></tr>';
  }).join("")||'<tr><td colspan="5">Belum ada akun.</td></tr>';
}
$("refreshUsers").addEventListener("click",loadUsers);
$("userRows").addEventListener("click",async(event)=>{
  const button=event.target.closest("[data-save-role]");
  if(!button)return;
  const select=document.querySelector('[data-user-role="'+button.dataset.saveRole+'"]');
  const result=await platform.functions.invoke("gicomm-admin",{body:{action:"set_role",user_id:button.dataset.saveRole,role:select.value}});
  if(result.error){notify(result.error.message);return;}
  if(result.data?.error){notify(result.data.error);return;}
  await loadUsers();notify("Role pengguna berhasil diperbarui. Pengguna mungkin perlu masuk ulang agar token diperbarui.");
});

$("adminLogout").addEventListener("click",async()=>{
  $("adminLogout").disabled=true;
  try{await signOut();window.location.replace("index.html");}
  catch(error){$("adminLogout").disabled=false;notify(error.message||"Tidak dapat keluar.");}
});

async function boot(){
  try{
    await Promise.all([loadProducts(),loadTaxonomy(),loadOverview()]);
    notice("Backend Gicomm aktif. Role, kepemilikan listing, dan moderasi diperiksa di server. Upload file belum termasuk lingkup P0.");
  }catch(error){notice("Sebagian data admin gagal dimuat: "+(error.message||"Unknown error"));}
}
await boot();
