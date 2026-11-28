import type {
  EndingId,
  FactionDefinition,
  FactionId,
  ItemTemplate,
  TraitDefinition,
  WholesaleEntry,
  WorkshopRecipe,
  WorkshopTrackId,
} from '../types/game';

/**
 * 18 天指數暴漲氧氣計費鎖帳單曲線（每 3 天結算一次）
 */
export const OXYGEN_BILL_SCHEDULE: Readonly<Record<number, number>> = {
  3: 500,
  6: 1200,
  9: 2800,
  12: 6500,
  15: 15000,
  18: 32000,
};

export const MAX_DAYS = 18;
export const ESCAPE_POD_COST = 50000;
export const KING_FUND_TARGET = 40000;
export const KING_INVEST_STEP = 5000;
export const REBEL_KEYS_TARGET = 3;
export const BASE_MAX_AP = 8;
export const BASE_STASH_CAPACITY = 3;
export const BASE_STARTING_CREDITS = 600;
export const HYDRA_AUTO_PIPE_COST = 650;
export const RAID_ALERT_THRESHOLD = 58;
export const HOT_ITEM_THRESHOLD = 40;
export const RAID_DURATION_SECONDS = 15;

/**
 * 8 項 Roguelike 開局特質（可用點數 >= 0 即可開局）
 */
export const TRAITS: readonly TraitDefinition[] = [
  {
    id: 'penniless',
    name: '赤貧開局',
    points: 3,
    summary: '初始 0 CR，贈 1 瓶冰川純水',
    effectDetail: '開局現金歸零，靠身上僅存的一瓶純水白手起家。',
  },
  {
    id: 'clean_hands',
    name: '潔癖雙手',
    points: 2,
    summary: '禁買熱度 >50% 贓物，每晚警戒 -5%',
    effectDetail: '拒絕高熱度黑貨（已掃描確認 >50% 時禁止收購），每晚降低 AI 懷疑。',
  },
  {
    id: 'wanted_felon',
    name: '通緝慣犯',
    points: 2,
    summary: '初始警戒 +20%，所有黑市售價 +15%',
    effectDetail: '全艦通緝名單常客，貨一擺上檯面就自帶黑道溢價。',
  },
  {
    id: 'former_plumber',
    name: '前任管線工',
    points: -2,
    summary: '免費海德拉自動導料管，每晚產 1 瓶純水',
    effectDetail: '開局直接改裝好冷卻管路，每日穩賺一瓶冰川純水。',
  },
  {
    id: 'cyber_surgeon',
    name: '義體外科手',
    points: -2,
    summary: '免費解鎖義體軍火台，0 爆炸且翻新售價 +30%',
    effectDetail: '熟練剪斷過載引信，翻新義體與改裝軍火額外增值 30%。',
  },
  {
    id: 'stash_architect',
    name: '暗格建築師',
    points: -1,
    summary: '鉛板暗格容量翻倍（3 → 6 格）',
    effectDetail: '鑿開雙層隔艙鉛板，面對 AI 突襲查房從容藏貨。',
  },
  {
    id: 'black_market_vet',
    name: '黑市老油條',
    points: -2,
    summary: '全派系初始聲望 +20，客人耐心衰減減半',
    effectDetail: '在塔爾塔羅斯混了十年，誰都知道你嘴硬心穩。',
  },
  {
    id: 'hacker_brain',
    name: '高階駭客腦',
    points: -3,
    summary: '免費解鎖地下礦機（1 台），每 4 天觸發暴動夜',
    effectDetail: '開局就有算力印鈔機，並能提前一天駭癱監控觸發雙倍暴動夜。',
  },
];

/**
 * 四大派系設定（透明去背立繪與交易偏好）
 */
