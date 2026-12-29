import { platform } from "../core/platform.js";
import { querySupabasePublicCatalog, createSupabasePublicSignedUrl } from "../adapters/supabase-public.js";
import { DEMO_PRODUCTS } from "../components/demo-products.js";
import { FALLBACK_CATEGORIES, canonicalCategorySlug, isServiceCategory } from "../core/category-taxonomy.js";
import { isDemoUser } from "../components/demo-mode.js";
import { formatPrice } from "../components/currency.js";
import { readGuestWishlist, saveGuestProduct, removeGuestProduct } from "../components/wishlist.js";
import { inspectMarketplaceContent } from "../core/content-safety.js";
import { initSitePreferences } from "../components/i18n.js?v=2";

initSitePreferences();

const $ = (selector) => document.querySelector(selector);
const feed = $("#exploreFeed");
const storyRail = $("#exploreStoryRail");
const dialog = $("#exploreCommentsDialog");
const commentsList = $("#exploreCommentsList");
const toastNode = $("#exploreToast");

const state = {
  user: null,
  isDemoUser: false,
  products: [],
  categories: FALLBACK_CATEGORIES,
  creators: [],
  following: new Set(),
  liked: new Set(),
  saved: new Set(),
  likeCounts: new Map(),
  commentCounts: new Map(),
  mode: "for-you",
  creator: "",
  visibleCount: 8,
  activeCommentProduct: null,
  loading: true,
  error: false,
};
let feedObserver = null;
let coverObserver = null;
let activeCoverLoads = 0;
const coverQueue = [];
const coverByElement = new WeakMap();
let toastTimer = 0;
const isIndonesian = () => (document.documentElement.lang || "").toLowerCase().startsWith("id");
const t = (en,id) => isIndonesian() ? id : en;

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g,(character)=>({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[character]);
}
function initials(value) {
  return String(value || "G").trim().split(/\s+/).filter(Boolean).slice(0,2).map(part=>part[0].toUpperCase()).join("") || "G";
}
function notify(message) {
  toastNode.textContent=String(message||"");
  toastNode.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer=window.setTimeout(()=>toastNode.classList.remove("is-visible"),2400);
}
function categoryFor(product) {
  const slug=canonicalCategorySlug(product.category_slug||product.category_name||"");
  return state.categories.find(category=>canonicalCategorySlug(category.slug)===slug) ||
    FALLBACK_CATEGORIES.find(category=>canonicalCategorySlug(category.slug)===slug) || null;
}
function sellerFor(product) {
  return state.creators.find(creator=>String(creator.id)===String(product.seller_id)) ||
    {id:product.seller_id||"demo-creator",display_name:product.seller_name||"Gicomm Demo Studio",username:"",avatar_path:"",is_demo:product.is_demo===true};
}
function sellerHref(product) {
  return "profile.html?id="+encodeURIComponent(String(product.seller_id||"demo-creator"));
}
function isService(product) {
  return product.category_group==="services" || isServiceCategory(categoryFor(product));
}
function demoProducts() {
  return DEMO_PRODUCTS.map(product=>({
    ...product,
    is_demo:true,
    seller_id:"demo-creator",
    category_name:product.category_name||FALLBACK_CATEGORIES.find(item=>item.slug===product.category_slug)?.name||"Digital",
    category_group:FALLBACK_CATEGORIES.some(item=>item.slug===product.category_slug&&isServiceCategory(item))?"services":"products",
    seller_name:product.seller_name||"Gicomm Demo Studio",
    cover_url:product.cover_url||"",
    cover_path:null,
  }));
}
function visibleProducts() {
  let products=[...state.products];
  if(state.creator) products=products.filter(product=>String(product.seller_id||"demo-creator")===state.creator);
  if(state.mode==="following") products=products.filter(product=>state.following.has(String(product.seller_id||"")));
  if(state.mode==="latest") products.sort((a,b)=>(Date.parse(b.created_at||"")||0)-(Date.parse(a.created_at||"")||0));
  if(state.mode==="for-you") {
    products.sort((a,b)=>{
      const aScore=(Number(a.rating)||0)*1.5+(Number(a.review_count)||0)*.2+(Date.parse(a.created_at||"")||0)/1e13;
      const bScore=(Number(b.rating)||0)*1.5+(Number(b.review_count)||0)*.2+(Date.parse(b.created_at||"")||0)/1e13;
      return bScore-aScore;
    });
  }
  return products;
}
function renderStories() {
  const creators=state.creators.filter(creator=>state.products.some(product=>String(product.seller_id)===String(creator.id)));
  const items=[
    {id:"",name:t("For you","Untukmu"),avatar:"",kind:"all"},
    ...creators.slice(0,18).map(creator=>({id:String(creator.id),name:creator.display_name||creator.username||"Creator",avatar:creator.avatar_url||"",kind:"creator"}))
  ];
  storyRail.innerHTML=items.map(item=>{
    const active=state.creator===item.id;
    const creator=item.kind==="creator";
    const art=item.avatar
      ?'<img src="'+escapeHTML(item.avatar)+'" alt="" loading="lazy" decoding="async">'
      :'<span>'+escapeHTML(creator?initials(item.name):"✦")+'</span>';
    return '<button type="button" class="explore-story" data-explore-story="'+escapeHTML(item.id)+'" aria-pressed="'+String(active)+'">'+
      '<span class="explore-story-ring"><span class="explore-story-avatar">'+art+'</span></span>'+
      '<strong>'+escapeHTML(item.name)+'</strong><small>'+escapeHTML(creator?t("Creator","Kreator"):t("Feed","Feed"))+'</small></button>';
  }).join("");
}
function creatorAvatar(creator) {
  return creator.avatar_url
    ?'<img src="'+escapeHTML(creator.avatar_url)+'" alt="" loading="lazy" decoding="async">'
    :escapeHTML(initials(creator.display_name||creator.username));
}
function productCard(product) {
  const seller=sellerFor(product);
  const category=categoryFor(product);
  const cover=product.cover_url
    ?'<img src="'+escapeHTML(product.cover_url)+'" alt="'+escapeHTML(product.title)+'" loading="lazy" decoding="async">'
    :'<span class="explore-card-placeholder" data-explore-cover-placeholder="true">G</span>';
  const liked=state.liked.has(String(product.id));
  const saved=state.saved.has(String(product.id));
  const likeCount=Number(state.likeCounts.get(String(product.id))||0);
  const commentCount=Number(state.commentCounts.get(String(product.id))||0);
  const description=product.tagline||product.description||"A digital find from an independent Gicomm creator.";
  const rating=Number.isFinite(Number(product.rating))?'<span class="explore-card-rating">★ '+escapeHTML(String(product.rating))+' <small>('+escapeHTML(String(product.review_count||0))+')</small></span>':'';
  const followState=state.following.has(String(seller.id));
  const background=product.cover_url?'style="background-image:url(&quot;'+escapeHTML(product.cover_url)+'&quot;)"':"";
  return '<article class="explore-card" tabindex="0" role="link" data-open-product="'+escapeHTML(product.id)+'" aria-label="'+escapeHTML(t("Open product: ","Buka produk: ")+product.title)+'">'+
    '<div class="explore-card-backdrop" '+background+'></div><div class="explore-card-shade"></div>'+
    '<div class="explore-card-visual"><div class="explore-card-product-cover" data-explore-cover="'+escapeHTML(product.id)+'">'+cover+'</div></div>'+
    '<div class="explore-card-copy">'+
      '<div class="explore-card-creator">'+
        '<span class="explore-card-avatar">'+creatorAvatar(seller)+'</span>'+
        '<span class="explore-card-creator-copy"><a href="'+sellerHref(product)+'" data-explore-profile="'+escapeHTML(seller.id)+'">'+escapeHTML(seller.display_name||seller.username||"Gicomm Creator")+'</a><small>'+escapeHTML(seller.username?"@"+seller.username:t("Independent creator","Kreator independen"))+'</small></span>'+
        (product.is_demo?"":'<button type="button" class="explore-card-follow" data-explore-action="follow" data-seller-id="'+escapeHTML(seller.id)+'" aria-pressed="'+String(followState)+'">'+(followState?t("Following","Mengikuti"):t("Follow","+ Ikuti"))+'</button>')+
      '</div>'+
      (product.is_demo?'<span class="explore-card-demo">DEMO LISTING · SAMPLE DATA</span>':"")+
      '<span class="explore-card-category">'+escapeHTML(category?.name||product.category_name||"Digital")+'</span>'+
      '<h2 data-user-content>'+escapeHTML(product.title)+'</h2>'+
      '<p class="explore-card-description" data-user-content>'+escapeHTML(description)+'</p>'+
      '<div class="explore-card-meta">'+rating+'<span>'+commentCount+' '+t("comments","komentar")+'</span></div>'+
      '<div class="explore-card-price">'+escapeHTML(formatPrice(product.price,product.currency||"IDR"))+' <small>'+escapeHTML(t("one-time listing price","harga produk"))+'</small></div>'+
      '<div class="explore-card-actions">'+
        '<button type="button" class="explore-card-action" data-explore-action="like" data-product-id="'+escapeHTML(product.id)+'" aria-pressed="'+String(liked)+'"><svg viewBox="0 0 24 24"><path d="M20.8 8.8c0 5.2-8.8 10.2-8.8 10.2S3.2 14 3.2 8.8A4.5 4.5 0 0 1 12 6.4a4.5 4.5 0 0 1 8.8 2.4Z"/></svg><span>'+likeCount+'</span> '+t("Like","Suka")+'</button>'+
        '<button type="button" class="explore-card-action" data-explore-action="comment" data-product-id="'+escapeHTML(product.id)+'"><svg viewBox="0 0 24 24"><path d="M4 5h16v12H9l-5 4z"/><path d="M8 10h8M8 13h5"/></svg><span>'+commentCount+'</span> '+t("Comment","Komentar")+'</button>'+
        '<button type="button" class="explore-card-action" data-explore-action="share" data-product-id="'+escapeHTML(product.id)+'"><svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.7 6.8-4.1m-6.8 9.7 6.8 4.1"/></svg> '+t("Share","Bagikan")+'</button>'+
        '<button type="button" class="explore-card-action" data-explore-action="wishlist" data-product-id="'+escapeHTML(product.id)+'" aria-pressed="'+String(saved)+'"><svg viewBox="0 0 24 24"><path d="M20.8 8.8c0 5.2-8.8 10.2-8.8 10.2S3.2 14 3.2 8.8A4.5 4.5 0 0 1 12 6.4a4.5 4.5 0 0 1 8.8 2.4Z"/></svg> '+t(saved?"Saved":"Wishlist",saved?"Tersimpan":"Wishlist")+'</button>'+
      '</div>'+
      '<span class="explore-card-open-hint">'+t("Tap the card to open the full product page ↗","Sentuh kartu untuk membuka detail produk ↗")+'</span>'+
    '</div></article>';
}
function renderFeed() {
  const products=visibleProducts();
  const visible=products.slice(0,state.visibleCount);
  feed.setAttribute("aria-busy",String(state.loading));
  $("#exploreFeedCount").textContent=state.loading?t("Finding creators…","Mencari kreator…"):products.length+" "+t("discoveries","temuan");
  if(state.loading&&!visible.length) {
    feed.innerHTML=Array.from({length:2},()=>'<div class="explore-loading">'+t("Preparing your discovery feed…","Menyiapkan feed eksplorasi…")+'</div>').join("");
  } else if(!visible.length) {
    const message=state.mode==="following"
      ?t("No followed creators yet. Open a creator profile from a discovery card and follow their work.","Belum ada kreator yang diikuti. Buka profil kreator dari kartu eksplorasi dan ikuti karyanya.")
      :t("No discoveries are available yet. Please check back when more creators publish their work.","Belum ada temuan. Coba lagi saat lebih banyak kreator menerbitkan karya.");
    feed.innerHTML='<div class="explore-empty">'+escapeHTML(message)+'</div>';
  } else {
    feed.innerHTML=visible.map(productCard).join("");
  }
  $("#exploreLoadMore").hidden=visible.length>=products.length||state.loading;
  $("#exploreFeedEnd").hidden=state.loading||!products.length||visible.length<products.length;
  $("#exploreFeedTabs").querySelectorAll("[data-explore-mode]").forEach(button=>{
    const selected=button.dataset.exploreMode===state.mode;
    button.setAttribute("aria-selected",String(selected));
    button.tabIndex=selected?0:-1;
  });
  observeVisibleCovers(visible);
}
function observeVisibleCovers(products) {
  if(!("IntersectionObserver" in window)) {
    products.filter(p=>p.cover_path&&!p.cover_url&&!p.coverFailed).slice(0,2).forEach(product=>{
      const node=[...feed.querySelectorAll("[data-explore-cover]")].find(item=>item.dataset.exploreCover===String(product.id));
      if(node)queueCover(product,node);
    });
    return;
  }
  if(!coverObserver) coverObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      coverObserver.unobserve(entry.target);
      const product=coverByElement.get(entry.target);
      if(product)queueCover(product,entry.target);
    });
  },{rootMargin:"220px 0px",threshold:.01});
  products.forEach(product=>{
    if(!product.cover_path||product.cover_url||product.coverFailed)return;
    const node=[...feed.querySelectorAll("[data-explore-cover]")].find(item=>item.dataset.exploreCover===String(product.id));
    if(!node||node.dataset.observed)return;
    node.dataset.observed="true";coverByElement.set(node,product);coverObserver.observe(node);
  });
}
function queueCover(product,node) {
  if(product.coverLoading||product.coverQueued||product.cover_url||product.coverFailed)return;
  product.coverQueued=true;coverQueue.push({product,node});pumpCovers();
}
function pumpCovers() {
  while(activeCoverLoads<2&&coverQueue.length) {
    const item=coverQueue.shift();
    if(!item.node?.isConnected||item.product.coverFailed||item.product.cover_url){item.product.coverQueued=false;continue;}
    item.product.coverQueued=false;item.product.coverLoading=true;activeCoverLoads++;
    void loadCover(item.product,item.node);
  }
}
async function loadCover(product,node) {
  try {
    const result=await createSupabasePublicSignedUrl("product-assets",product.cover_path,900);
    if(result.error)throw result.error;
    const url=result.data?.signedUrl||"";
    if(!url)throw new Error("Cover URL unavailable.");
    product.cover_url=url;
    const image=document.createElement("img");image.src=url;image.alt=product.title;image.loading="lazy";image.decoding="async";image.fetchPriority="low";
    const active=[...feed.querySelectorAll("[data-explore-cover]")].find(item=>item.dataset.exploreCover===String(product.id));
    if(active?.isConnected){active.replaceChildren(image);active.closest(".explore-card")?.querySelector(".explore-card-backdrop")?.style.setProperty("background-image",'url("'+url.replace(/["\\]/g,"")+'")');}
  }catch{
    product.coverFailed=true;
    const active=[...feed.querySelectorAll("[data-explore-cover]")].find(item=>item.dataset.exploreCover===String(product.id));
    if(active)active.textContent="G";
  }finally{
    product.coverLoading=false;product.coverQueued=false;activeCoverLoads=Math.max(0,activeCoverLoads-1);pumpCovers();
  }
}
async function loadSocialState() {
  if(state.user&&!state.isDemoUser) {
    const [follows,likes,saved]=await Promise.all([
      platform.from("profile_follows").select("followed_id").eq("follower_id",state.user.id),
      platform.from("product_likes").select("product_id").eq("user_id",state.user.id).in("product_id",state.products.filter(p=>!p.is_demo).map(p=>p.id).slice(0,80)),
      platform.from("saved_products").select("product_id").eq("user_id",state.user.id),
    ]);
    if(!follows.error)state.following=new Set((follows.data||[]).map(row=>String(row.followed_id)));
    if(!likes.error)state.liked=new Set((likes.data||[]).map(row=>String(row.product_id)).filter(id=>rowProductExists(id)));
    if(!saved.error)state.saved=new Set([...(saved.data||[]).map(row=>String(row.product_id)),...readGuestWishlist().items.map(item=>String(item.id))]);
  } else {
    state.saved=new Set(readGuestWishlist().items.map(item=>String(item.id)));
  }
  const liveIds=state.products.filter(p=>!p.is_demo).map(p=>p.id).slice(0,80);
  if(liveIds.length) {
    const [likes,comments]=await Promise.all([
      platform.from("product_likes").select("product_id").in("product_id",liveIds),
      platform.from("product_comments").select("product_id").eq("status","published").in("product_id",liveIds),
    ]);
    if(!likes.error)(likes.data||[]).forEach(row=>state.likeCounts.set(String(row.product_id),(state.likeCounts.get(String(row.product_id))||0)+1));
    if(!comments.error)(comments.data||[]).forEach(row=>state.commentCounts.set(String(row.product_id),(state.commentCounts.get(String(row.product_id))||0)+1));
  }
}
function rowProductExists(id){return state.products.some(product=>!product.is_demo&&String(product.id)===String(id));}
async function loadCatalog() {
  state.loading=true;renderFeed();
  try {
    const [productsResult,categoriesResult]=await Promise.all([
      querySupabasePublicCatalog({table:"products",columns:"id,seller_id,product_type_id,category_id,title,slug,description,price,currency,status,created_at",filters:[{column:"status",op:"eq",value:"published"}],orders:[{column:"created_at",ascending:false}]}),
      querySupabasePublicCatalog({table:"categories",columns:"id,name,slug,description,is_active",filters:[{column:"is_active",op:"eq",value:true}],orders:[{column:"name",ascending:true}]})
    ]);
    if(productsResult.error)throw productsResult.error;
    state.categories=Array.isArray(categoriesResult.data)&&categoriesResult.data.length?categoriesResult.data:FALLBACK_CATEGORIES;
    const rows=Array.isArray(productsResult.data)?productsResult.data.slice(0,80):[];
    if(!rows.length) {
      state.products=demoProducts();state.isDemoSource=true;
      state.creators=[{id:"demo-creator",display_name:"Gicomm Demo Studio",username:"demo-studio",avatar_url:"",is_demo:true}];
      state.saved=new Set(readGuestWishlist().items.map(item=>String(item.id)));
      state.loading=false;renderStories();renderFeed();return;
    }
    const ids=rows.map(row=>row.id),sellerIds=[...new Set(rows.map(row=>row.seller_id).filter(Boolean))];
    const [assets,profiles,reviews,details]=await Promise.all([
      querySupabasePublicCatalog({table:"product_assets",columns:"product_id,asset_path,asset_kind,sort_order",filters:[{column:"product_id",op:"in",value:ids},{column:"asset_kind",op:"in",value:["cover","image"]}],orders:[{column:"sort_order",ascending:true}]}),
      sellerIds.length?querySupabasePublicCatalog({table:"profiles",columns:"id,username,display_name,avatar_path,bio,website_url",filters:[{column:"id",op:"in",value:sellerIds}]}):Promise.resolve({data:[],error:null}),
      querySupabasePublicCatalog({table:"reviews",columns:"product_id,rating,status",filters:[{column:"product_id",op:"in",value:ids}]}),
      querySupabasePublicCatalog({table:"product_details",columns:"product_id,tagline",filters:[{column:"product_id",op:"in",value:ids}]}),
    ]);
    const profileMap=new Map((profiles.data||[]).map(profile=>[String(profile.id),profile]));
    const creatorProfileIds=sellerIds.slice(0,12);
    for(let creatorIndex=0;creatorIndex<creatorProfileIds.length;creatorIndex+=4){
      const creatorBatch=creatorProfileIds.slice(creatorIndex,creatorIndex+4);
      const resolvedProfiles=await Promise.all(creatorBatch.map(async id=>{
        try{return await platform.getProfile(String(id));}catch{return null;}
      }));
      resolvedProfiles.filter(Boolean).forEach(profile=>profileMap.set(String(profile.id),profile));
    }
    const assetMap=new Map();
    (assets.data||[]).forEach(asset=>{if(!assetMap.has(asset.product_id))assetMap.set(asset.product_id,asset.asset_path);});
    const detailMap=new Map((details.data||[]).map(detail=>[String(detail.product_id),detail]));
    const reviewStats=new Map();
    (reviews.data||[]).filter(review=>review.status==="published").forEach(review=>{
      const stat=reviewStats.get(String(review.product_id))||{sum:0,count:0};
      stat.sum+=Number(review.rating)||0;stat.count++;reviewStats.set(String(review.product_id),stat);
    });
    state.creators=sellerIds.map(id=>{
      const profile=profileMap.get(String(id))||{};
      return {id:String(id),...profile,display_name:profile.display_name||profile.username||"Gicomm Creator",avatar_url:/^(https?:\/\/|\/assets\/|\/api\/)/i.test(String(profile.avatar_path||""))?profile.avatar_path:"",is_demo:false};
    });
    state.products=rows.map(row=>{
      const category=state.categories.find(item=>String(item.id)===String(row.category_id));
      const stat=reviewStats.get(String(row.id))||{sum:0,count:0};
      const profile=profileMap.get(String(row.seller_id))||{};
      return {...row,category_slug:canonicalCategorySlug(category?.slug||""),category_name:category?.name||"Digital",
        category_group:category&&isServiceCategory(category)?"services":"products",
        seller_name:profile.display_name||profile.username||"Gicomm Creator",
        tagline:detailMap.get(String(row.id))?.tagline||"",
        cover_path:assetMap.get(row.id)||null,cover_url:"",rating:stat.count?Math.round((stat.sum/stat.count)*10)/10:null,review_count:stat.count,is_demo:false};
    });
    state.loading=false;
    renderStories();await loadSocialState();renderFeed();
  }catch(error) {
    console.error("Explore catalog unavailable:",error);
    state.error=true;state.products=demoProducts();state.isDemoSource=true;
    state.creators=[{id:"demo-creator",display_name:"Gicomm Demo Studio",username:"demo-studio",avatar_url:"",is_demo:true}];
    state.saved=new Set(readGuestWishlist().items.map(item=>String(item.id)));
    state.loading=false;renderStories();renderFeed();
    notify(t("Showing clearly labeled sample discoveries.","Menampilkan rekomendasi contoh dengan label demo."));
  }
}
function updateTabs() {
  $("#exploreFeedTabs").querySelectorAll("[data-explore-mode]").forEach(button=>{
    const active=button.dataset.exploreMode===state.mode;button.setAttribute("aria-selected",String(active));button.tabIndex=active?0:-1;
  });
}
function openProduct(productId) { window.location.assign("product.html?id="+encodeURIComponent(String(productId))); }
function productById(id){return state.products.find(product=>String(product.id)===String(id))||null;}
async function toggleLike(product) {
  if(product.is_demo){notify(t("Demo products do not record real likes.","Produk demo tidak mencatat likes sungguhan."));return;}
  if(!state.user||state.isDemoUser){notify(t("Sign in with your Gicomm account to like this work.","Masuk dengan akun Gicomm untuk menyukai karya ini."));return;}
  const id=String(product.id),wasLiked=state.liked.has(id);
  const result=wasLiked
    ?await platform.from("product_likes").delete().eq("user_id",state.user.id).eq("product_id",id)
    :await platform.from("product_likes").insert({product_id:id});
  if(result.error){notify(result.error.message||t("Like could not be saved.","Like belum dapat disimpan."));return;}
  if(wasLiked){state.liked.delete(id);state.likeCounts.set(id,Math.max(0,(state.likeCounts.get(id)||0)-1));}
  else{state.liked.add(id);state.likeCounts.set(id,(state.likeCounts.get(id)||0)+1);}
  renderFeed();
}
async function toggleWishlist(product) {
  const id=String(product.id),wasSaved=state.saved.has(id);
  if(product.is_demo||!state.user||state.isDemoUser) {
    const result=wasSaved?removeGuestProduct(id):saveGuestProduct(id,{...product,is_demo:product.is_demo===true});
    if(result.error){notify(result.error.message);return;}
    if(wasSaved)state.saved.delete(id);else state.saved.add(id);
    notify(wasSaved?t("Removed from wishlist.","Dihapus dari wishlist."):t("Saved to this browser’s wishlist.","Disimpan di wishlist browser ini."));
    renderFeed();return;
  }
  const result=wasSaved
    ?await platform.from("saved_products").delete().eq("user_id",state.user.id).eq("product_id",id)
    :await platform.from("saved_products").insert({user_id:state.user.id,product_id:id});
  if(result.error){notify(result.error.message||t("Wishlist could not be updated.","Wishlist belum dapat diperbarui."));return;}
  if(wasSaved)state.saved.delete(id);else state.saved.add(id);
  notify(wasSaved?t("Removed from wishlist.","Dihapus dari wishlist."):t("Saved to wishlist.","Disimpan ke wishlist."));
  renderFeed();
}
async function toggleFollow(sellerId) {
  if(!state.user||state.isDemoUser){notify(t("Sign in to follow creators.","Masuk untuk mengikuti kreator."));return;}
  const id=String(sellerId),following=state.following.has(id);
  const result=following
    ?await platform.from("profile_follows").delete().eq("follower_id",state.user.id).eq("followed_id",id)
    :await platform.from("profile_follows").insert({followed_id:id});
  if(result.error){notify(result.error.message||t("Follow could not be updated.","Follow belum dapat diperbarui."));return;}
  if(following)state.following.delete(id);else state.following.add(id);
  renderStories();renderFeed();
}
async function shareProduct(product) {
  const url=new URL("product.html?id="+encodeURIComponent(String(product.id)),window.location.href).toString();
  const shareData={title:product.title,text:product.tagline||product.description||"Discover this digital product on Gicomm.",url};
  try {
    if(navigator.share)await navigator.share(shareData);
    else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);notify(t("Product link copied.","Tautan produk disalin."));}
    else notify(url);
  }catch(error){if(error?.name!=="AbortError")notify(t("Sharing is unavailable on this browser.","Fitur berbagi tidak tersedia di browser ini."));}
}
async function openComments(product) {
  state.activeCommentProduct=product;
  $("#exploreCommentsTitle").textContent=t("Comments","Komentar");
  $("#exploreCommentsSubtitle").textContent=product.title;
  commentsList.innerHTML='<p class="explore-empty">'+t("Loading conversation…","Memuat percakapan…")+'</p>';
  if(typeof dialog.showModal==="function")dialog.showModal();else dialog.setAttribute("open","");
  if(product.is_demo){commentsList.innerHTML='<p class="explore-comment-note">'+t("Demo listing: sample comments are not enabled.","Listing demo: komentar contoh belum diaktifkan.")+'</p>';return;}
  const result=await platform.from("product_comments").select("id,product_id,user_id,body,status,created_at").eq("product_id",String(product.id)).order("created_at",{ascending:false});
  if(result.error){commentsList.innerHTML='<p class="explore-empty">'+escapeHTML(result.error.message)+'</p>';return;}
  const rows=result.data||[];
  commentsList.innerHTML=rows.length?rows.map(row=>
    '<article class="explore-comment"><strong>'+escapeHTML(row.user_id===state.user?.id?t("You","Anda"):t("Gicomm member","Anggota Gicomm"))+'</strong>'+
    '<p>'+escapeHTML(row.body)+'</p><small>'+escapeHTML(new Date(row.created_at).toLocaleDateString(isIndonesian()?"id-ID":"en-US"))+
    (row.status==="pending"?' · <span class="explore-comment-pending">'+t("Pending review","Menunggu moderasi")+'</span>':"")+'</small></article>'
  ).join(""):'<p class="explore-empty">'+t("Be the first to leave a thoughtful comment.","Jadilah yang pertama memberi komentar yang bermanfaat.")+'</p>';
}
feed.addEventListener("click",async event=>{
  const action=event.target.closest("[data-explore-action]");
  if(action){
    event.preventDefault();event.stopPropagation();
    const product=productById(action.dataset.productId);
    if(action.dataset.exploreAction==="like")await toggleLike(product);
    if(action.dataset.exploreAction==="wishlist")await toggleWishlist(product);
    if(action.dataset.exploreAction==="share")await shareProduct(product);
    if(action.dataset.exploreAction==="comment")await openComments(product);
    if(action.dataset.exploreAction==="follow")await toggleFollow(action.dataset.sellerId);
    return;
  }
  const profile=event.target.closest("[data-explore-profile]");
  if(profile){event.stopPropagation();return;}
  const card=event.target.closest("[data-open-product]");
  if(card)openProduct(card.dataset.openProduct);
});
feed.addEventListener("keydown",event=>{
  if(!["Enter"," "].includes(event.key)||event.target.closest("a,button"))return;
  const card=event.target.closest("[data-open-product]");
  if(!card)return;event.preventDefault();openProduct(card.dataset.openProduct);
});
storyRail.addEventListener("click",event=>{
  const story=event.target.closest("[data-explore-story]");
  if(!story)return;
  state.creator=story.dataset.exploreStory||"";
  renderStories();renderFeed();
});
$("#exploreFeedTabs").addEventListener("click",event=>{
  const button=event.target.closest("[data-explore-mode]");
  if(!button)return;
  state.mode=button.dataset.exploreMode;state.visibleCount=8;
  state.creator="";renderStories();updateTabs();renderFeed();
});
$("#exploreFeedTabs").addEventListener("keydown",event=>{
  if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
  const buttons=[...$("#exploreFeedTabs").querySelectorAll("[data-explore-mode]")],index=buttons.indexOf(document.activeElement);
  if(index<0)return;event.preventDefault();
  const next=event.key==="Home"?0:event.key==="End"?buttons.length-1:(index+(event.key==="ArrowRight"?1:-1)+buttons.length)%buttons.length;
  buttons[next].focus();buttons[next].click();
});
$("#exploreLoadMore").addEventListener("click",()=>{state.visibleCount+=6;renderFeed();});
if("IntersectionObserver" in window){
  feedObserver=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)&&!$("#exploreLoadMore").hidden&&!state.loading){state.visibleCount+=6;renderFeed();}
  },{rootMargin:"350px 0px",threshold:.01});
  feedObserver.observe($("#exploreFeedSentinel"));
}
$("#exploreCommentsClose").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",event=>{if(event.target===dialog)dialog.close();});
$("#exploreCommentForm").addEventListener("submit",async event=>{
  event.preventDefault();const product=state.activeCommentProduct,body=$("#exploreCommentInput").value.trim();
  if(!product||product.is_demo){notify(t("Comments are not enabled for demo listings.","Komentar tidak tersedia untuk listing demo."));return;}
  if(!state.user||state.isDemoUser){notify(t("Sign in to comment.","Masuk untuk berkomentar."));return;}
  if(body.length<2||body.length>1500||!inspectMarketplaceContent({title:"Product comment",body}).safe){notify(t("Please revise this comment before sending.","Silakan periksa komentar sebelum dikirim."));return;}
  const button=$("#exploreCommentSubmit");button.disabled=true;
  const result=await platform.from("product_comments").insert({product_id:product.id,body});
  button.disabled=false;
  if(result.error){notify(result.error.message||t("Comment could not be sent.","Komentar belum dapat dikirim."));return;}
  $("#exploreCommentInput").value="";
  notify(t("Comment sent for review.","Komentar dikirim untuk moderasi."));
  await openComments(product);
});
$("#exploreLoadMore").hidden=true;
void (async()=>{
  const auth=await platform.auth.getUser();
  state.user=auth.data?.user||null;state.isDemoUser=isDemoUser(state.user);
  await loadCatalog();
  renderStories();renderFeed();updateTabs();
})();
