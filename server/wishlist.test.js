import test from "node:test";
import assert from "node:assert/strict";
import {
  GUEST_WISHLIST_RETENTION_MS,
  isPersistentProductId,
  migrateGuestWishlist,
  readGuestWishlist,
  saveGuestProduct,
} from "../js/components/wishlist.js";

const firstProductId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const secondProductId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

function installStorage() {
  const values = new Map();
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem(key) { return values.get(key) || null; },
      setItem(key, value) { values.set(key, value); },
      removeItem(key) { values.delete(key); },
    },
  });
  return {
    values,
    restore() {
      if (previous) Object.defineProperty(globalThis, "localStorage", previous);
      else delete globalThis.localStorage;
    },
  };
}

test("guest wishlist entries expire after 30 days", () => {
  const storage = installStorage();
  try {
    const saved = saveGuestProduct(firstProductId);
    assert.equal(saved.error, null);
    assert.equal(saved.items.length, 1);
    const expired = readGuestWishlist(saved.items[0].savedAt + GUEST_WISHLIST_RETENTION_MS);
    assert.deepEqual(expired.items, []);
    assert.equal(expired.error, null);
    assert.equal(storage.values.size, 0);
  } finally {
    storage.restore();
  }
});

test("guest wishlist caches only bounded public product details", () => {
  const storage = installStorage();
  try {
    const saved = saveGuestProduct(firstProductId, {
      title: "<sample product>",
      description: "A public description",
      price: 25000,
      currency: "IDR",
      category_slug: "ebooks",
      irrelevant: "not stored",
    });
    assert.equal(saved.error, null);
    assert.deepEqual(saved.items[0].snapshot, {
      title: "<sample product>",
      description: "A public description",
      price: 25000,
      currency: "IDR",
      slug: "",
      category_id: "",
      category_name: "",
      category_slug: "ebooks",
      product_type_id: "",
      product_type_name: "",
    });
  } finally {
    storage.restore();
  }
});

test("guest wishlist migration retains only items rejected by the account API", async () => {
  const storage = installStorage();
  try {
    saveGuestProduct(firstProductId);
    saveGuestProduct(secondProductId);
    const inserts = [];
    const platform = {
      from(table) {
        assert.equal(table, "saved_products");
        return {
          async insert(payload) {
            inserts.push(payload);
            return payload.product_id === firstProductId
              ? { error: new Error("Product is no longer available.") }
              : { error: null };
          },
        };
      },
    };

    const result = await migrateGuestWishlist(platform, { id: "buyer-id" });
    assert.equal(inserts.length, 2);
    assert.ok(inserts.every((record) => record.user_id === "buyer-id"));
    assert.deepEqual(result.items.map((item) => item.id), [firstProductId]);
    assert.match(result.error.message, /no longer available/);
    assert.deepEqual(readGuestWishlist().items.map((item) => item.id), [firstProductId]);
  } finally {
    storage.restore();
  }
});


test("demo product IDs are stored locally and never migrated to the server saved_products table", async () => {
  const storage = installStorage();
  try {
    const demoId = "demo-focusflow-ui-kit";
    const saved = saveGuestProduct(demoId, {
      title: "FocusFlow UI Kit",
      description: "Browser-only demo product.",
      price: 45000,
      currency: "IDR",
      is_demo: true,
    });
    assert.equal(saved.error, null);
    assert.equal(saved.items[0].id, demoId);
    assert.equal(saved.items[0].is_demo, true);
    assert.equal(saved.items[0].snapshot.is_demo, true);

    const inserts = [];
    const platform = {
      from(table) {
        assert.equal(table, "saved_products");
        return {
          async insert(payload) {
            inserts.push(payload);
            return { error: null };
          },
        };
      },
    };
    const migrated = await migrateGuestWishlist(platform, { id: "buyer-id" });
    assert.equal(inserts.length, 0);
    assert.equal(migrated.error, null);
    assert.deepEqual(migrated.items.map((item) => item.id), [demoId]);
    assert.equal(readGuestWishlist().items[0].is_demo, true);
  } finally {
    storage.restore();
  }
});

test("demo-looking IDs without the explicit demo marker remain invalid", () => {
  const storage = installStorage();
  try {
    const result = saveGuestProduct("demo-not-a-real-demo-product", {
      title: "Not marked as demo",
    });
    assert.ok(result.error);
    assert.deepEqual(readGuestWishlist().items, []);
  } finally {
    storage.restore();
  }
});


test("persistent product IDs are UUIDs; browser-only demo IDs stay local", () => {
  assert.equal(isPersistentProductId(firstProductId), true);
  assert.equal(isPersistentProductId(secondProductId), true);
  assert.equal(isPersistentProductId("demo-focusflow-ui-kit"), false);
  assert.equal(isPersistentProductId("not-a-uuid"), false);
});