export const FACTIONS: Readonly<Record<FactionId, FactionDefinition>> = {
  warden: {
    id: 'warden',
    name: 'AI 典獄長・機械獄警',
    shortName: '機械獄警',
    sprite: '/assets/npc_ai_guard.png',
    fallbackIcon: '🤖',
    accentClass: 'text-red-400',
    preferredCategories: ['consumable', 'cyber_arms'],
    preferredItemIds: ['pure_water', 'military_battery', 'encrypted_chip'],
    buyPriceBias: 0.9,
    sellPriceBias: 1.05,
    canSting: true,
    greetings: [
      '「W-404 掌櫃，例行巡檢順便出清幾件沒收品。手腳放乾淨點。」',
      '「中央伺服器的冷卻液又漏了。這批零件你自己估個價。」',
      '「別盯著我胸口的掃描燈，看看檯面上這玩意兒要不要收。」',
    ],
    haggleSuccessLines: [
      '「邏輯判定：該折價尚在損耗容許區間內。成交。」',
      '「算你懂規矩，少報幾十點能省下我填報銷單的時間。」',
    ],
    haggleFailLines: [
      '「警告：不當殺價行為已計入異常日誌。」',
      '「你的貪婪指數正在上升，掌櫃。」',
    ],
    dealAcceptLines: [
      '「交易完成。別讓我發現你私藏未登記違禁品。」',
      '「帳目已覆寫，下一班巡邏見。」',
    ],
    shooLines: ['「拒絕配合？你的艙門編號已被標記。」'],
  },
  iron: {
    id: 'iron',
    name: '鐵腕義體幫',
    shortName: '鐵腕幫',
    sprite: '/assets/npc_iron_limb.png',
    fallbackIcon: '🦾',
    accentClass: 'text-amber-400',
    preferredCategories: ['cyber_arms', 'consumable'],
    preferredItemIds: [
      'refurbished_cyber_arm',
      'mod_blaster',
      'contraband_booze',
      'med_stim',
    ],
    buyPriceBias: 1.0,
    sellPriceBias: 1.22,
    canSting: false,
    greetings: [
      '「嘿老兄，昨晚幫裡火拚拆下來的，還熱乎著呢！」',
      '「我這條液壓臂快卡死了，有沒有翻新貨或烈酒頂一下？」',
      '「別問這東西從誰肩膀上拔的，開個乾脆價！」',
    ],
    haggleSuccessLines: [
      '「靠，你這黑心鬼嘴真硬……行吧，兄弟們等著喝酒。」',
      '「算你狠！下次幫派搶到好貨先給你留著。」',
    ],
    haggleFailLines: [
      '「開什麼玩笑？這點錢連機油都買不起！」',
      '「再砍價我把你鐵窗焊死！」',
    ],
    dealAcceptLines: [
      '「爽快！W-404 果然夠意思。」',
      '「信用點到帳，貨兩清！」',
    ],
    shooLines: ['「切，浪費老子時間，走人！」'],
  },
  noble: {
    id: 'noble',
    name: '上層白領貴族',
    shortName: '上層貴族',
    sprite: '/assets/npc_aristocrat.png',
    fallbackIcon: '🎩',
    accentClass: 'text-cyan-300',
    preferredCategories: ['consumable', 'bio_hydro'],
    preferredItemIds: [
      'pure_water',
      'golden_mutant_rat',
      'lab_neuro_reagent',
      'gold_watch',
      'contraband_booze',
    ],
    buyPriceBias: 1.12,
    sellPriceBias: 1.38,
    canSting: false,
    greetings: [
      '「咳……B4 區的空氣真令人窒息。你這裡有真正的冰川純水嗎？」',
      '「我因為『財務誤會』暫住貴艦，這些私人物品只賣給識貨的人。」',
      '「上層餐廳的合成湯簡直是豬食，給我來點高級貨。」',
    ],
    haggleSuccessLines: [
      '「粗魯的還價方式……罷了，本紳士不跟小錢計較。」',
      '「看在你手藝還算體面的份上，就依你吧。」',
    ],
    haggleFailLines: [
      '「荒謬！你知道這在上層星區值多少個零嗎？」',
      '「別把下層垃圾場的討價還價用在這裡！」',
    ],
    dealAcceptLines: [
      '「優雅的交易，希望這批貨配得上它的價碼。」',
      '「這才像話，替我保密。」',
    ],
    shooLines: ['「真是不可理喻的野蠻維修工！」'],
  },
  rebel: {
    id: 'rebel',
    name: '斷鎖者反抗軍',
    shortName: '斷鎖者',
    sprite: '/assets/npc_rebel_hacker.png',
    fallbackIcon: '🕶️',
    accentClass: 'text-emerald-400',
    preferredCategories: ['cyber_arms', 'contraband', 'bio_hydro'],
    preferredItemIds: [
      'mod_blaster',
      'military_battery',
      'encrypted_chip',
      'lab_neuro_reagent',
      'med_stim',
    ],
    buyPriceBias: 0.94,
    sellPriceBias: 1.28,
    canSting: false,
    greetings: [
      '「監控訊號我幫你遮蔽了 40 秒。我們急需軍規硬體和加密晶片。」',
      '「想離開這艘鐵棺材嗎？給我們供貨，密鑰不會少了你的份。」',
      '「剛從主機房通風口摸出來的貨，你敢不敢吃下？」',
    ],
    haggleSuccessLines: [
      '「行，為了推翻塔爾塔羅斯，這筆帳我們認了。」',
      '「你比獄警還精明，成交。」',
    ],
    haggleFailLines: [
      '「我們是在搞起義，不是在開慈善拍賣會！」',
      '「這價錢太黑，連革命經費都要被你榨乾了。」',
    ],
    dealAcceptLines: [
      '「好貨！等斷鎖信號一響，B4 區第一個開門。」',
      '「收到，這批物資能救回三個牢房的兄弟。」',
    ],
    shooLines: ['「算了，等你想清楚誰才是敵人再談。」'],
  },
};

