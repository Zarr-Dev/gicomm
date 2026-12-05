// Local-only development adapter for Gicomm.
// This adapter is intentionally NOT a production authentication or authorization system.
// Data lives in sessionStorage and is cleared when the tab's browsing session ends.

const DB_KEY = "gicomm:local-demo:v1";
const SESSION_KEY = "gicomm:local-demo:session:v1";
const DEMO_ADMIN_EMAIL = "admin@gicomm.local";
const DEMO_ADMIN_PASSWORD = "DemoAdmin!2026";
const PBKDF2_ITERATIONS = 210_000;

const now = () => new Date().toISOString();
const makeId = () => crypto.randomUUID();
const fail = (message) => ({ data: null, error: new Error(message) });

function requireBrowserStorage() {
  if (!globalThis.sessionStorage || !globalThis.crypto?.subtle) {
    throw new Error("Mode demo membutuhkan browser modern dengan Web Crypto dan sessionStorage.");
  }
}

function bytesToHex(bytes) {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hashPassword(password, saltHex) {
  const encoder = new TextEncoder();
  const salt = Uint8Array.from(saltHex.match(/.{1,2}/g) || [], (part) => parseInt(part, 16));
  const material = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    material,
    256,
  );
  return bytesToHex(bits);
}

function randomSalt() {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
}

function readDB() {
  requireBrowserStorage();
  const raw = sessionStorage.getItem(DB_KEY);
  return raw ? JSON.parse(raw) : null;
}

function writeDB(db) {
  sessionStorage.setItem(DB_KEY, JSON.stringify(db));
}

async function ensureDB() {
  requireBrowserStorage();
  let db = readDB();
  if (db) return db;

  const adminId = makeId();
  const salt = randomSalt();
  const passwordHash = await hashPassword(DEMO_ADMIN_PASSWORD, salt);
  const categories = [
    { id: makeId(), name: "Aplikasi", slug: "aplikasi", description: "Software dan aplikasi digital.", is_active: true, created_at: now() },
    { id: makeId(), name: "E-book", slug: "e-book", description: "Buku dan publikasi digital.", is_active: true, created_at: now() },
    { id: makeId(), name: "Game", slug: "game", description: "Game dan konten permainan digital.", is_active: true, created_at: now() },
    { id: makeId(), name: "Film & Media", slug: "film-media", description: "Film, video, audio, dan media digital.", is_active: true, created_at: now() },
  ];
  const productTypes = [
    { id: makeId(), name: "Aplikasi", slug: "aplikasi", description: "Aplikasi dan software.", is_active: true, created_at: now() },
    { id: makeId(), name: "E-book", slug: "e-book", description: "Buku elektronik.", is_active: true, created_at: now() },
    { id: makeId(), name: "Game", slug: "game", description: "Game dan konten game.", is_active: true, created_at: now() },
    { id: makeId(), name: "Film & Media", slug: "film-media", description: "Konten audiovisual.", is_active: true, created_at: now() },
  ];

  db = {
    users: [{
      id: adminId,
      email: DEMO_ADMIN_EMAIL,
      password_salt: salt,
      password_hash: passwordHash,
      user_metadata: { display_name: "Gicomm Demo Admin" },
      app_metadata: { role: "admin" },
      created_at: now(),
      last_sign_in_at: null,
    }],
    profiles: [{
      id: adminId,
      display_name: "Gicomm Demo Admin",
      username: "demo-admin",
      avatar_path: null,
      bio: "",
      website_url: "",
      created_at: now(),
      updated_at: now(),
    }],
    products: [],
    categories,
    product_types: productTypes,
    product_type_categories: productTypes.map((type, index) => ({
      product_type_id: type.id,
      category_id: categories[index].id,
    })),
    saved_products: [],
    product_assets: [],
    product_files: [],
    product_revisions: [],
  };
  writeDB(db);
  return db;
}

function safeUser(record) {
  if (!record) return null;
  return {
    id: record.id,
    email: record.email,
    user_metadata: { ...(record.user_metadata || {}) },
    app_metadata: { ...(record.app_metadata || {}) },
    created_at: record.created_at,
    last_sign_in_at: record.last_sign_in_at,
  };
}

async function currentUserRecord(db) {
  const userId = sessionStorage.getItem(SESSION_KEY);
  return userId ? db.users.find((user) => user.id === userId) || null : null;
}

