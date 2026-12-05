import { expect, test, vi } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { getCatalog, readRecords } from '../../src/lib/content/catalog';
import * as catalogModule from '../../src/lib/content/catalog';
import { assertPublishable, contentRevision, publicRule, ruleSchema } from '../../src/lib/content/schema';
import { directorySearchKey, searchRank } from '../../src/lib/search';
import { GET as directorySearch } from '../../src/pages/board-games/search.json';
import { GET as ruleSearch } from '../../src/pages/rule-index.json';
import { getCoverage } from '../../src/lib/content/coverage';
import { getBoardGames, nativeIdentityAdditions } from '../../src/lib/content/board-games';
import { getBrowseShelves, BROWSE_PAGE_SIZE } from '../../src/lib/content/board-game-browse';
import { randomRuleEligible } from '../../src/lib/content/random-rules';

const withoutArtwork = (rule: ReturnType<typeof ruleSchema.parse>) => ruleSchema.parse(
  Object.fromEntries(Object.entries(rule).filter(([key]) => key !== 'image' && key !== 'additionalImages')),
);

test('new native identities stay pending and SimplyFun manuals attach to exact products', async () => {
  const games = getBoardGames();
  const directory = await directorySearch().json() as Array<{ id: string; name: string; ruleCount: number; slug?: string }>;
  for (const [id, name] of [
    ['3141', 'Alles im Eimer'], ['8273', 'Alexandros'], ['10709', 'Tjuv och polis'],
    ['12237', 'Oljan'], ['20834', 'Husarengolf'], ['28905', 'Dostihy a sázky'],
    ['42636', 'Gemischtes Doppel'],
  ] as const) {
    expect(games.find(game => game.bggId === id)).toMatchObject({ name, rules: [] });
    expect(directory.find(game => game.id === id)).toMatchObject({ name, ruleCount: 0 });
  }
  const publisher = JSON.parse(readFileSync('research/coverage/publisher-identities.json', 'utf8'));
  for (const [name, sku, ruleId, portable] of [
    ['Dinosaur Challenge', 'SF138', 'dinosaur-challenge-simplyfun-en', true],
    ['Eye to Eye', 'SF001', 'eye-to-eye-simplyfun-en', false],
    ['SlideAscope', 'SF210', 'slideascope-simplyfun-en', false],
    ['Wake Up Stars', 'SF176', 'wake-up-stars-simplyfun-en', true],
  ] as const) {
    const identity = publisher.records.find((record: { name: string }) => record.name === name);
    expect(identity).toMatchObject({ publisher: 'SimplyFun', decision: 'accept' });
    expect(identity.identityScope).toContain(sku);
    const game = games.find(item => item.identityId === identity.identityId);
    expect(game?.rules.map(rule => rule.id)).toEqual([ruleId]);
    expect(game?.rules[0]?.sources[0]?.url).toContain('cdn.shopify.com');
    expect(randomRuleEligible(game!.rules[0]!)).toBe(portable);
    expect(directory.find(item => item.id === identity.routeKey)).toMatchObject({ name, ruleCount: 1, slug: ruleId });
  }
  for (const [id, name, ruleId, url] of [
    ['191862', 'Imhotep: Builder of Egypt', 'imhotep-builder-of-egypt-thames-kosmos-en', '692384_imhotep_manual.pdf'],
    ['140620', 'Lewis & Clark: The Expedition', 'lewis-clark-expedition-ludonaute-first-edition-en', 'Lewis_%26_Clark_Rules_EN.pdf'],
  ] as const) {
    const game = games.find(item => item.bggId === id);
    expect(game?.name).toBe(name);
    expect(game?.rules.map(rule => rule.id)).toEqual([ruleId]);
    expect(game?.rules[0]?.sources[0]).toMatchObject({ pdfPagesOneBased: [3] });
    expect(game?.rules[0]?.sources[0]?.url).toContain(url);
    expect(randomRuleEligible(game!.rules[0]!)).toBe(false);
    expect(directory.find(item => item.id === id)).toMatchObject({ name, ruleCount: 1, slug: ruleId });
  }
  expect(games.find(game => game.bggId === '191862')?.rules[0]).toMatchObject({ pickerSuggestionApplicable: false });
  expect(games.find(game => game.bggId === '140620')?.rules[0]?.firstPlayerRule).toContain('randomly');
}, 30000);

test('three verified native titles remain pending while Bomb Busters and Watergate keep their distinct openings', async () => {
  const games = getBoardGames();
  const directory = await directorySearch().json() as Array<{ id: string; name: string; ruleCount: number; slug?: string }>;
  for (const [id, name] of [['131000', 'Lovci pokladů'], ['136246', 'Feuer & Flamme'], ['195842', 'Kampf gegen das Bünzlitum']] as const) {
    expect(games.find(game => game.bggId === id)).toMatchObject({ name, rules: [] });
    expect(directory.find(game => game.id === id)).toMatchObject({ name, ruleCount: 0 });
  }
  for (const [id, name, ruleId, pages] of [
    ['413246', 'Bomb Busters', 'bomb-busters-cocktail-games-2024-en', [2, 5]],
    ['274364', 'Watergate', 'watergate-capstone-2019-en', [3, 5]],
  ] as const) {
    const game = games.find(item => item.bggId === id);
    expect(game?.name).toBe(name);
    expect(game?.rules.map(rule => rule.id)).toEqual([ruleId]);
    expect(game?.rules[0]?.sources[0]?.pdfPagesOneBased).toEqual(pages);
    expect(randomRuleEligible(game!.rules[0]!)).toBe(false);
    expect(directory.find(item => item.id === id)).toMatchObject({ name, ruleCount: 1, slug: ruleId });
  }
  expect(games.find(game => game.bggId === '413246')?.rules[0]?.firstPlayerRule).toContain('at random');
  expect(games.find(game => game.bggId === '274364')?.rules[0]).toMatchObject({ pickerSuggestionApplicable: false });
});

test('exact original editions keep cooperative choice and component turn order out of random suggestions', async () => {
  const games = getBoardGames();
  const directory = await directorySearch().json() as Array<{ id: string; name: string; ruleCount: number; slug?: string }>;
  const checked = await ruleSearch().json() as Array<{ s: string; p: boolean }>;
  for (const [id, name, ruleId] of [
    ['113924', 'Zombicide', 'zombicide-original-season-one-en'],
    ['144733', 'Russian Railroads', 'russian-railroads-hig-2013-en'],
  ] as const) {
    const game = games.find(item => item.bggId === id);
    expect(game?.name).toBe(name);
    expect(game?.rules.map(rule => rule.id)).toEqual([ruleId]);
    expect(game?.rules[0]).toMatchObject({ tieBreakApplicable: false, pickerSuggestionApplicable: false });
    expect(randomRuleEligible(game!.rules[0]!)).toBe(false);
    expect(directory.find(item => item.id === id)).toMatchObject({ name, ruleCount: 1, slug: ruleId });
    expect(checked.find(item => item.s === ruleId)?.p).toBe(false);
  }
});

test('King of New York and Cryptid attach only their reviewed base-game openings', async () => {
  const games = getBoardGames();
  const directory = await directorySearch().json() as Array<{ id: string; name: string; ruleCount: number; slug?: string }>;
  for (const [id, name, ruleId, pdfPage] of [
    ['160499', 'King of New York', 'king-of-new-york-iello-2014-en', 2],
    ['246784', 'Cryptid', 'cryptid-osprey-original-en', 4],
  ] as const) {
    const game = games.find(item => item.bggId === id);
    expect(game?.name).toBe(name);
    expect(game?.rules.map(rule => rule.id)).toEqual([ruleId]);
    expect(game?.rules[0]?.sources[0]?.pdfPagesOneBased[0]).toBe(pdfPage);
    expect(game?.rules[0]?.pickerSuggestionApplicable).toBe(false);
    expect(randomRuleEligible(game!.rules[0]!)).toBe(false);
    expect(directory.find(item => item.id === id)).toMatchObject({ name, ruleCount: 1, slug: ruleId });
  }
  expect(games.find(item => item.bggId === '160499')?.rules[0]?.clarifications.join(' ')).toContain('does not say what to do if players tie');
  expect(games.find(item => item.bggId === '246784')?.rules[0]?.tieBreakApplicable).toBe(false);
});

test('Black Plague and Castle Combo use their own source editions and keep random-pool consent explicit', async () => {
  const games = getBoardGames();
  const directory = await directorySearch().json() as Array<{ id: string; name: string; ruleCount: number; slug?: string }>;
  for (const [id, name, ruleId, pdfPage] of [
    ['176189', 'Zombicide: Black Plague', 'zombicide-black-plague-original-en', 7],
    ['416851', 'Castle Combo', 'castle-combo-asmodee-en-2024', 4],
  ] as const) {
    const game = games.find(item => item.bggId === id);
    expect(game?.name).toBe(name);
    expect(game?.rules.map(rule => rule.id)).toEqual([ruleId]);
    expect(game?.rules[0]?.sources[0]?.pdfPagesOneBased[0]).toBe(pdfPage);
    expect(game?.rules[0]?.tieBreakApplicable).toBe(false);
    expect(randomRuleEligible(game!.rules[0]!)).toBe(false);
    expect(directory.find(item => item.id === id)).toMatchObject({ name, ruleCount: 1, slug: ruleId });
  }
  expect(games.find(item => item.bggId === '176189')?.rules[0]?.firstPlayerRule).not.toContain('not to choose randomly');
  expect(games.find(item => item.bggId === '416851')?.rules[0]?.firstPlayerRule).toContain('Randomly choose');
});

test('Season 2 and Bunny Kingdom preserve distinct random and simultaneous openings', async () => {
  const games = getBoardGames();
  const directory = await directorySearch().json() as Array<{ id: string; name: string; ruleCount: number; slug?: string }>;
  for (const [id, name, ruleId, pdfPage] of [
    ['221107', 'Pandemic Legacy: Season 2', 'pandemic-legacy-season-two-zman-en', 9],
    ['184921', 'Bunny Kingdom', 'bunny-kingdom-iello-2017-en', 6],
  ] as const) {
    const game = games.find(item => item.bggId === id);
    expect(game?.name).toBe(name);
    expect(game?.rules.map(rule => rule.id)).toEqual([ruleId]);
    expect(game?.rules[0]?.sources[0]?.pdfPagesOneBased[0]).toBe(pdfPage);
    expect(game?.rules[0]?.tieBreakApplicable).toBe(false);
    expect(randomRuleEligible(game!.rules[0]!)).toBe(false);
    expect(directory.find(item => item.id === id)).toMatchObject({ name, ruleCount: 1, slug: ruleId });
  }
  expect(games.find(item => item.bggId === '221107')?.rules[0]?.firstPlayerRule).toContain('randomly select one');
  expect(games.find(item => item.bggId === '184921')?.rules[0]).toMatchObject({ pickerSuggestionApplicable: false });
});

