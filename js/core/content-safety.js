const THREAT_PATTERNS = [
  /\b(?:aku|saya|kami|gue|gua|gw)\s+(?:(?:akan|bakal|mau)\s+)?(?:membunuh|bunuh|mencelakai|melukai|menyerang|menculik|menghabisi)\s+(?:kamu|anda|lu|lo|dia|mereka|keluargamu|keluarga\s+anda)\b/i,
  /\b(?:kamu|anda|lu|lo)\s+(?:akan|bakal)\s+(?:saya|aku|kami)\s*(?:bunuh|membunuh|celakai|lukai|serang|culik)\b/i,
  /\b(?:kubunuh|kuhabisi|kutembak|kuserang|kucelakai)\s*(?:kamu|anda|lu|lo|dia|mereka)\b/i,
  /\b(?:i|we)\s+(?:will|am\s+going\s+to|gonna)\s+(?:kill|hurt|attack|shoot|harm)\s+(?:you|him|her|them)\b/i,
  /\b(?:i'?ll|we'?ll)\s+(?:kill|hurt|attack|shoot|harm)\s+(?:you|him|her|them)\b/i,
  /\b(?:mengancam|mengintimidasi|memeras)\s+(?:akan\s+)?(?:membunuh|melukai|menyerang|menculik|menyakiti)\s+(?:kamu|anda|dia|mereka)\b/i,
  /\b(?:ancaman|ancam)\s+(?:pembunuhan|kekerasan|serangan)\s+(?:kepada|terhadap)\s+(?:kamu|anda|dia|mereka)\b/i,
];
const EVASION_PATTERNS = [
  /aku(?:akan|bakal|mau)?(?:membunuh|bunuh|mencelakai|melukai|menyerang)(?:kamu|anda|lu|lo)/i,
  /saya(?:akan|bakal|mau)?(?:membunuh|bunuh|mencelakai|melukai|menyerang)(?:kamu|anda|lu|lo)/i,
  /i(?:will|amgoingto|gonna)(?:kill|hurt|attack|harm)(?:you|him|her|them)/i,
];

function normalizeForInspection(value) {
  return String(value ?? "").normalize("NFKC").toLowerCase()
    .replace(/[іı]/g,"i").replace(/[а]/g,"a").replace(/[е]/g,"e")
    .replace(/[о]/g,"o").replace(/[с]/g,"c").replace(/[р]/g,"p")
    .replace(/[х]/g,"x").replace(/[у]/g,"y");
}

/** Deterministic text screening; not a substitute for contextual human moderation. */
export function inspectMarketplaceContent(fields = {}) {
  const findings=[];
  for(const [field,value] of Object.entries(fields)) {
    if(value===null||value===undefined) continue;
    const text=Array.isArray(value)
      ?value.map(item=>typeof item==="string"?item:Object.values(item||{}).join(" ")).join(" ")
      :typeof value==="object"?Object.values(value).join(" "):String(value);
    if(!text.trim()) continue;
    const normalized=normalizeForInspection(text).replace(/\s+/g," ");
    const compact=normalized.replace(/[^a-z0-9]/g,"");
    if(THREAT_PATTERNS.some(pattern=>pattern.test(normalized))||EVASION_PATTERNS.some(pattern=>pattern.test(compact))) {
      findings.push({field,code:"THREAT_OR_INTIMIDATION",message:"Teks ini terindikasi memuat ancaman atau intimidasi yang ditujukan kepada seseorang. Ubah konten sebelum disimpan."});
    }
  }
  return {safe:findings.length===0,findings};
}
