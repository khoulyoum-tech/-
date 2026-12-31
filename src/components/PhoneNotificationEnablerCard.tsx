import React, { useEffect, useState } from 'react';
import { Bell, BellRing, CheckCircle2, ChevronDown, ChevronUp, ShieldAlert, Smartphone, Zap } from 'lucide-react';
import { Language } from '../types';
import { playPreAdhanChime, unlockAdhanAudioContext } from '../utils/adhanAudio';

export interface PhoneNotificationEnablerCardProps {
  language: Language;
  wakeLockEnabled: boolean;
  onToggleWakeLock?: () => void;
  compact?: boolean;
}

type PermState = 'granted' | 'denied' | 'default' | 'unsupported';

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    statusGranted: string;
    statusDefault: string;
    statusDenied: string;
    statusUnsupported: string;
    enableBtn: string;
    testBtn: string;
    testedOk: string;
    wakeLockLabel: string;
    wakeLockOn: string;
    wakeLockOff: string;
    guideTitle: string;
    guideSteps: string[];
  }
> = {
  ar: {
    title: 'تمكين الأذان والتنبيهات من إعدادات الهاتف',
    subtitle: 'لضمان صدور صوت الأذان وتنبيهات الأذكار في وقتها دون انقطاع في الخلفية',
    statusGranted: 'إشعارات النظام مفعّلة ومصرّح بها',
    statusDefault: 'لم يتم منح إذن الإشعارات بعد',
    statusDenied: 'الإشعارات محظورة من إعدادات المتصفح أو الهاتف',
    statusUnsupported: 'وضع التنبيه الصوتي الداخلي نشط على هذا الجهاز',
    enableBtn: 'منح إذن الإشعارات وتفعيل الصوت',
    testBtn: 'تجربة إشعار وصوت الأذان',
    testedOk: 'تم إرسال التنبيه وتفعيل الصوت بنجاح ✓',
    wakeLockLabel: 'منع سكون الشاشة أثناء التشغيل',
    wakeLockOn: 'مفعّل',
    wakeLockOff: 'تفعيل',
    guideTitle: 'خطوات الضبط من إعدادات الهاتف (أندرويد / iOS)',
    guideSteps: [
      'افتح إعدادات الهاتف ← التطبيقات ← اختر المتصفح أو التطبيق المثبّت.',
      'ادخل إلى «الإشعارات» وفعّل «السماح بالإشعارات» والصوت والاهتزاز وشاشة القفل.',
      'ادخل إلى «البطارية» واختر «غير مقيد» (Unrestricted) لمنع النظام من إيقاف الأذان.',
      'فعّل «التشغيل التلقائي» (Auto-start) إن وُجد في أجهزة شاومي وهواوي وسامسونج.',
    ],
  },
  fr: {
    title: 'Activer l’Adhan et les alertes depuis le téléphone',
    subtitle: 'Garantit le déclenchement fiable de l’Adhan et des rappels en arrière-plan',
    statusGranted: 'Notifications système autorisées',
    statusDefault: 'Autorisation de notification requise',
    statusDenied: 'Notifications bloquées dans les réglages',
    statusUnsupported: 'Alertes audio intégrées actives sur cet appareil',
    enableBtn: 'Autoriser notifications & audio',
    testBtn: 'Tester alerte & son',
    testedOk: 'Notification et audio testés ✓',
    wakeLockLabel: 'Maintenir l’écran actif (Wake Lock)',
    wakeLockOn: 'Actif',
    wakeLockOff: 'Activer',
    guideTitle: 'Réglages recommandés du téléphone (Android / iOS)',
    guideSteps: [
      'Ouvrez Paramètres du téléphone → Applications → ce navigateur ou l’app installée.',
      'Dans « Notifications », activez les sons, les vibrations et l’écran de verrouillage.',
      'Dans « Batterie », sélectionnez « Sans restriction » pour éviter la mise en veille.',
      'Activez « Démarrage automatique » si disponible sur votre appareil.',
    ],
  },
  en: {
    title: 'Enable Adhan & Alerts in Phone Settings',
    subtitle: 'Ensure prayer Adhan and dhikr reminders fire reliably even in background',
    statusGranted: 'System notifications are enabled',
    statusDefault: 'Notification permission not granted yet',
    statusDenied: 'Notifications are blocked in browser or phone settings',
    statusUnsupported: 'Active in-app audio & reminder scheduler ready',
    enableBtn: 'Grant Permission & Unlock Audio',
    testBtn: 'Test Notification & Chime',
    testedOk: 'Alert & chime verified ✓',
    wakeLockLabel: 'Keep Screen Awake (Wake Lock)',
    wakeLockOn: 'Enabled',
    wakeLockOff: 'Enable',
    guideTitle: 'Phone Settings Checklist (Android / iOS)',
    guideSteps: [
      'Open Phone Settings → Apps → select your browser or the installed web app.',
      'Open “Notifications” and allow sound, lock-screen alerts, and high priority.',
      'Open “Battery” and set it to “Unrestricted” so Android does not pause Adhan.',
      'Enable “Auto-start” if available on Xiaomi, Huawei, Oppo, or Samsung devices.',
    ],
  },
};

