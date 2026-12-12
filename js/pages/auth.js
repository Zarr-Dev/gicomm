import { platform } from "../core/platform.js";
import { initMotion } from "../components/interactions.js";
initMotion();


const form = document.querySelector("#loginForm");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const displayNameInput = document.querySelector("#displayName");
const usernameInput = document.querySelector("#username");
const confirmPasswordInput = document.querySelector("#confirmPassword");
const acceptTermsInput = document.querySelector("#acceptTerms");
const message = document.querySelector("#authMessage");
const submitButton = form.querySelector('button[type="submit"], button:not([type])');
const signupLink = document.querySelector("#signup");
const forgotLink = document.querySelector("#forgot");
const bottomLabel = document.querySelector("#authBottomLabel");
const togglePasswordButton = document.querySelector("#togglePassword");
const modeSwitcher = document.querySelector("#authModeSwitcher");
const signInModeButton = document.querySelector("#authModeSignin");
const signUpModeButton = document.querySelector("#authModeSignup");

const params = new URLSearchParams(window.location.search);
const nextPath = params.get("next");
let safeNext = "dashboard.html";
if (nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")) {
  try {
    const candidate = new URL(nextPath, window.location.origin);
    if (candidate.origin === window.location.origin) {
      safeNext = candidate.pathname + candidate.search + candidate.hash;
    }
  } catch {
    // Keep the safe same-origin fallback.
  }
}
let mode = params.get("mode") === "recovery" ? "recovery" : "signin";


let googleAuthConfig=null;
let googleScriptPromise=null;
let googleBusy=false;

function setGoogleHint(text) {
  const hint=document.querySelector("#googleAuthHint");
  if(hint) hint.textContent=text;
}

function loadGoogleIdentityScript() {
  if(window.google?.accounts?.id) return Promise.resolve();
  if(googleScriptPromise) return googleScriptPromise;
  googleScriptPromise=new Promise((resolve,reject)=>{
    const existing=document.querySelector('script[data-google-identity="true"]');
    const script=existing||document.createElement("script");
    script.src="https://accounts.google.com/gsi/client";
    script.async=true;
    script.defer=true;
    script.dataset.googleIdentity="true";
    script.onload=()=>resolve();
    script.onerror=()=>reject(new Error("Google Identity Services could not be loaded. Check your connection and CSP."));
    if(!existing) document.head.append(script);
  });
  return googleScriptPromise;
}

async function handleGoogleCredential(response) {
  if(googleBusy) return;
  googleBusy=true;
  const fallbackButton=document.querySelector("#googleSignInUnavailable");
  if(fallbackButton) fallbackButton.disabled=true;
  setGoogleHint("Verifying your Google account…");
  try {
    if(!googleAuthConfig?.nonce||!response?.credential) throw new Error("The Google response is incomplete. Please try again.");
    let consent={};
    if(mode==="signup") {
      if(!acceptTermsInput.checked) throw new Error("Accept the Terms of Use and Privacy Policy to continue.");
      const {data:settings,error}=await platform.marketplace.getSettings();
      if(error) throw error;
      if(!settings?.buyer_registration_enabled) throw new Error("New account registration is currently closed.");
      consent={
        accepted_terms:true,
        accepted_privacy:true,
        terms_version:settings.terms_version,
        privacy_version:settings.privacy_version,
      };
    }
    const result=await platform.auth.signInWithGoogleCredential({
      credential:response.credential,
      nonce:googleAuthConfig.nonce,
      ...consent
    });
    if(result.error) throw result.error;
    const user=result.data?.user;
    const destination=nextPath?safeNext:
      user?.app_metadata?.role==="admin"?"admin.html":safeNext;
    window.location.assign(destination);
  } catch(error) {
    setGoogleHint(error?.message||"Google Sign-In failed. Try signing in with email.");
    if(fallbackButton) fallbackButton.disabled=false;
  } finally {
    googleBusy=false;
  }
}

