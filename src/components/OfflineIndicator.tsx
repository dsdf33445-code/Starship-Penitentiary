import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

/**
 * 離線狀態提示條（僅在裝置離線時顯示）
 */
export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-16 left-3 z-50 flex items-center gap-2 rounded border border-amber-500/60 bg-[#1b1409]/95 px-3 py-1.5 text-xs font-medium text-amber-200 shadow-lg lg:bottom-4"
    >
      <WifiOff className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
      <span>離線模式運行中・本機存檔正常運作</span>
    </div>
  );
};
