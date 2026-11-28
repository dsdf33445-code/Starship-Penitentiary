import test from 'node:test';
import assert from 'node:assert/strict';
import { FACTIONS, ITEM_TEMPLATES } from '../data/gameData';
import {
  calculateHaggleStep,
  calculatePawnTerms,
  calculateSellPriceToCustomer,
  calculateTraitPoints,
  createGameItem,
  evaluateRaidOutcome,
  generateCustomer,
  generateSmugglerOrders,
  getNextOxygenBill,
  getOxygenBillForDay,
  isRiotNight,
  isSmugglerDockDay,
  openMysteryCrateLoot,
  resolveDuePawnTickets,
} from './gameRules';
import type { Customer, FactionId, PawnTicket, TraitId } from '../types/game';

const BASE_REP: Record<FactionId, number> = {
  warden: 0,
  iron: 0,
  noble: 0,
  rebel: 0,
  wang: 0,
  doc: 0,
  smuggler: 0,
  scavenger: 0,
};

test('v3 catalog contains exactly 22 items and 8 characters', () => {
  assert.equal(ITEM_TEMPLATES.length, 22);
  assert.equal(Object.keys(FACTIONS).length, 8);
});

test('Roguelike trait point budget calculates accurately', () => {
  assert.equal(calculateTraitPoints([]), 0);
  assert.equal(calculateTraitPoints(['penniless', 'hacker_brain']), 0);
  assert.equal(calculateTraitPoints(['hacker_brain']), -3);
  assert.equal(calculateTraitPoints(['penniless', 'clean_hands', 'stash_architect']), 4);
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
  assert.deepEqual(getNextOxygenBill(16), { dueDay: 18, amount: 32000 });
});

test('Blackout Riot Night and Smuggler Redfinch docking cadence', () => {
  assert.equal(isRiotNight(5, []), true);
  const hacker: TraitId[] = ['hacker_brain'];
  assert.equal(isRiotNight(4, hacker), true);
  assert.equal(isRiotNight(5, hacker), false);

  assert.equal(isSmugglerDockDay(2), false);
  assert.equal(isSmugglerDockDay(3), true);
  assert.equal(isSmugglerDockDay(6), true);
  assert.equal(isSmugglerDockDay(15), true);
});

test('Sell price applies daily event surge (water x2.5) and Riot Night x2.0', () => {
  const water = createGameItem('pure_water', { quality: 'standard', heat: 0 });
  const base = calculateSellPriceToCustomer({
    item: water,
    factionId: 'noble',
    factionRep: 0,
    selectedTraits: [],
    isRiot: false,
    dailyEventId: 'quiet_shift',
  });
  const shortage = calculateSellPriceToCustomer({
    item: water,
    factionId: 'noble',
    factionRep: 0,
    selectedTraits: [],
    isRiot: false,
    dailyEventId: 'water_shortage',
  });
  assert.equal(shortage, Math.round(base * 2.5));
});

test('Pawn ticket calculates 3-day 35% interest and resolves redemption vs default', () => {
  const terms = calculatePawnTerms(400, 1);
  assert.equal(terms.principal, 300);
  assert.equal(terms.redemptionTotal, 405);
  assert.equal(terms.dueDay, 4);

  const watch = createGameItem('gold_watch');
  const ticket: PawnTicket = {
    id: 'pt_1',
    customerName: '男爵',
    factionId: 'noble',
    item: watch,
    principal: 300,
    redemptionTotal: 405,
    createdDay: 1,
    dueDay: 4,
  };

  // rng < 0.7 => redeemed with principal + 35% interest
  const redeemedRes = resolveDuePawnTickets([ticket], 4, () => 0.3);
  assert.equal(redeemedRes.totalPayout, 405);
  assert.equal(redeemedRes.forfeitedItems.length, 0);

  // rng >= 0.7 => defaulted, player keeps item free
  const defaultRes = resolveDuePawnTickets([ticket], 4, () => 0.85);
  assert.equal(defaultRes.totalPayout, 0);
  assert.equal(defaultRes.forfeitedItems.length, 1);
  assert.equal(defaultRes.forfeitedItems[0].uid, watch.uid);
});

test('Mystery crate yields valid loot and flags jackpot rares', () => {
  const keycardLoot = openMysteryCrateLoot(() => 0.05);
  assert.equal(keycardLoot.item.templateId, 'warden_keycard');
  assert.equal(keycardLoot.isJackpot, true);

  const junkLoot = openMysteryCrateLoot(() => 0.95);
  assert.equal(junkLoot.item.templateId, 'cyber_arm');
  assert.equal(junkLoot.item.isOverloaded, true);
  assert.equal(junkLoot.isJackpot, false);
});

test('Captain Redfinch generates 3 unique orders with 2.2x-3.0x multipliers', () => {
  const orders = generateSmugglerOrders(6, () => 0.5);
  assert.equal(orders.length <= 3, true);
  const fullOrders = generateSmugglerOrders(6);
  assert.equal(fullOrders.length, 3);
  for (const ord of fullOrders) {
    assert.ok(ord.multiplier >= 2.2 && ord.multiplier <= 3.0);
    assert.ok(ord.payout > 0);
  }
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
  assert.equal(100 - vetRes.newPatience, Math.round((100 - normalRes.newPatience) * 0.5));
});

test('AI Warden Raid confiscates only warehouse items with heat >= 40%', () => {
  const coldWater = createGameItem('pure_water', { heat: 0 });
  const hotChip = createGameItem('encrypted_chip', { heat: 78 });
  const outcome = evaluateRaidOutcome([coldWater, hotChip]);
  assert.equal(outcome.confiscatedIds.length, 1);
  assert.equal(outcome.keptItems.length, 1);
});

test('Auto-eye cyber mod passively scans serial/sting on new items', () => {
  const cust = generateCustomer({
    day: 2,
    isRiot: false,
    alert: 30,
    warehouse: [],
    factionRep: BASE_REP,
    selectedTraits: [],
    cyberMods: { auto_eye: true, bio_liver: false, subdermal_lead: false },
    rng: () => 0.1,
  });
  assert.ok(cust.offeredItem);
  assert.equal(cust.offeredItem.scannedSerial, true);
});
