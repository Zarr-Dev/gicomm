import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { completeCategoryTaxonomy, FALLBACK_CATEGORIES, isServiceCategory } from "../js/core/category-taxonomy.js";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("Search is a dedicated mobile-first destination with a prominent search field", async () => {
  const html = await read("search.html");
  const css = await read("css/mobile-search.css");
  const script = await read("js/pages/search.js");
  for (const id of ["searchPageForm", "searchPageInput", "searchStoryRail", "searchProductFeed", "searchFeedSentinel", "searchLoadMore", "searchFeedTabs"]) {
    assert.ok(html.includes('id="' + id + '"'), "Missing search destination control: " + id);
  }
  assert.match(html, /css\/mobile-search\.css\?v=3/);
  assert.match(html, /js\/pages\/search\.js\?v=3/);
  assert.match(css, /\.search-page-form\s*\{/);
  assert.match(css, /\.search-story-rail\s*\{/);
  assert.match(css, /\.search-feed-tabs\s*\{/);
  assert.match(css, /\.search-product-feed\s*\{/);
  assert.match(script, /isSensitiveSearchQuery/);
});

test("Search always renders every canonical category even when a category has no products", async () => {
  const script = await read("js/pages/search.js");
  const taxonomy = completeCategoryTaxonomy([]);
  assert.equal(FALLBACK_CATEGORIES.length, 12);
  assert.equal(taxonomy.categories.length, 12);
  assert.equal(FALLBACK_CATEGORIES.filter(isServiceCategory).length, 6);
  assert.match(script, /function buildStoryRail\(\)/);
  assert.match(script, /\.\.\.orderedCategories\.map\(\(category\)/);
  assert.match(script, /const orderedCategories = FALLBACK_CATEGORIES\.map/);
  assert.doesNotMatch(script, /visibleStories\s*=\s*STORY_CATEGORIES\.filter/);
  assert.match(script, /state\.categories = completeCategoryTaxonomy\(\[\]\)\.categories/);
});

test("Search has persistent All, Digital products, Digital services, and Latest releases tabs", async () => {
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
});

test("Search story categories include digital service taxonomy and preserve canonical category selection", async () => {
  const script = await read("js/pages/search.js");
  assert.match(script, /completeCategoryTaxonomy/);
  assert.match(script, /canonicalCategorySlug/);
  assert.match(script, /isServiceCategory/);
  assert.match(script, /function activateCategory\(slug\)/);
  assert.match(script, /state\.category = categorySlug/);
  assert.match(script, /function categoryForProduct\(product\)/);
});

test("Search uses the public catalog read path, lazy signed covers, and demo fallback", async () => {
  const script = await read("js/pages/search.js");
  assert.match(script, /querySupabasePublicCatalog/);
  assert.match(script, /status: "published"|value: "published"/);
  assert.match(script, /createSupabasePublicSignedUrl/);
  assert.match(script, /loading = "lazy"/);
  assert.match(script, /fallbackDemoProducts/);
  assert.match(script, /profilesResult\.error/);
  assert.match(script, /categoriesResult\.error/);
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

test("Search category selection changes the appropriate feed tab and remains reversible", async () => {
  const script = await read("js/pages/search.js");
  assert.match(script, /function activateCategory\(slug\)/);
  assert.match(script, /isServiceCategory\(category\) \? "services" : "products"/);
  assert.match(script, /if \(!categorySlug\) \{\s*state\.feedMode = "all"/);
  assert.match(script, /function activateFeedMode\(mode\)/);
  assert.match(script, /state\.category = ""/);
});

test("Search refreshes canonical category taxonomy and maps category aliases for live listings", async () => {
  const script = await read("js/pages/search.js");
  assert.match(script, /completeCategoryTaxonomy\(liveCategories\)/);
  assert.match(script, /taxonomy\.idAliases\.get\(product\.category_id\)/);
  assert.match(script, /canonicalCategorySlug\(category\?\.slug/);
});

test("Search has accessible keyboard navigation and non-empty loading/error states", async () => {
  const html = await read("search.html");
  const script = await read("js/pages/search.js");
  assert.match(html, /aria-selected="true"/);
  assert.match(script, /ArrowLeft/);
  assert.match(script, /ArrowRight/);
  assert.match(script, /function renderSkeletons\(\)/);
  assert.match(script, /Live catalog is temporarily unavailable/);
  assert.match(script, /searchFeedEnd/);
});

test("Search story rail filters its continuous recommendation feed by canonical category", async () => {
  const script = await read("js/pages/search.js");
  assert.match(script, /data-search-category/);
  assert.match(script, /function filteredProducts\(\)/);
  assert.match(script, /state\.category/);
  assert.match(script, /IntersectionObserver/);
  assert.match(script, /state\.visibleCount \+= 8/);
});
