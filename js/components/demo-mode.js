const STORAGE_KEY = "gicomm.demo-browser.v1";
const SESSION_KEY = "gicomm.demo-browser-session.v1";
const ITERATIONS = 160000;

// Public, browser-only administrator credentials for the read-only demo workspace.
// They never provision a server user or grant backend administrator privileges.
export const DEMO_ADMIN_EMAIL = "admin-demo@gicomm.test";
export const DEMO_ADMIN_PASSWORD = "Gicomm-DemoAdmin-2026!";
export const DEMO_ADMIN_USERNAME = "demo_admin";

// Public browser-only Buyer credentials for Preview walkthroughs.
// The account is created locally on first sign-in and never provisions a production user.
export const DEMO_BUYER_EMAIL = "buyer-demo@gicomm.test";
export const DEMO_BUYER_PASSWORD = "GicommBuyer2026!";
export const DEMO_BUYER_USERNAME = "demo_buyer";

const IDS = {
  categories: {
    apps: "1c8c8c60-44e4-4aab-9e41-5f87cf460001",
    learning: "1c8c8c60-44e4-4aab-9e41-5f87cf460002",
    design: "1c8c8c60-44e4-4aab-9e41-5f87cf460003",
    games: "1c8c8c60-44e4-4aab-9e41-5f87cf460004",
    audio: "1c8c8c60-44e4-4aab-9e41-5f87cf460005",
    video: "1c8c8c60-44e4-4aab-9e41-5f87cf460006",
  },
  types: {
    software: "2d9d9d71-55f5-4bb0-8f52-6a98d0470001",
    ebooks: "2d9d9d71-55f5-4bb0-8f52-6a98d0470002",
    games: "2d9d9d71-55f5-4bb0-8f52-6a98d0470003",
    creative: "2d9d9d71-55f5-4bb0-8f52-6a98d0470004",
  },
  seller: "3eaeae82-6606-4cc1-9a63-7ba9e1580001",
};

const categories = [
  { id: IDS.categories.apps, slug: "applications", name: "Apps & Software", description: "Desktop, mobile, and web apps.", is_active: true },
  { id: IDS.categories.learning, slug: "ebooks", name: "Books & Learning", description: "E-books and digital learning materials.", is_active: true },
  { id: IDS.categories.design, slug: "design-assets", name: "Design Assets", description: "Templates and creative resources.", is_active: true },
  { id: IDS.categories.games, slug: "games", name: "Games & Game Assets", description: "Games and interactive assets.", is_active: true },
  { id: IDS.categories.audio, slug: "music-audio", name: "Audio", description: "Music and digital audio.", is_active: true },
  { id: IDS.categories.video, slug: "films-media", name: "Video & Motion", description: "Video and motion graphics.", is_active: true },
];
const productTypes = [
  { id: IDS.types.software, slug: "software", name: "Software" },
  { id: IDS.types.ebooks, slug: "ebooks", name: "E-books" },
  { id: IDS.types.games, slug: "games", name: "Games" },
  { id: IDS.types.creative, slug: "creative-assets", name: "Creative Assets" },
];
const products = [
  {
    id: "4f7dbf93-7718-48d7-83a8-000000000001",
    seller_id: IDS.seller, product_type_id: IDS.types.creative, category_id: IDS.categories.design,
    title: "Aurora UI Starter Kit", slug: "aurora-ui-starter-kit",
    description: "A sample interface kit for exploring Gicomm's digital product experience. Includes reusable layouts, components, and a concise usage guide.",
    price: 49000, currency: "IDR", status: "published", created_at: "2026-12-14T08:00:00.000Z",
  },
  {
    id: "4f7dbf93-7718-48d7-83a8-000000000002",
    seller_id: IDS.seller, product_type_id: IDS.types.ebooks, category_id: IDS.categories.learning,
    title: "Focused Learning Planner", slug: "focused-learning-planner",
    description: "A sample digital planner for organizing study sessions, notes, and weekly learning goals.",
    price: 29000, currency: "IDR", status: "published", created_at: "2026-12-13T08:00:00.000Z",
  },
  {
    id: "4f7dbf93-7718-48d7-83a8-000000000003",
    seller_id: IDS.seller, product_type_id: IDS.types.games, category_id: IDS.categories.games,
    title: "Pixel World Asset Pack", slug: "pixel-world-asset-pack",
    description: "A sample pack of pixel-art environment assets for a small game prototype.",
    price: 65000, currency: "IDR", status: "published", created_at: "2026-12-12T08:00:00.000Z",
  },
  {
    id: "4f7dbf93-7718-48d7-83a8-000000000004",
    seller_id: IDS.seller, product_type_id: IDS.types.software, category_id: IDS.categories.apps,
    title: "Taskflow Desktop Concept", slug: "taskflow-desktop-concept",
    description: "A sample productivity app concept used to demonstrate product discovery and saved-item workflows.",
    price: 0, currency: "IDR", status: "published", created_at: "2026-12-11T08:00:00.000Z",
  },
];

