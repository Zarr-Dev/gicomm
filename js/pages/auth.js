import { platform } from "../core/platform.js";
import { initMotion, initMarketplaceHeaderScroll } from "../components/interactions.js";
import { initSitePreferences, getCurrentLanguage, translate } from "../components/i18n.js";
initSitePreferences();
initMarketplaceHeaderScroll();
const dedicatedSignupPage = document.body.dataset.authPage === "signup";
if (!dedicatedSignupPage) initMotion();


const form = document.querySelector("#loginForm");
const signupForm = document.querySelector("#signupForm");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const displayNameInput = document.querySelector("#displayName");
const usernameInput = document.querySelector("#username");
const confirmPasswordInput = document.querySelector("#confirmPassword");
const recoveryConfirmPasswordInput = document.querySelector("#recoveryConfirmPassword");
const acceptTermsInput = document.querySelector("#acceptTerms");
const message = document.querySelector("#authMessage");
const submitButton = form?.querySelector('button[type="submit"], button:not([type])');
const signupSubmitButton = document.querySelector("#signupSubmitButton");
const signupNextButton = document.querySelector("#signupNextButton");
const signupBackButton = document.querySelector("#signupBackButton");
const signupSkipButton = document.querySelector("#signupSkipButton");
const signupContinueButton = document.querySelector("#signupContinueButton");
const signupStepMessage = document.querySelector("#signupStepMessage");
const signupStepPanels = [...document.querySelectorAll("[data-signup-panel]")];
const signupProgressButtons = [...document.querySelectorAll("[data-signup-step]")];
const signupTranscript = document.querySelector("#signupChatTranscript");
const signupCategoryOptions = document.querySelector("#signupCategoryOptions");
const signupLink = document.querySelector("#signup");
const forgotLink = document.querySelector("#forgot");
const bottomLabel = document.querySelector("#authBottomLabel");
const togglePasswordButton = document.querySelector("#togglePassword");
const toggleSignupPasswordButton = document.querySelector("#toggleSignupPassword");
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
let mode = dedicatedSignupPage ? "signup" : params.get("mode") === "recovery" ? "recovery" : "signin";
let signupStep = 0;
let signupTransitioning = false;
const completedSignupSteps = new Set();
const signupStepNames = ["Profile", "Email", "Password", "Interests", "Discovery", "Finish"];


let googleAuthConfig=null;
let googleScriptPromise=null;
let googleBusy=false;
let authSubmitting = false;
let signupSubmitting = false;

const AUTH_ERROR_MESSAGES = {
  INVALID_CREDENTIALS: "The email/username or password is incorrect. Check your details and try again.",
  EMAIL_EXISTS: "An account with this email already exists. Sign in instead.",
  USERNAME_EXISTS: "That username is already taken. Choose another one.",
  REGISTRATION_CLOSED: "New account registration is temporarily closed.",
  EMAIL_SERVICE_NOT_CONFIGURED: "Password recovery is not available yet because Gicomm’s email delivery service has not been configured.",
  GOOGLE_NOT_CONFIGURED: "Google Sign-In has not been configured by the administrator yet.",
  UNTRUSTED_PROXY: "This deployment is not connected to the trusted Gicomm backend. Account access requires the configured gateway.",
  BACKEND_UNAVAILABLE: "The Gicomm account service cannot be reached from this deployment. Real accounts and Google Sign-In need a connected backend; local demo accounts may still work in this browser.",
};

function authErrorMessage(error, fallback) {
  const code = String(error?.code || "");
  if (AUTH_ERROR_MESSAGES[code]) return AUTH_ERROR_MESSAGES[code];
  return String(error?.message || "").trim() || fallback;
}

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
        favorite_categories:[...signupCategoryOptions.querySelectorAll('input[type="checkbox"]:checked')].map((input)=>input.value),
        discovery_source:document.querySelector('input[name="discoverySource"]:checked')?.value||"",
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
    setGoogleHint(authErrorMessage(error, "Google Sign-In failed. Try signing in with email."));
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
    setGoogleHint(authErrorMessage(error, "Google Sign-In is unavailable. You can still use email."));
  }
}

