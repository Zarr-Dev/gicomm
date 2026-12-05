import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const script = await readFile(new URL("../js/pages/marketplace.js", import.meta.url), "utf8");

test("storefront module script has a complete closing tag before the document closes", () => {
  assert.match(html, /<script type="module" src="js\/pages\/marketplace\.js"><\/script>/);
  assert.equal((html.match(/<script\b/g) || []).length, (html.match(/<\/script>/g) || []).length);
  assert.ok(html.indexOf("</script>") < html.indexOf("</body>"));
});

test("storefront has unique element IDs", () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, "HTML contains duplicate IDs");
});

test("all marketplace JavaScript element lookups resolve in the storefront HTML", () => {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  const lookups = [...script.matchAll(/\bel\("([^"]+)"\)/g)].map((match) => match[1]);
  const missing = [...new Set(lookups.filter((id) => !ids.has(id)))];
  assert.deepEqual(missing, [], "JavaScript references missing HTML IDs");
});

test("all in-page navigation links have a matching target", () => {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  const targets = [...html.matchAll(/\bhref="#([^"]+)"/g)].map((match) => match[1]);
  const missing = [...new Set(targets.filter((id) => !ids.has(id)))];
  assert.deepEqual(missing, [], "Navigation links have missing targets");
});

test("marketplace retains the required discovery and creator sections", () => {
  for (const id of ["home", "categories", "catalog", "how-it-works", "creator", "faq"]) {
    assert.match(html, new RegExp(`id="${id}"`), `Missing section: ${id}`);
  }
  for (const category of ["all", "fallback-applications", "fallback-ebooks", "fallback-games", "fallback-films-media"]) {
    assert.match(html, new RegExp(`data-category="${category}"`), `Missing category shortcut: ${category}`);
  }
});