/**
 * 14 種多標籤商品與加工產物（完整對應 12 張透明去背圖與進階變體）
 */
export const ITEM_TEMPLATES: readonly ItemTemplate[] = [
  {
    id: 'cyber_arm',
    name: '報廢義體手臂',
    sprite: '/assets/item_cyber_arm.png',
    fallbackIcon: '🦾',
    category: 'cyber_arms',
    baseValue: 220,
    heatRange: [18, 62],
    canOverload: true,
    description: '沾滿機油的工業義臂，可拆裝翻新或改裝脈衝槍。',
  },
  {
    id: 'refurbished_cyber_arm',
    name: '精良翻新義體',
    sprite: '/assets/item_cyber_arm.png',
    fallbackIcon: '✨',
    category: 'cyber_arms',
    baseValue: 740,
    heatRange: [0, 0],
    canOverload: false,
    isRefurbished: true,
    description: '重新焊線並抹除追蹤碼的高階翻新義體，0% 熱度搶手貨。',
  },
  {
    id: 'pure_water',
    name: '100% 冰川純水',
    sprite: '/assets/item_pure_water.png',
    fallbackIcon: '💧',
    category: 'consumable',
    baseValue: 240,
    heatRange: [0, 12],
    canOverload: false,
    description: '標籤寫著「北澤冰川特供」，千萬別問原料來自哪條管線。',
  },
  {
    id: 'military_battery',
    name: '軍規高能電池',
    sprite: '/assets/item_military_battery.png',
    fallbackIcon: '🔋',
    category: 'cyber_arms',
    baseValue: 420,
    heatRange: [35, 82],
    canOverload: true,
    isRebelKeyGear: true,
    description: '獄警重武裝專用高壓電芯，可拼裝改裝脈衝槍或支援反抗軍。',
  },
  {
    id: 'encrypted_chip',
    name: '加密限制晶片',
    sprite: '/assets/item_encrypted_chip.png',
    fallbackIcon: '💾',
    category: 'contraband',
    baseValue: 480,
    heatRange: [45, 92],
    canOverload: true,
    isRebelKeyGear: true,
    description: '主控室流出的權限晶片，可投入地下礦機擴充算力或交給斷鎖者。',
  },
  {
    id: 'bio_mushrooms',
    name: '通風管螢光菌菇',
    sprite: '/assets/item_bio_mushrooms.png',
    fallbackIcon: '🍄',
    category: 'bio_hydro',
    baseValue: 185,
    heatRange: [10, 38],
    canOverload: false,
    description: '潮濕冷卻管壁長出的微毒發光菌，配藥與生化提煉核心材料。',
  },
  {
    id: 'lab_neuro_reagent',
    name: '實驗室級神經試劑',
    sprite: '/assets/item_bio_mushrooms.png',
    fallbackIcon: '🧪',
    category: 'bio_hydro',
    baseValue: 1280,
    heatRange: [18, 35],
    canOverload: false,
    isRefurbished: true,
    description: '純水與螢光菌菇高壓萃煉的頂級神經強化劑，貴族與駭客搶破頭。',
  },
  {
    id: 'mutant_rat',
    name: '變異實驗鼠',
    sprite: '/assets/item_mutant_rat.png',
    fallbackIcon: '🐀',
    category: 'bio_hydro',
    baseValue: 210,
    heatRange: [5, 25],
    canOverload: false,
    description: '養在倉庫裡每晚自動產出鼠糞廢液，兩隻還能雜交出暴利品種。',
  },
  {
    id: 'golden_mutant_rat',
    name: '金眼基因變異鼠',
    sprite: '/assets/item_mutant_rat.png',
    fallbackIcon: '👑',
    category: 'bio_hydro',
    baseValue: 1980,
    heatRange: [10, 28],
    canOverload: false,
    isRefurbished: true,
    description: '上層貴族瘋搶的珍稀寵物鼠，自帶金色螢光瞳孔與高貴氣質。',
  },
  {
    id: 'contraband_booze',
    name: '牢房私釀烈酒',
    sprite: '/assets/item_contraband_booze.png',
    fallbackIcon: '🥃',
    category: 'consumable',
    baseValue: 460,
    heatRange: [20, 48],
    canOverload: false,
    description: '用營養果與散熱銅管蒸餾出的 70 度深空燒刀子。',
  },
  {
    id: 'med_stim',
    name: '黑市神經麻醉針',
    sprite: '/assets/item_med_stim.png',
    fallbackIcon: '💉',
    category: 'consumable',
    baseValue: 540,
    heatRange: [25, 58],
    canOverload: false,
    description: '一針止痛兼提神，鐵腕幫火拚與反抗軍突圍必備。',
  },
  {
    id: 'mod_blaster',
    name: '土製改裝脈衝槍',
    sprite: '/assets/item_mod_blaster.png',
    fallbackIcon: '🔫',
    category: 'cyber_arms',
    baseValue: 1720,
    heatRange: [52, 85],
    canOverload: false,
    isRebelKeyGear: true,
    isRefurbished: true,
    description: '用報廢義體與軍規電池焊接的重火器，斷電暴動夜翻倍暴利！',
  },
  {
    id: 'nutrient_pod',
    name: '水培營養果膠囊',
    sprite: '/assets/item_nutrient_pod.png',
    fallbackIcon: '🫛',
    category: 'bio_hydro',
    baseValue: 110,
    heatRange: [0, 15],
    canOverload: false,
    description: '監獄農場流出的高蛋白濃縮果實，私酒與基因養鼠必備原料。',
  },
  {
    id: 'gold_watch',
    name: '貴族走私懷錶',
    sprite: '/assets/item_gold_watch.png',
    fallbackIcon: '⌚',
    category: 'contraband',
    baseValue: 640,
    heatRange: [48, 96],
    canOverload: false,
    description: '鑲嵌星塵藍寶石的古董機械錶，洗白後價值連城。',
  },
];

