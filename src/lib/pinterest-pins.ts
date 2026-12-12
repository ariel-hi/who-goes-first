import { getCatalog } from './content/catalog';
import { clip, type PinArt } from './og-image';
import { ruleHeading } from './rule-copy';
import { sceneCampaigns } from './pinterest-scenes';

export type QueuedPin = { id: string; path: string; title: string; heading: string; body: string; art: PinArt; description: string; campaign: string; date: string };

// Drip schedule for the Pinterest RSS feed. Pinterest only creates Pins from
// items it has not seen, so new items must keep appearing. The daily
// pinterest workflow triggers a build so each day's items go live on time.
const START = Date.UTC(2026, 9, 1);
const PER_DAY = 5;
const GAMES = ['catan-2020-en', 'ticket-to-ride-2015-en', 'uno-10020-sn70-en', 'carcassonne-2021-en', 'monopoly-classic-hasbro-c1009-en', 'azul-2018-en', 'codenames-2025-en', 'wingspan-online-en', 'pandemic-2013-en', 'scrabble-hasbro-2021-en', 'exploding-kittens-original-en', 'splendor-2024-en', 'clue-classic-hasbro-en', 'king-of-tokyo-iello-en', 'sushi-go-2014-en', 'risk-hasbro-2015-en', 'dixit-2021-en', '7-wonders-2020-en', 'kingdomino-2016-en', 'qwirkle-mindware-en', 'flip-7-the-op-revised-en', 'cascadia-base-en', 'terraforming-mars-fryxgames-en', 'spot-it-blue-orange-original-en', 'blokus-mattel-bjv44-en', 'love-letter-2025-en', 'uno-flip-mattel-en', 'harmonies-libellud-en-2024', 'the-crew-2019-en', 'patchwork-lookout-mayfair-2014-en', 'forbidden-island-gamewright-en', 'camel-up-lookout-second-en', 'dominion-2021-en', 'root-leder-standard-en', 'heat-pedal-to-the-metal-dow-en', 'skull-space-cowboys-pink-en', 'santorini-roxley-en', 'jaipur-space-cowboys-en', 'hanabi-rnr-en', 'machi-koro-idw-pandasaurus-en', 'sushi-go-party-gamewright-en', 'ark-nova-capstone-en', 'mysterium-libellud-en', 'tsuro-calliope-2020-en', 'hive-gen42-en', 'coup-indie-game-studios-en-dized', '7-wonders-duel-repos-en', 'splendor-duel-space-cowboys-en', 'codenames-duet-cge-refreshed-en', 'brass-birmingham-roxley-en', 'spirit-island-gtg-en', 'lost-cities-card-game-kosmos-2018-en', 'agricola-revised-edition-lookout-en', '6-nimmt-amigo-2024-en', 'gloomhaven-cephalofair-original-en', 'pandemic-legacy-season-1-zman-en', 'game-of-life-hasbro-e4304-en', 'spades-bicycle-en', 'sorry-hasbro-00390-en', 'hearts-bicycle-en', 'go-fish-bicycle-en', 'euchre-bicycle-en', 'monopoly-junior-hasbro-1990-en', 'cribbage-bicycle-en', 'crazy-eights-bicycle-en', 'canasta-bicycle-en', 'gin-rummy-bicycle-en', 'old-maid-bicycle-en', 'candy-land-winning-moves-2023-en', 'chutes-and-ladders-winning-moves-2023-en', 'trouble-winning-moves-2022-en', 'checkers-acf-official-en', 'parcheesi-winning-moves-2023-en', 'hi-ho-cherry-o-winning-moves-2020-en', 'five-crowns-playmonster-2019-en', 'pass-the-pigs-winning-moves-en', 'connect-4-hasbro-a5640-en', 'jenga-milton-bradley-04793-en', 'phase-10-mattel-ffy05-en', 'skip-bo-mattel-42050-en', 'stratego-milton-bradley-4714-en', 'mancala-parker-brothers-41080-en', 'rummy-bicycle-en', 'upwords-milton-bradley-4312-en', 'catan-junior-second-edition-en', 'sleeping-queens-gamewright-original-en', 'crocodile-dentist-milton-bradley-4153-en', 'scotland-yard-milton-bradley-4500-en', 'mexican-train-cardinal-20-domino-en', 'cootie-milton-bradley-4782-en', 'clue-jr-parker-brothers-1994-en', 'uno-show-em-no-mercy-mattel-hwv18-en', 'dominoes-draw-cardinal-en', 'memory-ravensburger-01035-en', 'left-center-right-bicycle-en', 'yeti-in-my-spaghetti-playmonster-en', '5-second-rule-playmonster-en', 'farkle-playmonster-en', 'snails-pace-race-ravensburger-22052-en', 'utter-nonsense-family-playmonster-en'];
// Reviewed additions for the October 16 queue extension. These are explicit
// sourced rules, not an automatic export of the full catalog.
const OCTOBER_RULES = [
  'chess-fide-laws-2023-en',
  'concordia-rio-grande-en',
  'power-grid-recharged-rio-grande-en',
  'scout-one-more-game-en',
  'battleship-hasbro-en',
  'backgammon-usbgf-basics-standard-en',
  'yahtzee-hasbro-en',
  'guess-who-hasbro-en',
  'operation-hasbro-en',
  'rummikub-original-en',
  'labyrinth-ravensburger-en-2017',
  'point-salad-aeg-en',
  'trekking-national-parks-underdog-en-second-edition',
  'bunny-kingdom-iello-2017-en',
  'quacks-of-quedlinburg-schmidt-en',
  'kingdom-builder-queen-en',
  'small-world-days-of-wonder-en',
  'betrayal-at-house-on-the-hill-avalon-hill-2e-en',
  'decrypto-scorpion-masque-en',
  'sea-salt-paper-bombyx-en',
  'no-thanks-amigo-en',
  'colt-express-ludonaute-2016-en',
  'telestrations-the-op-second-en',
  'just-one-repos-refresh-2025-en',
  'wavelength-cmyk-en',
  'clank-direwolf-en-2016',
  'twilight-imperium-fourth-edition-en',
  'star-realms-white-wizard-en',
];
// Small sourced-rule replenishment after the October 30 queue end. These
// destinations already have reviewed edition-specific answers and sources.
const NOVEMBER_RULES = [
  '7-wonders-architects-repos-en',
  'a-feast-for-odin-feuerland-en',
  'aeons-end-indie-original-en',
  'akropolis-gigamic-en',
  'alhambra-queen-revised-en',
  'android-netrunner-ffg-2012-en',
  'architects-of-the-west-kingdom-garphill-2018-en',
  'bohnanza-rio-grande-en',
  'calico',
  'flamecraft-cardboard-alchemy-en',
  'horrified-ravensburger-it-2021',
  'lost-ruins-of-arnak-cge-en',
  'micromacro-crime-city-spielwiese-en',
  'parks-keymaster-en-v12',
  'photosynthesis-blue-orange-en',
  'star-wars-rebellion-ffg-en',
  'isle-of-cats-city-of-games-en',
  'the-quest-for-el-dorado-ravensburger-en-2023',
  'viticulture-essential-stonemaier-en',
  'zoo-vadis-bitewing-2023-en',
];
// Reviewed November follow-up. Append after the first 168 campaigns so the
// release ledger keeps every published ID and date unchanged.
const NOVEMBER_FOLLOWUP_RULES = [
  '7-wonders-repos-original-en',
  'abandon-all-artichokes-gamewright-en',
  'abyss-bombyx-us-en',
  'acquire-renegade-en',
  'agent-avenue-nerdlab-en',
  'aggravation-winning-moves-2023-en',
  'agricola-zman-original-en',
  'alchemists-cge-en',
  'animal-upon-animal-haba-en',
  'ankh-gods-of-egypt-cmon-en',
  'apples-apples-mattel-en',
  'cahoots-gamewright-en',
  'cryptid-osprey-original-en',
  'arcs-leder-base-en',
  'azul-sintra-next-move-en-2024',
  'baerenpark-lookout-en',
  'bang-dice-game-dv-giochi-en',
  'bang-dv-giochi-en',
  'barrage-cranio-original-en',
  'beacon-patrol-pandasaurus-en',
  'bears-vs-babies-exploding-kittens-2023-en',
  'beyond-the-sun-rio-grande-en',
  'blokus-junior-mattel-t8138-en',
  'bomb-busters-cocktail-games-2024-en',
  'brass-lancashire-roxley-en',
  'castle-combo-asmodee-en-2024',
  'cacao-abacus-base-en',
  'camel-up-eggertspiele-original-en',
  'candy-land-hasbro-g1726-2025-en',
  'canopy-weird-city-en',
  'clue-hasbro-2023-en',
  'crokinole-nca-en',
  'cartographers-thunderworks-en',
  'castles-burgundy-alea-original-en',
  'castles-mad-king-ludwig-bezier-second-en',
  'caverna-cave-farmers-lookout-en',
  'century-spice-road-plan-b-big-box-en',
  'citadels-zman-2016-en',
  'cosmic-encounter-ffg-2018-en',
  'dice-forge-libellud-en',
];
const TOOLS = [
  { id: 'silly-contests', path: '/games/themes/silly-contests/', heading: '42 silly ways to decide who goes first', body: 'Hold your breath, make the best monkey sound, or have the stinkiest feet: real starting rules from published games.', campaign: 'hub_silly_contests' },
  { id: 'finger-chooser', path: '/finger-chooser/', heading: 'Finger chooser: everyone touch the screen', body: 'Each player puts a finger on the phone. A spotlight closes in and picks who goes first. Free, no app needed.', campaign: 'tool_finger_chooser' },
  { id: 'coin-flip', path: '/coin-flip/', heading: 'Flip a coin to see who goes first', body: 'A fair online coin flip for two players or two teams. Free, instant, and works on any phone.', campaign: 'tool_coin_flip' },
  { id: 'random-teams', path: '/random-team-generator/', heading: 'Split game night into random teams', body: 'Type the names, pick the number of teams, and get fair random teams in one tap. Free, no account.', campaign: 'tool_random_teams' },
  { id: 'rock-paper-scissors', path: '/rock-paper-scissors/', heading: 'Rock, paper, scissors for who goes first', body: 'Settle the first turn with a quick round on screen. Simple, fair and fun for kids and adults.', campaign: 'tool_rps' },
  { id: 'ways-to-pick', path: '/ways-to-pick-who-goes-first/', heading: 'Fun ways to pick who goes first', body: 'Playful, fair ways to decide the first turn in any board game, from house rules to quick random draws.', campaign: 'ways_to_pick' },
  { id: 'dice-roller', path: '/dice-roller/', heading: 'Lost the dice? Roll them online', body: 'Roll up to 12 virtual dice, from d4 to d20 and d100, with the total added up. Free and fair on any phone.', campaign: 'tool_dice_roller' },
  { id: 'turn-order', path: '/turn-order-generator/', heading: 'Random turn order for game night', body: 'Type everyone’s name and shuffle them into a fair playing order in one tap. Free, no account.', campaign: 'tool_turn_order' },
  { id: 'random-number', path: '/random-number-generator/', heading: 'Pick a random number, any range', body: 'A fair random number from 1 to 10, 1 to 100 or any range you like. Great for picking a player or seat.', campaign: 'tool_random_number' },
  { id: 'score-keeper', path: '/score-keeper/', heading: 'Lost the score pad? Keep score online', body: 'A free scoreboard for board and card games. Add players, tap to score, and see who is winning.', campaign: 'tool_score_keeper' },
  { id: 'turn-timer', path: '/turn-timer/', heading: 'Lost the sand timer? Use a turn timer', body: 'A free countdown for board and party games, from 30 seconds to 3 minutes. Tap to restart for the next player.', campaign: 'tool_turn_timer' },
  { id: 'random-letter', path: '/random-letter-generator/', heading: 'Random letter generator for Scattergories', body: 'Lost the letter die? Draw a fair random letter, skip the hard ones, and avoid repeats. Free on any phone.', campaign: 'tool_random_letter' },
  { id: 'printable', path:'/printable-game-night/', heading: 'Printable game night kit', body: 'Print free who-goes-first extras and keep them in the game box for your next game night.', campaign: 'printable' },
];

