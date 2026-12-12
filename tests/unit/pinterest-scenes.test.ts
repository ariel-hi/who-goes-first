import { expect, test } from 'vitest';
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { pinQueue, releasedPins } from '../../src/lib/pinterest-pins';
import { renderPinImage } from '../../src/lib/og-image';
import { sceneCampaigns } from '../../src/lib/pinterest-scenes';

test('scene launch respects the daily cap and does not release scenes early', () => {
  const queue = pinQueue();
  for (const line of readFileSync('research/pinterest/released.txt', 'utf8').trim().split(/\r?\n/)) {
    const [date, id] = line.split(' ');
    expect(queue.find(pin => pin.id === id)?.date).toBe(date);
  }
  expect(new Set(queue.map(pin => pin.id)).size).toBe(queue.length);
  const days = new Map<string, number>();
  for (const pin of queue) days.set(pin.date, (days.get(pin.date) ?? 0) + 1);
  expect([...days.values()].every(count => count <= 5)).toBe(true);
  expect(queue.filter(pin => pin.art.scene).map(pin => pin.date)).toEqual([
    '2026-10-07', '2026-10-10', '2026-10-13', '2026-10-25', '2026-10-28',
    '2026-11-11', '2026-11-11', '2026-11-12',
    '2026-11-12', '2026-11-12', '2026-11-12',
    '2026-11-13', '2026-11-13', '2026-11-13',
    '2026-11-14', '2026-11-14', '2026-11-14',
    '2026-11-15', '2026-11-15', '2026-11-15',
    '2026-11-16', '2026-11-16', '2026-11-16',
    '2026-11-17', '2026-11-17', '2026-11-17',
    '2026-11-18', '2026-11-18', '2026-11-18',
    '2026-11-19', '2026-11-19', '2026-11-19',
    '2026-11-21', '2026-11-21', '2026-11-21',
    '2026-11-24', '2026-11-24', '2026-11-24',
    '2026-11-25', '2026-11-25', '2026-11-25', '2026-11-25',
    '2026-11-26', '2026-11-26', '2026-11-26',
    '2026-11-27', '2026-11-27', '2026-11-27',
    '2026-11-28', '2026-11-28', '2026-11-28',
    '2026-11-29', '2026-11-29', '2026-11-29',
    '2026-11-30', '2026-11-30', '2026-11-30',
    '2026-12-01', '2026-12-01', '2026-12-01',
    '2026-12-02', '2026-12-02', '2026-12-02',
    '2026-12-03', '2026-12-03', '2026-12-03',
    '2026-12-04', '2026-12-04',
    '2026-12-05', '2026-12-05', '2026-12-05',
    '2026-12-06', '2026-12-06', '2026-12-06',
    '2026-12-07', '2026-12-07', '2026-12-07',
    '2026-12-08', '2026-12-08', '2026-12-08',
    '2026-12-09', '2026-12-09', '2026-12-09',
    '2026-12-10', '2026-12-10', '2026-12-10',
    '2026-12-10', '2026-12-11', '2026-12-11', '2026-12-11',
    '2026-12-12', '2026-12-12', '2026-12-12',
    '2026-12-13', '2026-12-13', '2026-12-13', '2026-12-13', '2026-12-13',
    '2026-12-14', '2026-12-14', '2026-12-14', '2026-12-14', '2026-12-14',
    '2026-12-15', '2026-12-15',
    '2026-12-16', '2026-12-16', '2026-12-16',
    '2026-12-17', '2026-12-17', '2026-12-17',
    '2026-12-18', '2026-12-18', '2026-12-18', '2026-12-18',
    '2026-12-19', '2026-12-19',
  ]);
  expect(queue.slice(0, 118).at(-1)?.date).toBe('2026-10-24');
  expect(queue.slice(0, 148).at(-1)?.date).toBe('2026-10-30');
  expect(queue.slice(0, 208).at(-1)?.date).toBe('2026-11-11');
  expect(queue.slice(211, 216).map(pin => [pin.id, pin.date])).toEqual([
    ['scene-canal-courtyard-picker', '2026-11-12'],
    ['scene-coastal-porch-checklist', '2026-11-12'],
    ['scene-winter-market-teams', '2026-11-12'],
    ['tool-card-draw-dealer-nov', '2026-11-12'],
    ['tool-score-keeper-save-nov', '2026-11-13'],
  ]);
  expect(queue.slice(0, 216).at(-1)?.date).toBe('2026-11-13');
  expect(queue.slice(216, 221).map(pin => [pin.id, pin.date])).toEqual([
    ['scene-orchard-picnic-turn-order', '2026-11-13'],
    ['scene-pottery-studio-score', '2026-11-13'],
    ['scene-vineyard-hillside-ideas', '2026-11-13'],
    ['tool-turn-timer-sand-nov', '2026-11-13'],
    ['tool-random-letter-skip-nov', '2026-11-14'],
  ]);
  expect(queue.slice(221, 226).map(pin => [pin.id, pin.date])).toEqual([
    ['scene-library-path-ideas', '2026-11-14'],
    ['scene-lighthouse-path-teams', '2026-11-14'],
    ['scene-theater-stage-picker', '2026-11-14'],
    ['tool-numbered-seats-picker-nov', '2026-11-14'],
    ['guide-checklist-packup-nov', '2026-11-15'],
  ]);
  expect(queue.slice(226, 231).map(pin => [pin.id, pin.date])).toEqual([
    ['scene-bakery-tabletop-checklist', '2026-11-15'],
    ['scene-clockwork-workshop-timer', '2026-11-15'],
    ['scene-rooftop-terrace-picker', '2026-11-15'],
    ['tool-coin-flip-two-player-nov', '2026-11-15'],
    ['tool-dice-roller-lost-d20-nov', '2026-11-16'],
  ]);
  expect(queue.slice(231, 236).map(pin => [pin.id, pin.date])).toEqual([
    ['scene-hedge-maze-teams', '2026-11-16'],
    ['scene-textile-atelier-score', '2026-11-16'],
    ['scene-treetop-village-turn-order', '2026-11-16'],
    ['tool-rps-one-phone-nov', '2026-11-16'],
    ['tool-random-number-range-nov', '2026-11-17'],
  ]);
  expect(queue.slice(236, 241).map(pin => [pin.id, pin.date])).toEqual([
    ['scene-marble-gallery-picker', '2026-11-17'],
    ['scene-stone-garden-teams', '2026-11-17'],
    ['scene-mountain-campsite-checklist', '2026-11-17'],
    ['guide-printable-qr-cards-nov', '2026-11-17'],
    ['guide-sourced-starting-ideas-nov', '2026-11-18'],
  ]);
  expect(queue.slice(241, 246).map(pin => [pin.id, pin.date])).toEqual([
    ['scene-mossy-watermill-picker', '2026-11-18'],
    ['scene-rainy-puzzle-nook-score', '2026-11-18'],
    ['scene-crystal-cavern-turn-order', '2026-11-18'],
    ['guide-three-starting-choices-nov', '2026-11-18'],
    ['guide-playful-house-rules-nov', '2026-11-19'],
  ]);
  expect(queue.slice(246, 251).map(pin => [pin.id, pin.date])).toEqual([
    ['scene-sunflower-boardwalk-picker', '2026-11-19'],
    ['scene-camper-van-score', '2026-11-19'],
    ['scene-volcanic-archipelago-turn-order', '2026-11-19'],
    ['tool-finger-chooser-group-nov', '2026-11-19'],
    ['guide-holiday-family-starters-nov', '2026-11-20'],
  ]);
  expect(queue.slice(251, 254).map(pin => [pin.id, pin.date])).toEqual([
    ['scene-lantern-plaza-teams', '2026-11-21'],
    ['scene-kitchen-table-checklist', '2026-11-21'],
    ['scene-tea-garden-picker', '2026-11-21'],
  ]);
  expect(queue.slice(254, 257).map(pin => [pin.id, pin.date])).toEqual([
    ['scene-train-carriage-timer', '2026-11-24'],
    ['scene-airship-dock-teams', '2026-11-24'],
    ['scene-ceramic-studio-score', '2026-11-24'],
  ]);
  expect(queue.slice(257, 264).map(pin => [pin.id, pin.date])).toEqual([
    ['guide-fair-draw-how-it-works-nov', '2026-11-24'],
    ['tool-spinner-reveal-nov', '2026-11-24'],
    ['scene-houseboat-checklist', '2026-11-25'],
    ['scene-alpine-cable-turn-order', '2026-11-25'],
    ['scene-cactus-courtyard-number', '2026-11-25'],
    ['scene-origami-city-teams', '2026-11-25'],
    ['tool-dice-roller-many-dice-nov', '2026-11-25'],
  ]);
  expect(queue.slice(264, 274).map(pin => [pin.id, pin.date])).toEqual([
    ['scene-castle-bridge-teams', '2026-11-26'],
    ['scene-lily-pond-picker', '2026-11-26'],
    ['scene-glassworks-score', '2026-11-26'],
    ['method-go-card-reveal-nov', '2026-11-26'],
    ['tool-uneven-team-split-nov', '2026-11-26'],
    ['scene-balloon-meadow-turn-order', '2026-11-27'],
    ['scene-moon-observatory-number', '2026-11-27'],
    ['scene-harvest-barn-checklist', '2026-11-27'],
    ['tool-turn-timer-next-player-nov', '2026-11-27'],
    ['tool-coin-flip-tally-nov', '2026-11-27'],
  ]);
  expect(queue.slice(274, 284).map(pin => [pin.id, pin.date])).toEqual([
    ['scene-atlas-room-teams', '2026-11-28'],
    ['scene-snowglobe-picker', '2026-11-28'],
    ['scene-coral-display-number', '2026-11-28'],
    ['tool-low-card-dealer-nov', '2026-11-28'],
    ['tool-three-random-teams-nov', '2026-11-28'],
    ['scene-neon-mosaic-score', '2026-11-29'],
    ['scene-kite-garden-turn-order', '2026-11-29'],
    ['scene-quilt-fort-checklist', '2026-11-29'],
    ['tool-fifty-player-picker-nov', '2026-11-29'],
    ['guide-rulebook-random-fallback-nov', '2026-11-29'],
  ]);
  expect(queue.slice(284, 294).map(pin => [pin.id, pin.date])).toEqual([
    ['scene-vinyl-room-score', '2026-11-30'],
    ['scene-fossil-path-number', '2026-11-30'],
    ['scene-orchid-archway-picker', '2026-11-30'],
    ['tool-card-draw-no-repeat-nov', '2026-11-30'],
    ['tool-four-balanced-teams-nov', '2026-11-30'],
    ['scene-cinema-room-turn-order', '2026-12-01'],
    ['scene-cedar-cabin-checklist', '2026-12-01'],
    ['scene-river-pebble-teams', '2026-12-01'],
    ['tool-one-minute-turn-limit-nov', '2026-12-01'],
    ['guide-holiday-setup-checklist-nov', '2026-12-01'],
  ]);
  expect(queue.slice(294, 309).map(pin => [pin.id, pin.date])).toEqual([
    ['scene-luthier-workbench-score', '2026-12-02'],
    ['scene-bonsai-tray-picker', '2026-12-02'],
    ['scene-honeycomb-courtyard-teams', '2026-12-02'],
    ['tool-d100-percentile-dec', '2026-12-02'],
    ['tool-letter-no-repeat-dec', '2026-12-02'],
    ['scene-postal-room-turn-order', '2026-12-03'],
    ['scene-spice-market-number', '2026-12-03'],
    ['scene-shadow-puppet-checklist', '2026-12-03'],
    ['tool-score-subtract-dec', '2026-12-03'],
    ['tool-high-card-dealer-dec', '2026-12-03'],
    ['scene-pendulum-attic-timer', '2026-12-04'],
    ['scene-paper-parasol-picker', '2026-12-04'],
    ['guide-coin-independent-dec', '2026-12-04'],
    ['tool-finger-full-order-dec', '2026-12-04'],
    ['tool-three-minute-turn-dec', '2026-12-04'],
  ]);
  expect(queue.slice(309, 319).map(pin => [pin.id, pin.date])).toEqual([
    ['scene-herbarium-nook-picker', '2026-12-05'],
    ['scene-midnight-tea-salon-score', '2026-12-05'],
    ['scene-acorn-village-teams', '2026-12-05'],
    ['tool-three-pairs-dec', '2026-12-05'],
    ['tool-two-dice-total-dec', '2026-12-05'],
    ['scene-art-deco-station-order', '2026-12-06'],
    ['scene-amber-apothecary-number', '2026-12-06'],
    ['scene-greenhouse-hourglass-timer', '2026-12-06'],
    ['tool-team-score-dec', '2026-12-06'],
    ['tool-rps-tie-rematch-dec', '2026-12-06'],
  ]);
  expect(queue.slice(319, 324).map(pin => [pin.id, pin.date])).toEqual([
    ['scene-citrus-platter-picker', '2026-12-07'],
    ['scene-sea-glass-windowsill-score', '2026-12-07'],
    ['scene-canyon-mesa-turn-order', '2026-12-07'],
    ['tool-scenario-number-dec', '2026-12-07'],
    ['tool-copy-random-teams-dec', '2026-12-07'],
  ]);
  expect(queue.slice(324).map(pin => [pin.id, pin.date])).toEqual([
    ['scene-fern-nursery-picker', '2026-12-08'],
    ['scene-travel-trunk-score', '2026-12-08'],
    ['scene-tidal-marsh-teams', '2026-12-08'],
    ['tool-auction-order-dec', '2026-12-08'],
    ['tool-card-drawn-list-dec', '2026-12-08'],
    ['scene-prism-workshop-number', '2026-12-09'],
    ['scene-cabin-hamper-checklist', '2026-12-09'],
    ['scene-bookshop-turn-order', '2026-12-09'],
    ['tool-random-team-captains-dec', '2026-12-09'],
    ['tool-turn-timer-beep-dec', '2026-12-09'],
    ['scene-woodcut-studio-score', '2026-12-10'],
    ['scene-winter-birdhouse-picker', '2026-12-10'],
    ['scene-ceramic-tidepool-number', '2026-12-10'],
    ['scene-copper-lantern-order', '2026-12-10'],
    ['tool-missing-d4-dec', '2026-12-10'],
    ['scene-woven-breakfast-score', '2026-12-11'],
    ['scene-cork-archipelago-teams', '2026-12-11'],
    ['scene-pebble-terrarium-picker', '2026-12-11'],
    ['guide-packup-pieces-dec', '2026-12-11'],
    ['tool-reshuffle-deck-dec', '2026-12-11'],
    ['scene-marigold-amphitheater-picker', '2026-12-12'],
    ['scene-paper-marbling-score', '2026-12-12'],
    ['scene-festival-drum-plaza-teams', '2026-12-12'],
    ['tool-next-host-draw-dec', '2026-12-12'],
    ['guide-print-table-checklist-dec', '2026-12-12'],
    ['scene-cypress-fountain-picker', '2026-12-13'],
    ['scene-letterpress-score', '2026-12-13'],
    ['scene-saffron-terraces-teams', '2026-12-13'],
    ['scene-agate-circle-number', '2026-12-13'],
    ['scene-linen-planning-checklist', '2026-12-13'],
    ['scene-kite-pavilion-order', '2026-12-14'],
    ['scene-lichen-switchback-picker', '2026-12-14'],
    ['scene-felt-hill-sequence-order', '2026-12-14'],
    ['scene-game-tin-score', '2026-12-14'],
    ['scene-picnic-grove-teams', '2026-12-14'],
    ['scene-sideboard-checklist', '2026-12-15'],
    ['scene-quilled-spiral-number', '2026-12-15'],
    ['method-towers-reveal-dec', '2026-12-15'],
    ['method-shortest-match-dec', '2026-12-15'],
    ['method-shell-pearl-dec', '2026-12-15'],
    ['guide-fair-repeat-dec', '2026-12-16'],
    ['scene-terracotta-stairs-picker', '2026-12-16'],
    ['scene-paper-canopy-order', '2026-12-16'],
    ['scene-hearth-quilt-score', '2026-12-16'],
    ['tool-two-minute-turn-dec', '2026-12-16'],
    ['scene-orchard-islands-teams', '2026-12-17'],
    ['scene-lacquered-deck-draw', '2026-12-17'],
    ['scene-river-stone-number', '2026-12-17'],
    ['tool-three-d6-total-dec', '2026-12-17'],
    ['guide-call-coin-side-dec', '2026-12-17'],
    ['tool-letter-relay-dec', '2026-12-18'],
    ['scene-cloche-conservatory-picker', '2026-12-18'],
    ['scene-winter-score-table', '2026-12-18'],
    ['scene-felt-bridge-teams', '2026-12-18'],
    ['scene-midnight-gallery-order', '2026-12-18'],
    ['scene-hourglass-bell-timer', '2026-12-19'],
    ['scene-tide-linen-number', '2026-12-19'],
    ['tool-numbered-seat-spinner-dec', '2026-12-19'],
    ['guide-check-player-count-dec', '2026-12-19'],
    ['guide-print-table-qr-dec', '2026-12-19'],
    ['tool-finger-quick-start-dec', '2026-12-20'],
  ]);
  expect(queue).toHaveLength(385);
  expect(queue.at(-1)?.date).toBe('2026-12-20');
  expect(releasedPins(new Date('2026-10-06T23:59:59Z')).some(pin => pin.art.scene)).toBe(false);
  expect(releasedPins(new Date('2026-11-19T13:06:59Z')).some(pin => pin.id === 'scene-sunflower-boardwalk-picker')).toBe(false);
  expect(releasedPins(new Date('2026-11-19T13:07:00Z')).some(pin => pin.id === 'scene-sunflower-boardwalk-picker')).toBe(true);
  expect(releasedPins(new Date('2026-10-07T13:07:00Z')).filter(pin => pin.art.scene)).toHaveLength(1);
  for (const id of ['game-love-letter-2025-en', 'game-hanabi-rnr-en', 'game-spirit-island-gtg-en']) {
    expect(queue.find(pin => pin.id === id)!.date >= '2026-10-23').toBe(true);
  }
});

test('reviewed scenes render as portrait PNGs and changed copy is rejected', async () => {
  for (const pin of sceneCampaigns) {
    const image = await renderPinImage(pin.art, 'whogoesfirst.fun');
    const metadata = await sharp(image).metadata();
    expect([metadata.width, metadata.height, metadata.format]).toEqual([1000, 1500, 'png']);
    expect(pin.description).toContain('AI-created');
    await expect(renderPinImage({ ...pin.art, title: 'Unreviewed copy' }, 'whogoesfirst.fun')).rejects.toThrow('changed since visual review');
  }
}, 120_000);