export const ITEM_MAP: Readonly<Record<string, ItemTemplate>> = Object.fromEntries(
  ITEM_TEMPLATES.map((t) => [t.id, t]),
);

/**
 * 6 大黑工坊流派設定
 */
export interface WorkshopTrackMeta {
  id: WorkshopTrackId;
  name: string;
  unlockCost: number;
  sprite: string;
  fallbackIcon: string;
  tagline: string;
}

export const WORKSHOP_TRACKS: readonly WorkshopTrackMeta[] = [
  {
    id: 'hydra',
    name: '海德拉廢液提純器',
    unlockCost: 0,
    sprite: '/assets/item_hydra_purifier.png',
    fallbackIcon: '🚰',
    tagline: '冷卻液與鼠糞零成本煉成「北澤冰川純水」',
  },
  {
    id: 'cyber_armory',
    name: '義體拆裝與土製軍火台',
    unlockCost: 250,
    sprite: '/assets/item_mod_blaster.png',
    fallbackIcon: '🔧',
    tagline: '翻新報廢義體洗白，或拼裝 1,720+ CR 改裝脈衝槍',
  },
  {
    id: 'bio_rat_lab',
    name: '通風管養鼠與基因雜交槽',
    unlockCost: 500,
    sprite: '/assets/item_mutant_rat.png',
    fallbackIcon: '🧬',
    tagline: '雜交金眼變異鼠與實驗室神經試劑，穩產鼠糞原料',
  },
  {
    id: 'distillery',
    name: '私酒蒸餾與麻醉配藥台',
    unlockCost: 350,
    sprite: '/assets/item_contraband_booze.png',
    fallbackIcon: '⚗️',
    tagline: '低價原料高週轉加工私釀烈酒與神經麻醉針',
  },
  {
    id: 'mining_rig',
    name: '地下算力礦機架',
    unlockCost: 550,
    sprite: '/assets/prop_mining_rig.png',
    fallbackIcon: '🖥️',
    tagline: '投入加密限制晶片擴充礦機，每台每晚被動產 +380 CR',
  },
  {
    id: 'degausser',
    name: '電磁消磁洗白箱',
    unlockCost: 450,
    sprite: '/assets/tool_voltage_clamp.png',
    fallbackIcon: '🧲',
    tagline: '抹除高熱度贓物追蹤碼、估值 +30%、AI 警戒 -10%',
  },
];

