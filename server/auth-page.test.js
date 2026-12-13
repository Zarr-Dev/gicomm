import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../login.html", import.meta.url), "utf8");
const css = await readFile(new URL("../css/auth-refinement.css", import.meta.url), "utf8");
const script = await readFile(new URL("../js/pages/auth.js", import.meta.url), "utf8");

test("authentication page has unique IDs and all core form controls", () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, "Login page contains duplicate IDs");
  for (const id of [
    "loginForm", "displayName", "username", "email", "password", "confirmPassword", "acceptTerms",
    "togglePassword", "authMessage", "signup", "forgot"
  ]) {
    assert.ok(ids.includes(id), "Missing authentication control: " + id);
  }
});

test("all credential fields use the refined input control", () => {
  assert.match(html, /class="auth-input-control"[\s\S]*?id="displayName"/);
  assert.match(html, /class="auth-input-control"[\s\S]*?id="username"/);
  assert.match(html, /class="auth-input-control"[\s\S]*?id="email"/);
  assert.match(html, /class="auth-input-control auth-password-control"[\s\S]*?id="password"/);
  assert.match(html, /class="auth-input-control"[\s\S]*?id="confirmPassword"/);
  assert.match(html, /class="auth-input-icon"/);
  assert.match(html, /class="auth-password-toggle"/);
});

