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
  assert.ok(messages.includes("workspace-responsive.css?v=4"));
  assert.ok(messages.includes("css/visual-consistency.css?v=2"));
  assert.ok(wishlist.includes("css/visual-consistency.css?v=2"));
  assert.ok(messages.includes("marketplace-window-refinement.css?v=1"));
  assert.ok(wishlist.includes("marketplace-window-refinement.css?v=1"));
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
  assert.match(interactions, /direction < 0[\s\S]*?remove\("is-compact"\)/);
  assert.match(responsiveCss, /transition:[\s\S]*?cubic-bezier\(\.16,1,\.3,1\)/);
  assert.match(responsiveCss, /max-width: 900px\) and \(orientation: landscape\)/);
  assert.match(responsiveCss, /max-width: 900px\) and \(orientation: portrait\)/);
  assert.match(marketCss, /\.market-header-marketplace\.is-compact[\s\S]*?border-radius: 999px/);
  assert.match(dashboardCss, /\.account-dashboard > \.dash-header\.is-compact[\s\S]*?border-radius: 999px/);
  assert.match(workspaceCss, /\.wishlist-header\.is-compact[\s\S]*?border-radius: 999px/);
  assert.match(workspaceCss, /\.messages-page-header\.is-compact[\s\S]*?border-radius: 999px/);
  assert.doesNotMatch(marketPage, /initMarketplaceHeaderScroll/);
  for (const page of [dashPage, wishPage, messagePage]) {
    assert.match(page, /initMarketplaceHeaderScroll/);
  }
});

test("portrait Messages uses a vertical contact inbox and a separate full-screen chat view", async () => {
  const [responsive, mobile, experience, messages, component] = await Promise.all([
    read("css/workspace-responsive.css"),
    read("css/mobile-workspace.css"),
    read("css/gicomm-experience.css"),
    read("messages.html"),
    read("js/components/marketplace-dialogs.js"),
  ]);
  assert.ok(responsive.includes("flex-direction: column !important"));
  assert.ok(responsive.includes("overflow-x: hidden !important"));
  assert.ok(responsive.includes("overflow-y: auto !important"));
  assert.ok(responsive.includes(".messages-page.message-thread-active .message-sidebar"));
  assert.ok(responsive.includes(".messages-page.message-thread-active .message-chat-panel"));
  assert.ok(responsive.includes("max-height: min(62dvh, 580px) !important"));
  assert.ok(experience.includes("@media (max-width: 760px)"));
  assert.ok(experience.includes("overflow-x: auto"));
  assert.ok(messages.includes("workspace-responsive.css?v=4"));
  assert.ok(component.includes('data-message-back'));
  assert.ok(mobile.includes(".messages-page.message-thread-active .message-chat-panel"));
});

test("Messages header children remain still while only the outer header shell resizes", async () => {
  const css = await read("css/workspace-responsive.css");
  assert.ok(css.includes("width 240ms linear"));
  assert.ok(css.includes(".market-header-marketplace > *"));
  assert.ok(css.includes("transition: none !important"));
  assert.ok(css.includes("transform: none !important"));
  assert.ok(css.includes("flex-basis: 54px"));
  assert.ok(css.includes(".messages-page .gicomm-bottom-nav"));
  assert.ok(css.includes("min-height: calc(72px + env(safe-area-inset-bottom))"));
  assert.ok(css.includes(".messages-page.message-thread-active .messages-standalone-dialog .marketplace-dialog-header"));
});
