import { platform } from "../core/platform.js";
import { getTheme, setTheme } from "../components/storage.js";
import { initMotion } from "../components/interactions.js";
import { bindCurrencyControl, formatPrice, getCurrencyPreference, loadExchangeRate } from "../components/currency.js";

initMotion();

const FALLBACK_CATEGORIES = [
  { id:"fallback-applications", slug:"applications", name:"Applications", description:"Aplikasi dan perangkat lunak untuk produktivitas, kreasi, dan kebutuhan sehari-hari." },
  { id:"fallback-ebooks", slug:"ebooks", name:"E-books", description:"Buku digital, panduan, dan bahan belajar dari para penulis." },
  { id:"fallback-games", slug:"games", name:"Games", description:"Game dan konten interaktif dari kreator digital." },
  { id:"fallback-films-media", slug:"films-media", name:"Films & Media", description:"Film, video, audio, dan media digital lainnya." }
];

const CATEGORY_VISUALS = {
  applications:{icon:"⌘",detail:"Aplikasi dan perangkat lunak"},
  ebooks:{icon:"▤",detail:"Buku dan panduan digital"},
  games:{icon:"◈",detail:"Game dan konten interaktif"},
  "films-media":{icon:"▷",detail:"Film dan media digital"}
};

const state = {
  user:null,
  products:[],
  categories:FALLBACK_CATEGORIES,
  saved:new Set(),
  saving:new Set(),
  category:"all",
  query:"",
  sort:"newest",
  view:"grid",
  catalogError:false,
  activeOverviewProductId:null
};