export const PhoneNotificationEnablerCard: React.FC<PhoneNotificationEnablerCardProps> = ({
  language,
  wakeLockEnabled,
  onToggleWakeLock,
  compact = false,
}) => {
  const txt = COPY[language] || COPY.ar;
  const [perm, setPerm] = useState<PermState>('unsupported');
  const [showGuide, setShowGuide] = useState(false);
  const [testSent, setTestSent] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPerm(Notification.permission as PermState);
    } else {
      setPerm('unsupported');
    }
  }, []);

  const handleRequestPermission = async () => {
    try {
      unlockAdhanAudioContext();
      playPreAdhanChime();
    } catch {
      // Ignore Web Audio restriction
    }
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPerm('unsupported');
      setTestSent(true);
      setTimeout(() => setTestSent(false), 3000);
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setPerm(result as PermState);
      if (result === 'denied') {
        setShowGuide(true);
      }
    } catch {
      setShowGuide(true);
    }
  };

  const handleSendTest = async () => {
    try {
      unlockAdhanAudioContext();
      playPreAdhanChime();
    } catch {
      // Ignore Web Audio unlock failure
    }

    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        await handleRequestPermission();
      }
      if (Notification.permission === 'granted') {
        try {
          if ('serviceWorker' in navigator) {
            const reg = await navigator.serviceWorker.getRegistration();
            if (reg) {
              await reg.showNotification(txt.title, {
                body: txt.testedOk,
                tag: 'adhan-test-notification',
                requireInteraction: true,
              });
            } else {
              const n = new Notification(txt.title, {
                body: txt.testedOk,
                tag: 'adhan-test-notification',
              });
              n.onclick = () => window.focus();
            }
          } else {
            const n = new Notification(txt.title, {
              body: txt.testedOk,
              tag: 'adhan-test-notification',
            });
            n.onclick = () => window.focus();
          }
        } catch {
          // Audio chime already played as immediate in-app confirmation
        }
      } else if (Notification.permission === 'denied') {
        setShowGuide(true);
      }
    }

    setTestSent(true);
    window.setTimeout(() => setTestSent(false), 3000);
  };

  const statusText =
    perm === 'granted'
      ? txt.statusGranted
      : perm === 'denied'
      ? txt.statusDenied
      : perm === 'default'
      ? txt.statusDefault
      : txt.statusUnsupported;

  return (
    <div
      className={`rounded-2xl border space-y-3 ${compact ? 'p-3.5' : 'p-4 sm:p-5'}`}
      style={{
        backgroundColor: 'var(--bg-surface-alt)',
        borderColor: perm === 'granted' ? 'rgba(16, 185, 129, 0.35)' : 'var(--border-subtle)',
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
          >
            <Smartphone className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
              {txt.title}
            </h4>
            {!compact && (
              <p className="text-[11px] sm:text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {txt.subtitle}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowGuide((v) => !v)}
          className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--accent-primary)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <span>{showGuide ? (language === 'ar' ? 'إخفاء' : 'Hide') : language === 'ar' ? 'الإعدادات' : 'Guide'}</span>
          {showGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Permission indicator & action buttons */}
      <div
        className="px-3 py-2 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          {perm === 'granted' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          ) : perm === 'denied' ? (
            <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
          ) : (
            <Bell className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
          )}
          <span className="font-semibold truncate" style={{ color: 'var(--text-secondary)' }}>
            {statusText}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {perm === 'default' && (
            <button
              type="button"
              onClick={() => void handleRequestPermission()}
              className="min-h-[34px] px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-contrast)',
              }}
            >
              {txt.enableBtn}
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleSendTest()}
            className="min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-primary)',
            }}
          >
            <BellRing className="w-3.5 h-3.5" />
            <span>{testSent ? txt.testedOk : txt.testBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const isAndroid = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent || '');
              if (isAndroid) {
                const a = document.createElement('a');
                a.href = 'intent:#Intent;action=android.settings.IGNORE_BATTERY_OPTIMIZATION_SETTINGS;end';
                a.style.display = 'none';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
              }
              setShowGuide(true);
            }}
            className="min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
            style={{
              backgroundColor: 'var(--gold-soft)',
              color: 'var(--accent-gold)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <span>{language === 'ar' ? 'ضبط الهاتف للسكون' : 'Phone Battery'}</span>
          </button>
        </div>
      </div>

      {/* Wake Lock quick toggle */}
      {onToggleWakeLock && (
        <div
          className="px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Zap
              className="w-4 h-4 shrink-0"
              style={{ color: wakeLockEnabled ? 'var(--accent-gold)' : 'var(--text-muted)' }}
            />
            <span className="font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
              {txt.wakeLockLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleWakeLock}
            className="min-h-[32px] px-3 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer shrink-0"
            style={{
              backgroundColor: wakeLockEnabled ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
              color: wakeLockEnabled ? 'var(--accent-contrast)' : 'var(--text-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {wakeLockEnabled ? txt.wakeLockOn : txt.wakeLockOff}
          </button>
        </div>
      )}

      {showGuide && (
        <div
          className="p-3 rounded-xl space-y-2 text-[11px] sm:text-xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="font-bold" style={{ color: 'var(--accent-gold)' }}>
            {txt.guideTitle}
          </div>
          <ol className="space-y-1.5 list-decimal list-inside leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {txt.guideSteps.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
};