function createId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((value) => value.toString(16).padStart(2, "0")).join("");
  return hex.slice(0, 8) + "-" + hex.slice(8, 12) + "-" + hex.slice(12, 16) + "-" + hex.slice(16, 20) + "-" + hex.slice(20);
}

function readStore() {
  try {
    const raw = globalThis.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { accounts: [], savedProducts: [] };
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.accounts) || !Array.isArray(parsed.savedProducts)) {
      return { accounts: [], savedProducts: [] };
    }
    return parsed;
  } catch {
    return { accounts: [], savedProducts: [] };
  }
}

function writeStore(store) {
  try {
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return null;
  } catch (error) {
    return new Error(error?.message || "Browser storage is unavailable. Enable site storage to use Demo Mode.");
  }
}

function readSession() {
  try {
    const id = globalThis.localStorage.getItem(SESSION_KEY);
    if (!id) return null;
    const account = readStore().accounts.find((item) => item.id === id);
    return account || null;
  } catch {
    return null;
  }
}

function setSession(userId) {
  try {
    globalThis.localStorage.setItem(SESSION_KEY, userId);
    return null;
  } catch (error) {
    return new Error(error?.message || "The demo session could not be saved in this browser.");
  }
}

function bytesToBase64(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64ToBytes(value) {
  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}

async function derivePassword(password, salt) {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Secure password hashing is not available in this browser. Use a recent browser over HTTPS.");
  }
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2",
    salt,
    iterations: ITERATIONS,
    hash: "SHA-256",
  }, material, 256);
  return new Uint8Array(bits);
}

async function makePasswordRecord(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derivePassword(password, salt);
  return { passwordSalt: bytesToBase64(salt), passwordHash: bytesToBase64(hash) };
}

async function verifyPassword(password, account) {
  const hash = await derivePassword(password, base64ToBytes(account.passwordSalt));
  const expected = base64ToBytes(account.passwordHash);
  if (hash.length !== expected.length) return false;
  let mismatch = 0;
  for (let index = 0; index < hash.length; index += 1) mismatch |= hash[index] ^ expected[index];
  return mismatch === 0;
}

function publicUser(account) {
  if (!account) return null;
  return {
    id: account.id,
    email: account.email,
    is_active: true,
    created_at: account.created_at,
    last_sign_in_at: account.last_sign_in_at || null,
    user_metadata: {
      display_name: account.display_name,
      username: account.username,
    },
    app_metadata: {
      role: account.role === "admin" ? "admin" : "buyer",
      demo_mode: true,
      demo_read_only: account.role === "admin",
    },
  };
}

function publicProfile(account) {
  if (!account) return null;
  return {
    id: account.id,
    username: account.username,
    display_name: account.display_name,
    avatar_path: null,
    bio: account.bio || "",
    website_url: account.website_url || "",
    favorite_categories: account.favorite_categories || [],
    discovery_source: account.discovery_source || "",
    created_at: account.created_at,
    updated_at: account.updated_at || account.created_at,
  };
}

function currentAccount() {
  return readSession();
}

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizeUsername(value) {
  return String(value || "").trim().toLowerCase();
}

