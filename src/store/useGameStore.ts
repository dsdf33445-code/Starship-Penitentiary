import { create } from 'zustand';
import {
  ACHIEVEMENTS,
  BASE_MAX_AP,
  BASE_STARTING_CREDITS,
  BASE_STASH_CAPACITY,
  CYBER_MODS,
  DAILY_EVENT_MAP,
  ENDINGS_META,
  ESCAPE_POD_COST,
  FACTIONS,
  HOT_ITEM_THRESHOLD,
  HYDRA_AUTO_PIPE_COST,
  ITEM_MAP,
  KING_FUND_TARGET,
  KING_INVEST_STEP,
  QUALITY_LABELS,
  RAID_ALERT_THRESHOLD,
  RAID_DURATION_SECONDS,
  REBEL_KEYS_TARGET,
  SUBDERMAL_RAID_DURATION_SECONDS,
  WHOLESALE_CATALOG,
  WORKSHOP_RECIPES,
  WORKSHOP_TRACKS,
} from '../data/gameData';
import type {
  AchievementId,
  AppraisalToolId,
  Customer,
  CyberModId,
  DailyEventId,
  EndingId,
  EndingSummary,
  FactionId,
  GameItem,
  InstalledCyberMods,
  LogEntry,
  MobileTabId,
  NightSummaryData,
  PawnTicket,
  RaidState,
  RightPanelTabId,
  ScreenPhase,
  SmugglerOrder,
  TraitId,
  UnlockedWorkshops,
  WarehouseFilter,
  WorkshopTrackId,
} from '../types/game';
import {
  calculateHaggleStep,
  calculatePawnTerms,
  calculateSellPriceToCustomer,
  calculateTraitPoints,
  clampNumber,
  createGameItem,
  evaluateRaidOutcome,
  generateCustomer,
  generateSmugglerOrders,
  getOxygenBillForDay,
  isRiotNight,
  isSmugglerDockDay,
  openMysteryCrateLoot,
  resolveDuePawnTickets,
  rollDailyEvent,
} from '../utils/gameRules';
import { soundEngine } from '../utils/soundEngine';

const SAVE_STORAGE_KEY = 'starship_penitentiary_save_v3';

function createInitialFactionRep(base = 0): Record<FactionId, number> {
  return {
    warden: base,
    iron: base,
    noble: base,
    rebel: base,
    wang: base,
    doc: base,
    smuggler: base,
    scavenger: base,
  };
}

interface PersistedSnapshot {
  phase: ScreenPhase;
  day: number;
  credits: number;
  ap: number;
  maxAp: number;
  alert: number;
  selectedTraits: TraitId[];
  factionRep: Record<FactionId, number>;
  warehouse: GameItem[];
  stash: GameItem[];
  stashCapacity: number;
  ratWaste: number;
  miningRigCount: number;
  workshops: UnlockedWorkshops;
  cyberMods: InstalledCyberMods;
  pawnTickets: PawnTicket[];
  resolvedPawnCount: number;
  smugglerOrders: SmugglerOrder[];
  dailyEventId: DailyEventId;
  discoveredItems: string[];
  metFactions: FactionId[];
  unlockedAchievements: AchievementId[];
  currentCustomer: Customer | null;
  customersServedToday: number;
  totalDeals: number;
  kingInvested: number;
  rebelKeys: number;
  logs: LogEntry[];
}

export interface GameStoreState {
  phase: ScreenPhase;
  day: number;
  credits: number;
  ap: number;
  maxAp: number;
  alert: number;
  selectedTraits: TraitId[];
  factionRep: Record<FactionId, number>;
  warehouse: GameItem[];
  stash: GameItem[];
  stashCapacity: number;
  ratWaste: number;
  miningRigCount: number;
  workshops: UnlockedWorkshops;
  cyberMods: InstalledCyberMods;
  pawnTickets: PawnTicket[];
  resolvedPawnCount: number;
  smugglerOrders: SmugglerOrder[];
  dailyEventId: DailyEventId;
  discoveredItems: string[];
  metFactions: FactionId[];
  unlockedAchievements: AchievementId[];
  currentCustomer: Customer | null;
  selectedWarehouseItemId: string | null;
  customersServedToday: number;
  totalDeals: number;
  kingInvested: number;
  rebelKeys: number;
  logs: LogEntry[];
  raid: RaidState;
  nightSummary: NightSummaryData | null;
  ending: EndingSummary | null;
  /** UI 互動與彈窗狀態 */
  mobileTab: MobileTabId;
  rightTab: RightPanelTabId;
  warehouseFilter: WarehouseFilter;
  activeScanTool: AppraisalToolId | null;
  nobleEggBanner: string | null;
  codexModalOpen: boolean;
  endingsModalOpen: boolean;
  smugglerModalOpen: boolean;
  muted: boolean;
  hasSavedGame: boolean;

  /** 開局與存檔控制 */
  toggleTrait: (traitId: TraitId) => void;
  startNewGame: (overrideTraits?: TraitId[]) => void;
  loadSavedGame: () => boolean;
  resetToTitle: () => void;

  /** UI 與彈窗控制 */
  setMobileTab: (tab: MobileTabId) => void;
  setRightTab: (tab: RightPanelTabId) => void;
  setWarehouseFilter: (filter: WarehouseFilter) => void;
  selectWarehouseItem: (uid: string | null) => void;
  setCodexModalOpen: (open: boolean) => void;
  setEndingsModalOpen: (open: boolean) => void;
  setSmugglerModalOpen: (open: boolean) => void;
  toggleMute: () => void;
  dismissNobleBanner: () => void;

  /** 三段式鑑定工具 */
  useAppraisalTool: (tool: AppraisalToolId) => void;

  /** 鐵窗議價、買斷、高利貸當票與出售 */
  haggleCustomer: () => void;
  probeCustomer: () => void;
  shooCustomer: () => void;
  reportCustomer: () => void;
  confirmCustomerDeal: () => void;
  createPawnTicket: () => void;
  sellWarehouseItemToCustomer: (uid: string) => void;
  summonNextCustomer: () => void;

  /** 六大黑工坊與盲盒開箱 */
  craftHydraCoolant: () => void;
  craftHydraRatPoop: () => void;
  upgradeHydraAutoPipe: () => void;
  unlockWorkshop: (trackId: WorkshopTrackId) => void;
  craftWorkshopRecipe: (recipeId: string) => void;
  expandMiningRig: () => void;
  degaussItem: (uid: string) => void;
  openMysteryCrate: (uid: string) => void;

  /** 黑醫陳博士自我義體改造與紅雀拍賣大單 */
  installCyberMod: (modId: CyberModId) => void;
  fulfillSmugglerOrder: (orderId: string) => void;

  /** 倉庫、暗格與王哥批發 */
  moveToStash: (uid: string) => void;
  moveFromStash: (uid: string) => void;
  hideAllHotItems: () => void;
  discardWarehouseItem: (uid: string) => void;
  buyWholesale: (entryId: string) => void;

  /** 15/22 秒 AI 典獄長查房（含 EMP 手雷癱瘓） */
  triggerRaidNow: () => void;
  tickRaidSecond: () => void;
  payRaidBribe: () => void;
  throwEmpGrenadeInRaid: () => void;

  /** 日結與四重終局 */
  endCurrentDay: () => void;
  proceedToNextDay: () => void;
  investKingFund: () => void;
  buyEscapePod: () => void;
}

function checkSaveExists(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SAVE_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

function saveSnapshot(state: GameStoreState): void {
  if (typeof window === 'undefined' || state.phase !== 'playing') return;
  try {
    const payload: PersistedSnapshot = {
      phase: state.phase,
      day: state.day,
      credits: state.credits,
      ap: state.ap,
      maxAp: state.maxAp,
      alert: state.alert,
      selectedTraits: state.selectedTraits,
      factionRep: state.factionRep,
      warehouse: state.warehouse,
      stash: state.stash,
      stashCapacity: state.stashCapacity,
      ratWaste: state.ratWaste,
      miningRigCount: state.miningRigCount,
      workshops: state.workshops,
      cyberMods: state.cyberMods,
      pawnTickets: state.pawnTickets,
      resolvedPawnCount: state.resolvedPawnCount,
      smugglerOrders: state.smugglerOrders,
      dailyEventId: state.dailyEventId,
      discoveredItems: state.discoveredItems,
      metFactions: state.metFactions,
      unlockedAchievements: state.unlockedAchievements,
      currentCustomer: state.currentCustomer,
      customersServedToday: state.customersServedToday,
      totalDeals: state.totalDeals,
      kingInvested: state.kingInvested,
      rebelKeys: state.rebelKeys,
      logs: state.logs.slice(0, 40),
    };
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // 忽略隱私模式或儲存空間滿例外
  }
}

function createLog(day: number, tone: LogEntry['tone'], text: string): LogEntry {
  const now = new Date();
  const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes(),
  ).padStart(2, '0')}`;
  return {
    id: `log_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    day,
    timeLabel,
    tone,
    text,
  };
}