const el = (id) => document.getElementById(id);
const normalizeSearch=(value="")=>String(value).normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("id-ID").replace(/\s+/g," ").trim();
const escapeHTML = (value="") => String(value).replace(/[&<>"']/g,(c)=>({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));

let toastTimer;
function toast(message) {
  const node=el("toast");
  if(!node) return;
  node.textContent=message;
  node.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>node.classList.remove("show"),2600);
}

function setThemeUI(theme) {
  document.body.classList.toggle("dark",theme==="dark");
  document.querySelectorAll("[data-theme-toggle]").forEach((button)=>{
    const label=theme==="dark"?"Ganti ke tema terang":"Ganti ke tema gelap";
    button.setAttribute("aria-label",label);
    button.title=label;
  });
}

function syncSearchControls() {
  const clear=el("clearSearchInput");
  if(clear) clear.hidden=!el("search").value;
}

let campaignScrollFrame=0;
let campaignDrag=null;
let campaignBanners=[];

function renderCampaignCarousel(banners) {
  const viewport=el("campaignViewport");
  const track=el("campaignTrack");
  const controls=el("campaignControls");
  if(!viewport||!track||!controls) return;

  campaignBanners=banners.filter((banner)=>["general","commercial"].includes(banner.type));
  if(!campaignBanners.length) {
    el("home").hidden=true;
    return;
  }
  el("home").hidden=false;
  track.innerHTML=campaignBanners.map((banner,index)=>{
    const image='<img class="market-campaign-image" src="'+escapeHTML(banner.image_url)+'" alt="'+escapeHTML(banner.alt_text||"Banner Gicomm")+'" draggable="false">';
    const content=banner.target_href
      ?'<a href="'+escapeHTML(banner.target_href)+'" aria-label="'+escapeHTML(banner.alt_text||"Buka informasi banner")+'">'+image+'</a>'
      :image;
    return '<article class="market-campaign-slide" role="group" aria-roledescription="slide" aria-label="Banner '+(index+1)+' dari '+campaignBanners.length+'" data-campaign-slide="'+index+'">'+content+'</article>';
  }).join("");

  el("campaignDots").innerHTML=campaignBanners.map((banner,index)=>
    '<button type="button" class="market-campaign-dot'+(index===0?" active":"")+'" data-campaign-go="'+index+'" aria-label="Tampilkan banner '+(index+1)+'" aria-pressed="'+String(index===0)+'"></button>'
  ).join("");
  controls.hidden=campaignBanners.length<=1;
  viewport.scrollLeft=0;
  updateCampaignCarousel();
}

async function loadCampaignBanners() {
  try {
    const result=await platform.from("campaign_banners")
      .select("id,type,image_url,alt_text,target_href,is_active,sort_order")
      .eq("is_active",true).order("sort_order",{ascending:true});
    if(result.error) throw result.error;
    renderCampaignCarousel(result.data||[]);
  } catch(error) {
    console.warn("Gicomm campaign banner service unavailable; showing blank templates:",error);
    renderCampaignCarousel([
      {id:"general-template",type:"general",image_url:"/campaign-templates/general.svg",alt_text:"Banner umum Gicomm"},
      {id:"commercial-template",type:"commercial",image_url:"/campaign-templates/commercial.svg",alt_text:"Banner komersial Gicomm"}
    ]);
  }
}

function updateCampaignCarousel() {
  const viewport=el("campaignViewport");
  const slides=[...document.querySelectorAll("[data-campaign-slide]")];
  if(!viewport||!slides.length) return;
  const viewportCenter=viewport.getBoundingClientRect().left+viewport.clientWidth/2;
  let activeIndex=0,shortestDistance=Infinity;
  slides.forEach((slide,index)=>{
    const rect=slide.getBoundingClientRect();
    const distance=Math.abs(rect.left+rect.width/2-viewportCenter);
    if(distance<shortestDistance){shortestDistance=distance;activeIndex=index;}
  });
  const previous=el("campaignPrev"),next=el("campaignNext"),controls=el("campaignControls");
  if(controls) controls.hidden=slides.length<=1;
  if(previous) previous.disabled=slides.length<=1||activeIndex===0;
  if(next) next.disabled=slides.length<=1||activeIndex===slides.length-1;
  if(el("campaignCounter")) el("campaignCounter").textContent=(activeIndex+1)+" / "+slides.length;
  document.querySelectorAll("[data-campaign-go]").forEach((dot,index)=>{
    const active=index===activeIndex;
    dot.classList.toggle("active",active);
    dot.setAttribute("aria-pressed",String(active));
  });
}

function goToCampaign(index) {
  const viewport=el("campaignViewport");
  const slides=[...document.querySelectorAll("[data-campaign-slide]")];
  if(!viewport||!slides.length) return;
  const target=slides[Math.max(0,Math.min(slides.length-1,index))];
  const left=viewport.scrollLeft+target.getBoundingClientRect().left-viewport.getBoundingClientRect().left;
  const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  viewport.scrollTo({left,behavior:reduceMotion?"auto":"smooth"});
  updateCampaignCarousel();
}

function initCampaignCarousel() {
  const viewport=el("campaignViewport");
  if(!viewport) return;
  el("campaignPrev")?.addEventListener("click",()=>{
    const current=[...document.querySelectorAll("[data-campaign-go]")].findIndex((dot)=>dot.classList.contains("active"));
    goToCampaign(current-1);
  });
  el("campaignNext")?.addEventListener("click",()=>{
    const current=[...document.querySelectorAll("[data-campaign-go]")].findIndex((dot)=>dot.classList.contains("active"));
    goToCampaign(current+1);
  });
  el("campaignDots")?.addEventListener("click",(event)=>{
    const dot=event.target.closest("[data-campaign-go]");
    if(dot) goToCampaign(Number(dot.dataset.campaignGo));
  });
  viewport.addEventListener("scroll",()=>{
    if(campaignScrollFrame) cancelAnimationFrame(campaignScrollFrame);
    campaignScrollFrame=requestAnimationFrame(()=>{updateCampaignCarousel();campaignScrollFrame=0;});
  },{passive:true});
  viewport.addEventListener("keydown",(event)=>{
    if(event.key!=="ArrowLeft"&&event.key!=="ArrowRight") return;
    event.preventDefault();
    const current=[...document.querySelectorAll("[data-campaign-go]")].findIndex((dot)=>dot.classList.contains("active"));
    goToCampaign(current+(event.key==="ArrowRight"?1:-1));
  });
  viewport.addEventListener("pointerdown",(event)=>{
    if(event.pointerType!=="mouse"||event.button!==0||event.target.closest("a,button")) return;
    campaignDrag={pointerId:event.pointerId,startX:event.clientX,startScroll:viewport.scrollLeft,moved:false};
    viewport.setPointerCapture?.(event.pointerId);
  });
  viewport.addEventListener("pointermove",(event)=>{
    if(!campaignDrag||campaignDrag.pointerId!==event.pointerId) return;
    const delta=event.clientX-campaignDrag.startX;
    if(Math.abs(delta)>5){campaignDrag.moved=true;viewport.classList.add("is-dragging");}
    if(campaignDrag.moved) viewport.scrollLeft=campaignDrag.startScroll-delta;
  });
  const finishDrag=()=>{campaignDrag=null;viewport.classList.remove("is-dragging");};
  viewport.addEventListener("pointerup",finishDrag);
  viewport.addEventListener("pointercancel",finishDrag);
  viewport.addEventListener("lostpointercapture",finishDrag);
  window.addEventListener("resize",updateCampaignCarousel,{passive:true});
}


function updateViewControls() {
  el("productGrid").dataset.view=state.view;
  document.querySelectorAll("[data-view]").forEach((button)=>{
    button.setAttribute("aria-pressed",String(button.dataset.view===state.view));
  });
}

async function loadIdentity() {
  try {
    const {data:{user}= {},error}=await platform.auth.getUser();
    if(error||!user) return;

    state.user=user;
    const displayName=user.user_metadata?.display_name||user.email?.split("@")[0]||"Akun";
    const role=user.app_metadata?.role||"buyer";
    const initials=displayName.split(/\s+/).filter(Boolean).slice(0,2).map((part)=>part[0].toUpperCase()).join("")||"G";
    el("signInLink").hidden=true;
    el("accountWrap").hidden=false;
    el("accountLink").textContent=displayName;
    el("headerAccountName").textContent=displayName;
    el("headerAccountEmail").textContent=user.email||"";
    el("headerAccountAvatar").textContent=initials;
    el("headerAccountRole").textContent=role==="admin"?"Administrator":role==="seller"?"Seller":"Member";
    el("headerSellerStudio").hidden=role!=="seller";
    el("headerBecomeSeller").hidden=role!=="buyer";
    if(role==="admin") el("adminLink").hidden=false;

    const {data,error:savedError}=await platform.from("saved_products")
      .select("product_id").eq("user_id",user.id);
    if(!savedError) state.saved=new Set((data||[]).map((row)=>row.product_id));
  } catch(error) {
    console.warn("Gicomm identity is not available:",error);
  }
}

function categoryVisual(category) {
  const slug=String(category.slug||"").toLowerCase();
  return CATEGORY_VISUALS[slug]||{icon:"✧",detail:category.description||"Temukan karya digital pilihan"};
}

function renderCategories() {
  const all=[
    {id:"all",name:"Semua karya",slug:"all",description:"Jelajahi seluruh etalase."},
    ...state.categories
  ];
  el("categoryList").innerHTML=all.map((category)=>{
    const visual=categoryVisual(category);
    const count=category.id==="all"
      ?state.products.length
      :state.products.filter((product)=>product.category_id===category.id).length;
    const detail=state.products.length
      ?count+" karya"
      :visual.detail;
    const selected=state.category===category.id;

    return '<button type="button" class="market-category-card '+(selected?"active":"")+
      '" data-category="'+escapeHTML(category.id)+'" aria-pressed="'+String(selected)+'">'+
      '<span class="market-category-icon">'+(category.id==="all"?"✦":visual.icon)+'</span>'+
      '<span class="market-category-copy"><strong>'+escapeHTML(category.name)+
      '</strong><small>'+escapeHTML(detail)+'</small></span>'+
      '<span class="market-category-arrow" aria-hidden="true">↗</span></button>';
  }).join("");
}

function visibleProducts() {
  const query=normalizeSearch(state.query);
  const items=state.products.filter((product)=>{
    const category=state.categories.find((item)=>item.id===product.category_id);
    const haystack=normalizeSearch([
      product.title,product.slug,product.description,product.type_name,product.seller_name,category?.name
    ].join(" "));

    return (!query||haystack.includes(query))&&
      (state.category==="all"||product.category_id===state.category);
  });

  if(state.sort==="title") items.sort((a,b)=>a.title.localeCompare(b.title,"id"));
  if(state.sort==="price-low") items.sort((a,b)=>Number(a.price)-Number(b.price));
  if(state.sort==="price-high") items.sort((a,b)=>Number(b.price)-Number(a.price));
  if(state.sort==="newest") items.sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
  return items;
}

function overviewDate(value) {
  if(!value) return "Informasi tanggal belum tersedia";
  const date=new Date(value);
  if(Number.isNaN(date.getTime())) return "Informasi tanggal belum tersedia";
  return new Intl.DateTimeFormat(document.documentElement.lang?.startsWith("en")?"en-US":"id-ID",{dateStyle:"medium"}).format(date);
}

function openProductOverview(productId) {
  const product=state.products.find((item)=>item.id===productId);
  if(!product) return;
  state.activeOverviewProductId=productId;
  const category=state.categories.find((item)=>item.id===product.category_id)?.name||"Digital";
  const image=product.cover_url
    ?'<img src="'+escapeHTML(product.cover_url)+'" alt="'+escapeHTML(product.title)+'">'
    :'<span class="market-overview-image-fallback" aria-hidden="true">G</span>';
  const description=String(product.description||"Kreator belum menambahkan deskripsi untuk produk ini.")
    .split(/\n{2,}/).map((paragraph)=>"<p>"+escapeHTML(paragraph).replace(/\n/g,"<br>")+"</p>").join("");
  const saved=state.saved.has(product.id);
  const content=
    '<div class="market-overview-layout">'+
      '<div class="market-overview-media">'+image+
        '<span class="market-overview-media-label">GICOMM DIGITAL PRODUCT</span></div>'+
      '<div class="market-overview-copy">'+
        '<div class="market-product-tags"><span>'+escapeHTML(product.type_name||"Produk digital")+'</span><span>'+escapeHTML(category)+'</span></div>'+
        '<h2 id="productOverviewTitle">'+escapeHTML(product.title)+'</h2>'+
        '<div class="market-overview-seller"><span class="market-overview-seller-avatar">G</span><span><small>Etalase kreator</small><strong>'+escapeHTML(product.seller_store_name||product.seller_name||"Kreator Gicomm")+'</strong></span></div>'+
        '<div class="market-overview-price">'+formatPrice(product.price,product.currency)+'</div>'+
        '<div class="market-overview-price-caption">Harga tertera untuk produk digital ini</div>'+
        '<div class="market-overview-description"><h3>Tentang produk</h3>'+description+'</div>'+
        (product.seller_bio?'<div class="market-overview-creator-bio"><h3>Tentang kreator</h3><p>'+escapeHTML(product.seller_bio)+'</p></div>':'')+
        '<div class="market-overview-facts"><span><small>Kategori</small><strong>'+escapeHTML(category)+'</strong></span><span><small>Jenis</small><strong>'+escapeHTML(product.type_name||"Digital")+'</strong></span><span><small>Dipublikasikan</small><strong>'+escapeHTML(overviewDate(product.created_at))+'</strong></span></div>'+
        '<div class="market-overview-actions">'+
          '<button type="button" class="market-overview-save" data-save="'+escapeHTML(product.id)+'" aria-pressed="'+String(saved)+'">'+(saved?"♥ Tersimpan":"♡ Simpan ke wishlist")+'</button>'+
          '<a href="product.html?id='+encodeURIComponent(product.id)+'" class="market-overview-full-link">Buka halaman produk ↗</a>'+
        '</div>'+
        '<p class="market-overview-checkout-note">Informasi checkout dan pembayaran akan tersedia setelah sistem transaksi Gicomm diaktifkan.</p>'+
      '</div>'+
    '</div>';
  $("#productOverviewContent").innerHTML=content;
  const dialog=$("#productOverviewDialog");
  if(!dialog.open) dialog.showModal();
}

function closeProductOverview() {
  const dialog=$("#productOverviewDialog");
  if(dialog.open) dialog.close();
  state.activeOverviewProductId=null;
}

function renderProducts() {
  const items=visibleProducts();
  const hasFilters=Boolean(state.query)||state.category!=="all";
  const grid=el("productGrid");

  grid.setAttribute("aria-busy","false");
  grid.dataset.view=state.view;
  el("resultText").textContent=state.products.length
    ?items.length+" dari "+state.products.length+" karya tersedia"
    :state.catalogError?"Layanan katalog belum tersambung":"Etalase Gicomm";

  grid.innerHTML=items.map((product)=>{
    const category=state.categories.find((item)=>item.id===product.category_id)?.name||"Digital";
    const cover=product.cover_url
      ?'<img src="'+escapeHTML(product.cover_url)+'" alt="'+escapeHTML(product.title)+'" loading="lazy">'
      :'<span aria-hidden="true">G</span>';
    const saved=state.saved.has(product.id);
    const saving=state.saving.has(product.id);
    const href="product.html?id="+encodeURIComponent(product.id);

    return '<article class="market-product-card">'+
      '<a class="market-product-open" data-open-product="'+escapeHTML(product.id)+'" href="'+href+'" aria-label="Buka overview '+escapeHTML(product.title)+'">'+
        '<div class="market-product-cover">'+cover+'</div>'+
        '<div class="market-product-info">'+
          '<div class="market-product-tags"><span>'+escapeHTML(product.type_name||"Produk digital")+'</span><span>'+escapeHTML(category)+'</span></div>'+
          '<h3>'+escapeHTML(product.title)+'</h3>'+
          '<p>'+escapeHTML(product.description||"Karya digital dari kreator Gicomm.")+'</p>'+
          '<div class="market-product-bottom"><span class="market-product-price">'+formatPrice(product.price,product.currency)+'</span><span class="market-product-open-label">Buka overview ↗</span></div>'+
          '<span class="market-product-seller">Karya '+escapeHTML(product.seller_store_name||product.seller_name||"Kreator Gicomm")+'</span>'+
        '</div>'+
      '</a>'+
      '<button class="market-product-save" type="button" data-save="'+escapeHTML(product.id)+'" aria-label="'+(saved?"Hapus dari wishlist":"Simpan ke wishlist")+
      '" aria-pressed="'+String(saved)+'" '+(saving?"disabled":"")+'>'+(saving?"…":saved?"♥":"♡")+'</button>'+
    '</article>';
  }).join("");

  el("emptyState").hidden=state.catalogError||items.length>0||hasFilters;
  el("searchEmpty").hidden=state.catalogError||!hasFilters||items.length>0;
  el("catalogStatus").hidden=!state.catalogError;
  if(state.catalogError) {
    el("emptyState").hidden=true;
    el("searchEmpty").hidden=true;
  }
  updateViewControls();
}

function showCatalogError(error) {
  console.error("Gicomm catalog failed to load:",error);
  state.catalogError=true;
  state.categories=FALLBACK_CATEGORIES;
  state.products=[];
  renderCategories();
  renderProducts();
  el("catalogStatus").hidden=false;
  el("catalogStatus").querySelector("strong").textContent="Etalase belum terhubung ke layanan katalog.";
  el("catalogStatus").querySelector("p").textContent=
    "Kategori tetap bisa dijelajahi, tetapi data produk dan akun belum tersedia di alamat ini. Periksa koneksi layanan lalu coba lagi.";
}

async function loadCatalog() {
  state.catalogError=false;
  el("catalogStatus").hidden=true;
  el("resultText").textContent="Memuat karya digital...";
  el("productGrid").setAttribute("aria-busy","true");

  const [categoryResult,productResult]=await Promise.all([
    platform.from("categories").select("id,name,slug,description")
      .eq("is_active",true).order("name"),
    platform.from("products").select("id,seller_id,product_type_id,category_id,title,slug,description,price,currency,created_at")
      .eq("status","published").order("created_at",{ascending:false})
  ]);

  if(categoryResult.error) throw categoryResult.error;
  if(productResult.error) throw productResult.error;

  const liveCategories=categoryResult.data||[];
  state.categories=liveCategories.length?liveCategories:FALLBACK_CATEGORIES;
  state.products=productResult.data||[];

  const productIds=state.products.map((product)=>product.id);
  if(productIds.length) {
    const sellerIds=[...new Set(state.products.map((product)=>product.seller_id))];
    const typeIds=[...new Set(state.products.map((product)=>product.product_type_id))];

    const [assetResult,profileResult,typeResult,storeResult]=await Promise.all([
      platform.from("product_assets").select("product_id,asset_path,asset_kind,sort_order")
        .in("product_id",productIds).eq("asset_kind","cover"),
      platform.from("profiles").select("id,display_name").in("id",sellerIds),
      platform.from("product_types").select("id,name").in("id",typeIds),
      platform.from("seller_profiles").select("user_id,store_name,bio,categories_json").in("user_id",sellerIds)
    ]);

    if(!assetResult.error) {
      const signed=await Promise.all((assetResult.data||[]).map(async(asset)=>{
        const {data}=await platform.storage.from("product-assets").createSignedUrl(asset.asset_path,3600);
        return [asset.product_id,data?.signedUrl||null];
      }));
      const assetMap=new Map(signed);
      state.products.forEach((product)=>{product.cover_url=assetMap.get(product.id)||null;});
    }

    const sellers=new Map((profileResult.data||[]).map((profile)=>[profile.id,profile.display_name]));
    const stores=new Map((storeResult.data||[]).map((profile)=>[profile.user_id,profile]));
    const types=new Map((typeResult.data||[]).map((type)=>[type.id,type.name]));
    state.products.forEach((product)=>{
      const store=stores.get(product.seller_id);
      product.seller_name=sellers.get(product.seller_id)||"Kreator Gicomm";
      product.seller_store_name=store?.store_name||null;
      product.seller_bio=store?.bio||"";
      product.type_name=types.get(product.product_type_id)||"Produk digital";
    });
  }

  renderCategories();
  renderProducts();
}

async function toggleSaved(productId,button) {
  if(!state.user) {
    window.location.href="login.html?next="+encodeURIComponent(window.location.pathname+window.location.search);
    return;
  }
  if(state.saving.has(productId)) return;

  state.saving.add(productId);
  if(button) {
    button.disabled=true;
    button.textContent="…";
  }

  const exists=state.saved.has(productId);
  try {
    const result=exists
      ?await platform.from("saved_products").delete().eq("user_id",state.user.id).eq("product_id",productId)
      :await platform.from("saved_products").insert({user_id:state.user.id,product_id:productId});

    if(result.error) {
      toast(result.error.message);
      return;
    }

    if(exists) state.saved.delete(productId);
    else state.saved.add(productId);
    toast(exists?"Produk dihapus dari wishlist.":"Produk disimpan ke wishlist.");
    if(state.activeOverviewProductId===productId) openProductOverview(productId);
  } catch(error) {
    toast(error?.message||"Wishlist belum dapat diperbarui.");
  } finally {
    state.saving.delete(productId);
    renderProducts();
    if(state.activeOverviewProductId) openProductOverview(state.activeOverviewProductId);
  }
}


function closeHeaderPopovers() {
  const popover=el("headerPopover");
  if(popover) popover.hidden=true;
  ["headerMessagesToggle","headerNotificationsToggle"].forEach((id)=>{
    const button=el(id);
    if(button) button.setAttribute("aria-expanded","false");
  });
}
function openHeaderPopover(kind) {
  const messages=kind==="messages";
  const button=el(messages?"headerMessagesToggle":"headerNotificationsToggle");
  const popover=el("headerPopover");
  const wasOpen=!popover.hidden&&button.getAttribute("aria-expanded")==="true";
  closeHeaderPopovers();
  el("accountMenu").hidden=true;
  el("accountMenuToggle").setAttribute("aria-expanded","false");
  if(!wasOpen) {
    el("headerPopoverTitle").textContent=messages?"Pesan":"Notifikasi";
    el("headerPopoverContent").innerHTML=messages
      ?'<strong>Pusat pesan Gicomm</strong><p>Pesan langsung belum diaktifkan. Informasi bantuan dan pembaruan resmi dapat kamu temukan di <a href="#faq">Pertanyaan umum</a>.</p>'
      :'<strong>Belum ada notifikasi</strong><p>Pembaruan akun, status listing, dan informasi marketplace akan muncul di sini setelah pusat notifikasi diaktifkan.</p>';
    popover.hidden=false;
    button.setAttribute("aria-expanded","true");
  }
}
el("headerMessagesToggle").addEventListener("click",()=>openHeaderPopover("messages"));
el("headerNotificationsToggle").addEventListener("click",()=>openHeaderPopover("notifications"));
el("headerPopoverClose").addEventListener("click",closeHeaderPopovers);
el("accountMenuToggle").addEventListener("click",()=>{
  const menu=el("accountMenu");
  const open=menu.hidden;
  menu.hidden=!open;
  el("accountMenuToggle").setAttribute("aria-expanded",String(open));
  closeHeaderPopovers();
});
document.addEventListener("click",(event)=>{
  if(!event.target.closest(".market-header-tools")&&!event.target.closest(".market-header-popover")) {
    el("accountMenu").hidden=true;
    el("accountMenuToggle").setAttribute("aria-expanded","false");
    closeHeaderPopovers();
  }
});
document.addEventListener("keydown",(event)=>{
  if(event.key!=="Escape") return;
  el("accountMenu").hidden=true;
  el("accountMenuToggle").setAttribute("aria-expanded","false");
  closeHeaderPopovers();
});
el("headerSignOut").addEventListener("click",async()=>{
  const button=el("headerSignOut");
  button.disabled=true;
  try {
    const result=await platform.auth.signOut();
    if(result.error) throw result.error;
    window.location.assign("index.html");
  } catch(error) {
    notifyHeaderError(error.message||"Tidak dapat keluar dari akun.");
  } finally {button.disabled=false;}
});
function notifyHeaderError(message) { toast(message); }

const searchForm=el("searchForm");
searchForm.addEventListener("focusin",()=>{
  searchForm.classList.add("is-expanded");
});
searchForm.addEventListener("focusout",(event)=>{
  if(!searchForm.contains(event.relatedTarget)) {
    searchForm.classList.remove("is-expanded");
  }
});
searchForm.addEventListener("animationend",(event)=>{
  if(event.animationName==="gicomm-search-submit") {
    searchForm.classList.remove("is-submitting");
  }
});

el("searchForm").addEventListener("submit",(event)=>{
  event.preventDefault();
  searchForm.classList.remove("is-expanded","is-submitting");
  void searchForm.offsetWidth;
  searchForm.classList.add("is-submitting");
  state.query=normalizeSearch(el("search").value);
  syncSearchControls();
  renderProducts();
  el("catalog").scrollIntoView({behavior:"smooth",block:"start"});
});

el("search").addEventListener("input",(event)=>{
  state.query=normalizeSearch(event.target.value);
  syncSearchControls();
  renderProducts();
});

el("clearSearchInput").addEventListener("click",()=>{
  el("search").value="";
  state.query="";
  syncSearchControls();
  renderProducts();
  el("search").focus();
});

el("categoryList").addEventListener("click",(event)=>{
  const button=event.target.closest("[data-category]");
  if(!button) return;
  state.category=button.dataset.category;
  renderCategories();
  renderProducts();
  el("catalog").scrollIntoView({behavior:"smooth",block:"start"});
});

el("sort").addEventListener("change",(event)=>{
  state.sort=event.target.value;
  renderProducts();
});

document.querySelectorAll(".catalog-view-switch [data-view]").forEach((button)=>{
  button.addEventListener("click",()=>{
    state.view=button.dataset.view==="list"?"list":"grid";
    updateViewControls();
  });
});

el("productGrid").addEventListener("click",(event)=>{
  const save=event.target.closest("[data-save]");
  if(save) {
    event.preventDefault();
    event.stopPropagation();
    toggleSaved(save.dataset.save,save);
    return;
  }
  const open=event.target.closest("[data-open-product]");
  if(open) {
    event.preventDefault();
    openProductOverview(open.dataset.openProduct);
  }
});
$("#closeProductOverview").addEventListener("click",closeProductOverview);
$("#productOverviewDialog").addEventListener("click",(event)=>{
  if(event.target===$("#productOverviewDialog")) closeProductOverview();
});
$("#productOverviewContent").addEventListener("click",(event)=>{
  const save=event.target.closest("[data-save]");
  if(save) {
    event.preventDefault();
    toggleSaved(save.dataset.save,save);
  }
});
document.addEventListener("keydown",(event)=>{
  if(event.key==="Escape"&&$("#productOverviewDialog").open) closeProductOverview();
});

el("clearSearch").addEventListener("click",()=>{
  state.query="";
  state.category="all";
  el("search").value="";
  syncSearchControls();
  renderCategories();
  renderProducts();
});

el("retryCatalog").addEventListener("click",async()=>{
  const button=el("retryCatalog");
  button.disabled=true;
  button.textContent="Memeriksa...";
  try {
    await loadIdentity();
    await loadCatalog();
    toast("Koneksi katalog berhasil diperbarui.");
  } catch(error) {
    showCatalogError(error);
    toast("Layanan katalog masih belum tersedia.");
  } finally {
    button.disabled=false;
    button.innerHTML='Coba lagi <span>↗</span>';
  }
});

document.querySelectorAll("[data-theme-toggle]").forEach((button)=>{
  button.addEventListener("click",()=>{
    const next=document.body.classList.contains("dark")?"light":"dark";
    setTheme(next);
    setThemeUI(next);
  });
});

function initSectionNavigation() {
  const nav=el("marketNavigation");
  if(!nav) return;
  const links=[...nav.querySelectorAll('a[href^="#"]')];
  const sections=links.map((link)=>document.querySelector(link.getAttribute("href"))).filter(Boolean);
  if(!("IntersectionObserver" in window)||!sections.length) return;

  const observer=new IntersectionObserver((entries)=>{
    const visible=entries.filter((entry)=>entry.isIntersecting)
      .sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
    if(!visible) return;
    links.forEach((link)=>{
      const active=link.getAttribute("href")==="#"+visible.target.id;
      link.classList.toggle("active",active);
      if(active) link.setAttribute("aria-current","location");
      else link.removeAttribute("aria-current");
    });
  },{rootMargin:"-25% 0px -62% 0px",threshold:[0,.15,.35,.6]});

  sections.forEach((section)=>observer.observe(section));
}

setThemeUI(getTheme());
bindCurrencyControl("currencyPreference",()=> {
  renderProducts();
  if(state.activeOverviewProductId) openProductOverview(state.activeOverviewProductId);
});
window.addEventListener("gicomm:currencychange",()=>{
  renderProducts();
  if(state.activeOverviewProductId) openProductOverview(state.activeOverviewProductId);
});
window.addEventListener("gicomm:currencyrate",()=>{
  renderProducts();
  if(state.activeOverviewProductId) openProductOverview(state.activeOverviewProductId);
});
window.addEventListener("gicomm:currencyrateerror",()=>{
  toast("Kurs USD belum tersedia; harga ditampilkan dalam IDR.");
});
syncSearchControls();
initCampaignCarousel();
void loadCampaignBanners();
renderCategories();
updateViewControls();
initSectionNavigation();

try {
  await loadIdentity();
  await loadCatalog();
} catch(error) {
  showCatalogError(error);
}
