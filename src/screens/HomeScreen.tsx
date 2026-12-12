import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Clapperboard,
  ExternalLink,
  Film,
  Info,
  Mail,
  Play,
} from 'lucide-react';
import {
  BRAND_INFO,
  BRAND_LINKS,
  CATALOG_ARTICLES,
  FEATURED_VIDEOS,
  SHORTS_CATALOG,
} from '../data/catalog';
import { AppScreen } from '../components/AppNavigation';
import { MediaThumbnail } from '../components/MediaThumbnail';
import { ActiveMediaPreview } from '../components/VideoPlayerModal';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface HomeScreenProps {
  onNavigate: (screen: AppScreen) => void;
  onPlayMedia: (media: ActiveMediaPreview) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate, onPlayMedia }) => {
  const leadDocumentary = FEATURED_VIDEOS[0];
  const latestShorts = SHORTS_CATALOG.slice(0, 3);
  const latestArticles = CATALOG_ARTICLES.slice(0, 3);

  const quickRoutes: {
    screen: AppScreen;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      screen: 'videos',
      title: 'Videos & Documentaries',
      subtitle: 'Long-form journeys through history and borders',
      icon: Film,
    },
    {
      screen: 'shorts',
      title: 'Shorts Archive',
      subtitle: `${BRAND_INFO.counts.shortsInArchive} fast discoveries with companion notes`,
      icon: Clapperboard,
    },
    {
      screen: 'research',
      title: 'Research & Blogs',
      subtitle: `${BRAND_INFO.counts.companionArticles} articles and primary source links`,
      icon: BookOpen,
    },
    {
      screen: 'about',
      title: 'About & Mission',
      subtitle: 'Editorial standards and storytelling approach',
      icon: Info,
    },
    {
      screen: 'contact',
      title: 'Contact & Channels',
      subtitle: 'Direct email, website and official social profiles',
      icon: Mail,
    },
  ];

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Hero / Welcome Section */}
      <section className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/25 bg-gradient-to-b from-[#0D1B35] via-[#071124] to-[#040914] p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#D4AF37] tracking-wide">
              <span>{BRAND_INFO.pillars.join(' · ')}</span>
            </div>

            <h1 className="font-serif-editorial text-4xl sm:text-5xl lg:text-6xl font-bold text-[#F5F2EB] leading-[1.06] text-balance">
              {BRAND_INFO.tagline}
            </h1>

            <p className="max-w-2xl text-base sm:text-lg text-[#C8C2B4] leading-relaxed">
              {BRAND_INFO.welcomeLead}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={BRAND_LINKS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-3 min-h-[44px] text-sm font-semibold text-[#040914] hover:bg-[#E7C86E] transition-colors whitespace-nowrap"
              >
                <span>Watch on YouTube</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={() => onNavigate('research')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/45 bg-[#0D1B35] px-5 py-3 min-h-[44px] text-sm font-medium text-[#F5F2EB] hover:border-[#D4AF37] transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>Explore Research & Blogs</span>
              </button>

              <div className="sm:hidden">
                <PWAInstallButton variant="full" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-center lg:items-end justify-center">
            <div className="relative flex flex-col items-center">
              <div className="rounded-full p-2 border border-[#D4AF37]/35 bg-[#040914]/70 shadow-2xl">
                <img
                  src={BRAND_INFO.logoSrc}
                  alt="Ministry of Epochs Official Emblem"
                  className="h-36 w-36 sm:h-44 sm:w-44 rounded-full object-cover"
                />
              </div>
              <div className="mt-4 h-[2px] w-16 bg-[#9E2A2B]" aria-hidden="true" />
              <p className="mt-2.5 text-xs text-[#8B98B0] text-center">
                Official Digital Companion
              </p>
            </div>
          </div>
        </div>

        {/* Verified Archive Summary Strip */}
        <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-3 gap-4">
          <div>
            <p className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#E7C86E] tabular-nums">
              {BRAND_INFO.counts.documentaries}
            </p>
            <p className="text-xs sm:text-sm text-[#C8C2B4] mt-0.5">Documentaries</p>
          </div>
          <div>
            <p className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#E7C86E] tabular-nums">
              {BRAND_INFO.counts.shortsInArchive}
            </p>
            <p className="text-xs sm:text-sm text-[#C8C2B4] mt-0.5">Shorts in Archive</p>
          </div>
          <div>
            <p className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#E7C86E] tabular-nums">
              {BRAND_INFO.counts.companionArticles}
            </p>
            <p className="text-xs sm:text-sm text-[#C8C2B4] mt-0.5">Companion Articles</p>
          </div>
        </div>
      </section>

      {/* Featured Documentary Spotlight */}
      <section aria-labelledby="featured-doc-heading" className="space-y-5">
        <div className="flex items-end justify-between gap-4 border-b border-white/10 pb-3">
          <div>
            <p className="text-xs text-[#C4313B] font-medium mb-1">Featured Documentary</p>
            <h2
              id="featured-doc-heading"
              className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#F5F2EB]"
            >
              Start With the Lead Story
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('videos')}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#E7C86E] hover:text-[#F5F2EB] transition-colors min-h-[44px] whitespace-nowrap shrink-0"
          >
            <span>All Videos</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <article className="group grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-2xl border border-white/10 bg-[#0C1930] hover:border-[#D4AF37]/40 transition-colors">
          <div className="lg:col-span-6">
            <button
              type="button"
              onClick={() =>
                onPlayMedia({
                  title: leadDocumentary.title,
                  ytId: leadDocumentary.ytId,
                  ytUrl: leadDocumentary.ytUrl,
                  articleUrl: leadDocumentary.articleUrl,
                  subtitle: `${leadDocumentary.seriesLabel} · ${leadDocumentary.date}`,
                })
              }
              className="block w-full h-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              aria-label={`Play ${leadDocumentary.title}`}
            >
              <MediaThumbnail
                ytId={leadDocumentary.ytId}
                title={leadDocumentary.title}
                categoryLabel={leadDocumentary.seriesLabel}
              />
            </button>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between p-5 sm:p-7 space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#8B98B0] tabular-nums">
                <span className="text-[#D4AF37]">{leadDocumentary.seriesLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{leadDocumentary.date}</span>
              </div>

              <h3 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#F5F2EB] leading-snug text-balance">
                {leadDocumentary.title}
              </h3>

              <p className="text-sm sm:text-base text-[#C8C2B4] leading-relaxed">
                {leadDocumentary.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  onPlayMedia({
                    title: leadDocumentary.title,
                    ytId: leadDocumentary.ytId,
                    ytUrl: leadDocumentary.ytUrl,
                    articleUrl: leadDocumentary.articleUrl,
                    subtitle: `${leadDocumentary.seriesLabel} · ${leadDocumentary.date}`,
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2.5 min-h-[44px] text-sm font-semibold text-[#040914] hover:bg-[#E7C86E] transition-colors whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Play Preview</span>
              </button>

              <a
                href={leadDocumentary.articleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#071124] px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#F5F2EB] hover:border-[#D4AF37]/50 transition-colors whitespace-nowrap"
              >
                <span>Read Article</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
              </a>
            </div>
          </div>
        </article>
      </section>

      {/* Explore the App / Channel Sections */}
      <section aria-labelledby="explore-routes-heading" className="space-y-5">
        <div className="border-b border-white/10 pb-3">
          <p className="text-xs text-[#D4AF37] font-medium mb-1">App Sections</p>
          <h2
            id="explore-routes-heading"
            className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#F5F2EB]"
          >
            Choose Your Route Into the Story
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickRoutes.map((route) => {
            const Icon = route.icon;
            return (
              <button
                key={route.screen}
                type="button"
                onClick={() => onNavigate(route.screen)}
                className="group flex items-start justify-between gap-4 rounded-2xl border border-white/10 bg-[#0C1930] p-5 text-left hover:border-[#D4AF37]/45 hover:bg-[#10203C] transition-colors min-h-[88px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                    <h3 className="font-serif-editorial text-xl font-semibold text-[#F5F2EB]">
                      {route.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#C8C2B4] leading-relaxed">
                    {route.subtitle}
                  </p>
                </div>
                <ArrowRight
                  className="w-4 h-4 text-[#8B98B0] group-hover:text-[#E7C86E] transition-transform group-hover:translate-x-0.5 shrink-0 mt-1"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Shorts & Companion Field Notes */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Shorts */}
        <div className="space-y-4">
          <div className="flex items-end justify-between border-b border-white/10 pb-3">
            <div>
              <p className="text-xs text-[#D4AF37] font-medium mb-1">Fast Discoveries</p>
              <h2 className="font-serif-editorial text-2xl font-bold text-[#F5F2EB]">
                Recent Shorts
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('shorts')}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[#E7C86E] hover:text-[#F5F2EB] min-h-[44px] whitespace-nowrap"
            >
              <span>Browse {BRAND_INFO.counts.shortsInArchive} Shorts</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#0C1930]">
            {latestShorts.map((shortItem) => (
              <div
                key={shortItem.id}
                className="flex items-center justify-between gap-4 p-4 hover:bg-white/[0.02] transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-xs text-[#8B98B0] truncate">
                    {shortItem.categories.slice(0, 2).join(' · ')}
                  </p>
                  <h3 className="font-serif-editorial text-lg font-semibold text-[#F5F2EB] leading-snug">
                    {shortItem.shortTitle}
                  </h3>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onPlayMedia({
                        title: shortItem.shortTitle,
                        ytId: shortItem.ytId,
                        ytUrl: shortItem.ytUrl,
                        articleUrl: shortItem.url,
                        subtitle: 'YouTube Short · Companion Article',
                        isShort: true,
                      })
                    }
                    className="inline-flex items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-[#071124] px-3 py-2 min-h-[44px] text-xs font-medium text-[#E7C86E] hover:bg-[#D4AF37] hover:text-[#040914] transition-colors whitespace-nowrap"
                  >
                    Watch
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Companion Articles */}
        <div className="space-y-4">
          <div className="flex items-end justify-between border-b border-white/10 pb-3">
            <div>
              <p className="text-xs text-[#D4AF37] font-medium mb-1">Field Notes</p>
              <h2 className="font-serif-editorial text-2xl font-bold text-[#F5F2EB]">
                Companion Articles
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('research')}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[#E7C86E] hover:text-[#F5F2EB] min-h-[44px] whitespace-nowrap"
            >
              <span>All {BRAND_INFO.counts.companionArticles} Articles</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#0C1930]">
            {latestArticles.map((article) => (
              <a
                key={article.id}
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-4 p-4 hover:bg-white/[0.02] transition-colors min-h-[68px]"
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-xs text-[#8B98B0] tabular-nums">
                    {article.date} · {article.categories[0]}
                  </p>
                  <h3 className="font-serif-editorial text-lg font-semibold text-[#F5F2EB] group-hover:text-[#E7C86E] transition-colors leading-snug">
                    {article.title}
                  </h3>
                </div>
                <ExternalLink
                  className="w-4 h-4 text-[#8B98B0] group-hover:text-[#E7C86E] shrink-0"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
