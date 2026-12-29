import {
  SUPPORTED_LANGUAGES,
  auditSiteTranslations,
  getCurrentLanguage,
  getTranslationCoverage,
  setSiteLanguage,
  translate,
} from "../components/i18n.js?v=2";

const LANGUAGE_ALIASES = Object.freeze({
  "zh-CN": "zh",
  "zh-Hans": "zh",
  "pt-BR": "pt",
  "en-US": "en",
  "id-ID": "id",
  "es-ES": "es",
  "fr-FR": "fr",
  "de-DE": "de",
  "ja-JP": "ja",
});

function normalizeLanguage(language) {
  const value = String(language || "").trim();
  const canonical = LANGUAGE_ALIASES[value] || value;
  return SUPPORTED_LANGUAGES.some((item) => item.code === canonical) ? canonical : "id";
}

export function getLanguage() {
  return getCurrentLanguage();
}

export function getLocaleTag(language = getLanguage()) {
  return SUPPORTED_LANGUAGES.find((item) => item.code === normalizeLanguage(language))?.locale || "id-ID";
}

export function translateText(value, language = "id") {
  return translate(value, normalizeLanguage(language));
}

export function t(source, values = {}) {
  let output = translate(source, getLanguage());
  for (const [key, value] of Object.entries(values || {})) {
    output = output.replaceAll("{" + key + "}", String(value));
  }
  return output;
}

export function formatNumber(value, options = {}) {
  return new Intl.NumberFormat(getLocaleTag(), options).format(Number(value));
}

export function formatCurrency(value, currency = "IDR", options = {}) {
  try {
    return new Intl.NumberFormat(getLocaleTag(), {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
      ...options,
    }).format(Number(value || 0));
  } catch {
    return String(value || 0) + " " + currency;
  }
}

export function formatDate(value, options = {}) {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return "—";
  return new Intl.DateTimeFormat(getLocaleTag(), {
    year: "numeric",
    month: "short",
    day: "numeric",
    ...options,
  }).format(date);
}

export function setLanguage(language) {
  return setSiteLanguage(normalizeLanguage(language));
}

export function auditTranslations() {
  return auditSiteTranslations();
}

export function getSupportedLanguages() {
  return SUPPORTED_LANGUAGES.map(({ code, label, locale }) => ({ code, label, locale }));
}

export { SUPPORTED_LANGUAGES };
export { getTranslationCoverage };