/**
 * 工坊加工配方表
 */
export const WORKSHOP_RECIPES: readonly WorkshopRecipe[] = [
  {
    id: 'refurbish_arm',
    trackId: 'cyber_armory',
    name: '翻新報廢義體',
    apCost: 1,
    creditCost: 0,
    requiredItems: ['cyber_arm'],
    outputItemId: 'refurbished_cyber_arm',
    outputQuality: 'fine',
    outputZeroHeat: true,
    description: '拆解焊線清零熱度（若有⚡過載且無外科手特質，會引爆損失 180 CR）',
  },
  {
    id: 'craft_blaster',
    trackId: 'cyber_armory',
    name: '拼裝土製改裝脈衝槍',
    apCost: 2,
    creditCost: 0,
    requiredItems: ['cyber_arm', 'military_battery'],
    outputItemId: 'mod_blaster',
    outputQuality: 'fine',
    description: '報廢義體 + 軍規電池 → 高殺傷脈衝槍（斷電暴動夜雙倍暴利！）',
  },
  {
    id: 'breed_golden_rat',
    trackId: 'bio_rat_lab',
    name: '雜交金眼基因變異鼠',
    apCost: 2,
    creditCost: 0,
    requiredItems: ['mutant_rat', 'mutant_rat', 'nutrient_pod'],
    outputItemId: 'golden_mutant_rat',
    outputQuality: 'fine',
    bonusRatWaste: 2,
    description: '2 變異鼠 + 營養果 → 1,980+ CR 金眼珍稀鼠（附贈 2 份鼠糞）',
  },
  {
    id: 'synth_neuro_reagent',
    trackId: 'bio_rat_lab',
    name: '萃煉實驗室級神經試劑',
    apCost: 2,
    creditCost: 0,
    requiredItems: ['pure_water', 'bio_mushrooms'],
    outputItemId: 'lab_neuro_reagent',
    outputQuality: 'fine',
    description: '冰川純水 + 螢光菌菇 → 1,280+ CR 頂級生化試劑',
  },
  {
    id: 'brew_booze',
    trackId: 'distillery',
    name: '蒸餾牢房私釀烈酒',
    apCost: 1,
    creditCost: 0,
    requiredItems: ['nutrient_pod'],
    outputItemId: 'contraband_booze',
    outputQuality: 'standard',
    description: '水培營養果 → 460+ CR 深空私釀烈酒',
  },
  {
    id: 'mix_med_stim',
    trackId: 'distillery',
    name: '調配黑市神經麻醉針',
    apCost: 1,
    creditCost: 0,
    requiredItems: ['bio_mushrooms'],
    outputItemId: 'med_stim',
    outputQuality: 'standard',
    description: '螢光菌菇 → 540+ CR 戰場級神經麻醉針',
  },
];

