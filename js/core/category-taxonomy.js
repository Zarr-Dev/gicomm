export const FALLBACK_CATEGORIES = Object.freeze([
  { id:"fallback-applications", slug:"applications", name:"Apps & Software", description:"Desktop, mobile, and web apps." },
  { id:"fallback-ebooks", slug:"ebooks", name:"Books & Learning", description:"E-books, courses, and digital learning materials." },
  { id:"fallback-design-assets", slug:"design-assets", name:"Design Assets", description:"Illustrations, graphics, and creative resources." },
  { id:"fallback-games", slug:"games", name:"Games & Game Assets", description:"Digital games, game assets, and interactive experiences." },
  { id:"fallback-music-audio", slug:"music-audio", name:"Audio", description:"Music, sound effects, and digital audio." },
  { id:"fallback-films-media", slug:"films-media", name:"Video & Motion", description:"Films, animation, and motion graphics." },
  { id:"fallback-design-branding", slug:"design-branding", name:"Design & Branding", description:"Digital design, identity, and brand services." },
  { id:"fallback-web-development", slug:"web-development", name:"Web & App Development", description:"Website, app, and software development services." },
  { id:"fallback-writing-translation", slug:"writing-translation", name:"Writing & Translation", description:"Writing, editing, localization, and translation." },
  { id:"fallback-marketing-social", slug:"marketing-social", name:"Marketing & Social Media", description:"Digital marketing, content, and social media services." },
  { id:"fallback-consulting-coaching", slug:"consulting-coaching", name:"Consulting & Coaching", description:"Online consulting, mentoring, and coaching." },
  { id:"fallback-other-digital-services", slug:"other-digital-services", name:"Other Digital Services", description:"Other services delivered entirely online." }
]);

export const SERVICE_CATEGORY_SLUGS = new Set([
  "design-branding","web-development","writing-translation","marketing-social",
  "consulting-coaching","other-digital-services"
]);

export const CATEGORY_SLUG_ALIASES = Object.freeze({
  "design-and-branding":"design-branding",
  "graphic-design":"design-branding",
  "branding":"design-branding",
  "web-app-development":"web-development",
  "website-development":"web-development",
  "writing-editing-translation":"writing-translation",
  "translation-localization":"writing-translation",
  "digital-marketing":"marketing-social",
  "social-media-marketing":"marketing-social",
  "consulting":"consulting-coaching",
  "coaching":"consulting-coaching",
  "other-services":"other-digital-services",
  "audio":"music-audio",
  "music":"music-audio",
  "sound-audio":"music-audio",
  "video":"films-media",
  "video-motion":"films-media",
  "video-and-motion":"films-media",
  "motion-graphics":"films-media",
  "apps":"applications",
  "apps-software":"applications",
  "books":"ebooks",
  "books-learning":"ebooks",
  "game-assets":"games"
});

export function normalizeCategorySlug(value = "") {
  return String(value).trim().toLowerCase()
    .normalize("NFKD").replace(/[\u0300-\u036f]/g,"")
    .replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
}

export function canonicalCategorySlug(value = "") {
  const slug = normalizeCategorySlug(value);
  return CATEGORY_SLUG_ALIASES[slug] || slug;
}

export function isServiceCategory(category) {
  return SERVICE_CATEGORY_SLUGS.has(canonicalCategorySlug(category?.slug || ""));
}

function categoryNameKey(category) {
  return normalizeCategorySlug(category?.name || "");
}

/**
 * Merge duplicate live category aliases into one visible canonical entry.
 * idAliases maps all source category IDs to the one category ID that the UI
 * retains, so listings in a merged category stay discoverable and filterable.
 */
export function completeCategoryTaxonomy(liveCategories) {
  const live = Array.isArray(liveCategories)
    ? liveCategories.filter((category) => category && category.id && category.name)
    : [];
  const liveCanonicalSlugs = new Set(live.map((category) => canonicalCategorySlug(category.slug)).filter(Boolean));
  const liveNameKeys = new Set(live.map(categoryNameKey).filter(Boolean));
  const candidates = [...live];

  for (const fallback of FALLBACK_CATEGORIES) {
    const slug = canonicalCategorySlug(fallback.slug);
    const name = categoryNameKey(fallback);
    if (!liveCanonicalSlugs.has(slug) && !liveNameKeys.has(name)) {
      candidates.push({ ...fallback, discoveryOnly: true });
    }
  }

  const categories = [];
  const idAliases = new Map();
  const byCanonicalKey = new Map();
  const byNameKey = new Map();

  const score = (category) => {
    const slug = normalizeCategorySlug(category.slug);
    const canonical = canonicalCategorySlug(category.slug);
    return (category.discoveryOnly ? 0 : 10) + (slug === canonical ? 2 : 0);
  };

  for (const category of candidates) {
    const canonicalSlug = canonicalCategorySlug(category.slug);
    const group = isServiceCategory(category) ? "services" : "products";
    const canonicalKey = canonicalSlug ? group + ":" + canonicalSlug : "";
    const nameKey = categoryNameKey(category);
    const existing = (canonicalKey && byCanonicalKey.get(canonicalKey)) ||
      (nameKey && byNameKey.get(group + ":" + nameKey));

    if (!existing) {
      const item = { ...category, slug: canonicalSlug || normalizeCategorySlug(category.slug) };
      categories.push(item);
      if (canonicalKey) byCanonicalKey.set(canonicalKey, item);
      if (nameKey) byNameKey.set(group + ":" + nameKey, item);
      if (category.id) idAliases.set(category.id, item.id);
      continue;
    }

    // Prefer a live canonical row over an alias or a discovery-only fallback.
    if (score(category) > score(existing)) {
      const index = categories.findIndex((item) => item.id === existing.id);
      const replacement = { ...category, slug: canonicalSlug };
      if (index >= 0) categories[index] = replacement;
      for (const [sourceId, targetId] of idAliases) {
        if (targetId === existing.id) idAliases.set(sourceId, replacement.id);
      }
      if (canonicalKey) byCanonicalKey.set(canonicalKey, replacement);
      if (nameKey) byNameKey.set(group + ":" + nameKey, replacement);
      idAliases.set(existing.id, replacement.id);
      idAliases.set(category.id, replacement.id);
    } else {
      if (canonicalKey) byCanonicalKey.set(canonicalKey, existing);
      if (nameKey) byNameKey.set(group + ":" + nameKey, existing);
      if (category.id) idAliases.set(category.id, existing.id);
    }
  }

  return { categories, idAliases };
}
