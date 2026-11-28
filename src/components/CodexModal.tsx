import React, { useState } from 'react';
import { X, BookOpen, Users, Award } from 'lucide-react';
import { ACHIEVEMENTS, CATEGORY_LABELS, FACTION_LIST, ITEM_TEMPLATES } from '../data/gameData';
import { useGameStore } from '../store/useGameStore';
import { GameSprite } from './GameSprite';

type CodexTab = 'items' | 'npcs' | 'achievements';

/**
 * 圖鑑與隱藏成就彈窗（22 款商品圖鑑 / 8 大角色名冊 / 6 項隱藏成就）
 */
export const CodexModal: React.FC = () => {
  const open = useGameStore((s) => s.codexModalOpen);
  const setOpen = useGameStore((s) => s.setCodexModalOpen);
  const discoveredItems = useGameStore((s) => s.discoveredItems);
  const metFactions = useGameStore((s) => s.metFactions);
  const unlockedAchievements = useGameStore((s) => s.unlockedAchievements);

  const [tab, setTab] = useState<CodexTab>('items');

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="codex-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5"
    >
      <div className="flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-slate-700 bg-[#0d1421] text-slate-100 shadow-2xl">
        {/* 頂部標題列 */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
          <div className="min-w-0">
            <h2 id="codex-modal-title" className="text-base font-bold text-amber-400">
              W-404 黑市圖鑑與成就紀錄
            </h2>
            <p className="text-xs text-slate-400 font-mono-num">
              商品 {discoveredItems.length}/{ITEM_TEMPLATES.length} · 角色 {metFactions.length}/
              {FACTION_LIST.length} · 成就 {unlockedAchievements.length}/{ACHIEVEMENTS.length}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="關閉圖鑑與成就視窗"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* 3 分頁切換 */}
        <div className="grid shrink-0 grid-cols-3 gap-1 border-b border-slate-800 bg-[#090f18] p-2">
          <button
            type="button"
            onClick={() => setTab('items')}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded text-xs font-bold whitespace-nowrap ${
              tab === 'items'
                ? 'bg-amber-500 text-[#090d14]'
                : 'bg-[#121c2c] text-slate-300 hover:bg-[#1a2840]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>22 款商品</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('npcs')}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded text-xs font-bold whitespace-nowrap ${
              tab === 'npcs'
                ? 'bg-amber-500 text-[#090d14]'
                : 'bg-[#121c2c] text-slate-300 hover:bg-[#1a2840]'
            }`}
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>8 大角色</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('achievements')}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded text-xs font-bold whitespace-nowrap ${
              tab === 'achievements'
                ? 'bg-amber-500 text-[#090d14]'
                : 'bg-[#121c2c] text-slate-300 hover:bg-[#1a2840]'
            }`}
          >
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            <span>隱藏成就</span>
          </button>
        </div>

        {/* 捲動內容 */}
        <div className="prison-scroll flex-1 min-h-0 overflow-y-auto p-3.5">
          {tab === 'items' && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ITEM_TEMPLATES.map((tpl) => {
                const seen = discoveredItems.includes(tpl.id);
                return (
                  <div
                    key={tpl.id}
                    className={`flex items-center gap-2.5 rounded border p-2.5 ${
                      seen
                        ? 'border-slate-700 bg-[#101826]'
                        : 'border-slate-800/70 bg-[#0a0f18] opacity-65'
                    }`}
                  >
                    <GameSprite
                      src={tpl.sprite}
                      alt={tpl.name}
                      fallbackIcon={tpl.fallbackIcon}
                      className="h-12 w-12 shrink-0 rounded border border-slate-800 bg-[#090d14] p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-xs font-bold text-slate-100">
                          {seen ? tpl.name : '？？？尚未接觸'}
                        </span>
                        <span className="font-mono-num shrink-0 text-[11px] font-bold text-amber-400">
                          {seen ? `${tpl.baseValue.toLocaleString()} CR` : '---'}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {CATEGORY_LABELS[tpl.category]} · 熱度 {tpl.heatRange[0]}–{tpl.heatRange[1]}%
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-slate-400">
                        {seen ? tpl.description : '透過鐵窗收購、盲盒開箱或黑工坊合成解鎖圖鑑。'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'npcs' && (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {FACTION_LIST.map((npc) => {
                const met = metFactions.includes(npc.id);
                return (
                  <div
                    key={npc.id}
                    className={`flex items-center gap-3 rounded border p-3 ${
                      met
                        ? 'border-slate-700 bg-[#101826]'
                        : 'border-slate-800/70 bg-[#0a0f18] opacity-70'
                    }`}
                  >
                    <GameSprite
                      src={npc.sprite}
                      alt={npc.name}
                      fallbackIcon={npc.fallbackIcon}
                      className="h-14 w-14 shrink-0 rounded border border-slate-800 bg-[#090d14] p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <div className={`truncate text-xs font-bold ${npc.accentClass}`}>
                        {npc.name}
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-slate-300">
                        {npc.roleDesc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'achievements' && (
            <div className="space-y-2">
              {ACHIEVEMENTS.map((ach) => {
                const unlocked = unlockedAchievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`flex items-center gap-3 rounded border p-3 ${
                      unlocked
                        ? 'border-amber-500/60 bg-amber-950/25'
                        : 'border-slate-800 bg-[#0b111c] opacity-70'
                    }`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-slate-700 bg-[#090d14] text-xl">
                      {unlocked ? ach.icon : '🔒'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-bold ${
                            unlocked ? 'text-amber-300' : 'text-slate-300'
                          }`}
                        >
                          {ach.title}
                        </span>
                        <span
                          className={`text-[10px] font-semibold ${
                            unlocked ? 'text-emerald-400' : 'text-slate-500'
                          }`}
                        >
                          {unlocked ? '已達成' : '未解鎖'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-400">{ach.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