/**
 * 王哥地下批發商店（原料與設施升級）
 */
export const WHOLESALE_CATALOG: readonly WholesaleEntry[] = [
  {
    id: 'buy_nutrient_pod',
    name: '水培營養果膠囊',
    price: 90,
    sprite: '/assets/item_nutrient_pod.png',
    fallbackIcon: '🫛',
    type: 'material',
    itemTemplateId: 'nutrient_pod',
    description: '釀酒與基因養鼠必備低價原料（0% 熱度）',
  },
  {
    id: 'buy_cyber_arm',
    name: '報廢義體手臂',
    price: 150,
    sprite: '/assets/item_cyber_arm.png',
    fallbackIcon: '🦾',
    type: 'material',
    itemTemplateId: 'cyber_arm',
    description: '低熱度報廢料，適合翻新或焊接改裝脈衝槍',
  },
  {
    id: 'buy_bio_mushrooms',
    name: '通風管螢光菌菇',
    price: 160,
    sprite: '/assets/item_bio_mushrooms.png',
    fallbackIcon: '🍄',
    type: 'material',
    itemTemplateId: 'bio_mushrooms',
    description: '配藥與神經試劑核心菌材',
  },
  {
    id: 'buy_mutant_rat',
    name: '變異實驗鼠',
    price: 180,
    sprite: '/assets/item_mutant_rat.png',
    fallbackIcon: '🐀',
    type: 'material',
    itemTemplateId: 'mutant_rat',
    description: '放倉庫每晚自動產鼠糞廢液，湊兩隻即可雜交',
  },
  {
    id: 'upgrade_stash',
    name: '擴充鉛板暗格 (+2 格)',
    price: 400,
    sprite: '/assets/tool_serial_reader.png',
    fallbackIcon: '🗄️',
    type: 'upgrade',
    upgradeId: 'expand_stash',
    description: '永久增加 2 格 AI 掃描盲區暗格容量',
  },
  {
    id: 'upgrade_caffeine',
    name: '咖啡因靜脈泵 (AP 上限 +2)',
    price: 550,
    sprite: '/assets/item_med_stim.png',
    fallbackIcon: '⚡',
    type: 'upgrade',
    upgradeId: 'caffeine_pump',
    description: '永久提升每日行動點上限 +2，並立即補滿 2 AP',
  },
  {
    id: 'upgrade_jammer',
    name: '一次性訊號干擾器 (警戒 -28%)',
    price: 320,
    sprite: '/assets/tool_spectral_scanner.png',
    fallbackIcon: '📡',
    type: 'upgrade',
    upgradeId: 'signal_jammer',
    description: '立即干擾 B4 區感測器，大幅壓低 AI 警戒值 28%',
  },
];

/**
 * 3 件實體鑑定工具資料
 */
export const APPRAISAL_TOOLS = [
  {
    id: 'spectral' as const,
    name: '光譜掃描儀',
    apCost: 1,
    sprite: '/assets/tool_spectral_scanner.png',
    fallbackIcon: '🔬',
    effect: '揭露品質與真實估值',
  },
  {
    id: 'serial' as const,
    name: '序號讀卡機',
    apCost: 1,
    sprite: '/assets/tool_serial_reader.png',
    fallbackIcon: '📟',
    effect: '揭露贓物熱度與獄警釣魚',
  },
  {
    id: 'voltage' as const,
    name: '負載測試夾',
    apCost: 1,
    sprite: '/assets/tool_voltage_clamp.png',
    fallbackIcon: '⚡',
    effect: '揭露過載易爆風險',
  },
] as const;

/**
 * 黑市廣播條循環播報（賽博監獄世界觀）
 */
export const BROADCAST_MESSAGES: readonly string[] = [
  '【塔爾塔羅斯-09 廣播】氧氣計費鎖每 3 日自動扣款，餘額不足者將執行強制低溫休眠。',
  '【B4 黑市快訊】上層貴族高價收購「北澤冰川純水」與金眼變異鼠，出手闊綽。',
  '【鐵腕幫暗號】報廢義體 + 軍規電池 = 脈衝槍，斷電暴動夜全場售價翻倍！',
  '【警備通報】AI 典獄長警戒達 58% 以上將隨時突襲查房，請於 15 秒內藏好高熱度贓物。',
  '【王哥批發】缺營養果、變異鼠或暗格空間？右欄第四頁隨時現金提貨。',
];

