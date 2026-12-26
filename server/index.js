import { createServer } from "node:http";
import { createReadStream, existsSync, statSync, mkdirSync, writeFileSync, unlinkSync, accessSync, constants as fsConstants } from "node:fs";
import { extname, resolve, sep } from "node:path";
import { isIP } from "node:net";
import { createHash, randomBytes, randomUUID, timingSafeEqual, createPublicKey, verify as cryptoVerify } from "node:crypto";
import { fileURLToPath } from "node:url";
import { db, hashPassword, verifyPassword, bootstrapAdminFromEnvironment, publicUser, auditAdminAction, defaultPlatformControls } from "./db.js";
import { inspectMarketplaceContent } from "../js/core/content-safety.js";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const PORT = Number(process.env.PORT || 3000);
const COOKIE = "gicomm_session";
const SESSION_DAYS = 7;
const MAX_BODY = 1_000_000;
const MAX_BANNER_UPLOAD = 8 * 1024 * 1024;
const MAX_MESSAGE_ATTACHMENT = 8 * 1024 * 1024;
const MAX_PROFILE_AVATAR = 5 * 1024 * 1024;
const MEDIA_ROOT = resolve(process.env.GICOMM_MEDIA_DIR || "./data/media");
const BANNER_MEDIA_DIR = resolve(MEDIA_ROOT,"campaign-banners");
const MESSAGE_MEDIA_DIR = resolve(MEDIA_ROOT,"messages");
const PROFILE_AVATAR_DIR = resolve(MEDIA_ROOT,"profile-avatars");
const GOOGLE_JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const googleNonceChallenges = new Map();
let googleJwksCache = { keys: [], expiresAt: 0 };
const production = process.env.NODE_ENV === "production";
const rateBuckets = new Map();
let idrExchangeRateCache = { rate: null, updatedAt: null, expiresAt: 0 };
const now = () => new Date().toISOString();
const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const marketplaceSettingKeys=[
  "buyer_registration_enabled","seller_applications_enabled",
  "terms_version","terms_text","privacy_version","privacy_text",
  "seller_policy_version","seller_policy_text",
];

class HttpError extends Error {
  constructor(status, message, code = "REQUEST_FAILED") {
    super(message); this.status = status; this.code = code;
  }
}

function send(res,status,payload,headers={}) {
  res.writeHead(status,{
    "Content-Type":"application/json; charset=utf-8",
    "Cache-Control":"no-store",
    "X-Content-Type-Options":"nosniff",
    "Referrer-Policy":"same-origin",
    "X-Frame-Options":"DENY",
    "Content-Security-Policy":"default-src 'self'; script-src 'self' https://accounts.google.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self' https://accounts.google.com https://www.googleapis.com; frame-src https://accounts.google.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self' https://accounts.google.com",
    "Permissions-Policy":"camera=(), microphone=(), geolocation=()",
    ...(production?{"Strict-Transport-Security":"max-age=31536000; includeSubDomains"}:{}),
    ...headers
  });
  res.end(JSON.stringify(payload));
  return true;
}
function parseCookies(header="") {
  const out={};
  for(const part of header.split(";")){
    const i=part.indexOf("="); if(i<0) continue;
    try{out[part.slice(0,i).trim()]=decodeURIComponent(part.slice(i+1).trim());}catch{out[part.slice(0,i).trim()]="";}
  }
  return out;
}
function cookie(token,maxAge) {
  return [COOKIE+"="+encodeURIComponent(token),"Path=/","HttpOnly","SameSite=Lax","Max-Age="+maxAge,...(production?["Secure"]:[])].join("; ");
}
function isTrustedVercelProxy(req) {
  if(!production) return false;
  const expectedSecret=Buffer.from(String(process.env.GICOMM_PROXY_SECRET||""));
  const suppliedSecret=Buffer.from(String(req.headers["x-gicomm-proxy-secret"]||""));
  const publicHost=String(process.env.GICOMM_PUBLIC_HOST||"");
  const forwardedHost=String(req.headers["x-forwarded-host"]||"");
  return expectedSecret.length>=32 &&
    suppliedSecret.length===expectedSecret.length &&
    timingSafeEqual(suppliedSecret,expectedSecret) &&
    publicHost==="gicomm.vercel.app" &&
    forwardedHost===publicHost;
}
function requireTrustedVercelProxy(req) {
  if(production&&!isTrustedVercelProxy(req)) {
    throw new HttpError(403,"API hanya menerima permintaan melalui gateway resmi Gicomm.","UNTRUSTED_PROXY");
  }
}
function sameOrigin(req) {
  const origin=req.headers.origin;
  if(!production&&!origin) return;
  requireTrustedVercelProxy(req);
  if(!origin) throw new HttpError(403,"Header Origin wajib untuk permintaan yang mengubah data.","ORIGIN_REQUIRED");
  const expected=production
    ?"https://"+process.env.GICOMM_PUBLIC_HOST
    :"http://"+req.headers.host;
  if(origin!==expected) throw new HttpError(403,"Permintaan lintas origin ditolak.","ORIGIN_REJECTED");
}
async function readBody(req) {
  let size=0; const chunks=[];
  for await(const chunk of req){
    size+=chunk.length;
    if(size>MAX_BODY) throw new HttpError(413,"Ukuran permintaan terlalu besar.","BODY_TOO_LARGE");
    chunks.push(chunk);
  }
  if(!chunks.length) return {};
  try{return JSON.parse(Buffer.concat(chunks).toString("utf8"));}
  catch{throw new HttpError(400,"Format JSON tidak valid.","INVALID_JSON");}
}
function clientAddress(req) {
  const remote=req.socket.remoteAddress||"unknown";
  if(!production||!isTrustedVercelProxy(req)) return remote;
  const forwarded=String(req.headers["x-forwarded-for"]||"")
    .split(",").map((value)=>value.trim()).filter(Boolean);
  const candidate=forwarded[0]||String(req.headers["x-real-ip"]||"").trim();
  return candidate&&isIP(candidate)?candidate:remote;
}

function rateLimit(req,key,max,windowMs) {
  // The backend sees Vercel as the TCP peer. Use the visitor IP only after
  // the request has passed the trusted-proxy secret and host checks.
  const ip=clientAddress(req);
  const id=key+":"+ip; const time=Date.now(); const bucket=rateBuckets.get(id);
  if(!bucket||bucket.resetAt<=time){rateBuckets.set(id,{count:1,resetAt:time+windowMs});return;}
  bucket.count++;
  if(bucket.count>max) throw new HttpError(429,"Terlalu banyak percobaan. Coba kembali nanti.","RATE_LIMITED");
}
function issueSession(res,userId) {
  const token=randomBytes(32).toString("base64url");
  const expires=new Date(Date.now()+SESSION_DAYS*86400_000).toISOString();
  db.prepare("INSERT INTO sessions (token_hash,user_id,created_at,expires_at) VALUES (?,?,?,?)")
    .run(sha256(token),userId,now(),expires);
  res.setHeader("Set-Cookie",cookie(token,SESSION_DAYS*86400));
  return {expires_at:expires};
}
function currentUser(req) {
  const token=parseCookies(req.headers.cookie||"")[COOKIE];
  if(!token) return null;
  return db.prepare("SELECT u.id,u.email,u.display_name,u.role,u.is_active,u.created_at,u.last_sign_in_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.is_active=1")
    .get(sha256(token),now())||null;
}
function requireUser(user) {
  if(!user) throw new HttpError(401,"Silakan masuk ke akun Gicomm terlebih dahulu.","AUTH_REQUIRED");
  return user;
}
function requireRole(user,roles) {
  requireUser(user);
  if(!roles.includes(user.role)) throw new HttpError(403,"Akses tidak diizinkan untuk akun ini.","FORBIDDEN");
  return user;
}
function audit(actor,action,type,id,detail={}) {
  auditAdminAction(actor.id,action,type,id,detail);
}
function marketplaceSetting(key) {
  return db.prepare("SELECT value FROM app_meta WHERE key=?").get("marketplace_"+key)?.value||"";
}
function getMarketplaceSettings() {
  return {
    marketplace_name:"Gicomm",
    buyer_registration_enabled:marketplaceSetting("buyer_registration_enabled")!=="0",
    seller_applications_enabled:marketplaceSetting("seller_applications_enabled")!=="0",
    seller_onboarding_ready:process.env.GICOMM_SELLER_ONBOARDING_ENABLED==="true",
    terms_version:marketplaceSetting("terms_version"),
    terms_text:marketplaceSetting("terms_text"),
    privacy_version:marketplaceSetting("privacy_version"),
    privacy_text:marketplaceSetting("privacy_text"),
    seller_policy_version:marketplaceSetting("seller_policy_version"),
    seller_policy_text:marketplaceSetting("seller_policy_text"),
    currency:"IDR",
    product_review_required:true,
    payments_enabled:false,
    digital_delivery_enabled:false,
    category_limits:{products:6,services:6},
  };
}
function validatePolicyConsent(body) {
  const settings=getMarketplaceSettings();
  if(body.accepted_terms!==true||body.accepted_privacy!==true||
    String(body.terms_version||"")!==settings.terms_version||
    String(body.privacy_version||"")!==settings.privacy_version) {
    throw new HttpError(400,"Accept the current Terms of Use and Privacy Policy to continue.","POLICY_CONSENT_REQUIRED");
  }
  return settings;
}
function validateOnboardingPreferences(body) {
  const favoriteCategories=body.favorite_categories===undefined?[]:body.favorite_categories;
  if(!Array.isArray(favoriteCategories)||favoriteCategories.length>3||
    favoriteCategories.some((slug)=>typeof slug!=="string"||!/^[a-z0-9-]{1,80}$/.test(slug))) {
    throw new HttpError(400,"Choose up to three valid favorite categories.","INVALID_ONBOARDING_PREFERENCES");
  }
  const uniqueFavoriteCategories=[...new Set(favoriteCategories)];
  if(uniqueFavoriteCategories.length!==favoriteCategories.length) {
    throw new HttpError(400,"Favorite categories must not contain duplicates.","INVALID_ONBOARDING_PREFERENCES");
  }
  if(uniqueFavoriteCategories.length) {
    const placeholders=uniqueFavoriteCategories.map(()=>"?").join(",");
    const activeCategories=db.prepare("SELECT slug FROM categories WHERE is_active=1 AND slug IN ("+placeholders+")")
      .all(...uniqueFavoriteCategories).map((category)=>category.slug);
    if(activeCategories.length!==uniqueFavoriteCategories.length) {
      throw new HttpError(400,"Choose active marketplace categories only.","INVALID_ONBOARDING_PREFERENCES");
    }
  }
  const discoverySource=body.discovery_source===undefined?"":body.discovery_source;
  if(typeof discoverySource!=="string"||!["","search_engine","social_media","friend","creator","other"].includes(discoverySource)) {
    throw new HttpError(400,"Choose a valid discovery source.","INVALID_ONBOARDING_PREFERENCES");
  }
  return {favoriteCategories:uniqueFavoriteCategories,discoverySource};
}
function slugify(value) {
  return String(value||"").normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,140);
}

async function readBinaryBody(req,maxBytes=MAX_BANNER_UPLOAD) {
  const chunks=[];
  let size=0;
  for await(const chunk of req) {
    size+=chunk.length;
    if(size>maxBytes) throw new HttpError(413,"Ukuran gambar banner maksimal 8 MB.","BANNER_TOO_LARGE");
    chunks.push(chunk);
  }
  if(!size) throw new HttpError(400,"File gambar kosong.","EMPTY_UPLOAD");
  return Buffer.concat(chunks);
}

function imageExtensionFromContentType(contentType) {
  return ({
    "image/jpeg":"jpg",
    "image/png":"png",
    "image/webp":"webp",
    "image/avif":"avif"
  })[String(contentType||"").split(";")[0].trim().toLowerCase()]||null;
}

function imageSignatureMatches(buffer,contentType) {
  if(contentType==="image/jpeg") return buffer.length>=3&&buffer[0]===0xff&&buffer[1]===0xd8&&buffer[2]===0xff;
  if(contentType==="image/png") return buffer.length>=8&&buffer.subarray(0,8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]));
  if(contentType==="image/webp") return buffer.length>=12&&buffer.toString("ascii",0,4)==="RIFF"&&buffer.toString("ascii",8,12)==="WEBP";
  if(contentType==="image/avif") return buffer.length>=12&&buffer.toString("ascii",4,8)==="ftyp"&&/(avif|avis|mif1)/.test(buffer.toString("ascii",8,16));
  return false;
}

function validBannerImageUrl(value) {
  const path=String(value||"");
  return /^\/campaign-templates\/(general|commercial)\.svg$/.test(path)||
    /^\/api\/media\/campaign-banners\/[a-f0-9-]+\.(jpg|png|webp|avif)$/i.test(path);
}

function normalizeBanner(record,previous={}) {
  const type=String(record.type??previous.type??"general");
  const imageUrl=String(record.image_url??previous.image_url??"");
  const altText=String(record.alt_text??previous.alt_text??"").trim();
  const targetHref=String(record.target_href??previous.target_href??"").trim();
  const sortOrder=Number(record.sort_order??previous.sort_order??0);
  const isActive=record.is_active===undefined?Number(previous.is_active??1):Number(Boolean(record.is_active));
  if(!["general","commercial"].includes(type)) throw new HttpError(400,"Jenis banner harus Umum atau Komersial.");
  if(!validBannerImageUrl(imageUrl)) throw new HttpError(400,"Sumber gambar banner tidak valid.");
  if(altText.length<3||altText.length>180) throw new HttpError(400,"Teks alternatif gambar harus 3–180 karakter.");
  if(targetHref&&!(targetHref.startsWith("#")||(/^\/(?!\/)/.test(targetHref))||/^https:\/\//i.test(targetHref))) {
    throw new HttpError(400,"Link banner harus berupa path internal, anchor, atau URL HTTPS.");
  }
  if(!Number.isInteger(sortOrder)||sortOrder<0||sortOrder>9999) throw new HttpError(400,"Urutan banner harus bilangan bulat 0–9999.");
  return {type,image_url:imageUrl,alt_text:altText,target_href:targetHref,is_active:isActive,sort_order:sortOrder};
}

function removeBannerMedia(imageUrl) {
  const match=String(imageUrl||"").match(/^\/api\/media\/campaign-banners\/([a-f0-9-]+\.(?:jpg|png|webp|avif))$/i);
  if(!match) return;
  const filePath=resolve(BANNER_MEDIA_DIR,match[1]);
  if(filePath.startsWith(BANNER_MEDIA_DIR+sep)&&existsSync(filePath)) unlinkSync(filePath);
}

function serveMessageAttachment(req,res,attachmentId) {
  const viewer=requireUser(currentUser(req));
  if(!/^[a-f0-9-]{36}$/i.test(attachmentId)) throw new HttpError(404,"Gambar pesan tidak ditemukan.");
  const attachment=db.prepare("SELECT a.id,a.message_id,a.storage_name,a.mime_type,a.size_bytes,a.view_mode,a.created_at,m.conversation_id,m.sender_id FROM message_attachments a JOIN messages m ON m.id=a.message_id WHERE a.id=?").get(attachmentId);
  if(!attachment) throw new HttpError(404,"Gambar pesan tidak ditemukan.");
  getConversationForMember(attachment.conversation_id,viewer.id);

  if(attachment.sender_id!==viewer.id&&(attachment.view_mode==="once"||attachment.view_mode==="twice")) {
    const limit=attachment.view_mode==="once"?1:2;
    const count=db.prepare("SELECT view_count FROM message_attachment_views WHERE attachment_id=? AND viewer_id=?")
      .get(attachment.id,viewer.id)?.view_count||0;
    if(count>=limit) throw new HttpError(410,"Batas melihat gambar ini sudah habis.","ATTACHMENT_VIEW_EXPIRED");
    db.prepare("INSERT INTO message_attachment_views (attachment_id,viewer_id,view_count,last_viewed_at) VALUES (?,?,1,?) ON CONFLICT(attachment_id,viewer_id) DO UPDATE SET view_count=message_attachment_views.view_count+1,last_viewed_at=excluded.last_viewed_at")
      .run(attachment.id,viewer.id,now());
  }

  const filename=attachment.storage_name;
  if(!/^[a-f0-9-]{36}\.(jpg|png|webp|avif)$/i.test(filename)) throw new HttpError(404,"Gambar pesan tidak ditemukan.");
  const filePath=resolve(MESSAGE_MEDIA_DIR,filename);
  if(!filePath.startsWith(MESSAGE_MEDIA_DIR+sep)||!existsSync(filePath)||!statSync(filePath).isFile()) throw new HttpError(404,"Gambar pesan tidak ditemukan.");
  const size=statSync(filePath).size;
  if(size!==attachment.size_bytes) throw new HttpError(410,"File gambar tidak utuh.","ATTACHMENT_CORRUPT");
  res.writeHead(200,{
    "Content-Type":attachment.mime_type,
    "Content-Length":size,
    "Cache-Control":"private, no-store, max-age=0",
    "Pragma":"no-cache",
    "X-Content-Type-Options":"nosniff",
    "Cross-Origin-Resource-Policy":"same-origin",
    "Content-Security-Policy":"default-src 'none'; sandbox"
  });
  createReadStream(filePath).pipe(res);
  return true;
}

async function uploadMessageAttachment(req,res,user,conversationId) {
  sameOrigin(req);
  const actor=requireUser(user);
  rateLimit(req,"message_attachment_upload",12,15*60_000);
  const conversation=getConversationForMember(conversationId,actor.id);
  assertMessagePeerAllowed(actor.id,conversation.contact_id);
  const contentType=String(req.headers["content-type"]||"").split(";")[0].trim().toLowerCase();
  const extension=imageExtensionFromContentType(contentType);
  if(!extension) throw new HttpError(415,"Gambar harus JPG, PNG, WebP, atau AVIF.","UNSUPPORTED_ATTACHMENT_TYPE");
  const viewMode=String(req.headers["x-gicomm-view-mode"]||"full").toLowerCase();
  if(!["once","twice","spoiler","full"].includes(viewMode)) throw new HttpError(400,"Mode tampilan gambar tidak valid.","INVALID_ATTACHMENT_MODE");
  const buffer=await readBinaryBody(req,MAX_MESSAGE_ATTACHMENT);
  if(!imageSignatureMatches(buffer,contentType)) throw new HttpError(415,"Isi file tidak cocok dengan format gambar.","INVALID_ATTACHMENT_IMAGE");
  mkdirSync(MESSAGE_MEDIA_DIR,{recursive:true});
  const id=randomUUID();
  const filename=id+"."+extension;
  const path=resolve(MESSAGE_MEDIA_DIR,filename);
  if(!path.startsWith(MESSAGE_MEDIA_DIR+sep)) throw new HttpError(400,"Lokasi file tidak valid.");
  writeFileSync(path,buffer,{flag:"wx"});
  const messageId=randomUUID(),created=now();
  try {
    db.transaction(()=>{
      db.prepare("INSERT INTO messages (id,conversation_id,sender_id,body,created_at) VALUES (?,?,?,?,?)")
        .run(messageId,conversation.id,actor.id,"[Image attachment]",created);
      db.prepare("INSERT INTO message_attachments (id,message_id,storage_name,mime_type,size_bytes,view_mode,created_at) VALUES (?,?,?,?,?,?,?)")
        .run(id,messageId,filename,contentType,buffer.length,viewMode,created);
      db.prepare("UPDATE conversations SET updated_at=? WHERE id=?").run(created,conversation.id);
      db.prepare("UPDATE conversation_members SET last_read_at=? WHERE conversation_id=? AND user_id=?")
        .run(created,conversation.id,actor.id);
    })();
  } catch(error) {
    try{unlinkSync(path);}catch{}
    throw error;
  }
  return send(res,201,{data:{
    id:messageId,conversation_id:conversation.id,sender_id:actor.id,body:"",
    created_at:created,
    attachments:[{id,mime_type:contentType,size_bytes:buffer.length,view_mode:viewMode,created_at:created}]
  }});
}

function serveProfileAvatar(req,res,filename) {
  if(!/^[a-f0-9-]{36}\.(jpg|png|webp)$/i.test(filename)) {
    throw new HttpError(404,"Gambar profil tidak ditemukan.","PROFILE_AVATAR_NOT_FOUND");
  }
  const imageUrl="/api/media/profile-avatars/"+filename;
  const linked=db.prepare("SELECT 1 FROM profiles WHERE avatar_path=? LIMIT 1").get(imageUrl);
  if(!linked) throw new HttpError(404,"Gambar profil tidak tersedia.","PROFILE_AVATAR_NOT_FOUND");
  const filePath=resolve(PROFILE_AVATAR_DIR,filename);
  if(!filePath.startsWith(PROFILE_AVATAR_DIR+sep)||!existsSync(filePath)||!statSync(filePath).isFile()) {
    throw new HttpError(404,"Gambar profil tidak ditemukan.","PROFILE_AVATAR_NOT_FOUND");
  }
  const size=statSync(filePath).size;
  const extension=extname(filePath).toLowerCase();
  const contentType=({".jpg":"image/jpeg",".png":"image/png",".webp":"image/webp"})[extension];
  res.writeHead(200,{
    "Content-Type":contentType,
    "Content-Length":size,
    "Cache-Control":"public, max-age=86400, immutable",
    "X-Content-Type-Options":"nosniff",
    "Cross-Origin-Resource-Policy":"same-origin",
  });
  createReadStream(filePath).pipe(res);
  return true;
}

async function uploadProfileAvatar(req,res,user,profileId) {
  sameOrigin(req);
  const actor=requireUser(user);
  if(profileId!==actor.id&&actor.role!=="admin") {
    throw new HttpError(403,"You can only update your own profile image.","PROFILE_AVATAR_FORBIDDEN");
  }
  rateLimit(req,"profile_avatar_upload",12,60*60_000);
  const contentType=String(req.headers["content-type"]||"").split(";")[0].trim().toLowerCase();
  const allowed={
    "image/jpeg":{extension:"jpg",valid:(buffer)=>buffer.length>=3&&buffer[0]===0xff&&buffer[1]===0xd8&&buffer[2]===0xff},
    "image/png":{extension:"png",valid:(buffer)=>buffer.length>=8&&buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))},
    "image/webp":{extension:"webp",valid:(buffer)=>buffer.length>=12&&buffer.toString("ascii",0,4)==="RIFF"&&buffer.toString("ascii",8,12)==="WEBP"},
  }[contentType];
  if(!allowed) throw new HttpError(415,"Gunakan gambar PNG, JPEG, atau WebP.","PROFILE_AVATAR_TYPE");
  const buffer=await readBinaryBody(req,MAX_PROFILE_AVATAR);
  if(!buffer.length||!allowed.valid(buffer)) {
    throw new HttpError(400,"File tidak dikenali sebagai gambar yang valid.","PROFILE_AVATAR_INVALID");
  }

  mkdirSync(PROFILE_AVATAR_DIR,{recursive:true});
  const filename=randomUUID()+"."+allowed.extension;
  const filePath=resolve(PROFILE_AVATAR_DIR,filename);
  const avatarPath="/api/media/profile-avatars/"+filename;
  const existing=db.prepare("SELECT avatar_path FROM profiles WHERE id=?").get(profileId);
  if(!existing) throw new HttpError(404,"Profil akun tidak ditemukan.","PROFILE_NOT_FOUND");

  try {
    writeFileSync(filePath,buffer,{flag:"wx"});
    db.prepare("UPDATE profiles SET avatar_path=?,updated_at=? WHERE id=?").run(avatarPath,now(),profileId);
  } catch(error) {
    try { if(existsSync(filePath)) unlinkSync(filePath); } catch {}
    throw error;
  }

  const oldPath=String(existing.avatar_path||"");
  const oldMatch=oldPath.match(/^\/api\/media\/profile-avatars\/([a-f0-9-]{36}\.(?:jpg|png|webp))$/i);
  if(oldMatch&&oldMatch[1]!==filename) {
    const oldFile=resolve(PROFILE_AVATAR_DIR,oldMatch[1]);
    if(oldFile.startsWith(PROFILE_AVATAR_DIR+sep)&&existsSync(oldFile)) {
      try { unlinkSync(oldFile); } catch(error) {
        console.warn("A previous profile avatar could not be cleaned up:",error?.message||error);
      }
    }
  }
  return send(res,201,{data:{avatar_path:avatarPath,avatar_url:avatarPath,mime_type:contentType,size_bytes:buffer.length}});
}

