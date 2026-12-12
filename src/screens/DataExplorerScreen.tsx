import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  BarChart3,
  Bookmark,
  ExternalLink,
  FileSpreadsheet,
  GitCompare,
  Plus,
  Search,
  X,
} from 'lucide-react';
import {
  CountryIndicatorSeries,
  CountryRecord,
  ExplorerRow,
} from '../types/platform';

interface DataExplorerScreenProps {
  countries: CountryRecord[];
  initialCompareCodes: string[];
  onSaveComparison: (title: string, countryCodes: string[], indicators: string[]) => Promise<void>;
  onExportComparisonToSheet: (title: string, rows: (string | number)[][]) => void;
  isSignedIn: boolean;
}

const EXPLORER_INDICATORS = [
  { id: 'SP.POP.TOTL', label: 'Population (Total)', format: 'number' },
  { id: 'NY.GDP.MKTP.CD', label: 'GDP (Current US$)', format: 'usd' },
  { id: 'NY.GDP.PCAP.CD', label: 'GDP per Capita (US$)', format: 'usd' },
  { id: 'NY.GDP.MKTP.KD.ZG', label: 'GDP Growth (Annual %)', format: 'percent' },
  { id: 'SP.DYN.LE00.IN', label: 'Life Expectancy (Years)', format: 'decimal' },
  { id: 'SE.ADT.LITR.ZS', label: 'Adult Literacy Rate (%)', format: 'percent' },
  { id: 'EG.ELC.ACCS.ZS', label: 'Access to Electricity (%)', format: 'percent' },
  { id: 'SP.URB.TOTL.IN.ZS', label: 'Urban Population (%)', format: 'percent' },
] as const;

const CHART_COLORS = ['#2563EB', '#D4AF37', '#10B981', '#E11D48'];

function formatMetric(val: number | null | undefined, format: string): string {
  if (val === null || val === undefined || Number.isNaN(val)) return 'Unavailable';
  if (format === 'usd') {
    if (val >= 1e12) return `$${(val / 1e12).toFixed(2)}T`;
    if (val >= 1e9) return `$${(val / 1e9).toFixed(2)}B`;
    if (val >= 1e6) return `$${(val / 1e6).toFixed(1)}M`;
    return `$${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(val)}`;
  }
  if (format === 'percent') return `${val.toFixed(1)}%`;
  if (format === 'decimal') return `${val.toFixed(1)}`;
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(val);
}

