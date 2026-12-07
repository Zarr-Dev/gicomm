import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Render blueprint provisions the Gicomm Node API with durable SQLite and media paths", async () => {
  const yaml = await readFile(new URL("../render.yaml", import.meta.url), "utf8");
  for (const fragment of [
    "type: web",
    "name: gicomm-api",
    "runtime: node",
    "plan: starter",
    "region: singapore",
    "branch: main",
    "healthCheckPath: /healthz",
    "mountPath: /var/data",
    "DATABASE_PATH",
    "/var/data/gicomm.sqlite",
    "GICOMM_MEDIA_DIR",
    "/var/data/media",
    "GICOMM_PUBLIC_HOST",
    "gicomm.vercel.app",
  ]) {
    assert.ok(yaml.includes(fragment), "Missing Render setting: " + fragment);
  }
  assert.equal((yaml.match(/sync: false/g) || []).length, 3, "Proxy and first-admin credentials must remain out of Git");
  assert.doesNotMatch(yaml, /GICOMM_PROXY_SECRET:\s*\n\s*value:/);
});

test("Vercel production routing forwards API traffic and the verified Gicomm host", async () => {
  const config = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
  const apiRoute = config.routes[0];
  assert.equal(apiRoute.src, "/api/(.*)");
  assert.equal(apiRoute.dest, String.fromCharCode(36) + "{GICOMM_BACKEND_URL}/api/$1");
  const headers = apiRoute.transforms.filter((entry) => entry.type === "request.headers" && entry.op === "set");
  assert.ok(headers.some((entry) => entry.target?.key === "x-gicomm-proxy-secret" && entry.args === String.fromCharCode(36) + "GICOMM_PROXY_SECRET"));
  assert.ok(headers.some((entry) => entry.target?.key === "x-forwarded-host" && entry.args === "gicomm.vercel.app"));
});