function serveCampaignMedia(req,res,filename) {
  if(!/^[a-f0-9-]+\.(jpg|png|webp|avif)$/i.test(filename)) throw new HttpError(404,"Gambar banner tidak ditemukan.");
  const imageUrl="/api/media/campaign-banners/"+filename;
  const viewer=currentUser(req);
  const used=db.prepare("SELECT 1 FROM campaign_banners WHERE image_url=? AND (is_active=1 OR ?='admin') LIMIT 1").get(imageUrl,viewer?.role||"");
  if(!used) throw new HttpError(404,"Gambar banner tidak tersedia.");
  const filePath=resolve(BANNER_MEDIA_DIR,filename);
  if(!filePath.startsWith(BANNER_MEDIA_DIR+sep)||!existsSync(filePath)||!statSync(filePath).isFile()) throw new HttpError(404,"Gambar banner tidak ditemukan.");
  const size=statSync(filePath).size;
  const extension=extname(filePath).toLowerCase();
  const contentType=({".jpg":"image/jpeg",".png":"image/png",".webp":"image/webp",".avif":"image/avif"})[extension];
  res.writeHead(200,{"Content-Type":contentType,"Content-Length":size,"Cache-Control":"public, max-age=86400, immutable","X-Content-Type-Options":"nosniff","Cross-Origin-Resource-Policy":"same-origin"});
  createReadStream(filePath).pipe(res);
  return true;
}

async function loadGoogleJwks() {
  if(googleJwksCache.expiresAt>Date.now()&&googleJwksCache.keys.length) return googleJwksCache.keys;
  const response=await fetch(GOOGLE_JWKS_URL,{headers:{Accept:"application/json"},signal:AbortSignal.timeout(6000)});
  if(!response.ok) throw new HttpError(503,"Layanan verifikasi Google sedang tidak tersedia.","GOOGLE_KEYS_UNAVAILABLE");
  const payload=await response.json();
  if(!Array.isArray(payload.keys)) throw new HttpError(503,"Kunci verifikasi Google tidak valid.","GOOGLE_KEYS_INVALID");
  const cacheControl=response.headers.get("cache-control")||"";
  const maxAge=Number(cacheControl.match(/max-age=(\d+)/i)?.[1]||3600);
  googleJwksCache={keys:payload.keys,expiresAt:Date.now()+Math.min(Math.max(maxAge,60),86400)*1000};
  return googleJwksCache.keys;
}

async function verifyGoogleCredential(token,expectedNonce) {
  if(typeof token!=="string"||token.length>16000) throw new HttpError(400,"Kredensial Google tidak valid.","GOOGLE_CREDENTIAL_INVALID");
  const pieces=token.split(".");
  if(pieces.length!==3) throw new HttpError(401,"Kredensial Google tidak valid.","GOOGLE_TOKEN_INVALID");
  let header,claims;
  try {
    header=JSON.parse(Buffer.from(pieces[0],"base64url").toString("utf8"));
    claims=JSON.parse(Buffer.from(pieces[1],"base64url").toString("utf8"));
  } catch {
    throw new HttpError(401,"Kredensial Google tidak valid.","GOOGLE_TOKEN_INVALID");
  }
  if(header.alg!=="RS256"||!header.kid) throw new HttpError(401,"Algoritma token Google tidak didukung.","GOOGLE_TOKEN_ALGORITHM");
  let keys=await loadGoogleJwks();
  let jwk=keys.find((key)=>key.kid===header.kid&&key.kty==="RSA"&&key.use==="sig");
  if(!jwk) {
    googleJwksCache.expiresAt=0;
    keys=await loadGoogleJwks();
    jwk=keys.find((key)=>key.kid===header.kid&&key.kty==="RSA"&&key.use==="sig");
  }
  if(!jwk) throw new HttpError(401,"Kunci tanda tangan Google tidak dikenal.","GOOGLE_TOKEN_KEY");
  let signatureValid=false;
  try {
    const publicKey=createPublicKey({key:jwk,format:"jwk"});
    signatureValid=cryptoVerify("RSA-SHA256",Buffer.from(pieces[0]+"."+pieces[1]),publicKey,Buffer.from(pieces[2],"base64url"));
  } catch {
    signatureValid=false;
  }
  if(!signatureValid) throw new HttpError(401,"Tanda tangan Google tidak valid.","GOOGLE_TOKEN_SIGNATURE");

  const clientId=String(process.env.GOOGLE_CLIENT_ID||"");
  const audience=Array.isArray(claims.aud)?claims.aud:[claims.aud];
  const currentSeconds=Math.floor(Date.now()/1000);
  if(!clientId||!audience.includes(clientId)) throw new HttpError(401,"Token Google tidak ditujukan untuk Gicomm.","GOOGLE_TOKEN_AUDIENCE");
  if(!["accounts.google.com","https://accounts.google.com"].includes(claims.iss)) throw new HttpError(401,"Penerbit token Google tidak valid.","GOOGLE_TOKEN_ISSUER");
  if(!Number.isFinite(claims.exp)||claims.exp<=currentSeconds) throw new HttpError(401,"Kredensial Google sudah kedaluwarsa.","GOOGLE_TOKEN_EXPIRED");
  if(claims.iat&&claims.iat>currentSeconds+120) throw new HttpError(401,"Waktu kredensial Google tidak valid.","GOOGLE_TOKEN_TIME");
  if(claims.email_verified!==true&&claims.email_verified!=="true") throw new HttpError(401,"Email Google belum terverifikasi.","GOOGLE_EMAIL_UNVERIFIED");
  if(!emailPattern.test(String(claims.email||""))||!String(claims.sub||"")) throw new HttpError(401,"Profil Google tidak lengkap.","GOOGLE_PROFILE_INVALID");
  const nonceKey=sha256(String(claims.nonce||""));
  const expiry=googleNonceChallenges.get(nonceKey);
  if(!expectedNonce||nonceKey!==sha256(expectedNonce)||!expiry||expiry<Date.now()) {
    googleNonceChallenges.delete(nonceKey);
    throw new HttpError(401,"Permintaan Google sudah kedaluwarsa. Muat ulang halaman lalu coba lagi.","GOOGLE_NONCE_INVALID");
  }
  googleNonceChallenges.delete(nonceKey);
  return {sub:String(claims.sub),email:String(claims.email).trim().toLowerCase(),name:String(claims.name||"").trim().slice(0,80)};
}

function googleConfig(res) {
  const clientId=String(process.env.GOOGLE_CLIENT_ID||"").trim();
  if(!clientId) return send(res,200,{enabled:false,reason:"GOOGLE_CLIENT_ID belum dikonfigurasi."});
  const nowMs=Date.now();
  for(const [key,expiry] of googleNonceChallenges) if(expiry<=nowMs) googleNonceChallenges.delete(key);
  const nonce=randomBytes(24).toString("base64url");
  googleNonceChallenges.set(sha256(nonce),nowMs+5*60_000);
  return send(res,200,{enabled:true,client_id:clientId,nonce});
}

function signInGoogleUser(res,profile,body={}) {
  const created=now();
  let user=db.prepare("SELECT * FROM users WHERE google_sub=?").get(profile.sub);
  if(!user) {
    const byEmail=db.prepare("SELECT * FROM users WHERE email=? COLLATE NOCASE").get(profile.email);
    if(byEmail) {
      if(byEmail.google_sub&&byEmail.google_sub!==profile.sub) throw new HttpError(409,"Email ini sudah terhubung ke akun Google lain.","GOOGLE_ACCOUNT_LINK_CONFLICT");
      if(!byEmail.google_sub) db.prepare("UPDATE users SET google_sub=? WHERE id=?").run(profile.sub,byEmail.id);
      user=db.prepare("SELECT * FROM users WHERE id=?").get(byEmail.id);
    } else {
      if(marketplaceSetting("buyer_registration_enabled")==="0") throw new HttpError(503,"New account registration is currently closed.","REGISTRATION_CLOSED");
      const settings=validatePolicyConsent(body);
      const {favoriteCategories,discoverySource}=validateOnboardingPreferences(body);
      const id=randomUUID();
      const displayName=profile.name||profile.email.split("@")[0]||"Gicomm user";
      const username=slugify(profile.email.split("@")[0]).slice(0,28)+"-"+id.slice(0,6);
      const randomPassword=randomBytes(48).toString("base64url");
      db.transaction(()=>{
        db.prepare("INSERT INTO users (id,email,password_hash,display_name,role,is_active,created_at,google_sub) VALUES (?,?,?,?,'buyer',1,?,?)")
          .run(id,profile.email,hashPassword(randomPassword),displayName,created,profile.sub);
        db.prepare("INSERT INTO profiles (id,username,display_name,bio,website_url,created_at,updated_at) VALUES (?,?,?,'','',?,?)")
          .run(id,username,displayName,created,created);
        db.prepare("INSERT INTO user_onboarding (user_id,favorite_categories_json,discovery_source,completed_at) VALUES (?,?,?,?)")
          .run(id,JSON.stringify(favoriteCategories),discoverySource,created);
        const accept=db.prepare("INSERT INTO policy_acceptances (user_id,policy_key,policy_version,accepted_at) VALUES (?,?,?,?)");
        accept.run(id,"terms",settings.terms_version,created);
        accept.run(id,"privacy",settings.privacy_version,created);
      })();
      user=db.prepare("SELECT * FROM users WHERE id=?").get(id);
    }
  }
  if(!user||!user.is_active) throw new HttpError(403,"Akun Gicomm ini tidak aktif.","ACCOUNT_DISABLED");
  db.prepare("UPDATE users SET last_sign_in_at=? WHERE id=?").run(created,user.id);
  const session=issueSession(res,user.id);
  const updated=db.prepare("SELECT * FROM users WHERE id=?").get(user.id);
  return send(res,200,{data:{user:publicUser(updated),session}});
}

async function uploadCampaignBanner(req,res,user,bannerId) {
  sameOrigin(req);
  requireRole(user,["admin"]);
  rateLimit(req,"banner_upload",12,15*60_000);
  const banner=db.prepare("SELECT * FROM campaign_banners WHERE id=?").get(bannerId);
  if(!banner) throw new HttpError(404,"Banner tidak ditemukan.");
  const contentType=String(req.headers["content-type"]||"").split(";")[0].trim().toLowerCase();
  const extension=imageExtensionFromContentType(contentType);
  if(!extension) throw new HttpError(415,"Format gambar harus JPG, PNG, WebP, atau AVIF.");
  const buffer=await readBinaryBody(req);
  if(!imageSignatureMatches(buffer,contentType)) throw new HttpError(415,"Isi file tidak sesuai dengan tipe gambar.");
  mkdirSync(BANNER_MEDIA_DIR,{recursive:true});
  const filename=randomUUID()+"."+extension;
  const path=resolve(BANNER_MEDIA_DIR,filename);
  if(!path.startsWith(BANNER_MEDIA_DIR+sep)) throw new HttpError(400,"Lokasi file tidak valid.");
  writeFileSync(path,buffer,{flag:"wx"});
  const imageUrl="/api/media/campaign-banners/"+filename;
  try {
    db.prepare("UPDATE campaign_banners SET image_url=?,updated_at=? WHERE id=?").run(imageUrl,now(),bannerId);
  } catch(error) {
    try{unlinkSync(path);}catch{}
    throw error;
  }
  removeBannerMedia(banner.image_url);
  audit(user,"campaign_banner.image_replaced","campaign_banner",bannerId,{content_type:contentType,size_bytes:buffer.length});
  return send(res,200,{data:{id:bannerId,image_url:imageUrl,content_type:contentType,size_bytes:buffer.length}});
}

function validateProduct(p) {
  const title=String(p.title||"").trim();
  const slug=slugify(p.slug||title);
  const description=String(p.description||"").trim();
  const price=Number(p.price);
  const typeId=String(p.product_type_id||"");
  const categoryId=String(p.category_id||"");
  if(title.length<3||title.length>120) throw new HttpError(400,"Nama produk harus 3–120 karakter.");
  if(!slug) throw new HttpError(400,"Slug produk tidak valid.");
  if(description.length>5000) throw new HttpError(400,"Deskripsi maksimal 5.000 karakter.");
  const safety=inspectMarketplaceContent({title,description});
  if(!safety.safe) throw new HttpError(422,safety.findings[0].message,"CONTENT_REVIEW_REQUIRED");
  if(!Number.isSafeInteger(price)||price<0||price>2_000_000_000) throw new HttpError(400,"Harga harus bilangan bulat IDR yang valid.");
  const mapping=db.prepare("SELECT 1 FROM product_type_categories m JOIN product_types t ON t.id=m.product_type_id AND t.is_active=1 JOIN categories c ON c.id=m.category_id AND c.is_active=1 WHERE m.product_type_id=? AND m.category_id=?").get(typeId,categoryId);
  if(!mapping) throw new HttpError(400,"Kategori tidak aktif atau belum dipetakan ke jenis produk.");
  return {title,slug,description,price,product_type_id:typeId,category_id:categoryId,currency:"IDR"};
}

