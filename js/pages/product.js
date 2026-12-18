import { platform } from "../core/platform.js";
import { querySupabasePublicCatalog } from "../adapters/supabase-public.js";
import { initMotion } from "../components/interactions.js";
import { migrateGuestWishlist, readGuestWishlist, removeGuestProduct, saveGuestProduct } from "../components/wishlist.js";
import { initSitePreferences } from "../components/i18n.js";
import { initCommercePreview } from "../components/commerce-preview.js";
import { getDemoProduct, demoProductReviews } from "../components/demo-products.js";
import { formatPrice } from "../components/currency.js";

initSitePreferences();
initMotion();
const commercePreview = initCommercePreview();
const $ = (id) => document.getElementById(id);
const productId = new URLSearchParams(window.location.search).get("id");
const state = { user:null, product:null, details:{}, assets:[], media:[], reviews:[], saved:false, accountSaved:false, guestSaved:false, mediaIndex:0, demo:false };

const escapeHTML = (value="") => String(value).replace(/[&<>"']/g, (c) => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
}[c]));
const money = (value,currency="IDR") => formatPrice(value,currency);
const safeMediaSource = (value) => {
  const source=String(value||"").trim();
  if(/^https:\/\//i.test(source)) return source;
  if(/^\/(?:assets|api\/media)\/[a-z0-9_./%-]+$/i.test(source)) return source;
  return "";
};
function parseList(value) {
  if(Array.isArray(value)) return value;
  if(typeof value!=="string"||!value.trim()) return [];
  try { const parsed=JSON.parse(value); return Array.isArray(parsed)?parsed:[]; }
  catch { return []; }
}
function getRatingValue(reviews) {
  if(!reviews.length) return null;
  return reviews.reduce((total,item)=>total+Number(item.rating||0),0)/reviews.length;
}
function formatReviewDate(value) {
  if(!value) return "";
  const date=new Date(value);
  if(Number.isNaN(date.getTime())) return String(value);
  try { return new Intl.DateTimeFormat(document.documentElement.lang||"en",{year:"numeric",month:"short",day:"numeric"}).format(date); }
  catch { return date.toLocaleDateString(); }
}
function starText(rating) {
  const rounded=Math.max(0,Math.min(5,Math.round(Number(rating)||0)));
  return "★".repeat(rounded)+"☆".repeat(5-rounded);
}
function setStatus(message,isError=false) {
  const status=$("productStatus");
  status.hidden=false;
  status.textContent=message;
  status.dataset.kind=isError?"error":"info";
}
async function loadIdentity() {
  try {
    const {data:{user}={},error}=await platform.auth.getUser();
    if(error) throw error;
    state.user=user||null;
    if(!state.user) return;
    const migration=await migrateGuestWishlist(platform,state.user);
    if(migration.error) console.warn("Guest wishlist migration could not be completed:",migration.error);
    $("productSignIn").hidden=true;
    $("productAccount").hidden=false;
    $("productAccount").textContent=state.user.user_metadata?.display_name||state.user.email?.split("@")[0]||"Account";
  } catch(error) {
    console.warn("Gicomm identity could not be loaded:",error);
  }
}
async function resolveAssetSource(assetPath) {
  const safe=safeMediaSource(assetPath);
  if(safe) return safe;
  const path=String(assetPath||"").trim();
  if(!path||path.includes("..")) return "";
  try {
    const {data,error}=await platform.storage.from("product-assets").createSignedUrl(path,3600);
    if(error) throw error;
    return safeMediaSource(data?.signedUrl||"");
  } catch(error) {
    console.warn("Product media could not be resolved:",error);
    return "";
  }
}
async function loadRealProduct(id) {
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    throw new Error("This product link is invalid.");
  }
  const {data:product,error}=await platform.from("products")
    .select("id,seller_id,product_type_id,category_id,title,slug,description,price,currency,created_at,updated_at")
    .eq("id",id).eq("status","published").maybeSingle();
  if(error) throw error;
  if(!product) throw new Error("This product was not found or is not published.");

  const [category,type,seller,details,assets,reviews]=await Promise.all([
    querySupabasePublicCatalog({table:"categories",columns:"name,slug",filters:[{column:"id",op:"eq",value:product.category_id}],single:"maybe"}),
    querySupabasePublicCatalog({table:"product_types",columns:"name",filters:[{column:"id",op:"eq",value:product.product_type_id}],single:"maybe"}),
    querySupabasePublicCatalog({table:"profiles",columns:"display_name",filters:[{column:"id",op:"eq",value:product.seller_id}],single:"maybe"}),
    querySupabasePublicCatalog({table:"product_details",columns:"product_id,tagline,highlights,included_files,requirements,compatibility,languages,license_type,version_label,update_policy,support_policy",filters:[{column:"product_id",op:"eq",value:product.id}],single:"maybe"}),
    querySupabasePublicCatalog({table:"product_assets",columns:"id,product_id,asset_path,asset_kind,alt_text,sort_order",filters:[{column:"product_id",op:"eq",value:product.id}],orders:[{column:"sort_order",ascending:true}]}),
    querySupabasePublicCatalog({table:"reviews",columns:"id,product_id,buyer_id,rating,title,body,created_at,status",filters:[{column:"product_id",op:"eq",value:product.id},{column:"status",op:"eq",value:"published"}],orders:[{column:"created_at",ascending:false}]}),
  ]);
  if(category.error) console.warn("Product category is unavailable:",category.error);
  if(type.error) console.warn("Product type is unavailable:",type.error);
  if(seller.error) console.warn("Creator profile is unavailable:",seller.error);
  if(details.error) console.warn("Extended product details are not available yet:",details.error);
  if(assets.error) console.warn("Product gallery is not available yet:",assets.error);
  if(reviews.error) console.warn("Product reviews are not available yet:",reviews.error);

  state.details=details.data||{};
  state.reviews=reviews.data||[];
  state.product={
    ...product,
    category_name:category.data?.name||"Digital",
    category_slug:category.data?.slug||"",
    type_name:type.data?.name||"Digital product",
    seller_name:seller.data?.display_name||"Gicomm creator",
    tagline:state.details.tagline||"",
    highlights:parseList(state.details.highlights),
    included_files:parseList(state.details.included_files),
    requirements:parseList(state.details.requirements),
    compatibility:parseList(state.details.compatibility),
    languages:parseList(state.details.languages),
    license:state.details.license_type||"Personal use",
    version:state.details.version_label||"",
    last_updated:product.updated_at||product.created_at||"",
    update_policy:state.details.update_policy||"",
    support_policy:state.details.support_policy||"",
  };
  const rows=assets.data||[];
  const resolved=await Promise.all(rows.map(async(asset)=>({
    ...asset,src:await resolveAssetSource(asset.asset_path),
    kind:asset.asset_kind==="video"?"video":asset.asset_kind==="motion"?"motion":"image",
    label:asset.alt_text||asset.asset_kind||"Product media",
  })));
  state.media=resolved.filter((asset)=>asset.src);
  const cover=state.media.find((asset)=>asset.asset_kind==="cover")||state.media[0];
  if(cover) state.product.cover_url=cover.src;
}
function loadDemoProductData(demo) {
  state.demo=true;
  state.product={...demo};
  state.details={license_type:demo.license||"Personal & commercial use",version_label:demo.version||"",update_policy:demo.update_policy||"",support_policy:demo.support_policy||""};
  state.media=(demo.media||[]).map((item,index)=>({
    id:"demo-media-"+index,src:safeMediaSource(item.src),
    kind:item.kind==="motion"?"motion":item.kind==="video"?"video":"image",
    label:item.alt||demo.title,poster:safeMediaSource(item.poster||""),sort_order:index,
  })).filter((item)=>item.src);
  state.reviews=demoProductReviews(demo);
}
async function loadWishlistState() {
  if(!state.product) return;
  const guest=readGuestWishlist();
  if(guest.error) console.warn("Temporary wishlist could not be read:",guest.error);
  state.guestSaved=guest.items.some((item)=>item.id===state.product.id);
  if(state.user&&!state.demo) {
    const {data,error}=await platform.from("saved_products").select("product_id")
      .eq("user_id",state.user.id).eq("product_id",state.product.id).maybeSingle();
    if(error) throw error;
    state.accountSaved=Boolean(data);
  }
  state.saved=state.accountSaved||state.guestSaved;
}
function renderRatingSummary() {
  const box=$("productRatingSummary");
  const rating=state.demo?Number(state.product.rating):getRatingValue(state.reviews);
  const count=state.demo?Number(state.product.review_count||state.reviews.length):state.reviews.length;
  if(rating===null||!count) { box.hidden=true; return; }
  box.hidden=false;
  box.innerHTML='<span class="product-rating-stars" aria-label="'+escapeHTML(String(rating.toFixed(1)))+' out of 5 stars">'+starText(rating)+'</span>'+
    '<strong>'+escapeHTML(rating.toFixed(1))+'</strong><small>'+escapeHTML(String(count))+' reviews</small>';
}
function renderMediaStage() {
  const stage=$("productMediaStage");
  stage.classList.remove("is-updating");
  if(!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
    void stage.offsetWidth;
    stage.classList.add("is-updating");
  }
  const media=state.media[state.mediaIndex]||null;
  if(!media) {
    stage.innerHTML='<div class="product-media-stage-empty" aria-hidden="true">G</div>';
    $("productMediaCaption").textContent="No product media has been added yet.";
    $("productMediaThumbs").innerHTML="";
    return;
  }
  const label=escapeHTML(media.label||state.product.title);
  const content=media.kind==="video"
    ?'<video src="'+escapeHTML(media.src)+'" controls playsinline preload="metadata" aria-label="'+label+'"></video>'
    :'<img src="'+escapeHTML(media.src)+'" alt="'+label+'" class="'+(media.kind==="motion"?"product-media-motion":"")+'" data-product-zoom="'+state.mediaIndex+'">';
  const badge=media.kind==="motion"||media.kind==="video"
    ?'<span class="product-media-stage-badge">'+(media.kind==="motion"?"MOTION PREVIEW":"VIDEO PREVIEW")+'</span>':"";
  stage.innerHTML=content+badge;
  $("productMediaCaption").textContent=media.label||state.product.title;
  $("productMediaThumbs").innerHTML=state.media.map((item,index)=>
    '<button type="button" class="product-media-thumb" data-product-media="'+index+'" aria-pressed="'+String(index===state.mediaIndex)+'" aria-label="Show product media '+(index+1)+'">'+
      '<img src="'+escapeHTML(item.poster||item.src)+'" alt="" loading="lazy">'+
      (item.kind==="video"||item.kind==="motion"?'<span>'+(item.kind==="video"?"VIDEO":"MOTION")+'</span>':"")+
    '</button>'
  ).join("");
}
function renderQuickFacts() {
  const p=state.product;
  const facts=[["Version",p.version||"Not specified"],["Last updated",p.last_updated||"Not specified"],["License",p.license||"Personal use"],["Format",p.included_files?.length?String(p.included_files.length)+" files":"Not specified"],["Delivery","Digital product"]];
  $("productQuickFacts").innerHTML='<dl class="product-quick-facts">'+facts.map(([key,value])=>'<div><dt>'+escapeHTML(key)+'</dt><dd>'+escapeHTML(value)+'</dd></div>').join("")+'</dl>';
}
function renderOverview() {
  const p=state.product;
  $("productFullDescription").textContent=p.description||"The creator has not added a full product description yet.";
  $("productHighlights").innerHTML=(p.highlights||[]).map(item=>'<li>'+escapeHTML(item)+'</li>').join("");
  $("productHighlightsSection").hidden=!(p.highlights||[]).length;
  $("productLicense").textContent=p.license||"Personal use";
  renderQuickFacts();
}
function renderGalleryGrid() {
  $("productGalleryGrid").innerHTML=state.media.length?state.media.map((item,index)=>{
    const label=escapeHTML(item.label||state.product.title);
    return '<button type="button" class="product-gallery-tile" data-product-media="'+index+'">'+
      '<img src="'+escapeHTML(item.poster||item.src)+'" alt="'+label+'" loading="lazy">'+
      '<span>'+label+(item.kind==="motion"?" · Motion preview":item.kind==="video"?" · Video":"")+'</span></button>';
  }).join(""):'<div class="product-review-empty">No gallery media has been added yet.</div>';
}
function renderIncludedFiles() {
  const files=state.product.included_files||[];
  $("productFilesList").innerHTML=files.length?files.map((file)=>{
    const name=typeof file==="string"?file:file.name||"Digital file";
    const detail=typeof file==="string"?"":file.detail||"";
    const extension=(name.split(".").pop()||"FILE").slice(0,5).toUpperCase();
    return '<article class="product-file-row"><span class="product-file-icon">'+escapeHTML(extension)+'</span>'+
      '<span class="product-file-copy"><strong>'+escapeHTML(name)+'</strong><small>'+escapeHTML(detail)+'</small></span>'+
      '<span class="product-file-status">INCLUDED</span></article>';
  }).join(""):'<div class="product-review-empty">The creator has not added a file manifest yet.</div>';
  $("productFilesLicense").textContent=state.product.license||"Personal use";
  $("productDownloadNote").textContent="Digital download delivery is not enabled yet. Review the file list and license before continuing.";
}
function renderSpecs() {
  const p=state.product;
  const cards=[["Requirements",p.requirements||[]],["Compatibility",p.compatibility||[]],["Supported languages",p.languages||[]],["License",p.license||"Not specified"],["Version",p.version||"Not specified"],["Update policy",p.update_policy||"Not specified"],["Support",p.support_policy||"Not specified"],["Last updated",p.last_updated||"Not specified"]];
  $("productSpecsGrid").innerHTML=cards.map(([label,value])=>{
    const text=Array.isArray(value)?(value.length?value.join(" · "):"Not specified"):value;
    return '<article class="product-spec-card"><small>'+escapeHTML(label)+'</small><strong>'+escapeHTML(text)+'</strong></article>';
  }).join("");
}
function renderReviews() {
  const reviews=state.reviews||[];
  const summary=$("productReviewSummary");
  const average=state.demo?Number(state.product.rating||getRatingValue(reviews)||0):getRatingValue(reviews);
  const visibleCount=reviews.length;
  if(average===null||!visibleCount) {
    summary.innerHTML='<div class="product-review-empty">No verified reviews yet.</div>';
  } else {
    const counts=[5,4,3,2,1].map(star=>reviews.filter(review=>Number(review.rating)===star).length);
    summary.innerHTML='<div class="product-review-score"><strong>'+escapeHTML(average.toFixed(1))+'</strong><span class="product-rating-stars">'+starText(average)+'</span><small>'+(state.demo?"Sample reviews":"Published reviews")+'</small></div>'+
      '<div class="product-rating-bars">'+counts.map((count,index)=>{
        const percent=visibleCount?Math.round(count/visibleCount*100):0;
        return '<div class="product-rating-bar"><span>'+(5-index)+'</span><span class="product-rating-bar-track"><i style="width:'+percent+'%"></i></span><span>'+count+'</span></div>';
      }).join("")+'</div>';
  }
  const notice=$("productReviewNotice");
  notice.hidden=!state.demo;
  notice.textContent=state.demo
    ?"DEMO REVIEWS · Illustrative sample content only. These ratings and comments are not verified purchases or real buyer feedback."
    :"Reviews are shown only when published. Verified purchase status is displayed only when confirmed by Gicomm.";
  $("productReviewsList").innerHTML=reviews.length?reviews.map((review)=>{
    const name=review.author||"Gicomm buyer",initial=name.trim().charAt(0).toUpperCase()||"G";
    const verified=Boolean(review.is_verified_purchase);
    const date=review.date||formatReviewDate(review.created_at);
    const label=state.demo?"DEMO REVIEW":verified?"VERIFIED PURCHASE":"BUYER REVIEW";
    return '<article class="product-review-card"><div class="product-review-head">'+
      '<div class="product-review-author"><span class="product-review-avatar">'+escapeHTML(initial)+'</span><span><strong>'+escapeHTML(name)+'</strong><small>'+escapeHTML(date)+'</small></span></div>'+
      '<div class="product-review-meta"><span class="product-rating-stars">'+starText(review.rating)+'</span><small class="'+(state.demo?"product-review-demo-label":verified?"product-review-verified-label":"")+'">'+label+'</small></div></div>'+
      (review.title?'<h3>'+escapeHTML(review.title)+'</h3>':"")+
      '<p class="product-review-body">'+escapeHTML(review.body||"")+'</p></article>';
  }).join(""):'<div class="product-review-empty">No reviews yet. Verified buyer reviews will be available when completed purchases can be validated.</div>';
}
function updateSaveButton() {
  const button=$("saveProduct");
  button.textContent=state.saved?"♥ Saved to wishlist":"♡ Save to wishlist";
  button.setAttribute("aria-pressed",String(state.saved));
  button.classList.toggle("is-saved",state.saved);
}
function renderProduct() {
  const p=state.product;
  document.title=p.title+" — Gicomm";
  $("productBreadcrumbCurrent").textContent=p.title;
  $("productType").textContent=p.type_name||"Digital product";
  $("productCategory").textContent=p.category_name||"Digital";
  $("productTitle").textContent=p.title;
  $("productTagline").textContent=p.tagline||"";
  $("productTagline").hidden=!p.tagline;
  $("productSeller").textContent=p.seller_name||"Gicomm creator";
  $("productSellerAvatar").textContent=(p.seller_name||"G").trim().charAt(0).toUpperCase();
  $("productDescription").textContent=p.description||"";
  $("productPrice").textContent=money(p.price,p.currency);
  $("productDemoBadge").hidden=!state.demo;
  $("productPriceNote").textContent=state.demo?"Sample listing price · no payment will be taken":"One-time digital product listing";
  $("productCheckoutNote").textContent=state.demo
    ?"Demo checkout only. This sample listing does not create a real purchase or deliver a file."
    :"Preview only. Real payments, order creation, and file delivery are not active yet.";
  renderRatingSummary(); renderMediaStage(); renderOverview(); renderGalleryGrid(); renderIncludedFiles(); renderSpecs(); renderReviews(); updateSaveButton();
  $("productStatus").hidden=true;
  $("productDetail").hidden=false;
}
function updateTab(tab) {
  const target=tab.dataset.productTab;
  document.querySelectorAll("[data-product-tab]").forEach((button)=>{
    const active=button===tab;
    button.setAttribute("aria-selected",String(active));
    button.tabIndex=active?0:-1;
  });
  document.querySelectorAll("[data-product-panel]").forEach((panel)=>{
    const active=panel.dataset.productPanel===target;
    panel.hidden=!active;
    panel.setAttribute("aria-hidden",String(!active));
  });
  tab.scrollIntoView({
    behavior:window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches?"auto":"smooth",
    block:"nearest",
    inline:"nearest",
  });
}
async function toggleSaved() {
  if(!state.product) return;
  const button=$("saveProduct");
  button.disabled=true;
  try {
    if(state.demo||!state.user) {
      const result=state.saved
        ?removeGuestProduct(state.product.id)
        :saveGuestProduct(state.product.id,{id:state.product.id,title:state.product.title,description:state.product.description,price:state.product.price,currency:state.product.currency,slug:state.product.slug,category_name:state.product.category_name,is_demo:state.demo});
      if(result.error) throw result.error;
      state.guestSaved=result.items.some((item)=>item.id===state.product.id);
    } else if(state.saved) {
      const result=await platform.from("saved_products").delete().eq("user_id",state.user.id).eq("product_id",state.product.id);
      if(result.error) throw result.error;
      state.accountSaved=false;
    } else {
      const result=await platform.from("saved_products").insert({user_id:state.user.id,product_id:state.product.id});
      if(result.error) throw result.error;
      state.accountSaved=true;
    }
    state.saved=state.accountSaved||state.guestSaved;
    updateSaveButton();
    if(state.demo||!state.user) setStatus(state.saved?"Saved on this device for 30 days. Sign in to keep it in your account.":"Removed from this device's wishlist.");
    else $("productStatus").hidden=true;
  } catch(error) { setStatus(error.message||"Wishlist could not be updated.",true); }
  finally { button.disabled=false; }
}
function showLightbox(media) {
  if(!media||media.kind==="video") return;
  const dialog=$("productLightbox");
  $("productLightboxImage").src=media.src;
  $("productLightboxImage").alt=media.label||state.product.title;
  $("productLightboxCaption").textContent=media.label||state.product.title;
  if(!dialog.open) dialog.showModal();
}

