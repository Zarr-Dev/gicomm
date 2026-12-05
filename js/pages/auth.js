import { platform } from "../core/platform.js";
import { initMotion } from "../components/interactions.js";
initMotion();


const form = document.querySelector("#loginForm");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const displayNameInput = document.querySelector("#displayName");
const confirmPasswordInput = document.querySelector("#confirmPassword");
const message = document.querySelector("#authMessage");
const submitButton = form.querySelector('button[type="submit"], button:not([type])');
const signupLink = document.querySelector("#signup");
const forgotLink = document.querySelector("#forgot");
const bottomLabel = document.querySelector("#authBottomLabel");
const togglePasswordButton = document.querySelector("#togglePassword");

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

const authInputs = [...form.querySelectorAll(".auth-input-control input")];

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
      confirmPasswordInput.value === passwordInput.value ? "" : "Konfirmasi password belum sama."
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
  document.querySelector("#emailField").hidden = isRecovery;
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
  confirmPasswordInput.required = isSignup || isRecovery;
  confirmPasswordInput.minLength = isSignup || isRecovery ? 12 : 0;
  confirmPasswordInput.value = "";
  confirmPasswordInput.setCustomValidity("");
  authInputs.forEach((input) => {
    const control = input.closest(".auth-input-control");
    control?.classList.remove("is-touched", "is-invalid", "is-valid", "has-value");
  });
  document.querySelector(".auth-row").hidden = isSignup || isRecovery || isResetRequest;
  forgotLink.hidden = isSignup || isRecovery || isResetRequest;
  signupLink.parentElement.hidden = isRecovery;
  signupLink.textContent = isSignup ? "Masuk di sini" : isResetRequest ? "Kembali masuk" : "Buat akun";
  bottomLabel.textContent = isSignup ? "Sudah punya akun?" : isResetRequest ? "" : "Belum punya akun?";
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
      if (!displayName) throw new Error("Masukkan nama tampilan terlebih dahulu.");
      if (password.length < 12) throw new Error("Password harus terdiri dari minimal 12 karakter.");
      if (password !== confirmPasswordInput.value) throw new Error("Konfirmasi password belum sama.");
      const { data, error } = await platform.auth.signUp({
        email, password, options: { data: { display_name: displayName, account_type: params.get("mode") === "creator" ? "seller" : "buyer" } },
      });
      if (error) throw error;
      if (data.session) window.location.assign(safeNext);
      else {
        setMode("signin");
        showMessage("Akun berhasil dibuat. Selamat datang di Gicomm.", "success");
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
  togglePasswordButton.setAttribute("aria-label", reveal ? "Sembunyikan password" : "Tampilkan password");
  togglePasswordButton.setAttribute("aria-pressed", String(reveal));
  passwordInput.closest(".auth-input-control")?.classList.add("is-touched");
  syncAuthFieldState(passwordInput);
});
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
