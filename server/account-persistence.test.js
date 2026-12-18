import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { randomInt } from "node:crypto";
import { rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const port = 44000 + randomInt(12000);
const base = "http://127.0.0.1:" + port;
const databasePath = join(tmpdir(), "gicomm-account-persistence-" + process.pid + "-" + port + ".sqlite");
const mediaDirectory = join(tmpdir(), "gicomm-account-persistence-media-" + process.pid + "-" + port);
const email = "persistent-buyer@example.test";
const password = "Gicomm-Persist-Test-2026!";
const displayName = "Persistent Buyer";
const username = "persistent_buyer";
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
  return {
    response,
    payload,
    cookie: response.headers.get("set-cookie")?.split(";")[0] || "",
  };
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
      GICOMM_ADMIN_EMAIL: "persistence-admin@example.test",
      GICOMM_ADMIN_PASSWORD: "Gicomm-Persistence-Admin-2026!",
      GICOMM_SELLER_ONBOARDING_ENABLED: "true",
      GICOMM_COMMERCE_SANDBOX_ENABLED: "false",
    },
    stdio: "ignore",
  });
}

async function waitUntilReady() {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (child?.exitCode !== null && child?.exitCode !== undefined) {
      throw new Error("Gicomm API exited before it became ready.");
    }
    try {
      const { response } = await request("/api/health");
      if (response.ok) return;
    } catch {
      // Wait for the child process to finish opening the persistent database.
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

test("accounts and active sessions survive an API process restart on the persistent SQLite database", async (t) => {
  t.after(async () => {
    await stopApi();
    for (const suffix of ["", "-wal", "-shm"]) {
      rmSync(databasePath + suffix, { force: true });
    }
    rmSync(mediaDirectory, { recursive: true, force: true });
  });

  startApi();
  await waitUntilReady();

  const settings = await request("/api/marketplace/settings");
  assert.equal(settings.response.status, 200);
  const consent = {
    accepted_terms: true,
    accepted_privacy: true,
    terms_version: settings.payload.data.terms_version,
    privacy_version: settings.payload.data.privacy_version,
  };

  const registration = await request("/api/auth/register", {
    method: "POST",
    body: {
      email,
      password,
      display_name: displayName,
      username,
      ...consent,
    },
  });
  assert.equal(registration.response.status, 201);
  assert.ok(registration.cookie);
  const userId = registration.payload.data.user.id;

  const profileBeforeRestart = await request("/api/profile/" + userId, { cookie: registration.cookie });
  assert.equal(profileBeforeRestart.response.status, 200);
  assert.equal(profileBeforeRestart.payload.data.username, username);

  await stopApi();
  startApi();
  await waitUntilReady();

  const oldSessionAfterRestart = await request("/api/auth/me", { cookie: registration.cookie });
  assert.equal(oldSessionAfterRestart.response.status, 200);
  assert.equal(oldSessionAfterRestart.payload.user.id, userId);
  assert.equal(oldSessionAfterRestart.payload.user.email, email);

  const secondLogin = await request("/api/auth/login", {
    method: "POST",
    body: { email, password },
  });
  assert.equal(secondLogin.response.status, 200);
  assert.equal(secondLogin.payload.data.user.id, userId);
  assert.ok(secondLogin.cookie);

  const profileAfterLogin = await request("/api/profile/" + userId, { cookie: secondLogin.cookie });
  assert.equal(profileAfterLogin.response.status, 200);
  assert.equal(profileAfterLogin.payload.data.display_name, displayName);
  assert.equal(profileAfterLogin.payload.data.username, username);
});
