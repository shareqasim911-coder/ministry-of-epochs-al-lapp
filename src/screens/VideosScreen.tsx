import React from 'react';
import { ArrowRight, BookOpen, ExternalLink, Play } from 'lucide-react';
import { BRAND_LINKS, FEATURED_VIDEOS } from '../data/catalog';
import { AppScreen } from '../components/AppNavigation';
import { MediaThumbnail } from '../components/MediaThumbnail';
import { ActiveMediaPreview } from '../components/VideoPlayerModal';

interface VideosScreenProps {
  onNavigate: (screen: AppScreen) => void;
  onPlayMedia: (media: ActiveMediaPreview) => void;
}

export const VideosScreen: React.FC<VideosScreenProps> = ({ onNavigate, onPlayMedia }) => {
  return (
    <div className="space-y-10">
      {/* Screen Header */}
      <section className="border-b border-white/10 pb-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#D4AF37]">The Documentary Library</p>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F2EB] text-balance">
              Videos & Documentaries
            </h1>
            <p className="text-sm sm:text-base text-[#C8C2B4] leading-relaxed">
              Long-form journeys through history, geopolitics, borders and the decisions that changed the map.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={BRAND_LINKS.youtubeVideos}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2.5 min-h-[44px] text-sm font-semibold text-[#040914] hover:bg-[#E7C86E] transition-colors whitespace-nowrap"
            >
              <span>YouTube Video Archive</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href={BRAND_LINKS.youtubeSubscribe}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#0C1930] px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#F5F2EB] hover:border-[#D4AF37] transition-colors whitespace-nowrap"
            >
              <span>Subscribe</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Featured Documentaries List */}
      <section aria-label="Featured documentaries" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {FEATURED_VIDEOS.map((video) => (
          <article
            key={video.id}
            className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0C1930] hover:border-[#D4AF37]/45 transition-colors"
          >
            <div>
              <button
                type="button"
                onClick={() =>
                  onPlayMedia({
                    title: video.title,
                    ytId: video.ytId,
                    ytUrl: video.ytUrl,
                    articleUrl: video.articleUrl,
                    subtitle: `${video.seriesLabel} · ${video.date}`,
                  })
                }
                className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                aria-label={`Play preview of ${video.title}`}
              >
                <MediaThumbnail
                  ytId={video.ytId}
                  title={video.title}
                  categoryLabel={video.seriesLabel}
                />
              </button>

              <div className="p-5 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#8B98B0] tabular-nums">
                  <span className="text-[#D4AF37]">{video.seriesLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{video.date}</span>
                </div>

                <h2 className="font-serif-editorial text-2xl font-bold text-[#F5F2EB] leading-snug text-balance">
                  {video.title}
                </h2>

                <p className="text-sm text-[#C8C2B4] leading-relaxed">
                  {video.summary}
                </p>

                <p className="text-xs text-[#8B98B0]">
                  {video.categories.join(' · ')}
                </p>
              </div>
            </div>

            <div className="px-5 pb-5 pt-2 flex flex-col gap-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onPlayMedia({
                      title: video.title,
                      ytId: video.ytId,
                      ytUrl: video.ytUrl,
                      articleUrl: video.articleUrl,
                      subtitle: `${video.seriesLabel} · ${video.date}`,
                    })
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D4AF37] px-3 py-2.5 min-h-[44px] text-xs font-semibold text-[#040914] hover:bg-[#E7C86E] transition-colors whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>Play Preview</span>
                </button>

                <a
                  href={video.ytUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#071124] px-3 py-2.5 min-h-[44px] text-xs font-medium text-[#F5F2EB] hover:border-[#D4AF37]/50 transition-colors whitespace-nowrap"
                >
                  <span>YouTube</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#8B98B0]" aria-hidden="true" />
                </a>
              </div>

              <a
                href={video.articleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/30 bg-transparent px-3 py-2.5 min-h-[44px] text-xs font-medium text-[#E7C86E] hover:bg-[#D4AF37]/10 transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Read Companion Article</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
      </section>

      {/* Companion Archive Notice */}
      <section className="rounded-2xl border border-white/10 bg-[#071124] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-serif-editorial text-2xl font-bold text-[#F5F2EB]">
            Every episode has a deeper read.
          </h2>
          <p className="text-sm text-[#C8C2B4] leading-relaxed">
            The companion article archive includes timelines, map context, source links and clarifications for claims that need more nuance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('shorts')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#0C1930] px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#F5F2EB] hover:border-[#D4AF37]/45 transition-colors whitespace-nowrap"
          >
            <span>Browse Shorts</span>
            <ArrowRight className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('research')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/45 bg-[#D4AF37]/10 px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#E7C86E] hover:bg-[#D4AF37]/20 transition-colors whitespace-nowrap"
          >
            <span>All 52 Articles</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