function parseProductList(value,maxItems,maxLength){
  let entries=value;
  if(typeof entries==="string"){
    const trimmed=entries.trim();
    if(!trimmed) return [];
    try { const parsed=JSON.parse(trimmed); entries=Array.isArray(parsed)?parsed:trimmed.split(/\r?\n/); }
    catch { entries=trimmed.split(/\r?\n/); }
  }
  if(!Array.isArray(entries)) entries=[];
  return entries.slice(0,maxItems).map((entry)=>String(entry??"").trim().slice(0,maxLength)).filter(Boolean);
}
function parseIncludedFiles(value){
  let entries=value;
  if(typeof entries==="string"){
    const trimmed=entries.trim();
    if(!trimmed) return [];
    try { const parsed=JSON.parse(trimmed); entries=Array.isArray(parsed)?parsed:trimmed.split(/\r?\n/); }
    catch { entries=trimmed.split(/\r?\n/); }
  }
  if(!Array.isArray(entries)) entries=[];
  return entries.slice(0,20).map((entry)=>{
    const rawPath=String(typeof entry==="string"?entry:(entry?.path||entry?.name||"")).trim().replace(/\\/g,"/");
    const parts=rawPath.split("/").map(part=>part.trim()).filter(Boolean);
    const safePath=parts.length>0&&parts.length<=8&&parts.every(part=>part!=="."&&part!==".."&&part.length<=100&&!/[<>:"|?*\\x00-\\x1f]/.test(part));
    if(!safePath) return null;
    const path=parts.join("/");
    return {path:path.slice(0,400),name:String(entry?.name||parts.at(-1)||"").trim().slice(0,140),detail:String(entry?.detail||"").trim().slice(0,280)};
  }).filter((entry)=>entry&&entry.name);
}
function normalizeProductDetails(record){
  const productId=String(record.product_id||"").trim();
  if(!productId) throw new HttpError(400,"Product ID is required for listing details.");
  const tagline=String(record.tagline||"").trim();
  const licenseType=String(record.license_type||"Personal use").trim();
  const versionLabel=String(record.version_label||"").trim();
  const updatePolicy=String(record.update_policy||"").trim();
  const supportPolicy=String(record.support_policy||"").trim();
  if(tagline.length>240||licenseType.length>100||versionLabel.length>60||updatePolicy.length>1000||supportPolicy.length>1000) {
    throw new HttpError(400,"One or more product detail fields exceed the allowed length.");
  }
  const highlights=parseProductList(record.highlights??record.highlights_json,12,220);
  const includedFiles=parseIncludedFiles(record.included_files??record.included_files_json);
  const requirements=parseProductList(record.requirements??record.requirements_json,12,220);
  const compatibility=parseProductList(record.compatibility??record.compatibility_json,12,180);
  const languages=parseProductList(record.languages??record.languages_json,10,60);
  const safety=inspectMarketplaceContent({tagline,highlights,included_files:includedFiles.map(file=>[file.path,file.name,file.detail].join(" ")),requirements,compatibility,languages,update_policy:updatePolicy,support_policy:supportPolicy});
  if(!safety.safe) throw new HttpError(422,safety.findings[0].message,"CONTENT_REVIEW_REQUIRED");
  return {
    product_id:productId,tagline,highlights_json:JSON.stringify(highlights),
    included_files_json:JSON.stringify(includedFiles),requirements_json:JSON.stringify(requirements),
    compatibility_json:JSON.stringify(compatibility),languages_json:JSON.stringify(languages),
    license_type:licenseType,version_label:versionLabel,update_policy:updatePolicy,support_policy:supportPolicy
  };
}
function normalizeProductAsset(record){
  const productId=String(record.product_id||"").trim();
  const assetPath=String(record.asset_path||"").trim();
  const kind=String(record.asset_kind||"").trim().toLowerCase();
  const altText=String(record.alt_text||"").trim();
  const sortOrder=Number(record.sort_order??0);
  const safeExternal = /^https:\/\/[^\s]{4,2000}$/i.test(assetPath);
  const safeLocal = /^\/(?:assets|api\/media)\/[a-z0-9_./%-]{1,1900}$/i.test(assetPath);
  const safeStorage = /^[a-z0-9][a-z0-9_./%-]{0,1900}$/i.test(assetPath) && !assetPath.includes("..");
  if(!productId||!(safeExternal||safeLocal||safeStorage)) throw new HttpError(400,"Use a valid HTTPS media URL or a safe product storage path.");
  if(!["cover","gallery","video"].includes(kind)) throw new HttpError(400,"Media type must be cover, gallery, or video.");
  if(altText.length>300||!Number.isSafeInteger(sortOrder)||sortOrder<0||sortOrder>30) throw new HttpError(400,"Media description or order is invalid.");
  return {product_id:productId,asset_path:assetPath,asset_kind:kind,alt_text:altText,sort_order:sortOrder};
}

const COLUMNS={
  products:new Set(["id","seller_id","product_type_id","category_id","title","slug","description","price","currency","status","moderation_note","created_at","updated_at"]),
  product_details:new Set(["product_id","tagline","highlights_json","included_files_json","requirements_json","compatibility_json","languages_json","license_type","version_label","update_policy","support_policy","created_at","updated_at"]),
  product_reviews:new Set(["id","product_id","rating","title","body","status","is_verified_purchase","created_at","updated_at"]),
  categories:new Set(["id","name","slug","description","is_active","created_at","updated_at"]),
  product_types:new Set(["id","name","slug","description","is_active","created_at","updated_at"]),
  product_type_categories:new Set(["product_type_id","category_id"]),
  profiles:new Set(["id","username","display_name","avatar_path","bio","website_url","created_at","updated_at"]),
  saved_products:new Set(["user_id","product_id","created_at"]),
  product_assets:new Set(["id","product_id","asset_path","asset_kind","alt_text","sort_order","created_at"]),
  product_files:new Set(["id","product_id","object_path","file_name","mime_type","size_bytes","version","is_primary","created_at"]),
  product_revisions:new Set(["id","product_id","seller_id","proposed_title","proposed_slug","proposed_description","proposed_price","proposed_currency","seller_note","status","review_note","created_at","reviewed_at"]),
  campaign_banners:new Set(["id","type","image_url","alt_text","target_href","is_active","sort_order","created_at","updated_at"]),
  profile_follows:new Set(["follower_id","followed_id","created_at"]),
  product_likes:new Set(["user_id","product_id","created_at"]),
  product_comments:new Set(["id","product_id","user_id","body","status","created_at","updated_at"])
};
const PUBLIC_TABLES=new Set(["products","product_details","product_reviews","categories","product_types","product_type_categories","profiles","product_assets","campaign_banners","profile_follows","product_likes","product_comments"]);
const ADMIN_TABLES=new Set(["products","categories","product_types","product_type_categories","product_revisions","campaign_banners"]);
function columnsFor(table,columns,user) {
  const allowed=COLUMNS[table];
  const requested=!columns||columns==="*"?[...allowed]:String(columns).split(",").map(x=>x.trim());
  for(const col of requested) if(!allowed.has(col)) throw new HttpError(400,"Kolom tidak dikenal: "+col,"INVALID_COLUMN");
  if(table==="profiles"&&user?.role!=="admin"&&requested.some(col=>!["id","display_name"].includes(col))){
    throw new HttpError(403,"Hanya informasi publik kreator yang dapat dibaca.");
  }
  return requested;
}
function filtersFor(table,filters=[]) {
  if(!Array.isArray(filters)||filters.length>20) throw new HttpError(400,"Filter tidak valid.");
  const normalizeValue=(value)=>{
    if(typeof value==="boolean") return Number(value);
    if(value===null||typeof value==="string") return value;
    if(typeof value==="number"&&Number.isFinite(value)) return value;
    throw new HttpError(400,"Nilai filter tidak valid.","INVALID_FILTER");
  };
  return filters.map(f=>{
    const column=String(f.column||"");
    if(!COLUMNS[table].has(column)) throw new HttpError(400,"Kolom filter tidak dikenal.");
    if(f.op==="eq") return {column,op:"eq",value:normalizeValue(f.value)};
    if(f.op==="in"&&Array.isArray(f.value)&&f.value.length<=200) return {column,op:"in",value:f.value.map(normalizeValue)};
    throw new HttpError(400,"Operator filter tidak didukung.");
  });
}
function whereFor(table,filters,user) {
  const clauses=[]; const params=[];
  for(const f of filters){
    if(f.op==="eq"){clauses.push('"'+f.column+'" = ?');params.push(f.value);}
    else if(f.value.length){clauses.push('"'+f.column+'" IN ('+f.value.map(()=>"?").join(",")+')');params.push(...f.value);}
    else clauses.push("1=0");
  }
  if(table==="products"){
    if(user?.role==="admin"){}
    else if(user?.role==="seller"){clauses.push("(status='published' OR seller_id=?)");params.push(user.id);}
    else clauses.push("status='published'");
  }else if(table==="categories"||table==="product_types"){
    if(user?.role!=="admin") clauses.push("is_active=1");
  }else if(table==="product_type_categories"){
    if(user?.role!=="admin") clauses.push("EXISTS (SELECT 1 FROM product_types t JOIN categories c ON c.id=product_type_categories.category_id WHERE t.id=product_type_categories.product_type_id AND t.is_active=1 AND c.is_active=1)");
  }else if(table==="saved_products"){
    requireUser(user);clauses.push("user_id=?");params.push(user.id);
  }else if(table==="product_revisions"){
    requireRole(user,["seller","admin"]);
    if(user.role!=="admin"){clauses.push("seller_id=?");params.push(user.id);}
  }else if(table==="product_details"){
    if(user?.role==="seller") {
      clauses.push("EXISTS (SELECT 1 FROM products p WHERE p.id=product_details.product_id AND (p.status='published' OR (p.seller_id=? AND p.status='draft')))");
      params.push(user.id);
    }else if(user?.role!=="admin") {
      clauses.push("EXISTS (SELECT 1 FROM products p WHERE p.id=product_details.product_id AND p.status='published')");
    }
  }else if(table==="product_reviews"){
    if(user?.role!=="admin") {
      clauses.push("status='published'");
      clauses.push("EXISTS (SELECT 1 FROM products p WHERE p.id=product_reviews.product_id AND p.status='published')");
    }
  }else if(table==="campaign_banners"){
    if(user?.role!=="admin") clauses.push("is_active=1");
  }else if(table==="product_comments"){
    if(user?.role!=="admin"){
      if(user?.id){
        clauses.push("(status='published' OR (user_id=? AND status='pending'))");
        params.push(user.id);
      }else{
        clauses.push("status='published'");
      }
    }
  }
  return {sql:clauses.length?" WHERE "+clauses.join(" AND "):"",params};
}
function enforcePermission(table,action,user) {
  if(!COLUMNS[table]) throw new HttpError(404,"Resource marketplace tidak ditemukan.");
  if(action==="select"){
    if(!PUBLIC_TABLES.has(table)) requireUser(user);
    if(table==="product_revisions") requireRole(user,["seller","admin"]);
    if(table==="product_files") requireRole(user,["admin"]);
    if(table==="saved_products") requireUser(user);
    return;
  }
  if(table==="product_reviews"&&action==="insert"){
    requireRole(user,["buyer","seller"]);
    return;
  }
  if(table==="saved_products"){
    requireUser(user);
    if(action==="insert"||action==="delete") return;
  }
  if(table==="profile_follows"){
    requireUser(user);
    if(action==="insert"||action==="delete") return;
  }
  if(table==="product_likes"){
    requireUser(user);
    if(action==="insert"||action==="delete") return;
  }
  if(table==="product_comments"){
    if(action==="insert"||action==="delete") { requireUser(user); return; }
    if(action==="update") { requireRole(user,["admin"]); return; }
  }
  if(table==="products"){
    requireRole(user,["seller","admin"]);
    if(action==="insert"||action==="update") return;
  }
  if(table==="product_details"){
    requireRole(user,["seller","admin"]);
    if(action==="insert") return;
  }
  if(table==="product_assets"){
    requireRole(user,["seller","admin"]);
    if(["insert","update","delete"].includes(action)) return;
  }
  if(ADMIN_TABLES.has(table)&&user?.role==="admin"){
    if(table==="product_revisions"&&action!=="update") throw new HttpError(405,"Aksi moderasi tidak tersedia.");
    if(["insert","update","delete"].includes(action)) return;
  }
  throw new HttpError(403,"Operasi tidak diizinkan pada resource ini.","OPERATION_FORBIDDEN");
}
function queryCatalogWishlist(res,body,user) {
  const owner=requireUser(user);
  const action=String(body.action||"select");
  if(!["select","insert","delete"].includes(action)) {
    throw new HttpError(400,"Operasi wishlist katalog tidak dikenal.","INVALID_WISHLIST_ACTION");
  }
  const filters=Array.isArray(body.filters)?body.filters:[];
  let productIds=null;
  for(const filter of filters) {
    if(!filter||!["eq","in"].includes(filter.op)||!["user_id","product_id"].includes(String(filter.column))) {
      throw new HttpError(400,"Filter wishlist tidak valid.","INVALID_WISHLIST_FILTER");
    }
    if(filter.column==="user_id") {
      const requested=filter.op==="eq"?String(filter.value||""):null;
      if(requested!==null&&requested!==owner.id) throw new HttpError(403,"Wishlist hanya dapat diakses pemilik akun.","FORBIDDEN");
      if(filter.op==="in"&&(!Array.isArray(filter.value)||!filter.value.map(String).includes(owner.id))) {
        throw new HttpError(403,"Wishlist hanya dapat diakses pemilik akun.","FORBIDDEN");
      }
    }
    if(filter.column==="product_id") {
      const values=filter.op==="eq"?[String(filter.value||"")]:Array.isArray(filter.value)?filter.value.map(String):[];
      if(!values.length||values.length>100||values.some((value)=>!value||value.length>80)) {
        throw new HttpError(400,"ID produk wishlist tidak valid.","INVALID_PRODUCT_ID");
      }
      productIds=[...new Set([...(productIds||[]),...values])];
    }
  }

  if(action==="select") {
    let rows;
    if(productIds?.length) {
      const marks=productIds.map(()=>"?").join(",");
      rows=db.prepare("SELECT user_id,product_id,created_at FROM saved_catalog_products WHERE user_id=? AND product_id IN ("+marks+") ORDER BY created_at DESC").all(owner.id,...productIds);
    } else {
      rows=db.prepare("SELECT user_id,product_id,created_at FROM saved_catalog_products WHERE user_id=? ORDER BY created_at DESC LIMIT 500").all(owner.id);
    }
    const requestedColumns=String(body.columns||"*").split(",").map((column)=>column.trim());
    const allowed=new Set(["user_id","product_id","created_at"]);
    if(requestedColumns.some((column)=>column!=="*"&&!allowed.has(column))) {
      throw new HttpError(400,"Kolom wishlist tidak valid.","INVALID_WISHLIST_COLUMNS");
    }
    const columns=requestedColumns.includes("*")?["user_id","product_id","created_at"]:requestedColumns;
    const data=rows.map((row)=>Object.fromEntries(columns.map((column)=>[column,row[column]])));
    if(body.head) return send(res,200,{data:null,count:data.length});
    if(body.single==="single"&&data.length!==1) throw new HttpError(406,"Data wishlist tidak tunggal.","NOT_SINGLE");
    if(body.single==="maybe"&&data.length>1) throw new HttpError(406,"Data wishlist tidak tunggal.","NOT_SINGLE");
    return send(res,200,{data:body.single?data[0]||null:data,count:data.length});
  }

  if(action==="insert") {
    const record=body.payload;
    const productId=String(record?.product_id||"");
    if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(productId)) {
      throw new HttpError(400,"ID produk katalog tidak valid.","INVALID_PRODUCT_ID");
    }
    const created=now();
    const result=db.prepare("INSERT OR IGNORE INTO saved_catalog_products (user_id,product_id,created_at) VALUES (?,?,?)").run(owner.id,productId,created);
    const row=db.prepare("SELECT user_id,product_id,created_at FROM saved_catalog_products WHERE user_id=? AND product_id=?").get(owner.id,productId);
    return send(res,201,{data:body.returning?row:null,count:Number(result.changes)});
  }

  const marks=productIds?.length?productIds.map(()=>"?").join(","):null;
  const result=productIds?.length
    ?db.prepare("DELETE FROM saved_catalog_products WHERE user_id=? AND product_id IN ("+marks+")").run(owner.id,...productIds)
    :db.prepare("DELETE FROM saved_catalog_products WHERE user_id=?").run(owner.id);
  return send(res,200,{data:null,count:Number(result.changes)});
}

function queryData(res,table,body,user) {
  const action=String(body.action||"select");
  if(!["select","insert","update","delete"].includes(action)) throw new HttpError(400,"Operasi data tidak dikenal.");
  enforcePermission(table,action,user);
  const columns=columnsFor(table,body.columns||"*",user);
  const filters=filtersFor(table,body.filters||[]);
  const where=whereFor(table,filters,user);
  const sqlTable='"'+table+'"';

  if(action==="select"){
    if(table==="product_files"&&user?.role!=="admin") throw new HttpError(403,"Akses file belum tersedia pada fase P0.");
    let safeWhere=where;
    if(table==="product_assets"&&user?.role!=="admin"){
      const visibility=user?.role==="seller"
        ? "(p.status='published' OR (p.seller_id=? AND p.status='draft'))"
        : "p.status='published'";
      const visibilityParams=user?.role==="seller"?[...where.params,user.id]:where.params;
      safeWhere={sql:where.sql+(where.sql?" AND ":" WHERE ")+"EXISTS (SELECT 1 FROM products p WHERE p.id=product_assets.product_id AND "+visibility+")",params:visibilityParams};
    }
    const orders=Array.isArray(body.orders)?body.orders.slice(0,3).map(o=>{
      const col=String(o.column||"");if(!COLUMNS[table].has(col)) throw new HttpError(400,"Kolom pengurutan tidak dikenal.");
      return '"'+col+'" '+(o.ascending===false?"DESC":"ASC");
    }).join(", "):"";
    const authorColumn=table==="product_reviews"
      ? ", (SELECT display_name FROM users AS review_author WHERE review_author.id=product_reviews.reviewer_id) AS author"
      : table==="product_comments"
        ? ", (SELECT display_name FROM users AS comment_author WHERE comment_author.id=product_comments.user_id) AS author"
        : "";
    if(body.head){
      const countSql="SELECT COUNT(*) AS total FROM "+sqlTable+safeWhere.sql;
      const total=Number(db.prepare(countSql).get(...safeWhere.params)?.total||0);
      return send(res,200,{data:null,count:total});
    }
    const sql="SELECT "+columns.map(c=>'"'+c+'"').join(", ")+authorColumn+" FROM "+sqlTable+safeWhere.sql+(orders?" ORDER BY "+orders:"")+" LIMIT 500";
    const data=db.prepare(sql).all(...safeWhere.params);
    let result=data;
    if(body.single==="single"){
      if(result.length!==1) throw new HttpError(406,result.length?"Hasil tidak tunggal.":"Data tidak ditemukan.","NOT_SINGLE");
      result=result[0];
    }else if(body.single==="maybe"){
      if(result.length>1) throw new HttpError(406,"Hasil tidak tunggal.","NOT_SINGLE");
      result=result[0]||null;
    }
    return send(res,200,{data:result,count:data.length});
  }

  if(action==="insert"){
    const record=body.payload;
    if(!record||typeof record!=="object"||Array.isArray(record)) throw new HttpError(400,"Data baru tidak valid.");
    if(table==="product_reviews"){
      const actor=requireRole(user,["buyer","seller"]);
      const allowed=new Set(["product_id","rating","title","body"]);
      if(Object.keys(record).some(key=>!allowed.has(key))) throw new HttpError(400,"Field ulasan tidak diizinkan.");
      const productId=String(record.product_id||"").trim();
      const rating=Number(record.rating);
      const title=String(record.title||"").trim();
      const reviewBody=String(record.body||"").trim();
      if(!productId||!Number.isInteger(rating)||rating<1||rating>5) throw new HttpError(400,"Produk dan nilai ulasan 1–5 wajib diisi.");
      if(title.length>120||reviewBody.length<12||reviewBody.length>2000) throw new HttpError(400,"Judul maksimal 120 karakter dan isi ulasan harus 12–2.000 karakter.");
      const target=db.prepare("SELECT id,seller_id,status FROM products WHERE id=?").get(productId);
      if(!target) throw new HttpError(409,"Produk katalog ini belum tersambung ke basis data akun Gicomm. Ulasan akun real akan aktif setelah sinkronisasi katalog selesai.","PRODUCT_REVIEW_CATALOG_NOT_SYNCED");
      if(target.status!=="published") throw new HttpError(403,"Ulasan hanya dapat dikirim untuk produk yang sudah dipublikasikan.");
      if(target.seller_id===actor.id) throw new HttpError(403,"Penjual tidak dapat mengulas produknya sendiri.");
      const safety=inspectMarketplaceContent({title,body:reviewBody});
      if(!safety.safe) throw new HttpError(422,safety.findings[0].message,"CONTENT_REVIEW_REQUIRED");
      if(db.prepare("SELECT 1 FROM product_reviews WHERE product_id=? AND reviewer_id=?").get(productId,actor.id)) {
        throw new HttpError(409,"Akun ini sudah mengirim ulasan untuk produk tersebut.","REVIEW_ALREADY_EXISTS");
      }
      const id=randomUUID(),created=now();
      db.prepare("INSERT INTO product_reviews (id,product_id,reviewer_id,rating,title,body,status,is_verified_purchase,created_at,updated_at) VALUES (?,?,?,?,?,?,'published',0,?,?)")
        .run(id,productId,actor.id,rating,title,reviewBody,created,created);
      const saved=db.prepare("SELECT id,product_id,rating,title,body,status,is_verified_purchase,created_at,updated_at,(SELECT display_name FROM users WHERE id=reviewer_id) AS author FROM product_reviews WHERE id=?").get(id);
      return send(res,201,{data:body.returning?saved:null,count:1});
    }
    if(table==="saved_products"){
      const owner=requireUser(user);
      const product=db.prepare("SELECT id FROM products WHERE id=? AND status='published'").get(record.product_id);
      if(!product) throw new HttpError(404,"Produk tidak tersedia untuk disimpan.");
      const created=now();
      const result=db.prepare("INSERT OR IGNORE INTO saved_products (user_id,product_id,created_at) VALUES (?,?,?)").run(owner.id,record.product_id,created);
      return send(res,200,{data:body.returning?{user_id:owner.id,product_id:record.product_id,created_at:created}:null,count:Number(result.changes)});
    }

    if(table==="profile_follows"){
      const actor=requireUser(user);
      if(Object.keys(record).some((key)=>key!=="followed_id")) throw new HttpError(400,"Only a target profile can be supplied.");
      const followedId=String(record.followed_id||"").trim();
      if(!followedId||followedId.length>80) throw new HttpError(400,"Target profile is invalid.");
      if(followedId===actor.id) throw new HttpError(409,"You cannot follow your own profile.");
      const targetProfile=db.prepare("SELECT id FROM profiles WHERE id=? LIMIT 1").get(followedId);
      if(!targetProfile) throw new HttpError(404,"Creator profile was not found.","PROFILE_NOT_FOUND");
      const created=now();
      const result=db.prepare("INSERT OR IGNORE INTO profile_follows (follower_id,followed_id,created_at) VALUES (?,?,?)")
        .run(actor.id,followedId,created);
      return send(res,201,{data:body.returning?{follower_id:actor.id,followed_id:followedId,created_at:created}:null,count:Number(result.changes)});
    }
    if(table==="product_likes"){
      const actor=requireUser(user);
      if(Object.keys(record).some((key)=>key!=="product_id")) throw new HttpError(400,"Only a product ID can be supplied.");
      const productId=String(record.product_id||"").trim();
      if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(productId)) {
        throw new HttpError(400,"Only published catalog products can receive account likes.");
      }
      const created=now();
      const result=db.prepare("INSERT OR IGNORE INTO product_likes (user_id,product_id,created_at) VALUES (?,?,?)")
        .run(actor.id,productId,created);
      return send(res,201,{data:body.returning?{user_id:actor.id,product_id:productId,created_at:created}:null,count:Number(result.changes)});
    }
    if(table==="product_comments"){
      const actor=requireUser(user);
      if(Object.keys(record).some((key)=>!["product_id","body"].includes(key))) throw new HttpError(400,"Unsupported product comment field.");
      const productId=String(record.product_id||"").trim();
      const commentBody=String(record.body||"").trim();
      if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(productId)) {
        throw new HttpError(400,"Only published catalog products can receive account comments.");
      }
      if(commentBody.length<2||commentBody.length>1500) throw new HttpError(400,"Comments must contain 2–1,500 characters.");
      const safety=inspectMarketplaceContent({title:"Product comment",body:commentBody});
      if(!safety.safe) throw new HttpError(422,safety.findings[0].message,"CONTENT_REVIEW_REQUIRED");
      const id=randomUUID(),created=now();
      db.prepare("INSERT INTO product_comments (id,product_id,user_id,body,status,created_at,updated_at) VALUES (?,?,?,?,'pending',?,?)")
        .run(id,productId,actor.id,commentBody,created,created);
      const saved=db.prepare("SELECT id,product_id,user_id,body,status,created_at,updated_at,(SELECT display_name FROM users WHERE id=user_id) AS author FROM product_comments WHERE id=?").get(id);
      return send(res,201,{data:body.returning?saved:null,count:1});
    }
    if(table==="product_details"){
      const actor=requireRole(user,["seller","admin"]);
      const details=normalizeProductDetails(record);
      const target=db.prepare("SELECT id,seller_id,status FROM products WHERE id=?").get(details.product_id);
      if(!target||target.status!=="draft"||(actor.role!=="admin"&&target.seller_id!==actor.id)) {
        throw new HttpError(403,"Detail hanya dapat diubah pada draft produk milik akun ini.");
      }
      const created=now();
      db.prepare(`INSERT INTO product_details
        (product_id,tagline,highlights_json,included_files_json,requirements_json,compatibility_json,languages_json,license_type,version_label,update_policy,support_policy,created_at,updated_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
        ON CONFLICT(product_id) DO UPDATE SET
        tagline=excluded.tagline,highlights_json=excluded.highlights_json,included_files_json=excluded.included_files_json,
        requirements_json=excluded.requirements_json,compatibility_json=excluded.compatibility_json,languages_json=excluded.languages_json,
        license_type=excluded.license_type,version_label=excluded.version_label,update_policy=excluded.update_policy,
        support_policy=excluded.support_policy,updated_at=excluded.updated_at`)
        .run(details.product_id,details.tagline,details.highlights_json,details.included_files_json,details.requirements_json,
          details.compatibility_json,details.languages_json,details.license_type,details.version_label,details.update_policy,
          details.support_policy,created,created);
      return send(res,201,{data:body.returning?db.prepare("SELECT "+columns.map(c=>'"'+c+'"').join(", ")+" FROM product_details WHERE product_id=?").get(details.product_id):null,count:1});
    }
    if(table==="product_assets"){
      const actor=requireRole(user,["seller","admin"]);
      const asset=normalizeProductAsset(record);
      const target=db.prepare("SELECT id,seller_id,status FROM products WHERE id=?").get(asset.product_id);
      if(!target||target.status!=="draft"||(actor.role!=="admin"&&target.seller_id!==actor.id)) {
        throw new HttpError(403,"Media hanya dapat ditambahkan ke draft produk milik akun ini.");
      }
      const id=randomUUID(),created=now();
      db.prepare("INSERT INTO product_assets (id,product_id,asset_path,asset_kind,alt_text,sort_order,created_at) VALUES (?,?,?,?,?,?,?)")
        .run(id,asset.product_id,asset.asset_path,asset.asset_kind,asset.alt_text,asset.sort_order,created);
      const saved=db.prepare("SELECT "+columns.map(c=>'"'+c+'"').join(", ")+" FROM product_assets WHERE id=?").get(id);
      return send(res,201,{data:body.returning?saved:null,count:1});
    }
    if(table==="products"){
      const seller=requireRole(user,["seller","admin"]);
      const p=validateProduct(record);
      const active=db.prepare("SELECT 1 FROM product_types t JOIN categories c ON c.id=? WHERE t.id=? AND t.is_active=1 AND c.is_active=1").get(p.category_id,p.product_type_id);
      if(!active) throw new HttpError(400,"Jenis dan kategori harus aktif.");
      if(db.prepare("SELECT id FROM products WHERE slug=? COLLATE NOCASE").get(p.slug)) throw new HttpError(409,"Slug produk sudah digunakan.","DUPLICATE_SLUG");
      const id=randomUUID(),created=now();
      db.prepare("INSERT INTO products (id,seller_id,product_type_id,category_id,title,slug,description,price,currency,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,'draft',?,?)")
        .run(id,seller.id,p.product_type_id,p.category_id,p.title,p.slug,p.description,p.price,"IDR",created,created);
      const saved=db.prepare("SELECT "+columns.map(c=>'"'+c+'"').join(", ")+" FROM products WHERE id=?").get(id);
      return send(res,201,{data:body.returning?saved:null,count:1});
    }
    if(table==="categories"||table==="product_types"){
      requireRole(user,["admin"]);
      const name=String(record.name||"").trim(),slug=slugify(record.slug||name),description=String(record.description||"").trim();
      if(name.length<2||name.length>80||!slug||description.length>300) throw new HttpError(400,"Data taksonomi tidak valid.");
      const id=randomUUID(),created=now();
      db.prepare("INSERT INTO "+sqlTable+" (id,name,slug,description,is_active,created_at,updated_at) VALUES (?,?,?,?,?,?,?)")
        .run(id,name,slug,description,Number(Boolean(record.is_active??true)),created,created);
      audit(user,"taxonomy.created",table,id,{name,slug});
      const saved=db.prepare("SELECT "+columns.map(c=>'"'+c+'"').join(", ")+" FROM "+sqlTable+" WHERE id=?").get(id);
      return send(res,201,{data:body.returning?saved:null,count:1});
    }
    if(table==="product_type_categories"){
      requireRole(user,["admin"]);
      const typeId=String(record.product_type_id||""),categoryId=String(record.category_id||"");
      const type=db.prepare("SELECT 1 FROM product_types WHERE id=? AND is_active=1").get(typeId);
      const category=db.prepare("SELECT 1 FROM categories WHERE id=? AND is_active=1").get(categoryId);
      if(!type||!category) throw new HttpError(400,"Pemetaan hanya dapat menghubungkan jenis dan kategori aktif.");
      db.prepare("INSERT INTO product_type_categories (product_type_id,category_id) VALUES (?,?)").run(typeId,categoryId);
      audit(user,"taxonomy.mapping_created",table,typeId,{category_id:categoryId});
      return send(res,201,{data:body.returning?record:null,count:1});
    }
    if(table==="campaign_banners"){
      requireRole(user,["admin"]);
      const banner=normalizeBanner(record);
      const id=randomUUID(),created=now();
      db.prepare("INSERT INTO campaign_banners (id,type,image_url,alt_text,target_href,is_active,sort_order,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)")
        .run(id,banner.type,banner.image_url,banner.alt_text,banner.target_href,banner.is_active,banner.sort_order,created,created);
      audit(user,"campaign_banner.created","campaign_banner",id,{type:banner.type});
      const saved=db.prepare("SELECT "+columns.map(c=>'"'+c+'"').join(", ")+" FROM campaign_banners WHERE id=?").get(id);
      return send(res,201,{data:body.returning?saved:null,count:1});
    }
    throw new HttpError(405,"Pembuatan data ini belum tersedia pada fase P0.");
  }

  if(action==="update"){
    const payload=body.payload;
    if(!payload||typeof payload!=="object"||Array.isArray(payload)) throw new HttpError(400,"Perubahan data tidak valid.");
    if(Object.keys(payload).some(k=>!COLUMNS[table].has(k))) throw new HttpError(400,"Payload berisi kolom yang tidak dikenal.");
    if(table==="product_comments"){
      requireRole(user,["admin"]);
      if(Object.keys(payload).some((key)=>key!=="status")) throw new HttpError(400,"Only comment moderation status can be changed.");
      if(!["published","hidden"].includes(payload.status)) throw new HttpError(400,"Comment moderation status is invalid.");
      const existing=db.prepare("SELECT id,status FROM product_comments"+where.sql+" LIMIT 1").get(...where.params);
      if(!existing) return send(res,200,{data:null,count:0});
      const result=db.prepare("UPDATE product_comments SET status=?,updated_at=? WHERE id=?")
        .run(payload.status,now(),existing.id);
      audit(user,"product_comment.moderated","product_comment",existing.id,{status:payload.status});
      return send(res,200,{data:null,count:Number(result.changes)});
    }
    if(table==="products"){
      if(user.role==="admin"){
        const allowed=new Set(["title","slug","description","price","product_type_id","category_id","status"]);
        if(Object.keys(payload).some(k=>!allowed.has(k))) throw new HttpError(400,"Perubahan produk tidak diizinkan.");
        const old=db.prepare("SELECT * FROM products"+where.sql+" LIMIT 1").get(...where.params);
        if(!old) return send(res,200,{data:null,count:0});
        if(payload.status==="pending_review") throw new HttpError(400,"Admin tidak dapat mengirim produk ke antrean review.");
        if(payload.status&&!["draft","published","archived"].includes(payload.status)) throw new HttpError(400,"Status produk tidak valid.");
        const p=validateProduct({...old,...payload});
        if(db.prepare("SELECT id FROM products WHERE slug=? COLLATE NOCASE AND id<>?").get(p.slug,old.id)) throw new HttpError(409,"Slug produk sudah digunakan.");
        db.prepare("UPDATE products SET title=?,slug=?,description=?,price=?,product_type_id=?,category_id=?,status=COALESCE(?,status),updated_at=? WHERE id=?")
          .run(p.title,p.slug,p.description,p.price,p.product_type_id,p.category_id,payload.status||null,now(),old.id);
        audit(user,"product.updated","product",old.id,{status:payload.status||old.status});
      }else{
        const seller=requireRole(user,["seller"]);
        if(Object.keys(payload).some(k=>!["title","slug","description","price","product_type_id","category_id","status"].includes(k))) throw new HttpError(400,"Perubahan listing tidak diizinkan.");
        const old=db.prepare("SELECT * FROM products"+where.sql+" LIMIT 1").get(...where.params);
        if(!old||old.seller_id!==seller.id) return send(res,200,{data:null,count:0});
        if(old.status!=="draft") throw new HttpError(409,"Listing hanya dapat diubah ketika masih berstatus draft.");
        if(payload.status&&payload.status!=="pending_review") throw new HttpError(400,"Seller hanya dapat mengajukan draft untuk review.");
        const p=validateProduct({...old,...payload}),created=now();
        if(db.prepare("SELECT id FROM products WHERE slug=? COLLATE NOCASE AND id<>?").get(p.slug,old.id)) throw new HttpError(409,"Slug produk sudah digunakan.");
        if(payload.status==="pending_review"){
          const revisionId=randomUUID();
          db.transaction(()=>{
            db.prepare("INSERT INTO product_revisions (id,product_id,seller_id,proposed_title,proposed_slug,proposed_description,proposed_price,proposed_currency,seller_note,status,created_at) VALUES (?,?,?,?,?,?,?,?,?,'pending_review',?)")
              .run(revisionId,old.id,seller.id,p.title,p.slug,p.description,p.price,"IDR",String(payload.seller_note||"").slice(0,1000),created);
            db.prepare("UPDATE products SET status='pending_review',updated_at=? WHERE id=?").run(created,old.id);
          })();
        }else{
          db.prepare("UPDATE products SET title=?,slug=?,description=?,price=?,product_type_id=?,category_id=?,updated_at=? WHERE id=?")
            .run(p.title,p.slug,p.description,p.price,p.product_type_id,p.category_id,created,old.id);
        }
      }
      return send(res,200,{data:null,count:1});
    }
    if(table==="product_assets"){
      const actor=requireRole(user,["seller","admin"]);
      const old=db.prepare("SELECT * FROM product_assets"+where.sql+" LIMIT 1").get(...where.params);
      if(!old) return send(res,200,{data:null,count:0});
      const asset=normalizeProductAsset({...old,...payload});
      const target=db.prepare("SELECT seller_id,status FROM products WHERE id=?").get(old.product_id);
      if(!target||(actor.role!=="admin"&&(target.seller_id!==actor.id||target.status!=="draft"))) {
        throw new HttpError(403,"Only media belonging to your own draft products can be changed.");
      }
      db.prepare("UPDATE product_assets SET asset_path=?,asset_kind=?,alt_text=?,sort_order=? WHERE id=?")
        .run(asset.asset_path,asset.asset_kind,asset.alt_text,asset.sort_order,old.id);
      return send(res,200,{data:null,count:1});
    }
    if(table==="product_revisions"){
      requireRole(user,["admin"]);
      if(Object.keys(payload).some(k=>!["status","review_note"].includes(k))) throw new HttpError(400,"Perubahan moderasi tidak diizinkan.");
      if(!["approved","rejected"].includes(payload.status)) throw new HttpError(400,"Keputusan review tidak valid.");
      const revision=db.prepare("SELECT * FROM product_revisions"+where.sql+" LIMIT 1").get(...where.params);
      if(!revision||revision.status!=="pending_review") return send(res,200,{data:null,count:0});
      const note=String(payload.review_note||"").trim().slice(0,2000);
      if(payload.status==="approved"&&db.prepare("SELECT id FROM products WHERE slug=? COLLATE NOCASE AND id<>?").get(revision.proposed_slug,revision.product_id)) throw new HttpError(409,"Slug produk telah digunakan oleh listing lain.");
      if(payload.status==="rejected"&&!note) throw new HttpError(400,"Catatan wajib diberikan saat menolak produk.");
      const created=now();
      db.transaction(()=>{
        db.prepare("UPDATE product_revisions SET status=?,review_note=?,reviewed_at=? WHERE id=?").run(payload.status,note||null,created,revision.id);
        if(payload.status==="approved"){
          db.prepare("UPDATE products SET title=?,slug=?,description=?,price=?,currency=?,status='published',moderation_note=NULL,updated_at=? WHERE id=?")
            .run(revision.proposed_title,revision.proposed_slug,revision.proposed_description,revision.proposed_price,revision.proposed_currency,created,revision.product_id);
        }else{
          db.prepare("UPDATE products SET status='draft',moderation_note=?,updated_at=? WHERE id=?").run(note,created,revision.product_id);
        }
        audit(user,"product.reviewed","product",revision.product_id,{decision:payload.status,revision_id:revision.id});
      })();
      return send(res,200,{data:null,count:1});
    }
    if(table==="categories"||table==="product_types"){
      requireRole(user,["admin"]);
      const old=db.prepare("SELECT * FROM "+sqlTable+where.sql+" LIMIT 1").get(...where.params);
      if(!old) return send(res,200,{data:null,count:0});
      if(Object.keys(payload).some(k=>!["name","slug","description","is_active"].includes(k))) throw new HttpError(400,"Perubahan taksonomi tidak diizinkan.");
      const name=String(payload.name??old.name).trim(),slug=slugify(payload.slug??old.slug),description=String(payload.description??old.description).trim();
      if(name.length<2||name.length>80||!slug||description.length>300) throw new HttpError(400,"Data taksonomi tidak valid.");
      const active=payload.is_active===undefined?old.is_active:Number(Boolean(payload.is_active));
      db.prepare("UPDATE "+sqlTable+" SET name=?,slug=?,description=?,is_active=?,updated_at=? WHERE id=?").run(name,slug,description,active,now(),old.id);
      audit(user,"taxonomy.updated",table,old.id,{name,is_active:active});
      return send(res,200,{data:null,count:1});
    }
    if(table==="campaign_banners"){
      requireRole(user,["admin"]);
      const old=db.prepare("SELECT * FROM campaign_banners"+where.sql+" LIMIT 1").get(...where.params);
      if(!old) return send(res,200,{data:null,count:0});
      const allowed=new Set(["type","image_url","alt_text","target_href","is_active","sort_order"]);
      if(Object.keys(payload).some((key)=>!allowed.has(key))) throw new HttpError(400,"Kolom banner yang diubah tidak diizinkan.");
      const banner=normalizeBanner(payload,old);
      db.prepare("UPDATE campaign_banners SET type=?,image_url=?,alt_text=?,target_href=?,is_active=?,sort_order=?,updated_at=? WHERE id=?")
        .run(banner.type,banner.image_url,banner.alt_text,banner.target_href,banner.is_active,banner.sort_order,now(),old.id);
      if(old.image_url!==banner.image_url) removeBannerMedia(old.image_url);
      audit(user,"campaign_banner.updated","campaign_banner",old.id,{type:banner.type,is_active:banner.is_active});
      return send(res,200,{data:null,count:1});
    }
    throw new HttpError(405,"Perubahan data ini belum tersedia pada fase P0.");
  }

  if(action==="delete"){
    if(table==="saved_products"){
      const result=db.prepare("DELETE FROM saved_products"+where.sql).run(...where.params);
      return send(res,200,{data:null,count:result.changes});
    }

    if(table==="profile_follows"){
      const actor=requireUser(user);
      const targetFilter=filters.find((filter)=>filter.column==="followed_id"&&filter.op==="eq");
      if(!targetFilter) throw new HttpError(400,"A target profile is required to unfollow.");
      const result=db.prepare("DELETE FROM profile_follows WHERE follower_id=? AND followed_id=?")
        .run(actor.id,String(targetFilter.value));
      return send(res,200,{data:null,count:Number(result.changes)});
    }
    if(table==="product_likes"){
      const actor=requireUser(user);
      const targetFilter=filters.find((filter)=>filter.column==="product_id"&&filter.op==="eq");
      if(!targetFilter) throw new HttpError(400,"A product ID is required to remove a like.");
      const result=db.prepare("DELETE FROM product_likes WHERE user_id=? AND product_id=?")
        .run(actor.id,String(targetFilter.value));
      return send(res,200,{data:null,count:Number(result.changes)});
    }
    if(table==="product_comments"){
      const actor=requireUser(user);
      const idFilter=filters.find((filter)=>filter.column==="id"&&filter.op==="eq");
      if(!idFilter) throw new HttpError(400,"A comment ID is required.");
      const result=db.prepare("DELETE FROM product_comments WHERE id=? AND user_id=? AND status='pending'")
        .run(String(idFilter.value),actor.id);
      return send(res,200,{data:null,count:Number(result.changes)});
    }
    if(table==="product_assets"){
      const actor=requireRole(user,["seller","admin"]);
      const assets=db.prepare("SELECT id,product_id FROM product_assets"+where.sql+" LIMIT 100").all(...where.params);
      const deletable=assets.filter((asset)=>{
        if(actor.role==="admin") return true;
        const owner=db.prepare("SELECT seller_id,status FROM products WHERE id=?").get(asset.product_id);
        return owner?.seller_id===actor.id&&owner.status==="draft";
      });
      if(deletable.length!==assets.length) throw new HttpError(403,"Only media belonging to your own draft products can be removed.");
      const remove=db.prepare("DELETE FROM product_assets WHERE id=?");
      const count=db.transaction(()=>deletable.reduce((total,asset)=>total+remove.run(asset.id).changes,0))();
      return send(res,200,{data:null,count});
    }
    if(table==="product_type_categories"){
      requireRole(user,["admin"]);
      const result=db.prepare("DELETE FROM product_type_categories"+where.sql).run(...where.params);
      audit(user,"taxonomy.mapping_deleted",table,null);
      return send(res,200,{data:null,count:result.changes});
    }
    if(table==="campaign_banners"){
      requireRole(user,["admin"]);
      const existing=db.prepare("SELECT * FROM campaign_banners"+where.sql+" LIMIT 1").get(...where.params);
      if(!existing) return send(res,200,{data:null,count:0});
      db.prepare("DELETE FROM campaign_banners WHERE id=?").run(existing.id);
      removeBannerMedia(existing.image_url);
      audit(user,"campaign_banner.deleted","campaign_banner",existing.id,{type:existing.type});
      return send(res,200,{data:null,count:1});
    }
    throw new HttpError(405,"Penghapusan data ini tidak tersedia pada fase P0.");
  }
}