function authError(message, code) {
  const error = new Error(message);
  error.code = code;
  return error;
}

export function hasDemoAccount(identifier) {
  const value = normalizeEmail(identifier);
  return value === DEMO_ADMIN_EMAIL || value === DEMO_ADMIN_USERNAME ||
    value === DEMO_BUYER_EMAIL || value === DEMO_BUYER_USERNAME ||
    readStore().accounts.some((account) =>
      account.email.toLowerCase() === value || account.username.toLowerCase() === value);
}

export function hasDemoSession() {
  return Boolean(currentAccount());
}

export function isDemoUser(user) {
  return user?.app_metadata?.demo_mode === true;
}

export async function signUpDemoAccount({
  email, password, display_name, username, favorite_categories = [], discovery_source = "",
  accepted_terms = false, accepted_privacy = false, terms_version = "", privacy_version = "",
}) {
  const normalizedEmail = normalizeEmail(email);
  const normalizedUsername = normalizeUsername(username);
  const displayName = String(display_name || "").trim();
  if (normalizedEmail === DEMO_ADMIN_EMAIL || normalizedUsername === DEMO_ADMIN_USERNAME ||
      normalizedEmail === DEMO_BUYER_EMAIL || normalizedUsername === DEMO_BUYER_USERNAME) {
    throw authError("This email and username are reserved for the read-only demo administrator.", "DEMO_CREDENTIAL_RESERVED");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw authError("Enter a valid email address.", "INVALID_EMAIL");
  }
  if (password.length < 12) throw authError("Use a password with at least 12 characters.", "WEAK_PASSWORD");
  if (displayName.length < 2 || displayName.length > 80) throw authError("Full name must be 2–80 characters.", "INVALID_DISPLAY_NAME");
  if (!/^[a-z0-9_]{3,30}$/.test(normalizedUsername)) throw authError("Username must be 3–30 characters and may contain only letters, numbers, or underscores.", "INVALID_USERNAME");
  if (!accepted_terms || !accepted_privacy || !terms_version || !privacy_version) {
    throw authError("Accept the current Terms of Use and Privacy Policy before creating an account.", "POLICY_CONSENT_REQUIRED");
  }
  const store = readStore();
  if (store.accounts.some((account) => account.email.toLowerCase() === normalizedEmail)) {
    throw authError("An account with this email already exists. Sign in instead.", "EMAIL_EXISTS");
  }
  if (store.accounts.some((account) => account.username.toLowerCase() === normalizedUsername)) {
    throw authError("That username is already taken. Choose another one.", "USERNAME_EXISTS");
  }
  const passwordRecord = await makePasswordRecord(password);
  const created = new Date().toISOString();
  const account = {
    id: createId(),
    email: normalizedEmail,
    username: normalizedUsername,
    display_name: displayName,
    role: "buyer",
    bio: "",
    website_url: "",
    favorite_categories: [...new Set(favorite_categories)].filter((slug) => categories.some((item) => item.slug === slug)).slice(0, 3),
    discovery_source: String(discovery_source || ""),
    terms_version,
    privacy_version,
    accepted_terms_at: created,
    accepted_privacy_at: created,
    created_at: created,
    updated_at: created,
    ...passwordRecord,
  };
  store.accounts.push(account);
  const saveError = writeStore(store);
  if (saveError) throw saveError;
  const sessionError = setSession(account.id);
  if (sessionError) {
    const rollback = readStore();
    rollback.accounts = rollback.accounts.filter((item) => item.id !== account.id);
    writeStore(rollback);
    throw sessionError;
  }
  return { user: publicUser(account), session: { demo: true, user_id: account.id }, demo: true };
}

