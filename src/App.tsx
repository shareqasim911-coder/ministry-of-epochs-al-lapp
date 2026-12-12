import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'motion/react';
import { ExternalLink, WifiOff } from 'lucide-react';
import { User } from 'firebase/auth';
import { AppNavigation, AppScreen } from './components/AppNavigation';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { VideoPlayerModal, ActiveMediaPreview } from './components/VideoPlayerModal';
import {
  WorkspaceConfirmModal,
  WorkspaceConfirmRequest,
} from './components/WorkspaceConfirmModal';
import { AtlasHomeScreen } from './screens/AtlasHomeScreen';
import { ThreeGlobeScreen } from './screens/ThreeGlobeScreen';
import { DataExplorerScreen } from './screens/DataExplorerScreen';
import { LearnTimelineScreen } from './screens/LearnTimelineScreen';
import { WorldChallengeGameScreen } from './screens/WorldChallengeGameScreen';
import { NewsScreen } from './screens/NewsScreen';
import { LibraryScreen } from './screens/LibraryScreen';
import { EpochsAIScreen } from './screens/EpochsAIScreen';
import { VoiceAudioStudioScreen } from './screens/VoiceAudioStudioScreen';
import { MapsScreen } from './screens/MapsScreen';
import { ProfileWorkspaceScreen } from './screens/ProfileWorkspaceScreen';
import { AboutScreen } from './screens/AboutScreen';
import { ContactScreen } from './screens/ContactScreen';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { BRAND_INFO, BRAND_LINKS } from './data/catalog';
import { googleSignIn, initAuth, logout } from './lib/firebase';
import {
  deleteComparison,
  ensureUserProfile,
  listBookmarkedEvents,
  listFavoriteCountries,
  listQuizResults,
  listSavedArticles,
  listSavedComparisons,
  recordQuizResult,
  removeBookmarkedEvent,
  removeFavoriteCountry,
  removeSavedArticle,
  saveArticleBookmark,
  saveBookmarkedEvent,
  saveComparison,
  saveFavoriteCountry,
  updateUserPreferences,
} from './lib/firestoreUserStore';
import { createStudySpreadsheet } from './lib/workspaceApi';
import {
  BookmarkedEventRecord,
  CountryRecord,
  FavoriteCountryRecord,
  HistoricalEvent,
  MapTheme,
  QuizResultRecord,
  SavedArticleRecord,
  SavedComparisonRecord,
  UITheme,
} from './types/platform';

const UI_THEME_STORAGE_KEY = 'moe_ui_theme';

