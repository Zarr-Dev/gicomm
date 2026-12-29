import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../login.html", import.meta.url), "utf8");
const signupHtml = await readFile(new URL("../signup.html", import.meta.url), "utf8");
const css = await readFile(new URL("../css/auth-refinement.css", import.meta.url), "utf8");
const script = await readFile(new URL("../js/pages/auth.js", import.meta.url), "utf8");
const finalCss = await readFile(new URL("../css/auth-final-overrides.css", import.meta.url), "utf8");
const uiCss = await readFile(new URL("../css/ui-consistency.css", import.meta.url), "utf8");
const signupRefinementCss = await readFile(new URL("../css/signup-chat-refinement.css", import.meta.url), "utf8");

test("sign-in and signup live on separate pages with unique form controls", () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, "Login page contains duplicate IDs");
  for (const id of ["loginForm", "email", "password", "togglePassword", "authMessage", "signup", "forgot"]) {
    assert.ok(ids.includes(id), "Missing authentication control: " + id);
  }
  assert.doesNotMatch(html, /id="signupForm"|id="signupPassword"|id="acceptTerms"/);
  assert.match(html, /href="signup\.html" id="signup"/);
  assert.match(html, /data-href="signup\.html"/);

  const signupIds = [...signupHtml.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(signupIds).size, signupIds.length, "Signup page contains duplicate IDs");
  for (const id of ["signupForm", "displayName", "username", "signupEmail", "signupPassword", "confirmPassword", "acceptTerms"]) {
    assert.ok(signupIds.includes(id), "Missing signup control: " + id);
  }
  assert.match(signupHtml, /data-auth-page="signup"/);
});

test("signup and wishlist routes are available through short Vercel paths", async () => {
  const config = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
  assert.ok(config.routes.some((route) => route.src === "/signup" && route.dest === "/signup.html"));
  assert.ok(config.routes.some((route) => route.src === "/wishlist" && route.dest === "/wishlist.html"));
});

test("all credential fields use the refined input control", () => {
  assert.match(html, /class="auth-input-control"[\s\S]*?id="email"/);
  assert.match(html, /class="auth-input-control auth-password-control"[\s\S]*?id="password"/);
  assert.match(signupHtml, /class="auth-input-control"[\s\S]*?id="displayName"/);
  assert.match(signupHtml, /class="auth-input-control"[\s\S]*?id="username"/);
  assert.match(signupHtml, /class="auth-input-control"[\s\S]*?id="signupEmail"/);
  assert.match(signupHtml, /class="auth-input-control auth-password-control"[\s\S]*?id="signupPassword"/);
  assert.match(signupHtml, /class="auth-input-control"[\s\S]*?id="confirmPassword"/);
  assert.match(html, /class="auth-input-icon"/);
  assert.match(html, /class="auth-password-toggle"/);
});