test('Arcs and Abyss attach their own publisher openings while new native titles remain pending', async () => {
  const games = getBoardGames();
  const directory = await directorySearch().json() as Array<{ id: string; name: string; ruleCount: number; slug?: string }>;
  for (const [id, name, ruleId, pdfPage] of [
    ['359871', 'Arcs', 'arcs-leder-base-en', 4],
    ['155987', 'Abyss', 'abyss-bombyx-us-en', 3],
  ] as const) {
    const game = games.find(item => item.bggId === id);
    expect(game?.name).toBe(name);
    expect(game?.rules.map(rule => rule.id)).toEqual([ruleId]);
    expect(game?.rules[0]?.sources[0]?.pdfPagesOneBased[0]).toBe(pdfPage);
    expect(game?.rules[0]?.tieBreakApplicable).toBe(false);
    expect(randomRuleEligible(game!.rules[0]!)).toBe(false);
    expect(directory.find(item => item.id === id)).toMatchObject({ name, ruleCount: 1, slug: ruleId });
  }
  for (const [id, name] of [
    ['139326', 'Ugo!'], ['354258', 'Aetherya'], ['363018', 'Luxastra: il Gioco da Tavolo'],
    ['364103', 'The Wall: Fatal Error'], ['364244', 'The Wall: Omicidio sulla 168^ strada'],
    ['364245', 'The Wall: Delitto sotto i riflettori'], ['415517', 'Premier de cordée'],
    ['415848', 'Lands of Evershade'],
  ] as const) {
    expect(games.find(item => item.bggId === id)).toMatchObject({ name, rules: [] });
    expect(directory.find(item => item.id === id)).toMatchObject({ name, ruleCount: 0 });
  }
});

test('next native title decisions add discovery identities without borrowing rules', async () => {
  const games = getBoardGames();
  const directory = await directorySearch().json() as Array<{ id: string; name: string; ruleCount: number }>;
  for (const [id, name] of [
    ['91620', 'Pastiche'],
    ['181956', 'Römisch Pokern'],
    ['186302', 'Die fiesen 7'],
    ['237501', 'Klattschen'],
    ['245085', 'Troll and Dragon'],
    ['319095', 'Abstract Academy'],
    ['338902', 'Passengers'],
  ] as const) {
    expect(games.find(item => item.bggId === id)).toMatchObject({ name, rules: [] });
    expect(directory.find(item => item.id === id)).toMatchObject({ name, ruleCount: 0 });
  }
});

test('additional native titles remain identity-only until their own editions are sourced', async () => {
  const games = getBoardGames();
  const directory = await directorySearch().json() as Array<{ id: string; name: string; ruleCount: number }>;
  for (const [id, name] of [
    ['396822', 'Le Clan des Souris'],
    ['454672', 'Boss Fighters QR'],
    ['443306', 'Deckers'],
    ['435341', 'Sly Mole'],
    ['445401', 'Archéo'],
    ['440295', 'Opération Noisettes'],
    ['419639', 'Krakel Orakel'],
    ['383725', 'Cryptic Nature'],
    ['381836', 'Pim Pam Pum'],
    ['401885', 'Schätz it if you can'],
  ] as const) {
    expect(games.find(item => item.bggId === id)).toMatchObject({ name, rules: [] });
    expect(directory.find(item => item.id === id)).toMatchObject({ name, ruleCount: 0 });
  }
});

test('Amigo identities retain numeric provenance while exact independently reviewed editions supply rules', async () => {
  const review = JSON.parse(readFileSync('research/coverage/wikidata-native-title-decisions.json', 'utf8'));
  const games = getBoardGames();
  const directory = await directorySearch().json() as Array<{ id: string; name: string; ruleCount: number; terms?: string[]; slug?: string }>;
  const checked = await ruleSearch().json() as Array<{ n: string; a: string[]; s: string; p: boolean }>;
  for (const [id, name, ruleId] of [['325853', 'Lama Dice', 'lama-dice-amigo-en-v1-0'], ['394889', 'Cabanga!', 'cabanga-amigo-en-v1-0'], ['447384', 'Meister Makatsu', 'meister-makatsu-amigo-en-v1-0']] as const) {
    const decision = review.decisions.find((item: { bggId: string }) => item.bggId === id);
    expect(decision).toMatchObject({ decision: 'accept', reviewed: true, priorBoundedDisposition: null, idEvidenceStatus: 'wikidata-statement-only', independentRawIdEvidence: [], startingRuleApproved: false, editionRuleTransferApproved: false });
    expect(decision.identityReviewHistory).toHaveLength(1);
    expect(decision.identityReviewHistory[0].fullPreviousDecision).toMatchObject({ decision: 'hold', reviewed: false, selectedTitle: decision.selectedTitle, idProvenance: decision.idProvenance, priorBoundedDisposition: null });
    expect(decision.primaryIdentityReviewEvidence).toMatchObject({ literalP856: 'http://www.amigo-spiele.de/', observedRequestScheme: 'https', primaryHostedNumericBggHrefObserved: false, metadataRepairApproved: false, relatedIdentityMergeApproved: false });
    for (const sourceId of decision.sourceIds) {
      const source = review.sources[sourceId];
      expect(source.sha256).toMatch(/^[a-f0-9]{64}$/);
      expect(source.byteCount).toBeGreaterThan(0);
      if (existsSync(source.cacheFile)) {
        const raw = readFileSync(source.cacheFile);
        expect(raw.length).toBe(source.byteCount);
        expect(createHash('sha256').update(raw).digest('hex')).toBe(source.sha256);
      }
    }
    expect(games.find(game => game.bggId === id)?.rules.map(rule => rule.id)).toEqual([ruleId]);
    expect(directory.find(entry => entry.id === id)).toMatchObject({ name, ruleCount: 1, slug: ruleId });
    expect(checked.find(entry => entry.s === ruleId)).toMatchObject({ n: name, p: id !== '447384' });
  }
  expect(games.find(game => game.bggId === '447384')?.searchNames).toEqual(['Maître Makatsu']);
  expect(checked.find(entry => entry.s === 'meister-makatsu-amigo-en-v1-0')?.a).toEqual(['Maître Makatsu']);
  for (const [id, name, ruleId, portable] of [['15828', 'Schnapp, Land, Fluss!', 'schnapp-land-fluss-amigo-en-v4-1-family', false], ['146149', 'Speed Cups', 'speed-cups-amigo-en-v2-0', false], ['433340', 'Fischfutter', 'fischfutter-amigo-en-v1-0-base', true]] as const) {
    const decision = review.decisions.find((item: { bggId: string }) => item.bggId === id);
    expect(decision).toMatchObject({ decision: 'accept', reviewed: true, priorBoundedDisposition: null, idEvidenceStatus: 'wikidata-statement-only', primaryHostedNumericBggHrefObserved: false, independentRawIdEvidence: [], startingRuleApproved: false, editionRuleTransferApproved: false });
    expect(decision.identityReviewHistory).toHaveLength(1);
    expect(decision.identityReviewHistory[0].fullPreviousDecision).toMatchObject({ decision: 'hold', reviewed: false, selectedTitle: decision.selectedTitle, idProvenance: decision.idProvenance, priorBoundedDisposition: null });
    expect(games.find(game => game.bggId === id)?.rules.map(rule => rule.id)).toEqual([ruleId]);
    expect(directory.find(entry => entry.id === id)).toMatchObject({ name, ruleCount: 1, slug: ruleId });
    expect(checked.find(entry => entry.s === ruleId)).toMatchObject({ n: name, p: portable });
    expect(checked.find(entry => entry.s === ruleId)?.a).toEqual(games.find(game => game.bggId === id)?.searchNames ?? []);
    for (const sourceId of decision.sourceIds) {
      const source = review.sources[sourceId];
      expect(source.sha256).toMatch(/^[a-f0-9]{64}$/);
      expect(source.byteCount).toBeGreaterThan(0);
      if (existsSync(source.cacheFile)) {
        const raw = readFileSync(source.cacheFile);
        expect(raw.length).toBe(source.byteCount);
        expect(createHash('sha256').update(raw).digest('hex')).toBe(source.sha256);
      }
    }
  }
  for (const id of ['38195', '40234', '191473', '205766']) {
    const decision = review.decisions.find((item: { bggId: string }) => item.bggId === id);
    expect(decision).toMatchObject({ decision: 'accept', reviewed: true, startingRuleApproved: false, editionRuleTransferApproved: false });
    expect(decision.identityReviewHistory.at(-1).fullPreviousDecision).toMatchObject({ decision: 'hold', reviewed: false });
    expect(games.find(game => game.bggId === id)?.rules).toEqual([]);
  }
});

test('new native identities attach exact editions while keeping phase and portable distinctions', () => {
  const games = getBoardGames();
  const review = JSON.parse(readFileSync('research/coverage/wikidata-native-title-decisions.json', 'utf8'));
  for (const [id, rules, portable] of [
    ['257957', ['x-code-amigo-en-v1-0-training'], []],
    ['354892', ['auch-schon-clever-schmidt-de-40625'], ['auch-schon-clever-schmidt-de-40625']],
    ['409498', ['grosse-kleine-edelsteine-schmidt-de-40656'], []],
    ['423232', ['topp-die-torte-schmidt-de-40659-placement'], []],
    ['25097', ['mausefalle-schmidt-de-40505', 'mausefalle-schmidt-de-compact-51405'], ['mausefalle-schmidt-de-40505']],
  ] as const) {
    const game = games.find(game => game.bggId === id)!;
    expect(game.rules.map(rule => rule.id).toSorted()).toEqual([...rules].toSorted());
    expect(game.rules.filter(randomRuleEligible).map(rule => rule.id)).toEqual(portable);
    const decision = review.decisions.find((item: { bggId: string }) => item.bggId === id);
    expect(decision).toMatchObject({ decision: 'accept', reviewed: true, idEvidenceStatus: 'wikidata-statement-only',
      startingRuleApproved: false, editionRuleTransferApproved: false, independentRawIdEvidence: [] });
    expect(decision.identityReviewHistory).toHaveLength(1);
    expect(decision.identityReviewHistory[0].fullPreviousDecision).toMatchObject({ decision: 'hold', reviewed: false, idProvenance: decision.idProvenance });
  }
  const editions = games.find(game => game.bggId === '25097')!.rules;
  const standard = editions.find(rule => rule.id === 'mausefalle-schmidt-de-40505')!;
  const compact = editions.find(rule => rule.id === 'mausefalle-schmidt-de-compact-51405')!;
  expect(standard.editionLabel).toContain('standard article 40505');
  expect(compact.editionLabel).toContain('compact article 51405');
  expect(standard.clarifications[1]).toContain('does not specify');
  expect(compact.clarifications[1]).toContain('clockwise');
  expect(standard.sources[0]!.pdfPagesOneBased[0]).toBe(1);
  expect(compact.sources[0]!.pdfPagesOneBased[0]).toBe(2);
});

