import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

/**
 * 應用內 PWA 安裝按鈕：支援 Chromium 一鍵安裝與 iOS Safari 加到主畫面引導
 */
export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        aria-label="安裝星艦重刑艙 PWA 應用程式"
        className="flex min-h-[44px] items-center gap-1.5 rounded border border-cyan-500/50 bg-cyan-950/60 px-2.5 text-xs font-medium text-cyan-200 transition-colors hover:bg-cyan-900/70 focus-visible:outline-2 focus-visible:outline-cyan-400 whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">安裝全螢幕版</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="在 iPhone 或 iPad 加入主畫面"
          className="flex min-h-[44px] items-center gap-1.5 rounded border border-cyan-500/40 bg-cyan-950/50 px-2.5 text-xs font-medium text-cyan-200 transition-colors hover:bg-cyan-900/60 whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">加到主畫面</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
            <div className="w-full max-w-sm rounded-lg border border-slate-700 bg-[#101826] p-5 text-slate-100 shadow-2xl">
              <h3 className="text-base font-bold text-amber-400">
                iOS 全螢幕遊玩指南
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                1. 點擊 Safari 下方工具列的 <strong>分享</strong> 圖示。
                <br />
                2. 向下捲動並選擇 <strong>加入主畫面</strong>。
                <br />
                3. 從桌面圖示開啟即可享受無網址列全螢幕模式。
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 min-h-[44px] w-full rounded border border-slate-600 bg-slate-800 text-sm font-medium text-slate-100 hover:bg-slate-700"
              >
                關閉說明
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
