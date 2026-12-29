import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { isSensitiveSearchQuery } from "../js/core/search-moderation.js";

const root = resolve(import.meta.dirname, "..");
const html = readFileSync(resolve(root, "index.html"), "utf8");
const nav = readFileSync(resolve(root, "js/components/responsive-navigation.js"), "utf8");
const page = readFileSync(resolve(root, "js/pages/marketplace.js"), "utf8");
const css = readFileSync(resolve(root, "css/search-experience.css"), "utf8");
const i18n = readFileSync(resolve(root, "js/components/i18n.js"), "utf8");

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
  assert.match(nav, /id: "explore", label: "Explore", href: "explore\.html"/);
});

test("Quick Discovery shows exactly three curated seeds in each list", () => {
  const recommended = page.match(/const SEARCH_RECOMMENDATIONS = \[([\s\S]*?)\];/);
  const trending = page.match(/const SEARCH_TRENDING = \[([\s\S]*?)\];/);
  assert.ok(recommended);
  assert.ok(trending);
  assert.equal((recommended[1].match(/"[^"]+"/g) || []).length, 3);
  assert.equal((trending[1].match(/"[^"]+"/g) || []).length, 3);
  assert.match(page, /escapeHTML\(translate\(term\)\)/);
  assert.match(page, /data-search-term=/);
  assert.match(css, /grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /@media screen and \(max-width: 560px\)/);
});

test("suggestions use the shared locale dictionary rather than a hard-coded two-language switch", () => {
  assert.match(page, /input\.placeholder = translate\("Search products\.\.\."\)/);
  assert.match(page, /node\.textContent = translate\(source\)/);
  assert.doesNotMatch(page, /const isIndonesian = \(document\.documentElement\.lang/);
  assert.match(i18n, /const searchUiMessages =/);
  assert.match(i18n, /searchUiMaps\[language\]/);
});

test("restricted queries are rejected before the query is committed or placed in history", () => {
  assert.equal(isSensitiveSearchQuery("sad music"), false);
  assert.equal(isSensitiveSearchQuery("Minecraft assets"), false);
  assert.equal(isSensitiveSearchQuery("p.o.r.n"), true);
  assert.equal(isSensitiveSearchQuery("w3ap0n"), true);
  assert.match(page, /if \(isSensitiveSearchQuery\(rawQuery\)\)/);
  assert.match(page, /function rejectSensitiveSearch\(\)/);
  assert.match(page, /if \(isSensitiveSearchQuery\(restoredQuery\)\)/);
  assert.match(page, /const initialSearchBlocked = isSensitiveSearchQuery\(initialSearchQuery\)/);
  assert.match(page, /if \(state\.searchBlocked\) updateSearchUrl\("", \{ replace: true \}\)/);
  assert.match(html, /id="searchPolicyNotice"[^>]*role="alert"/);
});

test("sensitive searches do not render products and display a localized policy notice", () => {
  assert.match(html, /id="searchPolicyNotice"/);
  assert.match(html, /Search can't be completed because it may contain sensitive or restricted terms/);
  assert.match(page, /if \(state\.searchBlocked\) \{/);
  assert.match(page, /grid\.innerHTML=""/);
  assert.match(page, /el\("resultText"\)\.textContent=translate\("Search blocked"\)/);
  assert.match(i18n, /Search can't be completed because it may contain sensitive or restricted terms/);
});

test("Enter submits safe queries and changes only the main content while preserving the footer", () => {
  assert.match(page, /searchForm\?\.addEventListener\("submit"/);
  assert.match(page, /function commitSearch\(value/);
  assert.match(page, /body\.classList\.toggle\("search-results-active", active\)/);
  assert.match(page, /child !== catalogSection/);
  assert.match(page, /renderProducts\(\)/);
  assert.match(page, /function updateSearchUrl\(query/);
  assert.doesNotMatch(page, /setSearchTabView|openSearchTab|location\.hash === "#search"/);
  assert.match(css, /body\.search-results-active #mainContent > :not\(#catalog\)/);
  assert.match(html, /<footer class="market-footer"/);
});

test("search panel stays below the header and remains bounded on smaller screens", () => {
  assert.match(css, /\.market-search-wrap\.is-open \.market-search-suggestions:not\(\[hidden\]\)[\s\S]*?position:\s*absolute/);
  assert.match(css, /max-height:\s*min\(440px, calc\(100dvh - 140px\)\)/);
  assert.match(css, /grid-template-areas:\s*"brand tools"[\s\S]*"search search"/);
  assert.match(css, /@media screen and \(min-width: 901px\) and \(max-width: 1120px\)[\s\S]*?grid-template-columns: minmax\(0, 1fr\) auto/);
  assert.match(css, /market-header-marketplace \.market-search-wrap[\s\S]*?width: 100%[\s\S]*?max-width: none/);
  assert.match(css, /\.market-header-marketplace \.market-search input[\s\S]*?font-size:\s*16px/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});

test("search results retain catalog filters and browser back/forward restoration", () => {
  assert.match(html, /data-feed-mode="latest"/);
  assert.match(html, /id="catalogCategoryFilter"/);
  assert.match(html, /<option value="newest"/);
  assert.match(html, /<option value="oldest"/);
  assert.match(html, /<option value="price-low"/);
  assert.match(html, /<option value="price-high"/);
  assert.match(page, /state\.feedMode===\"latest\"\?\"newest\":state\.sort/);
  assert.match(page, /window\.addEventListener\("popstate"/);
});

test("mobile search remains full width in idle, focused, open, and compact states", () => {
  const workspace = readFileSync(resolve(root, "css/workspace-responsive.css"), "utf8");
  const desktopStart = workspace.lastIndexOf("@media screen and (min-width: 901px)");
  const mobileStart = workspace.indexOf("@media screen and (max-width: 900px)", desktopStart);
  assert.ok(desktopStart >= 0);
  assert.ok(mobileStart > desktopStart);
  const desktopRules = workspace.slice(desktopStart, mobileStart);
  const mobileRules = workspace.slice(mobileStart);
  assert.ok(desktopRules.includes("max-width: min(560px, calc(100vw - 340px))"));
  assert.ok(mobileRules.includes(".market-header-marketplace .market-search-wrap.is-open"));
  assert.ok(mobileRules.includes(".market-header-marketplace .market-search-wrap:focus-within"));
  assert.ok(mobileRules.includes("width: 100%;"));
  assert.ok(mobileRules.includes("max-width: none;"));
  assert.ok(mobileRules.includes("max-height: min(390px, calc(100dvh - 180px))"));
});

test("submitting a mobile search releases the virtual keyboard before scrolling to results", () => {
  const blurIndex = page.indexOf("if (document.activeElement === input) input?.blur();");
  const frameIndex = page.indexOf("window.requestAnimationFrame(() => {", blurIndex);
  const scrollIndex = page.indexOf("catalogSection.scrollIntoView", frameIndex);
  assert.ok(blurIndex >= 0);
  assert.ok(frameIndex > blurIndex);
  assert.ok(scrollIndex > frameIndex);
  assert.ok(page.includes('reduceMotion ? "auto" : "smooth"'));
});

test("storefront loads the corrected search and responsive styles without stale cache keys", () => {
  assert.ok(html.includes("css/search-experience.css?v=9"));
  assert.ok(html.includes("css/workspace-responsive.css?v=4"));
  assert.ok(html.includes("js/pages/marketplace.js?v=14"));
});


test("search wrapper expands smoothly while the other header controls remain static", () => {
  const workspace = readFileSync(resolve(root, "css/workspace-responsive.css"), "utf8");
  const staticRuleIndex = workspace.lastIndexOf(".market-header-marketplace > *,");
  const wrapperMotionIndex = workspace.indexOf(".market-header-marketplace .market-search-wrap {", staticRuleIndex);
  assert.ok(staticRuleIndex >= 0);
  assert.ok(wrapperMotionIndex > staticRuleIndex);
  const wrapperMotion = workspace.slice(wrapperMotionIndex);
  assert.ok(wrapperMotion.includes("width 280ms cubic-bezier(.2, .72, .25, 1)"));
  assert.ok(wrapperMotion.includes("max-width 280ms cubic-bezier(.2, .72, .25, 1)"));
  assert.ok(wrapperMotion.includes(".market-search-wrap:not(.is-open):not(:focus-within)"));
  assert.ok(wrapperMotion.includes("width: calc(100% - 12px)"));
  assert.ok(wrapperMotion.includes(".market-search-wrap.is-open"));
  assert.ok(wrapperMotion.includes(".market-search-wrap:focus-within"));
  assert.ok(wrapperMotion.includes("width: 100%"));
  assert.ok(wrapperMotion.includes("@media (prefers-reduced-motion: reduce)"));
  assert.ok(wrapperMotion.includes("transition: none !important"));
});

test("search wrapper cache key updates after restoring its expand and collapse motion", () => {
  assert.ok(html.includes("css/workspace-responsive.css?v=4"));
});
