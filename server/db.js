import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { randomBytes, scryptSync, timingSafeEqual, randomUUID } from "node:crypto";

const configuredPath = process.env.DATABASE_PATH || "./data/gicomm.sqlite";
const databasePath = resolve(process.cwd(), configuredPath);
mkdirSync(dirname(databasePath), { recursive: true });

export const db = new Database(databasePath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.pragma("busy_timeout = 5000");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    display_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('buyer','seller','admin')),
    is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)),
    created_at TEXT NOT NULL,
    last_sign_in_at TEXT,
    google_sub TEXT UNIQUE
  );
  CREATE TABLE IF NOT EXISTS profiles (
    id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    display_name TEXT NOT NULL,
    avatar_path TEXT,
    bio TEXT NOT NULL DEFAULT '',
    website_url TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE COLLATE NOCASE,
    description TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS product_types (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE COLLATE NOCASE,
    description TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS product_type_categories (
    product_type_id TEXT NOT NULL REFERENCES product_types(id) ON DELETE CASCADE,
    category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    PRIMARY KEY(product_type_id, category_id)
  );
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    seller_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    product_type_id TEXT NOT NULL REFERENCES product_types(id),
    category_id TEXT NOT NULL REFERENCES categories(id),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE COLLATE NOCASE,
    description TEXT NOT NULL DEFAULT '',
    price INTEGER NOT NULL DEFAULT 0 CHECK(price >= 0),
    currency TEXT NOT NULL DEFAULT 'IDR',
    status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','pending_review','published','archived')),
    moderation_note TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS saved_products (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    PRIMARY KEY(user_id, product_id)
  );
  CREATE TABLE IF NOT EXISTS product_assets (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    asset_path TEXT NOT NULL,
    asset_kind TEXT NOT NULL,
    alt_text TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS product_files (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    object_path TEXT NOT NULL,
    file_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    is_primary INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS product_revisions (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    seller_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    proposed_title TEXT NOT NULL,
    proposed_slug TEXT NOT NULL,
    proposed_description TEXT NOT NULL DEFAULT '',
    proposed_price INTEGER NOT NULL CHECK(proposed_price >= 0),
    proposed_currency TEXT NOT NULL DEFAULT 'IDR',
    seller_note TEXT,
    status TEXT NOT NULL DEFAULT 'pending_review' CHECK(status IN ('pending_review','approved','rejected')),
    review_note TEXT,
    created_at TEXT NOT NULL,
    reviewed_at TEXT
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS campaign_banners (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL CHECK(type IN ('general','commercial')),
    image_url TEXT NOT NULL,
    alt_text TEXT NOT NULL DEFAULT '',
    target_href TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)),
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS app_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS admin_audit_log (
    id TEXT PRIMARY KEY,
    actor_id TEXT NOT NULL REFERENCES users(id),
    action TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id TEXT,
    detail_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL
  );
  CREATE UNIQUE INDEX IF NOT EXISTS one_primary_admin ON users(role) WHERE role='admin';
  CREATE INDEX IF NOT EXISTS idx_products_public ON products(status,created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_products_seller ON products(seller_id,created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_revisions_queue ON product_revisions(status,created_at);
  CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON sessions(expires_at);
  CREATE INDEX IF NOT EXISTS idx_saved_user ON saved_products(user_id,created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_campaign_banners_public ON campaign_banners(is_active,sort_order);
`);

const legacyUserColumns = db.pragma("table_info(users)");
if (!legacyUserColumns.some((column) => column.name === "google_sub")) {
  db.exec("ALTER TABLE users ADD COLUMN google_sub TEXT");
}
db.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_sub ON users(google_sub) WHERE google_sub IS NOT NULL");

const timestamp = () => new Date().toISOString();

const seedCatalog = db.transaction(() => {
  const categories = [
    ["applications","Apps & Software","Desktop, mobile, and web apps."],
    ["ebooks","E-books & Guides","Digital books, guides, and publications."],
    ["games","Games","Digital games and interactive experiences."],
    ["films-media","Films & Media","Films, video, audio, and digital media."],
    ["online-courses","Online Courses","Self-paced lessons and digital learning materials."],
    ["design-assets","Design Assets","Illustrations, graphics, and creative resources."],
    ["templates-ui-kits","Templates & UI Kits","Ready-to-use templates, components, and UI kits."],
    ["fonts-icons","Fonts & Icons","Typefaces, icon packs, and visual collections."],
    ["photos-3d-assets","Photos & 3D Assets","Photography, textures, models, and 3D assets."],
    ["game-assets","Game Assets","Characters, environments, sounds, and game tools."],
    ["music-audio","Music & Audio","Music, sound effects, and audio resources."],
    ["video-motion","Video & Motion","Video, animation, and motion graphics."],
    ["plugins-extensions","Plugins & Extensions","Add-ons and extensions for digital tools."],
    ["design-branding","Design & Branding","Digital design, identity, and brand services."],
    ["web-development","Web & App Development","Website, app, and software development services."],
    ["writing-translation","Writing & Translation","Writing, editing, localization, and translation."],
    ["marketing-social","Marketing & Social Media","Digital marketing, content, and social media services."],
    ["consulting-coaching","Consulting & Coaching","Online consulting, mentoring, and coaching."],
    ["other-digital-services","Other Digital Services","Other services delivered entirely online."],
  ];
  const types = [
    ["software","Software","Applications, plugins, and digital tools."],
    ["ebooks","E-books","Digital books and written publications."],
    ["games","Games","Digital games and game resources."],
    ["media","Media","Audio, video, and other digital media."],
    ["online-courses","Online Courses","Digital classes and learning resources."],
    ["creative-assets","Creative Assets","Design files, templates, and visual assets."],
    ["digital-services","Digital Services","Services delivered online by independent creators."],
  ];
  const insertCategory = db.prepare("INSERT OR IGNORE INTO categories (id,name,slug,description,is_active,created_at,updated_at) VALUES (?,?,?,?,1,?,?)");
  const insertType = db.prepare("INSERT OR IGNORE INTO product_types (id,name,slug,description,is_active,created_at,updated_at) VALUES (?,?,?,?,1,?,?)");
  for (const [slug,name,description] of categories) {
    const id = db.prepare("SELECT id FROM categories WHERE slug=?").get(slug)?.id || randomUUID();
    insertCategory.run(id,name,slug,description,timestamp(),timestamp());
    const legacyNames={applications:"Aplikasi",ebooks:"E-book",games:"Game","films-media":"Film & Media"};
    if (legacyNames[slug]) {
      db.prepare("UPDATE categories SET name=?,description=?,updated_at=? WHERE slug=? AND name=?")
        .run(name,description,timestamp(),slug,legacyNames[slug]);
    }
  }
  for (const [slug,name,description] of types) {
    const id = db.prepare("SELECT id FROM product_types WHERE slug=?").get(slug)?.id || randomUUID();
    insertType.run(id,name,slug,description,timestamp(),timestamp());
    const legacyNames={software:"Aplikasi",ebooks:"E-book",games:"Game",media:"Film & Media"};
    if (legacyNames[slug]) {
      db.prepare("UPDATE product_types SET name=?,description=?,updated_at=? WHERE slug=? AND name=?")
        .run(name,description,timestamp(),slug,legacyNames[slug]);
    }
  }
  const mappings = [
    ["software","applications"],["software","plugins-extensions"],
    ["ebooks","ebooks"],["games","games"],["games","game-assets"],
    ["media","films-media"],["media","music-audio"],["media","video-motion"],
    ["online-courses","online-courses"],
    ...["design-assets","templates-ui-kits","fonts-icons","photos-3d-assets"].map((category)=>["creative-assets",category]),
    ...["design-branding","web-development","writing-translation","marketing-social","consulting-coaching","other-digital-services"]
      .map((category)=>["digital-services",category]),
  ];
  const insertMapping = db.prepare("INSERT OR IGNORE INTO product_type_categories (product_type_id,category_id) VALUES ((SELECT id FROM product_types WHERE slug=?),(SELECT id FROM categories WHERE slug=?))");
  for (const pair of mappings) insertMapping.run(...pair);
});
seedCatalog();

const seedCampaignTemplates = db.transaction(() => {
  const seeded = db.prepare("SELECT value FROM app_meta WHERE key='campaign_templates_seeded'").get();
  if (seeded) return;
  const created = timestamp();
  const insert = db.prepare("INSERT OR IGNORE INTO campaign_banners (id,type,image_url,alt_text,target_href,is_active,sort_order,created_at,updated_at) VALUES (?,?,?,?,?,1,?,?,?)");
  insert.run("general-template","general","/campaign-templates/general.svg","Template banner umum Gicomm","",10,created,created);
  insert.run("commercial-template","commercial","/campaign-templates/commercial.svg","Template banner komersial Gicomm","",20,created,created);
  db.prepare("INSERT INTO app_meta (key,value) VALUES ('campaign_templates_seeded','1')").run();
});
seedCampaignTemplates();

const seedDemoAccount = db.transaction(() => {
  const id = "00000000-0000-4000-8000-000000000001";
  const email = "demo@gicomm.test";
  const existing = db.prepare("SELECT id FROM users WHERE id=? OR email=?").get(id,email);
  if (existing) return;
  const created = timestamp();
  db.prepare("INSERT INTO users (id,email,password_hash,display_name,role,is_active,created_at) VALUES (?,?,?,?, 'seller',1,?)")
    .run(id,email,hashPassword("GicommDemo!2026"),"Gicomm Demo Creator",created);
  db.prepare("INSERT INTO profiles (id,username,display_name,bio,website_url,created_at,updated_at) VALUES (?,?,?,?,?,?,?)")
    .run(id,"gicomm_demo","Gicomm Demo Creator","Demo seller account for exploring Gicomm.","https://gicomm.test",created,created);
});
seedDemoAccount();

export function hashPassword(password) {
  const salt = randomBytes(16);
  const digest = scryptSync(password,salt,64);
  return "scrypt$" + salt.toString("hex") + "$" + digest.toString("hex");
}

export function verifyPassword(password,encoded) {
  const [scheme,saltHex,digestHex] = String(encoded || "").split("$");
  if (scheme !== "scrypt" || !saltHex || !digestHex) return false;
  try {
    const expected = Buffer.from(digestHex,"hex");
    const actual = scryptSync(password,Buffer.from(saltHex,"hex"),expected.length);
    return actual.length === expected.length && timingSafeEqual(actual,expected);
  } catch {
    return false;
  }
}

export function bootstrapAdminFromEnvironment() {
  const email = String(process.env.GICOMM_ADMIN_EMAIL || "").trim().toLowerCase();
  const password = String(process.env.GICOMM_ADMIN_PASSWORD || "");
  if (!email && !password) return { configured:false };
  if (!email || !password) throw new Error("GICOMM_ADMIN_EMAIL dan GICOMM_ADMIN_PASSWORD harus diisi bersama.");
  if (password.length < 12) throw new Error("Password bootstrap Admin harus minimal 12 karakter.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("GICOMM_ADMIN_EMAIL tidak valid.");

  const existingAdmin = db.prepare("SELECT id FROM users WHERE role='admin'").get();
  const existingUser = db.prepare("SELECT id FROM users WHERE email=?").get(email);
  if (existingAdmin && existingAdmin.id !== existingUser?.id) {
    throw new Error("Satu Admin utama sudah ada. Bootstrap kedua ditolak.");
  }

  const provision = db.transaction(() => {
    const now = timestamp();
    if (existingUser) {
      db.prepare("UPDATE users SET role='admin',is_active=1 WHERE id=?").run(existingUser.id);
      db.prepare("UPDATE profiles SET display_name=?,updated_at=? WHERE id=?")
        .run("Gicomm Administrator",now,existingUser.id);
      return existingUser.id;
    }
    const id = randomUUID();
    const username = "admin-" + id.slice(0,8);
    db.prepare("INSERT INTO users (id,email,password_hash,display_name,role,is_active,created_at) VALUES (?,?,?,?, 'admin',1,?)")
      .run(id,email,hashPassword(password),"Gicomm Administrator",now);
    db.prepare("INSERT INTO profiles (id,username,display_name,bio,website_url,created_at,updated_at) VALUES (?,?,?,'','',?,?)")
      .run(id,username,"Gicomm Administrator",now,now);
    return id;
  });
  return { configured:true,userId:provision() };
}

export function publicUser(user) {
  if (!user) return null;
  return {
    id:user.id,
    email:user.email,
    user_metadata:{display_name:user.display_name},
    app_metadata:{role:user.role},
    created_at:user.created_at,
    last_sign_in_at:user.last_sign_in_at,
  };
}

export function auditAdminAction(actorId,action,targetType,targetId,detail = {}) {
  db.prepare("INSERT INTO admin_audit_log (id,actor_id,action,target_type,target_id,detail_json,created_at) VALUES (?,?,?,?,?,?,?)")
    .run(randomUUID(),actorId,action,targetType,targetId || null,JSON.stringify(detail),timestamp());
}