async function authRoute(req,res,url,user){
  if(req.method==="GET"&&url.pathname==="/api/auth/me") return send(res,200,{user:publicUser(user)});
  if(req.method==="GET"&&url.pathname==="/api/auth/google/config") {
    rateLimit(req,"google_config",30,15*60_000);
    return googleConfig(res);
  }
  if(req.method==="POST"&&url.pathname==="/api/auth/google") {
    sameOrigin(req);
    rateLimit(req,"google_login",10,15*60_000);
    if(!process.env.GOOGLE_CLIENT_ID) throw new HttpError(503,"Google Sign-In is not configured by the administrator.","GOOGLE_NOT_CONFIGURED");
    const body=await readBody(req);
    const profile=await verifyGoogleCredential(body.credential,body.nonce);
    return signInGoogleUser(res,profile,body);
  }
  if(req.method==="POST"&&url.pathname==="/api/auth/register"){
    sameOrigin(req);rateLimit(req,"register",5,3600_000);
    const body=await readBody(req),email=String(body.email||"").trim().toLowerCase(),password=String(body.password||""),displayName=String(body.display_name||"").trim(),username=String(body.username||"").trim().toLowerCase();
    const role="buyer";
    if(marketplaceSetting("buyer_registration_enabled")==="0") throw new HttpError(503,"New account registration is currently closed.","REGISTRATION_CLOSED");
    const settings=validatePolicyConsent(body);
    if(!emailPattern.test(email)) throw new HttpError(400,"Enter a valid email address.");
    if(password.length<12) throw new HttpError(400,"Use a password with at least 12 characters.");
    if(displayName.length<2||displayName.length>80) throw new HttpError(400,"Full name must be 2–80 characters.");
    if(!/^[a-z0-9_]{3,30}$/.test(username)) throw new HttpError(400,"Username must be 3–30 characters and may contain only letters, numbers, or underscores.");
    const {favoriteCategories,discoverySource}=validateOnboardingPreferences(body);
    const id=randomUUID(),created=now();
    try{
      db.transaction(()=>{
        db.prepare("INSERT INTO users (id,email,password_hash,display_name,role,is_active,created_at) VALUES (?,?,?,?,?,1,?)").run(id,email,hashPassword(password),displayName,role,created);
        db.prepare("INSERT INTO profiles (id,username,display_name,bio,website_url,created_at,updated_at) VALUES (?,?,?,'','',?,?)").run(id,username,displayName,created,created);
        db.prepare("INSERT INTO user_onboarding (user_id,favorite_categories_json,discovery_source,completed_at) VALUES (?,?,?,?)")
          .run(id,JSON.stringify(favoriteCategories),discoverySource,created);
        const accept=db.prepare("INSERT INTO policy_acceptances (user_id,policy_key,policy_version,accepted_at) VALUES (?,?,?,?)");
        accept.run(id,"terms",settings.terms_version,created);
        accept.run(id,"privacy",settings.privacy_version,created);
      })();
    }catch(error){
      if(String(error.message).includes("users.email")) throw new HttpError(409,"This email is already registered.","EMAIL_EXISTS");
      if(String(error.message).includes("profiles.username")) throw new HttpError(409,"This username is already in use.","USERNAME_EXISTS");
      throw error;
    }
    const session=issueSession(res,id),createdUser=db.prepare("SELECT * FROM users WHERE id=?").get(id);
    return send(res,201,{data:{user:publicUser(createdUser),session}});
  }
  if(req.method==="POST"&&url.pathname==="/api/auth/login"){
    sameOrigin(req);rateLimit(req,"login",10,15*60_000);
    const body=await readBody(req),identifier=String(body.email||"").trim().toLowerCase(),password=String(body.password||"");
    const record=emailPattern.test(identifier)
      ?db.prepare("SELECT * FROM users WHERE email=? COLLATE NOCASE").get(identifier)
      :db.prepare("SELECT u.* FROM users u JOIN profiles p ON p.id=u.id WHERE p.username=? COLLATE NOCASE").get(identifier);
    if(!record||!record.is_active||!verifyPassword(password,record.password_hash)) throw new HttpError(401,"Email/username or password is incorrect.","INVALID_CREDENTIALS");
    db.prepare("UPDATE users SET last_sign_in_at=? WHERE id=?").run(now(),record.id);
    const session=issueSession(res,record.id),updated=db.prepare("SELECT * FROM users WHERE id=?").get(record.id);
    return send(res,200,{data:{user:publicUser(updated),session}});
  }
  if(req.method==="POST"&&url.pathname==="/api/auth/logout"){
    sameOrigin(req);const token=parseCookies(req.headers.cookie||"")[COOKIE];
    if(token) db.prepare("DELETE FROM sessions WHERE token_hash=?").run(sha256(token));
    res.setHeader("Set-Cookie",cookie("",0));
    return send(res,200,{success:true});
  }
  if(req.method==="POST"&&url.pathname==="/api/auth/password"){
    sameOrigin(req);const actor=requireUser(user),body=await readBody(req),password=String(body.password||"");
    if(password.length<12) throw new HttpError(400,"Use a password with at least 12 characters.");
    db.transaction(()=>{
      db.prepare("UPDATE users SET password_hash=? WHERE id=?").run(hashPassword(password),actor.id);
      db.prepare("DELETE FROM sessions WHERE user_id=?").run(actor.id);
    })();
    res.setHeader("Set-Cookie",cookie("",0));
    return send(res,200,{success:true,requires_login:true});
  }
  if(req.method==="POST"&&url.pathname==="/api/auth/reset-request"){
    sameOrigin(req);
    return send(res,501,{error:{code:"EMAIL_SERVICE_NOT_CONFIGURED",message:"Email recovery is not configured. Contact Gicomm support."}});
  }
  return false;
}