/**
 * 四重終局劇本資料
 */
export const ENDINGS_META: Readonly<
  Record<
    EndingId,
    {
      id: EndingId;
      title: string;
      subtitle: string;
      epilogue: string;
      victory: boolean;
      sprite: string;
      fallbackIcon: string;
    }
  >
> = {
  escape_pod: {
    id: 'escape_pod',
    title: '結局 A《買票離場》',
    subtitle: '私人逃生艙已彈射離艦',
    epilogue:
      '你用 50,000 CR 買通了主船塢最貪婪的自動閥門。當塔爾塔羅斯-09 號的紅燈在舷窗外縮成一顆暗紅星點，你靠在逃生艙真皮座椅裡，抿了一口真正的冰川水——這次絕對不是鼠糞煉的。',
    victory: true,
    sprite: '/assets/prop_escape_pod.png',
    fallbackIcon: '🚀',
  },
  new_king: {
    id: 'new_king',
    title: '結局 B《塔爾塔羅斯的新王》',
    subtitle: 'B4 至 A1 區地下金融全面掌控',
    epilogue:
      '累計注資 40,000 CR 後，整個監獄艦的管線、酒桶、義體診所與獄警加班費全握在你手裡。AI 典獄長甚至自動把 W-404 標記為「VIP 行政艙」——誰還需要越獄？這艘艦現在姓你的姓。',
    victory: true,
    sprite: '/assets/cover_16x9.jpg',
    fallbackIcon: '👑',
  },
  rebel_uprising: {
    id: 'rebel_uprising',
    title: '結局 C《斷鎖起義》',
    subtitle: '三枚主控密鑰同步解鎖',
    epilogue:
      '當第三批關鍵軍資交到斷鎖者手中，整艘塔爾塔羅斯-09 號的閘門在零點同時彈開。AI 典獄長的紅眼瞬間熄滅，你在歡呼聲中拔下氧氣計費鎖，率領全艦囚犯改寫航線直奔自由星域。',
    victory: true,
    sprite: '/assets/npc_rebel_hacker.png',
    fallbackIcon: '🔓',
  },
  oxygen_zero: {
    id: 'oxygen_zero',
    title: '結局 D《氧氣歸零／永久冷凍》',
    subtitle: '計費鎖切斷供氧，進入長期休眠',
    epilogue:
      '冰冷的氮氣白霧從 W-404 通風口灌入，櫃檯上的掃描儀緩緩暗了下去。AI 廣播冷漠地宣讀你的欠費與違禁紀錄——下一次解凍，也許是在三百年後的廢船回收場。',
    victory: false,
    sprite: '/assets/prop_ai_drone.png',
    fallbackIcon: '❄️',
  },
};

export const QUALITY_LABELS: Readonly<Record<'poor' | 'standard' | 'fine', string>> = {
  poor: '劣質',
  standard: '標準',
  fine: '精良',
};

export const CATEGORY_LABELS: Readonly<
  Record<'consumable' | 'cyber_arms' | 'bio_hydro' | 'contraband', string>
> = {
  consumable: '純水菸酒醫療',
  cyber_arms: '義體軍火',
  bio_hydro: '生物水培',
  contraband: '高危贓物',
};

/** 派系隨機客人稱謂 */
export const FACTION_CUSTOMER_NAMES: Readonly<Record<FactionId, readonly string[]>> = {
  warden: ['巡邏單元 K-07', '稽查機 MK-IV', '監控長官 09-B', '警備型衛哨 #14'],
  iron: ['獨眼老鐵', '液壓阿猛', '鋸齒阿凱', '銅臂阿霞'],
  noble: ['馮・克萊恩男爵', '維多利亞夫人', '塞巴斯蒂安董事', '阿爾貝托爵士'],
  rebel: ['暗碼零號', '斷線渡鴉', '脈衝小魚', '黑帽瓦礫'],
};
