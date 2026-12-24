import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("Explore is a dedicated creator discovery feed with swipeable creator stories", async () => {
  const html = await read("explore.html");
  const script = await read("js/pages/explore.js");
  const css = await read("css/explore.css");
  for (const id of ["exploreStoryRail", "exploreFeedTabs", "exploreFeed", "exploreFeedSentinel", "exploreCommentsDialog", "exploreCommentForm"]) {
    assert.ok(html.includes('id="' + id + '"'), "Missing Explore feature mount: " + id);
  }
  assert.match(html, /responsive-navigation\.js\?v=7/);
  assert.match(html, /js\/pages\/explore\.js\?v=4/);
  assert.match(html, /css\/explore\.css\?v=3/);
  assert.match(script, /data-explore-story/);
  assert.match(script, /function productCard\(product\)/);
  assert.match(css, /\.explore-card-backdrop/);
  assert.match(css, /filter:blur\(24px\)/);
  assert.match(css, /@media \(max-width:680px\)/);
  assert.match(css, /filter:blur\(18px\)/);
  assert.match(css, /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
});

test("Explore cards expose creator, price, rating, comments, likes, sharing and wishlist", async () => {
  const script = await read("js/pages/explore.js");
  for (const marker of ["explore-card-creator", "explore-card-price", "explore-card-rating", "explore-card-actions", 'data-explore-action="like"', 'data-explore-action="comment"', 'data-explore-action="share"', 'data-explore-action="wishlist"']) {
    assert.ok(script.includes(marker), "Missing Explore card capability: " + marker);
  }
  assert.match(script, /function openProduct\(productId\)/);
  assert.match(script, /product\.html\?id=/);
  assert.match(script, /data-open-product/);
});

test("Explore social writes require a real signed-in account and demo interactions are not counted", async () => {
  const script = await read("js/pages/explore.js");
  assert.match(script, /if\(product\.is_demo\)/);
  assert.match(script, /if\(!state\.user\|\|state\.isDemoUser\)/);
  assert.match(script, /platform\.from\("product_likes"\)/);
  assert.match(script, /platform\.from\("product_comments"\)/);
  assert.match(script, /platform\.from\("profile_follows"\)/);
  assert.match(script, /status="pending"|pending/);
});

test("Home owns the circular category browser while Search contains no category rail", async () => {
  const home = await read("index.html");
  const categoryCss = await read("css/home-category-discovery.css");
  const search = await read("search.html");
  const searchScript = await read("js/pages/search.js");
  assert.ok(home.includes('id="categoryList"'));
  assert.ok(home.includes("home-category-discovery.css?v=1"));
  assert.match(categoryCss, /grid-template-columns: repeat\(6, minmax\(0, 1fr\)\)/);
  assert.doesNotMatch(search, /searchStoryRail|search-story-section|clearSearchCategory/);
  assert.doesNotMatch(searchScript, /buildStoryRail|activateCategory/);
});

test("Explore route is added to the persistent six-destination mobile navigation", async () => {
  const route = JSON.parse(await read("vercel.json"));
  const nav = await read("js/components/responsive-navigation.js");
  assert.ok(route.routes.some(item => item.src === "/explore" && item.dest === "/explore.html"));
  assert.match(nav, /id: "explore", label: "Explore", href: "explore\.html"/);
  assert.match(nav, /repeat\(6, minmax\(0, 1fr\)\)/);
});