function getPlatformControls() {
  const stored=db.prepare("SELECT value FROM app_meta WHERE key='platform_controls_json'").get()?.value;
  if(!stored) return structuredClone(defaultPlatformControls);
  try { return normalizePlatformControls(JSON.parse(stored)); }
  catch(error) {
    console.error("[Gicomm] Stored platform controls are invalid; defaults are active:",error.message);
    return structuredClone(defaultPlatformControls);
  }
}

function normalizePlatformControls(input) {
  if(!input||typeof input!=="object"||Array.isArray(input)) throw new HttpError(400,"Platform controls must be an object.","INVALID_PLATFORM_CONTROLS");
  const allowedSections=["home","categories","catalog","creator","faq"];
  const supplied=input.layout?.sections;
  if(!Array.isArray(supplied)||supplied.length!==allowedSections.length) {
    throw new HttpError(400,"Exactly five configurable storefront sections are required.","INVALID_PLATFORM_LAYOUT");
  }
  const seen=new Set(),orders=new Set();
  const sections=supplied.map((item)=>{
    const id=String(item?.id||"");
    const order=Number(item?.order);
    if(!allowedSections.includes(id)||seen.has(id)||!Number.isInteger(order)||order<0||order>4||orders.has(order)||typeof item.enabled!=="boolean") {
      throw new HttpError(400,"Storefront section configuration is invalid.","INVALID_PLATFORM_LAYOUT");
    }
    seen.add(id);orders.add(order);
    return {id,enabled:item.enabled,order};
  }).sort((a,b)=>a.order-b.order);
  if(allowedSections.some((id)=>!seen.has(id))) throw new HttpError(400,"A required storefront section is missing.","INVALID_PLATFORM_LAYOUT");

  const ranking=input.ranking||{};
  const mode=String(ranking.mode||"");
  const recencyWeight=Number(ranking.recencyWeight);
  const popularityWeight=Number(ranking.popularityWeight);
  const freshnessDays=Number(ranking.freshnessDays);
  if(!["balanced","newest","popular"].includes(mode)||
    !Number.isInteger(recencyWeight)||!Number.isInteger(popularityWeight)||
    recencyWeight<0||popularityWeight<0||recencyWeight+popularityWeight!==100||
    !Number.isInteger(freshnessDays)||freshnessDays<1||freshnessDays>365) {
    throw new HttpError(400,"Ranking configuration is invalid. Weights must total 100 and freshness must be 1–365 days.","INVALID_PLATFORM_RANKING");
  }

  const catalog=input.catalog||{};
  const productsPerPage=Number(catalog.productsPerPage);
  const defaultSort=String(catalog.defaultSort??"recommended");
  if(![12,24,36].includes(productsPerPage)||
    !["recommended","newest","title","price-low","price-high"].includes(defaultSort)||
    typeof catalog.showDemoWhenEmpty!=="boolean") {
    throw new HttpError(400,"Catalog configuration is invalid.","INVALID_PLATFORM_CATALOG");
  }
  return {
    layout:{sections},
    ranking:{mode,recencyWeight,popularityWeight,freshnessDays},
    catalog:{productsPerPage,defaultSort,showDemoWhenEmpty:catalog.showDemoWhenEmpty},
  };
}

function count(sql,params=[]) {
  return Number(db.prepare(sql).get(...params)?.count||0);
}

function buildAdminAnalytics(rangeDays=30) {
  const days=Number(rangeDays);
  if(![7,30,90].includes(days)) throw new HttpError(400,"Analytics range must be 7, 30, or 90 days.","INVALID_ANALYTICS_RANGE");
  const cutoff=new Date(Date.now()-days*86400_000).toISOString();
  const since24h=new Date(Date.now()-86400_000).toISOString();
  const since7d=new Date(Date.now()-7*86400_000).toISOString();
  const users={
    total:count("SELECT COUNT(*) AS count FROM users"),
    newInRange:count("SELECT COUNT(*) AS count FROM users WHERE created_at>=?",[cutoff]),
    active24h:count("SELECT COUNT(*) AS count FROM users WHERE last_sign_in_at>=?",[since24h]),
    buyers:count("SELECT COUNT(*) AS count FROM users WHERE role='buyer'"),
    sellers:count("SELECT COUNT(*) AS count FROM users WHERE role='seller'"),
    admins:count("SELECT COUNT(*) AS count FROM users WHERE role='admin'"),
  };
  const products={
    total:count("SELECT COUNT(*) AS count FROM products"),
    published:count("SELECT COUNT(*) AS count FROM products WHERE status='published'"),
    draft:count("SELECT COUNT(*) AS count FROM products WHERE status='draft'"),
    pendingReview:count("SELECT COUNT(*) AS count FROM products WHERE status='pending_review'"),
    archived:count("SELECT COUNT(*) AS count FROM products WHERE status='archived'"),
    newInRange:count("SELECT COUNT(*) AS count FROM products WHERE created_at>=?",[cutoff]),
  };
  const wishlist={
    totalSaves:count("SELECT COUNT(*) AS count FROM saved_products"),
    newInRange:count("SELECT COUNT(*) AS count FROM saved_products WHERE created_at>=?",[cutoff]),
    productsSaved:count("SELECT COUNT(DISTINCT product_id) AS count FROM saved_products"),
  };
  const messaging={
    conversations:count("SELECT COUNT(*) AS count FROM conversations"),
    newConversations:count("SELECT COUNT(*) AS count FROM conversations WHERE created_at>=?",[cutoff]),
    messages:count("SELECT COUNT(*) AS count FROM messages"),
    messagesInRange:count("SELECT COUNT(*) AS count FROM messages WHERE created_at>=?",[cutoff]),
    activeConversations7d:count("SELECT COUNT(*) AS count FROM conversations WHERE updated_at>=?",[since7d]),
    attachments:count("SELECT COUNT(*) AS count FROM message_attachments"),
  };
  const applications={
    pending:count("SELECT COUNT(*) AS count FROM seller_applications WHERE status='pending'"),
    approved:count("SELECT COUNT(*) AS count FROM seller_applications WHERE status='approved'"),
    rejected:count("SELECT COUNT(*) AS count FROM seller_applications WHERE status='rejected'"),
    newInRange:count("SELECT COUNT(*) AS count FROM seller_applications WHERE created_at>=?",[cutoff]),
  };
  const moderation={
    pendingProductRevisions:count("SELECT COUNT(*) AS count FROM product_revisions WHERE status='pending_review'"),
    publishedReviews:count("SELECT COUNT(*) AS count FROM product_reviews WHERE status='published'"),
    activeCampaignBanners:count("SELECT COUNT(*) AS count FROM campaign_banners WHERE is_active=1"),
  };
  const trendDays=Math.min(days,30);
  const labels=[];
  for(let offset=trendDays-1;offset>=0;offset--){
    const date=new Date(Date.now()-offset*86400_000);
    labels.push(date.toISOString().slice(0,10));
  }
  const buildDaily=(table,column) => {
    const rows=db.prepare("SELECT date("+column+") AS day,COUNT(*) AS count FROM "+table+" WHERE "+column+">=? GROUP BY date("+column+")").all(cutoff);
    const map=new Map(rows.map((row)=>[row.day,Number(row.count)]));
    return labels.map((day)=>({date:day,count:map.get(day)||0}));
  };
  const trends={
    users:buildDaily("users","created_at"),
    products:buildDaily("products","created_at"),
    saves:buildDaily("saved_products","created_at"),
    messages:buildDaily("messages","created_at"),
  };
  return {
    rangeDays:days,
    generatedAt:now(),
    users,products,wishlist,messaging,applications,moderation,trends,
    commerce:{paymentsEnabled:false,revenueAvailable:false,ordersAvailable:false},
  };
}


