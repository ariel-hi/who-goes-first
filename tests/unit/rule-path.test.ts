import { describe, expect, test } from 'vitest';
import { getCatalog } from '../../src/lib/content/catalog';
import { hasRulePage, lookupLetter, rulePath } from '../../src/lib/rule-path';
import { indexedRuleSlugs } from '../../src/lib/indexing-policy';
import { onRequest } from '../../functions/games/[[path]].js';

describe('rule addresses', () => {
  test('lookup letters ignore case, accents, leading articles and digits', () => {
    expect(lookupLetter('Sorry!')).toBe('s');
    expect(lookupLetter('Élan')).toBe('e');
    expect(lookupLetter('The Mind')).toBe('m');
    expect(lookupLetter('7 Wonders')).toBe('0-9');
    expect(lookupLetter('¡Ay!')).toBe('a');
  });

  test('kept rules keep their page; every other rule points at its lookup anchor', () => {
    const catalog = getCatalog();
    const kept = catalog.find(rule => indexedRuleSlugs.has(rule.slug))!;
    const other = catalog.find(rule => !indexedRuleSlugs.has(rule.slug))!;
    expect(rulePath(kept)).toBe(`/games/${kept.slug}/`);
    expect(rulePath(other)).toBe(`/games/letter/${lookupLetter(other.gameName)}/#${other.slug}`);
    expect(catalog.filter(rule => hasRulePage(rule.slug)).length).toBe(indexedRuleSlugs.size);
  });
});

describe('removed rule URL redirects', () => {
  const map = { 'old-game': '/games/letter/o/#old-game', evil: 'https://elsewhere.example/' };
  const run = async (path: string, assets: () => Promise<Response> = async () => new Response(JSON.stringify(map))) => {
    let passed = false;
    const response = await onRequest({ request: new Request(`https://whogoesfirst.fun${path}`), env: { ASSETS: { fetch: assets } }, next: async () => { passed = true; return new Response('static'); } });
    return { response: response as Response, passed };
  };

  test('a removed rule URL gets a permanent redirect to its lookup anchor', async () => {
    const { response } = await run('/games/old-game/');
    expect(response.status).toBe(301);
    expect(response.headers.get('Location')).toBe('https://whogoesfirst.fun/games/letter/o/#old-game');
  });

  test.each(['/games/old-game', '/games/old-game/'])('preserves campaign parameters and the lookup anchor for %s', async path => {
    const query = '?utm_source=pinterest&utm_medium=organic_social&utm_campaign=old%20game&item=one&item=two&empty=';
    const { response } = await run(`${path}${query}`);
    expect(response.status).toBe(301);
    expect(response.headers.get('Location')).toBe(`https://whogoesfirst.fun/games/letter/o/${query}#old-game`);
  });

  test('kept pages, other paths and unsafe targets fall through to the static site', async () => {
    expect((await run('/games/kept-game/')).passed).toBe(true);
    expect((await run('/games/letter/o/')).passed).toBe(true);
    expect((await run('/games/evil/')).passed).toBe(true);
  });
});
