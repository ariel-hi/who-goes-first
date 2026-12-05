import { getCatalog } from '../lib/content/catalog';
import { hasRulePage, rulePath } from '../lib/rule-path';
// Old /games/<slug>/ URLs of rules answered on a lookup page, read by functions/games/[[path]].js.
export function GET() {
  const redirects = Object.fromEntries(getCatalog().filter(rule => !hasRulePage(rule.slug)).map(rule => [rule.slug, rulePath(rule)]));
  return new Response(JSON.stringify(redirects), { headers: { 'Content-Type': 'application/json' } });
}
