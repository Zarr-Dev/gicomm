import { platform } from "../core/platform.js";
import { querySupabasePublicCatalog } from "../adapters/supabase-public.js";
import { initMarketplaceHeaderScroll, initMotion } from "../components/interactions.js";
import { sortMarketplaceProducts } from "../core/marketplace-ranking.js";
import { migrateGuestWishlist, readGuestWishlist, removeGuestProduct, saveGuestProduct } from "../components/wishlist.js";
import { initSitePreferences } from "../components/i18n.js";
import { formatPrice } from "../components/currency.js";
import "../components/marketplace-dialogs.js?v=5";
import { initCommercePreview } from "../components/commerce-preview.js";
import { DEMO_PRODUCTS } from "../components/demo-products.js";

const commercePreview = initCommercePreview();

initSitePreferences();
initMotion();
initMarketplaceHeaderScroll();

const FALLBACK_CATEGORIES = [
  { id:"fallback-applications", slug:"applications", name:"Apps & Software", description:"Desktop, mobile, and web apps." },
  { id:"fallback-ebooks", slug:"ebooks", name:"Books & Learning", description:"E-books, courses, and digital learning materials." },
  { id:"fallback-design-assets", slug:"design-assets", name:"Design Assets", description:"Illustrations, graphics, and creative resources." },
  { id:"fallback-games", slug:"games", name:"Games & Game Assets", description:"Digital games, game assets, and interactive experiences." },
  { id:"fallback-music-audio", slug:"music-audio", name:"Audio", description:"Music, sound effects, and digital audio." },
  { id:"fallback-films-media", slug:"films-media", name:"Video & Motion", description:"Films, animation, and motion graphics." },
  { id:"fallback-design-branding", slug:"design-branding", name:"Design & Branding", description:"Digital design, identity, and brand services." },
  { id:"fallback-web-development", slug:"web-development", name:"Web & App Development", description:"Website, app, and software development services." },
  { id:"fallback-writing-translation", slug:"writing-translation", name:"Writing & Translation", description:"Writing, editing, localization, and translation." },
  { id:"fallback-marketing-social", slug:"marketing-social", name:"Marketing & Social Media", description:"Digital marketing, content, and social media services." },
  { id:"fallback-consulting-coaching", slug:"consulting-coaching", name:"Consulting & Coaching", description:"Online consulting, mentoring, and coaching." },
  { id:"fallback-other-digital-services", slug:"other-digital-services", name:"Other Digital Services", description:"Other services delivered entirely online." }
];

const CATEGORY_VISUALS = {
  applications:{icon:'<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/></svg>'},
  ebooks:{icon:'<svg viewBox="0 0 24 24"><path d="M12 6.2C9.8 4.8 6.7 4.5 3.5 5.6v13c3.2-1.1 6.3-.8 8.5.6"/><path d="M12 6.2c2.2-1.4 5.3-1.7 8.5-.6v13c-3.2-1.1-6.3-.8-8.5.6"/><path d="M12 6.2v13"/></svg>'},
  "design-assets":{icon:'<svg viewBox="0 0 24 24"><path d="m4 16.8 1.1-4.2L16.8 1l6.2 6.2-11.6 11.6L7.2 20z"/><path d="m14.8 3 6.2 6.2M4 21h16"/></svg>'},
  games:{icon:'<svg viewBox="0 0 24 24"><path d="M7.5 8h9a4.5 4.5 0 0 1 4.4 3.6l1 4.7a2.4 2.4 0 0 1-4 2.2l-2.5-2.2H8.6l-2.5 2.2a2.4 2.4 0 0 1-4-2.2l1-4.7A4.5 4.5 0 0 1 7.5 8Z"/><path d="M8 11v5M5.5 13.5h5M16.5 12.5h.01M19 15h.01"/></svg>'},
  "music-audio":{icon:'<svg viewBox="0 0 24 24"><path d="M3 13v-1a9 9 0 0 1 18 0v1"/><path d="M3 13h3v7H5a2 2 0 0 1-2-2zM21 13h-3v7h1a2 2 0 0 0 2-2z"/><path d="M18 20c-.7 1-2 1.5-4 1.5"/></svg>'},
  "films-media":{icon:'<svg viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="m10 8.5 6 3.5-6 3.5zM3.5 8h2M3.5 16h2M18.5 8h2M18.5 16h2"/></svg>'},
  "design-branding":{icon:'<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18h1.2a2.3 2.3 0 0 0 1.6-4 1.7 1.7 0 0 1 1.2-2.9H18a3 3 0 0 0 3-3A8 8 0 0 0 12 3Z"/><path d="M7.5 10h.01M10 7h.01M15 7.5h.01M17 11h.01"/></svg>'},
  "web-development":{icon:'<svg viewBox="0 0 24 24"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>'},
  "writing-translation":{icon:'<svg viewBox="0 0 24 24"><path d="m15.5 5.5 3 3M4 20l4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11z"/><path d="M13 20h8"/></svg>'},
  "marketing-social":{icon:'<svg viewBox="0 0 24 24"><path d="m3 11 18-5v12L3 13z"/><path d="M7 14.2 9 21h4l-2.2-6.1M21 10l2-1M21 15l2 1"/></svg>'},
  "consulting-coaching":{icon:'<svg viewBox="0 0 24 24"><path d="M4 5.5h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 3v-3.3a2 2 0 0 1-2-2v-8.7a2 2 0 0 1 2-2Z"/><path d="M7 10h10M7 14h6"/></svg>'},
  "other-digital-services":{icon:'<svg viewBox="0 0 24 24"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></svg>'}
};
const SERVICE_CATEGORY_SLUGS = new Set([
  "design-branding","web-development","writing-translation","marketing-social",
  "consulting-coaching","other-digital-services"
]);
const SERVICE_CATEGORY_SLUG_ALIASES = {
  "design-and-branding":"design-branding",
  "graphic-design":"design-branding",
  "branding":"design-branding",
  "web-app-development":"web-development",
  "website-development":"web-development",
  "writing-editing-translation":"writing-translation",
  "translation-localization":"writing-translation",
  "digital-marketing":"marketing-social",
  "social-media-marketing":"marketing-social",
  "consulting":"consulting-coaching",
  "coaching":"consulting-coaching",
  "other-services":"other-digital-services"
};
const DEFAULT_CAMPAIGN_BANNERS = [
  {id:"general-template",type:"general",image_url:"/campaign-templates/general.svg",alt_text:"Gicomm digital discovery banner",sort_order:10},
  {id:"commercial-template",type:"commercial",image_url:"/campaign-templates/commercial.svg",alt_text:"Gicomm creator marketplace banner",sort_order:20}
];
const normalizeCategorySlug = (value="") => String(value).trim().toLowerCase()
  .normalize("NFKD").replace(/[\\u0300-\\u036f]/g,"")
  .replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
