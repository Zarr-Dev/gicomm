import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../login.html", import.meta.url), "utf8");
const css = await readFile(new URL("../css/auth-refinement.css", import.meta.url), "utf8");
const script = await readFile(new URL("../js/pages/auth.js", import.meta.url), "utf8");
const api = await readFile(new URL("../js/adapters/api.js", import.meta.url), "utf8");

test("authentication page has unique IDs and all core form controls", () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, "Login page contains duplicate IDs");
  for (const id of [
    "loginForm", "displayName", "email", "password", "confirmPassword",
    "togglePassword", "authMessage", "signup", "forgot", "demoLogin"
  ]) {
    assert.ok(ids.includes(id), "Missing authentication control: " + id);
  }
});

test("all credential fields use the refined input control", () => {
  assert.match(html, /class="auth-input-control"[\s\S]*?id="displayName"/);
  assert.match(html, /class="auth-input-control"[\s\S]*?id="email"/);
  assert.match(html, /class="auth-input-control auth-password-control"[\s\S]*?id="password"/);
  assert.match(html, /class="auth-input-control"[\s\S]*?id="confirmPassword"/);
  assert.match(html, /class="auth-input-icon"/);
  assert.match(html, /class="auth-password-toggle"/);
});

test("signup and recovery enforce matching twelve-character passwords", () => {
  assert.match(script, /confirmPasswordInput\.minLength = isSignup \|\| isRecovery \? 12 : 0/);
  assert.match(script, /setCustomValidity\(/);
  assert.match(script, /Konfirmasi password belum sama/);
  assert.match(script, /password\.length < 12/);
});

test("form controls expose interactive valid and invalid states", () => {
  assert.match(script, /syncAuthFieldState/);
  assert.match(script, /addEventListener\("input"/);
  assert.match(script, /addEventListener\("blur"/);
  assert.match(css, /\.auth-input-control:focus-within::before/);
  assert.match(css, /\.auth-input-control\.is-valid/);
  assert.match(css, /\.auth-input-control\.is-invalid/);
});

test("Join visual is simplified into a clear marketplace category panel",()=>{
  assert.match(html,/class="auth-category-grid"/);
  for(const category of ["Aplikasi","E-book","Game","Film &amp; Media"]) assert.ok(html.includes(category));
  assert.doesNotMatch(html,/data-auth-art|auth-art-orbit|auth-art-card-float/);
  assert.match(css,/\.auth-category-grid/);
  assert.match(css,/\.auth-visual-copy h2/);
});

test("login and signup keep the submit affordance and localized labels",()=>{
  assert.match(html,/id="submitButtonLabel"/);
  assert.match(html,/class="auth-submit-icon"/);
  assert.match(html,/>Lihat<\/button>/);
  assert.match(script,/function updateSubmitButtonLabel/);
  assert.match(script,/submitButtonLabel\.textContent=label/);
  assert.doesNotMatch(script,/submitButton\.textContent\s*=/);
  assert.match(script,/"Buat akun Gicomm\."/);
  assert.match(script,/"Masuk ke Gicomm\."/);
  assert.match(script,/"Memproses…"/);
  assert.match(css,/\.auth-submit \.auth-submit-icon/);
});

test("signup mode requires display name and clears stale password values",()=>{
  assert.match(script,/displayNameInput\.required = isSignup/);
  assert.match(script,/passwordInput\.value = ""/);
  assert.match(script,/confirmPasswordInput\.value = ""/);
  assert.match(script,/if\(submitInProgress\) return/);
});

test("Join controls respect reduced-motion preference",()=>{
  assert.match(css,/@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css,/\.auth-submit[\s\S]*?transition:none !important/);
});

test("Join layout scrolls naturally and never clips signup on short or narrow screens", () => {
  assert.match(css, /html:has\(body\.auth\)\s*\{[^}]*overflow-y:\s*auto/s);
  assert.match(css, /body\.auth\s*\{[^}]*height:\s*auto;[^}]*overflow-y:\s*auto/s);
  assert.match(css, /\.auth-page\s*\{[^}]*max-height:\s*none;[^}]*overflow:\s*visible/s);
  assert.match(css, /\.auth-card\s*\{[^}]*padding:/s);
  assert.match(css, /@media\s*\(max-width:\s*560px\)/);
  assert.match(css, /\.auth-form\s*\{[^}]*gap:/s);
  assert.match(script, /document\.querySelector\("#displayNameField"\)\.hidden = !isSignup/);
  assert.match(script, /document\.querySelector\("#confirmPasswordField"\)\.hidden = !\(isSignup \|\| isRecovery\)/);
});

test("demo sign-in checks backend health and explains an unrouted Preview API",()=>{
  assert.match(script,/checkBackendHealth\(\)/);
  assert.match(script,/health\?\.status!==\"ok\"/);
  assert.match(api,/x-vercel-error/);
  assert.match(api,/BACKEND_NOT_ROUTED/);
  assert.match(api,/GICOMM_BACKEND_URL dan GICOMM_PROXY_SECRET/);
  assert.match(api,/export async function checkBackendHealth\(\)/);
});

test("demo sign-in is available as a separate marketplace entry action",()=>{
  assert.match(html,/id="demoLogin"/);
  assert.match(script,/signInDemo\(\)/);
  assert.match(html,/Akun demo bersifat sementara/);
  assert.match(html,/id="demoLoginNote"/);
  assert.match(script,/demoLoginNote\.hidden=isSignup\|\|isRecovery\|\|isResetRequest/);
});

test("Google sign-in integration requests a server nonce and posts a credential", () => {
  assert.match(html, /googleAuthSection/);
  assert.match(html, /googleSignInUnavailable/);
  assert.match(script, /getGoogleSignInConfig/);
  assert.match(script, /signInWithGoogleCredential/);
  assert.match(script, /nonce:data\.nonce/);
  assert.match(script, /ux_mode:"popup"/);
});

test("forgot-password link clearly reports that email recovery is not enabled",()=>{
  assert.match(script,/Pemulihan password melalui email belum diaktifkan/);
  assert.match(script,/forgotLink\.addEventListener\("click"/);
  assert.match(script,/showMessage\("Pemulihan password melalui email belum diaktifkan/);
});

test("Join page exposes explicit sign-in/sign-up and Buyer-first policy", () => {
  assert.match(html, /authModeSwitcher/);
  assert.match(html, /authModeSignin/);
  assert.match(html, /authModeSignup/);
  assert.match(html, /buyerAccountNotice/);
  assert.doesNotMatch(html, /id="accountType"/);
  assert.doesNotMatch(html, /<option value="seller">/);
  assert.match(script, /buyerAccountNotice/);
  assert.doesNotMatch(script, /accountTypeInput/);
  assert.match(script, /setMode\("signin"\)/);
  assert.match(script, /setMode\("signup"\)/);
  assert.match(css, /\.auth-mode-switch/);
});

test("backend login throttling uses visitor IP behind the trusted Vercel gateway", async () => {
  const backend = await readFile(new URL("./index.js", import.meta.url), "utf8");
  assert.match(backend, /function clientAddress\(req\)/);
  assert.match(backend, /isTrustedVercelProxy\(req\)/);
  assert.match(backend, /x-forwarded-for/);
  assert.match(backend, /isIP\(candidate\)/);
  assert.match(backend, /const ip=clientAddress\(req\)/);
});
