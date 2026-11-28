import {
  FACTIONS,
  FACTION_CUSTOMER_NAMES,
  HOT_ITEM_THRESHOLD,
  ITEM_MAP,
  ITEM_TEMPLATES,
  OXYGEN_BILL_SCHEDULE,
  TRAITS,
} from '../data/gameData';
import type {
  Customer,
  FactionId,
  GameItem,
  ItemQuality,
  ItemTemplate,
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

/**
 * 判斷當日是否需要繳納氧氣帳單
 */
export function getOxygenBillForDay(day: number): number {
  return OXYGEN_BILL_SCHEDULE[day] ?? 0;
}

/**
 * 判斷指定日期是否為斷電暴動夜
 * - 預設每第 5 天觸發（Day 5, 10, 15）
 * - 具備「高階駭客腦」特質時改為每第 4 天觸發（Day 4, 8, 12, 16）
 */
export function isRiotNight(day: number, selectedTraits: readonly TraitId[]): boolean {
  if (day <= 0) return false;
  const interval = selectedTraits.includes('hacker_brain') ? 4 : 5;
  return day % interval === 0;
}

/**
 * 依品質計算真實基礎估值
 */
export function calculateQualityValue(baseValue: number, quality: ItemQuality): number {
  const multiplier = quality === 'poor' ? 0.72 : quality === 'fine' ? 1.32 : 1.0;
  return Math.round(baseValue * multiplier);
}

/**
 * 計算玩家將商品賣給當前客人時的成交報價
 * 包含：派系偏好、聲望加成、特質加成（通緝慣犯 +15%、義體外科手翻新 +30%）、斷電暴動夜 ×2.0
 */
export function calculateSellPriceToCustomer(params: {
  item: GameItem;
  factionId: FactionId;
  factionRep: number;
  selectedTraits: readonly TraitId[];
  isRiot: boolean;
}): number {
  const { item, factionId, factionRep, selectedTraits, isRiot } = params;
  const faction = FACTIONS[factionId];

  let multiplier = faction.sellPriceBias;

  // 派系偏好加成
  if (faction.preferredItemIds.includes(item.templateId)) {
    multiplier *= 1.25;
  } else if (faction.preferredCategories.includes(item.category)) {
    multiplier *= 1.08;
  }

  // 派系聲望加成（每 10 點聲望 +3%，上限 +30%）
  const repBonus = Math.min(0.3, Math.max(-0.15, (factionRep / 10) * 0.03));
  multiplier *= 1 + repBonus;

  // 特質：通緝慣犯（所有黑市售價 +15%）
  if (selectedTraits.includes('wanted_felon')) {
    multiplier *= 1.15;
  }

  // 特質：義體外科手（翻新義體與改裝軍火售價 +30%）
  if (
    selectedTraits.includes('cyber_surgeon') &&
    (item.templateId === 'refurbished_cyber_arm' || item.templateId === 'mod_blaster')
  ) {
    multiplier *= 1.3;
  }

  // 斷電暴動夜全品項售價 ×2.0
  if (isRiot) {
    multiplier *= 2.0;
  }

  return Math.max(25, Math.round(item.trueValue * multiplier));
}

/**
 * 計算議價後的報價與耐心扣減
 * - 黑市老油條：耐心衰減減半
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

  // 基礎成功率 66%，隨已議價次數遞減，聲望略微加成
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
      // 壓低客人開價（每次砍 13%~18%，保底為原價 55%）
      const discount = 0.13 + rng() * 0.05;
      newOffer = Math.max(
        Math.round(customer.initialOffer * 0.55),
        Math.round(customer.currentOffer * (1 - discount)),
      );
    } else {
      // 抬高客人收購價（每次加 12%~18%，上限為原價 165%）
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
 * 評估 15 秒 AI 典獄長查房結算結果
 * 僅檢查「倉庫」內未藏入暗格的熱度 >= 40% 物品，並計算罰款與沒收清單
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
  // 未掃描前的表面估價會有 ±22% 誤差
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
    scannedSerial: scanned,
    scannedVoltage: scanned,
  };
}

/**
 * 生成下一位來到 W-404 防爆鐵窗的客人
 */
export function generateCustomer(params: {
  day: number;
  isRiot: boolean;
  alert: number;
  warehouse: readonly GameItem[];
  factionRep: Readonly<Record<FactionId, number>>;
  selectedTraits: readonly TraitId[];
  rng?: () => number;
}): Customer {
  const { day, isRiot, alert, warehouse, factionRep, selectedTraits, rng = Math.random } =
    params;

  const factionPool: FactionId[] = isRiot
    ? ['iron', 'noble', 'rebel', 'iron', 'rebel']
    : ['iron', 'noble', 'rebel', 'warden'];
  const factionId = factionPool[Math.floor(rng() * factionPool.length)];
  const faction = FACTIONS[factionId];

  const names = FACTION_CUSTOMER_NAMES[factionId];
  const name = names[Math.floor(rng() * names.length)];
  const greeting = faction.greetings[Math.floor(rng() * faction.greetings.length)];

  // 若倉庫有貨，有 52% 機率客人是前來收購；若無貨則一定是來兜售
  const wantToBuyFromPlayer = warehouse.length > 0 && rng() < 0.54;

  if (wantToBuyFromPlayer) {
    // 優先挑選該派系喜歡的倉庫商品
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

  // 客人兜售原料或贓物
  const sellPoolIds = [
    'cyber_arm',
    'military_battery',
    'encrypted_chip',
    'bio_mushrooms',
    'mutant_rat',
    'nutrient_pod',
    'gold_watch',
    'contraband_booze',
    'med_stim',
    'pure_water',
  ];
  const templateId = sellPoolIds[Math.floor(rng() * sellPoolIds.length)];

  // 獄警在非暴動夜有釣魚機率（隨警戒值上升）
  const stingChance =
    faction.canSting && !isRiot ? Math.min(0.42, 0.16 + alert * 0.003 + day * 0.01) : 0;
  const isSting = rng() < stingChance;

  const offeredItem = createGameItem(templateId, {
    isSting,
    heat: isSting ? Math.round(72 + rng() * 24) : undefined,
    rng,
  });

  // 客人兜售開價（釣魚貨會故意開超低價引誘玩家上鉤）
  const baseAsk = isSting
    ? Math.round(offeredItem.trueValue * (0.45 + rng() * 0.15))
    : Math.round(offeredItem.trueValue * faction.buyPriceBias * (0.72 + rng() * 0.28));
  const askPrice = Math.max(45, Math.round(baseAsk / 5) * 5);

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

/**
 * 將數值限制在 [min, max] 之間
 */
export function clampNumber(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
