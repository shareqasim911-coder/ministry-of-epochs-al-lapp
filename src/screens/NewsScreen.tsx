import React, { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Globe, Newspaper, RefreshCw, Search } from 'lucide-react';
import { CountryRecord, NewsArticleItem } from '../types/platform';

interface NewsScreenProps {
  countries: CountryRecord[];
  initialCountryFilter?: string;
}

const NEWS_TOPICS = [
  { id: 'all', label: 'All Topics' },
  { id: 'geopolitics', label: 'Geopolitics' },
  { id: 'economy', label: 'Economy & Trade' },
  { id: 'science', label: 'Science & Tech' },
  { id: 'environment', label: 'Environment & Climate' },
  { id: 'organizations', label: 'International Organizations' },
];

function formatSeenDate(raw: string): string {
  if (!raw || raw.length < 8) return 'Recent';
  const y = raw.slice(0, 4);
  const m = raw.slice(4, 6);
  const d = raw.slice(6, 8);
  return `${y}-${m}-${d}`;
}

export const NewsScreen: React.FC<NewsScreenProps> = ({
  countries,
  initialCountryFilter = '',
}) => {
  const [topic, setTopic] = useState('all');
  const [countryName, setCountryName] = useState(initialCountryFilter);
  const [searchText, setSearchText] = useState('');
  const [articles, setArticles] = useState<NewsArticleItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);

  useEffect(() => {
    if (initialCountryFilter) {
      setCountryName(initialCountryFilter);
    }
  }, [initialCountryFilter]);

  const loadNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set('topic', topic);
      if (countryName.trim()) params.set('country', countryName.trim());
      if (searchText.trim()) params.set('q', searchText.trim());

      const res = await fetch(`/api/news?${params.toString()}`);
      const json = (await res.json()) as {
        articles?: NewsArticleItem[];
        fetchedAt?: string;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(json.error || 'Unable to load live international news.');
      }
      setArticles(json.articles || []);
      setFetchedAt(json.fetchedAt || null);
    } catch (err: unknown) {
      setArticles([]);
      setError(
        err instanceof Error
          ? err.message
          : 'Live news provider is temporarily unavailable.'
      );
    } finally {
      setLoading(false);
    }
  }, [topic, countryName, searchText]);

  useEffect(() => {
    void loadNews();
  }, [topic, countryName]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#B5851F]">World in Focus</p>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#07142B]">
            International Dispatches & Global Events
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Real-time international reporting indexed via the open GDELT Project Doc 2.0 API. Headlines, publishers, and dates come directly from live news sources.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            void loadNews();
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 min-h-[44px] text-xs font-semibold text-[#07142B] hover:border-[#07142B] self-start"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh Feed</span>
        </button>
      </section>

      {/* Search & Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void loadNews();
          }}
          className="grid grid-cols-1 md:grid-cols-12 gap-3"
        >
          <div className="md:col-span-5 relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search topic, summit, treaty, strait..."
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-sm text-[#07142B] focus:border-[#07142B] focus:outline-none"
            />
          </div>

          <div className="md:col-span-5">
            <select
              value={countryName}
              onChange={(e) => setCountryName(e.target.value)}
              aria-label="Filter news by country"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#07142B] focus:border-[#07142B] focus:outline-none"
            >
              <option value="">All Countries / Global</option>
              {countries.map((c) => (
                <option key={c.cca3} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="md:col-span-2 rounded-xl bg-[#07142B] px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white hover:bg-[#142F5C]"
          >
            Search News
          </button>
        </form>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {NEWS_TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTopic(t.id)}
              className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                topic === t.id
                  ? 'bg-[#07142B] text-[#E7C86E]'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      {/* Error / Loading / Articles */}
      {error ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 space-y-2">
          <p className="font-semibold text-amber-950">Live News Temporarily Unavailable</p>
          <p className="text-sm text-amber-900">{error}</p>
          <p className="text-xs text-amber-800">
            Ministry of Epochs never fabricates news headlines. Please retry in a moment or switch topic filters.
          </p>
        </div>
      ) : loading ? (
        <p className="text-sm text-slate-500 py-8 text-center">
          Querying live international articles via GDELT...
        </p>
      ) : articles.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-2">
          <Newspaper className="w-8 h-8 text-slate-400 mx-auto" aria-hidden="true" />
          <p className="font-serif-editorial text-2xl font-bold text-[#07142B]">
            No Matching Dispatches Found
          </p>
          <p className="text-sm text-slate-600">
            Try clearing the country filter or broadening your search terms.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Showing {articles.length} verified live articles</span>
            {fetchedAt && <span>Source: GDELT Project Doc 2.0</span>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {articles.map((art, idx) => (
              <a
                key={`${art.url}-${idx}`}
                href={art.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-[#C99A2E] transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#142F5C] truncate">{art.domain}</span>
                    <span className="tabular-nums shrink-0">{formatSeenDate(art.seendate)}</span>
                  </div>
                  <h2 className="font-serif-editorial text-xl font-bold text-[#07142B] group-hover:text-[#142F5C] leading-snug">
                    {art.title}
                  </h2>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
                  <span className="inline-flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-[#C99A2E]" aria-hidden="true" />
                    <span>{art.sourcecountry}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#07142B] group-hover:text-[#B5851F]">
                    <span>Read Original</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
