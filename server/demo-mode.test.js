import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { platform } from "../js/core/platform.js";
import {
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_PASSWORD,
  DEMO_ADMIN_USERNAME,
  DEMO_BUYER_EMAIL,
  DEMO_BUYER_PASSWORD,
  DEMO_BUYER_USERNAME,
  getDemoProfile,
  getDemoUser,
  hasDemoAccount,
  queryDemoData,
  signInDemoAccount,
  signOutDemo,
  signUpDemoAccount,
  updateDemoPassword,
  updateDemoProfile,
} from "../js/components/demo-mode.js";

if (!globalThis.crypto?.subtle) {
  Object.defineProperty(globalThis, "crypto", { value: webcrypto, configurable: true });
}

const memory = new Map();
globalThis.localStorage = {
  getItem(key) { return memory.has(key) ? memory.get(key) : null; },
  setItem(key, value) { memory.set(key, String(value)); },
  removeItem(key) { memory.delete(key); },
  clear() { memory.clear(); },
};

const registration = (overrides = {}) => ({
  email: "student@example.test",
  password: "A-very-strong-demo-password-2026",
  display_name: "Demo Student",
  username: "demo_student",
  accepted_terms: true,
  accepted_privacy: true,
  terms_version: "demo-1.0",
  privacy_version: "demo-1.0",
  favorite_categories: ["applications", "ebooks"],
  discovery_source: "friend",
  ...overrides,
});

async function resetAndCreate(overrides = {}) {
  memory.clear();
  return signUpDemoAccount(registration(overrides));
}

test("demo signup persists a password hash and creates a reusable browser session", async () => {
  const result = await resetAndCreate();
  assert.equal(result.demo, true);
  assert.equal(result.user.email, "student@example.test");
  assert.equal(result.user.user_metadata.username, "demo_student");
  assert.equal(result.user.app_metadata.demo_mode, true);
  assert.equal(getDemoUser().user.id, result.user.id);

  const stored = memory.get("gicomm.demo-browser.v1");
  assert.ok(stored);
  assert.equal(stored.includes("A-very-strong-demo-password-2026"), false);
  const parsed = JSON.parse(stored);
  assert.ok(parsed.accounts[0].passwordHash);
  assert.ok(parsed.accounts[0].passwordSalt);
});

test("a demo account can sign out and sign in again with either email or username", async () => {
  const created = await resetAndCreate();
  assert.equal(signOutDemo().error, null);
  assert.equal(getDemoUser().user, null);

  const byEmail = await signInDemoAccount({
    email: "student@example.test",
    password: "A-very-strong-demo-password-2026",
  });
  assert.equal(byEmail.user.id, created.user.id);
  signOutDemo();

  const byUsername = await signInDemoAccount({
    email: "DEMO_STUDENT",
    password: "A-very-strong-demo-password-2026",
  });
  assert.equal(byUsername.user.id, created.user.id);
  assert.equal(getDemoUser().user.id, created.user.id);
});

test("demo signup rejects duplicate email, duplicate username, and missing consent", async () => {
  memory.clear();
  await signUpDemoAccount(registration());
  await assert.rejects(
    signUpDemoAccount(registration({ username: "another_user" })),
    (error) => error.code === "EMAIL_EXISTS",
  );
  await assert.rejects(
    signUpDemoAccount(registration({ email: "another@example.test" })),
    (error) => error.code === "USERNAME_EXISTS",
  );
  await assert.rejects(
    signUpDemoAccount(registration({ email: "third@example.test", username: "third_user", accepted_terms: false })),
    (error) => error.code === "POLICY_CONSENT_REQUIRED",
  );
});

