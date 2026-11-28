import React from 'react';
import { RotateCcw, Home } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { GameSprite } from './GameSprite';

/**
 * 四重終局結算畫面（結局 A 買票離場 / B 新王 / C 斷鎖起義 / D 氧氣歸零）
 */
export const EndingModal: React.FC = () => {
  const phase = useGameStore((s) => s.phase);
  const ending = useGameStore((s) => s.ending);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const resetToTitle = useGameStore((s) => s.resetToTitle);

  if (phase !== 'gameover' || !ending) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ending-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
    >
      <div className="w-full max-w-lg rounded-lg border border-slate-700 bg-[#0d1421] p-5 text-slate-100 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <GameSprite
            src={ending.sprite}
            alt={ending.title}
            fallbackIcon={ending.fallbackIcon}
            className="h-28 w-28 rounded border border-slate-700/80 bg-[#080c13] p-2"
          />
          <div
            className={`mt-3 text-xs font-bold tracking-wider ${
              ending.victory ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {ending.victory ? '終局達成・成功生還' : '終局觸發・任務失敗'}
          </div>
          <h2 id="ending-title" className="mt-1 font-display text-xl font-bold text-amber-400">
            {ending.title}
          </h2>
          <p className="text-xs font-medium text-slate-400">{ending.subtitle}</p>
        </div>

        <p className="mt-4 rounded border border-slate-800 bg-[#090d14] p-3.5 text-sm leading-relaxed text-slate-200">
          {ending.epilogue}
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded border border-slate-800 bg-[#101826] p-2">
            <div className="text-[10px] text-slate-400">存活天數</div>
            <div className="font-mono-num text-base font-bold text-slate-100">
              {ending.daysSurvived} 天
            </div>
          </div>
          <div className="rounded border border-slate-800 bg-[#101826] p-2">
            <div className="text-[10px] text-slate-400">結餘資金</div>
            <div className="font-mono-num text-base font-bold text-amber-400">
              {ending.finalCredits.toLocaleString()}
            </div>
          </div>
          <div className="rounded border border-slate-800 bg-[#101826] p-2">
            <div className="text-[10px] text-slate-400">總成交筆數</div>
            <div className="font-mono-num text-base font-bold text-cyan-300">
              {ending.totalDeals} 筆
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={() => startNewGame()}
            className="flex min-h-[46px] items-center justify-center gap-1.5 rounded bg-amber-500 px-4 text-sm font-bold text-[#090d14] hover:bg-amber-400"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>同特質再來一局</span>
          </button>
          <button
            type="button"
            onClick={() => resetToTitle()}
            className="flex min-h-[46px] items-center justify-center gap-1.5 rounded border border-slate-600 bg-slate-800 px-4 text-sm font-semibold text-slate-100 hover:bg-slate-700"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>重選特質</span>
          </button>
        </div>
      </div>
    </div>
  );
};
