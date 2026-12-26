import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { checkProductionBackend, validateProductionEnvironment } from "../scripts/vercel-production-preflight.mjs";

const validEnvironment = {
  GICOMM_BACKEND_URL: "https://ozuvawktzvfhofsmqrkg.supabase.co/functions/v1/gicomm-api"
};

test("preflight accepts the configured Supabase Edge Function endpoint", () => {
  assert.deepEqual(validateProductionEnvironment(validEnvironment), []);
});

test("preflight rejects missing or mismatched backend configuration", () => {
  assert.ok(validateProductionEnvironment({}).some((message) => message.includes("GICOMM_BACKEND_URL")));
  for (const value of [
    "http://ozuvawktzvfhofsmqrkg.supabase.co/functions/v1/gicomm-api",
    "https://example.com/functions/v1/gicomm-api",
    "https://ozuvawktzvfhofsmqrkg.supabase.co/rest/v1",
    "https://user:pass@ozuvawktzvfhofsmqrkg.supabase.co/functions/v1/gicomm-api",
    "https://ozuvawktzvfhofsmqrkg.supabase.co/functions/v1/gicomm-api?token=secret",
  ]) {
    assert.ok(validateProductionEnvironment({ GICOMM_BACKEND_URL: value }).length > 0, value);
  }
});

test("preflight checks the deployed Edge Function and database health", async () => {
  let requestedUrl;
  let requestedOptions;
  const fakeFetch = async (url, options) => {
    requestedUrl = String(url);
    requestedOptions = options;
    return { ok: true, status: 200, text: async () => JSON.stringify({ status: "ok", service: "gicomm-api", database: "connected" }) };
  };
  assert.deepEqual(await checkProductionBackend(validEnvironment, fakeFetch), []);
  assert.equal(requestedUrl, validEnvironment.GICOMM_BACKEND_URL + "/api/health");
  assert.equal(requestedOptions.headers.apikey, "sb_publishable_r8msrWWXimKjnGAEoCmyiA_OnvPwsHT");
  assert.equal(requestedOptions.cache, "no-store");
});

test("preflight rejects a failed Edge Function and an unhealthy database", async () => {
  const statusError = await checkProductionBackend(validEnvironment, async () => ({ ok: false, status: 503, text: async () => "{}" }));
  assert.ok(statusError.some((message) => message.includes("HTTP 503")));
  const dbError = await checkProductionBackend(validEnvironment, async () => ({ ok: true, status: 200, text: async () => JSON.stringify({ status: "ok", service: "gicomm-api", database: "disconnected" }) }));
  assert.ok(dbError.some((message) => message.includes("database harus connected")));
});

test("preflight rejects network errors", async () => {
  const errors = await checkProductionBackend(validEnvironment, async () => { throw new Error("offline"); });
  assert.ok(errors.some((message) => message.includes("tidak dapat dijangkau")));
});

test("Vercel routes /api requests to the Supabase Edge Function without a legacy proxy secret", async () => {
  const config = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
  assert.equal(config.buildCommand, "npm run vercel:preflight");
  assert.equal(config.outputDirectory, ".");
  assert.equal(config.git.deploymentEnabled["work/p0-provider-neutral"], false);
  const apiRoute = config.routes[0];
  assert.equal(apiRoute.src, "/api/(.*)");
  assert.equal(apiRoute.dest, "${GICOMM_BACKEND_URL}/api/$1");
  assert.deepEqual(apiRoute.env, ["GICOMM_BACKEND_URL"]);
  assert.ok(config.routes.some((route) => route.status === 404 && route.src.includes("server")));
});
