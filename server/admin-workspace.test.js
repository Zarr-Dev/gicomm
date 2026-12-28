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
  assert.match(script, /sellerNavButton\.querySelector\("span"\)\.textContent="Become a Seller"/);
  assert.doesNotMatch(script, /sellerNavButton\.disabled=true/);
  assert.match(script, /button\.scrollIntoView\(\{behavior,block:"nearest",inline:"nearest"\}\)/);
  assert.match(css, /overflow-x:\s*auto/);
  assert.match(css, /overflow-y:\s*hidden/);
  assert.match(css, /overscroll-behavior-x:\s*contain/);
  assert.match(css, /touch-action:\s*pan-x/);
  assert.match(script, /index\.html\?panel=messages/);
});

test("Seller onboarding is available to Buyers while backend feature flags and Admin review remain enforced", () => {
  const backend = read("server/index.js");
  const settings = backend.slice(backend.indexOf("function getMarketplaceSettings"), backend.indexOf("function getPlatformControls"));
  assert.match(settings, /seller_onboarding_ready:process\.env\.GICOMM_SELLER_ONBOARDING_ENABLED==="true"/);
  assert.match(backend, /process\.env\.GICOMM_SELLER_ONBOARDING_ENABLED!=="true"/);
  const dashboard = read("js/pages/dashboard.js");
  assert.match(dashboard, /async function renderSellerApplication\(\)/);
  assert.match(dashboard, /getMySellerApplication\(\)/);
  assert.match(dashboard, /applyForSellerApplication\(/);
  assert.match(dashboard, /settings\.seller_onboarding_ready!==false/);
  assert.match(dashboard, /accepted_seller_policy/);
  assert.match(dashboard, /Admin approval is required/);
});
