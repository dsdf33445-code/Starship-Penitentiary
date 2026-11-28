/**
 * 《星艦重刑艙：可能是拆的》核心型別定義
 * 集中管理遊戲狀態、商品、派系、特質、工坊與終局資料結構。
 */

export type ScreenPhase = 'title' | 'playing' | 'night_summary' | 'gameover';

export type FactionId = 'warden' | 'iron' | 'noble' | 'rebel';

export type ItemCategory = 'consumable' | 'cyber_arms' | 'bio_hydro' | 'contraband';

export type WarehouseFilter = 'all' | 'hot' | 'consumable' | 'cyber_arms' | 'bio_hydro';

export type ItemQuality = 'poor' | 'standard' | 'fine';

export type AppraisalToolId = 'spectral' | 'serial' | 'voltage';

export type MobileTabId = 'counter' | 'appraisal' | 'workshop';

export type RightPanelTabId = 'workshop' | 'warehouse' | 'stash' | 'wholesale';

export type TraitId =
  | 'penniless'
  | 'clean_hands'
  | 'wanted_felon'
  | 'former_plumber'
  | 'cyber_surgeon'
  | 'stash_architect'
  | 'black_market_vet'
  | 'hacker_brain';

export type WorkshopTrackId =
  | 'hydra'
  | 'cyber_armory'
  | 'bio_rat_lab'
  | 'distillery'
  | 'mining_rig'
  | 'degausser';

export type EndingId = 'escape_pod' | 'new_king' | 'rebel_uprising' | 'oxygen_zero';

export interface TraitDefinition {
  id: TraitId;
  name: string;
  /** 正值代表負面挑戰（增加可用點數），負值代表正面優勢（消耗點數） */
  points: number;
  summary: string;
  effectDetail: string;
}

export interface FactionDefinition {
  id: FactionId;
  name: string;
  shortName: string;
  sprite: string;
  fallbackIcon: string;
  accentClass: string;
  preferredCategories: ItemCategory[];
  preferredItemIds: string[];
  /** 基礎買賣價格傾向倍率 */
  buyPriceBias: number;
  sellPriceBias: number;
  /** 是否會觸發獄警釣魚檢查 */
  canSting: boolean;
  /** 開場白與議價台詞 */
  greetings: string[];
  haggleSuccessLines: string[];
  haggleFailLines: string[];
  dealAcceptLines: string[];
  shooLines: string[];
}

export interface ItemTemplate {
  id: string;
  name: string;
  sprite: string;
  fallbackIcon: string;
  category: ItemCategory;
  baseValue: number;
  /** 預設熱度區間 [min, max] */
  heatRange: [number, number];
  /** 是否可能帶有過載易爆標籤 */
  canOverload: boolean;
  /** 是否屬於反抗軍關鍵軍資（可累積斷鎖密鑰） */
  isRebelKeyGear?: boolean;
  /** 是否為翻新後精良品 */
  isRefurbished?: boolean;
  description: string;
}

export interface GameItem {
  uid: string;
  templateId: string;
  name: string;
  sprite: string;
  fallbackIcon: string;
  category: ItemCategory;
  quality: ItemQuality;
  /** 真實基礎價值（含品質修正） */
  trueValue: number;
  /** 表面估價（未掃描前顯示給玩家的粗估） */
  apparentValue: number;
  /** 贓物熱度 0 - 96 */
  heat: number;
  /** 是否為 AI 獄警釣魚誘餌 */
  isSting: boolean;
  /** 是否過載易爆 */
  isOverloaded: boolean;
  /** 是否已經過電磁消磁洗白 */
  isDegaussed: boolean;
  /** 是否為反抗軍關鍵軍資 */
  isRebelKeyGear: boolean;
  /** 三段式工具鑑定狀態 */
  scannedSpectral: boolean;
  scannedSerial: boolean;
  scannedVoltage: boolean;
}

export type CustomerIntent = 'sell_to_player' | 'buy_from_player';

export interface Customer {
  id: string;
  name: string;
  title: string;
  factionId: FactionId;
  sprite: string;
  fallbackIcon: string;
  intent: CustomerIntent;
  /** 當客人前來兜售時，這是他帶來的物品 */
  offeredItem: GameItem | null;
  /** 當客人前來收購時，目標為玩家倉庫的哪件商品（可由玩家改選） */
  requestedCategory: ItemCategory;
  requestedItemId: string | null;
  /** 當前報價（客人要價或出價） */
  currentOffer: number;
  /** 原始報價，用於計算議價幅度 */
  initialOffer: number;
  /** 耐心值 0 - 100 */
  patience: number;
  maxPatience: number;
  /** 當前對話 */
  dialogue: string;
  /** 是否已套出情報 */
  probed: boolean;
  /** 本輪議價次數 */
  haggleCount: number;
  /** 貴族當面鼠糞煉水彩蛋是否已在本客人觸發 */
  nobleWaterEggTriggered: boolean;
}

export interface WorkshopRecipe {
  id: string;
  trackId: WorkshopTrackId;
  name: string;
  apCost: number;
  creditCost: number;
  /** 所需倉庫商品 templateId 列表 */
  requiredItems: string[];
  /** 是否需消耗鼠糞廢液 */
  requiredRatWaste?: number;
  /** 產出商品 templateId */
  outputItemId: string;
  /** 產出品質 */
  outputQuality: ItemQuality;
  /** 產出是否熱度歸零 */
  outputZeroHeat?: boolean;
  /** 額外贈送鼠糞數 */
  bonusRatWaste?: number;
  description: string;
}

export interface WholesaleEntry {
  id: string;
  name: string;
  price: number;
  sprite: string;
  fallbackIcon: string;
  type: 'material' | 'upgrade';
  itemTemplateId?: string;
  upgradeId?: 'expand_stash' | 'caffeine_pump' | 'signal_jammer';
  description: string;
}

export interface LogEntry {
  id: string;
  day: number;
  timeLabel: string;
  tone: 'info' | 'profit' | 'warn' | 'danger' | 'easter';
  text: string;
}

export interface RaidState {
  active: boolean;
  secondsLeft: number;
  bribeCost: number;
  resolvedMessage: string | null;
}

export interface NightSummaryData {
  completedDay: number;
  nextDay: number;
  miningProfit: number;
  miningAlertAdded: number;
  autoWaterProduced: number;
  ratWasteProduced: number;
  cleanHandsAlertDelta: number;
  oxygenBillDue: number;
  oxygenBillPaid: boolean;
  nextDayIsRiot: boolean;
  remainingCredits: number;
}

export interface EndingSummary {
  id: EndingId;
  title: string;
  subtitle: string;
  epilogue: string;
  victory: boolean;
  sprite: string;
  fallbackIcon: string;
  daysSurvived: number;
  finalCredits: number;
  totalDeals: number;
  kingInvested: number;
  rebelKeys: number;
}

export interface UnlockedWorkshops {
  hydra: boolean;
  hydraAutoPipe: boolean;
  cyber_armory: boolean;
  bio_rat_lab: boolean;
  distillery: boolean;
  mining_rig: boolean;
  degausser: boolean;
}
