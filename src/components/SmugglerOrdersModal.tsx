import React from 'react';
import { X, Flame, CheckCircle2 } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { GameSprite } from './GameSprite';

/**
 * 深空走私船長「紅雀」靠港拍賣大單彈窗（每第 3, 6, 9, 12, 15, 18 日夜間開放）
 */
export const SmugglerOrdersModal: React.FC = () => {
  const open = useGameStore((s) => s.smugglerModalOpen);
  const setOpen = useGameStore((s) => s.setSmugglerModalOpen);
  const day = useGameStore((s) => s.day);
  const smugglerOrders = useGameStore((s) => s.smugglerOrders);
  const warehouse = useGameStore((s) => s.warehouse);
  const fulfillSmugglerOrder = useGameStore((s) => s.fulfillSmugglerOrder);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="smuggler-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5"
    >
      <div className="flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-lg border border-rose-500/60 bg-[#120d16] text-slate-100 shadow-2xl">
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-rose-900/60 px-4 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <GameSprite
              src="/assets/npc_smuggler_captain.png"
              alt="深空走私船長紅雀"
              fallbackIcon="🏴‍☠️"
              className="h-12 w-12 shrink-0 rounded border border-rose-500/40 bg-[#090d14] p-1"
            />
            <div className="min-w-0">
              <h2 id="smuggler-modal-title" className="text-sm font-bold text-rose-300">
                走私船長「紅雀」第 {day} 日限時拍賣大單
              </h2>
              <p className="text-[11px] text-slate-300">
                靠港特批 2.2x–3.0x 暴利收購，今晚結束即離艦起飛！
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="關閉紅雀拍賣視窗"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="prison-scroll flex-1 min-h-0 space-y-2.5 overflow-y-auto p-4">
          {smugglerOrders.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">
              紅雀的走私船尚未靠港（每第 3、6、9、12、15、18 日靠港）。
            </p>
          ) : (
            smugglerOrders.map((ord) => {
              const ownedCount = warehouse.filter((it) => it.templateId === ord.templateId).length;
              return (
                <div
                  key={ord.id}
                  className={`flex items-center justify-between gap-3 rounded border p-3 ${
                    ord.fulfilled
                      ? 'border-emerald-800 bg-emerald-950/20 opacity-70'
                      : 'border-rose-500/40 bg-[#1a1120]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GameSprite
                      src={ord.sprite}
                      alt={ord.itemName}
                      fallbackIcon={ord.fallbackIcon}
                      className="h-11 w-11 shrink-0 rounded border border-slate-700 bg-[#090d14] p-1"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-100">
                        {ord.itemName}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px]">
                        <span className="flex items-center gap-0.5 font-mono-num font-bold text-rose-400">
                          <Flame className="h-3 w-3" aria-hidden="true" />
                          {ord.multiplier}x 天價
                        </span>
                        <span className="text-slate-500">·</span>
                        <span className="font-mono-num text-slate-300">
                          倉庫庫存：{ownedCount}
                        </span>
                      </div>
                    </div>
                  </div>

                  {ord.fulfilled ? (
                    <span className="flex items-center gap-1 text-xs font-bold text-emerald-400 shrink-0">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      已交貨
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={ownedCount < 1}
                      onClick={() => fulfillSmugglerOrder(ord.id)}
                      className="min-h-[44px] shrink-0 rounded bg-rose-500 px-3 text-xs font-bold text-white hover:bg-rose-400 disabled:bg-slate-800 disabled:text-slate-500 font-mono-num whitespace-nowrap"
                    >
                      交貨 +{ord.payout.toLocaleString()}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
