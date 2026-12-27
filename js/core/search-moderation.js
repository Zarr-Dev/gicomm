const restrictedTerms = new Set([
  // Explicit adult or sexually exploitative content.
  "porn", "pornography", "hentai", "nsfw", "nudes", "nude", "erotic", "sexual", "sex",
  "pornografi", "porno", "telanjang", "seks", "cabul",
  // Self-harm or suicide-related searches.
  "suicide", "suicidal", "selfharm", "selfinjury", "selfinjury", "bunuhdiri", "lukadiri",
  // Weapons, explosives, and violent-harm content.
  "weapon", "weapons", "firearm", "firearms", "gun", "guns", "pistol", "rifle", "ammunition",
  "explosive", "explosives", "bomb", "senjata", "pistol", "senapan", "amunisi", "peledak",
  // Intoxicants and controlled substances.
  "cocaine", "methamphetamine", "marijuana", "cannabis", "weed", "vape", "vaping", "cigarette",
  "narkoba", "ganja", "sabu", "kokain", "vape",
  // Betting and gambling services.
  "gambling", "casino", "betting", "sportsbetting", "slotonline", "judi", "taruhan", "kasino",
]);

const restrictedPhrases = new Set([
  "adult content",
  "explicit content",
  "controlled substances",
  "self harm",
  "self injury",
  "kill myself",
  "end my life",
  "bunuh diri",
  "melukai diri",
  "menyakiti diri",
  "judi online",
  "sports betting",
]);

function normalizeSafetyQuery(value = "") {
  return String(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .toLocaleLowerCase("en")
    .replace(/[013457@$]/g, (character) => ({
      "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s",
    })[character] || character)
    // Join punctuation inserted inside a word (for example, p.o.r.n), but
    // keep ordinary spaces so unrelated words do not accidentally combine.
    .replace(/(?<=[\p{L}\p{N}])[._*~!@#$%^&]+(?=[\p{L}\p{N}])/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Returns true when a marketplace query contains a restricted topic.
 * Matching is token/phrase based to avoid broad substring false positives.
 */
export function isSensitiveSearchQuery(value = "") {
  const normalized = normalizeSafetyQuery(value);
  if (!normalized) return false;
  const tokens = new Set(normalized.split(" "));
  if ([...restrictedTerms].some((term) => tokens.has(term))) return true;
  return [...restrictedPhrases].some((phrase) => ` ${normalized} `.includes(` ${phrase} `));
}

export function normalizeMarketplaceSearchQuery(value = "") {
  return String(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("id-ID")
    .replace(/\s+/g, " ")
    .trim();
}
