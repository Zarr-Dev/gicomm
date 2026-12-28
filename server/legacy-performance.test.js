import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { isLowPerformanceDevice } from "../js/components/interactions.js";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("legacy profile detector selects reduced-effects mode for constrained devices", () => {
  assert.equal(isLowPerformanceDevice({ hardwareConcurrency: 2, deviceMemory: 2 }), true);
  assert.equal(isLowPerformanceDevice({ hardwareConcurrency: 4, deviceMemory: 8 }), true);
  assert.equal(isLowPerformanceDevice({ hardwareConcurrency: 8, deviceMemory: 16 }), false);
  assert.equal(isLowPerformanceDevice({ hardwareConcurrency: 8, deviceMemory: 8, connection: { saveData: true } }), true);
  assert.equal(isLowPerformanceDevice({ hardwareConcurrency: 8, deviceMemory: 8, connection: { effectiveType: "2g" } }), true);
  assert.equal(isLowPerformanceDevice({ hardwareConcurrency: 8, deviceMemory: 8, connection: { effectiveType: "3g" } }), false);
});

test("marketplace header does not run scroll-driven layout morphs", async () => {
  const [script, css] = await Promise.all([
    read("js/pages/marketplace.js"),
    read("css/ui-consistency.css"),
  ]);
  assert.doesNotMatch(script, /initMarketplaceHeaderScroll/);
  assert.match(css, /body\.storefront \.market-header-marketplace[\s\S]*?backdrop-filter: blur\(7px\)/);
  assert.match(css, /body\.storefront \.market-header-marketplace\.is-compact[\s\S]*?width: 100% !important/);
  assert.match(css, /transition: background-color 140ms ease, border-color 140ms ease, box-shadow 140ms ease/);
});

test("legacy mode removes backdrop sampling and reveal animation work", async () => {
  const [interaction, css] = await Promise.all([
    read("js/components/interactions.js"),
    read("css/ui-consistency.css"),
  ]);
  assert.match(interaction, /hardwareConcurrency/);
  assert.match(interaction, /deviceMemory/);
  assert.match(interaction, /document\.body\.classList\.toggle\("low-performance-device", lowPower\)/);
  assert.match(css, /body\.low-performance-device \.market-header-marketplace[\s\S]*?backdrop-filter: none !important/);
  assert.match(css, /body\.low-performance-device \[data-reveal\][\s\S]*?animation: none !important/);
  assert.match(css, /body\.low-performance-device::before[\s\S]*?filter: none !important/);
});

test("product covers are requested only near the viewport with bounded concurrency", async () => {
  const script = await read("js/pages/marketplace.js");
  assert.match(script, /new IntersectionObserver/);
  assert.match(script, /rootMargin: "280px 0px"/);
  assert.match(script, /return document\.body\.classList\.contains\("low-performance-device"\) \? 2 : 3/);
  assert.match(script, /image\.loading = "lazy"/);
  assert.match(script, /image\.fetchPriority = "low"/);
});

test("product list cards contain no wishlist action or unnecessary metadata", async () => {
  const script = await read("js/pages/marketplace.js");
  const renderer = script.slice(script.indexOf("function renderProducts"), script.indexOf("const coverLoadQueue"));
  assert.ok(renderer.includes("market-product-cover"));
  assert.ok(renderer.includes("market-product-info"));
  assert.ok(renderer.includes("market-product-price"));
  assert.ok(renderer.includes("market-product-seller"));
  assert.ok(renderer.includes("market-product-rating"));
  assert.doesNotMatch(renderer, /data-save|market-product-save|market-product-tags|description|DEMO LISTING/);
});

test("category quick links render exactly the twelve canonical categories without an extra All button", async () => {
  const script = await read("js/pages/marketplace.js");
  const renderer = script.slice(script.indexOf("function renderCategories"), script.indexOf("function visibleProducts"));
  const visuals = script.slice(script.indexOf("const CATEGORY_VISUALS"), script.indexOf("const DEFAULT_CAMPAIGN_BANNERS"));
  const iconCount = [...visuals.matchAll(/accent:"#[0-9a-f]{6}",icon:/gi)].length;
  assert.equal(iconCount, 12);
  assert.match(renderer, /Object\.keys\(CATEGORY_VISUALS\)/);
  assert.match(renderer, /const categoryButtons = orderedCategories\.map/);
  assert.match(renderer, /canonicalCategorySlug\(category\.slug \|\| category\.name\)/);
  const quickLinks = renderer.slice(renderer.indexOf("const categoryButtons"), renderer.indexOf('el("categoryList").innerHTML'));
  assert.doesNotMatch(quickLinks, /allVisual|allButton|All categories/);
  assert.match(renderer, /categoryFilter\.innerHTML = '<option value="all">All categories<\/option>'/);
});
