import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  BatteryCharging,
  Bell,
  CalendarPlus,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Mic,
  Radio,
  Settings,
  ShieldAlert,
  Smartphone,
  Volume2,
  X,
} from 'lucide-react';
import { Language, PrayerNameKey } from '../types';
import {
  getAudioContextState,
  playPreAdhanChime,
  startAdhanKeepAlive,
  unlockAdhanAudioContext,
} from '../utils/adhanAudio';
import { updateAudioVolumeSettings } from '../utils/audioVolume';
import {
  disableAdhanWebPush,
  enableAdhanWebPush,
  getWebPushStatus,
  isWebPushSupported,
  sendTestAdhanWebPush,
} from '../utils/webPushClient';
import { downloadPrayerTimesAlarmCalendar } from '../utils/prayerCalendarExport';
import {
  NativeAdhanStatus,
  getNativeAdhanStatus,
  isNativeAndroidApp,
  openNativeAppSettings,
  openNativeBatterySettings,
  openNativeExactAlarmSettings,
  openNativeNotificationSettings,
  requestAllNativePermissions,
  requestNativeAdhanPermissions,
  scheduleNativeAdhanAlarms,
  testNativeAdhanNow,
} from '../utils/nativeAndroidAdhan';
import { MUEZZINS_100 } from '../data/adhanAndWallpapers';

export const ADHAN_MODAL_DISMISSED_KEY = 'maalem_adhan_setup_dismissed_v1';

interface AdhanPhoneSetupModalProps {
  open: boolean;
  language: Language;
  onClose: () => void;
  onEnabled?: () => void;
  livePrayerTimings?: Record<PrayerNameKey, string> | null;
  cityLabel?: string;
  onOpenAdhanStage?: () => void;
  onOpenMuezzins?: () => void;
  onOpenWallpapers?: () => void;
}

function detectAndroidHostPackage(ua: string): { pkg: string; isWrappedApp: boolean } {
  // 1) Check Android referrer header when launched inside a TWA / WebView APK
  if (typeof document !== 'undefined' && document.referrer) {
    const match = document.referrer.match(/^android-app:\/\/([a-zA-Z0-9._-]+)/);
    if (match?.[1] && !/^com\.android\.chrome$/i.test(match[1])) {
      return { pkg: match[1], isWrappedApp: true };
    }
  }
  // 2) Detect Android WebView / standalone wrapped APK (e.g. com.webapp.myapp) vs Chrome browser
  const isStandalone =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(display-mode: standalone)').matches);
  const isWebView = /;\s*wv\)/i.test(ua) || (/Version\/\d+\.\d+/i.test(ua) && /Mobile/i.test(ua));
  if (isWebView || isStandalone) {
    return { pkg: 'com.webapp.myapp', isWrappedApp: true };
  }
  // 3) Fallback to installed standalone browser package
  if (/SamsungBrowser/i.test(ua)) return { pkg: 'com.sec.android.app.sbrowser', isWrappedApp: false };
  if (/EdgA/i.test(ua)) return { pkg: 'com.microsoft.emmx', isWrappedApp: false };
  return { pkg: 'com.android.chrome', isWrappedApp: false };
}

function tryOpenAndroidSystemIntent(
  kind: 'app_details' | 'battery_opt' | 'app_notifications' | 'xiaomi_autostart'
): { launched: boolean; pkg: string; isWrappedApp: boolean } {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { launched: false, pkg: '', isWrappedApp: false };
  }
  const ua = navigator.userAgent || '';
  if (!/Android/i.test(ua)) {
    return { launched: false, pkg: '', isWrappedApp: false };
  }

  const { pkg, isWrappedApp } = detectAndroidHostPackage(ua);

  // Use standard Android dat=package:<pkg> URI syntax so App Info opens THIS app instead of falling back to Chrome
  const intentHref =
    kind === 'battery_opt'
      ? 'intent:#Intent;action=android.settings.IGNORE_BATTERY_OPTIMIZATION_SETTINGS;end'
      : kind === 'app_notifications'
        ? `intent:#Intent;action=android.settings.APP_NOTIFICATION_SETTINGS;S.android.provider.extra.APP_PACKAGE=${pkg};end`
        : kind === 'xiaomi_autostart'
          ? 'intent:#Intent;component=com.miui.securitycenter/com.miui.permcenter.autostart.AutoStartManagementActivity;end'
          : `intent:${pkg}#Intent;action=android.settings.APPLICATION_DETAILS_SETTINGS;scheme=package;end`;

  try {
    const a = document.createElement('a');
    a.href = intentHref;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return { launched: true, pkg, isWrappedApp };
  } catch {
    return { launched: false, pkg, isWrappedApp };
  }
}

