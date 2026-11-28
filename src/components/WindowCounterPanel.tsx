import React from 'react';
import {
  CheckCircle2,
  HandCoins,
  MessageSquareMore,
  DoorOpen,
  Siren,
  ScanSearch,
  Sparkles,
  FileText,
  Eye,
} from 'lucide-react';
import { FACTIONS, QUALITY_LABELS } from '../data/gameData';
import { useGameStore } from '../store/useGameStore';
import { calculatePawnTerms, isRiotNight } from '../utils/gameRules';
import { GameSprite } from './GameSprite';

/**
 * 左欄（桌面）／第 1 分頁（手機）：防爆鐵窗交易櫃檯
 * 包含動態廊道背景（暴動夜自動切換紅警背景）、客人立繪、耐心條、對話框、買斷/3天高利貸當票與四顆話術鈕。
 */
export const WindowCounterPanel: React.FC = () => {
  const day = useGameStore((s) => s.day);
  const credits = useGameStore((s) => s.credits);
  const selectedTraits = useGameStore((s) => s.selectedTraits);
  const factionRep = useGameStore((s) => s.factionRep);
  const currentCustomer = useGameStore((s) => s.currentCustomer);
  const warehouse = useGameStore((s) => s.warehouse);
  const cyberMods = useGameStore((s) => s.cyberMods);
  const nobleEggBanner = useGameStore((s) => s.nobleEggBanner);

  const haggleCustomer = useGameStore((s) => s.haggleCustomer);
  const probeCustomer = useGameStore((s) => s.probeCustomer);
  const shooCustomer = useGameStore((s) => s.shooCustomer);
  const reportCustomer = useGameStore((s) => s.reportCustomer);
  const confirmCustomerDeal = useGameStore((s) => s.confirmCustomerDeal);
  const createPawnTicket = useGameStore((s) => s.createPawnTicket);
  const summonNextCustomer = useGameStore((s) => s.summonNextCustomer);
  const setMobileTab = useGameStore((s) => s.setMobileTab);
  const dismissNobleBanner = useGameStore((s) => s.dismissNobleBanner);

  const riot = isRiotNight(day, selectedTraits);
  const bgUrl = riot ? '/assets/bg_riot_corridor.jpg' : '/assets/bg_corridor.jpg';

  if (!currentCustomer) {
    return (
      <section className="flex h-full min-h-0 min-w-0 flex-col items-center justify-center rounded-lg border border-slate-800 bg-[#0d1420] p-6 text-center">
        <p className="text-sm text-slate-400">鐵窗外暫無訪客。</p>
        <button
          type="button"
          onClick={() => summonNextCustomer()}
          className="mt-3 min-h-[44px] rounded bg-amber-500 px-5 text-sm font-bold text-[#090d14] hover:bg-amber-400"
        >
          敲鐵窗招呼下一位
        </button>
      </section>
    );
  }

  const faction = FACTIONS[currentCustomer.factionId];
  const rep = factionRep[currentCustomer.factionId] ?? 0;
  const isSellingToPlayer = currentCustomer.intent === 'sell_to_player';
  const offeredItem = currentCustomer.offeredItem;
  const requestedItem = !isSellingToPlayer
    ? warehouse.find((it) => it.uid === currentCustomer.requestedItemId) ?? null
    : null;

  const canAffordBuy = !isSellingToPlayer || credits >= currentCustomer.currentOffer;
  const dealDisabled = isSellingToPlayer ? !canAffordBuy || !offeredItem : !requestedItem;
  const pawnTerms = isSellingToPlayer
    ? calculatePawnTerms(currentCustomer.currentOffer, day)
    : null;
  const canAffordPawn = pawnTerms !== null && offeredItem !== null && credits >= pawnTerms.principal;

  return (
    <section
      aria-label="防爆鐵窗交易櫃檯"
      className="flex h-full min-h-0 min-w-0 flex-col gap-2.5 overflow-hidden rounded-lg border border-slate-800 bg-[#0d1420] p-2.5 sm:p-3"
    >
      {/* 貴族鼠糞煉水神梗慶祝橫幅 */}
      {nobleEggBanner && (
        <div
          role="status"
          className="flex shrink-0 items-center justify-between gap-2 rounded border border-amber-400/70 bg-amber-950/70 px-3 py-2 text-xs text-amber-200"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <Sparkles className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
            <span className="leading-snug">{nobleEggBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissNobleBanner()}
            aria-label="關閉彩蛋提示"
            className="min-h-[32px] px-2 text-xs font-bold text-amber-300 hover:text-white shrink-0"
          >
            ✕
          </button>
        </div>
      )}

      {/* 鐵窗場景主視覺框 */}
      <div className="relative flex min-h-[165px] flex-1 flex-col justify-between overflow-hidden rounded border border-slate-700/90 bg-[#070b11] sm:min-h-[205px]">
        {/* 廊道背景（暴動夜自動切換紅警圖） */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-55 pixel-art"
          style={{ backgroundImage: `url('${bgUrl}')` }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090d14] via-[#090d14]/25 to-[#090d14]/70"
        />

        {/* 防爆鋼條裝飾（僅視覺層，不阻擋點擊） */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 inset-x-4 flex justify-between opacity-25"
        >
          <div className="h-full w-1.5 bg-slate-950 border-x border-slate-600/40" />
          <div className="h-full w-1.5 bg-slate-950 border-x border-slate-600/40" />
          <div className="h-full w-1.5 bg-slate-950 border-x border-slate-600/40" />
          <div className="h-full w-1.5 bg-slate-950 border-x border-slate-600/40" />
        </div>

        {/* 頂部客人身份與耐心條 */}
        <div className="relative z-10 flex items-center justify-between gap-2 border-b border-slate-800/70 bg-[#090d14]/80 px-3 py-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-sm font-bold text-slate-100">
              <span className="truncate">{currentCustomer.name}</span>
              {cyberMods.auto_eye && (
                <span className="inline-flex shrink-0 items-center gap-0.5 rounded border border-cyan-500/40 bg-cyan-950/60 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                  <Eye className="h-3 w-3" aria-hidden="true" />
                  義眼透視
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <span className={`font-semibold ${faction.accentClass}`}>{faction.name}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">
                聲望 {rep >= 0 ? `+${rep}` : rep}
              </span>
            </div>
          </div>

          {/* 耐心條 */}
          <div className="w-24 shrink-0 sm:w-28">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-slate-400">耐心</span>
              <span
                className={`font-mono-num font-bold ${
                  currentCustomer.patience <= 30
                    ? 'text-red-400'
                    : currentCustomer.patience <= 60
                      ? 'text-amber-300'
                      : 'text-emerald-400'
                }`}
              >
                {currentCustomer.patience}%
              </span>
            </div>
            <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-sm bg-slate-800">
              <div
                className={`h-full origin-left transition-transform duration-200 ${
                  currentCustomer.patience <= 30
                    ? 'bg-red-500'
                    : currentCustomer.patience <= 60
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                }`}
                style={{ transform: `scaleX(${currentCustomer.patience / 100})` }}
              />
            </div>
          </div>
        </div>

        {/* 中央客人透明去背立繪 */}
        <div className="relative z-10 flex flex-1 min-h-0 items-end justify-center px-4 pt-2">
          <GameSprite
            src={currentCustomer.sprite}
            alt={currentCustomer.name}
            fallbackIcon={currentCustomer.fallbackIcon}
            className="h-36 w-36 sm:h-44 sm:w-44 lg:h-52 lg:w-52"
          />
        </div>

        {/* 底部對話框 */}
        <div className="relative z-10 border-t border-slate-700/80 bg-[#0b111c]/92 px-3 py-2.5">
          <p className="text-xs leading-relaxed text-slate-100 sm:text-sm">
            {currentCustomer.dialogue}
          </p>
        </div>
      </div>

      {/* 當前交易標的與快速鑑定摘要 */}
      <div className="shrink-0 rounded border border-slate-800 bg-[#101826] p-2.5">
        <div className="flex items-center justify-between gap-2.5 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <GameSprite
              src={
                isSellingToPlayer
                  ? (offeredItem?.sprite ?? '')
                  : (requestedItem?.sprite ?? '')
              }
              alt={
                isSellingToPlayer
                  ? (offeredItem?.name ?? '待交易商品')
                  : (requestedItem?.name ?? '倉庫已無該商品')
              }
              fallbackIcon={
                isSellingToPlayer
                  ? (offeredItem?.fallbackIcon ?? '📦')
                  : (requestedItem?.fallbackIcon ?? '📦')
              }
              className="h-12 w-12 shrink-0 rounded border border-slate-700/80 bg-[#090d14] p-1"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <span className={isSellingToPlayer ? 'text-cyan-300 font-semibold' : 'text-emerald-400 font-semibold'}>
                  {isSellingToPlayer ? '客人兜售' : '客人求購'}
                </span>
                {riot && !isSellingToPlayer && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-red-400 font-bold">暴動夜 ×2.0</span>
                  </>
                )}
              </div>
              <div className="truncate text-sm font-bold text-slate-100">
                {isSellingToPlayer
                  ? offeredItem?.name
                  : requestedItem
                    ? requestedItem.name
                    : '該指定商品已售出（可從倉庫另賣其他貨）'}
              </div>
              {/* 快速鑑定摘要（手機與桌面皆一眼可見） */}
              {isSellingToPlayer && offeredItem && (
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                  <span>
                    {offeredItem.scannedSpectral
                      ? `【${QUALITY_LABELS[offeredItem.quality]}】真值 ${offeredItem.trueValue} CR`
                      : `粗估 ~${offeredItem.apparentValue} CR`}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      offeredItem.scannedSerial
                        ? offeredItem.isSting || offeredItem.heat >= 60
                          ? 'text-red-400 font-semibold'
                          : 'text-amber-300'
                        : 'text-slate-500'
                    }
                  >
                    {offeredItem.scannedSerial
                      ? `熱度 ${offeredItem.heat}%${offeredItem.isSting ? ' ⚠釣魚' : ''}`
                      : '熱度未測'}
                  </span>
                  {offeredItem.scannedVoltage && offeredItem.isOverloaded && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-amber-400">⚡過載易爆</span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="text-[10px] text-slate-400">
              {isSellingToPlayer ? '收購價' : '收購出價'}
            </div>
            <div
              data-testid="current-offer-price"
              className={`font-mono-num text-lg font-bold ${
                isSellingToPlayer ? 'text-amber-400' : 'text-emerald-400'
              }`}
            >
              {currentCustomer.currentOffer.toLocaleString()} CR
            </div>
          </div>
        </div>

        {/* 手機版快捷跳轉鑑定檯按鈕 */}
        {isSellingToPlayer && (
          <button
            type="button"
            onClick={() => setMobileTab('appraisal')}
            className="mt-2 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded border border-cyan-500/40 bg-cyan-950/35 px-3 text-xs font-semibold text-cyan-200 hover:bg-cyan-900/50 lg:hidden"
          >
            <ScanSearch className="h-4 w-4" aria-hidden="true" />
            <span>前往鑑定檯掃描（光譜／序號／負載）</span>
          </button>
        )}
      </div>

      {/* 主成交鈕（買斷 / 開立 3 天高利貸當票） + 四顆話術鈕 */}
      <div className="shrink-0 flex flex-col gap-2">
        {isSellingToPlayer && pawnTerms ? (
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              disabled={dealDisabled}
              onClick={() => confirmCustomerDeal()}
              className="flex min-h-[48px] min-w-0 flex-col items-center justify-center rounded bg-amber-500 px-2 py-1 text-[#090d14] transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
            >
              <span className="flex items-center gap-1 text-xs font-bold whitespace-nowrap">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{canAffordBuy ? '買斷收購' : '信用點不足'}</span>
              </span>
              <span className="font-mono-num text-[10px] font-semibold opacity-90 whitespace-nowrap">
                -{currentCustomer.currentOffer.toLocaleString()} CR
              </span>
            </button>

            <button
              type="button"
              data-testid="pawn-ticket-btn"
              disabled={!canAffordPawn}
              onClick={() => createPawnTicket()}
              className="flex min-h-[48px] min-w-0 flex-col items-center justify-center rounded border border-violet-400/70 bg-violet-950/55 px-2 py-1 text-violet-100 transition-colors hover:bg-violet-900/70 disabled:cursor-not-allowed disabled:border-slate-800 disabled:bg-slate-800 disabled:text-slate-500"
            >
              <span className="flex items-center gap-1 text-xs font-bold whitespace-nowrap">
                <FileText className="h-3.5 w-3.5 shrink-0 text-violet-300" aria-hidden="true" />
                <span>3 天當票 (35%息)</span>
              </span>
              <span className="font-mono-num text-[10px] text-violet-200 whitespace-nowrap">
                放款 -{pawnTerms.principal} → 回 +{pawnTerms.redemptionTotal}
              </span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={dealDisabled}
            onClick={() => confirmCustomerDeal()}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded bg-emerald-500 px-4 text-sm font-bold text-[#090d14] transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {requestedItem
                ? `成交售出（+${currentCustomer.currentOffer.toLocaleString()} CR）`
                : '請從倉庫選擇其他商品售出或換下一位'}
            </span>
          </button>
        )}

        {/* 4 顆話術按鈕（壓價／套話／趕人／舉報） */}
        <div className="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => haggleCustomer()}
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded border border-slate-700 bg-[#141d2e] px-1 text-xs font-semibold text-amber-300 transition-colors hover:border-amber-500/60 hover:bg-[#1a263b]"
          >
            <HandCoins className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="whitespace-nowrap">{isSellingToPlayer ? '壓價' : '抬價'}</span>
          </button>

          <button
            type="button"
            disabled={currentCustomer.probed}
            onClick={() => probeCustomer()}
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded border border-slate-700 bg-[#141d2e] px-1 text-xs font-semibold text-cyan-300 transition-colors hover:border-cyan-500/60 hover:bg-[#1a263b] disabled:opacity-45"
          >
            <MessageSquareMore className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="whitespace-nowrap">套話</span>
          </button>

          <button
            type="button"
            onClick={() => shooCustomer()}
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded border border-slate-700 bg-[#141d2e] px-1 text-xs font-semibold text-slate-300 transition-colors hover:border-slate-500 hover:bg-[#1a263b]"
          >
            <DoorOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="whitespace-nowrap">趕人</span>
          </button>

          <button
            type="button"
            onClick={() => reportCustomer()}
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded border border-red-900/70 bg-red-950/30 px-1 text-xs font-semibold text-red-300 transition-colors hover:border-red-500/70 hover:bg-red-950/60"
          >
            <Siren className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="whitespace-nowrap">舉報</span>
          </button>
        </div>
      </div>
    </section>
  );
};

