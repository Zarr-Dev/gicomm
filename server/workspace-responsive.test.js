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
  assert.match(interactions, /direction < 0[\s\S]*?remove\("is-compact"\)/);
  assert.match(responsiveCss, /transition:[\s\S]*?cubic-bezier\(\.16,1,\.3,1\)/);
  assert.match(responsiveCss, /max-width: 900px\) and \(orientation: landscape\)/);
  assert.match(responsiveCss, /max-width: 900px\) and \(orientation: portrait\)/);
  assert.match(marketCss, /\.market-header-marketplace\.is-compact[\s\S]*?border-radius: 999px/);
  assert.match(dashboardCss, /\.account-dashboard > \.dash-header\.is-compact[\s\S]*?border-radius: 999px/);
  assert.match(workspaceCss, /\.wishlist-header\.is-compact[\s\S]*?border-radius: 999px/);
  assert.match(workspaceCss, /\.messages-page-header\.is-compact[\s\S]*?border-radius: 999px/);
  for (const page of [marketPage, dashPage, wishPage, messagePage]) {
    assert.match(page, /initMarketplaceHeaderScroll\(\)/);
  }
});

test("portrait Messages uses a vertical contact inbox and a separate full-screen chat view", async () => {
  const [responsive, mobile, experience, messages] = await Promise.all([
    read("css/workspace-responsive.css"),
    read("css/mobile-workspace.css"),
    read("css/gicomm-experience.css"),
    read("messages.html"),
  ]);
  assert.match(responsive, /orientation: portrait[\\s\\S]*?message-conversation-list[\\s\\S]*?flex-direction: column !important/);
  assert.match(responsive, /message-conversation-list[\\s\\S]*?overflow-x: hidden !important[\\s\\S]*?overflow-y: auto !important/);
  assert.match(responsive, /message-thread-active \\.message-sidebar[\\s\\S]*?display: none !important/);
  assert.match(responsive, /message-thread-active \\.message-chat-panel[\\s\\S]*?display: flex !important/);
  assert.match(responsive, /message-composer-wrap[\\s\\S]*?flex: 0 0 auto/);
  assert.match(experience, /@media \\(max-width: 760px\\)[\\s\\S]*?overflow-x: auto/);
  assert.match(messages, /workspace-responsive\\.css\\?v=2/);
  assert.match(mobile, /data-message-back/);
});

test("Messages header children remain still while only the outer header shell resizes", async () => {
  const css = await read("css/workspace-responsive.css");
  assert.match(css, /market-header-marketplace,\\s*\\n?messages-page \\.messages-page-header[\\s\\S]*?240ms linear/);
  assert.match(css, /market-header-marketplace > \\*,[\\s\\S]*?transition: none !important;[\\s\\S]*?transform: none !important/);
  assert.match(css, /messages-page-header is-compact[\\s\\S]*?flex-basis: 54px/);
  assert.match(css, /messages-page \\.gicomm-bottom-nav[\\s\\S]*?min-height: calc\\(72px/);
});