const authInputs = [...document.querySelectorAll(".auth-input-control input")];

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
  if (recoveryConfirmPasswordInput) {
    recoveryConfirmPasswordInput.setCustomValidity(
      mode === "recovery" && recoveryConfirmPasswordInput.value !== passwordInput.value
        ? "Passwords do not match."
        : ""
    );
  }
  const signupPassword = document.querySelector("#signupPassword");
  if (confirmPasswordInput && signupPassword) {
    confirmPasswordInput.setCustomValidity(
      mode === "signup" && confirmPasswordInput.value !== signupPassword.value
        ? "Passwords do not match."
        : ""
    );
  }
  authInputs.forEach(syncAuthFieldState);
}


function showMessage(text, kind = "info") {
  message.hidden = !text;
  message.textContent = text;
  message.dataset.kind = kind;
}

function showSignupStepMessage(text = "") {
  signupStepMessage.hidden = !text;
  signupStepMessage.textContent = text;
}

function addSignupChatMessage(text, sender = "bot") {
  const bubble = document.createElement("p");
  bubble.className = `signup-chat-message is-${sender}`;
  bubble.textContent = text;
  signupTranscript.append(bubble);
  signupTranscript.scrollTop = signupTranscript.scrollHeight;
}

function addSignupTypingIndicator() {
  const indicator = document.createElement("p");
  indicator.className = "signup-chat-message is-bot is-typing";
  indicator.setAttribute("role", "status");
  indicator.setAttribute("aria-label", "Your Gicomm buddy is typing");
  for (let index = 0; index < 3; index += 1) {
    const dot = document.createElement("span");
    dot.setAttribute("aria-hidden", "true");
    indicator.append(dot);
  }
  signupTranscript.append(indicator);
  signupTranscript.scrollTop = signupTranscript.scrollHeight;
  return indicator;
}

function setSignupTransitionBusy(busy) {
  signupTransitioning = busy;
  signupNextButton.disabled = busy;
  signupBackButton.disabled = busy;
  if (signupSkipButton) signupSkipButton.disabled = busy;
  signupProgressButtons.forEach((button) => {
    button.disabled = busy || Number(button.dataset.signupStep) >= signupStep;
  });
}

function updateGoogleVisibility() {
  const googleSection = document.querySelector("#googleAuthSection");
  if (googleSection) {
    googleSection.hidden = mode === "recovery" || mode === "reset-request" ||
      (mode === "signup" && signupStep !== signupStepPanels.length - 1);
  }
}

function renderSignupStep(nextStep) {
  signupStep = nextStep;
  signupStepPanels.forEach((panel, index) => {
    panel.hidden = index !== signupStep;
  });
  signupProgressButtons.forEach((button, index) => {
    button.disabled = index >= signupStep;
    if (index === signupStep) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });
  document.querySelector("#signupStepLabel").textContent =
    `Step ${signupStep + 1} of ${signupStepPanels.length} · ${signupStepNames[signupStep]}`;
  signupBackButton.hidden = signupStep === 0;
  if (signupSkipButton) {
    signupSkipButton.hidden = ![3, 4].includes(signupStep);
    signupSkipButton.textContent = "Skip this question";
  }
  signupNextButton.hidden = signupStep === signupStepPanels.length - 1;
  signupNextButton.textContent = signupStep === 0 ? "Let’s go →" :
    signupStep === signupStepPanels.length - 2 ? "Ready →" : "Continue →";
  signupSubmitButton.hidden = signupStep !== signupStepPanels.length - 1;
  updateGoogleVisibility();
}

