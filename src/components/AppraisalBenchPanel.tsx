import React from 'react';
import { APPRAISAL_TOOLS, CATEGORY_LABELS, QUALITY_LABELS } from '../data/gameData';
import { useGameStore } from '../store/useGameStore';
import { GameSprite } from './GameSprite';

/**
 * 中欄（桌面）／第 2 分頁（手機）：雙層金屬鑑定檯、3 件實體鑑定工具與迷你行動日誌
 */
export const AppraisalBenchPanel: React.FC = () => {
  const ap = useGameStore((s) => s.ap);
  const currentCustomer = useGameStore((s) => s.currentCustomer);
  const warehouse = useGameStore((s) => s.warehouse);
  const selectedWarehouseItemId = useGameStore((s) => s.selectedWarehouseItemId);
  const activeScanTool = useGameStore((s) => s.activeScanTool);
  const logs = useGameStore((s) => s.logs);
  const useAppraisalTool = useGameStore((s) => s.useAppraisalTool);

  const fromCustomer =
    currentCustomer?.intent === 'sell_to_player' ? currentCustomer.offeredItem : null;
  const fromWarehouse = !fromCustomer
    ? warehouse.find((it) => it.uid === selectedWarehouseItemId) ?? warehouse[0] ?? null
    : null;
  const targetItem = fromCustomer ?? fromWarehouse;

  return (
    <section
      aria-label="金屬鑑定檯與掃描工具"
      className="flex h-full min-h-0 min-w-0 flex-col gap-2.5 overflow-hidden rounded-lg border border-slate-800 bg-[#0d1420] p-2.5 sm:p-3"
    >
      {/* 上層：全像掃描金屬檯面 */}
      <div className="shrink-0 rounded border border-slate-700/80 bg-[#090f18] p-2.5">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-200">金屬鑑定檯</span>
          <span className="text-[11px] text-slate-400">
            {fromCustomer ? '檢測中：鐵窗客人商品' : targetItem ? '檢測中：倉庫選中物' : '空置'}
          </span>
        </div>

        {/* 全像掃描網格視覺區 */}
        <div
          className="relative flex h-32 items-center justify-center overflow-hidden rounded border border-cyan-500/30 bg-[#07101b]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(34,211,238,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.08) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        >
          {/* 掃描光束動畫（僅動畫 transform / opacity） */}
          {activeScanTool && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-transparent via-cyan-400/45 to-transparent animate-scan-sweep"
            />
          )}

          {targetItem ? (
            <GameSprite
              src={targetItem.sprite}
              alt={targetItem.name}
              fallbackIcon={targetItem.fallbackIcon}
              className="h-24 w-24"
            />
          ) : (
            <span className="text-xs text-slate-500">無待測物品</span>
          )}
        </div>

        {/* 物品結構化鑑定報告（無膠囊靜態排版） */}
        {targetItem && (
          <div className="mt-2.5 space-y-1.5 text-xs">
            <div className="flex items-baseline justify-between gap-2 border-b border-slate-800 pb-1">
              <span className="truncate font-bold text-slate-100">{targetItem.name}</span>
              <span className="shrink-0 text-[11px] text-slate-400">
                {CATEGORY_LABELS[targetItem.category]}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-1 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">光譜估值</span>
                <span
                  className={`font-mono-num font-semibold ${
                    targetItem.scannedSpectral ? 'text-cyan-300' : 'text-slate-500'
                  }`}
                >
                  {targetItem.scannedSpectral
                    ? `${QUALITY_LABELS[targetItem.quality]} · ${targetItem.trueValue.toLocaleString()} CR`
                    : `未測（粗估 ~${targetItem.apparentValue} CR）`}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">贓物序號</span>
                <span
                  className={`font-mono-num font-semibold ${
                    !targetItem.scannedSerial
                      ? 'text-slate-500'
                      : targetItem.isSting || targetItem.heat >= 60
                        ? 'text-red-400'
                        : targetItem.heat >= 40
                          ? 'text-amber-300'
                          : 'text-emerald-400'
                  }`}
                >
                  {targetItem.scannedSerial
                    ? `熱度 ${targetItem.heat}%${targetItem.isSting ? ' · ⚠ 獄警釣魚' : ''}`
                    : '未掃描'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">負載安全</span>
                <span
                  className={`font-semibold ${
                    !targetItem.scannedVoltage
                      ? 'text-slate-500'
                      : targetItem.isOverloaded
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                  }`}
                >
                  {targetItem.scannedVoltage
                    ? targetItem.isOverloaded
                      ? '⚡ 過載易爆（請先消磁）'
                      : '迴路正常'
                    : '未檢測'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 中層：3 件實體鑑定工具按鈕（每件 1 AP） */}
      <div className="shrink-0 grid grid-cols-3 gap-1.5 lg:grid-cols-1">
        {APPRAISAL_TOOLS.map((tool) => {
          const alreadyScanned =
            !targetItem ||
            (tool.id === 'spectral' && targetItem.scannedSpectral) ||
            (tool.id === 'serial' && targetItem.scannedSerial) ||
            (tool.id === 'voltage' && targetItem.scannedVoltage);
          const disabled = alreadyScanned || ap < tool.apCost;

          return (
            <button
              key={tool.id}
              type="button"
              disabled={disabled}
              onClick={() => useAppraisalTool(tool.id)}
              className="flex min-h-[52px] w-full min-w-0 flex-col items-center justify-center gap-1 rounded border border-slate-700 bg-[#121c2c] px-2 py-1.5 text-center transition-colors hover:border-cyan-400/70 hover:bg-[#17253a] disabled:cursor-not-allowed disabled:opacity-45 lg:flex-row lg:justify-between lg:text-left"
            >
              <div className="flex items-center gap-2 min-w-0">
                <GameSprite
                  src={tool.sprite}
                  alt={tool.name}
                  fallbackIcon={tool.fallbackIcon}
                  className="h-8 w-8 shrink-0"
                />
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold text-slate-100">
                    {tool.name}
                  </div>
                  <div className="hidden truncate text-[10px] text-slate-400 lg:block">
                    {tool.effect}
                  </div>
                </div>
              </div>
              <span className="font-mono-num shrink-0 text-[11px] font-bold text-cyan-300">
                {alreadyScanned && targetItem ? '已測' : `${tool.apCost} AP`}
              </span>
            </button>
          );
        })}
      </div>

      {/* 下層：迷你夜班行動紀錄（獨立捲動） */}
      <div className="flex min-h-[120px] flex-1 flex-col overflow-hidden rounded border border-slate-800 bg-[#090d14]">
        <div className="shrink-0 border-b border-slate-800 px-2.5 py-1.5 text-[11px] font-bold text-slate-400">
          W-404 終端紀錄
        </div>
        <ul className="prison-scroll flex-1 min-h-0 space-y-1.5 overflow-y-auto p-2.5 text-[11px] leading-relaxed">
          {logs.map((entry) => {
            const toneClass =
              entry.tone === 'profit'
                ? 'text-emerald-300'
                : entry.tone === 'danger'
                  ? 'text-red-300 font-semibold'
                  : entry.tone === 'warn'
                    ? 'text-amber-300'
                    : entry.tone === 'easter'
                      ? 'text-amber-200 font-bold'
                      : 'text-slate-300';
            return (
              <li key={entry.id} className={toneClass}>
                <span className="font-mono-num mr-1.5 text-slate-500">
                  D{entry.day}
                </span>
                <span>{entry.text}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};