export const AdhanPhoneSetupModal: React.FC<AdhanPhoneSetupModalProps> = ({
  open,
  language,
  onClose,
  onEnabled,
  livePrayerTimings = null,
  cityLabel = 'الجزائر',
  onOpenAdhanStage,
  onOpenMuezzins,
  onOpenWallpapers,
}) => {
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [dontNotifyAgain, setDontNotifyAgain] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ADHAN_MODAL_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [notifPerm, setNotifPerm] = useState<string>('default');
  const [audioReady, setAudioReady] = useState<boolean>(false);
  const [bgAppEnabled, setBgAppEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('maalem_bg_adhan_enabled') !== 'false';
    } catch {
      return true;
    }
  });
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [nativeStatus, setNativeStatus] = useState<NativeAdhanStatus | null>(null);
  const isNative = isNativeAndroidApp();

  useEffect(() => {
    if (!open) return;
    if (isNativeAndroidApp()) {
      void getNativeAdhanStatus().then((st) => {
        if (st) {
          setNativeStatus(st);
          setNotifPerm(st.notificationsEnabled ? 'granted' : 'denied');
          setAudioReady(true);
        }
      });
    } else if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotifPerm(Notification.permission);
    } else {
      setNotifPerm('unsupported');
    }
    if (!isNativeAndroidApp()) {
      setAudioReady(getAudioContextState() === 'running');
      void getWebPushStatus().then((st) => setPushSubscribed(st.subscribed));
    }
    try {
      setBgAppEnabled(localStorage.getItem('maalem_bg_adhan_enabled') !== 'false');
    } catch {
      // ignore
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  const isLtr = language === 'fr' || language === 'en';

  const handleClose = () => {
    try {
      if (dontNotifyAgain) {
        localStorage.setItem(ADHAN_MODAL_DISMISSED_KEY, '1');
      }
    } catch {
      // ignore
    }
    onClose();
  };

  const handleOpenSettingsAndUnlock = async () => {
    updateAudioVolumeSettings({ masterVolume: 95, adhanVolume: 100, isMuted: false });
    unlockAdhanAudioContext();
    startAdhanKeepAlive();
    playPreAdhanChime();
    const audioState = getAudioContextState();
    setAudioReady(audioState === 'running');

    // Immediately turn on in-app background Adhan listener & sync to App shell
    try {
      localStorage.setItem('maalem_bg_adhan_enabled', 'true');
    } catch {
      // ignore
    }
    setBgAppEnabled(true);
    window.dispatchEvent(new CustomEvent('maalem-bg-adhan-changed', { detail: { enabled: true } }));

    // Real native Android path (Capacitor APK): request OS permissions (notifications, location, mic, camera) & schedule 7-day AlarmManager alarms
    if (isNativeAndroidApp()) {
      const st = (await requestAllNativePermissions()) ?? (await requestNativeAdhanPermissions());
      if (st) {
        setNativeStatus(st);
        setNotifPerm(st.notificationsEnabled ? 'granted' : 'denied');
      }
      const savedId = localStorage.getItem('maalem_default_muezzin') || '';
      const activeMuezzin = MUEZZINS_100.find((m) => m.id === savedId) ?? MUEZZINS_100[0];
      const fallbackTimings: Record<PrayerNameKey, string> = livePrayerTimings || {
        Fajr: '05:30',
        Sunrise: '07:05',
        Dhuhr: '12:40',
        Asr: '15:35',
        Maghrib: '18:05',
        Isha: '19:30',
      };
      const sched = await scheduleNativeAdhanAlarms({
        timings: fallbackTimings,
        cityLabel,
        muezzinName: activeMuezzin.name[language] || activeMuezzin.name.ar,
        audioUrl: activeMuezzin.audioUrl || '',
        isEnabled: true,
      });
      const updated = await getNativeAdhanStatus();
      if (updated) setNativeStatus(updated);
      setStatusNote(
        sched.ok
          ? `تم تفعيل منبّه Android الرسمي (${sched.scheduledCount} أذاناً مجدولاً) — يعمل حتى بعد إغلاق التطبيق ✓`
          : 'تم طلب أذونات Android — اضغط «معلومات التطبيق» للتأكد من البطارية والإشعارات.'
      );
      onEnabled?.();
      return;
    }

    try {
      const nav = navigator as Navigator & { wakeLock?: { request: (type: 'screen') => Promise<unknown> } };
      if (nav.wakeLock) {
        await nav.wakeLock.request('screen');
      }
    } catch {
      // ignore
    }

    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        setNotifPerm(perm);
        if (perm === 'granted') {
          const title = language === 'fr' ? 'Adhan & Notifications activés' : 'تم تفعيل أذان وإشعارات التطبيق';
          const body =
            language === 'fr'
              ? 'Les alertes de prière et l’Adhan automatique sont prêts.'
              : 'إشعارات الصلاة وصوت الأذان سيعملان الآن تلقائياً عند دخول الوقت.';
          try {
            if ('serviceWorker' in navigator) {
              const reg = await Promise.race([
                navigator.serviceWorker.ready,
                new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 3000)),
              ]);
              if (reg) {
                await reg.showNotification(title, {
                  body,
                  tag: 'adhan-setup-ok',
                  requireInteraction: true,
                });
              } else {
                new Notification(title, { body });
              }
            } else {
              new Notification(title, { body });
            }
          } catch {
            // ignore
          }

          // Also attempt real Web Push subscription inside the same activation tap
          let pushOk = pushSubscribed;
          if (!pushOk && isWebPushSupported()) {
            const pushRes = await enableAdhanWebPush({
              timings: livePrayerTimings,
              cityLabel,
            });
            if (pushRes.ok) {
              pushOk = true;
              setPushSubscribed(true);
            }
          }

          setStatusNote(
            pushOk
              ? language === 'fr'
                ? 'Audio, notifications et Web Push activés.'
                : 'تم تفعيل الصوت والإشعارات وإشعارات الخلفية (Web Push) بنجاح ✓'
              : language === 'fr'
                ? 'Audio et alertes actifs dans l’app.'
                : 'تم تفعيل الصوت والأذان التلقائي داخل التطبيق ✓ (للتنبيه عند إغلاق التطبيق نهائياً نزّل منبّه 30 يوماً .ics).'
          );
          onEnabled?.();
          return;
        }
        setStatusNote(
          language === 'fr'
            ? 'Autorisez les notifications dans les réglages du téléphone.'
            : 'يرجى السماح بالإشعارات من زر «إشعارات الهاتف» بالأسفل.'
        );
      } catch {
        setStatusNote(
          language === 'fr'
            ? 'Audio déverrouillé · Vérifiez les réglages batterie.'
            : 'تم فتح مشغل الصوت وتفعيل الخلفية بالتطبيق — فعّل الإشعارات من إعدادات الهاتف.'
        );
      }
    } else {
      setStatusNote(
        language === 'fr'
          ? 'Audio déverrouillé · Installez la PWA.'
          : 'تم فتح محرك الصوت وتفعيل الأذان داخل التطبيق ✓'
      );
    }
  };

  const handleLaunchAndroidSetting = (
    kind: 'app_details' | 'battery_opt' | 'app_notifications' | 'xiaomi_autostart'
  ) => {
    unlockAdhanAudioContext();
    startAdhanKeepAlive();
    if (isNativeAndroidApp()) {
      const promise =
        kind === 'app_details'
          ? openNativeAppSettings()
          : kind === 'battery_opt'
            ? openNativeBatterySettings()
            : kind === 'app_notifications'
              ? openNativeNotificationSettings()
              : openNativeExactAlarmSettings();
      void promise.then((ok) => {
        setStatusNote(
          ok
            ? kind === 'app_details'
              ? 'تم فتح معلومات تطبيق «أذكار المسلم» الرسمية مباشرة ✓'
              : 'تم فتح إعدادات Android لتطبيق «أذكار المسلم» مباشرة ✓'
            : 'تعذر فتح الإعداد تلقائياً — افتحه من إعدادات الهاتف ← التطبيقات ← أذكار المسلم.'
        );
      });
      return;
    }
    const res = tryOpenAndroidSystemIntent(kind);
    if (!res.launched) {
      setStatusNote('افتح يدوياً: إعدادات الهاتف ← التطبيقات ← أذكار المسلم ← البطارية: بدون قيود + الإشعارات: سماح.');
      return;
    }
    if (kind === 'app_details') {
      setStatusNote(
        res.isWrappedApp
          ? `تم فتح معلومات التطبيق (${res.pkg}) — إذا لم تُفتح تلقائياً، افتح: إعدادات الهاتف ← التطبيقات ← أذكار المسلم.`
          : 'تم فتح إعدادات التطبيق في الهاتف — فعّل الإشعارات واجعل البطارية «بدون قيود».'
      );
      return;
    }
    setStatusNote('تم فتح إعدادات الهاتف — فعّل الإشعارات واجعل البطارية «بدون قيود».');
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      dir={isLtr ? 'ltr' : 'rtl'}
      aria-label={language === 'fr' ? "Activer l'Adhan" : 'تفعيل الأذان وإعدادات الهاتف'}
      className="fixed inset-0 z-[9999] w-full h-[100dvh] flex flex-col justify-between overflow-hidden"
      style={{ backgroundColor: '#f4f7f8', color: '#0f172a' }}
    >
      {/* Full-Width Standalone Top Bar */}
      <header
        className="w-full shrink-0 shadow-sm"
        style={{
          backgroundColor: '#0b6a73',
          color: '#FFFFFF',
          paddingTop: 'max(env(safe-area-inset-top, 0px), 12px)',
        }}
      >
        <div className="max-w-lg mx-auto px-4 pb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold truncate leading-tight">
                {language === 'fr' ? "Activer l'Adhan" : 'تفعيل الأذان وإعدادات الهاتف'}
              </h1>
              <p className="text-[11px] sm:text-xs text-white/85 truncate">
                {language === 'fr'
                  ? 'Configuration autonome plein écran'
                  : 'صفحة مستقلة لتشغيل الأذان وإشعارات الصلاة'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={language === 'fr' ? 'Fermer' : 'إغلاق'}
            className="w-10 h-10 rounded-full border border-white/50 bg-white/10 text-white flex items-center justify-center hover:bg-white/20 active:scale-95 transition shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Standalone Full-Page Content (fits completely on mobile without scrolling) */}
      <main className="flex-1 w-full overflow-y-auto flex flex-col justify-center">
        <div className="w-full max-w-lg mx-auto px-4 py-3 sm:py-5 flex flex-col gap-3">
          {/* 3-Item Live Status Strip */}
          <div className="grid grid-cols-3 gap-2">
            <div
              className={`rounded-2xl border p-2.5 text-center ${
                notifPerm === 'granted'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <Bell
                className={`w-4 h-4 mx-auto mb-1 ${
                  notifPerm === 'granted' ? 'text-emerald-600' : 'text-amber-600'
                }`}
              />
              <div className="text-[10px] text-slate-500 font-semibold">
                {language === 'fr' ? 'Notifications' : 'الإشعارات'}
              </div>
              <div className="text-[11px] font-bold mt-0.5 truncate">
                {notifPerm === 'granted' ? 'مسموحة ✓' : notifPerm === 'denied' ? 'مرفوضة' : 'بانتظار الإذن'}
              </div>
            </div>

            <div
              className={`rounded-2xl border p-2.5 text-center ${
                audioReady
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <Volume2
                className={`w-4 h-4 mx-auto mb-1 ${
                  audioReady ? 'text-emerald-600' : 'text-[#e57a1c]'
                }`}
              />
              <div className="text-[10px] text-slate-500 font-semibold">
                {language === 'fr' ? 'Audio' : 'محرك الصوت'}
              </div>
              <div className="text-[11px] font-bold mt-0.5 truncate">
                {audioReady ? 'جاهز ✓' : 'اضغط للتفعيل'}
              </div>
            </div>

            <div
              className={`rounded-2xl border p-2.5 text-center ${
                (isNative && (nativeStatus?.scheduledCount || 0) > 0) ||
                pushSubscribed ||
                (bgAppEnabled && notifPerm === 'granted')
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <Radio
                className={`w-4 h-4 mx-auto mb-1 ${
                  (isNative && (nativeStatus?.scheduledCount || 0) > 0) ||
                  pushSubscribed ||
                  (bgAppEnabled && notifPerm === 'granted')
                    ? 'text-emerald-600'
                    : 'text-slate-500'
                }`}
              />
              <div className="text-[10px] text-slate-500 font-semibold">
                {language === 'fr' ? 'Arrière-plan' : 'الخلفية'}
              </div>
              <div className="text-[11px] font-bold mt-0.5 truncate">
                {isNative && (nativeStatus?.scheduledCount || 0) > 0
                  ? `${nativeStatus?.scheduledCount} منبّه ✓`
                  : pushSubscribed
                    ? 'مفعّلة ✓'
                    : bgAppEnabled && notifPerm === 'granted'
                      ? 'بالتطبيق ✓'
                      : 'غير مفعّلة'}
              </div>
            </div>
          </div>

          {/* Primary Instant Activation Card */}
          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-3.5 sm:p-4 space-y-2.5">
            <button
              type="button"
              onClick={() => void handleOpenSettingsAndUnlock()}
              className="w-full min-h-[50px] px-4 rounded-2xl text-sm sm:text-base font-bold text-white shadow-sm hover:brightness-105 active:scale-[0.98] transition flex items-center justify-center gap-2 cursor-pointer"
              style={{ backgroundColor: '#e57a1c' }}
            >
              <Volume2 className="w-5 h-5 shrink-0" />
              <span>
                {language === 'fr'
                  ? 'Autoriser Audio & Notifications'
                  : 'تفعيل الأذان والصوت والإشعارات الآن'}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={pushBusy}
                onClick={async () => {
                  setPushBusy(true);
                  if (isNativeAndroidApp()) {
                    const savedId = localStorage.getItem('maalem_default_muezzin') || '';
                    const activeMuezzin = MUEZZINS_100.find((m) => m.id === savedId) ?? MUEZZINS_100[0];
                    const ok = await testNativeAdhanNow({
                      muezzinName: activeMuezzin.name[language] || activeMuezzin.name.ar,
                      audioUrl: activeMuezzin.audioUrl || '',
                      cityLabel,
                    });
                    setStatusNote(
                      ok
                        ? 'تم تشغيل خدمة الأذان الخلفية الرسمية في Android ✓ (أوقفها من الإشعار)'
                        : 'تعذر تشغيل خدمة الأذان — تأكد من أذونات الإشعارات والمنبّه الدقيق.'
                    );
                    setPushBusy(false);
                    return;
                  }
                  if (pushSubscribed) {
                    const ok = await sendTestAdhanWebPush();
                    setStatusNote(
                      ok
                        ? 'تم إرسال إشعار تجريبي للخلفية بنجاح ✓'
                        : 'تعذر إرسال التجربة — أعد تفعيل إشعارات الخلفية.'
                    );
                  } else {
                    const res = await enableAdhanWebPush({
                      timings: livePrayerTimings,
                      cityLabel,
                    });
                    if (res.ok) {
                      setPushSubscribed(true);
                      setNotifPerm('granted');
                      setStatusNote('تم تفعيل إشعارات الخلفية Web Push بنجاح ✓');
                      onEnabled?.();
                    } else {
                      setStatusNote(res.error || 'تعذر تفعيل إشعارات الخلفية.');
                    }
                  }
                  setPushBusy(false);
                }}
                className="min-h-[46px] px-3 rounded-2xl text-xs sm:text-sm font-bold bg-emerald-700 text-white hover:bg-emerald-800 active:scale-[0.98] transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Bell className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {isNative
                    ? 'تجربة الأذان الخلفي'
                    : pushSubscribed
                      ? 'تجربة إشعار الخلفية'
                      : 'إشعارات الخلفية'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const fallbackTimings: Record<PrayerNameKey, string> = livePrayerTimings || {
                    Fajr: '05:30',
                    Sunrise: '07:05',
                    Dhuhr: '12:40',
                    Asr: '15:35',
                    Maghrib: '18:05',
                    Isha: '19:30',
                  };
                  const count = downloadPrayerTimesAlarmCalendar({
                    timings: fallbackTimings,
                    cityLabel,
                    days: 30,
                  });
                  setStatusNote(`تم تنزيل منبّه الهاتف (${count} صلاة لـ 30 يوماً) — أضفه لتقويم هاتفك.`);
                }}
                className="min-h-[46px] px-3 rounded-2xl text-xs sm:text-sm font-bold bg-amber-600 text-white hover:bg-amber-700 active:scale-[0.98] transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4 shrink-0" />
                <span className="truncate">منبّه 30 يوماً (.ics)</span>
              </button>
            </div>

            {statusNote && (
              <div className="rounded-2xl px-3 py-2.5 bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900 flex items-start gap-2">
                {notifPerm === 'denied' ? (
                  <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                )}
                <span>{statusNote}</span>
              </div>
            )}
          </div>

          {/* Direct 1-Tap Shortcuts to Standalone Adhan Screens */}
          {(onOpenMuezzins || onOpenWallpapers || onOpenAdhanStage) && (
            <div className="grid grid-cols-3 gap-2">
              {onOpenMuezzins && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenMuezzins();
                  }}
                  className="min-h-[46px] px-2 rounded-2xl text-[11px] sm:text-xs font-bold bg-[#0b6a73] text-white hover:brightness-110 active:scale-[0.98] transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Mic className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{language === 'fr' ? 'Muezzins' : 'اختيار مؤذن'}</span>
                </button>
              )}
              {onOpenWallpapers && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenWallpapers();
                  }}
                  className="min-h-[46px] px-2 rounded-2xl text-[11px] sm:text-xs font-bold bg-amber-700 text-white hover:brightness-110 active:scale-[0.98] transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{language === 'fr' ? 'Fonds' : 'الخلفيات'}</span>
                </button>
              )}
              {onOpenAdhanStage && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAdhanStage();
                  }}
                  className="min-h-[46px] px-2 rounded-2xl text-[11px] sm:text-xs font-bold bg-slate-800 text-white hover:brightness-110 active:scale-[0.98] transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Radio className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{language === 'fr' ? 'Écran Adhan' : 'شاشة الأذان'}</span>
                </button>
              )}
            </div>
          )}

          {/* Phone System Settings Grid */}
          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-3.5 sm:p-4 space-y-2.5">
            <div className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
              <Settings className="w-3.5 h-3.5 text-[#0b6a73]" />
              <span>
                {language === 'fr' ? 'Réglages système du téléphone' : 'اختصارات إعدادات الهاتف (Android)'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleLaunchAndroidSetting('battery_opt')}
                className="min-h-[46px] px-2.5 rounded-2xl text-xs font-bold bg-teal-50 border border-teal-200 text-teal-900 hover:bg-teal-100 active:scale-[0.98] transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <BatteryCharging className="w-4 h-4 text-teal-700 shrink-0" />
                <span className="truncate">بطارية بدون قيود</span>
                <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => handleLaunchAndroidSetting('app_notifications')}
                className="min-h-[46px] px-2.5 rounded-2xl text-xs font-bold bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100 active:scale-[0.98] transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Bell className="w-4 h-4 text-amber-700 shrink-0" />
                <span className="truncate">إشعارات الهاتف</span>
                <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => handleLaunchAndroidSetting('app_details')}
                className="min-h-[46px] px-2.5 rounded-2xl text-xs font-bold bg-slate-100 border border-slate-200 text-slate-800 hover:bg-slate-200 active:scale-[0.98] transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Settings className="w-4 h-4 text-slate-700 shrink-0" />
                <span className="truncate">معلومات التطبيق</span>
              </button>

              <button
                type="button"
                onClick={() => handleLaunchAndroidSetting('xiaomi_autostart')}
                className="min-h-[46px] px-2.5 rounded-2xl text-xs font-bold bg-indigo-50 border border-indigo-200 text-indigo-900 hover:bg-indigo-100 active:scale-[0.98] transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Radio className="w-4 h-4 text-indigo-700 shrink-0" />
                <span className="truncate">التشغيل التلقائي</span>
              </button>
            </div>
          </div>

          {/* Concise Honest Technical Note */}
          <div className="rounded-2xl bg-white/90 border border-slate-200 px-3.5 py-2.5 text-[11px] sm:text-xs leading-relaxed text-slate-600">
            <strong className="text-slate-900 inline-flex items-center gap-1 me-1">
              <Smartphone className="w-3.5 h-3.5 text-[#0b6a73]" />
              سبب عدم الأذان بعد الإغلاق:
            </strong>
            التطبيقات التي تؤذن بعد الخروج الكامل هي تطبيقات أندرويد أصلية (Kotlin/AlarmManager). أما تطبيق الويب (حتى داخل غلاف APK مثل WebView) فيوقف نظام Android صوته ومؤقتاته فور الخروج، لذلك الحل الفوري المضمون هو «منبّه 30 يوماً (.ics)» عبر تقويم الهاتف أو «إشعارات الخلفية» من متصفح Chrome.
          </div>
        </div>
      </main>

      {/* Pinned Standalone Bottom Action Footer */}
      <footer
        className="w-full shrink-0 bg-white border-t border-slate-200"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 12px)' }}
      >
        <div className="max-w-lg mx-auto px-4 pt-3 flex items-center justify-between gap-3">
          <div className="flex flex-col gap-1 min-w-0">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={dontNotifyAgain}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setDontNotifyAgain(checked);
                  try {
                    localStorage.setItem(ADHAN_MODAL_DISMISSED_KEY, checked ? '1' : '0');
                  } catch {
                    // ignore
                  }
                }}
                className="w-4 h-4 rounded accent-[#0b6a73] cursor-pointer"
              />
              <span className="truncate">{language === 'fr' ? 'Ne plus rappeler' : 'لا تبلغني مرة أخرى'}</span>
            </label>

            {pushSubscribed && (
              <button
                type="button"
                onClick={async () => {
                  await disableAdhanWebPush();
                  setPushSubscribed(false);
                  setStatusNote('تم إيقاف إشعارات الخلفية.');
                }}
                className="text-[11px] font-bold text-slate-500 underline text-start cursor-pointer"
              >
                إيقاف إشعارات الخلفية
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-bold text-white flex items-center gap-1.5 shrink-0 hover:brightness-110 active:scale-95 transition cursor-pointer"
            style={{ backgroundColor: '#0b6a73' }}
          >
            <span>{language === 'fr' ? 'Retour' : 'عودة'}</span>
            <ArrowRight className={`w-4 h-4 ${isLtr ? '' : 'rotate-180'}`} />
          </button>
        </div>
      </footer>
    </div>,
    document.body
  );
};
