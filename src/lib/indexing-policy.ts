/**
 * Search indexing policy.
 *
 * Search Console showed sitewide impressions collapsing on 12-13 October 2026, days after Google's
 * September 2026 spam update finished, with even core tool pages moved to "Crawled - currently not
 * indexed". About 1,350 templated rule pages had launched in late September. Hiding most of them with
 * noindex did not help, so since 5 December 2026 only the rules listed in indexed-rules.json have their
 * own page. Every other rule is answered on its alphabetical lookup page (src/lib/rule-path.ts), and its
 * old URL redirects there (functions/games/[[path]].js).
 *
 * The list grows slowly and automatically: scripts/indexing-graduate.ts adds at most
 * `graduationPolicy.weeklyLimit` pages a week that pass `graduationCandidates` below. The build refuses
 * to ship more than `graduationPolicy.maxIndexedRules` indexable rules (scripts/audit-build.ts), so a bulk
 * change cannot silently recreate the October problem. See research/demand/indexing-recovery-2026-11.md.
 */
import indexedRules from './indexed-rules.json' with { type: 'json' };

export type IndexedRule = { slug: string; addedAt: string; reason: string };
export const indexedRuleEntries: readonly IndexedRule[] = indexedRules.rules;
export const indexedRuleSlugs: ReadonlySet<string> = new Set(indexedRuleEntries.map(rule => rule.slug));
export const isRuleIndexed = (slug: string) => indexedRuleSlugs.has(slug);
/** Publisher hubs were thin listings of rule links and were removed on 5 December 2026 (/publishers/* redirects to /games/). */
export const publisherHubsIndexed = false;

export const graduationPolicy = {
  /** New rule pages offered to search engines per weekly run. */
  weeklyLimit: 10,
  /** Game-specific words a rule page needs before it is offered for indexing. */
  minimumDepth: 80,
  /** Hard ceiling on indexable rule pages; the build audit fails above it. */
  maxIndexedRules: 400,
  /** Graduation pauses while Google indexes fewer than this share of the rule pages already offered. */
  minimumIndexedShare: 0.5,
  /** Pages offered more recently than this are left out of that share; Google has not had time to decide. */
  settleDays: 14,
  /** The share is only trusted once Google has inspected this many settled offered pages. */
  minimumInspected: 20,
} as const;

type Coverage = Record<string, { verdict?: string }>;
/**
 * Offering more pages only helps while Google keeps the ones it already has. Returns whether
 * graduation may add pages this week, from research/demand/indexing-coverage.json.
 */
export function graduationGate(rules: readonly IndexedRule[], coverage: Coverage, today: string) {
  const cutoff = new Date(new Date(`${today}T00:00:00Z`).getTime() - graduationPolicy.settleDays * 86_400_000).toISOString().slice(0, 10);
  const settled = rules.filter(rule => rule.addedAt <= cutoff).map(rule => coverage[`/games/${rule.slug}/`]).filter(page => page?.verdict);
  const indexed = settled.filter(page => page!.verdict === 'PASS').length;
  const share = settled.length ? indexed / settled.length : 0;
  const open = settled.length < graduationPolicy.minimumInspected || share >= graduationPolicy.minimumIndexedShare;
  return { open, indexed, inspected: settled.length, share };
}

/** Home page, standalone tools and the portable-rule collection. The collection is noindex only when empty. */
export const corePaths = ['/', '/coin-flip/', '/random-number-generator/', '/ways-to-pick-who-goes-first/', '/choose-who-goes-first/', '/card-draw/', '/finger-chooser/', '/dice-roller/', '/random-team-generator/', '/tools/'] as const;

type DepthFields = { slug: string; gameName: string; firstPlayerRule: string; officialTieBreak?: unknown; clarifications?: unknown; interpretation?: unknown; sources: readonly unknown[] };
const countWords = (value: unknown): number => {
  if (typeof value === 'string') return value.split(/\s+/).filter(Boolean).length;
  if (Array.isArray(value)) return value.reduce((total: number, item) => total + countWords(item), 0);
  if (value && typeof value === 'object') return Object.values(value).reduce((total: number, item) => total + countWords(item), 0);
  return 0;
};
/**
 * Words written for this game specifically: the answer, the official tie-break, clarifications and
 * interpretation. Shared template text (house fallback, share and affiliate blocks) is excluded.
 */
export const ruleDepth = (rule: DepthFields) => countWords(rule.firstPlayerRule) + countWords(rule.officialTieBreak) + countWords(rule.clarifications) + countWords(rule.interpretation);

const gameKey = (name: string) => name.toLocaleLowerCase('en').replace(/[^a-z0-9]+/g, ' ').trim();
/**
 * Rule pages eligible to be offered next, deepest first. One edition per game title: another edition
 * of an already indexed game would be a near-duplicate.
 */
export function graduationCandidates<T extends DepthFields>(catalog: readonly T[], indexed: ReadonlySet<string> = indexedRuleSlugs) {
  const indexedGames = new Set(catalog.filter(rule => indexed.has(rule.slug)).map(rule => gameKey(rule.gameName)));
  const seen = new Set<string>();
  return catalog
    .filter(rule => !indexed.has(rule.slug) && rule.sources.length > 0 && ruleDepth(rule) >= graduationPolicy.minimumDepth && !indexedGames.has(gameKey(rule.gameName)))
    .sort((a, b) => ruleDepth(b) - ruleDepth(a) || a.slug.localeCompare(b.slug))
    .filter(rule => { const key = gameKey(rule.gameName); if (seen.has(key)) return false; seen.add(key); return true; });
}
