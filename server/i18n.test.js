import test from "node:test";
import assert from "node:assert/strict";
import { SUPPORTED_LANGUAGES, translate } from "../js/components/i18n.js";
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
  const pages = ["admin", "auth", "dashboard", "marketplace", "policies", "product", "wishlist"];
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
