import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Clock,
  Film,
  Globe,
  Loader2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { CountryRecord, HistoricalEvent } from '../types/platform';
import { HISTORICAL_EVENTS } from '../data/historyTimeline';
import { CATALOG_ARTICLES, FEATURED_VIDEOS, SHORTS_CATALOG } from '../data/catalog';
import { AppScreen } from './AppNavigation';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  countries: CountryRecord[];
  onSelectCountry: (country: CountryRecord) => void;
  onSelectEvent: (event: HistoricalEvent) => void;
  onNavigate: (screen: AppScreen) => void;
  onAskAIWithTopic: (topic: string) => void;
}

interface SemanticMatchItem {
  id: string;
  title: string;
  subtitle: string;
  kind: 'country' | 'event' | 'article' | 'video';
  score: number;
}

const EXAMPLE_QUERIES = [
  'Countries with the largest populations',
  'Events that led to the Cold War',
  'Countries that became independent after 1945',
  'Articles about African borders',
];

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  onClose,
  countries,
  onSelectCountry,
  onSelectEvent,
  onNavigate,
  onAskAIWithTopic,
}) => {
  const [queryText, setQueryText] = useState('');
  const [semanticMatches, setSemanticMatches] = useState<SemanticMatchItem[]>([]);
  const [semanticLoading, setSemanticLoading] = useState(false);
  const [semanticError, setSemanticError] = useState<string | null>(null);

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) {
      return {
        countries: countries.slice(0, 4),
        events: HISTORICAL_EVENTS.slice(0, 3),
        articles: CATALOG_ARTICLES.slice(0, 3),
        videos: FEATURED_VIDEOS.slice(0, 2),
      };
    }

    return {
      countries: countries
        .filter(
          (c) =>
            c.cca3 !== 'ISR' &&
            c.ccn3 !== '376' &&
            (c.name.toLowerCase().includes(q) ||
              c.officialName.toLowerCase().includes(q) ||
              c.capital.some((cap) => cap.toLowerCase().includes(q)) ||
              c.region.toLowerCase().includes(q) ||
              c.subregion.toLowerCase().includes(q))
        )
        .slice(0, 6),
      events: HISTORICAL_EVENTS.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.era.toLowerCase().includes(q) ||
          e.region.toLowerCase().includes(q) ||
          e.summary.toLowerCase().includes(q)
      ).slice(0, 5),
      articles: [...CATALOG_ARTICLES, ...SHORTS_CATALOG]
        .filter(
          (a) =>
            a.title.toLowerCase().includes(q) ||
            a.excerpt.toLowerCase().includes(q) ||
            a.categories.some((cat) => cat.toLowerCase().includes(q))
        )
        .slice(0, 5),
      videos: FEATURED_VIDEOS.filter(
        (v) =>
          v.title.toLowerCase().includes(q) ||
          v.summary.toLowerCase().includes(q)
      ).slice(0, 3),
    };
  }, [countries, queryText]);

  const runSemanticSearch = async (overrideQuery?: string) => {
    const clean = (overrideQuery ?? queryText).trim();
    if (clean.length < 3 || semanticLoading) return;

    setSemanticLoading(true);
    setSemanticError(null);
    try {
      const candidateDocs = [
        ...HISTORICAL_EVENTS.slice(0, 35).map((e) => ({
          id: e.id,
          title: e.title,
          subtitle: `${e.yearLabel} · ${e.era} · ${e.region}`,
          kind: 'event',
          text: `${e.title}. ${e.era} (${e.yearLabel}) in ${e.region}. ${e.summary}`,
        })),
        ...CATALOG_ARTICLES.slice(0, 35).map((a) => ({
          id: String(a.id),
          title: a.shortTitle,
          subtitle: `${a.date} · ${a.categories.join(', ')}`,
          kind: 'article',
          text: `${a.title}. Categories: ${a.categories.join(', ')}. ${a.excerpt}`,
        })),
        ...FEATURED_VIDEOS.map((v) => ({
          id: v.id,
          title: v.title,
          subtitle: `Documentary · ${v.seriesLabel}`,
          kind: 'video',
          text: `${v.title}. ${v.summary}`,
        })),
        ...countries.slice(0, 40).map((c) => ({
          id: c.cca3,
          title: c.name,
          subtitle: `${c.region}${c.capital[0] ? ` · Capital: ${c.capital[0]}` : ''}${
            c.population ? ` · Pop: ${c.population.toLocaleString()}` : ''
          }`,
          kind: 'country',
          text: `Country ${c.name} (${c.officialName}) in ${c.region}, ${c.subregion}. Capital ${
            c.capital[0] || 'unspecified'
          }. Population ${c.population ?? 'unknown'}, Area ${c.area ?? 'unknown'} km2.`,
        })),
      ];

      const res = await fetch('/api/semantic-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: clean, documents: candidateDocs }),
      });
      const json = (await res.json()) as { results?: SemanticMatchItem[]; error?: string };
      if (!res.ok) {
        throw new Error(json.error || 'Semantic search temporarily unavailable.');
      }
      setSemanticMatches(json.results || []);
    } catch (err: unknown) {
      setSemanticError(
        err instanceof Error
          ? err.message
          : 'Free-tier embedding search unavailable right now — local instant results shown above.'
      );
    } finally {
      setSemanticLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/65 p-4 pt-12 sm:pt-20 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Global platform search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white text-[#0A1628] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
          <Search className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
          <input
            type="search"
            autoFocus
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && queryText.trim().length >= 3) {
                void runSemanticSearch();
              }
            }}
            placeholder="Search countries, Cold War events, borders, videos, or natural language..."
            className="w-full min-h-[40px] text-sm text-[#0A1628] placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            disabled={semanticLoading || queryText.trim().length < 3}
            onClick={() => {
              void runSemanticSearch();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#07142B] px-3 py-2 min-h-[38px] text-xs font-semibold text-[#E7C86E] hover:bg-[#142F5C] disabled:opacity-40 shrink-0"
            title="Run free-tier Gemini Semantic Match (gemini-embedding-2)"
          >
            {semanticLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Semantic Match</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close global search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-4 space-y-5">
          {/* Natural Language Suggestions */}
          {!queryText.trim() && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Try Natural-Language Queries
              </p>
              <div className="flex flex-wrap gap-1.5">
                {EXAMPLE_QUERIES.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => {
                      setQueryText(ex);
                      void runSemanticSearch(ex);
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-[#142F5C] hover:border-[#C99A2E]"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Semantic Match Results (gemini-embedding-2) */}
          {(semanticMatches.length > 0 || semanticError) && (
            <div className="space-y-2 rounded-xl border border-[#C99A2E]/35 bg-[#FFFBEB]/60 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#926B13] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Semantic Embedding Matches (gemini-embedding-2)</span>
              </p>
              {semanticError ? (
                <p className="text-xs text-amber-900">{semanticError}</p>
              ) : (
                <div className="space-y-1.5">
                  {semanticMatches.slice(0, 6).map((m) => (
                    <button
                      key={`${m.kind}-${m.id}`}
                      type="button"
                      onClick={() => {
                        if (m.kind === 'country') {
                          const c = countries.find((x) => x.cca3 === m.id);
                          if (c) {
                            onSelectCountry(c);
                            onNavigate('atlas');
                          }
                        } else if (m.kind === 'event') {
                          const ev = HISTORICAL_EVENTS.find((x) => x.id === m.id);
                          if (ev) {
                            onSelectEvent(ev);
                            onNavigate('timeline');
                          }
                        } else if (m.kind === 'video' || m.kind === 'article') {
                          onNavigate('library');
                        }
                        onClose();
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left hover:border-[#C99A2E]"
                    >
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-[#07142B] truncate">
                          {m.title}
                        </span>
                        <span className="block text-[11px] text-slate-500 truncate">{m.subtitle}</span>
                      </span>
                      <span className="text-[11px] font-semibold text-[#B5851F] tabular-nums shrink-0">
                        {Math.round(m.score * 100)}% match
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Countries */}
          {results.countries.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#C99A2E]" aria-hidden="true" />
                <span>Countries</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {results.countries.map((c) => (
                  <button
                    key={c.cca3}
                    type="button"
                    onClick={() => {
                      onSelectCountry(c);
                      onNavigate('atlas');
                      onClose();
                    }}
                    className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 min-h-[44px] text-left hover:border-[#C99A2E] hover:bg-white transition-colors"
                  >
                    <img
                      src={c.flagPng}
                      alt={c.flagAlt}
                      className="h-4 w-6 rounded-xs object-cover border border-slate-200 shrink-0"
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-[#07142B] truncate">
                        {c.name}
                      </span>
                      <span className="block text-[11px] text-slate-500 truncate">
                        {c.capital[0] || c.region}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Timeline Events */}
          {results.events.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#C99A2E]" aria-hidden="true" />
                <span>Historical Timeline</span>
              </p>
              <div className="space-y-1.5">
                {results.events.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => {
                      onSelectEvent(ev);
                      onNavigate('timeline');
                      onClose();
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-2.5 min-h-[44px] text-left hover:border-[#C99A2E] hover:bg-slate-50 transition-colors"
                  >
                    <span className="text-sm font-medium text-[#07142B] truncate">{ev.title}</span>
                    <span className="text-xs text-slate-500 tabular-nums shrink-0">{ev.yearLabel}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Articles & Shorts */}
          {(results.articles.length > 0 || results.videos.length > 0) && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#C99A2E]" aria-hidden="true" />
                <span>Articles, Videos & Shorts</span>
              </p>
              <div className="space-y-1.5">
                {results.videos.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      onNavigate('library');
                      onClose();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2.5 min-h-[44px] text-left hover:border-[#C99A2E] hover:bg-slate-50"
                  >
                    <Film className="w-4 h-4 text-[#9E2A2B] shrink-0" aria-hidden="true" />
                    <span className="text-sm font-medium text-[#07142B] truncate">{v.title}</span>
                  </button>
                ))}
                {results.articles.map((art) => (
                  <a
                    key={art.id}
                    href={art.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-2.5 min-h-[44px] text-left hover:border-[#C99A2E] hover:bg-slate-50"
                  >
                    <span className="text-sm font-medium text-[#07142B] truncate">{art.shortTitle}</span>
                    <span className="text-[11px] text-slate-500 shrink-0">{art.categories[0]}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Ask Epochs AI Fallback */}
          {queryText.trim().length > 2 && (
            <button
              type="button"
              onClick={() => {
                onAskAIWithTopic(queryText.trim());
                setQueryText('');
                onClose();
              }}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#C99A2E] bg-[#FFFBEB] px-4 py-3 min-h-[48px] text-left hover:bg-[#FEF3C7] transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-[#B5851F]" aria-hidden="true" />
                <span className="text-sm font-semibold text-[#07142B]">
                  Ask Epochs AI about “{queryText.trim()}”
                </span>
              </span>
              <span className="text-xs font-medium text-[#142F5C]">Open Adviser</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
