import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  DASHBOARD_UI_TRANSLATION_KEYS,
  SUPPORTED_LANGUAGES,
  translate,
} from "../js/components/i18n.js";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("all Dashboard tab panels escape the legacy activity-row grid", async () => {
  const css = await read("css/buyer-dashboard.css");
  const reset = css.lastIndexOf(".account-dashboard .activities > div:not(.dashboard-activity-row)");
  assert.ok(reset > 0, "tab content must have a full-width layout reset");
  const rules = css.slice(reset);
  for (const selector of [
    ".activities > .buyer-hub",
    ".activities > .buyer-message-panel",
    ".activities > .account-status-card",
    ".activities > .seller-application-intro",
    ".activities > .account-demo-mode-note",
    ".activities > .seller-application-review",
    ".activities > .seller-application-state",
    ".activities > .seller-empty",
    ".activities > .saved-product-list",
  ]) assert.ok(rules.includes(selector), "Missing dedicated layout rule: " + selector);

  const html = await read("dashboard.html");
  assert.ok(html.includes('class="dashboard-activity-row"'));
  assert.ok(html.includes('id="dashboardPanel"'));
  assert.ok(css.includes("grid-template-columns: minmax(0, 1fr);"));
});

test("Seller onboarding and Messages panels use readable full-width layouts", async () => {
  const css = await read("css/buyer-dashboard.css");
  const js = await read("js/pages/dashboard.js");
  assert.ok(css.includes(".account-dashboard .activities > .seller-application-intro {"));
  assert.ok(css.includes("display: grid;"));
  assert.ok(css.includes("width: 100%;"));
  assert.ok(css.includes(".account-dashboard .activities > .seller-application-intro h4"));
  assert.ok(css.includes("overflow-wrap: anywhere;"));
  assert.ok(css.includes(".account-dashboard .activities > .buyer-message-panel {"));
  assert.ok(css.includes(".account-dashboard .activities > .buyer-message-panel h4"));
  assert.ok(css.includes(".account-dashboard .activities > .buyer-message-panel p"));
  assert.ok(js.includes("href='messages.html'"));
  assert.ok(js.includes("data-i18n-skip") && js.includes("application.review_note"));
  assert.ok(js.includes("policyText"));
});

test("Dashboard header keeps a stable layout box while its glass capsule animates slowly", async () => {
  const [css, html, interactions, dashboard] = await Promise.all([
    read("css/buyer-dashboard.css"),
    read("dashboard.html"),
    read("js/components/interactions.js"),
    read("js/pages/dashboard.js"),
  ]);
  assert.ok(html.includes("css/buyer-dashboard.css?v=7"));
  const start = css.lastIndexOf("/* Keep a stable layout slot; animate only the floating glass surface. */");
  assert.ok(start >= 0);
  const stable = css.slice(start);
  assert.ok(stable.includes("width: 100%;"));
  assert.ok(stable.includes("min-height: 72px;"));
  assert.ok(stable.includes("height: 72px;"));
  assert.ok(stable.includes(".account-dashboard > .dash-header.is-compact {"));
  assert.ok(stable.includes("transition:\n    inset 620ms"));
  assert.ok(stable.includes("inset: 7px clamp(12px, 2.2vw, 34px);"));
  assert.ok(stable.includes("backdrop-filter: blur(24px) saturate(165%);"));
  assert.ok(interactions.includes('header.classList.toggle("is-compact", pageScrolled || conversationScrolled);'));
  assert.ok(dashboard.includes('button.scrollIntoView({behavior,block:"nearest",inline:"nearest"});'));
  assert.ok(stable.includes('html[dir="rtl"] .account-dashboard .dash-tab-list'));
  assert.ok(stable.includes("@media (prefers-reduced-motion: reduce)"));
});

test("Dashboard interface strings have curated translations in all supported locales", () => {
  assert.ok(DASHBOARD_UI_TRANSLATION_KEYS.length >= 75);
  assert.equal(SUPPORTED_LANGUAGES[0].code, "en");
  assert.equal(translate("CREATOR ONBOARDING"), "CREATOR ONBOARDING");
  for (const language of SUPPORTED_LANGUAGES.filter((item) => item.code !== "en")) {
    for (const phrase of DASHBOARD_UI_TRANSLATION_KEYS) {
      const result = translate(phrase, language.code);
      assert.equal(typeof result, "string");
      assert.ok(result.trim().length > 0);
      assert.notEqual(result, phrase, language.code + " is missing dashboard translation: " + phrase);
    }
  }
  assert.notEqual(translate("CREATOR ONBOARDING", "id"), "CREATOR ONBOARDING");
  assert.notEqual(translate("Turn your digital work into a Gicomm storefront.", "ja"), "Turn your digital work into a Gicomm storefront.");
  assert.notEqual(translate("Keep your conversations in one place", "zh"), "Keep your conversations in one place");
});

test("Dashboard demo content protects creator/admin-authored text and keeps account actions wired", async () => {
  const [js, html, i18n] = await Promise.all([
    read("js/pages/dashboard.js"),
    read("dashboard.html"),
    read("js/components/i18n.js"),
  ]);
  for (const feature of [
    "profileSaveButton.addEventListener",
    "profileAvatarInput?.addEventListener",
    "async function renderSavedProducts()",
    "async function renderSellerApplication()",
    "async function renderAccountSettings()",
    "form.addEventListener(\"submit\"",
    '$(\"#logout\").addEventListener(\"click\"',
    "button.scrollIntoView",
  ]) assert.ok(js.includes(feature), "Dashboard feature is not wired: " + feature);

  assert.ok(js.includes("demo||!enabled||!onboardingReady?\"disabled\""));
  assert.ok(js.includes("data-i18n-skip"));
  assert.ok(i18n.includes("[data-i18n-skip]"));
  assert.ok(html.includes('<html lang="en">'));
  assert.ok(html.includes('js/pages/dashboard.js?v=8'));
  assert.ok(js.includes("href='messages.html'"));
  assert.ok(js.includes("href='wishlist.html'"));
  assert.ok(js.includes("Digital delivery is not active yet") || js.includes("Digital library is not active yet"));
  assert.ok(js.includes("Checkout and payment are not active yet"));
});

test("Dashboard tabs ignore stale asynchronous results after the selected tab changes", async () => {
  const js = await read("js/pages/dashboard.js");
  assert.match(js, /let panelRenderGeneration = 0/);
  assert.match(js, /function isPanelCurrent\\(generation, tabName\\)/);
  assert.match(js, /isPanelCurrent\\(generation,"Saved"\\)/);
  assert.match(js, /isPanelCurrent\\(generation,"Settings"\\)/);
  assert.match(js, /isPanelCurrent\\(generation,"Selling"\\)/);
  assert.match(js, /data-active-tab/);
});