function buildAdminSystemHealth() {
  const checks=[];
  const addCheck=(id,label,group,critical,run)=>{
    const started=Date.now();
    try {
      const result=run()||{};
      checks.push({
        id,label,group,critical,
        status:result.status||"ok",
        detail:String(result.detail||"Check completed."),
        durationMs:Date.now()-started,
      });
    } catch {
      checks.push({
        id,label,group,critical,status:"fail",
        detail:"This check failed. Review the protected backend logs for details.",
        durationMs:Date.now()-started,
      });
    }
  };

  addCheck("database_connection","Database connection","Database",true,()=>{
    db.prepare("SELECT 1 AS ready").get();
    return {detail:"SQLite accepted a read-only query."};
  });

  addCheck("schema_tables","Core schema","Database",true,()=>{
    const required=[
      "users","sessions","profiles","products","saved_products","conversations",
      "conversation_members","messages","message_attachments","seller_applications",
      "campaign_banners","app_meta","admin_audit_log","admin_analytics_snapshots",
    ];
    const placeholders=required.map(()=>"?").join(",");
    const found=new Set(db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ("+placeholders+")").all(...required).map((row)=>row.name));
    const missing=required.filter((name)=>!found.has(name));
    if(missing.length) return {status:"fail",detail:"Missing required tables: "+missing.join(", ")+ "."};
    return {detail:required.length+" required tables are present."};
  });

  addCheck("database_integrity","Database quick integrity check","Database",true,()=>{
    const result=String(db.pragma("quick_check",{simple:true})||"").toLowerCase();
    return result==="ok"
      ?{detail:"SQLite quick_check returned ok."}
      :{status:"fail",detail:"SQLite quick_check detected an integrity issue."};
  });

  addCheck("foreign_keys","Referential integrity enforcement","Database",true,()=>{
    const enabled=Number(db.pragma("foreign_keys",{simple:true}))===1;
    return enabled?{detail:"SQLite foreign-key enforcement is enabled."}:{status:"fail",detail:"SQLite foreign-key enforcement is disabled."};
  });

  addCheck("foreign_key_integrity","Foreign-key data integrity","Database",true,()=>{
    const violations=db.pragma("foreign_key_check");
    return violations.length===0
      ?{detail:"SQLite foreign_key_check found no orphaned or invalid references."}
      :{status:"fail",detail:violations.length+" foreign-key violation(s) detected. Repair affected records before relying on these relationships."};
  });

  addCheck("journal_mode","Database journal mode","Database",false,()=>{
    const mode=String(db.pragma("journal_mode",{simple:true})||"").toLowerCase();
    return mode==="wal"
      ?{detail:"Write-ahead logging (WAL) is enabled."}
      :{status:"warn",detail:"Journal mode is "+(mode||"unknown")+"; WAL is the configured mode."};
  });

  addCheck("media_storage","Media storage access","Storage",false,()=>{
    const targets=[BANNER_MEDIA_DIR,MESSAGE_MEDIA_DIR];
    const existing=targets.filter((path)=>existsSync(path));
    for(const path of existing) {
      if(!statSync(path).isDirectory()) throw new Error("not a directory");
      accessSync(path,fsConstants.R_OK|fsConstants.W_OK);
    }
    if(!existing.length) return {status:"info",detail:"Media folders have not been provisioned yet; uploads create them when enabled."};
    if(existing.length<targets.length) return {status:"info",detail:"Provisioned media folders are readable and writable; unused folders are created on first upload."};
    return {detail:"Both campaign and messaging media folders are readable and writable."};
  });

  addCheck("proxy_configuration","Production gateway configuration","Security",production,()=>{
    if(!production) return {status:"info",detail:"Local or test mode does not require the production Vercel gateway."};
    const ready=Buffer.byteLength(String(process.env.GICOMM_PROXY_SECRET||""))>=32&&
      process.env.GICOMM_PUBLIC_HOST==="gicomm.vercel.app";
    return ready
      ?{detail:"The backend gateway secret and public host are configured."}
      :{status:"fail",detail:"The production gateway configuration is incomplete."};
  });

  addCheck("administrator_account","Administrator account","Security",true,()=>{
    const total=count("SELECT COUNT(*) AS count FROM users WHERE role='admin' AND is_active=1");
    return total>0?{detail:total+" active administrator account(s) found."}:{status:"fail",detail:"No active administrator account was found."};
  });

  addCheck("google_sign_in","Google sign-in configuration","Integrations",false,()=>{
    return process.env.GOOGLE_CLIENT_ID
      ?{detail:"Google OAuth client configuration is present."}
      :{status:"info",detail:"Google sign-in is optional and is not configured."};
  });

  addCheck("seller_onboarding","Seller onboarding readiness","Product readiness",false,()=>{
    return process.env.GICOMM_SELLER_ONBOARDING_ENABLED==="true"
      ?{detail:"Seller application submission is enabled by the backend feature flag."}
      :{status:"info",detail:"Seller onboarding is intentionally disabled until the separate Seller Studio is released."};
  });

  addCheck("commerce_readiness","Checkout and digital delivery","Product readiness",false,()=>{
    return {status:"info",detail:"Payments, order processing, and automated digital delivery are not enabled; no revenue is estimated."};
  });

  addCheck("runtime","Backend runtime","Runtime",false,()=>{
    return {detail:"Node "+process.version+" · uptime "+Math.floor(process.uptime())+" seconds."};
  });

  const failed=checks.filter((item)=>item.status==="fail").length;
  const warnings=checks.filter((item)=>item.status==="warn"||item.status==="info").length;
  return {
    status:failed?"degraded":"healthy",
    generatedAt:now(),
    uptimeSeconds:Math.floor(process.uptime()),
    nodeVersion:process.version,
    production,
    summary:{total:checks.length,passed:checks.filter((item)=>item.status==="ok").length,warnings,failed},
    checks,
  };
}

function adminFunction(res,user,body){
  requireRole(user,["admin"]);
  if(body.action==="get_platform_controls") {
    return send(res,200,{data:getPlatformControls()});
  }
  if(body.action==="update_platform_controls") {
    if(Object.keys(body).some((key)=>!["action","controls"].includes(key))) throw new HttpError(400,"Unsupported platform control field.");
    const controls=normalizePlatformControls(body.controls);
    const value=JSON.stringify(controls);
    db.transaction(()=>{
      db.prepare("INSERT INTO app_meta (key,value) VALUES ('platform_controls_json',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(value);
      auditAdminAction(user.id,"platform.controls_updated","platform","controls",{layout:controls.layout,ranking:controls.ranking,catalog:controls.catalog});
    })();
    return send(res,200,{data:controls});
  }
  if(body.action==="get_system_health") {
    if(Object.keys(body).some((key)=>key!=="action")) throw new HttpError(400,"Unsupported system health field.");
    return send(res,200,{data:buildAdminSystemHealth()});
  }
  if(body.action==="get_admin_analytics") {
    return send(res,200,{data:buildAdminAnalytics(body.range_days??30)});
  }
  if(body.action==="save_analytics_snapshot") {
    const label=String(body.label||"").trim();
    const rangeDays=Number(body.range_days??30);
    if(label.length<1||label.length>80) throw new HttpError(400,"Snapshot label must be 1–80 characters.");
    const snapshot=buildAdminAnalytics(rangeDays);
    const id=randomUUID(),created=now();
    db.prepare("INSERT INTO admin_analytics_snapshots (id,created_by,label,range_days,snapshot_json,created_at) VALUES (?,?,?,?,?,?)")
      .run(id,user.id,label,rangeDays,JSON.stringify(snapshot),created);
    auditAdminAction(user.id,"analytics.snapshot_saved","analytics_snapshot",id,{label,range_days:rangeDays});
    return send(res,201,{data:{id,label,range_days:rangeDays,snapshot,created_at:created}});
  }
  if(body.action==="list_analytics_snapshots") {
    const snapshots=db.prepare("SELECT id,created_by,label,range_days,snapshot_json,created_at FROM admin_analytics_snapshots ORDER BY created_at DESC LIMIT 50")
      .all().map((row)=>({id:row.id,created_by:row.created_by,label:row.label,range_days:row.range_days,created_at:row.created_at,snapshot:JSON.parse(row.snapshot_json)}));
    return send(res,200,{data:{snapshots}});
  }
  if(body.action==="list_admin_audit") {
    const rows=db.prepare("SELECT a.id,a.actor_id,u.email AS actor_email,a.action,a.target_type,a.target_id,a.detail_json,a.created_at FROM admin_audit_log a JOIN users u ON u.id=a.actor_id ORDER BY a.created_at DESC LIMIT 100")
      .all().map((row)=>({...row,detail:JSON.parse(row.detail_json)}));
    return send(res,200,{data:{entries:rows}});
  }
  if(body.action==="get_marketplace_settings") {
    return send(res,200,{data:getMarketplaceSettings()});
  }
  if(body.action==="update_marketplace_settings") {
    const current=getMarketplaceSettings();
    const values={
      buyer_registration_enabled:body.buyer_registration_enabled===true?"1":body.buyer_registration_enabled===false?"0":current.buyer_registration_enabled?"1":"0",
      seller_applications_enabled:body.seller_applications_enabled===true?"1":body.seller_applications_enabled===false?"0":current.seller_applications_enabled?"1":"0",
      terms_version:String(body.terms_version??current.terms_version).trim(),
      terms_text:String(body.terms_text??current.terms_text).trim(),
      privacy_version:String(body.privacy_version??current.privacy_version).trim(),
      privacy_text:String(body.privacy_text??current.privacy_text).trim(),
      seller_policy_version:String(body.seller_policy_version??current.seller_policy_version).trim(),
      seller_policy_text:String(body.seller_policy_text??current.seller_policy_text).trim(),
    };
    if(values.buyer_registration_enabled===null||values.seller_applications_enabled===null) throw new HttpError(400,"Registration and seller-application switches must be set.");
    for(const key of ["terms","privacy","seller_policy"]) {
      const version=values[key+"_version"],text=values[key+"_text"];
      if(!/^[a-zA-Z0-9._-]{1,32}$/.test(version)) throw new HttpError(400,"Policy versions may contain 1–32 letters, numbers, dots, underscores, or hyphens.");
      if(text.length<30||text.length>20_000) throw new HttpError(400,"Policy text must be 30–20,000 characters.");
      if(text!==current[key+"_text"]&&version===current[key+"_version"]) {
        throw new HttpError(400,"Increment the policy version whenever its text changes.");
      }
    }
    if(Object.keys(body).some((key)=>key!=="action"&&!marketplaceSettingKeys.includes(key))) throw new HttpError(400,"Unsupported marketplace setting.");
    const save=db.prepare("INSERT INTO app_meta (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value");
    db.transaction(()=>{
      for(const key of marketplaceSettingKeys) save.run("marketplace_"+key,values[key]);
    })();
    auditAdminAction(user.id,"marketplace.settings_updated","marketplace","settings",{
      changed_keys:marketplaceSettingKeys.filter((key)=>String(current[key])!==String(values[key]))
    });
    return send(res,200,{data:getMarketplaceSettings()});
  }
  if(body.action==="list_seller_applications") {
    const rows=db.prepare(`
      SELECT a.*,u.email,p.username,p.display_name,reviewer.email AS reviewer_email
      FROM seller_applications a
      JOIN users u ON u.id=a.user_id
      JOIN profiles p ON p.id=a.user_id
      LEFT JOIN users reviewer ON reviewer.id=a.reviewed_by
      ORDER BY CASE a.status WHEN 'pending' THEN 0 ELSE 1 END,a.created_at DESC
      LIMIT 500
    `).all().map(row=>({
      ...row,
      category_ids:JSON.parse(row.category_ids_json),
      motivation_codes:JSON.parse(row.motivations_json||"[]"),
    }));
    return send(res,200,{data:{applications:rows}});
  }
  if(body.action==="review_seller_application") {
    const applicationId=String(body.application_id||"");
    const decision=body.decision==="approve"?"approved":body.decision==="reject"?"rejected":"";
    const reviewNote=String(body.review_note||"").trim();
    if(!/^[a-f0-9-]{36}$/i.test(applicationId)||!decision) throw new HttpError(400,"Choose a valid Seller application and review decision.");
    if(decision==="rejected"&&reviewNote.length<3) throw new HttpError(400,"Provide feedback of at least three characters when rejecting an application.");
    if(reviewNote.length>1000) throw new HttpError(400,"Review note must be 1,000 characters or fewer.");
    const application=db.prepare("SELECT * FROM seller_applications WHERE id=?").get(applicationId);
    if(!application) throw new HttpError(404,"Seller application not found.");
    if(application.status!=="pending") throw new HttpError(409,"This Seller application has already been reviewed.");
    const applicant=db.prepare("SELECT role,is_active FROM users WHERE id=?").get(application.user_id);
    if(decision==="approved"&&(!applicant||applicant.role!=="buyer"||!applicant.is_active)) {
      throw new HttpError(409,"Only an active Buyer account can be approved as a Seller.");
    }
    const reviewedAt=now();
    db.transaction(()=>{
      db.prepare("UPDATE seller_applications SET status=?,review_note=?,reviewed_by=?,reviewed_at=?,updated_at=? WHERE id=? AND status='pending'")
        .run(decision,reviewNote,user.id,reviewedAt,reviewedAt,applicationId);
      if(decision==="approved") db.prepare("UPDATE users SET role='seller' WHERE id=?").run(application.user_id);
    })();
    auditAdminAction(user.id,"seller_application."+decision,"seller_application",applicationId,{user_id:application.user_id,review_note:reviewNote});
    return send(res,200,{data:{success:true,status:decision}});
  }
  if(body.action==="list_users"){
    const users=db.prepare("SELECT id,email,role,created_at,last_sign_in_at FROM users ORDER BY created_at DESC LIMIT 500").all().map(row=>({
      id:row.id,email:row.email,role:row.role,created_at:row.created_at,last_sign_in_at:row.last_sign_in_at
    }));
    return send(res,200,{data:{users}});
  }
  if(body.action==="set_role"){
    const id=String(body.user_id||""),role=body.role==="member"?"buyer":body.role;
    if(role!=="buyer") throw new HttpError(403,"Promosi role melalui panel Admin tidak tersedia.");
    if(id===user.id) throw new HttpError(403,"Admin yang sedang digunakan tidak dapat mengubah role sendiri.");
    const target=db.prepare("SELECT id,role FROM users WHERE id=?").get(id);
    if(!target) throw new HttpError(404,"Pengguna tidak ditemukan.");
    if(target.role==="admin"&&db.prepare("SELECT COUNT(*) AS n FROM users WHERE role='admin'").get().n<=1) throw new HttpError(409,"Admin utama tidak dapat diturunkan atau dihapus.");
    db.prepare("UPDATE users SET role='buyer' WHERE id=?").run(id);
    auditAdminAction(user.id,"user.role_downgraded","user",id,{from:target.role,to:"buyer"});
    return send(res,200,{data:{success:true}});
  }
  throw new HttpError(400,"Aksi Admin tidak dikenal.");
}


function normalizeMessageBody(value) {
  if(typeof value!=="string") throw new HttpError(400,"Isi pesan harus berupa teks.","INVALID_MESSAGE");
  const body=value.replace(/[\u200B-\u200F\uFEFF]/g,"").trim();
  if(!body||body.length>2000) throw new HttpError(400,"Pesan harus berisi 1–2.000 karakter.","INVALID_MESSAGE");
  if(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u.test(body)) {
    throw new HttpError(400,"Pesan mengandung karakter yang tidak diizinkan.","INVALID_MESSAGE");
  }
  if(/\b(?:javascript|data|file|vbscript|blob|ftp)\s*:/i.test(body)) {
    throw new HttpError(400,"Skema tautan ini tidak aman. Gunakan tautan HTTPS publik.","UNSAFE_MESSAGE_LINK");
  }
  const urlTokens=body.match(/(?:https?:\/\/|www\.)[^\s<>"']+/gi)||[];
  const shorteners=new Set(["bit.ly","tinyurl.com","t.co","goo.gl","ow.ly","is.gd","rb.gy","cutt.ly"]);
  for(const token of urlTokens) {
    const candidate=token.replace(/[),.!?;:]+$/g,"");
    if(!/^https:\/\//i.test(candidate)) {
      throw new HttpError(400,"Tautan harus menggunakan HTTPS lengkap.","UNSAFE_MESSAGE_LINK");
    }
    let parsed;
    try { parsed=new URL(candidate); } catch { throw new HttpError(400,"Format tautan tidak valid.","UNSAFE_MESSAGE_LINK"); }
    const host=parsed.hostname.toLowerCase().replace(/\.$/,"");
    if(parsed.protocol!=="https:"||parsed.username||parsed.password||parsed.port||
      isIP(host)||!host.includes(".")||host==="localhost"||
      /\.(?:local|internal|test|example|invalid)$/.test(host)||shorteners.has(host)) {
      throw new HttpError(400,"Tautan lokal, tersembunyi, atau berisiko tidak dapat dikirim.","UNSAFE_MESSAGE_LINK");
    }
  }
  return body;
}

function getConversationForMember(conversationId,userId) {
  const conversation=db.prepare("SELECT c.id,c.participant_a_id,c.participant_b_id,other.user_id AS contact_id FROM conversations c JOIN conversation_members mine ON mine.conversation_id=c.id AND mine.user_id=? JOIN conversation_members other ON other.conversation_id=c.id AND other.user_id<>mine.user_id WHERE c.id=?")
    .get(userId,conversationId);
  if(!conversation) throw new HttpError(404,"Percakapan tidak ditemukan.","CONVERSATION_NOT_FOUND");
  return conversation;
}

function assertMessagePeerAllowed(userId,peerId) {
  const blocked=db.prepare("SELECT 1 FROM message_blocks WHERE (blocker_id=? AND blocked_user_id=?) OR (blocker_id=? AND blocked_user_id=?) LIMIT 1")
    .get(userId,peerId,peerId,userId);
  if(blocked) throw new HttpError(403,"Percakapan ini dibatasi karena salah satu pihak memblokir kontak.","MESSAGING_BLOCKED");
}


const SUPABASE_CATALOG_URL = String(process.env.SUPABASE_URL || "https://ozuvawktzvfhofsmqrkg.supabase.co").replace(/\/+$/,"");
const SUPABASE_PUBLISHABLE_KEY = String(process.env.SUPABASE_PUBLISHABLE_KEY || "sb_publishable_r8msrWWXimKjnGAEoCmyiA_OnvPwsHT");
// Secret/service-role credentials stay on the server and are never returned to the browser.
const SUPABASE_SERVER_SECRET_KEY = String(process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "");
const MIDTRANS_SUPPORTED_METHODS = [
  { code:"gopay", name:"GoPay", category:"E-wallet" },
  { code:"shopeepay", name:"ShopeePay", category:"E-wallet" },
  { code:"qris", name:"QRIS", category:"QR payment" },
  { code:"bca_va", name:"BCA Virtual Account", category:"Bank transfer" },
  { code:"bni_va", name:"BNI Virtual Account", category:"Bank transfer" },
  { code:"bri_va", name:"BRI Virtual Account", category:"Bank transfer" },
  { code:"permata_va", name:"Permata Virtual Account", category:"Bank transfer" },
  { code:"echannel", name:"Mandiri Bill Payment", category:"Bank transfer" },
];

function midtransSandboxConfig() {
  const serverKey=String(process.env.MIDTRANS_SERVER_KEY||"");
  const clientKey=String(process.env.MIDTRANS_CLIENT_KEY||"");
  const signatureSecret=String(process.env.MIDTRANS_SIGNATURE_SECRET||"");
  const sandboxOnly=String(process.env.MIDTRANS_ENV||"sandbox").toLowerCase()==="sandbox"
    && serverKey.startsWith("SB-Mid-server-")
    && clientKey.startsWith("SB-Mid-client-");
  const enabled=process.env.GICOMM_COMMERCE_SANDBOX_ENABLED==="true";
  return {
    environment:"sandbox",
    sandboxOnly,
    enabled,
    credentialsConfigured:Boolean(sandboxOnly&&signatureSecret.length>=16),
    serverKey,
    clientKey,
    signatureSecret,
  };
}

function constantTimeHexEqual(received,expected) {
  if(typeof received!=="string"||typeof expected!=="string"||!/^[a-f0-9]{128}$/i.test(received)||!/^[a-f0-9]{128}$/i.test(expected)) return false;
  const left=Buffer.from(received,"hex");
  const right=Buffer.from(expected,"hex");
  return left.length===right.length&&timingSafeEqual(left,right);
}

async function fetchPublishedSupabaseProduct(productId) {
  if(!/^https:\/\/ozuvawktzvfhofsmqrkg\.supabase\.co$/.test(SUPABASE_CATALOG_URL)) {
    throw new HttpError(503,"Supabase catalog endpoint is not configured.","SUPABASE_CATALOG_NOT_CONFIGURED");
  }
  if(!SUPABASE_PUBLISHABLE_KEY.startsWith("sb_publishable_")) {
    throw new HttpError(503,"Supabase publishable key is not configured.","SUPABASE_CATALOG_NOT_CONFIGURED");
  }
  const url=new URL(SUPABASE_CATALOG_URL+"/rest/v1/products");
  url.searchParams.set("select","id,title,description,price,currency,status");
  url.searchParams.set("id","eq."+productId);
  url.searchParams.set("status","eq.published");
  url.searchParams.set("limit","1");
  const response=await fetch(url,{
    headers:{
      apikey:SUPABASE_PUBLISHABLE_KEY,
      Authorization:"Bearer "+SUPABASE_PUBLISHABLE_KEY,
      Accept:"application/json",
    },
    signal:AbortSignal.timeout(8000),
    cache:"no-store",
  });
  const payload=await response.json().catch(()=>null);
  if(!response.ok) throw new HttpError(503,"Gicomm catalog is temporarily unavailable.","SUPABASE_CATALOG_UNAVAILABLE");
  const product=Array.isArray(payload)?payload[0]:null;
  if(!product) throw new HttpError(404,"Produk tidak ditemukan atau belum dipublikasikan.","PRODUCT_NOT_AVAILABLE");
  return product;
}

function normalizedMidtransStatus(body) {
  const status=String(body.transaction_status||"").toLowerCase();
  const statusCode=String(body.status_code||"");
  const fraudStatus=String(body.fraud_status||"").toLowerCase();
  if(status==="settlement"||status==="capture") {
    if(statusCode!=="200") return "pending";
    if(fraudStatus==="deny") return "failed";
    if(fraudStatus&&fraudStatus!=="accept") return "pending";
    return "paid";
  }
  if(status==="pending"||status==="authorize") return "pending";
  if(status==="expire") return "expired";
  if(status==="deny"||status==="cancel"||status==="failure") return "failed";
  if(status==="refund"||status==="partial_refund") return "refunded";
  if(status==="chargeback"||status==="partial_chargeback") return "disputed";
  return null;
}

async function handleMidtransWebhook(req,res) {
  rateLimit(req,"midtrans_webhook",180,60_000);
  const config=midtransSandboxConfig();
  if(!config.credentialsConfigured||!config.enabled) {
    throw new HttpError(503,"Sandbox payment notifications are not enabled.","PAYMENT_SANDBOX_NOT_CONFIGURED");
  }
  const body=await readBody(req);
  const orderId=String(body.order_id||"");
  const statusCode=String(body.status_code||"");
  const grossAmount=String(body.gross_amount||"");
  const received=String(body.signature_key||"");
  const expected=createHash("sha512")
    .update(orderId+statusCode+grossAmount+config.signatureSecret)
    .digest("hex");
  if(!constantTimeHexEqual(received,expected)) {
    throw new HttpError(401,"Signature not valid.","INVALID_PAYMENT_SIGNATURE");
  }
  if(!/^[A-Za-z0-9._~-]{1,50}$/.test(orderId)) {
    throw new HttpError(400,"Provider order reference is invalid.","INVALID_PROVIDER_ORDER");
  }
  const order=db.prepare("SELECT * FROM commerce_orders WHERE provider_order_id=? AND provider='midtrans'").get(orderId);
  if(!order) throw new HttpError(404,"Order not found.","ORDER_NOT_FOUND");
  const reportedAmount=Number(grossAmount);
  if(String(body.currency||"IDR").toUpperCase()!=="IDR"||!Number.isFinite(reportedAmount)||Math.round(reportedAmount)!==order.amount) {
    throw new HttpError(400,"Payment amount or currency does not match the order.","PAYMENT_AMOUNT_MISMATCH");
  }
  const nextStatus=normalizedMidtransStatus(body);
  if(!nextStatus) return send(res,200,{status:"ignored",reason:"unsupported_transaction_status"});
  const eventKey=String(body.transaction_id||orderId)+":"+String(body.transaction_status||"")+":"+String(body.fraud_status||"")+":"+statusCode;
  const fingerprint=sha256(JSON.stringify({
    order_id:orderId,transaction_id:String(body.transaction_id||""),
    status_code:statusCode,gross_amount:grossAmount,
    transaction_status:String(body.transaction_status||""),
    payment_type:String(body.payment_type||""),
  }));
  const timestamp=now();
  db.transaction(()=>{
    db.prepare("INSERT OR IGNORE INTO commerce_payment_events (id,order_id,provider_event_key,transaction_status,payload_fingerprint,created_at) VALUES (?,?,?,?,?,?)")
      .run(randomUUID(),order.id,eventKey,String(body.transaction_status||""),fingerprint,timestamp);
    const current=db.prepare("SELECT status FROM commerce_orders WHERE id=?").get(order.id)?.status||"pending";
    const terminalCurrent=["refunded","disputed"].includes(current);
    const mustNotDowngrade=current==="paid"&&["pending","expired","failed"].includes(nextStatus);
    const finalStatus=terminalCurrent&&!["refunded","disputed"].includes(nextStatus)||mustNotDowngrade?current:nextStatus;
    db.prepare("UPDATE commerce_orders SET status=?,provider_transaction_id=COALESCE(NULLIF(?,''),provider_transaction_id),payment_type=COALESCE(NULLIF(?,''),payment_type),updated_at=?,paid_at=CASE WHEN ?='paid' THEN COALESCE(paid_at,?) ELSE paid_at END WHERE id=?")
      .run(finalStatus,String(body.transaction_id||""),String(body.payment_type||""),timestamp,finalStatus,timestamp,order.id);
  })();
  return send(res,200,{status:"ok"});
}


function supabaseServerHeaders() {
  if(!SUPABASE_SERVER_SECRET_KEY) {
    throw new HttpError(503,"Private product storage is not configured on the Gicomm server.","PRODUCT_STORAGE_NOT_CONFIGURED");
  }
  return {
    apikey:SUPABASE_SERVER_SECRET_KEY,
    Authorization:"Bearer "+SUPABASE_SERVER_SECRET_KEY,
    Accept:"application/json",
  };
}
const UUID_PATTERN=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function fetchSupabaseProductFiles(productIds) {
  const ids=[...new Set((productIds||[]).map(String))].filter((id)=>UUID_PATTERN.test(id));
  if(!ids.length) return [];
  const url=new URL(SUPABASE_CATALOG_URL+"/rest/v1/product_files");
  url.searchParams.set("select","id,product_id,object_path,file_name,mime_type,size_bytes,version,is_primary,created_at");
  url.searchParams.set("product_id","in.("+ids.join(",")+")");
  url.searchParams.set("order","is_primary.desc,version.desc,created_at.desc");
  url.searchParams.set("limit","500");
  let response;
  try {
    response=await fetch(url,{
      headers:supabaseServerHeaders(),
      signal:AbortSignal.timeout(8000),
      cache:"no-store",
    });
  } catch {
    throw new HttpError(503,"Private product file metadata is temporarily unavailable.","PRODUCT_FILE_METADATA_UNAVAILABLE");
  }
  const payload=await response.json().catch(()=>null);
  if(!response.ok||!Array.isArray(payload)) {
    console.error("[Gicomm] Private product file metadata query failed:",response.status,payload?.message||payload?.error||"Invalid response");
    throw new HttpError(503,"Private product file metadata is temporarily unavailable.","PRODUCT_FILE_METADATA_UNAVAILABLE");
  }
  return payload;
}

async function fetchSupabaseProductFile(productId,fileId) {
  const url=new URL(SUPABASE_CATALOG_URL+"/rest/v1/product_files");
  url.searchParams.set("select","id,product_id,object_path,file_name,mime_type,size_bytes,version,is_primary,created_at");
  url.searchParams.set("id","eq."+fileId);
  url.searchParams.set("product_id","eq."+productId);
  url.searchParams.set("limit","1");
  let response;
  try {
    response=await fetch(url,{
      headers:supabaseServerHeaders(),
      signal:AbortSignal.timeout(8000),
      cache:"no-store",
    });
  } catch {
    throw new HttpError(503,"Private product file metadata is temporarily unavailable.","PRODUCT_FILE_METADATA_UNAVAILABLE");
  }
  const payload=await response.json().catch(()=>null);
  if(!response.ok) throw new HttpError(503,"Private product file metadata is temporarily unavailable.","PRODUCT_FILE_METADATA_UNAVAILABLE");
  return Array.isArray(payload)?payload[0]||null:null;
}

async function fetchSupabaseProductOwner(productId) {
  const url=new URL(SUPABASE_CATALOG_URL+"/rest/v1/products");
  url.searchParams.set("select","id,seller_id");
  url.searchParams.set("id","eq."+productId);
  url.searchParams.set("limit","1");
  let response;
  try {
    response=await fetch(url,{
      headers:supabaseServerHeaders(),
      signal:AbortSignal.timeout(8000),
      cache:"no-store",
    });
  } catch {
    throw new HttpError(503,"Product ownership metadata is temporarily unavailable.","PRODUCT_OWNER_UNAVAILABLE");
  }
  const payload=await response.json().catch(()=>null);
  if(!response.ok) throw new HttpError(503,"Product ownership metadata is temporarily unavailable.","PRODUCT_OWNER_UNAVAILABLE");
  return Array.isArray(payload)?payload[0]||null:null;
}

function validatePurchasedObjectPath(file,product) {
  const objectPath=String(file?.object_path||"");
  const parts=objectPath.split("/");
  if(parts.length!==3||!UUID_PATTERN.test(parts[0])||parts[0]!==String(product?.seller_id||"")||
     parts[1]!==String(file?.product_id||"")||!parts[2]||parts[2]==="."||parts[2]===".."||
     parts.some((part)=>part.includes("\\")||part.includes("\0"))) {
    throw new HttpError(403,"Akses file produk tidak valid.","INVALID_PRODUCT_FILE_PATH");
  }
  return objectPath;
}

async function createPrivateProductFileSignedUrl(objectPath) {
  const safePath=String(objectPath||"");
  if(!safePath||safePath.split("/").length!==3) {
    throw new HttpError(400,"Lokasi file produk tidak valid.","INVALID_PRODUCT_FILE_PATH");
  }
  const encodedPath=safePath.split("/").map(encodeURIComponent).join("/");
  const endpoint=SUPABASE_CATALOG_URL+"/storage/v1/object/sign/product-files/"+encodedPath;
  let response;
  try {
    response=await fetch(endpoint,{
      method:"POST",
      headers:{
        ...supabaseServerHeaders(),
        "Content-Type":"application/json",
      },
      body:JSON.stringify({expiresIn:600}),
      signal:AbortSignal.timeout(8000),
      cache:"no-store",
    });
  } catch {
    throw new HttpError(503,"Private product file could not be opened right now.","PRODUCT_FILE_SIGNING_UNAVAILABLE");
  }
  const payload=await response.json().catch(()=>null);
  const returned=String(payload?.signedURL||payload?.signedUrl||"");
  if(!response.ok||!returned) {
    console.error("[Gicomm] Private product file signing failed:",response.status,payload?.message||payload?.error||"Invalid response");
    throw new HttpError(503,"Private product file could not be opened right now.","PRODUCT_FILE_SIGNING_UNAVAILABLE");
  }
  let signedUrl;
  try {
    if(/^https:\/\//i.test(returned)) signedUrl= new URL(returned);
    else if(returned.startsWith("/storage/v1/")) signedUrl=new URL(returned,SUPABASE_CATALOG_URL);
    else signedUrl=new URL("/storage/v1"+(returned.startsWith("/")?returned:"/"+returned),SUPABASE_CATALOG_URL);
  } catch {
    throw new HttpError(502,"Storage returned an invalid private file URL.","INVALID_SIGNED_FILE_URL");
  }
  if(signedUrl.protocol!=="https:"||signedUrl.host!==new URL(SUPABASE_CATALOG_URL).host) {
    throw new HttpError(502,"Storage returned an unexpected private file host.","INVALID_SIGNED_FILE_URL");
  }
  return signedUrl.toString();
}

async function api(req,res,url){
  requireTrustedVercelProxy(req);
  const user=currentUser(req);
  if(await authRoute(req,res,url,user)) return;
  if(req.method==="GET"&&url.pathname==="/api/health"){
    db.prepare("SELECT 1").get();
    return send(res,200,{status:"ok",service:"gicomm-api",database:"connected",timestamp:now()});
  }
  if(req.method==="POST"&&url.pathname==="/api/commerce/webhook") {
    return await handleMidtransWebhook(req,res);
  }
  if(req.method==="GET"&&url.pathname==="/api/commerce/payment-methods") {
    requireUser(user);
    const config=midtransSandboxConfig();
    return send(res,200,{data:{
      provider:"Midtrans Snap",
      environment:"sandbox",
      checkout_enabled:Boolean(config.enabled&&config.credentialsConfigured),
      credentials_configured:config.credentialsConfigured,
      activation_note:"Metode yang tampil saat pembayaran mengikuti channel yang diaktifkan pada akun merchant Midtrans. Gicomm tidak menganggap channel aktif sebelum provider mengonfirmasikannya.",
      methods:MIDTRANS_SUPPORTED_METHODS.map((method)=>({...method,availability:"subject_to_merchant_activation"})),
    }});
  }
  if(req.method==="POST"&&url.pathname==="/api/commerce/checkout") {
    const actor=requireUser(user);
    sameOrigin(req);
    rateLimit(req,"commerce_checkout",8,60_000);
    const config=midtransSandboxConfig();
    if(!config.enabled||!config.credentialsConfigured) {
      throw new HttpError(503,"Pembayaran sandbox belum dikonfigurasi oleh administrator merchant.","PAYMENT_SANDBOX_NOT_CONFIGURED");
    }
    const body=await readBody(req);
    const productId=String(body.product_id||"");
    if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(productId)) {
      throw new HttpError(400,"ID produk tidak valid.","INVALID_PRODUCT_ID");
    }
    const product=await fetchPublishedSupabaseProduct(productId);
    if(String(product.currency||"IDR").toUpperCase()!=="IDR") {
      throw new HttpError(400,"Checkout sandbox saat ini hanya menerima harga IDR.","UNSUPPORTED_CURRENCY");
    }
    const amount=Number(product.price);
    if(!Number.isSafeInteger(amount)||amount<1||amount>100_000_000) {
      throw new HttpError(400,"Harga produk tidak valid untuk checkout.","INVALID_PRODUCT_PRICE");
    }
    const orderId=randomUUID();
    const providerOrderId="GC-"+orderId.replace(/-/g,"").slice(0,32);
    const timestamp=now();
    db.prepare("INSERT INTO commerce_orders (id,user_id,product_id,product_title,amount,currency,provider,provider_order_id,status,created_at,updated_at) VALUES (?,?,?,?,?,'IDR','midtrans',?,'pending',?,?)")
      .run(orderId,actor.id,product.id,String(product.title||"Digital product").slice(0,160),amount,providerOrderId,timestamp,timestamp);

    const auth=Buffer.from(config.serverKey+":").toString("base64");
    let providerResponse;
    try {
      providerResponse=await fetch("https://app.sandbox.midtrans.com/snap/v1/transactions",{
        method:"POST",
        headers:{
          Accept:"application/json",
          "Content-Type":"application/json",
          Authorization:"Basic "+auth,
        },
        body:JSON.stringify({
          transaction_details:{order_id:providerOrderId,gross_amount:amount},
          item_details:[{id:product.id,price:amount,quantity:1,name:String(product.title||"Digital product").slice(0,50)}],
          customer_details:{first_name:String(actor.display_name||"Gicomm Buyer").slice(0,50),email:actor.email},
          callbacks:{
            finish:"https://"+String(process.env.GICOMM_PUBLIC_HOST||"gicomm.vercel.app")+"/payment-result.html?order_id="+encodeURIComponent(orderId),
            error:"https://"+String(process.env.GICOMM_PUBLIC_HOST||"gicomm.vercel.app")+"/payment-result.html?order_id="+encodeURIComponent(orderId),
          },
          expiry:{unit:"minutes",duration:30},
        }),
        signal:AbortSignal.timeout(12_000),
        cache:"no-store",
      });
    } catch(error) {
      db.prepare("UPDATE commerce_orders SET status='failed',updated_at=? WHERE id=?").run(now(),orderId);
      throw new HttpError(503,"Payment provider sandbox is not reachable. No payment was taken.","PAYMENT_PROVIDER_UNAVAILABLE");
    }
    const providerPayload=await providerResponse.json().catch(()=>null);
    const redirectUrl=String(providerPayload?.redirect_url||"");
    if(!providerResponse.ok||!/^https:\/\/app\.sandbox\.midtrans\.com\/snap\/v2\/vtweb\//.test(redirectUrl)) {
      db.prepare("UPDATE commerce_orders SET status='failed',updated_at=? WHERE id=?").run(now(),orderId);
      console.error("[Gicomm] Midtrans sandbox transaction creation failed:",providerResponse.status,providerPayload?.error_messages||providerPayload?.message||"Unknown provider error");
      throw new HttpError(503,"Payment provider refused to create a sandbox checkout. No payment was taken.","PAYMENT_PROVIDER_REJECTED");
    }
    db.prepare("UPDATE commerce_orders SET checkout_url=?,updated_at=? WHERE id=?").run(redirectUrl,now(),orderId);
    return send(res,201,{data:{
      order_id:orderId,
      status:"pending",
      amount,
      currency:"IDR",
      redirect_url:redirectUrl,
      provider:"Midtrans Snap Sandbox",
    }});
  }

  if(req.method==="GET"&&url.pathname==="/api/commerce/library") {
    const actor=requireUser(user);
    rateLimit(req,"commerce_library",60,60_000);
    const orders=db.prepare("SELECT id,product_id,product_title,amount,currency,paid_at,created_at,updated_at FROM commerce_orders WHERE user_id=? AND status='paid' ORDER BY COALESCE(paid_at,updated_at) DESC LIMIT 100")
      .all(actor.id);
    const productIds=[...new Set(orders.map((order)=>String(order.product_id||"")).filter((id)=>UUID_PATTERN.test(id)))];
    let files=[];
    if(productIds.length&&SUPABASE_SERVER_SECRET_KEY) {
      files=await fetchSupabaseProductFiles(productIds);
    } else if(productIds.length) {
      const findLocalFiles=db.prepare("SELECT id,product_id,file_name,mime_type,size_bytes,version,is_primary,created_at FROM product_files WHERE product_id=? ORDER BY is_primary DESC,version DESC,created_at DESC");
      files=productIds.flatMap((productId)=>findLocalFiles.all(productId));
    }
    const byProduct=new Map();
    for(const file of files) {
      const key=String(file.product_id||"");
      if(!byProduct.has(key)) byProduct.set(key,[]);
      byProduct.get(key).push({
        id:String(file.id),
        file_name:String(file.file_name||"Digital file"),
        mime_type:String(file.mime_type||"application/octet-stream"),
        size_bytes:Number(file.size_bytes||0),
        version:Number(file.version||1),
        is_primary:Boolean(file.is_primary),
        created_at:file.created_at||null,
        open_enabled:Boolean(SUPABASE_SERVER_SECRET_KEY),
      });
    }
    return send(res,200,{data:{
      items:orders.map((order)=>({
        id:order.id,
        product_id:order.product_id,
        product_title:order.product_title,
        amount:Number(order.amount),
        currency:order.currency,
        paid_at:order.paid_at,
        created_at:order.created_at,
        files:byProduct.get(String(order.product_id))||[],
      })),
      storage_ready:Boolean(SUPABASE_SERVER_SECRET_KEY),
    }});
  }

  const libraryFileOpenMatch=url.pathname.match(/^\/api\/commerce\/library\/([0-9a-f-]{36})\/files\/([0-9a-f-]{36})\/open$/i);
  if(req.method==="POST"&&libraryFileOpenMatch) {
    const actor=requireUser(user);
    sameOrigin(req);
    rateLimit(req,"commerce_library_file_open",30,60_000);
    if(!SUPABASE_SERVER_SECRET_KEY) {
      throw new HttpError(503,"Private product storage is not configured on the Gicomm server.","PRODUCT_STORAGE_NOT_CONFIGURED");
    }
    const order=db.prepare("SELECT id,product_id,status FROM commerce_orders WHERE id=? AND user_id=? AND status='paid'")
      .get(libraryFileOpenMatch[1],actor.id);
    if(!order) throw new HttpError(404,"Pembelian terverifikasi tidak ditemukan.","PAID_ORDER_NOT_FOUND");
    const file=await fetchSupabaseProductFile(order.product_id,libraryFileOpenMatch[2]);
    if(!file) throw new HttpError(404,"File produk tidak ditemukan.","PRODUCT_FILE_NOT_FOUND");
    const product=await fetchSupabaseProductOwner(order.product_id);
    if(!product) throw new HttpError(404,"Produk pembelian tidak ditemukan.","PRODUCT_NOT_FOUND");
    const objectPath=validatePurchasedObjectPath(file,product);
    const signedUrl=await createPrivateProductFileSignedUrl(objectPath);
    return send(res,200,{data:{
      signed_url:signedUrl,
      expires_in:600,
      file:{
        id:String(file.id),
        file_name:String(file.file_name||"Digital file"),
        mime_type:String(file.mime_type||"application/octet-stream"),
        size_bytes:Number(file.size_bytes||0),
        version:Number(file.version||1),
      },
    }});
  }

  const commerceOrderMatch=url.pathname.match(/^\/api\/commerce\/orders\/([0-9a-f-]{36})$/i);
  if(req.method==="GET"&&commerceOrderMatch) {
    const actor=requireUser(user);
    const order=db.prepare("SELECT id,user_id,product_title,amount,currency,status,payment_type,created_at,updated_at,paid_at FROM commerce_orders WHERE id=? AND user_id=?")
      .get(commerceOrderMatch[1],actor.id);
    if(!order) throw new HttpError(404,"Order tidak ditemukan.","ORDER_NOT_FOUND");
    return send(res,200,{data:order});
  }
  if(req.method==="GET"&&url.pathname==="/api/marketplace/settings") {
    return send(res,200,{data:getMarketplaceSettings()});
  }
  if(req.method==="GET"&&url.pathname==="/api/storefront/config") {
    const controls=getPlatformControls();
    const popularity=db.prepare("SELECT sp.product_id,COUNT(*) AS save_count FROM saved_products sp JOIN products p ON p.id=sp.product_id WHERE p.status='published' GROUP BY sp.product_id LIMIT 1000")
      .all().map((row)=>({product_id:row.product_id,save_count:Number(row.save_count)}));
    return send(res,200,{data:{controls,popularity,generated_at:now()}});
  }

  if(url.pathname==="/api/messages/contacts"&&req.method==="GET") {
    const actor=requireUser(user);
    const search=String(url.searchParams.get("q")||"").trim().slice(0,60).replace(/[%_]/g,"");
    const pattern="%"+search+"%";
    const contacts=db.prepare("SELECT u.id,u.display_name,u.role,p.username FROM users u LEFT JOIN profiles p ON p.id=u.id WHERE u.is_active=1 AND u.id<>? AND u.role IN ('buyer','seller') AND (u.display_name LIKE ? COLLATE NOCASE OR COALESCE(p.username,'') LIKE ? COLLATE NOCASE) AND NOT EXISTS (SELECT 1 FROM message_blocks b WHERE (b.blocker_id=? AND b.blocked_user_id=u.id) OR (b.blocker_id=u.id AND b.blocked_user_id=?)) ORDER BY CASE WHEN u.role='seller' THEN 0 ELSE 1 END,u.display_name COLLATE NOCASE LIMIT 30")
      .all(actor.id,pattern,pattern,actor.id,actor.id);
    return send(res,200,{data:contacts});
  }

  if(url.pathname==="/api/messages/conversations"&&req.method==="GET") {
    const actor=requireUser(user);
    const conversations=db.prepare("SELECT c.id,c.created_at,c.updated_at,peer.user_id AS contact_id,u.display_name AS contact_name,u.role AS contact_role,p.username AS contact_username,(SELECT m.body FROM messages m WHERE m.conversation_id=c.id ORDER BY m.created_at DESC,m.id DESC LIMIT 1) AS last_message,(SELECT m.created_at FROM messages m WHERE m.conversation_id=c.id ORDER BY m.created_at DESC,m.id DESC LIMIT 1) AS last_message_at,(SELECT COUNT(*) FROM messages m WHERE m.conversation_id=c.id AND m.sender_id<>? AND m.created_at>COALESCE(mine.last_read_at,c.created_at)) AS unread_count,EXISTS(SELECT 1 FROM message_blocks b WHERE b.blocker_id=? AND b.blocked_user_id=peer.user_id) AS blocked_by_me FROM conversations c JOIN conversation_members mine ON mine.conversation_id=c.id AND mine.user_id=? JOIN conversation_members peer ON peer.conversation_id=c.id AND peer.user_id<>mine.user_id JOIN users u ON u.id=peer.user_id AND u.is_active=1 LEFT JOIN profiles p ON p.id=u.id WHERE mine.is_archived=0 ORDER BY COALESCE(last_message_at,c.updated_at) DESC,c.created_at DESC LIMIT 100")
      .all(actor.id,actor.id,actor.id);
    return send(res,200,{data:conversations});
  }

  if(url.pathname==="/api/messages/conversations"&&req.method==="POST") {
    sameOrigin(req);
    const actor=requireUser(user);
    rateLimit(req,"message_conversation",20,60_000);
    const body=await readBody(req);
    const recipientId=String(body.recipient_id||"");
    if(!/^[a-f0-9-]{36}$/i.test(recipientId)||recipientId===actor.id) throw new HttpError(400,"Pilih kontak Gicomm yang valid.","INVALID_RECIPIENT");
    const recipient=db.prepare("SELECT id,display_name,role FROM users WHERE id=? AND is_active=1 AND role IN ('buyer','seller')").get(recipientId);
    if(!recipient) throw new HttpError(404,"Kontak tidak tersedia.","CONTACT_NOT_FOUND");
    assertMessagePeerAllowed(actor.id,recipient.id);
    const [participantA,participantB]=[actor.id,recipient.id].sort();
    let conversation=db.prepare("SELECT id FROM conversations WHERE participant_a_id=? AND participant_b_id=?").get(participantA,participantB);
    let created=false;
    if(!conversation) {
      const id=randomUUID(),createdAt=now();
      db.transaction(()=>{
        db.prepare("INSERT INTO conversations (id,participant_a_id,participant_b_id,created_at,updated_at) VALUES (?,?,?,?,?)").run(id,participantA,participantB,createdAt,createdAt);
        const addMember=db.prepare("INSERT INTO conversation_members (conversation_id,user_id,joined_at,last_read_at,is_archived) VALUES (?,?,?,?,0)");
        addMember.run(id,participantA,createdAt,createdAt);
        addMember.run(id,participantB,createdAt,null);
      })();
      conversation={id};
      created=true;
    } else {
      db.prepare("UPDATE conversation_members SET is_archived=0 WHERE conversation_id=? AND user_id=?").run(conversation.id,actor.id);
    }
    return send(res,created?201:200,{data:{id:conversation.id,contact_id:recipient.id,contact_name:recipient.display_name,contact_role:recipient.role}});
  }

  const attachmentContentMatch=url.pathname.match(/^\/api\/messages\/attachments\/([a-f0-9-]{36})\/content$/i);
  if(attachmentContentMatch&&req.method==="GET") return serveMessageAttachment(req,res,attachmentContentMatch[1]);

  const attachmentUploadMatch=url.pathname.match(/^\/api\/messages\/conversations\/([a-f0-9-]{36})\/attachments$/i);
  if(attachmentUploadMatch&&req.method==="POST") return await uploadMessageAttachment(req,res,user,attachmentUploadMatch[1]);

  const conversationMessagesMatch=url.pathname.match(/^\/api\/messages\/conversations\/([a-f0-9-]{36})\/messages$/i);
  if(conversationMessagesMatch&&req.method==="GET") {
    const actor=requireUser(user);
    const conversation=getConversationForMember(conversationMessagesMatch[1],actor.id);
    const messages=db.prepare("SELECT id,conversation_id,sender_id,body,created_at,edited_at FROM messages WHERE conversation_id=? ORDER BY created_at DESC,id DESC LIMIT 100").all(conversation.id).reverse();
    const messageIds=messages.map((message)=>message.id);
    if(messageIds.length) {
      const placeholders=messageIds.map(()=>"?").join(",");
      const attachments=db.prepare("SELECT id,message_id,mime_type,size_bytes,view_mode,created_at FROM message_attachments WHERE message_id IN ("+placeholders+") ORDER BY created_at").all(...messageIds);
      const grouped=new Map();
      for(const item of attachments) {
        if(!grouped.has(item.message_id)) grouped.set(item.message_id,[]);
        grouped.get(item.message_id).push({id:item.id,mime_type:item.mime_type,size_bytes:item.size_bytes,view_mode:item.view_mode,created_at:item.created_at});
      }
      for(const message of messages) {
        message.attachments=grouped.get(message.id)||[];
        if(message.attachments.length) message.body="";
      }
    }
    db.prepare("UPDATE conversation_members SET last_read_at=? WHERE conversation_id=? AND user_id=?").run(now(),conversation.id,actor.id);
    return send(res,200,{data:messages});
  }
  if(conversationMessagesMatch&&req.method==="POST") {
    sameOrigin(req);
    const actor=requireUser(user);
    rateLimit(req,"message_send",30,60_000);
    const conversation=getConversationForMember(conversationMessagesMatch[1],actor.id);
    assertMessagePeerAllowed(actor.id,conversation.contact_id);
    const body=await readBody(req);
    const message=normalizeMessageBody(body.body);
    const id=randomUUID(),createdAt=now();
    db.transaction(()=>{
      db.prepare("INSERT INTO messages (id,conversation_id,sender_id,body,created_at) VALUES (?,?,?,?,?)").run(id,conversation.id,actor.id,message,createdAt);
      db.prepare("UPDATE conversations SET updated_at=? WHERE id=?").run(createdAt,conversation.id);
      db.prepare("UPDATE conversation_members SET last_read_at=? WHERE conversation_id=? AND user_id=?").run(createdAt,conversation.id,actor.id);
    })();
    return send(res,201,{data:{id,conversation_id:conversation.id,sender_id:actor.id,body:message,created_at:createdAt}});
  }

  const conversationActionMatch=url.pathname.match(/^\/api\/messages\/conversations\/([a-f0-9-]{36})\/(read|archive|block)$/i);
  if(conversationActionMatch&&req.method==="POST") {
    sameOrigin(req);
    const actor=requireUser(user);
    const conversation=getConversationForMember(conversationActionMatch[1],actor.id);
    const action=conversationActionMatch[2].toLowerCase();
    if(action==="read") {
      db.prepare("UPDATE conversation_members SET last_read_at=? WHERE conversation_id=? AND user_id=?").run(now(),conversation.id,actor.id);
      return send(res,200,{data:{success:true}});
    }
    if(action==="archive") {
      db.prepare("UPDATE conversation_members SET is_archived=1 WHERE conversation_id=? AND user_id=?").run(conversation.id,actor.id);
      return send(res,200,{data:{success:true}});
    }
    if(action==="block") {
      db.prepare("INSERT OR IGNORE INTO message_blocks (blocker_id,blocked_user_id,created_at) VALUES (?,?,?)").run(actor.id,conversation.contact_id,now());
      return send(res,200,{data:{success:true}});
    }
  }

  const messageReportMatch=url.pathname.match(/^\/api\/messages\/messages\/([a-f0-9-]{36})\/report$/i);
  if(messageReportMatch&&req.method==="POST") {
    sameOrigin(req);
    const actor=requireUser(user);
    rateLimit(req,"message_report",10,3600_000);
    const body=await readBody(req);
    const reason=String(body.reason||"other");
    const detail=String(body.detail||"").trim().slice(0,500);
    if(!["spam","scam","illegal_link","harassment","other"].includes(reason)) throw new HttpError(400,"Alasan laporan tidak valid.","INVALID_REPORT_REASON");
    const message=db.prepare("SELECT id,conversation_id,sender_id FROM messages WHERE id=?").get(messageReportMatch[1]);
    if(!message) throw new HttpError(404,"Pesan tidak ditemukan.","MESSAGE_NOT_FOUND");
    getConversationForMember(message.conversation_id,actor.id);
    if(message.sender_id===actor.id) throw new HttpError(400,"Pesan sendiri tidak dapat dilaporkan.","INVALID_REPORT");
    const id=randomUUID();
    db.prepare("INSERT INTO message_reports (id,message_id,reporter_id,reason,detail,created_at) VALUES (?,?,?,?,?,?)").run(id,message.id,actor.id,reason,detail,now());
    return send(res,201,{data:{id,success:true}});
  }

  if(req.method==="GET"&&url.pathname==="/api/seller/application") {
    const actor=requireUser(user);
    const application=db.prepare("SELECT id,store_name,business_description,category_ids_json,motivations_json,experience_level,payout_method,portfolio_url,accepted_seller_policy_version,status,review_note,reviewed_at,created_at,updated_at FROM seller_applications WHERE user_id=? ORDER BY created_at DESC LIMIT 1").get(actor.id);
    return send(res,200,{data:application?{
      ...application,
      category_ids:JSON.parse(application.category_ids_json),
      motivation_codes:JSON.parse(application.motivations_json||"[]"),
    }:null});
  }
  if(req.method==="POST"&&url.pathname==="/api/seller/application") {
    sameOrigin(req);
    const actor=requireRole(user,["buyer"]);
    if(process.env.GICOMM_SELLER_ONBOARDING_ENABLED!=="true") throw new HttpError(503,"Seller onboarding is not available yet. The separate Seller Studio is still being prepared.","SELLER_ONBOARDING_NOT_READY");
    if(marketplaceSetting("seller_applications_enabled")==="0") throw new HttpError(503,"Seller applications are currently closed.","SELLER_APPLICATIONS_CLOSED");
    const body=await readBody(req);
    const settings=getMarketplaceSettings();
    const storeName=String(body.store_name||"").trim();
    const businessDescription=String(body.business_description||"").trim();
    const portfolioUrl=String(body.portfolio_url||"").trim();
    const categoryIds=Array.isArray(body.category_ids)?[...new Set(body.category_ids.map((value)=>String(value)))]:[];
    const allowedMotivations=new Set(["sell_digital_products","offer_services","monetize_skills","build_brand","grow_audience","support_community"]);
    const motivationCodes=Array.isArray(body.motivation_codes)?[...new Set(body.motivation_codes.map((value)=>String(value)))]:[];
    const experienceLevel=String(body.experience_level||"");
    const payoutMethod=String(body.payout_method||"");
    if(storeName.length<3||storeName.length>80) throw new HttpError(400,"Store name must be 3–80 characters.");
    if(businessDescription.length<30||businessDescription.length>1500) throw new HttpError(400,"Business description must be 30–1,500 characters.");
    if(categoryIds.length<1||categoryIds.length>6) throw new HttpError(400,"Select between one and six digital marketplace categories.");
    if(motivationCodes.length<1||motivationCodes.length>3||motivationCodes.some((code)=>!allowedMotivations.has(code))) {
      throw new HttpError(400,"Select one to three valid reasons for becoming a Gicomm Seller.","INVALID_SELLER_MOTIVATIONS");
    }
    if(!["beginner","some_experience","experienced"].includes(experienceLevel)) {
      throw new HttpError(400,"Choose a valid Seller experience level.","INVALID_SELLER_EXPERIENCE");
    }
    if(!["e_wallet","bank_transfer","configure_later"].includes(payoutMethod)) {
      throw new HttpError(400,"Choose a valid payout preference.","INVALID_PAYOUT_PREFERENCE");
    }
    if(portfolioUrl&&!/^https:\/\/[^\s]+$/i.test(portfolioUrl)) throw new HttpError(400,"Portfolio link must use HTTPS.");
    if(body.accepted_seller_policy!==true||String(body.seller_policy_version||"")!==settings.seller_policy_version) {
      throw new HttpError(400,"Accept the current Seller Policy to continue.","SELLER_POLICY_CONSENT_REQUIRED");
    }
    const profile=db.prepare("SELECT username,display_name FROM profiles WHERE id=?").get(actor.id);
    if(!profile?.username||!profile.display_name) throw new HttpError(400,"Complete your name and username before applying.");
    const categoryRows=db.prepare("SELECT id FROM categories WHERE is_active=1 AND id IN ("+categoryIds.map(()=>"?").join(",")+")").all(...categoryIds);
    if(categoryRows.length!==categoryIds.length) throw new HttpError(400,"Choose active marketplace categories only.");
    if(db.prepare("SELECT 1 FROM seller_applications WHERE user_id=? AND status='pending'").get(actor.id)) {
      throw new HttpError(409,"Your Seller application is already awaiting Admin review.");
    }
    const id=randomUUID(),created=now();
    db.transaction(()=>{
      db.prepare(`INSERT INTO seller_applications
        (id,user_id,store_name,business_description,category_ids_json,motivations_json,experience_level,payout_method,portfolio_url,accepted_seller_policy_version,accepted_seller_policy_text,status,created_at,updated_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?, 'pending',?,?)`)
        .run(id,actor.id,storeName,businessDescription,JSON.stringify(categoryIds),JSON.stringify(motivationCodes),experienceLevel,payoutMethod,portfolioUrl,settings.seller_policy_version,settings.seller_policy_text,created,created);
      db.prepare("INSERT INTO policy_acceptances (user_id,policy_key,policy_version,accepted_at) VALUES (?,'seller',?,?) ON CONFLICT(user_id,policy_key,policy_version) DO UPDATE SET accepted_at=excluded.accepted_at")
        .run(actor.id,settings.seller_policy_version,created);
    })();
    return send(res,201,{data:{
      id,status:"pending",store_name:storeName,category_ids:categoryIds,
      motivation_codes:motivationCodes,experience_level:experienceLevel,
      payout_method:payoutMethod,created_at:created,
    }});
  }
  if(req.method==="GET"&&url.pathname==="/api/exchange-rates") {
    const base=String(url.searchParams.get("base")||"IDR").toUpperCase();
    if(base!=="IDR") throw new HttpError(400,"Only IDR base rates are supported.","UNSUPPORTED_RATE_BASE");
    const timestamp=Date.now();
    if(idrExchangeRateCache.rate&&timestamp<idrExchangeRateCache.expiresAt) {
      return send(res,200,{data:{base:"IDR",rates:{USD:idrExchangeRateCache.rate},updated_at:idrExchangeRateCache.updatedAt,stale:false}});
    }
    try {
      const response=await fetch("https://open.er-api.com/v6/latest/IDR",{signal:AbortSignal.timeout(6500),headers:{Accept:"application/json"}});
      const payload=await response.json().catch(()=>null);
      const rate=Number(payload?.rates?.USD);
      if(!response.ok||payload?.result!=="success"||payload?.base_code!=="IDR"||!Number.isFinite(rate)||rate<=0) throw new Error("Exchange-rate provider returned an invalid response.");
      idrExchangeRateCache={rate,updatedAt:payload.time_last_update_utc||now(),expiresAt:timestamp+60*60*1000};
      return send(res,200,{data:{base:"IDR",rates:{USD:rate},updated_at:idrExchangeRateCache.updatedAt,stale:false}});
    } catch(error) {
      if(idrExchangeRateCache.rate) {
        return send(res,200,{data:{base:"IDR",rates:{USD:idrExchangeRateCache.rate},updated_at:idrExchangeRateCache.updatedAt,stale:true}});
      }
      return send(res,503,{error:{code:"EXCHANGE_RATE_UNAVAILABLE",message:"IDR/USD conversion is temporarily unavailable. Prices remain in their original currency."}});
    }
  }
  const profileAvatarUploadMatch=url.pathname.match(/^\/api\/profile\/([a-f0-9-]{36})\/avatar$/i);
  if(req.method==="POST"&&profileAvatarUploadMatch) {
    return await uploadProfileAvatar(req,res,user,profileAvatarUploadMatch[1]);
  }
  const profileAvatarMediaMatch=url.pathname.match(/^\/api\/media\/profile-avatars\/([^/]+)$/);
  if(req.method==="GET"&&profileAvatarMediaMatch) return serveProfileAvatar(req,res,profileAvatarMediaMatch[1]);
  const mediaMatch=url.pathname.match(/^\/api\/media\/campaign-banners\/([^/]+)$/);
  if(req.method==="GET"&&mediaMatch) return serveCampaignMedia(req,res,mediaMatch[1]);
  const uploadMatch=url.pathname.match(/^\/api\/admin\/campaign-banners\/([a-z0-9-]{1,80})\/image$/i);
  if(req.method==="POST"&&uploadMatch) return await uploadCampaignBanner(req,res,user,uploadMatch[1]);
  if(req.method==="POST"&&url.pathname==="/api/catalog-wishlist") {
    sameOrigin(req);
    return queryCatalogWishlist(res,await readBody(req),user);
  }
  const match=url.pathname.match(/^\/api\/data\/([a-z_]+)$/);
  if(req.method==="POST"&&match){sameOrigin(req);return queryData(res,match[1],await readBody(req),user);}
  if(req.method==="GET"&&url.pathname.startsWith("/api/profile/")){
    const id=url.pathname.slice("/api/profile/".length);
    if(!/^[a-z0-9-]{1,80}$/i.test(id)) throw new HttpError(400,"Profile ID is invalid.");
    const profile=db.prepare("SELECT id,username,display_name,avatar_path,bio,website_url,created_at,updated_at FROM profiles WHERE id=?").get(id);
    if(!profile) return send(res,404,{data:null});
    const isOwner=Boolean(user&&id===user.id);
    const isAdmin=user?.role==="admin";
    const data={...profile};
    if(isOwner||isAdmin){
      const onboarding=db.prepare("SELECT favorite_categories_json,discovery_source FROM user_onboarding WHERE user_id=?").get(id);
      data.favorite_categories=onboarding?JSON.parse(onboarding.favorite_categories_json):[];
      data.discovery_source=onboarding?.discovery_source||"";
    }
    return send(res,200,{data});
  }
  const profileUpdateMatch=url.pathname.match(/^\/api\/profile\/([a-z0-9-]{1,80})$/i);
  if(req.method==="PATCH"&&profileUpdateMatch){
    sameOrigin(req);
    const actor=requireUser(user);
    const id=profileUpdateMatch[1];
    if(id!==actor.id&&actor.role!=="admin") throw new HttpError(403,"You can only update your own profile.");
    const body=await readBody(req);
    const allowed=new Set(["display_name","bio","website_url","favorite_categories","discovery_source"]);
    if(Object.keys(body).some((key)=>!allowed.has(key))) throw new HttpError(400,"Unsupported profile field.");
    const existing=db.prepare("SELECT * FROM profiles WHERE id=?").get(id);
    if(!existing) throw new HttpError(404,"Profile not found.");
    const displayName=String(body.display_name??existing.display_name).trim();
    const bio=String(body.bio??existing.bio).trim();
    const websiteUrl=String(body.website_url??existing.website_url).trim();
    const currentOnboarding=db.prepare("SELECT favorite_categories_json,discovery_source FROM user_onboarding WHERE user_id=?").get(id);
    const preferences=validateOnboardingPreferences({
      favorite_categories:body.favorite_categories??(currentOnboarding?JSON.parse(currentOnboarding.favorite_categories_json):[]),
      discovery_source:body.discovery_source??currentOnboarding?.discovery_source??"",
    });
    if(displayName.length<2||displayName.length>80) throw new HttpError(400,"Display name must be 2–80 characters.");
    if(bio.length>500) throw new HttpError(400,"Bio must be 500 characters or fewer.");
    if(websiteUrl&&!/^https:\/\/[^\s]+$/i.test(websiteUrl)) throw new HttpError(400,"Website URL must use HTTPS.");
    const updated=now();
    db.transaction(()=>{
      db.prepare("UPDATE users SET display_name=? WHERE id=?").run(displayName,id);
      db.prepare("UPDATE profiles SET display_name=?,bio=?,website_url=?,updated_at=? WHERE id=?")
        .run(displayName,bio,websiteUrl,updated,id);
      db.prepare(`INSERT INTO user_onboarding (user_id,favorite_categories_json,discovery_source,completed_at)
        VALUES (?,?,?,?)
        ON CONFLICT(user_id) DO UPDATE SET
          favorite_categories_json=excluded.favorite_categories_json,
          discovery_source=excluded.discovery_source,
          completed_at=excluded.completed_at`)
        .run(id,JSON.stringify(preferences.favoriteCategories),preferences.discoverySource,updated);
    })();
    const data=db.prepare("SELECT id,username,display_name,avatar_path,bio,website_url,created_at,updated_at FROM profiles WHERE id=?").get(id);
    data.favorite_categories=preferences.favoriteCategories;
    data.discovery_source=preferences.discoverySource;
    return send(res,200,{data});
  }
  if(req.method==="POST"&&url.pathname==="/api/functions/gicomm-admin"){
    sameOrigin(req);return adminFunction(res,user,await readBody(req));
  }
  throw new HttpError(404,"Endpoint API tidak ditemukan.","NOT_FOUND");
}

const MIME={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".webp":"image/webp",".avif":"image/avif",".ico":"image/x-icon"};
function staticFile(req,res,url){
  if(req.method!=="GET"&&req.method!=="HEAD") throw new HttpError(405,"Metode tidak didukung.");
  const pathname=decodeURIComponent(url.pathname==="/"?"/index.html":url.pathname);
  if(pathname.split("/").some(part=>part.startsWith(".")||["server","data","node_modules","config","supabase","tmp"].includes(part))) throw new HttpError(404,"File tidak ditemukan.");
  const file=resolve(ROOT,"."+pathname);
  if(file!==ROOT&&!file.startsWith(ROOT+sep)) throw new HttpError(403,"Path tidak diizinkan.");
  const ext=extname(file).toLowerCase();
  if(!MIME[ext]||!existsSync(file)||!statSync(file).isFile()) throw new HttpError(404,"File tidak ditemukan.");
  const cacheControl=[".html",".js",".css"].includes(ext)?"no-cache":"public, max-age=3600";
  res.writeHead(200,{"Content-Type":MIME[ext],"Cache-Control":cacheControl,"X-Content-Type-Options":"nosniff","Referrer-Policy":"same-origin","X-Frame-Options":"DENY",...(production?{"Strict-Transport-Security":"max-age=31536000; includeSubDomains"}:{})});
  if(req.method==="HEAD") return res.end();
  createReadStream(file).pipe(res);
}
function handleError(res,error){
  if(res.headersSent){res.destroy();return;}
  const constraint=String(error?.code||"").startsWith("SQLITE_CONSTRAINT");
  const status=error instanceof HttpError?error.status:(constraint?409:500);
  if(status>=500) console.error("[Gicomm API]",error);
  send(res,status,{error:{code:error.code||(constraint?"DATA_CONFLICT":"INTERNAL_ERROR"),message:status>=500?"Terjadi kesalahan pada layanan Gicomm.":(constraint?"Data bertentangan dengan aturan katalog Gicomm.":error.message)}});
}

if(production) {
  const proxySecret=String(process.env.GICOMM_PROXY_SECRET||"");
  if(!/^[a-f0-9]{64,}$/i.test(proxySecret)) {
    console.error("[Gicomm] Production requires a 32-byte-or-longer hex GICOMM_PROXY_SECRET.");
    process.exit(1);
  }
  if(process.env.GICOMM_PUBLIC_HOST!=="gicomm.vercel.app") {
    console.error("[Gicomm] Production GICOMM_PUBLIC_HOST must be gicomm.vercel.app.");
    process.exit(1);
  }
}

try{
  const bootstrap=bootstrapAdminFromEnvironment();
  if(bootstrap.configured) console.info("[Gicomm] Admin utama telah dipastikan tersedia.");
  else console.warn("[Gicomm] GICOMM_ADMIN_EMAIL/PASSWORD belum diatur; Admin belum memiliki akun bootstrap.");
}catch(error){
  console.error("[Gicomm] Admin bootstrap gagal:",error.message);
  process.exit(1);
}
db.prepare("DELETE FROM sessions WHERE expires_at<=?").run(now());

const server=createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,"http://"+(req.headers.host||"localhost"));
    if(url.pathname==="/healthz"&&(req.method==="GET"||req.method==="HEAD")) {
      db.prepare("SELECT 1").get();
      if(req.method==="HEAD") {
        res.writeHead(200,{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});
        return res.end();
      }
      return send(res,200,{status:"ok",service:"gicomm-api",database:"connected",timestamp:now()});
    }
    if(url.pathname.startsWith("/api/")) return await api(req,res,url);
    return staticFile(req,res,url);
  }catch(error){return handleError(res,error);}
});
server.listen(PORT,()=>console.info("[Gicomm] Frontend + API berjalan pada http://localhost:"+PORT));
function shutdown(){server.close(()=>{db.close();process.exit(0);});}
process.on("SIGINT",shutdown);
process.on("SIGTERM",shutdown);
