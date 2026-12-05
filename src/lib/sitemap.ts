import { lookupLetter, lookupLetters, lookupPath } from './rule-path';
import { getCatalog, getPrompts } from './content/catalog';
import { getBoardGames } from './content/board-games';
import { publisherHubs, themeHubs } from './content/hubs';
import { randomRuleEligible } from './content/random-rules';
import { siteSettings } from './site';
import { pageUpdates } from './page-updates';
import { isRuleIndexed, publisherHubsIndexed } from './indexing-policy';

type Entry = { path: string; lastmod?: string };
const datedEntry = (path: string): Entry => ({ path, ...(pageUpdates[path] ? { lastmod: pageUpdates[path] } : {}) });
export type SitemapSection = 'pages' | 'rules' | 'board-games' | 'hubs';
export const sitemapSections: SitemapSection[] = ['pages', 'rules', 'board-games', 'hubs'];

/** Canonical URLs grouped by section. One source for the flat sitemap, the index and each section file. */
export function sitemapEntries(): Record<SitemapSection, Entry[]> {
  const games = getCatalog(); const publishers = publisherHubsIndexed ? publisherHubs(games) : [];
  const pages = ['/', '/about/', '/fairness/', '/privacy/', '/tools/', '/choose-who-goes-first/', '/printable-game-night/', '/holiday-game-night/', '/finger-chooser/', '/coin-flip/', '/random-team-generator/', '/rock-paper-scissors/', '/dice-roller/', '/random-number-generator/', '/turn-order-generator/', '/score-keeper/', '/turn-timer/', '/random-letter-generator/', '/card-draw/', '/embed/', '/methods/spinner/', '/methods/cards/', '/methods/towers/', '/methods/straws/', '/methods/dice/', '/methods/coin/', '/methods/shells/', ...(process.env.DISABLE_BALLOON !== 'true' ? ['/methods/balloon/'] : []), ...(getPrompts().length ? ['/house-rules/'] : [])];
  const hubs = [...(games.length ? ['/games/'] : []), ...themeHubs(games).map(hub => `/games/themes/${hub.slug}/`), ...(publishers.length ? ['/publishers/'] : []), ...publishers.map(hub => `/publishers/${hub.slug}/`), ...(games.some(randomRuleEligible) ? ['/ways-to-pick-who-goes-first/'] : []), ...lookupLetters.filter(letter => games.some(game => lookupLetter(game.gameName) === letter)).map(lookupPath)];
  return {
    pages: [...pages, '/game-night-checklist/'].map(datedEntry),
    rules: games.filter(game => isRuleIndexed(game.slug)).map(game => ({ path: `/games/${game.slug}/`, lastmod: game.materiallyUpdatedAt ?? undefined })),
    'board-games': ['/board-games/', ...getBoardGames().filter(game => game.rules.length > 1 && game.rules.some(rule => isRuleIndexed(rule.slug))).map(game => `/board-games/${game.routeKey}/`)].map(datedEntry),
    hubs: hubs.map(datedEntry),
  };
}

const xml = (body: string) => new Response(`<?xml version="1.0" encoding="UTF-8"?>${body}`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
export function urlset(entries: Entry[]): Response {
  const settings = siteSettings();
  const urls = settings.production ? entries.map(entry => `<url><loc>${settings.url}${entry.path}</loc>${entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : ''}</url>`).join('') : '';
  return xml(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
}
export function sitemapIndex(): Response {
  const settings = siteSettings(); const entries = sitemapEntries();
  const items = settings.production ? sitemapSections.map(section => {
    const dates = entries[section].map(entry => entry.lastmod).filter(Boolean).sort();
    return `<sitemap><loc>${settings.url}/sitemaps/${section}.xml</loc>${dates.length ? `<lastmod>${dates.at(-1)}</lastmod>` : ''}</sitemap>`;
  }).join('') : '';
  return xml(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items}</sitemapindex>`);
}
