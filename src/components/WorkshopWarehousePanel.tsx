import React from 'react';
import {
  Wrench,
  Package,
  Lock,
  ShoppingBag,
  Archive,
  Trash2,
  Rocket,
  Crown,
  KeyRound,
  Cpu,
  Magnet,
  FileText,
  Sparkles,
  Check,
  Ship,
} from 'lucide-react';
import {
  CYBER_MODS,
  ESCAPE_POD_COST,
  HOT_ITEM_THRESHOLD,
  HYDRA_AUTO_PIPE_COST,
  ITEM_MAP,
  KING_FUND_TARGET,
  KING_INVEST_STEP,
  QUALITY_LABELS,
  REBEL_KEYS_TARGET,
  WHOLESALE_CATALOG,
  WORKSHOP_RECIPES,
  WORKSHOP_TRACKS,
} from '../data/gameData';
import { useGameStore } from '../store/useGameStore';
import type { RightPanelTabId, WarehouseFilter } from '../types/game';
import { calculateSellPriceToCustomer, isRiotNight } from '../utils/gameRules';
import { GameSprite } from './GameSprite';

const FILTER_TABS: readonly { id: WarehouseFilter; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'hot', label: '高熱度' },
  { id: 'consumable', label: '純水菸酒' },
  { id: 'cyber_arms', label: '義體軍火' },
  { id: 'bio_hydro', label: '生物水培' },
];

/**
 * 右欄（桌面）／第 3 分頁（手機）：5 分頁黑工坊、倉儲與當票改造系統
 * 1. 工作台（6 大黑工坊流派 + 四重終局進度）
 * 2. 倉庫（5 類篩選 + 一鍵藏高熱度 + 盲盒開箱 + 直接向鐵窗客人出售）
 * 3. 暗格（鉛板掃描盲區管理）
 * 4. 王哥批發（低價原料、走私盲盒與永久升級）
 * 5. 當票改造（3 天高利貸當票追蹤 + 黑醫陳博士自我義體改造 + 紅雀靠港狀態）
 */
