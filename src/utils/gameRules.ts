import {
  DAILY_EVENTS,
  FACTIONS,
  FACTION_CUSTOMER_NAMES,
  HOT_ITEM_THRESHOLD,
  ITEM_MAP,
  ITEM_TEMPLATES,
  OXYGEN_BILL_SCHEDULE,
  PAWN_INTEREST_RATE,
  PAWN_TERM_DAYS,
  TRAITS,
} from '../data/gameData';
import type {
  Customer,
  DailyEventId,
  FactionId,
  GameItem,
  InstalledCyberMods,
  ItemQuality,
  ItemTemplate,
  PawnResolutionReport,
  PawnTicket,
  SmugglerOrder,
  TraitId,
} from '../types/game';

/**
 * 計算已選 Roguelike 特質的總點數餘額（>= 0 才允許開局）
 */
export function calculateTraitPoints(selectedTraits: readonly TraitId[]): number {
  const traitMap = new Map(TRAITS.map((t) => [t.id, t.points]));
  return selectedTraits.reduce((sum, id) => sum + (traitMap.get(id) ?? 0), 0);
}

/**
 * 取得下一次（含當日）氧氣計費鎖的到期日與金額
 */
export function getNextOxygenBill(day: number): { dueDay: number; amount: number } {
  const billDays = Object.keys(OXYGEN_BILL_SCHEDULE)
    .map(Number)
    .sort((a, b) => a - b);
  for (const dueDay of billDays) {
    if (day <= dueDay) {
      return { dueDay, amount: OXYGEN_BILL_SCHEDULE[dueDay] };
    }
  }
  return { dueDay: 18, amount: OXYGEN_BILL_SCHEDULE[18] };
}

export function getOxygenBillForDay(day: number): number {
  return OXYGEN_BILL_SCHEDULE[day] ?? 0;
}

/**
 * 判斷指定日期是否為斷電暴動夜（預設每 5 天，高階駭客腦改為每 4 天）
 */
export function isRiotNight(day: number, selectedTraits: readonly TraitId[]): boolean {
  if (day <= 0) return false;
  const interval = selectedTraits.includes('hacker_brain') ? 4 : 5;
  return day % interval === 0;
}

/**
 * 判斷走私船長「紅雀」是否於當晚靠港（每第 3, 6, 9, 12, 15, 18 天）
 */
export function isSmugglerDockDay(day: number): boolean {
  return day > 0 && day % 3 === 0;
}

/**
 * 抽取每日艦內突發隨機事件
 */
export function rollDailyEvent(day: number, rng: () => number = Math.random): DailyEventId {
  if (day === 1) return 'water_shortage';
  const pool = DAILY_EVENTS.filter((e) => e.id !== 'quiet_shift');
  return pool[Math.floor(rng() * pool.length)].id;
}

export function calculateQualityValue(baseValue: number, quality: ItemQuality): number {
  const multiplier = quality === 'poor' ? 0.72 : quality === 'fine' ? 1.32 : 1.0;
  return Math.round(baseValue * multiplier);
}

/**
 * 計算玩家將商品賣給當前客人時的成交報價
 * 包含：派系偏好、聲望、特質加成、每日突發事件加成、斷電暴動夜 ×2.0
 */
