import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("social tables persist follows, likes and comments with unique account ownership", async () => {
  const schema = await read("server/db.js");
  assert.match(schema, /CREATE TABLE IF NOT EXISTS profile_follows[\s\S]*?PRIMARY KEY\(follower_id, followed_id\)/);
  assert.match(schema, /CREATE TABLE IF NOT EXISTS product_likes[\s\S]*?PRIMARY KEY\(user_id, product_id\)/);
  assert.match(schema, /CREATE TABLE IF NOT EXISTS product_comments[\s\S]*?status TEXT NOT NULL DEFAULT 'pending'/);
  assert.match(schema, /idx_profile_follows_followed/);
  assert.match(schema, /idx_product_likes_product/);
  assert.match(schema, /idx_product_comments_feed/);
});

test("social API actions are restricted to the signed-in account", async () => {
  const server = await read("server/index.js");
  assert.match(server, /profile_follows[\s\S]*?requireUser\(user\)[\s\S]*?follower_id,followed_id/);
  assert.match(server, /product_likes[\s\S]*?requireUser\(user\)[\s\S]*?user_id,product_id/);
  assert.match(server, /product_comments[\s\S]*?requireUser\(user\)[\s\S]*?status,created_at/);
  assert.match(server, /profile_follows[\s\S]*?SELECT id FROM profiles WHERE id=\? LIMIT 1/);
  assert.match(server, /profile_follows[\s\S]*?WHERE follower_id=\? AND followed_id=\?/);
  assert.match(server, /product_likes[\s\S]*?WHERE user_id=\? AND product_id=\?/);
});

test("product comments are content-checked and remain pending until admin moderation", async () => {
  const server = await read("server/index.js");
  assert.match(server, /inspectMarketplaceContent\(\{title:"Product comment",body:commentBody\}\)/);
  assert.match(server, /'pending'/);
  assert.match(server, /if\(table==="product_comments"\)\{\s*requireRole\(user,\["admin"\]\)/);
  assert.match(server, /Only comment moderation status can be changed/);
  assert.match(server, /status='published' OR \(user_id=\? AND status='pending'\)/);
});

test("demo actions are clearly marked and never write account social tables", async () => {
  const explore = await read("js/pages/explore.js");
  assert.match(explore, /DEMO LISTING · SAMPLE DATA/);
  assert.match(explore, /if\(product\.is_demo\)/);
  assert.match(explore, /Demo products do not record real likes/);
  assert.match(explore, /Comments are not enabled for demo listings/);
  assert.match(explore, /Sign in to follow creators/);
});

test("creator profile counts use the shared follow graph and canonical product service split", async () => {
  const profile = await read("js/pages/profile.js");
  assert.match(profile, /getCount\("profile_follows","followed_id",profileId\)/);
  assert.match(profile, /getCount\("profile_follows","follower_id",profileId\)/);
  assert.match(profile, /function productsForTab\(\)/);
  assert.match(profile, /state\.tab==="products"/);
  assert.match(profile, /state\.tab==="services"/);
});


test("Admin exposes a moderation queue for pending Explore product comments", async () => {
  const [html, script] = await Promise.all([
    read("admin.html"),
    read("js/pages/admin.js"),
  ]);
  assert.ok(html.includes('data-panel="comments"'));
  assert.ok(html.includes('id="panel-comments"'));
  assert.ok(html.includes('id="productCommentRows"'));
  assert.ok(html.includes('id="refreshProductComments"'));
  assert.match(script, /async function loadProductComments\(\)/);
  assert.match(script, /\.eq\("status","pending"\)/);
  assert.match(script, /data-comment-moderation/);
  assert.match(script, /update\(\{status\}\)/);
  assert.match(script, /"\[data-comment-moderation\]"/);
  assert.match(script, /event\.target\.closest\(\[[\s\S]*?\]\.join\(","\)/);
});


test("Public creator profile endpoint exposes only public identity fields", async () => {
  const server = await read("server/index.js");
  const routeStart = server.indexOf('if(req.method==="GET"&&url.pathname.startsWith("/api/profile/"))');
  const routeEnd = server.indexOf('const profileUpdateMatch', routeStart);
  const route = server.slice(routeStart, routeEnd);
  assert.ok(routeStart >= 0 && routeEnd > routeStart);
  assert.doesNotMatch(route, /requireUser\(user\)/);
  assert.match(route, /SELECT id,username,display_name,avatar_path,bio,website_url,created_at,updated_at/);
  assert.match(route, /if\(isOwner\|\|isAdmin\)/);
  assert.match(route, /favorite_categories/);
  assert.match(route, /discovery_source/);
});

test("Profile page uses the shared Gicomm account profile rather than the public Supabase profiles table", async () => {
  const profile = await read("js/pages/profile.js");
  assert.match(profile, /platform\.getProfile\(profileId\)/);
  assert.doesNotMatch(profile, /querySupabasePublicCatalog\(\{table:"profiles"/);
  assert.match(profile, /state\.isDemoUser\|\|profile\.is_demo===true/);
});


test("profile follower and following counts use exact SQL aggregation rather than capped row fetch", async () => {
  const server = await read("server/index.js");
  assert.match(server, /if\(body\.head\)\s*\{\s*const countSql="SELECT COUNT\(\*\) AS total FROM "\+sqlTable\+safeWhere\.sql/);
  assert.match(server, /db\.prepare\(countSql\)\.get\(\.\.\.safeWhere\.params\)/);
});

test("follow writes require an existing public creator profile and reject self-follow", async () => {
  const server = await read("server/index.js");
  assert.match(server, /if\(followedId===actor\.id\) throw new HttpError\(409/);
  assert.match(server, /SELECT id FROM profiles WHERE id=\? LIMIT 1/);
  assert.match(server, /PROFILE_NOT_FOUND/);
});


test("Explore shows only the signed-in account's own like and saved states", async () => {
  const explore = await read("js/pages/explore.js");
  assert.match(explore, /product_likes"\)\.select\("product_id"\)\.eq\("user_id",state\.user\.id\)/);
  assert.match(explore, /saved_products"\)\.select\("product_id"\)\.eq\("user_id",state\.user\.id\)/);
  assert.match(explore, /product_likes"\)\.delete\(\)\.eq\("user_id",state\.user\.id\)/);
  assert.match(explore, /saved_products"\)\.delete\(\)\.eq\("user_id",state\.user\.id\)/);
});
