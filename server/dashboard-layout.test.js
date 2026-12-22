import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("Buyer Hub is isolated from the legacy three-column activity row grid", async () => {
  const [dashboard, css] = await Promise.all([
    read("js/pages/dashboard.js"),
    read("css/buyer-dashboard.css"),
  ]);
  assert.match(dashboard, /<div class='buyer-hub'>/);
  assert.match(css, /.account-dashboard \.activities > \.buyer-hubs*{[^}]*grid-template-columns:s*minmax(0,s*1fr)/s);
  assert.match(css, /.account-dashboard \.buyer-hub-actionss*{[^}]*grid-template-columns:s*repeat(2,s*minmax(0,s*1fr))/s);
  assert.match(css, /.account-dashboard \.buyer-feature-statuss*{[^}]*grid-template-columns:s*repeat(2,s*minmax(0,s*1fr))/s);
  assert.match(css, /.account-dashboard \.buyer-seller-teasers*{/);
});

test("Dashboard header shrinks subtly and stays aligned with a scrollable tab bar", async () => {
  const [html, css, script] = await Promise.all([
    read("dashboard.html"),
    read("css/buyer-dashboard.css"),
    read("js/components/interactions.js"),
  ]);
  assert.ok(html.includes("css/buyer-dashboard.css?v=4"));
  assert.match(css, /.account-dashboard > \.dash-header.is-compacts*{[^}]*width:s*min(1320px,s*calc(100% - 40px))/s);
  assert.match(css, /.account-dashboard > \.dash-header.is-compacts*{[^}]*min-height:s*62px/s);
  assert.match(css, /@media (max-width: 560px)[sS]*?\.account-dashboard > \.dash-header\.is-compact[sS]*?min-height:s*58px/s);
  assert.match(css, /@media (max-width: 900px)[sS]*?\.account-dashboard \.dash-nav[sS]*?position:s*sticky/s);
  assert.match(css, /\.account-dashboard \.dash-tab-list[sS]*?overflow-x:s*auto/s);
  assert.match(script, /header\.classList\.toggle\("is-compact", pageScrolled \|\| conversationScrolled\)/);
});

test("Login page has a refined responsive form and can scroll on short mobile screens", async () => {
  const [html, css, signup] = await Promise.all([
    read("login.html"),
    read("css/auth-refinement.css"),
    read("signup.html"),
  ]);
  assert.ok(html.includes("css/auth-refinement.css?v=2"));
  assert.match(css, /body\.auth:not\(\.auth-signup-workspace\) \.auth-cards*{/);
  assert.match(css, /body\.auth:not\(\.auth-signup-workspace\) \.auth-mode-switchs*{/);
  assert.match(css, /body\.auth:not\(\.auth-signup-workspace\) \.auth-input-control:focus-within/);
  assert.match(css, /@media (max-width: 900px)[sS]*?html:has(body\.auth:not\(\.auth-signup-workspace\))[sS]*?overflow-y:s*auto/s);
  assert.match(css, /@media (max-width: 520px)[sS]*?body\.auth:not\(\.auth-signup-workspace\) \.auth-cards*{/s);
  assert.match(signup, /class="auth-signup-workspace"/);
});