export function calculateSellPriceToCustomer(params: {
  item: GameItem;
  factionId: FactionId;
  factionRep: number;
  selectedTraits: readonly TraitId[];
  isRiot: boolean;
  dailyEventId?: DailyEventId;
}): number {
  const {
    item,
    factionId,
    factionRep,
    selectedTraits,
    isRiot,
    dailyEventId = 'quiet_shift',
  } = params;
  const faction = FACTIONS[factionId];

  let multiplier = faction.sellPriceBias;

  if (faction.preferredItemIds.includes(item.templateId)) {
    multiplier *= 1.25;
  } else if (faction.preferredCategories.includes(item.category)) {
    multiplier *= 1.08;
  }

  const repBonus = Math.min(0.3, Math.max(-0.15, (factionRep / 10) * 0.03));
  multiplier *= 1 + repBonus;

  if (selectedTraits.includes('wanted_felon')) {
    multiplier *= 1.15;
  }

  if (
    selectedTraits.includes('cyber_surgeon') &&
    (item.templateId === 'refurbished_cyber_arm' ||
      item.templateId === 'refurbished_cyber_eye' ||
      item.templateId === 'mod_blaster')
  ) {
    multiplier *= 1.3;
  }

  // 每日突發隨機事件售價加成
  if (dailyEventId === 'water_shortage' && item.templateId === 'pure_water') {
    multiplier *= 2.5;
  } else if (
    dailyEventId === 'gang_shootout' &&
    (item.templateId === 'med_stim' ||
      item.templateId === 'mod_blaster' ||
      item.templateId === 'refurbished_cyber_arm')
  ) {
    multiplier *= 1.8;
  } else if (dailyEventId === 'doc_bio_surge' && item.category === 'bio_hydro') {
    multiplier *= 1.7;
  }

  if (isRiot) {
    multiplier *= 2.0;
  }

  return Math.max(25, Math.round(item.trueValue * multiplier));
}

/**
 * 計算議價後的報價與耐心扣減
 */
export function calculateHaggleStep(params: {
  customer: Customer;
  selectedTraits: readonly TraitId[];
  factionRep: number;
  rng?: () => number;
}): {
  success: boolean;
  newOffer: number;
  newPatience: number;
  walkedAway: boolean;
} {
  const { customer, selectedTraits, factionRep, rng = Math.random } = params;
  const isVet = selectedTraits.includes('black_market_vet');

  const repBoost = Math.max(-0.1, Math.min(0.18, factionRep * 0.003));
  const successChance = Math.max(
    0.18,
    Math.min(0.92, 0.68 - customer.haggleCount * 0.14 + repBoost + (isVet ? 0.1 : 0)),
  );
  const success = rng() < successChance;

  const basePatienceCost = success ? 18 : 30;
  const patienceCost = isVet ? Math.round(basePatienceCost * 0.5) : basePatienceCost;
  const newPatience = Math.max(0, customer.patience - patienceCost);
  const walkedAway = newPatience <= 0;

  let newOffer = customer.currentOffer;
  if (success && !walkedAway) {
    if (customer.intent === 'sell_to_player') {
      const discount = 0.13 + rng() * 0.05;
      newOffer = Math.max(
        Math.round(customer.initialOffer * 0.55),
        Math.round(customer.currentOffer * (1 - discount)),
      );
    } else {
      const raise = 0.12 + rng() * 0.06;
      newOffer = Math.min(
        Math.round(customer.initialOffer * 1.65),
        Math.round(customer.currentOffer * (1 + raise)),
      );
    }
  }

  return { success, newOffer, newPatience, walkedAway };
}

/**
 * 計算開立 3 天高利貸當票的放款本金與到期應還金額（35% 利息）
 */
export function calculatePawnTerms(currentOffer: number, currentDay: number): {
  principal: number;
  redemptionTotal: number;
  dueDay: number;
} {
  const principal = Math.max(40, Math.round((currentOffer * 0.75) / 5) * 5);
  const redemptionTotal = Math.round(principal * (1 + PAWN_INTEREST_RATE));
  return {
    principal,
    redemptionTotal,
    dueDay: currentDay + PAWN_TERM_DAYS,
  };
}

/**
 * 結算到期高利貸當票：70% 客人連本帶利回贖，30% 逾期斷當由玩家免費沒收物品
 */
export function resolveDuePawnTickets(
  tickets: readonly PawnTicket[],
  completedDay: number,
  rng: () => number = Math.random,
): {
  remainingTickets: PawnTicket[];
  forfeitedItems: GameItem[];
  totalPayout: number;
  reports: PawnResolutionReport[];
} {
  const remainingTickets: PawnTicket[] = [];
  const forfeitedItems: GameItem[] = [];
  const reports: PawnResolutionReport[] = [];
  let totalPayout = 0;

  for (const t of tickets) {
    if (completedDay < t.dueDay) {
      remainingTickets.push(t);
      continue;
    }

    const redeemed = rng() < 0.7;
    if (redeemed) {
      totalPayout += t.redemptionTotal;
      reports.push({
        ticketId: t.id,
        itemName: t.item.name,
        redeemed: true,
        payout: t.redemptionTotal,
      });
    } else {
      forfeitedItems.push(t.item);
      reports.push({
        ticketId: t.id,
        itemName: t.item.name,
        redeemed: false,
        payout: 0,
      });
    }
  }

  return { remainingTickets, forfeitedItems, totalPayout, reports };
}

