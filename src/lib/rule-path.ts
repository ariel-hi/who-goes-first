/**
 * Where a game's starting rule lives.
 *
 * Since December 2026 only rules listed in src/lib/indexed-rules.json have their own page
 * (/games/<slug>/). Every other rule is answered on an alphabetical lookup page
 * (/games/letter/<letter>/), anchored by its slug. Removed rule URLs 301 to that anchor
 * (functions/games/[[path]].js reads /rule-redirects.json). See
 * research/demand/indexing-recovery-2026-11.md.
 */
import { isRuleIndexed } from './indexing-policy';

export { lookupLabel, lookupLetter, lookupLetters, lookupPath } from './lookup-letter';
import { lookupLetter, lookupPath } from './lookup-letter';

/** True when the rule is built as its own page. */
export const hasRulePage = (slug: string) => isRuleIndexed(slug);

/** The internal URL that answers this rule: its own page, or its anchor on a lookup page. */
export function rulePath(rule: { slug: string; gameName: string }): string {
  return hasRulePage(rule.slug) ? `/games/${rule.slug}/` : `${lookupPath(lookupLetter(rule.gameName))}#${rule.slug}`;
}