test("demo profile preferences and saved products persist across sign-in", async () => {
  memory.clear();
  const created = await signUpDemoAccount(registration());
  const profile = updateDemoProfile(created.user.id, {
    display_name: "Updated Demo Student",
    bio: "A local demo profile.",
    website_url: "https://example.test",
    favorite_categories: ["games"],
    discovery_source: "creator",
  });
  assert.equal(profile.display_name, "Updated Demo Student");
  assert.deepEqual(profile.favorite_categories, ["games"]);
  assert.equal(getDemoProfile(created.user.id).website_url, "https://example.test");

  const productId = "4f7dbf93-7718-48d7-83a8-000000000001";
  const saved = queryDemoData({
    table: "saved_products",
    action: "insert",
    payload: { user_id: created.user.id, product_id: productId },
  });
  assert.equal(saved.error, null);
  const listed = queryDemoData({
    table: "saved_products",
    columns: "product_id",
    filters: [{ column: "user_id", op: "eq", value: created.user.id }],
  });
  assert.equal(listed.error, null);
  assert.deepEqual(listed.data.map((item) => item.product_id), [productId]);

  signOutDemo();
  await signInDemoAccount({ email: "demo_student", password: "A-very-strong-demo-password-2026" });
  const savedAfterLogin = queryDemoData({
    table: "saved_products",
    columns: "product_id",
    filters: [{ column: "user_id", op: "eq", value: created.user.id }],
  });
  assert.equal(savedAfterLogin.data.length, 1);
});

test("demo password update invalidates the current session and accepts the new password", async () => {
  memory.clear();
  await signUpDemoAccount(registration());
  const updated = await updateDemoPassword("Another-strong-demo-password-2026");
  assert.equal(updated.error, null);
  assert.equal(getDemoUser().user, null);
  await assert.rejects(
    signInDemoAccount({ email: "student@example.test", password: "A-very-strong-demo-password-2026" }),
    (error) => error.code === "INVALID_CREDENTIALS",
  );
  const next = await signInDemoAccount({
    email: "student@example.test",
    password: "Another-strong-demo-password-2026",
  });
  assert.equal(next.user.email, "student@example.test");
});


test("API adapter creates a local demo account when the backend route is unavailable, then signs in again", async () => {
  memory.clear();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({
    error: { code: "NOT_FOUND", message: "Backend route is not deployed in this preview." },
  }), {
    status: 404,
    headers: { "content-type": "application/json" },
  });

  try {
    const data = registration();
    const created = await platform.auth.signUp({
      email: data.email,
      password: data.password,
      options: { data: {
        display_name: data.display_name,
        username: data.username,
        accepted_terms: data.accepted_terms,
        accepted_privacy: data.accepted_privacy,
        terms_version: data.terms_version,
        privacy_version: data.privacy_version,
        favorite_categories: data.favorite_categories,
        discovery_source: data.discovery_source,
      } },
    });
    assert.equal(created.error, null);
    assert.equal(created.data.demo, true);
    assert.equal(platform.auth.getUser instanceof Function, true);
    assert.equal((await platform.auth.getUser()).data.user.id, created.data.user.id);

    const signedOut = await platform.auth.signOut();
    assert.equal(signedOut.error, null);
    assert.equal(getDemoUser().user, null);

    const signedIn = await platform.auth.signInWithPassword({
      email: "demo_student",
      password: data.password,
    });
    assert.equal(signedIn.error, null);
    assert.equal(signedIn.data.user.id, created.data.user.id);
    assert.equal(signedIn.data.demo, true);
  } finally {
    globalThis.fetch = originalFetch;
    memory.clear();
  }
});