async function initializeGoogleSignIn() {
  const section=document.querySelector("#googleAuthSection");
  const host=document.querySelector("#googleSignInButtonHost");
  const fallback=document.querySelector("#googleSignInUnavailable");
  if(!section||!host||!fallback) return;
  try {
    const {data,error}=await platform.auth.getGoogleSignInConfig();
    if(error) throw error;
    googleAuthConfig=data;
    if(!data?.enabled||!data?.client_id||!data?.nonce) {
      fallback.hidden=false;
      fallback.disabled=true;
      setGoogleHint("Google Sign-In is not configured by the administrator.");
      return;
    }
    await loadGoogleIdentityScript();
    window.google.accounts.id.initialize({
      client_id:data.client_id,
      nonce:data.nonce,
      callback:handleGoogleCredential,
      ux_mode:"popup",
      auto_select:false,
      cancel_on_tap_outside:true
    });
    host.hidden=false;
    fallback.hidden=true;
    window.google.accounts.id.renderButton(host,{
      type:"standard",
      theme:document.body.classList.contains("dark")?"filled_black":"outline",
      size:"large",
      text:"continue_with",
      shape:"rectangular",
      width:Math.min(360,Math.max(250,Math.round(host.getBoundingClientRect().width||320))),
      logo_alignment:"left"
    });
    setGoogleHint("Use a verified Google account to sign in or create a Gicomm account.");
  } catch(error) {
    fallback.hidden=false;
    fallback.disabled=true;
    setGoogleHint(error?.message||"Google Sign-In is unavailable. You can still use email.");
  }
}

const authInputs = [...form.querySelectorAll(".auth-input-control input")];

const demoAccount = document.querySelector("#demoAccount");
if (demoAccount) {
  const fillDemoAccount = () => {
    emailInput.value = "demo@gicomm.test";
    passwordInput.value = "GicommDemo!2026";
    syncAuthFieldState(emailInput);
    syncAuthFieldState(passwordInput);
    showMessage("Demo account credentials filled. Continue to sign in.", "success");
  };
  demoAccount.addEventListener("click", fillDemoAccount);
  demoAccount.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      fillDemoAccount();
    }
  });
}

function syncAuthFieldState(input) {
  const control = input.closest(".auth-input-control");
  if (!control) return;
  const hasValue = input.value.length > 0;
  const valid = hasValue && input.checkValidity();
  control.classList.toggle("has-value", hasValue);
  control.classList.toggle("is-valid", valid);
  control.classList.toggle("is-invalid", control.classList.contains("is-touched") && hasValue && !valid);
}

function refreshAuthFieldStates() {
  if (confirmPasswordInput.value && (mode === "signup" || mode === "recovery")) {
    confirmPasswordInput.setCustomValidity(
      confirmPasswordInput.value === passwordInput.value ? "" : "Passwords do not match."
    );
  } else {
    confirmPasswordInput.setCustomValidity("");
  }
  authInputs.forEach(syncAuthFieldState);
}


function showMessage(text, kind = "info") {
  message.hidden = !text;
  message.textContent = text;
  message.dataset.kind = kind;
}