function isServiceCategory(category) {
  const slug=normalizeCategorySlug(category?.slug||"");
  return SERVICE_CATEGORY_SLUGS.has(slug)||SERVICE_CATEGORY_SLUGS.has(SERVICE_CATEGORY_SLUG_ALIASES[slug]);
}
function completeCategoryTaxonomy(liveCategories) {
  const categories=Array.isArray(liveCategories)?[...liveCategories]:[];
  if(!categories.length) return FALLBACK_CATEGORIES;
  const known=new Set(categories.map((category)=>normalizeCategorySlug(category.slug)).filter(Boolean));
  FALLBACK_CATEGORIES.forEach((fallback)=>{
    if(!known.has(fallback.slug)) categories.push({...fallback,discoveryOnly:true});
  });
  return categories;
}

let PRODUCT_PAGE_SIZE = 24;
const DEFAULT_STOREFRONT_CONFIG = {
  layout:{sections:[
    {id:"home",enabled:true,order:0},{id:"categories",enabled:true,order:1},
    {id:"catalog",enabled:true,order:2},{id:"creator",enabled:true,order:3},{id:"faq",enabled:true,order:4}
  ]},
  ranking:{mode:"balanced",recencyWeight:60,popularityWeight:40,freshnessDays:30},
  catalog:{productsPerPage:24,showDemoWhenEmpty:true,defaultSort:"recommended"}
};

const state = {
  user:null,
  products:[],
  categories:FALLBACK_CATEGORIES,
  saved:new Set(),
  accountSaved:new Set(),
  guestSaved:new Set(),
  saving:new Set(),
  category:"all",
  feedMode:"all",
  visibleLimit:PRODUCT_PAGE_SIZE,
  query:"",
  searchQuery:readStoredSearchQuery(),
  sort:"recommended",
  view:"grid",
  storefrontConfig:DEFAULT_STOREFRONT_CONFIG,
  popularity:new Map(),
  catalogError:false
};
const initialGuestWishlist = readGuestWishlist();
if (initialGuestWishlist.error) {
  console.warn("Temporary guest wishlist is unavailable:", initialGuestWishlist.error);
}
state.saved = new Set(initialGuestWishlist.items.map((item) => item.id));
state.guestSaved = new Set(initialGuestWishlist.items.map((item) => item.id));

const el = (id) => document.getElementById(id);
const mainContent = el("mainContent");
const searchPage = el("searchPage");
const searchDiscovery = el("searchDiscovery");
const searchResultsHost = el("searchResultsHost");
const catalogSection = el("catalog");
const catalogHomeSlot = document.createComment("Gicomm catalog home placement");
if (catalogSection?.parentNode) catalogSection.parentNode.insertBefore(catalogHomeSlot, catalogSection);

