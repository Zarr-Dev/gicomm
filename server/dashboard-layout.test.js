import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const ruleBody = (source, selector) => {
  const start = source.lastIndexOf(selector);
  if (start < 0) return "";
  const open = source.indexOf("{", start);
  const close = source.indexOf("}", open);
  return open >= 0 && close > open ? source.slice(open + 1, close) : "";
};

test("Buyer Hub is isolated from the legacy three-column activity row grid", async () => {
  const [dashboard, css] = await Promise.all([
    read("js/pages/dashboard.js"),
    read("css/buyer-dashboard.css"),
  ]);
  assert.ok(dashboard.includes("<div class='buyer-hub'>"));
  const hub = ruleBody(css, ".account-dashboard .activities > .buyer-hub {");
  const actions = ruleBody(css, ".account-dashboard .buyer-hub-actions {");
  assert.ok(hub.includes("grid-template-columns: minmax(0, 1fr);"));
  assert.ok(hub.includes("grid-auto-flow: row;"));
  assert.ok(actions.includes("grid-template-columns: repeat(2, minmax(0, 1fr));"));
  assert.ok(css.includes(".account-dashboard .buyer-feature-status {"));
  assert.ok(css.includes("grid-template-columns: repeat(2, minmax(0, 1fr));"));
  assert.ok(css.includes(".account-dashboard .buyer-seller-teaser {"));
});

test("Dashboard header shrinks subtly and stays aligned with a scrollable tab bar", async () => {
  const [html, css, script] = await Promise.all([
    read("dashboard.html"),
    read("css/buyer-dashboard.css"),
    read("js/components/interactions.js"),
  ]);
  assert.ok(html.includes("css/buyer-dashboard.css?v=7"));
  const stableHeader = css.slice(css.lastIndexOf("/* Keep a stable layout slot"));
  assert.ok(stableHeader.includes("width: 100%;"));
  assert.ok(stableHeader.includes("height: 72px;"));
  assert.ok(stableHeader.includes("inset 620ms cubic-bezier(.2,.72,.2,1)"));
  assert.ok(css.includes("overflow-x: auto;"));
  assert.ok(script.includes('header.classList.toggle("is-compact", pageScrolled || conversationScrolled);'));
});

test("Login page has a refined responsive form and can scroll on short mobile screens", async () => {
  const [html, css, signup] = await Promise.all([
    read("login.html"),
    read("css/auth-refinement.css"),
    read("signup.html"),
  ]);
  assert.ok(html.includes("css/auth-refinement.css?v=2"));
  assert.ok(css.includes("body.auth:not(.auth-signup-workspace) .auth-card {"));
  assert.ok(css.includes("body.auth:not(.auth-signup-workspace) .auth-mode-switch {"));
  assert.ok(css.includes("body.auth:not(.auth-signup-workspace) .auth-input-control:focus-within"));
  const mobileStart = css.lastIndexOf("@media (max-width: 900px)");
  const mobile = css.slice(mobileStart);
  assert.ok(mobile.includes("html:has(body.auth:not(.auth-signup-workspace))"));
  assert.ok(mobile.includes("overflow-y: auto;"));
  assert.ok(signup.includes("auth-signup-workspace"));
});