let cache: QueuedPin[] | undefined;
export function pinQueue(): QueuedPin[] {
  if (cache) return cache;
  const bySlug = new Map(getCatalog().map(rule => [rule.slug, rule]));
  const makeGamePin = (slug: string) => {
    const rule = bySlug.get(slug);
    if (!rule) return null;
    const heading = ruleHeading(rule.gameName);
    // Simultaneous play and other ineligible rules need no first-player draw.
    // Keep their sourced answer, without promising a picker for nonexistent ties.
    const canSuggestPicker = rule.pickerSuggestionApplicable !== false && rule.tieBreakApplicable !== false;
    const sourceDescription = `The official ${rule.gameName} rule (${rule.editionLabel}), with its rulebook source${canSuggestPicker ? ' and a fair picker for ties.' : '.'}`;
    return { id: `game-${slug}`, path: `/games/${slug}/`, title: `${heading} Official Starting Player Rule`, heading, body: rule.firstPlayerRule, art: { seed: slug, kicker: 'Official rule', lead: /[.!?…]$/u.test(rule.gameName) ? 'Starting rule for' : 'Who goes first in', title: /[.!?…]$/u.test(rule.gameName) ? rule.gameName : `${rule.gameName}?`, body: rule.firstPlayerRule, cta: canSuggestPicker ? 'Full rule + fair picker' : 'Full rule + source' }, description: clip(`${rule.firstPlayerRule} ${sourceDescription}`, 480), campaign: 'game_rule_pin' };
  };
  const games = GAMES.flatMap(slug => {
    const pin = makeGamePin(slug);
    return pin ? [pin] : [];
  });
  const tools = TOOLS.map(tool => ({ ...tool, id: `tool-${tool.id}`, title: tool.heading, art: { seed: tool.id, kicker: 'Free game night tool', title: tool.heading, body: tool.body, cta: 'Try it free' }, description: tool.body }));
  // One tool after every five games keeps the board varied.
  const ordered: Omit<QueuedPin, 'date'>[] = [];
  games.forEach((pin, index) => { ordered.push(pin); if (index % 5 === 4 && tools.length) ordered.push(tools.shift()!); });
  ordered.push(...tools);
  // Append new campaigns so published GUIDs keep their original release dates.
  ordered.push({ id: 'guide-game-night-checklist', path: '/game-night-checklist/', title: 'Free printable game night checklist', heading: 'Your game-night checklist', body: 'Plan the guests, choose the games, set up the table and get playing. A free checklist to print or use on your phone.', art: { seed: 'game-night-checklist', kicker: 'Free printable checklist', title: 'Your game-night checklist', body: 'Plan, set up, play and pack away. Ten simple checks and free tools for the table.', cta: 'Open the free checklist' }, description: 'A free board game night checklist for hosts, clubs and café tables: guests, games, starting player, teams, scores and packing away. Print it or use it on your phone, with no account or app.', campaign: 'game_night_checklist' });
  ordered.push({ id: 'guide-holiday-game-night', path: '/holiday-game-night/', title: 'Holiday family game night: who goes first?', heading: 'Holiday game night: who goes first?', body: 'The official starting rule for Monopoly, UNO, Clue, Catan and more family classics, each linked to its rulebook.', art: { seed: 'holiday-game-night', kicker: 'Thanksgiving & holiday games', title: 'Holiday game night: who goes first?', body: 'Official starting rules for 30+ family classics, from Monopoly and Clue to UNO and Catan.', cta: 'See every starting rule' }, description: 'Planning a Thanksgiving or holiday family game night? See who goes first in Monopoly, UNO, Clue, Sorry!, Catan, Ticket to Ride and more, from the official rules, plus free picker, team and score tools.', campaign: 'holiday_game_night' });
  const futureScenes: Omit<QueuedPin, 'date'>[] = [];
  for (const { slot, replaces, ...scene } of sceneCampaigns) {
    const pin = { ...scene, heading: scene.art.title.replaceAll('\n', ' '), body: scene.art.body };
    // New batches append by default. Catalog-free builds (including the release
    // fixtures) have no game slots to replace, so keep their tool/scene queue valid.
    if (slot === undefined) { futureScenes.push(pin); continue; }
    if (games.length === 0) { ordered.push(pin); continue; }
    const displaced = ordered[slot];
    if (!displaced || displaced.id !== replaces) throw new Error(`Pinterest scene slot ${slot} no longer matches its reviewed schedule`);
    ordered[slot] = pin;
    ordered.push(displaced);
  }
  const extraGames: Omit<QueuedPin, 'date'>[] = (games.length ? OCTOBER_RULES : []).map(slug => {
    const pin = makeGamePin(slug);
    if (!pin || !bySlug.get(slug)?.sources.length) throw new Error(`Unreviewed Pinterest rule: ${slug}`);
    return pin;
  });
  const [coral, observatory, ...laterScenes] = futureScenes;
  if (!coral || !observatory) throw new Error('Pinterest queue is missing its reviewed October scenes');
  // Spread new scenes among rules, after every old campaign. Existing IDs and
  // dates stay fixed; no scheduled day contains more than five Pins.
  extraGames.splice(5, 0, coral);
  extraGames.splice(20, 0, observatory);
  ordered.push(...extraGames);
  for (const slug of games.length ? [...NOVEMBER_RULES, ...NOVEMBER_FOLLOWUP_RULES] : []) {
    const pin = makeGamePin(slug);
    if (!pin || !bySlug.get(slug)?.sources.length || ordered.some(item => item.id === pin.id)) {
      throw new Error(`Unreviewed or duplicate Pinterest rule: ${slug}`);
    }
    ordered.push(pin);
  }
  // New scene batches use the earliest unused future slots. Earlier IDs and
  // release dates stay stable even when a long rule queue delays these scenes.
  const november11SceneIds = new Set(['scene-orchard-picnic-turn-order', 'scene-pottery-studio-score', 'scene-vineyard-hillside-ideas']);
  const november12SceneIds = new Set(['scene-library-path-ideas', 'scene-lighthouse-path-teams', 'scene-theater-stage-picker']);
  const november13SceneIds = new Set(['scene-bakery-tabletop-checklist', 'scene-clockwork-workshop-timer', 'scene-rooftop-terrace-picker']);
  const november14SceneIds = new Set(['scene-hedge-maze-teams', 'scene-textile-atelier-score', 'scene-treetop-village-turn-order']);
  const november15SceneIds = new Set(['scene-marble-gallery-picker', 'scene-stone-garden-teams', 'scene-mountain-campsite-checklist']);
  const november17SceneIds = new Set(['scene-mossy-watermill-picker', 'scene-rainy-puzzle-nook-score', 'scene-crystal-cavern-turn-order']);
  const november18SceneIds = new Set(['scene-sunflower-boardwalk-picker', 'scene-camper-van-score', 'scene-volcanic-archipelago-turn-order']);
  const november20SceneIds = new Set(['scene-lantern-plaza-teams', 'scene-kitchen-table-checklist', 'scene-tea-garden-picker']);
  const november23SceneIds = new Set(['scene-train-carriage-timer', 'scene-airship-dock-teams', 'scene-ceramic-studio-score']);
  const november24SceneIds = new Set(['scene-houseboat-checklist', 'scene-alpine-cable-turn-order', 'scene-cactus-courtyard-number', 'scene-origami-city-teams']);
  const november26SceneIds = new Set(['scene-castle-bridge-teams', 'scene-lily-pond-picker', 'scene-glassworks-score']);
  const november27SceneIds = new Set(['scene-balloon-meadow-turn-order', 'scene-moon-observatory-number', 'scene-harvest-barn-checklist']);
  const november28SceneIds = new Set(['scene-atlas-room-teams', 'scene-snowglobe-picker', 'scene-coral-display-number']);
  const november29SceneIds = new Set(['scene-neon-mosaic-score', 'scene-kite-garden-turn-order', 'scene-quilt-fort-checklist']);
  const november30SceneIds = new Set(['scene-vinyl-room-score', 'scene-fossil-path-number', 'scene-orchid-archway-picker']);
  const december1SceneIds = new Set(['scene-cinema-room-turn-order', 'scene-cedar-cabin-checklist', 'scene-river-pebble-teams']);
  const december2SceneIds = new Set(['scene-luthier-workbench-score', 'scene-bonsai-tray-picker', 'scene-honeycomb-courtyard-teams']);
  const december3SceneIds = new Set(['scene-postal-room-turn-order', 'scene-spice-market-number', 'scene-shadow-puppet-checklist']);
  const december4SceneIds = new Set(['scene-pendulum-attic-timer', 'scene-paper-parasol-picker']);
  const december5SceneIds = new Set(['scene-herbarium-nook-picker', 'scene-midnight-tea-salon-score', 'scene-acorn-village-teams']);
  const december6SceneIds = new Set(['scene-art-deco-station-order', 'scene-amber-apothecary-number', 'scene-greenhouse-hourglass-timer']);
  const december7SceneIds = new Set(['scene-citrus-platter-picker', 'scene-sea-glass-windowsill-score', 'scene-canyon-mesa-turn-order']);
  const december8SceneIds = new Set(['scene-fern-nursery-picker', 'scene-travel-trunk-score', 'scene-tidal-marsh-teams']);
  const december9SceneIds = new Set(['scene-prism-workshop-number', 'scene-cabin-hamper-checklist', 'scene-bookshop-turn-order']);
  const december10SceneIds = new Set(['scene-woodcut-studio-score', 'scene-winter-birdhouse-picker', 'scene-ceramic-tidepool-number']);
  const december10NewSceneIds = new Set(['scene-copper-lantern-order']);
  const december11SceneIds = new Set(['scene-woven-breakfast-score', 'scene-cork-archipelago-teams', 'scene-pebble-terrarium-picker']);
  const december12SceneIds = new Set(['scene-marigold-amphitheater-picker', 'scene-paper-marbling-score', 'scene-festival-drum-plaza-teams']);
  const december13SceneIds = new Set(['scene-cypress-fountain-picker', 'scene-letterpress-score', 'scene-saffron-terraces-teams', 'scene-agate-circle-number', 'scene-linen-planning-checklist']);
  const december14SceneIds = new Set(['scene-kite-pavilion-order']);
  const december14NewSceneIds = new Set(['scene-lichen-switchback-picker', 'scene-felt-hill-sequence-order', 'scene-game-tin-score', 'scene-picnic-grove-teams']);
  const december15SceneIds = new Set(['scene-sideboard-checklist', 'scene-quilled-spiral-number']);
  const december16NewSceneIds = new Set(['scene-terracotta-stairs-picker', 'scene-paper-canopy-order', 'scene-hearth-quilt-score']);
  const december17SceneIds = new Set(['scene-orchard-islands-teams', 'scene-lacquered-deck-draw', 'scene-river-stone-number']);
  const december18NewSceneIds = new Set(['scene-cloche-conservatory-picker', 'scene-winter-score-table', 'scene-felt-bridge-teams', 'scene-midnight-gallery-order', 'scene-hourglass-bell-timer', 'scene-tide-linen-number']);
  ordered.push(...laterScenes.filter(scene => !november11SceneIds.has(scene.id) && !november12SceneIds.has(scene.id) && !november13SceneIds.has(scene.id) && !november14SceneIds.has(scene.id) && !november15SceneIds.has(scene.id) && !november17SceneIds.has(scene.id) && !november18SceneIds.has(scene.id) && !november20SceneIds.has(scene.id) && !november23SceneIds.has(scene.id) && !november24SceneIds.has(scene.id) && !november26SceneIds.has(scene.id) && !november27SceneIds.has(scene.id) && !november28SceneIds.has(scene.id) && !november29SceneIds.has(scene.id) && !november30SceneIds.has(scene.id) && !december1SceneIds.has(scene.id) && !december2SceneIds.has(scene.id) && !december3SceneIds.has(scene.id) && !december4SceneIds.has(scene.id) && !december5SceneIds.has(scene.id) && !december6SceneIds.has(scene.id) && !december7SceneIds.has(scene.id) && !december8SceneIds.has(scene.id) && !december9SceneIds.has(scene.id) && !december10SceneIds.has(scene.id) && !december10NewSceneIds.has(scene.id) && !december11SceneIds.has(scene.id) && !december12SceneIds.has(scene.id) && !december13SceneIds.has(scene.id) && !december14SceneIds.has(scene.id) && !december14NewSceneIds.has(scene.id) && !december15SceneIds.has(scene.id) && !december16NewSceneIds.has(scene.id) && !december17SceneIds.has(scene.id) && !december18NewSceneIds.has(scene.id)));
  // Two distinct utility cards complete the small November 10 creative batch.
  // They follow the scene majority and preserve every prior queue position.
  ordered.push({ id: 'tool-card-draw-dealer-nov', path: '/card-draw/', title: 'No deck? Draw a card to choose the dealer', heading: 'Draw a card for the deal', body: 'Take turns drawing from a shuffled 52-card deck. Cards do not repeat until you reshuffle.', art: { seed: 'card-draw-dealer-nov', kicker: 'A deck in your browser', title: 'Who deals\nfirst?', body: 'Draw a card each from a shuffled deck.', cta: 'Open the free card draw' }, description: 'Need to choose a dealer without a deck? Draw cards from a shuffled 52-card deck in your browser. Cards do not repeat until you reshuffle. Free, no account needed.', campaign: 'tool_card_draw_dealer' });
  ordered.push({ id: 'tool-score-keeper-save-nov', path: '/score-keeper/', title: 'Keep game-night scores on your phone', heading: 'Keep score on your phone', body: 'Add players and points as you play. Scores stay on this device, even after a refresh.', art: { seed: 'score-keeper-save-nov', kicker: 'Put down the score pad', title: 'Keep every\npoint in view.', body: 'Add players and tap to score.', cta: 'Try the free score keeper' }, description: 'Keep board and card game scores on your phone. Add players and points, see the leader, and keep scores on this device after a refresh. Free, no account needed.', campaign: 'tool_score_keeper_local' });
  // Keep the November 11 batch scene-led, with two distinct practical tools.
  ordered.push(...laterScenes.filter(scene => november11SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-turn-timer-sand-nov', path: '/turn-timer/', title: 'Lost the sand timer? Keep turns moving', heading: 'Keep turns moving', body: 'Set a 30-second to 3-minute turn limit and restart for the next player.', art: { seed: 'turn-timer-sand-nov', kicker: 'A timer for every turn', title: 'No sand timer?\nNo problem.', body: 'Set a limit and restart for the next player.', cta: 'Try the free turn timer' }, description: 'Lost the sand timer for a word, drawing or board game? Pick 30 seconds to 3 minutes, start the free browser timer, and restart it for the next player. No account needed.', campaign: 'tool_turn_timer_sand' });
  ordered.push({ id: 'tool-random-letter-skip-nov', path: '/random-letter-generator/', title: 'Pick a random letter and skip the tricky ones', heading: 'A letter for the next round', body: 'Draw a random letter for word games, skip hard letters and avoid repeats.', art: { seed: 'random-letter-skip-nov', kicker: 'Make word games easy to start', title: 'Pick a letter.\nStart the round.', body: 'Skip tricky letters and avoid repeats.', cta: 'Try the free letter tool' }, description: 'Pick a random letter for Scattergories or another word game. Skip Q, U, V, X, Y and Z if your table wants, and prevent a letter from repeating in the same game. Free browser tool.', campaign: 'tool_random_letter_skip' });
  // November 12 originals follow all earlier IDs and dates. The two cards are
  // practical minority companions to three fully reviewed scene backgrounds.
  ordered.push(...laterScenes.filter(scene => november12SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-numbered-seats-picker-nov', path: '/', title: 'Use numbered seats to choose who starts', heading: 'A fair start without typing names', body: 'Number the seats around the table, set the player count and pick one at random.', art: { seed: 'numbered-seats-picker-nov', kicker: 'No names to enter', title: 'Number seats.\nPick a starter.', body: 'Give each seat a number and draw one fairly.', cta: 'Open the free picker' }, description: 'Need a quick first player without typing names? Number the seats around your table and use the free first-player picker to select one fairly. No app or account needed.', campaign: 'tool_numbered_seats_picker' });
  ordered.push({ id: 'guide-checklist-packup-nov', path: '/game-night-checklist/', title: 'A game-night checklist from setup to pack-up', heading: 'Plan the whole game night', body: 'Use ten simple checks for guests, games, table setup and packing away.', art: { seed: 'checklist-packup-nov', kicker: 'Free hosting checklist', title: 'Plan. Play.\nPack away.', body: 'Ten simple checks from setup to the end.', cta: 'Open the free checklist' }, description: 'A free game-night checklist for guests, games, table setup, the first turn and packing away. Print it or keep it on your phone. No account needed.', campaign: 'game_night_checklist' });
  ordered.push(...laterScenes.filter(scene => november13SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-coin-flip-two-player-nov', path: '/coin-flip/', title: 'Two players? Flip a coin for the first turn', heading: 'A quick two-player start', body: 'Assign heads and tails, then flip a virtual coin to decide who starts.', art: { seed: 'coin-flip-two-player-nov', kicker: 'A fair two-player start', title: 'Heads or tails?\nOne flip decides.', body: 'Assign sides and flip for the first turn.', cta: 'Try the free coin flip' }, description: 'For a two-player game, assign heads and tails before flipping the free virtual coin. Agree whether the winner starts or gets to choose. No account needed.', campaign: 'tool_coin_flip_two_player' });
  ordered.push({ id: 'tool-dice-roller-lost-d20-nov', path: '/dice-roller/', title: 'Lost a d20? Roll virtual dice on your phone', heading: 'A missing die need not stop play', body: 'Roll virtual d4 through d100 dice and see the total immediately.', art: { seed: 'dice-roller-lost-d20-nov', kicker: 'For a missing die', title: 'Lost your d20?\nKeep playing.', body: 'Roll d4 through d100 dice in your browser.', cta: 'Open the free dice roller' }, description: 'A missing die need not stop game night. Roll up to 12 virtual d4, d6, d8, d10, d12, d20 or d100 dice in your browser and see the total. Free, no account needed.', campaign: 'tool_dice_roller_missing_d20' });
  ordered.push(...laterScenes.filter(scene => november14SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-rps-one-phone-nov', path: '/rock-paper-scissors/', title: 'Rock paper scissors on one phone for two players', heading: 'A secret two-player decider', body: 'Pass one phone so both players choose in secret. Reveal together and replay a tie.', art: { seed: 'rps-one-phone-nov', kicker: 'A two-player decider', title: 'Secret picks.\nOne phone.', body: 'Pass the phone and reveal both throws.', cta: 'Play rock paper scissors' }, description: 'Play rock paper scissors with one phone: each player picks in secret, then both throws appear together. A tie means throw again. Free, no account needed.', campaign: 'tool_rps_one_phone' });
  ordered.push({ id: 'tool-random-number-range-nov', path: '/random-number-generator/', title: 'Pick a fair random number in any range', heading: 'A number for your next game', body: 'Choose the low and high whole numbers, then draw a number with equal chance for each result.', art: { seed: 'random-number-range-nov', kicker: 'For a numbered draw', title: 'Pick a number\nin any range.', body: 'Choose both ends and draw fairly.', cta: 'Try the number generator' }, description: 'Need a number for a game, seat or draw? Set the low and high whole numbers and get a fair random result, including both ends of the range. Free, no account needed.', campaign: 'tool_random_number_range' });
  ordered.push(...laterScenes.filter(scene => november15SceneIds.has(scene.id)));
  ordered.push({ id: 'guide-printable-qr-cards-nov', path: '/printable-game-night/', title: 'Print two QR table cards for game night', heading: 'A quick first turn at every table', body: 'Print two cut-out cards with a QR shortcut to the free first-player picker.', art: { seed: 'printable-qr-cards-nov', kicker: 'A free table extra', title: 'Two cards.\nOne easy start.', body: 'Print QR cards for the game table.', cta: 'Get the free table cards' }, description: 'Print a free one-page sheet with two cut-out game-night cards. Each card has a QR shortcut to the first-player picker, so guests can scan to choose who starts. No account needed.', campaign: 'guide_printable_qr_cards' });
  ordered.push({ id: 'guide-sourced-starting-ideas-nov', path: '/ways-to-pick-who-goes-first/', title: 'Borrow starting ideas from real game rulebooks', heading: 'New ways to choose the first turn', body: 'Browse starting-player rules from published game rulebooks, grouped by theme.', art: { seed: 'sourced-starting-ideas-nov', kicker: 'From published rulebooks', title: 'Real rules.\nFresh first turns.', body: 'Browse starting ideas grouped by theme.', cta: 'Browse the starting ideas' }, description: 'Find playful starting-player ideas from published board-game rulebooks, grouped by theme. Each reviewed idea works without that game’s pieces; use the random picker for ties. Free to browse.', campaign: 'guide_sourced_starting_ideas' });
  ordered.push(...laterScenes.filter(scene => november17SceneIds.has(scene.id)));
  ordered.push({ id: 'guide-three-starting-choices-nov', path: '/choose-who-goes-first/', title: 'Three clear ways to choose who starts a board game', heading: 'Choose the kind of first turn', body: 'Check the rulebook, make an equal-chance draw, or agree on a playful question.', art: { seed: 'three-starting-choices-nov', kicker: 'Before the first turn', title: 'Rulebook?\nFair draw?\nFun question?', body: 'See three ways to choose who starts.', cta: 'Compare the three choices' }, description: 'Use the game’s own starting rule when it has one. Otherwise, give everyone an equal-chance draw or agree on a playful house-rule question. The free guide explains when each choice fits and how to settle ties.', campaign: 'guide_three_starting_choices' });
  ordered.push({ id: 'guide-playful-house-rules-nov', path: '/house-rules/', title: 'Playful house-rule questions for who starts', heading: 'Make the first turn playful', body: 'Draw an original house-rule question and let the group decide who fits best. These prompts are not equal-chance draws.', art: { seed: 'playful-house-rules-nov', kicker: 'For a casual game night', title: 'Ask a question.\nPick who starts.', body: 'Playful prompts, not random draws.', cta: 'Browse the house rules' }, description: 'Try an original playful question to choose a starting player. These house rules are separate from official game rules and do not give everyone equal odds; if the table cannot agree, skip the question or use the fair picker for a tie.', campaign: 'guide_playful_house_rules' });
  ordered.push(...laterScenes.filter(scene => november18SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-finger-chooser-group-nov', path: '/finger-chooser/', title: 'Everyone touches the phone. One player starts.', heading: 'A group draw on one phone', body: 'Each player puts a finger on the screen. The spotlight chooses one at random.', art: { seed: 'finger-chooser-group-nov', kicker: 'One phone, one fair pick', title: 'Everyone\njoins the draw.', body: 'Touch the screen to choose one player.', cta: 'Try the finger chooser' }, description: 'Gather around one phone and let each player touch the screen with a finger. A spotlight chooses one starting player at random. Free, no account needed.', campaign: 'tool_finger_chooser_group' });
  ordered.push({ id: 'guide-holiday-family-starters-nov', path: '/holiday-game-night/', title: 'Find first-player rules for family holiday games', heading: 'Start the holiday games fairly', body: 'Browse sourced starting-player rules for more than 30 family games.', art: { seed: 'holiday-family-starters-nov', kicker: 'For holiday game night', title: 'Who starts\nthe classics?', body: 'Find sourced first-player rules for family games.', cta: 'Browse holiday game rules' }, description: 'Planning a family game night? Browse starting-player rules for more than 30 familiar games, each tied to its publisher rulebook, plus free tools for a fair fallback. No account needed.', campaign: 'guide_holiday_family_starters' });
  ordered.push(...laterScenes.filter(scene => november20SceneIds.has(scene.id)));
  ordered.push(...laterScenes.filter(scene => november23SceneIds.has(scene.id)));
  // Complete November 24's three occupied slots, then seed a full November 25.
  // The seven new items make a real future buffer while keeping scenes the majority.
  ordered.push({ id: 'guide-fair-draw-how-it-works-nov', path: '/fairness/', title: 'How a fair first-player draw works', heading: 'Give each player one equal chance', body: 'Enter each player once. The winner is chosen before the animation reveals it.', art: { seed: 'fair-draw-how-it-works-nov', kicker: 'A fair first turn', title: 'One entry.\nOne equal chance.', body: 'See how the picker chooses a starter.', cta: 'See how the draw works' }, description: 'Learn how the free first-player picker gives each listed player one equal chance. The winner is chosen before the reveal animation; repeated winners can happen in independent draws. Casual game-night utility, not a certified prize draw.', campaign: 'guide_fair_draw_how_it_works' });
  ordered.push({ id: 'tool-spinner-reveal-nov', path: '/methods/spinner/', title: 'Spin to reveal who starts the game', heading: 'Let the spinner reveal the first player', body: 'Add players, make a fair draw, then watch the spinner reveal the chosen name.', art: { seed: 'spinner-reveal-nov', kicker: 'A playful reveal', title: 'Spin to reveal\nwho starts.', body: 'The fair pick happens before the spin.', cta: 'Try the free spinner' }, description: 'Add names or numbered seats to the free first-player picker. A fair result is selected first, then the spinner reveals it; the animation does not change the outcome. No account needed.', campaign: 'tool_spinner_reveal' });
  ordered.push(...laterScenes.filter(scene => november24SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-dice-roller-many-dice-nov', path: '/dice-roller/', title: 'Roll up to 12 dice together on your phone', heading: 'Roll the dice your game needs', body: 'Pick up to 12 virtual dice, choose d4 through d100 and see the total.', art: { seed: 'dice-roller-many-dice-nov', kicker: 'The dice are ready', title: 'Roll up to\n12 dice.', body: 'Choose d4 through d100 and see the total.', cta: 'Open the free dice roller' }, description: 'Need more dice for game night? Roll up to 12 virtual dice in one go, choose d4, d6, d8, d10, d12, d20 or d100 and see the total. Free on your phone, no account needed.', campaign: 'tool_dice_roller_many' });
  // Two full future days restore a real buffer after the November 25 queue end.
  // New scene backgrounds are reviewed separately; utility cards test precise hooks.
  ordered.push(...laterScenes.filter(scene => november26SceneIds.has(scene.id)));
  ordered.push({ id: 'method-go-card-reveal-nov', path: '/methods/cards/', title: 'Deal GO cards to choose who starts', heading: 'One GO card chooses the starter', body: 'Deal one card to each player. The GO card reveals who starts.', art: { seed: 'go-card-reveal-nov', kicker: 'A different fair reveal', title: 'Deal a card.\nFind the GO.', body: 'One GO card reveals the first player.', cta: 'Try the free card method' }, description: 'Give every player one card in the free browser method. Exactly one GO card reveals who starts, so everyone has an equal chance. No account needed.', campaign: 'method_go_card_reveal' });
  ordered.push({ id: 'tool-uneven-team-split-nov', path: '/random-team-generator/', title: 'Split seven players into two random teams', heading: 'Seven players can still make teams', body: 'Enter seven names, choose two teams, and get a random four-and-three split.', art: { seed: 'uneven-team-split-nov', kicker: 'For an odd-sized group', title: 'Seven players.\nTwo teams.', body: 'Shuffle into a four-and-three split.', cta: 'Try the free team maker' }, description: 'Have seven players? Enter their names and choose two teams. The random team generator makes teams of four and three. Free on your phone, no account needed.', campaign: 'tool_uneven_team_split' });
  ordered.push(...laterScenes.filter(scene => november27SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-turn-timer-next-player-nov', path: '/turn-timer/', title: 'Restart a short timer for each turn', heading: 'Time each player’s turn', body: 'Choose 30 seconds to 3 minutes, then restart for the next player.', art: { seed: 'turn-timer-next-player-nov', kicker: 'Keep turns moving', title: 'One timer.\nEvery player.', body: 'Pick a limit and restart each turn.', cta: 'Try the free turn timer' }, description: 'Set the free browser turn timer from 30 seconds to 3 minutes. It beeps at the end; restart for the next player. No account needed.', campaign: 'tool_turn_timer_next_player' });
  ordered.push({ id: 'tool-coin-flip-tally-nov', path: '/coin-flip/', title: 'Keep a running tally of coin flips', heading: 'A coin flip with a tally', body: 'Choose heads or tails, flip, and see a tally until you refresh.', art: { seed: 'coin-flip-tally-nov', kicker: 'For a quick decision', title: 'Flip a coin.\nSee the tally.', body: 'Track flips during this visit.', cta: 'Try the free coin flip' }, description: 'Call heads or tails before each free browser coin flip. A running tally shows completed flips during this visit and clears when the page refreshes. No account needed.', campaign: 'tool_coin_flip_tally' });
  // November 25 replenishment: six original reviewed scenes and four distinct
  // utility hooks fill two new future days without changing prior queue slots.
  ordered.push(...laterScenes.filter(scene => november28SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-low-card-dealer-nov', path: '/card-draw/', title: 'Draw a low card to choose the first dealer', heading: 'A low-card dealer draw', body: 'Agree on low card first, then let each player draw once from the shuffled deck.', art: { seed: 'low-card-dealer-nov', kicker: 'A shared deck on your phone', title: 'Low card\ndeals first.', body: 'Agree on the rule and draw once each.', cta: 'Open the free card draw' }, description: 'Cribbage and Euchre use a low-card draw to choose the first dealer. Agree on your game’s rule before drawing; pass the phone and draw one card per player from a shuffled 52-card deck. No repeats until reshuffle.', campaign: 'tool_low_card_dealer' });
  ordered.push({ id: 'tool-three-random-teams-nov', path: '/random-team-generator/', title: 'Make three random teams for game night', heading: 'Three teams without choosing sides', body: 'Enter everyone’s name once, choose three teams, and shuffle into balanced groups.', art: { seed: 'three-random-teams-nov', kicker: 'For a bigger group', title: 'Three teams.\nOne shuffle.', body: 'Split names into balanced random groups.', cta: 'Try the free team maker' }, description: 'Need three groups for a party game or trivia round? Enter names, choose three teams and shuffle. Team sizes differ by no more than one player. Free in your browser, no account needed.', campaign: 'tool_three_random_teams' });
  ordered.push(...laterScenes.filter(scene => november29SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-fifty-player-picker-nov', path: '/', title: 'Choose one starter from a large group', heading: 'One fair starter from the whole group', body: 'Add up to 50 names or numbered seats and draw one first player at random.', art: { seed: 'fifty-player-picker-nov', kicker: 'For the whole gathering', title: 'One starter.\nUp to 50 players.', body: 'Give every listed player an equal chance.', cta: 'Try the free player picker' }, description: 'Big group at one table? Add 2–50 player names or numbered seats to the free first-player picker, then draw one starter at random. Each listed player has one equal chance. No account needed.', campaign: 'tool_fifty_player_picker' });
  ordered.push({ id: 'guide-rulebook-random-fallback-nov', path: '/choose-who-goes-first/', title: 'When the rulebook says choose at random', heading: 'A fair draw for an open starting rule', body: 'Check the game’s starting rule, then make an equal-chance draw when it leaves the choice open.', art: { seed: 'rulebook-random-fallback-nov', kicker: 'Before the first turn', title: 'Rule says\n“at random”?', body: 'Give everyone one equal chance.', cta: 'See the fair-start guide' }, description: 'When a game rulebook tells your group to choose the first player at random, give each participant one equal-chance entry. This free guide explains the rulebook-first approach and when a playful house rule is different.', campaign: 'guide_rulebook_random_fallback' });
  // November 26 replenishment appends two reviewed future days. The scene
  // majority tests new compositions while four cards address specific tasks.
  ordered.push(...laterScenes.filter(scene => november30SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-card-draw-no-repeat-nov', path: '/card-draw/', title: 'Draw cards without repeats on one phone', heading: 'Pass the deck, draw once each', body: 'Each draw comes from the same shuffled 52-card deck until you reshuffle.', art: { seed: 'card-draw-no-repeat-nov', kicker: 'A shared virtual deck', title: 'Draw a card.\nPass the phone.', body: 'No repeats until you reshuffle.', cta: 'Try the free card draw' }, description: 'Need a shared deck for a quick game-night decision? Pass one phone and draw from the same shuffled 52-card deck. Cards do not repeat until you reshuffle. Free, no account needed.', campaign: 'tool_card_draw_no_repeat' });
  ordered.push({ id: 'tool-four-balanced-teams-nov', path: '/random-team-generator/', title: 'Make four balanced random teams', heading: 'Four teams from one name list', body: 'Enter names once, choose four teams and shuffle; sizes differ by at most one.', art: { seed: 'four-balanced-teams-nov', kicker: 'For a larger gathering', title: 'Four teams.\nOne shuffle.', body: 'Split the whole list into balanced groups.', cta: 'Try the free team maker' }, description: 'Running four tables or a team game? Enter player names, choose four teams and shuffle into balanced random groups. Team sizes differ by no more than one. Free in your browser.', campaign: 'tool_four_balanced_teams' });
  ordered.push(...laterScenes.filter(scene => december1SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-one-minute-turn-limit-nov', path: '/turn-timer/', title: 'Give every player a one-minute turn', heading: 'One minute for every turn', body: 'Set a 60-second turn limit, then restart the browser timer for the next player.', art: { seed: 'one-minute-turn-limit-nov', kicker: 'A shared pace for the table', title: 'One minute\nper turn.', body: 'Set the limit and restart each turn.', cta: 'Try the free turn timer' }, description: 'Want a shared pace for a fast round? Set the free browser turn timer to 60 seconds and restart for each player. Agree on the limit with your group before play. No account needed.', campaign: 'tool_one_minute_turn_limit' });
  ordered.push({ id: 'guide-holiday-setup-checklist-nov', path: '/game-night-checklist/', title: 'Plan a holiday game night in ten checks', heading: 'Keep holiday hosting simple', body: 'Work through ten checks for guests, games, setup and pack-up.', art: { seed: 'holiday-setup-checklist-nov', kicker: 'For a gathering at home', title: 'Guests. Games.\nReady to play.', body: 'Ten simple checks for the whole night.', cta: 'Open the free checklist' }, description: 'Hosting friends or family for games? Use this free ten-step checklist to plan guests, choose games, prepare the table and pack up. Print it or use it on your phone; no account needed.', campaign: 'guide_holiday_setup_checklist' });
  // November 27 replenishment: eight reviewed scenes and seven practical cards
  // fill the first unused future slots without changing earlier IDs or dates.
  ordered.push(...laterScenes.filter(scene => december2SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-d100-percentile-dec', path: '/dice-roller/', title: 'Roll a d100 for a percentile result', heading: 'A d100 roll on your phone', body: 'Choose a d100 and roll a whole number from 1 to 100.', art: { seed: 'tool-d100-percentile-dec', kicker: 'For percentile rolls', title: 'Need a d100?\nRoll here.', body: 'Get a result from 1 to 100.', cta: 'Open the free dice roller' }, description: 'Need a percentile roll without a physical d100? Choose a single d100 in the free browser dice roller and see a result from 1 through 100. No account needed.', campaign: 'tool_d100_percentile' });
  ordered.push({ id: 'tool-letter-no-repeat-dec', path: '/random-letter-generator/', title: 'Draw a new letter without repeating the last round', heading: 'A fresh letter for every round', body: 'Draw from remaining letters and avoid repeats in the same game.', art: { seed: 'tool-letter-no-repeat-dec', kicker: 'For word-game rounds', title: 'New round.\nNew letter.', body: 'Avoid repeat letters in one game.', cta: 'Try the free letter tool' }, description: 'Use the free random letter generator for a word game and turn on no-repeat draws. Each remaining letter has an equal chance; reset to start a new game. No app or account needed.', campaign: 'tool_letter_no_repeat' });
  ordered.push(...laterScenes.filter(scene => december3SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-score-subtract-dec', path: '/score-keeper/', title: 'Correct a game score with one tap', heading: 'Fix a score without erasing the round', body: 'Use plus or minus to adjust each player\'s points as you play.', art: { seed: 'tool-score-subtract-dec', kicker: 'For every score correction', title: 'Missed a point?\nTap to fix it.', body: 'Add or subtract points as you play.', cta: 'Try the free score keeper' }, description: 'Track board or card game points on one phone. Choose the points per tap and use plus or minus to correct a player\'s score. Scores stay on this device after a refresh. No account needed.', campaign: 'tool_score_subtract' });
  ordered.push({ id: 'tool-high-card-dealer-dec', path: '/card-draw/', title: 'Agree on high card to choose the first dealer', heading: 'A high-card draw for the deal', body: 'Agree on the rule, then take one card each from the shared deck.', art: { seed: 'tool-high-card-dealer-dec', kicker: 'A quick dealer draw', title: 'High card\ndeals first.', body: 'Agree, draw once each, compare cards.', cta: 'Open the free card draw' }, description: 'For a casual dealer choice, agree before drawing that high card deals first. Pass one phone and draw one card per player from the shuffled 52-card deck without repeats until reshuffle. Free, no account needed.', campaign: 'tool_high_card_dealer' });
  ordered.push(...laterScenes.filter(scene => december4SceneIds.has(scene.id)));
  ordered.push({ id: 'guide-coin-independent-dec', path: '/coin-flip/', title: 'Why a streak of heads does not change the next flip', heading: 'The next coin flip is still fifty-fifty', body: 'Each virtual flip is independent, even after several heads in a row.', art: { seed: 'guide-coin-independent-dec', kicker: 'A fair heads-or-tails draw', title: 'Heads again?\nIt can happen.', body: 'A streak does not change the next flip.', cta: 'Try the free coin flip' }, description: 'Several heads in a row can happen by chance. Each virtual coin flip is independent with an equal chance of heads or tails; the running tally shows this visit\'s results. Free, no account needed.', campaign: 'guide_coin_independent' });
  ordered.push({ id: 'tool-finger-full-order-dec', path: '/finger-chooser/', title: 'Choose a full turn order with fingers on one screen', heading: 'A turn order from everyone\'s touch', body: 'Each player touches the screen; full turn order numbers every finger.', art: { seed: 'tool-finger-full-order-dec', kicker: 'One screen, every player', title: 'Touch to set\nthe turn order.', body: 'Choose full order and number every finger.', cta: 'Try the finger chooser' }, description: 'Put one phone or tablet in the middle of the table and have each player touch the screen. Switch the free finger chooser to Full turn order to number every finger. Touch limits vary by device; no account needed.', campaign: 'tool_finger_full_order' });
  ordered.push({ id: 'tool-three-minute-turn-dec', path: '/turn-timer/', title: 'Give drawing turns a three-minute limit', heading: 'A three-minute round timer', body: 'Set a three-minute turn limit and restart for the next player.', art: { seed: 'tool-three-minute-turn-dec', kicker: 'For drawing or word games', title: 'Three minutes.\nYour turn.', body: 'Set the limit and restart each round.', cta: 'Try the free turn timer' }, description: 'Agree on a three-minute limit for a drawing or word-game round. Set the free browser turn timer, let it beep at the end, then restart for the next player. No account needed.', campaign: 'tool_three_minute_turn' });
  // Six original scenes and four specific tool hooks fill December 5–6 only.
  ordered.push(...laterScenes.filter(scene => december5SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-three-pairs-dec', path: '/random-team-generator/', title: 'Turn six players into three random pairs', heading: 'Three pairs for game night', body: 'Enter six names, choose three teams and shuffle everyone into pairs.', art: { seed: 'three-pairs-dec', kicker: 'For a six-player table', title: 'Six players.\nThree pairs.', body: 'Shuffle everyone into teams of two.', cta: 'Try the free team maker' }, description: 'Have six players and need three pairs? Enter all six names, choose three teams, and let the free random team generator shuffle everyone into teams of two. No account needed.', campaign: 'tool_three_pairs' });
  ordered.push({ id: 'tool-two-dice-total-dec', path: '/dice-roller/', title: 'Roll two virtual d6 and see the total', heading: 'Two dice on one phone', body: 'Select two d6, roll them together and see the total instantly.', art: { seed: 'two-dice-total-dec', kicker: 'For a missing pair of dice', title: 'Roll two dice.\nSee the total.', body: 'Choose two d6 and roll together.', cta: 'Open the free dice roller' }, description: 'Need a pair of six-sided dice? Select two d6 in the free browser dice roller, roll them together and read the total. No account needed.', campaign: 'tool_two_dice_total' });
  ordered.push(...laterScenes.filter(scene => december6SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-team-score-dec', path: '/score-keeper/', title: 'Keep score for two game-night teams', heading: 'One scoreboard for both teams', body: 'Add each team as a player, then update the points after every round.', art: { seed: 'team-score-dec', kicker: 'For team games', title: 'Two teams.\nOne scoreboard.', body: 'Name each side and update the score.', cta: 'Try the free score keeper' }, description: 'Playing as teams? Add each team name as a player in the free browser score keeper, then update points after every round. Scores stay on this device; no account needed.', campaign: 'tool_team_score' });
  ordered.push({ id: 'tool-rps-tie-rematch-dec', path: '/rock-paper-scissors/', title: 'A rock-paper-scissors tie? Reveal and play again', heading: 'Settle a tied first turn', body: 'Choose in secret on one phone, reveal both throws and replay a tie.', art: { seed: 'rps-tie-rematch-dec', kicker: 'For a two-player start', title: 'Tie?\nPlay again.', body: 'Secret picks, one reveal, quick rematch.', cta: 'Play rock paper scissors' }, description: 'Use one phone for a secret rock-paper-scissors match. Both throws reveal together; if they tie, play another round to decide who starts. Free, no account needed.', campaign: 'tool_rps_tie_rematch' });
  // Three reviewed scenes and two distinct utility hooks restore a future day.
  ordered.push(...laterScenes.filter(scene => december7SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-scenario-number-dec', path: '/random-number-generator/', title: 'Choose tonight\'s game scenario by number', heading: 'Let a number choose the scenario', body: 'Number the scenarios, set the range and draw one for tonight.', art: { seed: 'scenario-number-dec', kicker: 'For games with many setups', title: 'Which scenario\ntonight?', body: 'Number the options and draw one.', cta: 'Try the number generator' }, description: 'Cannot agree on a scenario or expansion variant? Number the available options, set that whole-number range in the free random number generator and draw one. Every number in the range has an equal chance; no account needed.', campaign: 'tool_scenario_number' });
  ordered.push({ id: 'tool-copy-random-teams-dec', path: '/random-team-generator/', title: 'Copy your random game-night teams to share', heading: 'Shuffle teams, then copy the list', body: 'Enter names, make balanced teams and copy the result to share.', art: { seed: 'copy-random-teams-dec', kicker: 'Keep the team list handy', title: 'Teams ready.\nCopy the list.', body: 'Shuffle names and share the result.', cta: 'Try the free team maker' }, description: 'Make balanced random teams from your player list, then use Copy teams to paste the result into your group chat. Team sizes differ by at most one, and entered names stay in your browser. Free, no account needed.', campaign: 'tool_copy_random_teams' });
  // Six original scenes form the majority of two reviewed December days.
  ordered.push(...laterScenes.filter(scene => december8SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-auction-order-dec', path: '/turn-order-generator/', title: 'Shuffle an auction order for game night', heading: 'Give every bidder a place', body: 'Enter names and shuffle one full order for an auction or draft.', art: { seed: 'auction-order-dec', kicker: 'For a full playing order', title: 'Who bids\nfirst?', body: 'Shuffle every name into one order.', cta: 'Try the turn-order tool' }, description: 'Need a fair order for an auction or draft? Enter all the players and shuffle one complete order with the free browser tool. Keep the result on screen or write it down. No account needed.', campaign: 'tool_auction_order' });
  ordered.push({ id: 'tool-card-drawn-list-dec', path: '/card-draw/', title: 'Keep every drawn card visible in order', heading: 'A card draw everyone can follow', body: 'Pass one phone and draw from a shuffled 52-card deck. The drawn list keeps each card in order.', art: { seed: 'card-drawn-list-dec', kicker: 'No deck to pass around', title: 'Draw a card.\nSee every draw.', body: 'Keep the drawn list visible in order.', cta: 'Open the free card draw' }, description: 'Use one phone for an open card draw. Pass it around so each player draws once from a shuffled 52-card deck; the visible drawn list keeps every card in order without repeats until reshuffle. Free, no account needed.', campaign: 'tool_card_drawn_list' });
  ordered.push(...laterScenes.filter(scene => december9SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-random-team-captains-dec', path: '/random-team-generator/', title: 'Shuffle teams, then name a first-round captain', heading: 'A captain for each random team', body: 'Shuffle the player list into teams. Let the first listed name on each team lead round one.', art: { seed: 'random-team-captains-dec', kicker: 'For a first-round clue giver', title: 'Teams ready.\nCaptains next.', body: 'Use the first name listed on each team.', cta: 'Try the free team maker' }, description: 'Make balanced random teams for a party game, then use the first listed name in each team as captain or clue-giver for the first round. The browser tool shuffles names; agree on roles with your group. Free, no account needed.', campaign: 'tool_random_team_captains' });
  ordered.push({ id: 'tool-turn-timer-beep-dec', path: '/turn-timer/', title: 'A turn timer that beeps when time runs out', heading: 'Hear when a turn ends', body: 'Choose 30 seconds to three minutes, start the timer and hear a beep when time is up.', art: { seed: 'turn-timer-beep-dec', kicker: 'For the next player', title: 'Time is up.\nPass the turn.', body: 'A beep marks the end of each turn.', cta: 'Try the free turn timer' }, description: 'Keep a board, word or drawing game moving with a free browser countdown. Pick 30 seconds to three minutes; the timer beeps and shows Time! at zero. Restart for the next player. No account needed.', campaign: 'tool_turn_timer_beep' });
  ordered.push(...laterScenes.filter(scene => december10SceneIds.has(scene.id)));
  // Replenish the first unused slots without moving the three reviewed Dec 10 Pins.
  ordered.push(...laterScenes.filter(scene => december10NewSceneIds.has(scene.id)));
  ordered.push({ id: 'tool-missing-d4-dec', path: '/dice-roller/', title: 'Missing a four-sided die? Roll a d4 online', heading: 'A d4 when the die is missing', body: 'Choose a four-sided die and roll it in the free browser tool.', art: { seed: 'missing-d4-dec', kicker: 'For the next game round', title: 'Missing a d4?\nRoll online.', body: 'Pick four sides and roll one die.', cta: 'Try the free dice roller' }, description: 'Need a four-sided die for a game? Choose d4 in the free browser dice roller, select one die and roll. The result and total appear on screen. No account needed.', campaign: 'tool_missing_d4' });
  ordered.push(...laterScenes.filter(scene => december11SceneIds.has(scene.id)));
  ordered.push({ id: 'guide-packup-pieces-dec', path: '/game-night-checklist/', title: 'A game-night checklist that remembers pack-up', heading: 'Pack every piece back in its box', body: 'The free checklist covers guests, games, setup, play and returning pieces to the right boxes.', art: { seed: 'packup-pieces-dec', kicker: 'The last game-night step', title: 'Pack up\nthe pieces.', body: 'Keep the last check on your list.', cta: 'Open the free checklist' }, description: 'Use the free game-night checklist from planning through pack-up. Its final section reminds you to return pieces to the right bags and boxes. Print it or use it on your phone. No account needed.', campaign: 'guide_packup_pieces' });
  ordered.push({ id: 'tool-reshuffle-deck-dec', path: '/card-draw/', title: 'Start a fresh 52-card deck for the next round', heading: 'Reshuffle a fresh deck', body: 'Draw without repeats, then shuffle a new 52-card deck for another round.', art: { seed: 'reshuffle-deck-dec', kicker: 'For another card draw', title: 'Fresh round.\nFresh deck.', body: 'Reshuffle all 52 cards to start again.', cta: 'Open the free card draw' }, description: 'Draw cards from one shuffled 52-card deck without repeats. When the round is done, tap Shuffle a new deck to start again with all 52 cards. Free, no account needed.', campaign: 'tool_reshuffle_deck' });
  // Five new reviewed concepts occupy the first unused future UTC date.
  ordered.push(...laterScenes.filter(scene => december12SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-next-host-draw-dec', path: '/', title: 'Draw who hosts the next game night', heading: 'Let the next host be a fair draw', body: 'Enter willing hosts once each and draw one name at random.', art: { seed: 'next-host-draw-dec', kicker: 'For the next gathering', title: 'Who hosts\nnext time?', body: 'Draw one name from willing hosts.', cta: 'Try the free player picker' }, description: 'Planning another game night? Ask who is willing to host, enter each name once, and use the free random picker to draw one person with equal chance. No account needed.', campaign: 'tool_next_host_draw' });
  ordered.push({ id: 'guide-print-table-checklist-dec', path: '/game-night-checklist/', title: 'Print one game-night checklist for the table', heading: 'A paper plan for game night', body: 'Print the ten-step checklist and keep it beside the game.', art: { seed: 'print-table-checklist-dec', kicker: 'One page for the table', title: 'Print a\nsimple plan.', body: 'Ten checks from guests to pack-up.', cta: 'Open the free checklist' }, description: 'Print the free ten-step game-night checklist for guests, games, table setup, starting player, scores and pack-up. Keep it beside the game or work through it on your phone. No account needed.', campaign: 'guide_print_table_checklist' });
  // Six reviewed original scenes extend the buffer beyond today's five released entries.
  ordered.push(...laterScenes.filter(scene => december13SceneIds.has(scene.id)));
  ordered.push(...laterScenes.filter(scene => december14SceneIds.has(scene.id)));
  // December 8 replenishment fills the first unused future slots. New scene
  // compositions remain the majority; these four method/guide cards are distinct.
  ordered.push(...laterScenes.filter(scene => december14NewSceneIds.has(scene.id)));
  ordered.push(...laterScenes.filter(scene => december15SceneIds.has(scene.id)));
  ordered.push({ id: 'method-towers-reveal-dec', path: '/methods/towers/', title: 'Last tower standing reveals who starts', heading: 'One tower remains', body: 'Add your players. One of their towers stays standing to reveal the first turn.', art: { seed: 'towers-reveal-dec', kicker: 'A playful first turn', title: 'Last tower\nstanding wins.', body: 'Add players and watch the fair reveal.', cta: 'Try the towers reveal' }, description: 'Give each player a tower in the free browser picker. The chosen first player’s tower stays standing as the others fall; the draw is equal-chance before the animation. Best for 2–12 players. No account needed.', campaign: 'method_towers_reveal' });
  ordered.push({ id: 'method-shortest-match-dec', path: '/methods/straws/', title: 'Shortest match chooses the first player', heading: 'Draw the shortest match', body: 'Each player gets a match on screen; the shortest is revealed as the first turn.', art: { seed: 'shortest-match-dec', kicker: 'A classic first-turn reveal', title: 'Shortest match\nstarts the game.', body: 'Watch the covers slide away.', cta: 'Try the match reveal' }, description: 'Enter players in the free first-player picker and use Shortest Match. Each player gets an on-screen match; the covers slide away and the shortest reveals the chosen starter. The equal-chance draw happens before the animation. No account needed.', campaign: 'method_shortest_match' });
  ordered.push({ id: 'method-shell-pearl-dec', path: '/methods/shells/', title: 'A pearl under one shell reveals who starts', heading: 'Lift the shells for the first turn', body: 'One shell reveals a pearl for the chosen starting player.', art: { seed: 'shell-pearl-dec', kicker: 'A little suspense', title: 'One shell\nhides the pearl.', body: 'Reveal the first player fairly.', cta: 'Try the shell reveal' }, description: 'Add players to the free Shell Game reveal. Each gets a shell; one lifts to reveal a pearl for the chosen starter. The picker makes an equal-chance draw before the animation. No account needed.', campaign: 'method_shell_pearl' });
  ordered.push({ id: 'guide-fair-repeat-dec', path: '/fairness/', title: 'Can the same player win two fair draws?', heading: 'Fair draws can repeat', body: 'Each new pick is independent. A repeat winner does not mean the draw was rigged.', art: { seed: 'fair-repeat-dec', kicker: 'How the picker works', title: 'Same winner\ntwice?', body: 'Each fair draw starts fresh.', cta: 'See how the draw works' }, description: 'The same person can win two independent first-player draws in a row. Our fair picker gives each listed entry an equal chance each time and does not quietly remove the previous winner. Read how the draw works. Casual game-night utility, not a certified prize draw.', campaign: 'guide_fair_repeat' });
  // December 9 reviewed replenishment fills the four unused December 16 slots,
  // five December 17 slots and the first December 18 slot. Older IDs stay fixed.
  ordered.push(...laterScenes.filter(scene => december16NewSceneIds.has(scene.id)));
  ordered.push({ id: 'tool-two-minute-turn-dec', path: '/turn-timer/', title: 'Set a two-minute limit for each turn', heading: 'A shared two-minute turn', body: 'Set a two-minute timer, then restart it for the next player.', art: { seed: 'two-minute-turn-dec', kicker: 'Keep the table moving', title: 'Two minutes\nper turn.', body: 'Set the limit and restart each turn.', cta: 'Try the free turn timer' }, description: 'Agree on a two-minute turn limit before play. Set the free browser timer and restart it for each player. The timer signals when time is up. No account needed.', campaign: 'tool_two_minute_turn' });
  ordered.push(...laterScenes.filter(scene => december17SceneIds.has(scene.id)));
  ordered.push({ id: 'tool-three-d6-total-dec', path: '/dice-roller/', title: 'Roll three d6 and see the total', heading: 'Three dice in one roll', body: 'Choose three six-sided dice and see each result plus the total.', art: { seed: 'three-d6-total-dec', kicker: 'For the next game-night roll', title: 'Roll three dice\ntogether.', body: 'See each result and the total.', cta: 'Open the free dice roller' }, description: 'Need three six-sided dice? Choose three d6 in the free browser dice roller, roll once, and see each result and the total. No account needed.', campaign: 'tool_three_d6_total' });
  ordered.push({ id: 'guide-call-coin-side-dec', path: '/coin-flip/', title: 'Call heads or tails before the coin flip', heading: 'Make a quick choice with a coin', body: 'Call a side first. Then flip and see the result and running tally.', art: { seed: 'call-coin-side-dec', kicker: 'A quick table decision', title: 'Call a side.\nFlip the coin.', body: 'Heads or tails has an equal chance.', cta: 'Try the free coin flip' }, description: 'For a quick game-night decision, agree what heads and tails mean before flipping. The free browser coin flip gives each side an equal chance and shows a tally for this visit. No account needed.', campaign: 'guide_call_coin_side' });
  ordered.push({ id: 'tool-letter-relay-dec', path: '/random-letter-generator/', title: 'Pick a fresh letter for each word-game round', heading: 'A new letter for the next round', body: 'Turn on no-repeat letters so each round gets a fresh draw.', art: { seed: 'letter-relay-dec', kicker: 'Keep word games fresh', title: 'New round.\nFresh letter.', body: 'Avoid a repeat in the same game.', cta: 'Try the free letter tool' }, description: 'For a series of word-game rounds, turn on no-repeat letters in the free browser generator. Draw from the remaining letters, then reset for a new game. No account needed.', campaign: 'tool_letter_relay' });
  // Six original scenes and four distinct practical cards extend the dated queue.
  ordered.push(...laterScenes.filter(scene => december18NewSceneIds.has(scene.id)));
  ordered.push({ id: 'tool-numbered-seat-spinner-dec', path: '/methods/spinner/', title: 'Use a spinner to draw a numbered seat', heading: 'A numbered seat can start', body: 'Add each numbered seat once and reveal the fair draw with a spinner.', art: { seed: 'numbered-seat-spinner-dec', kicker: 'No names needed', title: 'Numbered seats.\nOne fair start.', body: 'Add every seat once, then spin.', cta: 'Try the free spinner' }, description: 'At a table with numbered seats, add each seat once to the free first-player picker. Reveal the equal-chance draw with the spinner. The animation does not change the selected result; no account needed.', campaign: 'tool_numbered_seat_spinner' });
  ordered.push({ id: 'guide-check-player-count-dec', path: '/game-night-checklist/', title: 'Check the player count before game night', heading: 'A game that fits your group', body: 'Check the player count and play time on the box, then choose a short backup.', art: { seed: 'check-player-count-dec', kicker: 'Before guests arrive', title: 'Will the game\nfit the group?', body: 'Check player count and keep a backup.', cta: 'Open the free checklist' }, description: 'Before game night, check the player count and play time on your game box, and choose a short backup. The free game-night checklist keeps that hosting step and the rest of setup in one place.', campaign: 'guide_check_player_count' });
  ordered.push({ id: 'guide-print-table-qr-dec', path: '/printable-game-night/', title: 'Print two QR table cards for the first-player picker', heading: 'A picker shortcut for the table', body: 'Print two cut-out cards and set one beside the games for guests to scan.', art: { seed: 'print-table-qr-dec', kicker: 'A one-page printable', title: 'A picker link\nfor the table.', body: 'Print two cards and set one by the games.', cta: 'Get the free table cards' }, description: 'Print a one-page sheet with two cut-out QR table cards. Put one beside the games so guests can open the free first-player picker without installing an app or making an account. Test the code before guests arrive.', campaign: 'guide_print_table_qr' });
  ordered.push({ id: 'tool-finger-quick-start-dec', path: '/finger-chooser/', title: 'Let each player touch one screen to choose a starter', heading: 'A quick touch draw for the table', body: 'Each player puts one finger on the screen; after two steady seconds, one is chosen.', art: { seed: 'finger-quick-start-dec', kicker: 'For a small group', title: 'One finger each.\nOne starter.', body: 'Hold steady for a fair touch draw.', cta: 'Try the finger chooser' }, description: 'Place one phone or tablet in the middle of a small group. Each player touches once; after two steady seconds the free finger chooser draws one starter at random. Touch limits vary by device, so use the name picker for a larger group.', campaign: 'tool_finger_quick_start' });
  const november24FillIds = new Set(['guide-fair-draw-how-it-works-nov', 'tool-spinner-reveal-nov']);
  const november25FillIds = new Set([...november24SceneIds, 'tool-dice-roller-many-dice-nov']);
  const november26FillIds = new Set([...november26SceneIds, 'method-go-card-reveal-nov', 'tool-uneven-team-split-nov']);
  const november27FillIds = new Set([...november27SceneIds, 'tool-turn-timer-next-player-nov', 'tool-coin-flip-tally-nov']);
  const november28FillIds = new Set([...november28SceneIds, 'tool-low-card-dealer-nov', 'tool-three-random-teams-nov']);
  const november29FillIds = new Set([...november29SceneIds, 'tool-fifty-player-picker-nov', 'guide-rulebook-random-fallback-nov']);
  const november30FillIds = new Set([...november30SceneIds, 'tool-card-draw-no-repeat-nov', 'tool-four-balanced-teams-nov']);
  const december1FillIds = new Set([...december1SceneIds, 'tool-one-minute-turn-limit-nov', 'guide-holiday-setup-checklist-nov']);
  const december2FillIds = new Set([...december2SceneIds, 'tool-d100-percentile-dec', 'tool-letter-no-repeat-dec']);
  const december3FillIds = new Set([...december3SceneIds, 'tool-score-subtract-dec', 'tool-high-card-dealer-dec']);
  const december4FillIds = new Set([...december4SceneIds, 'guide-coin-independent-dec', 'tool-finger-full-order-dec', 'tool-three-minute-turn-dec']);
  const december5FillIds = new Set([...december5SceneIds, 'tool-three-pairs-dec', 'tool-two-dice-total-dec']);
  const december6FillIds = new Set([...december6SceneIds, 'tool-team-score-dec', 'tool-rps-tie-rematch-dec']);
  const december7FillIds = new Set([...december7SceneIds, 'tool-scenario-number-dec', 'tool-copy-random-teams-dec']);
  const december8FillIds = new Set([...december8SceneIds, 'tool-auction-order-dec', 'tool-card-drawn-list-dec']);
  const december9FillIds = new Set([...december9SceneIds, 'tool-random-team-captains-dec', 'tool-turn-timer-beep-dec']);
  const december10NewIds = new Set([...december10NewSceneIds, 'tool-missing-d4-dec']);
  const december11FillIds = new Set([...december11SceneIds, 'guide-packup-pieces-dec', 'tool-reshuffle-deck-dec']);
  const december12FillIds = new Set([...december12SceneIds, 'tool-next-host-draw-dec', 'guide-print-table-checklist-dec']);
  const december13FillIds = december13SceneIds;
  const december14FillIds = new Set([...december14SceneIds, ...december14NewSceneIds]);
  const december15FillIds = new Set([...december15SceneIds, 'method-towers-reveal-dec', 'method-shortest-match-dec', 'method-shell-pearl-dec']);
  const december16FillIds = new Set(['guide-fair-repeat-dec', ...december16NewSceneIds, 'tool-two-minute-turn-dec']);
  const december17FillIds = new Set([...december17SceneIds, 'tool-three-d6-total-dec', 'guide-call-coin-side-dec']);
  const december18FillIds = new Set(['tool-letter-relay-dec']);
  const december18ExtraIds = new Set(['scene-cloche-conservatory-picker', 'scene-winter-score-table', 'scene-felt-bridge-teams', 'scene-midnight-gallery-order']);
  const december19FillIds = new Set(['scene-hourglass-bell-timer', 'scene-tide-linen-number', 'tool-numbered-seat-spinner-dec', 'guide-check-player-count-dec', 'guide-print-table-qr-dec']);
  const december20FillIds = new Set(['tool-finger-quick-start-dec']);
  return cache = ordered.map((pin, index) => ({
    ...pin,
    // Explicit dates keep reviewed append-only batches out of earlier releases.
    date: november20SceneIds.has(pin.id) ? '2026-11-21' : november23SceneIds.has(pin.id) || november24FillIds.has(pin.id) ? '2026-11-24' : november25FillIds.has(pin.id) ? '2026-11-25' : november26FillIds.has(pin.id) ? '2026-11-26' : november27FillIds.has(pin.id) ? '2026-11-27' : november28FillIds.has(pin.id) ? '2026-11-28' : november29FillIds.has(pin.id) ? '2026-11-29' : november30FillIds.has(pin.id) ? '2026-11-30' : december1FillIds.has(pin.id) ? '2026-12-01' : december2FillIds.has(pin.id) ? '2026-12-02' : december3FillIds.has(pin.id) ? '2026-12-03' : december4FillIds.has(pin.id) ? '2026-12-04' : december5FillIds.has(pin.id) ? '2026-12-05' : december6FillIds.has(pin.id) ? '2026-12-06' : december7FillIds.has(pin.id) ? '2026-12-07' : december8FillIds.has(pin.id) ? '2026-12-08' : december9FillIds.has(pin.id) ? '2026-12-09' : december10SceneIds.has(pin.id) || december10NewIds.has(pin.id) ? '2026-12-10' : december11FillIds.has(pin.id) ? '2026-12-11' : december12FillIds.has(pin.id) ? '2026-12-12' : december13FillIds.has(pin.id) ? '2026-12-13' : december14FillIds.has(pin.id) ? '2026-12-14' : december15FillIds.has(pin.id) ? '2026-12-15' : december16FillIds.has(pin.id) ? '2026-12-16' : december17FillIds.has(pin.id) ? '2026-12-17' : december18FillIds.has(pin.id) || december18ExtraIds.has(pin.id) ? '2026-12-18' : december19FillIds.has(pin.id) ? '2026-12-19' : december20FillIds.has(pin.id) ? '2026-12-20' : new Date(START + Math.floor(index / PER_DAY) * 86_400_000).toISOString().slice(0, 10),
  }));
}

// A deployment shortly after UTC midnight must not expose that day's queue
// before the scheduled 13:07 UTC Pinterest release workflow.
export const releasedPins = (now = new Date()) => pinQueue().filter(pin => new Date(`${pin.date}T13:07:00Z`) <= now);
