import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const pages = [
  "index.html", "login.html", "signup.html", "dashboard.html",
  "admin.html", "product.html", "payment-result.html", "policies.html",
  "wishlist.html", "messages.html", "search.html", "explore.html", "profile.html"
];

test("all primary Gicomm surfaces load shared mobile navigation and safe-area layout", () => {
  for (const page of pages) {
    const html = readFileSync(resolve(root, page), "utf8");
    assert.match(html, /name="viewport"[^>]*viewport-fit=cover|content="[^"]*viewport-fit=cover"[^>]*name="viewport"/i, page + " must opt into device safe areas");
    assert.ok(html.includes("css/responsive-platform.css?v=5"), page + " must load current responsive styles");
    assert.ok(html.includes("js/components/responsive-navigation.js?v=7"), page + " must load shared navigation");
  }
});

test("bottom navigation has six stable destinations: Home, Explore, Search, Wishlist, Chat, Account", () => {
  const source = readFileSync(resolve(root, "js/components/responsive-navigation.js"), "utf8");
  const ids = [...source.matchAll(/\{ id: "(home|explore|search|wishlist|messages|account)", label:/g)].map((match) => match[1]);
  assert.deepEqual(ids, ["home", "explore", "search", "wishlist", "messages", "account"]);
  assert.doesNotMatch(source, /id: "saved"/);
  assert.doesNotMatch(source, /panel=wishlist|panel=messages/);
  assert.match(source, /href: "explore\.html"/);
  assert.match(source, /href: "search\.html"/);
  assert.match(source, /href: "wishlist\.html"/);
  assert.match(source, /href: "messages\.html"/);
  assert.match(source, /aria-current="page"/);
  assert.match(source, /href: "profile\.html"/);
  assert.match(source, /dashboard\.html/);
});

test("persistent mobile navigation respects safe areas and works in portrait and landscape", () => {
  const css = readFileSync(resolve(root, "css/responsive-platform.css"), "utf8");
  assert.match(css, /\.gicomm-bottom-nav\s*\{\s*display:\s*none\s*!important/);
  assert.match(css, /@media screen and \(max-width: 900px\)/);
  assert.match(css, /\.gicomm-bottom-nav\s*\{[\s\S]*?position:\s*fixed[\s\S]*?display:\s*grid\s*!important/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(css, /grid-template-columns:\s*repeat\(6,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /\.market-footer,[\s\S]*?display:\s*none\s*!important/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});

test("navigation drawer opens from a control, closes by Escape/backdrop, and exposes account destinations", () => {
  const source = readFileSync(resolve(root, "js/components/responsive-navigation.js"), "utf8");
  const index = readFileSync(resolve(root, "index.html"), "utf8");
  assert.match(index, /id="mobileDrawerToggle"/);
  assert.match(source, /id="gicommNavigationDrawer"/);
  assert.match(source, /id="gicommDrawerBackdrop"/);
  assert.match(source, /function openDrawer\(\)/);
  assert.match(source, /function closeDrawer\(/);
  assert.match(source, /event\.key === "Escape"/);
  assert.match(source, /gicommDrawerKeysBound/);
  assert.match(source, /wishlist\.html/);
  assert.match(source, /messages\.html/);
  assert.match(source, /dashboard\.html/);
  assert.match(source, /policies\.html/);
});

test("Wishlist is a real page using existing guest and account persistence", () => {
  const html = readFileSync(resolve(root, "wishlist.html"), "utf8");
  const page = readFileSync(resolve(root, "js/pages/wishlist.js"), "utf8");
  assert.doesNotMatch(html, /http-equiv="refresh"|window\.location\.replace/);
  for (const id of ["wishlistStatus", "wishlistGrid", "wishlistCountAll", "wishlistCountProducts", "wishlistCountServices", "clearWishlistButton", "wishlistRetention", "wishlistAccountLink", "wishlistToast"]) {
    assert.ok(html.includes('id="' + id + '"'), "Wishlist page must include " + id);
  }
  assert.ok(html.includes("js/pages/wishlist.js?v=4"));
  assert.ok(html.includes("css/workspace-responsive.css?v=3"));
  assert.ok(html.includes('id="wishlistSearchInput"'));
  assert.ok(html.includes('id="wishlistSortSelect"'));
  assert.match(page, /state\.coverUrls/);
  assert.match(page, /data-clear-wishlist-filters/);
  assert.match(page, /readGuestWishlist\(\)/);
  assert.match(page, /platform\.from\("saved_products"\)/);
  assert.match(page, /removeGuestProduct\(/);
  assert.match(html, /data-wishlist-filter="all"/);
  assert.match(html, /data-wishlist-filter="products"/);
  assert.match(html, /data-wishlist-filter="services"/);
});

test("Messages is a dedicated non-modal workspace that reuses the existing chat engine", () => {
  const html = readFileSync(resolve(root, "messages.html"), "utf8");
  const page = readFileSync(resolve(root, "js/pages/messages.js"), "utf8");
  const component = readFileSync(resolve(root, "js/components/marketplace-dialogs.js"), "utf8");
  const styles = readFileSync(resolve(root, "css/mobile-workspace.css"), "utf8");
  assert.match(html, /class="storefront messages-page messages-workspace"/);
  assert.match(html, /id="marketplaceDialog" open/);
  for (const id of ["marketplaceDialogTitle", "marketplaceDialogSubtitle", "marketplaceDialogStatus", "marketplaceDialogBody"]) {
    assert.ok(html.includes('id="' + id + '"'), "Messages page must include " + id);
  }
  assert.ok(html.includes("js/pages/messages.js?v=3"));
  assert.ok(html.includes("css/workspace-responsive.css?v=3"));
  assert.ok(page.includes("marketplace-dialogs.js?v=7"));
  assert.match(component, /standaloneMessages/);
  assert.match(component, /dialog\.setAttribute\("open", ""\)/);
  assert.match(component, /message-thread-active/);
  assert.match(component, /window\.location\.assign\("index\.html#home"\)/);
  assert.match(styles, /\.messages-page \.message-workspace/);
  assert.match(styles, /\.messages-page\.message-thread-active \.message-chat-panel/);
  assert.match(styles, /padding-bottom:\s*calc\(76px \+ env\(safe-area-inset-bottom\)\)/);
});

test("storefront uses a tabbed workspace horizontally and dedicated pages in portrait", () => {
  const html = readFileSync(resolve(root, "index.html"), "utf8");
  const page = readFileSync(resolve(root, "js/pages/marketplace.js"), "utf8");
  const responsive = readFileSync(resolve(root, "css/workspace-responsive.css"), "utf8");
  const navigation = readFileSync(resolve(root, "js/components/responsive-navigation.js"), "utf8");
  assert.match(html, /id="marketplaceDialog"/);
  assert.match(html, /id="headerWishlistToggle"/);
  assert.match(html, /id="headerMessagesToggle"/);
  assert.match(html, /data-dialog-mode="wishlist"/);
  assert.match(html, /data-dialog-mode="messages"/);
  assert.match(html, /role="tablist"/);
  assert.ok(html.includes("css/workspace-responsive.css?v=4"));
  assert.match(page, /marketplace-dialogs\.js\?v=7/);
  assert.doesNotMatch(html, /id="headerPopover"|id="accountMenu"/);
  assert.doesNotMatch(page, /headerPopover|headerNotificationsToggle|accountMenu/);
  assert.match(responsive, /max-width: 900px\) and \(orientation: landscape\)/);
  assert.match(responsive, /max-width: 900px\) and \(orientation: portrait\)/);
  assert.match(responsive, /\.gicomm-bottom-nav \{ display: none !important; \}/);
  assert.match(navigation, /href: "wishlist\.html"/);
  assert.match(navigation, /href: "messages\.html"/);
});


test("Explore and Search are separate navigation destinations with different jobs", () => {
  const source = readFileSync(resolve(root, "js/components/responsive-navigation.js"), "utf8");
  const searchPage = readFileSync(resolve(root, "search.html"), "utf8");
  const explorePage = readFileSync(resolve(root, "explore.html"), "utf8");
  const exploreScript = readFileSync(resolve(root, "js/pages/explore.js"), "utf8");
  assert.match(source, /\{ id: "explore", label: "Explore", href: "explore\.html" \}/);
  assert.match(source, /\{ id: "search", label: "Search", href: "search\.html" \}/);
  assert.match(source, /path\.endsWith\("\/explore\.html"\)/);
  assert.match(source, /path\.endsWith\("\/search\.html"\)/);
  assert.doesNotMatch(searchPage, /searchStoryRail|search-story-section|clearSearchCategory/);
  assert.match(explorePage, /id="exploreStoryRail"/);
  assert.match(exploreScript, /function productCard\(product\)/);
});


test("Account navigation opens the user's profile and keeps profile selected on the profile route", () => {
  const source = readFileSync(resolve(root, "js/components/responsive-navigation.js"), "utf8");
  assert.match(source, /\{ id: "account", label: "Account", href: "profile\.html" \}/);
  assert.match(source, /path\.endsWith\("\/profile\.html"\)\) return "account"/);
  assert.match(source, /href="profile\.html" data-drawer-link[^>]*>[\s\S]*?My profile/);
});
