import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { checkProductionBackend, validateProductionEnvironment } from "../scripts/vercel-production-preflight.mjs";

const validEnvironment = {
  GICOMM_BACKEND_URL: "https://gicomm-api.example.net",
  GICOMM_PROXY_SECRET: "a".repeat(64)
};

test("production preflight accepts secure backend origin and strong proxy secret", () => {
  assert.deepEqual(validateProductionEnvironment(validEnvironment), []);
});

test("production preflight rejects missing backend configuration", () => {
  const errors = validateProductionEnvironment({});
  assert.ok(errors.some((message) => message.includes("GICOMM_BACKEND_URL")));
  assert.ok(errors.some((message) => message.includes("GICOMM_PROXY_SECRET")));
});

test("production preflight rejects insecure or malformed backend origins", () => {
  const cases = [
    "http://gicomm-api.example.net",
    "https://user:pass@gicomm-api.example.net",
    "https://gicomm-api.example.net/api",
    "https://gicomm.vercel.app",
    "https://localhost"
  ];
  for (const backendUrl of cases) {
    assert.ok(validateProductionEnvironment({ ...validEnvironment, GICOMM_BACKEND_URL: backendUrl }).length > 0,
      "Expected URL to be rejected: " + backendUrl);
  }
});

test("production preflight rejects weak or malformed proxy secrets", () => {
  for (const secret of ["", "short", "g".repeat(64), "a".repeat(63)]) {
    assert.ok(validateProductionEnvironment({ ...validEnvironment, GICOMM_PROXY_SECRET: secret }).length > 0);
  }
});

test("production backend health checks API, database and trusted proxy", async () => {
  let requestedUrl;
  let requestedOptions;
  const fakeFetch = async (url, options) => {
    requestedUrl = String(url);
    requestedOptions = options;
    return {
      ok: true,
      status: 200,
      json: async () => ({ status: "ok", service: "gicomm-api", database: "connected" })
    };
  };
  assert.deepEqual(await checkProductionBackend(validEnvironment, fakeFetch), []);
  assert.equal(requestedUrl, "https://gicomm-api.example.net/api/health");
  assert.equal(requestedOptions.headers["x-gicomm-proxy-secret"], validEnvironment.GICOMM_PROXY_SECRET);
  assert.equal(requestedOptions.headers["x-forwarded-host"], "gicomm.vercel.app");
  assert.equal(requestedOptions.cache, "no-store");
});

test("production backend health check rejects a wrong proxy secret", async () => {
  const fakeFetch = async () => ({ ok: false, status: 403, json: async () => ({}) });
  const errors = await checkProductionBackend(validEnvironment, fakeFetch);
  assert.ok(errors.some((message) => message.includes("HTTP 403")));
});

test("production backend health check rejects API or database failures", async () => {
  const fakeFetch = async () => ({
    ok: true, status: 200,
    json: async () => ({ status: "ok", service: "gicomm-api", database: "disconnected" })
  });
  const errors = await checkProductionBackend(validEnvironment, fakeFetch);
  assert.ok(errors.some((message) => message.includes("database harus connected")));
});

test("production backend health check rejects network failure", async () => {
  const errors = await checkProductionBackend(validEnvironment, async () => { throw new Error("network down"); });
  assert.ok(errors.some((message) => message.includes("tidak dapat dijangkau")));
});

test("Vercel config injects a secret into the API gateway and suppresses work-branch builds", async () => {
  const config = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
  assert.equal(config.buildCommand, "npm run vercel:preflight");
  assert.equal(config.outputDirectory, ".");
  assert.equal(config.git.deploymentEnabled["work/p0-provider-neutral"], false);
  assert.ok(config.routes[2].src.includes("README\\.bak\\.md"));
  const apiRoute = config.routes[0];
  assert.equal(apiRoute.src, "/api/(.*)");
  assert.equal(apiRoute.dest, "${GICOMM_BACKEND_URL}/api/$1");
  assert.ok(apiRoute.transforms.some((item) => item.target?.key === "x-gicomm-proxy-secret" && item.args === "$GICOMM_PROXY_SECRET"));
});
