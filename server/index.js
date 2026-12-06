import { createServer } from "node:http";
import { createReadStream, existsSync, statSync, mkdirSync, writeFileSync, unlinkSync } from "node:fs";
import { extname, resolve, sep } from "node:path";
import { isIP } from "node:net";
import { createHash, randomBytes, randomUUID, timingSafeEqual, createPublicKey, verify as cryptoVerify } from "node:crypto";
import { fileURLToPath } from "node:url";
import { db, hashPassword, verifyPassword, bootstrapAdminFromEnvironment, publicUser, auditAdminAction } from "./db.js";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const PORT = Number(process.env.PORT || 3000);
const COOKIE = "gicomm_session";
const SESSION_DAYS = 7;
const MAX_BODY = 1_000_000;
const MAX_BANNER_UPLOAD = 8 * 1024 * 1024;
const MEDIA_ROOT = resolve(process.env.GICOMM_MEDIA_DIR || "./data/media");
const BANNER_MEDIA_DIR = resolve(MEDIA_ROOT,"campaign-banners");
const GOOGLE_JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const googleNonceChallenges = new Map();
let googleJwksCache = { keys: [], expiresAt: 0 };
const production = process.env.NODE_ENV === "production";
const rateBuckets = new Map();
const now = () => new Date().toISOString();
const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEFAULT_ACCOUNT_PREFERENCES = Object.freeze({
  theme:"light", accentColor:"violet", fontScale:"100", density:"comfortable",
  reduceMotion:false, highContrast:false, defaultView:"grid", defaultSort:"newest",
  showDescriptions:true, showSellerInfo:true, showLicenseInfo:true,
  showProductType:true, showCategoryLabel:true, confirmWishlistRemoval:true,
  animateProductCards:true, preloadProductImages:false,
  showCampaignBanners:true, showCategoryBrowser:true, hideAccountEmail:false,
  confirmSignOut:true, openProductsInNewTab:false, searchDescriptions:true,
  stickyHeader:true, catalogColumns:"auto"
});
const PREFERENCE_ENUMS = {
  theme:["light","dark"], accentColor:["violet","blue","rose","green"],
  fontScale:["90","100","110","125"], density:["compact","comfortable","spacious"],
  defaultView:["grid","list"], defaultSort:["newest","title","price-low","price-high"],
  catalogColumns:["auto","2","3","4"]
};
function readAccountPreferences(userId) {
  const row=db.prepare("SELECT preferences_json FROM account_preferences WHERE user_id=?").get(userId);
  if(!row) return {...DEFAULT_ACCOUNT_PREFERENCES};
  try { return {...DEFAULT_ACCOUNT_PREFERENCES,...JSON.parse(row.preferences_json)}; }
  catch { return {...DEFAULT_ACCOUNT_PREFERENCES}; }
}
function validatePreferencePatch(input) {
  if(!input||typeof input!=="object"||Array.isArray(input)||Object.keys(input).length===0) {
    throw new HttpError(400,"Pengaturan tidak valid.","INVALID_PREFERENCES");
  }
  const patch={};
  for(const [key,value] of Object.entries(input)) {
    if(!Object.hasOwn(DEFAULT_ACCOUNT_PREFERENCES,key)) throw new HttpError(400,"Pengaturan tidak dikenal: "+key,"UNKNOWN_PREFERENCE");
    if(PREFERENCE_ENUMS[key]) {
      if(!PREFERENCE_ENUMS[key].includes(String(value))) throw new HttpError(400,"Nilai pengaturan tidak valid: "+key,"INVALID_PREFERENCE_VALUE");
      patch[key]=String(value);
    } else {
      if(typeof value!=="boolean") throw new HttpError(400,"Pengaturan harus bernilai boolean: "+key,"INVALID_PREFERENCE_VALUE");
      patch[key]=value;
    }
  }
  return patch;
}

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
  const configuredOrigins=String(process.env.GICOMM_ALLOWED_ORIGINS||"")
    .split(",").map(value=>value.trim()).filter(Boolean);
  if(origin!==expected&&!configuredOrigins.includes(origin)) {
    throw new HttpError(403,"Permintaan lintas origin ditolak.","ORIGIN_REJECTED");
  }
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
  return db.prepare("SELECT u.id,u.email,u.display_name,u.role,u.is_active,u.is_demo,u.created_at,u.last_sign_in_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.is_active=1")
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

