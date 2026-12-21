import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const pages = [
  "index.html",
  "login.html",
  "signup.html",
  "dashboard.html",
  "admin.html",
  "product.html",
  "payment-result.html",
  "policies.html"
];

test("all primary Gicomm surfaces load the shared responsive navigation", () => {
  for (const page of pages) {
    const html = readFileSync(resolve(root, page), "utf8");
    assert.match(html, /name="viewport"[^>]*viewport-fit=cover|content="[^"]*viewport-fit=cover"[^>]*name="viewport"/i, `${page} must opt into device safe areas`);
    assert.ok(html.includes("css/responsive-platform.css?v=2"), `${page} must load responsive styles`);
    assert.match(html, /js\/components\/responsive-navigation\.js\?v=1/, `${page} must load shared navigation`);
  }
});

test("shared navigation exposes exactly five stable destinations", () => {
  const source = readFileSync(resolve(root, "js/components/responsive-navigation.js"), "utf8");
  const ids = [...source.matchAll(/\{ id: "(home|explore|saved|messages|account)", label:/g)].map((match) => match[1]);
  assert.deepEqual(ids, ["home", "explore", "saved", "messages", "account"]);
  assert.doesNotMatch(source, /id: "search"/);
  assert.match(source, /index\.html#catalog/);
  assert.match(source, /aria-current="page"/);
  assert.match(source, /panel=wishlist/);
  assert.match(source, /panel=messages/);
  assert.match(source, /dashboard\.html/);
});

test("bottom navigation is reserved for portrait compact layouts and respects safe areas", () => {
  const css = readFileSync(resolve(root, "css/responsive-platform.css"), "utf8");
  assert.match(css, /\.gicomm-bottom-nav\s*\{\s*display:\s*none\s*!important/);
  assert.match(css, /orientation:\s*portrait\)\s*and\s*\(max-width:\s*900px\)/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(css, /grid-template-columns:\s*repeat\(5,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});
