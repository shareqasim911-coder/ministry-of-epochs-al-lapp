import React, { useEffect } from 'react';
import { BookOpen, ExternalLink, X } from 'lucide-react';

export interface ActiveMediaPreview {
  title: string;
  ytId: string;
  ytUrl: string;
  articleUrl: string;
  subtitle?: string;
  isShort?: boolean;
}

interface VideoPlayerModalProps {
  media: ActiveMediaPreview | null;
  onClose: () => void;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({ media, onClose }) => {
  useEffect(() => {
    if (!media) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [media, onClose]);

  if (!media) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="player-modal-title"
    >
      <div
        className="w-full max-w-2xl rounded-t-3xl sm:rounded-2xl border border-[#D4AF37]/30 bg-[#071124] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span className="h-1 w-10 rounded-full bg-white/20" aria-hidden="true" />
        </div>

        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-white/10">
          <div className="min-w-0">
            {media.subtitle && (
              <p className="text-xs text-[#D4AF37] mb-1 truncate">{media.subtitle}</p>
            )}
            <h3
              id="player-modal-title"
              className="font-serif-editorial text-xl sm:text-2xl font-semibold text-[#F5F2EB] leading-snug"
            >
              {media.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-xl text-[#C8C2B4] hover:text-[#F5F2EB] hover:bg-white/8 transition-colors shrink-0"
            aria-label="Close video player"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-black w-full aspect-video">
          <iframe
            title={media.title}
            src={`https://www.youtube.com/embed/${media.ytId}?rel=0`}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 px-5 py-4 bg-[#040914]/60">
          <a
            href={media.ytUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2.5 min-h-[44px] text-sm font-semibold text-[#040914] hover:bg-[#E7C86E] transition-colors whitespace-nowrap"
          >
            <span>Open on YouTube</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
          <a
            href={media.articleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#0D1B35] px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#F5F2EB] hover:border-[#D4AF37] transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
            <span>Read Companion Article</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#8B98B0]" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
};