/**
 * 撬開「未標記走私盲盒箱」隨機掉落結算
 */
export function openMysteryCrateLoot(rng: () => number = Math.random): {
  item: GameItem;
  isJackpot: boolean;
} {
  const roll = rng();
  if (roll < 0.1) {
    return {
      item: createGameItem('warden_keycard', { quality: 'fine', fullyScanned: true, rng }),
      isJackpot: true,
    };
  }
  if (roll < 0.28) {
    return {
      item: createGameItem('alien_spore', { quality: 'fine', fullyScanned: true, rng }),
      isJackpot: true,
    };
  }
  if (roll < 0.5) {
    return {
      item: createGameItem('cyber_eye', { quality: 'standard', fullyScanned: true, rng }),
      isJackpot: true,
    };
  }
  if (roll < 0.7) {
    return {
      item: createGameItem('gold_watch', { quality: 'fine', fullyScanned: true, rng }),
      isJackpot: false,
    };
  }
  if (roll < 0.85) {
    return {
      item: createGameItem('encrypted_chip', { quality: 'standard', fullyScanned: true, rng }),
      isJackpot: false,
    };
  }
  return {
    item: createGameItem('cyber_arm', {
      quality: 'poor',
      isOverloaded: true,
      fullyScanned: true,
      rng,
    }),
    isJackpot: false,
  };
}

/**
 * 生成走私船長「紅雀」每 3 天靠港的 3 筆 2.2x–3.0x 限時高價拍賣大單
 */
export function generateSmugglerOrders(
  day: number,
  rng: () => number = Math.random,
): SmugglerOrder[] {
  const poolIds = [
    'pure_water',
    'refurbished_cyber_arm',
    'refurbished_cyber_eye',
    'contraband_booze',
    'med_stim',
    'lab_neuro_reagent',
    'mod_blaster',
    'fake_parole',
    'golden_mutant_rat',
    'star_elixir',
  ];

  // 依天數挑選合適難度的 3 筆大單
  const available =
    day <= 3
      ? poolIds.slice(0, 5)
      : day <= 9
        ? poolIds.slice(1, 8)
        : poolIds.slice(3);

  const picked = new Set<string>();
  const orders: SmugglerOrder[] = [];
  let safety = 0;

  while (orders.length < 3 && safety < 30) {
    safety++;
    const templateId = available[Math.floor(rng() * available.length)];
    if (picked.has(templateId)) continue;
    picked.add(templateId);

    const tpl = ITEM_MAP[templateId];
    if (!tpl) continue;
    const multiplier = Number((2.2 + rng() * 0.8).toFixed(1));
    const payout = Math.round((tpl.baseValue * multiplier) / 10) * 10;

    orders.push({
      id: `ord_${day}_${templateId}`,
      templateId: tpl.id,
      itemName: tpl.name,
      sprite: tpl.sprite,
      fallbackIcon: tpl.fallbackIcon,
      multiplier,
      payout,
      fulfilled: false,
    });
  }

  return orders;
}

/**
 * 評估 15 秒 AI 典獄長查房結算結果
 */
export function evaluateRaidOutcome(warehouse: readonly GameItem[]): {
  confiscatedIds: string[];
  keptItems: GameItem[];
  fine: number;
  alertAfterRaid: number;
} {
  const confiscated: GameItem[] = [];
  const kept: GameItem[] = [];

  for (const item of warehouse) {
    if (item.heat >= HOT_ITEM_THRESHOLD) {
      confiscated.push(item);
    } else {
      kept.push(item);
    }
  }

  const fine = confiscated.reduce((sum, it) => sum + Math.round(it.trueValue * 0.35 + 90), 0);
  const alertAfterRaid = confiscated.length > 0 ? 45 : 32;

  return {
    confiscatedIds: confiscated.map((it) => it.uid),
    keptItems: kept,
    fine,
    alertAfterRaid,
  };
}

