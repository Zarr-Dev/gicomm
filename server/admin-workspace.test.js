import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const read = (path) => readFileSync(resolve(root, path), "utf8");

test("Admin workspace exposes protected health checks and no false-live status", () => {
  const html = read("admin.html");
  const script = read("js/pages/admin.js");
  const backend = read("server/index.js");
  const sectionsOpen = (html.match(/<section\b/g) || []).length;
  const sectionsClose = (html.match(/<\/section>/g) || []).length;

  assert.equal(sectionsOpen, sectionsClose, "Admin section markup must remain balanced");
  assert.match(html, /data-panel="health"/);
  assert.match(html, /id="panel-health"/);
  assert.match(html, /id="overviewHealthTitle">System health not verified/);
  assert.doesNotMatch(html, /Marketplace backend is active/);
  assert.match(script, /action:"get_system_health"/);
  assert.match(script, /state\.healthTimer=window\.setInterval\(\(\)=>void loadSystemHealth\(\),30000\)/);
  assert.match(script, /if\(name!=="health"\)stopHealthPolling\(\)/);
  assert.match(script, /recordClientIncident/);
  assert.match(script, /slice\(0,30\)/);
  assert.match(script, /copyAdminDiagnostics/);
  assert.match(script, /Bearer\\s\+/);
  assert.match(script, /api\[_-\]\?key/);
  assert.match(backend, /db\.pragma\("foreign_key_check"\)/);
  assert.match(backend, /function adminFunction\(res,user,body\)\{\s*requireRole\(user,\["admin"\]\);/);
  assert.match(backend, /body\.action==="get_system_health"/);
});

test("Buyer dashboard keeps horizontal tab scrolling inside the tab strip", () => {
  const html = read("dashboard.html");
  const script = read("js/pages/dashboard.js");
  const css = read("css/buyer-dashboard.css");

  for (const tab of ["Overview", "My Library", "Saved", "Messages", "Orders", "Settings"]) {
    assert.ok(html.includes('data-tab="' + tab + '"'), "Missing Buyer tab: " + tab);
  }
  assert.match(html, /id="dashboardStat4"/);
  assert.match(html, /id="sellerAccessPlaceholder"/);
  assert.match(script, /sellerNavButton\.removeAttribute\("data-tab"\)/);
  assert.match(script, /sellerNavButton\.disabled=true/);
  assert.match(script, /tabList\.scrollTo\(/);
  assert.match(css, /overflow-x:\s*auto/);
  assert.match(css, /overflow-y:\s*hidden/);
  assert.match(css, /overscroll-behavior-x:\s*contain/);
  assert.match(css, /touch-action:\s*pan-x/);
  assert.match(script, /index\.html\?panel=messages/);
});

test("Seller onboarding stays unavailable unless the backend feature flag is enabled", () => {
  const backend = read("server/index.js");
  const settings = backend.slice(backend.indexOf("function getMarketplaceSettings"), backend.indexOf("function getPlatformControls"));
  assert.match(settings, /seller_onboarding_ready:process\.env\.GICOMM_SELLER_ONBOARDING_ENABLED==="true"/);
  assert.match(backend, /process\.env\.GICOMM_SELLER_ONBOARDING_ENABLED!=="true"/);
  const dashboard = read("js/pages/dashboard.js");
  assert.match(dashboard, /Seller Studio is a separate workspace and is not open yet/);
  assert.match(dashboard, /Seller application submission is locked|Seller Studio is not released yet|Become a Seller · Soon/);
});
