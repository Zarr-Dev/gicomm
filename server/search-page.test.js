import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("Search is a dedicated mobile-first destination with a prominent search field", async () => {
  const html = await read("search.html");
  const css = await read("css/mobile-search.css");
  const script = await read("js/pages/search.js");
  for (const id of ["searchPageForm", "searchPageInput", "searchStoryRail", "searchProductFeed", "searchFeedSentinel", "searchLoadMore"]) {
    assert.ok(html.includes('id="' + id + '"'), "Missing search destination control: " + id);
  }
  assert.match(html, /css\/mobile-search\.css\?v=1/);
  assert.match(html, /js\/pages\/search\.js\?v=1/);
  assert.match(css, /\.search-page-form\s*\{/);
  assert.match(css, /\.search-story-rail\s*\{/);
  assert.match(css, /\.search-product-feed\s*\{/);
  assert.match(script, /isSensitiveSearchQuery/);
});

test("Search story rail filters its continuous recommendation feed by canonical category", async () => {
  const script = await read("js/pages/search.js");
  assert.match(script, /STORY_CATEGORIES/);
  assert.match(script, /data-search-category/);
  assert.match(script, /function filteredProducts\(\)/);
  assert.match(script, /state\.category/);
  assert.match(script, /IntersectionObserver/);
  assert.match(script, /state\.visibleCount \+= 8/);
});

test("Search uses the public catalog read path, lazy signed covers, and demo fallback", async () => {
  const script = await read("js/pages/search.js");
  assert.match(script, /querySupabasePublicCatalog/);
  assert.match(script, /status.*published/);
  assert.match(script, /createSupabasePublicSignedUrl/);
  assert.match(script, /loading = "lazy"/);
  assert.match(script, /fallbackDemoProducts/);
});

test("Search destination is included in Vercel routes and mobile navigation", async () => {
  const config = JSON.parse(await read("vercel.json"));
  const navigation = await read("js/components/responsive-navigation.js");
  const html = await read("search.html");
  assert.ok(config.routes.some((route) => route.src === "/search" && route.dest === "/search.html"));
  assert.match(navigation, /id: "search", label: "Search", href: "search\.html"/);
  assert.match(navigation, /path\.endsWith\("\/search\.html"\)/);
  assert.match(html, /responsive-navigation\.js\?v=5/);
});


test("Search refreshes category stories after the live catalog or demo fallback is loaded", async () => {
  const script = await read("js/pages/search.js");
  const loadStart = script.indexOf("async function loadCatalog()");
  const loadEnd = script.indexOf('form.addEventListener("submit"', loadStart);
  const loader = script.slice(loadStart, loadEnd);
  assert.equal((loader.match(/buildStoryRail\(\);/g) || []).length, 2);
  assert.match(loader, /state\.products = fallbackDemoProducts\(\)[\s\S]*?buildStoryRail\(\)/);
  assert.match(loader, /state\.products = \[\.\.\.live,[\s\S]*?buildStoryRail\(\)/);
});