export async function signInDemoAccount({ email, password }) {
  const identifier = normalizeEmail(email);
  const suppliedPassword = String(password || "");
  let store = readStore();
  let account = store.accounts.find((item) =>
    item.email.toLowerCase() === identifier || item.username.toLowerCase() === identifier);

  if (!account && (identifier === DEMO_ADMIN_EMAIL || identifier === DEMO_ADMIN_USERNAME)) {
    if (suppliedPassword !== DEMO_ADMIN_PASSWORD) {
      throw authError("Email/username or password is incorrect. Check your details and try again.", "INVALID_CREDENTIALS");
    }
    const created = new Date().toISOString();
    const passwordRecord = await makePasswordRecord(DEMO_ADMIN_PASSWORD);
    account = {
      id: createId(),
      email: DEMO_ADMIN_EMAIL,
      username: DEMO_ADMIN_USERNAME,
      display_name: "Gicomm Demo Administrator",
      role: "admin",
      bio: "Read-only browser demo administrator.",
      website_url: "",
      favorite_categories: [],
      discovery_source: "gicomm_demo",
      created_at: created,
      updated_at: created,
      ...passwordRecord,
    };
    store.accounts.push(account);
    const createError = writeStore(store);
    if (createError) throw createError;
  } else if (!account && (identifier === DEMO_BUYER_EMAIL || identifier === DEMO_BUYER_USERNAME)) {
    if (suppliedPassword !== DEMO_BUYER_PASSWORD) {
      throw authError("Email/username or password is incorrect. Check your details and try again.", "INVALID_CREDENTIALS");
    }
    const created = new Date().toISOString();
    const passwordRecord = await makePasswordRecord(DEMO_BUYER_PASSWORD);
    account = {
      id: createId(),
      email: DEMO_BUYER_EMAIL,
      username: DEMO_BUYER_USERNAME,
      display_name: "Gicomm Demo Buyer",
      role: "buyer",
      bio: "Buyer demo account for exploring Gicomm during Preview.",
      website_url: "",
      favorite_categories: ["applications", "design-assets", "games"],
      discovery_source: "gicomm_preview",
      created_at: created,
      updated_at: created,
      ...passwordRecord,
    };
    store.accounts.push(account);
    const createError = writeStore(store);
    if (createError) throw createError;
  }

  if (!account || !await verifyPassword(suppliedPassword, account)) {
    throw authError("Email/username or password is incorrect. Check your details and try again.", "INVALID_CREDENTIALS");
  }
  account.last_sign_in_at = new Date().toISOString();
  store = readStore();
  const index = store.accounts.findIndex((item) => item.id === account.id);
  if (index >= 0) store.accounts[index] = account;
  const saveError = writeStore(store);
  if (saveError) throw saveError;
  const sessionError = setSession(account.id);
  if (sessionError) throw sessionError;
  return { user: publicUser(account), session: { demo: true, user_id: account.id }, demo: true };
}

export function getDemoUser() {
  const account = currentAccount();
  return { user: publicUser(account), demo: Boolean(account) };
}

export function signOutDemo() {
  try {
    globalThis.localStorage.removeItem(SESSION_KEY);
    return { error: null };
  } catch (error) {
    return { error };
  }
}

export async function updateDemoPassword(password) {
  const account = currentAccount();
  if (!account) return { error: authError("Demo session not found.", "SESSION_NOT_FOUND") };
  if (String(password || "").length < 12) return { error: authError("Use a password with at least 12 characters.", "WEAK_PASSWORD") };
  try {
    const record = await makePasswordRecord(String(password));
    const store = readStore();
    const item = store.accounts.find((entry) => entry.id === account.id);
    if (!item) throw authError("Demo account was not found.", "ACCOUNT_NOT_FOUND");
    Object.assign(item, record, { updated_at: new Date().toISOString() });
    const error = writeStore(store);
    if (error) throw error;
    signOutDemo();
    return { data: { requires_login: true }, error: null };
  } catch (error) {
    return { data: null, error };
  }
}

export function getDemoProfile(userId) {
  const account = readStore().accounts.find((item) => item.id === userId);
  return publicProfile(account);
}

