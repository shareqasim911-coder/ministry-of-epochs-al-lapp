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
      <section className="rounded-3xl bg-[#07142B] text-white p-6 sm:p-10 border border-[#D4AF37]/25 shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 space-y-4">
            <p className="text-xs font-semibold text-[#E7C86E]">About the Brand</p>
            <h1 className="font-serif-editorial text-3xl sm:text-5xl font-bold text-balance">
              {BRAND_INFO.name}
            </h1>
            <p className="font-serif-editorial text-xl sm:text-2xl italic text-[#E7C86E]">
              “{BRAND_INFO.tagline}”
            </p>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
              {BRAND_INFO.about.intro}
            </p>
          </div>

          <div className="md:col-span-4 flex justify-center md:justify-end">
            <div className="rounded-full p-2 border border-[#D4AF37]/45 bg-[#040B1A]">
              <img
                src={BRAND_INFO.logoSrc}
                alt="Ministry of Epochs Official Emblem"
                className="h-32 w-32 sm:h-40 sm:w-40 rounded-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-[#B5851F]">
            <Globe className="w-4 h-4" aria-hidden="true" />
            <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
              What We Explore
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            {BRAND_INFO.about.whatWeExplore}
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-[#B5851F]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
              Mission & Standards
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            {BRAND_INFO.about.mission}
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-[#B5851F]">
            <Compass className="w-4 h-4" aria-hidden="true" />
            <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
              Vision: Go Deeper
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            {BRAND_INFO.about.vision}
          </p>
        </article>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
            Follow the Story Across Platforms
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Read the official About page on WordPress, watch documentaries on YouTube, or install this Progressive Web App on your mobile device.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <PWAInstallButton variant="full" />

          <a
            href={BRAND_LINKS.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#07142B] px-4 py-3 min-h-[44px] text-sm font-semibold text-white hover:bg-[#142F5C] transition-colors"
          >
            <span>Visit YouTube Channel</span>
            <ExternalLink className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
          </a>

          <a
            href={BRAND_LINKS.wordpressAbout}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 min-h-[44px] text-sm font-medium text-[#07142B] hover:border-[#07142B]"
          >
            <span>Official About Page</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C99A2E] bg-[#FFFBEB] px-4 py-3 min-h-[44px] text-sm font-semibold text-[#07142B]"
          >
            <span>Contact Us</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