test('Amigo manual approvals preserve initial versus later order and the figure-dependent portable exclusion', () => {
  const catalog = getCatalog();
  for (const [id, file, revision, opening, portable] of [
    ['lama-dice-amigo-en-v1-0', '02103-GB-AmigoRule.pdf', '8d1defba23053b9533393a2414d1fcfd26122e11dcd78b82b721d2f1828a615a', 'The youngest player starts the first round.', true],
    ['cabanga-amigo-en-v1-0', '02353-GB-AmigoRule.pdf', 'bd0347223130e5fd4d5cb46639c16c6ae0b1c16c6afba7f16db0d6701c475c13', 'The first player to spell Cabanga! backwards starts the first round.', true],
    ['meister-makatsu-amigo-en-v1-0', '02553-GB-AmigoRule.pdf', '9e5bf9e455a5ae654f66c063f424a50cb069e127637aff26a17d5812ed8bf4d6', 'The player who most recently meditated takes the Meister Makatsu figure and starts the first round.', false],
  ] as const) {
    const raw = ruleSchema.parse(JSON.parse(readFileSync(`src/content/games/${id}.json`, 'utf8')));
    const draft = ruleSchema.parse(JSON.parse(readFileSync(`research/games/${id}.json`, 'utf8')));
    expect(raw).toMatchObject({ aliases: [], editionLabel: 'AMIGO English rules, Version 1.0', firstPlayerRule: opening, officialTieBreak: null });
    expect(raw.houseFallback).toContain('This is a house rule.');
    expect(raw.sources[0]).toMatchObject({ url: `https://blog.amigo-spiele.de/content/ap/rule/${file}`, pdfPagesOneBased: [1, 2], printedPages: [], checkedAt: '2026-09-26' });
    expect(contentRevision(draft)).toBe(revision);
    expect(contentRevision(withoutArtwork(raw))).toBe(revision);
    expect(contentRevision(raw)).toBe(raw.approvedRevision);
    expect(draft).toMatchObject({ status: 'draft', approvedBy: null, approvedRevision: null, publishedAt: null, materiallyUpdatedAt: null });
    expect(randomRuleEligible(catalog.find(rule => rule.id === id)!)).toBe(portable);
    expect(() => assertPublishable({ ...raw, firstPlayerRule: 'Another opening' })).toThrow('stale');
  }
  expect(catalog.find(rule => rule.id === 'lama-dice-amigo-en-v1-0')?.clarifications.join(' ')).toContain('last player to take an action');
  expect(catalog.find(rule => rule.id === 'cabanga-amigo-en-v1-0')?.clarifications.join(' ')).toContain('left');
  expect(catalog.find(rule => rule.id === 'meister-makatsu-amigo-en-v1-0')?.clarifications.join(' ')).toContain('purple');
});

test('Amigo multi-mode manuals preserve reveal roles, original PDF order and competitive-only portability', () => {
  const catalog = getCatalog();
  for (const [id, revision, pages, portable] of [
    ['schnapp-land-fluss-amigo-en-v4-1-family', '8f91455194b99d672c3298d467d475dd63a62f02750cb5dded465669342a7290', [1, 2], false],
    ['speed-cups-amigo-en-v2-0', 'e17d30fa69fef177326fb743c61142e3b0dda28aff847bab2fe5c255b86601dc', [2, 1], false],
    ['fischfutter-amigo-en-v1-0-base', 'c08f8739435d687ea10ab567b97356d3d9ac0a533c83df88afc0429fd8b7db68', [1, 2], true],
  ] as const) {
    const raw = ruleSchema.parse(JSON.parse(readFileSync(`src/content/games/${id}.json`, 'utf8')));
    const draft = ruleSchema.parse(JSON.parse(readFileSync(`research/games/${id}.json`, 'utf8')));
    expect(raw).toMatchObject({ aliases: [], officialTieBreak: null });
    expect(raw.sources[0]!.pdfPagesOneBased).toEqual(pages);
    expect(contentRevision(draft)).toBe(revision);
    expect(contentRevision(raw)).toBe(raw.approvedRevision);
    expect(draft).toMatchObject({ status: 'draft', approvedBy: null, approvedRevision: null, publishedAt: null, materiallyUpdatedAt: null });
    expect(randomRuleEligible(catalog.find(rule => rule.id === id)!)).toBe(portable);
    expect(() => assertPublishable({ ...raw, firstPlayerRule: 'Everyone takes individual turns clockwise.' })).toThrow('stale');
  }
  const schnapp = catalog.find(rule => rule.id === 'schnapp-land-fluss-amigo-en-v4-1-family')!;
  expect(schnapp.firstPlayerRule).toBe('Family Game: the oldest player reveals the first category. Everyone then plays at the same time.');
  expect(schnapp.editionLabel).toContain('Family Game');
  const speed = catalog.find(rule => rule.id === 'speed-cups-amigo-en-v2-0')!;
  expect(speed.firstPlayerRule).toContain('their own cups');
  expect(speed.clarifications.join(' ')).toContain('no separate instruction for choosing a revealer after an unsolved card');
  const fisch = catalog.find(rule => rule.id === 'fischfutter-amigo-en-v1-0-base')!;
  expect(fisch.firstPlayerRule).toBe('In the competitive base game, the bravest player goes first. Play then proceeds clockwise.');
  expect(fisch.editionLabel).toContain('competitive base game');
});

