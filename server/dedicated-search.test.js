import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const html = readFileSync(resolve(root, "index.html"), "utf8");
const nav = readFileSync(resolve(root, "js/components/responsive-navigation.js"), "utf8");
const page = readFileSync(resolve(root, "js/pages/marketplace.js"), "utf8");
const css = readFileSync(resolve(root, "css/search-experience.css"), "utf8");

const headerStart = html.indexOf('<header class="market-header market-header-marketplace">');
const headerEnd = html.indexOf("</header>", headerStart);
const header = html.slice(headerStart, headerEnd);

test("search is a real input in the global header, not a dedicated Search page", () => {
  assert.match(header, /<form class="market-search" id="searchForm"/);
  assert.match(header, /id="search"[^>]*type="search"/);
  assert.match(header, /id="searchBtn"/);
  assert.match(header, /id="searchSuggestions"/);
  assert.doesNotMatch(html, /id="searchPage"|id="searchResultsHost"|id="searchTabLaunch"/);
  assert.doesNotMatch(nav, /id: "search"/);
  assert.match(nav, /id: "explore", label: "Explore", href: "index\.html#catalog"/);
});

test("header suggestions float below the search control and can be selected", () => {
  assert.match(css, /\.market-search-wrap\.is-open \.market-search-suggestions:not\(\[hidden\]\)[\s\S]*?position:\s*absolute/);
  assert.match(css, /grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(html, /id="searchRecommended"/);
  assert.match(html, /id="searchTrending"/);
  assert.match(page, /function setSearchSuggestionsOpen\(open\)/);
  assert.match(page, /data-search-term/);
  assert.match(page, /commitSearch\(suggestion\.dataset\.searchTerm\)/);
});

test("Enter submits the query and changes only the main content while preserving the footer", () => {
  assert.match(page, /searchForm\?\.addEventListener\("submit"/);
  assert.match(page, /function commitSearch\(value\)/);
  assert.match(page, /body\.classList\.toggle\("search-results-active", active\)/);
  assert.match(page, /child !== catalogSection/);
  assert.match(page, /renderProducts\(\)/);
  assert.match(page, /function updateSearchUrl\(query/);
  assert.doesNotMatch(page, /setSearchTabView|openSearchTab|location\.hash === "#search"/);
  assert.match(css, /body\.search-results-active #mainContent > :not\(#catalog\)/);
  assert.match(html, /<footer class="market-footer"/);
});

test("results include product, service, latest, category, newest, oldest, and price filters", () => {
  assert.match(html, /data-feed-mode="latest"/);
  assert.match(html, /id="catalogCategoryFilter"/);
  assert.match(html, /<option value="newest"/);
  assert.match(html, /<option value="oldest"/);
  assert.match(html, /<option value="price-low"/);
  assert.match(html, /<option value="price-high"/);
  assert.match(page, /state\.feedMode==="latest"\?"newest":state\.sort/);
  assert.match(page, /window\.addEventListener\("popstate"/);
});

test("portrait header keeps the search input full-width and suggestion panel bounded", () => {
  assert.match(css, /grid-template-areas:[\s\S]*"brand tools"[\s\S]*"search search"/);
  assert.match(css, /\.market-header-marketplace \.market-search-wrap[\s\S]*?width:\s*100%/);
  assert.match(css, /\.market-header-marketplace \.market-search input[\s\S]*?font-size:\s*16px/);
  assert.match(css, /max-height:\s*min\(360px, calc\(100dvh - 140px\)\)/);
});

test("header is centered and search expands horizontally when focused", () => {
  assert.match(css, /grid-template-columns:\s*minmax\(0,\s*1fr\)\s+auto\s+minmax\(0,\s*1fr\)/);
  assert.match(css, /grid-template-areas:\s*"brand search tools"/);
  assert.match(css, /market-search-wrap[\s\S]*?width:\s*clamp\(232px, 27vw, 340px\)/);
  assert.match(css, /market-search-wrap\.is-open[\s\S]*?width:\s*clamp\(340px, 44vw, 560px\)/);
  assert.match(css, /transition:\s*width 420ms cubic-bezier\(\.2, \.72, \.25, 1\)/);
  assert.match(css, /orientation: portrait\) and \(max-width: 900px\)/);
  assert.match(css, /market-search-wrap\.is-open[\s\S]*?width:\s*100%/);
});

test("idle search hint is readable and expands into the full mobile row", () => {
  const mobileCss = readFileSync(resolve(root, "css/mobile-workspace.css"), "utf8");
  const platformCss = readFileSync(resolve(root, "css/responsive-platform.css"), "utf8");
  assert.match(html, /placeholder="Search products\.\.\."/);
  assert.match(css, /width:\s*clamp\(320px, 29vw, 380px\)/);
  assert.match(css, /width:\s*clamp\(440px, 42vw, 520px\)/);
  assert.match(css, /font-size:\s*16px/);
  assert.match(css, /market-header-marketplace \.gicomm-drawer-toggle/);
  assert.match(platformCss, /\.market-footer,[\s\S]*?display:\s*none\s*!important/);
});
