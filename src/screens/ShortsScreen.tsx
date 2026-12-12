import React, { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Play, Search, X } from 'lucide-react';
import { BRAND_LINKS, SHORTS_CATALOG } from '../data/catalog';
import { MediaThumbnail } from '../components/MediaThumbnail';
import { ActiveMediaPreview } from '../components/VideoPlayerModal';

interface ShortsScreenProps {
  onPlayMedia: (media: ActiveMediaPreview) => void;
}

const SHORT_FILTERS = ['All', 'Borders & Maps', 'Geopolitics', 'World History', 'Language & Names'] as const;
type ShortFilter = (typeof SHORT_FILTERS)[number];

export const ShortsScreen: React.FC<ShortsScreenProps> = ({ onPlayMedia }) => {
  const [query, setQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<ShortFilter>('All');

  const filteredShorts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SHORTS_CATALOG.filter((item) => {
      const matchesFilter =
        selectedFilter === 'All'
          ? true
          : selectedFilter === 'Language & Names'
            ? item.categories.includes('Video Companion Articles') ||
              /name|pineapple|ananas|pomme|krankenhaus|suomi|hellas|sakartvelo|shqip|hrvatska|deutschland|misr|bharat|confoederatio/i.test(
                item.title
              )
            : item.categories.includes(selectedFilter);

      if (!matchesFilter) return false;
      if (!q) return true;

      return (
        item.shortTitle.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q)
      );
    });
  }, [query, selectedFilter]);

  return (
    <div className="space-y-8">
      {/* Screen Header */}
      <section className="border-b border-white/10 pb-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#D4AF37] tabular-nums">
              {SHORTS_CATALOG.length} Short Episodes
            </p>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F2EB] text-balance">
              Shorts
            </h1>
            <p className="text-sm sm:text-base text-[#C8C2B4] leading-relaxed">
              Quick discoveries about country names, borders, history, maps and global comparisons. Every card links to the original Short and its matching companion article.
            </p>
          </div>

          <a
            href={BRAND_LINKS.youtubeShorts}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2.5 min-h-[44px] text-sm font-semibold text-[#040914] hover:bg-[#E7C86E] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <span>Watch Shorts on YouTube</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        {/* Search & Segmented Filter Controls */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 pt-2">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8B98B0]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Shorts by country or topic..."
              aria-label="Search Shorts"
              className="w-full min-h-[44px] rounded-xl border border-white/15 bg-[#071124] pl-10 pr-10 py-2 text-sm text-[#F5F2EB] placeholder:text-[#8B98B0] focus:border-[#D4AF37] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#8B98B0] hover:text-[#F5F2EB]"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar rounded-xl bg-[#071124] p-1 border border-white/10"
            role="tablist"
            aria-label="Filter Shorts by topic"
          >
            {SHORT_FILTERS.map((filter) => {
              const isActive = selectedFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedFilter(filter)}
                  className={`px-3 py-2 min-h-[40px] rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-[#D4AF37] text-[#040914] font-semibold'
                      : 'text-[#C8C2B4] hover:text-[#F5F2EB] hover:bg-white/5'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[#8B98B0] tabular-nums">
        <span>
          Showing {filteredShorts.length} of {SHORTS_CATALOG.length} Shorts
        </span>
      </div>

      {/* Shorts Grid */}
      {filteredShorts.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#0C1930] p-8 text-center space-y-3">
          <p className="font-serif-editorial text-2xl font-semibold text-[#F5F2EB]">
            No matching Shorts found
          </p>
          <p className="text-sm text-[#C8C2B4]">
            Try a different keyword or reset the topic filter to browse all {SHORTS_CATALOG.length} Shorts.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedFilter('All');
            }}
            className="inline-flex items-center justify-center rounded-xl bg-[#D4AF37] px-4 py-2.5 min-h-[44px] text-sm font-semibold text-[#040914] hover:bg-[#E7C86E]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredShorts.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0C1930] hover:border-[#D4AF37]/45 transition-colors"
            >
              <div>
                <button
                  type="button"
                  onClick={() =>
                    onPlayMedia({
                      title: item.shortTitle,
                      ytId: item.ytId,
                      ytUrl: item.ytUrl,
                      articleUrl: item.url,
                      subtitle: `Short · ${item.categories.join(' · ')}`,
                      isShort: true,
                    })
                  }
                  className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                  aria-label={`Play ${item.shortTitle}`}
                >
                  <MediaThumbnail
                    ytId={item.ytId}
                    title={item.shortTitle}
                    aspect="4/3"
                    categoryLabel={item.categories[0]}
                  />
                </button>

                <div className="p-5 space-y-2.5">
                  <p className="text-xs text-[#8B98B0] tabular-nums truncate">
                    {item.categories.join(' · ')} · {item.date}
                  </p>
                  <h2 className="font-serif-editorial text-xl font-bold text-[#F5F2EB] leading-snug text-balance">
                    {item.shortTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#C8C2B4] leading-relaxed line-clamp-3">
                    {item.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-1 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onPlayMedia({
                      title: item.shortTitle,
                      ytId: item.ytId,
                      ytUrl: item.ytUrl,
                      articleUrl: item.url,
                      subtitle: `Short · ${item.categories.join(' · ')}`,
                      isShort: true,
                    })
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D4AF37] px-3 py-2 min-h-[44px] text-xs font-semibold text-[#040914] hover:bg-[#E7C86E] transition-colors whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>Watch</span>
                </button>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#071124] px-3 py-2 min-h-[44px] text-xs font-medium text-[#F5F2EB] hover:border-[#D4AF37]/50 transition-colors whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>Article</span>
                  <ExternalLink className="w-3 h-3 text-[#8B98B0]" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