/**
 * 建立一件具唯一 ID 的實體商品實例
 */
export function createGameItem(
  templateId: string,
  options?: {
    quality?: ItemQuality;
    heat?: number;
    isSting?: boolean;
    isOverloaded?: boolean;
    isDegaussed?: boolean;
    fullyScanned?: boolean;
    autoEyeActive?: boolean;
    rng?: () => number;
  },
): GameItem {
  const template: ItemTemplate = ITEM_MAP[templateId] ?? ITEM_TEMPLATES[0];
  const rng = options?.rng ?? Math.random;

  const quality: ItemQuality =
    options?.quality ??
    (() => {
      const roll = rng();
      if (roll < 0.25) return 'poor';
      if (roll > 0.78) return 'fine';
      return 'standard';
    })();

  const trueValue = calculateQualityValue(template.baseValue, quality);
  const noise = 0.78 + rng() * 0.44;
  const apparentValue = Math.max(40, Math.round((trueValue * noise) / 5) * 5);

  const [minH, maxH] = template.heatRange;
  const heat =
    options?.heat ??
    (minH === maxH ? minH : Math.round(minH + rng() * (maxH - minH)));

  const isOverloaded =
    options?.isOverloaded ?? (template.canOverload ? rng() < 0.34 : false);

  const scanned = options?.fullyScanned ?? false;
  const uid = `it_${Date.now().toString(36)}_${Math.floor(rng() * 1e6).toString(36)}`;

  return {
    uid,
    templateId: template.id,
    name: template.name,
    sprite: template.sprite,
    fallbackIcon: template.fallbackIcon,
    category: template.category,
    quality,
    trueValue,
    apparentValue,
    heat,
    isSting: options?.isSting ?? false,
    isOverloaded,
    isDegaussed: options?.isDegaussed ?? false,
    isRebelKeyGear: Boolean(template.isRebelKeyGear),
    scannedSpectral: scanned,
    // 主角植入軍規高階義眼後，進場商品自動免費完成序號／釣魚掃描！
    scannedSerial: scanned || Boolean(options?.autoEyeActive),
    scannedVoltage: scanned,
  };
}

/**
 * 生成下一位來到 W-404 防爆鐵窗的客人（涵蓋全部 8 大角色）
 */