function validateSignupStep() {
  const fields = {
    0: [displayNameInput, usernameInput],
    1: [document.querySelector("#signupEmail")],
    2: [document.querySelector("#signupPassword"), confirmPasswordInput],
    3: [],
    4: [],
    5: [acceptTermsInput],
  }[signupStep];
  if (signupStep === 0) {
    const name = displayNameInput.value.trim();
    displayNameInput.setCustomValidity(name.length >= 2 && name.length <= 80 ? "" : "Enter a name between 2 and 80 characters.");
    usernameInput.setCustomValidity(/^[a-z0-9_]{3,30}$/.test(usernameInput.value.trim().toLowerCase())
      ? ""
      : "Use 3–30 letters, numbers, or underscores for your username.");
  }
  if (signupStep === 2) refreshAuthFieldStates();
  for (const field of fields) {
    if (!field.reportValidity()) return false;
  }
  if (signupStep === 3 && signupCategoryOptions.querySelectorAll('input[type="checkbox"]:checked').length > 3) {
    showSignupStepMessage("Choose up to three favorite categories, or skip this optional question.");
    return false;
  }
  showSignupStepMessage("");
  return true;
}

function signupAnswerForStep(step) {
  if (step === 0) return `I’m ${displayNameInput.value.trim()} — @${usernameInput.value.trim()}.`;
  if (step === 1) return "Email added — nice!";
  if (step === 2) return "Password tucked away safely. You won’t see it in this chat.";
  if (step === 3) {
    const categories = [...signupCategoryOptions.querySelectorAll('input[type="checkbox"]:checked')]
      .map((input) => input.closest("label").querySelector("span").textContent.trim());
    const interests = categories.length ? categories.join(", ") : "No categories yet";
    return `${interests}.`;
  }
  if (step === 4) {
    const discovery = document.querySelector('input[name="discoverySource"]:checked');
    return discovery
      ? `I found Gicomm through ${discovery.closest("label").querySelector("span").textContent.trim()}.`
      : "I’ll skip the discovery question for now.";
  }
  return "I agree to the current Terms of Use and Privacy Policy.";
}

function signupPromptForStep(step) {
  if (step === 1) return `Nice to meet you, ${displayNameInput.value.trim()}! What email should we use?`;
  if (step === 2) return "Sweet. Let’s make a password that only you know.";
  if (step === 3) return "Password sorted (and kept private 🔒). What kinds of digital things are you into?";
  if (step === 4) return "Quick curiosity: where did you first spot Gicomm?";
  return `Looking good, ${displayNameInput.value.trim()}! One tiny checkbox and you’re in.`;
}

function advanceSignupStep() {
  if (signupTransitioning) return;
  if (!validateSignupStep()) return;
  addSignupChatMessage(signupAnswerForStep(signupStep), "user");
  completedSignupSteps.add(signupStep);
  const nextStep = signupStep + 1;
  const typing = addSignupTypingIndicator();
  setSignupTransitionBusy(true);
  window.setTimeout(() => {
    typing.remove();
    addSignupChatMessage(signupPromptForStep(nextStep));
    renderSignupStep(nextStep);
    setSignupTransitionBusy(false);
  }, 360);
}

function signupStepBack() {
  if (!signupTransitioning && signupStep > 0) renderSignupStep(signupStep - 1);
}

function setSignupBusy(busy) {
  signupForm?.setAttribute("aria-busy", String(busy));
  signupSubmitButton.disabled = busy;
  signupNextButton.disabled = busy;
  signupBackButton.disabled = busy;
  if (signupSkipButton) signupSkipButton.disabled = busy;
  if (busy) signupSubmitButton.textContent = "Creating your account…";
  else signupSubmitButton.innerHTML = 'Create my account <span>↗</span>';
}

async function loadSignupCategories() {
  const status = document.querySelector("#signupPreferencesStatus");
  try {
    const { data, error } = await platform.from("categories")
      .select("slug,name")
      .eq("is_active", true)
      .order("name");
    if (error) throw error;
    if (!Array.isArray(data)) throw new Error("Category list was not returned by the marketplace.");
    signupCategoryOptions.replaceChildren();
    const fragment = document.createDocumentFragment();
    for (const category of data) {
      const label = document.createElement("label");
      label.className = "signup-category-option";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.name = "favoriteCategories";
      input.value = category.slug;
      const name = document.createElement("span");
      name.textContent = category.name;
      label.append(input, name);
      fragment.append(label);
    }
    signupCategoryOptions.append(fragment);
    status.textContent = data.length ? "Choose up to 3 (optional)." : "No categories are available right now; you can skip this step.";
  } catch (error) {
    status.textContent = `Favorite categories could not load: ${error?.message || "please try again later."} You can continue without them.`;
  }
}

