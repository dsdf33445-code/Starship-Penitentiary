import type {
  AchievementDef,
  CyberModDef,
  DailyEventDef,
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
export const SUBDERMAL_RAID_DURATION_SECONDS = 22;
export const PAWN_TERM_DAYS = 3;
export const PAWN_INTEREST_RATE = 0.35;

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
    effectDetail: '拒絕高熱度黑貨，每晚額外降低 5% AI 懷疑。',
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
    effectDetail: '熟練剪斷過載引信，翻新義體、義眼與改裝軍火額外增值 30%。',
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
 * 八大角色與派系設定（完整對應 8 張透明去背立繪）
 */
export const FACTIONS: Readonly<Record<FactionId, FactionDefinition>> = {
  warden: {
    id: 'warden',
    name: 'AI 典獄長・機械獄警',
    shortName: '機械獄警',
    roleDesc: '監獄艦執法單位，巡檢出清沒收品並偶爾埋設釣魚陷阱。',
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
    dealAcceptLines: ['「交易完成。別讓我發現你私藏未登記違禁品。」'],
    shooLines: ['「拒絕配合？你的艙門編號已被標記。」'],
  },
  iron: {
    id: 'iron',
    name: '鐵腕義體幫',
    shortName: '鐵腕幫',
    roleDesc: 'B4 區地下武裝勢力，高價大量收購翻新義體、烈酒、麻醉針與脈衝槍。',
    sprite: '/assets/npc_iron_limb.png',
    fallbackIcon: '🦾',
    accentClass: 'text-amber-400',
    preferredCategories: ['cyber_arms', 'consumable'],
    preferredItemIds: [
      'refurbished_cyber_arm',
      'refurbished_cyber_eye',
      'mod_blaster',
      'contraband_booze',
      'med_stim',
    ],
    buyPriceBias: 1.0,
    sellPriceBias: 1.24,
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
    dealAcceptLines: ['「爽快！W-404 果然夠意思。」'],
    shooLines: ['「切，浪費老子時間，走人！」'],
  },
  noble: {
    id: 'noble',
    name: '上層白領貴族',
    shortName: '上層貴族',
    roleDesc: '因星際金融詐欺暫住重刑艙的權貴，天價收購純水、假釋積分卡、金眼鼠與星海永生液。',
    sprite: '/assets/npc_aristocrat.png',
    fallbackIcon: '🎩',
    accentClass: 'text-cyan-300',
    preferredCategories: ['consumable', 'bio_hydro', 'contraband'],
    preferredItemIds: [
      'pure_water',
      'fake_parole',
      'golden_mutant_rat',
      'star_elixir',
      'gold_watch',
    ],
    buyPriceBias: 1.12,
    sellPriceBias: 1.4,
    canSting: false,
    greetings: [
      '「咳……B4 區的空氣真令人窒息。你這裡有真正的冰川純水或假釋積分卡嗎？」',
      '「我因『財務誤會』暫住貴艦，這些私人物品只賣給識貨的人。」',
      '「上層餐廳的合成湯簡直是豬食，給我來點頂級奢侈貨。」',
    ],
    haggleSuccessLines: [
      '「粗魯的還價方式……罷了，本紳士不跟小錢計較。」',
      '「看在你手藝還算體面的份上，就依你吧。」',
    ],
    haggleFailLines: [
      '「荒謬！你知道這在上層星區值多少個零嗎？」',
      '「別把下層垃圾場的討價還價用在這裡！」',
    ],
    dealAcceptLines: ['「優雅的交易，替我保密。」'],
    shooLines: ['「真是不可理喻的野蠻維修工！」'],
  },
  rebel: {
    id: 'rebel',
    name: '斷鎖者反抗軍',
    shortName: '斷鎖者',
    roleDesc: '暗中策劃全艦起義的地下組織，收購軍火、加密晶片、EMP 與神經試劑，並回贈主控密鑰卡。',
    sprite: '/assets/npc_rebel_hacker.png',
    fallbackIcon: '🕶️',
    accentClass: 'text-emerald-400',
    preferredCategories: ['cyber_arms', 'contraband'],
    preferredItemIds: [
      'mod_blaster',
      'military_battery',
      'encrypted_chip',
      'emp_grenade',
      'lab_neuro_reagent',
    ],
    buyPriceBias: 0.94,
    sellPriceBias: 1.3,
    canSting: false,
    greetings: [
      '「監控訊號我幫你遮蔽了 40 秒。我們急需軍火、EMP 與加密晶片。」',
      '「想推翻塔爾塔羅斯嗎？交給我們關鍵軍資，主控密鑰卡不會少了你的份。」',
      '「剛從主機房通風口摸出來的貨，你敢不敢吃下？」',
    ],
    haggleSuccessLines: [
      '「行，為了推翻 AI 典獄長，這筆帳我們認了。」',
      '「你比獄警還精明，成交。」',
    ],
    haggleFailLines: ['「我們是在搞起義，不是在開慈善拍賣會！」'],
    dealAcceptLines: ['「好貨！等斷鎖信號一響，B4 區第一個開門。」'],
    shooLines: ['「算了，等你想清楚誰才是敵人再談。」'],
  },
  wang: {
    id: 'wang',
    name: '地下批發商「王哥」',
    shortName: '王哥',
    roleDesc: '常駐批發終端的軍需販子，偶爾親自提著清倉尾貨上門特賣。',
    sprite: '/assets/npc_wang_wholesale.png',
    fallbackIcon: '🧳',
    accentClass: 'text-orange-300',
    preferredCategories: ['consumable', 'cyber_arms'],
    preferredItemIds: ['contraband_booze', 'refurbished_cyber_arm', 'gold_watch'],
    buyPriceBias: 0.78,
    sellPriceBias: 1.08,
    canSting: false,
    greetings: [
      '「老弟！剛截胡一批清倉貨，只算你友情批發價，要不順便開張當票？」',
      '「別光顧著在終端下單，王哥今天親自送便宜貨上門啦！」',
    ],
    haggleSuccessLines: ['「行行行，給老主顧再抹個零頭，交個朋友！」'],
    haggleFailLines: ['「這已經是進貨底價了，再砍王哥要喝冷卻液維生了！」'],
    dealAcceptLines: ['「跟老弟做生意就是痛快！」'],
    shooLines: ['「沒事，批發系統裡隨時找得到我！」'],
  },
  doc: {
    id: 'doc',
    name: '黑醫「陳博士」',
    shortName: '陳博士',
    roleDesc: '前聯邦生化囚犯，專收變異鼠、異星孢子與神經試劑，並操刀主角自我義體改造。',
    sprite: '/assets/npc_corrupt_doc.png',
    fallbackIcon: '🩺',
    accentClass: 'text-teal-300',
    preferredCategories: ['bio_hydro', 'consumable'],
    preferredItemIds: [
      'alien_spore',
      'golden_mutant_rat',
      'lab_neuro_reagent',
      'star_elixir',
      'mutant_rat',
      'cyber_eye',
    ],
    buyPriceBias: 0.96,
    sellPriceBias: 1.42,
    canSting: false,
    greetings: [
      '「手套剛消完毒……你有新鮮的異星孢子、變異鼠或神經試劑嗎？」',
      '「順便提醒，若你弄到軍規義眼，找我動刀裝上包準看穿獄警釣魚。」',
    ],
    haggleSuccessLines: ['「為了學術研究……好吧，這個價格我可以報帳。」'],
    haggleFailLines: ['「你對生物樣本的定價簡直比截肢還殘忍。」'],
    dealAcceptLines: ['「完美樣本！今晚的解剖台又有新樂子了。」'],
    shooLines: ['「需要安裝義體改造時，我在『當票與改造』頁等你。」'],
  },
  smuggler: {
    id: 'smuggler',
    name: '深空走私船長「紅雀」',
    shortName: '船長紅雀',
    roleDesc: '每 3 天趁換班死角靠港一次，開出 2.2x–3.0x 暴利限時拍賣大單。',
    sprite: '/assets/npc_smuggler_captain.png',
    fallbackIcon: '🏴‍☠️',
    accentClass: 'text-rose-400',
    preferredCategories: ['contraband', 'cyber_arms', 'bio_hydro'],
    preferredItemIds: [
      'star_elixir',
      'fake_parole',
      'mod_blaster',
      'golden_mutant_rat',
      'refurbished_cyber_eye',
    ],
    buyPriceBias: 1.05,
    sellPriceBias: 1.55,
    canSting: false,
    greetings: [
      '「貨艙只開兩小時！高檔貨直接看我的限時拍賣清單，2.2 到 3 倍現鈔結算！」',
      '「塔爾塔羅斯這鬼地方，只有 W-404 拿得出外星域要的硬貨。」',
    ],
    haggleSuccessLines: ['「哈哈，夠膽識！看在老交情份上讓一步。」'],
    haggleFailLines: ['「別挑戰星際走私船長的底線，貨船不等人的。」'],
    dealAcceptLines: ['「裝箱起飛！三天後同一時間再會！」'],
    shooLines: ['「錯過這班船，下次靠港得等三天後囉。」'],
  },
  scavenger: {
    id: 'scavenger',
    name: '通風管拾荒瘋子「老鼠傑克」',
    shortName: '老鼠傑克',
    roleDesc: '整天鑽行通風管的怪人，專賣超低價「未標記走私盲盒箱」與肥碩變異鼠。',
    sprite: '/assets/npc_crazy_scavenger.png',
    fallbackIcon: '🕳️',
    accentClass: 'text-lime-400',
    preferredCategories: ['bio_hydro', 'consumable'],
    preferredItemIds: ['nutrient_pod', 'pure_water', 'contraband_booze'],
    buyPriceBias: 0.75,
    sellPriceBias: 1.0,
    canSting: false,
    greetings: [
      '「嘻嘻嘻……在 B7 垃圾壓縮口撿到一個沒拆封的走私盲盒，敢不敢賭一把？」',
      '「噓！通風管裡的老鼠都在唱歌，這箱子晃起來有金屬聲喔！」',
    ],
    haggleSuccessLines: ['「好好好，賣你賣你！給我幾枚硬幣買營養膏就行！」'],
    haggleFailLines: ['「不賣不賣！這箱子說不定藏著典獄長的假牙呢！」'],
    dealAcceptLines: ['「嘻嘻！祝你撬開別炸掉眉毛喔！」'],
    shooLines: ['「哼，傑克爬回通風管跟老鼠玩去囉！」'],
  },
};

export const FACTION_LIST: readonly FactionDefinition[] = Object.values(FACTIONS);

/**
 * 完整 22 款商品圖鑑（完整對應全部透明去背道具資產與進階工坊產物）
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
    description: '沾滿機油的工業義臂，可翻新洗白或拼裝土製改裝脈衝槍。',
  },
  {
    id: 'refurbished_cyber_arm',
    name: '精良翻新義體',
    sprite: '/assets/item_cyber_arm.png',
    fallbackIcon: '✨',
    category: 'cyber_arms',
    baseValue: 760,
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
    description: '獄警重武裝專用高壓電芯，可拼裝脈衝槍或 EMP 手雷。',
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
    description: '主控室流出的權限晶片，可擴充礦機、偽造假釋卡或製 EMP。',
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
    description: '純水與螢光菌菇高壓萃煉的頂級神經強化劑，也用於生化肝臟改造。',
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
    description: '養在倉庫裡每晚自動產出鼠糞廢液，兩隻可雜交金眼珍稀鼠。',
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
    description: '上層貴族瘋搶的珍稀寵物鼠，亦是合成「星海永生液」的關鍵素材。',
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
    description: '報廢義體與軍規電池焊接的重火器，斷電暴動夜翻倍暴利！',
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
    baseValue: 680,
    heatRange: [48, 96],
    canOverload: false,
    description: '鑲嵌星塵藍寶石的古董機械錶，消磁洗白後價值連城。',
  },
  {
    id: 'mystery_crate',
    name: '未標記走私盲盒箱',
    sprite: '/assets/item_mystery_crate.png',
    fallbackIcon: '🎁',
    category: 'contraband',
    baseValue: 300,
    heatRange: [20, 55],
    canOverload: false,
    isMysteryCrate: true,
    description: '在倉庫花 1 AP 撬開：隨機抽出軍規義眼、異星孢子、懷錶或過載廢鐵！',
  },
  {
    id: 'fake_parole',
    name: '偽造假釋積分卡',
    sprite: '/assets/item_fake_parole.png',
    fallbackIcon: '🪪',
    category: 'contraband',
    baseValue: 2280,
    heatRange: [42, 74],
    canOverload: false,
    isRefurbished: true,
    description: '地下算力假證台偽造的 A 級減刑憑證，上層貴族 2,200+ CR 搶破頭！',
  },
  {
    id: 'cyber_eye',
    name: '軍規高階義眼模組',
    sprite: '/assets/item_cyber_eye.png',
    fallbackIcon: '👁️',
    category: 'cyber_arms',
    baseValue: 620,
    heatRange: [30, 72],
    canOverload: true,
    description: '可翻新轉賣，或交給陳博士植入自身，永久免費透視獄警釣魚陷阱！',
  },
  {
    id: 'refurbished_cyber_eye',
    name: '精校高階義眼',
    sprite: '/assets/item_cyber_eye.png',
    fallbackIcon: '🔭',
    category: 'cyber_arms',
    baseValue: 1480,
    heatRange: [0, 0],
    canOverload: false,
    isRefurbished: true,
    description: '重新校準光學感測器的 0% 熱度頂級義眼，鐵腕幫與走私船長最愛。',
  },
  {
    id: 'alien_spore',
    name: '深空異星孢子罐',
    sprite: '/assets/item_alien_spore.png',
    fallbackIcon: '🧫',
    category: 'bio_hydro',
    baseValue: 960,
    heatRange: [55, 88],
    canOverload: false,
    description: '從廢棄星艦艙壁刮下的未知共生孢子，可合成終極「星海永生液」。',
  },
  {
    id: 'star_elixir',
    name: '星海永生液',
    sprite: '/assets/item_alien_spore.png',
    fallbackIcon: '🌌',
    category: 'bio_hydro',
    baseValue: 5600,
    heatRange: [65, 92],
    canOverload: false,
    isRefurbished: true,
    description: '純水 + 金眼鼠 + 異星孢子煉成的禁斷聖藥，單瓶天價 5,600+ CR！',
  },
  {
    id: 'emp_grenade',
    name: '土製 EMP 脈衝手雷',
    sprite: '/assets/item_emp_grenade.png',
    fallbackIcon: '💣',
    category: 'cyber_arms',
    baseValue: 920,
    heatRange: [45, 76],
    canOverload: false,
    isRebelKeyGear: true,
    isEmpGrenade: true,
    description: '15 秒查房突襲時直接投擲：瞬間癱瘓 AI 無人機、0 損失且警戒 -30%！',
  },
  {
    id: 'warden_keycard',
    name: 'AI 主控台破解密鑰卡',
    sprite: '/assets/item_warden_keycard.png',
    fallbackIcon: '🔑',
    category: 'contraband',
    baseValue: 1800,
    heatRange: [75, 96],
    canOverload: false,
    isRebelKeyGear: true,
    isKeycard: true,
    description: '極機密主控金鑰！向斷鎖者交貨或集滿 3 枚即可引爆真結局《斷鎖起義》。',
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
    tagline: '翻新義體／義眼，拼裝脈衝槍與查房保命 EMP 手雷',
  },
  {
    id: 'bio_rat_lab',
    name: '通風管養鼠與基因雜交槽',
    unlockCost: 500,
    sprite: '/assets/item_mutant_rat.png',
    fallbackIcon: '🧬',
    tagline: '雜交金眼鼠、神經試劑，合成 5,600+ CR 星海永生液',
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
    name: '地下算力礦機與假證台',
    unlockCost: 550,
    sprite: '/assets/prop_mining_rig.png',
    fallbackIcon: '🖥️',
    tagline: '晶片擴充礦機每晚 +380 CR，或偽造 2,280+ CR 假釋卡',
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
 * 工坊加工配方表（完整涵蓋 v3 全部高階合成）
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
    description: '清零熱度（過載未消磁且無外科手特質會引爆扣 180 CR）',
  },
  {
    id: 'refurbish_eye',
    trackId: 'cyber_armory',
    name: '精校軍規義眼',
    apCost: 1,
    creditCost: 0,
    requiredItems: ['cyber_eye'],
    outputItemId: 'refurbished_cyber_eye',
    outputQuality: 'fine',
    outputZeroHeat: true,
    description: '軍規義眼 → 0% 熱度精校高階義眼（1,480+ CR）',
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
    description: '報廢義體 + 軍規電池 → 1,720+ CR 脈衝槍（暴動夜雙倍）',
  },
  {
    id: 'craft_emp',
    trackId: 'cyber_armory',
    name: '拼裝土製 EMP 脈衝手雷',
    apCost: 1,
    creditCost: 0,
    requiredItems: ['military_battery', 'encrypted_chip'],
    outputItemId: 'emp_grenade',
    outputQuality: 'standard',
    description: '軍規電池 + 加密晶片 → 15 秒查房必備防身神器！',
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
    description: '2 變異鼠 + 營養果 → 1,980+ CR 金眼珍稀鼠（附贈 2 鼠糞）',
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
    description: '冰川純水 + 螢光菌菇 → 1,280+ CR 頂級神經試劑',
  },
  {
    id: 'synth_star_elixir',
    trackId: 'bio_rat_lab',
    name: '合成終極「星海永生液」',
    apCost: 2,
    creditCost: 0,
    requiredItems: ['pure_water', 'golden_mutant_rat', 'alien_spore'],
    outputItemId: 'star_elixir',
    outputQuality: 'fine',
    description: '純水 + 金眼鼠 + 異星孢子 → 5,600+ CR 傳說違禁品！',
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
  {
    id: 'forge_parole_card',
    trackId: 'mining_rig',
    name: '偽造假釋積分卡',
    apCost: 2,
    creditCost: 0,
    requiredItems: ['encrypted_chip'],
    outputItemId: 'fake_parole',
    outputQuality: 'fine',
    description: '加密晶片 → 2,280+ CR 假釋憑證（上層貴族瘋狂搶購）',
  },
];

/**
 * 王哥地下批發商店（原料、走私盲盒與設施升級）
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
    id: 'buy_mystery_crate',
    name: '未標記走私盲盒箱',
    price: 320,
    sprite: '/assets/item_mystery_crate.png',
    fallbackIcon: '🎁',
    type: 'material',
    itemTemplateId: 'mystery_crate',
    description: '倉庫花 1 AP 撬開：拼手氣開義眼、孢子、懷錶或密鑰卡！',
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
 * 黑醫「陳博士」主角自我義體改造清單
 */
export const CYBER_MODS: readonly CyberModDef[] = [
  {
    id: 'auto_eye',
    name: '植入軍規高階義眼',
    creditCost: 300,
    requiredItemId: 'cyber_eye',
    sprite: '/assets/item_cyber_eye.png',
    fallbackIcon: '👁️',
    effectText: '永久解鎖被動透視：客人進場自動免費標示是否為「⚠ 獄警釣魚」與熱度！',
  },
  {
    id: 'bio_liver',
    name: '植入生化強化肝臟',
    creditCost: 900,
    requiredItemId: 'lab_neuro_reagent',
    sprite: '/assets/item_bio_mushrooms.png',
    fallbackIcon: '🫀',
    effectText: '消耗 1 份實驗室神經試劑 + 900 CR：每日 AP 上限永久 +3 並立即回復 3 AP！',
  },
  {
    id: 'subdermal_lead',
    name: '植入皮下鉛板夾層',
    creditCost: 1200,
    sprite: '/assets/tool_serial_reader.png',
    fallbackIcon: '🛡️',
    effectText: '暗格容量永久 +3 格，且 AI 典獄長查房突襲倒數由 15 秒延長至 22 秒！',
  },
];

/**
 * 每日艦內突發隨機事件清單
 */
export const DAILY_EVENTS: readonly DailyEventDef[] = [
  {
    id: 'quiet_shift',
    title: '常規夜班巡檢',
    description: 'B4 區管線壓力穩定，各大派系照常前來交易。',
    badge: '常規',
  },
  {
    id: 'water_shortage',
    title: '全艙斷水危機',
    description: '生活水循環閥門故障，今晚「100% 冰川純水」黑市售價暴漲 ×2.5！',
    badge: '純水 ×2.5',
  },
  {
    id: 'gang_shootout',
    title: 'B3 區幫派火併',
    description: '鐵腕幫急缺戰備物資，「麻醉針、脈衝槍、翻新義體」售價 ×1.8！',
    badge: '軍醫 ×1.8',
  },
  {
    id: 'ai_firmware_update',
    title: 'AI 固件懸賞更新',
    description: '典獄長系統開放抓耙子獎勵，今晚舉報違禁客人賞金翻倍（+300 CR）！',
    badge: '舉報 ×2.0',
  },
  {
    id: 'doc_bio_surge',
    title: '黑醫秘密高價徵樣',
    description: '陳博士高價急收生物樣本，所有「生物水培」品項（鼠、菌菇、孢子、永生液）售價 ×1.7！',
    badge: '生物 ×1.7',
  },
  {
    id: 'coolant_leak',
    title: '主冷卻管線外洩',
    description: '冷卻液免費湧入 W-404！今晚「海德拉冷卻液煉水」限時 0 AP 消耗！',
    badge: '煉水 0 AP',
  },
];

export const DAILY_EVENT_MAP: Readonly<Record<string, DailyEventDef>> = Object.fromEntries(
  DAILY_EVENTS.map((ev) => [ev.id, ev]),
);

/**
 * 6 項隱藏成就定義
 */
export const ACHIEVEMENTS: readonly AchievementDef[] = [
  {
    id: 'beize_master',
    title: '《北澤精華液大師》',
    description: '當著上層白領貴族的面用鼠糞廢液煉水，並讓對方狂讚打賞。',
    icon: '💧',
  },
  {
    id: 'emp_expert',
    title: '《EMP 拆彈專家》',
    description: '在 AI 典獄長突襲查房時投擲土製 EMP 脈衝手雷癱瘓無人機。',
    icon: '💣',
  },
  {
    id: 'pawn_reaper',
    title: '《斷當收割機》',
    description: '開立 3 天高利貸當票並成功沒收或結算 2 筆以上當票。',
    icon: '📜',
  },
  {
    id: 'crate_jackpot',
    title: '《盲盒歐皇》',
    description: '撬開未標記走私盲盒箱，抽中異星孢子、軍規義眼或主控密鑰卡。',
    icon: '🎁',
  },
  {
    id: 'cyber_augmented',
    title: '《賽博魔改人》',
    description: '找黑醫陳博士為主角植入至少 1 項自我義體改造。',
    icon: '👁️',
  },
  {
    id: 'redfinch_vip',
    title: '《紅雀金牌供貨商》',
    description: '完成走私船長「紅雀」靠港時的限時高價拍賣大單。',
    icon: '🏴‍☠️',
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

export const BROADCAST_MESSAGES: readonly string[] = [
  '【塔爾塔羅斯-09 廣播】氧氣計費鎖每 3 日自動扣款，餘額不足者將執行強制低溫休眠。',
  '【走私船長紅雀】每第 3、6、9、12、15 日夜間靠港，對指定加工品開出 2.2x–3.0x 天價大單！',
  '【黑醫陳博士】手上有軍規義眼或神經試劑？前往「當票與改造」接受永久自我義體強化。',
  '【典當行規】面對缺錢客人可開立「3 天 35% 高利貸當票」：70% 連本帶利回贖，30% 免費斷當沒收！',
  '【警備通報】查房時可一鍵藏暗格、賄賂或直接投擲「土製 EMP 脈衝手雷」癱瘓無人機！',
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
      '累計注資 40,000 CR 後，整個監獄艦的管線、當票、義體診所與獄警加班費全握在你手裡。AI 典獄長甚至自動把 W-404 標記為「VIP 行政艙」——誰還需要越獄？這艘艦現在姓你的姓。',
    victory: true,
    sprite: '/assets/cover_16x9.jpg',
    fallbackIcon: '👑',
  },
  rebel_uprising: {
    id: 'rebel_uprising',
    title: '結局 C《斷鎖起義》',
    subtitle: '三枚 AI 主控密鑰卡同步解鎖',
    epilogue:
      '當第三枚 AI 主控台破解密鑰卡插入中樞插槽，整艘塔爾塔羅斯-09 號的閘門在零點同時彈開。AI 典獄長的紅眼瞬間熄滅，你在歡呼聲中拔下氧氣計費鎖，率領全艦囚犯改寫航線直奔自由星域。',
    victory: true,
    sprite: '/assets/item_warden_keycard.png',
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

/** 八大角色名稱池 */
export const FACTION_CUSTOMER_NAMES: Readonly<Record<FactionId, readonly string[]>> = {
  warden: ['巡邏單元 K-07', '稽查機 MK-IV', '監控長官 09-B', '警備型衛哨 #14'],
  iron: ['獨眼老鐵', '液壓阿猛', '鋸齒阿凱', '銅臂阿霞'],
  noble: ['馮・克萊恩男爵', '維多利亞夫人', '塞巴斯蒂安董事', '阿爾貝托爵士'],
  rebel: ['暗碼零號', '斷線渡鴉', '脈衝小魚', '黑帽瓦礫'],
  wang: ['批發商「王哥」'],
  doc: ['黑醫「陳博士」'],
  smuggler: ['走私船長「紅雀」'],
  scavenger: ['拾荒瘋子「老鼠傑克」'],
};
