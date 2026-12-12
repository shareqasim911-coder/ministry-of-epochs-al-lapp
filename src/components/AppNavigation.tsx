import React, { useState } from 'react';
import {
  BookOpen,
  Clapperboard,
  ExternalLink,
  Film,
  Home,
  Info,
  Mail,
  Menu,
  X,
} from 'lucide-react';
import { BRAND_INFO, BRAND_LINKS } from '../data/catalog';
import { PWAInstallButton } from './PWAInstallButton';

export type AppScreen = 'home' | 'videos' | 'shorts' | 'research' | 'about' | 'contact';

interface AppNavigationProps {
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

const ALL_NAV_ITEMS: { id: AppScreen; label: string; mobileLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', mobileLabel: 'Home', icon: Home },
  { id: 'videos', label: 'Videos', mobileLabel: 'Videos', icon: Film },
  { id: 'shorts', label: 'Shorts', mobileLabel: 'Shorts', icon: Clapperboard },
  { id: 'research', label: 'Research & Blogs', mobileLabel: 'Research', icon: BookOpen },
  { id: 'about', label: 'About', mobileLabel: 'About', icon: Info },
  { id: 'contact', label: 'Contact', mobileLabel: 'Contact', icon: Mail },
];

const BOTTOM_BAR_ITEMS = ALL_NAV_ITEMS.slice(0, 5);

export const AppNavigation: React.FC<AppNavigationProps> = ({ activeScreen, onNavigate }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleSelect = (screen: AppScreen) => {
    onNavigate(screen);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Top App Bar (follows 3-zone contract on desktop & compact 52px bar on mobile) */}
      <header className="sticky top-0 z-30 h-[52px] md:h-16 border-b border-[#D4AF37]/20 bg-[#071124]/92 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 md:gap-8 px-4 sm:px-6">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-lg"
          >
            <img
              src={BRAND_INFO.logoSrc}
              alt="Ministry of Epochs crest"
              className="h-8 w-8 md:h-9 md:w-9 rounded-full object-cover border border-[#D4AF37]/50 shrink-0"
            />
            <span className="font-serif-editorial text-lg md:text-xl font-bold tracking-tight text-[#F5F2EB] whitespace-nowrap">
              {BRAND_INFO.name}
            </span>
          </button>

          {/* Zone 2: Desktop Single-Line Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {ALL_NAV_ITEMS.map((item) => {
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded ${
                    isActive
                      ? 'text-[#E7C86E]'
                      : 'text-[#C8C2B4] hover:text-[#F5F2EB]'
                  }`}
                >
                  {item.id === 'research' ? 'Research' : item.label}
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

          {/* Zone 3: Primary Action & Mobile Drawer Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton variant="header" />
            <a
              href={BRAND_LINKS.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37] px-3.5 py-2 min-h-[40px] text-xs font-semibold text-[#040914] hover:bg-[#E7C86E] transition-colors whitespace-nowrap shrink-0"
            >
              <span>YouTube</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mr-2 rounded-xl text-[#F5F2EB] hover:bg-white/8 transition-colors"
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Menu Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex justify-end bg-black/70 backdrop-blur-sm"
          onClick={() => setDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <div
            className="flex h-full w-full max-w-[300px] flex-col border-l border-[#D4AF37]/25 bg-[#071124] p-5 shadow-2xl"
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
                  <p className="font-serif-editorial text-lg font-bold text-[#F5F2EB] leading-tight">
                    {BRAND_INFO.name}
                  </p>
                  <p className="text-[11px] text-[#8B98B0]">Editorial Archive</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#C8C2B4] hover:text-[#F5F2EB] hover:bg-white/8"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="mt-4 flex-1 space-y-1 overflow-y-auto" aria-label="Mobile menu screens">
              {ALL_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeScreen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 min-h-[48px] text-left text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#D4AF37]/15 text-[#E7C86E] border border-[#D4AF37]/35'
                        : 'text-[#C8C2B4] hover:bg-white/5 hover:text-[#F5F2EB] border border-transparent'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#D4AF37]' : 'text-[#8B98B0]'}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <a
                href={BRAND_LINKS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-between rounded-xl bg-[#D4AF37] px-4 py-3 min-h-[44px] text-sm font-semibold text-[#040914] hover:bg-[#E7C86E] transition-colors"
              >
                <span>YouTube Channel</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={BRAND_LINKS.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-between rounded-xl border border-white/12 bg-[#0D1B35] px-4 py-3 min-h-[44px] text-sm font-medium text-[#F5F2EB] hover:border-[#D4AF37]/40 transition-colors"
              >
                <span>WordPress Website</span>
                <ExternalLink className="w-4 h-4 text-[#8B98B0]" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Android-Style Fixed Bottom Navigation Bar (mobile only, 56px height) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#D4AF37]/20 bg-[#071124]/95 backdrop-blur-md pb-safe"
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
                className={`relative flex flex-col items-center justify-center h-full min-h-[44px] px-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                  isActive ? 'text-[#E7C86E]' : 'text-[#8B98B0] hover:text-[#F5F2EB]'
                }`}
              >
                {isActive && (
                  <span
                    className="absolute top-0 inset-x-4 h-[2px] rounded-full bg-[#D4AF37]"
                    aria-hidden="true"
                  />
                )}
                <Icon className="w-[20px] h-[20px]" aria-hidden="true" />
                <span className="mt-0.5 text-[10px] font-medium tracking-tight truncate max-w-full">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