async function submitSignup() {
  if (signupSubmitting) return;
  signupSubmitting = true;
  showMessage("");
  showSignupStepMessage("");
  setSignupBusy(true);
  try {
    const { data: settings, error: settingsError } = await platform.marketplace.getSettings();
    if (settingsError) throw settingsError;
    if (!settings?.buyer_registration_enabled) throw new Error("New account registration is currently closed.");
    const favoriteCategories = [...signupCategoryOptions.querySelectorAll('input[type="checkbox"]:checked')]
      .map((input) => input.value);
    const discoverySource = document.querySelector('input[name="discoverySource"]:checked')?.value || "";
    const { data, error } = await platform.auth.signUp({
      email: document.querySelector("#signupEmail").value.trim(),
      password: document.querySelector("#signupPassword").value,
      options: { data: {
        display_name: displayNameInput.value.trim(),
        username: usernameInput.value.trim().toLowerCase(),
        account_type: "buyer",
        accepted_terms: true,
        accepted_privacy: true,
        terms_version: settings.terms_version,
        privacy_version: settings.privacy_version,
        favorite_categories: favoriteCategories,
        discovery_source: discoverySource,
      } },
    });
    if (error) throw error;
    if (data.session) {
      if (data.demo) {
        addSignupChatMessage(translate("Your demo account is ready. Sign in later with the same email or username and password.", getCurrentLanguage()), "bot");
        addSignupChatMessage(translate("Your demo account is saved only in this browser. It will not sync to other devices.", getCurrentLanguage()), "bot");
        showMessage(translate("Your demo account is ready. Sign in later with the same email or username and password.", getCurrentLanguage()), "success");
      } else {
        addSignupChatMessage(`You’re in, ${displayNameInput.value.trim()}! Your Gicomm journey starts now.`, "bot");
        showMessage("Your Gicomm account has been created.", "success");
      }
      signupSubmitButton.hidden = true;
      signupContinueButton.hidden = false;
      signupContinueButton.addEventListener("click", () => window.location.assign(safeNext), { once: true });
    } else if (dedicatedSignupPage) {
      addSignupChatMessage("Check your inbox for a quick confirmation link. See you in there! 💌");
      showMessage("Account created. Confirm your email, then sign in.", "success");
      signupSubmitButton.hidden = true;
      signupContinueButton.hidden = false;
      signupContinueButton.textContent = "Back to sign in";
      signupContinueButton.addEventListener("click", () => window.location.assign("login.html"), { once: true });
    } else {
      setMode("signin");
      showMessage("Account created. Check your email to confirm it, then sign in.", "success");
    }
  } catch (error) {
    showMessage(authErrorMessage(error, "We couldn’t create your account. Please try again."), "error");
  } finally {
    setSignupBusy(false);
    signupSubmitting = false;
  }
}

