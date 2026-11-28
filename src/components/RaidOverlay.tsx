import React from 'react';
import { ShieldAlert, Archive, Banknote } from 'lucide-react';
import { HOT_ITEM_THRESHOLD } from '../data/gameData';
import { useGameStore } from '../store/useGameStore';
import { GameSprite } from './GameSprite';

/**
 * 15 秒 AI 典獄長查房突襲警示條與無人機掃描特效
 * - 不遮擋下方倉庫與暗格操作，讓玩家可在倒數期間緊急點擊「一鍵藏高熱度」或花 CR 賄賂。
 */
export const RaidOverlay: React.FC = () => {
  const raid = useGameStore((s) => s.raid);
  const credits = useGameStore((s) => s.credits);
  const warehouse = useGameStore((s) => s.warehouse);
  const stash = useGameStore((s) => s.stash);
  const stashCapacity = useGameStore((s) => s.stashCapacity);
  const hideAllHotItems = useGameStore((s) => s.hideAllHotItems);
  const payRaidBribe = useGameStore((s) => s.payRaidBribe);

  if (!raid.active) return null;

  const exposedHotCount = warehouse.filter((it) => it.heat >= HOT_ITEM_THRESHOLD).length;
  const freeStash = stashCapacity - stash.length;

  return (
    <>
      {/* 螢幕四周紅光閃爍警戒框（不阻擋滑鼠／觸控點擊） */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 border-4 border-red-500/80 shadow-[inset_0_0_40px_rgba(239,68,68,0.45)] animate-raid-pulse"
      />

      {/* 頂部突襲戰術控制條 */}
      <div
        role="alert"
        className="relative z-30 shrink-0 border-b-2 border-red-500 bg-[#23090c]/95 px-3 py-2 text-red-100 shadow-lg"
      >
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-10 w-10 shrink-0 animate-drone-patrol">
              <GameSprite
                src="/assets/prop_ai_drone.png"
                alt="AI 查房無人機"
                fallbackIcon="🚁"
                className="h-10 w-10"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-red-400 shrink-0" aria-hidden="true" />
                <span className="text-xs font-black tracking-wide text-red-200 sm:text-sm">
                  AI 典獄長查房突襲！
                </span>
                <span
                  data-testid="raid-countdown"
                  className="font-mono-num rounded bg-red-600 px-1.5 py-0.5 text-xs font-bold text-white"
                >
                  {raid.secondsLeft}s
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-red-200/90">
                倉庫裸露高危貨（≥40% 熱度）：
                <strong className="font-mono-num text-white"> {exposedHotCount} 件</strong>
                {' · '}暗格剩餘空位：
                <strong className="font-mono-num text-cyan-200">{freeStash} 格</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => hideAllHotItems()}
              disabled={exposedHotCount === 0 || freeStash <= 0}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded bg-cyan-500 px-3 text-xs font-bold text-[#090d14] hover:bg-cyan-400 disabled:bg-slate-700 disabled:text-slate-400 sm:flex-initial whitespace-nowrap"
            >
              <Archive className="h-3.5 w-3.5" aria-hidden="true" />
              <span>一鍵藏進暗格</span>
            </button>
            <button
              type="button"
              onClick={() => payRaidBribe()}
              disabled={credits < raid.bribeCost}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded border border-amber-400 bg-amber-500/20 px-3 text-xs font-bold text-amber-200 hover:bg-amber-500/35 disabled:opacity-45 sm:flex-initial whitespace-nowrap"
            >
              <Banknote className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-mono-num">賄賂 {raid.bribeCost} CR</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
