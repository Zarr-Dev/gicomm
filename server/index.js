import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, resolve, sep } from "node:path";
import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { fileURLToPath } from "node:url";
import { db, hashPassword, verifyPassword, bootstrapAdminFromEnvironment, publicUser, auditAdminAction } from "./db.js";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const PORT = Number(process.env.PORT || 3000);
const COOKIE = "gicomm_session";
const SESSION_DAYS = 7;
const MAX_BODY = 1_000_000;
const production = process.env.NODE_ENV === "production";
const rateBuckets = new Map();
const now = () => new Date().toISOString();
const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    "Content-Security-Policy":"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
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
function rateLimit(req,key,max,windowMs) {
  const ip=req.socket.remoteAddress||"unknown";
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
function slugify(value) {
  return String(value||"").normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,140);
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
  return {title,slug,description,price,product_type_id:typeId,category_id:categoryId,currency:"IDR"};
}

const COLUMNS={
  products:new Set(["id","seller_id","product_type_id","category_id","title","slug","description","price","currency","status","moderation_note","created_at","updated_at"]),
  categories:new Set(["id","name","slug","description","is_active","created_at","updated_at"]),
  product_types:new Set(["id","name","slug","description","is_active","created_at","updated_at"]),
  product_type_categories:new Set(["product_type_id","category_id"]),
  profiles:new Set(["id","username","display_name","avatar_path","bio","website_url","created_at","updated_at"]),
  saved_products:new Set(["user_id","product_id","created_at"]),
  product_assets:new Set(["id","product_id","asset_path","asset_kind","alt_text","sort_order","created_at"]),
  product_files:new Set(["id","product_id","object_path","file_name","mime_type","size_bytes","version","is_primary","created_at"]),
  product_revisions:new Set(["id","product_id","seller_id","proposed_title","proposed_slug","proposed_description","proposed_price","proposed_currency","seller_note","status","review_note","created_at","reviewed_at"])
};
const PUBLIC_TABLES=new Set(["products","categories","product_types","product_type_categories","profiles","product_assets"]);
const ADMIN_TABLES=new Set(["products","categories","product_types","product_type_categories","product_revisions"]);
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
    throw new HttpError(405,"Pembuatan data ini belum tersedia pada fase P0.");
  }

  if(action==="update"){
    const payload=body.payload;
    if(!payload||typeof payload!=="object"||Array.isArray(payload)) throw new HttpError(400,"Perubahan data tidak valid.");
    if(Object.keys(payload).some(k=>!COLUMNS[table].has(k))) throw new HttpError(400,"Payload berisi kolom yang tidak dikenal.");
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
    throw new HttpError(405,"Penghapusan data ini tidak tersedia pada fase P0.");
  }
}

async function authRoute(req,res,url,user){
  if(req.method==="GET"&&url.pathname==="/api/auth/me") return send(res,200,{user:publicUser(user)});
  if(req.method==="POST"&&url.pathname==="/api/auth/register"){
    sameOrigin(req);rateLimit(req,"register",5,3600_000);
    const body=await readBody(req),email=String(body.email||"").trim().toLowerCase(),password=String(body.password||""),displayName=String(body.display_name||"").trim();
    const role=body.account_type==="seller"?"seller":"buyer";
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
    const users=db.prepare("SELECT id,email,role,created_at,last_sign_in_at FROM users ORDER BY created_at DESC LIMIT 500").all().map(row=>({
      id:row.id,email:row.email,role:row.role==="admin"?"admin":"member",created_at:row.created_at,last_sign_in_at:row.last_sign_in_at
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
  const match=url.pathname.match(/^\/api\/data\/([a-z_]+)$/);
  if(req.method==="POST"&&match){sameOrigin(req);return queryData(res,match[1],await readBody(req),user);}
  if(req.method==="GET"&&url.pathname.startsWith("/api/profile/")){
    requireUser(user);
    const id=url.pathname.slice("/api/profile/".length);
    if(id!==user.id&&user.role!=="admin") throw new HttpError(403,"Profil pribadi hanya dapat dibaca pemiliknya.");
    const data=db.prepare("SELECT id,username,display_name,avatar_path,bio,website_url,created_at,updated_at FROM profiles WHERE id=?").get(id);
    return send(res,200,{data:data||null});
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