test("demo administrator sign-in creates a local admin session with no server privilege", async () => {
  memory.clear();
  assert.equal(hasDemoAccount(DEMO_ADMIN_EMAIL), true);
  assert.equal(hasDemoAccount(DEMO_ADMIN_USERNAME), true);

  const originalFetch = globalThis.fetch;
  let networkRequests = 0;
  globalThis.fetch = async () => {
    networkRequests += 1;
    throw new Error("The demo administrator must not call the backend login route.");
  };

  try {
    const result = await platform.auth.signInWithPassword({
      email: DEMO_ADMIN_EMAIL,
      password: DEMO_ADMIN_PASSWORD,
    });
    assert.equal(result.error, null);
    assert.equal(result.data.demo, true);
    assert.equal(result.data.user.email, DEMO_ADMIN_EMAIL);
    assert.equal(result.data.user.app_metadata.role, "admin");
    assert.equal(result.data.user.app_metadata.demo_mode, true);
    assert.equal(result.data.user.app_metadata.demo_read_only, true);
    assert.equal(networkRequests, 0);

    const stored = JSON.parse(memory.get("gicomm.demo-browser.v1"));
    assert.equal(stored.accounts[0].role, "admin");
    assert.ok(stored.accounts[0].passwordHash);
    assert.equal(memory.get("gicomm.demo-browser.v1").includes(DEMO_ADMIN_PASSWORD), false);

    const products = await platform.from("products").select("id,title").order("title");
    assert.equal(products.error, null);
    assert.equal(products.data.length, 4);

    const users = await platform.functions.invoke("gicomm-admin", { body: { action: "list_users" } });
    assert.equal(users.error, null);
    assert.ok(users.data.users.some((user) => user.email === DEMO_ADMIN_EMAIL && user.role === "admin"));

    const deniedWrite = await platform.functions.invoke("gicomm-admin", {
      body: { action: "set_role", user_id: "demo-user", role: "seller" },
    });
    assert.match(deniedWrite.error.message, /read-only/i);

    const deniedDataWrite = await platform.from("campaign_banners").delete().eq("id", "demo-banner");
    assert.equal(deniedDataWrite.error.code, "DEMO_READ_ONLY");

    const deniedUpload = await platform.campaignBanners.upload("demo-banner", new Blob(["demo"], { type: "image/svg+xml" }));
    assert.match(deniedUpload.error.message, /read-only/i);

    assert.equal((await platform.auth.signOut()).error, null);
    assert.equal(getDemoUser().user, null);
  } finally {
    globalThis.fetch = originalFetch;
    memory.clear();
  }
});

test("demo administrator credentials cannot be registered as a buyer account", async () => {
  memory.clear();
  await assert.rejects(
    signUpDemoAccount(registration({
      email: DEMO_ADMIN_EMAIL,
      username: DEMO_ADMIN_USERNAME,
    })),
    (error) => error.code === "DEMO_CREDENTIAL_RESERVED",
  );
});


test("Preview Buyer demo account is provisioned once, persists locally, and supports wishlist activity", async () => {
  memory.clear();
  assert.equal(hasDemoAccount(DEMO_BUYER_EMAIL), true);
  assert.equal(hasDemoAccount(DEMO_BUYER_USERNAME), true);

  const originalFetch = globalThis.fetch;
  let networkRequests = 0;
  globalThis.fetch = async () => {
    networkRequests += 1;
    throw new Error("The Preview Buyer demo must stay browser-local.");
  };

  try {
    const result = await platform.auth.signInWithPassword({
      email: DEMO_BUYER_EMAIL,
      password: DEMO_BUYER_PASSWORD,
    });
    assert.equal(result.error, null);
    assert.equal(result.data.demo, true);
    assert.equal(result.data.user.email, DEMO_BUYER_EMAIL);
    assert.equal(result.data.user.user_metadata.username, DEMO_BUYER_USERNAME);
    assert.equal(result.data.user.app_metadata.role, "buyer");
    assert.equal(result.data.user.app_metadata.demo_mode, true);
    assert.equal(result.data.user.app_metadata.demo_read_only, false);
    assert.equal(networkRequests, 0);

    const userId = result.data.user.id;
    const stored = JSON.parse(memory.get("gicomm.demo-browser.v1"));
    const account = stored.accounts.find((item) => item.id === userId);
    assert.equal(account.role, "buyer");
    assert.ok(account.passwordHash);
    assert.equal(memory.get("gicomm.demo-browser.v1").includes(DEMO_BUYER_PASSWORD), false);

    const productId = "4f7dbf93-7718-48d7-83a8-000000000001";
    const save = await platform.from("saved_products").insert({ user_id: userId, product_id: productId });
    assert.equal(save.error, null);
    assert.equal(getDemoUser().user.id, userId);

    await platform.auth.signOut();
    assert.equal((await platform.auth.getUser()).data.user, null);
    const nextLogin = await platform.auth.signInWithPassword({
      email: DEMO_BUYER_USERNAME,
      password: DEMO_BUYER_PASSWORD,
    });
    assert.equal(nextLogin.error, null);
    assert.equal(nextLogin.data.user.id, userId);
    assert.equal((await platform.auth.getUser()).data.user.id, userId);
    const saved = await platform.from("saved_products").select("product_id");
    assert.deepEqual(saved.data.map((item) => item.product_id), [productId]);
    assert.equal(networkRequests, 0);
  } finally {
    globalThis.fetch = originalFetch;
    memory.clear();
  }
});
