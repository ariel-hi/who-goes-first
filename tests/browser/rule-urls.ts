import { readFileSync } from 'node:fs';
import { getCatalog } from '../../src/lib/content/catalog';
import { lookupLetter, lookupPath } from '../../src/lib/lookup-letter';
import { DEV } from './urls';

// Since December 2026 only rules in src/lib/indexed-rules.json keep a published page. Every other
// rule is answered on its alphabetical lookup page, and the local editorial preview (the dev server)
// still renders its full article for review. Mirrors src/lib/rule-path.ts, whose JSON import
// Playwright's loader cannot read.
const kept = new Set((JSON.parse(readFileSync('src/lib/indexed-rules.json', 'utf8')) as { rules: { slug: string }[] }).rules.map(rule => rule.slug));
const bySlug = new Map(getCatalog().map(rule => [rule.slug, rule]));

export const hasRulePage = (slug: string) => kept.has(slug);

/** The href the site links to for a rule: its own page or its lookup anchor. */
export function ruleHref(slug: string): string {
  const rule = bySlug.get(slug);
  if (!rule) throw new Error(`Unknown rule ${slug}`);
  return hasRulePage(slug) ? `/games/${slug}/` : `${lookupPath(lookupLetter(rule.gameName))}#${slug}`;
}

/** A URL that renders the rule's full article: the published page, or the dev preview for rules without one. */
export function ruleArticle(slug: string): string {
  return hasRulePage(slug) ? `/games/${slug}/` : `${DEV}/games/${slug}/`;
}
