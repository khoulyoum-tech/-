import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  BellRing,
  Bird,
  BookOpenCheck,
  CalendarClock,
  CalendarDays,
  Clock,
  Footprints,
  Moon,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Sunrise,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { Language, ReminderSettings } from '../types';
import { formatDigits } from '../data/adhkar';
import { UI_TEXT } from '../i18n/translations';
import { REMINDER_SOUND_OPTIONS, playReminderSound } from '../utils/sound';
import {
  clearCustomPhoneAudio,
  getCustomPhoneAudioMeta,
  saveCustomPhoneAudio,
} from '../utils/customSoundStorage';
import { computeFridayResponseWindow } from '../utils/weatherService';
import { PhoneNotificationEnablerCard } from './PhoneNotificationEnablerCard';
import {
  isShakeSupported,
  needsShakePermissionPrompt,
  requestShakePermission,
  ShakeSensitivity,
} from '../utils/shakeDetector';

export interface AyahSituationItem {
  id: string;
  title: string;
  ayah: string;
  ref: string;
}

export const AYAH_SITUATION_REMINDERS: AyahSituationItem[] = [
  {
    id: 'sleep',
    title: 'عند النوم والاضطجاع',
    ayah: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ',
    ref: 'البقرة: 255 (آية الكرسي)',
  },
  {
    id: 'leave_home',
    title: 'عند الخروج من المنزل',
    ayah: 'وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ ۚ عَلَيْهِ تَوَكَّلْتُ وَإِلَيْهِ أُنِيبُ',
    ref: 'هود: 88',
  },
  {
    id: 'enter_home',
    title: 'عند الدخول إلى المنزل',
    ayah: 'فَإِذَا دَخَلْتُم بُيُوتًا فَسَلِّمُوا عَلَىٰ أَنفُسِكُمْ تَحِيَّةً مِّنْ عِندِ اللَّهِ مُبَارَكَةً طَيِّبَةً',
    ref: 'النور: 61',
  },
  {
    id: 'travel',
    title: 'عند السفر والانطلاق',
    ayah: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ',
    ref: 'الزخرف: 13–14',
  },
  {
    id: 'rain',
    title: 'عند نزول المطر والغيث',
    ayah: 'وَهُوَ الَّذِي يُنَزِّلُ الْغَيْثَ مِن بَعْدِ مَا قَنَطُوا وَيَنشُرُ رَحْمَتَهُ ۚ وَهُوَ الْوَلِيُّ الْحَمِيدُ',
    ref: 'الشورى: 28',
  },
  {
    id: 'knowledge',
    title: 'عند طلب العلم والمذاكرة',
    ayah: 'وَقُل رَّبِّ زِدْنِي عِلْمًا',
    ref: 'طه: 114',
  },
  {
    id: 'distress',
    title: 'عند الكرب والضيق',
    ayah: 'لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
    ref: 'الأنبياء: 87',
  },
  {
    id: 'ramadan_fasting',
    title: 'رمضان والصيام والقيام',
    ayah: 'شَهْرُ رَمَضَانَ الَّذِي أُنزِلَ فِيهِ الْقُرْآنُ هُدًى لِّلنَّاسِ وَبَيِّنَاتٍ مِّنَ الْهُدَىٰ وَالْفُرْقَانِ',
    ref: 'البقرة: 185',
  },
  {
    id: 'ramadan_dua',
    title: 'دعاء الإفطار والاستجابة',
    ayah: 'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ',
    ref: 'البقرة: 186',
  },
  {
    id: 'laylat_alqadr',
    title: 'ليلة القدر والعشر الأواخر',
    ayah: 'لَيْلَةُ الْقَدْرِ خَيْرٌ مِّنْ أَلْفِ شَهْرٍ',
    ref: 'القدر: 3',
  },
];

interface RemindersViewProps {
  language: Language;
  settings: ReminderSettings;
  effectiveDuhaTime: string;
  sunriseTime?: string;
  maghribTime?: string;
  quranPagesToday: number;
  quranGoalPages: number;
  notificationPermission: NotificationPermission | 'unsupported';
  onUpdateSettings: (next: Partial<ReminderSettings>) => void;
  onChangeQuranGoal: (pages: number) => void;
  onRequestBrowserPermission: () => void;
  onTriggerTestReminder: () => void;
  onTriggerQuranWirdTest: () => void;
  onTriggerSunriseBirdsTest: () => void;
  onTriggerFridayTest: () => void;
  onTriggerFridayHourTest: () => void;
  onTriggerSleepTest?: () => void;
  onTriggerMorningTest?: () => void;
  onTriggerEveningTest?: () => void;
  onTriggerAyahSituation?: (item: AyahSituationItem) => void;
}

const QURAN_GOAL_OPTIONS = [4, 10, 20];

