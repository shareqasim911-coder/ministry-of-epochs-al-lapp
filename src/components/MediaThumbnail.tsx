import React, { useState } from 'react';
import { Compass, Play } from 'lucide-react';

interface MediaThumbnailProps {
  ytId: string;
  title: string;
  aspect?: '16/9' | '9/16' | '4/3';
  categoryLabel?: string;
  showPlayOverlay?: boolean;
}

export const MediaThumbnail: React.FC<MediaThumbnailProps> = ({
  ytId,
  title,
  aspect = '16/9',
  categoryLabel,
  showPlayOverlay = true,
}) => {
  const [failed, setFailed] = useState(false);

  const aspectClass =
    aspect === '9/16'
      ? 'aspect-[9/14]'
      : aspect === '4/3'
        ? 'aspect-[4/3]'
        : 'aspect-video';

  const thumbUrl = ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : '';

  return (
    <div
      className={`relative w-full ${aspectClass} overflow-hidden bg-[#071124] border-b border-white/8`}
    >
      {!failed && thumbUrl ? (
        <img
          src={thumbUrl}
          alt={title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0D1B35] via-[#071124] to-[#040914] p-5 text-center">
          <Compass className="h-8 w-8 text-[#D4AF37]/75 mb-2" aria-hidden="true" />
          <p className="font-serif-editorial text-lg font-semibold text-[#F5F2EB] line-clamp-2 max-w-[22ch]">
            {title}
          </p>
          {categoryLabel && (
            <span className="mt-1.5 text-xs text-[#8B98B0]">{categoryLabel}</span>
          )}
        </div>
      )}

      {/* Measured contrast scrim */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040914]/85 via-[#040914]/20 to-transparent"
        aria-hidden="true"
      />

      {showPlayOverlay && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#040914]/75 text-[#E7C86E] shadow-lg backdrop-blur-sm transition-transform duration-200 group-hover:scale-105">
            <Play className="h-5 w-5 fill-current ml-0.5" />
          </span>
        </div>
      )}
    </div>
  );
};
