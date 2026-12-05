# Search recovery plan — November 2026

## What happened

- Search Console (property `https://whogoesfirst.fun/`, Web) shows impressions starting 24 September 2026, the day after roughly 1,350 templated rule pages launched. Daily impressions rose to about 300 (peaks around 1 and 10 October), then fell off a cliff on **12–13 October**. Since then the site has had 0–3 impressions a day.
- 28-day totals: 3,520 impressions / 32 clicks (14 Sep–11 Oct) versus 255 / 3 (12 Oct–8 Nov).
- Google's **September 2026 spam update** ran from 24 September to 8 October. The drop followed four to five days later.
- **Manual actions: none** (checked 12 November 2026). The demotion is algorithmic.
- The whole site was demoted, not only rule pages: `/coin-flip/`, `/tools/`, `/games/` and `/board-games/` moved to "Crawled – currently not indexed". Crawl Stats show no host problems, robots and canonicals are correct, and Googlebot gets fast HTTP 200s. This is a quality judgement, not a technical fault.
- Each rule page has about 35–57 words of game-specific guidance. The rest of the page is shared parts repeated across all 1,339 pages: tie fallback, affiliate box, share and embed blocks, similar-rule links. That pattern matches Google's "scaled content" signals.

## What this change does

1. **Only 148 rule pages stay indexable** (listed in `src/lib/indexed-rules.json`), chosen as:
   - the home page quick rules,
   - the curated popular-games list in `src/lib/pinterest-pins.ts`,
   - every rule page with at least 10 impressions in the pre-drop window.
   The initial list was chosen once, not from daily metrics. It now grows only through the weekly graduation described under Automation.
2. **All other rule pages stay live and linked but carry `noindex, follow`**, and leave the sitemaps. Visitors, social posts, embeds and Pinterest links keep working.
3. **Publisher hubs (`/publishers/…`) carry `noindex, follow`** and leave the sitemaps.
4. **Board-game chooser pages** stay indexable only when at least one of their editions is indexable.
5. **Sitemaps go from 1,505 URLs to 204.** IndexNow already skips noindex pages (`scripts/lib/publish-pages.ts`), and the daily indexing upkeep reads the sitemap, so both shrink automatically.

## After deploy (manual, in Search Console)

- Resubmit `https://whogoesfirst.fun/sitemap-index.xml` once, under Sitemaps.
- Request indexing for the highest-value pages only: `/`, `/coin-flip/`, `/random-number-generator/`, `/ways-to-pick-who-goes-first/`, `/choose-who-goes-first/`, `/card-draw/`, `/finger-chooser/`.
- Do **not** use the Removals tool for the noindexed pages. Let Google recrawl them.

## Next steps (not in this change)

- Deepen the kept pages with genuinely useful, game-specific detail: variants, setup order, common disputes. Do not pad word counts.
- Strengthen the tool pages (home picker, coin flip, number generator). They earned impressions before the drop and are the site's core purpose.
- Pause bulk rule publishing. Add new rule pages to the index list only when they have substantial guidance or proven demand.
- Expect recovery over weeks to months. It most often shows up at a core update. Track it in the weekly report: impressions on kept pages and the tool pages, and indexed counts from the daily upkeep.

## Automation (added 20 November 2026)

Everything below runs in `.github/workflows/growth.yml` with no manual step.

- **Weekly graduation (Mondays):** `scripts/indexing-graduate.ts` adds up to 10 rule pages a week to `src/lib/indexed-rules.json`. A page qualifies with at least 80 words of game-specific guidance (answer, official tie-break, clarifications, interpretation; the shared house fallback does not count), at least one source, and no other edition of the same game already indexed. Deepest pages go first. The commit deploys, and the job dispatches the IndexNow publish notification. Pages whose content is deepened later qualify automatically.
- **Guardrails in every build:** `scripts/audit-build.ts` fails a production build if a core page (home or tool page) is not `index, follow`, if more than 400 rule pages are indexable, or if the sitemap passes 550 URLs.
- **Weekly health check (Mondays and Thursdays):** `scripts/search-health.ts` reads the Search Console data the automation already collects. It writes `search-health.md`, and opens (or updates) a GitHub issue labelled `search-health` when impressions fall at least 50% week over week from a base of 30 or more, when a core page drops out of the index after being indexed, when the home page is not indexed, or when the Search Console data stops refreshing. The issue closes itself once a check is clean.
- **Daily indexing upkeep** keeps inspecting sitemap URLs only. Its report no longer suggests manual "Request indexing"; Google recrawls on its own.