test("signup wizard validates matching twelve-character passwords and mandatory policy consent", () => {
  assert.match(script, /setCustomValidity\(/);
  assert.match(script, /Passwords do not match/);
  assert.match(html, /id="signupPassword" autocomplete="new-password" minlength="12"/);
  assert.match(script, /if \(signupStep === 2\) refreshAuthFieldStates\(\)/);
  assert.match(script, /if \(!validateSignupStep\(\)\) return/);
  assert.match(html, /id="acceptTerms" type="checkbox" required/);
});

test("form controls expose interactive valid and invalid states", () => {
  assert.match(script, /syncAuthFieldState/);
  assert.match(script, /addEventListener\("input"/);
  assert.match(script, /addEventListener\("blur"/);
  assert.match(css, /\.auth-input-control:focus-within::before/);
  assert.match(css, /\.auth-input-control\.is-valid/);
  assert.match(css, /\.auth-input-control\.is-invalid/);
});

test("signup wizard exposes distinct steps while sign-in and recovery controls remain separate", () => {
  assert.match(css, /body\.auth\s+\[hidden\]\s*\{\s*display:\s*none\s*!important;/);
  assert.match(html, /id="signupForm" class="signup-chat" hidden/);
  assert.match(html, /data-signup-panel="0"/);
  assert.match(html, /data-signup-panel="4" hidden/);
  assert.match(html, /data-signup-panel="5" hidden/);
  assert.match(html, /data-signup-step="5" aria-label="Step 6: Finish"/);
  assert.match(html, /id="signupProgress"/);
  assert.match(html, /id="signupChatTranscript"/);
  assert.match(html, /id="signupCategoryOptions"/);
  assert.match(html, /id="confirmPasswordField" class="auth-field" hidden/);
  assert.match(html, /id="recoveryConfirmPassword"/);
});

test("auth visual uses orbit, floating cards, sparkles and pointer parallax", () => {
  assert.match(html, /data-auth-art/);
  assert.match(html, /auth-art-orbit-c/);
  assert.match(html, /auth-art-spark-one/);
  assert.match(css, /@keyframes auth-orbit-spin/);
  assert.match(css, /@keyframes auth-card-float-main/);
  assert.match(css, /@keyframes auth-spark-pulse/);
  assert.match(script, /addEventListener\("pointermove"/);
  assert.match(script, /--auth-parallax-x/);
  assert.match(script, /pointerleave/);
});

test("auth visual and field motion respect reduced-motion preference", () => {
  assert.match(script, /matchMedia\("\(prefers-reduced-motion: reduce\)"\)/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.auth-art-card-main/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?animation:\s*none !important/);
});

test("Join layout scrolls naturally and never clips signup on short or narrow screens", () => {
  assert.match(css, /html:has\(body\.auth\)\s*\{[^}]*overflow-y:\s*auto/s);
  assert.match(css, /body\.auth\s*\{[^}]*height:\s*auto;[^}]*overflow:\s*visible/s);
  assert.match(css, /\.auth-page\s*\{[^}]*max-height:\s*none;[^}]*overflow:\s*visible/s);
  assert.match(css, /\.auth-card\s*\{[^}]*padding:/s);
  assert.match(css, /@media\s*\(max-width:\s*520px\)/);
  assert.match(css, /@media\s*\(max-width:\s*520px\)\s*and\s*\(max-height:\s*700px\)/);
  assert.match(css, /body\.auth\[data-auth-mode="signup"\]/);
  assert.match(css, /grid-template-areas:[\s\S]*?"name username"[\s\S]*?"submit submit"/);
  assert.match(css, /body\.auth\[data-auth-mode="signup"\]\s+\.auth-visual\s*\{\s*display:\s*none;/);
});

test("storefront provides a safe-area-aware bottom navigation on narrow screens", async () => {
  const storefront = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const storefrontCss = await readFile(new URL("../css/storefront-refinement.css", import.meta.url), "utf8");
  assert.match(storefront, /<nav class="market-mobile-nav" aria-label="Mobile navigation">/);
  assert.match(storefront, /href="#catalog"/);
  assert.match(storefront, /href="dashboard\.html\?tab=Saved"/);
  assert.match(storefrontCss, /\.market-mobile-nav\s*\{[^}]*position:\s*fixed/s);
  assert.match(storefrontCss, /env\(safe-area-inset-bottom\)/);
  assert.match(storefrontCss, /@media\s*\(max-width:\s*760px\)/);
  const marketplaceScript = await readFile(new URL("../js/pages/marketplace.js", import.meta.url), "utf8");
  assert.match(marketplaceScript, /syncMobileNavigation/);
  assert.match(marketplaceScript, /addEventListener\("hashchange"/);
});

test("Google sign-in integration requests a server nonce and posts a credential", () => {
  assert.match(html, /googleAuthSection/);
  assert.match(html, /googleSignInUnavailable/);
  assert.match(script, /getGoogleSignInConfig/);
  assert.match(script, /signInWithGoogleCredential/);
  assert.match(script, /favorite_categories:\[\.\.\.signupCategoryOptions\.querySelectorAll/);
  assert.match(script, /nonce:data\.nonce/);
  assert.match(script, /ux_mode:"popup"/);
});

test("Join page exposes explicit sign-in/sign-up without role selection", () => {
  assert.match(html, /authModeSwitcher/);
  assert.match(html, /authModeSignin/);
  assert.match(html, /authModeSignup/);
  assert.doesNotMatch(html, /id="accountType"/);
  assert.doesNotMatch(html, /accountTypeField/);
  assert.match(script, /setMode\("signin"\)/);
  assert.match(script, /setMode\("signup"\)/);
  assert.match(script, /account_type: "buyer"/);
  assert.match(css, /\.auth-mode-switch/);
});

test("signup links versioned policy documents and sends consent versions to the backend", async () => {
  const adapter=await readFile(new URL("../js/adapters/api.js",import.meta.url),"utf8");
  const policyPage=await readFile(new URL("../policies.html",import.meta.url),"utf8");
  const policyScript=await readFile(new URL("../js/pages/policies.js",import.meta.url),"utf8");
  assert.match(html,/policies\.html#terms/);
  assert.match(html,/policies\.html#privacy/);
  assert.match(script,/platform\.marketplace\.getSettings\(\)/);
  assert.match(adapter,/accepted_terms: options\.data\?\.accepted_terms === true/);
  assert.match(adapter,/terms_version: options\.data\?\.terms_version \|\| ""/);
  assert.match(policyPage,/Terms of Use/);
  assert.match(policyPage,/Privacy Policy/);
  assert.match(policyScript,/Starter policy drafts/);
  assert.match(policyScript,/textContent=data\.terms_text/);
});

test("sign-in accepts email or username while signup collects a unique username", () => {
  assert.match(html, /Email or username/);
  assert.match(html, /id="username"/);
  assert.match(html, /id="acceptTerms"/);
  assert.match(script, /emailInput\.autocomplete = emailOnlyMode \? "email" : "username"/);
  assert.match(script, /const emailOnlyMode = isResetRequest/);
  assert.match(script, /platform\.auth\.signUp\(/);
  assert.match(script, /favorite_categories: favoriteCategories/);
  assert.match(script, /discovery_source: discoverySource/);
  assert.match(html, /pattern="\[A-Za-z0-9_\]\+"/);
});

test("login page does not disclose a shared demo account credential", async () => {
  const backend = await readFile(new URL("./db.js", import.meta.url), "utf8");
  assert.doesNotMatch(html, /demo@gicomm\.test|GicommDemo!2026/);
  assert.doesNotMatch(script, /demo@gicomm\.test|GicommDemo!2026/);
  assert.doesNotMatch(backend, /demo@gicomm\.test|GicommDemo!2026/);
});

test("backend login throttling uses visitor IP behind the trusted Vercel gateway", async () => {
  const backend = await readFile(new URL("./index.js", import.meta.url), "utf8");
  assert.match(backend, /function clientAddress\(req\)/);
  assert.match(backend, /isTrustedVercelProxy\(req\)/);
  assert.match(backend, /x-forwarded-for/);
  assert.match(backend, /isIP\(candidate\)/);
  assert.match(backend, /const ip=clientAddress\(req\)/);
});
