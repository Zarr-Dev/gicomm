import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const server = await readFile(new URL("../server/index.js", import.meta.url), "utf8");
const adapter = await readFile(new URL("../js/adapters/api.js", import.meta.url), "utf8");
const dashboard = await readFile(new URL("../js/pages/dashboard.js", import.meta.url), "utf8");
const html = await readFile(new URL("../dashboard.html", import.meta.url), "utf8");
const css = await readFile(new URL("../css/buyer-dashboard.css", import.meta.url), "utf8");
const searchCss = await readFile(new URL("../css/search-experience.css", import.meta.url), "utf8");
const interactions = await readFile(new URL("../js/components/interactions.js", import.meta.url), "utf8");

test("profile avatar upload is authenticated, same-origin, size-limited, and MIME-validated", () => {
  assert.match(server, /MAX_PROFILE_AVATAR = 5 \* 1024 \* 1024/);
  assert.match(server, /async function uploadProfileAvatar\(req,res,user,profileId\)/);
  assert.match(server, /sameOrigin\(req\)/);
  assert.match(server, /const actor=requireUser\(user\)/);
  assert.match(server, /profileId!==actor\.id&&actor\.role!=="admin"/);
  assert.match(server, /"image\/jpeg"/);
  assert.match(server, /"image\/png"/);
  assert.match(server, /"image\/webp"/);
  assert.match(server, /PROFILE_AVATAR_INVALID/);
  assert.match(server, /UPDATE profiles SET avatar_path=\?,updated_at=\? WHERE id=\?/);
});

test("profile avatar media is linked to a profile row and constrained to a safe filename", () => {
  assert.match(server, /function serveProfileAvatar\(req,res,filename\)/);
  assert.match(server, /SELECT 1 FROM profiles WHERE avatar_path=\? LIMIT 1/);
  assert.match(server, /profile-avatars/);
  assert.match(server, /profileAvatarUploadMatch/);
  assert.match(server, /profileAvatarMediaMatch/);
  assert.match(adapter, /async uploadProfileAvatar\(userId, file\)/);
  assert.match(adapter, /\/profile\/.*\/avatar/);
});

test("dashboard profile editor supports image preview, persistent upload, and completion progress", () => {
  assert.match(html, /id="profileAvatarInput"[^>]*type="file"/);
  assert.match(html, /id="profileAvatarImage"/);
  assert.match(html, /id="dashboardHeaderAvatarImage"/);
  assert.match(dashboard, /URL\.createObjectURL\(file\)/);
  assert.match(dashboard, /platform\.uploadProfileAvatar\(user\.id, selectedAvatarFile\)/);
  assert.match(dashboard, /Profile and photo saved successfully\./);
  assert.match(dashboard, /if \(upload\.error\) throw upload\.error/);
  assert.match(adapter, /Profile image upload failed/);
  assert.match(dashboard, /authContext\.profile = \{/);
  assert.match(dashboard, /profileAvatarInput\?\.addEventListener\("change"/);
  assert.match(css, /\.big-avatar-wrap/);
  assert.match(css, /\.profile-avatar-upload/);
  assert.match(css, /\.big-avatar img\[hidden\]/);
});

test("account dashboard header is edge-to-edge with responsive shortcuts and a mobile drawer control", () => {
  assert.match(html, /class="dash-header"/);
  assert.match(html, /class="dash-header-links"/);
  assert.match(html, /id="mobileDrawerToggle"/);
  assert.match(css, /\.account-dashboard > \.dash-header[\s\S]*?width: 100%/);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.account-dashboard \.dash-drawer-toggle \{ display: grid; \}/);
});

test("marketplace search has one clear control and a full-width responsive header", () => {
  assert.match(searchCss, /::-webkit-search-cancel-button/);
  assert.match(searchCss, /input\[type="search"\][\s\S]*?-webkit-appearance: none/);
  assert.match(searchCss, /\.market-header-marketplace[\s\S]*?width: 100%/);
  assert.match(searchCss, /\.market-header-marketplace \.market-search \.market-search-clear[\s\S]*?background: transparent !important/);
});

test("shared page headers receive the scroll-triggered liquid glass state", () => {
  assert.match(interactions, /\.market-header-marketplace, \.dash-header, \.admin-topbar/);
  assert.match(interactions, /const pageScrolled = window\.scrollY >= threshold/);
  assert.match(interactions, /pageScrolled \|\| conversationScrolled/);
  assert.match(css, /\.account-dashboard > \.dash-header\.is-compact/);
  assert.match(searchCss, /\.market-header-marketplace\.is-compact/);
});
