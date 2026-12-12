import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { BookOpen, Compass, ExternalLink, Layers, MapPin, Play, Search, X } from 'lucide-react';
import { BRAND_LINKS, CATALOG_ARTICLES } from '../data/catalog';
import { MAP_STORY_DESTINATIONS, MapStoryDestination } from '../data/mapStories';
import { ActiveMediaPreview } from '../components/VideoPlayerModal';
import {
  isQuotaExceededError,
  useAutocompleteSuggestions,
} from '../hooks/useAutocompleteSuggestions';

interface MapsScreenProps {
  onPlayMedia: (media: ActiveMediaPreview) => void;
}

interface ResolvedPlaceState {
  name: string;
  address: string;
  location: google.maps.LatLngLiteral;
  viewport: google.maps.LatLngBounds | google.maps.LatLngBoundsLiteral | null;
  story: MapStoryDestination | null;
}

type MapLayerMode = 'roadmap' | 'terrain' | 'hybrid';

const GMP_ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];
const INITIAL_CENTER: google.maps.LatLngLiteral = { lat: 24, lng: 25 };

interface MapExplorerInnerProps {
  onPlayMedia: (media: ActiveMediaPreview) => void;
}

const MapExplorerInner: React.FC<MapExplorerInnerProps> = ({ onPlayMedia }) => {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const loadingStatus = useApiLoadingStatus();

  const [mapTypeId, setMapTypeId] = useState<MapLayerMode>('terrain');
  const [searchInput, setSearchInput] = useState('');
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [resolvedPlace, setResolvedPlace] = useState<ResolvedPlaceState | null>(null);
  const [isSearchingPlace, setIsSearchingPlace] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [infoWindowOpen, setInfoWindowOpen] = useState(false);

  const [markerRef, marker] = useAdvancedMarkerRef();
  const inFlightQueryRef = useRef<string | null>(null);

  const {
    suggestions,
    isLoading: isSuggestionsLoading,
    error: suggestionsError,
    retry: retrySuggestions,
    resetSession,
  } = useAutocompleteSuggestions(searchInput);

  // Sync camera whenever resolvedPlace changes
  useEffect(() => {
    if (!map || !resolvedPlace) return;
    if (resolvedPlace.viewport) {
      map.fitBounds(resolvedPlace.viewport, 48);
    } else {
      map.panTo(resolvedPlace.location);
      map.setZoom(6);
    }
  }, [map, resolvedPlace]);

  const handleSelectStory = useCallback(
    async (story: MapStoryDestination) => {
      if (!placesLib) {
        setLookupError('Google Maps Places library is still loading. Please try again.');
        return;
      }

      if (inFlightQueryRef.current === story.id) return;
      inFlightQueryRef.current = story.id;
      setSelectedStoryId(story.id);
      setIsSearchingPlace(true);
      setLookupError(null);
      setInfoWindowOpen(false);

      try {
        const { places } = await placesLib.Place.searchByText({
          textQuery: story.searchQuery,
          fields: ['displayName', 'formattedAddress', 'location', 'viewport'],
          maxResultCount: 1,
        });

        const topPlace = places?.[0];
        if (!topPlace || !topPlace.location) {
          setLookupError(`Unable to locate "${story.label}" via Google Maps Places.`);
          return;
        }

        const latLng: google.maps.LatLngLiteral = {
          lat: topPlace.location.lat(),
          lng: topPlace.location.lng(),
        };

        setResolvedPlace({
          name: topPlace.displayName || story.label,
          address: topPlace.formattedAddress || story.label,
          location: latLng,
          viewport: topPlace.viewport ?? null,
          story,
        });
        setInfoWindowOpen(true);
      } catch (err: unknown) {
        if (isQuotaExceededError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setLookupError('Unable to load place details right now. Please check your network or quota.');
      } finally {
        inFlightQueryRef.current = null;
        setIsSearchingPlace(false);
      }
    },
    [placesLib]
  );

  const handleSuggestionPick = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;
      const place = suggestion.placePrediction.toPlace();
      setIsSearchingPlace(true);
      setLookupError(null);
      setSelectedStoryId(null);

      try {
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location', 'viewport'],
        });

        if (!place.location) {
          setLookupError('Selected place did not include map coordinates.');
          return;
        }

        const nameCandidate = place.displayName || suggestion.placePrediction.text.text;
        if (/^israel$/i.test(nameCandidate.trim())) {
          setLookupError('Selected country is excluded from platform map selections.');
          return;
        }

        const latLng: google.maps.LatLngLiteral = {
          lat: place.location.lat(),
          lng: place.location.lng(),
        };

        setResolvedPlace({
          name: nameCandidate,
          address: place.formattedAddress || suggestion.placePrediction.text.text,
          location: latLng,
          viewport: place.viewport ?? null,
          story: null,
        });
        setSearchInput('');
        resetSession();
        setInfoWindowOpen(true);
      } catch (err: unknown) {
        if (isQuotaExceededError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setLookupError('Unable to fetch place details. Please try another search.');
      } finally {
        setIsSearchingPlace(false);
      }
    },
    [placesLib, resetSession]
  );

  const matchingArticles = useMemo(() => {
    if (!resolvedPlace || resolvedPlace.story) return [];
    const tokens = resolvedPlace.name
      .toLowerCase()
      .split(/[\s,]+/)
      .filter((t) => t.length > 3);
    if (tokens.length === 0) return [];
    return CATALOG_ARTICLES.filter((article) =>
      tokens.some(
        (token) =>
          article.title.toLowerCase().includes(token) ||
          article.excerpt.toLowerCase().includes(token)
      )
    ).slice(0, 4);
  }, [resolvedPlace]);

  const isFailed =
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE;

  return (
    <div className="space-y-6">
      {/* Search & Layer Controls */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-lg">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search any border, strait, city or landmark..."
            aria-label="Search places on Google Maps"
            className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-10 pr-10 py-2 text-sm text-[#07142B] placeholder:text-slate-400 focus:border-[#07142B] focus:outline-none"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                resetSession();
              }}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700"
              aria-label="Clear place search"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Autocomplete Dropdown */}
          {(suggestions.length > 0 || isSuggestionsLoading || suggestionsError) &&
            searchInput.trim() !== '' && (
              <div className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
                {isSuggestionsLoading && (
                  <p className="px-4 py-3 text-xs text-slate-500">Searching Google Places...</p>
                )}
                {suggestionsError && (
                  <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs text-amber-900 bg-amber-50">
                    <span>Place search could not complete.</span>
                    <button
                      type="button"
                      onClick={retrySuggestions}
                      className="rounded-lg bg-[#07142B] px-3 py-1.5 font-semibold text-white"
                    >
                      Retry
                    </button>
                  </div>
                )}
                {!isSuggestionsLoading && suggestions.length > 0 && (
                  <ul className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                    {suggestions
                      .filter((s) => !/^israel$/i.test(s.placePrediction?.text?.text?.trim() || ''))
                      .map((suggestion) => {
                        const pred = suggestion.placePrediction;
                        if (!pred) return null;
                        return (
                          <li key={pred.placeId || pred.text.text}>
                            <button
                              type="button"
                              onClick={() => {
                                void handleSuggestionPick(suggestion);
                              }}
                              className="flex w-full items-center gap-3 px-4 py-3 min-h-[44px] text-left text-sm text-[#07142B] hover:bg-slate-50 transition-colors"
                            >
                            <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                            <span className="truncate">{pred.text.text}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
        </div>

        {/* Map Type Switcher */}
        <div
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 self-start lg:self-auto"
          role="group"
          aria-label="Map layer style"
        >
          <span className="inline-flex items-center gap-1.5 px-2.5 text-xs text-slate-500">
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Layer</span>
          </span>
          {(['roadmap', 'terrain', 'hybrid'] as MapLayerMode[]).map((mode) => {
            const active = mapTypeId === mode;
            const label = mode === 'roadmap' ? 'Map' : mode === 'terrain' ? 'Terrain' : 'Satellite';
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setMapTypeId(mode)}
                className={`px-3 py-2 min-h-[40px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#07142B] text-[#E7C86E] font-semibold'
                    : 'text-slate-600 hover:text-[#07142B] hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Story Destinations Strip */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold text-[#B5851F]">
            Featured Locations From Ministry of Epochs Stories
          </p>
          {isSearchingPlace && (
            <span className="text-xs text-slate-500">Resolving location...</span>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {MAP_STORY_DESTINATIONS.map((story) => {
            const active = selectedStoryId === story.id;
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => {
                  void handleSelectStory(story);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 min-h-[44px] text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'border-[#07142B] bg-[#07142B] text-[#E7C86E] font-semibold'
                    : 'border-slate-200 bg-white text-[#07142B] hover:border-[#C99A2E]'
                }`}
              >
                <MapPin
                  className={`w-3.5 h-3.5 ${active ? 'text-[#E7C86E]' : 'text-[#C99A2E]'}`}
                  aria-hidden="true"
                />
                <span>{story.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {lookupError && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-900"
        >
          {lookupError}
        </div>
      )}

      {/* Map Viewport + Active Story Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 relative overflow-hidden rounded-2xl border border-slate-200 bg-[#07142B] shadow-sm h-[360px] sm:h-[440px] lg:h-[520px]">
          {isFailed ? (
            <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center space-y-3 text-white">
              <Compass className="w-8 h-8 text-[#D4AF37]" aria-hidden="true" />
              <p className="font-serif-editorial text-2xl font-bold">
                Google Maps could not be loaded
              </p>
              <p className="text-sm text-slate-300 max-w-md">
                Please verify your network connection or Google Maps Platform API key status. You can also explore Ministry of Epochs map stories on the website.
              </p>
              <a
                href={BRAND_LINKS.wordpressMaps}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2.5 min-h-[44px] text-sm font-semibold text-[#07142B]"
              >
                <span>Open Maps Page</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          ) : (
            <GoogleMap
              mapId="DEMO_MAP_ID"
              defaultCenter={INITIAL_CENTER}
              defaultZoom={2}
              mapTypeId={mapTypeId}
              gestureHandling="greedy"
              streetViewControl={false}
              fullscreenControl={true}
              mapTypeControl={false}
              internalUsageAttributionIds={GMP_ATTRIBUTION_IDS}
              style={{ width: '100%', height: '100%' }}
            >
              {resolvedPlace && (
                <AdvancedMarker
                  ref={markerRef}
                  position={resolvedPlace.location}
                  title={resolvedPlace.name}
                  onClick={() => setInfoWindowOpen(true)}
                >
                  <Pin
                    background="#D4AF37"
                    borderColor="#071124"
                    glyphColor="#040914"
                  />
                </AdvancedMarker>
              )}

              {resolvedPlace && infoWindowOpen && marker && (
                <InfoWindow
                  anchor={marker}
                  maxWidth={260}
                  onCloseClick={() => setInfoWindowOpen(false)}
                >
                  <div className="text-[#071124] p-1 space-y-1.5">
                    <p className="font-semibold text-sm leading-snug">{resolvedPlace.name}</p>
                    <p className="text-xs text-slate-600">{resolvedPlace.address}</p>
                    {resolvedPlace.story && (
                      <p className="text-xs text-slate-800 pt-1 border-t border-slate-200">
                        {resolvedPlace.story.episodeTitle}
                      </p>
                    )}
                  </div>
                </InfoWindow>
              )}
            </GoogleMap>
          )}
        </div>

        {/* Right Side Panel: Selected Location & Paired Story */}
        <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-5">
          {resolvedPlace ? (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#B5851F]">
                  {resolvedPlace.story ? resolvedPlace.story.category : 'Google Maps Place'}
                </p>
                <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#07142B] leading-snug">
                  {resolvedPlace.name}
                </h2>
                <p className="text-xs text-slate-500">{resolvedPlace.address}</p>
              </div>

              {resolvedPlace.story ? (
                <div className="space-y-4 pt-3 border-t border-slate-100">
                  <div className="space-y-1.5">
                    <p className="text-xs text-[#9E2A2B] font-semibold">Paired Episode</p>
                    <h3 className="font-serif-editorial text-xl font-bold text-[#07142B] leading-snug">
                      {resolvedPlace.story.episodeTitle}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {resolvedPlace.story.summary}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (!resolvedPlace.story) return;
                        onPlayMedia({
                          title: resolvedPlace.story.episodeTitle,
                          ytId: resolvedPlace.story.ytId,
                          ytUrl: resolvedPlace.story.ytUrl,
                          articleUrl: resolvedPlace.story.articleUrl,
                          subtitle: resolvedPlace.story.category,
                        });
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#07142B] px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white hover:bg-[#142F5C] transition-colors"
                    >
                      <Play className="w-4 h-4 fill-current text-[#D4AF37]" aria-hidden="true" />
                      <span>Watch Episode</span>
                    </button>

                    <a
                      href={resolvedPlace.story.articleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#07142B] hover:border-[#07142B] transition-colors"
                    >
                      <BookOpen className="w-4 h-4 text-[#C99A2E]" aria-hidden="true" />
                      <span>Read Companion Article</span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <p className="text-xs font-semibold text-[#B5851F]">
                    Related Ministry of Epochs Articles
                  </p>
                  {matchingArticles.length > 0 ? (
                    <ul className="space-y-2.5">
                      {matchingArticles.map((art) => (
                        <li key={art.id}>
                          <a
                            href={art.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-[#07142B] hover:border-[#C99A2E] transition-colors"
                          >
                            <span className="leading-snug">{art.title}</span>
                            <ExternalLink
                              className="w-3.5 h-3.5 text-[#B5851F] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Coordinates and boundary viewport loaded via Google Maps Platform. Select a story button above to jump directly to a featured Ministry of Epochs episode.
                    </p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <Compass className="w-7 h-7 text-[#C99A2E]" aria-hidden="true" />
              <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
                Explore the Geography Behind Each Episode
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Select any featured location above—such as the Nile Delta, the Strait of Hormuz, or Antikythera—or search any landmark using Google Places to inspect the geography on the map.
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 leading-relaxed">
            Modern terrain and satellite reference map via Google Maps Platform. Historical borders and territorial claims require their own dated sources and legends.
          </div>
        </aside>
      </div>
    </div>
  );
};

export const MapsScreen: React.FC<MapsScreenProps> = ({ onPlayMedia }) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  return (
    <div className="space-y-8">
      {/* Screen Header */}
      <section className="border-b border-slate-200 pb-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold text-[#B5851F]">Google Maps Explorer</p>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-[#07142B] text-balance">
              See the World Behind the Story
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Explore the terrain, straits, borders, and geographic corridors featured across Ministry of Epochs videos and companion articles.
            </p>
          </div>

          <a
            href={BRAND_LINKS.wordpressMaps}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 min-h-[44px] text-sm font-semibold text-[#07142B] hover:border-[#07142B] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <span>Website Maps Reference</span>
            <ExternalLink className="w-4 h-4 text-[#B5851F]" aria-hidden="true" />
          </a>
        </div>
      </section>

      {apiKey ? (
        <APIProvider
          apiKey={apiKey}
          libraries={['marker', 'places']}
          language="en"
          region="US"
        >
          <MapExplorerInner onPlayMedia={onPlayMedia} />
        </APIProvider>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3">
          <Compass className="w-8 h-8 text-[#C99A2E] mx-auto" aria-hidden="true" />
          <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
            Google Maps API Key Required
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Configure <code className="text-[#142F5C]">VITE_GOOGLE_MAPS_API_KEY</code> in your environment to enable the interactive Google Maps explorer.
          </p>
        </div>
      )}
    </div>
  );
};
