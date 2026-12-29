import test from "node:test";
import assert from "node:assert/strict";
import { GLOBAL_UI_TRANSLATION_KEYS, SUPPORTED_LANGUAGES, getTranslationCoverage, auditSiteTranslations, translate } from "../js/components/i18n.js";
import { SUPPORTED_LANGUAGES as CORE_LANGUAGES, translateText as coreTranslate, setLanguage as setCoreLanguage, getLocaleTag as coreLocaleTag } from "../js/core/i18n.js";
import { readFile } from "node:fs/promises";

test("language preferences offer English by default and the requested language set", () => {
  assert.deepEqual(SUPPORTED_LANGUAGES.map((language) => language.code), [
    "en", "id", "es", "fr", "de", "pt", "ja", "zh", "ar", "hi",
  ]);
  assert.equal(translate("Marketplace"), "Marketplace");
  assert.equal(translate("Wishlist", "id"), "Daftar keinginan");
  assert.equal(translate("Dashboard", "zh"), "控制面板");
  assert.equal(translate("Search", "ar"), "بحث");
  assert.equal(translate("An unlisted phrase", "fr"), "An unlisted phrase");
});

test("every page entry point initializes shared language and theme preferences", async () => {
  const pages = ["admin", "auth", "dashboard", "explore", "marketplace", "messages", "payment-result", "policies", "product", "profile", "search", "wishlist"];
  for (const page of pages) {
    const source = await readFile(new URL(`../js/pages/${page}.js`, import.meta.url), "utf8");
    assert.match(source, /initSitePreferences\(\)/, `${page} does not initialize shared preferences`);
  }
});


test("extended signup, wishlist, chat, and demo-account labels are covered in all ten languages", () => {
  const phrases = [
    "Search saved items",
    "Sort by",
    "Share wishlist",
    "Search in conversation",
    "Translate",
    "Translated to",
    "Skip this question",
    "Your demo account is ready. Sign in later with the same email or username and password.",
  ];
  for (const language of SUPPORTED_LANGUAGES) {
    for (const phrase of phrases) {
      assert.equal(typeof translate(phrase, language.code), "string");
      assert.ok(translate(phrase, language.code).length > 0);
    }
  }
  assert.equal(translate("Skip this question", "id"), "Lewati pertanyaan");
  assert.equal(translate("Search in conversation", "ja"), "会話内を検索");
  assert.equal(translate("Translate", "fr"), "Traduire");
});

