import { platform } from "../core/platform.js";
import { getTheme, setTheme } from "../components/storage.js";
import { initMotion } from "../components/interactions.js";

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
const LICENSE_LABELS={
  personal:"Personal Use",commercial:"Commercial Use",mit:"MIT License","apache-2.0":"Apache 2.0",
  "gpl-3.0-only":"GNU GPL 3.0","cc-by-4.0":"CC BY 4.0","cc-by-nc-4.0":"CC BY-NC 4.0",custom:"Custom License"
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
  preferences:{
    theme:"light",accentColor:"violet",fontScale:"100",density:"comfortable",
    reduceMotion:false,highContrast:false,defaultView:"grid",defaultSort:"newest",
    showDescriptions:true,showSellerInfo:true,showLicenseInfo:true,showProductType:true,
    showCategoryLabel:true,confirmWishlistRemoval:true,animateProductCards:true,preloadProductImages:false,
    showCampaignBanners:true,showCategoryBrowser:true,hideAccountEmail:false,confirmSignOut:true,
    openProductsInNewTab:false,searchDescriptions:true,stickyHeader:true,catalogColumns:"auto"
  },
  campaignBannerAvailable:false
};

const el = (id) => document.getElementById(id);
const normalizeSearch=(value="")=>String(value).normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("id-ID").replace(/\s+/g," ").trim();
const escapeHTML = (value="") => String(value).replace(/[&<>"']/g,(c)=>({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));

const formatPrice = (value,currency="IDR") => {
  try {
    return new Intl.NumberFormat("id-ID",{
      style:"currency",currency,maximumFractionDigits:0
    }).format(Number(value||0));
  } catch {
    return String(value||0)+" "+currency;
  }
};

let toastTimer;
function toast(message) {
  const node=el("toast");
  if(!node) return;
  node.textContent=message;
  node.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>node.classList.remove("show"),2600);
}

function applyMarketplacePreferences(preferences=state.preferences) {
  state.preferences={...state.preferences,...preferences};
  const prefs=state.preferences;
  const body=document.body;
  document.documentElement.style.fontSize=(prefs.fontScale||"100")+"%";
  body.classList.toggle("dark",prefs.theme==="dark");
  body.classList.toggle("pref-reduce-motion",Boolean(prefs.reduceMotion));
  body.classList.toggle("pref-high-contrast",Boolean(prefs.highContrast));
  body.dataset.accent=prefs.accentColor;
  body.dataset.fontScale=prefs.fontScale;
  body.dataset.density=prefs.density;
  body.dataset.animateCards=String(Boolean(prefs.animateProductCards));
  body.dataset.columns=prefs.catalogColumns||"auto";
  body.classList.toggle("pref-hide-email",Boolean(prefs.hideAccountEmail));
  body.classList.toggle("pref-sticky-header",Boolean(prefs.stickyHeader));
  if(el("home")) el("home").hidden=!prefs.showCampaignBanners||!state.campaignBannerAvailable;
  if(el("categoryList")) el("categoryList").hidden=!prefs.showCategoryBrowser;
  state.view=prefs.defaultView==="list"?"list":"grid";
  state.sort=prefs.defaultSort||"newest";
  if(el("sort")) el("sort").value=state.sort;
  updateViewControls();
  document.querySelectorAll("[data-theme-toggle]").forEach((button)=>{
    const label=prefs.theme==="dark"?"Ganti ke tema terang":"Ganti ke tema gelap";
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
  state.campaignBannerAvailable=campaignBanners.length>0;
  if(!campaignBanners.length) {
    el("home").hidden=true;
    return;
  }
  el("home").hidden=!state.preferences.showCampaignBanners;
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
    const preferencesResult=await platform.getPreferences();
    if(!preferencesResult.error&&preferencesResult.data) applyMarketplacePreferences(preferencesResult.data);
    const displayName=user.user_metadata?.display_name||user.email?.split("@")[0]||"Akun";
    const role=user.app_metadata?.role||"buyer";
    const initials=displayName.split(/\s+/).filter(Boolean).slice(0,2).map((part)=>part[0].toUpperCase()).join("")||"G";
    el("signInLink").hidden=true;
    el("accountWrap").hidden=false;
    el("accountLink").textContent=displayName;
    el("headerAccountName").textContent=displayName;
    el("headerAccountEmail").textContent=user.email||"";
    el("headerAccountAvatar").textContent=initials;
    el("headerAccountRole").textContent=user.app_metadata?.is_demo?"Demo · Buyer":role==="admin"?"Administrator":role==="seller"?"Seller":"Member";
    el("headerSellerStudio").hidden=role!=="seller";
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
      product.title,product.slug,...(state.preferences.searchDescriptions?[product.description]:[]),product.type_name,product.seller_name,category?.name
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

function renderCatalogSkeletons(count=8) {
  const grid=el("productGrid");
  const card="<article class='market-product-skeleton' aria-hidden='true'>"+
    "<div class='skeleton-cover'></div>"+
    "<div class='skeleton-tags'><i></i><i></i><i></i></div>"+
    "<div class='skeleton-title'></div>"+
    "<div class='skeleton-line'></div><div class='skeleton-line short'></div>"+
    "<div class='skeleton-footer'><i></i><i></i></div>"+
  "</article>";
  grid.innerHTML=Array.from({length:count},()=>card).join("");
  grid.setAttribute("aria-busy","true");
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
      ?'<img src="'+escapeHTML(product.cover_url)+'" alt="'+escapeHTML(product.title)+'" loading="'+(state.preferences.preloadProductImages?"eager":"lazy")+'">'
      :'<span aria-hidden="true">G</span>';
    const saved=state.saved.has(product.id);
    const saving=state.saving.has(product.id);
    const href="product.html?id="+encodeURIComponent(product.id);

    return '<article class="market-product-card">'+
      '<a class="market-product-cover" href="'+href+'" '+(state.preferences.openProductsInNewTab?'target="_blank" rel="noopener noreferrer"':"")+' aria-label="Lihat '+escapeHTML(product.title)+'">'+cover+'</a>'+
      '<div class="market-product-info">'+
        '<div class="market-product-tags">'+
          (state.preferences.showProductType?'<span>'+escapeHTML(product.type_name||"Produk digital")+'</span>':"")+
          (state.preferences.showCategoryLabel?'<span>'+escapeHTML(category)+'</span>':"")+
          (state.preferences.showLicenseInfo?'<span class="market-license-tag">'+escapeHTML(LICENSE_LABELS[product.license_type]||"Personal Use")+'</span>':"")+
        '</div>'+
        '<h3><a href="'+href+'">'+escapeHTML(product.title)+'</a></h3>'+
        (state.preferences.showDescriptions?'<p>'+escapeHTML(product.description||"Karya digital dari kreator Gicomm.")+'</p>':"")+
        '<div class="market-product-bottom"><span class="market-product-price">'+formatPrice(product.price,product.currency)+'</span>'+
          '<div class="market-product-actions"><a href="'+href+'" '+(state.preferences.openProductsInNewTab?'target="_blank" rel="noopener noreferrer"':"")+' >Detail</a>'+
          '<button type="button" data-save="'+escapeHTML(product.id)+'" aria-label="'+(saved?"Hapus dari wishlist":"Simpan ke wishlist")+
          '" aria-pressed="'+String(saved)+'" '+(saving?"disabled":"")+'>'+(saving?"…":saved?"♥":"♡")+'</button></div>'+
        '</div>'+
        (state.preferences.showSellerInfo?'<span class="market-product-seller">Karya '+escapeHTML(product.seller_name||"Kreator Gicomm")+'</span>':"")+
      '</div></article>';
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
  el("resultText").textContent="Menyiapkan etalase...";
  renderCatalogSkeletons();

  const [categoryResult,productResult]=await Promise.all([
    platform.from("categories").select("id,name,slug,description")
      .eq("is_active",true).order("name"),
    platform.from("products").select("id,seller_id,product_type_id,category_id,title,slug,description,price,currency,license_type,license_terms,created_at")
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

    const [assetResult,profileResult,typeResult]=await Promise.all([
      platform.from("product_assets").select("product_id,asset_path,asset_kind,sort_order")
        .in("product_id",productIds).eq("asset_kind","cover"),
      platform.from("profiles").select("id,display_name").in("id",sellerIds),
      platform.from("product_types").select("id,name").in("id",typeIds)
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
    const types=new Map((typeResult.data||[]).map((type)=>[type.id,type.name]));
    state.products.forEach((product)=>{
      product.seller_name=sellers.get(product.seller_id)||"Kreator Gicomm";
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
  if(exists&&state.preferences.confirmWishlistRemoval&&!window.confirm("Hapus produk ini dari wishlist?")) {
    state.saving.delete(productId);
    if(button) {button.disabled=false;button.textContent="♥";}
    return;
  }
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
  } catch(error) {
    toast(error?.message||"Wishlist belum dapat diperbarui.");
  } finally {
    state.saving.delete(productId);
    renderProducts();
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
    if(state.preferences.confirmSignOut&&!window.confirm("Keluar dari akun Gicomm?")) return;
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
    toggleSaved(save.dataset.save,save);
  }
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
  button.addEventListener("click",async()=>{
    const next=document.body.classList.contains("dark")?"light":"dark";
    setTheme(next);
    applyMarketplacePreferences({...state.preferences,theme:next});
    if(state.user) {
      const saved=await platform.updatePreferences({theme:next});
      if(saved.error) toast("Tema diterapkan sementara; gagal disimpan ke akun.");
    }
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

applyMarketplacePreferences({...state.preferences,theme:getTheme()});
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
