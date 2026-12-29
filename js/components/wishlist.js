const STORAGE_KEY = "gicomm.guest-wishlist.v1";
export const GUEST_WISHLIST_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

const productIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const demoProductIdPattern = /^demo-[a-z0-9]+(?:-[a-z0-9]+)*$/i;

export function isPersistentProductId(value) {
  return productIdPattern.test(String(value || ""));
}

function normalizeSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== "object" || typeof snapshot.title !== "string") return null;
  const title = snapshot.title.trim().slice(0, 200);
  if (!title) return null;
  const description = typeof snapshot.description === "string" ? snapshot.description.slice(0, 2000) : "";
  const currency = typeof snapshot.currency === "string" && /^[A-Z]{3}$/.test(snapshot.currency)
    ? snapshot.currency : "IDR";
  const text = (value, limit) => typeof value === "string" ? value.slice(0, limit) : "";
  return {
    title,
    description,
    price: Number.isFinite(snapshot.price) && snapshot.price >= 0 ? snapshot.price : 0,
    currency,
    slug: text(snapshot.slug, 200),
    category_id: text(snapshot.category_id, 80),
    category_name: text(snapshot.category_name, 120),
    category_slug: text(snapshot.category_slug, 120),
    product_type_id: text(snapshot.product_type_id, 80),
    product_type_name: text(snapshot.product_type_name, 120),
    ...(snapshot.is_demo === true ? { is_demo: true } : {}),
  };
}

function persist(items) {
  try {
    if (items.length) {
      globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify({ items }));
    } else {
      globalThis.localStorage.removeItem(STORAGE_KEY);
    }
    return null;
  } catch (error) {
    return error;
  }
}

export function readGuestWishlist(now = Date.now()) {
  let serialized;
  try {
    serialized = globalThis.localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    return { items: [], error };
  }
  if (!serialized) return { items: [], error: null };

  let stored;
  try {
    stored = JSON.parse(serialized);
  } catch {
    const cleanupError = persist([]);
    return {
      items: [],
      error: cleanupError || new Error("Temporary wishlist data was unreadable and has been cleared."),
    };
  }

  if (!stored || !Array.isArray(stored.items)) {
    const cleanupError = persist([]);
    return {
      items: [],
      error: cleanupError || new Error("Temporary wishlist data was invalid and has been cleared."),
    };
  }

  const seen = new Set();
  const items = [];
  for (const item of stored.items) {
    const id = String(item?.id || "");
    const snapshot = normalizeSnapshot(item?.snapshot);
    const isDemo = item?.is_demo === true && snapshot?.is_demo === true && demoProductIdPattern.test(id);
    if ((!productIdPattern.test(id) && !isDemo) || !Number.isFinite(item.savedAt) || item.savedAt > now ||
        now - item.savedAt >= GUEST_WISHLIST_RETENTION_MS || seen.has(id)) continue;
    seen.add(id);
    const normalized = { id, savedAt: item.savedAt };
    if (isDemo) normalized.is_demo = true;
    if (snapshot) normalized.snapshot = snapshot;
    items.push(normalized);
  }

  if (items.length !== stored.items.length || JSON.stringify(items) !== JSON.stringify(stored.items)) {
    const cleanupError = persist(items);
    if (cleanupError) return { items, error: cleanupError };
  }
  return { items, error: null };
}

export function saveGuestProduct(productId, snapshot) {
  const id = String(productId || "");
  const normalizedSnapshot = normalizeSnapshot(snapshot);
  const isDemo = demoProductIdPattern.test(id) && normalizedSnapshot?.is_demo === true;
  if (!productIdPattern.test(id) && !isDemo) {
    return { items: [], error: new Error("This product cannot be added to the temporary wishlist.") };
  }
  const current = readGuestWishlist();
  if (current.error) return current;
  if (current.items.some((item) => item.id === id)) return current;

  const item = { id, savedAt: Date.now() };
  if (isDemo) item.is_demo = true;
  if (normalizedSnapshot) item.snapshot = normalizedSnapshot;
  const items = [item, ...current.items];
  const error = persist(items);
  return { items: error ? current.items : items, error };
}

export function removeGuestProduct(productId) {
  const current = readGuestWishlist();
  if (current.error) return current;
  const items = current.items.filter((item) => item.id !== productId);
  const error = persist(items);
  return { items: error ? current.items : items, error };
}

export function clearGuestWishlist() {
  const error = persist([]);
  return { items: [], error };
}

export async function migrateGuestWishlist(platform, user) {
  if (!user?.id) return { items: [], error: null };
  const current = readGuestWishlist();
  if (current.error) return current;

  const remaining = [];
  let firstError = null;
  for (const item of current.items) {
    // Demo fixtures are browser-only and must never be submitted to the server FK.
    if (item.is_demo === true) {
      remaining.push(item);
      continue;
    }
    try {
      const result = await platform.from("saved_products").insert({
        user_id: user.id,
        product_id: item.id,
      });
      if (result.error) {
        if (!firstError) firstError = result.error;
        remaining.push(item);
      }
    } catch (error) {
      if (!firstError) firstError = error;
      remaining.push(item);
    }
  }

  const persistError = persist(remaining);
  return { items: remaining, error: firstError || persistError };
}
