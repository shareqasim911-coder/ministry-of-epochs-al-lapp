import React from 'react';
import { ArrowRight, Compass, ExternalLink, Globe, ShieldCheck } from 'lucide-react';
import { BRAND_INFO, BRAND_LINKS } from '../data/catalog';
import { AppScreen } from '../components/AppNavigation';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface AboutScreenProps {
  onNavigate: (screen: AppScreen) => void;
}

export const AboutScreen: React.FC<AboutScreenProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-10">
      {/* Header & Brand Introduction */}
      <section className="rounded-3xl border border-[#D4AF37]/25 bg-gradient-to-b from-[#0D1B35] to-[#071124] p-6 sm:p-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 space-y-4">
            <p className="text-xs font-medium text-[#D4AF37]">About the Brand</p>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F2EB] text-balance">
              {BRAND_INFO.name}
            </h1>
            <p className="font-serif-editorial text-xl sm:text-2xl italic text-[#E7C86E]">
              “{BRAND_INFO.tagline}”
            </p>
            <p className="text-sm sm:text-base text-[#C8C2B4] leading-relaxed max-w-2xl">
              {BRAND_INFO.about.intro}
            </p>
          </div>

          <div className="md:col-span-4 flex justify-center md:justify-end">
            <div className="rounded-full p-2 border border-[#D4AF37]/35 bg-[#040914]/75">
              <img
                src={BRAND_INFO.logoSrc}
                alt="Ministry of Epochs Official Emblem"
                className="h-32 w-32 sm:h-40 sm:w-40 rounded-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission, Vision, and Editorial Focus */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <article className="rounded-2xl border border-white/10 bg-[#0C1930] p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#D4AF37]">
            <Globe className="w-4 h-4" aria-hidden="true" />
            <h2 className="font-serif-editorial text-2xl font-bold text-[#F5F2EB]">
              What We Explore
            </h2>
          </div>
          <p className="text-sm text-[#C8C2B4] leading-relaxed">
            {BRAND_INFO.about.whatWeExplore}
          </p>
        </article>

        <article className="rounded-2xl border border-white/10 bg-[#0C1930] p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#D4AF37]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <h2 className="font-serif-editorial text-2xl font-bold text-[#F5F2EB]">
              Mission & Standards
            </h2>
          </div>
          <p className="text-sm text-[#C8C2B4] leading-relaxed">
            {BRAND_INFO.about.mission}
          </p>
        </article>

        <article className="rounded-2xl border border-white/10 bg-[#0C1930] p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#D4AF37]">
            <Compass className="w-4 h-4" aria-hidden="true" />
            <h2 className="font-serif-editorial text-2xl font-bold text-[#F5F2EB]">
              Vision: Go Deeper
            </h2>
          </div>
          <p className="text-sm text-[#C8C2B4] leading-relaxed">
            {BRAND_INFO.about.vision}
          </p>
        </article>
      </section>

      {/* Actions & Official About Links */}
      <section className="rounded-2xl border border-white/10 bg-[#071124] p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-serif-editorial text-2xl font-bold text-[#F5F2EB]">
            Follow the Story Across Platforms
          </h2>
          <p className="text-sm text-[#C8C2B4] leading-relaxed">
            Read the official About page on WordPress, watch episodes on YouTube, or install this Progressive Web App on your phone for instant access.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <PWAInstallButton variant="full" />

          <a
            href={BRAND_LINKS.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-3 min-h-[44px] text-sm font-semibold text-[#040914] hover:bg-[#E7C86E] transition-colors whitespace-nowrap"
          >
            <span>Visit YouTube Channel</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>

          <a
            href={BRAND_LINKS.wordpressAbout}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#0C1930] px-4 py-3 min-h-[44px] text-sm font-medium text-[#F5F2EB] hover:border-[#D4AF37]/45 transition-colors whitespace-nowrap"
          >
            <span>Official About Page</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#8B98B0]" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#0C1930] px-4 py-3 min-h-[44px] text-sm font-medium text-[#E7C86E] hover:border-[#D4AF37]/45 transition-colors whitespace-nowrap"
          >
            <span>Contact Us</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