document.querySelector(".product-tab-list").addEventListener("click",(event)=>{
  const tab=event.target.closest("[data-product-tab]");
  if(tab) updateTab(tab);
});
document.querySelector(".product-tab-list").addEventListener("keydown",(event)=>{
  if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) return;
  const tabs=[...document.querySelectorAll("[data-product-tab]")],current=tabs.indexOf(document.activeElement);
  if(current<0) return;
  event.preventDefault();
  const next=event.key==="Home"?0:event.key==="End"?tabs.length-1:(current+(event.key==="ArrowRight"?1:-1)+tabs.length)%tabs.length;
  tabs[next].focus(); updateTab(tabs[next]);
});
document.querySelector(".product-market-footer")?.addEventListener("click",(event)=>{
  const link=event.target.closest("[data-product-footer-tab]");
  if(!link) return;
  const tab=[...document.querySelectorAll("[data-product-tab]")].find((item)=>item.dataset.productTab===link.dataset.productFooterTab);
  if(!tab) return;
  event.preventDefault();
  updateTab(tab);
  tab.focus({preventScroll:true});
  document.querySelector(".product-tab-list").scrollIntoView({
    behavior:window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches?"auto":"smooth",
    block:"start",
  });
});
$("productMediaThumbs").addEventListener("click",(event)=>{
  const button=event.target.closest("[data-product-media]");
  if(!button) return;
  state.mediaIndex=Number(button.dataset.productMedia)||0;
  renderMediaStage();
});
$("productMediaThumbs").addEventListener("keydown",(event)=>{
  if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) return;
  const buttons=[...$("productMediaThumbs").querySelectorAll("[data-product-media]")];
  const current=buttons.indexOf(document.activeElement);
  if(current<0||!buttons.length) return;
  event.preventDefault();
  const next=event.key==="Home"?0:event.key==="End"?buttons.length-1:
    (current+(event.key==="ArrowRight"?1:-1)+buttons.length)%buttons.length;
  buttons[next].focus();
  state.mediaIndex=Number(buttons[next].dataset.productMedia)||0;
  renderMediaStage();
});
$("productGalleryGrid").addEventListener("click",(event)=>{
  const button=event.target.closest("[data-product-media]");
  if(!button) return;
  state.mediaIndex=Number(button.dataset.productMedia)||0;
  updateTab($("productTabGallery"));
  renderMediaStage();
  $("productMediaStage").scrollIntoView({behavior:"smooth",block:"center"});
});
$("productMediaStage").addEventListener("click",(event)=>{
  const image=event.target.closest("[data-product-zoom]");
  if(image) showLightbox(state.media[state.mediaIndex]);
});
$("productLightboxClose").addEventListener("click",()=>$("productLightbox").close());
$("productLightbox").addEventListener("click",(event)=>{
  if(event.target===$("productLightbox")) $("productLightbox").close();
});
$("saveProduct").addEventListener("click",toggleSaved);
$("productBuyNow").addEventListener("click",()=>{
  if(!state.product) return;
  commercePreview.openProductPreview({
    ...state.product,
    category_name:state.product.category_name,
    type_name:state.product.type_name,
    cover_url:state.product.cover_url||state.media[0]?.src||"",
    is_demo:state.demo,
    rating:state.demo?state.product.rating:getRatingValue(state.reviews),
    review_count:state.demo?state.product.review_count:state.reviews.length,
    highlights:state.product.highlights,
    included_files:state.product.included_files,
  },{startAtCheckout:true});
});

window.addEventListener("gicomm:currencychange",()=>{if(state.product)renderProduct();});
window.addEventListener("gicomm:currencyrate",()=>{if(state.product)renderProduct();});

try {
  await loadIdentity();
  const demo=getDemoProduct(productId);
  if(demo) loadDemoProductData(demo);
  else {
    if(!productId) throw new Error("This product link is missing an ID.");
    await loadRealProduct(productId);
  }
  await loadWishlistState();
  renderProduct();
  if(!state.demo&&new URLSearchParams(window.location.search).get("checkout")==="1") {
    commercePreview.openProductPreview({
      ...state.product,
      category_name:state.product.category_name,
      type_name:state.product.type_name,
      cover_url:state.product.cover_url||state.media[0]?.src||"",
      is_demo:false,
      rating:getRatingValue(state.reviews),
      review_count:state.reviews.length,
      highlights:state.product.highlights,
      included_files:state.product.included_files,
      gallery:state.media,
    },{startAtCheckout:true});
  }
} catch(error) {
  console.error("Gicomm product page failed to load:",error);
  setStatus(error?.message||"Product details could not be loaded.",true);
}
