import test from "node:test";
import assert from "node:assert/strict";
import Database from "better-sqlite3";
import { createHash, randomInt, randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const port = 44000 + randomInt(12000);
const base = "http://127.0.0.1:" + port;
const databasePath = join(tmpdir(), "gicomm-midtrans-webhook-" + process.pid + "-" + port + ".sqlite");
const mediaDirectory = join(tmpdir(), "gicomm-midtrans-media-" + process.pid + "-" + port);
const signatureSecret = "gicomm-test-signature-secret-2026";
const email = "midtrans-webhook-buyer@example.test";
const password = "Gicomm-Webhook-Test-2026!";
let child = null;

async function request(path, { method = "GET", cookie = "", body } = {}) {
  const response = await fetch(base + path, {
    method,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const payload = await response.json().catch(() => null);
  return { response, payload, cookie: response.headers.get("set-cookie")?.split(";")[0] || "" };
}

function startApi() {
  child = spawn(process.execPath, ["server/index.js"], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NODE_ENV: "test",
      PORT: String(port),
      DATABASE_PATH: databasePath,
      GICOMM_MEDIA_DIR: mediaDirectory,
      GOOGLE_CLIENT_ID: "",
      GICOMM_ADMIN_EMAIL: "midtrans-test-admin@example.test",
      GICOMM_ADMIN_PASSWORD: "Gicomm-Midtrans-Admin-2026!",
      MIDTRANS_ENV: "sandbox",
      MIDTRANS_SERVER_KEY: "SB-Mid-server-test-only",
      MIDTRANS_CLIENT_KEY: "SB-Mid-client-test-only",
      MIDTRANS_SIGNATURE_SECRET: signatureSecret,
      GICOMM_COMMERCE_SANDBOX_ENABLED: "true",
    },
    stdio: "ignore",
  });
}

async function waitUntilReady() {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (child?.exitCode !== null && child?.exitCode !== undefined) throw new Error("Gicomm API exited before it became ready.");
    try {
      const { response } = await request("/api/health");
      if (response.ok) return;
    } catch {
      // Wait for the server to open the test database.
    }
    await delay(100);
  }
  throw new Error("Gicomm API did not become ready.");
}

async function stopApi() {
  if (!child || child.exitCode !== null) return;
  const process = child;
  const exited = new Promise((resolve) => process.once("exit", resolve));
  process.kill("SIGTERM");
  await Promise.race([exited, delay(5000)]);
  if (process.exitCode === null) process.kill("SIGKILL");
  child = null;
}

function signedNotification(orderId, overrides = {}) {
  const body = {
    order_id: orderId,
    status_code: "200",
    gross_amount: "49000.00",
    currency: "IDR",
    transaction_status: "capture",
    transaction_id: "midtrans-test-transaction-001",
    payment_type: "gopay",
    fraud_status: "accept",
    ...overrides,
  };
  body.signature_key = createHash("sha512")
    .update(String(body.order_id) + String(body.status_code) + String(body.gross_amount) + signatureSecret)
    .digest("hex");
  return body;
}

function readOrder(orderId) {
  const database = new Database(databasePath);
  try {
    return database.prepare("SELECT status,amount,currency,payment_type FROM commerce_orders WHERE provider_order_id=?").get(orderId);
  } finally {
    database.close();
  }
}

test("Midtrans webhook validates Signature Secret Key, fraud state, amount, and idempotent order updates", async (t) => {
  t.after(async () => {
    await stopApi();
    for (const suffix of ["", "-wal", "-shm"]) rmSync(databasePath + suffix, { force: true });
    rmSync(mediaDirectory, { recursive: true, force: true });
  });

  startApi();
  await waitUntilReady();

  const settings = await request("/api/marketplace/settings");
  assert.equal(settings.response.status, 200);
  const registration = await request("/api/auth/register", {
    method: "POST",
    body: {
      email,
      password,
      display_name: "Webhook Test Buyer",
      username: "webhook_test_buyer",
      accepted_terms: true,
      accepted_privacy: true,
      terms_version: settings.payload.data.terms_version,
      privacy_version: settings.payload.data.privacy_version,
    },
  });
  assert.equal(registration.response.status, 201);

  const orderId = randomUUID();
  const providerOrderId = "GC-" + orderId.replaceAll("-", "").slice(0, 32);
  const database = new Database(databasePath);
  try {
    database.prepare("INSERT INTO commerce_orders (id,user_id,product_id,product_title,amount,currency,provider,provider_order_id,status,created_at,updated_at) VALUES (?,?,?,?,?,'IDR','midtrans',?,'pending',?,?)")
      .run(orderId, registration.payload.data.user.id, randomUUID(), "Webhook test product", 49000, providerOrderId, new Date().toISOString(), new Date().toISOString());
  } finally {
    database.close();
  }

  const invalid = signedNotification(providerOrderId);
  invalid.signature_key = "0".repeat(128);
  const rejected = await request("/api/commerce/webhook", { method: "POST", body: invalid });
  assert.equal(rejected.response.status, 401);
  assert.equal(readOrder(providerOrderId).status, "pending");

  const nonSuccessfulCode = await request("/api/commerce/webhook", {
    method: "POST",
    body: signedNotification(providerOrderId, { status_code: "201", transaction_status: "settlement", transaction_id: "settle-before-200" }),
  });
  assert.equal(nonSuccessfulCode.response.status, 200);
  assert.equal(readOrder(providerOrderId).status, "pending");

  const fraudChallenge = await request("/api/commerce/webhook", {
    method: "POST",
    body: signedNotification(providerOrderId, { fraud_status: "challenge" }),
  });
  assert.equal(fraudChallenge.response.status, 200);
  assert.equal(readOrder(providerOrderId).status, "pending");

  const accepted = signedNotification(providerOrderId);
  const paid = await request("/api/commerce/webhook", { method: "POST", body: accepted });
  assert.equal(paid.response.status, 200);
  assert.equal(readOrder(providerOrderId).status, "paid");
  assert.equal(readOrder(providerOrderId).payment_type, "gopay");

  const duplicate = await request("/api/commerce/webhook", { method: "POST", body: accepted });
  assert.equal(duplicate.response.status, 200);

  const stalePending = await request("/api/commerce/webhook", {
    method: "POST",
    body: signedNotification(providerOrderId, { status_code: "201", transaction_status: "pending", transaction_id: "midtrans-test-transaction-001", fraud_status: undefined }),
  });
  assert.equal(stalePending.response.status, 200);
  assert.equal(readOrder(providerOrderId).status, "paid");

  const db = new Database(databasePath);
  try {
    const events = db.prepare("SELECT COUNT(*) AS count FROM commerce_payment_events WHERE order_id=?").get(orderId);
    assert.equal(events.count, 4);
  } finally {
    db.close();
  }
});
