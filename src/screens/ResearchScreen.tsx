import React, { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Library, Map as MapIcon, Play, Search, X } from 'lucide-react';
import { BRAND_LINKS, CATALOG_ARTICLES, RESEARCH_REFERENCES } from '../data/catalog';
import { ActiveMediaPreview } from '../components/VideoPlayerModal';

interface ResearchScreenProps {
  onPlayMedia: (media: ActiveMediaPreview) => void;
}

const ARTICLE_CATEGORIES = ['All', 'World History', 'Geopolitics', 'Borders & Maps'] as const;
type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];

export const ResearchScreen: React.FC<ResearchScreenProps> = ({ onPlayMedia }) => {
  const [activeCategory, setActiveCategory] = useState<ArticleCategory>('All');
  const [query, setQuery] = useState('');

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG_ARTICLES.filter((article) => {
      const matchesCat =
        activeCategory === 'All' || article.categories.includes(activeCategory);
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.categories.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, query]);

  return (
    <div className="space-y-12">
      {/* Header */}
      <section className="border-b border-white/10 pb-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#D4AF37] tabular-nums">
              The Written Archive · {CATALOG_ARTICLES.length} Companion Articles
            </p>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F2EB] text-balance">
              Research & Blogs
            </h1>
            <p className="text-sm sm:text-base text-[#C8C2B4] leading-relaxed">
              Companion articles that take each Ministry of Epochs upload further—with historical context, geographic explanation, careful definitions and sources you can check.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={BRAND_LINKS.wordpressArticles}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2.5 min-h-[44px] text-sm font-semibold text-[#040914] hover:bg-[#E7C86E] transition-colors whitespace-nowrap"
            >
              <span>WordPress Archive</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href={BRAND_LINKS.wordpressMaps}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#0C1930] px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#F5F2EB] hover:border-[#D4AF37]/50 transition-colors whitespace-nowrap"
            >
              <MapIcon className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>Maps Page</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#8B98B0]" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Search & Category Tabs */}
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
              placeholder="Search articles, borders, countries..."
              aria-label="Search research and blog articles"
              className="w-full min-h-[44px] rounded-xl border border-white/15 bg-[#071124] pl-10 pr-10 py-2 text-sm text-[#F5F2EB] placeholder:text-[#8B98B0] focus:border-[#D4AF37] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#8B98B0] hover:text-[#F5F2EB]"
                aria-label="Clear article search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar rounded-xl bg-[#071124] p-1 border border-white/10"
            role="tablist"
            aria-label="Filter articles by category"
          >
            {ARTICLE_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`px-3 py-2 min-h-[40px] rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-[#D4AF37] text-[#040914] font-semibold'
                      : 'text-[#C8C2B4] hover:text-[#F5F2EB] hover:bg-white/5'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Articles Feed */}
      <section aria-label="Published articles" className="space-y-4">
        <div className="flex items-center justify-between text-xs text-[#8B98B0] tabular-nums">
          <span>
            Showing {filteredArticles.length} of {CATALOG_ARTICLES.length} published articles
          </span>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0C1930] p-8 text-center space-y-3">
            <p className="font-serif-editorial text-2xl font-semibold text-[#F5F2EB]">
              No matching articles found
            </p>
            <p className="text-sm text-[#C8C2B4]">
              Clear your search or switch category tabs to view all {CATALOG_ARTICLES.length} companion articles.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCategory('All');
              }}
              className="inline-flex items-center justify-center rounded-xl bg-[#D4AF37] px-4 py-2.5 min-h-[44px] text-sm font-semibold text-[#040914] hover:bg-[#E7C86E]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredArticles.map((article) => (
              <article
                key={article.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0C1930] p-5 hover:border-[#D4AF37]/40 transition-colors space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#8B98B0] tabular-nums">
                    <span className="text-[#D4AF37]">{article.categories.join(' · ')}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.date}</span>
                  </div>

                  <h2 className="font-serif-editorial text-xl sm:text-2xl font-bold text-[#F5F2EB] leading-snug text-balance">
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#E7C86E] transition-colors"
                    >
                      {article.title}
                    </a>
                  </h2>

                  <p className="text-sm text-[#C8C2B4] leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1 border-t border-white/8">
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#D4AF37]/12 border border-[#D4AF37]/35 px-3.5 py-2 min-h-[44px] text-xs font-semibold text-[#E7C86E] hover:bg-[#D4AF37] hover:text-[#040914] transition-colors whitespace-nowrap"
                  >
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Read Full Article</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>

                  {article.ytId && (
                    <button
                      type="button"
                      onClick={() =>
                        onPlayMedia({
                          title: article.title,
                          ytId: article.ytId,
                          ytUrl: article.ytUrl,
                          articleUrl: article.url,
                          subtitle: `Companion Video · ${article.date}`,
                          isShort: article.isShort,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#071124] px-3.5 py-2 min-h-[44px] text-xs font-medium text-[#F5F2EB] hover:border-[#D4AF37]/45 transition-colors whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                      <span>Watch Episode</span>
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Verified Research Desk Section (from ministryofepochs.wordpress.com/research/) */}
      <section aria-labelledby="research-desk-heading" className="border-t border-white/10 pt-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-medium text-[#C4313B]">
              <Library className="w-4 h-4" aria-hidden="true" />
              <span>Research Desk</span>
            </div>
            <h2
              id="research-desk-heading"
              className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#F5F2EB]"
            >
              Follow the Evidence
            </h2>
            <p className="text-sm text-[#C8C2B4] leading-relaxed">
              Good history and geography begin with reliable sources. Use archives for original documents, official data for comparable statistics, and scholarly work for context and interpretation.
            </p>
          </div>

          <a
            href={BRAND_LINKS.wordpressResearch}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#E7C86E] hover:text-[#F5F2EB] min-h-[44px] whitespace-nowrap shrink-0"
          >
            <span>Open Research Desk Page</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {RESEARCH_REFERENCES.map((group) => (
            <div
              key={group.title}
              className="rounded-2xl border border-white/10 bg-[#0C1930] p-5 space-y-3"
            >
              <h3 className="font-serif-editorial text-xl font-semibold text-[#E7C86E]">
                {group.title}
              </h3>
              <ul className="space-y-2">
                {group.links.map((link) => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-between w-full py-1.5 text-sm text-[#C8C2B4] hover:text-[#F5F2EB] transition-colors"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#8B98B0] shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#071124] p-5 sm:p-6">
          <h3 className="font-serif-editorial text-xl font-semibold text-[#F5F2EB]">
            A quick research checklist
          </h3>
          <p className="mt-2 text-sm text-[#C8C2B4] leading-relaxed">
            Check the publication date, identify the original source, compare definitions, distinguish primary evidence from commentary, and make uncertainty visible.
          </p>
        </div>
      </section>
    </div>
  );
};
