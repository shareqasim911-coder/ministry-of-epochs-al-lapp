import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import countries50m from 'world-atlas/countries-50m.json';
import {
  Compass,
  Expand,
  Globe,
  Layers,
  Minimize2,
  Minus,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { CountryRecord, MapTheme } from '../types/platform';
import { BORDER_EXPLORER_STUDIES, BorderCaseStudy } from '../data/historyTimeline';

interface WorldAtlasMapProps {
  countries: CountryRecord[];
  selectedCountry: CountryRecord | null;
  onSelectCountry: (country: CountryRecord) => void;
  theme: MapTheme;
  onChangeTheme: (theme: MapTheme) => void;
  activeContinent: string;
  onChangeContinent: (continent: string) => void;
  highlightCountryCodes?: string[];
  onSwitchToGoogleMaps?: () => void;
}

interface GeoFeatureProps {
  name?: string;
}

type CountryFeature = GeoJSON.Feature<GeoJSON.Geometry, GeoFeatureProps> & {
  id?: string | number;
};

const CONTINENT_VIEWS: {
  label: string;
  center: [number, number];
  scaleMultiplier: number;
}[] = [
  { label: 'All', center: [12, 18], scaleMultiplier: 1 },
  { label: 'Africa', center: [20, 4], scaleMultiplier: 2.3 },
  { label: 'Asia', center: [88, 32], scaleMultiplier: 2.1 },
  { label: 'Europe', center: [14, 52], scaleMultiplier: 3.1 },
  { label: 'North America', center: [-98, 42], scaleMultiplier: 2.2 },
  { label: 'South America', center: [-60, -16], scaleMultiplier: 2.4 },
  { label: 'Oceania', center: [142, -24], scaleMultiplier: 2.7 },
];

const GEOGRAPHIC_FEATURES: {
  name: string;
  kind: 'Strait / Canal' | 'River / Basin' | 'Mountain / Desert';
  coords: [number, number];
}[] = [
  { name: 'Strait of Hormuz', kind: 'Strait / Canal', coords: [56.25, 26.56] },
  { name: 'Strait of Malacca', kind: 'Strait / Canal', coords: [101.2, 2.5] },
  { name: 'Suez Canal', kind: 'Strait / Canal', coords: [32.35, 30.58] },
  { name: 'Panama Canal', kind: 'Strait / Canal', coords: [-79.68, 9.08] },
  { name: 'Bab-el-Mandeb', kind: 'Strait / Canal', coords: [43.33, 12.58] },
  { name: 'Nile Basin', kind: 'River / Basin', coords: [31.2, 24.5] },
  { name: 'Amazon Basin', kind: 'River / Basin', coords: [-62.0, -3.5] },
  { name: 'Himalayas', kind: 'Mountain / Desert', coords: [86.92, 27.98] },
  { name: 'Andes', kind: 'Mountain / Desert', coords: [-69.5, -18.0] },
  { name: 'Sahara', kind: 'Mountain / Desert', coords: [11.0, 23.0] },
];

const THEME_PALETTES: Record<
  MapTheme,
  {
    label: string;
    ocean: string;
    graticule: string;
    land: string;
    landHover: string;
    landDim: string;
    border: string;
    selected: string;
    highlight: string;
    featureLabel: string;
    featureDot: string;
    frameBg: string;
    isDark: boolean;
  }
> = {
  atlas: {
    label: 'Atlas',
    ocean: '#DCE8F5',
    graticule: '#C5D6EA',
    land: '#FAF7F0',
    landHover: '#EFE6CF',
    landDim: '#E6EBF1',
    border: '#7C8FA6',
    selected: '#C99A2E',
    highlight: '#2A5599',
    featureLabel: '#142F5C',
    featureDot: '#9E2A2B',
    frameBg: '#DCE8F5',
    isDark: false,
  },
  parchment: {
    label: 'Parchment',
    ocean: '#E8DEC9',
    graticule: '#D5C7AA',
    land: '#FBF6E9',
    landHover: '#EBD9B2',
    landDim: '#EFE7D4',
    border: '#8E795E',
    selected: '#9E2A2B',
    highlight: '#B5851F',
    featureLabel: '#4A3821',
    featureDot: '#07142B',
    frameBg: '#E8DEC9',
    isDark: false,
  },
  midnight: {
    label: 'Midnight',
    ocean: '#07142B',
    graticule: '#12284E',
    land: '#16315C',
    landHover: '#224780',
    landDim: '#0F2242',
    border: '#3A5A8C',
    selected: '#D4AF37',
    highlight: '#2E62AD',
    featureLabel: '#E7C86E',
    featureDot: '#D4AF37',
    frameBg: '#07142B',
    isDark: true,
  },
};

function isExcludedFeature(feat: CountryFeature): boolean {
  const idStr = feat.id !== undefined && feat.id !== null ? String(feat.id).trim() : '';
  const nameStr = (feat.properties?.name || '').trim().toLowerCase();
  return idStr === '376' || nameStr === 'israel';
}

const NAME_ALIAS_TO_CCN3: Record<string, string> = {
  'united states of america': '840',
  'dem. rep. congo': '180',
  'congo': '178',
  'central african rep.': '140',
  's. sudan': '728',
  'dominican rep.': '214',
  'bosnia and herz.': '070',
  'macedonia': '807',
  'north macedonia': '807',
  'ivory coast': '384',
  "côte d'ivoire": '384',
  'eswatini': '748',
  'czechia': '203',
  'turkey': '792',
  'türkiye': '792',
  'palestine': '275',
  'russia': '643',
  'south korea': '410',
  'north korea': '408',
  'vietnam': '704',
  'laos': '418',
  'syria': '760',
  'iran': '364',
  'tanzania': '834',
  'bolivia': '068',
  'venezuela': '862',
  'moldova': '498',
  'brunei': '096',
  'timor-leste': '626',
  'taiwan': '158',
};

export const WorldAtlasMap: React.FC<WorldAtlasMapProps> = ({
  countries,
  selectedCountry,
  onSelectCountry,
  theme,
  onChangeTheme,
  activeContinent,
  onChangeContinent,
  highlightCountryCodes = [],
  onSwitchToGoogleMaps,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showGeographicFeatures, setShowGeographicFeatures] = useState(true);
  const [activeBorderStudy, setActiveBorderStudy] = useState<BorderCaseStudy | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const width = 980;
  const height = 520;

  // Extract Natural Earth countries from countries-50m.json and strictly exclude Israel (376)
  const worldFeatures = useMemo(() => {
    const topo = countries50m as unknown as Topology<{
      countries: GeometryCollection<GeoFeatureProps>;
    }>;
    const geo = feature(topo, topo.objects.countries) as GeoJSON.FeatureCollection<
      GeoJSON.Geometry,
      GeoFeatureProps
    >;
    return (geo.features as CountryFeature[]).filter((f) => !isExcludedFeature(f));
  }, []);

  const countryByCcn3 = useMemo(() => {
    const map = new Map<string, CountryRecord>();
    for (const c of countries) {
      if (c.ccn3) map.set(c.ccn3.padStart(3, '0'), c);
      map.set(c.name.toLowerCase(), c);
      map.set(c.cca3.toUpperCase(), c);
    }
    return map;
  }, [countries]);

  const resolveCountryForFeature = useCallback(
    (feat: CountryFeature): CountryRecord | undefined => {
      if (isExcludedFeature(feat)) return undefined;
      const rawId = feat.id !== undefined && feat.id !== null ? String(feat.id).padStart(3, '0') : '';
      if (rawId && countryByCcn3.has(rawId)) return countryByCcn3.get(rawId);
      const rawName = (feat.properties?.name || '').toLowerCase().trim();
      if (rawName && countryByCcn3.has(rawName)) return countryByCcn3.get(rawName);
      const aliasId = NAME_ALIAS_TO_CCN3[rawName];
      if (aliasId && countryByCcn3.has(aliasId)) return countryByCcn3.get(aliasId);
      return undefined;
    },
    [countryByCcn3]
  );

  const projection = useMemo(
    () =>
      d3
        .geoNaturalEarth1()
        .scale(178)
        .translate([width / 2, height / 2 + 12]),
    []
  );

  const pathGenerator = useMemo(() => d3.geoPath().projection(projection), [projection]);
  const graticulePath = useMemo(() => pathGenerator(d3.geoGraticule10()) || '', [pathGenerator]);
  const spherePath = useMemo(() => pathGenerator({ type: 'Sphere' }) || '', [pathGenerator]);

  // Attach D3 zoom/pan
  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 10])
      .translateExtent([
        [-80, -60],
        [width + 80, height + 60],
      ])
      .on('zoom', (event) => {
        svg.select<SVGGElement>('g.atlas-viewport').attr('transform', event.transform.toString());
      });

    svg.call(zoom);
    zoomBehaviorRef.current = zoom;

    return () => {
      svg.on('.zoom', null);
    };
  }, []);

  const focusCoordinates = useCallback(
    (coords: [number, number], scale = 2.8) => {
      if (!svgRef.current || !zoomBehaviorRef.current) return;
      const projected = projection(coords);
      if (!projected) return;
      const [px, py] = projected;
      const tx = width / 2 - px * scale;
      const ty = height / 2 - py * scale;
      d3.select(svgRef.current)
        .transition()
        .duration(520)
        .call(
          zoomBehaviorRef.current.transform,
          d3.zoomIdentity.translate(tx, ty).scale(scale)
        );
    },
    [projection]
  );

  const handleContinentSelect = (continentLabel: string) => {
    onChangeContinent(continentLabel);
    const view = CONTINENT_VIEWS.find((v) => v.label === continentLabel);
    if (!view || continentLabel === 'All') {
      if (svgRef.current && zoomBehaviorRef.current) {
        d3.select(svgRef.current)
          .transition()
          .duration(480)
          .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
      }
      return;
    }
    focusCoordinates(view.center, view.scaleMultiplier);
  };

  const handleZoomStep = (factor: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(220)
      .call(zoomBehaviorRef.current.scaleBy, factor);
  };

  const handleResetView = () => {
    onChangeContinent('All');
    setActiveBorderStudy(null);
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(420)
      .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } else {
        setIsFullscreen((prev) => !prev);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Search results (strictly excludes Israel)
  const searchResults = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    return countries
      .filter(
        (c) =>
          c.cca3 !== 'ISR' &&
          c.ccn3 !== '376' &&
          (c.name.toLowerCase().includes(q) ||
            c.officialName.toLowerCase().includes(q) ||
            c.capital.some((cap) => cap.toLowerCase().includes(q)) ||
            c.cca3.toLowerCase() === q)
      )
      .slice(0, 8);
  }, [countries, searchTerm]);

  const palette = THEME_PALETTES[theme];
  const studyCountrySet = useMemo(
    () =>
      new Set([
        ...highlightCountryCodes,
        ...(activeBorderStudy ? activeBorderStudy.countryCodes : []),
      ]),
    [highlightCountryCodes, activeBorderStudy]
  );

  return (
    <div
      ref={containerRef}
      className={`rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none flex flex-col bg-white p-4' : ''
      }`}
    >
      {/* Top Toolbar: Search, Continents, Themes, Layers */}
      <div className="border-b border-slate-200 bg-slate-50/80 p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Country Search */}
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search countries, capitals or ISO code..."
              aria-label="Search countries on the World Atlas"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-10 pr-10 py-2 text-sm text-[#0A1628] placeholder:text-slate-400 focus:border-[#07142B] focus:outline-none"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700"
                aria-label="Clear atlas search"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {searchResults.length > 0 && (
              <ul className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-xl border border-slate-200 bg-white shadow-xl divide-y divide-slate-100 max-h-64 overflow-y-auto">
                {searchResults.map((c) => (
                  <li key={c.cca3}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCountry(c);
                        setSearchTerm('');
                        focusCoordinates([c.latlng[1], c.latlng[0]], 3.2);
                      }}
                      className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 min-h-[44px] text-left hover:bg-slate-50 transition-colors"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={c.flagPng}
                          alt={c.flagAlt}
                          className="h-4 w-6 rounded-xs object-cover border border-slate-200 shrink-0"
                        />
                        <span className="text-sm font-medium text-[#0A1628] truncate">{c.name}</span>
                      </span>
                      <span className="text-xs text-slate-500 shrink-0">
                        {c.capital[0] || c.region}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Theme + Overlays + Fullscreen */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1"
              role="group"
              aria-label="Map visual theme"
            >
              <span className="inline-flex items-center gap-1 px-2 text-xs text-slate-500">
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              {(['atlas', 'parchment', 'midnight'] as MapTheme[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChangeTheme(mode)}
                  className={`px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors ${
                    theme === mode
                      ? 'bg-[#07142B] text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {THEME_PALETTES[mode].label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowGeographicFeatures((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 min-h-[44px] text-xs font-medium transition-colors ${
                showGeographicFeatures
                  ? 'border-[#C99A2E] bg-[#FFFBEB] text-[#07142B]'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-[#C99A2E]" aria-hidden="true" />
              <span>Geographic Features</span>
            </button>

            {onSwitchToGoogleMaps && !isFullscreen && (
              <button
                type="button"
                onClick={onSwitchToGoogleMaps}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 min-h-[44px] text-xs font-medium text-[#142F5C] hover:border-[#07142B] transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-[#C99A2E]" aria-hidden="true" />
                <span>Terrain & Places View</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                void handleToggleFullscreen();
              }}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white min-h-[44px] min-w-[44px] text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label={isFullscreen ? 'Exit fullscreen map' : 'Open fullscreen map'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Expand className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Continent Focus Rail + Border Explorer Selector */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {CONTINENT_VIEWS.map((cont) => {
              const active = activeContinent === cont.label;
              return (
                <button
                  key={cont.label}
                  type="button"
                  onClick={() => handleContinentSelect(cont.label)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#07142B] text-[#E7C86E]'
                      : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {cont.label === 'All' ? 'World View' : cont.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap shrink-0">
              Border Studies:
            </span>
            {BORDER_EXPLORER_STUDIES.map((study) => {
              const active = activeBorderStudy?.id === study.id;
              return (
                <button
                  key={study.id}
                  type="button"
                  onClick={() => {
                    if (active) {
                      setActiveBorderStudy(null);
                    } else {
                      setActiveBorderStudy(study);
                      focusCoordinates(study.coordinates, 3.0);
                    }
                  }}
                  className={`px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                    active
                      ? 'border-[#C99A2E] bg-[#07142B] text-[#E7C86E]'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#C99A2E]'
                  }`}
                >
                  {study.epochRange} · {study.region.split('&')[0].trim()}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive SVG Map Canvas */}
      <div
        className={`relative w-full select-none overflow-hidden ${
          isFullscreen ? 'flex-1 min-h-[420px]' : 'h-[340px] sm:h-[460px] lg:h-[520px]'
        }`}
        style={{ backgroundColor: palette.frameBg }}
        onMouseLeave={() => {
          setHoveredName(null);
          setHoverPos(null);
        }}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="h-full w-full touch-none cursor-grab active:cursor-grabbing"
          role="img"
          aria-label="Interactive Natural Earth World Atlas Map"
        >
          <g className="atlas-viewport">
            {/* Oceans / Globe Sphere */}
            <path d={spherePath} fill={palette.ocean} stroke={palette.border} strokeWidth={0.7} />

            {/* Latitude & Longitude Graticule */}
            <path
              d={graticulePath}
              fill="none"
              stroke={palette.graticule}
              strokeWidth={0.5}
              strokeDasharray="2,2"
            />

            {/* Country Polygons (Israel id 376 strictly excluded above) */}
            {worldFeatures.map((feat, idx) => {
              const matchedCountry = resolveCountryForFeature(feat);
              const displayName =
                matchedCountry?.name || feat.properties?.name || 'Territory';
              const isSelected =
                Boolean(selectedCountry) &&
                Boolean(matchedCountry) &&
                selectedCountry?.cca3 === matchedCountry?.cca3;

              const matchesContinent =
                activeContinent === 'All' ||
                (matchedCountry?.continents || []).some((c) =>
                  c.toLowerCase().includes(activeContinent.toLowerCase())
                ) ||
                matchedCountry?.region.toLowerCase() === activeContinent.toLowerCase();

              const isHighlighted =
                Boolean(matchedCountry) && studyCountrySet.has(matchedCountry!.cca3);

              let fill = matchesContinent ? palette.land : palette.landDim;
              if (isHighlighted) fill = palette.highlight;
              if (isSelected) fill = palette.selected;

              const d = pathGenerator(feat) || '';
              if (!d) return null;

              return (
                <path
                  key={`${feat.id ?? 'feat'}-${feat.properties?.name ?? displayName}-${idx}`}
                  d={d}
                  fill={fill}
                  fillOpacity={isHighlighted && !isSelected ? 0.45 : 1}
                  stroke={isSelected ? '#07142B' : palette.border}
                  strokeWidth={isSelected ? 1.15 : 0.45}
                  className="transition-colors duration-150 cursor-pointer hover:opacity-90"
                  onMouseEnter={(e) => {
                    setHoveredName(displayName);
                    setHoverPos({ x: e.clientX, y: e.clientY });
                  }}
                  onMouseMove={(e) => {
                    setHoverPos({ x: e.clientX, y: e.clientY });
                  }}
                  onClick={() => {
                    if (matchedCountry) {
                      onSelectCountry(matchedCountry);
                    }
                  }}
                />
              );
            })}

            {/* Major Geographic Features Layer */}
            {showGeographicFeatures &&
              GEOGRAPHIC_FEATURES.map((item) => {
                const pos = projection(item.coords);
                if (!pos) return null;
                return (
                  <g key={item.name} transform={`translate(${pos[0]}, ${pos[1]})`} className="pointer-events-none">
                    <circle
                      r={2.8}
                      fill={palette.featureDot}
                      stroke={palette.isDark ? '#07142B' : '#FFFFFF'}
                      strokeWidth={0.8}
                    />
                    <text
                      x={5}
                      y={2.5}
                      fontSize={7.5}
                      fontWeight={600}
                      fill={palette.featureLabel}
                      style={{ paintOrder: 'stroke', stroke: palette.ocean, strokeWidth: 2 }}
                    >
                      {item.name}
                    </text>
                  </g>
                );
              })}
          </g>
        </svg>

        {/* Hover Tooltip */}
        {hoveredName && hoverPos && (
          <div
            className="pointer-events-none fixed z-40 rounded-lg border border-[#D4AF37]/50 bg-[#07142B] px-2.5 py-1.5 text-xs font-medium text-white shadow-lg"
            style={{
              left: Math.min(hoverPos.x + 12, window.innerWidth - 180),
              top: Math.max(hoverPos.y - 36, 12),
            }}
          >
            {hoveredName}
          </div>
        )}

        {/* Zoom Controls Overlay */}
        <div className="absolute bottom-3 right-3 z-20 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => handleZoomStep(1.45)}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-300 bg-white/95 text-[#07142B] shadow-md hover:bg-white"
            aria-label="Zoom in map"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleZoomStep(0.7)}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-300 bg-white/95 text-[#07142B] shadow-md hover:bg-white"
            aria-label="Zoom out map"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-300 bg-white/95 text-[#07142B] shadow-md hover:bg-white"
            aria-label="Reset world map view"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Ocean Labels & Scale Hint */}
        <div className="pointer-events-none absolute top-3 left-3 rounded-lg bg-[#07142B]/80 px-2.5 py-1 text-[11px] font-medium text-[#E7C86E] backdrop-blur-xs">
          Click any country · Pinch or scroll to zoom
        </div>
      </div>

      {/* Border Explorer Then vs Now Overlay Strip (when active) */}
      {activeBorderStudy && (
        <div className="border-t border-amber-200 bg-amber-50/70 p-4 space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#9E2A2B]">
                Border Explorer · {activeBorderStudy.epochRange}
              </p>
              <h3 className="font-serif-editorial text-xl font-bold text-[#07142B]">
                {activeBorderStudy.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveBorderStudy(null)}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-amber-100"
              aria-label="Close border study"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div className="rounded-xl border border-amber-200 bg-white p-3 space-y-1">
              <p className="font-semibold text-[#07142B]">Then: {activeBorderStudy.thenLabel}</p>
              <p className="text-slate-600 leading-relaxed">{activeBorderStudy.thenSummary}</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-white p-3 space-y-1">
              <p className="font-semibold text-[#07142B]">Now: {activeBorderStudy.nowLabel}</p>
              <p className="text-slate-600 leading-relaxed">{activeBorderStudy.nowSummary}</p>
            </div>
          </div>
          <p className="text-[11px] text-slate-500">
            Note: {activeBorderStudy.storyNote} · Source:{' '}
            <a
              href={activeBorderStudy.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[#07142B]"
            >
              {activeBorderStudy.sourceLabel}
            </a>
          </p>
        </div>
      )}

      {/* Dataset Attribution Bar */}
      <div className="border-t border-slate-200 bg-slate-50 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span>
          Cartographic geometry: Natural Earth (50m) via World Atlas · Natural Earth Projection · Palestine (PSE) rendered independently.
        </span>
        <span>Data sources: World Countries Open Data & World Bank Open Data</span>
      </div>
    </div>
  );
};
