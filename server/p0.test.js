import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { randomInt } from "node:crypto";
import { rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const port = 32000 + randomInt(12000);
const databasePath = join(tmpdir(), "gicomm-p0-" + process.pid + "-" + port + ".sqlite");
const base = "http://127.0.0.1:" + port;
const adminEmail = "admin-test@example.test";
const adminPassword = "Gicomm-Admin-Test-2026!";
const sellerEmail = "seller-test@example.test";
const sellerPassword = "Gicomm-Seller-Test-2026!";
let server;

async function jsonRequest(path, { method = "GET", cookie = "", body } = {}) {
  const response = await fetch(base + path, {
    method,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const payload = await response.json().catch(() => null);
  return { response, payload, cookie: response.headers.get("set-cookie")?.split(";")[0] || "" };
}

async function waitUntilReady() {
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const { response } = await jsonRequest("/api/health");
      if (response.ok) return;
    } catch {
      // The child process may still be starting.
    }
    await delay(100);
  }
  throw new Error("Gicomm API did not become ready.");
}

test("P0 backend: auth, ownership, moderation, public catalog, and wishlist", async (t) => {
  server = spawn(process.execPath, ["server/index.js"], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NODE_ENV: "test",
      PORT: String(port),
      DATABASE_PATH: databasePath,
      GICOMM_ADMIN_EMAIL: adminEmail,
      GICOMM_ADMIN_PASSWORD: adminPassword,
    },
    stdio: "ignore",
  });

  t.after(async () => {
    if (server && server.exitCode === null) {
      await new Promise((resolve) => {
        server.once("exit", resolve);
        server.kill("SIGTERM");
      });
    }
    for (const suffix of ["", "-shm", "-wal"]) {
      try { rmSync(databasePath + suffix, { force: true }); } catch {}
    }
  });

  await waitUntilReady();

  const health = await jsonRequest("/api/health");
  assert.equal(health.payload.status, "ok");
  assert.equal(health.payload.database, "connected");

  const adminLogin = await jsonRequest("/api/auth/login", {
    method: "POST",
    body: { email: adminEmail, password: adminPassword },
  });
  assert.equal(adminLogin.response.status, 200);
  assert.equal(adminLogin.payload.data.user.app_metadata.role, "admin");
  const adminCookie = adminLogin.cookie;
  assert.ok(adminCookie);

  const sellerRegister = await jsonRequest("/api/auth/register", {
    method: "POST",
    body: { email: sellerEmail, password: sellerPassword, display_name: "Seller Test", account_type: "seller" },
  });
  assert.equal(sellerRegister.response.status, 201);
  assert.equal(sellerRegister.payload.data.user.app_metadata.role, "seller");
  const sellerId = sellerRegister.payload.data.user.id;
  const sellerCookie = sellerRegister.cookie;

  const buyerRegister = await jsonRequest("/api/auth/register", {
    method: "POST",
    body: { email: "buyer-test@example.test", password: "Gicomm-Buyer-Test-2026!", display_name: "Buyer Test", account_type: "admin" },
  });
  assert.equal(buyerRegister.response.status, 201);
  assert.equal(buyerRegister.payload.data.user.app_metadata.role, "buyer");
  const buyerCookie = buyerRegister.cookie;

  const categories = await jsonRequest("/api/data/categories", {
    method: "POST",
    body: { action: "select", columns: "id,slug", filters: [{ column: "slug", op: "eq", value: "applications" }] },
  });
  const types = await jsonRequest("/api/data/product_types", {
    method: "POST",
    body: { action: "select", columns: "id,slug", filters: [{ column: "slug", op: "eq", value: "software" }] },
  });
  assert.equal(categories.payload.data.length, 1);
  assert.equal(types.payload.data.length, 1);

  const product = await jsonRequest("/api/data/products", {
    method: "POST",
    cookie: sellerCookie,
    body: {
      action: "insert",
      payload: {
        seller_id: "attacker-controlled-id",
        product_type_id: types.payload.data[0].id,
        category_id: categories.payload.data[0].id,
        title: "Digital Template Pack",
        slug: "digital-template-pack",
        description: "A digital template listing.",
        price: 25000,
        currency: "IDR",
        status: "published",
      },
    },
  });
  assert.equal(product.response.status, 201);
  const ownProducts = await jsonRequest("/api/data/products", {
    method: "POST",
    cookie: sellerCookie,
    body: { action: "select", columns: "id,seller_id,title,status", filters: [{ column: "seller_id", op: "eq", value: sellerId }] },
  });
  assert.equal(ownProducts.payload.data.length, 1);
  assert.equal(ownProducts.payload.data[0].seller_id, sellerId);
  assert.equal(ownProducts.payload.data[0].status, "draft");
  const productId = ownProducts.payload.data[0].id;

  const beforeApproval = await jsonRequest("/api/data/products", {
    method: "POST",
    body: { action: "select", columns: "id", filters: [{ column: "id", op: "eq", value: productId }] },
  });
  assert.equal(beforeApproval.payload.data.length, 0);

  const buyerAttempt = await jsonRequest("/api/data/products", {
    method: "POST",
    cookie: buyerCookie,
    body: { action: "update", payload: { status: "published" }, filters: [{ column: "id", op: "eq", value: productId }] },
  });
  assert.equal(buyerAttempt.response.status, 403);

  const submitReview = await jsonRequest("/api/data/products", {
    method: "POST",
    cookie: sellerCookie,
    body: { action: "update", payload: { status: "pending_review" }, filters: [{ column: "id", op: "eq", value: productId }] },
  });
  assert.equal(submitReview.response.status, 200);

  const reviewQueue = await jsonRequest("/api/data/product_revisions", {
    method: "POST",
    cookie: adminCookie,
    body: { action: "select", columns: "id,product_id,status", filters: [{ column: "status", op: "eq", value: "pending_review" }] },
  });
  assert.equal(reviewQueue.payload.data.length, 1);

  const approve = await jsonRequest("/api/data/product_revisions", {
    method: "POST",
    cookie: adminCookie,
    body: { action: "update", payload: { status: "approved" }, filters: [{ column: "id", op: "eq", value: reviewQueue.payload.data[0].id }] },
  });
  assert.equal(approve.response.status, 200);

  const published = await jsonRequest("/api/data/products", {
    method: "POST",
    body: { action: "select", columns: "id,title,status", filters: [{ column: "id", op: "eq", value: productId }] },
  });
  assert.equal(published.payload.data.length, 1);
  assert.equal(published.payload.data[0].status, "published");

  const save = await jsonRequest("/api/data/saved_products", {
    method: "POST",
    cookie: buyerCookie,
    body: { action: "insert", payload: { user_id: sellerId, product_id: productId } },
  });
  assert.equal(save.response.status, 200);
  const wishlist = await jsonRequest("/api/data/saved_products", {
    method: "POST",
    cookie: buyerCookie,
    body: { action: "select", columns: "user_id,product_id" },
  });
  assert.equal(wishlist.payload.data.length, 1);
  assert.equal(wishlist.payload.data[0].user_id, buyerRegister.payload.data.user.id);

  const sellerCannotReadAdminDirectory = await jsonRequest("/api/functions/gicomm-admin", {
    method: "POST", cookie: sellerCookie, body: { action: "list_users" },
  });
  assert.equal(sellerCannotReadAdminDirectory.response.status, 403);

  const selfDowngrade = await jsonRequest("/api/functions/gicomm-admin", {
    method: "POST",
    cookie: adminCookie,
    body: { action: "set_role", user_id: adminLogin.payload.data.user.id, role: "member" },
  });
  assert.equal(selfDowngrade.response.status, 403);
});
