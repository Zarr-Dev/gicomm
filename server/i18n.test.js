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