test('public board game directory includes every discovered identity and links only approved matching rules', () => {
  const games = getBoardGames();
  expect(games.length).toBeGreaterThanOrEqual(1320);
  expect(new Set(games.map(game => game.identityId)).size).toBe(games.length);
  expect(games.find(game => game.name === 'Azul')?.rules.map(rule => rule.id)).toContain('azul-2018-en');
  expect(games.find(game => game.bggId === '377449')?.rules.map(rule => rule.id)).not.toContain('chomp-gamewright-en');
  expect(games.some(game => game.rules.length === 0)).toBe(true);
  const assignments = games.flatMap(game => game.rules.map(rule => rule.id));
  expect(assignments.toSorted()).toEqual(getCatalog().map(rule => rule.id).toSorted());
  expect(games.find(game => game.bggId === '209418')?.rules.map(rule => rule.id)).toContain('dominion-2021-en');
  expect(games.find(game => game.bggId === '36218')?.rules.map(rule => rule.id)).toEqual(['dominion-rio-grande-original-en']);
  expect(games.find(game => game.bggId === '209418')?.rules.map(rule => rule.id)).not.toContain('dominion-rio-grande-original-en');
  expect(games.find(game => game.bggId === '15512')?.rules.map(rule => rule.id)).toEqual(expect.arrayContaining([
    'diamant-iello-revised-en', 'incan-gold-eagle-gryphon-en-2018',
  ]));
  expect(games.find(game => game.bggId === '2511')?.rules.map(rule => rule.id)).toContain('sherlock-thames-murders-space-cowboys-en');
});
test('browse shelves include each identity once within a bounded page size', () => {
  const { games, shelves } = getBrowseShelves();
  const listed = shelves.flatMap(shelf => shelf.games);
  expect(listed.length).toBe(games.length);
  expect(new Set(listed.map(game => game.identityId)).size).toBe(games.length);
  expect(shelves.every(shelf => shelf.games.length > 0 && shelf.games.length <= BROWSE_PAGE_SIZE)).toBe(true);
  expect(games.length).toBeGreaterThan(4900);
});
test('reviewed identities retain edition distinctions without transferring a starting rule', () => {
  const games = getBoardGames();
  expect(games.find(game => game.bggId === '2397')?.name).toBe('Backgammon');
  expect(games.find(game => game.bggId === '121')?.name).toBe('Dune (Avalon Hill, 1979)');
  expect(games.find(game => game.bggId === '283355')?.name).toBe('Dune (Gale Force Nine, 2019)');
  expect(games.find(game => game.bggId === '211716')?.name).toBe('John Company (first edition, 2017)');
  expect(games.find(game => game.bggId === '332686')?.name).toBe('John Company: Second Edition');
  expect(games.find(game => game.bggId === '121')?.rules).toEqual([]);
  expect(games.find(game => game.bggId === '2397')?.rules.map(rule => rule.id)).toEqual(['backgammon-usbgf-basics-standard-en']);
  // The unresolved Deluxe mapping is held rather than merged with the original.
  expect(games.some(game => game.bggId === '345972')).toBe(false);
});
test('Camel Up original and second edition bind their separately reviewed manuals', () => {
  const games = getBoardGames();
  expect(games.find(game => game.bggId === '153938')?.rules.map(rule => rule.id)).toEqual(['camel-up-eggertspiele-original-en']);
  expect(games.find(game => game.bggId === '260605')?.rules.map(rule => rule.id)).toEqual(['camel-up-lookout-second-en']);
});
test('native and language-neutral identities enroll only after primary identity acceptance', () => {
  const games = getBoardGames();
  for (const [id, name] of [['156', 'Abenteuer Tierwelt'], ['1806', 'Rüsselbande'], ['2537', 'Der König der Diebe'], ['153938', 'Camel Up'], ['204135', 'Skyjo'], ['245476', 'CuBirds'], ['396790', 'Nucleum'], ['397598', 'Dune: Imperium – Uprising']] as const) {
    const game = games.find(game => game.bggId === id);
    expect(game?.name).toBe(name);
    // These three still have identity evidence only. Modern source approvals
    // are separately checked against their exact identities and editions.
    if (['156', '1806', '2537'].includes(id)) expect(game?.rules).toEqual([]);
  }
  for (const [id, name] of [['286063', 'The 7th Citadel'], ['356944', 'Stonesaga'], ['400602', 'Civolution'], ['434367', 'Nippon: Zaibatsu']] as const) {
    const game = games.find(game => game.bggId === id);
    expect(game?.name).toBe(name);
    if (id === '434367') expect(game?.rules).toEqual([]);
  }
  for (const [id, name] of [['276182', 'Dead Reckoning'], ['380619', 'Cyclades: Legendary Edition'], ['421606', 'Knitting Circle']] as const) {
    const game = games.find(game => game.bggId === id);
    expect(game?.name).toBe(name);
    expect(game?.rules).toEqual([]);
  }
  for (const [id, name] of [
    ['38195', 'Herr der Ziegen'], ['40234', 'Einauge sei wachsam'], ['191473', 'Speed Dice'],
    ['205766', 'Mino und Tauri'], ['262941', 'Dominant Species: Marine'], ['270314', 'Ohanami'],
    ['271519', 'Ecosystem'], ['300905', 'Top Ten'], ['419195', 'Fischen'], ['425549', 'Moon Colony Bloodbath'],
    ['2086', 'Elfer raus!'], ['3119', 'Haste Worte?'], ['11973', 'Können Schweine fliegen?'],
    ['91394', 'RinglDing'], ['191925', 'Bandido'], ['195372', 'Krazy Wordz'],
    ['205885', 'X nimmt!'], ['246639', 'Patchwork Express'], ['271774', 'Sherlock Express'],
    ['433007', 'Cascadia junior'], ['440540', 'Take Time'],
  ] as const) {
    expect(games.find(game => game.bggId === id)).toMatchObject({ name, rules: [] });
  }
  for (const [id, name, ruleId] of [
    ['407343', 'Ironwood', 'ironwood-mindclash-en-publisher-rulebook'],
    ['414117', 'Wroth', 'wroth-chip-theory-en-v1-0'],
    ['421310', 'Beyond the Horizon', 'beyond-the-horizon-super-meeple-fr-rulebook'],
    ['428280', 'Final Titan', 'final-titan-gaga-2026-ru-main'],
  ] as const) {
    const game = games.find(game => game.bggId === id);
    expect(game?.name).toBe(name);
    expect(game?.rules.map(rule => rule.id)).toEqual([ruleId]);
  }
  for (const [id, name] of [
    ['273910', 'Stars of Akarios'], ['322421', 'Aqua Garden'],
    ['360899', 'Harrow County: The Game of Gothic Conflict'], ['447999', 'Dino Garden'],
  ] as const) {
    const game = games.find(game => game.bggId === id);
    expect(game?.name).toBe(name);
    const expected = ({ '273910': 'stars-of-akarios-crowd-ru-base-manual', '322421': 'aqua-garden-uchibacoya-en-rulebook', '360899': 'harrow-county-off-the-page-en-2023-full', '447999': 'dino-garden-uchibacoya-en-rulebook' } as Record<string, string>)[id];
    expect(game?.rules.map(rule => rule.id)).toEqual(expected ? [expected] : []);
  }
  for (const [id, name] of [['415147', 'Spectacular'], ['432834', 'The Great Library'], ['452684', 'Yami']] as const) {
    expect(games.find(game => game.bggId === id)?.name).toBe(name);
  }
  expect(games.find(game => game.bggId === '432834')?.rules).toEqual([]);
  expect(games.find(game => game.bggId === '415147')?.rules.map(rule => rule.id)).toEqual(['spectacular-crowd-ru-base-manual']);
  expect(games.find(game => game.bggId === '452684')?.rules.map(rule => rule.id)).toEqual(['yami-crowd-ru-training-manual']);
  expect(games.find(game => game.bggId === '410097')).toMatchObject({ name: 'The Kakapo: Buddy & Party', rules: [] });
  expect(games.find(game => game.bggId === '452264')).toMatchObject({ name: 'Brass: Pittsburgh', rules: [] });
  for (const [id, ruleId] of [['325853', 'lama-dice-amigo-en-v1-0'], ['394889', 'cabanga-amigo-en-v1-0'], ['447384', 'meister-makatsu-amigo-en-v1-0']] as const) {
    expect(games.find(game => game.bggId === id)?.rules.map(rule => rule.id)).toEqual([ruleId]);
  }
  expect(new Set(games.map(game => game.identityId)).size).toBe(games.length);
  // Edition ambiguities, failed primary retrievals and unreviewed labels stay excluded.
  for (const id of ['258', '270', '281', '995', '1055', '1137', '1869', '2510', '2965', '41829', '84732', '150145', '205597', '318243', '447998', '418683', '406454']) {
    expect(games.some(game => game.bggId === id)).toBe(false);
  }
});
test('qualified pending identities remain distinct without borrowing related rules', async () => {
  const coverage = getCoverage();
  const directory = await directorySearch().json() as Array<{ id: string; name: string; ruleCount: number; terms?: string[]; slug?: string }>;
  for (const [id, name] of [['266083', 'L.A.M.A.'], ['318195', 'Biss 20'], ['153', 'Hornochsen! (Take 5!)'], ['200', 'Entdecker (Goldsieber)'], ['550', 'Barbarossa (Klaus Teuber)'], ['71', 'Civilization (1980 game)'], ['68', 'Successors (Avalon Hill)'], ['551', 'Battle Cry (Richard Borg)']] as const) {
    expect(coverage.games.filter(game => game.bggId === id)).toHaveLength(1);
    expect(coverage.games.find(game => game.bggId === id)).toMatchObject({ name, editions: [] });
    const entry = directory.find(game => game.id === id)!;
    expect(entry).toMatchObject({ name, ruleCount: 0 });
    expect(entry).not.toHaveProperty('slug');
    expect(Object.keys(entry).every(key => ['id', 'name', 'ruleCount', 'terms'].includes(key))).toBe(true);
  }
  expect(directory.find(game => game.id === '266083')?.terms).toEqual(['Lama (gioco)', 'ラマ', 'L.L.A.M.A.']);
  expect(coverage.games.find(game => game.bggId === '325853')?.editions.map(rule => rule.id)).toEqual(['lama-dice-amigo-en-v1-0']);
  expect(directory.find(game => game.id === '325853')).toMatchObject({ name: 'Lama Dice', ruleCount: 1, slug: 'lama-dice-amigo-en-v1-0' });
  expect(coverage.games.find(game => game.bggId === '432')?.editions.map(rule => rule.id)).toEqual(['6-nimmt-amigo-2024-en']);
  expect(directory.find(game => game.id === '432')).toMatchObject({ name: '6 nimmt!', ruleCount: 1, slug: '6-nimmt-amigo-2024-en' });
  for (const id of ['1334', '72809', '230', '131646', '589', '104710', '227', '30966', '26457', '2428']) {
    expect(coverage.games.some(game => game.bggId === id)).toBe(false);
    expect(directory.some(game => game.id === id)).toBe(false);
  }
});

test('native identity validation rejects stale or unsupported acceptance evidence', () => {
  const snapshotText = readFileSync('research/coverage/wikidata-native-title-leads.json', 'utf8');
  const decisionsText = readFileSync('research/coverage/wikidata-native-title-decisions.json', 'utf8');
  expect(nativeIdentityAdditions(snapshotText, decisionsText, []).games).toHaveLength(152);
  const mutateDecision = (change: (review: ReturnType<typeof JSON.parse>) => void) => {
    const review = JSON.parse(decisionsText); change(review);
    return () => nativeIdentityAdditions(snapshotText, JSON.stringify(review), []);
  };
  expect(mutateDecision(review => { review.sourceSnapshotSha256 = '0'.repeat(64); })).toThrow('different snapshot');
  expect(mutateDecision(review => { review.decisions[0].selectedTitle.language = 'en'; })).toThrow('Invalid native identity title');
  expect(mutateDecision(review => { review.decisions[0].sourceIds = ['unregistered-author']; })).toThrow('native primary source');
  expect(mutateDecision(review => { review.decisions[0].idProvenance[0].revision += 1; })).toThrow('P2339 evidence');
  expect(mutateDecision(review => { review.decisions[0].editionRuleTransferApproved = true; })).toThrow();
  expect(mutateDecision(review => { review.decisions.push(review.decisions[0]); })).toThrow('Duplicate native');
  expect(() => nativeIdentityAdditions(snapshotText, decisionsText, [{ name: 'Existing game', bggId: '156' }])).toThrow('Duplicate native');
  expect(() => nativeIdentityAdditions(snapshotText, decisionsText, [{ name: 'SKYJO', bggId: '999999' }])).toThrow('Duplicate native');
});

