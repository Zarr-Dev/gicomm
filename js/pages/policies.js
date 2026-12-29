import { platform } from "../core/platform.js";
import { initSitePreferences } from "../components/i18n.js?v=2";

initSitePreferences();
const status=document.querySelector("#policyStatus");
try {
  const {data,error}=await platform.marketplace.getSettings();
  if(error) throw error;
  document.querySelector("#termsVersion").textContent="v"+data.terms_version;
  document.querySelector("#privacyVersion").textContent="v"+data.privacy_version;
  document.querySelector("#sellerPolicyVersion").textContent="v"+data.seller_policy_version;
  document.querySelector("#termsText").textContent=data.terms_text;
  document.querySelector("#privacyText").textContent=data.privacy_text;
  document.querySelector("#sellerPolicyText").textContent=data.seller_policy_text;
  status.textContent="DRAF KEBIJAKAN v1.1 — perlu pemeriksaan hukum, pelengkapan identitas pengelola, dan verifikasi proses operasional sebelum transaksi produksi dibuka.";
} catch(error) {
  status.textContent="Current policies could not be loaded: "+(error.message||"Backend unavailable.");
  for(const id of ["termsText","privacyText","sellerPolicyText"]) document.querySelector("#"+id).textContent="Policy content is unavailable.";
}