test("chat user content is excluded from automatic interface localization", async () => {
  const source = await readFile(new URL("../js/components/marketplace-dialogs.js", import.meta.url), "utf8");
  assert.match(source, /<p data-i18n-skip>\s*' \+ escapeHTML\(message\.body\)/);
  assert.match(source, /data-i18n-skip lang=/);
  const i18nSource = await readFile(new URL("../js/components/i18n.js", import.meta.url), "utf8");
  assert.match(i18nSource, /\[data-i18n-skip\]/);
});


test("dashboard and account-status language is covered across the ten locales", () => {
  assert.equal(translate("Website language", "id"), "Bahasa website");
  assert.equal(translate("Password updated. Please sign in again.", "fr"), "Mot de passe modifié. Veuillez vous reconnecter.");
  assert.equal(translate("Conversation pinned to the top.", "ja"), "会話を上部に固定しました。");
  assert.equal(translate("Wishlist shared.", "de"), "Wunschliste geteilt.");
  assert.equal(translate("Seller access preview", "zh"), "卖家权限预览");
});

test("marketplace, account dashboard, and Admin labels are translated in all nine non-English locales", () => {
  assert.equal(GLOBAL_UI_TRANSLATION_KEYS.length, 94);
  for (const language of SUPPORTED_LANGUAGES.filter((item) => item.code !== "en")) {
    for (const phrase of GLOBAL_UI_TRANSLATION_KEYS) {
      const translated = translate(phrase, language.code);
      assert.equal(typeof translated, "string");
      assert.ok(translated.length > 0);
      assert.notEqual(translated, phrase, language.code + " has no translation for " + phrase);
    }
  }
});

test("search interface phrases have curated translations across all supported locales", () => {
  const phrases = [
    "Search products...", "QUICK DISCOVERY", "Find something worth exploring",
    "Recommended", "Trending now", "AI tools", "Website templates", "E-books & courses",
    "Minecraft assets", "Notion templates", "UI kits", "Search blocked",
    "Search can't be completed because it may contain sensitive or restricted terms. Please revise your query.",
    "results", "digital listings",
  ];
  for (const language of SUPPORTED_LANGUAGES.filter((item) => item.code !== "en")) {
    for (const phrase of phrases) {
      const translated = translate(phrase, language.code);
      assert.equal(typeof translated, "string");
      assert.ok(translated.length > 0);
      assert.notEqual(translated, phrase, language.code + " has no search translation for " + phrase);
    }
  }
});

test("automatic on-device translation is a fallback and preserves creator-authored content", async () => {
  const source = await readFile(new URL("../js/components/i18n.js", import.meta.url), "utf8");
  assert.match(source, /function prepareAutomaticTranslator\(language\)/);
  assert.match(source, /globalThis\.Translator\.create/);
  assert.match(source, /function detectSourceLanguage\(source\)/);
  assert.match(source, /function getTranslatorForPair\(sourceLanguage, targetLanguage\)/);
  assert.match(source, /LanguageDetector\.create/);
  assert.match(source, /Translator\.availability\(options\)/);
  assert.match(source, /measureInputUsage/);
  assert.match(source, /splitTextForTranslation/);
  assert.match(source, /value\.length > 4000/);
  assert.match(source, /function normalizeLanguageCode\(code\)/);
  assert.match(source, /queueAutomaticTranslation\(source, requestedLanguage/);
  assert.match(source, /\[data-user-content\]/);
  assert.match(source, /\.product-detail-description/);
  const marketplace = await readFile(new URL("../js/pages/marketplace.js", import.meta.url), "utf8");
  const explore = await readFile(new URL("../js/pages/explore.js", import.meta.url), "utf8");
  const productHtml = await readFile(new URL("../product.html", import.meta.url), "utf8");
  assert.match(marketplace, /<span data-user-content>/);
  assert.match(explore, /<h2 data-user-content>/);
  assert.match(explore, /class="explore-card-description" data-user-content/);
  assert.match(productHtml, /id="productTitle" data-user-content/);
  assert.match(productHtml, /id="productSeller" data-user-content/);
  assert.match(source, /void prepareAutomaticTranslator\(language\)/);
  assert.match(source, /window\.GicommI18n =/);
  assert.match(source, /export function auditSiteTranslations\(\)/);
});

test("language metadata and cross-tab display preference updates are applied by the shared i18n module", async () => {
  const source = await readFile(new URL("../js/components/i18n.js", import.meta.url), "utf8");
  assert.match(source, /document\.documentElement\.lang = languageLocale\(language\)/);
  assert.match(source, /window\.addEventListener\("storage"/);
  assert.match(source, /setTheme\(event\.newValue === "dark" \? "dark" : "light", \{ persist: false \}\)/);
});


test("the ten canonical language codes are shared by the legacy compatibility API", () => {
  const expected = ["en", "id", "es", "fr", "de", "pt", "ja", "zh", "ar", "hi"];
  assert.deepEqual(CORE_LANGUAGES.map((item) => item.code), expected);
  assert.equal(coreTranslate("Wishlist", "pt-BR"), translate("Wishlist", "pt"));
  assert.equal(coreTranslate("Dashboard", "zh-CN"), translate("Dashboard", "zh"));
  assert.equal(coreLocaleTag("pt-BR"), "pt-BR");
  assert.equal(coreLocaleTag("zh-CN"), "zh-Hans");
  assert.equal(coreTranslate("Dashboard", "ko"), translate("Dashboard", "id"));
  assert.equal(setCoreLanguage("zh-CN"), true);
  assert.equal(setCoreLanguage("ko"), true);
  assert.equal(setCoreLanguage("en"), true);
});

test("all curated phrase dictionaries have complete entries for the nine non-English locales", () => {
  const coverage = getTranslationCoverage();
  assert.deepEqual(Object.keys(coverage).sort(), SUPPORTED_LANGUAGES.map((item) => item.code).sort());
  for (const language of SUPPORTED_LANGUAGES) {
    const report = coverage[language.code];
    assert.ok(report.total > 100, "Dictionary is unexpectedly small for " + language.code);
    assert.equal(report.missing, 0, language.code + " has missing curated translations: " + report.missingExamples.join(" | "));
    assert.equal(report.translated, report.total);
  }
});

test("the live translation audit is safe when no browser document exists", () => {
  const report = auditSiteTranslations();
  assert.equal(report.language, "en");
  assert.equal(report.scannedTextNodes, 0);
  assert.deepEqual(report.untranslated, []);
  assert.deepEqual(report.untranslatedAttributes, []);
});

test("automatic translation is prepared only from user activation and covers backend source languages", async () => {
  const source = await readFile(new URL("../js/components/i18n.js", import.meta.url), "utf8");
  assert.ok(source.includes('const pairPromises = ["en", "id"]'));
  assert.ok(source.includes('document.addEventListener("pointerdown", prepareFromUserGesture'));
  assert.ok(source.includes('document.addEventListener("keydown", prepareFromUserGesture'));
  assert.ok(source.includes("prepareTranslation = false"));
  assert.ok(source.includes('setLanguage(selector.value, { prepareTranslation: true })'));
  assert.ok(source.includes("prepareFromUserGesture"));
});

test("automatic translation covers button values, metadata and status feedback", async () => {
  const source = await readFile(new URL("../js/components/i18n.js", import.meta.url), "utf8");
  assert.ok(source.includes('attributes.push("value")'));
  assert.ok(source.includes('attributes.push("content")'));
  assert.ok(source.includes('attributeFilter: ["aria-label", "placeholder", "title", "value", "content"]'));
  assert.ok(source.includes("gicommTranslationStatus"));
  assert.ok(source.includes("window.GicommI18n ="));
  assert.ok(source.includes("coverage: getTranslationCoverage"));
  assert.ok(source.includes("audit: auditSiteTranslations"));
});

test("legal policy and creator-authored content remain protected from automatic rewriting", async () => {
  const source = await readFile(new URL("../js/components/i18n.js", import.meta.url), "utf8");
  for (const protectedSelector of [
    "[data-i18n-skip]", ".policy-text", ".product-detail-description",
    ".market-campaign-slide", ".message-body", ".message-bubble", "[data-user-content]",
  ]) {
    assert.ok(source.includes(protectedSelector), "Missing protected content selector: " + protectedSelector);
  }
});
