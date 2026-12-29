import { platform } from "../core/platform.js";
import { querySupabasePublicCatalog, createSupabasePublicSignedUrl } from "../adapters/supabase-public.js";
import { DEMO_PRODUCTS } from "../components/demo-products.js";
import { FALLBACK_CATEGORIES, canonicalCategorySlug, isServiceCategory } from "../core/category-taxonomy.js";
import { formatPrice } from "../components/currency.js";
import { isDemoUser } from "../components/demo-mode.js";
import { initSitePreferences } from "../components/i18n.js?v=2";

initSitePreferences();
const $=(selector)=>document.querySelector(selector);
const params=new URLSearchParams(window.location.search);
const requestedId=String(params.get("id")||"").trim();
const state={profile:null,user:null,isDemoUser:false,products:[],categories:FALLBACK_CATEGORIES,following:false,followers:0,followingCount:0,totalProducts:0,tab:"overview",loading:true,demo:false};
let toastTimer=0;
const isIndonesian=()=>String(document.documentElement.lang||"").toLowerCase().startsWith("id");
const t=(en,id)=>isIndonesian()?id:en;
function escapeHTML(value){return String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));}
function notify(message){const node=$("#profileToast");node.textContent=message;node.classList.add("is-visible");clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.remove("is-visible"),2400);}
function canonicalId(product){return String(product.seller_id||"");}
function isService(product){const category=state.categories.find(item=>canonicalCategorySlug(item.slug)===canonicalCategorySlug(product.category_slug||product.category_name||""));return product.category_group==="services"||isServiceCategory(category);}
function displayAvatar(profile){
  const image=$("#publicProfileAvatarImage"),initial=$("#publicProfileInitials");
  const path=profile.avatar_url||profile.avatar_path||"";
  if(path.startsWith("http")||path.startsWith("/assets/")||path.startsWith("/api/")){
    image.src=path;image.hidden=false;initial.hidden=true;
  }else{
    image.hidden=true;initial.hidden=false;
    initial.textContent=String(profile.display_name||profile.username||"G").trim().split(/\s+/).slice(0,2).map(p=>p[0]?.toUpperCase()).join("")||"G";
  }
}
async function hydrateProfileAvatar(profile){
  const path=String(profile.avatar_path||"");
  if(!path||profile.is_demo||path.startsWith("http")||path.startsWith("/") )return;
  const result=await createSupabasePublicSignedUrl("profile-avatars",path,900);
  if(result.data?.signedUrl){
    $("#publicProfileAvatarImage").src=result.data.signedUrl;
    $("#publicProfileAvatarImage").hidden=false;
    $("#publicProfileInitials").hidden=true;
  }
}
function renderHeader(){
  const p=state.profile||{};
  $("#publicProfileName").textContent=p.display_name||p.username||t("Gicomm creator","Kreator Gicomm");
  $("#publicProfileUsername").textContent=p.username?"@"+p.username:"";
  $("#publicProfileBio").textContent=p.bio||t("A creator sharing useful digital work on Gicomm.","Kreator yang berbagi karya digital bermanfaat di Gicomm.");
  const website=$("#publicProfileWebsite");
  if(p.website_url&&/^https:\/\//i.test(p.website_url)){website.href=p.website_url;website.textContent=p.website_url.replace(/^https:\/\//i,"");website.hidden=false;}else website.hidden=true;
  displayAvatar(p);
  void hydrateProfileAvatar(p);
  $("#profileFollowers").textContent=state.followers.toLocaleString();
  $("#profileFollowing").textContent=state.followingCount.toLocaleString();
  $("#profileProductCount").textContent=state.totalProducts.toLocaleString();
  const own=Boolean(state.user&&String(state.user.id)===String(p.id));
  const follow=$("#profileFollowButton");
  follow.hidden=own||p.is_demo===true||!p.id;
  follow.textContent=state.following?t("Following","Mengikuti"):t("Follow creator","Ikuti kreator");
  follow.setAttribute("aria-pressed",String(state.following));
  $("#profileEditButton").hidden=!own;
}
function productCard(product){
  const cover=product.cover_url
    ?'<img src="'+escapeHTML(product.cover_url)+'" alt="'+escapeHTML(product.title)+'" loading="lazy" decoding="async">'
    :'<span class="profile-product-placeholder" data-profile-cover="'+escapeHTML(product.id)+'" aria-hidden="true">G</span>';
  const cat=product.category_name||"Digital";
  return '<a class="profile-product-card" href="product.html?id='+encodeURIComponent(product.id)+'">'+
    '<span class="profile-product-image">'+cover+'</span>'+
    '<span class="profile-product-card-copy"><small>'+escapeHTML(cat)+'</small><strong>'+escapeHTML(product.title)+'</strong><span>'+escapeHTML(formatPrice(product.price,product.currency||"IDR"))+'</span></span></a>';
}
const profileCoverQueue=[];
let profileCoverObserver=null;
let activeProfileCoverLoads=0;
const profileCoverProducts=new WeakMap();
function hydrateProfileCovers(products){
  const pending=products.filter(product=>product.cover_path&&!product.cover_url);
  if(!pending.length)return;
  const observe=(node,product)=>{
    if(!node||node.dataset.observed)return;
    node.dataset.observed="true";profileCoverProducts.set(node,product);
    if(profileCoverObserver)profileCoverObserver.observe(node);
    else queueProfileCover(product,node);
  };
  if("IntersectionObserver" in window){
    if(!profileCoverObserver)profileCoverObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting)return;profileCoverObserver.unobserve(entry.target);
        const product=profileCoverProducts.get(entry.target);if(product)queueProfileCover(product,entry.target);
      });
    },{rootMargin:"220px 0px",threshold:.01});
  }
  pending.forEach(product=>{
    const node=[...$("#publicProfileProducts").querySelectorAll("[data-profile-cover]")].find(item=>item.dataset.profileCover===String(product.id));
    observe(node,product);
  });
}
function queueProfileCover(product,node){
  if(product.coverQueued||product.coverLoading||product.coverFailed)return;
  product.coverQueued=true;profileCoverQueue.push({product,node});pumpProfileCovers();
}
function pumpProfileCovers(){
  while(activeProfileCoverLoads<2&&profileCoverQueue.length){
    const item=profileCoverQueue.shift();
    if(!item.node.isConnected){item.product.coverQueued=false;continue;}
    item.product.coverQueued=false;item.product.coverLoading=true;activeProfileCoverLoads++;
    void loadProfileCover(item.product,item.node);
  }
}
async function loadProfileCover(product,node){
  try{
    const result=await createSupabasePublicSignedUrl("product-assets",product.cover_path,900);
    if(result.error||!result.data?.signedUrl)throw result.error||new Error("Cover unavailable.");
    product.cover_url=result.data.signedUrl;
    if(node.isConnected){const image=document.createElement("img");image.src=product.cover_url;image.alt=product.title;image.loading="lazy";image.decoding="async";image.fetchPriority="low";node.replaceWith(image);}
  }catch{product.coverFailed=true;if(node.isConnected)node.textContent="G";}
  finally{product.coverLoading=false;activeProfileCoverLoads=Math.max(0,activeProfileCoverLoads-1);pumpProfileCovers();}
}
function productsForTab(){
  if(state.tab==="products")return state.products.filter(p=>!isService(p));
  if(state.tab==="services")return state.products.filter(isService);
  return state.products;
}
function renderContent(){
  const tab=state.tab;const products=productsForTab();
  $("#publicProfileTabs").querySelectorAll("[data-profile-tab]").forEach(button=>{
    const active=button.dataset.profileTab===tab;button.setAttribute("aria-selected",String(active));button.tabIndex=active?0:-1;
  });
  $("#profileContentHeading").textContent=tab==="overview"?t("A closer look","Sekilas kreator"):tab==="products"?t("Digital products","Produk digital"):t("Digital services","Layanan digital");
  $("#profileContentSubheading").textContent=tab==="overview"?t("The work and services shared by this creator.","Karya dan jasa yang dibagikan kreator ini."):tab==="products"?t("Products published by this creator.","Produk yang diterbitkan kreator ini."):t("Services published by this creator.","Jasa yang diterbitkan kreator ini.");
  const overview=$("#publicProfileOverview"),grid=$("#publicProfileProducts"),empty=$("#publicProfileEmpty");
  if(tab==="overview"){
    overview.hidden=false;grid.hidden=true;
    const recent=state.products.slice(0,3);
    overview.innerHTML=
      '<section class="profile-overview-card"><h3>'+t("About this creator","Tentang kreator ini")+'</h3><p>'+escapeHTML(state.profile?.bio||t("A creator sharing useful digital work on Gicomm.","Kreator yang berbagi karya digital bermanfaat di Gicomm."))+'</p></section>'+
      '<section class="profile-overview-card"><h3>'+t("Featured work","Karya pilihan")+'</h3><div class="profile-overview-featured">'+(recent.length?recent.map(p=>'<button type="button" data-profile-open-product="'+escapeHTML(p.id)+'">'+(p.cover_url?'<img src="'+escapeHTML(p.cover_url)+'" alt="" loading="lazy">':'<img src="/assets/gicomm-butterfly.png" alt="" loading="lazy">')+'<span><strong>'+escapeHTML(p.title)+'</strong><small>'+escapeHTML(formatPrice(p.price,p.currency||"IDR"))+'</small></span></button>').join(""):'<p>'+t("No published work yet.","Belum ada karya yang diterbitkan.")+'</p>')+'</div></section>';
    empty.hidden=true;
  }else{
    overview.hidden=true;grid.hidden=false;
    grid.innerHTML=products.map(productCard).join("");
    hydrateProfileCovers(products);
    empty.hidden=products.length>0;
    empty.textContent=tab==="products"?t("No published products yet.","Belum ada produk yang diterbitkan."):t("No published services yet.","Belum ada jasa yang diterbitkan.");
  }
}
async function getCount(table,column,value){
  const result=await platform.from(table).select(column,{head:true,count:"exact"}).eq(column,value);
  if(result.error)return null;
  return Number(result.count??0);
}
async function loadProfile(){
  const auth=await platform.auth.getUser();
  state.user=auth.data?.user||null;state.isDemoUser=isDemoUser(state.user);
  if(!requestedId&&!state.user){window.location.replace("login.html?next=%2Fprofile.html");return;}
  const profileId=requestedId||String(state.user.id);
  if(profileId==="demo-creator"){
    state.demo=true;
    state.profile={id:"demo-creator",username:"demo-studio",display_name:"Gicomm Demo Studio",bio:t("Sample creator profile used to demonstrate the Gicomm experience.","Profil kreator contoh untuk memperlihatkan pengalaman Gicomm."),is_demo:true};
    state.products=DEMO_PRODUCTS.map(product=>({...product,is_demo:true,seller_id:"demo-creator"}));
    state.totalProducts=state.products.length;state.loading=false;renderHeader();renderContent();return;
  }
  const profile=await platform.getProfile(profileId);
  if(!profile) throw new Error(t("This creator profile could not be found.","Profil kreator ini tidak ditemukan."));
  state.profile=profile;
  if(state.isDemoUser||profile.is_demo===true){
    state.demo=true;
    state.profile={...profile,is_demo:true};
    state.products=DEMO_PRODUCTS.map(product=>({...product,is_demo:true,seller_id:profileId}));
    state.totalProducts=state.products.length;
    state.loading=false;
    renderHeader();renderContent();
    return;
  }
  const categories=await querySupabasePublicCatalog({table:"categories",columns:"id,name,slug,description,is_active",filters:[{column:"is_active",op:"eq",value:true}]});
  state.categories=categories.data?.length?categories.data:FALLBACK_CATEGORIES;
  const productsResult=await querySupabasePublicCatalog({table:"products",columns:"id,seller_id,product_type_id,category_id,title,slug,description,price,currency,status,created_at",filters:[{column:"status",op:"eq",value:"published"},{column:"seller_id",op:"eq",value:profileId}],orders:[{column:"created_at",ascending:false}],count:"exact"});
  const rows=(productsResult.data||[]).slice(0,80);
  state.totalProducts=Number.isFinite(Number(productsResult.count))?Number(productsResult.count):rows.length;
  const ids=rows.map(row=>row.id);
  const [assets,details]=await Promise.all([
    ids.length?querySupabasePublicCatalog({table:"product_assets",columns:"product_id,asset_path,asset_kind,sort_order",filters:[{column:"product_id",op:"in",value:ids},{column:"asset_kind",op:"in",value:["cover","image"]}],orders:[{column:"sort_order",ascending:true}]}):Promise.resolve({data:[],error:null}),
    ids.length?querySupabasePublicCatalog({table:"product_details",columns:"product_id,tagline",filters:[{column:"product_id",op:"in",value:ids}]}):Promise.resolve({data:[],error:null})
  ]);
  const assetMap=new Map();(assets.data||[]).forEach(a=>{if(!assetMap.has(a.product_id))assetMap.set(a.product_id,a.asset_path);});
  const detailMap=new Map((details.data||[]).map(d=>[String(d.product_id),d]));
  state.products=rows.map(row=>{
    const cat=state.categories.find(c=>String(c.id)===String(row.category_id));
    const path=assetMap.get(row.id)||"";
    return {...row,category_name:cat?.name||"Digital",category_slug:canonicalCategorySlug(cat?.slug||""),category_group:cat&&isServiceCategory(cat)?"services":"products",tagline:detailMap.get(String(row.id))?.tagline||"",cover_path:path,cover_url:""};
  });
  const [followers,following]=await Promise.all([
    getCount("profile_follows","followed_id",profileId),
    getCount("profile_follows","follower_id",profileId)
  ]);
  state.followers=followers??0;state.followingCount=following??0;
  if(state.user&&!state.isDemoUser&&String(state.user.id)!==profileId){
    const current=await platform.from("profile_follows").select("followed_id").eq("follower_id",state.user.id).eq("followed_id",profileId).maybeSingle();
    state.following=!current.error&&Boolean(current.data);
  }
  state.loading=false;renderHeader();renderContent();
}
async function toggleFollow(){
  if(!state.user||state.isDemoUser){notify(t("Sign in with your Gicomm account to follow this creator.","Masuk dengan akun Gicomm untuk mengikuti kreator ini."));return;}
  if(String(state.user.id)===String(state.profile?.id))return;
  const following=state.following;
  const result=following
    ?await platform.from("profile_follows").delete().eq("follower_id",state.user.id).eq("followed_id",state.profile.id)
    :await platform.from("profile_follows").insert({followed_id:state.profile.id});
  if(result.error){notify(result.error.message||t("Follow could not be updated.","Follow belum dapat diperbarui."));return;}
  state.following=!following;state.followers=Math.max(0,state.followers+(following?-1:1));renderHeader();
  notify(following?t("You unfollowed this creator.","Anda berhenti mengikuti kreator ini."):t("You are now following this creator.","Anda sekarang mengikuti kreator ini."));
}
async function shareProfile(){
  const url=window.location.href;
  try{if(navigator.share)await navigator.share({title:state.profile?.display_name||"Gicomm creator",url});else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);notify(t("Profile link copied.","Tautan profil disalin."));}else notify(url);}
  catch(error){if(error?.name!=="AbortError")notify(t("Sharing is unavailable.","Fitur berbagi tidak tersedia."));}
}
$("#publicProfileTabs").addEventListener("click",event=>{
  const button=event.target.closest("[data-profile-tab]");if(!button)return;state.tab=button.dataset.profileTab;renderContent();
});
$("#publicProfileTabs").addEventListener("keydown",event=>{
  if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
  const buttons=[...$("#publicProfileTabs").querySelectorAll("[data-profile-tab]")],index=buttons.indexOf(document.activeElement);
  if(index<0)return;event.preventDefault();const next=event.key==="Home"?0:event.key==="End"?buttons.length-1:(index+(event.key==="ArrowRight"?1:-1)+buttons.length)%buttons.length;
  buttons[next].focus();buttons[next].click();
});
$("#profileFollowButton").addEventListener("click",toggleFollow);
$("#profileShareButton").addEventListener("click",shareProfile);
$("#publicProfileOverview").addEventListener("click",event=>{
  const button=event.target.closest("[data-profile-open-product]");if(button)window.location.assign("product.html?id="+encodeURIComponent(button.dataset.profileOpenProduct));
});
loadProfile().catch(error=>{
  console.error("Public profile could not be loaded:",error);
  $("#publicProfileName").textContent=t("Creator profile unavailable","Profil kreator tidak tersedia");
  $("#publicProfileBio").textContent=t("The profile could not be loaded right now.","Profil belum dapat dimuat saat ini.");
  $("#publicProfileEmpty").hidden=false;$("#publicProfileEmpty").textContent=t("Please try again later.","Silakan coba lagi nanti.");
});