export const DataExplorerScreen: React.FC<DataExplorerScreenProps> = ({
  countries,
  initialCompareCodes,
  onSaveComparison,
  onExportComparisonToSheet,
  isSignedIn,
}) => {
  const [activeTab, setActiveTab] = useState<'compare' | 'explorer'>('compare');

  // Comparison State
  const [compareCodes, setCompareCodes] = useState<string[]>(() =>
    initialCompareCodes.length >= 2 ? initialCompareCodes.slice(0, 4) : ['EGY', 'JPN', 'BRA']
  );
  const [pickerQuery, setPickerQuery] = useState('');
  const [compareSeries, setCompareSeries] = useState<Record<string, CountryIndicatorSeries[]>>({});
  const [loadingCompare, setLoadingCompare] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // World Bank Global Explorer State
  const [selectedIndicator, setSelectedIndicator] = useState<string>('NY.GDP.PCAP.CD');
  const [explorerRows, setExplorerRows] = useState<ExplorerRow[]>([]);
  const [loadingExplorer, setLoadingExplorer] = useState(false);
  const [explorerError, setExplorerError] = useState<string | null>(null);
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [tableSearch, setTableSearch] = useState('');
  const [sortDesc, setSortDesc] = useState(true);

  useEffect(() => {
    if (initialCompareCodes.length >= 2) {
      setCompareCodes(initialCompareCodes.slice(0, 4));
      setActiveTab('compare');
    }
  }, [initialCompareCodes]);

  // Fetch World Bank data for compared countries
  useEffect(() => {
    let cancelled = false;
    const missing = compareCodes.filter((code) => !compareSeries[code]);
    if (missing.length === 0) return;

    setLoadingCompare(true);
    Promise.all(
      missing.map(async (code) => {
        const res = await fetch(`/api/worldbank/country/${encodeURIComponent(code)}`);
        if (!res.ok) return { code, indicators: [] as CountryIndicatorSeries[] };
        const json = (await res.json()) as { indicators: CountryIndicatorSeries[] };
        return { code, indicators: json.indicators || [] };
      })
    )
      .then((entries) => {
        if (cancelled) return;
        setCompareSeries((prev) => {
          const next = { ...prev };
          for (const entry of entries) next[entry.code] = entry.indicators;
          return next;
        });
      })
      .finally(() => {
        if (!cancelled) setLoadingCompare(false);
      });

    return () => {
      cancelled = true;
    };
  }, [compareCodes, compareSeries]);

  // Fetch global ranking rows for Explorer tab
  useEffect(() => {
    if (activeTab !== 'explorer') return;
    let cancelled = false;
    setLoadingExplorer(true);
    setExplorerError(null);

    fetch(`/api/worldbank/explorer?indicator=${encodeURIComponent(selectedIndicator)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('World Bank indicator service unavailable');
        return (await res.json()) as { rows: ExplorerRow[] };
      })
      .then((json) => {
        if (!cancelled) setExplorerRows(json.rows || []);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setExplorerRows([]);
          setExplorerError(err instanceof Error ? err.message : 'Unable to load World Bank explorer');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingExplorer(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, selectedIndicator]);

  const comparedCountries = useMemo(
    () =>
      compareCodes
        .map((code) => countries.find((c) => c.cca3 === code))
        .filter((c): c is CountryRecord => Boolean(c)),
    [compareCodes, countries]
  );

  const pickerMatches = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    if (!q) return [];
    return countries
      .filter(
        (c) =>
          !compareCodes.includes(c.cca3) &&
          (c.name.toLowerCase().includes(q) || c.cca3.toLowerCase() === q)
      )
      .slice(0, 6);
  }, [countries, compareCodes, pickerQuery]);

  const currentIndicatorMeta =
    EXPLORER_INDICATORS.find((i) => i.id === selectedIndicator) || EXPLORER_INDICATORS[0];

  const filteredExplorerRows = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    const list = explorerRows.filter((row) => {
      const regionMatch = regionFilter === 'All' || row.region === regionFilter;
      const textMatch = !q || row.name.toLowerCase().includes(q) || row.cca3.toLowerCase().includes(q);
      return regionMatch && textMatch;
    });
    return sortDesc ? list : [...list].reverse();
  }, [explorerRows, regionFilter, tableSearch, sortDesc]);

  const topChartRows = useMemo(() => filteredExplorerRows.slice(0, 12), [filteredExplorerRows]);
  const maxChartVal = useMemo(
    () => Math.max(1, ...topChartRows.map((r) => Math.abs(r.value))),
    [topChartRows]
  );

  const handleBuildExportRows = (): (string | number)[][] => {
    const header = [
      'Country',
      'ISO3',
      'Region',
      'Capital',
      'Area (km2)',
      'Population (WB)',
      'Population Year',
      'GDP USD (WB)',
      'GDP Year',
      'GDP/Capita USD (WB)',
      'GDP/Capita Year',
      'Life Expectancy (yrs)',
      'Life Exp Year',
    ];
    const body = comparedCountries.map((c) => {
      const list = compareSeries[c.cca3] || [];
      const get = (id: string) => list.find((i) => i.indicator === id);
      const pop = get('SP.POP.TOTL');
      const gdp = get('NY.GDP.MKTP.CD');
      const pc = get('NY.GDP.PCAP.CD');
      const le = get('SP.DYN.LE00.IN');
      return [
        c.name,
        c.cca3,
        c.region,
        c.capital[0] || 'Unavailable',
        c.area ?? 'Unavailable',
        pop?.latestValue ?? c.population ?? 'Unavailable',
        pop?.latestYear ?? 'REST',
        gdp?.latestValue ?? 'Unavailable',
        gdp?.latestYear ?? '-',
        pc?.latestValue ?? 'Unavailable',
        pc?.latestYear ?? '-',
        le?.latestValue ? Number(le.latestValue.toFixed(1)) : 'Unavailable',
        le?.latestYear ?? '-',
      ];
    });
    return [header, ...body];
  };

  const handleSave = async () => {
    if (!isSignedIn) {
      setSaveMessage('Sign in with Google on Saved & Workspace to save comparisons to your profile.');
      return;
    }
    const title = comparedCountries.map((c) => c.name).join(' vs ');
    await onSaveComparison(
      title,
      comparedCountries.map((c) => c.cca3),
      ['SP.POP.TOTL', 'NY.GDP.MKTP.CD', 'NY.GDP.PCAP.CD', 'SP.DYN.LE00.IN']
    );
    setSaveMessage('Comparison saved to your Firestore profile.');
    setTimeout(() => setSaveMessage(null), 3500);
  };

  return (
    <div className="space-y-8">
      {/* Header & Mode Switcher */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#B5851F]">Verified Global Statistics</p>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#07142B]">
            Country Comparison & World Data Explorer
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Every indicator cites its official World Bank Open Data or World Countries directory reporting year so metrics from different years are never silently mixed.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('compare')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 min-h-[40px] text-xs font-semibold transition-colors ${
              activeTab === 'compare' ? 'bg-[#07142B] text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <GitCompare className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
            <span>Compare Countries</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('explorer')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 min-h-[40px] text-xs font-semibold transition-colors ${
              activeTab === 'explorer' ? 'bg-[#07142B] text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
            <span>Global Indicators</span>
          </button>
        </div>
      </section>

      {activeTab === 'compare' ? (
        <div className="space-y-6">
          {/* Selected Countries Bar + Add Country */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {comparedCountries.map((c, idx) => (
                  <div
                    key={c.cca3}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 min-h-[40px]"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                    />
                    <img
                      src={c.flagPng}
                      alt={c.flagAlt}
                      className="h-3.5 w-5 rounded-xs object-cover border border-slate-200"
                    />
                    <span className="text-xs font-semibold text-[#07142B]">{c.name}</span>
                    {comparedCountries.length > 2 && (
                      <button
                        type="button"
                        onClick={() =>
                          setCompareCodes((prev) => prev.filter((code) => code !== c.cca3))
                        }
                        className="ml-1 text-slate-400 hover:text-rose-600"
                        aria-label={`Remove ${c.name} from comparison`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {compareCodes.length < 4 && (
                <div className="relative w-full lg:w-72">
                  <Plus
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={pickerQuery}
                    onChange={(e) => setPickerQuery(e.target.value)}
                    placeholder="Add country (up to 4)..."
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs text-[#0A1628] focus:border-[#07142B] focus:outline-none"
                  />
                  {pickerMatches.length > 0 && (
                    <ul className="absolute left-0 right-0 top-full mt-1 z-20 rounded-xl border border-slate-200 bg-white shadow-xl divide-y divide-slate-100">
                      {pickerMatches.map((c) => (
                        <li key={c.cca3}>
                          <button
                            type="button"
                            onClick={() => {
                              setCompareCodes((prev) => [...prev, c.cca3]);
                              setPickerQuery('');
                            }}
                            className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-xs font-medium text-[#07142B] hover:bg-slate-50"
                          >
                            <img src={c.flagPng} alt="" className="h-3.5 w-5 rounded-xs object-cover" />
                            <span>{c.name}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    void handleSave();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#07142B] px-4 py-2 min-h-[40px] text-xs font-semibold text-white hover:bg-[#142F5C]"
                >
                  <Bookmark className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>Save Comparison</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const title = `Ministry of Epochs — ${comparedCountries.map((c) => c.name).join(' vs ')}`;
                    onExportComparisonToSheet(title, handleBuildExportRows());
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 min-h-[40px] text-xs font-semibold text-[#07142B] hover:border-[#C99A2E]"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  <span>Export to Google Sheets</span>
                </button>
              </div>
              {loadingCompare && (
                <span className="text-xs text-slate-500">Syncing World Bank series...</span>
              )}
              {saveMessage && <span className="text-xs font-medium text-[#142F5C]">{saveMessage}</span>}
            </div>
          </div>

          {/* Side-by-side Verified Comparison Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="p-4 text-xs font-semibold text-slate-500">Indicator</th>
                  {comparedCountries.map((c, idx) => (
                    <th key={c.cca3} className="p-4 text-sm font-bold text-[#07142B]">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                        />
                        <span>{c.name}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                <tr>
                  <td className="p-4 font-medium text-slate-600">Land Area (km²)</td>
                  {comparedCountries.map((c) => (
                    <td key={c.cca3} className="p-4 tabular-nums font-semibold text-[#07142B]">
                      {formatMetric(c.area, 'number')} km²
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-600">Population Density</td>
                  {comparedCountries.map((c) => (
                    <td key={c.cca3} className="p-4 tabular-nums font-semibold text-[#07142B]">
                      {c.density ? `${c.density} / km²` : 'Unavailable'}
                    </td>
                  ))}
                </tr>
                {EXPLORER_INDICATORS.map((ind) => (
                  <tr key={ind.id}>
                    <td className="p-4 font-medium text-slate-600">
                      <span className="block">{ind.label}</span>
                      <span className="text-[11px] text-slate-400">World Bank ({ind.id})</span>
                    </td>
                    {comparedCountries.map((c) => {
                      const entry = (compareSeries[c.cca3] || []).find(
                        (s) => s.indicator === ind.id
                      );
                      return (
                        <td key={c.cca3} className="p-4 tabular-nums">
                          <span className="block font-semibold text-[#07142B]">
                            {formatMetric(entry?.latestValue, ind.format)}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {entry?.latestYear ? `Year: ${entry.latestYear}` : 'No recent report'}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Visual Bar Comparison Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {['SP.POP.TOTL', 'NY.GDP.PCAP.CD'].map((metricId) => {
              const meta = EXPLORER_INDICATORS.find((i) => i.id === metricId)!;
              const vals = comparedCountries.map((c) => {
                const s = (compareSeries[c.cca3] || []).find((i) => i.indicator === metricId);
                return {
                  country: c,
                  value: s?.latestValue ?? null,
                  year: s?.latestYear ?? null,
                };
              });
              const maxVal = Math.max(1, ...vals.map((v) => v.value || 0));

              return (
                <div
                  key={metricId}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif-editorial text-xl font-bold text-[#07142B]">
                      {meta.label}
                    </h3>
                    <span className="text-[11px] text-slate-400">World Bank Open Data</span>
                  </div>
                  <div className="space-y-3">
                    {vals.map((item, idx) => {
                      const pct = item.value ? Math.max(4, (item.value / maxVal) * 100) : 0;
                      return (
                        <div key={item.country.cca3} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#07142B]">
                              {item.country.name}
                            </span>
                            <span className="tabular-nums text-slate-600">
                              {formatMetric(item.value, meta.format)}
                              {item.year ? ` (${item.year})` : ''}
                            </span>
                          </div>
                          <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: CHART_COLORS[idx % CHART_COLORS.length],
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Global World Bank Indicators Explorer */
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                World Bank Indicator
              </label>
              <select
                value={selectedIndicator}
                onChange={(e) => setSelectedIndicator(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#07142B] focus:border-[#07142B] focus:outline-none"
              >
                {EXPLORER_INDICATORS.map((ind) => (
                  <option key={ind.id} value={ind.id}>
                    {ind.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Region</label>
              <select
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#07142B] focus:border-[#07142B] focus:outline-none"
              >
                {['All', 'Africa', 'Americas', 'Asia', 'Europe', 'Oceania'].map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Filter Country
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="search"
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  placeholder="Country name..."
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#07142B] focus:border-[#07142B] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {explorerError && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              {explorerError}
            </div>
          )}

          {/* Top 12 Visual Chart */}
          {!loadingExplorer && topChartRows.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
                    {currentIndicatorMeta.label} — Leading Countries
                  </h2>
                  <p className="text-xs text-slate-500">
                    Each entry displays its most recent verified World Bank reporting year.
                  </p>
                </div>
                <a
                  href={`https://data.worldbank.org/indicator/${selectedIndicator}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#142F5C] hover:underline"
                >
                  <span>World Bank Source</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5">
                {topChartRows.map((row) => {
                  const pct = Math.max(3, (Math.abs(row.value) / maxChartVal) * 100);
                  return (
                    <div key={row.cca3} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#07142B] truncate pr-2">
                          {row.name}
                        </span>
                        <span className="tabular-nums text-slate-600 shrink-0">
                          {formatMetric(row.value, currentIndicatorMeta.format)} ({row.year})
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#142F5C]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Ranked Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 bg-slate-50">
              <span className="text-xs font-semibold text-slate-600 tabular-nums">
                {loadingExplorer
                  ? 'Fetching World Bank global series...'
                  : `${filteredExplorerRows.length} countries with reported data`}
              </span>
              <button
                type="button"
                onClick={() => setSortDesc((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#07142B]"
              >
                <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{sortDesc ? 'Highest First' : 'Lowest First'}</span>
              </button>
            </div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 px-4">Country</th>
                  <th className="py-3 px-4">Region</th>
                  <th className="py-3 px-4 text-right">{currentIndicatorMeta.label}</th>
                  <th className="py-3 px-4 text-right">Year</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {filteredExplorerRows.slice(0, 60).map((row) => (
                  <tr key={row.cca3} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium text-[#07142B]">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={row.flagPng}
                          alt=""
                          className="h-3.5 w-5 rounded-xs object-cover border border-slate-200"
                        />
                        <span>{row.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{row.region}</td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#07142B]">
                      {formatMetric(row.value, currentIndicatorMeta.format)}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-slate-500">{row.year}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
