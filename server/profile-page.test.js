import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root=new URL("../",import.meta.url);
const read=path=>readFile(new URL(path,root),"utf8");

test("Public creator profile exposes follower, following, product totals and three profile tabs",async()=>{
  const html=await read("profile.html");
  const js=await read("js/pages/profile.js");
  const css=await read("css/profile.css");
  assert.match(html,/js\/pages\/profile\.js\?v=4/);
  assert.match(html,/css\/profile\.css\?v=3/);
  assert.match(html,/responsive-navigation\.js\?v=8/);
  for(const id of ["publicProfileName","profileFollowers","profileFollowing","profileProductCount","publicProfileTabs","publicProfileOverview","publicProfileProducts"])assert.ok(html.includes('id="'+id+'"'));
  for(const tab of ["overview","products","services"])assert.match(html,new RegExp('data-profile-tab="'+tab+'"'));
  assert.match(js,/function toggleFollow\(\)/);
  assert.match(js,/profile_follows/);
  assert.match(css,/@media \(max-width:760px\)/);
});

test("Creator profile products and services are separated using the canonical taxonomy",async()=>{
  const js=await read("js/pages/profile.js");
  assert.match(js,/canonicalCategorySlug/);
  assert.match(js,/isServiceCategory/);
  assert.match(js,/function productsForTab\(\)/);
  assert.match(js,/state\.tab==="services"/);
  assert.match(js,/product\.html\?id=/);
});

test("Explore feed and Profile page use the account-scoped social tables",async()=>{
  const [explore,profile,server]=await Promise.all([read("js/pages/explore.js"),read("js/pages/profile.js"),read("server/index.js")]);
  for(const table of ["profile_follows","product_likes","product_comments"])assert.ok(server.includes(table));
  assert.match(explore,/platform\.from\("product_likes"\)/);
  assert.match(explore,/platform\.from\("product_comments"\)/);
  assert.match(profile,/platform\.from\("profile_follows"\)/);
  assert.match(server,/status='pending'/);
});


test("Account profile route redirects signed-out visitors to sign-in while public creator links remain available", async () => {
  const js = await read("js/pages/profile.js");
  assert.match(js, /if\(!requestedId&&!state\.user\)\{window\.location\.replace\("login\.html\?next=%2Fprofile\.html"\);return;\}/);
  assert.match(js, /const profileId=requestedId\|\|String\(state\.user\.id\)/);
  assert.match(js, /platform\.getProfile\(profileId\)/);
});