function setMode(nextMode) {
  mode = nextMode;
  document.body.dataset.authMode = mode;
  const isSignup = mode === "signup";
  const isRecovery = mode === "recovery";
  const isResetRequest = mode === "reset-request";
  demoAccount.hidden = isSignup || isRecovery || isResetRequest;
  modeSwitcher.hidden=isRecovery||isResetRequest;
  signInModeButton.classList.toggle("active",!isSignup);
  signUpModeButton.classList.toggle("active",isSignup);
  signInModeButton.setAttribute("aria-selected",String(!isSignup));
  signUpModeButton.setAttribute("aria-selected",String(isSignup));
  document.querySelector(".auth-card .eyebrow").textContent =
    isSignup ? "CREATE YOUR ACCOUNT" : isRecovery ? "CHOOSE A NEW PASSWORD" :
    isResetRequest ? "PASSWORD RECOVERY" : "WELCOME BACK";
  document.querySelector(".auth-card h1").textContent =
    isSignup ? "Join Gicomm." : isRecovery ? "Set a new password." :
    isResetRequest ? "Reset your password." : "Sign in to Gicomm.";
  document.querySelector(".auth-heading > .muted").textContent =
    isSignup ? "Create an account to discover and manage digital products." :
    isRecovery ? "Choose a new password for your Gicomm account." :
    isResetRequest ? "Enter your account email and we will send a recovery link." :
    "Access your library, saved products, and dashboard.";
  document.querySelector("#displayNameField").hidden = !isSignup;
  document.querySelector("#usernameField").hidden = !isSignup;
  document.querySelector("#termsField").hidden = !isSignup;
  document.querySelector("#emailField").hidden = isRecovery;
  const emailOnlyMode = isSignup || isResetRequest;
  document.querySelector("#identifierLabel").textContent = emailOnlyMode ? "Email" : "Email or username";
  emailInput.autocomplete = emailOnlyMode ? "email" : "username";
  emailInput.inputMode = emailOnlyMode ? "email" : "text";
  emailInput.type = emailOnlyMode ? "email" : "text";
  emailInput.placeholder = emailOnlyMode ? "name@example.com" : "name@example.com or username";
  document.querySelector("#passwordField").hidden = isResetRequest;
  document.querySelector("#confirmPasswordField").hidden = !(isSignup || isRecovery);
  document.querySelector("#confirmPasswordLabel").textContent =
    isRecovery ? "Confirm new password" : "Confirm password";
  document.querySelector("#passwordLabel").textContent =
    isRecovery ? "New password" : "Password";
  document.querySelector("#passwordHint").hidden = !isSignup && !isRecovery;
  togglePasswordButton.hidden = isResetRequest;
  passwordInput.autocomplete = isRecovery || isSignup ? "new-password" : "current-password";
  passwordInput.required = !isResetRequest;
  passwordInput.minLength = isSignup || isRecovery ? 12 : 0;
  emailInput.required = !isRecovery;
  usernameInput.required = isSignup;
  acceptTermsInput.required = isSignup;
  confirmPasswordInput.required = isSignup || isRecovery;
  confirmPasswordInput.minLength = isSignup || isRecovery ? 12 : 0;
  confirmPasswordInput.value = "";
  confirmPasswordInput.setCustomValidity("");
  authInputs.forEach((input) => {
    const control = input.closest(".auth-input-control");
    control?.classList.remove("is-touched", "is-invalid", "is-valid", "has-value");
  });
  document.querySelector(".auth-row").hidden = isSignup || isRecovery || isResetRequest;
  const googleSection=document.querySelector("#googleAuthSection");
  if(googleSection) googleSection.hidden=isRecovery||isResetRequest;
  forgotLink.hidden = isSignup || isRecovery || isResetRequest;
  signupLink.parentElement.hidden = isRecovery;
  signupLink.textContent = isSignup ? "Sign in here" : isResetRequest ? "Back to sign in" : "Create an account";
  bottomLabel.textContent = isSignup ? "Already have an account?" : isResetRequest ? "" : "New to Gicomm?";
  submitButton.textContent = isSignup ? "Create account" : isRecovery ? "Update password" :
    isResetRequest ? "Send recovery link" : "Continue";
  showMessage("");
  refreshAuthFieldStates();
}

function setBusy(busy) {
  submitButton.disabled = busy;
  submitButton.textContent = busy ? "Please wait…" :
    mode === "signup" ? "Create account" : mode === "recovery" ? "Update password" :
    mode === "reset-request" ? "Send recovery link" : "Continue";
}

