import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const URL_BASE=(Deno.env.get("SUPABASE_URL")||"").replace(/\/$/,"");
const parse=(n:string)=>{try{return JSON.parse(Deno.env.get(n)||"{}")}catch{return{}}};
const PUB=parse("SUPABASE_PUBLISHABLE_KEYS").default||Deno.env.get("SUPABASE_ANON_KEY")||"";
const SECRET=parse("SUPABASE_SECRET_KEYS").default||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"";
class E extends Error{constructor(public status:number,public code:string,message:string){super(message)}}
const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,PATCH,DELETE,OPTIONS",
  "access-control-allow-headers": "authorization, apikey, content-type, accept, x-gicomm-view-mode",
  "access-control-expose-headers": "content-range, content-length",
  "access-control-max-age": "86400",
};
const out=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{...CORS_HEADERS,"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
const token=(r:Request)=>(r.headers.get("authorization")||"").replace(/^Bearer\s+/i,"");
function headers(service=false,t=""){const h:Record<string,string>={apikey:service?SECRET:PUB,accept:"application/json"};if(service&&SECRET.startsWith("eyJ"))h.authorization="Bearer "+SECRET;else if(t)h.authorization="Bearer "+t;return h}
async function req(path:string,init:RequestInit={},service=false,t=""){const h=new Headers(headers(service,t));new Headers(init.headers||{}).forEach((v,k)=>h.set(k,v));const r=await fetch(URL_BASE+path,{...init,headers:h,cache:"no-store"});const d=r.status===204?null:await r.json().catch(()=>null);if(!r.ok)throw new E(r.status,d?.code||"SUPABASE_ERROR",String(d?.message||d?.details||"Supabase request failed."));return{r,d}}
async function body(r:Request){const s=await r.text();if(s.length>1_000_000)throw new E(413,"BODY_TOO_LARGE","Permintaan terlalu besar.");if(!s.trim())return{};try{return JSON.parse(s)}catch{throw new E(400,"INVALID_JSON","JSON tidak valid.")}}
async function userFor(t:string){if(!t)return null;try{const x=await req("/auth/v1/user",{},false,t);return x.d?.id?x.d:null}catch{return null}}
const specs:Record<string,any>={
 products:{t:"products",f:["id","seller_id","product_type_id","category_id","title","slug","description","price","currency","status","moderation_note","created_at","updated_at"],s:["moderation_note"]},
 categories:{t:"categories",f:["id","name","slug","description","is_active","created_at","updated_at"],s:["updated_at"]},
 product_types:{t:"product_types",f:["id","name","slug","description","is_active","created_at","updated_at"],s:["updated_at"]},
 product_type_categories:{t:"product_type_categories",f:["product_type_id","category_id","created_at"]},
 product_details:{t:"product_details",f:["product_id","tagline","highlights_json","included_files_json","requirements_json","compatibility_json","languages_json","license_type","version_label","update_policy","support_policy","created_at","updated_at"],m:{highlights_json:"highlights",included_files_json:"included_files",requirements_json:"requirements",compatibility_json:"compatibility",languages_json:"languages"}},
 profiles:{t:"profiles",f:["id","username","display_name","avatar_path","bio","website_url","created_at","updated_at","last_sign_in_at"],s:["last_sign_in_at"]},
 saved_products:{t:"saved_products",f:["user_id","product_id","created_at"]},
 product_assets:{t:"product_assets",f:["id","product_id","asset_path","asset_kind","alt_text","sort_order","created_at"]},
 product_files:{t:"product_files",f:["id","product_id","object_path","file_name","mime_type","size_bytes","version","is_primary","created_at"]},
 product_revisions:{t:"product_revisions",f:["id","product_id","seller_id","proposed_product_type_id","proposed_category_id","proposed_title","proposed_slug","proposed_description","proposed_price","proposed_currency","seller_note","status","review_note","reviewed_by","reviewed_at","created_at","updated_at"]},
 campaign_banners:{t:"campaign_banners",f:["id","type","image_url","alt_text","target_href","is_active","sort_order","created_at","updated_at"]},
 profile_follows:{t:"profile_follows",f:["follower_id","followed_id","created_at"]},
 product_likes:{t:"product_likes",f:["user_id","product_id","created_at"]},
 product_comments:{t:"product_comments",f:["id","product_id","user_id","body","status","created_at","updated_at"]},
 product_reviews:{t:"reviews",f:["id","product_id","order_item_id","reviewer_id","rating","title","body","status","created_at","updated_at","is_verified_purchase"],m:{reviewer_id:"buyer_id"},s:["is_verified_purchase"]},
};
const mapCol=(s:any,c:string)=>s.m?.[c]||c;
function selectCols(s:any,cols:string){if(!cols||cols==="*")return"*";const a=cols.split(",").map(x=>x.trim());for(const c of a)if(!s.f.includes(c))throw new E(400,"INVALID_COLUMN","Kolom tidak dikenal: "+c);const real=a.filter(c=>!(s.s||[]).includes(c)).map(c=>mapCol(s,c));if(a.includes("is_verified_purchase")&&s.t==="reviews"&&!real.includes("order_item_id"))real.push("order_item_id");return real.join(",")||"id"}
function mappedOut(s:any,row:any){const o={...row};for(const [a,b] of Object.entries(s.m||{})){if(b in o){o[a]=a.endsWith("_json")?JSON.stringify(o[b]??[]):o[b];delete o[b]}}for(const c of s.s||[])o[c]=c==="is_verified_purchase"?Boolean(row.order_item_id):c==="updated_at"?o.created_at||null:null;return o}
function mappedIn(s:any,row:any){if(!row||typeof row!=="object"||Array.isArray(row))throw new E(400,"INVALID_RECORD","Data tidak valid.");const o:any={};for(const[k,v]of Object.entries(row)){if(!s.f.includes(k))throw new E(400,"INVALID_COLUMN","Kolom tidak dikenal: "+k);if((s.s||[]).includes(k))continue;const x=mapCol(s,k);o[x]=s.t==="product_details"&&k.endsWith("_json")&&typeof v==="string"?safeJson(v,[]):v}return o}
const safeJson=(v:any,f:any)=>{try{return typeof v==="string"?JSON.parse(v):v??f}catch{return f}};
function parseCount(h:string|null){if(!h||!h.includes("/"))return null;const n=Number(h.split("/")[1]);return Number.isFinite(n)?n:null}
function filterVal(v:any){if(typeof v==="string"&&v.length<=180&&!/[\r\n]/.test(v)||typeof v==="number"||typeof v==="boolean")return String(v);throw new E(400,"INVALID_FILTER","Nilai filter tidak valid.")}
async function dataQuery(t:string,u:any,table:string,b:any){const s=specs[table];if(!s)throw new E(404,"RESOURCE_NOT_FOUND","Resource marketplace tidak ditemukan.");const action=String(b.action||"select");if(!["select","insert","update","delete"].includes(action))throw new E(400,"INVALID_ACTION","Operasi data tidak dikenal.");const p=new URLSearchParams({select:selectCols(s,b.columns||"*"),limit:b.head?"1":"500"});const fs=Array.isArray(b.filters)?b.filters:[];if(fs.length>20)throw new E(400,"INVALID_FILTER","Terlalu banyak filter.");for(const f of fs){if(!f||!s.f.includes(String(f.column)))throw new E(400,"INVALID_FILTER","Kolom filter tidak dikenal.");const c=mapCol(s,String(f.column));if(f.op==="eq")p.set(c,"eq."+filterVal(f.value));else if(f.op==="in"&&Array.isArray(f.value)&&f.value.length<=200)p.set(c,"in.("+f.value.map((v:any)=>'"'+filterVal(v).replace(/"/g,'\\"')+'"').join(",")+")");else throw new E(400,"INVALID_FILTER","Operator filter tidak didukung.");}if(Array.isArray(b.orders)){const os=b.orders.slice(0,3).map((x:any)=>{if(!s.f.includes(String(x.column)))throw new E(400,"INVALID_ORDER","Kolom pengurutan tidak dikenal.");return mapCol(s,String(x.column))+"."+(x.ascending===false?"desc":"asc")});if(os.length)p.set("order",os.join(","))}
if(action==="select"){const h:any={};if(b.count)h.prefer="count="+(b.count===true?"exact":String(b.count));const x=await req("/rest/v1/"+s.t+"?"+p.toString(),{method:b.head?"HEAD":"GET",headers:h},false,t);if(b.head)return{data:null,count:parseCount(x.r.headers.get("content-range"))};const rows=(x.d||[]).map((v:any)=>mappedOut(s,v));let result:any=rows;if(b.single==="single"){if(rows.length!==1)throw new E(406,"NOT_SINGLE","Data tidak ditemukan atau hasil tidak tunggal.");result=rows[0]}else if(b.single==="maybe"){if(rows.length>1)throw new E(406,"NOT_SINGLE","Hasil tidak tunggal.");result=rows[0]||null}return{data:result,count:parseCount(x.r.headers.get("content-range"))??rows.length}}
if(!u?.id)throw new E(401,"AUTH_REQUIRED","Silakan masuk terlebih dahulu.");if(action==="insert"){const row=mappedIn(s,b.payload);if(table==="saved_products")row.user_id=u.id;if(table==="profile_follows")row.follower_id=u.id;if(table==="product_likes"||table==="product_comments")row.user_id=u.id;if(table==="product_revisions")row.seller_id=u.id;
 if(table==="product_reviews"){
   row.buyer_id=u.id;row.status="pending";
   const productId=String(row.product_id||"");
   if(!UUID_RE.test(productId))throw new E(400,"INVALID_PRODUCT","Produk untuk ulasan tidak valid.");
   const purchase=await req("/rest/v1/order_items?product_id=eq."+productId+"&fulfillment_status=eq.available&select=id,orders!inner(buyer_id,status,created_at)&orders.buyer_id=eq."+u.id+"&orders.status=in.(paid,completed)&order=created_at.desc&limit=1",{},false,t);
   if(!purchase.d?.[0]?.id)throw new E(403,"VERIFIED_PURCHASE_REQUIRED","Ulasan hanya dapat dikirim setelah pembelian terverifikasi dan file tersedia.");
   row.order_item_id=purchase.d[0].id;
   delete row.is_verified_purchase;
 }const x=await req("/rest/v1/"+s.t,{method:"POST",headers:{"content-type":"application/json",prefer:b.returning?"return=representation":"return=minimal"},body:JSON.stringify(row)},false,t);return{data:b.returning?(x.d||[]).map((r:any)=>mappedOut(s,r)):null,count:b.returning?(x.d||[]).length:1}}
const row=action==="update"?mappedIn(s,b.payload):null;const x=await req("/rest/v1/"+s.t+"?"+p.toString(),{method:action==="update"?"PATCH":"DELETE",headers:{...(row?{"content-type":"application/json"}:{}),prefer:b.returning?"return=representation":"return=minimal"},body:row?JSON.stringify(row):undefined},false,t);return{data:b.returning?(x.d||[]).map((r:any)=>mappedOut(s,r)):null,count:Array.isArray(x.d)?x.d.length:null}}
async function meta(keys:string[]){const p=new URLSearchParams({select:"key,value",key:"in.("+keys.map(k=>'"'+k+'"').join(",")+")"});const x=await req("/rest/v1/app_meta?"+p.toString(),{},true);return Object.fromEntries((x.d||[]).map((r:any)=>[r.key,r.value]))}
async function settings(){const m=await meta(["marketplace_buyer_registration_enabled","marketplace_seller_applications_enabled","marketplace_terms_version","marketplace_terms_text","marketplace_privacy_version","marketplace_privacy_text","marketplace_seller_policy_version","marketplace_seller_policy_text","marketplace_payments_enabled","marketplace_digital_delivery_enabled"]);const ready=(v:string,x:string)=>!!v&&!!x&&!/draft/i.test(v)&&!/^\s*DRAFT\b/i.test(x);const tr=ready(m.marketplace_terms_version,m.marketplace_terms_text),pr=ready(m.marketplace_privacy_version,m.marketplace_privacy_text),sr=ready(m.marketplace_seller_policy_version,m.marketplace_seller_policy_text);return{marketplace_name:"Gicomm",buyer_registration_enabled:m.marketplace_buyer_registration_enabled==="1"&&tr&&pr,seller_applications_enabled:m.marketplace_seller_applications_enabled==="1"&&sr,seller_onboarding_ready:m.marketplace_seller_applications_enabled==="1"&&sr,terms_version:m.marketplace_terms_version||"",terms_text:m.marketplace_terms_text||"",privacy_version:m.marketplace_privacy_version||"",privacy_text:m.marketplace_privacy_text||"",seller_policy_version:m.marketplace_seller_policy_version||"",seller_policy_text:m.marketplace_seller_policy_text||"",currency:"IDR",product_review_required:true,payments_enabled:m.marketplace_payments_enabled==="1",digital_delivery_enabled:m.marketplace_digital_delivery_enabled==="1",category_limits:{products:6,services:6}}}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const IMAGE_TYPES: Record<string,string> = {
  "image/jpeg":"jpg", "image/png":"png", "image/webp":"webp", "image/avif":"avif"
};
function requireUser(u:any){if(!u?.id)throw new E(401,"AUTH_REQUIRED","Silakan masuk ke akun Gicomm terlebih dahulu.");return u;}
function isAdmin(u:any){return u?.app_metadata?.role==="admin";}
function fileSignature(bytes:Uint8Array,type:string){
  if(type==="image/jpeg")return bytes.length>3&&bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff;
  if(type==="image/png")return bytes.length>8&&[137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v);
  if(type==="image/webp")return bytes.length>12&&String.fromCharCode(...bytes.slice(0,4))==="RIFF"&&String.fromCharCode(...bytes.slice(8,12))==="WEBP";
  if(type==="image/avif")return bytes.length>12&&String.fromCharCode(...bytes.slice(4,12)).includes("ftypavif");
  return false;
}
async function uploadObject(bucket:string,path:string,bytes:Uint8Array,mime:string){
  await req("/storage/v1/object/"+bucket+"/"+path,{method:"POST",headers:{"content-type":mime,"x-upsert":"false"},body:bytes},true);
}
async function signedObject(bucket:string,path:string,seconds=45){
  const x=await req("/storage/v1/object/sign/"+bucket+"/"+path,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({expiresIn:seconds})},true);
  const value=x.d?.signedURL||x.d?.signedUrl;
  if(typeof value!=="string")throw new E(502,"STORAGE_SIGN_FAILED","Storage tidak dapat membuat tautan aman.");
  const url=value.startsWith("http")?value:URL_BASE+"/storage/v1"+(value.startsWith("/")?value:"/"+value);
  return url;
}
async function profileRoute(r:Request,url:URL,u:any,t:string){
  const m=url.pathname.match(/^\/api\/profile\/([0-9a-f-]{36})$/i);if(!m)return null;
  const id=m[1];
  if(r.method==="GET"){
    const x=await req("/rest/v1/profiles?id=eq."+id+"&select=id,username,display_name,avatar_path,bio,website_url,created_at,updated_at&limit=1",{},false,t);
    const profile=x.d?.[0]||null;
    if(profile&&u?.id===id){const on=await req("/rest/v1/user_onboarding?user_id=eq."+id+"&select=favorite_categories,discovery_source&limit=1",{},false,t);profile.favorite_categories=on.d?.[0]?.favorite_categories||[];profile.discovery_source=on.d?.[0]?.discovery_source||"";}
    return out({data:profile});
  }
  if(r.method==="PATCH"){
    const actor=requireUser(u);if(actor.id!==id)throw new E(403,"FORBIDDEN","Kamu hanya dapat memperbarui profil sendiri.");
    const b=await body(r),allowed=["display_name","bio","website_url","favorite_categories","discovery_source"];
    if(Object.keys(b).some(k=>!allowed.includes(k)))throw new E(400,"INVALID_PROFILE_FIELD","Kolom profil tidak didukung.");
    const patch:any={};for(const k of ["display_name","bio","website_url"])if(b[k]!==undefined)patch[k]=b[k];
    if(Object.keys(patch).length)await req("/rest/v1/profiles?id=eq."+id,{method:"PATCH",headers:{"content-type":"application/json",prefer:"return=minimal"},body:JSON.stringify(patch)},false,t);
    if(b.favorite_categories!==undefined||b.discovery_source!==undefined){
      if(!Array.isArray(b.favorite_categories??[])||(b.favorite_categories??[]).length>3)throw new E(400,"INVALID_ONBOARDING_PREFERENCES","Pilih maksimal tiga kategori.");
      const existing=await req("/rest/v1/user_onboarding?user_id=eq."+id+"&select=favorite_categories,discovery_source&limit=1",{},false,t);
      const prior=existing.d?.[0]||{};
      const next={user_id:id,favorite_categories:b.favorite_categories??prior.favorite_categories??[],discovery_source:b.discovery_source??prior.discovery_source??"",completed_at:new Date().toISOString()};
      await req("/rest/v1/user_onboarding?on_conflict=user_id",{method:"POST",headers:{"content-type":"application/json",prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(next)},false,t);
    }
    return out({data:{id,...patch}});
  }
  throw new E(405,"METHOD_NOT_ALLOWED","Metode tidak didukung.");
}
async function sellerRoute(r:Request,u:any,t:string){
  const actor=requireUser(u);
  if(r.method==="GET"){
    const x=await req("/rest/v1/seller_profiles?user_id=eq."+actor.id+"&select=*&limit=1",{},false,t);
    const application=x.d?.[0]||null;
    if(application){const c=await req("/rest/v1/seller_profile_categories?seller_id=eq."+actor.id+"&select=category_id",{},false,t);application.category_ids=(c.d||[]).map((v:any)=>v.category_id);application.business_description=application.description||"";const details=await req("/rest/v1/seller_application_details?user_id=eq."+actor.id+"&select=motivation_codes,experience_level,payout_method&limit=1",{},false,t);Object.assign(application,details.d?.[0]||{motivation_codes:[],experience_level:"",payout_method:""});}
    return out({data:application});
  }
  if(r.method!=="POST")throw new E(405,"METHOD_NOT_ALLOWED","Metode tidak didukung.");
  const cfg=await settings();if(!cfg.seller_applications_enabled)throw new E(503,"SELLER_APPLICATIONS_CLOSED","Pengajuan Seller belum dibuka sampai kebijakan penjual disahkan dan diaktifkan.");
  const b=await body(r),name=String(b.store_name||"").trim(),description=String(b.business_description||"").trim();
  const categories=Array.isArray(b.category_ids)?[...new Set(b.category_ids.map(String))]:[];
  if(name.length<3||name.length>80||description.length<20||description.length>5000||categories.length<1||categories.length>6||categories.some((x:string)=>!UUID_RE.test(x)))throw new E(400,"INVALID_SELLER_APPLICATION","Lengkapi nama toko, deskripsi, dan kategori dengan benar.");
  const acceptedVersion=String(b.seller_policy_version||b.accepted_seller_policy_version||"");if(b.accepted_seller_policy!==true||acceptedVersion!==cfg.seller_policy_version)throw new E(400,"SELLER_POLICY_REQUIRED","Persetujuan kebijakan Seller terbaru wajib disertakan.");
  const slug=name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,65)+"-"+actor.id.slice(0,8);
  const application={user_id:actor.id,store_name:name,store_slug:slug,description,portfolio_url:String(b.portfolio_url||"").slice(0,300),status:"pending",accepted_seller_policy_version:cfg.seller_policy_version,accepted_seller_policy_text:cfg.seller_policy_text};
  await req("/rest/v1/seller_profiles?on_conflict=user_id",{method:"POST",headers:{"content-type":"application/json",prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(application)},false,t);
  await req("/rest/v1/seller_profile_categories?seller_id=eq."+actor.id,{method:"DELETE"},false,t);
  await req("/rest/v1/seller_profile_categories",{method:"POST",headers:{"content-type":"application/json",prefer:"return=minimal"},body:JSON.stringify(categories.map((category_id:string)=>({seller_id:actor.id,category_id})))},false,t);
  const motivations=Array.isArray(b.motivation_codes)?[...new Set(b.motivation_codes.map(String))].slice(0,8):[];
  await req("/rest/v1/seller_application_details?on_conflict=user_id",{method:"POST",headers:{"content-type":"application/json",prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({user_id:actor.id,motivation_codes:motivations,experience_level:String(b.experience_level||"").slice(0,80),payout_method:String(b.payout_method||"").slice(0,80)})},false,t);
  return out({data:{...application,category_ids:categories,motivation_codes:motivations,experience_level:String(b.experience_level||""),payout_method:String(b.payout_method||"")}},201);
}
async function storefrontRoute(){
  const m=await meta(["platform_controls_json"]);
  let controls:any={layout:{sections:[]},ranking:{mode:"balanced"},catalog:{productsPerPage:24}};
  try{controls=JSON.parse(m.platform_controls_json||"{}")}catch{}
  const x=await req("/rest/v1/saved_products?select=product_id&limit=1000",{},true);
  const counts=new Map<string,number>();for(const row of x.d||[])counts.set(row.product_id,(counts.get(row.product_id)||0)+1);
  return out({data:{controls,popularity:[...counts.entries()].map(([product_id,save_count])=>({product_id,save_count})),generated_at:new Date().toISOString()}});
}
async function messageRoute(r:Request,url:URL,u:any,t:string){
  const actor=requireUser(u);
  if(url.pathname==="/api/messages/contacts"&&r.method==="GET"){
    const q=(url.searchParams.get("q")||"").replace(/[^a-z0-9_ -]/gi,"").slice(0,40);
    const p=new URLSearchParams({select:"id,username,display_name",id:"neq."+actor.id,order:"display_name.asc",limit:"30"});
    if(q)p.set("or","(username.ilike.*"+q+"*,display_name.ilike.*"+q+"*)");
    const x=await req("/rest/v1/profiles?"+p.toString(),{},false,t);
    return out({data:(x.d||[]).map((v:any)=>({...v,role:"buyer"}))});
  }
  if(url.pathname==="/api/messages/conversations"&&r.method==="GET"){
    const p=new URLSearchParams({select:"id,participant_a_id,participant_b_id,product_id,subject,last_message_at,created_at",or:"(participant_a_id.eq."+actor.id+",participant_b_id.eq."+actor.id+")",order:"last_message_at.desc.nullslast,created_at.desc",limit:"100"});
    const x=await req("/rest/v1/conversations?"+p.toString(),{},false,t),rows=x.d||[];
    const peerIds=[...new Set(rows.map((v:any)=>v.participant_a_id===actor.id?v.participant_b_id:v.participant_a_id))];
    const profiles=peerIds.length?(await req("/rest/v1/profiles?select=id,username,display_name&id=in.("+peerIds.join(",")+")",{},false,t)).d||[]:[];
    const reads=(await req("/rest/v1/conversation_reads?user_id=eq."+actor.id+"&select=conversation_id,last_read_at,archived_at,pinned_at",{},false,t)).d||[];
    const profileById=new Map(profiles.map((v:any)=>[v.id,v])),readById=new Map(reads.map((v:any)=>[v.conversation_id,v]));
    const result=[];
    for(const c of rows){
      const peerId=c.participant_a_id===actor.id?c.participant_b_id:c.participant_a_id,peer:any=profileById.get(peerId)||{},marker:any=readById.get(c.id)||{};
      const last=(await req("/rest/v1/messages?conversation_id=eq."+c.id+"&select=body,created_at,sender_id&order=created_at.desc&limit=1",{},false,t)).d?.[0]||null;
      result.push({id:c.id,created_at:c.created_at,updated_at:c.last_message_at||c.created_at,contact_id:peerId,contact_name:peer.display_name||"Gicomm user",contact_role:"buyer",contact_username:peer.username||"",last_message:last?.body||"",last_message_at:last?.created_at||c.last_message_at||null,unread_count:0,blocked_by_me:false,is_pinned:Boolean(marker.pinned_at)});
    }
    return out({data:result.filter((v:any)=>!readById.get(v.id)?.archived_at)});
  }
  if(url.pathname==="/api/messages/conversations"&&r.method==="POST"){
    const b=await body(r),peer=String(b.recipient_id||"");
    if(!UUID_RE.test(peer)||peer===actor.id)throw new E(400,"INVALID_RECIPIENT","Pilih kontak Gicomm yang valid.");
    const [a,z]=[actor.id,peer].sort(),p=new URLSearchParams({select:"id",participant_a_id:"eq."+a,participant_b_id:"eq."+z,limit:"1"});
    const existing=(await req("/rest/v1/conversations?"+p.toString(),{},false,t)).d?.[0];
    if(existing)return out({data:{id:existing.id,contact_id:peer}});
    const payload={participant_a_id:a,participant_b_id:z,created_by:actor.id,product_id:UUID_RE.test(String(b.product_id||""))?b.product_id:null,subject:String(b.subject||"").slice(0,160)||null};
    const created=await req("/rest/v1/conversations",{method:"POST",headers:{"content-type":"application/json",prefer:"return=representation"},body:JSON.stringify(payload)},false,t);
    const row=created.d?.[0];if(!row)throw new E(500,"CONVERSATION_CREATE_FAILED","Percakapan tidak dapat dibuat.");
    return out({data:{id:row.id,contact_id:peer}},201);
  }
  const listMatch=url.pathname.match(/^\/api\/messages\/conversations\/([0-9a-f-]{36})\/messages$/i);
  if(listMatch&&r.method==="GET"){
    const id=listMatch[1];
    const conv=(await req("/rest/v1/conversations?id=eq."+id+"&select=id&limit=1",{},false,t)).d?.[0];
    if(!conv)throw new E(404,"CONVERSATION_NOT_FOUND","Percakapan tidak ditemukan.");
    const messages=(await req("/rest/v1/messages?conversation_id=eq."+id+"&select=id,conversation_id,sender_id,body,created_at,edited_at,attachment_path&order=created_at.asc&limit=100",{},false,t)).d||[];
    const ids=messages.map((v:any)=>v.id);
    const attachmentRows=ids.length?(await req("/rest/v1/message_attachment_controls?message_id=in.("+ids.join(",")+")&select=id,message_id,mime_type,size_bytes,view_mode,created_at",{},true)).d||[]:[];
    const byMessage=new Map<string,any[]>();for(const a of attachmentRows){const current=byMessage.get(a.message_id)||[];current.push({id:a.id,mime_type:a.mime_type,size_bytes:a.size_bytes,view_mode:a.view_mode,created_at:a.created_at});byMessage.set(a.message_id,current);}
    await req("/rest/v1/conversation_reads?on_conflict=conversation_id,user_id",{method:"POST",headers:{"content-type":"application/json",prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({conversation_id:id,user_id:actor.id,last_read_at:new Date().toISOString()})},false,t);
    return out({data:messages.map((v:any)=>{const attachments=byMessage.get(v.id)||[];return {...v,attachment:attachments[0]||null,attachments};})});
  }
  if(listMatch&&r.method==="POST"){
    const id=listMatch[1],b=await body(r),text=String(b.body||"").trim();
    if(text.length<1||text.length>5000)throw new E(400,"INVALID_MESSAGE","Pesan harus 1–5.000 karakter.");
    const created=await req("/rest/v1/messages",{method:"POST",headers:{"content-type":"application/json",prefer:"return=representation"},body:JSON.stringify({conversation_id:id,sender_id:actor.id,body:text})},false,t);
    const row=created.d?.[0];if(!row)throw new E(500,"MESSAGE_CREATE_FAILED","Pesan tidak dapat dikirim.");
    await req("/rest/v1/conversations?id=eq."+id,{method:"PATCH",headers:{"content-type":"application/json",prefer:"return=minimal"},body:JSON.stringify({last_message_at:row.created_at})},true);
    return out({data:{...row,attachment:null,attachments:[]}},201);
  }
  const action=url.pathname.match(/^\/api\/messages\/conversations\/([0-9a-f-]{36})\/(read|archive|block)$/i);
  if(action&&r.method==="POST"){
    const id=action[1],kind=action[2];
    if(kind==="block"){
      const c=(await req("/rest/v1/conversations?id=eq."+id+"&select=participant_a_id,participant_b_id&limit=1",{},false,t)).d?.[0];
      if(!c)throw new E(404,"CONVERSATION_NOT_FOUND","Percakapan tidak ditemukan.");
      const peer=c.participant_a_id===actor.id?c.participant_b_id:c.participant_a_id;
      await req("/rest/v1/message_blocks",{method:"POST",headers:{"content-type":"application/json",prefer:"resolution=ignore-duplicates,return=minimal"},body:JSON.stringify({blocker_id:actor.id,blocked_user_id:peer})},false,t);
      return out({data:{success:true}});
    }
    const patch=kind==="read"?{last_read_at:new Date().toISOString()}:{archived_at:new Date().toISOString()};
    await req("/rest/v1/conversation_reads?on_conflict=conversation_id,user_id",{method:"POST",headers:{"content-type":"application/json",prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({conversation_id:id,user_id:actor.id,...patch})},false,t);
    return out({data:{success:true}});
  }
  const report=url.pathname.match(/^\/api\/messages\/messages\/([0-9a-f-]{36})\/report$/i);
  if(report&&r.method==="POST"){
    const b=await body(r),reason=String(b.reason||"other"),detail=String(b.detail||"").trim().slice(0,500);
    if(!["spam","scam","illegal_link","harassment","other"].includes(reason))throw new E(400,"INVALID_REPORT_REASON","Alasan laporan tidak valid.");
    const created=await req("/rest/v1/message_reports",{method:"POST",headers:{"content-type":"application/json",prefer:"return=representation"},body:JSON.stringify({message_id:report[1],reporter_id:actor.id,reason,detail})},false,t);
    return out({data:created.d?.[0]||null},201);
  }
  return null;
}
async function uploadChatAttachment(r:Request,url:URL,u:any,t:string){
  const actor=requireUser(u),m=url.pathname.match(/^\/api\/messages\/conversations\/([0-9a-f-]{36})\/attachments$/i);
  if(!m)throw new E(404,"NOT_FOUND","Lampiran tidak ditemukan.");
  const declaredLength=Number(r.headers.get("content-length")||0);if(declaredLength>8*1024*1024)throw new E(413,"ATTACHMENT_TOO_LARGE","Gambar maksimal 8 MB.");
  const id=m[1],mime=(r.headers.get("content-type")||"").split(";")[0].trim().toLowerCase(),ext=IMAGE_TYPES[mime];
  if(!ext)throw new E(415,"UNSUPPORTED_ATTACHMENT_TYPE","Gambar harus JPG, PNG, WebP, atau AVIF.");
  const mode=(r.headers.get("x-gicomm-view-mode")||"full").toLowerCase();
  if(!["once","twice","spoiler","full"].includes(mode))throw new E(400,"INVALID_ATTACHMENT_MODE","Mode tampilan gambar tidak valid.");
  const bytes=new Uint8Array(await r.arrayBuffer());
  if(!bytes.length||bytes.length>8*1024*1024||!fileSignature(bytes,mime))throw new E(415,"INVALID_ATTACHMENT_IMAGE","File terlalu besar atau isinya tidak cocok dengan format gambar.");
  const conversation=(await req("/rest/v1/conversations?id=eq."+id+"&select=id,participant_a_id,participant_b_id&limit=1",{},false,t)).d?.[0];
  if(!conversation)throw new E(404,"CONVERSATION_NOT_FOUND","Percakapan tidak ditemukan.");
  const peer=conversation.participant_a_id===actor.id?conversation.participant_b_id:conversation.participant_a_id;
  const blocks=await req("/rest/v1/message_blocks?or=(and(blocker_id.eq."+actor.id+",blocked_user_id.eq."+peer+"),and(blocker_id.eq."+peer+",blocked_user_id.eq."+actor.id+"))&select=blocker_id&limit=1",{},true);
  if((blocks.d||[]).length)throw new E(403,"CONVERSATION_BLOCKED","Lampiran tidak dapat dikirim pada percakapan yang diblokir.");
  const attachmentId=crypto.randomUUID(),messageId=crypto.randomUUID(),created=new Date().toISOString();
  const storagePath=id+"/"+actor.id+"/"+attachmentId+"."+ext;
  await uploadObject("chat-attachments",storagePath,bytes,mime);
  try{
    await req("/rest/v1/messages",{method:"POST",headers:{"content-type":"application/json",prefer:"return=minimal"},body:JSON.stringify({id:messageId,conversation_id:id,sender_id:actor.id,body:"",attachment_path:storagePath,created_at:created})},false,t);
    await req("/rest/v1/message_attachment_controls",{method:"POST",headers:{"content-type":"application/json",prefer:"return=minimal"},body:JSON.stringify({id:attachmentId,message_id:messageId,conversation_id:id,sender_id:actor.id,storage_path:storagePath,mime_type:mime,size_bytes:bytes.length,view_mode:mode,created_at:created})},true);
    await req("/rest/v1/conversations?id=eq."+id,{method:"PATCH",headers:{"content-type":"application/json",prefer:"return=minimal"},body:JSON.stringify({last_message_at:created})},true);
  }catch(err){
    await req("/storage/v1/object/chat-attachments",{method:"DELETE",headers:{"content-type":"application/json"},body:JSON.stringify({prefixes:[storagePath]})},true).catch(()=>{});
    throw err;
  }
  const attachment={id:attachmentId,mime_type:mime,size_bytes:bytes.length,view_mode:mode,created_at:created};
  return out({data:{id:messageId,conversation_id:id,sender_id:actor.id,body:"",created_at:created,attachment,attachments:[attachment]}},201);
}
async function openChatAttachment(r:Request,url:URL,u:any){
  const actor=requireUser(u),m=url.pathname.match(/^\/api\/messages\/attachments\/([0-9a-f-]{36})\/content$/i);
  if(!m)throw new E(404,"NOT_FOUND","Lampiran tidak ditemukan.");
  const consumed=await req("/rest/v1/rpc/gicomm_consume_message_attachment_view",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({p_attachment_id:m[1],p_viewer_id:actor.id})},true);
  const row=Array.isArray(consumed.d)?consumed.d[0]:consumed.d;
  if(!row?.storage_path)throw new E(404,"ATTACHMENT_UNAVAILABLE","Lampiran sudah tidak tersedia atau batas tampil telah tercapai.");
  const urlSigned=await signedObject("chat-attachments",row.storage_path,30);
  const image=await fetch(urlSigned,{cache:"no-store"});
  if(!image.ok)throw new E(502,"ATTACHMENT_FETCH_FAILED","Lampiran tidak dapat dibuka.");
  return new Response(await image.arrayBuffer(),{status:200,headers:{...CORS_HEADERS,"Content-Type":row.mime_type,"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Content-Length":String(row.size_bytes)}});
}
async function avatarUpload(r:Request,u:any,t:string){
  const actor=requireUser(u);
  const avatarPath=routePath(new URL(r.url).pathname);
  const avatarMatch=avatarPath.match(/^\/api\/profile\/([0-9a-f-]{36})\/avatar$/i);
  if(!avatarMatch||avatarMatch[1]!==actor.id)throw new E(403,"FORBIDDEN","Foto profil hanya dapat diubah oleh pemilik akun.");
  const declaredLength=Number(r.headers.get("content-length")||0);
  if(declaredLength>3*1024*1024)throw new E(413,"AVATAR_TOO_LARGE","Foto profil maksimal 3 MB.");
  const type=(r.headers.get("content-type")||"").split(";")[0].toLowerCase(),ext=({ "image/jpeg":"jpg","image/png":"png","image/webp":"webp"} as any)[type];
  if(!ext)throw new E(415,"UNSUPPORTED_AVATAR_TYPE","Foto profil harus JPG, PNG, atau WebP.");
  const bytes=new Uint8Array(await r.arrayBuffer());if(!bytes.length||bytes.length>3*1024*1024||!fileSignature(bytes,type))throw new E(415,"INVALID_AVATAR","File foto profil tidak valid atau terlalu besar.");
  const path=actor.id+"/"+crypto.randomUUID()+"."+ext;
  await uploadObject("avatars",path,bytes,type);
  const publicUrl=URL_BASE+"/storage/v1/object/public/avatars/"+path;
  await req("/rest/v1/profiles?id=eq."+actor.id,{method:"PATCH",headers:{"content-type":"application/json",prefer:"return=minimal"},body:JSON.stringify({avatar_path:publicUrl})},false,t);
  return out({data:{avatar_path:publicUrl}});
}
async function campaignBannerUpload(r:Request,u:any,t:string){
  const actor=requireUser(u);if(!isAdmin(actor))throw new E(403,"FORBIDDEN","Hanya admin yang dapat mengunggah banner.");
  const m=routePath(new URL(r.url).pathname).match(/^\/api\/admin\/campaign-banners\/([0-9a-f-]{36})\/image$/i);
  const id=m?.[1];if(!id)throw new E(400,"INVALID_BANNER","ID banner tidak valid.");
  const type=(r.headers.get("content-type")||"").split(";")[0].toLowerCase(),ext=(IMAGE_TYPES as any)[type];
  if(!ext)throw new E(415,"UNSUPPORTED_BANNER_TYPE","Banner harus JPG, PNG, WebP, atau AVIF.");
  const bytes=new Uint8Array(await r.arrayBuffer());if(!bytes.length||bytes.length>8*1024*1024||!fileSignature(bytes,type))throw new E(415,"INVALID_BANNER","File banner tidak valid atau terlalu besar.");
  const path=actor.id+"/"+id+"-"+crypto.randomUUID()+"."+ext;
  await uploadObject("campaign-banners",path,bytes,type);
  const imageUrl=URL_BASE+"/storage/v1/object/public/campaign-banners/"+path;
  await req("/rest/v1/campaign_banners?id=eq."+id,{method:"PATCH",headers:{"content-type":"application/json",prefer:"return=minimal"},body:JSON.stringify({image_url:imageUrl})},false,t);
  return out({data:{id,image_url:imageUrl}});
}


async function commerceLibrary(u:any,t:string){
  const actor=requireUser(u),cfg=await settings();
  const orders=await req("/rest/v1/orders?buyer_id=eq."+actor.id+"&status=in.(paid,completed)&select=id,buyer_id,seller_id,status,currency,total_amount,created_at,order_items(id,product_id,product_title_snapshot,unit_price,currency,quantity,fulfillment_status)&order=created_at.desc&limit=100",{},false,t);
  const rows=orders.d||[];
  const allItems=rows.flatMap((order:any)=>(order.order_items||[]).map((item:any)=>({...item,order_id:order.id,order_created_at:order.created_at,order_currency:order.currency})));
  const productIds=[...new Set(allItems.map((x:any)=>x.product_id))];
  const files=productIds.length?(await req("/rest/v1/product_files?product_id=in.("+productIds.join(",")+")&select=id,product_id,file_name,mime_type,size_bytes,object_path,version,is_primary,created_at&order=is_primary.desc,created_at.asc",{},true)).d||[]:[];
  const paid=rows.length?(await req("/rest/v1/payment_transactions?order_id=in.("+rows.map((x:any)=>x.id).join(",")+")&select=order_id,paid_at,status&order=paid_at.desc",{},true)).d||[]:[];
  const paidByOrder=new Map<string,string>();for(const p of paid)if(p.paid_at&&!paidByOrder.has(p.order_id))paidByOrder.set(p.order_id,p.paid_at);
  const fileByProduct=new Map<string,any[]>();for(const file of files){const list=fileByProduct.get(file.product_id)||[];list.push({...file,open_enabled:cfg.digital_delivery_enabled===true});fileByProduct.set(file.product_id,list);}
  const items=allItems.map((item:any)=>({id:item.order_id,order_item_id:item.id,product_id:item.product_id,product_title:item.product_title_snapshot,amount:Number(item.unit_price)*Number(item.quantity||1),currency:item.currency||item.order_currency,paid_at:paidByOrder.get(item.order_id)||null,created_at:item.order_created_at,fulfillment_status:item.fulfillment_status,files:fileByProduct.get(item.product_id)||[]}));
  return out({data:{items,storage_ready:cfg.digital_delivery_enabled===true}});
}
async function commerceOrder(u:any,id:string,t:string){
  const actor=requireUser(u);if(!UUID_RE.test(id))throw new E(400,"INVALID_ORDER_ID","ID pesanan tidak valid.");
  const x=await req("/rest/v1/orders?id=eq."+id+"&buyer_id=eq."+actor.id+"&select=id,status,currency,subtotal,platform_fee,total_amount,created_at,updated_at,order_items(id,product_id,seller_id,product_title_snapshot,unit_price,currency,quantity,fulfillment_status)&limit=1",{},false,t);
  if(!x.d?.[0])throw new E(404,"ORDER_NOT_FOUND","Pesanan tidak ditemukan.");
  return out({data:x.d[0]});
}
async function openProductFile(u:any,id:string,fileId:string,t:string){
  const actor=requireUser(u);if(!UUID_RE.test(id)||!UUID_RE.test(fileId))throw new E(400,"INVALID_FILE_REQUEST","Permintaan file tidak valid.");
  const cfg=await settings();
  if(!cfg.digital_delivery_enabled)throw new E(503,"DIGITAL_DELIVERY_DISABLED","Pengiriman file digital belum diaktifkan.");
  const order=await req("/rest/v1/orders?id=eq."+id+"&buyer_id=eq."+actor.id+"&status=in.(paid,completed)&select=id&limit=1",{},false,t);
  if(!order.d?.[0])throw new E(403,"PURCHASE_NOT_VERIFIED","Akses file hanya tersedia setelah pembayaran terverifikasi.");
  const items=await req("/rest/v1/order_items?order_id=eq."+id+"&select=product_id,fulfillment_status",{},false,t);
  const productIds=[...new Set((items.d||[]).filter((x:any)=>["available","delivered","completed"].includes(x.fulfillment_status)).map((x:any)=>x.product_id))];
  if(!productIds.length)throw new E(403,"FULFILLMENT_NOT_READY","File digital belum tersedia untuk pesanan ini.");
  const file=await req("/rest/v1/product_files?id=eq."+fileId+"&product_id=in.("+productIds.join(",")+")&select=id,product_id,file_name,mime_type,size_bytes,object_path,version&limit=1",{},true);
  if(!file.d?.[0])throw new E(404,"FILE_NOT_FOUND","File tidak ditemukan pada pesanan ini.");
  const row=file.d[0],signed_url=await signedObject("product-files",row.object_path,60);
  return out({data:{signed_url,file:{id:row.id,product_id:row.product_id,file_name:row.file_name,mime_type:row.mime_type,size_bytes:Number(row.size_bytes),version:row.version}}});
}

function routePath(path:string){const clean=path.replace(/\/+$/,"")||"/";const index=clean.lastIndexOf("/api/");if(index>=0)return clean.slice(index);if(clean.endsWith("/api"))return "/api";return clean;}
async function app(r:Request){const url=new URL(r.url);url.pathname=routePath(url.pathname);if(r.method==="OPTIONS")return new Response(null,{status:204,headers:CORS_HEADERS});if(!URL_BASE||!PUB||!SECRET)throw new E(503,"BACKEND_NOT_CONFIGURED","Backend belum terkonfigurasi.");if(url.pathname==="/api/health"&&r.method==="GET"){const x=await req("/rest/v1/categories?select=id&limit=1",{},true);return out({status:"ok",service:"gicomm-api",database:"connected",checked_at:new Date().toISOString(),catalog_probe_count:(x.d||[]).length})}
const t=token(r),u=await userFor(t);
if(url.pathname==="/api/auth/me"&&r.method==="GET"){if(!u)return out({user:null});const p=await req("/rest/v1/profiles?id=eq."+u.id+"&select=id,username,display_name,avatar_path&limit=1",{},false,t);return out({user:{...u,profile:p.d?.[0]||null}})}
if(url.pathname==="/api/auth/username-login"&&r.method==="POST"){const b=await body(r),name=String(b.username||b.email||"").trim().toLowerCase(),password=String(b.password||"");if(!/^[a-z0-9_]{3,30}$/.test(name)||!password||password.length>256)throw new E(401,"INVALID_CREDENTIALS","Username atau password salah.");const found=await req("/rest/v1/rpc/gicomm_resolve_login_email",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({p_username:name})},true);if(typeof found.d!=="string"||!found.d.includes("@"))throw new E(401,"INVALID_CREDENTIALS","Username atau password salah.");const auth=await req("/auth/v1/token?grant_type=password",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:found.d,password})});return out({data:{user:auth.d.user,session:auth.d}})}

if(url.pathname==="/api/storefront/config"&&r.method==="GET")return await storefrontRoute();
if(url.pathname==="/api/profile/"+(u?.id||"__none__")+"/avatar"&&r.method==="POST")return await avatarUpload(r,u,t);
if(/^\/api\/profile\/[0-9a-f-]{36}\/avatar$/i.test(url.pathname)&&r.method==="POST")return await avatarUpload(r,u,t);
const profile=await profileRoute(r,url,u,t);if(profile)return profile;
if(url.pathname==="/api/seller/application")return await sellerRoute(r,u,t);
if(url.pathname==="/api/messages/contacts"||url.pathname==="/api/messages/conversations"||url.pathname.startsWith("/api/messages/conversations/")||url.pathname.startsWith("/api/messages/messages/")){const result=await messageRoute(r,url,u,t);if(result)return result;}
if(/^\/api\/messages\/conversations\/[0-9a-f-]{36}\/attachments$/i.test(url.pathname)&&r.method==="POST")return await uploadChatAttachment(r,url,u,t);
if(/^\/api\/messages\/attachments\/[0-9a-f-]{36}\/content$/i.test(url.pathname)&&r.method==="GET")return await openChatAttachment(r,url,u);
if(/^\/api\/admin\/campaign-banners\/[0-9a-f-]{36}\/image$/i.test(url.pathname)&&r.method==="POST")return await campaignBannerUpload(r,u,t);
if(url.pathname==="/api/functions/gicomm-admin"&&r.method==="POST"){
  requireUser(u);const b=await body(r);
  const x=await req("/functions/v1/gicomm-admin",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+t},body:JSON.stringify(b)});
  return out({data:x.d});
}
if(url.pathname==="/api/exchange-rates"&&r.method==="GET"){
  const x=await fetch("https://open.er-api.com/v6/latest/IDR",{signal:AbortSignal.timeout(8000)});
  if(!x.ok)throw new E(503,"EXCHANGE_RATE_UNAVAILABLE","Kurs tidak tersedia.");
  const rate=await x.json();return out({data:{base:"IDR",rates:{USD:rate?.rates?.USD},updated_at:rate?.time_last_update_utc||new Date().toISOString()}});
}
if(url.pathname==="/api/marketplace/settings"&&r.method==="GET")return out({data:await settings()});
if(url.pathname.startsWith("/api/data/")&&r.method==="POST"){const table=decodeURIComponent(url.pathname.slice("/api/data/".length));return out(await dataQuery(t,u,table,await body(r)))}
if(url.pathname==="/api/catalog-wishlist"&&r.method==="POST"){if(!u)throw new E(401,"AUTH_REQUIRED","Silakan masuk terlebih dahulu.");const b=await body(r);b.payload={...(b.payload||{}),user_id:u.id};for(const f of b.filters||[])if(f.column==="user_id"&&f.op==="eq"&&f.value!==u.id)throw new E(403,"FORBIDDEN","Wishlist hanya dapat diakses pemilik akun.");return out(await dataQuery(t,u,"saved_products",b))}
if(url.pathname.startsWith("/api/profile/")&&r.method==="GET"){const id=url.pathname.split("/").pop();const p=await req("/rest/v1/profiles?id=eq."+id+"&select=id,username,display_name,avatar_path,bio,website_url,created_at,updated_at&limit=1",{},false,t);const profile=p.d?.[0]||null;if(profile&&u?.id===id){const ob=await req("/rest/v1/user_onboarding?user_id=eq."+id+"&select=favorite_categories,discovery_source&limit=1",{},false,t);profile.favorite_categories=ob.d?.[0]?.favorite_categories||[];profile.discovery_source=ob.d?.[0]?.discovery_source||""}return out({data:profile})}
if(url.pathname==="/api/commerce/payment-methods"&&r.method==="GET")return out({data:{enabled:false,sandbox:false,message:"Pembayaran menunggu konfigurasi penyedia dan pengujian.",methods:[]}});
if(url.pathname==="/api/commerce/checkout"&&r.method==="POST")throw new E(503,"PAYMENTS_DISABLED","Pembayaran belum diaktifkan. Tidak ada transaksi dibuat.");
if(url.pathname==="/api/commerce/library"&&r.method==="GET")return await commerceLibrary(u,t);
const orderMatch=url.pathname.match(/^\/api\/commerce\/orders\/([0-9a-f-]{36})$/i);
if(orderMatch&&r.method==="GET")return await commerceOrder(u,orderMatch[1],t);
const fileMatch=url.pathname.match(/^\/api\/commerce\/library\/([0-9a-f-]{36})\/files\/([0-9a-f-]{36})\/open$/i);
if(fileMatch&&r.method==="POST")return await openProductFile(u,fileMatch[1],fileMatch[2],t);
throw new E(404,"NOT_FOUND","Endpoint API belum tersedia.")}
Deno.serve(async(r:Request)=>{try{return await app(r)}catch(e){if(e instanceof E)return out({error:{code:e.code,message:e.message}},e.status);console.error("[gicomm-api]",e instanceof Error?e.message:e);return out({error:{code:"INTERNAL_ERROR",message:"Layanan Gicomm mengalami gangguan."}},500)}});