test('accepted native alternate names are search-only and deduped without held identity leakage', async () => {
  const games = getBoardGames();
  const identities = nativeIdentityAdditions(readFileSync('research/coverage/wikidata-native-title-leads.json', 'utf8'), readFileSync('research/coverage/wikidata-native-title-decisions.json', 'utf8'), []).games;
  const entries = await directorySearch().json() as Array<{ name: string; id: string; ruleCount: number; terms?: string[]; slug?: string }>;
  for (const [id, name, alternate] of [
    ['273910', 'Stars of Akarios', 'Звёзды Акариоса'],
    ['322421', 'Aqua Garden', 'Зоосад: Вода'],
    ['360899', 'Harrow County: The Game of Gothic Conflict', 'Округ Хэрроу: Готическое противостояние'],
    ['447999', 'Dino Garden', 'Зоосад: Дино'],
    ['415147', 'Spectacular', 'Заповедник: Исчезающие виды'],
    ['415147', 'Spectacular', 'Útočiště'],
    ['432834', 'The Great Library', 'Великая библиотека'],
    ['432834', 'The Great Library', 'A Nagy Könyvtár'],
    ['452684', 'Yami', 'Ями'],
    ['452264', 'Brass: Pittsburgh', 'Брасс: Питтсбург'],
    ['447384', 'Meister Makatsu', 'Maître Makatsu'],
  ] as const) {
    expect(identities.find(game => game.bggId === id)).toMatchObject({ name, searchNames: expect.arrayContaining([alternate]), status: 'needs-primary-source' });
    expect(identities.find(game => game.bggId === id)).not.toHaveProperty('rules');
    const game = games.find(game => game.bggId === id)!;
    expect(game).toMatchObject({ name, searchNames: expect.arrayContaining([alternate]) });
    const entry = entries.find(entry => entry.id === id)!;
    expect(entry).toMatchObject({ name, ruleCount: game.rules.length, terms: expect.arrayContaining([alternate]) });
    if (game.rules.length === 1) expect(entry.slug).toBe(game.rules[0]!.slug);
    else expect(entry).not.toHaveProperty('slug');
    expect(entries.filter(entry => entry.terms?.some(term => directorySearchKey(term) === directorySearchKey(alternate))).map(entry => entry.id)).toEqual([id]);
  }
  expect(games.find(game => game.bggId === '273910')!.rules.map(rule => rule.id)).toEqual(['stars-of-akarios-crowd-ru-base-manual']);
  expect(games.find(game => game.bggId === '452684')!.searchNames).toEqual(['Ями']);
  expect(games.find(game => game.bggId === '410097')!.searchNames).not.toContain('Ями');
  expect(games.find(game => game.bggId === '396790')!.searchNames.filter(name => name === 'Nukleum')).toHaveLength(1);
  expect(games.find(game => game.bggId === '258779')!.searchNames.filter(name => name === 'プラネット アンノウン')).toHaveLength(1);
  expect(games.find(game => game.bggId === '245476')!.searchNames).toEqual([]);
  const review = JSON.parse(readFileSync('research/coverage/wikidata-native-title-decisions.json', 'utf8'));
  const heldIds = new Set(review.decisions.filter((decision: { decision: string }) => decision.decision === 'hold').map((decision: { bggId: string }) => decision.bggId));
  expect(games.filter(game => heldIds.has(game.bggId ?? '')).every(game => game.searchNames.length === 0)).toBe(true);
  expect(entries.find(entry => entry.id === '452264')).toMatchObject({ name: 'Brass: Pittsburgh', ruleCount: 0, terms: ['Брасс: Питтсбург'] });
  expect(entries.some(entry => ['418683', '406454'].includes(entry.id))).toBe(false);
  expect(entries.some(entry => entry.terms?.includes('Маршрут построен: Расширенное издание'))).toBe(false);
  for (const entry of entries) {
    const keys = [entry.name, ...(entry.terms ?? [])].map(directorySearchKey);
    expect(new Set(keys).size).toBe(keys.length);
    const publicKeys = /^[1-9]\d*$/.test(entry.id) ? ['name', 'id', 'ruleCount', 'terms', 'slug', 'href'] : ['name', 'id', 'ruleCount', 'terms', 'slug', 'href', 'bggId', 'reference'];
    expect(Object.keys(entry).every(key => publicKeys.includes(key))).toBe(true);
  }
  // Alternate names cannot attach another game's rule or move an approved edition.
  expect(games.flatMap(game => game.rules.map(rule => rule.id)).toSorted()).toEqual(getCatalog().map(rule => rule.id).toSorted());
  const records = catalogModule.getPublishableRuleRecords();
  // Valid synthetic publication input exercises the actual resolver boundary;
  // no fixture is written into the active catalog or approved as a real source.
  const searchOnlyRecord = { ...records[0]!, id: 'test-search-only-title', slug: 'test-search-only-title', gameName: 'Зоосад: Вода', aliases: [],
    approvedBy: 'OFFLINE UNIT TEST — NOT SOURCE APPROVAL', internalEvidence: 'Synthetic alternate-title fixture only; never enroll this example.' };
  const searchOnlyRule = ruleSchema.parse({ ...searchOnlyRecord, approvedRevision: contentRevision(searchOnlyRecord) });
  const catalogSpy = vi.spyOn(catalogModule, 'getPublishableRuleRecords').mockReturnValue([...records, searchOnlyRule]);
  try {
    expect(getBoardGames().some(game => game.rules.some(rule => rule.id === searchOnlyRule.id))).toBe(false);
    expect(catalogSpy).toHaveBeenCalled();
  } finally { catalogSpy.mockRestore(); }
});
test('checked rule search follows assigned native identities without changing approved content', async () => {
  const catalog = getCatalog();
  const before = JSON.stringify(catalog);
  const entries = await ruleSearch().json() as Array<{ n: string; a: string[]; e: string; s: string }>;
  expect(entries.map(entry => entry.s)).toEqual(catalog.map(rule => rule.slug));
  for (const game of getBoardGames()) {
    for (const rule of game.rules) {
      const entry = entries.find(entry => entry.s === rule.slug)!;
      expect(entry).toMatchObject({ n: rule.gameName, e: rule.editionLabel });
      for (const name of rule.aliases) {
        expect(searchRank({ gameName: entry.n, aliases: entry.a, editionLabel: entry.e }, name)).toBe(0);
      }
      for (const name of game.searchNames) {
        expect(Number.isFinite(searchRank({ gameName: entry.n, aliases: entry.a, editionLabel: entry.e }, name))).toBe(true);
      }
      expect(entry.a.slice(0, rule.aliases.length)).toEqual(rule.aliases);
      const addedKeys = entry.a.slice(rule.aliases.length).map(directorySearchKey);
      expect(new Set(addedKeys).size).toBe(addedKeys.length);
      const originalKeys = [entry.n, ...rule.aliases].map(directorySearchKey);
      expect(addedKeys.every(key => !originalKeys.includes(key))).toBe(true);
    }
  }
  expect(entries.find(entry => entry.s === 'stars-of-akarios-crowd-ru-base-manual')!.a).toContain('Звёзды Акариоса');
  expect(entries.some(entry => entry.a.includes('Брасс: Питтсбург'))).toBe(false);
  expect(entries.some(entry => entry.a.includes('Великая библиотека'))).toBe(false);
  expect(JSON.stringify(getCatalog())).toBe(before);
  expect(catalog.find(rule => rule.id === 'stars-of-akarios-crowd-ru-base-manual')!.aliases).toEqual([]);

  const unmapped = { ...catalog[0]!, id: 'test-unmapped-search', slug: 'test-unmapped-search', gameName: 'Unmapped fixture', aliases: ['Fixture alias'] };
  const catalogSpy = vi.spyOn(catalogModule, 'getCatalog').mockReturnValue([...catalog, unmapped]);
  try {
    const withFixture = await ruleSearch().json() as typeof entries;
    expect(withFixture.find(entry => entry.s === unmapped.slug)).toMatchObject({ n: unmapped.gameName, a: unmapped.aliases });
  } finally { catalogSpy.mockRestore(); }
});

