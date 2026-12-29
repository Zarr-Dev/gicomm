import { getCurrentLanguage } from "./i18n.js?v=2";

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
    let translatedText = "";
    const quota = Number(translator.inputQuota || 0);
    if (quota > 0 && typeof translator.measureInputUsage === "function") {
      const usage = Number(await translator.measureInputUsage(content));
      if (Number.isFinite(usage) && usage > quota) {
        const chunks = [];
        let remaining = content;
        while (remaining.length) {
          let size = Math.min(1200, remaining.length);
          let chunk = remaining.slice(0, size);
          while (chunk.length > 180) {
            const chunkUsage = Number(await translator.measureInputUsage(chunk));
            if (!Number.isFinite(chunkUsage) || chunkUsage <= quota * 0.9) break;
            size = Math.max(180, Math.floor(size * (quota * 0.78 / chunkUsage)));
            chunk = remaining.slice(0, size);
          }
          if (!chunk.trim()) throw new Error("Sebagian pesan tidak dapat diproses untuk terjemahan.");
          chunks.push(chunk);
          remaining = remaining.slice(chunk.length);
        }
        const translatedChunks = [];
        for (let index = 0; index < chunks.length; index += 1) {
          const result = await translator.translate(chunks[index]);
          if (typeof result !== "string" || !result.trim()) {
            throw new Error("AI Translator tidak menghasilkan terjemahan lengkap.");
          }
          translatedChunks.push(result);
          onProgress({ phase: "translate", progress: (index + 1) / chunks.length });
        }
        translatedText = translatedChunks.join("");
      }
    }
    if (!translatedText) translatedText = await translator.translate(content);
    if (!translatedText || typeof translatedText !== "string") {
      throw new Error("AI Translator tidak menghasilkan terjemahan.");
    }
    return {
      translated: true,
      alreadyInTarget: false,
      sourceLanguage,
      targetLanguage,
      text: translatedText,
    };
  } finally {
    translator.destroy?.();
  }
}