test("signup wizard validates matching twelve-character passwords and mandatory policy consent", () => {
  assert.match(script, /setCustomValidity\(/);
  assert.match(script, /Passwords do not match/);
  assert.match(signupHtml, /id="signupPassword"[^>]*autocomplete="new-password"[^>]*minlength="12"/);
  assert.match(script, /if \(signupStep === 2\) refreshAuthFieldStates\(\)/);
  assert.match(script, /if \(!validateSignupStep\(\)\) return/);
  assert.match(signupHtml, /id="acceptTerms" type="checkbox" required/);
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
  assert.match(signupHtml, /id="signupForm" class="signup-chat" autocomplete="on" novalidate/);
  assert.match(signupHtml, /data-signup-panel="0"/);
  assert.match(signupHtml, /data-signup-panel="4" hidden/);
  assert.match(signupHtml, /data-signup-panel="5" hidden/);
  assert.match(signupHtml, /data-signup-step="5" aria-label="Step 6: Finish"/);
  assert.match(signupHtml, /id="signupProgress"/);
  assert.match(signupHtml, /id="signupChatTranscript"/);
  assert.match(signupHtml, /id="signupCategoryOptions"/);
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

test("signup workspace scrolls naturally and adapts to narrow screens", () => {
  assert.match(css, /html:has\(body\.auth\)\s*\{[^}]*overflow-y:\s*auto/s);
  assert.match(css, /body\.auth\s*\{[^}]*height:\s*auto;[^}]*overflow:\s*visible/s);
  assert.match(css, /body\.auth-signup-workspace\s*\{[^}]*min-height:\s*100svh/);
  assert.match(css, /\.signup-workspace-grid \.signup-chat-layout\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/s);
  assert.match(css, /body\.auth-signup-workspace \.signup-workspace-grid \.signup-chat-layout\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s*!important/s);
  assert.match(css, /@media\s*\(max-width:\s*760px\)[\s\S]*?\.signup-workspace-grid \.signup-chat-transcript/);
  assert.doesNotMatch(signupHtml, /signup-workspace-aside/);
  assert.match(signupHtml, /signup-chat-panel[\s\S]*signup-step-card/);
  assert.match(script, /addSignupTypingIndicator/);
  assert.match(css, /@keyframes signup-typing-dot/);
  assert.match(signupHtml, /class="signup-workspace-header"/);
  assert.match(signupHtml, /class="signup-workspace-footer"/);
});

test("storefront generates five-destination mobile navigation with safe-area support", async () => {
  const storefront = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const navigation = await readFile(new URL("../js/components/responsive-navigation.js", import.meta.url), "utf8");
  const platformCss = await readFile(new URL("../css/responsive-platform.css", import.meta.url), "utf8");
  assert.match(storefront, /js\/components\/responsive-navigation\.js/);
  assert.match(navigation, /id = "gicommBottomNav"/);
  assert.match(navigation, /nav\.className = "gicomm-bottom-nav"/);
  assert.match(navigation, /const destinations = \[/);
  for (const destination of ['index.html#home', 'explore.html', 'wishlist.html', 'messages.html', 'dashboard.html']) {
    assert.ok(navigation.includes(destination), "Missing mobile navigation destination: " + destination);
  }
  assert.match(platformCss, /@media screen and \(orientation: portrait\) and \(max-width: 900px\)[\s\S]*?\.gicomm-bottom-nav\s*\{[^}]*position:\s*fixed/s);
  assert.match(platformCss, /env\(safe-area-inset-bottom\)/);
  assert.match(navigation, /window\.addEventListener\("hashchange"/);
  assert.match(navigation, /window\.addEventListener\("popstate"/);
});

test("Google sign-in uses Supabase OAuth instead of a custom credential nonce exchange", async () => {
  const adapter = await readFile(new URL("../js/adapters/api.js", import.meta.url), "utf8");
  assert.match(html, /googleAuthSection/);
  assert.match(html, /googleSignInUnavailable/);
  assert.match(script, /platform\.auth\.signInWithGoogle\(\{ redirectTo \}\)/);
  assert.match(script, /sessionStorage\.setItem\("gicomm-oauth-pending", "1"\)/);
  assert.match(adapter, /signInWithOAuth\(\{[\s\S]*provider: "google"/);
  assert.match(adapter, /redirectTo: redirectTo \|\| window\.location\.origin/);
  assert.doesNotMatch(script, /nonce:data\.nonce|ux_mode:"popup"|accounts\.id\.initialize/);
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

test("signup sends versioned policy consent as Supabase Auth metadata for database-side recording", async () => {
  const adapter = await readFile(new URL("../js/adapters/api.js", import.meta.url), "utf8");
  const migration = await readFile(new URL("../supabase/migrations/20261226183000_017_auth_identity_and_signup_provisioning.sql", import.meta.url), "utf8");
  const policyPage = await readFile(new URL("../policies.html", import.meta.url), "utf8");
  const policyScript = await readFile(new URL("../js/pages/policies.js", import.meta.url), "utf8");
  assert.match(signupHtml, /policies\.html#terms/);
  assert.match(signupHtml, /policies\.html#privacy/);
  assert.match(script, /platform\.marketplace\.getSettings\(\)/);
  assert.match(script, /accepted_terms: true/);
  assert.match(script, /accepted_privacy: true/);
  assert.match(script, /terms_version: settings\.terms_version/);
  assert.match(script, /privacy_version: settings\.privacy_version/);
  assert.match(adapter, /options: \{ data: metadata, emailRedirectTo: options\.emailRedirectTo \}/);
  assert.match(migration, /GICOMM_POLICY_CONSENT_REQUIRED/);
  assert.match(migration, /INSERT INTO public\.policy_acceptances/);
  assert.match(migration, /accepted_text, accepted_at/);
  assert.match(policyPage, /(Terms of Use|Ketentuan Pengguna)/);
  assert.match(policyPage, /(Privacy Policy|Kebijakan Privasi)/);
  assert.match(policyScript, /(Starter policy drafts|DRAF KEBIJAKAN)/);
  assert.match(policyScript, /textContent=data\.terms_text/);
});

test("sign-in accepts email or username while signup collects a unique username", () => {
  assert.match(html, /Email or username/);
  assert.match(signupHtml, /id="username"/);
  assert.match(signupHtml, /id="acceptTerms"/);
  assert.match(script, /emailInput\.autocomplete = emailOnlyMode \? "email" : "username"/);
  assert.match(script, /const emailOnlyMode = isResetRequest/);
  assert.match(script, /platform\.auth\.signUp\(/);
  assert.match(script, /favorite_categories: favoriteCategories/);
  assert.match(script, /discovery_source: discoverySource/);
  assert.match(signupHtml, /pattern="\[A-Za-z0-9_\]\+"/);
});

test("login page does not disclose a shared demo account credential", async () => {
  const backend = await readFile(new URL("./db.js", import.meta.url), "utf8");
  assert.doesNotMatch(html + signupHtml, /demo@gicomm\.test|GicommDemo!2026/);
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

test("dedicated signup page exposes the Google controls expected by the auth module", () => {
  for (const id of ["googleAuthSection", "googleSignInButtonHost", "googleSignInUnavailable", "googleAuthHint"]) {
    assert.ok(signupHtml.includes('id="' + id + '"'), "Missing Google signup control: " + id);
  }
  assert.match(script, /if\s*\(!section\s*\|\|\s*!host\s*\|\|\s*!fallback\)\s*return/);
  assert.match(script, /mode === "signup" && signupStep !== signupStepPanels.length - 1/);
});

test("authentication submissions prevent duplicate requests and map known backend errors", () => {
  assert.match(script, /let authSubmitting = false/);
  assert.match(script, /let signupSubmitting = false/);
  assert.match(script, /if \(authSubmitting\) return/);
  assert.match(script, /if \(signupSubmitting\) return/);
  assert.match(script, /EMAIL_SERVICE_NOT_CONFIGURED/);
  assert.match(script, /INVALID_CREDENTIALS/);
  assert.match(script, /signupForm\?\.setAttribute\("aria-busy"/);
  assert.match(script, /form\?\.setAttribute\("aria-busy"/);
});

test("all Gicomm pages load the shared experience layer", async () => {
  for (const path of ["index.html", "login.html", "signup.html", "dashboard.html", "admin.html", "product.html", "policies.html"]) {
    const page = await readFile(new URL("../" + path, import.meta.url), "utf8");
    assert.match(page, /css\/gicomm-experience\.css\?v=\d+/);
    assert.match(page, /name="theme-color" content="#f7f6ff"/);
  }
  const wishlistPage = await readFile(new URL("../wishlist.html", import.meta.url), "utf8");
  const wishlistScript = await readFile(new URL("../js/pages/wishlist.js", import.meta.url), "utf8");
  assert.match(wishlistPage, /<title>Wishlist — Gicomm<\/title>/);
  assert.match(wishlistPage, /class="storefront wishlist-page"/);
  assert.match(wishlistPage, /js\/pages\/wishlist\.js/);
  assert.match(wishlistScript, /readGuestWishlist/);
  assert.match(wishlistScript, /migrateGuestWishlist/);
  const experience = await readFile(new URL("../css/gicomm-experience.css", import.meta.url), "utf8");
  assert.match(experience, /--gicomm-accent:\s*#7554f6/);
  assert.match(experience, /prefers-reduced-motion:\s*reduce/);
  assert.match(experience, /:focus-visible/);
});


test("liquid design system uses one purple palette across light and dark themes", async () => {
  const experience = await readFile(new URL("../css/gicomm-experience.css", import.meta.url), "utf8");
  const preferences = await readFile(new URL("../js/components/i18n.js", import.meta.url), "utf8");
  assert.match(experience, /--gicomm-accent:\s*#7554f6/);
  assert.match(experience, /body\.dark\s*\{[\s\S]*?--gicomm-accent:\s*#a994ff/);
  assert.match(experience, /backdrop-filter:\s*blur\(18px\)/);
  assert.match(experience, /prefers-reduced-motion:\s*reduce/);
  assert.match(experience, /grid-template-columns:\s*minmax\(190px,\s*\.27fr\)\s+minmax\(0,\s*1fr\)/);
  assert.match(preferences, /document\.documentElement\.style\.colorScheme/);
  assert.match(preferences, /themeColor\.setAttribute\("content", isDark \? "#100d19" : "#f7f6ff"\)/);
});

test("responsive account and admin navigation reserve space instead of overlapping content", async () => {
  const experience = await readFile(new URL("../css/gicomm-experience.css", import.meta.url), "utf8");
  assert.match(experience, /\.admin-sidebar\s*\{[\s\S]*?overflow-x:\s*auto/);
  assert.match(experience, /\.dash-tab-list\s*\{[\s\S]*?overflow-x:\s*auto/);
  assert.match(experience, /\.admin-table-wrap\s*\{\s*overflow-x:\s*auto/);
  assert.match(experience, /max-width:\s*calc\(100vw - 20px\)/);
  assert.match(experience, /scroll-padding-top:\s*92px/);
});


test("marketplace header compaction is stable and toast notifications use the bottom-right dock", async () => {
  const experience = await readFile(new URL("../css/gicomm-experience.css", import.meta.url), "utf8");
  const marketplace = await readFile(new URL("../js/pages/marketplace.js", import.meta.url), "utf8");
  const wishlist = await readFile(new URL("../js/pages/wishlist.js", import.meta.url), "utf8");
  const admin = await readFile(new URL("../js/pages/admin.js", import.meta.url), "utf8");
  assert.match(experience, /inset:\s*auto max\(22px,\s*env\(safe-area-inset-right\)\) max\(22px,\s*env\(safe-area-inset-bottom\)\) auto/);
  assert.match(experience, /\.market-toast\.show,\s*\.admin-toast\.show/);
  assert.match(experience, /\.market-header-marketplace\.is-compact/);
  assert.doesNotMatch(marketplace, /initScrollHeader|window\.addEventListener\("scroll"/);
  assert.doesNotMatch(experience, /\.market-header-marketplace\s*\{[^}]*transition:\s*none !important/s);
  assert.match(experience, /\.market-header-marketplace\.is-compact\s*\{[^}]*backdrop-filter:\s*blur\(16px\)/s);
  const storefrontStyles = await readFile(new URL("../css/storefront-refinement.css", import.meta.url), "utf8");
  assert.match(storefrontStyles, /\.market-header-marketplace\s*\{[^}]*transition:\s*min-height/s);
  assert.match(marketplace, /node\.setAttribute\("aria-hidden","false"\)/);
  assert.match(wishlist, /clearTimeout\(wishlistToastTimer\)/);
  assert.match(wishlist, /node\.setAttribute\("aria-hidden", "true"\)/);
  assert.match(admin, /node\.setAttribute\("aria-hidden", "false"\)/);
  assert.match(admin, /clearTimeout\(toastTimer\)/);
});


test("final auth layer keeps the active tab readable and input icons out of placeholders", async () => {
  const fixes = await readFile(new URL("../css/auth-final-overrides.css", import.meta.url), "utf8");
  assert.match(html, /css\/auth-final-overrides\.css\?v=2/);
  assert.match(signupHtml, /css\/auth-final-overrides\.css\?v=2/);
  assert.match(fixes, /auth-input-control \.auth-input-icon\s*\{[^}]*position:\s*static !important/s);
  assert.match(fixes, /auth-mode-switch button\[aria-selected="true"\][\s\S]*?color:\s*#6249ca !important/);
  assert.match(fixes, /auth-mode-switch button\[aria-selected="true"\][\s\S]*?background:\s*#fff !important/);
  assert.match(script, /initMarketplaceHeaderScroll\(\)/);
  assert.match(script, /BACKEND_UNAVAILABLE:/);
  assert.match(script, /setGoogleHint\(authErrorMessage\(error,/);
});

test("signup header uses the shared compact-on-scroll state and respects reduced motion", async () => {
  const fixes = await readFile(new URL("../css/auth-final-overrides.css", import.meta.url), "utf8");
  const interactions = await readFile(new URL("../js/components/interactions.js", import.meta.url), "utf8");
  assert.match(interactions, /signup-workspace-header/);
  assert.match(fixes, /signup-workspace-header\.is-compact/);
  assert.match(fixes, /prefers-reduced-motion:\s*reduce/);
});


test("signup separates public username autofill from private email autofill", () => {
  const username = signupHtml.match(/<input id="username"[^>]*>/)?.[0] || "";
  const email = signupHtml.match(/<input id="signupEmail"[^>]*>/)?.[0] || "";
  assert.match(signupHtml, /name="username"/);
  assert.match(username, /type="text"/);
  assert.match(username, /autocomplete="section-gicomm-profile nickname"/);
  assert.match(username, /autocapitalize="none"/);
  assert.match(username, /inputmode="text"/);
  assert.match(username, /aria-describedby="usernameHint"/);
  assert.doesNotMatch(username, /type="email"|autocomplete="username"/);
  assert.match(email, /name="email"/);
  assert.match(email, /type="email"/);
  assert.match(email, /autocomplete="section-gicomm-contact email"/);
  assert.match(signupHtml, /Your unique public handle[\s\S]*not your email/);
  assert.match(script, /usernameInput\?\.addEventListener\("blur"/);
  assert.match(script, /usernameInput\.value = normalized/);
  assert.match(script, /username: usernameInput\.value\.trim\(\)\.toLowerCase\(\)/);
});

test("signup uses valid nested markup and a centred responsive chat-first form", () => {
  const layoutStart = signupHtml.indexOf('<div class="signup-chat-layout">');
  const stepStart = signupHtml.indexOf('<div class="signup-step-card"', layoutStart);
  const panelClose = signupHtml.indexOf('</section>', signupHtml.indexOf('id="signupChatTranscript"', layoutStart));
  assert.ok(layoutStart >= 0 && stepStart > layoutStart && panelClose > layoutStart && panelClose < stepStart,
    "The conversation panel must close before the form step card begins.");
  assert.doesNotMatch(signupHtml, /^\s*\/aside>\s*$/m, "Signup must not contain an orphan closing aside tag.");
  assert.match(signupHtml, /<section class="signup-workspace-grid"[^>]*>\s*<section class="signup-workspace-form"/);
  assert.match(signupRefinementCss, /signup-workspace-form \.signup-chat\s*\{/);
  assert.match(signupRefinementCss, /grid-template-columns: minmax\(0, 1fr\) !important/);
  assert.match(signupRefinementCss, /@media \(max-width: 480px\)/);
});

test("login visual panel contains a clear discovery preview and fluid editorial layout", () => {
  assert.match(html, /auth-art-card-main-header/);
  assert.match(html, /auth-art-card-main-copy/);
  assert.match(html, /auth-art-card-tags/);
  assert.match(finalCss, /auth-discovery-float/);
  assert.match(finalCss, /auth-art-card-main\s*\{[\s\S]*?width:\s*min\(370px,\s*67%\)/);
  assert.match(finalCss, /prefers-reduced-motion:\s*reduce/);
});


test("sign-in removes the redundant account access explanation and signup retains the Buyer-first policy", () => {
  assert.doesNotMatch(html, /New accounts start as Buyers|an Admin must approve the application/);
  assert.match(html, /New to Gicomm/);
  assert.match(signupHtml, /Starting out as a Buyer is easy/);
  assert.doesNotMatch(signupHtml, /signup-workspace-visual|signup-visual-art|signup-visual-copy/);
  assert.match(signupHtml, /css\/signup-chat-refinement\.css\?v=2/);
  assert.match(signupHtml, /signup-auth-heading/);
});

test("authentication keeps the login split while Signup stays a centred chat-first single column", () => {
  assert.match(uiCss, /body\.auth:not\(\.auth-signup-workspace\) \.auth-page[\s\S]*?grid-template-columns: minmax\(0, 1\.04fr\) minmax\(0, \.96fr\)/);
  assert.match(uiCss, /body\.auth:not\(\.auth-signup-workspace\) \.auth-visual[\s\S]*?height: 100%/);
  assert.match(signupRefinementCss, /grid-template-columns: minmax\(0, 1fr\) !important/);
  assert.match(signupRefinementCss, /signup-chat-transcript/);
  assert.doesNotMatch(signupRefinementCss, /signup-chat-panel\s*\{[^}]*display:\s*none/);
  assert.match(signupHtml, /signup-chat-panel[\s\S]*signup-step-card/);
  assert.doesNotMatch(signupHtml, /signup-workspace-visual/);
});