export function updateDemoProfile(userId, profile) {
  const store = readStore();
  const account = store.accounts.find((item) => item.id === userId);
  if (!account) throw authError("Demo profile was not found.", "PROFILE_NOT_FOUND");
  if (profile.display_name !== undefined) {
    const name = String(profile.display_name).trim();
    if (name.length < 2 || name.length > 80) throw authError("Display name must be 2–80 characters.");
    account.display_name = name;
  }
  if (profile.bio !== undefined) {
    const bio = String(profile.bio).trim();
    if (bio.length > 500) throw authError("Bio must be 500 characters or fewer.");
    account.bio = bio;
  }
  if (profile.website_url !== undefined) {
    const url = String(profile.website_url).trim();
    if (url && !/^https:\/\/[^\s]+$/i.test(url)) throw authError("Website URL must use HTTPS.");
    account.website_url = url;
  }
  if (profile.favorite_categories !== undefined) {
    account.favorite_categories = [...new Set(profile.favorite_categories)].filter((slug) => categories.some((item) => item.slug === slug)).slice(0, 3);
  }
  if (profile.discovery_source !== undefined) account.discovery_source = String(profile.discovery_source || "");
  account.updated_at = new Date().toISOString();
  const error = writeStore(store);
  if (error) throw error;
  return publicProfile(account);
}

function matchesFilters(row, filters = []) {
  return filters.every((filter) => {
    if (filter.op === "eq") return row[filter.column] === filter.value;
    if (filter.op === "in") return Array.isArray(filter.value) && filter.value.includes(row[filter.column]);
    return false;
  });
}

function projectColumns(row, columns = "*") {
  if (!columns || columns.trim() === "*") return { ...row };
  const names = columns.split(",").map((column) => column.trim()).filter(Boolean);
  return Object.fromEntries(names.filter((name) => Object.hasOwn(row, name)).map((name) => [name, row[name]]));
}