test('native acceptance distinguishes semantic and direct numeric proof while retaining prior holds', () => {
  const review = JSON.parse(readFileSync('research/coverage/wikidata-native-title-decisions.json', 'utf8'));
  const decisions = review.decisions as Array<{
    bggId: string; decision: string; reviewed: boolean; independentRawIdEvidence: unknown[];
    idEvidenceStatus: string; identityCorroborationStatus?: string;
    startingRuleApproved: boolean; editionRuleTransferApproved: boolean;
    identityReviewHistory?: Array<{ fullPreviousDecision: { decision: string; idProvenance: unknown; independentRawIdEvidence: unknown[] } }>;
    idProvenance: unknown;
    semanticIdentityEvidence?: { primaryNumericHrefObserved: boolean; relatedQidResolution: { entities: Array<{ wikidataId: string; hasEnglishLabel: boolean; labels: Record<string, unknown> }> } };
  }>;
  expect(review.counts).toMatchObject({ totalCandidates: 288, accept: 152, hold: 136, reviewed: 201, unreviewed: 87, additionalAccepted: 141 });
  expect(decisions.filter(decision => decision.decision === 'accept')).toHaveLength(152);
  expect(decisions.filter(decision => decision.decision === 'hold')).toHaveLength(136);
  expect(decisions.filter(decision => decision.reviewed)).toHaveLength(201);
  expect(decisions.filter(decision => !decision.reviewed)).toHaveLength(87);
  expect(decisions.filter(decision => decision.reviewed && decision.decision === 'hold')).toHaveLength(49);
  const nativeGames = getBoardGames();
  for (const [id, name] of [['14013', 'In Extremis'], ['39406', 'Talat'], ['50912', 'Labor Chaos'], ['245371', 'Vejen'], ['255027', 'Quinque'], ['423560', 'Борщ']] as const) {
    expect(decisions.find(decision => decision.bggId === id)).toMatchObject({ displayName: name, decision: 'accept', reviewed: true, idEvidenceStatus: 'wikidata-own-P2339-plus-primary-physical-identity', startingRuleApproved: false, editionRuleTransferApproved: false });
    expect(nativeGames.find(game => game.bggId === id)?.rules).toEqual([]);
  }
  for (const id of ['1869', '41783', '266078']) {
    expect(decisions.find(decision => decision.bggId === id)).toMatchObject({ decision: 'hold', reviewed: true, startingRuleApproved: false, editionRuleTransferApproved: false });
  }
  for (const id of ['131000', '136246', '195842']) {
    expect(decisions.find(decision => decision.bggId === id)).toMatchObject({ decision: 'accept', reviewed: true, startingRuleApproved: false, editionRuleTransferApproved: false });
  }
  for (const id of ['3182', '8179']) {
    expect(decisions.find(decision => decision.bggId === id)).toMatchObject({ decision: 'hold', reviewed: true, startingRuleApproved: false, editionRuleTransferApproved: false });
  }
  for (const id of ['3141', '8273', '10709', '12237', '20834', '28905', '42636']) {
    expect(decisions.find(decision => decision.bggId === id)).toMatchObject({ decision: 'accept', reviewed: true, startingRuleApproved: false, editionRuleTransferApproved: false });
  }
  for (const id of ['43719', '328290', '373969', '373974', '373983']) {
    expect(decisions.find(decision => decision.bggId === id)).toMatchObject({ decision: 'hold', reviewed: true, startingRuleApproved: false, editionRuleTransferApproved: false });
  }
  for (const id of ['27802', '83919', '91201', '373978', '373986']) {
    expect(decisions.find(decision => decision.bggId === id)).toMatchObject({ decision: 'accept', reviewed: true, startingRuleApproved: false, editionRuleTransferApproved: false });
  }
  for (const id of ['124378', '171548', '191977', '194097', '382410']) {
    expect(decisions.find(decision => decision.bggId === id)).toMatchObject({ decision: 'hold', reviewed: true, startingRuleApproved: false, editionRuleTransferApproved: false });
  }
  const shadow = review.decisions.find((item: { bggId: string }) => item.bggId === '451923');
  expect(shadow).toMatchObject({ decision: 'accept', reviewed: true, startingRuleApproved: false, editionRuleTransferApproved: false });
  expect(shadow.identityReviewHistory[0].previousDecision).toMatchObject({ decision: 'hold', reviewed: false });
  const shadowRules = getBoardGames().find(game => game.bggId === '451923')!.rules;
  expect(shadowRules.map(rule => rule.id)).toEqual(['shadow-cards-amigo-de-v2-0']);
  expect(randomRuleEligible(shadowRules[0]!)).toBe(false);
  for (const id of ['452264', '418683']) {
    const decision = review.decisions.find((item: { bggId: string }) => item.bggId === id);
    expect(decision).toMatchObject({ decision: id === '452264' ? 'accept' : 'hold', reviewed: true, priorBoundedDisposition: null, startingRuleApproved: false, editionRuleTransferApproved: false, independentRawIdEvidence: [] });
    expect(decision.identityReviewHistory[0].fullPreviousDecision).toMatchObject({ decision: 'hold', reviewed: false, selectedTitle: decision.selectedTitle, idProvenance: decision.idProvenance, priorBoundedDisposition: null });
    expect(decision.rootIdentityReview.applicationHead).toBe('749eab519d18af679eab64224b9028bc5fe8cc9c');
    expect(decision.primaryIdentityReviewEvidence).toMatchObject({ primaryHostedNumericBggHrefObserved: false, metadataRepairApproved: false, relatedIdentityMergeApproved: false });
    for (const sourceId of decision.sourceIds) {
      const source = review.sources[sourceId];
      expect(source.sha256).toMatch(/^[a-f0-9]{64}$/);
      expect(source.byteCount).toBeGreaterThan(0);
      if (existsSync(source.cacheFile)) {
        const raw = readFileSync(source.cacheFile);
        expect(raw.length).toBe(source.byteCount);
        expect(createHash('sha256').update(raw).digest('hex')).toBe(source.sha256);
      }
    }
  }
  const milleFiori = review.decisions.find((item: { bggId: string }) => item.bggId === '346501');
  expect(milleFiori).toMatchObject({ decision: 'accept', reviewed: true, displayName: 'Mille Fiori', selectedTitle: { wikidataId: 'Q123760478', text: 'Mille Fiori', language: 'de', source: 'label' }, idEvidenceStatus: 'wikidata-statement-only', primaryHostedNumericBggHrefObserved: false, startingRuleApproved: false, editionRuleTransferApproved: false });
  expect(milleFiori.sourceIds).toEqual(['schmidt-mille-fiori-base-press-sep26-native']);
  expect(review.sources['schmidt-mille-fiori-base-press-sep26-native']).toMatchObject({
    url: 'https://www.schmidtspiele.de/details-93/herbstneuheit-gemeinsam-geht-es-in-diesem-herbst-auf-rettungsmission-der-schleich-dinosaurs-kopie.html',
    kind: 'primary-publisher', status: 'retrieved', sha256: '8899bf4b23a3bbff1ae8d50f94c55407cf1120d1fffd6328d0a2bf2134e93144', byteCount: 28388,
  });
  expect(milleFiori.primaryIdentityReviewEvidence).toMatchObject({
    path: 'research/source-files/sep26-six-held-fresh-primary-root-intake/mille-fiori-base-press.html',
    bytes: 28388, sha256: '8899bf4b23a3bbff1ae8d50f94c55407cf1120d1fffd6328d0a2bf2134e93144',
    creatorClaimProperty: 'P50', creatorQidLabelBridgeApproved: false, printingApproved: false, aliasMergeApproved: false,
    startingRuleApproved: false, editionRuleTransferApproved: false,
  });
  expect(milleFiori.idProvenance).toEqual([{
    wikidataId: 'Q123760478', revision: 2028615496, entitySha256: '926ded765f0a2bb78c59b6912fe9072298f41d53cd09b4bb78fcf7412628501f',
    statements: ['Q123760478$ec59683e-4651-c56e-b767-1350d8c0c6c8'],
  }]);
  expect(milleFiori.identityReviewHistory).toHaveLength(1);
  expect(milleFiori.identityReviewHistory[0].fullPreviousDecision).toEqual({
    bggId: '346501', wikidataItems: ['Q123760478'], displayName: 'Mille Fiori', selectedTitle: milleFiori.selectedTitle,
    decision: 'hold', reviewed: false, reason: 'No direct primary identity review completed in this bounded pass.',
    identityEvidence: [], sourceIds: [], attemptedPrimaryUrls: [], priorBoundedDisposition: null, snapshotReviewFlags: [],
    idProvenance: milleFiori.idProvenance, startingRuleApproved: false, editionRuleTransferApproved: false,
  });
  const brass = review.decisions.find((item: { bggId: string }) => item.bggId === '452264');
  expect(brass.idEvidenceStatus).toBe('wikidata-statement-only');
  const enRoute = review.decisions.find((item: { bggId: string }) => item.bggId === '418683');
  expect(enRoute.idEvidenceStatus).toBe('wikidata-statement-only-with-competing-primary-href');
  expect(enRoute.primaryIdentityReviewEvidence.completePrimaryContexts[0].numericBggAnchors[0].attributes).toContainEqual(['href', 'https://boardgamegeek.com/boardgame/406454/en-route']);
  const brassGames = getBoardGames().filter(game => ['452264', '224517', '28720'].includes(game.bggId ?? ''));
  expect(brassGames).toHaveLength(3);
  expect(brassGames.find(game => game.bggId === '452264')?.rules).toEqual([]);
  expect(brassGames.filter(game => game.bggId !== '452264').every(game => !game.searchNames.includes('Брасс: Питтсбург'))).toBe(true);
  for (const id of ['415147', '432834', '452684']) {
    const decision = review.decisions.find((item: { bggId: string }) => item.bggId === id);
    expect(decision).toMatchObject({ decision: 'accept', reviewed: true, priorBoundedDisposition: null, idEvidenceStatus: 'primary-href-and-wikidata-statement', startingRuleApproved: false, editionRuleTransferApproved: false });
    expect(decision.identityReviewHistory).toHaveLength(1);
    expect(decision.identityReviewHistory[0].fullPreviousDecision).toMatchObject({ decision: 'hold', reviewed: false, priorBoundedDisposition: null, selectedTitle: decision.selectedTitle, idProvenance: decision.idProvenance });
    expect(decision.independentRawIdEvidence).toHaveLength(1);
    expect(decision.independentRawIdEvidence[0]).toMatchObject({ rawId: id, exactCandidateId: true, destinationFetched: false });
    expect(decision.sourceIds.every((sourceId: string) => review.sources[sourceId]?.status === 'retrieved' && review.sources[sourceId]?.cacheFile)).toBe(true);
  }
  const yami = review.decisions.find((item: { bggId: string }) => item.bggId === '452684');
  expect(yami.primaryIdentityReviewEvidence).toMatchObject({ relatedIdentityMergeApproved: false, metadataRepairApproved: false });
  expect(yami.primaryIdentityReviewEvidence.completePrimaryHtmlTitles[1]).toContain('The Kakapo: Buddy & Party');
  for (const id of ['41829', '273910', '322421', '360899', '447999']) {
    const decision = review.decisions.find((item: {bggId:string}) => item.bggId === id);
    expect(decision).toMatchObject({ decision: id === '41829' ? 'hold' : 'accept', reviewed:true, startingRuleApproved:false, editionRuleTransferApproved:false });
    expect(decision.identityReviewHistory).toHaveLength(1);
    expect(decision.identityReviewHistory[0].fullPreviousDecision).toMatchObject({ decision:'hold', reviewed:false, selectedTitle:decision.selectedTitle, idProvenance:decision.idProvenance });
    expect(decision.rootIdentityReview.applicationHead).toBe('8021cfce8468e3937d2b494c95ae0ffd83b54973');
    expect(decision.sourceIds.every((sourceId:string) => review.sources[sourceId]?.status === 'retrieved')).toBe(true);
    if (['273910','322421','360899'].includes(id)) {
      expect(decision.idEvidenceStatus).toBe('primary-href-and-wikidata-statement');
      expect(decision.independentRawIdEvidence).toHaveLength(1);
      expect(decision.independentRawIdEvidence[0]).toMatchObject({rawId:id,exactCandidateId:true,destinationFetched:false});
    } else expect(decision.independentRawIdEvidence).toEqual([]);
  }
  const dino = review.decisions.find((item:{bggId:string}) => item.bggId === '447999');
  expect(dino.semanticIdentityEvidence).not.toHaveProperty('primaryNumericHrefObserved');
  expect(dino.semanticIdentityEvidence).toMatchObject({primaryProductNumericHrefObserved:false,primaryNumericTitleBindingEstablished:false,observedUnboundCollectionHref:{href:'https://boardgamegeek.com/boardgame/447999/dino-garden',titleBindingEstablished:false,destinationFetched:false}});
  for (const id of ['359029', '387388', '422374', '428280']) {
    const decision = review.decisions.find((item: {bggId: string}) => item.bggId === id);
    expect(decision).toMatchObject({ decision: id === '428280' ? 'accept' : 'hold', reviewed: true, idEvidenceStatus: 'wikidata-statement-only', independentRawIdEvidence: [], startingRuleApproved: false, editionRuleTransferApproved: false });
    expect(decision.semanticIdentityEvidence.primaryNumericHrefObserved).toBe(false);
    expect(decision.identityReviewHistory).toHaveLength(1);
    expect(decision.identityReviewHistory[0].fullPreviousDecision).toMatchObject({ decision: 'hold', reviewed: false, idProvenance: decision.idProvenance, selectedTitle: decision.selectedTitle });
    expect(decision.rootIdentityReview.originalIntakeManifestSha256).toBe('9c4c89748444ed41866193d86307774753260742ce931fef0b9db47735cdd6a2');
  }
  for (const id of ['276182', '380619', '421606']) {
    const decision = decisions.find(item => item.bggId === id)!;
    expect(decision).toMatchObject({ decision: 'accept', reviewed: true, idEvidenceStatus: 'wikidata-statement-only', identityCorroborationStatus: 'primary-semantic-corroboration', independentRawIdEvidence: [], startingRuleApproved: false, editionRuleTransferApproved: false });
    expect(decision.semanticIdentityEvidence?.primaryNumericHrefObserved).toBe(false);
    expect(decision.identityReviewHistory).toHaveLength(1);
    expect(decision.identityReviewHistory?.[0]?.fullPreviousDecision).toMatchObject({ decision: 'hold', independentRawIdEvidence: [] });
    expect(decision.identityReviewHistory?.[0]?.fullPreviousDecision.idProvenance).toEqual(decision.idProvenance);
  }
  for (const [id, name] of [['274124', 'Northgard: Uncharted Lands'], ['340980', 'ImmunoWars'], ['312859', 'Townsfolk Tussle']]) {
    const decision = review.decisions.find((item: {bggId: string}) => item.bggId === id);
    expect(decision).toMatchObject({ decision: 'accept', reviewed: true, displayName: name, selectedTitle: {text: name, language: 'mul', source: 'label'}, idEvidenceStatus: 'wikidata-statement-only', identityCorroborationStatus: 'primary-semantic-corroboration', independentRawIdEvidence: [], startingRuleApproved: false, editionRuleTransferApproved: false });
    expect(decision.semanticIdentityEvidence.primaryNumericHrefObserved).toBe(false);
    expect(decision.identityReviewHistory).toHaveLength(1);
    expect(decision.identityReviewHistory[0].fullPreviousDecision).toMatchObject({ decision: 'hold', reviewed: false, idProvenance: decision.idProvenance, selectedTitle: decision.selectedTitle });
    expect(decision.rootIndependentReview.priorDecisionsSha256).toBe('a68386a3d07f12cdbe0ad1697ac06a09823e981814236f12c9c1667812697174');
    expect(decision.sourceIds.every((sourceId: string) => review.sources[sourceId]?.status === 'retrieved')).toBe(true);
  }
  const ironwood = decisions.find(decision => decision.bggId === '407343')!;
  expect(ironwood).toMatchObject({ decision: 'accept', reviewed: true, idEvidenceStatus: 'primary-href-and-wikidata-statement', startingRuleApproved: false, editionRuleTransferApproved: false });
  expect(ironwood.independentRawIdEvidence).toEqual([{
    sourceId: 'supermeeple-ironwood', href: 'https://boardgamegeek.com/boardgame/407343/ironwood', rawId: '407343', exactCandidateId: true,
    location: 'literal product-page anchor 145 (zero-based)', destinationFetched: false,
  }]);
  expect(review.sources['supermeeple-ironwood']).toMatchObject({ url: 'https://www.supermeeple.com/nos-jeux/ironwood/', kind: 'primary-publisher', status: 'retrieved', sha256: 'db64e0d26d34e414daafbae75084da39d3ebb2a98d8d567665041f8099df0ae7', byteCount: 177624 });
  expect(ironwood.identityReviewHistory).toHaveLength(1);
  expect(ironwood.identityReviewHistory?.[0]?.fullPreviousDecision).toMatchObject({ decision: 'hold', independentRawIdEvidence: [] });
  expect(ironwood.identityReviewHistory?.[0]?.fullPreviousDecision.idProvenance).toEqual(ironwood.idProvenance);
  for (const id of ['414117', '421310']) {
    const decision = decisions.find(item => item.bggId === id)!;
    expect(decision).toMatchObject({ decision: 'accept', reviewed: true, startingRuleApproved: false, editionRuleTransferApproved: false });
    expect(decision.identityReviewHistory).toHaveLength(1);
    expect(decision.identityReviewHistory?.[0]?.fullPreviousDecision).toMatchObject({ decision: 'hold', independentRawIdEvidence: [] });
    expect(decision.identityReviewHistory?.[0]?.fullPreviousDecision.idProvenance).toEqual(decision.idProvenance);
  }
  const wroth = review.decisions.find((decision: { bggId: string }) => decision.bggId === '414117');
  expect(wroth).toMatchObject({ idEvidenceStatus: 'wikidata-statement-only', identityCorroborationStatus: 'primary-semantic-corroboration', independentRawIdEvidence: [] });
  expect(wroth.primaryIdentityReviewEvidence).toMatchObject({ primaryHostedNumericBggHrefObserved: false, numericClaimSource: 'preserved-wikidata-p2339-only', preservedLocalizedLabel: { language: 'de', value: 'Groll' }, creatorClaimRepairApproved: false, quantityYearOrTerritoryRepairApproved: false });
  expect(wroth.sourceIds).toEqual(['chip-wroth', 'chip-wroth-support', 'frosted-wroth-announcement', 'frosted-groll-product']);
  expect(review.sources['frosted-wroth-announcement']).toMatchObject({ url: 'https://frostedgames.de/die-gamefound-kampagne-zu-wroth-startet/2024/03/', sha256: '5efc183985061e391882dcedfdcd6c7e84a6f34ff310bc471a5a3da93ed1ab63', byteCount: 119476, externalIdEvidence: [] });
  expect(review.sources['frosted-groll-product']).toMatchObject({ url: 'https://frostedgames.de/shop/groll/', sha256: '6d301afe5c657fe72cc3d144bad3d76655b5655b21ce73f2558838fcf96cbec4', byteCount: 185584, externalIdEvidence: [] });
  const horizon = review.decisions.find((decision: { bggId: string }) => decision.bggId === '421310');
  expect(horizon).toMatchObject({ idEvidenceStatus: 'primary-href-and-wikidata-statement', identityCorroborationStatus: 'primary-hosted-numeric-href' });
  expect(horizon.independentRawIdEvidence).toEqual([{ sourceId: 'supermeeple-horizon-product', href: 'https://boardgamegeek.com/boardgame/421310/beyond-the-horizon', rawId: '421310', exactCandidateId: true, location: 'literal product-page anchor 145 (zero-based), original byte offset 148359', destinationFetched: false }]);
  expect(review.sources['supermeeple-horizon-product']).toMatchObject({ url: 'https://www.supermeeple.com/nos-jeux/beyondthehorizon/', sha256: 'ad10e1046d444917c7939bff7f0322ebf38874a87507f0fa866460a937b97040', byteCount: 176722 });
  const sesame = decisions.find(decision => decision.bggId === '380619')?.semanticIdentityEvidence?.relatedQidResolution.entities.find(entity => entity.wikidataId === 'Q134451123');
  expect(sesame?.hasEnglishLabel).toBe(false);
  expect(sesame?.labels).not.toHaveProperty('en');
  const snapshot = JSON.parse(readFileSync('research/coverage/wikidata-native-title-leads.json', 'utf8'));
  const knitting = snapshot.candidates.find((candidate: { bggId: string }) => candidate.bggId === '421606');
  expect(knitting.items[0].entity.claims).not.toHaveProperty('P170');
  expect(knitting.items[0].entity.claims).not.toHaveProperty('P178');
  const savedIronwood = snapshot.candidates.find((candidate: { bggId: string }) => candidate.bggId === '407343');
  expect(savedIronwood.items[0].entity.claims).not.toHaveProperty('P170');
  expect(savedIronwood.items[0].entity.claims).not.toHaveProperty('P178');
  expect(savedIronwood.items[0].entity.claims).not.toHaveProperty('P110');
  expect(savedIronwood.items[0].entity.claims.P2899[0].mainsnak.datavalue.value.amount).toBe('+12');
  const ironwoodRecord = review.decisions.find((decision: { bggId: string }) => decision.bggId === '407343');
  expect(ironwoodRecord.editionNotes).toContain('Identity only: French product age14+ differs from saved12; no printing/release dates, rule text, creator claim or edition equivalence inferred. The unfetched FR manual filename is not reviewed date evidence.');
  for (const id of ['414117', '421310']) {
    const saved = snapshot.candidates.find((candidate: { bggId: string }) => candidate.bggId === id).items[0].entity;
    expect(saved.claims).not.toHaveProperty('P170');
    expect(saved.claims).not.toHaveProperty('P178');
  }
  const savedWroth = snapshot.candidates.find((candidate: { bggId: string }) => candidate.bggId === '414117').items[0].entity;
  expect(savedWroth.claims.P2899[0].mainsnak.datavalue.value.amount).toBe('+13');
  expect(savedWroth.claims.P1872[0].mainsnak.datavalue.value.amount).toBe('+1');
  expect(wroth.editionNotes).toContain('German page explicitly offers solo/cooperative modes and scenario components; original cached base page says2–4. This supports only German page mode scope, not English base solo equivalence or rule transfer.');
  expect(wroth.editionNotes).toContain('Saved2025 publication is not corroborated:2024 announcement is a campaign date; German shop2026 is its own product context.');
  expect(horizon.editionNotes).toContain('Saved2024 year and alternative90-minute claim remain uncorroborated by the fetched page.');
});
test('native identity validation checks the preserved entity and actual nondeprecated ID statement', () => {
  const originalSnapshot = JSON.parse(readFileSync('research/coverage/wikidata-native-title-leads.json', 'utf8'));
  const originalReview = JSON.parse(readFileSync('research/coverage/wikidata-native-title-decisions.json', 'utf8'));
  const canonical = (value: unknown): string => {
    if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
    if (value !== null && typeof value === 'object') {
      const record = value as Record<string, unknown>;
      return `{${Object.keys(record).sort().map(key => `${JSON.stringify(key)}:${canonical(record[key])}`).join(',')}}`;
    }
    return JSON.stringify(value)!;
  };
  const hash = (value: string) => createHash('sha256').update(value).digest('hex');
  const changedEntity = (change: (item: ReturnType<typeof JSON.parse>) => void) => {
    const snapshot = structuredClone(originalSnapshot), review = structuredClone(originalReview);
    const item = snapshot.candidates[0].items[0]; change(item);
    item.entitySha256 = hash(canonical(item.entity));
    review.decisions[0].idProvenance[0].entitySha256 = item.entitySha256;
    const entities = Object.fromEntries(snapshot.candidates.flatMap((candidate: { items: { wikidataId: string; entity: unknown }[] }) => candidate.items.map(item => [item.wikidataId, item.entity])));
    snapshot.source.entitiesSha256 = hash(canonical(entities));
    review.sourceSnapshotEntitiesSha256 = snapshot.source.entitiesSha256;
    const snapshotText = JSON.stringify(snapshot); review.sourceSnapshotSha256 = hash(snapshotText);
    return () => nativeIdentityAdditions(snapshotText, JSON.stringify(review), []);
  };
  // Rebinding hashes must not turn a deprecated/mismatched statement into ID evidence.
  expect(changedEntity(item => { item.entity.claims.P2339[0].rank = 'deprecated'; item.bggIdClaims[0].rank = 'deprecated'; })).toThrow('P2339 evidence');
  expect(changedEntity(item => { item.entity.claims.P2339[0].mainsnak.datavalue.value = '999999'; item.bggIdClaims[0].mainsnak.datavalue.value = '999999'; })).toThrow('P2339 evidence');
  expect(changedEntity(item => { item.entity.lastrevid += 1; })).toThrow('P2339 evidence');
  expect(changedEntity(item => { item.entity.labels.de.value = 'Invented title'; })).toThrow('Missing native entity title');
  expect(changedEntity(item => { item.titleOptions.push({ text: 'Invented search name', language: 'ru', source: 'label' }); })).toThrow('Missing native alternate title');
  expect(changedEntity(item => {
    item.titleOptions.push({ text: 'Deprecated search name', language: 'ru', source: 'P1476', statementId: `${item.wikidataId}$test-title` });
    item.entity.claims.P1476 = [{ id: `${item.wikidataId}$test-title`, rank: 'deprecated', mainsnak: { property: 'P1476', snaktype: 'value', datavalue: { type: 'monolingualtext', value: { text: 'Deprecated search name', language: 'ru' } } } }];
  })).toThrow('Missing native alternate title');
});
test('coverage does not merge unrelated games with identical or punctuation-equivalent names', () => {
  const coverage = getCoverage();
  const chomp = coverage.games.find(game => game.bggId === '377449');
  expect(chomp).toBeDefined();
  expect(chomp!.editions.map(rule => rule.id)).not.toContain('chomp-gamewright-en');
  expect(chomp!.editions.map(rule => rule.id)).toContain('chomp-allplay-en');
  const bigTop = coverage.games.find(game => game.bggId === '369899');
  expect(bigTop!.editions.map(rule => rule.id)).toEqual(['big-top-allplay-en']);
  expect(coverage.games.find(game => game.bggId === '265736')!.editions.map(rule => rule.id)).toContain('tiny-towns-base-en');
  expect(coverage.researched + coverage.pending).toBe(coverage.games.length);
});
test('the three manual approvals bind exact revisions and remain outside the portable mix', () => {
  const catalog = getCatalog();
  const drafts = readRecords('research/games').map(record => ruleSchema.parse(record));
  for (const id of ['ironwood-mindclash-en-publisher-rulebook', 'wroth-chip-theory-en-v1-0', 'beyond-the-horizon-super-meeple-fr-rulebook']) {
    const raw = ruleSchema.parse(JSON.parse(readFileSync(`src/content/games/${id}.json`, 'utf8')));
    const draft = drafts.find(record => record.id === id)!;
    expect(contentRevision(draft)).toBe(contentRevision(withoutArtwork(raw)));
    expect(contentRevision(raw)).toBe(raw.approvedRevision);
    expect(draft).toMatchObject({ status: 'needs-review', approvedBy: null, approvedRevision: null, publishedAt: null });
    expect(() => assertPublishable({ ...raw, editionLabel: 'Another edition' })).toThrow('stale');
    expect(randomRuleEligible(catalog.find(rule => rule.id === id)!)).toBe(false);
    expect(raw.tieBreakApplicable).toBe(false);
  }
});
test('CrowD shared-folder manual approvals bind exact revisions and four independent edition assignments', () => {
  const games = getBoardGames();
  const catalog = getCatalog();
  for (const [id, ruleId, firstPage, folder] of [
    ['322421', 'aqua-garden-uchibacoya-en-rulebook', 3, '_tSRueefX4dKjQ'],
    ['447999', 'dino-garden-uchibacoya-en-rulebook', 3, '_tSRueefX4dKjQ'],
    ['360899', 'harrow-county-off-the-page-en-2023-full', 19, 'IjsvmsDwtKGLPQ'],
    ['273910', 'stars-of-akarios-crowd-ru-base-manual', 13, 'G5NtVcPiXbqCKw'],
  ] as const) {
    const raw = ruleSchema.parse(JSON.parse(readFileSync(`src/content/games/${ruleId}.json`, 'utf8')));
    const draft = ruleSchema.parse(JSON.parse(readFileSync(`research/games/${ruleId}.json`, 'utf8')));
    expect(contentRevision(draft)).toBe(contentRevision(withoutArtwork(raw)));
    expect(contentRevision(raw)).toBe(raw.approvedRevision);
    expect(draft).toMatchObject({ status: 'needs-review', approvedBy: null, approvedRevision: null, publishedAt: null, materiallyUpdatedAt: null });
    expect(games.find(game => game.bggId === id)?.rules.map(rule => rule.id)).toEqual([ruleId]);
    expect(raw.sources[0]).toMatchObject({ url: `https://disk.yandex.ru/d/${folder}`, pdfPagesOneBased: expect.arrayContaining([firstPage]) });
    expect(raw.sources[0]!.pdfPagesOneBased[0]).toBe(firstPage);
    expect(raw.tieBreakApplicable).toBe(false);
    expect(raw.officialTieBreak).toBeNull();
    expect(randomRuleEligible(catalog.find(rule => rule.id === ruleId)!)).toBe(false);
    expect(() => assertPublishable({ ...raw, firstPlayerRule: 'Different opening' })).toThrow('stale');
  }
  const dino = catalog.find(rule => rule.id === 'dino-garden-uchibacoya-en-rulebook')!;
  expect(dino.sources[0]!.location).toContain('spread8, left, no visible printed numeral');
  expect(dino.clarifications.join(' ')).toContain('space ahead on the Main track');
  const harrow = catalog.find(rule => rule.id === 'harrow-county-off-the-page-en-2023-full')!;
  expect(harrow.editionLabel).toContain('full two-player');
  expect(harrow.clarifications.join(' ')).toContain('Training Game');
  expect(harrow.clarifications.join(' ')).toContain('Fair Folk');
  expect(harrow.houseFallback).toContain('who reveals the first setup tile');
  const akarios = catalog.find(rule => rule.id === 'stars-of-akarios-crowd-ru-base-manual')!;
  expect(akarios.editionLabel).toContain('English summary of the Russian base manual');
  expect(akarios.firstPlayerRule).toContain('No fixed starting player');
  expect(akarios.sources[0]!.pdfPagesOneBased.slice(0, 2)).toEqual([13, 37]);
  expect(akarios.clarifications.join(' ')).toContain('first choose a space-event option together');
  expect(akarios.clarifications.join(' ')).toContain('separate scenario book was not reviewed');
});

