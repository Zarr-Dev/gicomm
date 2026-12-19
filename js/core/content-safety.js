/**
 * Lightweight marketplace content checks.
 * Server-side validation is authoritative; this same module powers live seller feedback.
 * Rules intentionally use context patterns rather than blocking isolated words.
 */
const RULES = [
  {
    category: "Ancaman langsung",
    severity: "block",
    pattern: /\b(?:saya|aku|kami|kita|gue|gua)\s+(?:akan|bakal|mau|ingin|berniat)\s+(?:membunuh|menghabisi|melukai|menyerang|mencelakai|membakar|meledakkan)\b/i,
  },
  {
    category: "Ancaman langsung",
    severity: "block",
    pattern: /\b(?:i|we)\s+(?:will|am going to|are going to)\s+(?:kill|hurt|attack|burn|harm)\b/i,
  },
  {
    category: "Ancaman atau pemaksaan",
    severity: "block",
    pattern: /\b(?:ancam(?:an)?|mengancam|intimidasi|pemerasan|blackmail)\s+(?:kepada|terhadap|untuk|dengan)\b/i,
  },
  {
    category: "Penyebaran data pribadi",
    severity: "block",
    pattern: /\b(?:sebar|sebarkan|publikasikan|jual|bagikan)\s+(?:alamat|nomor identitas|data pribadi|informasi pribadi)\b/i,
  },
  {
    category: "Penyalahgunaan digital",
    severity: "block",
    pattern: /\b(?:jual|menjual|menyediakan|distribusi|unduh|download)\s+(?:paket\s+)?(?:malware|ransomware|perangkat lunak pencuri kredensial)\b/i,
  },
  {
    category: "Pelanggaran hak cipta",
    severity: "block",
    pattern: /\b(?:jual|menjual|download|unduh|bagikan)\s+(?:produk|akun|software|perangkat lunak|film|ebook|game)?\s*(?:bajakan|crack ilegal|akun curian|salinan ilegal)\b/i,
  },
  {
    category: "Klaim promosi berisiko",
    severity: "review",
    pattern: /\b(?:pasti untung|jaminan keuntungan|penghasilan pasti|tanpa risiko sama sekali)\b/i,
  },
];

function normalize(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .toLocaleLowerCase("id-ID")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/[|!]/g, "i")
    .replace(/[0]/g, "o")
    .replace(/[3]/g, "e")
    .replace(/[4@]/g, "a")
    .replace(/[5$]/g, "s")
    .replace(/[7]/g, "t")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function inspectMarketplaceContent(...parts) {
  const content = normalize(parts.filter(Boolean).join(" "));
  const matches = RULES.filter((rule) => rule.pattern.test(content));
  const blocked = matches.some((rule) => rule.severity === "block");
  const categories = [...new Set(matches.map((rule) => rule.category))];
  return {
    blocked,
    flagged: matches.length > 0,
    categories,
    message: blocked
      ? "Konten terindikasi melanggar kebijakan keamanan atau hak pihak lain. Periksa kembali teks produk sebelum menyimpan."
      : matches.length
        ? "Sebagian klaim promosi memerlukan peninjauan agar tidak menyesatkan."
        : "",
  };
}
