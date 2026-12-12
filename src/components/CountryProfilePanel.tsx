import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  GitCompare,
  Globe,
  Newspaper,
  Sparkles,
} from 'lucide-react';
import { CountryIndicatorSeries, CountryRecord } from '../types/platform';

interface CountryProfilePanelProps {
  country: CountryRecord | null;
  allCountries: CountryRecord[];
  isFavorite: boolean;
  onToggleFavorite: (country: CountryRecord) => void;
  onSelectBorderCountry: (country: CountryRecord) => void;
  onCompareCountry: (country: CountryRecord) => void;
  onAskAI: (country: CountryRecord) => void;
  onViewCountryNews: (country: CountryRecord) => void;
}

function formatNumber(n: number | null | undefined, digits = 0): string {
  if (n === null || n === undefined || Number.isNaN(n)) return 'Unavailable';
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: digits }).format(n);
}

function formatCurrencyUsd(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return 'Unavailable';
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  return `$${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n)}`;
}

export const CountryProfilePanel: React.FC<CountryProfilePanelProps> = ({
  country,
  allCountries,
  isFavorite,
  onToggleFavorite,
  onSelectBorderCountry,
  onCompareCountry,
  onAskAI,
  onViewCountryNews,
}) => {
  const [indicators, setIndicators] = useState<CountryIndicatorSeries[]>([]);
  const [loadingIndicators, setLoadingIndicators] = useState(false);
  const [indicatorError, setIndicatorError] = useState<string | null>(null);

  useEffect(() => {
    if (!country) return;
    let cancelled = false;
    setLoadingIndicators(true);
    setIndicatorError(null);

    fetch(`/api/worldbank/country/${encodeURIComponent(country.cca3)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('World Bank data unavailable');
        return (await res.json()) as { indicators: CountryIndicatorSeries[] };
      })
      .then((data) => {
        if (!cancelled) setIndicators(data.indicators || []);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setIndicators([]);
          setIndicatorError(err instanceof Error ? err.message : 'Indicators unavailable');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingIndicators(false);
      });

    return () => {
      cancelled = true;
    };
  }, [country?.cca3]);

  if (!country) {
    return (
      <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-center items-start space-y-3 min-h-[300px]">
        <Globe className="w-7 h-7 text-[#C99A2E]" aria-hidden="true" />
        <h3 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
          Select Any Country on the Atlas
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          Click a country boundary or use the search bar above to inspect verified geographic records, capital, languages, currency, borders, and World Bank development indicators with reporting years.
        </p>
      </aside>
    );
  }

  const neighborCountries = country.borders
    .map((code) => allCountries.find((c) => c.cca3 === code))
    .filter((c): c is CountryRecord => Boolean(c && c.cca3 !== 'ISR'));

  const byCode = new Map(indicators.map((i) => [i.indicator, i]));
  const gdp = byCode.get('NY.GDP.MKTP.CD');
  const gdpPerCapita = byCode.get('NY.GDP.PCAP.CD');
  const gdpGrowth = byCode.get('NY.GDP.MKTP.KD.ZG');
  const lifeExp = byCode.get('SP.DYN.LE00.IN');
  const wbPop = byCode.get('SP.POP.TOTL');
  const literacy = byCode.get('SE.ADT.LITR.ZS');
  const electricity = byCode.get('EG.ELC.ACCS.ZS');

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
      {/* Header with Flag & Save Action */}
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <img
            src={country.flagSvg || country.flagPng}
            alt={country.flagAlt}
            className="h-12 w-18 rounded-lg object-cover border border-slate-200 shadow-xs shrink-0"
          />
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#B5851F]">
              {country.continents[0] || country.region}
              {country.subregion ? ` · ${country.subregion}` : ''}
            </p>
            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#07142B] leading-tight">
              {country.name}
            </h2>
            {country.officialName !== country.name && (
              <p className="text-xs text-slate-500 mt-0.5 truncate">{country.officialName}</p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleFavorite(country)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 min-h-[44px] text-xs font-semibold shrink-0 transition-colors ${
            isFavorite
              ? 'border-[#C99A2E] bg-[#07142B] text-[#E7C86E]'
              : 'border-slate-200 bg-slate-50 text-[#07142B] hover:border-[#C99A2E]'
          }`}
        >
          {isFavorite ? (
            <>
              <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
              <span>Saved</span>
            </>
          ) : (
            <>
              <Bookmark className="w-4 h-4" aria-hidden="true" />
              <span>Save</span>
            </>
          )}
        </button>
      </div>

      {/* Verified Core Fact Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
        <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
          <p className="text-[11px] font-medium text-slate-500">Capital</p>
          <p className="font-semibold text-[#07142B] mt-0.5">
            {country.capital.length > 0 ? country.capital.join(', ') : 'Unavailable'}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
          <p className="text-[11px] font-medium text-slate-500">
            Population {wbPop?.latestYear ? `(${wbPop.latestYear})` : '(REST)'}
          </p>
          <p className="font-semibold text-[#07142B] tabular-nums mt-0.5">
            {formatNumber(wbPop?.latestValue ?? country.population)}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
          <p className="text-[11px] font-medium text-slate-500">Land Area</p>
          <p className="font-semibold text-[#07142B] tabular-nums mt-0.5">
            {country.area ? `${formatNumber(country.area)} km²` : 'Unavailable'}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
          <p className="text-[11px] font-medium text-slate-500">Density</p>
          <p className="font-semibold text-[#07142B] tabular-nums mt-0.5">
            {country.density ? `${formatNumber(country.density, 1)} / km²` : 'Unavailable'}
          </p>
        </div>
      </div>

      {/* Currencies, Languages, Timezones */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs border-y border-slate-200 py-3.5">
        <div>
          <p className="font-semibold text-slate-500 mb-1">Currencies</p>
          <p className="text-[#0A1628] leading-relaxed">
            {country.currencies.length > 0 ? country.currencies.join(', ') : 'Unavailable'}
          </p>
        </div>
        <div>
          <p className="font-semibold text-slate-500 mb-1">Languages</p>
          <p className="text-[#0A1628] leading-relaxed">
            {country.languages.length > 0 ? country.languages.join(', ') : 'Unavailable'}
          </p>
        </div>
        <div>
          <p className="font-semibold text-slate-500 mb-1">Time Zones</p>
          <p className="text-[#0A1628] leading-relaxed tabular-nums">
            {country.timezones.length > 0
              ? country.timezones.slice(0, 3).join(', ') +
                (country.timezones.length > 3 ? ` (+${country.timezones.length - 3} more)` : '')
              : 'Unavailable'}
          </p>
        </div>
      </div>

      {/* World Bank Verified Development Indicators */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#07142B]">
            Verified Economic & Human Indicators (World Bank)
          </p>
          <a
            href={`https://data.worldbank.org/country/${country.cca3}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#142F5C] hover:underline"
          >
            <span>Source</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>

        {loadingIndicators ? (
          <p className="text-xs text-slate-500 py-2">Loading World Bank reporting series...</p>
        ) : indicatorError ? (
          <p className="text-xs text-amber-800 bg-amber-50 rounded-xl px-3 py-2 border border-amber-200">
            {indicatorError}. Official World Bank figures could not be retrieved right now.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-xl border border-slate-200 p-2.5">
              <p className="text-slate-500">
                GDP {gdp?.latestYear ? `(${gdp.latestYear})` : ''}
              </p>
              <p className="font-semibold text-[#07142B] text-sm tabular-nums mt-0.5">
                {formatCurrencyUsd(gdp?.latestValue)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-2.5">
              <p className="text-slate-500">
                GDP / Capita {gdpPerCapita?.latestYear ? `(${gdpPerCapita.latestYear})` : ''}
              </p>
              <p className="font-semibold text-[#07142B] text-sm tabular-nums mt-0.5">
                {formatCurrencyUsd(gdpPerCapita?.latestValue)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-2.5">
              <p className="text-slate-500">
                Life Expectancy {lifeExp?.latestYear ? `(${lifeExp.latestYear})` : ''}
              </p>
              <p className="font-semibold text-[#07142B] text-sm tabular-nums mt-0.5">
                {lifeExp?.latestValue ? `${lifeExp.latestValue.toFixed(1)} yrs` : 'Unavailable'}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-2.5">
              <p className="text-slate-500">
                GDP Growth {gdpGrowth?.latestYear ? `(${gdpGrowth.latestYear})` : ''}
              </p>
              <p className="font-semibold text-[#07142B] text-sm tabular-nums mt-0.5">
                {gdpGrowth?.latestValue !== null && gdpGrowth?.latestValue !== undefined
                  ? `${gdpGrowth.latestValue.toFixed(2)}%`
                  : 'Unavailable'}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-2.5">
              <p className="text-slate-500">
                Literacy {literacy?.latestYear ? `(${literacy.latestYear})` : ''}
              </p>
              <p className="font-semibold text-[#07142B] text-sm tabular-nums mt-0.5">
                {literacy?.latestValue !== null && literacy?.latestValue !== undefined
                  ? `${literacy.latestValue.toFixed(1)}%`
                  : 'Unavailable'}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-2.5">
              <p className="text-slate-500">
                Electricity {electricity?.latestYear ? `(${electricity.latestYear})` : ''}
              </p>
              <p className="font-semibold text-[#07142B] text-sm tabular-nums mt-0.5">
                {electricity?.latestValue !== null && electricity?.latestValue !== undefined
                  ? `${electricity.latestValue.toFixed(1)}%`
                  : 'Unavailable'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bordering Countries */}
      {neighborCountries.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-500">Bordering Countries</p>
          <div className="flex flex-wrap gap-1.5">
            {neighborCountries.map((neighbor) => (
              <button
                key={neighbor.cca3}
                type="button"
                onClick={() => onSelectBorderCountry(neighbor)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-[#07142B] hover:border-[#C99A2E] hover:bg-white transition-colors"
              >
                <span>{neighbor.name}</span>
                <ArrowRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Explore More Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-200">
        <button
          type="button"
          onClick={() => onCompareCountry(country)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#07142B] px-3.5 py-2.5 min-h-[44px] text-xs font-semibold text-white hover:bg-[#142F5C] transition-colors"
        >
          <GitCompare className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
          <span>Compare</span>
        </button>

        <button
          type="button"
          onClick={() => onAskAI(country)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#C99A2E] bg-[#FFFBEB] px-3.5 py-2.5 min-h-[44px] text-xs font-semibold text-[#07142B] hover:bg-[#FEF3C7] transition-colors"
        >
          <Sparkles className="w-4 h-4 text-[#B5851F]" aria-hidden="true" />
          <span>Ask Epochs AI</span>
        </button>

        <button
          type="button"
          onClick={() => onViewCountryNews(country)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 min-h-[44px] text-xs font-semibold text-[#07142B] hover:bg-slate-50 transition-colors"
        >
          <Newspaper className="w-4 h-4 text-[#142F5C]" aria-hidden="true" />
          <span>Country News</span>
        </button>
      </div>
    </aside>
  );
};