export const WorkshopWarehousePanel: React.FC = () => {
  const day = useGameStore((s) => s.day);
  const credits = useGameStore((s) => s.credits);
  const ap = useGameStore((s) => s.ap);
  const selectedTraits = useGameStore((s) => s.selectedTraits);
  const factionRep = useGameStore((s) => s.factionRep);
  const currentCustomer = useGameStore((s) => s.currentCustomer);
  const warehouse = useGameStore((s) => s.warehouse);
  const stash = useGameStore((s) => s.stash);
  const stashCapacity = useGameStore((s) => s.stashCapacity);
  const ratWaste = useGameStore((s) => s.ratWaste);
  const miningRigCount = useGameStore((s) => s.miningRigCount);
  const workshops = useGameStore((s) => s.workshops);
  const cyberMods = useGameStore((s) => s.cyberMods);
  const pawnTickets = useGameStore((s) => s.pawnTickets);
  const smugglerOrders = useGameStore((s) => s.smugglerOrders);
  const dailyEventId = useGameStore((s) => s.dailyEventId);
  const kingInvested = useGameStore((s) => s.kingInvested);
  const rebelKeys = useGameStore((s) => s.rebelKeys);
  const rightTab = useGameStore((s) => s.rightTab);
  const warehouseFilter = useGameStore((s) => s.warehouseFilter);

  const setRightTab = useGameStore((s) => s.setRightTab);
  const setWarehouseFilter = useGameStore((s) => s.setWarehouseFilter);
  const selectWarehouseItem = useGameStore((s) => s.selectWarehouseItem);
  const setMobileTab = useGameStore((s) => s.setMobileTab);
  const setSmugglerModalOpen = useGameStore((s) => s.setSmugglerModalOpen);

  const craftHydraCoolant = useGameStore((s) => s.craftHydraCoolant);
  const craftHydraRatPoop = useGameStore((s) => s.craftHydraRatPoop);
  const upgradeHydraAutoPipe = useGameStore((s) => s.upgradeHydraAutoPipe);
  const unlockWorkshop = useGameStore((s) => s.unlockWorkshop);
  const craftWorkshopRecipe = useGameStore((s) => s.craftWorkshopRecipe);
  const expandMiningRig = useGameStore((s) => s.expandMiningRig);
  const degaussItem = useGameStore((s) => s.degaussItem);
  const openMysteryCrate = useGameStore((s) => s.openMysteryCrate);
  const installCyberMod = useGameStore((s) => s.installCyberMod);

  const moveToStash = useGameStore((s) => s.moveToStash);
  const moveFromStash = useGameStore((s) => s.moveFromStash);
  const hideAllHotItems = useGameStore((s) => s.hideAllHotItems);
  const discardWarehouseItem = useGameStore((s) => s.discardWarehouseItem);
  const sellWarehouseItemToCustomer = useGameStore((s) => s.sellWarehouseItemToCustomer);
  const buyWholesale = useGameStore((s) => s.buyWholesale);
  const investKingFund = useGameStore((s) => s.investKingFund);
  const buyEscapePod = useGameStore((s) => s.buyEscapePod);

  const riot = isRiotNight(day, selectedTraits);
  const coolantFree = dailyEventId === 'coolant_leak';
  const hotWarehouseCount = warehouse.filter((it) => it.heat >= HOT_ITEM_THRESHOLD).length;
  const chipCount = warehouse.filter((it) => it.templateId === 'encrypted_chip').length;
  const installedModCount = Object.values(cyberMods).filter(Boolean).length;
  const openSmugglerCount = smugglerOrders.filter((o) => !o.fulfilled).length;

  const filteredWarehouse = warehouse.filter((item) => {
    if (warehouseFilter === 'all') return true;
    if (warehouseFilter === 'hot') return item.heat >= HOT_ITEM_THRESHOLD;
    if (warehouseFilter === 'cyber_arms') {
      return item.category === 'cyber_arms' || item.category === 'contraband';
    }
    return item.category === warehouseFilter;
  });

  const subTabs: { id: RightPanelTabId; label: string; badge?: string; icon: React.ReactNode }[] = [
    { id: 'workshop', label: '工作台', icon: <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> },
    {
      id: 'warehouse',
      label: '倉庫',
      badge: String(warehouse.length),
      icon: <Package className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'stash',
      label: '暗格',
      badge: `${stash.length}/${stashCapacity}`,
      icon: <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'wholesale',
      label: '批發',
      icon: <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'pawn_mods',
      label: '當票改造',
      badge: pawnTickets.length > 0 ? `${pawnTickets.length}單` : `${installedModCount}/3`,
      icon: <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
  ];

  const countInWarehouse = (templateId: string) =>
    warehouse.filter((it) => it.templateId === templateId).length;

  return (
    <section
      aria-label="黑工坊與倉儲系統"
      className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-lg border border-slate-800 bg-[#0d1420]"
    >
      {/* 頂部 5 分頁切換列 */}
      <div
        role="tablist"
        aria-label="工坊倉儲分頁"
        className="grid shrink-0 grid-cols-5 gap-1 border-b border-slate-800 bg-[#0a1019] p-1.5"
      >
        {subTabs.map((tab) => {
          const active = rightTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              data-testid={`right-tab-${tab.id}`}
              aria-selected={active}
              onClick={() => setRightTab(tab.id)}
              className={`flex min-h-[44px] min-w-0 flex-col items-center justify-center gap-0.5 rounded px-0.5 text-[10px] font-bold transition-colors sm:text-[11px] ${
                active
                  ? 'bg-amber-500 text-[#090d14]'
                  : 'bg-[#121b2a] text-slate-300 hover:bg-[#1a263a]'
              }`}
            >
              <div className="flex items-center justify-center gap-0.5 max-w-full">
                {tab.icon}
                <span className="truncate">{tab.label}</span>
              </div>
              {tab.badge && (
                <span
                  className={`font-mono-num text-[9px] leading-none sm:text-[10px] ${
                    active ? 'text-[#090d14]/85' : 'text-slate-400'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 主清單捲動區 */}
      <div className="prison-scroll flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-2.5 space-y-2.5">
        {/* ================= 分頁 1：六大黑工坊 + 終局推進 ================= */}
        {rightTab === 'workshop' && (
          <>
            {/* 1. 海德拉廢液提純器（免費開局核心工坊） */}
            <div className="rounded border border-cyan-500/35 bg-[#101928] p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <GameSprite
                    src="/assets/item_hydra_purifier.png"
                    alt="海德拉廢液提純器"
                    fallbackIcon="🚰"
                    className="h-9 w-9 shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-xs font-bold text-cyan-200">
                      海德拉廢液提純器
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      鼠糞廢液庫存：
                      <strong className="font-mono-num text-amber-300"> {ratWaste} 份</strong>
                      {workshops.hydraAutoPipe ? ' · 自動導料管運作中' : ' · 當面為貴族煉水有奇效'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  disabled={!coolantFree && ap < 1}
                  onClick={() => craftHydraCoolant()}
                  className="min-h-[44px] rounded border border-cyan-500/40 bg-cyan-950/40 px-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-900/55 disabled:opacity-40"
                >
                  {coolantFree ? '冷卻液煉水 (0 AP 限時)' : '冷卻液煉水 (1 AP)'}
                </button>
                <button
                  type="button"
                  disabled={ratWaste < 1}
                  onClick={() => craftHydraRatPoop()}
                  className="min-h-[44px] rounded border border-amber-500/50 bg-amber-950/40 px-2 text-xs font-bold text-amber-200 hover:bg-amber-900/55 disabled:opacity-40"
                >
                  鼠糞煉水 (0 AP)
                </button>
              </div>

              {!workshops.hydraAutoPipe && (
                <button
                  type="button"
                  disabled={credits < HYDRA_AUTO_PIPE_COST}
                  onClick={() => upgradeHydraAutoPipe()}
                  className="min-h-[44px] w-full rounded border border-slate-700 bg-[#152134] px-3 text-xs font-semibold text-slate-200 hover:border-cyan-400/60 disabled:opacity-45"
                >
                  升級自動導料管（{HYDRA_AUTO_PIPE_COST} CR · 每晚自動產 1 瓶純水）
                </button>
              )}
            </div>

            {/* 2~6 其他五大黑工坊 */}
            {WORKSHOP_TRACKS.filter((t) => t.id !== 'hydra').map((track) => {
              const unlocked = workshops[track.id];
              const recipes = WORKSHOP_RECIPES.filter((r) => r.trackId === track.id);

              return (
                <div
                  key={track.id}
                  className="rounded border border-slate-800 bg-[#101826] p-2.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <GameSprite
                        src={track.sprite}
                        alt={track.name}
                        fallbackIcon={track.fallbackIcon}
                        className="h-9 w-9 shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="truncate text-xs font-bold text-slate-100">
                          {track.name}
                        </h3>
                        <p className="text-[11px] leading-snug text-slate-400">
                          {track.tagline}
                        </p>
                      </div>
                    </div>

                    {!unlocked && (
                      <button
                        type="button"
                        disabled={credits < track.unlockCost}
                        onClick={() => unlockWorkshop(track.id)}
                        className="min-h-[44px] shrink-0 rounded bg-amber-500 px-3 text-xs font-bold text-[#090d14] hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 whitespace-nowrap"
                      >
                        解鎖 {track.unlockCost} CR
                      </button>
                    )}
                  </div>

                  {/* 解鎖後的配方操作區 */}
                  {unlocked && recipes.length > 0 && (
                    <div className="space-y-1.5">
                      {recipes.map((recipe) => {
                        const reqParts = recipe.requiredItems.map(
                          (id) => ITEM_MAP[id]?.name ?? id,
                        );
                        if (recipe.requiredRatWaste) {
                          reqParts.push(`鼠糞 ×${recipe.requiredRatWaste}`);
                        }
                        const reqSummary = reqParts.join(' + ');
                        return (
                          <button
                            key={recipe.id}
                            type="button"
                            disabled={ap < recipe.apCost}
                            onClick={() => craftWorkshopRecipe(recipe.id)}
                            className="flex min-h-[48px] w-full flex-col justify-center rounded border border-slate-700 bg-[#152033] px-2.5 py-1.5 text-left transition-colors hover:border-amber-400/60 hover:bg-[#1a2942] disabled:opacity-45"
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span className="truncate text-xs font-bold text-slate-100">
                                {recipe.name}
                              </span>
                              <span className="font-mono-num shrink-0 text-[11px] font-bold text-cyan-300">
                                {recipe.apCost} AP
                              </span>
                            </div>
                            <span className="mt-0.5 text-[10px] text-slate-400">
                              原料：{reqSummary}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* 地下算力礦機架專屬介面 */}
                  {unlocked && track.id === 'mining_rig' && (
                    <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
                      <div className="flex items-center justify-between text-xs text-slate-300">
                        <span>運作中礦機：{miningRigCount} 台</span>
                        <span className="font-mono-num text-emerald-400 font-bold">
                          每晚 +{(miningRigCount * 380).toLocaleString()} CR（警戒 +{miningRigCount * 4}%）
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={ap < 1 || chipCount < 1}
                        onClick={() => expandMiningRig()}
                        className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded border border-cyan-500/45 bg-cyan-950/35 px-3 text-xs font-semibold text-cyan-200 hover:bg-cyan-900/50 disabled:opacity-40"
                      >
                        <Cpu className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>投入加密限制晶片擴充礦機（現有 {chipCount} 片 · 1 AP）</span>
                      </button>
                    </div>
                  )}

                  {/* 電磁消磁洗白箱專屬介面 */}
                  {unlocked && track.id === 'degausser' && (
                    <div className="space-y-1.5">
                      {warehouse.filter((it) => it.heat > 0 || it.isOverloaded).length === 0 ? (
                        <p className="text-[11px] text-slate-500">
                          倉庫中目前無需洗白的高熱度或過載物品。
                        </p>
                      ) : (
                        warehouse
                          .filter((it) => it.heat > 0 || it.isOverloaded)
                          .slice(0, 4)
                          .map((it) => (
                            <button
                              key={it.uid}
                              type="button"
                              disabled={ap < 1}
                              onClick={() => degaussItem(it.uid)}
                              className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded border border-slate-700 bg-[#152033] px-2.5 text-xs text-slate-200 hover:border-cyan-400/60 disabled:opacity-45"
                            >
                              <span className="flex items-center gap-1.5 truncate">
                                <Magnet className="h-3.5 w-3.5 text-cyan-300 shrink-0" aria-hidden="true" />
                                <span className="truncate">{it.name}</span>
                              </span>
                              <span className="font-mono-num shrink-0 text-[11px] text-amber-300">
                                熱度 {it.heat}% → 0% (1 AP)
                              </span>
                            </button>
                          ))
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* 四重終局進度控制板 */}
            <div className="rounded border border-amber-500/35 bg-[#121722] p-2.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-amber-300">終局路線推進</span>
                <span className="font-mono-num text-[11px] text-emerald-300 flex items-center gap-1">
                  <KeyRound className="h-3 w-3" aria-hidden="true" />
                  反抗軍密鑰 {rebelKeys}/{REBEL_KEYS_TARGET}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={credits < ESCAPE_POD_COST}
                  onClick={() => buyEscapePod()}
                  className="flex min-h-[48px] min-w-0 flex-col items-center justify-center rounded border border-cyan-500/50 bg-cyan-950/35 px-2.5 py-1.5 text-cyan-200 hover:bg-cyan-900/50 disabled:opacity-45"
                >
                  <span className="flex items-center gap-1 text-xs font-bold whitespace-nowrap">
                    <Rocket className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    買逃生艙離場
                  </span>
                  <span className="font-mono-num text-[10px] text-cyan-300/90 whitespace-nowrap">
                    需 {ESCAPE_POD_COST.toLocaleString()} CR
                  </span>
                </button>

                <button
                  type="button"
                  disabled={credits < KING_INVEST_STEP}
                  onClick={() => investKingFund()}
                  className="flex min-h-[48px] min-w-0 flex-col items-center justify-center rounded border border-amber-500/50 bg-amber-950/35 px-2.5 py-1.5 text-amber-200 hover:bg-amber-900/50 disabled:opacity-45"
                >
                  <span className="flex items-center gap-1 text-xs font-bold whitespace-nowrap">
                    <Crown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    新王注資 +{KING_INVEST_STEP.toLocaleString()}
                  </span>
                  <span className="font-mono-num text-[10px] text-amber-300/90 whitespace-nowrap">
                    {kingInvested.toLocaleString()} / {KING_FUND_TARGET.toLocaleString()} CR
                  </span>
                </button>
              </div>
              <p className="text-[10px] text-slate-400">
                結局 C：向「斷鎖者反抗軍」出售軍規電池／加密晶片／改裝脈衝槍累積 3 枚密鑰。
              </p>
            </div>
          </>
        )}

        {/* ================= 分頁 2：倉庫（5 類篩選 + 盲盒開箱 + 一鍵藏高熱度） ================= */}
        {rightTab === 'warehouse' && (
          <>
            <div className="flex flex-col gap-1.5">
              <div className="grid grid-cols-5 gap-1">
                {FILTER_TABS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setWarehouseFilter(f.id)}
                    className={`min-h-[44px] min-w-0 rounded px-1 text-[11px] font-semibold transition-colors whitespace-nowrap truncate ${
                      warehouseFilter === f.id
                        ? 'bg-cyan-500 text-[#090d14]'
                        : 'bg-[#141e30] text-slate-300 hover:bg-[#1c2940]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={hotWarehouseCount === 0 || stash.length >= stashCapacity}
                onClick={() => hideAllHotItems()}
                className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded border border-red-500/55 bg-red-950/40 px-3 text-xs font-bold text-red-200 hover:bg-red-900/55 disabled:opacity-40"
              >
                <Archive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  一鍵藏高熱度贓物（倉庫裸露 {hotWarehouseCount} 件 · 暗格剩 {stashCapacity - stash.length} 格）
                </span>
              </button>
            </div>

            {filteredWarehouse.length === 0 ? (
              <div className="rounded border border-dashed border-slate-800 py-8 text-center text-xs text-slate-500">
                此分類暫無存貨。可於鐵窗收購、工坊煉製或王哥批發補貨。
              </div>
            ) : (
              <div className="space-y-2">
                {filteredWarehouse.map((item) => {
                  const isHot = item.heat >= HOT_ITEM_THRESHOLD;
                  const isCrate = item.templateId === 'mystery_crate';
                  const estSellPrice = currentCustomer
                    ? calculateSellPriceToCustomer({
                        item,
                        factionId: currentCustomer.factionId,
                        factionRep: factionRep[currentCustomer.factionId] ?? 0,
                        selectedTraits,
                        isRiot: riot,
                        dailyEventId,
                      })
                    : item.trueValue;

                  return (
                    <div
                      key={item.uid}
                      className={`rounded border p-2.5 ${
                        isHot
                          ? 'border-red-500/45 bg-[#1a1016]'
                          : isCrate
                            ? 'border-amber-400/55 bg-[#19160f]'
                            : 'border-slate-800 bg-[#101826]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <GameSprite
                          src={item.sprite}
                          alt={item.name}
                          fallbackIcon={item.fallbackIcon}
                          className="h-11 w-11 shrink-0 rounded border border-slate-700/70 bg-[#090d14] p-1"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="truncate text-xs font-bold text-slate-100">
                              {item.name}
                            </span>
                            <span className="font-mono-num shrink-0 text-xs font-bold text-amber-400">
                              估值 {item.trueValue.toLocaleString()}
                            </span>
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-slate-400">
                            <span>{QUALITY_LABELS[item.quality]}</span>
                            <span aria-hidden="true">·</span>
                            <span className={isHot ? 'text-red-400 font-semibold' : ''}>
                              熱度 {item.heat}%
                            </span>
                            {item.isOverloaded && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-amber-400 font-semibold">⚡過載</span>
                              </>
                            )}
                            {item.isRebelKeyGear && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-emerald-400">反抗軍關鍵資</span>
                              </>
                            )}
                            {item.templateId === 'emp_grenade' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-cyan-300 font-semibold">查房可用</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* 走私盲盒專屬撬開開箱鈕 */}
                      {isCrate && (
                        <button
                          type="button"
                          disabled={ap < 1}
                          onClick={() => openMysteryCrate(item.uid)}
                          className="mt-2 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded bg-amber-500 px-3 text-xs font-bold text-[#090d14] hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500"
                        >
                          <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>撬開走私盲盒開箱（1 AP · 機率出典獄長金卡／異星孢子）</span>
                        </button>
                      )}

                      <div className="mt-2 grid grid-cols-3 gap-1.5">
                        <button
                          type="button"
                          disabled={!currentCustomer}
                          onClick={() => sellWarehouseItemToCustomer(item.uid)}
                          className="min-h-[44px] rounded bg-emerald-500/20 border border-emerald-500/50 px-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/30 disabled:opacity-40 whitespace-nowrap"
                        >
                          售出 +{estSellPrice}
                        </button>
                        <button
                          type="button"
                          disabled={stash.length >= stashCapacity}
                          onClick={() => moveToStash(item.uid)}
                          className="min-h-[44px] rounded border border-slate-700 bg-[#152033] px-2 text-xs font-semibold text-cyan-200 hover:border-cyan-400/60 disabled:opacity-40 whitespace-nowrap"
                        >
                          藏進暗格
                        </button>
                        <div className="grid grid-cols-2 gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              selectWarehouseItem(item.uid);
                              setMobileTab('appraisal');
                            }}
                            aria-label={`檢視鑑定 ${item.name}`}
                            className="min-h-[44px] rounded border border-slate-700 bg-[#152033] text-[11px] font-semibold text-slate-200 hover:border-slate-500"
                          >
                            鑑定
                          </button>
                          <button
                            type="button"
                            onClick={() => discardWarehouseItem(item.uid)}
                            aria-label={`銷毀 ${item.name}`}
                            className="flex min-h-[44px] items-center justify-center rounded border border-slate-800 bg-[#141720] text-slate-400 hover:border-red-500/60 hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ================= 分頁 3：鉛板暗格 ================= */}
        {rightTab === 'stash' && (
          <div className="space-y-2.5">
            <div className="rounded border border-slate-700 bg-[#101826] p-2.5 text-xs text-slate-300">
              <div className="flex items-center justify-between font-bold">
                <span>鉛板屏蔽暗格</span>
                <span className="font-mono-num text-cyan-300">
                  {stash.length} / {stashCapacity} 格
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                藏於鉛板暗格內的違禁品可 100% 躲過 AI 典獄長查房掃描。
              </p>
            </div>

            {stash.length === 0 ? (
              <div className="rounded border border-dashed border-slate-800 py-8 text-center text-xs text-slate-500">
                暗格目前空空如也。
              </div>
            ) : (
              stash.map((item) => (
                <div
                  key={item.uid}
                  className="flex items-center justify-between gap-2 rounded border border-slate-800 bg-[#101826] p-2.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <GameSprite
                      src={item.sprite}
                      alt={item.name}
                      fallbackIcon={item.fallbackIcon}
                      className="h-10 w-10 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-100">
                        {item.name}
                      </div>
                      <div className="font-mono-num text-[11px] text-slate-400">
                        熱度 {item.heat}% · 真值 {item.trueValue.toLocaleString()} CR
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => moveFromStash(item.uid)}
                    className="min-h-[44px] shrink-0 rounded border border-cyan-500/50 bg-cyan-950/35 px-3 text-xs font-semibold text-cyan-200 hover:bg-cyan-900/50 whitespace-nowrap"
                  >
                    取回倉庫
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* ================= 分頁 4：王哥地下批發 ================= */}
        {rightTab === 'wholesale' && (
          <div className="space-y-2">
            {/* 王哥立繪與批發簡介 */}
            <div className="flex items-center gap-2.5 rounded border border-amber-500/35 bg-[#121a28] p-2.5">
              <GameSprite
                src="/assets/npc_wang_wholesale.png"
                alt="地下批發商王哥"
                fallbackIcon="🧳"
                className="h-12 w-12 shrink-0 rounded border border-amber-500/40 bg-[#090d14] p-1"
              />
              <div className="min-w-0">
                <div className="text-xs font-bold text-amber-300">地下批發商「王哥」</div>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                  「現金現貨零熱度原料、限量走私盲盒，還有 W-404 永久暗格改裝，全艦最公道！」
                </p>
              </div>
            </div>

            {WHOLESALE_CATALOG.map((entry) => {
              const ownedCount = entry.itemTemplateId
                ? countInWarehouse(entry.itemTemplateId)
                : null;
              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2 rounded border border-slate-800 bg-[#101826] p-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GameSprite
                      src={entry.sprite}
                      alt={entry.name}
                      fallbackIcon={entry.fallbackIcon}
                      className="h-10 w-10 shrink-0 rounded border border-slate-800 bg-[#090d14] p-1"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-bold text-slate-100">
                          {entry.name}
                        </span>
                        {ownedCount !== null && (
                          <span className="font-mono-num shrink-0 text-[10px] text-slate-400">
                            (庫存 {ownedCount})
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                        {entry.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={credits < entry.price}
                    onClick={() => buyWholesale(entry.id)}
                    className="min-h-[44px] shrink-0 rounded bg-amber-500 px-3 text-xs font-bold text-[#090d14] hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 font-mono-num whitespace-nowrap"
                  >
                    {entry.price} CR
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* ================= 分頁 5：高利貸當票 + 黑醫陳博士改造 + 紅雀靠港 ================= */}
        {rightTab === 'pawn_mods' && (
          <div className="space-y-3">
            {/* 1. 進行中的 3 天高利貸當票 */}
            <div className="rounded border border-violet-500/40 bg-[#121224] p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-violet-200">
                  進行中的 3 天高利貸當票（35% 利息）
                </h3>
                <span className="font-mono-num text-[11px] text-violet-300">
                  {pawnTickets.length} 張
                </span>
              </div>

              {pawnTickets.length === 0 ? (
                <p className="text-[11px] text-slate-400">
                  尚無進行中當票。在鐵窗點擊「3 天當票」放款 75% 本金，到期 70% 連本帶利回贖、30% 免費斷當沒收！
                </p>
              ) : (
                <div className="space-y-1.5">
                  {pawnTickets.map((ticket) => {
                    const daysLeft = Math.max(0, ticket.dueDay - day);
                    return (
                      <div
                        key={ticket.id}
                        className="flex items-center justify-between gap-2 rounded border border-violet-500/30 bg-[#0d1020] p-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <GameSprite
                            src={ticket.item.sprite}
                            alt={ticket.item.name}
                            fallbackIcon={ticket.item.fallbackIcon}
                            className="h-9 w-9 shrink-0 rounded border border-slate-700 bg-[#090d14] p-0.5"
                          />
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-slate-100">
                              {ticket.item.name}
                            </div>
                            <div className="truncate text-[10px] text-slate-400">
                              典當人：{ticket.customerName} · 放款 {ticket.principal} CR
                            </div>
                          </div>
                        </div>
                        <div className="shrink-0 text-right font-mono-num">
                          <div className="text-xs font-bold text-emerald-400">
                            +{ticket.redemptionTotal} CR
                          </div>
                          <div className="text-[10px] text-violet-300">
                            D{ticket.dueDay} 到期（剩 {daysLeft} 天）
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 2. 黑醫「陳博士」自我義體改造診所 */}
            <div className="rounded border border-teal-500/40 bg-[#0f1c22] p-2.5 space-y-2">
              <div className="flex items-center gap-2.5">
                <GameSprite
                  src="/assets/npc_corrupt_doc.png"
                  alt="黑市醫生陳博士"
                  fallbackIcon="🩺"
                  className="h-12 w-12 shrink-0 rounded border border-teal-500/40 bg-[#090d14] p-1"
                />
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-teal-200">
                    黑市醫生「陳博士」義體改造診所
                  </h3>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                    「躺上手術台，裝幾件軍規插件，全艦 3 件裝滿解鎖隱藏賽博成就！」
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {CYBER_MODS.map((mod) => {
                  const installed = cyberMods[mod.id];
                  const hasReqItem =
                    !mod.requiredItemId || countInWarehouse(mod.requiredItemId) > 0;
                  const reqItemName = mod.requiredItemId
                    ? ITEM_MAP[mod.requiredItemId]?.name ?? mod.requiredItemId
                    : null;
                  const canInstall =
                    !installed && credits >= mod.creditCost && hasReqItem;

                  return (
                    <div
                      key={mod.id}
                      className={`rounded border p-2.5 ${
                        installed
                          ? 'border-emerald-500/50 bg-emerald-950/20'
                          : 'border-slate-700/90 bg-[#101826]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          <GameSprite
                            src={mod.sprite}
                            alt={mod.name}
                            fallbackIcon={mod.fallbackIcon}
                            className="h-10 w-10 shrink-0 rounded border border-slate-700 bg-[#090d14] p-1"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-100">
                              {mod.name}
                            </div>
                            <p className="mt-0.5 text-[11px] leading-snug text-slate-300">
                              {mod.effectText}
                            </p>
                            {reqItemName && !installed && (
                              <div
                                className={`mt-1 text-[10px] font-semibold ${
                                  hasReqItem ? 'text-emerald-400' : 'text-amber-300'
                                }`}
                              >
                                需備妥：{reqItemName}（倉庫 {countInWarehouse(mod.requiredItemId!)} 件）
                              </div>
                            )}
                          </div>
                        </div>

                        {installed ? (
                          <span className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded border border-emerald-500/50 bg-emerald-950/60 px-2.5 text-[11px] font-bold text-emerald-300 whitespace-nowrap">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            已植入
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={!canInstall}
                            onClick={() => installCyberMod(mod.id)}
                            className="min-h-[44px] shrink-0 rounded bg-teal-400 px-3 text-xs font-bold text-[#090d14] hover:bg-teal-300 disabled:bg-slate-800 disabled:text-slate-500 font-mono-num whitespace-nowrap"
                          >
                            植入 {mod.creditCost} CR
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. 深空走私船長「紅雀」定期靠港狀態 */}
            <div className="rounded border border-rose-500/40 bg-[#1c1018] p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <GameSprite
                    src="/assets/npc_smuggler_captain.png"
                    alt="深空走私船長紅雀"
                    fallbackIcon="🏴‍☠️"
                    className="h-11 w-11 shrink-0 rounded border border-rose-500/40 bg-[#090d14] p-1"
                  />
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-rose-200">
                      走私船長「紅雀」定期拍賣
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {smugglerOrders.length > 0
                        ? `靠港中！剩餘 ${openSmugglerCount} 筆 2.2x~3.0x 超高價急單`
                        : '每第 3、6、9、12、15、18 日秘密靠港，高價掃貨！'}
                    </p>
                  </div>
                </div>

                {smugglerOrders.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSmugglerModalOpen(true)}
                    className="flex min-h-[44px] shrink-0 items-center gap-1 rounded bg-rose-500 px-3 text-xs font-bold text-white hover:bg-rose-400 whitespace-nowrap"
                  >
                    <Ship className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>查看急單</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