What stays out of automation on purpose: Google offers no API to request indexing for ordinary pages (its Indexing API is limited to job postings and livestreams), and turning on ad units involves the AdSense account.


## December 1 update: graduation paused by rule

Between November 24 and November 30, Google recrawled 11 of the rule pages we offer and dropped every one of them from its index (43 to 32 indexed sitemap URLs). Only the home page survived a recrawl. The drops started before this month's content changes (131 previously indexed pages fell out between November 10 and 17), so this is the site-wide demotion continuing, not a single change.

Offering more pages while Google drops the ones it has makes the site look larger and thinner. Weekly graduation now runs only while Google indexes at least half of the rule pages offered 14 or more days ago (`graduationGate` in src/lib/indexing-policy.ts). On December 1 that share is 26 of 148 (18%), so graduation is paused. The search-health check also alerts when indexed sitemap URLs fall 20% below their best count of the last two weeks.

## December 5 diagnosis: why pruning has not worked

Measured on December 5 (live pages, Search Console inspections, the content catalog):

- **Google keeps dropping pages regardless of length.** Of the 178 rule pages offered, 23 are indexed and 135 are "Crawled - currently not indexed". Longer pages fare no better: 16 of 93 pages with 120–199 words are indexed, 3 of 40 with 200–299, 3 of 29 with 300+. That points to a site-wide judgement, not page-by-page thinness.
- **The site is still mostly thin template pages.** The build has 1,551 pages; 224 may be indexed. The other ~1,330 (1,160 rule pages, 103 publisher hubs, chooser pages) are live, linked from every page and crawled. Across all 1,339 rule pages the median has 34 words of game-specific content and 90% have under 77; only 125 reach 80 words. Google has said its systems can keep judging a site by its old low-value pages.
- **Every rule page carried an Amazon box.** It recorded zero affiliate clicks from November 3 to December 2. An affiliate block on a thin page is what Google's spam policies call thin affiliation.
- **The pages answer one fact that Google already answers.** Results for "who goes first in Sorry" are full how-to-play pages (gamerules.com, officialgamerules.org, ultraboardgames.com) plus an AI summary. A 34-word answer page has little to add there.

Done on December 5: the Amazon box is off on rule and chooser pages (`gameBuyLinksEnabled` in src/lib/affiliate.ts).

Proposed next step (needs Ariel's decision, because it removes URLs): consolidate instead of hiding.
1. Keep individual pages only for games with real depth (about 125 with 80+ game-specific words) plus the tool pages.
2. Replace the other ~1,200 rule pages and the 103 publisher hubs with a small number of genuinely useful lookup pages (for example a searchable "who goes first" table per game family: card games, party games, kids' games, strategy games), each answering hundreds of games on one page.
3. 301-redirect every removed rule URL to the lookup page that now holds its answer, anchored to the game, so Pinterest pins, embeds, shares and backlinks keep working.
4. Make the kept pages substantially better than a one-line answer: setup order, common table disputes, variants, what changes between editions.

## December 5: consolidation done (Ariel approved)

- **143 rules keep their own page** (`src/lib/indexed-rules.json`): all 23 Google already indexed, plus the deepest edition of each game with 80+ game-specific words. Every page in the build may now be indexed except chooser and browse pages.
- **The other ~1,196 rules are answered on 27 alphabetical lookup pages**, `/games/letter/<letter>/`. Each entry has the answer, any official tie-break and the cited source, with `id=<slug>` so links land on the game.
- **Removed rule URLs get a 301 to their entry** (for example `/games/sorry-hasbro-00390-en/` → `/games/letter/s/#sorry-hasbro-00390-en`). Cloudflare's `_redirects` caps static rules at 2,000, and legacy board-game redirects already use about 1,440. So the redirect is a Pages Function (`functions/games/[[path]].js`) that reads `/rule-redirects.json`, which is generated with the build.
- **The 103 publisher hubs are gone.** `/publishers/*` redirects to `/games/`.
- **Pinterest pins, Bluesky posts and embeds keep their old `/games/<slug>/` links.** The redirect sends readers to the right entry.
- **The build dropped from 1,551 pages to 278**, and the sitemap now lists 219 URLs.
- **What to watch:** the Search Console Pages report, as the removed URLs move to "Page with redirect" and the lookup pages are crawled. Also watch the indexed share of the 143 kept pages; the daily search-health alert tracks drops. The graduation gate (50% of offered pages indexed) still decides when more rules get their own page.
