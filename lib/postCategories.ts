/**
 * Subject categories for the /learn index.
 *
 * An article's `tag` says what KIND of piece it is (guide, analysis, basics,
 * compare). That is no way to browse fifty articles: twenty "analysis" pieces
 * about elections, oil and the NBA are not one shelf. The category says what
 * the article is ABOUT, and is what the index groups by.
 *
 * Derived, not hand-kept: every article already lists the topic slugs it
 * belongs to (the same ones that place it on market pages), so a new article
 * lands on the right shelf without anyone remembering to file it. A
 * `category:` line in the frontmatter overrides the rules for the odd one out.
 *
 * Pure and dependency-free: imported by the server loader and the client index.
 */

export const POST_CATEGORIES = ["start", "howto", "traders", "sports", "politics", "economy", "geopolitics", "crypto"] as const;
export type PostCategory = (typeof POST_CATEGORIES)[number];

/** Articles about using the product that carry a market topic only as an example. */
const HOWTO_SLUGS = new Set([
  "bankroll-management",
  "buying-99-cent-shares",
  "how-to-deposit-money-on-polymarket",
  "how-to-withdraw-money-from-polymarket",
]);

/** Orientation pieces that are not tagged as basics. */
const START_SLUGS = new Set(["getting-started-from-telegram", "how-accurate-were-prediction-markets-2025"]);

const TOPIC_RULES: [RegExp, PostCategory][] = [
  [/^(football|epl|ucl|uel|laliga|seriea|bundesliga|ligue1|nba|nfl|mlb|nhl|tennis|atp|wta|ufc|f1|cricket|esports|sports)/, "sports"],
  [/^(midterms|global-elections|trump|politics|us-politics)/, "politics"],
  [/^economy/, "economy"],
  [/^crypto/, "crypto"],
  [/^(iran|ukraine|israel|middle-east|geopolitics|china|russia)/, "geopolitics"],
];

/** The tag is localised in each translation ("BASICS" / «مبانی»); read either. */
function isOrientation(tag: string): boolean {
  const t = tag.trim().toUpperCase();
  return t === "BASICS" || t === "COMPARE" || tag.trim() === "مبانی" || tag.trim() === "مقایسه";
}

export function categoryOf(p: { slug: string; tag: string; topics: string[]; category?: unknown }): PostCategory {
  if (typeof p.category === "string" && (POST_CATEGORIES as readonly string[]).includes(p.category)) return p.category as PostCategory;
  if (/trader|copy-trading|whale/.test(p.slug)) return "traders";
  if (HOWTO_SLUGS.has(p.slug)) return "howto";
  if (START_SLUGS.has(p.slug) || isOrientation(p.tag)) return "start";
  // The first topic is the author's primary one.
  for (const topic of p.topics) for (const [re, cat] of TOPIC_RULES) if (re.test(topic)) return cat;
  return "howto";
}
