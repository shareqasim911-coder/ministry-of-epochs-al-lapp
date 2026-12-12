import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Clapperboard,
  ExternalLink,
  Film,
  Library,
  Play,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  BRAND_LINKS,
  CATALOG_ARTICLES,
  CatalogEntry,
  FEATURED_VIDEOS,
  RESEARCH_REFERENCES,
  SHORTS_CATALOG,
} from '../data/catalog';
import { ActiveMediaPreview } from '../components/VideoPlayerModal';
import { MediaThumbnail } from '../components/MediaThumbnail';
import { AppScreen } from '../components/AppNavigation';

interface LibraryScreenProps {
  initialTab?: 'articles' | 'videos' | 'shorts' | 'desk';
  onPlayMedia: (media: ActiveMediaPreview) => void;
  onNavigate: (screen: AppScreen) => void;
  onOpenStoryboardInAI?: () => void;
  savedArticleIds: Set<string>;
  onToggleSaveArticle: (entry: {
    articleId: string;
    title: string;
    url: string;
    category: string;
  }) => void;
}

export const LibraryScreen: React.FC<LibraryScreenProps> = ({
  initialTab = 'articles',
  onPlayMedia,
  onNavigate,
  onOpenStoryboardInAI,
  savedArticleIds,
  onToggleSaveArticle,
}) => {
  const [subTab, setSubTab] = useState<'articles' | 'videos' | 'shorts' | 'desk'>(initialTab);
  const [livePosts, setLivePosts] = useState<CatalogEntry[]>(CATALOG_ARTICLES);
  const [feedSource, setFeedSource] = useState<'snapshot' | 'live'>('snapshot');
  const [syncing, setSyncing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    setSubTab(initialTab);
  }, [initialTab]);

  const syncWordPress = async () => {
    setSyncing(true);
    try {
      const res = await fetch('/api/content');
      if (!res.ok) return;
      const json = (await res.json()) as { posts?: CatalogEntry[] };
      if (Array.isArray(json.posts) && json.posts.length > 0) {
        setLivePosts(json.posts);
        setFeedSource('live');
      }
    } catch {
      // Keep verified snapshot gracefully
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    void syncWordPress();
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const p of livePosts) {
      for (const c of p.categories) set.add(c);
    }
    return Array.from(set);
  }, [livePosts]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return livePosts.filter((p) => {
      const catOk = selectedCategory === 'All' || p.categories.includes(selectedCategory);
      const qOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [livePosts, selectedCategory, searchQuery]);

  const liveShorts = useMemo(() => {
    const shortsFromLive = livePosts.filter((p) => p.isShort && p.ytId);
    const list = shortsFromLive.length > 0 ? shortsFromLive : SHORTS_CATALOG;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter((s) => s.shortTitle.toLowerCase().includes(q) || s.title.toLowerCase().includes(q));
  }, [livePosts, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#B5851F]">
            Ministry of Epochs Content Library ·{' '}
            {feedSource === 'live' ? 'Live WordPress Sync' : 'Verified Archive Snapshot'}
          </p>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#07142B]">
            Articles, Documentaries & Shorts
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Read companion research synced directly from ministryofepochs.wordpress.com, watch full episodes, or browse quick-discovery YouTube Shorts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              void syncWordPress();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 min-h-[40px] text-xs font-semibold text-[#07142B] hover:border-[#07142B]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>Sync WordPress</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 min-h-[40px] text-xs font-semibold text-[#07142B] hover:border-[#07142B]"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 min-h-[40px] text-xs font-semibold text-[#07142B] hover:border-[#07142B]"
          >
            Contact
          </button>
        </div>
      </section>

      {/* Tabs + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1 self-start">
          {[
            { id: 'articles', label: `Articles (${filteredArticles.length})`, icon: BookOpen },
            { id: 'videos', label: `Documentaries (${FEATURED_VIDEOS.length})`, icon: Film },
            { id: 'shorts', label: `Shorts (${liveShorts.length})`, icon: Clapperboard },
            { id: 'desk', label: 'Research Desk', icon: Library },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id as typeof subTab)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 min-h-[40px] text-xs font-semibold transition-colors ${
                  active ? 'bg-[#07142B] text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {(subTab === 'articles' || subTab === 'shorts') && (
          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles or topics..."
              className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-sm text-[#07142B] focus:border-[#07142B] focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Articles View */}
      {subTab === 'articles' && (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-[#07142B] text-[#E7C86E]'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-[#C99A2E]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredArticles.map((art) => {
              const idStr = String(art.id);
              const saved = savedArticleIds.has(idStr);
              const thumbUrl = art.featuredImage || (art.ytId ? `https://i.ytimg.com/vi/${art.ytId}/hqdefault.jpg` : '');
              return (
                <article
                  key={art.id}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs flex flex-col justify-between hover:border-[#C99A2E] transition-colors"
                >
                  <div>
                    {thumbUrl && (
                      <div className="aspect-[16/7] w-full overflow-hidden bg-[#07142B] border-b border-slate-200">
                        <img
                          src={thumbUrl}
                          alt={art.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            (e.currentTarget.parentElement as HTMLElement).style.display = 'none';
                          }}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-5 space-y-2">
                      <p className="text-xs font-semibold text-[#B5851F] tabular-nums">
                        {art.date} · {art.categories.slice(0, 2).join(' · ')}
                      </p>
                      <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B] leading-snug">
                        {art.title}
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {art.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <a
                        href={art.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#07142B] px-3.5 py-2 min-h-[40px] text-xs font-semibold text-white hover:bg-[#142F5C]"
                      >
                        <span>Read Article</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                      {art.ytId && (
                        <button
                          type="button"
                          onClick={() =>
                            onPlayMedia({
                              title: art.shortTitle,
                              ytId: art.ytId,
                              ytUrl: art.ytUrl,
                              articleUrl: art.url,
                              subtitle: art.categories[0],
                              isShort: art.isShort,
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 min-h-[40px] text-xs font-semibold text-[#07142B] hover:border-[#C99A2E]"
                        >
                          <Play className="w-3.5 h-3.5 text-[#9E2A2B]" aria-hidden="true" />
                          <span>Watch</span>
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onToggleSaveArticle({
                          articleId: idStr,
                          title: art.title,
                          url: art.url,
                          category: art.categories[0] || 'Article',
                        })
                      }
                      className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 min-h-[40px] text-xs font-semibold ${
                        saved
                          ? 'border-[#C99A2E] bg-[#FFFBEB] text-[#07142B]'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#C99A2E]'
                      }`}
                    >
                      {saved ? <BookmarkCheck className="w-4 h-4 text-[#B5851F]" /> : <Bookmark className="w-4 h-4" />}
                      <span>{saved ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Documentaries View */}
      {subTab === 'videos' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5">
            <p className="text-xs sm:text-sm text-slate-600">
              Full-length visual documentaries published on @MinistryofEpochs with companion research notes.
            </p>
            <a
              href={BRAND_LINKS.youtubeVideos}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#07142B] px-3.5 py-2 min-h-[38px] text-xs font-semibold text-[#E7C86E]"
            >
              <span>Open YouTube Videos</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURED_VIDEOS.map((vid) => (
              <article
                key={vid.id}
                className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs flex flex-col justify-between"
              >
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      onPlayMedia({
                        title: vid.title,
                        ytId: vid.ytId,
                        ytUrl: vid.ytUrl,
                        articleUrl: vid.articleUrl,
                        subtitle: `${vid.seriesLabel} · ${vid.date}`,
                      })
                    }
                    className="block w-full text-left"
                  >
                    <MediaThumbnail ytId={vid.ytId} title={vid.title} categoryLabel={vid.seriesLabel} />
                  </button>
                  <div className="p-5 space-y-2">
                    <p className="text-xs font-semibold text-[#B5851F] tabular-nums">
                      {vid.seriesLabel} · {vid.date}
                    </p>
                    <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B] leading-snug">
                      {vid.title}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{vid.summary}</p>
                  </div>
                </div>

                <div className="px-5 pb-5 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      onPlayMedia({
                        title: vid.title,
                        ytId: vid.ytId,
                        ytUrl: vid.ytUrl,
                        articleUrl: vid.articleUrl,
                        subtitle: `${vid.seriesLabel} · ${vid.date}`,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#07142B] px-3.5 py-2 min-h-[40px] text-xs font-semibold text-white hover:bg-[#142F5C]"
                  >
                    <Play className="w-3.5 h-3.5 fill-current text-[#D4AF37]" />
                    <span>Play</span>
                  </button>
                  <a
                    href={vid.articleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 min-h-[40px] text-xs font-semibold text-[#07142B]"
                  >
                    <span>Article</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Shorts Archive View */}
      {subTab === 'shorts' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5">
            <p className="text-xs sm:text-sm text-slate-600">
              Dedicated vertical Shorts archive from @MinistryofEpochs — each Short pairs directly with a companion article.
            </p>
            <a
              href={BRAND_LINKS.youtubeShorts}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#07142B] px-3.5 py-2 min-h-[38px] text-xs font-semibold text-[#E7C86E]"
            >
              <span>Open YouTube Shorts</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {liveShorts.map((item) => (
              <div
                key={item.id}
                className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs flex flex-col justify-between"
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
                        subtitle: 'YouTube Short · Companion Article',
                        isShort: true,
                      })
                    }
                    className="block w-full text-left"
                  >
                    <MediaThumbnail
                      ytId={item.ytId}
                      title={item.shortTitle}
                      aspect="9/16"
                      categoryLabel={item.categories[0]}
                    />
                  </button>
                  <div className="p-4 space-y-1.5">
                    <p className="text-[11px] font-semibold text-[#B5851F] tabular-nums">
                      {item.date} · {item.categories.slice(0, 2).join(' · ')}
                    </p>
                    <h2 className="font-serif-editorial text-xl font-bold text-[#07142B] leading-snug">
                      {item.shortTitle}
                    </h2>
                    <p className="text-xs text-slate-600 line-clamp-2">{item.excerpt}</p>
                  </div>
                </div>
                <div className="px-4 pb-4 flex items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() =>
                      onPlayMedia({
                        title: item.shortTitle,
                        ytId: item.ytId,
                        ytUrl: item.ytUrl,
                        articleUrl: item.url,
                        subtitle: 'YouTube Short · Companion Article',
                        isShort: true,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#07142B] px-3 py-2 min-h-[38px] text-xs font-semibold text-white hover:bg-[#142F5C]"
                  >
                    <Play className="w-3.5 h-3.5 fill-current text-[#D4AF37]" />
                    <span>Watch Short</span>
                  </button>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 min-h-[38px] text-xs font-semibold text-[#07142B]"
                  >
                    <span>Notes</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Research Desk Reference Links & Free Storyboard Mode */}
      {subTab === 'desk' && (
        <div className="space-y-5">
          {onOpenStoryboardInAI && (
            <div className="rounded-2xl border border-[#D4AF37]/40 bg-[#07142B] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#E7C86E] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Free Documentary Pre-Production</span>
                </p>
                <h2 className="font-serif-editorial text-2xl font-bold">
                  Storyboard & Script Planner (Free Tier)
                </h2>
                <p className="text-xs sm:text-sm text-slate-300">
                  Draft scene-by-scene scripts, map shot cues, and verified fact lists in Epochs AI using free Gemini text models.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenStoryboardInAI}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2.5 min-h-[44px] text-xs font-bold text-[#07142B] shrink-0 hover:bg-[#E7C86E]"
              >
                <Clapperboard className="w-4 h-4" />
                <span>Open Storyboard Studio</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {RESEARCH_REFERENCES.map((group) => (
              <div
                key={group.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
              >
                <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
                  {group.title}
                </h2>
                <ul className="divide-y divide-slate-100">
                  {group.links.map((link) => (
                    <li key={link.url}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between py-2.5 text-sm font-medium text-[#142F5C] hover:text-[#B5851F]"
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-600">
              Explore the complete external WordPress archive and Research Desk directly on ministryofepochs.wordpress.com.
            </p>
            <a
              href={BRAND_LINKS.wordpressResearch}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#07142B] px-4 py-2.5 min-h-[44px] text-xs font-semibold text-white"
            >
              <span>Open Research Desk</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
