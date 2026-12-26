const DAY_MS = 86_400_000;

const DEFAULT_RANKING = Object.freeze({
  mode: "balanced",
  recencyWeight: 60,
  popularityWeight: 40,
  freshnessDays: 30,
});

function numberOr(value, fallback = 0) {
  if (value === null || value === undefined || value === "") return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function timestamp(value) {
  if (value === null || value === undefined || value === "") return 0;
  const parsed = typeof value === "number" ? value : Date.parse(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function popularityValue(popularity, id) {
  const raw = popularity instanceof Map
    ? popularity.get(id)
    : popularity && typeof popularity === "object"
      ? popularity[id]
      : 0;
  return Math.max(0, numberOr(raw, 0));
}

function rankingOptions(input = {}) {
  const ranking = input && typeof input === "object" ? input : {};
  const freshness = numberOr(ranking.freshnessDays, DEFAULT_RANKING.freshnessDays);
  const recencyWeight = numberOr(ranking.recencyWeight, DEFAULT_RANKING.recencyWeight);
  const popularityWeight = numberOr(ranking.popularityWeight, DEFAULT_RANKING.popularityWeight);
  const totalWeight = recencyWeight + popularityWeight;

  return {
    mode: ["balanced", "newest", "popular"].includes(ranking.mode)
      ? ranking.mode
      : DEFAULT_RANKING.mode,
    freshnessDays: freshness > 0 ? freshness : DEFAULT_RANKING.freshnessDays,
    recencyWeight: totalWeight > 0 ? Math.max(0, recencyWeight) : DEFAULT_RANKING.recencyWeight,
    popularityWeight: totalWeight > 0 ? Math.max(0, popularityWeight) : DEFAULT_RANKING.popularityWeight,
  };
}

function recommendationScore(product, config, maxPopularity, now) {
  const createdAt = timestamp(product?.created_at);
  const ageDays = createdAt
    ? Math.max(0, (now - createdAt) / DAY_MS)
    : Infinity;
  const recency = Number.isFinite(ageDays)
    ? Math.max(0, Math.min(1, 1 - ageDays / config.freshnessDays))
    : 0;
  const saves = popularityValue(config.popularity, product?.id);
  const popularity = maxPopularity > 0 ? Math.min(1, saves / maxPopularity) : 0;

  if (config.mode === "newest") return recency;
  if (config.mode === "popular") return popularity;

  const totalWeight = config.recencyWeight + config.popularityWeight;
  return (
    recency * config.recencyWeight +
    popularity * config.popularityWeight
  ) / Math.max(1, totalWeight);
}

function maximumPopularity(popularity) {
  const values = popularity instanceof Map
    ? popularity.values()
    : popularity && typeof popularity === "object"
      ? Object.values(popularity)
      : [];

  let maximum = 0;
  for (const value of values) {
    maximum = Math.max(maximum, Math.max(0, numberOr(value, 0)));
  }
  return maximum;
}

/**
 * Sort a copy of a product list using deterministic, precomputed ranking values.
 * Popularity normalization is scanned once, and each product score is computed once.
 * Invalid dates receive zero recency; invalid prices always sort after valid prices.
 */
export function sortMarketplaceProducts(products, {
  sort = "recommended",
  ranking = DEFAULT_RANKING,
  popularity = new Map(),
  locale = "en",
  now = Date.now(),
} = {}) {
  const list = Array.isArray(products) ? products.slice() : [];
  const config = rankingOptions(ranking);
  config.popularity = popularity;

  const currentTime = Number.isFinite(Number(now)) ? Number(now) : Date.now();
  const maxPopularity = maximumPopularity(popularity);
  const mode = ["recommended", "newest", "oldest", "title", "price-low", "price-high"].includes(sort)
    ? sort
    : "recommended";
  const collator = new Intl.Collator(locale || "en", {
    sensitivity: "base",
    numeric: true,
  });

  const prepared = list.map((product, index) => ({
    product,
    index,
    createdAt: timestamp(product?.created_at),
    price: numberOr(product?.price, NaN),
    title: String(product?.title || ""),
    score: recommendationScore(product, config, maxPopularity, currentTime),
  }));

  prepared.sort((left, right) => {
    let comparison = 0;

    if (mode === "title") {
      comparison = collator.compare(left.title, right.title);
    } else if (mode === "price-low" || mode === "price-high") {
      const leftValid = Number.isFinite(left.price);
      const rightValid = Number.isFinite(right.price);

      if (leftValid !== rightValid) return leftValid ? -1 : 1;
      if (leftValid) {
        comparison = mode === "price-low"
          ? left.price - right.price
          : right.price - left.price;
      }
    } else if (mode === "newest") {
      comparison = right.createdAt - left.createdAt;
    } else if (mode === "oldest") {
      const leftHasDate = left.createdAt > 0;
      const rightHasDate = right.createdAt > 0;
      if (leftHasDate !== rightHasDate) return leftHasDate ? -1 : 1;
      if (leftHasDate) comparison = left.createdAt - right.createdAt;
    } else {
      comparison = right.score - left.score;
      if (comparison === 0) comparison = right.createdAt - left.createdAt;
    }

    // Stable tie-breaker: preserve the original order when values are equal.
    return comparison || left.index - right.index;
  });

  return prepared.map((item) => item.product);
}
