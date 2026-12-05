import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateProductionEnvironment } from "../scripts/vercel-production-preflight.mjs";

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

test("Vercel config injects a secret into the API gateway and suppresses work-branch builds", async () => {
  const config = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
  assert.equal(config.buildCommand, "npm run vercel:preflight");
  assert.equal(config.outputDirectory, ".");
  assert.equal(config.git.deploymentEnabled["work/p0-provider-neutral"], false);
  const apiRoute = config.routes[0];
  assert.equal(apiRoute.src, "/api/(.*)");
  assert.equal(apiRoute.dest, "${GICOMM_BACKEND_URL}/api/$1");
  assert.ok(apiRoute.transforms.some((item) => item.target?.key === "x-gicomm-proxy-secret" && item.args === "$GICOMM_PROXY_SECRET"));
});
