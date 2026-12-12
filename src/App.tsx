import React, { useState } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'motion/react';
import { WifiOff, ExternalLink } from 'lucide-react';
import { AppNavigation, AppScreen } from './components/AppNavigation';
import { VideoPlayerModal, ActiveMediaPreview } from './components/VideoPlayerModal';
import { HomeScreen } from './screens/HomeScreen';
import { VideosScreen } from './screens/VideosScreen';
import { ShortsScreen } from './screens/ShortsScreen';
import { ResearchScreen } from './screens/ResearchScreen';
import { AboutScreen } from './screens/AboutScreen';
import { ContactScreen } from './screens/ContactScreen';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { BRAND_INFO, BRAND_LINKS } from './data/catalog';

export default function App() {
  const [activeScreen, setActiveScreen] = useState<AppScreen>('home');
  const [activeMedia, setActiveMedia] = useState<ActiveMediaPreview | null>(null);
  const isOnline = useOnlineStatus();

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#040914] text-[#F5F2EB]">
        <AppNavigation activeScreen={activeScreen} onNavigate={setActiveScreen} />

        {/* Main Viewport Container — extra bottom padding on mobile for 56px thumb tab bar */}
        <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 pt-6 sm:pt-10 pb-24 md:pb-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeScreen}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeScreen === 'home' && (
                <HomeScreen onNavigate={setActiveScreen} onPlayMedia={setActiveMedia} />
              )}
              {activeScreen === 'videos' && (
                <VideosScreen onNavigate={setActiveScreen} onPlayMedia={setActiveMedia} />
              )}
              {activeScreen === 'shorts' && <ShortsScreen onPlayMedia={setActiveMedia} />}
              {activeScreen === 'research' && <ResearchScreen onPlayMedia={setActiveMedia} />}
              {activeScreen === 'about' && <AboutScreen onNavigate={setActiveScreen} />}
              {activeScreen === 'contact' && <ContactScreen />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Quiet Editorial Footer (visible above mobile bottom nav) */}
        <footer className="border-t border-white/10 bg-[#071124]/60 pb-20 md:pb-6 pt-6 px-4 sm:px-6">
          <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#8B98B0]">
            <div className="flex items-center gap-2.5">
              <img
                src={BRAND_INFO.logoSrc}
                alt="Ministry of Epochs"
                className="h-6 w-6 rounded-full border border-[#D4AF37]/40"
              />
              <span>
                {BRAND_INFO.name} · {BRAND_INFO.tagline}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href={BRAND_LINKS.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#E7C86E] transition-colors"
              >
                <span>Website</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <a
                href={BRAND_LINKS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#E7C86E] transition-colors"
              >
                <span>YouTube</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <a
                href={BRAND_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#E7C86E] transition-colors"
              >
                <span>Instagram</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <a
                href={`mailto:${BRAND_LINKS.email}`}
                className="hover:text-[#E7C86E] transition-colors"
              >
                {BRAND_LINKS.email}
              </a>
            </div>
          </div>
        </footer>

        {/* Offline Connectivity Indicator */}
        {!isOnline && (
          <div
            role="status"
            className="fixed bottom-16 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#071124] px-3.5 py-2 text-xs font-medium text-[#E7C86E] shadow-xl"
          >
            <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Offline mode — cached archive available</span>
          </div>
        )}

        {/* In-App YouTube Player Modal */}
        <VideoPlayerModal media={activeMedia} onClose={() => setActiveMedia(null)} />
      </div>
    </MotionConfig>
  );
}
