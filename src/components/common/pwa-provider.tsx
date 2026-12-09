'use client';

import React, { useEffect, useState } from 'react';
import { Download, X, Smartphone, CheckCircle2 } from 'lucide-react';

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // 1. Register Service Worker globally for PWA capability & push notifications
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('/sw.js', { scope: '/' })
          .then((reg) => {
            console.log('[PWA] Service Worker registered with scope:', reg.scope);
          })
          .catch((err) => {
            console.warn('[PWA] Service Worker registration failed:', err);
          });
      });
    }

    // 2. Detect Standalone / Already Installed mode
    if (typeof window !== 'undefined') {
      const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true;
      setIsStandalone(standalone);

      // Detect iOS Safari (which doesn't support beforeinstallprompt)
      const userAgent = window.navigator.userAgent.toLowerCase();
      const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
      setIsIOS(isIosDevice);

      // Check if user dismissed prompt recently
      const dismissedUntil = localStorage.getItem('thalf_pwa_dismissed_until');
      const isDismissed = dismissedUntil && Date.now() < parseInt(dismissedUntil, 10);

      // 3. Listen for Android / Chrome install prompt
      const handleBeforeInstallPrompt = (e: Event) => {
        e.preventDefault();
        setDeferredPrompt(e);
        if (!isDismissed && !standalone) {
          setShowBanner(true);
        }
      };

      window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

      return () => {
        window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      };
    }
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowBanner(false);
      setIsStandalone(true);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowBanner(false);
    // Suppress for 7 days
    if (typeof window !== 'undefined') {
      localStorage.setItem('thalf_pwa_dismissed_until', (Date.now() + 7 * 24 * 60 * 60 * 1000).toString());
    }
  };

  return (
    <>
      {children}

      {/* Floating PWA Install Prompt Banner */}
      {showBanner && !isStandalone && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 bg-[#1F1610] text-[#FAF7F2] border border-[#C5A059]/40 shadow-2xl p-4 transition-all duration-300 animate-slideUp">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-none bg-[#C5A059]/20 border border-[#C5A059]/50 flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5 text-[#C5A059]" />
              </div>
              <div>
                <h4 className="font-serif text-sm font-bold uppercase tracking-wider text-[#FAF7F2]">
                  Install THALF App
                </h4>
                <p className="text-[11px] text-[#D8C7B5] font-light leading-snug mt-0.5">
                  Experience smoother shopping, instant order updates & faster checkout.
                </p>
              </div>
            </div>
            <button
              onClick={handleDismiss}
              className="text-[#D8C7B5]/60 hover:text-[#FAF7F2] p-1 -mt-1 -mr-1 transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-end space-x-2 pt-2 border-t border-[#D8C7B5]/10">
            <button
              onClick={handleDismiss}
              className="px-3 py-1.5 text-[10px] uppercase font-bold tracking-wider text-[#D8C7B5]/70 hover:text-[#FAF7F2] transition-colors"
            >
              Not Now
            </button>
            <button
              onClick={handleInstallClick}
              className="px-4 py-1.5 bg-[#C5A059] text-[#1F1610] hover:bg-[#C5A059]/90 text-[10px] uppercase font-bold tracking-wider transition-all flex items-center space-x-1.5 shadow-md"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install App</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
