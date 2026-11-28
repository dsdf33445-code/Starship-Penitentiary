import React from 'react';
import { Flame, ArrowRight } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

/**
 * 夜班結算與氧氣計費鎖扣款視窗
 */
export const NightSummaryModal: React.FC = () => {
  const phase = useGameStore((s) => s.phase);
  const summary = useGameStore((s) => s.nightSummary);
  const proceedToNextDay = useGameStore((s) => s.proceedToNextDay);

  if (phase !== 'night_summary' || !summary) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="night-summary-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
    >
      <div className="w-full max-w-md rounded-lg border border-slate-700 bg-[#0e1522] p-5 text-slate-100 shadow-2xl">
        <div className="border-b border-slate-800 pb-3">
          <div className="text-xs font-semibold text-amber-400">
            塔爾塔羅斯-09 夜班日結報告
          </div>
          <h2 id="night-summary-title" className="mt-0.5 text-lg font-bold">
            第 {summary.completedDay} 日班次結束
          </h2>
        </div>

        <dl className="mt-3.5 space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-slate-400">地下礦機夜間收益</dt>
            <dd className="font-mono-num font-bold text-emerald-400">
              +{summary.miningProfit.toLocaleString()} CR
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-slate-400">海德拉自動產純水</dt>
            <dd className="font-mono-num font-semibold text-cyan-300">
              +{summary.autoWaterProduced} 瓶
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-slate-400">變異鼠夜間產鼠糞</dt>
            <dd className="font-mono-num font-semibold text-amber-300">
              +{summary.ratWasteProduced} 份
            </dd>
          </div>
          {summary.oxygenBillDue > 0 && (
            <div className="flex items-center justify-between border-t border-slate-800 pt-2">
              <dt className="font-semibold text-amber-300">氧氣計費鎖強制扣款</dt>
              <dd className="font-mono-num font-bold text-red-400">
                -{summary.oxygenBillDue.toLocaleString()} CR（已繳清）
              </dd>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-slate-800 pt-2">
            <dt className="font-bold text-slate-200">結餘信用點</dt>
            <dd className="font-mono-num text-base font-bold text-amber-400">
              {summary.remainingCredits.toLocaleString()} CR
            </dd>
          </div>
        </dl>

        {summary.nextDayIsRiot && (
          <div className="mt-4 flex items-center gap-2 rounded border border-red-500/60 bg-red-950/50 px-3 py-2 text-xs font-bold text-red-200">
            <Flame className="h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
            <span>
              警報：明日（第 {summary.nextDay} 日）將發生「斷電暴動夜」！AI 監控全面離線，黑市售價 ×2.0！
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => proceedToNextDay()}
          className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded bg-amber-500 px-4 text-sm font-bold text-[#090d14] hover:bg-amber-400"
        >
          <span>進入第 {summary.nextDay} 日夜班</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
