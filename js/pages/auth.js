import { platform, checkBackendHealth } from "../core/platform.js";
import { initMotion } from "../components/interactions.js";
initMotion();


const form = document.querySelector("#loginForm");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const displayNameInput = document.querySelector("#displayName");
const confirmPasswordInput = document.querySelector("#confirmPassword");
const message = document.querySelector("#authMessage");
const submitButton = form.querySelector('button[type="submit"], button:not([type])');
const submitButtonLabel = document.querySelector("#submitButtonLabel");
let submitInProgress = false;
const signupLink = document.querySelector("#signup");
const forgotLink = document.querySelector("#forgot");
const bottomLabel = document.querySelector("#authBottomLabel");
const togglePasswordButton = document.querySelector("#togglePassword");
const modeSwitcher = document.querySelector("#authModeSwitcher");
const demoLoginButton = document.querySelector("#demoLogin");
const demoLoginNote = document.querySelector("#demoLoginNote");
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
    script.onerror=()=>reject(new Error("Google Identity Services gagal dimuat. Periksa koneksi dan CSP."));
    if(!existing) document.head.append(script);
  });
  return googleScriptPromise;
}

async function handleGoogleCredential(response) {
  if(googleBusy) return;
  googleBusy=true;
  const fallbackButton=document.querySelector("#googleSignInUnavailable");
  if(fallbackButton) fallbackButton.disabled=true;
  setGoogleHint("Memverifikasi akun Google…");
  try {
    if(!googleAuthConfig?.nonce||!response?.credential) throw new Error("Respons Google tidak lengkap. Silakan coba lagi.");
    const result=await platform.auth.signInWithGoogleCredential({
      credential:response.credential,
      nonce:googleAuthConfig.nonce
    });
    if(result.error) throw result.error;
    const user=result.data?.user;
    const destination=nextPath?safeNext:
      user?.app_metadata?.role==="admin"?"admin.html":safeNext;
    window.location.assign(destination);
  } catch(error) {
    setGoogleHint(error?.message||"Google Sign-In gagal. Coba metode email.");
    if(fallbackButton) fallbackButton.disabled=false;
  } finally {
    googleBusy=false;
  }
}

async function initializeGoogleSignIn() {
  if(mode==="recovery"||mode==="reset-request") return;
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
      setGoogleHint("Google Sign-In belum diaktifkan oleh administrator (GOOGLE_CLIENT_ID belum disetel).");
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
    setGoogleHint("Gunakan akun Google terverifikasi untuk masuk atau membuat akun Gicomm.");
  } catch(error) {
    fallback.hidden=false;
    fallback.disabled=true;
    setGoogleHint(error?.message||"Google Sign-In belum tersedia. Kamu tetap dapat masuk dengan email.");
  }
}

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

  if(demoLoginButton) demoLoginButton.hidden=isSignup||isRecovery||isResetRequest;
  if(demoLoginNote) demoLoginNote.hidden=isSignup||isRecovery||isResetRequest;
  document.querySelector("#buyerAccountNotice").hidden=!isSignup;
  modeSwitcher.hidden=isRecovery||isResetRequest;
  signInModeButton.classList.toggle("active",!isSignup);
  signUpModeButton.classList.toggle("active",isSignup);
  signInModeButton.setAttribute("aria-selected",String(!isSignup));
  signUpModeButton.setAttribute("aria-selected",String(isSignup));

  document.querySelector(".auth-card .eyebrow").textContent =
    isSignup ? "BUAT AKUN BARU" : isRecovery ? "PASSWORD BARU" :
    isResetRequest ? "PEMULIHAN AKUN" : "SELAMAT DATANG";
  document.querySelector(".auth-card h1").textContent =
    isSignup ? "Buat akun Gicomm." : isRecovery ? "Perbarui password." :
    isResetRequest ? "Pemulihan password." : "Masuk ke Gicomm.";
  document.querySelector(".auth-heading > .muted").textContent =
    isSignup ? "Buat akun Buyer untuk menjelajahi dan menyimpan karya digital." :
    isRecovery ? "Gunakan password baru yang kuat untuk akun Gicomm." :
    isResetRequest ? "Masukkan email akun untuk meminta petunjuk pemulihan." :
    "Masuk untuk mengakses akun, katalog, dan wishlist pribadimu.";

  document.querySelector("#displayNameField").hidden = !isSignup;
  displayNameInput.required = isSignup;
  document.querySelector("#emailField").hidden = isRecovery;
  document.querySelector("#passwordField").hidden = isResetRequest;
  document.querySelector("#confirmPasswordField").hidden = !(isSignup || isRecovery);
  document.querySelector("#confirmPasswordLabel").textContent =
    isRecovery ? "Konfirmasi password baru" : "Konfirmasi password";
  document.querySelector("#passwordLabel").textContent =
    isRecovery ? "Password baru" : "Password";
  document.querySelector("#passwordHint").hidden = !isSignup && !isRecovery;
  togglePasswordButton.hidden = isResetRequest;

  passwordInput.autocomplete = isRecovery || isSignup ? "new-password" : "current-password";
  passwordInput.required = !isResetRequest;
  passwordInput.minLength = isSignup || isRecovery ? 12 : 0;
  emailInput.required = !isRecovery;
  confirmPasswordInput.required = isSignup || isRecovery;
  confirmPasswordInput.minLength = isSignup || isRecovery ? 12 : 0;

  // Avoid carrying a previously entered password into a different auth flow.
  passwordInput.value = "";
  passwordInput.type = "password";
  confirmPasswordInput.value = "";
  confirmPasswordInput.setCustomValidity("");
  togglePasswordButton.textContent = "Lihat";
  togglePasswordButton.setAttribute("aria-label","Tampilkan password");
  togglePasswordButton.setAttribute("aria-pressed","false");

  authInputs.forEach((input) => {
    const control = input.closest(".auth-input-control");
    control?.classList.remove("is-touched", "is-invalid", "is-valid", "has-value");
  });

  document.querySelector(".auth-row").hidden = isSignup || isRecovery || isResetRequest;
  const googleSection=document.querySelector("#googleAuthSection");
  if(googleSection) googleSection.hidden=isRecovery||isResetRequest;
  forgotLink.hidden = isSignup || isRecovery || isResetRequest;
  signupLink.parentElement.hidden = isRecovery;
  signupLink.textContent = isSignup ? "Masuk di sini" : isResetRequest ? "Kembali masuk" : "Daftar sekarang";
  bottomLabel.textContent = isSignup ? "Sudah punya akun?" : isResetRequest ? "" : "Belum punya akun?";

  updateSubmitButtonLabel();
  showMessage("");
  refreshAuthFieldStates();
}

