import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Clock,
  Compass,
  ExternalLink,
  FolderSync,
  Gamepad2,
  Globe,
  Globe2,
  Info,
  Languages,
  Mail,
  MapPin,
  Menu,
  Moon,
  Newspaper,
  Search,
  Sparkles,
  Sun,
  UserCircle2,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { BRAND_INFO, BRAND_LINKS } from '../data/catalog';
import { UITheme } from '../types/platform';
import { PWAInstallButton } from './PWAInstallButton';

export type AppScreen =
  | 'atlas'
  | 'globe'
  | 'data'
  | 'timeline'
  | 'game'
  | 'news'
  | 'library'
  | 'ai'
  | 'voice'
  | 'maps'
  | 'workspace'
  | 'about'
  | 'contact';

interface AppNavigationProps {
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  onOpenLibraryTab?: (tab: 'articles' | 'videos' | 'shorts' | 'desk') => void;
  onOpenSearch: () => void;
  uiTheme: UITheme;
  onToggleTheme: () => void;
  user: User | null;
}

const DESKTOP_NAV_ITEMS: { id: AppScreen; label: string }[] = [
  { id: 'atlas', label: 'Atlas' },
  { id: 'globe', label: '3D Globe' },
  { id: 'data', label: 'Data' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'game', label: 'Game' },
  { id: 'library', label: 'Media & Blogs' },
  { id: 'ai', label: 'Epochs AI' },
  { id: 'voice', label: 'Voice Lab' },
  { id: 'workspace', label: 'Saved' },
];

const DRAWER_ITEMS: {
  id: AppScreen;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'atlas', label: 'World Atlas & Home', icon: Globe },
  { id: 'globe', label: '3D Armillary Globe', icon: Globe2 },
  { id: 'game', label: 'World Knowledge Challenge', icon: Gamepad2 },
  { id: 'data', label: 'Data & Country Compare', icon: BarChart3 },
  { id: 'timeline', label: 'Timeline & Quizzes', icon: Clock },
  { id: 'news', label: 'World in Focus (News)', icon: Newspaper },
  { id: 'library', label: 'Videos, Shorts & Blogs', icon: BookOpen },
  { id: 'maps', label: 'Google Maps Explorer', icon: MapPin },
  { id: 'ai', label: 'Epochs AI Adviser', icon: Sparkles },
  { id: 'voice', label: 'Live Translator & Audio Lab', icon: Languages },
  { id: 'workspace', label: 'Saved & Google Workspace', icon: FolderSync },
  { id: 'about', label: 'About Ministry of Epochs', icon: Info },
  { id: 'contact', label: 'Contact & Channels', icon: Mail },
];

const BOTTOM_BAR_ITEMS: {
  id: AppScreen;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'atlas', label: 'Atlas', icon: Compass },
  { id: 'globe', label: '3D Globe', icon: Globe2 },
  { id: 'game', label: 'Game', icon: Gamepad2 },
  { id: 'library', label: 'Media', icon: BookOpen },
  { id: 'ai', label: 'Epochs AI', icon: Sparkles },
];

