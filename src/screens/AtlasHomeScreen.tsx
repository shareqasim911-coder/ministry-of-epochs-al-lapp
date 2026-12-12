import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clapperboard,
  Compass,
  ExternalLink,
  Film,
  Gamepad2,
  Globe,
  Globe2,
  HelpCircle,
  Languages,
  Link2,
  MapPin,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  BRAND_INFO,
  BRAND_LINKS,
  CATALOG_ARTICLES,
  FEATURED_VIDEOS,
  SHORTS_CATALOG,
} from '../data/catalog';
import {
  DAILY_DISCOVERIES,
  GEOGRAPHY_MYSTERIES,
  GLOBAL_CONNECTIONS,
  getDayOfYearIndex,
} from '../data/dailyDiscovery';
import { HISTORICAL_EVENTS } from '../data/historyTimeline';
import { CountryRecord, MapTheme } from '../types/platform';
import { WorldAtlasMap } from '../components/WorldAtlasMap';
import { CountryProfilePanel } from '../components/CountryProfilePanel';
import { AppScreen } from '../components/AppNavigation';
import { ActiveMediaPreview } from '../components/VideoPlayerModal';
import { MediaThumbnail } from '../components/MediaThumbnail';

interface AtlasHomeScreenProps {
  countries: CountryRecord[];
  countriesLoading: boolean;
  countriesError: string | null;
  selectedCountry: CountryRecord | null;
  onSelectCountry: (country: CountryRecord) => void;
  favoriteCodes: Set<string>;
  onToggleFavorite: (country: CountryRecord) => void;
  mapTheme: MapTheme;
  onChangeMapTheme: (theme: MapTheme) => void;
  activeContinent: string;
  onChangeContinent: (continent: string) => void;
  onNavigate: (screen: AppScreen) => void;
  onOpenLibraryTab: (tab: 'articles' | 'videos' | 'shorts' | 'desk') => void;
  onPlayMedia: (media: ActiveMediaPreview) => void;
  onCompareCountry: (country: CountryRecord) => void;
  onAskAIWithCountry: (country: CountryRecord) => void;
  onViewCountryNews: (country: CountryRecord) => void;
}

const CONTINENT_CARDS = [
  { id: 'Africa', subtitle: 'Sahara, Nile & Post-Colonial Borders' },
  { id: 'Asia', subtitle: 'Silk Road, Straits & Civilizations' },
  { id: 'Europe', subtitle: 'Enclaves, Treaties & Maritime Powers' },
  { id: 'North America', subtitle: 'Canals, Republics & Federations' },
  { id: 'South America', subtitle: 'Andes, Amazon & Tordesillas Legacy' },
  { id: 'Oceania', subtitle: 'Island Archipelagos & Pacific Routes' },
];

