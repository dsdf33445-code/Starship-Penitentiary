import React from 'react';
import { Moon, Volume2, VolumeX, Flame, Home } from 'lucide-react';
import { BROADCAST_MESSAGES, MAX_DAYS, RAID_ALERT_THRESHOLD } from '../data/gameData';
import { useGameStore } from '../store/useGameStore';
import { getNextOxygenBill, isRiotNight } from '../utils/gameRules';
import { PWAInstallButton } from './PWAInstallButton';

/**
 * 頂部固定 HUD 與黑市廣播條
 * - 桌面版：單行緊湊資訊列，絕不換行溢位
 * - 手機版：雙列精簡格線卡片，確保 360px 寬度完全不爆版
 */
export const TopHud: React.FC = () => {
  const day = useGameStore((s) => s.day);
  const credits = useGameStore((s) => s.credits);
  const ap = useGameStore((s) => s.ap);
  const maxAp = useGameStore((s) => s.maxAp);
  const alert = useGameStore((s) => s.alert);
  const selectedTraits = useGameStore((s) => s.selectedTraits);
  const raidActive = useGameStore((s) => s.raid.active);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const endCurrentDay = useGameStore((s) => s.endCurrentDay);
  const resetToTitle = useGameStore((s) => s.resetToTitle);

  const riot = isRiotNight(day, selectedTraits);
  const nextBill = getNextOxygenBill(day);
  const daysUntilBill = nextBill.dueDay - day;
  const alertDanger = alert >= RAID_ALERT_THRESHOLD;

  const tickerText = BROADCAST_MESSAGES.join('　　|　　');

  return (
    <header className="shrink-0 w-full max-w-[100dvw] border-b border-slate-800 bg-[#0b111c]/95 safe-top z-20">
      {/* 主 HUD 數據列 */}
      <div className="flex flex-col gap-1.5 px-2.5 py-2 lg:flex-row lg:items-center lg:justify-between lg:gap-3 lg:px-4">
        {/* 第一排（手機） / 左側數據群（桌面） */}
        <div className="grid grid-cols-4 gap-1.5 min-w-0 lg:flex lg:items-center lg:gap-4">
          {/* 天數與暴動狀態 */}
          <div className="min-w-0 rounded border border-slate-800 bg-[#101826] px-2 py-1 lg:border-0 lg:bg-transparent lg:p-0">
            <div className="text-[10px] text-slate-400 whitespace-nowrap">
              {riot ? '斷電暴動' : '夜班日數'}
            </div>
            <div className="flex items-center gap-1 font-mono-num text-sm font-bold whitespace-nowrap">
              {riot && <Flame className="h-3.5 w-3.5 text-red-400 shrink-0" aria-hidden="true" />}
              <span className={riot ? 'text-red-400' : 'text-slate-100'}>
                D{day}/{MAX_DAYS}
              </span>
            </div>
          </div>

          {/* 行動點 AP */}
          <div className="min-w-0 rounded border border-slate-800 bg-[#101826] px-2 py-1 lg:border-0 lg:bg-transparent lg:p-0">
            <div className="text-[10px] text-slate-400 whitespace-nowrap">行動點 AP</div>
            <div className="font-mono-num text-sm font-bold text-cyan-300 whitespace-nowrap">
              {ap}/{maxAp}
            </div>
          </div>

          {/* 信用點 CR */}
          <div className="min-w-0 rounded border border-slate-800 bg-[#101826] px-2 py-1 lg:border-0 lg:bg-transparent lg:p-0">
            <div className="text-[10px] text-slate-400 whitespace-nowrap">信用點 CR</div>
            <div
              data-testid="hud-credits"
              className="font-mono-num truncate text-sm font-bold text-amber-400"
            >
              {credits.toLocaleString()}
            </div>
          </div>

          {/* 氧氣帳單倒數 */}
          <div className="min-w-0 rounded border border-slate-800 bg-[#101826] px-2 py-1 lg:border-0 lg:bg-transparent lg:p-0">
            <div className="text-[10px] text-slate-400 whitespace-nowrap truncate">
              氧氣鎖 D{nextBill.dueDay}
            </div>
            <div
              className={`font-mono-num truncate text-sm font-bold ${
                credits >= nextBill.amount
                  ? 'text-emerald-400'
                  : daysUntilBill === 0
                    ? 'text-red-400'
                    : 'text-amber-300'
              }`}
            >
              {nextBill.amount.toLocaleString()}
            </div>
          </div>
        </div>

        {/* 第二排（手機） / 右側警戒條與系統操作（桌面） */}
        <div className="flex items-center justify-between gap-2 min-w-0 lg:justify-end">
          {/* AI 警戒條 */}
          <div className="flex flex-1 items-center gap-2 min-w-0 lg:flex-initial lg:w-44">
            <div className="flex flex-col flex-1 min-w-0">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-slate-400 whitespace-nowrap">
                  {riot ? 'AI 離線' : 'AI 警戒'}
                </span>
                <span
                  data-testid="hud-alert"
                  className={`font-mono-num font-bold ${
                    riot
                      ? 'text-emerald-400'
                      : alertDanger
                        ? 'text-red-400'
                        : 'text-slate-200'
                  }`}
                >
                  {riot ? 'OFFLINE' : `${alert}%`}
                </span>
              </div>
              <div className="mt-0.5 h-2 w-full overflow-hidden rounded-sm bg-slate-800">
                <div
                  className={`h-full transition-transform duration-200 origin-left ${
                    riot
                      ? 'bg-emerald-500'
                      : alertDanger
                        ? 'bg-red-500'
                        : 'bg-amber-500'
                  }`}
                  style={{
                    transform: `scaleX(${riot ? 0.12 : Math.min(1, alert / 100)})`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* 快捷動作按鈕群（高度均 >= 44px） */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={raidActive}
              onClick={() => endCurrentDay()}
              className="flex min-h-[44px] items-center gap-1.5 rounded border border-amber-500/60 bg-amber-500/15 px-3 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-500/25 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>結束夜班</span>
            </button>

            <button
              type="button"
              onClick={() => toggleMute()}
              aria-label={muted ? '開啟音效' : '靜音'}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-slate-700 bg-[#111927] text-slate-300 hover:border-slate-500 hover:text-white shrink-0"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-slate-500" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              )}
            </button>

            <PWAInstallButton />

            <button
              type="button"
              onClick={() => resetToTitle()}
              aria-label="返回標題畫面"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-slate-700 bg-[#111927] text-slate-300 hover:border-slate-500 hover:text-white shrink-0"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* 桌面版黑市廣播條（手機版精簡為單行暴動提示或折疊，省下垂直空間） */}
      <div
        className={`overflow-hidden border-t px-3 py-1 text-[11px] ${
          riot
            ? 'border-red-900/70 bg-red-950/60 text-red-200'
            : 'hidden border-slate-800/80 bg-[#080c12] text-slate-400 lg:block'
        }`}
      >
        {riot ? (
          <div className="flex items-center justify-center gap-2 font-bold text-red-200 truncate">
            <span>⚡ 斷電暴動夜啟動：AI 監控離線・全場黑市售價 ×2.0・不會觸發查房！</span>
          </div>
        ) : (
          <div className="flex w-max animate-marquee whitespace-nowrap">
            <span className="pr-12">{tickerText}</span>
            <span className="pr-12" aria-hidden="true">
              {tickerText}
            </span>
          </div>
        )}
      </div>
    </header>
  );
};
