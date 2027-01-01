import React, { useEffect, useState } from 'react';
import { Language } from '../types';

interface AppSplashScreenProps {
  language: Language;
}

const SPLASH_SESSION_KEY = 'zad_splash_shown_v2';

export const AppSplashScreen: React.FC<AppSplashScreenProps> = ({ language }) => {
  const [visible, setVisible] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SPLASH_SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // ignore
    }
    // Comfortable medium pace (~3.2s hold + 0.65s smooth fade-out)
    const fadeTimer = window.setTimeout(() => setFading(true), 3200);
    const hideTimer = window.setTimeout(() => setVisible(false), 3850);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible) return null;

  const dismiss = () => {
    setFading(true);
    window.setTimeout(() => setVisible(false), 360);
  };

  return (
    <div
      role="presentation"
      onClick={dismiss}
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className={`fixed inset-0 z-[99999] flex flex-col items-center justify-center select-none transition-opacity duration-700 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 24%, #0E6D76 0%, #063840 46%, #031B22 100%)',
      }}
    >
      <style>{`
        @keyframes zad-splash-bar-fill {
          0% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }
        @keyframes zad-splash-emblem-in {
          0% { opacity: 0; transform: scale(0.86) translateY(14px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes zad-splash-aura {
          0%, 100% { opacity: 0.28; transform: translate(-50%, -50%) scale(0.95); }
          50% { opacity: 0.52; transform: translate(-50%, -50%) scale(1.12); }
        }
      `}</style>

      {/* Subtle geometric golden glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none overflow-hidden"
      >
        <div
          className="absolute top-1/2 left-1/2 w-[380px] h-[380px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(242, 198, 92, 0.55) 0%, rgba(16, 185, 129, 0.18) 55%, transparent 75%)',
            animation: 'zad-splash-aura 3.4s ease-in-out infinite',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg width='84' height='84' viewBox='0 0 84 84' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='%23FDE68A' stroke-width='1'%3E%3Cpath d='M42 0L52 32L84 42L52 52L42 84L32 52L0 42L32 32Z'/%3E%3Ccircle cx='42' cy='42' r='11'/%3E%3C/g%3E%3C/svg%3E\")",
            backgroundSize: '84px 84px',
          }}
        />
      </div>

      {/* Main Emblem */}
      <div
        className="relative z-10 flex flex-col items-center text-center px-6 space-y-5"
        style={{ animation: 'zad-splash-emblem-in 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
      >
        <div
          className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-[32px] p-1 shadow-2xl"
          style={{
            background:
              'linear-gradient(145deg, rgba(253,230,138,0.85), rgba(16,185,129,0.35), rgba(217,155,38,0.85))',
            boxShadow:
              '0 20px 60px rgba(0,0,0,0.55), 0 0 42px rgba(242,198,92,0.3)',
          }}
        >
          <img
            src="/pwa-512x512.png"
            alt="زاد المسلم"
            className="w-full h-full object-cover rounded-[28px]"
          />
        </div>

        <div className="space-y-1.5">
          <h1
            className="font-arabic-ornate text-4xl sm:text-5xl tracking-wide drop-shadow-md"
            style={{ color: '#FDE68A' }}
          >
            {language === 'ar'
              ? 'زاد المسلم'
              : language === 'fr'
                ? 'Zad Al-Muslim'
                : 'Zad Al-Muslim'}
          </h1>
          <p className="text-xs sm:text-sm font-medium text-teal-100/85">
            {language === 'ar'
              ? 'المصحف الشريف • الأذكار • مواقيت الصلاة والأذان'
              : language === 'fr'
                ? 'Saint Coran • Adhkar • Prières & Adhan'
                : 'Holy Quran • Adhkar • Prayer Times & Adhan'}
          </p>
        </div>

        {/* Smooth medium-pace progress bar (3.2s) */}
        <div className="w-48 h-1.5 rounded-full bg-white/15 overflow-hidden mt-3">
          <div
            className="h-full rounded-full origin-right"
            style={{
              width: '100%',
              transformOrigin: language === 'ar' ? 'right center' : 'left center',
              background:
                'linear-gradient(90deg, #10B981 0%, #FDE68A 50%, #0EA5E9 100%)',
              animation: 'zad-splash-bar-fill 3.2s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards',
            }}
          />
        </div>

        <p className="text-[11px] text-white/60 pt-1">
          {language === 'ar' ? 'اضغط للتخطي' : language === 'fr' ? 'Appuyer pour passer' : 'Tap to skip'}
        </p>
      </div>
    </div>
  );
};