function setMode(nextMode) {
  mode = nextMode;
  document.body.dataset.authMode = mode;
  const isSignup = mode === "signup";
  if (dedicatedSignupPage) {
    if (!isSignup) {
      window.location.assign("login.html");
      return;
    }
    renderSignupStep(signupStep);
    updateGoogleVisibility();
    showMessage("");
    return;
  }
  const isRecovery = mode === "recovery";
  const isResetRequest = mode === "reset-request";
  form.hidden = isSignup;
  if (signupForm) signupForm.hidden = !isSignup;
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
  document.querySelector("#emailField").hidden = isRecovery;
  const emailOnlyMode = isResetRequest;
  document.querySelector("#identifierLabel").textContent = emailOnlyMode ? "Email" : "Email or username";
  emailInput.autocomplete = emailOnlyMode ? "email" : "username";
  emailInput.inputMode = emailOnlyMode ? "email" : "text";
  emailInput.type = emailOnlyMode ? "email" : "text";
  emailInput.placeholder = emailOnlyMode ? "name@example.com" : "name@example.com or username";
  document.querySelector("#passwordField").hidden = isResetRequest;
  document.querySelector("#confirmPasswordField").hidden = !isRecovery;
  document.querySelector("#confirmPasswordLabel").textContent =
    "Confirm new password";
  document.querySelector("#passwordLabel").textContent =
    isRecovery ? "New password" : "Password";
  document.querySelector("#passwordHint").hidden = !isRecovery;
  togglePasswordButton.hidden = isResetRequest;
  passwordInput.autocomplete = isRecovery ? "new-password" : "current-password";
  passwordInput.required = !isResetRequest;
  passwordInput.minLength = isRecovery ? 12 : 0;
  emailInput.required = !isRecovery;
  recoveryConfirmPasswordInput.required = isRecovery;
  recoveryConfirmPasswordInput.minLength = isRecovery ? 12 : 0;
  recoveryConfirmPasswordInput.value = "";
  recoveryConfirmPasswordInput.setCustomValidity("");
  authInputs.forEach((input) => {
    const control = input.closest(".auth-input-control");
    control?.classList.remove("is-touched", "is-invalid", "is-valid", "has-value");
  });
  document.querySelector(".auth-row").hidden = isRecovery || isResetRequest;
  updateGoogleVisibility();
  forgotLink.hidden = isSignup || isRecovery || isResetRequest;
  signupLink.parentElement.hidden = isRecovery;
  signupLink.href = isRecovery || isResetRequest ? "#" : "signup.html";
  signupLink.textContent = isRecovery || isResetRequest ? "Back to sign in" : "Create an account";
  bottomLabel.textContent = isSignup ? "Already have an account?" : isResetRequest ? "" : "New to Gicomm?";
  submitButton.textContent = isRecovery ? "Update password" :
    isResetRequest ? "Send recovery link" : "Continue";
  showMessage("");
  refreshAuthFieldStates();
}

function setBusy(busy) {
  form?.setAttribute("aria-busy", String(busy));
  submitButton.disabled = busy;
  submitButton.textContent = busy ? "Please wait…" :
    mode === "recovery" ? "Update password" :
    mode === "reset-request" ? "Send recovery link" : "Continue";
}

async function submit(event) {
  event.preventDefault();
  if (authSubmitting) return;
  authSubmitting = true;
  showMessage("");
  setBusy(true);
  try {
    const email = emailInput.value.trim();
    const password = passwordInput.value;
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
      if (password !== recoveryConfirmPasswordInput.value) throw new Error("The passwords do not match.");
      if (password.length < 12) throw new Error("Use a password with at least 12 characters.");
      const { error } = await platform.auth.updateUser({ password });
      if (error) throw error;
      await platform.auth.signOut();
      setMode("signin");
      showMessage("Password updated. You can now sign in with your new password.", "success");
    }
  } catch (error) {
    showMessage(authErrorMessage(error, "Authentication failed. Please try again."), "error");
  } finally {
    setBusy(false);
    authSubmitting = false;
  }
}

authInputs.forEach((input) => {
  syncAuthFieldState(input);
  input.addEventListener("input", () => {
    if (input === passwordInput || input === recoveryConfirmPasswordInput ||
        input === document.querySelector("#signupPassword") || input === confirmPasswordInput) {
      refreshAuthFieldStates();
    } else {
      syncAuthFieldState(input);
    }
  });
  input.addEventListener("blur", () => {
    input.closest(".auth-input-control")?.classList.add("is-touched");
    if (input === passwordInput || input === recoveryConfirmPasswordInput ||
        input === document.querySelector("#signupPassword") || input === confirmPasswordInput) {
      refreshAuthFieldStates();
    } else {
      syncAuthFieldState(input);
    }
  });
});

