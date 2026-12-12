import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Globe, Mail, Share2, Youtube } from 'lucide-react';
import { BRAND_INFO, BRAND_LINKS } from '../data/catalog';

export const ContactScreen: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(BRAND_LINKS.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored if clipboard unavailable
    }
  };

  const officialChannels = [
    {
      name: 'Official Website',
      handle: 'ministryofepochs.wordpress.com',
      description: 'Companion articles, maps, and research desk archives.',
      url: BRAND_LINKS.website,
      icon: Globe,
    },
    {
      name: 'YouTube',
      handle: '@MinistryofEpochs',
      description: 'Documentaries, visual essays, and educational Shorts.',
      url: BRAND_LINKS.youtube,
      icon: Youtube,
    },
    {
      name: 'Instagram',
      handle: '@ministryofepochs',
      description: 'Visual dispatches, reels, and historical map highlights.',
      url: BRAND_LINKS.instagram,
      icon: Share2,
    },
    {
      name: 'Facebook',
      handle: 'Ministry of Epochs',
      description: 'Community updates and shared episode links.',
      url: BRAND_LINKS.facebook,
      icon: Share2,
    },
  ];

  return (
    <div className="space-y-10">
      {/* Screen Header */}
      <section className="border-b border-white/10 pb-6 space-y-2 max-w-2xl">
        <p className="text-xs font-medium text-[#D4AF37]">Get in Touch</p>
        <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F2EB]">
          Contact
        </h1>
        <p className="text-sm sm:text-base text-[#C8C2B4] leading-relaxed">
          For corrections, research suggestions, collaborations or questions about an episode, contact {BRAND_INFO.name} using the verified channels below.
        </p>
      </section>

      {/* Primary Email Card */}
      <section className="rounded-3xl border border-[#D4AF37]/30 bg-gradient-to-b from-[#0D1B35] to-[#071124] p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#D4AF37]">
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>Direct Channel Email</span>
            </div>
            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#F5F2EB] break-all">
              {BRAND_LINKS.email}
            </h2>
            <p className="text-sm text-[#C8C2B4]">
              Official correspondence address listed on ministryofepochs.wordpress.com/contact/
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={`mailto:${BRAND_LINKS.email}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-3 min-h-[44px] text-sm font-semibold text-[#040914] hover:bg-[#E7C86E] transition-colors whitespace-nowrap"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>Email the Channel</span>
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#0C1930] px-4 py-3 min-h-[44px] text-sm font-medium text-[#F5F2EB] hover:border-[#D4AF37]/50 transition-colors whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#E7C86E]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#8B98B0]" aria-hidden="true" />
                  <span>Copy Address</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Official Website & Social Profiles */}
      <section aria-labelledby="official-links-heading" className="space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2
            id="official-links-heading"
            className="font-serif-editorial text-2xl font-bold text-[#F5F2EB]"
          >
            Official Website & Social Channels
          </h2>
          <a
            href={BRAND_LINKS.wordpressContact}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#E7C86E] hover:text-[#F5F2EB] min-h-[44px] whitespace-nowrap"
          >
            <span>WordPress Contact Page</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {officialChannels.map((channel) => {
            const Icon = channel.icon;
            return (
              <a
                key={channel.name}
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start justify-between gap-4 rounded-2xl border border-white/10 bg-[#0C1930] p-5 hover:border-[#D4AF37]/45 hover:bg-[#10203C] transition-colors min-h-[104px]"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                    <h3 className="font-serif-editorial text-xl font-bold text-[#F5F2EB]">
                      {channel.name}
                    </h3>
                  </div>
                  <p className="text-sm font-medium text-[#E7C86E] truncate">
                    {channel.handle}
                  </p>
                  <p className="text-xs sm:text-sm text-[#C8C2B4] leading-relaxed">
                    {channel.description}
                  </p>
                </div>
                <ExternalLink
                  className="w-4 h-4 text-[#8B98B0] group-hover:text-[#E7C86E] shrink-0 mt-1"
                  aria-hidden="true"
                />
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
};
