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
  CREATE TABLE IF NOT EXISTS user_onboarding (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    favorite_categories_json TEXT NOT NULL DEFAULT '[]',
    discovery_source TEXT NOT NULL DEFAULT '',
    completed_at TEXT NOT NULL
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
  CREATE TABLE IF NOT EXISTS saved_catalog_products (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY(user_id, product_id),
    CHECK(length(product_id) BETWEEN 1 AND 80)
  );
  CREATE INDEX IF NOT EXISTS idx_saved_catalog_user ON saved_catalog_products(user_id, created_at DESC);
  CREATE TABLE IF NOT EXISTS commerce_orders (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    product_id TEXT NOT NULL,
    product_title TEXT NOT NULL,
    amount INTEGER NOT NULL CHECK(amount > 0),
    currency TEXT NOT NULL DEFAULT 'IDR' CHECK(currency = 'IDR'),
    provider TEXT NOT NULL DEFAULT 'midtrans' CHECK(provider = 'midtrans'),
    provider_order_id TEXT NOT NULL UNIQUE,
    provider_transaction_id TEXT,
    payment_type TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid','expired','failed','refunded','disputed')),
    checkout_url TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    paid_at TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_commerce_orders_user ON commerce_orders(user_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_commerce_orders_status ON commerce_orders(status, updated_at DESC);
  CREATE TABLE IF NOT EXISTS commerce_payment_events (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL REFERENCES commerce_orders(id) ON DELETE CASCADE,
    provider_event_key TEXT NOT NULL UNIQUE,
    transaction_status TEXT NOT NULL,
    payload_fingerprint TEXT NOT NULL,
    created_at TEXT NOT NULL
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
  CREATE TABLE IF NOT EXISTS product_details (
    product_id TEXT PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
    tagline TEXT NOT NULL DEFAULT '',
    highlights_json TEXT NOT NULL DEFAULT '[]',
    included_files_json TEXT NOT NULL DEFAULT '[]',
    requirements_json TEXT NOT NULL DEFAULT '[]',
    compatibility_json TEXT NOT NULL DEFAULT '[]',
    languages_json TEXT NOT NULL DEFAULT '[]',
    license_type TEXT NOT NULL DEFAULT 'Personal use',
    version_label TEXT NOT NULL DEFAULT '',
    update_policy TEXT NOT NULL DEFAULT '',
    support_policy TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS product_reviews (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    reviewer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','published','hidden')),
    is_verified_purchase INTEGER NOT NULL DEFAULT 0 CHECK(is_verified_purchase IN (0,1)),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(product_id,reviewer_id)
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
  CREATE TABLE IF NOT EXISTS policy_acceptances (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    policy_key TEXT NOT NULL CHECK(policy_key IN ('terms','privacy','seller')),
    policy_version TEXT NOT NULL,
    accepted_at TEXT NOT NULL,
    PRIMARY KEY(user_id,policy_key,policy_version)
  );
  CREATE TABLE IF NOT EXISTS seller_applications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    store_name TEXT NOT NULL,
    business_description TEXT NOT NULL,
    category_ids_json TEXT NOT NULL,
    motivations_json TEXT NOT NULL DEFAULT '[]',
    experience_level TEXT NOT NULL DEFAULT 'beginner',
    payout_method TEXT NOT NULL DEFAULT 'configure_later',
    portfolio_url TEXT NOT NULL DEFAULT '',
    accepted_seller_policy_version TEXT NOT NULL,
    accepted_seller_policy_text TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
    review_note TEXT NOT NULL DEFAULT '',
    reviewed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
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
  CREATE TABLE IF NOT EXISTS admin_analytics_snapshots (
    id TEXT PRIMARY KEY,
    created_by TEXT NOT NULL REFERENCES users(id),
    label TEXT NOT NULL CHECK(length(label) BETWEEN 1 AND 80),
    range_days INTEGER NOT NULL CHECK(range_days IN (7,30,90)),
    snapshot_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE UNIQUE INDEX IF NOT EXISTS one_primary_admin ON users(role) WHERE role='admin';
  CREATE INDEX IF NOT EXISTS idx_products_public ON products(status,created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_products_seller ON products(seller_id,created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_product_assets_gallery ON product_assets(product_id,asset_kind,sort_order);
  CREATE INDEX IF NOT EXISTS idx_product_reviews_public ON product_reviews(product_id,status,created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_revisions_queue ON product_revisions(status,created_at);
  CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON sessions(expires_at);
  CREATE INDEX IF NOT EXISTS idx_saved_user ON saved_products(user_id,created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_campaign_banners_public ON campaign_banners(is_active,sort_order);
  CREATE INDEX IF NOT EXISTS idx_admin_audit_created ON admin_audit_log(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_analytics_snapshots_created ON admin_analytics_snapshots(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_seller_applications_queue ON seller_applications(status,created_at);
  CREATE INDEX IF NOT EXISTS idx_seller_applications_user ON seller_applications(user_id,created_at DESC);
  CREATE UNIQUE INDEX IF NOT EXISTS one_pending_seller_application ON seller_applications(user_id) WHERE status='pending';
`);


db.exec(`
  CREATE TABLE IF NOT EXISTS conversations (
    id TEXT PRIMARY KEY,
    participant_a_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    participant_b_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    CHECK(participant_a_id < participant_b_id),
    UNIQUE(participant_a_id, participant_b_id)
  );
  CREATE TABLE IF NOT EXISTS conversation_members (
    conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at TEXT NOT NULL,
    last_read_at TEXT,
    is_archived INTEGER NOT NULL DEFAULT 0 CHECK(is_archived IN (0,1)),
    PRIMARY KEY(conversation_id, user_id)
  );
  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 2000),
    created_at TEXT NOT NULL,
    edited_at TEXT,
    deleted_at TEXT
  );
  CREATE TABLE IF NOT EXISTS message_blocks (
    blocker_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    blocked_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    PRIMARY KEY(blocker_id, blocked_user_id),
    CHECK(blocker_id <> blocked_user_id)
  );
  CREATE TABLE IF NOT EXISTS message_reports (
    id TEXT PRIMARY KEY,
    message_id TEXT NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    reporter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reason TEXT NOT NULL CHECK(reason IN ('spam','scam','illegal_link','harassment','other')),
    detail TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    UNIQUE(message_id, reporter_id)
  );
  CREATE TABLE IF NOT EXISTS message_attachments (
    id TEXT PRIMARY KEY,
    message_id TEXT NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    storage_name TEXT NOT NULL UNIQUE,
    mime_type TEXT NOT NULL CHECK(mime_type IN ('image/jpeg','image/png','image/webp','image/avif')),
    size_bytes INTEGER NOT NULL CHECK(size_bytes BETWEEN 1 AND 8388608),
    view_mode TEXT NOT NULL CHECK(view_mode IN ('once','twice','spoiler','full')),
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS message_attachment_views (
    attachment_id TEXT NOT NULL REFERENCES message_attachments(id) ON DELETE CASCADE,
    viewer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    view_count INTEGER NOT NULL DEFAULT 0 CHECK(view_count >= 0),
    last_viewed_at TEXT,
    PRIMARY KEY(attachment_id, viewer_id)
  );
  CREATE INDEX IF NOT EXISTS idx_conversations_updated ON conversations(updated_at DESC);
  CREATE INDEX IF NOT EXISTS idx_conversation_members_user ON conversation_members(user_id, is_archived);
  CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_message_blocks_target ON message_blocks(blocked_user_id, blocker_id);
  CREATE INDEX IF NOT EXISTS idx_message_reports_created ON message_reports(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_message_attachments_message ON message_attachments(message_id,created_at);
  CREATE INDEX IF NOT EXISTS idx_message_attachment_views_viewer ON message_attachment_views(viewer_id,attachment_id);
`);

const legacyUserColumns = db.pragma("table_info(users)");
if (!legacyUserColumns.some((column) => column.name === "google_sub")) {
  db.exec("ALTER TABLE users ADD COLUMN google_sub TEXT");
}
db.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_sub ON users(google_sub) WHERE google_sub IS NOT NULL");

const sellerApplicationColumns = new Set(db.pragma("table_info(seller_applications)").map((column) => column.name));
if (!sellerApplicationColumns.has("motivations_json")) db.exec("ALTER TABLE seller_applications ADD COLUMN motivations_json TEXT NOT NULL DEFAULT '[]'");
if (!sellerApplicationColumns.has("experience_level")) db.exec("ALTER TABLE seller_applications ADD COLUMN experience_level TEXT NOT NULL DEFAULT 'beginner'");
if (!sellerApplicationColumns.has("payout_method")) db.exec("ALTER TABLE seller_applications ADD COLUMN payout_method TEXT NOT NULL DEFAULT 'configure_later'");

const timestamp = () => new Date().toISOString();

const defaultMarketplaceSettings={
  buyer_registration_enabled:"1",
  seller_applications_enabled:"1",
  terms_version:"1.0-draft",
  terms_text:"DRAFT — For legal review before public launch.\n\nGicomm provides a marketplace for digital products and services. Users must provide accurate account information, protect their credentials, and use the marketplace lawfully. Product availability, payments, refunds, and delivery are subject to features that Gicomm explicitly enables. Do not rely on this starter draft as legal advice.",
  privacy_version:"1.0-draft",
  privacy_text:"DRAFT — For legal review before public launch.\n\nGicomm stores account details, profile information, saved products, and marketplace activity to operate the service. Access is limited according to account roles. Users should not submit sensitive personal information in public profile or product content. This starter draft does not describe every legal obligation or data-processing practice.",
  seller_policy_version:"1.0-draft",
  seller_policy_text:"DRAFT — For legal review before public launch.\n\nSeller applicants must be active Gicomm Buyers, provide accurate identity and store information, describe their digital business, select at least one marketplace category, and accept this policy. Seller access is granted only after Admin approval. Sellers must own or have permission to distribute submitted content, describe products accurately, respect intellectual-property rights, and follow applicable law. Listings may be reviewed, rejected, or removed.",
};
const seedMarketplaceSettings=db.transaction(()=>{
  const insert=db.prepare("INSERT OR IGNORE INTO app_meta (key,value) VALUES (?,?)");
  for(const [key,value] of Object.entries(defaultMarketplaceSettings)) insert.run("marketplace_"+key,value);
});
seedMarketplaceSettings();

export const defaultPlatformControls = Object.freeze({
  layout: {
    sections: [
      { id: "home", enabled: true, order: 0 },
      { id: "categories", enabled: true, order: 1 },
      { id: "catalog", enabled: true, order: 2 },
      { id: "creator", enabled: true, order: 3 },
      { id: "faq", enabled: true, order: 4 },
    ],
  },
  ranking: {
    mode: "balanced",
    recencyWeight: 60,
    popularityWeight: 40,
    freshnessDays: 30,
  },
  catalog: {
    productsPerPage: 24,
    defaultSort: "recommended",
    showDemoWhenEmpty: true,
  },
});
const seedPlatformControls = db.transaction(() => {
  db.prepare("INSERT OR IGNORE INTO app_meta (key,value) VALUES ('platform_controls_json',?)")
    .run(JSON.stringify(defaultPlatformControls));
});
seedPlatformControls();

const seedCatalog = db.transaction(() => {
  const categories = [
    ["applications","Apps & Software","Desktop, mobile, and web apps."],
    ["ebooks","Books & Learning","E-books, courses, and digital learning materials."],
    ["design-assets","Design Assets","Illustrations, graphics, and creative resources."],
    ["games","Games & Game Assets","Digital games, game assets, and interactive experiences."],
    ["music-audio","Audio","Music, sound effects, and digital audio."],
    ["films-media","Video & Motion","Films, animation, and motion graphics."],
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
  const legacyCategoryNames={
    applications:["Aplikasi"],
    ebooks:["E-book","E-books & Guides"],
    games:["Game","Games"],
    "films-media":["Film & Media","Films & Media"],
    "design-assets":["Design Assets"],
    "music-audio":["Music & Audio"],
    "design-branding":["Design & Branding"],
    "web-development":["Web & App Development"],
    "writing-translation":["Writing & Translation"],
    "marketing-social":["Marketing & Social Media"],
    "consulting-coaching":["Consulting & Coaching"],
    "other-digital-services":["Other Digital Services"]
  };
  for (const [slug,name,description] of categories) {
    const id = db.prepare("SELECT id FROM categories WHERE slug=?").get(slug)?.id || randomUUID();
    insertCategory.run(id,name,slug,description,timestamp(),timestamp());
    if (legacyCategoryNames[slug]) {
      const placeholders=legacyCategoryNames[slug].map(()=>"?").join(",");
      db.prepare("UPDATE categories SET name=?,description=?,updated_at=? WHERE slug=? AND name IN ("+placeholders+")")
        .run(name,description,timestamp(),slug,...legacyCategoryNames[slug]);
    }
  }
  const retiredCategoryAliases={
    "online-courses":"ebooks",
    "templates-ui-kits":"design-assets",
    "fonts-icons":"design-assets",
    "photos-3d-assets":"design-assets",
    "game-assets":"games",
    "video-motion":"films-media",
    "plugins-extensions":"applications"
  };
  for (const [retiredSlug,canonicalSlug] of Object.entries(retiredCategoryAliases)) {
    const retired=db.prepare("SELECT id FROM categories WHERE slug=?").get(retiredSlug);
    const canonical=db.prepare("SELECT id FROM categories WHERE slug=?").get(canonicalSlug);
    if (!retired||!canonical) continue;
    db.prepare("UPDATE products SET category_id=? WHERE category_id=?").run(canonical.id,retired.id);
    db.prepare("DELETE FROM product_type_categories WHERE category_id=?").run(retired.id);
    db.prepare("UPDATE categories SET is_active=0,updated_at=? WHERE id=?").run(timestamp(),retired.id);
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
    ["software","applications"],["ebooks","ebooks"],["online-courses","ebooks"],
    ["games","games"],["media","films-media"],["media","music-audio"],
    ["creative-assets","design-assets"],
    ...["design-branding","web-development","writing-translation","marketing-social","consulting-coaching","other-digital-services"]
      .map((category)=>["digital-services",category]),
  ];
  const insertMapping = db.prepare("INSERT OR IGNORE INTO product_type_categories (product_type_id,category_id) VALUES ((SELECT id FROM product_types WHERE slug=?),(SELECT id FROM categories WHERE slug=?))");
  for (const pair of mappings) insertMapping.run(...pair);
});
seedCatalog();

db.prepare("UPDATE users SET role='buyer' WHERE role='seller' AND id NOT IN (SELECT user_id FROM seller_applications WHERE status='approved')").run();

const disableLegacyDemoAccount = db.transaction(() => {
  const result = db.prepare("UPDATE users SET is_active=0 WHERE id=? AND role<>'admin'")
    .run("00000000-0000-4000-8000-000000000001");
  if (result.changes) {
    db.prepare("DELETE FROM sessions WHERE user_id=?")
      .run("00000000-0000-4000-8000-000000000001");
  }
});
disableLegacyDemoAccount();

const seedCampaignTemplates = db.transaction(() => {
  const seeded = db.prepare("SELECT value FROM app_meta WHERE key='campaign_templates_seeded'").get();
  if (seeded) return;
  const created = timestamp();
  const insert = db.prepare("INSERT OR IGNORE INTO campaign_banners (id,type,image_url,alt_text,target_href,is_active,sort_order,created_at,updated_at) VALUES (?,?,?,?,?,1,?,?,?)");
  insert.run("general-template","general","/campaign-templates/general.svg","General Gicomm banner","",10,created,created);
  insert.run("commercial-template","commercial","/campaign-templates/commercial.svg","Gicomm commercial banner","",20,created,created);
  db.prepare("INSERT INTO app_meta (key,value) VALUES ('campaign_templates_seeded','1')").run();
});
seedCampaignTemplates();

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
  if (!email || !password) throw new Error("GICOMM_ADMIN_EMAIL and GICOMM_ADMIN_PASSWORD must be set together.");
  if (password.length < 12) throw new Error("The bootstrap Admin password must be at least 12 characters.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("GICOMM_ADMIN_EMAIL is invalid.");

  const existingAdmin = db.prepare("SELECT id FROM users WHERE role='admin'").get();
  const existingUser = db.prepare("SELECT id FROM users WHERE email=?").get(email);
  if (existingAdmin && existingAdmin.id !== existingUser?.id) {
    throw new Error("A primary Admin already exists. A second bootstrap was rejected.");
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
    is_active:Boolean(user.is_active),
    created_at:user.created_at,
    last_sign_in_at:user.last_sign_in_at,
  };
}

export function auditAdminAction(actorId,action,targetType,targetId,detail = {}) {
  db.prepare("INSERT INTO admin_audit_log (id,actor_id,action,target_type,target_id,detail_json,created_at) VALUES (?,?,?,?,?,?,?)")
    .run(randomUUID(),actorId,action,targetType,targetId || null,JSON.stringify(detail),timestamp());
}
