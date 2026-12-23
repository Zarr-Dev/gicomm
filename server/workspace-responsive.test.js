import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("canonical category taxonomy is used by the marketplace and listing category IDs are remapped", async () => {
  const [page, taxonomy] = await Promise.all([
    read("js/pages/marketplace.js"),
    read("js/core/category-taxonomy.js"),
  ]);
  assert.match(page, /completeCategoryTaxonomy\(liveCategories\)/);
  assert.match(page, /taxonomy\.idAliases\.get\(product\.category_id\)/);
  assert.match(page, /canonicalCategorySlug\(slug\)/);
  assert.match(taxonomy, /music-audio/);
  assert.match(taxonomy, /films-media/);
  assert.match(taxonomy, /consulting-coaching/);
});

test("Wishlist and Chat pages use the responsive standalone workspace stylesheet", async () => {
  const [wishlist, messages, css] = await Promise.all([
    read("wishlist.html"),
    read("messages.html"),
    read("css/mobile-workspace.css"),
  ]);
  assert.match(wishlist, /css\/mobile-workspace\.css\?v=3/);
  assert.match(messages, /css\/mobile-workspace\.css\?v=3/);
  assert.match(css, /\.wishlist-page \.wishlist-grid[\s\S]*?grid-template-columns: repeat\(auto-fill/);
  assert.match(css, /body\.messages-page\.messages-workspace[\s\S]*?height: 100dvh/);
  assert.match(css, /\.messages-page \.messages-main[\s\S]*?min-height: 0/);
  assert.match(css, /\.messages-page \.message-workspace[\s\S]*?grid-template-columns: minmax\(260px, 330px\)/);
  assert.match(css, /\.messages-page\.message-thread-active \.message-sidebar/);
});

test("Marketplace, Dashboard, Chat, and Wishlist headers enter the dynamic-island state on scroll", async () => {
  const [interactions, marketCss, dashboardCss, workspaceCss, responsiveCss, marketPage, dashPage, wishPage, messagePage] = await Promise.all([
    read("js/components/interactions.js"),
    read("css/search-experience.css"),
    read("css/buyer-dashboard.css"),
    read("css/mobile-workspace.css"),
    read("css/workspace-responsive.css"),
    read("js/pages/marketplace.js"),
    read("js/pages/dashboard.js"),
    read("js/pages/wishlist.js"),
    read("js/pages/messages.js"),
  ]);
  assert.match(interactions, /\.messages-page-header/);
  assert.match(interactions, /const pageScrolled = window\.scrollY >= threshold/);
  assert.match(interactions, /pageScrolled \|\| conversationScrolled/);
  assert.match(interactions, /const directionThreshold = 7/);
  assert.match(interactions, /direction < 0[\\s\\S]*?remove\\("is-compact"\\)/);
  assert.match(responsiveCss, /transition:[\\s\\S]*?cubic-bezier\\(\\.16,1,\\.3,1\\)/);
  assert.match(responsiveCss, /max-width: 900px\\) and \\(orientation: landscape\\)/);
  assert.match(responsiveCss, /max-width: 900px\\) and \\(orientation: portrait\\)/);
  assert.match(marketCss, /\.market-header-marketplace\.is-compact[\s\S]*?border-radius: 999px/);
  assert.match(dashboardCss, /\.account-dashboard > \.dash-header\.is-compact[\s\S]*?border-radius: 999px/);
  assert.match(workspaceCss, /\.wishlist-header\.is-compact[\s\S]*?border-radius: 999px/);
  assert.match(workspaceCss, /\.messages-page-header\.is-compact[\s\S]*?border-radius: 999px/);
  for (const page of [marketPage, dashPage, wishPage, messagePage]) {
    assert.match(page, /initMarketplaceHeaderScroll\(\)/);
  }
});