function signInGoogleUser(res,profile) {
  const created=now();
  let user=db.prepare("SELECT * FROM users WHERE google_sub=?").get(profile.sub);
  if(!user) {
    const byEmail=db.prepare("SELECT * FROM users WHERE email=? COLLATE NOCASE").get(profile.email);
    if(byEmail) {
      if(byEmail.google_sub&&byEmail.google_sub!==profile.sub) throw new HttpError(409,"Email ini sudah terhubung ke akun Google lain.","GOOGLE_ACCOUNT_LINK_CONFLICT");
      if(!byEmail.google_sub) db.prepare("UPDATE users SET google_sub=? WHERE id=?").run(profile.sub,byEmail.id);
      user=db.prepare("SELECT * FROM users WHERE id=?").get(byEmail.id);
    } else {
      const id=randomUUID();
      const displayName=profile.name||profile.email.split("@")[0]||"Pengguna Gicomm";
      const username=slugify(profile.email.split("@")[0]).slice(0,28)+"-"+id.slice(0,6);
      const randomPassword=randomBytes(48).toString("base64url");
      const role="buyer";
      db.transaction(()=>{
        db.prepare("INSERT INTO users (id,email,password_hash,display_name,role,is_active,created_at,google_sub) VALUES (?,?,?,?,?,1,?,?)")
          .run(id,profile.email,hashPassword(randomPassword),displayName,role,created,profile.sub);
        db.prepare("INSERT INTO profiles (id,username,display_name,bio,website_url,created_at,updated_at) VALUES (?,?,?,'','',?,?)")
          .run(id,username,displayName,created,created);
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
  if(!Number.isSafeInteger(price)||price<0||price>2_000_000_000) throw new HttpError(400,"Harga harus bilangan bulat IDR yang valid.");
  const mapping=db.prepare("SELECT 1 FROM product_type_categories m JOIN product_types t ON t.id=m.product_type_id AND t.is_active=1 JOIN categories c ON c.id=m.category_id AND c.is_active=1 WHERE m.product_type_id=? AND m.category_id=?").get(typeId,categoryId);
  if(!mapping) throw new HttpError(400,"Kategori tidak aktif atau belum dipetakan ke jenis produk.");
  const licenseType=String(p.license_type||"personal");
  const allowedLicenses=new Set(["personal","commercial","mit","apache-2.0","gpl-3.0-only","cc-by-4.0","cc-by-nc-4.0","custom"]);
  const licenseTerms=String(p.license_terms||"").trim();
  if(!allowedLicenses.has(licenseType)) throw new HttpError(400,"Jenis lisensi tidak dikenal.","INVALID_LICENSE");
  if(licenseTerms.length>4000) throw new HttpError(400,"Ketentuan lisensi maksimal 4.000 karakter.");
  if(licenseType==="custom"&&licenseTerms.length<10) throw new HttpError(400,"Lisensi khusus wajib memiliki ketentuan minimal 10 karakter.","INVALID_LICENSE");
  return {title,slug,description,price,product_type_id:typeId,category_id:categoryId,currency:"IDR",license_type:licenseType,license_terms:licenseTerms};
}

const COLUMNS={
  products:new Set(["id","seller_id","product_type_id","category_id","title","slug","description","price","currency","status","moderation_note","license_type","license_terms","created_at","updated_at"]),
  categories:new Set(["id","name","slug","description","is_active","created_at","updated_at"]),
  product_types:new Set(["id","name","slug","description","is_active","created_at","updated_at"]),
  product_type_categories:new Set(["product_type_id","category_id"]),
  profiles:new Set(["id","username","display_name","avatar_path","bio","website_url","created_at","updated_at"]),
  saved_products:new Set(["user_id","product_id","created_at"]),
  product_assets:new Set(["id","product_id","asset_path","asset_kind","alt_text","sort_order","created_at"]),
  product_files:new Set(["id","product_id","object_path","file_name","mime_type","size_bytes","version","is_primary","created_at"]),
  product_revisions:new Set(["id","product_id","seller_id","proposed_title","proposed_slug","proposed_description","proposed_price","proposed_currency","proposed_license_type","proposed_license_terms","seller_note","status","review_note","created_at","reviewed_at"]),
  campaign_banners:new Set(["id","type","image_url","alt_text","target_href","is_active","sort_order","created_at","updated_at"])
};
const PUBLIC_TABLES=new Set(["products","categories","product_types","product_type_categories","profiles","product_assets","campaign_banners"]);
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
  return filters.map(f=>{
    const column=String(f.column||"");
    if(!COLUMNS[table].has(column)) throw new HttpError(400,"Kolom filter tidak dikenal.");
    if(f.op==="eq") return {column,op:"eq",value:f.value};
    if(f.op==="in"&&Array.isArray(f.value)&&f.value.length<=200) return {column,op:"in",value:f.value};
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
  }else if(table==="campaign_banners"){
    if(user?.role!=="admin") clauses.push("is_active=1");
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
  if(table==="saved_products"){
    requireUser(user);
    if(action==="insert"||action==="delete") return;
  }
  if(table==="products"){
    requireRole(user,["seller","admin"]);
    if(action==="insert"||action==="update") return;
  }
  if(ADMIN_TABLES.has(table)&&user?.role==="admin"){
    if(table==="product_revisions"&&action!=="update") throw new HttpError(405,"Aksi moderasi tidak tersedia.");
    if(["insert","update","delete"].includes(action)) return;
  }
  throw new HttpError(403,"Operasi tidak diizinkan pada resource ini.","OPERATION_FORBIDDEN");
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
      safeWhere={sql:where.sql+(where.sql?" AND ":" WHERE ")+"EXISTS (SELECT 1 FROM products p WHERE p.id=product_assets.product_id AND p.status='published')",params:where.params};
    }
    const orders=Array.isArray(body.orders)?body.orders.slice(0,3).map(o=>{
      const col=String(o.column||"");if(!COLUMNS[table].has(col)) throw new HttpError(400,"Kolom pengurutan tidak dikenal.");
      return '"'+col+'" '+(o.ascending===false?"DESC":"ASC");
    }).join(", "):"";
    const sql="SELECT "+columns.map(c=>'"'+c+'"').join(", ")+" FROM "+sqlTable+safeWhere.sql+(orders?" ORDER BY "+orders:"")+" LIMIT 500";
    const data=db.prepare(sql).all(...safeWhere.params);
    if(body.head) return send(res,200,{data:null,count:data.length});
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
    if(table==="saved_products"){
      const owner=requireUser(user);
      const product=db.prepare("SELECT id FROM products WHERE id=? AND status='published'").get(record.product_id);
      if(!product) throw new HttpError(404,"Produk tidak tersedia untuk disimpan.");
      const created=now();
      const result=db.prepare("INSERT OR IGNORE INTO saved_products (user_id,product_id,created_at) VALUES (?,?,?)").run(owner.id,record.product_id,created);
      return send(res,200,{data:body.returning?{user_id:owner.id,product_id:record.product_id,created_at:created}:null,count:Number(result.changes)});
    }
    if(table==="products"){
      const seller=requireRole(user,["seller","admin"]);
      const p=validateProduct(record);
      const active=db.prepare("SELECT 1 FROM product_types t JOIN categories c ON c.id=? WHERE t.id=? AND t.is_active=1 AND c.is_active=1").get(p.category_id,p.product_type_id);
      if(!active) throw new HttpError(400,"Jenis dan kategori harus aktif.");
      if(db.prepare("SELECT id FROM products WHERE slug=? COLLATE NOCASE").get(p.slug)) throw new HttpError(409,"Slug produk sudah digunakan.","DUPLICATE_SLUG");
      const requestedStatus=record.status||"draft";
      const productStatus=seller.role==="admin"&&["draft","published","archived"].includes(requestedStatus)?requestedStatus:"draft";
      if(seller.role==="admin"&&!["draft","published","archived"].includes(requestedStatus)) throw new HttpError(400,"Status produk tidak valid.");
      const id=randomUUID(),created=now();
      db.prepare("INSERT INTO products (id,seller_id,product_type_id,category_id,title,slug,description,price,currency,status,license_type,license_terms,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
        .run(id,seller.id,p.product_type_id,p.category_id,p.title,p.slug,p.description,p.price,"IDR",productStatus,p.license_type,p.license_terms,created,created);
      const saved=db.prepare("SELECT "+columns.map(c=>'"'+c+'"').join(", ")+" FROM products WHERE id=?").get(id);
      if(seller.role==="admin") audit(seller,"product.created","product",id,{status:productStatus,license_type:p.license_type});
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
    if(table==="products"){
      if(user.role==="admin"){
        const allowed=new Set(["title","slug","description","price","product_type_id","category_id","status","license_type","license_terms"]);
        if(Object.keys(payload).some(k=>!allowed.has(k))) throw new HttpError(400,"Perubahan produk tidak diizinkan.");
        const old=db.prepare("SELECT * FROM products"+where.sql+" LIMIT 1").get(...where.params);
        if(!old) return send(res,200,{data:null,count:0});
        if(payload.status==="pending_review") throw new HttpError(400,"Admin tidak dapat mengirim produk ke antrean review.");
        if(payload.status&&!["draft","published","archived"].includes(payload.status)) throw new HttpError(400,"Status produk tidak valid.");
        const p=validateProduct({...old,...payload});
        if(db.prepare("SELECT id FROM products WHERE slug=? COLLATE NOCASE AND id<>?").get(p.slug,old.id)) throw new HttpError(409,"Slug produk sudah digunakan.");
        db.prepare("UPDATE products SET title=?,slug=?,description=?,price=?,product_type_id=?,category_id=?,license_type=?,license_terms=?,status=COALESCE(?,status),updated_at=? WHERE id=?")
          .run(p.title,p.slug,p.description,p.price,p.product_type_id,p.category_id,p.license_type,p.license_terms,payload.status||null,now(),old.id);
        audit(user,"product.updated","product",old.id,{status:payload.status||old.status});
      }else{
        const seller=requireRole(user,["seller"]);
        if(Object.keys(payload).some(k=>!["title","slug","description","price","product_type_id","category_id","status","license_type","license_terms"].includes(k))) throw new HttpError(400,"Perubahan listing tidak diizinkan.");
        const old=db.prepare("SELECT * FROM products"+where.sql+" LIMIT 1").get(...where.params);
        if(!old||old.seller_id!==seller.id) return send(res,200,{data:null,count:0});
        if(old.status!=="draft") throw new HttpError(409,"Listing hanya dapat diubah ketika masih berstatus draft.");
        if(payload.status&&payload.status!=="pending_review") throw new HttpError(400,"Seller hanya dapat mengajukan draft untuk review.");
        const p=validateProduct({...old,...payload}),created=now();
        if(db.prepare("SELECT id FROM products WHERE slug=? COLLATE NOCASE AND id<>?").get(p.slug,old.id)) throw new HttpError(409,"Slug produk sudah digunakan.");
        if(payload.status==="pending_review"){
          const revisionId=randomUUID();
          db.transaction(()=>{
            db.prepare("INSERT INTO product_revisions (id,product_id,seller_id,proposed_title,proposed_slug,proposed_description,proposed_price,proposed_currency,proposed_license_type,proposed_license_terms,seller_note,status,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,'pending_review',?)")
              .run(revisionId,old.id,seller.id,p.title,p.slug,p.description,p.price,"IDR",p.license_type,p.license_terms,String(payload.seller_note||"").slice(0,1000),created);
            db.prepare("UPDATE products SET status='pending_review',updated_at=? WHERE id=?").run(created,old.id);
          })();
        }else{
          db.prepare("UPDATE products SET title=?,slug=?,description=?,price=?,product_type_id=?,category_id=?,license_type=?,license_terms=?,updated_at=? WHERE id=?")
            .run(p.title,p.slug,p.description,p.price,p.product_type_id,p.category_id,p.license_type,p.license_terms,created,old.id);
        }
      }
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
          db.prepare("UPDATE products SET title=?,slug=?,description=?,price=?,currency=?,license_type=?,license_terms=?,status='published',moderation_note=NULL,updated_at=? WHERE id=?")
            .run(revision.proposed_title,revision.proposed_slug,revision.proposed_description,revision.proposed_price,revision.proposed_currency,revision.proposed_license_type,revision.proposed_license_terms,created,revision.product_id);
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
    if(!process.env.GOOGLE_CLIENT_ID) throw new HttpError(503,"Google Sign-In belum dikonfigurasi oleh administrator.","GOOGLE_NOT_CONFIGURED");
    const body=await readBody(req);
    const profile=await verifyGoogleCredential(body.credential,body.nonce);
    return signInGoogleUser(res,profile);
  }
  if(req.method==="POST"&&url.pathname==="/api/auth/demo"){
    sameOrigin(req);
    rateLimit(req,"demo_login",5,15*60_000);
    const cutoff=new Date(Date.now()-14*86400_000).toISOString();
    db.transaction(()=>{
      const expired=db.prepare("SELECT id FROM users WHERE is_demo=1 AND role='buyer' AND email<>'demo-buyer@gicomm.invalid' AND created_at<?").all(cutoff);
      for(const record of expired){
        db.prepare("DELETE FROM sessions WHERE user_id=?").run(record.id);
        db.prepare("DELETE FROM users WHERE id=?").run(record.id);
      }
    })();
    const id=randomUUID(),created=now();
    const email="demo-"+id+"@gicomm.invalid";
    const displayName="Penjelajah Gicomm";
    const username="demo-"+id.slice(0,12);
    db.transaction(()=>{
      db.prepare("INSERT INTO users (id,email,password_hash,display_name,role,is_active,created_at,is_demo) VALUES (?,?,?,?, 'buyer',1,?,1)")
        .run(id,email,hashPassword(randomBytes(48).toString("base64url")),displayName,created);
      db.prepare("INSERT INTO profiles (id,username,display_name,bio,website_url,created_at,updated_at) VALUES (?,?,?,?,?,?,?)")
        .run(id,username,displayName,"Akun demonstrasi pribadi untuk menjelajahi marketplace Gicomm, menguji wishlist, dan memeriksa pengaturan akun.","https://gicomm.vercel.app",created,created);
      const samples=db.prepare("SELECT id FROM products WHERE status='published' ORDER BY created_at DESC,id LIMIT 3").all();
      const save=db.prepare("INSERT OR IGNORE INTO saved_products (user_id,product_id,created_at) VALUES (?,?,?)");
      for(const product of samples) save.run(id,product.id,created);
    })();
    const session=issueSession(res,id);
    const createdUser=db.prepare("SELECT * FROM users WHERE id=?").get(id);
    return send(res,201,{data:{user:publicUser(createdUser),session}});
  }
  if(req.method==="POST"&&url.pathname==="/api/auth/register"){
    sameOrigin(req);rateLimit(req,"register",5,3600_000);
    const body=await readBody(req),email=String(body.email||"").trim().toLowerCase(),password=String(body.password||""),displayName=String(body.display_name||"").trim();
    const role="buyer";
    if(!emailPattern.test(email)) throw new HttpError(400,"Alamat email tidak valid.");
    if(password.length<12) throw new HttpError(400,"Password minimal 12 karakter.");
    if(displayName.length<2||displayName.length>80) throw new HttpError(400,"Nama tampilan harus 2–80 karakter.");
    const id=randomUUID(),created=now(),username=slugify(email.split("@")[0]).slice(0,28)+"-"+id.slice(0,6);
    try{
      db.transaction(()=>{
        db.prepare("INSERT INTO users (id,email,password_hash,display_name,role,is_active,created_at) VALUES (?,?,?,?,?,1,?)").run(id,email,hashPassword(password),displayName,role,created);
        db.prepare("INSERT INTO profiles (id,username,display_name,bio,website_url,created_at,updated_at) VALUES (?,?,?,'','',?,?)").run(id,username,displayName,created,created);
      })();
    }catch(error){
      if(String(error.message).includes("UNIQUE")) throw new HttpError(409,"Email sudah terdaftar.","EMAIL_EXISTS");
      throw error;
    }
    const session=issueSession(res,id),createdUser=db.prepare("SELECT * FROM users WHERE id=?").get(id);
    return send(res,201,{data:{user:publicUser(createdUser),session}});
  }
  if(req.method==="POST"&&url.pathname==="/api/auth/login"){
    sameOrigin(req);rateLimit(req,"login",10,15*60_000);
    const body=await readBody(req),email=String(body.email||"").trim().toLowerCase(),password=String(body.password||"");
    const record=db.prepare("SELECT * FROM users WHERE email=? COLLATE NOCASE").get(email);
    if(!record||!record.is_active||!verifyPassword(password,record.password_hash)) throw new HttpError(401,"Email atau password tidak cocok.","INVALID_CREDENTIALS");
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
    if(password.length<12) throw new HttpError(400,"Password minimal 12 karakter.");
    db.transaction(()=>{
      db.prepare("UPDATE users SET password_hash=? WHERE id=?").run(hashPassword(password),actor.id);
      db.prepare("DELETE FROM sessions WHERE user_id=?").run(actor.id);
    })();
    res.setHeader("Set-Cookie",cookie("",0));
    return send(res,200,{success:true,requires_login:true});
  }
  if(req.method==="POST"&&url.pathname==="/api/auth/reset-request"){
    sameOrigin(req);
    return send(res,501,{error:{code:"EMAIL_SERVICE_NOT_CONFIGURED",message:"Pemulihan email belum diaktifkan. Hubungi dukungan Gicomm."}});
  }
  return false;
}

function adminFunction(res,user,body){
  requireRole(user,["admin"]);
  if(body.action==="list_users"){
    const users=db.prepare("SELECT id,email,role,is_demo,created_at,last_sign_in_at FROM users ORDER BY created_at DESC LIMIT 500").all().map(row=>({
      id:row.id,email:row.email,role:row.role==="admin"?"admin":"member",is_demo:Boolean(row.is_demo),created_at:row.created_at,last_sign_in_at:row.last_sign_in_at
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

async function api(req,res,url){
  requireTrustedVercelProxy(req);
  const user=currentUser(req);
  if(await authRoute(req,res,url,user)) return;
  if(req.method==="GET"&&url.pathname==="/api/health"){
    db.prepare("SELECT 1").get();
    return send(res,200,{status:"ok",service:"gicomm-api",database:"connected",timestamp:now()});
  }

  if(req.method==="GET"&&url.pathname==="/api/preferences") {
    const actor=requireUser(user);
    return send(res,200,{data:readAccountPreferences(actor.id)});
  }
  if(req.method==="POST"&&url.pathname==="/api/preferences") {
    sameOrigin(req);
    const actor=requireUser(user);
    rateLimit(req,"preferences",60,15*60_000);
    const body=await readBody(req);
    const patch=validatePreferencePatch(body?.preferences);
    const preferences={...readAccountPreferences(actor.id),...patch};
    db.prepare("INSERT INTO account_preferences (user_id,preferences_json,updated_at) VALUES (?,?,?) ON CONFLICT(user_id) DO UPDATE SET preferences_json=excluded.preferences_json,updated_at=excluded.updated_at")
      .run(actor.id,JSON.stringify(preferences),now());
    return send(res,200,{data:preferences});
  }
  const mediaMatch=url.pathname.match(/^\/api\/media\/campaign-banners\/([^/]+)$/);
  if(req.method==="GET"&&mediaMatch) return serveCampaignMedia(req,res,mediaMatch[1]);
  const uploadMatch=url.pathname.match(/^\/api\/admin\/campaign-banners\/([a-z0-9-]{1,80})\/image$/i);
  if(req.method==="POST"&&uploadMatch) return await uploadCampaignBanner(req,res,user,uploadMatch[1]);
  const match=url.pathname.match(/^\/api\/data\/([a-z_]+)$/);
  if(req.method==="POST"&&match){sameOrigin(req);return queryData(res,match[1],await readBody(req),user);}
  if((req.method==="GET"||req.method==="POST")&&url.pathname.startsWith("/api/profile/")){
    const actor=requireUser(user);
    const id=url.pathname.slice("/api/profile/".length);
    if(!/^[0-9a-f-]{36}$/i.test(id)) throw new HttpError(400,"ID profil tidak valid.");
    if(id!==actor.id&&actor.role!=="admin") throw new HttpError(403,"Profil pribadi hanya dapat diakses pemiliknya.");
    if(req.method==="GET"){
      const data=db.prepare("SELECT id,username,display_name,avatar_path,bio,website_url,created_at,updated_at FROM profiles WHERE id=?").get(id);
      return send(res,200,{data:data||null});
    }
    sameOrigin(req);
    const body=await readBody(req);
    const allowed=new Set(["username","display_name","bio","website_url"]);
    if(!body||typeof body!=="object"||Array.isArray(body)||Object.keys(body).length===0||Object.keys(body).some(key=>!allowed.has(key))) throw new HttpError(400,"Kolom profil tidak valid.");
    const previous=db.prepare("SELECT * FROM profiles WHERE id=?").get(id);
    if(!previous) throw new HttpError(404,"Profil tidak ditemukan.");
    const displayName=String(body.display_name??previous.display_name).trim();
    const username=String(body.username??previous.username).trim().toLowerCase();
    const bio=String(body.bio??previous.bio).trim();
    const websiteUrl=String(body.website_url??previous.website_url).trim();
    if(displayName.length<2||displayName.length>80) throw new HttpError(400,"Nama tampilan harus 2–80 karakter.");
    if(!/^[a-z0-9][a-z0-9_-]{2,29}$/.test(username)) throw new HttpError(400,"Username harus 3–30 karakter dan hanya memakai huruf, angka, tanda hubung, atau garis bawah.");
    if(bio.length>280) throw new HttpError(400,"Bio maksimal 280 karakter.");
    if(websiteUrl){
      let parsed;
      try{parsed=new URL(websiteUrl);}catch{throw new HttpError(400,"URL situs web tidak valid.");}
      if(!["http:","https:"].includes(parsed.protocol)||parsed.username||parsed.password) throw new HttpError(400,"Situs web harus memakai URL HTTP atau HTTPS yang valid.");
    }
    const duplicate=db.prepare("SELECT id FROM profiles WHERE username=? COLLATE NOCASE AND id<>?").get(username,id);
    if(duplicate) throw new HttpError(409,"Username sudah digunakan.","USERNAME_EXISTS");
    const updated=now();
    db.transaction(()=>{
      db.prepare("UPDATE profiles SET username=?,display_name=?,bio=?,website_url=?,updated_at=? WHERE id=?").run(username,displayName,bio,websiteUrl,updated,id);
      db.prepare("UPDATE users SET display_name=? WHERE id=?").run(displayName,id);
    })();
    const data=db.prepare("SELECT id,username,display_name,avatar_path,bio,website_url,created_at,updated_at FROM profiles WHERE id=?").get(id);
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
  res.writeHead(200,{"Content-Type":MIME[ext],"Cache-Control":ext===".html"?"no-cache":"public, max-age=3600","X-Content-Type-Options":"nosniff","Referrer-Policy":"same-origin","X-Frame-Options":"DENY",...(production?{"Strict-Transport-Security":"max-age=31536000; includeSubDomains"}:{})});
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
