import React, { useEffect } from 'react';
import { Play, RotateCcw, ShieldAlert } from 'lucide-react';
import { TRAITS } from '../data/gameData';
import { useGameStore } from '../store/useGameStore';
import { calculateTraitPoints } from '../utils/gameRules';
import { PWAInstallButton } from './PWAInstallButton';

/**
 * 標題與 Roguelike 開局特質配置畫面
 * - 使用 16:9 像素封面與深空暗化遮罩作為舞台，支援鍵盤 Enter/Space 直接開局與讀取本機存檔
 */
export const TitleScreen: React.FC = () => {
  const selectedTraits = useGameStore((s) => s.selectedTraits);
  const hasSavedGame = useGameStore((s) => s.hasSavedGame);
  const toggleTrait = useGameStore((s) => s.toggleTrait);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const loadSavedGame = useGameStore((s) => s.loadSavedGame);

  const pointBalance = calculateTraitPoints(selectedTraits);
  const canStart = pointBalance >= 0;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'Enter' || e.key === ' ') && canStart) {
        const activeTag = document.activeElement?.tagName.toLowerCase();
        if (activeTag === 'button' || activeTag === 'input') return;
        e.preventDefault();
        startNewGame();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canStart, startNewGame]);

  return (
    <div className="relative flex h-full w-full max-w-[100dvw] flex-col overflow-hidden bg-[#090d14] text-slate-100 safe-top safe-bottom">
      {/* 全幅無字像素廊道背景 + 可讀性暗化遮罩（避免封面內建字樣與標題重疊） */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-45 pixel-art"
        style={{ backgroundImage: "url('/assets/bg_corridor.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#090d14]/80 via-[#090d14]/70 to-[#090d14]/95"
      />

      {/* 頂部精簡功能列 */}
      <div className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs text-slate-400 min-w-0">
          <span className="font-display font-semibold text-amber-400 whitespace-nowrap">
            塔爾塔羅斯-09
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate">B4 區 W-404 夜間維修間</span>
        </div>
        <PWAInstallButton />
      </div>

      {/* 主內容區（局部捲動，外層絕不溢位，桌面垂直居中） */}
      <main className="prison-scroll relative z-10 flex flex-1 min-h-0 flex-col overflow-y-auto overflow-x-hidden px-3 py-4 sm:px-6 lg:px-10">
        <div className="mx-auto my-auto flex w-full max-w-5xl flex-col gap-5">
          {/* 標題鎖定與核心目標說明 */}
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
            <div className="min-w-0 lg:col-span-7">
              {/* 客製化工業鋼板 SVG 徽章 */}
              <div className="mb-2 flex items-center gap-2.5">
                <svg
                  viewBox="0 0 44 28"
                  className="h-7 w-11 shrink-0"
                  aria-hidden="true"
                >
                  <rect
                    x="1"
                    y="1"
                    width="42"
                    height="26"
                    rx="3"
                    fill="#161f2e"
                    stroke="#d97706"
                    strokeWidth="2"
                  />
                  <circle cx="6" cy="6" r="1.5" fill="#94a3b8" />
                  <circle cx="38" cy="6" r="1.5" fill="#94a3b8" />
                  <circle cx="6" cy="22" r="1.5" fill="#94a3b8" />
                  <circle cx="38" cy="22" r="1.5" fill="#94a3b8" />
                  <text
                    x="22"
                    y="18"
                    textAnchor="middle"
                    fill="#fbbf24"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    W-404
                  </text>
                </svg>
                <span className="text-xs font-medium tracking-wider text-slate-300">
                  深空重刑監獄黑市經營模擬
                </span>
              </div>

              <h1 className="font-display text-[clamp(1.75rem,4.5vw,3rem)] font-bold leading-tight text-balance text-amber-400 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                星艦重刑艙：可能是拆的
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                氧氣計費鎖每 3 天指數暴漲（500 → 32,000 CR）。透過三段式工具鑑定贓物、話術議價、經營六大黑工坊，在 15 秒 AI 典獄長突襲與斷電暴動夜中活下來，達成四大終局之一。
              </p>
            </div>

            {/* 右側操作卡片：開始新夜班 / 繼續上次存檔 */}
            <div className="min-w-0 rounded-lg border border-slate-700/80 bg-[#0e1522]/90 p-4 lg:col-span-5">
              <div className="flex items-baseline justify-between gap-2 border-b border-slate-800 pb-2.5">
                <span className="text-xs font-medium text-slate-400">
                  開局特質點數餘額
                </span>
                <span
                  data-testid="trait-points-balance"
                  className={`font-mono-num text-2xl font-bold ${
                    canStart ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {pointBalance >= 0 ? `+${pointBalance}` : pointBalance} PT
                </span>
              </div>

              <p className="mt-2 text-xs text-slate-400">
                {canStart
                  ? '點數餘額 ≥ 0，可立即拉開 W-404 防爆鐵窗開始夜班。'
                  : '點數不足！請勾選負面挑戰特質（+點數）或取消部分優勢特質。'}
              </p>

              <div className="mt-3.5 flex flex-col gap-2">
                <button
                  type="button"
                  data-start="true"
                  disabled={!canStart}
                  onClick={() => startNewGame()}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded bg-amber-500 px-4 text-sm font-bold text-[#090d14] transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 focus-visible:outline-2 focus-visible:outline-amber-300"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>開始夜班（Day 1）</span>
                </button>

                {hasSavedGame && (
                  <button
                    type="button"
                    onClick={() => loadSavedGame()}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded border border-cyan-500/50 bg-cyan-950/40 px-4 text-sm font-semibold text-cyan-200 transition-colors hover:bg-cyan-900/50"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>讀取上次進度</span>
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* 8 項 Roguelike 開局特質格網 */}
          <section aria-labelledby="traits-heading" className="min-w-0">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <h2
                id="traits-heading"
                className="text-sm font-bold text-slate-200"
              >
                選擇開局特質（已選 {selectedTraits.length} 項）
              </h2>
              <span className="text-xs text-slate-400">
                正數為挑戰補償點數 · 負數為強力開局優勢
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {TRAITS.map((trait) => {
                const active = selectedTraits.includes(trait.id);
                const isChallenge = trait.points > 0;
                return (
                  <button
                    key={trait.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleTrait(trait.id)}
                    className={`flex min-h-[84px] w-full min-w-0 flex-col justify-between rounded border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${
                      active
                        ? isChallenge
                          ? 'border-amber-400 bg-amber-950/35 text-slate-100'
                          : 'border-cyan-400 bg-cyan-950/35 text-slate-100'
                        : 'border-slate-800 bg-[#0e1522]/85 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex w-full items-baseline justify-between gap-2">
                      <span className="truncate text-sm font-bold">
                        {trait.name}
                      </span>
                      <span
                        className={`font-mono-num shrink-0 text-xs font-bold ${
                          isChallenge ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {trait.points > 0 ? `+${trait.points}` : trait.points}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-snug text-slate-400">
                      {trait.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 簡要規則條（單行無邊框操作提示） */}
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
              <span>
                四重終局：50,000 CR 逃生艙 · 40,000 CR 艦區新王 · 3 枚反抗軍密鑰 · 氧氣歸零
              </span>
            </div>
            <span className="text-slate-500">
              按 Enter 開始夜班 · 進度自動存檔
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
};
