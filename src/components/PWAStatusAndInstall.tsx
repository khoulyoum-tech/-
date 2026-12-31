import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, Share, WifiOff, X } from 'lucide-react';
import { Language } from '../types';
import { UI_TEXT } from '../i18n/translations';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWA';

interface OfflineBannerProps {
  language: Language;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({ language }) => {
  const isOnline = useOnlineStatus();
  const [hydrated, setHydrated] = useState(false);
  const t = UI_TEXT[language].pwa;

  useEffect(() => {
    const id = window.setTimeout(() => setHydrated(true), 1500);
    return () => window.clearTimeout(id);
  }, []);

  if (!hydrated || isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl px-4 py-3 flex items-start sm:items-center gap-3"
      style={{
        backgroundColor: 'var(--gold-soft)',
        border: '1px solid var(--accent-gold)',
        color: 'var(--text-primary)',
      }}
    >
      <WifiOff
        className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0"
        style={{ color: 'var(--accent-gold)' }}
      />
      <div className="min-w-0 text-xs sm:text-sm leading-relaxed">
        <span className="font-bold">{t.offlineTitle}</span>
        <span className="mx-1.5 opacity-60">·</span>
        <span style={{ color: 'var(--text-secondary)' }}>{t.offlineBody}</span>
      </div>
    </div>
  );
};

interface PWAInstallButtonProps {
  language: Language;
  variant?: 'compact' | 'drawer';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  language,
  variant = 'compact',
}) => {
  const { canInstall, hasNativePrompt, isStandalone, isIOS, promptInstall } = usePWAInstall();
  const [showIOSModal, setShowIOSModal] = useState(false);
  const t = UI_TEXT[language].pwa;
  const closeLabel = UI_TEXT[language].actions.close;

  const handleInstallClick = async () => {
    if (hasNativePrompt) {
      await promptInstall();
      return;
    }
    if (isIOS) {
      setShowIOSModal(true);
    }
  };

  if (variant === 'compact') {
    if (!canInstall) return null;
    return (
      <>
        <button
          type="button"
          onClick={handleInstallClick}
          className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2 whitespace-nowrap transition-colors"
          style={{
            backgroundColor: 'var(--bg-surface-alt)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <Download className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
          <span>{t.installBtn}</span>
        </button>

        {showIOSModal && (
          <IOSInstallModal
            title={t.iosGuideTitle}
            step1={t.iosGuideStep1}
            step2={t.iosGuideStep2}
            closeLabel={closeLabel}
            onClose={() => setShowIOSModal(false)}
          />
        )}
      </>
    );
  }

  return (
    <div
      className="rounded-2xl p-4 space-y-3"
      style={{
        backgroundColor: 'var(--bg-surface-alt)',
        border: '1px solid var(--border-subtle)',
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold">{t.installDrawerTitle}</div>
          <div className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {t.installDrawerSubtitle}
          </div>
        </div>
      </div>

      {isStandalone ? (
        <div
          className="flex items-center gap-2 text-xs font-semibold pt-1"
          style={{ color: 'var(--accent-primary)' }}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{t.installedLabel}</span>
        </div>
      ) : canInstall ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className="w-full min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--accent-contrast)',
          }}
        >
          <Download className="w-4 h-4" />
          <span>{t.installBtn}</span>
        </button>
      ) : (
        <div
          className="flex items-center gap-2 text-xs font-medium pt-1"
          style={{ color: 'var(--accent-primary)' }}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{t.installedLabel}</span>
        </div>
      )}

      {showIOSModal && (
        <IOSInstallModal
          title={t.iosGuideTitle}
          step1={t.iosGuideStep1}
          step2={t.iosGuideStep2}
          closeLabel={closeLabel}
          onClose={() => setShowIOSModal(false)}
        />
      )}
    </div>
  );
};

interface IOSInstallModalProps {
  title: string;
  step1: string;
  step2: string;
  closeLabel: string;
  onClose: () => void;
}

const IOSInstallModal: React.FC<IOSInstallModalProps> = ({
  title,
  step1,
  step2,
  closeLabel,
  onClose,
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    aria-label={title}
  >
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />
    <div
      className="relative w-full max-w-sm rounded-3xl p-6 space-y-4"
      style={{
        backgroundColor: 'var(--bg-surface)',
        color: 'var(--text-primary)',
        border: '1px solid var(--border-subtle)',
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.28)',
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-bold">{title}</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center"
          style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <ol className="space-y-3 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
        <li className="flex items-start gap-2.5">
          <Share className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-primary)' }} />
          <span>{step1}</span>
        </li>
        <li className="flex items-start gap-2.5">
          <Download className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-gold)' }} />
          <span>{step2}</span>
        </li>
      </ol>
    </div>
  </div>
);