usernameInput?.addEventListener("input", () => {
  // The handle is a profile alias, not an email/login autofill field.
  usernameInput.setCustomValidity("");
  syncAuthFieldState(usernameInput);
});

usernameInput?.addEventListener("blur", () => {
  const normalized = usernameInput.value.trim().toLowerCase();
  usernameInput.value = normalized;
  usernameInput.setCustomValidity(
    !normalized || /^[a-z0-9_]{3,30}$/.test(normalized)
      ? ""
      : "Use 3–30 lowercase letters, numbers, or underscores for your username."
  );
  syncAuthFieldState(usernameInput);
});

form?.addEventListener("submit", submit);
signupForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (signupStep < signupStepPanels.length - 1) {
    advanceSignupStep();
    return;
  }
  if (!validateSignupStep()) return;
  if (!completedSignupSteps.has(signupStep)) {
    addSignupChatMessage(signupAnswerForStep(signupStep), "user");
    addSignupChatMessage(`All set, ${displayNameInput.value.trim()}! Create your account when you’re ready.`);
    completedSignupSteps.add(signupStep);
  }
  void submitSignup();
});
signupNextButton?.addEventListener("click", advanceSignupStep);
signupBackButton?.addEventListener("click", signupStepBack);
signupSkipButton?.addEventListener("click", advanceSignupStep);
signupProgressButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const target = Number(button.dataset.signupStep);
    if (!signupTransitioning && target < signupStep) renderSignupStep(target);
  });
});
signupCategoryOptions?.addEventListener("change", (event) => {
  if (event.target.type !== "checkbox") return;
  const selected = signupCategoryOptions.querySelectorAll('input[type="checkbox"]:checked');
  if (selected.length > 3) {
    event.target.checked = false;
    showSignupStepMessage("Three is the limit—pick your top favorites!");
    return;
  }
  showSignupStepMessage("");
});
if (signupCategoryOptions) void loadSignupCategories();
togglePasswordButton?.addEventListener("click", () => {
  const reveal = passwordInput.type === "password";
  passwordInput.type = reveal ? "text" : "password";
  togglePasswordButton.textContent = reveal ? "Hide" : "Show";
  togglePasswordButton.setAttribute("aria-label", reveal ? "Hide password" : "Show password");
  togglePasswordButton.setAttribute("aria-pressed", String(reveal));
  passwordInput.closest(".auth-input-control")?.classList.add("is-touched");
  syncAuthFieldState(passwordInput);
});
toggleSignupPasswordButton?.addEventListener("click", () => {
  const signupPassword = document.querySelector("#signupPassword");
  const reveal = signupPassword.type === "password";
  signupPassword.type = reveal ? "text" : "password";
  toggleSignupPasswordButton.textContent = reveal ? "Hide" : "Show";
  toggleSignupPasswordButton.setAttribute("aria-label", reveal ? "Hide password" : "Show password");
  toggleSignupPasswordButton.setAttribute("aria-pressed", String(reveal));
  signupPassword.closest(".auth-input-control")?.classList.add("is-touched");
  refreshAuthFieldStates();
});
signInModeButton?.addEventListener("click",()=>setMode("signin"));
signUpModeButton?.addEventListener("click",()=>window.location.assign(signUpModeButton.dataset.href || "signup.html"));
signupLink?.addEventListener("click", (event) => {
  if (mode !== "recovery" && mode !== "reset-request") return;
  event.preventDefault();
  setMode("signin");
});
forgotLink?.addEventListener("click", (event) => {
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

if (dedicatedSignupPage) setMode("signup");
else if (params.get("mode") === "signup" || params.get("mode") === "creator") {
  const signupUrl = new URL("signup.html", window.location.href);
  if (nextPath) signupUrl.searchParams.set("next", safeNext);
  window.location.replace(signupUrl);
}
else if (mode === "recovery") setMode("recovery");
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