export function queryDemoData({ table, action = "select", columns = "*", filters = [], orders = [], payload = null, count = null, head = false, single = null }) {
  const store = readStore();
  const active = currentAccount();
  const userId = active?.id || null;
  let rows = [];
  if (active?.role === "admin" && action !== "select") {
    return { data: null, error: authError("Demo administrator access is read-only. No backend or production changes are allowed.", "DEMO_READ_ONLY"), count: null };
  }
  if (table === "categories") rows = categories.filter((item) => item.is_active);
  else if (table === "product_types") rows = productTypes;
  else if (table === "products") rows = products;
  else if (table === "product_type_categories") rows = [
    { product_type_id: IDS.types.software, category_id: IDS.categories.apps },
    { product_type_id: IDS.types.ebooks, category_id: IDS.categories.learning },
    { product_type_id: IDS.types.games, category_id: IDS.categories.games },
    { product_type_id: IDS.types.creative, category_id: IDS.categories.design },
    { product_type_id: IDS.types.creative, category_id: IDS.categories.audio },
  ];
  else if (table === "product_revisions") rows = [{
    id: "5a8ecea4-7718-48d7-83a8-000000000001",
    product_id: products[0].id,
    seller_id: IDS.seller,
    proposed_title: "Aurora UI Starter Kit — refreshed edition",
    proposed_slug: "aurora-ui-starter-kit-refreshed",
    proposed_description: "Sample revision proposal for administrator review.",
    proposed_price: 52000,
    proposed_currency: "IDR",
    seller_note: "A sample revision showing how creator updates appear in the review queue.",
    review_note: null,
    status: "pending_review",
    created_at: "2026-12-15T09:00:00.000Z",
  }];
  else if (table === "campaign_banners") rows = [
    { id: "6b9fdfb5-8829-49e8-94b9-000000000001", type: "general", image_url: "/campaign-templates/general.svg", alt_text: "General marketplace campaign preview", target_href: "index.html#catalog", is_active: true, sort_order: 0, created_at: "2026-12-15T08:00:00.000Z", updated_at: "2026-12-15T08:00:00.000Z" },
    { id: "6b9fdfb5-8829-49e8-94b9-000000000002", type: "commercial", image_url: "/campaign-templates/commercial.svg", alt_text: "Commercial creator campaign preview", target_href: "signup.html", is_active: true, sort_order: 1, created_at: "2026-12-15T08:00:00.000Z", updated_at: "2026-12-15T08:00:00.000Z" },
  ];
  else if (table === "demo_users") rows = [
    ...store.accounts.map((account) => ({
      id: account.id, email: account.email, role: account.role || "buyer",
      created_at: account.created_at, last_sign_in_at: account.last_sign_in_at || null,
      is_active: true,
    })),
    { id: IDS.seller, email: "studio-demo@gicomm.test", role: "seller", created_at: "2026-12-10T08:00:00.000Z", last_sign_in_at: null, is_active: true },
  ];
  else if (table === "profiles") {
    rows = store.accounts.map((account) => ({
      id: account.id, username: account.username, display_name: account.display_name,
      bio: account.bio || "", website_url: account.website_url || "",
    }));
    rows.push({ id: IDS.seller, display_name: "Gicomm Demo Studio", username: "demo-studio" });
  } else if (table === "saved_products") {
    rows = store.savedProducts.filter((item) => item.user_id === userId);
  } else if (table === "product_assets" || table === "campaign_banners") {
    rows = [];
  } else if (table === "seller_applications") {
    rows = [];
  } else {
    return { data: null, error: new Error("This data table is not available in Demo Mode."), count: null };
  }

  if (action === "insert") {
    if (!userId) return { data: null, error: authError("Sign in to save items to your demo account.", "AUTH_REQUIRED"), count: null };
    const items = Array.isArray(payload) ? payload : [payload];
    let changed = 0;
    if (table === "saved_products") {
      for (const item of items) {
        if (!item?.product_id || !products.some((product) => product.id === item.product_id)) continue;
        if (!store.savedProducts.some((saved) => saved.user_id === userId && saved.product_id === item.product_id)) {
          store.savedProducts.push({ user_id: userId, product_id: item.product_id, created_at: new Date().toISOString() });
          changed += 1;
        }
      }
      const error = writeStore(store);
      return { data: null, error, count: changed };
    }
    return { data: null, error: new Error("Insert is not enabled for this Demo Mode table."), count: null };
  }

  if (action === "delete") {
    if (table !== "saved_products") return { data: null, error: new Error("Delete is not enabled for this Demo Mode table."), count: null };
    const before = store.savedProducts.length;
    store.savedProducts = store.savedProducts.filter((row) => !(row.user_id === userId && matchesFilters(row, filters)));
    const changed = before - store.savedProducts.length;
    const error = writeStore(store);
    return { data: null, error, count: changed };
  }

  rows = rows.filter((row) => matchesFilters(row, filters));
  for (const order of orders) {
    rows.sort((a, b) => {
      const left = a[order.column], right = b[order.column];
      const comparison = left === right ? 0 : left == null ? -1 : right == null ? 1 : left < right ? -1 : 1;
      return order.ascending === false ? -comparison : comparison;
    });
  }
  const total = rows.length;
  const projected = rows.map((row) => projectColumns(row, columns));
  if (single === "single") {
    if (!projected.length) return { data: null, error: new Error("Expected one row, but no rows were found."), count: total };
    return { data: projected[0], error: null, count: total };
  }
  if (single === "maybe") return { data: projected[0] || null, error: null, count: total };
  return { data: head ? null : projected, error: null, count: count === "exact" ? total : null };
}

export function demoMarketplaceSettings() {
  return {
    buyer_registration_enabled: true,
    seller_applications_enabled: true,
    terms_version: "demo-1.0",
    terms_text: "Demo policy text. These settings are sample content and cannot be published from the read-only demo administrator workspace.",
    privacy_version: "demo-1.0",
    privacy_text: "Demo privacy text. No real marketplace policy is changed by this preview.",
    seller_policy_version: "demo-1.0",
    seller_policy_text: "Demo seller policy text for interface review only.",
  };
}

export function isBackendUnavailable(error) {
  return error?.code === "BACKEND_UNAVAILABLE" ||
    [404, 502, 503, 504].includes(Number(error?.status));
}

export const demoModeDescription = "Demo accounts and saved data stay in this browser. They are not real server accounts and do not sync to other devices.";
