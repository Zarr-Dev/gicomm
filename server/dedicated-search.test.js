import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const html = readFileSync(resolve(root, "index.html"), "utf8");
const nav = readFileSync(resolve(root, "js/components/responsive-navigation.js"), "utf8");
const page = readFileSync(resolve(root, "js/pages/marketplace.js"), "utf8");
const css = readFileSync(resolve(root, "css/search-experience.css"), "utf8");
const responsiveCss = readFileSync(resolve(root, "css/responsive-platform.css"), "utf8");

test("search field lives on its own route rather than the marketplace header or feed", () => {
  assert.match(html, /id="searchPage"/);
  assert.match(html, /id="searchForm"/);
  assert.match(html, /id="searchRecommended"/);
  assert.match(html, /id="searchTrending"/);
  assert.doesNotMatch(html.slice(html.indexOf('<header class="market-header'), html.indexOf("</header>", html.indexOf('<header class="market-header'))), /id="searchForm"/);
  assert.match(html, /id="searchTabLaunch"[^>]*href="#search"/);
  assert.match(html, /css\\/search-experience\\.css\\?v=\\d+/);
});

test("bottom navigation keeps five stable destinations with Search replacing Explore", () => {
  const ids = [...nav.matchAll(/\{ id: "(home|search|saved|messages|account)", label:/g)].map((match) => match[1]);
  assert.deepEqual(ids, ["home", "search", "saved", "messages", "account"]);
  assert.match(nav, /index\.html#search/);
  assert.doesNotMatch(nav, /id: "explore"/);
});

test("search query remains in the edit field and reuses marketplace product filtering", () => {
  assert.match(page, /searchQuery:readStoredSearchQuery\(\)/);
  assert.match(page, /sessionStorage\.setItem\("gicomm-search-query"/);
  assert.match(page, /state\.query = state\.searchQuery/);
  assert.match(page, /function selectSearchTerm/);
  assert.match(page, /renderProducts\(\)/);
  assert.match(page, /function openSearchTab\(\)/);
  assert.match(page, /searchTabLaunch\?\.addEventListener\("click"/);
  assert.match(page, /window\.dispatchEvent\(new Event\("gicomm:navigationchange"\)\)/);
});

test("dedicated search layout has compact portrait controls without changing landscape rules", () => {
  assert.match(css, /\.market-search-page/);
  assert.match(css, /@media screen and \(orientation: portrait\) and \(max-width: 900px\)/);
  assert.match(css, /font-size:\s*16px/);
  assert.match(css, /grid-template-columns:\s*minmax\(0,\s*1fr\)/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});

test("Search always shows real catalog products underneath discovery, including an empty query", () => {
  assert.match(page, /const SEARCH_FEATURED_LIMIT = 8/);
  assert.match(page, /if \(catalogSection\.parentNode !== searchResultsHost\) searchResultsHost\.append\(catalogSection\)/);
  assert.match(page, /catalogSection\.hidden = false/);
  assert.match(page, /searchResultsHost\.hidden = false/);
  assert.match(page, /Featured products for you/);
  assert.match(page, /Produk pilihan untukmu/);
});


test("portrait header gives Search a full-width row and keeps its label visible", () => {
  assert.match(css, /grid-template-areas:[\s\S]*"brand tools"[\s\S]*"search search"/);
  assert.match(css, /\.market-header-marketplace \.market-search-launch[\s\S]*?width:\s*100%/);
  assert.match(css, /\.market-header-marketplace \.market-search-launch span[\s\S]*?display:\s*inline/);
  assert.match(css, /min-height:\s*45px/);
});

test("shared responsive stylesheet keeps key Gicomm surfaces within compact viewports", () => {
  assert.match(responsiveCss, /overflow-x:\s*clip/);
  assert.match(responsiveCss, /body\.storefront \.market-footer-main/);
  assert.match(responsiveCss, /\.marketplace-dialog/);
  assert.match(responsiveCss, /\.admin-shell \.admin-main/);
});