async function submit(event) {
  event.preventDefault();
  showMessage("");
  setBusy(true);
  try {
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    if (mode === "signup") {
      const displayName = displayNameInput.value.trim();
      const username = usernameInput.value.trim().toLowerCase();
      if (!displayName) throw new Error("Enter your display name first.");
      if (!/^[a-z0-9_]{3,30}$/.test(username)) throw new Error("Use a username with 3–30 letters, numbers, or underscores.");
      if (password.length < 12) throw new Error("Use a password with at least 12 characters.");
      if (password !== confirmPasswordInput.value) throw new Error("Passwords do not match.");
      if (!acceptTermsInput.checked) throw new Error("Accept the Terms of Use and Privacy Policy to continue.");
      const {data:settings,error:settingsError}=await platform.marketplace.getSettings();
      if(settingsError) throw settingsError;
      if(!settings?.buyer_registration_enabled) throw new Error("New account registration is currently closed.");
      const { data, error } = await platform.auth.signUp({
        email, password, options: { data: {
          display_name: displayName,
          username,
          account_type: "buyer",
          accepted_terms:true,
          accepted_privacy:true,
          terms_version:settings.terms_version,
          privacy_version:settings.privacy_version,
        } },
      });
      if (error) throw error;
      if (data.session) window.location.assign(safeNext);
      else {
        setMode("signin");
        showMessage("Account created successfully. Welcome to Gicomm.", "success");
      }
      return;
    }
    if (mode === "signin") {
      const { error } = await platform.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const { data: { user }, error: userError } = await platform.auth.getUser();
      if (userError) throw userError;
      const destination = nextPath ? safeNext :
        user?.app_metadata?.role === "admin" ? "admin.html" : safeNext;
      window.location.assign(destination);
      return;
    }
    if (mode === "reset-request") {
      const { error } = await platform.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login.html?mode=recovery`,
      });
      if (error) throw error;
      showMessage("If an account exists for that email, a password recovery link has been sent.", "success");
      return;
    }
    if (mode === "recovery") {
      if (password !== confirmPasswordInput.value) throw new Error("The passwords do not match.");
      if (password.length < 12) throw new Error("Use a password with at least 12 characters.");
      const { error } = await platform.auth.updateUser({ password });
      if (error) throw error;
      await platform.auth.signOut();
      setMode("signin");
      showMessage("Password updated. You can now sign in with your new password.", "success");
    }
  } catch (error) {
    showMessage(error?.message || "Authentication failed. Please try again.", "error");
  } finally {
    setBusy(false);
  }
}

authInputs.forEach((input) => {
  syncAuthFieldState(input);
  input.addEventListener("input", () => {
    if (input === passwordInput || input === confirmPasswordInput) {
      refreshAuthFieldStates();
    } else {
      syncAuthFieldState(input);
    }
  });
  input.addEventListener("blur", () => {
    input.closest(".auth-input-control")?.classList.add("is-touched");
    if (input === passwordInput || input === confirmPasswordInput) {
      refreshAuthFieldStates();
    } else {
      syncAuthFieldState(input);
    }
  });
});

form.addEventListener("submit", submit);
togglePasswordButton.addEventListener("click", () => {
  const reveal = passwordInput.type === "password";
  passwordInput.type = reveal ? "text" : "password";
  togglePasswordButton.textContent = reveal ? "Hide" : "Show";
  togglePasswordButton.setAttribute("aria-label", reveal ? "Hide password" : "Show password");
  togglePasswordButton.setAttribute("aria-pressed", String(reveal));
  passwordInput.closest(".auth-input-control")?.classList.add("is-touched");
  syncAuthFieldState(passwordInput);
});
signInModeButton.addEventListener("click",()=>setMode("signin"));
signUpModeButton.addEventListener("click",()=>setMode("signup"));
signupLink.addEventListener("click", (event) => {
  event.preventDefault();
  setMode(mode === "signup" || mode === "reset-request" ? "signin" : "signup");
});
forgotLink.addEventListener("click", (event) => {
  event.preventDefault();
  setMode("reset-request");
});
const authVisual = document.querySelector(".auth-visual");
const authArt = document.querySelector("[data-auth-art]");
const reduceAuthMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (authVisual && authArt && !reduceAuthMotion.matches) {
  let motionFrame = 0;

  const resetParallax = () => {
    if (motionFrame) cancelAnimationFrame(motionFrame);
    motionFrame = 0;
    authVisual.style.setProperty("--auth-parallax-x", "0");
    authVisual.style.setProperty("--auth-parallax-y", "0");
  };

  authVisual.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const rect = authVisual.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
    const y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));

    if (motionFrame) cancelAnimationFrame(motionFrame);
    motionFrame = requestAnimationFrame(() => {
      authVisual.style.setProperty("--auth-parallax-x", x.toFixed(3));
      authVisual.style.setProperty("--auth-parallax-y", y.toFixed(3));
      motionFrame = 0;
    });
  }, { passive: true });

  authVisual.addEventListener("pointerleave", resetParallax);
  authVisual.addEventListener("pointercancel", resetParallax);
  reduceAuthMotion.addEventListener?.("change", (event) => {
    if (event.matches) resetParallax();
  });
}

if (mode === "recovery") setMode("recovery");
else if (params.get("mode") === "signup" || params.get("mode") === "creator") setMode("signup");
else setMode("signin");
void initializeGoogleSignIn();

async function redirectIfAlreadyAuthenticated() {
  if (mode === "recovery" || mode === "reset-request") return;
  try {
    const { data: { user }, error } = await platform.auth.getUser();
    if (error || !user) return;
    const destination = nextPath
      ? safeNext
      : user.app_metadata?.role === "admin" ? "admin.html" : "dashboard.html";
    window.location.replace(destination);
  } catch (error) {
    console.warn("Could not check the existing Gicomm session:", error);
  }
}
await redirectIfAlreadyAuthenticated();