test('Spectacular and Yami bind exact Russian manual openings without portable or related-game transfer', () => {
  const catalog = getCatalog();
  for (const [id, page, folder] of [
    ['spectacular-crowd-ru-base-manual', 6, 'avf_1T19WUChTg'],
    ['yami-crowd-ru-training-manual', 4, 'zNyTWDsIvJsItA'],
  ] as const) {
    const raw = ruleSchema.parse(JSON.parse(readFileSync(`src/content/games/${id}.json`, 'utf8')));
    const draft = ruleSchema.parse(JSON.parse(readFileSync(`research/games/${id}.json`, 'utf8')));
    expect(contentRevision(draft)).toBe(contentRevision(withoutArtwork(raw)));
    expect(contentRevision(raw)).toBe(raw.approvedRevision);
    expect(draft).toMatchObject({ status: 'needs-review', approvedBy: null, approvedRevision: null, publishedAt: null, materiallyUpdatedAt: null });
    expect(raw.sources[0]!.url).toBe(`https://disk.yandex.ru/d/${folder}`);
    expect(raw.sources[0]!.pdfPagesOneBased[0]).toBe(page);
    expect(raw.tieBreakApplicable).toBe(false);
    expect(raw.officialTieBreak).toBeNull();
    expect(raw.aliases).toEqual([]);
    expect(randomRuleEligible(catalog.find(rule => rule.id === id)!)).toBe(false);
    expect(() => assertPublishable({ ...raw, editionLabel: 'Unreviewed English edition' })).toThrow('stale');
  }
  const spectacular = catalog.find(rule => rule.id === 'spectacular-crowd-ru-base-manual')!;
  expect(spectacular.firstPlayerRule).toContain('simultaneously');
  expect(spectacular.firstPlayerRule).toContain('numbers on the supply boards currently');
  expect(spectacular.houseFallback).toContain('does not give that player the first move');
  const yami = catalog.find(rule => rule.id === 'yami-crowd-ru-training-manual')!;
  expect(yami.editionLabel).toContain('opening training mission');
  expect(yami.firstPlayerRule).toContain('a human must start');
  expect(yami.clarifications.join(' ')).toContain('Automa may lead a later trick, but never receives the Kakapo pawn');
  expect(getBoardGames().find(game => game.bggId === '410097')!.rules).toEqual([]);
});

