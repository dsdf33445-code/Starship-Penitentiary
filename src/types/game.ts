/**
 * 《星艦重刑艙：可能是拆的》v3 核心型別定義
 * 涵蓋 8 大角色、22 種商品圖鑑、高利貸當票、盲盒、紅雀拍賣大單、黑醫改造、每日事件與圖鑑成就。
 */

export type ScreenPhase = 'title' | 'playing' | 'night_summary' | 'gameover';

export type FactionId =
  | 'warden'
  | 'iron'
  | 'noble'
  | 'rebel'
  | 'wang'
  | 'doc'
  | 'smuggler'
  | 'scavenger';

export type ItemCategory = 'consumable' | 'cyber_arms' | 'bio_hydro' | 'contraband';

export type WarehouseFilter = 'all' | 'hot' | 'consumable' | 'cyber_arms' | 'bio_hydro';

export type ItemQuality = 'poor' | 'standard' | 'fine';

export type AppraisalToolId = 'spectral' | 'serial' | 'voltage';

export type MobileTabId = 'counter' | 'appraisal' | 'workshop';

export type RightPanelTabId = 'workshop' | 'warehouse' | 'stash' | 'wholesale' | 'pawn_mods';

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

export type CyberModId = 'auto_eye' | 'bio_liver' | 'subdermal_lead';

export type DailyEventId =
  | 'water_shortage'
  | 'gang_shootout'
  | 'ai_firmware_update'
  | 'doc_bio_surge'
  | 'coolant_leak'
  | 'quiet_shift';

export type AchievementId =
  | 'beize_master'
  | 'emp_expert'
  | 'pawn_reaper'
  | 'crate_jackpot'
  | 'cyber_augmented'
  | 'redfinch_vip';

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
  roleDesc: string;
  sprite: string;
  fallbackIcon: string;
  accentClass: string;
  preferredCategories: ItemCategory[];
  preferredItemIds: string[];
  buyPriceBias: number;
  sellPriceBias: number;
  canSting: boolean;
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
  heatRange: [number, number];
  canOverload: boolean;
  isRebelKeyGear?: boolean;
  isRefurbished?: boolean;
  isMysteryCrate?: boolean;
  isEmpGrenade?: boolean;
  isKeycard?: boolean;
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
  trueValue: number;
  apparentValue: number;
  heat: number;
  isSting: boolean;
  isOverloaded: boolean;
  isDegaussed: boolean;
  isRebelKeyGear: boolean;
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
  offeredItem: GameItem | null;
  requestedCategory: ItemCategory;
  requestedItemId: string | null;
  currentOffer: number;
  initialOffer: number;
  patience: number;
  maxPatience: number;
  dialogue: string;
  probed: boolean;
  haggleCount: number;
  nobleWaterEggTriggered: boolean;
}

/** 典當回贖與高利貸當票（3 天期、35% 利息） */
export interface PawnTicket {
  id: string;
  customerName: string;
  factionId: FactionId;
  item: GameItem;
  principal: number;
  redemptionTotal: number;
  createdDay: number;
  dueDay: number;
}

/** 深空走私船長「紅雀」每 3 天靠港的高價拍賣大單 */
export interface SmugglerOrder {
  id: string;
  templateId: string;
  itemName: string;
  sprite: string;
  fallbackIcon: string;
  multiplier: number;
  payout: number;
  fulfilled: boolean;
}

/** 每日艦內突發隨機事件 */
export interface DailyEventDef {
  id: DailyEventId;
  title: string;
  description: string;
  badge: string;
}

/** 主角自我義體改造定義 */
export interface CyberModDef {
  id: CyberModId;
  name: string;
  creditCost: number;
  requiredItemId?: string;
  sprite: string;
  fallbackIcon: string;
  effectText: string;
}

export interface AchievementDef {
  id: AchievementId;
  title: string;
  description: string;
  icon: string;
}

export interface WorkshopRecipe {
  id: string;
  trackId: WorkshopTrackId;
  name: string;
  apCost: number;
  creditCost: number;
  requiredItems: string[];
  requiredRatWaste?: number;
  outputItemId: string;
  outputQuality: ItemQuality;
  outputZeroHeat?: boolean;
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

export interface PawnResolutionReport {
  ticketId: string;
  itemName: string;
  redeemed: boolean;
  payout: number;
}

export interface NightSummaryData {
  completedDay: number;
  nextDay: number;
  miningProfit: number;
  miningAlertAdded: number;
  autoWaterProduced: number;
  ratWasteProduced: number;
  cleanHandsAlertDelta: number;
  pawnResolutions: PawnResolutionReport[];
  oxygenBillDue: number;
  oxygenBillPaid: boolean;
  nextDayIsRiot: boolean;
  nextDaySmugglerDocked: boolean;
  nextEventTitle: string;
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

export interface InstalledCyberMods {
  auto_eye: boolean;
  bio_liver: boolean;
  subdermal_lead: boolean;
}
