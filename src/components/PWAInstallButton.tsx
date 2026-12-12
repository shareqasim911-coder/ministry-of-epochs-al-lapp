import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'full';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleAction = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'header' ? (
        <button
          type="button"
          onClick={handleAction}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/45 bg-[#D4AF37]/10 px-3 py-1.5 min-h-[40px] text-xs font-medium text-[#E7C86E] hover:bg-[#D4AF37]/20 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          aria-label="Install Ministry of Epochs App"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Install App</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleAction}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/50 bg-[#D4AF37]/12 px-5 py-3 min-h-[44px] text-sm font-medium text-[#E7C86E] hover:bg-[#D4AF37]/20 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
        >
          <Smartphone className="w-4 h-4" aria-hidden="true" />
          <span>{isInstallable ? 'Install Mobile App' : 'Add to Home Screen'}</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#D4AF37]/30 bg-[#071124] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="pwa-guide-title" className="text-2xl font-semibold text-[#F5F2EB]">
                  Install Ministry of Epochs
                </h3>
                <p className="mt-1 text-xs text-[#8B98B0]">
                  Progressive Web App · Android & iOS
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="min-h-[44px] min-w-[44px] -mt-2 -mr-2 flex items-center justify-center rounded-lg text-[#C8C2B4] hover:text-[#F5F2EB] hover:bg-white/5"
                aria-label="Close installation guide"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-[#C8C2B4] leading-relaxed">
              {isIOS ? (
                <>
                  <p>1. Tap the <strong className="text-[#F5F2EB]">Share</strong> button in the Safari toolbar.</p>
                  <p>2. Scroll down and select <strong className="text-[#F5F2EB]">Add to Home Screen</strong>.</p>
                  <p>3. Confirm <strong className="text-[#F5F2EB]">Add</strong> to launch Ministry of Epochs as a standalone app.</p>
                </>
              ) : (
                <>
                  <p>1. Open this app in <strong className="text-[#F5F2EB]">Google Chrome</strong> or <strong className="text-[#F5F2EB]">Microsoft Edge</strong> (outside embedded preview frames).</p>
                  <p>2. Tap the browser menu (<strong className="text-[#F5F2EB]">⋮</strong>) and choose <strong className="text-[#F5F2EB]">Install app</strong> or <strong className="text-[#F5F2EB]">Add to Home screen</strong>.</p>
                  <p>3. The official Ministry of Epochs crest icon will appear on your Android home screen and launch in full-screen standalone mode.</p>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[44px] rounded-xl bg-[#D4AF37] px-4 py-2.5 text-sm font-semibold text-[#040914] hover:bg-[#E7C86E] transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
