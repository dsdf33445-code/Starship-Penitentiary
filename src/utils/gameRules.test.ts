import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateHaggleStep,
  calculateSellPriceToCustomer,
  calculateTraitPoints,
  createGameItem,
  evaluateRaidOutcome,
  generateCustomer,
  getNextOxygenBill,
  getOxygenBillForDay,
  isRiotNight,
} from './gameRules';
import type { Customer, TraitId } from '../types/game';

test('Roguelike trait point budget calculates accurately', () => {
  assert.equal(calculateTraitPoints([]), 0);
  assert.equal(calculateTraitPoints(['penniless', 'hacker_brain']), 0); // +3 + (-3)
  assert.equal(calculateTraitPoints(['hacker_brain']), -3);
  assert.equal(calculateTraitPoints(['penniless', 'clean_hands', 'stash_architect']), 4); // +3 +2 -1
});

test('18-day exponential oxygen bill schedule matches specification', () => {
  assert.equal(getOxygenBillForDay(1), 0);
  assert.equal(getOxygenBillForDay(3), 500);
  assert.equal(getOxygenBillForDay(6), 1200);
  assert.equal(getOxygenBillForDay(9), 2800);
  assert.equal(getOxygenBillForDay(12), 6500);
  assert.equal(getOxygenBillForDay(15), 15000);
  assert.equal(getOxygenBillForDay(18), 32000);

  assert.deepEqual(getNextOxygenBill(1), { dueDay: 3, amount: 500 });
  assert.deepEqual(getNextOxygenBill(4), { dueDay: 6, amount: 1200 });
  assert.deepEqual(getNextOxygenBill(16), { dueDay: 18, amount: 32000 });
});

test('Blackout Riot Night triggers every 5th day by default and every 4th day with hacker_brain', () => {
  assert.equal(isRiotNight(4, []), false);
  assert.equal(isRiotNight(5, []), true);
  assert.equal(isRiotNight(10, []), true);

  const hacker: TraitId[] = ['hacker_brain'];
  assert.equal(isRiotNight(4, hacker), true);
  assert.equal(isRiotNight(5, hacker), false);
  assert.equal(isRiotNight(8, hacker), true);
});

test('Sell price applies faction preference, traits, and 2.0x Riot Night multiplier', () => {
  const blaster = createGameItem('mod_blaster', { quality: 'standard', heat: 60 });
  const normalPrice = calculateSellPriceToCustomer({
    item: blaster,
    factionId: 'iron',
    factionRep: 0,
    selectedTraits: [],
    isRiot: false,
  });
  const riotPrice = calculateSellPriceToCustomer({
    item: blaster,
    factionId: 'iron',
    factionRep: 0,
    selectedTraits: [],
    isRiot: true,
  });
  const surgeonPrice = calculateSellPriceToCustomer({
    item: blaster,
    factionId: 'iron',
    factionRep: 0,
    selectedTraits: ['cyber_surgeon'],
    isRiot: false,
  });

  assert.equal(riotPrice, normalPrice * 2);
  assert.ok(surgeonPrice > normalPrice);
});

test('Haggle halves patience loss for black_market_vet trait', () => {
  const baseCustomer: Customer = {
    id: 'c1',
    name: '獨眼老鐵',
    title: '鐵腕幫',
    factionId: 'iron',
    sprite: '/assets/npc_iron_limb.png',
    fallbackIcon: '🦾',
    intent: 'sell_to_player',
    offeredItem: createGameItem('cyber_arm'),
    requestedCategory: 'cyber_arms',
    requestedItemId: null,
    currentOffer: 200,
    initialOffer: 200,
    patience: 100,
    maxPatience: 100,
    dialogue: 'test',
    probed: false,
    haggleCount: 0,
    nobleWaterEggTriggered: false,
  };

  // Fixed RNG < 0.5 forces success
  const normalRes = calculateHaggleStep({
    customer: baseCustomer,
    selectedTraits: [],
    factionRep: 0,
    rng: () => 0.2,
  });
  const vetRes = calculateHaggleStep({
    customer: baseCustomer,
    selectedTraits: ['black_market_vet'],
    factionRep: 0,
    rng: () => 0.2,
  });

  assert.equal(normalRes.success, true);
  assert.equal(vetRes.success, true);
  assert.ok(normalRes.newOffer < 200);
  assert.equal(100 - vetRes.newPatience, Math.round((100 - normalRes.newPatience) * 0.5));
});

test('AI Warden Raid confiscates only warehouse items with heat >= 40%', () => {
  const coldWater = createGameItem('pure_water', { heat: 0 });
  const mildBooze = createGameItem('contraband_booze', { heat: 35 });
  const hotChip = createGameItem('encrypted_chip', { heat: 78 });
  const hotWatch = createGameItem('gold_watch', { heat: 40 });

  const outcome = evaluateRaidOutcome([coldWater, mildBooze, hotChip, hotWatch]);
  assert.equal(outcome.confiscatedIds.length, 2);
  assert.ok(outcome.confiscatedIds.includes(hotChip.uid));
  assert.ok(outcome.confiscatedIds.includes(hotWatch.uid));
  assert.equal(outcome.keptItems.length, 2);
  assert.ok(outcome.fine > 0);
});

test('Customer generator never spawns Warden during Riot Night', () => {
  for (let i = 0; i < 20; i++) {
    const cust = generateCustomer({
      day: 5,
      isRiot: true,
      alert: 40,
      warehouse: [],
      factionRep: { warden: 0, iron: 0, noble: 0, rebel: 0 },
      selectedTraits: [],
      rng: () => (i % 10) / 10,
    });
    assert.notEqual(cust.factionId, 'warden');
  }
});
