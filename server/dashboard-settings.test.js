import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const dashboard = await readFile(new URL("../js/pages/dashboard.js", import.meta.url), "utf8");
const backend = await readFile(new URL("../server/index.js", import.meta.url), "utf8");
const i18n = await readFile(new URL("../js/components/i18n.js", import.meta.url), "utf8");
const read = (path) => readFile(new URL("../" + path, import.meta.url), "utf8");

test("dashboard settings expose ten-language selection and persistent appearance preferences", () => {
  assert.match(dashboard, /SUPPORTED_LANGUAGES/);
  assert.match(dashboard, /id='accountLanguage'/);
  assert.match(dashboard, /id='accountTheme'/);
  assert.match(dashboard, /setSiteLanguage\(event\.target\.value\)/);
  assert.match(dashboard, /setSiteTheme\(event\.target\.value\)/);
  assert.match(i18n, /localStorage\.setItem\(LANGUAGE_KEY, language\)/);
  assert.match(i18n, /localStorage\.setItem\("gicomm-theme"/);
});

test("dashboard distinguishes local demo accounts and supports password changes", () => {
  assert.match(dashboard, /isDemoUser\(user\)/);
  assert.match(dashboard, /demoModeDescription/);
  assert.match(dashboard, /id='accountSecurityForm'/);
  assert.match(dashboard, /platform\.auth\.updateUser\(\{password\}\)/);
  assert.match(dashboard, /window\.location\.assign\("login\.html\?password=updated"/);
});

test("Buyer accounts can apply for Seller access but need a valid application and Admin approval", () => {
  assert.match(dashboard, /async function renderSellerApplication\(\)/);
  assert.match(dashboard, /getMySellerApplication\(\)/);
  assert.match(dashboard, /applyForSellerApplication\(/);
  assert.match(dashboard, /sellerNavButton\.querySelector\("span"\)\.textContent="Become a Seller"/);
  assert.match(dashboard, /accepted_seller_policy/);
  assert.match(backend, /process\.env\.GICOMM_SELLER_ONBOARDING_ENABLED!=="true"/);
  assert.match(backend, /requireRole\(user,\["buyer"\]\)/);
  assert.match(backend, /body\.decision==="approve"\?"approved"/);
  assert.match(backend, /decision==="approved"/);
});


test("Dashboard links to the public profile with its own responsive button styling", async () => {
  const [html, css, script] = await Promise.all([
    read("dashboard.html"),
    read("css/buyer-dashboard.css"),
    read("js/pages/dashboard.js"),
  ]);
  assert.match(html, /id="publicProfileLink"/);
  assert.match(html, /buyer-dashboard\.css\?v=7/);
  assert.match(css, /\.profile-public-link\s*\{/);
  assert.match(script, /publicProfileLink\.href = "profile\.html\?id="/);
});