test('drafts cannot publish and approval is bound to the exact content', () => {
  const draft = ruleSchema.parse(readRecords('research/games')[0]);
  expect(() => assertPublishable(draft)).toThrow('not approved');
  const fixture = { ...draft, status: 'approved' as const, approvedBy: 'AUTOMATED TEST FIXTURE — NOT HUMAN APPROVAL', approvedRevision: contentRevision(draft), publishedAt: '2026-09-19', materiallyUpdatedAt: '2026-09-19' };
  expect(() => assertPublishable(fixture)).not.toThrow();
  expect(() => assertPublishable({ ...fixture, firstPlayerRule: 'Changed answer' })).toThrow('stale');
  expect(() => assertPublishable({ ...fixture, aliases: ['New alias'] })).toThrow('stale');
  expect(() => assertPublishable({ ...fixture, approvedBy: null })).toThrow('missing');
  expect(JSON.stringify(publicRule(fixture))).not.toMatch(/internalEvidence|approvedBy|approvedRevision/);
});
test('schema rejects future checks, impossible dates and unsupported sources', () => {
  const draft = ruleSchema.parse(readRecords('research/games')[0]);
  for (const checkedAt of ['2999-01-01', '2026-02-30']) expect(ruleSchema.safeParse({ ...draft, sources: [{ ...draft.sources[0], checkedAt }] }).success).toBe(false);
  expect(ruleSchema.safeParse({ ...draft, sources: [{ ...draft.sources[0], url: 'http://unsafe.test' }] }).success).toBe(false);
});
test('exact, alias, prefix and typo ordering', () => {
  const azul = { gameName: 'Azul', aliases: ['Blue Tiles'], editionLabel: '2018 English' };
  expect(searchRank(azul, 'AZUL')).toBe(0); expect(searchRank(azul, 'blue tiles')).toBe(0);
  expect(searchRank(azul, 'az')).toBe(1); expect(searchRank(azul, 'azl')).toBe(3); expect(searchRank(azul, 'monopoly')).toBe(Infinity);
});
