import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const dashboard = await readFile(new URL("../js/pages/dashboard.js", import.meta.url), "utf8");
const i18n = await readFile(new URL("../js/components/i18n.js", import.meta.url), "utf8");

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

test("Buyer accounts cannot submit Seller applications while Seller Studio is on hold", () => {
  assert.match(dashboard, /Seller Studio is a separate workspace and is not open yet/);
  assert.match(dashboard, /sellerNavButton\.disabled=true/);
  assert.match(dashboard, /sellerNavButton\.removeAttribute\("data-tab"\)/);
  assert.doesNotMatch(dashboard, /applyForSellerApplication/);
  assert.doesNotMatch(dashboard, /getMySellerApplication/);
});