const auth = {
  async getUser() {
    const db = await ensureDB();
    const user = await currentUserRecord(db);
    return { data: { user: safeUser(user) }, error: null };
  },

  async signUp({ email, password, options = {} }) {
    const db = await ensureDB();
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const displayName = String(options.data?.display_name || "").trim();
    const accountType = options.data?.account_type === "seller" ? "seller" : "buyer";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return fail("Alamat email tidak valid.");
    if (String(password || "").length < 8) return fail("Password minimal 8 karakter.");
    if (!displayName) return fail("Nama tampilan wajib diisi.");
    if (db.users.some((user) => user.email.toLowerCase() === normalizedEmail)) return fail("Email sudah terdaftar.");

    const salt = randomSalt();
    const user = {
      id: makeId(),
      email: normalizedEmail,
      password_salt: salt,
      password_hash: await hashPassword(password, salt),
      user_metadata: { display_name: displayName },
      // Local demo only. Production roles must be assigned by a trusted server.
      app_metadata: { role: accountType },
      created_at: now(),
      last_sign_in_at: now(),
    };
    db.users.push(user);
    db.profiles.push({
      id: user.id,
      display_name: displayName,
      username: normalizedEmail.split("@")[0].replace(/[^a-z0-9_-]/g, "").slice(0, 30),
      avatar_path: null,
      bio: "",
      website_url: "",
      created_at: now(),
      updated_at: now(),
    });
    writeDB(db);
    sessionStorage.setItem(SESSION_KEY, user.id);
    return { data: { user: safeUser(user), session: { mode: "local-demo" } }, error: null };
  },

  async signInWithPassword({ email, password }) {
    const db = await ensureDB();
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const record = db.users.find((user) => user.email.toLowerCase() === normalizedEmail);
    if (!record) return fail("Email atau password tidak cocok.");
    const candidate = await hashPassword(String(password || ""), record.password_salt);
    if (candidate !== record.password_hash) return fail("Email atau password tidak cocok.");
    record.last_sign_in_at = now();
    writeDB(db);
    sessionStorage.setItem(SESSION_KEY, record.id);
    return { data: { user: safeUser(record), session: { mode: "local-demo" } }, error: null };
  },

  async signOut() {
    requireBrowserStorage();
    sessionStorage.removeItem(SESSION_KEY);
    return { error: null };
  },

  async resetPasswordForEmail() {
    return { error: new Error("Pemulihan email dinonaktifkan dalam mode demo lokal.") };
  },

  async updateUser({ password }) {
    const db = await ensureDB();
    const user = await currentUserRecord(db);
    if (!user) return fail("Sesi demo tidak ditemukan.");
    if (String(password || "").length < 8) return fail("Password minimal 8 karakter.");
    user.password_salt = randomSalt();
    user.password_hash = await hashPassword(password, user.password_salt);
    writeDB(db);
    return { data: { user: safeUser(user) }, error: null };
  },
};

class LocalQuery {
  constructor(table) {
    this.table = table;
    this.action = "select";
    this.columns = "*";
    this.filters = [];
    this.orders = [];
    this.payload = null;
    this.returning = false;
    this.singleMode = null;
    this.options = {};
  }

  select(columns = "*", options = {}) {
    this.columns = columns;
    this.options = options || {};
    if (this.action !== "select") this.returning = true;
    return this;
  }

  eq(column, value) { this.filters.push((row) => row[column] === value); return this; }
  in(column, values) { const set = new Set(values || []); this.filters.push((row) => set.has(row[column])); return this; }
  order(column, options = {}) { this.orders.push({ column, ascending: options.ascending !== false }); return this; }
  insert(payload) { this.action = "insert"; this.payload = payload; return this; }
  update(payload) { this.action = "update"; this.payload = payload; return this; }
  delete() { this.action = "delete"; return this; }
  single() { this.singleMode = "single"; return this; }
  maybeSingle() { this.singleMode = "maybe"; return this; }

