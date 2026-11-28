import React, { useEffect, useState } from 'react';

interface GameSpriteProps {
  src: string;
  alt: string;
  fallbackIcon: string;
  className?: string;
  imgClassName?: string;
}

/**
 * 像素美術精靈共用元件
 * - 內建 404 佔位降級機制：圖片載入失敗時自動顯示冷鋼藍虛線框與對應圖示，絕不出現破圖符號。
 */
export const GameSprite: React.FC<GameSpriteProps> = ({
  src,
  alt,
  fallbackIcon,
  className = '',
  imgClassName = '',
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center border border-dashed border-sky-500/50 bg-[#0d1624] text-sky-300 select-none ${className}`}
      >
        <span className="text-xl leading-none" aria-hidden="true">
          {fallbackIcon}
        </span>
        <span className="mt-1 max-w-full truncate px-1 text-[10px] text-sky-300/80">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center overflow-hidden ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        draggable={false}
        onLoad={(e) => {
          if (e.currentTarget.naturalWidth === 0) setFailed(true);
        }}
        onError={() => setFailed(true)}
        className={`max-w-full max-h-full object-contain pixel-art ${imgClassName}`}
      />
    </div>
  );
};
