import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("Search is focused on keywords and feed results with no category story rail", async () => {
  const html = await read("search.html");
  const css = await read("css/mobile-search.css");
  const script = await read("js/pages/search.js");
  for (const id of ["searchPageForm", "searchPageInput", "searchProductFeed", "searchFeedSentinel", "searchLoadMore", "searchFeedTabs"]) {
    assert.ok(html.includes('id="' + id + '"'), "Missing Search control: " + id);
  }
  assert.doesNotMatch(html, /searchStoryRail|search-story-section|clearSearchCategory/);
  assert.doesNotMatch(script, /buildStoryRail|activateCategory|data-search-category/);
  assert.match(html, /css\/mobile-search\.css\?v=5/);
  assert.match(html, /js\/pages\/search\.js\?v=5/);
  assert.match(html, /responsive-navigation\.js\?v=8/);
  assert.match(css, /\.search-page-form\s*\{/);
  assert.match(css, /\.search-feed-tabs\s*\{/);
  assert.match(css, /\.search-product-feed\s*\{/);
  assert.match(script, /isSensitiveSearchQuery/);
});

test("Search keeps All, Digital products, Digital services, and Latest releases tabs", async () => {
  const html = await read("search.html");
  const script = await read("js/pages/search.js");
  for (const mode of ["all", "products", "services", "latest"]) {
    assert.match(html, new RegExp('data-feed-mode="' + mode + '"'));
  }
  assert.match(html, /role="tablist"/);
  assert.match(script, /function syncFeedTabs\(\)/);
  assert.match(script, /function activateFeedMode\(mode\)/);
  assert.match(script, /state\.feedMode === "products"/);
  assert.match(script, /state\.feedMode === "services"/);
  assert.match(script, /state\.feedMode === "latest"/);
  assert.match(script, /ArrowLeft/);
  assert.match(script, /ArrowRight/);
});

test("Search reads published catalog items, protects search input, and progressively loads covers", async () => {
  const script = await read("js/pages/search.js");
  assert.match(script, /querySupabasePublicCatalog/);
  assert.match(script, /value: "published"/);
  assert.match(script, /createSupabasePublicSignedUrl/);
  assert.match(script, /loading = "lazy"/);
  assert.match(script, /fallbackDemoProducts/);
  assert.match(script, /isSensitiveSearchQuery/);
  assert.match(script, /IntersectionObserver/);
  assert.match(script, /state\.visibleCount \+= 8/);
});

test("Search route is mapped to Explore in the five-destination mobile navigation", async () => {
  const config = JSON.parse(await read("vercel.json"));
  const navigation = await read("js/components/responsive-navigation.js");
  const html = await read("search.html");
  assert.ok(config.routes.some((route) => route.src === "/search" && route.dest === "/search.html"));
  assert.match(navigation, /path\.endsWith\("\/search\.html"\)[\s\S]*?return "explore"/);
  assert.doesNotMatch(navigation, /id: "search", label: "Search"/);
  const destinations = navigation.match(/\{ id: "(?:home|explore|messages|wishlist|account)"/g) || [];
  assert.equal(destinations.length, 5);
  assert.match(html, /responsive-navigation\.js\?v=8/);
});