export default function App() {
  const [activeScreen, setActiveScreen] = useState<AppScreen>('atlas');
  const [libraryTab, setLibraryTab] = useState<'articles' | 'videos' | 'shorts' | 'desk'>('articles');
  const [activeMedia, setActiveMedia] = useState<ActiveMediaPreview | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const isOnline = useOnlineStatus();

  // Persistent Dual Theme System (Dark Navy & Gold DEFAULT, switchable to Reading Light)
  const [uiTheme, setUiTheme] = useState<UITheme>(() => {
    try {
      const saved = localStorage.getItem(UI_THEME_STORAGE_KEY);
      return saved === 'reading-light' ? 'reading-light' : 'navy-gold';
    } catch {
      return 'navy-gold';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (uiTheme === 'navy-gold') {
      root.classList.add('theme-navy-gold', 'dark');
      root.classList.remove('theme-reading-light');
    } else {
      root.classList.add('theme-reading-light');
      root.classList.remove('theme-navy-gold', 'dark');
    }
    try {
      localStorage.setItem(UI_THEME_STORAGE_KEY, uiTheme);
    } catch {
      // ignore storage errors
    }
  }, [uiTheme]);

  const toggleUiTheme = useCallback(() => {
    setUiTheme((prev) => (prev === 'navy-gold' ? 'reading-light' : 'navy-gold'));
  }, []);

  // Verified countries directory (strictly excluding Israel)
  const [countries, setCountries] = useState<CountryRecord[]>([]);
  const [countriesLoading, setCountriesLoading] = useState(true);
  const [countriesError, setCountriesError] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<CountryRecord | null>(null);

  // Atlas Preferences
  const [mapTheme, setMapTheme] = useState<MapTheme>('atlas');
  const [activeContinent, setActiveContinent] = useState<string>('All');

  // Cross-screen contextual handoffs
  const [compareCodes, setCompareCodes] = useState<string[]>(['EGY', 'JPN', 'BRA']);
  const [aiInitialPrompt, setAiInitialPrompt] = useState('');
  const [aiCountryName, setAiCountryName] = useState('');
  const [newsCountryFilter, setNewsCountryFilter] = useState('');
  const [pendingTimelineEvent, setPendingTimelineEvent] = useState<HistoricalEvent | null>(null);

  // Firebase Auth & Firestore User State
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [favorites, setFavorites] = useState<FavoriteCountryRecord[]>([]);
  const [savedArticles, setSavedArticles] = useState<SavedArticleRecord[]>([]);
  const [bookmarkedEvents, setBookmarkedEvents] = useState<BookmarkedEventRecord[]>([]);
  const [savedComparisons, setSavedComparisons] = useState<SavedComparisonRecord[]>([]);
  const [quizResults, setQuizResults] = useState<QuizResultRecord[]>([]);

  // Workspace Confirmation Modal State
  const [confirmReq, setConfirmReq] = useState<WorkspaceConfirmRequest | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 4000);
  }, []);

  const handleOpenLibraryTab = useCallback((tab: 'articles' | 'videos' | 'shorts' | 'desk') => {
    setLibraryTab(tab);
    setActiveScreen('library');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Google Maps quota listener
  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  // Fetch verified countries catalog
  useEffect(() => {
    let cancelled = false;
    setCountriesLoading(true);
    fetch('/api/countries')
      .then(async (res) => {
        if (!res.ok) throw new Error('Country directory upstream unavailable.');
        return (await res.json()) as { countries: CountryRecord[] };
      })
      .then((json) => {
        if (cancelled) return;
        const cleaned = (json.countries || []).filter(
          (c) =>
            c.cca3 !== 'ISR' &&
            c.ccn3 !== '376' &&
            c.cca2 !== 'IL' &&
            !/^israel$/i.test(c.name)
        );
        setCountries(cleaned);
        setCountriesError(null);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setCountriesError(
            err instanceof Error ? err.message : 'Unable to load country directory.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setCountriesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadUserCollections = useCallback(async (uid: string) => {
    const [favs, arts, evs, comps, quizzes] = await Promise.all([
      listFavoriteCountries(uid),
      listSavedArticles(uid),
      listBookmarkedEvents(uid),
      listSavedComparisons(uid),
      listQuizResults(uid),
    ]);
    setFavorites(favs);
    setSavedArticles(arts);
    setBookmarkedEvents(evs);
    setSavedComparisons(comps);
    setQuizResults(quizzes);
  }, []);

  // Auth Readiness Gate
  useEffect(() => {
    const unsub = initAuth((authUser, token) => {
      setUser(authUser);
      setAccessToken(token);
      if (authUser) {
        void ensureUserProfile(authUser)
          .then((profile) => {
            setMapTheme(profile.preferredMapTheme || 'atlas');
            if (profile.preferredContinent) setActiveContinent(profile.preferredContinent);
            return loadUserCollections(authUser.uid);
          })
          .catch((err) => {
            console.error('Failed to sync profile:', err);
          });
      } else {
        setFavorites([]);
        setSavedArticles([]);
        setBookmarkedEvents([]);
        setSavedComparisons([]);
        setQuizResults([]);
      }
    });
    return () => unsub();
  }, [loadUserCollections]);

  const handleSignIn = async () => {
    setAuthBusy(true);
    try {
      const res = await googleSignIn();
      setUser(res.user);
      setAccessToken(res.accessToken);
      await ensureUserProfile(res.user);
      await loadUserCollections(res.user.uid);
      showToast('Signed in with Google.');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Sign in cancelled or failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
    showToast('Signed out cleanly.');
  };

  const favoriteCodes = useMemo(
    () => new Set(favorites.map((f) => f.countryCode)),
    [favorites]
  );
  const savedArticleIds = useMemo(
    () => new Set(savedArticles.map((a) => a.articleId)),
    [savedArticles]
  );
  const bookmarkedEventIds = useMemo(
    () => new Set(bookmarkedEvents.map((e) => e.eventId)),
    [bookmarkedEvents]
  );

  const handleToggleFavorite = async (country: CountryRecord) => {
    if (!user) {
      showToast('Sign in on Saved & Workspace to save favorite countries.');
      return;
    }
    if (favoriteCodes.has(country.cca3)) {
      await removeFavoriteCountry(user.uid, country.cca3);
      setFavorites((prev) => prev.filter((f) => f.countryCode !== country.cca3));
    } else {
      await saveFavoriteCountry(user.uid, {
        countryCode: country.cca3,
        countryName: country.name,
        region: country.region,
      });
      setFavorites((prev) => [
        ...prev,
        {
          ownerId: user.uid,
          countryCode: country.cca3,
          countryName: country.name,
          region: country.region,
        },
      ]);
    }
  };

  const handleToggleSaveArticle = async (entry: {
    articleId: string;
    title: string;
    url: string;
    category: string;
  }) => {
    if (!user) {
      showToast('Sign in on Saved & Workspace to save articles.');
      return;
    }
    if (savedArticleIds.has(entry.articleId)) {
      await removeSavedArticle(user.uid, entry.articleId);
      setSavedArticles((prev) => prev.filter((a) => a.articleId !== entry.articleId));
    } else {
      await saveArticleBookmark(user.uid, entry);
      setSavedArticles((prev) => [...prev, { ownerId: user.uid, ...entry }]);
    }
  };

  const handleToggleBookmarkEvent = async (ev: HistoricalEvent) => {
    if (!user) {
      showToast('Sign in on Saved & Workspace to bookmark timeline events.');
      return;
    }
    if (bookmarkedEventIds.has(ev.id)) {
      await removeBookmarkedEvent(user.uid, ev.id);
      setBookmarkedEvents((prev) => prev.filter((e) => e.eventId !== ev.id));
    } else {
      await saveBookmarkedEvent(user.uid, {
        eventId: ev.id,
        title: ev.title,
        era: ev.era,
        yearLabel: ev.yearLabel,
      });
      setBookmarkedEvents((prev) => [
        ...prev,
        {
          ownerId: user.uid,
          eventId: ev.id,
          title: ev.title,
          era: ev.era,
          yearLabel: ev.yearLabel,
        },
      ]);
    }
  };

  const handleExportComparisonToSheet = (title: string, rows: (string | number)[][]) => {
    if (!accessToken) {
      showToast('Sign in on Saved & Workspace to authorize Google Sheets export.');
      setActiveScreen('workspace');
      return;
    }
    setConfirmReq({
      title: 'Export Country Comparison to Google Sheets?',
      description: `Creates a new spreadsheet "${title}" in your Google Drive with ${rows.length - 1} country rows and verified reporting years.`,
      details: [
        `Spreadsheet Title: ${title}`,
        `Worksheet Tab: Country Comparison`,
        `Rows: ${rows.length - 1} countries`,
      ],
      confirmLabel: 'Create Google Sheet',
      onConfirm: async () => {
        const res = await createStudySpreadsheet(accessToken, title, 'Country Comparison', rows);
        showToast(`Exported comparison sheet (${res.spreadsheetId.slice(0, 8)}...).`);
      },
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#0A1628]">
        {mapsQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <AppNavigation
          activeScreen={activeScreen}
          onNavigate={setActiveScreen}
          onOpenLibraryTab={handleOpenLibraryTab}
          onOpenSearch={() => setSearchOpen(true)}
          uiTheme={uiTheme}
          onToggleTheme={toggleUiTheme}
          user={user}
        />

        <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 pt-6 sm:pt-8 pb-24 md:pb-12">
          <ErrorBoundary>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeScreen}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeScreen === 'atlas' && (
                  <AtlasHomeScreen
                    countries={countries}
                    countriesLoading={countriesLoading}
                    countriesError={countriesError}
                    selectedCountry={selectedCountry}
                    onSelectCountry={setSelectedCountry}
                    favoriteCodes={favoriteCodes}
                    onToggleFavorite={(c) => {
                      void handleToggleFavorite(c);
                    }}
                    mapTheme={mapTheme}
                    onChangeMapTheme={(t) => {
                      setMapTheme(t);
                      if (user) void updateUserPreferences(user.uid, { preferredMapTheme: t });
                    }}
                    activeContinent={activeContinent}
                    onChangeContinent={(cont) => {
                      setActiveContinent(cont);
                      if (user) void updateUserPreferences(user.uid, { preferredContinent: cont });
                    }}
                    onNavigate={setActiveScreen}
                    onOpenLibraryTab={handleOpenLibraryTab}
                    onPlayMedia={setActiveMedia}
                    onCompareCountry={(c) => {
                      setCompareCodes((prev) => {
                        const filtered = prev.filter((code) => code !== c.cca3);
                        return [c.cca3, ...filtered].slice(0, 3);
                      });
                      setActiveScreen('data');
                    }}
                    onAskAIWithCountry={(c) => {
                      setAiCountryName(c.name);
                      setAiInitialPrompt(
                        `Give a concise overview of ${c.name}'s geography, major historical borders, and key economic/human context.`
                      );
                      setActiveScreen('ai');
                    }}
                    onViewCountryNews={(c) => {
                      setNewsCountryFilter(c.name);
                      setActiveScreen('news');
                    }}
                  />
                )}

                {activeScreen === 'globe' && (
                  <ThreeGlobeScreen
                    countries={countries}
                    selectedCountry={selectedCountry}
                    onSelectCountry={setSelectedCountry}
                    onOpenOnAtlas={(c) => {
                      setSelectedCountry(c);
                      setActiveScreen('atlas');
                    }}
                    onAskAIWithCountry={(c) => {
                      setAiCountryName(c.name);
                      setAiInitialPrompt(
                        `Summarize ${c.name}'s strategic geography, historic border shifts, and role along regional trade corridors.`
                      );
                      setActiveScreen('ai');
                    }}
                  />
                )}

                {activeScreen === 'data' && (
                  <DataExplorerScreen
                    countries={countries}
                    initialCompareCodes={compareCodes}
                    isSignedIn={Boolean(user)}
                    onSaveComparison={async (title, codes, indicators) => {
                      if (!user) return;
                      await saveComparison(user.uid, { title, countryCodes: codes, indicators });
                      await loadUserCollections(user.uid);
                    }}
                    onExportComparisonToSheet={handleExportComparisonToSheet}
                  />
                )}

                {activeScreen === 'timeline' && (
                  <LearnTimelineScreen
                    countries={countries}
                    bookmarkedEventIds={bookmarkedEventIds}
                    onToggleBookmarkEvent={(ev) => {
                      void handleToggleBookmarkEvent(ev);
                    }}
                    onSelectCountryOnAtlas={(c) => {
                      setSelectedCountry(c);
                      setActiveScreen('atlas');
                    }}
                    onRecordQuizScore={async (res) => {
                      setQuizResults((prev) => [{ ownerId: user?.uid || 'local', ...res }, ...prev]);
                      if (user) {
                        await recordQuizResult(user.uid, res);
                        await loadUserCollections(user.uid);
                      }
                    }}
                    quizHistory={quizResults}
                    initialEventModal={pendingTimelineEvent}
                  />
                )}

                {activeScreen === 'game' && (
                  <WorldChallengeGameScreen
                    countries={countries}
                    onSelectCountryOnAtlas={(c) => {
                      setSelectedCountry(c);
                      setActiveScreen('atlas');
                    }}
                    onRecordQuizScore={async (res) => {
                      setQuizResults((prev) => [{ ownerId: user?.uid || 'local', ...res }, ...prev]);
                      if (user) {
                        await recordQuizResult(user.uid, res);
                        await loadUserCollections(user.uid);
                      }
                    }}
                  />
                )}

                {activeScreen === 'news' && (
                  <NewsScreen countries={countries} initialCountryFilter={newsCountryFilter} />
                )}

                {activeScreen === 'library' && (
                  <LibraryScreen
                    initialTab={libraryTab}
                    onPlayMedia={setActiveMedia}
                    onNavigate={setActiveScreen}
                    onOpenStoryboardInAI={() => {
                      setAiInitialPrompt(
                        'Outline a scene-by-scene 60-second Ministry of Epochs script, narrator lines, and map shot list about a remarkable historical border oddity.'
                      );
                      setActiveScreen('ai');
                    }}
                    savedArticleIds={savedArticleIds}
                    onToggleSaveArticle={(entry) => {
                      void handleToggleSaveArticle(entry);
                    }}
                  />
                )}

                {activeScreen === 'ai' && (
                  <EpochsAIScreen
                    countries={countries}
                    initialPrompt={aiInitialPrompt}
                    initialCountryName={aiCountryName}
                  />
                )}

                {activeScreen === 'voice' && <VoiceAudioStudioScreen />}

                {activeScreen === 'maps' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setActiveScreen('atlas')}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2 min-h-[40px] text-xs font-semibold text-[#07142B] hover:border-[#07142B]"
                      >
                        ← Back to Interactive Natural Earth World Atlas
                      </button>
                    </div>
                    <MapsScreen onPlayMedia={setActiveMedia} />
                  </div>
                )}

                {activeScreen === 'workspace' && (
                  <ProfileWorkspaceScreen
                    user={user}
                    accessToken={accessToken}
                    authBusy={authBusy}
                    onSignIn={handleSignIn}
                    onSignOut={handleSignOut}
                    countries={countries}
                    favorites={favorites}
                    savedArticles={savedArticles}
                    bookmarkedEvents={bookmarkedEvents}
                    savedComparisons={savedComparisons}
                    quizResults={quizResults}
                    onRemoveFavorite={async (code) => {
                      if (!user) return;
                      await removeFavoriteCountry(user.uid, code);
                      setFavorites((prev) => prev.filter((f) => f.countryCode !== code));
                    }}
                    onRemoveArticle={async (id) => {
                      if (!user) return;
                      await removeSavedArticle(user.uid, id);
                      setSavedArticles((prev) => prev.filter((a) => a.articleId !== id));
                    }}
                    onRemoveEvent={async (id) => {
                      if (!user) return;
                      await removeBookmarkedEvent(user.uid, id);
                      setBookmarkedEvents((prev) => prev.filter((e) => e.eventId !== id));
                    }}
                    onDeleteComparison={async (id) => {
                      if (!user) return;
                      await deleteComparison(user.uid, id);
                      setSavedComparisons((prev) => prev.filter((c) => c.id !== id));
                    }}
                    onOpenCountryOnAtlas={(code) => {
                      const match = countries.find((c) => c.cca3 === code);
                      if (match) setSelectedCountry(match);
                      setActiveScreen('atlas');
                    }}
                    onOpenComparison={(codes) => {
                      setCompareCodes(codes);
                      setActiveScreen('data');
                    }}
                    onRequestConfirm={setConfirmReq}
                  />
                )}

                {activeScreen === 'about' && <AboutScreen onNavigate={setActiveScreen} />}
                {activeScreen === 'contact' && <ContactScreen />}
              </motion.div>
            </AnimatePresence>
          </ErrorBoundary>
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="border-t border-slate-200 bg-white pb-20 md:pb-6 pt-6 px-4 sm:px-6">
          <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-2.5">
              <img
                src={BRAND_INFO.logoSrc}
                alt="Ministry of Epochs"
                className="h-6 w-6 rounded-full border border-[#D4AF37]/60"
              />
              <span className="font-medium text-[#07142B]">
                {BRAND_INFO.name} · {BRAND_INFO.tagline}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => handleOpenLibraryTab('videos')}
                className="hover:text-[#07142B] transition-colors"
              >
                Videos
              </button>
              <button
                type="button"
                onClick={() => handleOpenLibraryTab('shorts')}
                className="hover:text-[#07142B] transition-colors"
              >
                Shorts
              </button>
              <button
                type="button"
                onClick={() => handleOpenLibraryTab('articles')}
                className="hover:text-[#07142B] transition-colors"
              >
                Articles
              </button>
              <button
                type="button"
                onClick={() => setActiveScreen('about')}
                className="hover:text-[#07142B] transition-colors"
              >
                About
              </button>
              <button
                type="button"
                onClick={() => setActiveScreen('contact')}
                className="hover:text-[#07142B] transition-colors"
              >
                Contact
              </button>
              <a
                href={BRAND_LINKS.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#07142B] transition-colors"
              >
                <span>Website</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <a
                href={BRAND_LINKS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#07142B] transition-colors"
              >
                <span>YouTube</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <a
                href={`mailto:${BRAND_LINKS.email}`}
                className="hover:text-[#07142B] transition-colors"
              >
                {BRAND_LINKS.email}
              </a>
            </div>
          </div>
        </footer>

        {/* Toast Notification */}
        {toastMsg && (
          <div
            role="status"
            className="fixed bottom-20 md:bottom-6 right-4 z-50 rounded-xl bg-[#07142B] px-4 py-3 text-xs font-medium text-[#E7C86E] shadow-xl border border-[#D4AF37]/40"
          >
            {toastMsg}
          </div>
        )}

        {/* Offline Connectivity Indicator */}
        {!isOnline && (
          <div
            role="status"
            className="fixed bottom-16 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#07142B] px-3.5 py-2 text-xs font-medium text-[#E7C86E] shadow-xl"
          >
            <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Offline mode — cached archive available</span>
          </div>
        )}

        {/* Modals */}
        <GlobalSearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          countries={countries}
          onSelectCountry={setSelectedCountry}
          onSelectEvent={(ev) => setPendingTimelineEvent(ev)}
          onNavigate={setActiveScreen}
          onAskAIWithTopic={(topic) => {
            setAiInitialPrompt(topic);
            setActiveScreen('ai');
          }}
        />

        <WorkspaceConfirmModal
          request={confirmReq}
          isBusy={confirmBusy}
          onCancel={() => setConfirmReq(null)}
          onConfirm={async () => {
            if (!confirmReq) return;
            setConfirmBusy(true);
            try {
              await confirmReq.onConfirm();
              setConfirmReq(null);
            } catch (err: unknown) {
              showToast(err instanceof Error ? err.message : 'Workspace operation failed.');
            } finally {
              setConfirmBusy(false);
            }
          }}
        />

        <VideoPlayerModal media={activeMedia} onClose={() => setActiveMedia(null)} />
      </div>
    </MotionConfig>
  );
}
