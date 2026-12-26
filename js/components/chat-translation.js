import { getCurrentLanguage } from "./i18n.js";

const languageCodes = {
  en: "en",
  id: "id",
  es: "es",
  fr: "fr",
  de: "de",
  pt: "pt",
  ja: "ja",
  zh: "zh",
  ar: "ar",
  hi: "hi",
};

export function browserTranslationAvailable() {
  return typeof globalThis.Translator !== "undefined" &&
    typeof globalThis.LanguageDetector !== "undefined";
}

export async function translateIncomingMessage(text, target = getCurrentLanguage(), onProgress = () => {}) {
  const content = String(text || "").trim();
  if (!content) throw new Error("Tidak ada teks untuk diterjemahkan.");
  if (!browserTranslationAvailable()) {
    throw new Error("Terjemahan otomatis memerlukan browser desktop yang mendukung AI Translator. Pesan asli tetap tersedia.");
  }

  const targetLanguage = languageCodes[target] || "en";
  const detectorAvailability = await LanguageDetector.availability();
  if (detectorAvailability === "unavailable") {
    throw new Error("Pendeteksi bahasa belum tersedia di perangkat ini.");
  }

  const detector = await LanguageDetector.create({
    monitor(monitor) {
      monitor.addEventListener("downloadprogress", (event) => {
        onProgress({ phase: "detect", progress: event.loaded });
      });
    },
  });

  let detected;
  try {
    const candidates = await detector.detect(content.slice(0, 2000));
    detected = candidates?.find((candidate) => candidate.confidence >= 0.45);
  } finally {
    detector.destroy?.();
  }

  if (!detected?.detectedLanguage) {
    throw new Error("Bahasa pesan belum dapat dikenali dengan yakin. Teks asli tidak diubah.");
  }

  const sourceLanguage = detected.detectedLanguage;
  if (sourceLanguage.toLowerCase() === targetLanguage.toLowerCase()) {
    return {
      translated: false,
      alreadyInTarget: true,
      sourceLanguage,
      targetLanguage,
      text: content,
    };
  }

  const options = { sourceLanguage, targetLanguage };
  const availability = await Translator.availability(options);
  if (availability === "unavailable") {
    throw new Error("Pasangan bahasa ini belum didukung oleh AI Translator di perangkat ini.");
  }

  const translator = await Translator.create({
    ...options,
    monitor(monitor) {
      monitor.addEventListener("downloadprogress", (event) => {
        onProgress({ phase: "translate", progress: event.loaded });
      });
    },
  });

  try {
    if (typeof translator.measureInputUsage === "function" &&
        Number.isFinite(translator.inputQuota)) {
      const usage = await translator.measureInputUsage(content);
      if (usage > translator.inputQuota) {
        throw new Error("Pesan terlalu panjang untuk diterjemahkan sekaligus.");
      }
    }
    const result = await translator.translate(content);
    if (!result || typeof result !== "string") {
      throw new Error("AI Translator tidak menghasilkan terjemahan.");
    }
    return {
      translated: true,
      alreadyInTarget: false,
      sourceLanguage,
      targetLanguage,
      text: result,
    };
  } finally {
    translator.destroy?.();
  }
}
