import React from 'react';
import { Moon, Volume2, VolumeX, Flame, Home, BookOpen, Trophy, Ship } from 'lucide-react';
import {
  BROADCAST_MESSAGES,
  DAILY_EVENT_MAP,
  MAX_DAYS,
  RAID_ALERT_THRESHOLD,
} from '../data/gameData';
import { useGameStore } from '../store/useGameStore';
import { getNextOxygenBill, isRiotNight, isSmugglerDockDay } from '../utils/gameRules';
import { PWAInstallButton } from './PWAInstallButton';

/**
 * 頂部固定 HUD、當晚艦內事件條與黑市廣播條
 * - 桌面版：單行緊湊資訊列（含圖鑑成就／派系終局／紅雀靠港鈕）
 * - 手機版：雙列精簡格線卡片，360px 寬度絕不溢位
 */
export const TopHud: React.FC = () => {
  const day = useGameStore((s) => s.day);
  const credits = useGameStore((s) => s.credits);
  const ap = useGameStore((s) => s.ap);
  const maxAp = useGameStore((s) => s.maxAp);
  const alert = useGameStore((s) => s.alert);
  const selectedTraits = useGameStore((s) => s.selectedTraits);
  const dailyEventId = useGameStore((s) => s.dailyEventId);
  const smugglerOrders = useGameStore((s) => s.smugglerOrders);
  const raidActive = useGameStore((s) => s.raid.active);
  const muted = useGameStore((s) => s.muted);

  const toggleMute = useGameStore((s) => s.toggleMute);
  const endCurrentDay = useGameStore((s) => s.endCurrentDay);
  const resetToTitle = useGameStore((s) => s.resetToTitle);
  const setCodexModalOpen = useGameStore((s) => s.setCodexModalOpen);
  const setEndingsModalOpen = useGameStore((s) => s.setEndingsModalOpen);
  const setSmugglerModalOpen = useGameStore((s) => s.setSmugglerModalOpen);

  const riot = isRiotNight(day, selectedTraits);
  const smugglerDocked = isSmugglerDockDay(day) && smugglerOrders.length > 0;
  const openOrdersCount = smugglerOrders.filter((o) => !o.fulfilled).length;
  const nextBill = getNextOxygenBill(day);
  const daysUntilBill = nextBill.dueDay - day;
  const alertDanger = alert >= RAID_ALERT_THRESHOLD;
  const dailyEvent = DAILY_EVENT_MAP[dailyEventId];

  const tickerText = BROADCAST_MESSAGES.join('　　|　　');

  return (
    <header className="shrink-0 w-full max-w-[100dvw] border-b border-slate-800 bg-[#0b111c]/95 safe-top z-20">
      <div className="flex flex-col gap-1.5 px-2.5 py-2 lg:flex-row lg:items-center lg:justify-between lg:gap-2 lg:px-4">
        {/* 第一排（手機） / 左側數據群（桌面） */}
        <div className="grid grid-cols-4 gap-1.5 min-w-0 lg:flex lg:items-center lg:gap-3.5">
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

          <div className="min-w-0 rounded border border-slate-800 bg-[#101826] px-2 py-1 lg:border-0 lg:bg-transparent lg:p-0">
            <div className="text-[10px] text-slate-400 whitespace-nowrap">行動點 AP</div>
            <div className="font-mono-num text-sm font-bold text-cyan-300 whitespace-nowrap">
              {ap}/{maxAp}
            </div>
          </div>

          <div className="min-w-0 rounded border border-slate-800 bg-[#101826] px-2 py-1 lg:border-0 lg:bg-transparent lg:p-0">
            <div className="text-[10px] text-slate-400 whitespace-nowrap">信用點 CR</div>
            <div
              data-testid="hud-credits"
              className="font-mono-num truncate text-sm font-bold text-amber-400"
            >
              {credits.toLocaleString()}
            </div>
          </div>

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
        <div className="flex items-center justify-between gap-1.5 min-w-0 lg:justify-end">
          {/* AI 警戒條 */}
          <div className="flex flex-1 items-center gap-1.5 min-w-0 lg:flex-initial lg:w-36">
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
                  {riot ? 'OFF' : `${alert}%`}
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

          {/* 系統與資訊按鈕群（全面 >= 44px） */}
          <div className="flex items-center gap-1 shrink-0">
            {smugglerDocked && (
              <button
                type="button"
                onClick={() => setSmugglerModalOpen(true)}
                aria-label="開啟走私船長紅雀拍賣大單"
                className="flex min-h-[44px] items-center gap-1 rounded border border-rose-500 bg-rose-950/60 px-2 text-xs font-bold text-rose-200 hover:bg-rose-900/70 whitespace-nowrap shrink-0"
              >
                <Ship className="h-3.5 w-3.5 text-rose-300" aria-hidden="true" />
                <span className="hidden sm:inline">紅雀拍賣</span>
                <span className="font-mono-num text-[11px]">{openOrdersCount}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setCodexModalOpen(true)}
              aria-label="開啟商品與成就圖鑑"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded border border-slate-700 bg-[#111927] px-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/60 hover:text-white shrink-0 whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
              <span className="hidden xl:inline">圖鑑成就</span>
            </button>

            <button
              type="button"
              onClick={() => setEndingsModalOpen(true)}
              aria-label="開啟派系聲望與終局進度"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded border border-slate-700 bg-[#111927] px-2 text-xs font-semibold text-slate-200 hover:border-amber-400/60 hover:text-white shrink-0 whitespace-nowrap"
            >
              <Trophy className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              <span className="hidden xl:inline">派系終局</span>
            </button>

            <button
              type="button"
              disabled={raidActive}
              onClick={() => endCurrentDay()}
              className="flex min-h-[44px] items-center gap-1 rounded border border-amber-500/60 bg-amber-500/15 px-2.5 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-500/25 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>結算</span>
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
              className="hidden min-h-[44px] min-w-[44px] items-center justify-center rounded border border-slate-700 bg-[#111927] text-slate-300 hover:border-slate-500 hover:text-white shrink-0 sm:flex"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* 當晚艦內隨機事件 + 黑市廣播條 */}
      <div
        className={`flex items-center justify-between gap-3 overflow-hidden border-t px-3 py-1 text-[11px] ${
          riot
            ? 'border-red-900/70 bg-red-950/60 text-red-200'
            : 'border-slate-800/80 bg-[#080c12] text-slate-300'
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0 shrink-0 lg:max-w-[42%]">
          <span className="font-bold text-amber-300 whitespace-nowrap">
            {riot ? '⚡ 暴動夜 ×2.0' : `事件：${dailyEvent.title}`}
          </span>
          <span className="text-slate-500" aria-hidden="true">
            ·
          </span>
          <span className="truncate text-slate-400">
            {riot ? 'AI 監控離線，全場黑市售價翻倍' : dailyEvent.badge}
          </span>
        </div>

        <div className="hidden flex-1 min-w-0 overflow-hidden text-slate-400 lg:block">
          <div className="flex w-max animate-marquee whitespace-nowrap">
            <span className="pr-12">{tickerText}</span>
            <span className="pr-12" aria-hidden="true">
              {tickerText}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