export const RemindersView: React.FC<RemindersViewProps> = ({
  language,
  settings,
  effectiveDuhaTime,
  sunriseTime = '06:30',
  maghribTime = '17:45',
  quranPagesToday,
  quranGoalPages,
  notificationPermission,
  onUpdateSettings,
  onChangeQuranGoal,
  onRequestBrowserPermission,
  onTriggerTestReminder,
  onTriggerQuranWirdTest,
  onTriggerSunriseBirdsTest,
  onTriggerFridayTest,
  onTriggerFridayHourTest,
  onTriggerSleepTest,
  onTriggerMorningTest,
  onTriggerEveningTest,
  onTriggerAyahSituation,
}) => {
  const t = UI_TEXT[language];
  const fridayWindow = computeFridayResponseWindow(maghribTime);
  const wakeLockSupported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  const activeAyahSituations = settings.ayahNotificationSituations ?? ['sleep', 'rain', 'travel', 'knowledge'];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [customToneName, setCustomToneName] = useState<string | null>(
    settings.customPhoneSoundName || null
  );
  const [shakePermStatus, setShakePermStatus] = useState<'idle' | 'granted' | 'denied'>('idle');
  const shakeSupported = isShakeSupported();
  const shakeNeedsPrompt = needsShakePermissionPrompt();

  useEffect(() => {
    void getCustomPhoneAudioMeta().then((meta) => {
      if (meta?.name) setCustomToneName(meta.name);
    });
  }, []);

  const handlePickPhoneAudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const saved = await saveCustomPhoneAudio(file);
      setCustomToneName(saved.name);
      onUpdateSettings({
        soundProfile: 'custom_phone',
        customPhoneSoundName: saved.name,
        soundEnabled: true,
      });
      playReminderSound('custom_phone');
    } catch {
      // ignore invalid file
    }
    e.target.value = '';
  };

  const handleRemoveCustomTone = async () => {
    await clearCustomPhoneAudio();
    setCustomToneName(null);
    onUpdateSettings({
      soundProfile: settings.soundProfile === 'custom_phone' ? 'chime' : settings.soundProfile,
      customPhoneSoundName: undefined,
    });
  };

  const intervalOptions = [
    { minutes: 15, label: t.reminders.everyMinutes.replace('{m}', formatDigits(15)) },
    { minutes: 30, label: t.reminders.everyMinutes.replace('{m}', formatDigits(30)) },
    { minutes: 60, label: t.reminders.everyHour },
    { minutes: 120, label: t.reminders.everyTwoHours },
  ];

  const quranGoalReached = quranPagesToday >= quranGoalPages;

  const enabledAlertsCount = [
    settings.enabled,
    settings.morningEnabled,
    settings.eveningEnabled,
    settings.duhaEnabled,
    settings.quranWirdEnabled,
    settings.fridayReminderEnabled,
    settings.sleepReminderEnabled,
    settings.sunriseBirdsEnabled,
  ].filter(Boolean).length;

  return (
    <div className="space-y-5">
      {/* Modern Reminders Status & Quick Action Header */}
      <div
        className="rounded-3xl p-5 sm:p-6 text-white relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #0F172A 0%, #0F766E 55%, #047857 100%)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-emerald-200 text-xs font-bold">
              <BellRing className="w-4 h-4" />
              <span>مركز التنبيهات الذكية والأذكار والآيات</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold">
              تنبيهات يومية منظمة، صافية وموثوقة
            </h1>
            <p className="text-xs sm:text-sm text-white/85 leading-relaxed max-w-2xl">
              اختر أوقات الصباح والمساء والضحى والنوم والجمعة وختمة القرآن مع أصوات ناعمة أو نغمتك الخاصة من الهاتف.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="rounded-2xl px-4 py-2.5 bg-white/15 backdrop-blur-sm border border-white/20 text-center min-w-[92px]">
              <div className="text-2xl font-black tabular-nums leading-none">
                {formatDigits(enabledAlertsCount)} / {formatDigits(8)}
              </div>
              <div className="text-[10px] text-emerald-100 font-bold mt-1">تنبيهات نشطة</div>
            </div>
            <button
              type="button"
              onClick={onTriggerTestReminder}
              className="min-h-[44px] px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition active:scale-95"
            >
              <Bell className="w-4 h-4" />
              <span>تجربة تنبيه الآن</span>
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-white/15 text-[11px] font-bold">
          <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/20">
            {notificationPermission === 'granted'
              ? 'إشعارات الجهاز: مفعّلة ✓'
              : notificationPermission === 'denied'
                ? 'إشعارات الجهاز: مرفوضة من الإعدادات'
                : 'إشعارات الجهاز: تحتاج إلى إذن'}
          </span>
          {notificationPermission !== 'granted' && notificationPermission !== 'unsupported' && (
            <button
              type="button"
              onClick={onRequestBrowserPermission}
              className="px-3 py-1 rounded-full bg-white text-slate-900 cursor-pointer hover:bg-emerald-50"
            >
              تفعيل إذن الإشعارات
            </button>
          )}
          <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/20">
            الورد اليومي: {formatDigits(quranPagesToday)} / {formatDigits(quranGoalPages)} صفحات
          </span>
        </div>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Periodic Reminders Card */}
        <div
          className="lg:col-span-7 rounded-3xl p-6 sm:p-8 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div>
          <div
            className="flex items-start justify-between gap-4 pb-5"
            style={{ borderBottom: '1px solid var(--border-subtle)' }}
          >
            <div>
              <h2 className="text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {t.reminders.periodicTitle}
              </h2>
              <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                {t.reminders.periodicSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onUpdateSettings({ enabled: !settings.enabled })}
              className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
              style={{
                backgroundColor: settings.enabled ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: settings.enabled ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                border: settings.enabled ? 'none' : '1px solid var(--border-subtle)',
              }}
            >
              {settings.enabled ? t.reminders.enabledBtn : t.reminders.enableBtn}
            </button>
          </div>

          {/* Interval Selection */}
          <div className="mt-6">
            <div
              className="flex items-center gap-2 text-sm font-semibold mb-3"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Clock className="w-4 h-4" />
              <span>{t.reminders.frequencyLabel}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {intervalOptions.map((opt) => {
                const active = settings.intervalMinutes === opt.minutes;
                return (
                  <button
                    key={opt.minutes}
                    type="button"
                    onClick={() => onUpdateSettings({ intervalMinutes: opt.minutes, enabled: true })}
                    className="min-h-[44px] px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-150"
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Morning, Evening, Duha & Quran Wird Scheduled Reminders */}
          <div
            className="mt-6 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
            style={{ borderTop: '1px solid var(--border-subtle)' }}
          >
            <div
              className="p-4 rounded-2xl flex flex-col justify-between gap-3"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <Sun className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                  <span>{t.reminders.morningAlert}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ morningEnabled: !settings.morningEnabled })}
                  className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: settings.morningEnabled ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: settings.morningEnabled ? 'var(--accent-contrast)' : 'var(--text-muted)',
                  }}
                >
                  {settings.morningEnabled ? t.reminders.activeState : t.reminders.pausedState}
                </button>
              </div>
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="morning-time" className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {t.reminders.timeLabel}
                </label>
                <input
                  id="morning-time"
                  type="time"
                  value={settings.morningTime}
                  onChange={(e) => onUpdateSettings({ morningTime: e.target.value })}
                  className="min-h-[40px] px-3 rounded-lg text-sm tabular-nums outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>
              {onTriggerMorningTest && (
                <button
                  type="button"
                  onClick={onTriggerMorningTest}
                  className="min-h-[34px] px-3 py-1 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5"
                  style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                >
                  <BellRing className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'تجربة تنبيه الصباح (آية وحديث)' : 'Preview Morning Alert'}</span>
                </button>
              )}
            </div>

            <div
              className="p-4 rounded-2xl flex flex-col justify-between gap-3"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <Moon className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                  <span>{t.reminders.eveningAlert}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ eveningEnabled: !settings.eveningEnabled })}
                  className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: settings.eveningEnabled ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: settings.eveningEnabled ? 'var(--accent-contrast)' : 'var(--text-muted)',
                  }}
                >
                  {settings.eveningEnabled ? t.reminders.activeState : t.reminders.pausedState}
                </button>
              </div>
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="evening-time" className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {t.reminders.timeLabel}
                </label>
                <input
                  id="evening-time"
                  type="time"
                  value={settings.eveningTime}
                  onChange={(e) => onUpdateSettings({ eveningTime: e.target.value })}
                  className="min-h-[40px] px-3 rounded-lg text-sm tabular-nums outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>
              {onTriggerEveningTest && (
                <button
                  type="button"
                  onClick={onTriggerEveningTest}
                  className="min-h-[34px] px-3 py-1 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5"
                  style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                >
                  <BellRing className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'تجربة تنبيه المساء (آية وحديث)' : 'Preview Evening Alert'}</span>
                </button>
              )}
            </div>

            <div
              className="sm:col-span-2 p-3 rounded-2xl flex flex-wrap items-center justify-between gap-2"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                {language === 'ar' ? 'محتوى تنبيه أذكار الصباح والمساء والنوم:' : 'Morning / Evening / Sleep Alert Content:'}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'both', ar: 'آيات + أحاديث صحيحة', en: 'Ayat & Hadith' },
                    { id: 'ayat', ar: 'آيات قرآنية فقط', en: 'Ayat Only' },
                    { id: 'hadith', ar: 'أحاديث صحيحة فقط', en: 'Hadith Only' },
                  ] as const
                ).map((m) => {
                  const active = (settings.morningEveningAlertMode || 'both') === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onUpdateSettings({ morningEveningAlertMode: m.id })}
                      className="min-h-[32px] px-3 py-1 rounded-xl text-[11px] font-bold transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      }}
                    >
                      {language === 'ar' ? m.ar : m.en}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Duha Prayer Scheduled Alert Card */}
            <div
              className="sm:col-span-2 p-4 rounded-2xl flex flex-col gap-3"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: `1px solid ${settings.duhaEnabled ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <Sunrise className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                  <span>{t.reminders.duhaAlert}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ duhaEnabled: !settings.duhaEnabled })}
                  className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: settings.duhaEnabled ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: settings.duhaEnabled ? 'var(--accent-contrast)' : 'var(--text-muted)',
                  }}
                >
                  {settings.duhaEnabled ? t.reminders.activeState : t.reminders.pausedState}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ duhaAutoFromSunrise: true })}
                    className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors"
                    style={{
                      backgroundColor: settings.duhaAutoFromSunrise ? 'var(--gold-soft)' : 'var(--bg-surface)',
                      color: settings.duhaAutoFromSunrise ? 'var(--accent-gold)' : 'var(--text-secondary)',
                      border: `1px solid ${settings.duhaAutoFromSunrise ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    {t.reminders.duhaAutoLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ duhaAutoFromSunrise: false })}
                    className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors"
                    style={{
                      backgroundColor: !settings.duhaAutoFromSunrise ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      color: !settings.duhaAutoFromSunrise ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      border: `1px solid ${!settings.duhaAutoFromSunrise ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    {t.reminders.duhaManualLabel}
                  </button>
                </div>

                {settings.duhaAutoFromSunrise ? (
                  <div className="flex items-center gap-2 text-xs">
                    <span style={{ color: 'var(--text-muted)' }}>{t.reminders.duhaEffectiveLabel}:</span>
                    <span
                      dir="ltr"
                      className="font-bold text-sm tabular-nums"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      {formatDigits(effectiveDuhaTime)}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <label htmlFor="duha-time" className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {t.reminders.timeLabel}
                    </label>
                    <input
                      id="duha-time"
                      type="time"
                      value={settings.duhaTime}
                      onChange={(e) => onUpdateSettings({ duhaTime: e.target.value })}
                      className="min-h-[40px] px-3 rounded-lg text-sm tabular-nums outline-none"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Sunrise Birds Chirping Alert Card */}
            <div
              className="p-4 rounded-2xl flex flex-col justify-between gap-3"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: `1px solid ${settings.sunriseBirdsEnabled ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <Bird className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                  <span>{t.reminders.sunriseBirdsAlert}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ sunriseBirdsEnabled: !settings.sunriseBirdsEnabled })}
                  className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: settings.sunriseBirdsEnabled ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: settings.sunriseBirdsEnabled ? 'var(--accent-contrast)' : 'var(--text-muted)',
                  }}
                >
                  {settings.sunriseBirdsEnabled ? t.reminders.activeState : t.reminders.pausedState}
                </button>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {t.reminders.sunriseBirdsSubtitle} ({formatDigits(sunriseTime)})
              </p>
              <button
                type="button"
                onClick={onTriggerSunriseBirdsTest}
                className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
              >
                <Bird className="w-3.5 h-3.5" />
                <span>{t.reminders.sunriseBirdsTestBtn}</span>
              </button>
            </div>

            {/* Friday Jumu'ah Reminder Card */}
            <div
              className="p-4 rounded-2xl flex flex-col justify-between gap-3"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: `1px solid ${settings.fridayReminderEnabled ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <CalendarDays className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                  <span>{t.reminders.fridayAlert}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ fridayReminderEnabled: !settings.fridayReminderEnabled })}
                  className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: settings.fridayReminderEnabled ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: settings.fridayReminderEnabled ? 'var(--accent-contrast)' : 'var(--text-muted)',
                  }}
                >
                  {settings.fridayReminderEnabled ? t.reminders.activeState : t.reminders.pausedState}
                </button>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {t.reminders.fridaySubtitle}
              </p>
              <div className="flex items-center justify-between gap-2">
                <input
                  id="friday-time"
                  type="time"
                  aria-label={t.reminders.timeLabel}
                  value={settings.fridayReminderTime}
                  onChange={(e) => onUpdateSettings({ fridayReminderTime: e.target.value })}
                  className="min-h-[38px] px-2.5 rounded-lg text-xs sm:text-sm tabular-nums outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
                <button
                  type="button"
                  onClick={onTriggerFridayTest}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                >
                  {t.reminders.fridayTestBtn}
                </button>
              </div>
            </div>

            {/* Friday Last Hour of Response (ساعة الإجابة يوم الجمعة) */}
            <div
              className="p-4 rounded-2xl flex flex-col justify-between gap-3"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: `1px solid ${settings.fridayResponseHourEnabled ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <CalendarClock className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                  <span>{t.reminders.fridayHourAlert}</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ fridayResponseHourEnabled: !settings.fridayResponseHourEnabled })
                  }
                  className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: settings.fridayResponseHourEnabled ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: settings.fridayResponseHourEnabled ? 'var(--accent-contrast)' : 'var(--text-muted)',
                  }}
                >
                  {settings.fridayResponseHourEnabled ? t.reminders.activeState : t.reminders.pausedState}
                </button>
              </div>
              <p className="text-xs leading-relaxed tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                {t.reminders.fridayHourSubtitle} ({formatDigits(fridayWindow.startHHMM)} – {formatDigits(fridayWindow.endHHMM)})
              </p>
              <button
                type="button"
                onClick={onTriggerFridayHourTest}
                className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
              >
                <CalendarClock className="w-3.5 h-3.5" />
                <span>{t.reminders.fridayHourTestBtn}</span>
              </button>
            </div>

            {/* Bedtime Quran Ayat Reminder (تلاوة آيات أذكار النوم بصوت القارئ) */}
            <div
              className="p-4 rounded-2xl flex flex-col justify-between gap-3"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: `1px solid ${settings.sleepReminderEnabled ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <Moon className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                  <span>
                    {language === 'ar'
                      ? 'تذكير أذكار النوم بصوت القارئ'
                      : language === 'fr'
                        ? 'Rappel du coucher (Récitateur)'
                        : 'Bedtime Ayat Audio Reminder'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ sleepReminderEnabled: !settings.sleepReminderEnabled })
                  }
                  className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: settings.sleepReminderEnabled ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: settings.sleepReminderEnabled ? 'var(--accent-contrast)' : 'var(--text-muted)',
                  }}
                >
                  {settings.sleepReminderEnabled ? t.reminders.activeState : t.reminders.pausedState}
                </button>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {language === 'ar'
                  ? 'يتلو آية الكرسي والمعوذات الثلاث بصوت قارئ حقيقي عند حلول وقت النوم.'
                  : 'Plays authentic Qari recitation of Ayat Al-Kursi & 3 Quls at bedtime.'}
              </p>
              <div className="flex items-center justify-between gap-2">
                <input
                  id="sleep-reminder-time"
                  type="time"
                  aria-label={t.reminders.timeLabel}
                  value={settings.sleepReminderTime}
                  onChange={(e) => onUpdateSettings({ sleepReminderTime: e.target.value })}
                  className="min-h-[38px] px-2.5 rounded-lg text-xs sm:text-sm tabular-nums outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
                {onTriggerSleepTest && (
                  <button
                    type="button"
                    onClick={onTriggerSleepTest}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap"
                    style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                  >
                    {language === 'ar' ? 'تجربة التلاوة' : 'Test Audio'}
                  </button>
                )}
              </div>
            </div>

            {/* Walking End-of-Day Summary Reminder */}
            <div
              className="p-4 rounded-2xl flex flex-col justify-between gap-3"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: `1px solid ${settings.walkingEndOfDayEnabled ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <Footprints className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                  <span>
                    {language === 'ar'
                      ? 'تذكير حصاد المشي آخر اليوم'
                      : language === 'fr'
                        ? 'Bilan quotidien de marche'
                        : 'Walking End-of-Day Reminder'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ walkingEndOfDayEnabled: !settings.walkingEndOfDayEnabled })
                  }
                  className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: settings.walkingEndOfDayEnabled ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: settings.walkingEndOfDayEnabled ? 'var(--accent-contrast)' : 'var(--text-muted)',
                  }}
                >
                  {settings.walkingEndOfDayEnabled ? t.reminders.activeState : t.reminders.pausedState}
                </button>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {language === 'ar'
                  ? 'يذكّرك آخر اليوم بعدد خطواتك المسجلة وأذكار المسير المنجزة.'
                  : 'Reminds you at the end of the day with your recorded walking steps & dhikr.'}
              </p>
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="walking-eod-time" className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {t.reminders.timeLabel}
                </label>
                <input
                  id="walking-eod-time"
                  type="time"
                  value={settings.walkingEndOfDayTime}
                  onChange={(e) => onUpdateSettings({ walkingEndOfDayTime: e.target.value })}
                  className="min-h-[38px] px-2.5 rounded-lg text-xs sm:text-sm tabular-nums outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </div>
            </div>

            {/* Ramadan Suhoor & Tahajjud Scheduled Alert */}
            <div
              className="p-4 rounded-2xl flex flex-col justify-between gap-3"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: `1px solid ${settings.ramadanSuhoorEnabled ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <Sparkles className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                  <span>
                    {language === 'ar'
                      ? 'تنبيه السحور والتهجد الرمضاني'
                      : language === 'fr'
                        ? 'Rappel Suhoor & Tahajjud'
                        : 'Ramadan Suhoor & Tahajjud'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ ramadanSuhoorEnabled: !(settings.ramadanSuhoorEnabled ?? true) })
                  }
                  className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: settings.ramadanSuhoorEnabled ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: settings.ramadanSuhoorEnabled ? 'var(--accent-contrast)' : 'var(--text-muted)',
                  }}
                >
                  {settings.ramadanSuhoorEnabled ? t.reminders.activeState : t.reminders.pausedState}
                </button>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {language === 'ar'
                  ? 'يوقظك بنغمة الفوانيس للسحور والاستغفار بالأسحار وصلاة التهجد.'
                  : 'Wakes you gently for Suhoor, night prayers & pre-dawn Istighfar.'}
              </p>
              <div className="flex items-center justify-between gap-2">
                <input
                  id="ramadan-suhoor-time"
                  type="time"
                  aria-label={t.reminders.timeLabel}
                  value={settings.ramadanSuhoorTime || '03:45'}
                  onChange={(e) => onUpdateSettings({ ramadanSuhoorTime: e.target.value })}
                  className="min-h-[38px] px-2.5 rounded-lg text-xs sm:text-sm tabular-nums outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => playReminderSound('suhoor_awakening')}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer"
                  style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                >
                  {language === 'ar' ? 'تجربة النغمة' : 'Test Tone'}
                </button>
              </div>
            </div>

            {/* Ramadan Taraweeh & Qiyam Scheduled Alert */}
            <div
              className="p-4 rounded-2xl flex flex-col justify-between gap-3"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: `1px solid ${settings.ramadanTaraweehEnabled ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <Moon className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                  <span>
                    {language === 'ar'
                      ? 'تنبيه صلاة التراويح والقيام'
                      : language === 'fr'
                        ? 'Rappel Tarawih & Qiyam'
                        : 'Taraweeh & Qiyam Alert'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ ramadanTaraweehEnabled: !(settings.ramadanTaraweehEnabled ?? true) })
                  }
                  className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: settings.ramadanTaraweehEnabled ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: settings.ramadanTaraweehEnabled ? 'var(--accent-contrast)' : 'var(--text-muted)',
                  }}
                >
                  {settings.ramadanTaraweehEnabled ? t.reminders.activeState : t.reminders.pausedState}
                </button>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {language === 'ar'
                  ? 'يذكّرك بموعد قيام التراويح وتجديد النية والخشوع والوتر.'
                  : 'Reminds you daily at Taraweeh night prayer time with lantern chime.'}
              </p>
              <div className="flex items-center justify-between gap-2">
                <input
                  id="ramadan-taraweeh-time"
                  type="time"
                  aria-label={t.reminders.timeLabel}
                  value={settings.ramadanTaraweehTime || '20:30'}
                  onChange={(e) => onUpdateSettings({ ramadanTaraweehTime: e.target.value })}
                  className="min-h-[38px] px-2.5 rounded-lg text-xs sm:text-sm tabular-nums outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => playReminderSound('ramadan_lantern_chime')}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                >
                  {language === 'ar' ? 'تجربة النغمة' : 'Test Tone'}
                </button>
              </div>
            </div>

            {/* Daily Quran Wird Custom Scheduled Alert Card */}
            <div
              className="sm:col-span-2 p-4 rounded-2xl flex flex-col gap-3"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: `1px solid ${settings.quranWirdEnabled ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <BookOpenCheck className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                  <span>{t.reminders.quranWirdAlert}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ quranWirdEnabled: !settings.quranWirdEnabled })}
                  className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: settings.quranWirdEnabled ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: settings.quranWirdEnabled ? 'var(--accent-contrast)' : 'var(--text-muted)',
                  }}
                >
                  {settings.quranWirdEnabled ? t.reminders.activeState : t.reminders.pausedState}
                </button>
              </div>

              <p
                className="text-xs leading-relaxed tabular-nums"
                style={{ color: quranGoalReached ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
              >
                {(quranGoalReached
                  ? t.reminders.quranWirdGoalCompleted
                  : t.reminders.quranWirdGoalBadge
                )
                  .replace('{goal}', formatDigits(quranGoalPages))
                  .replace('{done}', formatDigits(quranPagesToday))}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {t.reminders.quranWirdGoalSelectorLabel}:
                  </span>
                  <div
                    className="inline-flex items-center gap-1 p-1 rounded-xl"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  >
                    {QURAN_GOAL_OPTIONS.map((goal) => {
                      const active = quranGoalPages === goal;
                      return (
                        <button
                          key={goal}
                          type="button"
                          onClick={() => onChangeQuranGoal(goal)}
                          className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold tabular-nums whitespace-nowrap transition-colors"
                          style={{
                            backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
                            color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                          }}
                        >
                          {t.reminders.quranWirdPagesUnit.replace('{n}', formatDigits(goal))}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor="quran-wird-time" className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {t.reminders.timeLabel}
                  </label>
                  <input
                    id="quran-wird-time"
                    type="time"
                    value={settings.quranWirdTime}
                    onChange={(e) => onUpdateSettings({ quranWirdTime: e.target.value })}
                    className="min-h-[40px] px-3 rounded-lg text-sm tabular-nums outline-none"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  />
                  <button
                    type="button"
                    onClick={onTriggerQuranWirdTest}
                    className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent-primary)',
                    }}
                  >
                    {t.reminders.quranWirdTestBtn}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sound Profile Picker & Test Action */}
        <div
          className="mt-6 pt-5 space-y-4"
          style={{ borderTop: '1px solid var(--border-subtle)' }}
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {t.reminders.soundProfileLabel} ({formatDigits(REMINDER_SOUND_OPTIONS.length)}):
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={handlePickPhoneAudio}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5"
                  style={{
                    backgroundColor: 'var(--gold-soft)',
                    color: 'var(--accent-gold)',
                    border: '1px solid var(--accent-gold)',
                  }}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {language === 'ar' ? 'اختيار نغمة من الهاتف' : 'Choose Audio from Phone'}
                  </span>
                </button>
                {customToneName && (
                  <button
                    type="button"
                    onClick={() => void handleRemoveCustomTone()}
                    aria-label={language === 'ar' ? 'حذف النغمة المخصصة' : 'Remove custom tone'}
                    className="min-h-[34px] px-2.5 py-1 rounded-xl text-xs font-semibold flex items-center gap-1"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: '#DC2626' }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="max-w-[140px] truncate">{customToneName}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {REMINDER_SOUND_OPTIONS.map((prof) => {
                const active = settings.soundProfile === prof.id;
                return (
                  <button
                    key={prof.id}
                    type="button"
                    onClick={() => {
                      if (prof.id === 'custom_phone' && !customToneName) {
                        fileInputRef.current?.click();
                        return;
                      }
                      onUpdateSettings({ soundProfile: prof.id, soundEnabled: true });
                      playReminderSound(prof.id);
                    }}
                    className="min-h-[36px] px-3 py-1 rounded-xl text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                      color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    {prof.id === 'custom_phone' && customToneName
                      ? `${prof.label[language]} (${customToneName})`
                      : prof.label[language]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Alert Duration Slider (10..180s) */}
          <div
            className="mt-4 mb-4 p-3.5 rounded-2xl space-y-2"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span style={{ color: 'var(--text-primary)' }}>
                {language === 'ar'
                  ? 'مدة استمرار نغمة التنبيه (من ١٠ إلى ١٨٠ ثانية)'
                  : 'Alert Sound Duration (10s–180s)'}
              </span>
              <span dir="ltr" className="font-mono" style={{ color: 'var(--accent-gold)' }}>
                {formatDigits(settings.alertDurationSeconds ?? 30)}s
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={180}
              step={5}
              value={settings.alertDurationSeconds ?? 30}
              onChange={(e) => onUpdateSettings({ alertDurationSeconds: Number(e.target.value) })}
              className="w-full accent-amber-600"
              aria-label="Reminder alert sound duration"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <Volume2 className="w-4 h-4" />
                <span>
                  {t.reminders.chimeLabel}: {settings.soundEnabled ? t.reminders.chimeOn : t.reminders.chimeOff}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ vibrationEnabled: !(settings.vibrationEnabled ?? true) })
                }
                className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors"
                style={{
                  backgroundColor:
                    (settings.vibrationEnabled ?? true) ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                  color:
                    (settings.vibrationEnabled ?? true) ? 'var(--accent-primary)' : 'var(--text-muted)',
                  border: `1px solid ${(settings.vibrationEnabled ?? true) ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                }}
              >
                <Smartphone className="w-4 h-4" />
                <span>
                  {language === 'ar'
                    ? `الهزاز: ${(settings.vibrationEnabled ?? true) ? 'مفعّل' : 'متوقف'}`
                    : `Vibration: ${(settings.vibrationEnabled ?? true) ? 'On' : 'Off'}`}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    topNotificationsVisible: settings.topNotificationsVisible === false,
                  })
                }
                className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer"
                style={{
                  backgroundColor:
                    settings.topNotificationsVisible !== false ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                  color:
                    settings.topNotificationsVisible !== false ? 'var(--accent-primary)' : 'var(--text-muted)',
                  border: `1px solid ${settings.topNotificationsVisible !== false ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                }}
              >
                {settings.topNotificationsVisible !== false ? (
                  <Bell className="w-4 h-4" />
                ) : (
                  <BellOff className="w-4 h-4" />
                )}
                <span>
                  {language === 'ar'
                    ? `إشعارات أعلى الهاتف: ${settings.topNotificationsVisible !== false ? 'ظاهرة' : 'مخفية'}`
                    : `Top Alerts: ${settings.topNotificationsVisible !== false ? 'Shown' : 'Hidden'}`}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={onTriggerTestReminder}
              className="min-h-[44px] px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-contrast)',
              }}
            >
              <BellRing className="w-4 h-4" />
              <span>{t.reminders.testNow}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Browser Notifications & Status Panel */}
      <div
        className="lg:col-span-5 rounded-3xl p-6 sm:p-8 flex flex-col justify-between"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
            >
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold">{t.reminders.browserTitle}</h3>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {t.reminders.browserSubtitle}
              </p>
            </div>
          </div>

          <div
            className="p-4 rounded-2xl text-sm leading-relaxed"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {notificationPermission === 'granted' && <span>{t.reminders.permGranted}</span>}
            {notificationPermission === 'default' && <span>{t.reminders.permDefault}</span>}
            {notificationPermission === 'denied' && <span>{t.reminders.permDenied}</span>}
            {notificationPermission === 'unsupported' && <span>{t.reminders.permUnsupported}</span>}
          </div>

            {notificationPermission === 'default' && (
              <button
                type="button"
                onClick={onRequestBrowserPermission}
                className="mt-4 w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-transform active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-contrast)',
                }}
              >
                {t.reminders.allowNotifications}
              </button>
            )}

            <div className="mt-4">
              <PhoneNotificationEnablerCard
                language={language}
                wakeLockEnabled={Boolean(settings.wakeLockEnabled)}
                onToggleWakeLock={() => onUpdateSettings({ wakeLockEnabled: !settings.wakeLockEnabled })}
                compact
              />
            </div>

            {/* Shake Phone to Stop Alerts, Alarms & Adhan */}
            <div
              className="mt-5 p-4 rounded-2xl space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: `1px solid ${settings.shakeToStopEnabled !== false ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                  <Smartphone className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-gold)' }} />
                  <span>هزّ الهاتف لإيقاف التنبيهات والأذان</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ shakeToStopEnabled: settings.shakeToStopEnabled === false })
                  }
                  className="min-h-[38px] px-3 py-1 rounded-xl text-xs font-bold transition-colors shrink-0"
                  style={{
                    backgroundColor:
                      settings.shakeToStopEnabled !== false ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color:
                      settings.shakeToStopEnabled !== false
                        ? 'var(--accent-contrast)'
                        : 'var(--text-secondary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {settings.shakeToStopEnabled !== false ? 'مفعّل' : 'متوقف'}
                </button>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                عند رنين الأذان أو المنبّه أو أي إشعار تذكيري، يكفي تحريك/هزّ الهاتف لإيقاف الصوت والشاشة فوراً ({shakeSupported ? 'مستشعر الحركة مدعوم' : 'متاح على أجهزة الهواتف المزودة بمستشعر الحركة'}).
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    حساسية الاهتزاز:
                  </span>
                  {([
                    { id: 'high', label: 'خفيف' },
                    { id: 'medium', label: 'متوسط' },
                    { id: 'low', label: 'قوي' },
                  ] as { id: ShakeSensitivity; label: string }[]).map((lvl) => {
                    const active = (settings.shakeSensitivity ?? 'medium') === lvl.id;
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => onUpdateSettings({ shakeSensitivity: lvl.id, shakeToStopEnabled: true })}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors"
                        style={{
                          backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                          color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        {lvl.label}
                      </button>
                    );
                  })}
                </div>

                {shakeNeedsPrompt && (
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await requestShakePermission();
                      setShakePermStatus(res === 'granted' ? 'granted' : 'denied');
                    }}
                    className="px-3 py-1.5 rounded-xl text-[11px] font-bold"
                    style={{
                      backgroundColor: 'var(--gold-soft)',
                      color: 'var(--accent-gold)',
                      border: '1px solid var(--accent-gold)',
                    }}
                  >
                    {shakePermStatus === 'granted'
                      ? 'تم تفعيل مستشعر iOS ✓'
                      : shakePermStatus === 'denied'
                        ? 'يرجى السماح من إعدادات Safari'
                        : 'تفعيل مستشعر اهتزاز الهاتف'}
                  </button>
                )}
              </div>
            </div>

            {/* Screen Wake Lock & Background Mode Card */}
            <div
              className="mt-5 p-4 rounded-2xl space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: `1px solid ${settings.wakeLockEnabled ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                  <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                  <span>وضع سكون الهاتف والعمل في الخلفية</span>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ wakeLockEnabled: !settings.wakeLockEnabled })}
                  className="min-h-[38px] px-3 py-1 rounded-xl text-xs font-bold transition-colors shrink-0"
                  style={{
                    backgroundColor: settings.wakeLockEnabled ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: settings.wakeLockEnabled ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {settings.wakeLockEnabled ? 'مفعّل' : 'متوقف'}
                </button>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                يمنع إغلاق الشاشة أثناء جلسات الذكر والتلاوة، ويبقي مواقيت الأذان والمنبهات الدورية نشطة دون انقطاع ({wakeLockSupported ? 'مدعوم على هذا المتصفح' : 'يعمل عبر جدولة الخلفية'}).
              </p>
            </div>

            {/* Situational Quranic Ayah Reminders */}
            <div className="mt-5 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                <Sparkles className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                <span>تنبيهات الآيات القرآنية حسب الأحوال والمواقف</span>
              </div>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-0.5">
                {AYAH_SITUATION_REMINDERS.map((item) => {
                  const enabled = activeAyahSituations.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="p-3 rounded-2xl space-y-2"
                      style={{
                        backgroundColor: enabled ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                        border: `1px solid ${enabled ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                          {item.title}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              if (onTriggerAyahSituation) {
                                onTriggerAyahSituation(item);
                              } else {
                                playReminderSound(settings.soundProfile || 'chime');
                              }
                            }}
                            className="min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-bold"
                            style={{
                              backgroundColor: 'var(--gold-soft)',
                              color: 'var(--accent-gold)',
                            }}
                          >
                            تجربة التنبيه
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const next = enabled
                                ? activeAyahSituations.filter((id) => id !== item.id)
                                : [...activeAyahSituations, item.id];
                              onUpdateSettings({ ayahNotificationSituations: next });
                            }}
                            className="min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-bold"
                            style={{
                              backgroundColor: enabled ? 'var(--accent-primary)' : 'var(--bg-surface)',
                              color: enabled ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                              border: '1px solid var(--border-subtle)',
                            }}
                          >
                            {enabled ? 'مفعّل' : 'تفعيل'}
                          </button>
                        </div>
                      </div>
                      <p className="font-arabic-serif text-xs leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                        «{item.ayah}»
                      </p>
                      <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {item.ref}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            {/* Smart Categorized Notifications Quick Gallery */}
            <div className="mt-5 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                <BellRing className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                <span>
                  {language === 'ar'
                    ? 'معرض الإشعارات والتنبيهات الذكية (تشغيل ومعاينة فورية)'
                    : 'Smart Alerts Quick Gallery'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {[
                  {
                    title: 'تنبيه صلاة الضحى والبركة',
                    text: 'حافظ على ركعتَي صلاة الضحى؛ فإنها صلاة الأوابين وتُجزئ عن صدقة كل مفصل في بدنك.',
                    source: 'صحيح مسلم · وقت الضحى',
                    ref: 'تحصين ونشاط صباحي',
                  },
                  {
                    title: 'تذكير صيام الإثنين والخميس والأيام البيض',
                    text: 'من صام يوماً في سبيل الله باعد الله وجهه عن النار سبعين خريفاً — جدد نيتك لصيام التطوع.',
                    source: 'متفق عليه · سنن الصيام',
                    ref: 'الإثنين · الخميس · ١٣-١٤-١٥',
                  },
                  {
                    title: 'تذكير الورد القرآني والتدبر',
                    text: 'لا تجعل يومك يمضي دون أن تقرأ ولو عشر آيات من كتاب الله؛ فالقرآن ربيع القلوب ونور الصدور.',
                    source: 'مصحف التطبيق · الورد اليومي',
                    ref: 'تدبر وتلاوة',
                  },
                  {
                    title: 'تنبيه بر الوالدين والدعاء لهما',
                    text: '﴿رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا﴾ — اتصل بوالديك أو ادعُ لهما الآن في هذه الساعة.',
                    source: 'سورة الإسراء: ٢٤',
                    ref: 'أعظم أبواب البر',
                  },
                  {
                    title: 'إشعار الاستغفار وشرب الماء والراحة',
                    text: 'أستغفر الله العظيم وأتوب إليه — تذكر شرب كأس ماء وإراحة عينيك دقيقة مع ذكر الله.',
                    source: 'أذكار وعافية',
                    ref: 'تذكير صحي وإيماني',
                  },
                  {
                    title: 'تنبيه قيام الليل والثلث الأخير',
                    text: 'أقرب ما يكون الرب من العبد في جوف الليل الآخر؛ صلِّ ما تيسر ولو بركعة الوتر قبل أن تنام.',
                    source: 'رواه الترمذي والنسائي',
                    ref: 'شرف المؤمن',
                  },
                ].map((alertItem) => (
                  <button
                    key={alertItem.title}
                    type="button"
                    onClick={() => {
                      if (onTriggerAyahSituation) {
                        onTriggerAyahSituation({
                          id: alertItem.title,
                          title: alertItem.title,
                          ayah: alertItem.text,
                          ref: `${alertItem.source} · ${alertItem.ref}`,
                        });
                      } else {
                        playReminderSound(settings.soundProfile || 'chime');
                      }
                    }}
                    className="p-3 rounded-2xl text-start space-y-1 transition hover:opacity-95 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-extrabold" style={{ color: 'var(--accent-primary)' }}>
                        {alertItem.title}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}>
                        إطلاق ↗
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                      {alertItem.text}
                    </p>
                  </button>
                ))}
              </div>
            </div>
        </div>

        <div
          className="mt-6 pt-4 text-xs leading-relaxed"
          style={{ color: 'var(--text-muted)', borderTop: '1px solid var(--border-subtle)' }}
        >
          {t.reminders.quoteFooter}
        </div>
      </div>
    </section>
    </div>
  );
};