const mobileNavLinks = [...document.querySelectorAll(".market-mobile-nav-link")];
function syncMobileNavigation() {
  const activeHash = window.location.hash || "#home";
  mobileNavLinks.forEach((link) => {
    const active = link.getAttribute("href") === activeHash;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("hashchange", syncMobileNavigation);
syncMobileNavigation();

const normalizeSearch=(value="")=>String(value).normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("id-ID").replace(/\s+/g," ").trim();
const escapeHTML = (value="") => String(value).replace(/[&<>"']/g,(c)=>({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));

window.addEventListener("gicomm:currencychange",()=>renderProducts());
window.addEventListener("gicomm:currencyrate",()=>renderProducts());

let toastTimer;
function toast(message) {
  const node=el("toast");
  if(!node) return;
  node.textContent=String(message ?? "");
  node.setAttribute("aria-hidden","false");
  node.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{
    node.classList.remove("show");
    node.setAttribute("aria-hidden","true");
  },2800);
}

function readStoredSearchQuery() {
  const fromUrl = new URLSearchParams(window.location.search).get("q");
  if (fromUrl) return fromUrl;
  try {
    return window.sessionStorage.getItem("gicomm-search-query") || "";
  } catch (_) {
    return "";
  }
}

function persistSearchQuery(value) {
  const query = normalizeSearch(value);
  try {
    if (query) window.sessionStorage.setItem("gicomm-search-query", query);
    else window.sessionStorage.removeItem("gicomm-search-query");
  } catch (_) {
    /* Search still works when browser storage is unavailable. */
  }
  const nextUrl = window.location.pathname + (query ? "?q=" + encodeURIComponent(query) : "") + "#search";
  window.history.replaceState({}, "", nextUrl);
}

const SEARCH_RECOMMENDATIONS = [
  "AI tools", "Website templates", "E-books & courses",
  "Design assets", "Productivity apps", "Game assets"
];
const SEARCH_TRENDING = [
  "Minecraft assets", "Notion templates", "UI kits",
  "Presentation templates", "Video presets", "Code snippets"
];

function renderSearchSuggestions() {
  const isIndonesian = (document.documentElement.lang || "").toLowerCase().startsWith("id");
  const labels = isIndonesian
    ? {
        kicker:"TEMUKAN DI GICOMM", title:"Temukan karya digital berikutnya",
        description:"Cari aplikasi, materi belajar, aset kreatif, game, dan layanan dari kreator independen.",
        recommendedKicker:"REKOMENDASI UNTUKMU", recommendedTitle:"Pencarian rekomendasi",
        recommendedDescription:"Beberapa ide untuk memulai pencarian.",
        hotKicker:"TOPIK POPULER", hotTitle:"Lagi hangat",
        hotDescription:"Jelajahi topik pilihan di marketplace Gicomm.",
        placeholder:"Cari aplikasi, e-book, game, desain, dan lainnya...",
        search:"Cari"
      }
    : {
        kicker:"DISCOVER GICOMM", title:"Find your next digital discovery",
        description:"Search apps, learning resources, creative assets, games, and services from independent creators.",
        recommendedKicker:"CURATED FOR YOU", recommendedTitle:"Recommended searches",
        recommendedDescription:"A few ideas to help you get started.",
        hotKicker:"POPULAR TOPICS", hotTitle:"Trending searches",
        hotDescription:"Explore topics selected for the Gicomm marketplace.",
        placeholder:"Search apps, ebooks, games, films, and more...",
        search:"Search"
      };

  const copy = {
    searchPageKicker:labels.kicker,
    searchPageTitle:labels.title,
    searchPageDescription:labels.description,
    searchRecommendedKicker:labels.recommendedKicker,
    searchRecommendedTitle:labels.recommendedTitle,
    searchRecommendedDescription:labels.recommendedDescription,
    searchHotKicker:labels.hotKicker,
    searchHotTitle:labels.hotTitle,
    searchHotDescription:labels.hotDescription
  };
  Object.entries(copy).forEach(([id,value]) => {
    const node = el(id);
    if (node) node.textContent = value;
  });
  const input = el("search");
  if (input) input.placeholder = labels.placeholder;
  const submit = el("searchBtn");
  if (submit) submit.innerHTML = labels.search + ' <span aria-hidden="true">↗</span>';
  const headerSearchLabel = el("searchTabLaunch")?.querySelector("span");
  if (headerSearchLabel) headerSearchLabel.textContent = isIndonesian ? "Cari produk" : "Search products";

  const resultsTitle = catalogSection?.querySelector(".catalog-heading h2");
  if (resultsTitle && state.searchQuery && window.location.hash === "#search") {
    resultsTitle.textContent = isIndonesian ? "Hasil pencarian" : "Search results";
  } else if (resultsTitle) {
    resultsTitle.textContent = isIndonesian ? "Jelajahi karya digital" : "Discover digital work";
  }

  const renderTerms = (items) => items.map((term,index) =>
    '<button class="search-term-chip" type="button" data-search-term="' + escapeHTML(term) + '">' +
      (index === 0 ? '<span class="search-term-spark" aria-hidden="true">✦</span>' : '') +
      '<span>' + escapeHTML(term) + '</span><span class="search-term-arrow" aria-hidden="true">↗</span>' +
    '</button>'
  ).join("");
  const recommended = el("searchRecommended");
  const trending = el("searchTrending");
  if (recommended) recommended.innerHTML = renderTerms(SEARCH_RECOMMENDATIONS);
  if (trending) trending.innerHTML = renderTerms(SEARCH_TRENDING);
}

const SEARCH_FEATURED_LIMIT = 8;

function setSearchTabView() {
  if (!searchPage || !mainContent || !catalogSection || !searchResultsHost) return;
  const active = window.location.hash === "#search";
  const wasActive = document.body.classList.contains("search-page-active");

  searchPage.hidden = !active;
  [...mainContent.children].forEach((child) => {
    if (child !== searchPage) child.hidden = active;
  });

  if (active) {
    state.query = state.searchQuery;
    state.category = "all";
    state.feedMode = "all";
    if (el("search")) el("search").value = state.searchQuery;

    // Keep the real marketplace catalog directly under Search recommendations.
    // It is moved, not cloned, so existing product cards, filters, and handlers stay intact.
    if (catalogSection.parentNode !== searchResultsHost) searchResultsHost.append(catalogSection);
    catalogSection.hidden = false;
    searchResultsHost.hidden = false;

    const hasQuery = Boolean(state.searchQuery);
    if (searchDiscovery) searchDiscovery.hidden = hasQuery;
    if (!wasActive) state.visibleLimit = hasQuery ? PRODUCT_PAGE_SIZE : SEARCH_FEATURED_LIMIT;

    const resultsTitle = catalogSection.querySelector(".catalog-heading h2");
    if (resultsTitle) {
      const isIndonesian = (document.documentElement.lang || "").toLowerCase().startsWith("id");
      resultsTitle.textContent = hasQuery
        ? (isIndonesian ? "Hasil pencarian" : "Search results")
        : (isIndonesian ? "Produk pilihan untukmu" : "Featured products for you");
    }
    document.body.classList.add("search-page-active");
  } else {
    state.query = "";
    if (catalogSection.parentNode === searchResultsHost && catalogHomeSlot.parentNode) {
      catalogHomeSlot.parentNode.insertBefore(catalogSection, catalogHomeSlot.nextSibling);
    }
    catalogSection.hidden = false;
    searchResultsHost.hidden = true;
    if (searchDiscovery) searchDiscovery.hidden = false;
    document.body.classList.remove("search-page-active");
  }
  syncSearchControls();
}

function openSearchTab() {
  const next = new URL(window.location.href);
  next.hash = "search";
  if (next.href !== window.location.href) {
    window.history.pushState({}, "", next);
  }

  state.searchQuery = readStoredSearchQuery();
  state.query = state.searchQuery;
  state.visibleLimit = state.searchQuery ? PRODUCT_PAGE_SIZE : SEARCH_FEATURED_LIMIT;
  if (el("search")) el("search").value = state.searchQuery;

  setSearchTabView();
  renderProducts();
  window.dispatchEvent(new Event("gicomm:navigationchange"));
  window.scrollTo({ top: 0, behavior: "smooth" });
  window.requestAnimationFrame(() => el("search")?.focus({ preventScroll: true }));
}

function syncSearchControls() {
  const clear=el("clearSearchInput");
  const input=el("search");
  if(clear && input) clear.hidden=!input.value;
}

let campaignScrollFrame=0;
let campaignDrag=null;
let campaignBanners=[];

function renderCampaignCarousel(banners) {
  const viewport=el("campaignViewport");
  const track=el("campaignTrack");
  const controls=el("campaignControls");
  if(!viewport||!track||!controls) return;

  const configured=(Array.isArray(banners)?banners:[]).filter((banner)=>
    ["general","commercial"].includes(banner.type)&&
    typeof banner.image_url==="string"&&banner.image_url.trim()
  );
  campaignBanners=configured.length?configured:DEFAULT_CAMPAIGN_BANNERS;
  el("home").hidden=false;
  track.innerHTML=campaignBanners.map((banner,index)=>{
    const image='<img class="market-campaign-image" src="'+escapeHTML(banner.image_url)+'" alt="'+escapeHTML(banner.alt_text||"Gicomm banner")+'" draggable="false">';
    const content=banner.target_href
      ?'<a href="'+escapeHTML(banner.target_href)+'" aria-label="'+escapeHTML(banner.alt_text||"Open banner information")+'">'+image+'</a>'
      :image;
    return '<article class="market-campaign-slide" role="group" aria-roledescription="slide" aria-label="Banner '+(index+1)+' of '+campaignBanners.length+'" data-campaign-slide="'+index+'">'+content+'</article>';
  }).join("");

  el("campaignDots").innerHTML=campaignBanners.map((banner,index)=>
    '<button type="button" class="market-campaign-dot'+(index===0?" active":"")+'" data-campaign-go="'+index+'" aria-label="Show banner '+(index+1)+'" aria-pressed="'+String(index===0)+'"></button>'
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
    console.warn("Gicomm campaign banner service unavailable; showing the built-in feed banners:",error);
    renderCampaignCarousel(DEFAULT_CAMPAIGN_BANNERS);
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

function updateFeedTabs() {
  document.querySelectorAll("[data-feed-mode]").forEach((button)=>{
    button.setAttribute("aria-pressed",String(button.dataset.feedMode===state.feedMode));
  });
}

async function loadIdentity() {
  try {
    const {data:{user}= {},error}=await platform.auth.getUser();
    if(error) throw error;
    if(!user) return;

    state.user=user;
    const migration=await migrateGuestWishlist(platform,user);
    if(migration.error) {
      console.warn("Some guest wishlist items could not be moved to the account:",migration.error);
    }
    const displayName=user.user_metadata?.display_name||user.email?.split("@")[0]||"Account";
    const role=user.app_metadata?.role||"buyer";
    const initials=displayName.split(/\s+/).filter(Boolean).slice(0,2).map((part)=>part[0].toUpperCase()).join("")||"G";
    el("signInLink").hidden=true;
    el("accountWrap").hidden=false;
    el("accountLink").textContent=displayName;
    el("headerAccountName").textContent=displayName;
    el("headerAccountEmail").textContent=user.email||"";
    el("headerAccountAvatar").textContent=initials;
    el("headerAccountRole").textContent=role==="admin"?"Administrator":role==="seller"?"Seller":"Buyer";
    const sellerAccessLink=el("headerSellerStudio");
    sellerAccessLink.hidden=role!=="seller";
    sellerAccessLink.textContent="Seller Studio";
    sellerAccessLink.href="dashboard.html?tab=Selling";
    if(role==="admin") el("adminLink").hidden=false;
    const creatorActionLink=el("creatorActionLink");
    const creatorActionNote=el("creatorActionNote");
    if(role==="buyer") {
      creatorActionLink.href="dashboard.html";
      creatorActionLink.innerHTML="Become a Seller · Soon";
      creatorActionNote.textContent="Seller Studio is being prepared separately. Seller applications are not open yet.";
      creatorActionLink.setAttribute("aria-disabled","true");
      creatorActionLink.addEventListener("click",(event)=>event.preventDefault());
    } else if(role==="seller") {
      creatorActionLink.href="dashboard.html?tab=Selling";
      creatorActionLink.innerHTML="Open Seller Studio <span>↗</span>";
      creatorActionNote.textContent="Manage digital listings and submit them for review.";
    } else if(role==="admin") {
      creatorActionLink.href="admin.html";
      creatorActionLink.innerHTML="Open Admin tools <span>↗</span>";
      creatorActionNote.textContent="Review Seller applications and marketplace operations.";
    }

    const {data,error:savedError}=await platform.from("saved_products")
      .select("product_id").eq("user_id",user.id);
    const guestWishlist=readGuestWishlist();
    const guestIds=guestWishlist.items.map((item)=>item.id);
    state.guestSaved=new Set(guestIds);
    if(savedError) {
      console.warn("Gicomm saved products could not be loaded:",savedError);
      state.accountSaved=new Set();
      state.saved=new Set(guestIds);
    } else {
      state.accountSaved=new Set((data||[]).map((row)=>row.product_id));
      state.saved=new Set([...state.accountSaved,...guestIds]);
    }
  } catch(error) {
    console.warn("Gicomm identity is not available:",error);
  }
}

function categoryVisual(category) {
  const slug=normalizeCategorySlug(category.slug||"");
  const canonicalSlug=SERVICE_CATEGORY_SLUG_ALIASES[slug]||slug;
  return CATEGORY_VISUALS[canonicalSlug]||CATEGORY_VISUALS["other-digital-services"];
}

function renderCategories() {
  const renderButton=(category)=>{
    const visual=categoryVisual(category);
    const count=state.products.filter((product)=>product.category_id===category.id).length;
    const detail=count===1?"1 listing":count+" listings";
    const selected=state.category===category.id;

    return '<button type="button" class="market-category-card '+(selected?"active":"")+
      '" data-category="'+escapeHTML(category.id)+'" aria-pressed="'+String(selected)+'" title="'+escapeHTML(category.description||category.name)+'">'+
      '<span class="market-category-icon">'+visual.icon+'</span>'+
      '<span class="market-category-copy"><strong>'+escapeHTML(category.name)+
      '</strong><small>'+escapeHTML(detail)+'</small></span>'+
      '</button>';
  };

  const groups=[
    {
      key:"products",
      title:"Digital products",
      description:"Ready-to-use digital goods",
      categories:state.categories.filter((category)=>!isServiceCategory(category))
    },
    {
      key:"services",
      title:"Digital services",
      description:"Work and expertise delivered online",
      categories:state.categories.filter((category)=>isServiceCategory(category))
    }
  ];

  el("categoryList").innerHTML=groups.filter((group)=>group.categories.length).map((group)=>
    '<section class="market-category-group market-category-group--'+group.key+'" aria-label="'+group.title+'">'+
      '<div class="market-category-group-head">'+
        '<div><h3>'+group.title+'</h3><p>'+group.description+'</p></div>'+
        '<span class="market-category-group-count">'+group.categories.length+' categories</span>'+
      '</div>'+
      '<div class="market-category-group-grid">'+group.categories.map((category)=>renderButton(category)).join("")+'</div>'+
    '</section>'
  ).join("");
}

function visibleProducts() {
  const query=normalizeSearch(state.query);
  const items=state.products.filter((product)=>{
    const category=state.categories.find((item)=>item.id===product.category_id);
    const isService=isServiceCategory(category)||normalizeSearch(product.type_name)==="digital services";
    const matchesFeed=state.feedMode==="products"?!isService:
      state.feedMode==="services"?isService:true;
    const haystack=normalizeSearch([
      product.title,product.slug,product.description,product.type_name,product.seller_name,category?.name
    ].join(" "));
    return matchesFeed&&(!query||haystack.includes(query))&&
      (state.category==="all"||product.category_id===state.category);
  });

  return sortMarketplaceProducts(items, {
    sort:state.sort,
    ranking:state.storefrontConfig?.ranking,
    popularity:state.popularity,
    locale:document.documentElement.lang||"en",
  });
}

function applyStorefrontLayout() {
  const main=el("mainContent");
  const sections=state.storefrontConfig?.layout?.sections;
  if(!main||!Array.isArray(sections))return;
  const byId=new Map([...main.children].filter((node)=>node.id).map((node)=>[node.id,node]));
  const config=sections.slice().sort((a,b)=>a.order-b.order);
  for(const item of config) {
    const section=byId.get(item.id);
    if(!section)continue;
    section.hidden=!item.enabled;
    main.appendChild(section);
    document.querySelectorAll('a[href="#'+item.id+'"]').forEach((link)=>{link.hidden=!item.enabled;});
  }
  if(!document.querySelector('a[href="#home"]')&&!byId.has("home"))return;
}

async function loadStorefrontConfiguration() {
  try {
    const result=await platform.marketplace.getStorefrontConfig();
    if(result.error)throw result.error;
    const incoming=result.data?.controls;
    if(incoming) {
      const catalog={...DEFAULT_STOREFRONT_CONFIG.catalog,...(incoming.catalog||{})};
      state.storefrontConfig={
        layout:incoming.layout||DEFAULT_STOREFRONT_CONFIG.layout,
        ranking:incoming.ranking||DEFAULT_STOREFRONT_CONFIG.ranking,
        catalog
      };
      PRODUCT_PAGE_SIZE=[12,24,36].includes(Number(catalog.productsPerPage))
        ?Number(catalog.productsPerPage):DEFAULT_STOREFRONT_CONFIG.catalog.productsPerPage;
      const defaultSort=["recommended","newest","title","price-low","price-high"].includes(catalog.defaultSort)
        ?catalog.defaultSort:"recommended";
      state.sort=defaultSort;
      if(el("sort"))el("sort").value=defaultSort;
      state.visibleLimit=PRODUCT_PAGE_SIZE;
    }
    state.popularity=new Map((result.data?.popularity||[]).map((item)=>[
      item.product_id,Math.max(0,Number.isFinite(Number(item.save_count))?Number(item.save_count):0)
    ]));
  } catch(error) {
    console.warn("Gicomm storefront configuration could not be loaded; defaults remain active.",error);
    state.storefrontConfig=DEFAULT_STOREFRONT_CONFIG;
    state.popularity=new Map();
    PRODUCT_PAGE_SIZE=DEFAULT_STOREFRONT_CONFIG.catalog.productsPerPage;
    state.sort=DEFAULT_STOREFRONT_CONFIG.catalog.defaultSort;
    if(el("sort"))el("sort").value=state.sort;
  }
  applyStorefrontLayout();
  return state.storefrontConfig;
}

function renderProducts() {
  const items=visibleProducts();
  const visibleItems=items.slice(0,state.visibleLimit);
  const hasFilters=Boolean(state.query)||state.category!=="all"||state.feedMode!=="all";
  const grid=el("productGrid");

  grid.setAttribute("aria-busy","false");
  grid.dataset.view=state.view;
  el("resultText").textContent=state.products.length
    ?"Menampilkan "+visibleItems.length+" dari "+items.length+" karya digital"
    :state.catalogError?"Catalog service unavailable":"Gicomm marketplace";

  grid.innerHTML=visibleItems.map((product)=>{
    const category=state.categories.find((item)=>item.id===product.category_id)?.name||"Digital";
    const cover=product.cover_url
      ?'<img src="'+escapeHTML(product.cover_url)+'" alt="'+escapeHTML(product.title)+'" loading="lazy" decoding="async">'
      :'<span class="market-product-cover-fallback" aria-hidden="true">G</span>';
    const saved=state.saved.has(product.id);
    const saving=state.saving.has(product.id);
    const href="product.html?id="+encodeURIComponent(product.id);
    const demoBadge=product.is_demo?'<span class="market-product-demo-badge">'+escapeHTML("DEMO LISTING")+'</span>':"";
    const rating=Number.isFinite(Number(product.rating))
      ?'<span class="market-product-rating" aria-label="'+escapeHTML(String(product.rating))+' out of 5 stars">★ '+escapeHTML(String(product.rating))+' <small>('+escapeHTML(String(product.review_count||0))+')</small></span>'
      :"";
    return '<article class="market-product-card" data-product-overview="'+escapeHTML(product.id)+'" tabindex="0" role="group" aria-label="Open product overview: '+escapeHTML(product.title)+'">'+
      '<a class="market-product-cover" data-cover-product="'+escapeHTML(product.id)+'" href="'+href+'" aria-label="Open overview for '+escapeHTML(product.title)+'">'+cover+demoBadge+'</a>'+
      '<div class="market-product-info">'+
        '<div class="market-product-tags"><span>'+escapeHTML(product.type_name||"Digital product")+'</span><span>'+escapeHTML(category)+'</span></div>'+
        '<h3><a href="'+href+'">'+escapeHTML(product.title)+'</a></h3>'+
        '<p>'+escapeHTML(product.description||"Digital work from a Gicomm creator.")+'</p>'+
        '<div class="market-product-review-row">'+rating+'<span class="market-product-seller">By '+escapeHTML(product.seller_name||"Gicomm creator")+'</span></div>'+
        '<div class="market-product-bottom"><span class="market-product-price">'+formatPrice(product.price,product.currency)+'</span>'+
          '<div class="market-product-actions">'+
          '<button class="market-product-save" type="button" data-save="'+escapeHTML(product.id)+'" aria-label="'+(saved?"Remove from wishlist":"Save to wishlist")+
          '" aria-pressed="'+String(saved)+'" '+(saving?"disabled":"")+'>'+(saving?"…":saved?"♥":"♡")+'</button></div>'+
        '</div>'+
      '</div></article>';
  }).join("");

  const loadMoreWrap=el("loadMoreWrap");
  const remaining=items.length-visibleItems.length;
  loadMoreWrap.hidden=remaining<=0;
  el("loadMoreProducts").disabled=false;
  el("feedRemaining").textContent=remaining>0?remaining+" more listings":"";
  el("emptyState").hidden=state.catalogError||items.length>0||hasFilters;
  el("searchEmpty").hidden=state.catalogError||!hasFilters||items.length>0;
  el("catalogStatus").hidden=!state.catalogError;
  if(state.catalogError) {
    el("emptyState").hidden=true;
    el("searchEmpty").hidden=true;
    loadMoreWrap.hidden=true;
  }
  updateViewControls();
  updateFeedTabs();
  void hydrateVisibleCovers(visibleItems);
}

async function hydrateVisibleCovers(products) {
  const pending=products.filter((product)=>product.cover_path&&!product.cover_url&&!product.coverLoading&&!product.coverFailed);
  if(!pending.length) return;
  pending.forEach((product)=>{product.coverLoading=true;});

  let cursor=0;
  const worker=async()=>{
    while(cursor<pending.length) {
      const product=pending[cursor++];
      try {
        const {data,error}=await platform.storage.from("product-assets").createSignedUrl(product.cover_path,3600);
        if(error) throw error;
        product.cover_url=data?.signedUrl||null;
        const coverLink=[...el("productGrid").querySelectorAll("[data-cover-product]")]
          .find((node)=>node.dataset.coverProduct===String(product.id));
        if(coverLink&&product.cover_url) {
          const image=document.createElement("img");
          image.src=product.cover_url;
          image.alt=product.title;
          image.loading="lazy";
          image.decoding="async";
          coverLink.replaceChildren(image);
        } else if(coverLink) {
          const fallback=document.createElement("span");
          fallback.className="market-product-cover-fallback";
          fallback.textContent="G";
          fallback.setAttribute("aria-hidden","true");
          coverLink.replaceChildren(fallback);
        }
      } catch(error) {
        product.coverFailed=true;
        console.warn("A Gicomm product cover could not be loaded:",error);
      } finally {
        product.coverLoading=false;
      }
    }
  };
  await Promise.all(Array.from({length:Math.min(4,pending.length)},()=>worker()));
}

function showCatalogError(error) {
  console.error("Gicomm catalog failed to load:",error);
  state.catalogError=true;
  state.categories=FALLBACK_CATEGORIES;
  state.products=buildDemoCatalogProducts();
  renderCategories();
  renderProducts();
  el("catalogStatus").hidden=false;
  el("catalogStatus").querySelector("strong").textContent="The marketplace is not connected to the catalog service.";
  el("catalogStatus").querySelector("p").textContent=
    "Categories remain available, but product and account data are unavailable at this address. Check the service connection and try again.";
}

function buildDemoCatalogProducts() {
  const categoriesBySlug=new Map(state.categories.map((category)=>[category.slug,category]));
  return DEMO_PRODUCTS.map((demo)=> {
    const category=categoriesBySlug.get(demo.category_slug)||FALLBACK_CATEGORIES.find((item)=>item.slug===demo.category_slug);
    return {
      ...demo,
      category_id:category?.id||("fallback-"+demo.category_slug),
      category_name:category?.name||demo.category_name||"Digital",
      type_name:demo.type_name||"Digital product",
      seller_name:demo.seller_name||"Gicomm Demo Studio",
      cover_path:null,
      coverLoading:false,
      coverFailed:false
    };
  });
}

async function loadCatalog() {
  state.catalogError=false;
  el("catalogStatus").hidden=true;
  el("resultText").textContent="Loading digital work...";
  el("productGrid").setAttribute("aria-busy","true");

  const [categoryResult,productResult]=await Promise.all([
    querySupabasePublicCatalog({
      table:"categories",columns:"id,name,slug,description",
      filters:[{column:"is_active",op:"eq",value:true}],
      orders:[{column:"name",ascending:true}],
    }),
    platform.from("products").select("id,seller_id,product_type_id,category_id,title,slug,description,price,currency,created_at")
      .eq("status","published").order("created_at",{ascending:false})
  ]);

  if(categoryResult.error) throw categoryResult.error;
  if(productResult.error) throw productResult.error;

  const liveCategories=categoryResult.data||[];
  state.categories=completeCategoryTaxonomy(liveCategories);
  const publishedProducts=productResult.data||[];
  state.products=publishedProducts.length?publishedProducts:
    state.storefrontConfig?.catalog?.showDemoWhenEmpty!==false?buildDemoCatalogProducts():[];

  const productIds=publishedProducts.map((product)=>product.id);
  if(productIds.length) {
    const sellerIds=[...new Set(state.products.map((product)=>product.seller_id))];
    const typeIds=[...new Set(state.products.map((product)=>product.product_type_id))];

    const [assetResult,profileResult,typeResult]=await Promise.all([
      querySupabasePublicCatalog({
        table:"product_assets",columns:"product_id,asset_path,asset_kind,sort_order",
        filters:[{column:"product_id",op:"in",value:productIds},{column:"asset_kind",op:"eq",value:"cover"}],
      }),
      querySupabasePublicCatalog({
        table:"profiles",columns:"id,display_name",
        filters:[{column:"id",op:"in",value:sellerIds}],
      }),
      querySupabasePublicCatalog({
        table:"product_types",columns:"id,name",
        filters:[{column:"id",op:"in",value:typeIds}],
      })
    ]);

    if(!assetResult.error) {
      const assetMap=new Map((assetResult.data||[]).map((asset)=>[asset.product_id,asset.asset_path]));
      state.products.forEach((product)=>{
        product.cover_path=assetMap.get(product.id)||null;
        product.cover_url=null;
        product.coverLoading=false;
        product.coverFailed=false;
      });
    }

    const sellers=new Map((profileResult.data||[]).map((profile)=>[profile.id,profile.display_name]));
    const types=new Map((typeResult.data||[]).map((type)=>[type.id,type.name]));
    state.products.forEach((product)=>{
      product.seller_name=sellers.get(product.seller_id)||"Gicomm creator";
      product.type_name=types.get(product.product_type_id)||"Digital product";
    });
  }

  renderCategories();
  renderProducts();
}

async function toggleSaved(productId,button) {
  if(state.saving.has(productId)) return;
  state.saving.add(productId);
  if(button) {
    button.disabled=true;
    button.textContent="…";
  }

  const exists=state.saved.has(productId);
  const product=state.products.find((item)=>item.id===productId);
  try {
    if(!product) throw new Error("Product is no longer available in this catalog.");

    if(product.is_demo) {
      const result=exists
        ? removeGuestProduct(productId)
        : saveGuestProduct(productId,{
            id:product.id,
            title:product.title,
            description:product.description,
            price:product.price,
            currency:product.currency,
            slug:product.slug,
            category_id:product.category_id,
            category_name:product.category_name,
            category_slug:product.category_slug,
            product_type_id:product.product_type_id,
            product_type_name:product.type_name,
            is_demo:true
          });
      if(result.error) throw result.error;
      state.guestSaved=new Set(result.items.map((item)=>item.id));
      toast(exists?"Demo item removed from wishlist.":"Demo item saved on this device.");
      return;
    }

    const category=state.categories.find((item)=>item.id===product.category_id);
    const snapshot={
      title:product.title,
      description:product.description,
      price:product.price,
      currency:product.currency,
      slug:product.slug,
      category_id:product.category_id,
      category_name:category?.name||"",
      category_slug:category?.slug||"",
      product_type_id:product.product_type_id,
      product_type_name:product.type_name||""
    };

    if(state.user) {
      if(exists) {
        if(state.accountSaved.has(productId)) {
          const result=await platform.from("saved_products").delete()
            .eq("user_id",state.user.id).eq("product_id",productId);
          if(result.error) throw result.error;
          state.accountSaved.delete(productId);
        }
        if(state.guestSaved.has(productId)) {
          const result=removeGuestProduct(productId);
          if(result.error) throw result.error;
          state.guestSaved=new Set(result.items.map((item)=>item.id));
        }
      } else {
        const result=await platform.from("saved_products").insert({
          user_id:state.user.id,
          product_id:productId
        });
        if(result.error) throw result.error;
        state.accountSaved.add(productId);
      }
    } else {
      const result=exists?removeGuestProduct(productId):saveGuestProduct(productId,snapshot);
      if(result.error) throw result.error;
      state.guestSaved=new Set(result.items.map((item)=>item.id));
    }

    toast(exists?"Product removed from wishlist.":state.user
      ?"Product saved to wishlist."
      :"Saved on this device for 30 days.");
  } catch(error) {
    toast(error?.message||"Wishlist could not be updated.");
  } finally {
    state.saved=new Set([...state.accountSaved,...state.guestSaved]);
    state.saving.delete(productId);
    renderProducts();
  }
}

function closeHeaderPopovers() {
  const popover=el("headerPopover");
  if(popover) popover.hidden=true;
  const button=el("headerNotificationsToggle");
  if(button) button.setAttribute("aria-expanded","false");
}
function openHeaderPopover() {
  const button=el("headerNotificationsToggle");
  const popover=el("headerPopover");
  const wasOpen=!popover.hidden&&button.getAttribute("aria-expanded")==="true";
  closeHeaderPopovers();
  el("accountMenu").hidden=true;
  el("accountMenuToggle").setAttribute("aria-expanded","false");
  if(!wasOpen) {
    el("headerPopoverTitle").textContent="Notifications";
    el("headerPopoverContent").innerHTML=
      '<strong>No notifications yet</strong><p>Account updates, listing status, and marketplace information will appear here when notifications are enabled.</p>';
    popover.hidden=false;
    button.setAttribute("aria-expanded","true");
  }
}
el("headerNotificationsToggle").addEventListener("click",openHeaderPopover);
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
    notifyHeaderError(error.message||"Could not sign out.");
  } finally {button.disabled=false;}
});
function notifyHeaderError(message) { toast(message); }

const searchTabLaunch = el("searchTabLaunch");
searchTabLaunch?.addEventListener("click",(event)=>{
  event.preventDefault();
  openSearchTab();
});

const searchForm=el("searchForm");
if (searchForm) {
  searchForm.addEventListener("focusin",()=>searchForm.classList.add("is-expanded"));
  searchForm.addEventListener("focusout",(event)=>{
    if(!searchForm.contains(event.relatedTarget)) searchForm.classList.remove("is-expanded");
  });
  searchForm.addEventListener("submit",(event)=>{
    event.preventDefault();
    const value=el("search")?.value || "";
    state.searchQuery=normalizeSearch(value);
    state.query=state.searchQuery;
    state.visibleLimit=PRODUCT_PAGE_SIZE;
    persistSearchQuery(state.searchQuery);
    setSearchTabView();
    syncSearchControls();
    renderProducts();
    window.dispatchEvent(new Event("gicomm:navigationchange"));
  });
}

el("search")?.addEventListener("input",(event)=>{
  state.searchQuery=normalizeSearch(event.target.value);
  state.query=state.searchQuery;
  state.visibleLimit=PRODUCT_PAGE_SIZE;
  persistSearchQuery(state.searchQuery);
  syncSearchControls();
  setSearchTabView();
  renderProducts();
  window.dispatchEvent(new Event("gicomm:navigationchange"));
});

el("clearSearchInput")?.addEventListener("click",()=>{
  if (el("search")) el("search").value="";
  state.searchQuery="";
  state.query="";
  state.visibleLimit=PRODUCT_PAGE_SIZE;
  persistSearchQuery("");
  syncSearchControls();
  setSearchTabView();
  renderProducts();
  el("search")?.focus();
});

function selectSearchTerm(term) {
  const value=String(term || "").trim();
  if (!value) return;
  if (el("search")) el("search").value=value;
  state.searchQuery=normalizeSearch(value);
  state.query=state.searchQuery;
  state.visibleLimit=PRODUCT_PAGE_SIZE;
  persistSearchQuery(state.searchQuery);
  setSearchTabView();
  syncSearchControls();
  renderProducts();
  el("search")?.focus({preventScroll:true});
}

[el("searchRecommended"),el("searchTrending")].forEach((container)=>{
  container?.addEventListener("click",(event)=>{
    const button=event.target.closest("[data-search-term]");
    if (!button) return;
    selectSearchTerm(button.dataset.searchTerm);
  });
});

window.addEventListener("hashchange",()=>{
  setSearchTabView();
  renderProducts();
},{passive:true});
window.addEventListener("popstate",()=>{
  state.searchQuery=readStoredSearchQuery();
  setSearchTabView();
  renderProducts();
},{passive:true});

el("categoryList").addEventListener("click",(event)=>{
  const button=event.target.closest("[data-category]");
  if(!button) return;
  state.category=button.dataset.category;
  state.feedMode="all";
  state.visibleLimit=PRODUCT_PAGE_SIZE;
  renderCategories();
  renderProducts();
  el("catalog").scrollIntoView({behavior:"smooth",block:"start"});
});

el("feedTabs").addEventListener("click",(event)=>{
  const button=event.target.closest("[data-feed-mode]");
  if(!button) return;
  state.feedMode=button.dataset.feedMode;
  state.category="all";
  state.visibleLimit=PRODUCT_PAGE_SIZE;
  renderCategories();
  renderProducts();
});

el("loadMoreProducts").addEventListener("click",()=>{
  state.visibleLimit+=PRODUCT_PAGE_SIZE;
  renderProducts();
});

el("sort").addEventListener("change",(event)=>{
  state.visibleLimit=PRODUCT_PAGE_SIZE;
  state.sort=event.target.value;
  renderProducts();
});

document.querySelectorAll(".catalog-view-switch [data-view]").forEach((button)=>{
  button.addEventListener("click",()=>{
    state.view=button.dataset.view==="list"?"list":"grid";
    updateViewControls();
  });
});

async function resolveProductAsset(assetPath) {
  const value=String(assetPath||"").trim();
  if(/^https:\/\//i.test(value)||/^\/(?:assets|api\/media)\//i.test(value)) return value;
  if(!value||value.includes("..")) return "";
  const result=await platform.storage.from("product-assets").createSignedUrl(value,900);
  return result.error?"":String(result.data?.signedUrl||"");
}
function readProductList(value) {
  if(Array.isArray(value)) return value;
  if(typeof value!=="string"||!value.trim()) return [];
  try { const parsed=JSON.parse(value);return Array.isArray(parsed)?parsed:[]; }
  catch { return []; }
}
async function openProductOverview(productId) {
  const product=state.products.find((item)=>String(item.id)===String(productId));
  if(!product) return;
  const categoryName=state.categories.find((item)=>item.id===product.category_id)?.name||"Digital";
  let details={};
  if(!product.is_demo) {
    const result=await querySupabasePublicCatalog({
      table:"product_details",
      columns:"tagline,highlights",
      filters:[{column:"product_id",op:"eq",value:product.id}],
      single:"maybe",
    });
    if(result.error) console.warn("Short product overview metadata is unavailable:",result.error);
    else details=result.data||{};
  }
  const highlights=readProductList(details.highlights||product.highlights).slice(0,3);
  commercePreview.openProductPreview({
    ...product,
    category_name:categoryName,
    tagline:details.tagline||product.tagline||"",
    highlights,
    included_files:[],
    requirements:[],
    compatibility:[],
    languages:[],
    license:"",
    version:"",
    last_updated:"",
    update_policy:"",
    support_policy:"",
    gallery:[],
  });
}
el("productGrid").addEventListener("click",(event)=>{
  const save=event.target.closest("[data-save]");
  if(save) {
    event.preventDefault();
    event.stopPropagation();
    toggleSaved(save.dataset.save,save);
    return;
  }
  const card=event.target.closest("[data-product-overview]");
  if(!card) return;
  event.preventDefault();
  void openProductOverview(card.dataset.productOverview);
});
el("productGrid").addEventListener("keydown",(event)=>{
  if(!["Enter"," "].includes(event.key)) return;
  const card=event.target.closest("[data-product-overview]");
  if(!card||event.target.closest("a,button")) return;
  event.preventDefault();
  void openProductOverview(card.dataset.productOverview);
});

el("clearSearch").addEventListener("click",()=>{
  state.query="";
  state.searchQuery="";
  state.category="all";
  state.feedMode="all";
  state.visibleLimit=PRODUCT_PAGE_SIZE;
  if (el("search")) el("search").value="";
  persistSearchQuery("");
  syncSearchControls();
  renderCategories();
  setSearchTabView();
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

function initSectionNavigation() {
  const nav=el("marketNavigation");
  if(!nav) return;
  const links=[...nav.querySelectorAll('a[href^="#"]')].filter((link)=>!link.hidden);
  const sections=links.map((link)=>document.querySelector(link.getAttribute("href"))).filter((section)=>section&&!section.hidden);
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

renderSearchSuggestions();
if (el("search")) el("search").value=state.searchQuery;
setSearchTabView();
syncSearchControls();
window.addEventListener("gicomm:languagechange",()=>{
  renderSearchSuggestions();
  setSearchTabView();
});
initCampaignCarousel();
void loadCampaignBanners();
renderCategories();
updateViewControls();
updateFeedTabs();
try {
  await loadStorefrontConfiguration();
  initSectionNavigation();
  await loadIdentity();
  await loadCatalog();
} catch(error) {
  showCatalogError(error);
}