function buildEndingSummary(endingId: EndingId, state: GameStoreState): EndingSummary {
  const meta = ENDINGS_META[endingId];
  return {
    id: endingId,
    title: meta.title,
    subtitle: meta.subtitle,
    epilogue: meta.epilogue,
    victory: meta.victory,
    sprite: meta.sprite,
    fallbackIcon: meta.fallbackIcon,
    daysSurvived: state.day,
    finalCredits: state.credits,
    totalDeals: state.totalDeals,
    kingInvested: state.kingInvested,
    rebelKeys: state.rebelKeys,
  };
}

const DEFAULT_WORKSHOPS: UnlockedWorkshops = {
  hydra: true,
  hydraAutoPipe: false,
  cyber_armory: false,
  bio_rat_lab: false,
  distillery: false,
  mining_rig: false,
  degausser: false,
};

const DEFAULT_CYBER_MODS: InstalledCyberMods = {
  auto_eye: false,
  bio_liver: false,
  subdermal_lead: false,
};

const DEFAULT_RAID: RaidState = {
  active: false,
  secondsLeft: RAID_DURATION_SECONDS,
  bribeCost: 300,
  resolvedMessage: null,
};

export const useGameStore = create<GameStoreState>((set, get) => {
  const pushLog = (tone: LogEntry['tone'], text: string) => {
    set((s) => ({
      logs: [createLog(s.day, tone, text), ...s.logs].slice(0, 50),
    }));
  };

  const recordDiscovery = (templateIds: string[], factionIds: FactionId[] = []) => {
    set((s) => {
      const nextItems = Array.from(new Set([...s.discoveredItems, ...templateIds]));
      const nextFactions = Array.from(new Set([...s.metFactions, ...factionIds]));
      return { discoveredItems: nextItems, metFactions: nextFactions };
    });
  };

  const unlockAchievement = (id: AchievementId) => {
    const s = get();
    if (s.unlockedAchievements.includes(id)) return;
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    set({ unlockedAchievements: [...s.unlockedAchievements, id] });
    if (def) {
      pushLog('easter', `🏆 解鎖隱藏成就：${def.title} — ${def.description}`);
    }
  };

  const maybeTriggerRaid = () => {
    const s = get();
    if (s.phase !== 'playing' || s.raid.active) return;
    if (isRiotNight(s.day, s.selectedTraits)) return;

    if (s.alert >= 100) {
      soundEngine.playWarningBuzz();
      set({
        phase: 'gameover',
        ending: buildEndingSummary('oxygen_zero', s),
      });
      return;
    }

    if (s.alert >= RAID_ALERT_THRESHOLD) {
      const chance = s.alert >= 80 ? 0.85 : 0.42;
      if (Math.random() < chance) {
        get().triggerRaidNow();
      }
    }
  };

  return {
    phase: 'title',
    day: 1,
    credits: BASE_STARTING_CREDITS,
    ap: BASE_MAX_AP,
    maxAp: BASE_MAX_AP,
    alert: 12,
    selectedTraits: [],
    factionRep: createInitialFactionRep(0),
    warehouse: [],
    stash: [],
    stashCapacity: BASE_STASH_CAPACITY,
    ratWaste: 1,
    miningRigCount: 0,
    workshops: { ...DEFAULT_WORKSHOPS },
    cyberMods: { ...DEFAULT_CYBER_MODS },
    pawnTickets: [],
    resolvedPawnCount: 0,
    smugglerOrders: [],
    dailyEventId: 'water_shortage',
    discoveredItems: [],
    metFactions: [],
    unlockedAchievements: [],
    currentCustomer: null,
    selectedWarehouseItemId: null,
    customersServedToday: 0,
    totalDeals: 0,
    kingInvested: 0,
    rebelKeys: 0,
    logs: [],
    raid: { ...DEFAULT_RAID },
    nightSummary: null,
    ending: null,
    mobileTab: 'counter',
    rightTab: 'workshop',
    warehouseFilter: 'all',
    activeScanTool: null,
    nobleEggBanner: null,
    codexModalOpen: false,
    endingsModalOpen: false,
    smugglerModalOpen: false,
    muted: false,
    hasSavedGame: checkSaveExists(),

    toggleTrait: (traitId) => {
      soundEngine.playClick();
      set((s) => {
        const exists = s.selectedTraits.includes(traitId);
        return {
          selectedTraits: exists
            ? s.selectedTraits.filter((t) => t !== traitId)
            : [...s.selectedTraits, traitId],
        };
      });
    },

    startNewGame: (overrideTraits) => {
      const traits = overrideTraits ?? get().selectedTraits;
      if (calculateTraitPoints(traits) < 0) return;

      const hasPenniless = traits.includes('penniless');
      const hasWanted = traits.includes('wanted_felon');
      const hasPlumber = traits.includes('former_plumber');
      const hasSurgeon = traits.includes('cyber_surgeon');
      const hasArchitect = traits.includes('stash_architect');
      const hasVet = traits.includes('black_market_vet');
      const hasHacker = traits.includes('hacker_brain');

      const startingCredits = hasPenniless ? 0 : BASE_STARTING_CREDITS;
      const startingAlert = hasWanted ? 32 : 12;
      const factionRep = createInitialFactionRep(hasVet ? 20 : 0);

      const initialWarehouse: GameItem[] = [
        createGameItem('cyber_arm', { quality: 'standard', heat: 22, fullyScanned: true }),
      ];
      if (hasPenniless) {
        initialWarehouse.unshift(
          createGameItem('pure_water', { quality: 'fine', heat: 0, fullyScanned: true }),
        );
      }

      const workshops: UnlockedWorkshops = {
        hydra: true,
        hydraAutoPipe: hasPlumber,
        cyber_armory: hasSurgeon,
        bio_rat_lab: false,
        distillery: false,
        mining_rig: hasHacker,
        degausser: false,
      };

      const dailyEventId = rollDailyEvent(1);
      const firstCustomer = generateCustomer({
        day: 1,
        isRiot: false,
        alert: startingAlert,
        warehouse: initialWarehouse,
        factionRep,
        selectedTraits: traits,
        dailyEventId,
        cyberMods: DEFAULT_CYBER_MODS,
      });

      const initialDiscovered = [
        ...initialWarehouse.map((i) => i.templateId),
        ...(firstCustomer.offeredItem ? [firstCustomer.offeredItem.templateId] : []),
      ];

      soundEngine.playIronShutter();

      set({
        phase: 'playing',
        day: 1,
        credits: startingCredits,
        ap: BASE_MAX_AP,
        maxAp: BASE_MAX_AP,
        alert: startingAlert,
        selectedTraits: traits,
        factionRep,
        warehouse: initialWarehouse,
        stash: [],
        stashCapacity: hasArchitect ? BASE_STASH_CAPACITY * 2 : BASE_STASH_CAPACITY,
        ratWaste: 1,
        miningRigCount: hasHacker ? 1 : 0,
        workshops,
        cyberMods: { ...DEFAULT_CYBER_MODS },
        pawnTickets: [],
        resolvedPawnCount: 0,
        smugglerOrders: [],
        dailyEventId,
        discoveredItems: Array.from(new Set(initialDiscovered)),
        metFactions: [firstCustomer.factionId, 'wang', 'doc'],
        unlockedAchievements: [],
        currentCustomer: firstCustomer,
        selectedWarehouseItemId: initialWarehouse[0]?.uid ?? null,
        customersServedToday: 1,
        totalDeals: 0,
        kingInvested: 0,
        rebelKeys: 0,
        logs: [
          createLog(
            1,
            'info',
            `W-404 拉開防爆鐵窗！今晚事件：【${DAILY_EVENT_MAP[dailyEventId].title}】— ${DAILY_EVENT_MAP[dailyEventId].description}`,
          ),
        ],
        raid: { ...DEFAULT_RAID },
        nightSummary: null,
        ending: null,
        mobileTab: 'counter',
        rightTab: 'workshop',
        warehouseFilter: 'all',
        nobleEggBanner: null,
        codexModalOpen: false,
        endingsModalOpen: false,
        smugglerModalOpen: false,
        hasSavedGame: true,
      });

      saveSnapshot(get());
    },

    loadSavedGame: () => {
      if (typeof window === 'undefined') return false;
      try {
        const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
        if (!raw) return false;
        const data = JSON.parse(raw) as PersistedSnapshot;
        if (!data || typeof data.day !== 'number') return false;

        soundEngine.playIronShutter();
        set({
          phase: 'playing',
          day: data.day,
          credits: data.credits,
          ap: data.ap,
          maxAp: data.maxAp,
          alert: data.alert,
          selectedTraits: data.selectedTraits ?? [],
          factionRep: { ...createInitialFactionRep(0), ...(data.factionRep ?? {}) },
          warehouse: data.warehouse ?? [],
          stash: data.stash ?? [],
          stashCapacity: data.stashCapacity ?? BASE_STASH_CAPACITY,
          ratWaste: data.ratWaste ?? 0,
          miningRigCount: data.miningRigCount ?? 0,
          workshops: { ...DEFAULT_WORKSHOPS, ...(data.workshops ?? {}) },
          cyberMods: { ...DEFAULT_CYBER_MODS, ...(data.cyberMods ?? {}) },
          pawnTickets: data.pawnTickets ?? [],
          resolvedPawnCount: data.resolvedPawnCount ?? 0,
          smugglerOrders: data.smugglerOrders ?? [],
          dailyEventId: data.dailyEventId ?? 'quiet_shift',
          discoveredItems: data.discoveredItems ?? [],
          metFactions: data.metFactions ?? ['wang', 'doc'],
          unlockedAchievements: data.unlockedAchievements ?? [],
          currentCustomer: data.currentCustomer ?? null,
          customersServedToday: data.customersServedToday ?? 1,
          totalDeals: data.totalDeals ?? 0,
          kingInvested: data.kingInvested ?? 0,
          rebelKeys: data.rebelKeys ?? 0,
          logs: data.logs ?? [],
          raid: { ...DEFAULT_RAID },
          nightSummary: null,
          ending: null,
          mobileTab: 'counter',
          codexModalOpen: false,
          endingsModalOpen: false,
          smugglerModalOpen: false,
          hasSavedGame: true,
        });
        return true;
      } catch {
        return false;
      }
    },

    resetToTitle: () => {
      soundEngine.playClick();
      set({
        phase: 'title',
        raid: { ...DEFAULT_RAID },
        nightSummary: null,
        ending: null,
        codexModalOpen: false,
        endingsModalOpen: false,
        smugglerModalOpen: false,
        hasSavedGame: checkSaveExists(),
      });
    },

    setMobileTab: (tab) => {
      soundEngine.playClick();
      set({ mobileTab: tab });
    },

    setRightTab: (tab) => {
      soundEngine.playClick();
      set({ rightTab: tab });
    },

    setWarehouseFilter: (filter) => {
      soundEngine.playClick();
      set({ warehouseFilter: filter });
    },

    selectWarehouseItem: (uid) => {
      soundEngine.playClick();
      set({ selectedWarehouseItemId: uid });
    },

    setCodexModalOpen: (open) => {
      soundEngine.playClick();
      set({ codexModalOpen: open });
    },

    setEndingsModalOpen: (open) => {
      soundEngine.playClick();
      set({ endingsModalOpen: open });
    },

    setSmugglerModalOpen: (open) => {
      soundEngine.playClick();
      set({ smugglerModalOpen: open });
    },

    toggleMute: () => {
      set((s) => {
        const next = !s.muted;
        soundEngine.setMuted(next);
        return { muted: next };
      });
    },

    dismissNobleBanner: () => set({ nobleEggBanner: null }),

    useAppraisalTool: (tool) => {
      const s = get();
      if (s.phase !== 'playing') return;
      if (s.ap < 1) {
        soundEngine.playWarningBuzz();
        pushLog('warn', '行動點（AP）不足！可結束夜班恢復體力，或升級咖啡因泵／生化肝臟。');
        return;
      }

      const cust = s.currentCustomer;
      const targetFromCustomer = cust?.intent === 'sell_to_player' ? cust.offeredItem : null;
      const targetFromWarehouse = !targetFromCustomer
        ? s.warehouse.find((it) => it.uid === s.selectedWarehouseItemId) ?? null
        : null;
      const target = targetFromCustomer ?? targetFromWarehouse;

      if (!target) {
        soundEngine.playWarningBuzz();
        pushLog('warn', '鑑定檯上沒有待檢測物品。');
        return;
      }

      const alreadyDone =
        (tool === 'spectral' && target.scannedSpectral) ||
        (tool === 'serial' && target.scannedSerial) ||
        (tool === 'voltage' && target.scannedVoltage);
      if (alreadyDone) {
        pushLog('info', `「${target.name}」已完成該項檢測，不需重複消耗 AP。`);
        return;
      }

      const updated: GameItem = {
        ...target,
        scannedSpectral: tool === 'spectral' ? true : target.scannedSpectral,
        scannedSerial: tool === 'serial' ? true : target.scannedSerial,
        scannedVoltage: tool === 'voltage' ? true : target.scannedVoltage,
      };

      const pitch = tool === 'spectral' ? 0 : tool === 'serial' ? 180 : -140;
      soundEngine.playScannerBeep(pitch);

      if (targetFromCustomer && cust) {
        set({
          ap: s.ap - 1,
          activeScanTool: tool,
          currentCustomer: { ...cust, offeredItem: updated },
        });
      } else {
        set({
          ap: s.ap - 1,
          activeScanTool: tool,
          warehouse: s.warehouse.map((it) => (it.uid === updated.uid ? updated : it)),
        });
      }

      setTimeout(() => {
        if (get().activeScanTool === tool) {
          set({ activeScanTool: null });
        }
      }, 750);

      if (tool === 'spectral') {
        pushLog(
          'info',
          `[光譜掃描] 「${updated.name}」品質為【${QUALITY_LABELS[updated.quality]}】，真實估值 ${updated.trueValue.toLocaleString()} CR。`,
        );
      } else if (tool === 'serial') {
        const stingText = updated.isSting ? ' ⚠ 偵測到獄警釣魚晶片！誤收將暴增警戒！' : '';
        pushLog(
          updated.isSting || updated.heat >= 60 ? 'danger' : 'info',
          `[序號讀卡] 「${updated.name}」贓物熱度 ${updated.heat}%。${stingText}`,
        );
      } else {
        pushLog(
          updated.isOverloaded ? 'warn' : 'info',
          updated.isOverloaded
            ? `[負載測試] ⚡「${updated.name}」過載易爆！翻新前請先消磁，否則會引爆！`
            : `[負載測試] 「${updated.name}」迴路穩定，無過載引爆風險。`,
        );
      }

      saveSnapshot(get());
    },

    haggleCustomer: () => {
      const s = get();
      const cust = s.currentCustomer;
      if (!cust || s.phase !== 'playing') return;

      const faction = FACTIONS[cust.factionId];
      const result = calculateHaggleStep({
        customer: cust,
        selectedTraits: s.selectedTraits,
        factionRep: s.factionRep[cust.factionId] ?? 0,
      });

      if (result.walkedAway) {
        soundEngine.playWarningBuzz();
        pushLog('warn', `${cust.name}失去耐心扭頭離開：${faction.shooLines[0]}`);
        set((st) => ({
          factionRep: {
            ...st.factionRep,
            [cust.factionId]: clampNumber((st.factionRep[cust.factionId] ?? 0) - 3, -50, 100),
          },
          currentCustomer: null,
        }));
        get().summonNextCustomer();
        return;
      }

      if (result.success) {
        soundEngine.playCoinDeal();
        const line =
          faction.haggleSuccessLines[
            Math.floor(Math.random() * faction.haggleSuccessLines.length)
          ];
        set({
          currentCustomer: {
            ...cust,
            currentOffer: result.newOffer,
            patience: result.newPatience,
            haggleCount: cust.haggleCount + 1,
            dialogue: `${line}（新報價：${result.newOffer.toLocaleString()} CR）`,
          },
        });
        pushLog(
          'profit',
          `話術成功！${cust.name}將報價調整為 ${result.newOffer.toLocaleString()} CR。`,
        );
      } else {
        soundEngine.playWarningBuzz();
        const line =
          faction.haggleFailLines[Math.floor(Math.random() * faction.haggleFailLines.length)];
        set({
          currentCustomer: {
            ...cust,
            patience: result.newPatience,
            haggleCount: cust.haggleCount + 1,
            dialogue: line,
          },
        });
        pushLog('warn', `${cust.name}不吃這套，耐心下降至 ${result.newPatience}%。`);
      }

      saveSnapshot(get());
    },

    probeCustomer: () => {
      const s = get();
      const cust = s.currentCustomer;
      if (!cust || s.phase !== 'playing') return;
      if (cust.probed) {
        pushLog('info', `已經對 ${cust.name} 套過話，對方閉口不談了。`);
        return;
      }

      soundEngine.playClick();
      const isVet = s.selectedTraits.includes('black_market_vet');
      const nextPatience = Math.max(5, cust.patience - (isVet ? 6 : 12));

      let clue = '';
      if (cust.intent === 'sell_to_player' && cust.offeredItem) {
        const it = cust.offeredItem;
        if (it.isSting) {
          clue = '（對方眼神飄向走廊監視器，腰間隱約發出加密回傳訊號——極可能是釣魚局！）';
        } else if (it.heat >= 55) {
          clue = `「噓，小聲點！這貨剛從上層搜刮下來，熱度少說 ${Math.max(
            45,
            it.heat - 8,
          )}% 以上。」`;
        } else if (it.isOverloaded) {
          clue = '「提醒你一句，這東西接頭有點燙手，沒處理好別亂拆。」';
        } else {
          clue = `「放心，乾淨貨。真拿去轉手少說能賣到 ${Math.round(
            it.trueValue * 1.15,
          ).toLocaleString()} CR 以上！」`;
        }
      } else {
        const faction = FACTIONS[cust.factionId];
        clue = `「我們${faction.shortName}最缺 ${faction.preferredItemIds
          .slice(0, 2)
          .map((id) => ITEM_MAP[id]?.name ?? id)
          .join('、')}，你有貨的話絕不虧待。」`;
      }

      set({
        currentCustomer: { ...cust, probed: true, patience: nextPatience, dialogue: clue },
      });
      pushLog('info', `[套話情報] ${cust.name}：${clue}`);
      saveSnapshot(get());
    },

    shooCustomer: () => {
      const s = get();
      const cust = s.currentCustomer;
      if (!cust || s.phase !== 'playing') return;
      soundEngine.playIronShutter();
      pushLog('info', `你拉下半截防爆鐵窗，打發走了 ${cust.name}。`);
      set((st) => ({
        factionRep: {
          ...st.factionRep,
          [cust.factionId]: clampNumber((st.factionRep[cust.factionId] ?? 0) - 2, -50, 100),
        },
        currentCustomer: null,
      }));
      get().summonNextCustomer();
    },

    reportCustomer: () => {
      const s = get();
      const cust = s.currentCustomer;
      if (!cust || s.phase !== 'playing') return;

      const offered = cust.offeredItem;
      const isValidReport =
        Boolean(offered && (offered.isSting || offered.heat >= 55)) &&
        !isRiotNight(s.day, s.selectedTraits);

      if (isValidReport) {
        const reward = s.dailyEventId === 'ai_firmware_update' ? 300 : 150;
        soundEngine.playCoinDeal();
        set((st) => ({
          credits: st.credits + reward,
          alert: clampNumber(st.alert - 14, 0, 100),
          factionRep: {
            ...st.factionRep,
            warden: clampNumber(st.factionRep.warden + 10, -50, 100),
            [cust.factionId]: clampNumber(st.factionRep[cust.factionId] - 12, -50, 100),
          },
          currentCustomer: null,
        }));
        pushLog(
          'profit',
          `[舉報成功] 協助 AI 典獄長查獲違禁贓物！獲得獎金 +${reward} CR，警戒 -14%。`,
        );
      } else {
        soundEngine.playWarningBuzz();
        set((st) => ({
          credits: Math.max(0, st.credits - 80),
          alert: clampNumber(st.alert + 8, 0, 100),
          factionRep: {
            ...st.factionRep,
            [cust.factionId]: clampNumber(st.factionRep[cust.factionId] - 10, -50, 100),
          },
          currentCustomer: null,
        }));
        pushLog('danger', `[誣告罰款] 未查出重度違禁證據，AI 扣款 80 CR 且警戒 +8%！`);
      }

      get().summonNextCustomer();
      maybeTriggerRaid();
    },

    confirmCustomerDeal: () => {
      const s = get();
      const cust = s.currentCustomer;
      if (!cust || s.phase !== 'playing') return;

      if (cust.intent === 'sell_to_player') {
        const item = cust.offeredItem;
        if (!item) return;

        if (s.credits < cust.currentOffer) {
          soundEngine.playWarningBuzz();
          pushLog('warn', `信用點不足！需要 ${cust.currentOffer.toLocaleString()} CR。`);
          return;
        }

        if (s.selectedTraits.includes('clean_hands') && item.heat > 50) {
          soundEngine.playWarningBuzz();
          pushLog(
            'warn',
            `[潔癖雙手] 拒絕收購熱度超過 50% 的贓物「${item.name}」（實際熱度 ${item.heat}%）！`,
          );
          return;
        }

        if (item.isSting) {
          soundEngine.playWarningBuzz();
          const newAlert = clampNumber(s.alert + 35, 0, 100);
          set((st) => ({
            credits: st.credits - cust.currentOffer,
            alert: newAlert,
            currentCustomer: null,
            totalDeals: st.totalDeals + 1,
          }));
          pushLog(
            'danger',
            `⚠ 踩中 AI 獄警釣魚陷阱！「${item.name}」當場遭扣押，損失 ${cust.currentOffer.toLocaleString()} CR，警戒暴增 +35%！`,
          );
          get().summonNextCustomer();
          maybeTriggerRaid();
          saveSnapshot(get());
          return;
        }

        const heatAlertGain =
          isRiotNight(s.day, s.selectedTraits) || item.heat < 45
            ? 0
            : Math.round((item.heat - 40) * 0.16);

        soundEngine.playCoinDeal();
        recordDiscovery([item.templateId], [cust.factionId]);
        set((st) => ({
          credits: st.credits - cust.currentOffer,
          alert: clampNumber(st.alert + heatAlertGain, 0, 100),
          warehouse: [item, ...st.warehouse],
          selectedWarehouseItemId: item.uid,
          factionRep: {
            ...st.factionRep,
            [cust.factionId]: clampNumber(st.factionRep[cust.factionId] + 5, -50, 100),
          },
          totalDeals: st.totalDeals + 1,
          currentCustomer: null,
        }));

        pushLog(
          'info',
          `買斷收購「${item.name}」（-${cust.currentOffer.toLocaleString()} CR）${
            heatAlertGain > 0 ? `，高熱度警戒 +${heatAlertGain}%` : ''
          }。`,
        );

        get().summonNextCustomer();
        maybeTriggerRaid();
        saveSnapshot(get());
        return;
      }

      if (cust.requestedItemId) {
        get().sellWarehouseItemToCustomer(cust.requestedItemId);
      }
    },

    /**
     * 開立 3 天 35% 利息高利貸當票
     */
    createPawnTicket: () => {
      const s = get();
      const cust = s.currentCustomer;
      if (!cust || s.phase !== 'playing' || cust.intent !== 'sell_to_player') return;
      const item = cust.offeredItem;
      if (!item) return;

      const terms = calculatePawnTerms(cust.currentOffer, s.day);
      if (s.credits < terms.principal) {
        soundEngine.playWarningBuzz();
        pushLog('warn', `放款本金不足！開立當票需要 ${terms.principal.toLocaleString()} CR。`);
        return;
      }

      if (s.selectedTraits.includes('clean_hands') && item.heat > 50) {
        soundEngine.playWarningBuzz();
        pushLog('warn', `[潔癖雙手] 拒絕為熱度 >50% 的贓物「${item.name}」開立當票！`);
        return;
      }

      if (item.isSting) {
        soundEngine.playWarningBuzz();
        set((st) => ({
          credits: st.credits - terms.principal,
          alert: clampNumber(st.alert + 35, 0, 100),
          currentCustomer: null,
        }));
        pushLog('danger', `⚠ 釣魚陷阱！AI 獄警當場沒收放款 ${terms.principal} CR，警戒 +35%！`);
        get().summonNextCustomer();
        maybeTriggerRaid();
        saveSnapshot(get());
        return;
      }

      const ticket: PawnTicket = {
        id: `pt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        customerName: cust.name,
        factionId: cust.factionId,
        item,
        principal: terms.principal,
        redemptionTotal: terms.redemptionTotal,
        createdDay: s.day,
        dueDay: terms.dueDay,
      };

      soundEngine.playCoinDeal();
      recordDiscovery([item.templateId], [cust.factionId]);
      set((st) => ({
        credits: st.credits - terms.principal,
        pawnTickets: [ticket, ...st.pawnTickets],
        totalDeals: st.totalDeals + 1,
        factionRep: {
          ...st.factionRep,
          [cust.factionId]: clampNumber(st.factionRep[cust.factionId] + 4, -50, 100),
        },
        currentCustomer: null,
      }));

      pushLog(
        'profit',
        `[開立當票] 放款 ${terms.principal.toLocaleString()} CR 收押「${item.name}」，D${terms.dueDay} 到期應還 ${terms.redemptionTotal.toLocaleString()} CR（70% 回贖 / 30% 斷當沒收）。`,
      );
      get().summonNextCustomer();
      saveSnapshot(get());
    },

    sellWarehouseItemToCustomer: (uid) => {
      const s = get();
      const cust = s.currentCustomer;
      if (!cust || s.phase !== 'playing') return;

      const item = s.warehouse.find((it) => it.uid === uid);
      if (!item) return;

      const isRiot = isRiotNight(s.day, s.selectedTraits);
      const salePrice =
        cust.intent === 'buy_from_player' && cust.requestedItemId === uid
          ? cust.currentOffer
          : calculateSellPriceToCustomer({
              item,
              factionId: cust.factionId,
              factionRep: s.factionRep[cust.factionId] ?? 0,
              selectedTraits: s.selectedTraits,
              isRiot,
              dailyEventId: s.dailyEventId,
            });

      const alertGain = isRiot ? 0 : item.heat >= 50 ? Math.round(item.heat * 0.12) : 2;
      const gainedRebelKey =
        cust.factionId === 'rebel' && (item.isRebelKeyGear || item.templateId === 'warden_keycard')
          ? 1
          : 0;
      const nextRebelKeys = s.rebelKeys + gainedRebelKey;

      soundEngine.playCoinDeal();

      set((st) => ({
        credits: st.credits + salePrice,
        alert: clampNumber(st.alert + alertGain, 0, 100),
        warehouse: st.warehouse.filter((it) => it.uid !== uid),
        selectedWarehouseItemId:
          st.selectedWarehouseItemId === uid ? null : st.selectedWarehouseItemId,
        factionRep: {
          ...st.factionRep,
          [cust.factionId]: clampNumber(st.factionRep[cust.factionId] + 6, -50, 100),
        },
        totalDeals: st.totalDeals + 1,
        rebelKeys: nextRebelKeys,
        currentCustomer: null,
      }));

      pushLog(
        'profit',
        `將「${item.name}」售予 ${cust.name}，進帳 +${salePrice.toLocaleString()} CR${
          isRiot ? '（暴動夜 ×2.0！）' : ''
        }${
          gainedRebelKey > 0
            ? ` 🔑 獲贈 AI 主控台破解密鑰卡（${nextRebelKeys}/${REBEL_KEYS_TARGET}）！`
            : ''
        }`,
      );

      if (nextRebelKeys >= REBEL_KEYS_TARGET) {
        set({
          phase: 'gameover',
          ending: buildEndingSummary('rebel_uprising', get()),
        });
        return;
      }

      get().summonNextCustomer();
      maybeTriggerRaid();
      saveSnapshot(get());
    },

    summonNextCustomer: () => {
      const s = get();
      if (s.phase !== 'playing') return;
      const next = generateCustomer({
        day: s.day,
        isRiot: isRiotNight(s.day, s.selectedTraits),
        alert: s.alert,
        warehouse: s.warehouse,
        factionRep: s.factionRep,
        selectedTraits: s.selectedTraits,
        dailyEventId: s.dailyEventId,
        cyberMods: s.cyberMods,
      });
      recordDiscovery(next.offeredItem ? [next.offeredItem.templateId] : [], [next.factionId]);
      set({
        currentCustomer: next,
        customersServedToday: s.customersServedToday + 1,
      });
    },

    craftHydraCoolant: () => {
      const s = get();
      if (s.phase !== 'playing') return;
      const apCost = s.dailyEventId === 'coolant_leak' ? 0 : 1;
      if (s.ap < apCost) {
        soundEngine.playWarningBuzz();
        pushLog('warn', 'AP 不足，無法啟動冷卻液提純循環。');
        return;
      }

      soundEngine.playPurifyBubbles();
      const water = createGameItem('pure_water', {
        quality: 'standard',
        heat: 0,
        fullyScanned: true,
      });
      recordDiscovery(['pure_water']);
      set({
        ap: s.ap - apCost,
        warehouse: [water, ...s.warehouse],
      });
      pushLog(
        'profit',
        `[海德拉提純器] ${apCost === 0 ? '冷卻液外洩免費（0 AP）' : '消耗 1 AP '}產出「100% 冰川純水」。`,
      );
      saveSnapshot(get());
    },

    craftHydraRatPoop: () => {
      const s = get();
      if (s.phase !== 'playing') return;
      if (s.ratWaste < 1) {
        soundEngine.playWarningBuzz();
        pushLog('warn', '鼠糞廢液不足！在倉庫飼養變異實驗鼠或雜交金眼鼠即可穩定獲得。');
        return;
      }

      soundEngine.playPurifyBubbles();
      const water = createGameItem('pure_water', {
        quality: 'fine',
        heat: 0,
        fullyScanned: true,
      });
      recordDiscovery(['pure_water']);

      const cust = s.currentCustomer;
      const isNobleAtWindow = cust?.factionId === 'noble';

      if (isNobleAtWindow && cust) {
        soundEngine.playCoinDeal();
        const tip = 120;
        const easterLine =
          '「天哪……這股溫熱回甘的礦物氣息！北澤冰川精華液真是香極了！掌櫃，先收下這 120 CR 小費！」';
        set({
          ratWaste: s.ratWaste - 1,
          credits: s.credits + tip,
          warehouse: [water, ...s.warehouse],
          currentCustomer: {
            ...cust,
            dialogue: easterLine,
            nobleWaterEggTriggered: true,
            patience: Math.min(100, cust.patience + 20),
          },
          nobleEggBanner:
            '當面鼠糞煉水神梗觸發！上層貴族狂讚「北澤冰川精華液真是香極了」打賞 +120 CR！',
        });
        pushLog('easter', `[神梗觸發] 當著${cust.name}的面用鼠糞煉水，對方狂讚香極了並打賞 +120 CR！`);
        unlockAchievement('beize_master');
      } else {
        set({
          ratWaste: s.ratWaste - 1,
          warehouse: [water, ...s.warehouse],
        });
        pushLog('profit', '[海德拉提純器] 0 AP 鼠糞廢液煉水完成，獲得精良級「100% 冰川純水」！');
      }

      saveSnapshot(get());
    },

    upgradeHydraAutoPipe: () => {
      const s = get();
      if (s.workshops.hydraAutoPipe) return;
      if (s.credits < HYDRA_AUTO_PIPE_COST) {
        soundEngine.playWarningBuzz();
        pushLog('warn', `升級自動導料管需要 ${HYDRA_AUTO_PIPE_COST} CR。`);
        return;
      }
      soundEngine.playCoinDeal();
      set({
        credits: s.credits - HYDRA_AUTO_PIPE_COST,
        workshops: { ...s.workshops, hydraAutoPipe: true },
      });
      pushLog('profit', '已改裝海德拉自動導料管！此後每晚自動產出 1 瓶「100% 冰川純水」。');
      saveSnapshot(get());
    },

    unlockWorkshop: (trackId) => {
      const s = get();
      const meta = WORKSHOP_TRACKS.find((t) => t.id === trackId);
      if (!meta || s.workshops[trackId]) return;
      if (s.credits < meta.unlockCost) {
        soundEngine.playWarningBuzz();
        pushLog('warn', `解鎖「${meta.name}」需要 ${meta.unlockCost.toLocaleString()} CR。`);
        return;
      }

      soundEngine.playCoinDeal();
      set({
        credits: s.credits - meta.unlockCost,
        workshops: { ...s.workshops, [trackId]: true },
        miningRigCount: trackId === 'mining_rig' ? Math.max(1, s.miningRigCount) : s.miningRigCount,
      });
      pushLog('profit', `成功架設黑工坊設施：「${meta.name}」！`);
      saveSnapshot(get());
    },

    craftWorkshopRecipe: (recipeId) => {
      const s = get();
      const recipe = WORKSHOP_RECIPES.find((r) => r.id === recipeId);
      if (!recipe) return;

      if (!s.workshops[recipe.trackId]) {
        soundEngine.playWarningBuzz();
        pushLog('warn', '尚未解鎖對應工坊設施！');
        return;
      }
      if (s.ap < recipe.apCost) {
        soundEngine.playWarningBuzz();
        pushLog('warn', `需要 ${recipe.apCost} AP 才能加工「${recipe.name}」。`);
        return;
      }

      const remaining = [...s.warehouse];
      const consumed: GameItem[] = [];

      for (const reqId of recipe.requiredItems) {
        const idx = remaining.findIndex((it) => it.templateId === reqId);
        if (idx === -1) {
          soundEngine.playWarningBuzz();
          const missingName = ITEM_MAP[reqId]?.name ?? reqId;
          pushLog('warn', `原料不足：缺少「${missingName}」。可於王哥批發或鐵窗收購取得。`);
          return;
        }
        consumed.push(remaining[idx]);
        remaining.splice(idx, 1);
      }

      const hasOverloadedPart =
        (recipe.id === 'refurbish_arm' || recipe.id === 'refurbish_eye') &&
        consumed.some((it) => it.isOverloaded) &&
        !s.selectedTraits.includes('cyber_surgeon');

      if (hasOverloadedPart) {
        soundEngine.playWarningBuzz();
        const blastPenalty = 180;
        set({
          ap: s.ap - recipe.apCost,
          credits: Math.max(0, s.credits - blastPenalty),
          alert: clampNumber(s.alert + 8, 0, 100),
          warehouse: remaining,
        });
        pushLog(
          'danger',
          `💥 轟！未處理的⚡過載義體在工作台引爆！維修損耗 -${blastPenalty} CR、警戒 +8%！`,
        );
        maybeTriggerRaid();
        saveSnapshot(get());
        return;
      }

      soundEngine.playPurifyBubbles();
      const outputItem = createGameItem(recipe.outputItemId, {
        quality: recipe.outputQuality,
        heat: recipe.outputZeroHeat ? 0 : undefined,
        fullyScanned: true,
      });

      recordDiscovery([outputItem.templateId]);
      set({
        ap: s.ap - recipe.apCost,
        warehouse: [outputItem, ...remaining],
        ratWaste: s.ratWaste + (recipe.bonusRatWaste ?? 0),
      });

      pushLog(
        'profit',
        `[工坊完工] 產出「${outputItem.name}」（估值 ${outputItem.trueValue.toLocaleString()} CR）${
          recipe.bonusRatWaste ? `，附贈鼠糞 +${recipe.bonusRatWaste}` : ''
        }！`,
      );
      saveSnapshot(get());
    },

    expandMiningRig: () => {
      const s = get();
      if (!s.workshops.mining_rig) return;
      if (s.ap < 1) {
        soundEngine.playWarningBuzz();
        pushLog('warn', '需要 1 AP 來安裝加密晶片。');
        return;
      }
      const chipIdx = s.warehouse.findIndex((it) => it.templateId === 'encrypted_chip');
      if (chipIdx === -1) {
        soundEngine.playWarningBuzz();
        pushLog('warn', '倉庫中沒有「加密限制晶片」可用於擴充礦機。');
        return;
      }

      const nextWarehouse = [...s.warehouse];
      nextWarehouse.splice(chipIdx, 1);

      soundEngine.playCoinDeal();
      set({
        ap: s.ap - 1,
        warehouse: nextWarehouse,
        miningRigCount: s.miningRigCount + 1,
      });
      pushLog(
        'profit',
        `[算力擴充] 成功接入加密晶片！現有礦機 ${s.miningRigCount + 1} 台（每晚 +${(
          (s.miningRigCount + 1) *
          380
        ).toLocaleString()} CR）。`,
      );
      saveSnapshot(get());
    },

    degaussItem: (uid) => {
      const s = get();
      if (!s.workshops.degausser) return;
      if (s.ap < 1) {
        soundEngine.playWarningBuzz();
        pushLog('warn', '需要 1 AP 才能啟動消磁洗白。');
        return;
      }
      const item = s.warehouse.find((it) => it.uid === uid);
      if (!item) return;

      soundEngine.playScannerBeep(260);
      const nextVal = item.isDegaussed ? item.trueValue : Math.round(item.trueValue * 1.3);
      const cleaned: GameItem = {
        ...item,
        heat: 0,
        isOverloaded: false,
        isDegaussed: true,
        trueValue: nextVal,
        scannedSpectral: true,
        scannedSerial: true,
        scannedVoltage: true,
      };

      set({
        ap: s.ap - 1,
        alert: clampNumber(s.alert - 10, 0, 100),
        warehouse: s.warehouse.map((it) => (it.uid === uid ? cleaned : it)),
      });
      pushLog(
        'profit',
        `[電磁消磁] 「${cleaned.name}」洗白完成、估值升至 ${cleaned.trueValue.toLocaleString()} CR，警戒 -10%！`,
      );
      saveSnapshot(get());
    },

    /**
     * 撬開未標記走私盲盒箱（1 AP）
     */
    openMysteryCrate: (uid) => {
      const s = get();
      if (s.phase !== 'playing') return;
      if (s.ap < 1) {
        soundEngine.playWarningBuzz();
        pushLog('warn', '撬開走私盲盒需要 1 AP！');
        return;
      }
      const crateIdx = s.warehouse.findIndex(
        (it) => it.uid === uid && it.templateId === 'mystery_crate',
      );
      if (crateIdx === -1) return;

      const { item: loot, isJackpot } = openMysteryCrateLoot();
      const nextWarehouse = s.warehouse.filter((it) => it.uid !== uid);

      recordDiscovery([loot.templateId]);
      if (isJackpot) {
        soundEngine.playCoinDeal();
        unlockAchievement('crate_jackpot');
      } else {
        soundEngine.playIronShutter();
      }

      // 若直接開出 AI 主控台破解密鑰卡，同時入庫（可賣給反抗軍或直接當密鑰）
      set({
        ap: s.ap - 1,
        warehouse: [loot, ...nextWarehouse],
        selectedWarehouseItemId: loot.uid,
      });

      pushLog(
        isJackpot ? 'easter' : 'info',
        `[盲盒開箱] 撬開走私盲盒箱，抽出${isJackpot ? '稀有大獎' : ''}「${loot.name}」（估值 ${loot.trueValue.toLocaleString()} CR${
          loot.isOverloaded ? ' · ⚡過載易爆' : ''
        }）！`,
      );
      saveSnapshot(get());
    },

    /**
     * 黑醫「陳博士」主角自我義體改造
     */
    installCyberMod: (modId) => {
      const s = get();
      if (s.cyberMods[modId]) return;
      const def = CYBER_MODS.find((m) => m.id === modId);
      if (!def) return;

      if (s.credits < def.creditCost) {
        soundEngine.playWarningBuzz();
        pushLog('warn', `手術費不足！安裝「${def.name}」需要 ${def.creditCost} CR。`);
        return;
      }

      let nextWarehouse = [...s.warehouse];
      if (def.requiredItemId) {
        const idx = nextWarehouse.findIndex((it) => it.templateId === def.requiredItemId);
        if (idx === -1) {
          soundEngine.playWarningBuzz();
          const reqName = ITEM_MAP[def.requiredItemId]?.name ?? def.requiredItemId;
          pushLog('warn', `缺少改造核心材料：「${reqName}」！`);
          return;
        }
        nextWarehouse.splice(idx, 1);
      }

      soundEngine.playPurifyBubbles();
      set((st) => ({
        credits: st.credits - def.creditCost,
        warehouse: nextWarehouse,
        cyberMods: { ...st.cyberMods, [modId]: true },
        maxAp: modId === 'bio_liver' ? st.maxAp + 3 : st.maxAp,
        ap: modId === 'bio_liver' ? st.ap + 3 : st.ap,
        stashCapacity: modId === 'subdermal_lead' ? st.stashCapacity + 3 : st.stashCapacity,
      }));

      pushLog('easter', `[黑醫改造成功] 陳博士為你植入「${def.name}」！${def.effectText}`);
      unlockAchievement('cyber_augmented');
      saveSnapshot(get());
    },

    /**
     * 完成走私船長「紅雀」靠港拍賣大單（2.2x–3.0x 暴利）
     */
    fulfillSmugglerOrder: (orderId) => {
      const s = get();
      const order = s.smugglerOrders.find((o) => o.id === orderId && !o.fulfilled);
      if (!order) return;

      const idx = s.warehouse.findIndex((it) => it.templateId === order.templateId);
      if (idx === -1) {
        soundEngine.playWarningBuzz();
        pushLog('warn', `倉庫中沒有「${order.itemName}」可交付紅雀拍賣大單！`);
        return;
      }

      const nextWarehouse = [...s.warehouse];
      nextWarehouse.splice(idx, 1);

      soundEngine.playCoinDeal();
      set((st) => ({
        credits: st.credits + order.payout,
        warehouse: nextWarehouse,
        totalDeals: st.totalDeals + 1,
        factionRep: {
          ...st.factionRep,
          smuggler: clampNumber(st.factionRep.smuggler + 12, -50, 100),
        },
        smugglerOrders: st.smugglerOrders.map((o) =>
          o.id === orderId ? { ...o, fulfilled: true } : o,
        ),
      }));

      pushLog(
        'easter',
        `[紅雀拍賣大單成交] 交付「${order.itemName}」（${order.multiplier}x 天價），豪賺 +${order.payout.toLocaleString()} CR！`,
      );
      unlockAchievement('redfinch_vip');
      saveSnapshot(get());
    },

    moveToStash: (uid) => {
      const s = get();
      if (s.stash.length >= s.stashCapacity) {
        soundEngine.playWarningBuzz();
        pushLog('warn', `鉛板暗格已滿（${s.stash.length}/${s.stashCapacity}）！`);
        return;
      }
      const item = s.warehouse.find((it) => it.uid === uid);
      if (!item) return;

      soundEngine.playClick();
      set({
        warehouse: s.warehouse.filter((it) => it.uid !== uid),
        stash: [item, ...s.stash],
      });
      pushLog('info', `已將「${item.name}」藏入鉛板暗格。`);
      saveSnapshot(get());
    },

    moveFromStash: (uid) => {
      const s = get();
      const item = s.stash.find((it) => it.uid === uid);
      if (!item) return;

      soundEngine.playClick();
      set({
        stash: s.stash.filter((it) => it.uid !== uid),
        warehouse: [item, ...s.warehouse],
      });
      pushLog('info', `已將「${item.name}」從暗格取回倉庫。`);
      saveSnapshot(get());
    },

    hideAllHotItems: () => {
      const s = get();
      const freeSlots = s.stashCapacity - s.stash.length;
      if (freeSlots <= 0) {
        soundEngine.playWarningBuzz();
        pushLog('warn', '鉛板暗格已無空位！');
        return;
      }

      const hotItems = s.warehouse
        .filter((it) => it.heat >= HOT_ITEM_THRESHOLD)
        .sort((a, b) => b.heat - a.heat);

      if (hotItems.length === 0) {
        pushLog('info', '倉庫目前沒有熱度 ≥ 40% 的高危贓物。');
        return;
      }

      const toHide = hotItems.slice(0, freeSlots);
      const hideIds = new Set(toHide.map((it) => it.uid));

      soundEngine.playIronShutter();
      set({
        warehouse: s.warehouse.filter((it) => !hideIds.has(it.uid)),
        stash: [...toHide, ...s.stash],
      });
      pushLog('profit', `一鍵藏匿完成！已將 ${toHide.length} 件高熱度贓物塞入鉛板暗格。`);
      saveSnapshot(get());
    },

    discardWarehouseItem: (uid) => {
      const s = get();
      const item = s.warehouse.find((it) => it.uid === uid);
      if (!item) return;
      soundEngine.playClick();
      set({ warehouse: s.warehouse.filter((it) => it.uid !== uid) });
      pushLog('info', `已銷毀「${item.name}」。`);
      saveSnapshot(get());
    },

    buyWholesale: (entryId) => {
      const s = get();
      const entry = WHOLESALE_CATALOG.find((e) => e.id === entryId);
      if (!entry) return;
      if (s.credits < entry.price) {
        soundEngine.playWarningBuzz();
        pushLog('warn', `信用點不足！購買「${entry.name}」需要 ${entry.price} CR。`);
        return;
      }

      soundEngine.playCoinDeal();
      if (entry.type === 'material' && entry.itemTemplateId) {
        const bought = createGameItem(entry.itemTemplateId, {
          quality: 'standard',
          heat: entry.itemTemplateId === 'mystery_crate' ? 25 : 0,
          isOverloaded: false,
          fullyScanned: true,
        });
        recordDiscovery([bought.templateId], ['wang']);
        set({
          credits: s.credits - entry.price,
          warehouse: [bought, ...s.warehouse],
        });
        pushLog('info', `[王哥批發] 現金提貨「${bought.name}」（-${entry.price} CR）。`);
      } else if (entry.upgradeId === 'expand_stash') {
        set({
          credits: s.credits - entry.price,
          stashCapacity: s.stashCapacity + 2,
        });
        pushLog('profit', `[設施升級] 鉛板暗格已擴充至 ${s.stashCapacity + 2} 格！`);
      } else if (entry.upgradeId === 'caffeine_pump') {
        set({
          credits: s.credits - entry.price,
          maxAp: s.maxAp + 2,
          ap: s.ap + 2,
        });
        pushLog('profit', `[設施升級] 咖啡因靜脈泵上線！AP 上限升至 ${s.maxAp + 2}。`);
      } else if (entry.upgradeId === 'signal_jammer') {
        set({
          credits: s.credits - entry.price,
          alert: clampNumber(s.alert - 28, 0, 100),
        });
        pushLog('profit', '[訊號干擾] 一次性干擾器啟動，AI 警戒 -28%！');
      }

      saveSnapshot(get());
    },

    triggerRaidNow: () => {
      const s = get();
      if (s.raid.active || s.phase !== 'playing') return;

      const hotCount = s.warehouse.filter((it) => it.heat >= HOT_ITEM_THRESHOLD).length;
      const bribeCost = Math.max(240, Math.round(s.day * 90 + hotCount * 110));
      const raidSeconds = s.cyberMods.subdermal_lead
        ? SUBDERMAL_RAID_DURATION_SECONDS
        : RAID_DURATION_SECONDS;

      soundEngine.playRaidSiren();
      set({
        raid: {
          active: true,
          secondsLeft: raidSeconds,
          bribeCost,
          resolvedMessage: null,
        },
        mobileTab: 'workshop',
        rightTab: 'warehouse',
      });
      pushLog(
        'danger',
        `🚨 AI 典獄長突襲查房！${raidSeconds} 秒內藏進暗格、賄賂或投擲 EMP 手雷！`,
      );
    },

    tickRaidSecond: () => {
      const s = get();
      if (!s.raid.active) return;

      if (s.raid.secondsLeft > 1) {
        if (s.raid.secondsLeft <= 6) {
          soundEngine.playRaidSiren();
        }
        set({ raid: { ...s.raid, secondsLeft: s.raid.secondsLeft - 1 } });
        return;
      }

      const outcome = evaluateRaidOutcome(s.warehouse);
      if (outcome.confiscatedIds.length > 0) {
        soundEngine.playWarningBuzz();
        const msg = `搜查結束！AI 沒收 ${outcome.confiscatedIds.length} 件高危贓物並罰款 ${outcome.fine.toLocaleString()} CR。`;
        set({
          warehouse: outcome.keptItems,
          credits: Math.max(0, s.credits - outcome.fine),
          alert: outcome.alertAfterRaid,
          raid: { ...DEFAULT_RAID, resolvedMessage: msg },
        });
        pushLog('danger', `[查房結果] ${msg}`);
      } else {
        soundEngine.playCoinDeal();
        const msg = '搜查結束！倉庫乾淨無違禁品，AI 無人機掃描無果撤離。';
        set({
          alert: outcome.alertAfterRaid,
          raid: { ...DEFAULT_RAID, resolvedMessage: msg },
        });
        pushLog('profit', `[查房結果] ${msg}`);
      }

      saveSnapshot(get());
    },

    payRaidBribe: () => {
      const s = get();
      if (!s.raid.active) return;
      if (s.credits < s.raid.bribeCost) {
        soundEngine.playWarningBuzz();
        pushLog('warn', `賄賂金額不足（需要 ${s.raid.bribeCost.toLocaleString()} CR）！`);
        return;
      }

      soundEngine.playCoinDeal();
      set({
        credits: s.credits - s.raid.bribeCost,
        alert: clampNumber(s.alert - 26, 0, 100),
        raid: { ...DEFAULT_RAID, resolvedMessage: '賄賂成功，巡檢無人機撤離。' },
      });
      pushLog('profit', `[賄賂成功] 支付 ${s.raid.bribeCost.toLocaleString()} CR，警戒 -26%。`);
      saveSnapshot(get());
    },

    /**
     * 查房時投擲「土製 EMP 脈衝手雷」：瞬間癱瘓無人機、0 損失且警戒 -30%
     */
    throwEmpGrenadeInRaid: () => {
      const s = get();
      if (!s.raid.active) return;

      const wIdx = s.warehouse.findIndex((it) => it.templateId === 'emp_grenade');
      const sIdx = wIdx === -1 ? s.stash.findIndex((it) => it.templateId === 'emp_grenade') : -1;
      if (wIdx === -1 && sIdx === -1) {
        soundEngine.playWarningBuzz();
        pushLog('warn', '倉庫與暗格中都沒有「土製 EMP 脈衝手雷」！');
        return;
      }

      const nextWarehouse = [...s.warehouse];
      const nextStash = [...s.stash];
      if (wIdx !== -1) nextWarehouse.splice(wIdx, 1);
      else nextStash.splice(sIdx, 1);

      soundEngine.playScannerBeep(420);
      set({
        warehouse: nextWarehouse,
        stash: nextStash,
        alert: clampNumber(s.alert - 30, 0, 100),
        raid: { ...DEFAULT_RAID, resolvedMessage: 'EMP 手雷精準癱瘓 AI 無人機！' },
      });
      pushLog('easter', '💣 投擲土製 EMP 脈衝手雷！紅眼無人機當場宕機墜毀，0 損失且警戒 -30%！');
      unlockAchievement('emp_expert');
      saveSnapshot(get());
    },

    endCurrentDay: () => {
      const s = get();
      if (s.phase !== 'playing' || s.raid.active) return;

      const miningProfit = s.miningRigCount * 380;
      const miningAlertAdded = s.miningRigCount * 4;
      const autoWaterProduced = s.workshops.hydraAutoPipe ? 1 : 0;
      const ratWasteProduced = s.warehouse.filter(
        (it) => it.templateId === 'mutant_rat' || it.templateId === 'golden_mutant_rat',
      ).length;
      const cleanHandsAlertDelta = s.selectedTraits.includes('clean_hands') ? -5 : 0;

      // 結算到期高利貸當票
      const pawnOutcome = resolveDuePawnTickets(s.pawnTickets, s.day);
      const nextResolvedPawnCount = s.resolvedPawnCount + pawnOutcome.reports.length;

      const oxygenBillDue = getOxygenBillForDay(s.day);
      const creditsBeforeBill = s.credits + miningProfit + pawnOutcome.totalPayout;
      const canPayBill = creditsBeforeBill >= oxygenBillDue;
      const remainingCredits = canPayBill ? creditsBeforeBill - oxygenBillDue : creditsBeforeBill;

      const nextWarehouse = [...pawnOutcome.forfeitedItems, ...s.warehouse];
      if (autoWaterProduced > 0) {
        nextWarehouse.unshift(
          createGameItem('pure_water', { quality: 'standard', heat: 0, fullyScanned: true }),
        );
      }

      const nextAlert = clampNumber(
        s.alert + miningAlertAdded + cleanHandsAlertDelta - 3,
        0,
        100,
      );
      const nextDay = s.day + 1;
      const nextDayIsRiot = isRiotNight(nextDay, s.selectedTraits);
      const nextDaySmugglerDocked = isSmugglerDockDay(nextDay);
      const nextEventId = rollDailyEvent(nextDay);

      const summary: NightSummaryData = {
        completedDay: s.day,
        nextDay,
        miningProfit,
        miningAlertAdded,
        autoWaterProduced,
        ratWasteProduced,
        cleanHandsAlertDelta,
        pawnResolutions: pawnOutcome.reports,
        oxygenBillDue,
        oxygenBillPaid: canPayBill,
        nextDayIsRiot,
        nextDaySmugglerDocked,
        nextEventTitle: DAILY_EVENT_MAP[nextEventId].title,
        remainingCredits,
      };

      if (nextResolvedPawnCount >= 2) {
        unlockAchievement('pawn_reaper');
      }

      if (!canPayBill) {
        soundEngine.playWarningBuzz();
        set({
          credits: remainingCredits,
          warehouse: nextWarehouse,
          pawnTickets: pawnOutcome.remainingTickets,
          resolvedPawnCount: nextResolvedPawnCount,
          ratWaste: s.ratWaste + ratWasteProduced,
          nightSummary: summary,
          phase: 'gameover',
          ending: buildEndingSummary('oxygen_zero', { ...s, credits: remainingCredits }),
        });
        return;
      }

      soundEngine.playIronShutter();
      set({
        credits: remainingCredits,
        alert: nextAlert,
        warehouse: nextWarehouse,
        pawnTickets: pawnOutcome.remainingTickets,
        resolvedPawnCount: nextResolvedPawnCount,
        ratWaste: s.ratWaste + ratWasteProduced,
        dailyEventId: nextEventId,
        nightSummary: summary,
        phase: 'night_summary',
      });
    },

    proceedToNextDay: () => {
      const s = get();
      const nextDay = s.day + 1;
      const nextIsRiot = isRiotNight(nextDay, s.selectedTraits);
      const smugglerDocked = isSmugglerDockDay(nextDay);
      const smugglerOrders = smugglerDocked ? generateSmugglerOrders(nextDay) : [];

      const firstCustomer = generateCustomer({
        day: nextDay,
        isRiot: nextIsRiot,
        alert: s.alert,
        warehouse: s.warehouse,
        factionRep: s.factionRep,
        selectedTraits: s.selectedTraits,
        dailyEventId: s.dailyEventId,
        cyberMods: s.cyberMods,
      });

      const ev = DAILY_EVENT_MAP[s.dailyEventId];
      recordDiscovery(
        firstCustomer.offeredItem ? [firstCustomer.offeredItem.templateId] : [],
        smugglerDocked ? [firstCustomer.factionId, 'smuggler'] : [firstCustomer.factionId],
      );

      soundEngine.playIronShutter();
      set({
        phase: 'playing',
        day: nextDay,
        ap: s.maxAp,
        smugglerOrders,
        nightSummary: null,
        currentCustomer: firstCustomer,
        customersServedToday: 1,
        nobleEggBanner: null,
        logs: [
          createLog(
            nextDay,
            nextIsRiot ? 'danger' : smugglerDocked ? 'easter' : 'info',
            `${
              nextIsRiot ? '⚡【斷電暴動夜】售價 ×2.0！' : ''
            }${
              smugglerDocked ? '🏴‍☠️【船長紅雀靠港】3 筆 2.2x–3.0x 限時拍賣大單上線！' : ''
            }今晚事件：【${ev.title}】— ${ev.description}`,
          ),
          ...s.logs,
        ].slice(0, 50),
      });

      saveSnapshot(get());
    },

    investKingFund: () => {
      const s = get();
      if (s.phase !== 'playing') return;
      if (s.credits < KING_INVEST_STEP) {
        soundEngine.playWarningBuzz();
        pushLog('warn', `單次注資需 ${KING_INVEST_STEP.toLocaleString()} CR。`);
        return;
      }
      const nextInvested = s.kingInvested + KING_INVEST_STEP;
      soundEngine.playCoinDeal();
      set({
        credits: s.credits - KING_INVEST_STEP,
        kingInvested: nextInvested,
      });
      pushLog(
        'profit',
        `[暗盤注資] 累計掌控資金 ${nextInvested.toLocaleString()} / ${KING_FUND_TARGET.toLocaleString()} CR！`,
      );
      if (nextInvested >= KING_FUND_TARGET) {
        set({
          phase: 'gameover',
          ending: buildEndingSummary('new_king', get()),
        });
        return;
      }
      saveSnapshot(get());
    },

    buyEscapePod: () => {
      const s = get();
      if (s.phase !== 'playing') return;
      if (s.credits < ESCAPE_POD_COST) {
        soundEngine.playWarningBuzz();
        pushLog('warn', `購買私人逃生艙需要 ${ESCAPE_POD_COST.toLocaleString()} CR。`);
        return;
      }
      soundEngine.playCoinDeal();
      set({
        credits: s.credits - ESCAPE_POD_COST,
        phase: 'gameover',
        ending: buildEndingSummary('escape_pod', { ...s, credits: s.credits - ESCAPE_POD_COST }),
      });
    },
  };
});