  async execute() {
    try {
      const db = await ensureDB();
      if (!Array.isArray(db[this.table])) throw new Error("Tabel domain tidak dikenal: " + this.table);
      const rows = db[this.table];
      const matches = (row) => this.filters.every((filter) => filter(row));
      let resultRows = [];

      if (this.action === "select") {
        resultRows = rows.filter(matches);
      } else if (this.action === "insert") {
        const incoming = Array.isArray(this.payload) ? this.payload : [this.payload];
        resultRows = incoming.map((item) => {
          const record = this.withDefaults({ ...item });
          rows.push(record);
          return record;
        });
      } else if (this.action === "update") {
        resultRows = rows.filter(matches);
        resultRows.forEach((row) => Object.assign(row, this.payload, { updated_at: now() }));
      } else if (this.action === "delete") {
        resultRows = rows.filter(matches);
        db[this.table] = rows.filter((row) => !matches(row));
      }

      if (this.action === "select") {
        for (const order of [...this.orders].reverse()) {
          resultRows.sort((a, b) => {
            const av = a[order.column];
            const bv = b[order.column];
            const comparison = av == null ? (bv == null ? 0 : -1) : bv == null ? 1 :
              typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
            return order.ascending ? comparison : -comparison;
          });
        }
      }

      const count = resultRows.length;
      if (this.action !== "delete" && (this.action === "select" || this.returning)) {
        resultRows = resultRows.map((row) => this.project(row));
      } else {
        resultRows = [];
      }

      writeDB(db);
      if (this.options.head) return { data: null, error: null, count };

      if (this.singleMode === "single") {
        if (resultRows.length !== 1) throw new Error(resultRows.length ? "Hasil tidak tunggal." : "Data tidak ditemukan.");
        return { data: resultRows[0], error: null, count };
      }
      if (this.singleMode === "maybe") {
        if (resultRows.length > 1) throw new Error("Hasil tidak tunggal.");
        return { data: resultRows[0] || null, error: null, count };
      }
      return { data: resultRows, error: null, count };
    } catch (error) {
      return { data: null, error, count: null };
    }
  }

  withDefaults(record) {
    const created = now();
    if (!record.id && !["product_type_categories", "saved_products"].includes(this.table)) record.id = makeId();
    if (["products", "categories", "product_types", "profiles", "product_revisions"].includes(this.table)) {
      record.created_at ||= created;
      record.updated_at ||= created;
    }
    if (this.table === "products") {
      record.status ||= "draft";
      record.currency ||= "IDR";
      record.price = Number(record.price || 0);
    }
    if (this.table === "categories" || this.table === "product_types") record.is_active ??= true;
    if (this.table === "saved_products") record.created_at ||= created;
    return record;
  }

  project(row) {
    if (!this.columns || this.columns.trim() === "*") return { ...row };
    const keys = this.columns.split(",").map((item) => item.trim()).filter(Boolean);
    return Object.fromEntries(keys.filter((key) => Object.hasOwn(row, key)).map((key) => [key, row[key]]));
  }

  then(resolve, reject) {
    return this.execute().then(resolve, reject);
  }
}

const storage = {
  from(bucket) {
    return {
      async upload() {
        return { data: null, error: new Error("Upload file dinonaktifkan pada mode demo lokal. Storage disiapkan untuk integrasi backend berikutnya.") };
      },
      async remove() { return { data: [], error: null }; },
      async createSignedUrl() { return { data: null, error: null }; },
    };
  },
};

const functions = {
  async invoke(name, { body = {} } = {}) {
    if (name !== "gicomm-admin") return fail("Layanan fungsi tidak dikenal dalam mode demo.");
    const db = await ensureDB();
    const current = await currentUserRecord(db);
    if (!current || current.app_metadata?.role !== "admin") return fail("Akses administrator ditolak.");
    if (body.action === "list_users") {
      const users = db.users.map((user) => ({
        id: user.id,
        email: user.email,
        role: user.app_metadata?.role || "buyer",
        created_at: user.created_at,
        last_sign_in_at: user.last_sign_in_at,
      }));
      return { data: { users }, error: null };
    }
    if (body.action === "set_role") {
      const target = db.users.find((user) => user.id === body.user_id);
      if (!target) return { data: { error: "Pengguna tidak ditemukan." }, error: null };
      if (target.id === current.id) return { data: { error: "Admin yang sedang digunakan tidak dapat mengubah role sendiri." }, error: null };
      if (body.role !== "member") return { data: { error: "Mode demo tidak mendukung promosi role." }, error: null };
      target.app_metadata = { ...target.app_metadata, role: "buyer" };
      writeDB(db);
      return { data: { success: true }, error: null };
    }
    return { data: { error: "Aksi tidak tersedia dalam mode demo." }, error: null };
  },
};

export const platform = {
  mode: "local-demo",
  from(table) { return new LocalQuery(table); },
  auth,
  storage,
  functions,
  async getProfile(userId) {
    const db = await ensureDB();
    return db.profiles.find((profile) => profile.id === userId) || null;
  },
};

export const DEMO_CREDENTIALS = {
  adminEmail: DEMO_ADMIN_EMAIL,
  adminPassword: DEMO_ADMIN_PASSWORD,
};
