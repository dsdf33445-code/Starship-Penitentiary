import React, { useEffect } from 'react';
import { Store, ScanSearch, Wrench } from 'lucide-react';
import { AppraisalBenchPanel } from './components/AppraisalBenchPanel';
import { CodexModal } from './components/CodexModal';
import { EndingModal } from './components/EndingModal';
import { FactionsEndingsModal } from './components/FactionsEndingsModal';
import { NightSummaryModal } from './components/NightSummaryModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { RaidOverlay } from './components/RaidOverlay';
import { SmugglerOrdersModal } from './components/SmugglerOrdersModal';
import { TitleScreen } from './components/TitleScreen';
import { TopHud } from './components/TopHud';
import { WindowCounterPanel } from './components/WindowCounterPanel';
import { WorkshopWarehousePanel } from './components/WorkshopWarehousePanel';
import { useGameStore } from './store/useGameStore';
import type { MobileTabId } from './types/game';

/**
 * 《星艦重刑艙：可能是拆的》v3 主應用程式殼層
 * - 嚴格遵循 100dvw × 100dvh 零溢出規格
 * - 桌面（lg >= 1024px）：三欄式櫃檯佈局（5 : 3 : 4）
 * - 手機（< 1024px）：單頁 App 三區底部大拇指導覽佈局
 */
export const App: React.FC = () => {
  const phase = useGameStore((s) => s.phase);
  const mobileTab = useGameStore((s) => s.mobileTab);
  const raidActive = useGameStore((s) => s.raid.active);
  const setMobileTab = useGameStore((s) => s.setMobileTab);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const tickRaidSecond = useGameStore((s) => s.tickRaidSecond);

  // 同步遊戲狀態至 document.body.dataset.state 便於狀態檢驗
  useEffect(() => {
    const bodyState =
      phase === 'title' ? 'title' : phase === 'gameover' ? 'gameover' : 'playing';
    document.body.dataset.state = bodyState;
  }, [phase]);

  // 支援 ?autostart=1 快速進入遊戲主畫面
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && useGameStore.getState().phase === 'title') {
      startNewGame([]);
    }
  }, [startNewGame]);

  // AI 典獄長查房突襲倒數計時器（15 秒 / 裝皮下鉛板延長至 22 秒）
  useEffect(() => {
    if (!raidActive) return;
    const timer = window.setInterval(() => {
      tickRaidSecond();
    }, 1000);
    return () => window.clearInterval(timer);
  }, [raidActive, tickRaidSecond]);

  if (phase === 'title') {
    return (
      <>
        <TitleScreen />
        <OfflineIndicator />
      </>
    );
  }

  const mobileTabs: { id: MobileTabId; label: string; icon: React.ReactNode }[] = [
    {
      id: 'counter',
      label: '鐵窗交易',
      icon: <Store className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: 'appraisal',
      label: '鑑定檯',
      icon: <ScanSearch className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: 'workshop',
      label: raidActive ? '藏暗格/EMP!' : '黑工坊/倉庫',
      icon: <Wrench className="h-4 w-4" aria-hidden="true" />,
    },
  ];

  return (
    <div className="flex h-[100dvh] w-full max-w-[100dvw] flex-col overflow-hidden bg-[#090d14] text-slate-100">
      {/* 頂部固定 HUD */}
      <TopHud />

      {/* AI 查房突襲控制條與閃爍紅框（支援 EMP 手雷癱瘓） */}
      <RaidOverlay />

      {/* 桌面三欄佈局（lg >= 1024px） */}
      <main className="hidden flex-1 min-h-0 min-w-0 grid-cols-12 gap-3 overflow-hidden p-3 lg:grid">
        <div className="col-span-5 min-h-0 min-w-0">
          <WindowCounterPanel />
        </div>
        <div className="col-span-3 min-h-0 min-w-0">
          <AppraisalBenchPanel />
        </div>
        <div className="col-span-4 min-h-0 min-w-0">
          <WorkshopWarehousePanel />
        </div>
      </main>

      {/* 手機直式單頁分頁內容區（< 1024px） */}
      <main className="prison-scroll flex flex-1 min-h-0 min-w-0 flex-col overflow-y-auto overflow-x-hidden p-2.5 lg:hidden">
        {mobileTab === 'counter' && <WindowCounterPanel />}
        {mobileTab === 'appraisal' && <AppraisalBenchPanel />}
        {mobileTab === 'workshop' && <WorkshopWarehousePanel />}
      </main>

      {/* 手機底部固定大拇指導覽列（< 1024px） */}
      <nav
        aria-label="手機底部主導覽"
        className="grid shrink-0 grid-cols-3 gap-1.5 border-t border-slate-800 bg-[#0b111c]/98 px-2 pt-1.5 pb-1.5 safe-bottom lg:hidden"
      >
        {mobileTabs.map((tab) => {
          const active = mobileTab === tab.id;
          const raidHighlight = raidActive && tab.id === 'workshop';
          return (
            <button
              key={tab.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => setMobileTab(tab.id)}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded px-1 text-xs font-bold transition-colors whitespace-nowrap ${
                raidHighlight
                  ? 'border-2 border-red-500 bg-red-950/75 text-red-100 animate-raid-pulse'
                  : active
                    ? 'bg-amber-500 text-[#090d14]'
                    : 'bg-[#121b2a] text-slate-300 hover:bg-[#1a263a]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* v3 圖鑑成就、派系終局、紅雀拍賣與日結終局視窗 */}
      <CodexModal />
      <FactionsEndingsModal />
      <SmugglerOrdersModal />
      <NightSummaryModal />
      <EndingModal />
      <OfflineIndicator />
    </div>
  );
};

export default App;