export const AppNavigation: React.FC<AppNavigationProps> = ({
  activeScreen,
  onNavigate,
  onOpenLibraryTab,
  onOpenSearch,
  uiTheme,
  onToggleTheme,
  user,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleSelect = (screen: AppScreen) => {
    onNavigate(screen);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Midnight Navy Top Editorial Bar */}
      <header className="sticky top-0 z-30 h-[56px] md:h-16 border-b border-[#D4AF37]/25 bg-[#07142B] text-white shadow-sm">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-2 md:gap-4 px-4 sm:px-6">
          {/* Zone 1: Brand Crest */}
          <button
            type="button"
            onClick={() => handleSelect('atlas')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-lg"
          >
            <img
              src={BRAND_INFO.logoSrc}
              alt="Ministry of Epochs crest"
              className="h-8 w-8 md:h-9 md:w-9 rounded-full object-cover border border-[#D4AF37]/60 shrink-0"
            />
            <span className="font-serif-editorial text-lg md:text-xl font-bold tracking-tight text-white whitespace-nowrap">
              {BRAND_INFO.name}
            </span>
          </button>

          {/* Zone 2: Desktop Single-Line Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-4 text-xs font-medium"
          >
            {DESKTOP_NAV_ITEMS.map((item) => {
              const isActive =
                activeScreen === item.id ||
                (item.id === 'atlas' && activeScreen === 'maps');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded ${
                    isActive
                      ? 'text-[#E7C86E]'
                      : 'text-slate-200 hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#D4AF37]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Global Search, Theme Toggle, Account & Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#142F5C]/70 px-2.5 sm:px-3 py-2 min-h-[40px] text-xs font-medium text-slate-100 hover:border-[#D4AF37]/60 transition-colors"
              aria-label="Search across countries, timeline, and media"
            >
              <Search className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              title={
                uiTheme === 'navy-gold'
                  ? 'Switch to Reading Mode (Light)'
                  : 'Switch to Dark Navy & Gold Theme'
              }
              aria-label={
                uiTheme === 'navy-gold'
                  ? 'Switch to Reading Mode Light'
                  : 'Switch to Dark Navy and Gold'
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#142F5C]/70 px-2.5 py-2 min-h-[40px] text-xs font-medium text-[#E7C86E] hover:border-[#D4AF37]/60 transition-colors"
            >
              {uiTheme === 'navy-gold' ? (
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span className="hidden md:inline">
                {uiTheme === 'navy-gold' ? 'Reading' : 'Navy'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelect('workspace')}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#142F5C] px-2.5 sm:px-3 py-2 min-h-[40px] text-xs font-medium text-[#E7C86E] hover:border-[#D4AF37] transition-colors"
              title="Account & Google Workspace"
            >
              <UserCircle2 className="w-4 h-4" aria-hidden="true" />
              <span className="max-w-[84px] truncate">
                {user ? user.displayName?.split(' ')[0] || 'Account' : 'Sign in'}
              </span>
            </button>

            <PWAInstallButton variant="header" />

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="xl:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mr-2 rounded-xl text-white hover:bg-white/10 transition-colors"
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-Over Mobile & Tablet Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 xl:hidden flex justify-end bg-slate-950/65 backdrop-blur-xs"
          onClick={() => setDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="flex h-full w-full max-w-[320px] flex-col border-l border-[#D4AF37]/30 bg-[#07142B] p-5 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <img
                  src={BRAND_INFO.logoSrc}
                  alt="Ministry of Epochs"
                  className="h-9 w-9 rounded-full border border-[#D4AF37]/50"
                />
                <div>
                  <p className="font-serif-editorial text-lg font-bold leading-tight">
                    {BRAND_INFO.name}
                  </p>
                  <p className="text-[11px] text-slate-400">World Knowledge Platform</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-white/10"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Direct Content Library Quick Pills */}
            {onOpenLibraryTab && (
              <div className="mt-3 grid grid-cols-3 gap-1.5 pb-3 border-b border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    onOpenLibraryTab('videos');
                    setDrawerOpen(false);
                  }}
                  className="rounded-lg border border-[#D4AF37]/30 bg-[#142F5C] py-2 text-[11px] font-semibold text-[#E7C86E]"
                >
                  Videos
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenLibraryTab('shorts');
                    setDrawerOpen(false);
                  }}
                  className="rounded-lg border border-[#D4AF37]/30 bg-[#142F5C] py-2 text-[11px] font-semibold text-[#E7C86E]"
                >
                  Shorts
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenLibraryTab('articles');
                    setDrawerOpen(false);
                  }}
                  className="rounded-lg border border-[#D4AF37]/30 bg-[#142F5C] py-2 text-[11px] font-semibold text-[#E7C86E]"
                >
                  Articles
                </button>
              </div>
            )}

            <nav className="mt-3 flex-1 space-y-1 overflow-y-auto" aria-label="All sections">
              {DRAWER_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeScreen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 min-h-[44px] text-left text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#D4AF37]/15 text-[#E7C86E] border border-[#D4AF37]/40'
                        : 'text-slate-200 hover:bg-white/8 hover:text-white border border-transparent'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#D4AF37]' : 'text-slate-400'}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-white/10 space-y-2">
              <button
                type="button"
                onClick={onToggleTheme}
                className="flex w-full items-center justify-between rounded-xl border border-white/15 bg-[#142F5C] px-4 py-2.5 min-h-[44px] text-xs font-semibold text-[#E7C86E]"
              >
                <span>
                  {uiTheme === 'navy-gold' ? 'Switch to Reading Mode (Light)' : 'Switch to Dark Navy & Gold'}
                </span>
                {uiTheme === 'navy-gold' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <a
                href={BRAND_LINKS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-between rounded-xl bg-[#D4AF37] px-4 py-2.5 min-h-[44px] text-sm font-semibold text-[#07142B] hover:bg-[#E7C86E] transition-colors"
              >
                <span>YouTube Channel</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={BRAND_LINKS.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-between rounded-xl border border-white/15 bg-[#142F5C] px-4 py-2.5 min-h-[44px] text-sm font-medium text-white hover:border-[#D4AF37]/50 transition-colors"
              >
                <span>WordPress Website</span>
                <ExternalLink className="w-4 h-4 text-slate-300" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Thumb Navigation */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#D4AF37]/25 bg-[#07142B]/98 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-5 h-[56px] items-center">
          {BOTTOM_BAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative flex flex-col items-center justify-center h-full min-h-[44px] px-1 transition-colors ${
                  isActive ? 'text-[#E7C86E]' : 'text-slate-400 hover:text-white'
                }`}
              >
                {isActive && (
                  <span
                    className="absolute top-0 inset-x-3 h-[2px] rounded-full bg-[#D4AF37]"
                    aria-hidden="true"
                  />
                )}
                <Icon className="w-[19px] h-[19px]" aria-hidden="true" />
                <span className="mt-0.5 text-[10px] font-medium tracking-tight truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