export function generateCustomer(params: {
  day: number;
  isRiot: boolean;
  alert: number;
  warehouse: readonly GameItem[];
  factionRep: Readonly<Record<FactionId, number>>;
  selectedTraits: readonly TraitId[];
  dailyEventId?: DailyEventId;
  cyberMods?: InstalledCyberMods;
  rng?: () => number;
}): Customer {
  const {
    day,
    isRiot,
    alert,
    warehouse,
    factionRep,
    selectedTraits,
    dailyEventId = 'quiet_shift',
    cyberMods,
    rng = Math.random,
  } = params;

  const smugglerDocked = isSmugglerDockDay(day);
  const factionPool: FactionId[] = isRiot
    ? ['iron', 'noble', 'rebel', 'doc', 'scavenger', 'wang']
    : smugglerDocked
      ? ['iron', 'noble', 'rebel', 'warden', 'doc', 'scavenger', 'smuggler', 'wang']
      : ['iron', 'noble', 'rebel', 'warden', 'doc', 'scavenger', 'wang'];

  const factionId = factionPool[Math.floor(rng() * factionPool.length)];
  const faction = FACTIONS[factionId];

  const names = FACTION_CUSTOMER_NAMES[factionId];
  const name = names[Math.floor(rng() * names.length)];
  const greeting = faction.greetings[Math.floor(rng() * faction.greetings.length)];

  // 拾荒瘋子「老鼠傑克」與批發商「王哥」偏向帶低價好貨／盲盒來兜售
  const buyBias = factionId === 'scavenger' || factionId === 'wang' ? 0.18 : 0.56;
  const wantToBuyFromPlayer = warehouse.length > 0 && rng() < buyBias;

  if (wantToBuyFromPlayer) {
    const preferredMatches = warehouse.filter(
      (it) =>
        faction.preferredItemIds.includes(it.templateId) ||
        faction.preferredCategories.includes(it.category),
    );
    const chosenItem =
      preferredMatches.length > 0
        ? preferredMatches[Math.floor(rng() * preferredMatches.length)]
        : warehouse[Math.floor(rng() * warehouse.length)];

    const offer = calculateSellPriceToCustomer({
      item: chosenItem,
      factionId,
      factionRep: factionRep[factionId] ?? 0,
      selectedTraits,
      isRiot,
      dailyEventId,
    });

    return {
      id: `cust_${Date.now().toString(36)}_${Math.floor(rng() * 1e5)}`,
      name,
      title: faction.shortName,
      factionId,
      sprite: faction.sprite,
      fallbackIcon: faction.fallbackIcon,
      intent: 'buy_from_player',
      offeredItem: null,
      requestedCategory: chosenItem.category,
      requestedItemId: chosenItem.uid,
      currentOffer: offer,
      initialOffer: offer,
      patience: 100,
      maxPatience: 100,
      dialogue: `${greeting} 我想收你那件「${chosenItem.name}」，開價 ${offer.toLocaleString()} CR。`,
      probed: false,
      haggleCount: 0,
      nobleWaterEggTriggered: false,
    };
  }

  // 依角色特色決定兜售品項
  let templateId: string;
  if (factionId === 'scavenger') {
    const scavPool = ['mystery_crate', 'mystery_crate', 'mutant_rat', 'bio_mushrooms', 'cyber_arm'];
    templateId = scavPool[Math.floor(rng() * scavPool.length)];
  } else if (factionId === 'doc') {
    const docPool = ['alien_spore', 'bio_mushrooms', 'cyber_eye', 'mutant_rat', 'med_stim'];
    templateId = docPool[Math.floor(rng() * docPool.length)];
  } else if (factionId === 'smuggler') {
    const smgPool = ['cyber_eye', 'alien_spore', 'gold_watch', 'mystery_crate', 'encrypted_chip'];
    templateId = smgPool[Math.floor(rng() * smgPool.length)];
  } else {
    const sellPoolIds = [
      'cyber_arm',
      'cyber_eye',
      'military_battery',
      'encrypted_chip',
      'bio_mushrooms',
      'mutant_rat',
      'nutrient_pod',
      'gold_watch',
      'contraband_booze',
      'med_stim',
      'alien_spore',
    ];
    templateId = sellPoolIds[Math.floor(rng() * sellPoolIds.length)];
  }

  const stingChance =
    faction.canSting && !isRiot ? Math.min(0.42, 0.16 + alert * 0.003 + day * 0.01) : 0;
  const isSting = rng() < stingChance;

  const offeredItem = createGameItem(templateId, {
    isSting,
    heat: isSting ? Math.round(72 + rng() * 24) : undefined,
    autoEyeActive: Boolean(cyberMods?.auto_eye),
    rng,
  });

  // 拾荒瘋子的走私盲盒固定 220–350 CR 超低價
  let askPrice: number;
  if (factionId === 'scavenger' && templateId === 'mystery_crate') {
    askPrice = Math.round((220 + rng() * 130) / 5) * 5;
  } else {
    const baseAsk = isSting
      ? Math.round(offeredItem.trueValue * (0.45 + rng() * 0.15))
      : Math.round(offeredItem.trueValue * faction.buyPriceBias * (0.72 + rng() * 0.28));
    askPrice = Math.max(45, Math.round(baseAsk / 5) * 5);
  }

  return {
    id: `cust_${Date.now().toString(36)}_${Math.floor(rng() * 1e5)}`,
    name,
    title: faction.shortName,
    factionId,
    sprite: faction.sprite,
    fallbackIcon: faction.fallbackIcon,
    intent: 'sell_to_player',
    offeredItem,
    requestedCategory: offeredItem.category,
    requestedItemId: null,
    currentOffer: askPrice,
    initialOffer: askPrice,
    patience: 100,
    maxPatience: 100,
    dialogue: `${greeting} 這件「${offeredItem.name}」只要 ${askPrice.toLocaleString()} CR，收不收？`,
    probed: false,
    haggleCount: 0,
    nobleWaterEggTriggered: false,
  };
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
