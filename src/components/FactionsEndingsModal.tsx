import React from 'react';
import { X, Rocket, Crown, KeyRound, Skull } from 'lucide-react';
import {
  ESCAPE_POD_COST,
  FACTION_LIST,
  KING_FUND_TARGET,
  KING_INVEST_STEP,
  OXYGEN_BILL_SCHEDULE,
  REBEL_KEYS_TARGET,
} from '../data/gameData';
import { useGameStore } from '../store/useGameStore';
import { GameSprite } from './GameSprite';

/**
 * 派系聲望與四大終局進度總覽彈窗
 */
export const FactionsEndingsModal: React.FC = () => {
  const open = useGameStore((s) => s.endingsModalOpen);
  const setOpen = useGameStore((s) => s.setEndingsModalOpen);
  const day = useGameStore((s) => s.day);
  const credits = useGameStore((s) => s.credits);
  const kingInvested = useGameStore((s) => s.kingInvested);
  const rebelKeys = useGameStore((s) => s.rebelKeys);
  const factionRep = useGameStore((s) => s.factionRep);
  const buyEscapePod = useGameStore((s) => s.buyEscapePod);
  const investKingFund = useGameStore((s) => s.investKingFund);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="endings-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5"
    >
      <div className="flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-slate-700 bg-[#0d1421] text-slate-100 shadow-2xl">
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
          <div>
            <h2 id="endings-modal-title" className="text-base font-bold text-amber-400">
              派系聲望與四重終局進度
            </h2>
            <p className="text-xs text-slate-400">
              達成任一勝利終局即可通關，同時務必應付 18 天指數暴漲的氧氣計費鎖。
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="關閉派系與終局視窗"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="prison-scroll flex-1 min-h-0 space-y-4 overflow-y-auto p-4">
          {/* 四重終局進度 */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {/* 結局 A */}
            <div className="flex flex-col justify-between rounded border border-cyan-500/40 bg-[#101a29] p-3">
              <div className="flex items-center gap-2.5">
                <GameSprite
                  src="/assets/prop_escape_pod.png"
                  alt="私人逃生艙"
                  fallbackIcon="🚀"
                  className="h-12 w-12 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-xs font-bold text-cyan-300">
                    <Rocket className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>結局 A《買票離場》</span>
                  </div>
                  <p className="mt-0.5 font-mono-num text-[11px] text-slate-300">
                    現金 {credits.toLocaleString()} / {ESCAPE_POD_COST.toLocaleString()} CR
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={credits < ESCAPE_POD_COST}
                onClick={() => {
                  setOpen(false);
                  buyEscapePod();
                }}
                className="mt-2.5 min-h-[44px] w-full rounded bg-cyan-500 text-xs font-bold text-[#090d14] hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500"
              >
                購買私人逃生艙
              </button>
            </div>

            {/* 結局 B */}
            <div className="flex flex-col justify-between rounded border border-amber-500/40 bg-[#16151f] p-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded border border-amber-500/30 bg-[#090d14] text-amber-400">
                  <Crown className="h-6 w-6" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-amber-300">
                    結局 B《塔爾塔羅斯的新王》
                  </div>
                  <p className="mt-0.5 font-mono-num text-[11px] text-slate-300">
                    累計注資 {kingInvested.toLocaleString()} / {KING_FUND_TARGET.toLocaleString()} CR
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={credits < KING_INVEST_STEP}
                onClick={() => investKingFund()}
                className="mt-2.5 min-h-[44px] w-full rounded bg-amber-500 text-xs font-bold text-[#090d14] hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500"
              >
                注資掌控艦區（-{KING_INVEST_STEP.toLocaleString()} CR）
              </button>
            </div>

            {/* 結局 C */}
            <div className="rounded border border-emerald-500/40 bg-[#0e1b18] p-3">
              <div className="flex items-center gap-2.5">
                <GameSprite
                  src="/assets/item_warden_keycard.png"
                  alt="AI 主控台破解密鑰卡"
                  fallbackIcon="🔑"
                  className="h-12 w-12 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-xs font-bold text-emerald-300">
                    <KeyRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>結局 C《斷鎖起義》</span>
                  </div>
                  <p className="mt-0.5 font-mono-num text-xs font-bold text-white">
                    已集滿密鑰卡：{rebelKeys} / {REBEL_KEYS_TARGET} 枚
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    售予斷鎖者反抗軍關鍵軍資（電池／晶片／EMP／脈衝槍／密鑰卡）累積 3 枚即觸發。
                  </p>
                </div>
              </div>
            </div>

            {/* 結局 D & 氧氣帳單曲線 */}
            <div className="rounded border border-red-500/35 bg-[#190f13] p-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-red-300">
                <Skull className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>結局 D《氧氣歸零》帳單時間表</span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5 font-mono-num text-[11px]">
                {Object.entries(OXYGEN_BILL_SCHEDULE).map(([d, amt]) => {
                  const dueDay = Number(d);
                  const passed = day > dueDay;
                  return (
                    <div
                      key={d}
                      className={`rounded border px-2 py-1 text-center ${
                        passed
                          ? 'border-emerald-900 bg-emerald-950/30 text-emerald-400'
                          : day === dueDay
                            ? 'border-red-500 bg-red-950/60 text-red-200 font-bold'
                            : 'border-slate-800 bg-[#0d121c] text-slate-300'
                      }`}
                    >
                      D{d}: {amt.toLocaleString()}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 八大角色派系聲望一覽 */}
          <div>
            <h3 className="mb-2 text-xs font-bold text-slate-300">八大角色聲望關係</h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {FACTION_LIST.map((f) => {
                const rep = factionRep[f.id] ?? 0;
                return (
                  <div
                    key={f.id}
                    className="flex items-center gap-2 rounded border border-slate-800 bg-[#101826] p-2"
                  >
                    <GameSprite
                      src={f.sprite}
                      alt={f.shortName}
                      fallbackIcon={f.fallbackIcon}
                      className="h-9 w-9 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className={`truncate text-[11px] font-bold ${f.accentClass}`}>
                        {f.shortName}
                      </div>
                      <div className="font-mono-num text-xs font-bold text-slate-200">
                        {rep >= 0 ? `+${rep}` : rep}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