function updateSubmitButtonLabel(busy=false) {
  const label = busy ? "Memproses…" :
    mode === "signup" ? "Buat akun" :
    mode === "recovery" ? "Perbarui password" :
    mode === "reset-request" ? "Kirim tautan pemulihan" : "Masuk";
  submitButtonLabel.textContent=label;
}

function setBusy(busy) {
  submitButton.disabled = busy;
  form.setAttribute("aria-busy",String(busy));
  updateSubmitButtonLabel(busy);
}

async function submit(event) {
  event.preventDefault();
  if(submitInProgress) return;
  submitInProgress = true;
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
        email, password, options: { data: { display_name: displayName } },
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
      showMessage("Jika email terdaftar, petunjuk pemulihan akan dikirim.", "success");
      return;
    }
    if (mode === "recovery") {
      if (password !== confirmPasswordInput.value) throw new Error("Konfirmasi password belum sama.");
      if (password.length < 12) throw new Error("Password harus terdiri dari minimal 12 karakter.");
      const { error } = await platform.auth.updateUser({ password });
      if (error) throw error;
      await platform.auth.signOut();
      setMode("signin");
      showMessage("Password berhasil diperbarui. Silakan masuk dengan password baru.", "success");
    }
  } catch (error) {
    showMessage(error?.message || "Autentikasi gagal. Silakan coba kembali.", "error");
  } finally {
    submitInProgress = false;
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
document.querySelector("#demoLogin")?.addEventListener("click",async()=>{
  const button=document.querySelector("#demoLogin");
  button.disabled=true;
  button.classList.add("is-loading");
  showMessage("Menyiapkan akun demo pribadi…");
  try{
    const health=await checkBackendHealth();
    if(health?.status!=="ok"||health?.database!=="connected") {
      throw new Error("Layanan autentikasi Gicomm belum siap. Silakan coba lagi setelah backend tersambung.");
    }
    const {data,error}=await platform.auth.signInDemo();
    if(error) throw error;
    if(!data?.user) throw new Error("Sesi demo tidak berhasil dibuat. Coba kembali.");
    window.location.assign(nextPath?safeNext:"index.html");
  }catch(error){
    showMessage(error?.message||"Akun demo belum dapat dibuat.","error");
  }finally{
    button.disabled=false;
    button.classList.remove("is-loading");
  }
});
togglePasswordButton.addEventListener("click", () => {
  const reveal = passwordInput.type === "password";
  passwordInput.type = reveal ? "text" : "password";
  togglePasswordButton.textContent = reveal ? "Sembunyikan" : "Lihat";
  togglePasswordButton.setAttribute("aria-label", reveal ? "Sembunyikan password" : "Tampilkan password");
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
  showMessage("Pemulihan password melalui email belum diaktifkan. Hubungi pengelola Gicomm untuk bantuan akun.", "info");
});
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