export const AtlasHomeScreen: React.FC<AtlasHomeScreenProps> = ({
  countries,
  countriesLoading,
  countriesError,
  selectedCountry,
  onSelectCountry,
  favoriteCodes,
  onToggleFavorite,
  mapTheme,
  onChangeMapTheme,
  activeContinent,
  onChangeContinent,
  onNavigate,
  onOpenLibraryTab,
  onPlayMedia,
  onCompareCountry,
  onAskAIWithCountry,
  onViewCountryNews,
}) => {
  const [mysteryRevealed, setMysteryRevealed] = useState(false);

  const dailyDiscovery = DAILY_DISCOVERIES[getDayOfYearIndex(DAILY_DISCOVERIES.length)];
  const dailyMystery = GEOGRAPHY_MYSTERIES[getDayOfYearIndex(GEOGRAPHY_MYSTERIES.length)];
  const countryOfTheDay = useMemo(() => {
    const curatedPool = ['EGY', 'JPN', 'PER', 'MAR', 'IND', 'NOR', 'OMN', 'PAK', 'PSE', 'GRC', 'BRA', 'NZL'];
    const code = curatedPool[getDayOfYearIndex(curatedPool.length)];
    return countries.find((c) => c.cca3 === code) || countries[0] || null;
  }, [countries]);

  const thisDayEvent = useMemo(() => {
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const exact = HISTORICAL_EVENTS.find((e) => e.monthDay === `${mm}-${dd}`);
    return exact || HISTORICAL_EVENTS[getDayOfYearIndex(HISTORICAL_EVENTS.length)];
  }, []);

  const spotlightShorts = useMemo(() => SHORTS_CATALOG.slice(0, 4), []);

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* Editorial Hero Banner (Midnight Navy & Gold) */}
      <section className="rounded-3xl bg-[#07142B] text-white p-6 sm:p-9 lg:p-10 shadow-lg border border-[#D4AF37]/30">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-xs font-semibold text-[#E7C86E] tracking-wide">
              {BRAND_INFO.pillars.join(' · ')}
            </p>
            <h1 className="font-serif-editorial text-3xl sm:text-5xl lg:text-[54px] font-bold leading-[1.06] text-balance">
              {BRAND_INFO.tagline}
            </h1>
            <p className="max-w-2xl text-sm sm:text-base text-slate-200 leading-relaxed">
              {BRAND_INFO.welcomeLead} Explore the interactive World Atlas, spin the 3D Armillary Globe, test yourself in the World Challenge, or read live dispatches & companion articles.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href="#world-atlas-section"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-2.5 min-h-[44px] text-sm font-semibold text-[#07142B] hover:bg-[#E7C86E] transition-colors"
              >
                <Globe className="w-4 h-4" aria-hidden="true" />
                <span>Explore World Atlas</span>
              </a>

              <button
                type="button"
                onClick={() => onNavigate('globe')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/45 bg-[#142F5C] px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#E7C86E] hover:border-[#D4AF37] transition-colors"
              >
                <Globe2 className="w-4 h-4" aria-hidden="true" />
                <span>3D Globe</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('game')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-[#142F5C] px-4 py-2.5 min-h-[44px] text-sm font-medium text-white hover:border-[#D4AF37] transition-colors"
              >
                <Gamepad2 className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>World Challenge</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('ai')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 min-h-[44px] text-sm font-medium text-white hover:border-[#D4AF37] transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>Ask Epochs AI</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('maps')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 min-h-[44px] text-sm font-medium text-slate-200 hover:text-white hover:border-white/40 transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>Google Maps View</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-center lg:items-end justify-center">
            <div className="rounded-full p-2 border border-[#D4AF37]/45 bg-[#040B1A] shadow-xl">
              <img
                src={BRAND_INFO.logoSrc}
                alt="Ministry of Epochs Official Emblem"
                className="h-28 w-28 sm:h-36 sm:w-36 rounded-full object-cover"
              />
            </div>
            <p className="mt-3 text-[11px] text-slate-400">
              {countries.length > 0 ? `${countries.length} countries indexed` : 'Interactive World Atlas'} · Live Data & Archives
            </p>
          </div>
        </div>
      </section>

      {/* Main Feature: Interactive World Atlas + Country Information Panel */}
      <section id="world-atlas-section" aria-labelledby="atlas-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#B5851F]">Interactive Cartographic Atlas</p>
            <h2
              id="atlas-heading"
              className="font-serif-editorial text-2xl sm:text-4xl font-bold text-[#07142B]"
            >
              World Map & Country Explorer
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {countryOfTheDay && (
              <button
                type="button"
                onClick={() => onSelectCountry(countryOfTheDay)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 min-h-[44px] text-xs font-semibold text-[#07142B] hover:border-[#C99A2E] shadow-xs"
              >
                <Compass className="w-4 h-4 text-[#C99A2E]" aria-hidden="true" />
                <span>Country of the Day: {countryOfTheDay.name}</span>
              </button>
            )}
          </div>
        </div>

        {countriesError && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {countriesError}
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-7">
            <WorldAtlasMap
              countries={countries}
              selectedCountry={selectedCountry}
              onSelectCountry={onSelectCountry}
              theme={mapTheme}
              onChangeTheme={onChangeMapTheme}
              activeContinent={activeContinent}
              onChangeContinent={onChangeContinent}
              onSwitchToGoogleMaps={() => onNavigate('maps')}
            />
            {countriesLoading && (
              <p className="mt-2 text-xs text-slate-500">
                Loading verified global country directory...
              </p>
            )}
          </div>

          <div className="xl:col-span-5">
            <CountryProfilePanel
              country={selectedCountry || countryOfTheDay}
              allCountries={countries}
              isFavorite={Boolean(
                (selectedCountry || countryOfTheDay) &&
                  favoriteCodes.has((selectedCountry || countryOfTheDay)!.cca3)
              )}
              onToggleFavorite={onToggleFavorite}
              onSelectBorderCountry={onSelectCountry}
              onCompareCountry={onCompareCountry}
              onAskAI={onAskAIWithCountry}
              onViewCountryNews={onViewCountryNews}
            />
          </div>
        </div>
      </section>

      {/* Explore by Continent + Interactive Labs */}
      <section aria-labelledby="continents-heading" className="space-y-4">
        <div className="flex items-end justify-between border-b border-slate-200 pb-3">
          <div>
            <p className="text-xs font-semibold text-[#B5851F]">Regional Focus & Studios</p>
            <h2
              id="continents-heading"
              className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#07142B]"
            >
              Explore by Continent & Interactive Labs
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {CONTINENT_CARDS.map((cont) => {
            const active = activeContinent === cont.id;
            return (
              <button
                key={cont.id}
                type="button"
                onClick={() => {
                  onChangeContinent(cont.id);
                  document.getElementById('world-atlas-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`text-left rounded-2xl border p-3.5 min-h-[86px] flex flex-col justify-between transition-colors ${
                  active
                    ? 'border-[#D4AF37] bg-[#07142B] text-white'
                    : 'border-slate-200 bg-white hover:border-[#C99A2E]'
                }`}
              >
                <p className={`text-sm font-bold ${active ? 'text-[#E7C86E]' : 'text-[#07142B]'}`}>
                  {cont.id}
                </p>
                <p className={`text-[11px] leading-snug ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                  {cont.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          <button
            type="button"
            onClick={() => onNavigate('globe')}
            className="text-left rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-[#D4AF37] transition-colors flex items-start gap-3.5"
          >
            <Globe2 className="w-6 h-6 text-[#C99A2E] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-serif-editorial text-xl font-bold text-[#07142B]">
                3D Historical Globe & Routes
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Spin the armillary globe and trace the Silk Road, Spice Route, Nile Axis, and Trans-Saharan corridors.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('game')}
            className="text-left rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-[#D4AF37] transition-colors flex items-start gap-3.5"
          >
            <Gamepad2 className="w-6 h-6 text-[#C99A2E] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-serif-editorial text-xl font-bold text-[#07142B]">
                World Knowledge Challenge
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Play Flags, Capitals, Chronology Duel, Atlas Pinpoint, or the Daily Global Gauntlet.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('voice')}
            className="text-left rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-[#D4AF37] transition-colors flex items-start gap-3.5"
          >
            <Languages className="w-6 h-6 text-[#C99A2E] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-serif-editorial text-xl font-bold text-[#07142B]">
                Live Translator & Audio Studio
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Real-time speech translation across 70+ languages and instant audio transcription.
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Daily World Discovery ("Discover Something New") */}
      <section aria-labelledby="daily-discovery-heading" className="space-y-4">
        <div className="flex items-end justify-between border-b border-slate-200 pb-3">
          <div>
            <p className="text-xs font-semibold text-[#B5851F]">Daily World Discovery</p>
            <h2
              id="daily-discovery-heading"
              className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#07142B]"
            >
              Discover Something New Today
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('timeline')}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#142F5C] hover:text-[#B5851F] min-h-[44px]"
          >
            <span>Timeline & Quizzes</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Daily Oddity */}
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#9E2A2B]">
                {dailyDiscovery.category} · Daily Fact
              </p>
              <h3 className="font-serif-editorial text-2xl font-bold text-[#07142B] leading-snug">
                {dailyDiscovery.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{dailyDiscovery.fact}</p>
              <p className="text-xs text-slate-500 leading-relaxed pt-1">
                {dailyDiscovery.whyItMatters}
              </p>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
              <a
                href={dailyDiscovery.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-500 hover:text-[#07142B] underline"
              >
                {dailyDiscovery.sourceLabel}
              </a>
              <button
                type="button"
                onClick={() => {
                  const target = countries.find((c) => c.cca3 === dailyDiscovery.relatedCountryCode);
                  if (target) {
                    onSelectCountry(target);
                    document.getElementById('world-atlas-section')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="font-semibold text-[#142F5C] hover:text-[#B5851F]"
              >
                Inspect Map →
              </button>
            </div>
          </article>

          {/* Card 2: This Day in History */}
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#B5851F] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>This Day in History · {thisDayEvent.yearLabel}</span>
              </p>
              <h3 className="font-serif-editorial text-2xl font-bold text-[#07142B] leading-snug">
                {thisDayEvent.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{thisDayEvent.summary}</p>
              <p className="text-xs text-slate-500">{thisDayEvent.era} · {thisDayEvent.region}</p>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
              <span className="text-slate-500">{thisDayEvent.sources[0]?.label}</span>
              <button
                type="button"
                onClick={() => onNavigate('timeline')}
                className="font-semibold text-[#142F5C] hover:text-[#B5851F]"
              >
                Open Timeline →
              </button>
            </div>
          </article>

          {/* Card 3: Geography Mystery */}
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#142F5C] flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-[#C99A2E]" aria-hidden="true" />
                <span>Geography Mystery</span>
              </p>
              <h3 className="font-serif-editorial text-2xl font-bold text-[#07142B] leading-snug">
                {dailyMystery.title}
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-600 leading-relaxed">
                {dailyMystery.clues.map((clue) => (
                  <li key={clue}>{clue}</li>
                ))}
              </ul>
              {mysteryRevealed && (
                <div className="rounded-xl border border-[#C99A2E]/40 bg-[#FFFBEB] p-3 text-xs text-[#07142B] space-y-1">
                  <p className="font-bold">Answer: {dailyMystery.answerCountryName}</p>
                  <p className="text-slate-700">{dailyMystery.explanation}</p>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
              <button
                type="button"
                onClick={() => setMysteryRevealed((v) => !v)}
                className="rounded-lg bg-[#07142B] px-3 py-2 min-h-[36px] font-semibold text-white hover:bg-[#142F5C]"
              >
                {mysteryRevealed ? 'Hide Answer' : 'Reveal Answer'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const match = countries.find((c) => c.cca3 === dailyMystery.answerCountryCode);
                  if (match) {
                    onSelectCountry(match);
                    document.getElementById('world-atlas-section')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="font-semibold text-[#142F5C] hover:text-[#B5851F]"
              >
                Show on Atlas →
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* Featured Documentaries (All 3 Original Channel Episodes Preserved) */}
      <section aria-labelledby="featured-videos-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <p className="text-xs font-semibold text-[#9E2A2B] flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Official YouTube Documentaries · @MinistryofEpochs</span>
            </p>
            <h2
              id="featured-videos-heading"
              className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#07142B]"
            >
              Featured Episodes & Companion Research
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenLibraryTab('videos')}
              className="text-xs sm:text-sm font-semibold text-[#142F5C] hover:text-[#B5851F]"
            >
              All Documentaries →
            </button>
            <a
              href={BRAND_LINKS.youtubeVideos}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#B5851F] hover:underline"
            >
              <span>YouTube Channel</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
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
                  aria-label={`Play ${vid.title}`}
                >
                  <MediaThumbnail
                    ytId={vid.ytId}
                    title={vid.title}
                    categoryLabel={vid.seriesLabel}
                  />
                </button>
                <div className="p-5 space-y-2">
                  <p className="text-xs font-semibold text-[#B5851F] tabular-nums">
                    {vid.seriesLabel} · {vid.date}
                  </p>
                  <h3 className="font-serif-editorial text-2xl font-bold text-[#07142B] leading-snug">
                    {vid.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {vid.summary}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 flex flex-wrap items-center gap-2">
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
                  <Play className="w-3.5 h-3.5 fill-current text-[#D4AF37]" aria-hidden="true" />
                  <span>Watch</span>
                </button>
                <a
                  href={vid.articleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 min-h-[40px] text-xs font-semibold text-[#07142B] hover:border-[#C99A2E]"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#C99A2E]" aria-hidden="true" />
                  <span>Article</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Dedicated YouTube Shorts Spotlight + Global Connections */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* YouTube Shorts Spotlight */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <p className="text-xs font-semibold text-[#9E2A2B] flex items-center gap-1.5">
                <Clapperboard className="w-3.5 h-3.5" aria-hidden="true" />
                <span>YouTube Shorts Spotlight</span>
              </p>
              <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
                60-Second Geography & Border Stories
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenLibraryTab('shorts')}
              className="text-xs font-semibold text-[#142F5C] hover:text-[#B5851F]"
            >
              Browse All {SHORTS_CATALOG.length} Shorts →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {spotlightShorts.map((short) => (
              <div
                key={short.id}
                className="group rounded-xl border border-slate-200 bg-slate-50 overflow-hidden flex flex-col justify-between"
              >
                <button
                  type="button"
                  onClick={() =>
                    onPlayMedia({
                      title: short.shortTitle,
                      ytId: short.ytId,
                      ytUrl: short.ytUrl,
                      articleUrl: short.url,
                      subtitle: 'YouTube Short · Companion Article',
                      isShort: true,
                    })
                  }
                  className="block w-full text-left"
                >
                  <MediaThumbnail
                    ytId={short.ytId}
                    title={short.shortTitle}
                    aspect="9/16"
                    categoryLabel={short.categories[0]}
                  />
                </button>
                <div className="p-2.5">
                  <p className="text-xs font-semibold text-[#07142B] line-clamp-2 leading-snug">
                    {short.shortTitle}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
            <span className="text-slate-500">
              Paired with {CATALOG_ARTICLES.length} companion WordPress articles across Borders, History & Geopolitics.
            </span>
            <button
              type="button"
              onClick={() => onOpenLibraryTab('articles')}
              className="inline-flex items-center gap-1 font-semibold text-[#142F5C] hover:text-[#B5851F]"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Browse Companion Blogs →</span>
            </button>
          </div>
        </div>

        {/* Global Connections */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <p className="text-xs font-semibold text-[#B5851F] flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Global Connections</span>
              </p>
              <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
                How Distant Places Shaped Each Other
              </h2>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {GLOBAL_CONNECTIONS.map((conn) => (
              <div key={conn.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-sm text-[#07142B]">{conn.title}</h3>
                  <span className="text-[11px] font-medium text-[#B5851F] shrink-0">
                    {conn.theme}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{conn.summary}</p>
                <p className="text-[11px] text-slate-400">Source: {conn.sourceLabel}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
