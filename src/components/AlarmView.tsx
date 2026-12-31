import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlarmClock, BellRing, Plus, RefreshCw, Trash2, Upload, Volume2 } from 'lucide-react';
import { AlarmItem, AlarmSoundKind, Language, PrayerNameKey } from '../types';
import { formatDigits } from '../data/adhkar';
import { ALARM_SOUND_OPTIONS, playAlarmRingtone } from '../utils/sound';
import { getCustomPhoneAudioMeta, saveCustomPhoneAudio } from '../utils/customSoundStorage';
import { PhoneNotificationEnablerCard } from './PhoneNotificationEnablerCard';

interface AlarmViewProps {
  language: Language;
  alarms: AlarmItem[];
  livePrayerTimings: Record<PrayerNameKey, string> | null;
  alertDurationSeconds?: number;
  onChangeAlertDuration?: (sec: number) => void;
  wakeLockEnabled?: boolean;
  onToggleWakeLock?: () => void;
  onAddAlarm: (alarm: Omit<AlarmItem, 'id'>) => void;
  onToggleAlarm: (id: string) => void;
  onUpdateAlarmTime: (id: string, time: string) => void;
  onDeleteAlarm: (id: string) => void;
  onSyncPrayerAlarms: () => void;
  onTestAlarmRing: (alarm: AlarmItem) => void;
}

const WEEKDAYS: { id: number; label: Record<Language, string> }[] = [
  { id: 0, label: { ar: 'أحد', fr: 'Dim', en: 'Sun' } },
  { id: 1, label: { ar: 'إثنين', fr: 'Lun', en: 'Mon' } },
  { id: 2, label: { ar: 'ثلاثاء', fr: 'Mar', en: 'Tue' } },
  { id: 3, label: { ar: 'أربعاء', fr: 'Mer', en: 'Wed' } },
  { id: 4, label: { ar: 'خميس', fr: 'Jeu', en: 'Thu' } },
  { id: 5, label: { ar: 'جمعة', fr: 'Ven', en: 'Fri' } },
  { id: 6, label: { ar: 'سبت', fr: 'Sam', en: 'Sat' } },
];

export const AlarmView: React.FC<AlarmViewProps> = ({
  language,
  alarms,
  livePrayerTimings,
  alertDurationSeconds = 45,
  onChangeAlertDuration,
  wakeLockEnabled = false,
  onToggleWakeLock,
  onAddAlarm,
  onToggleAlarm,
  onUpdateAlarmTime,
  onDeleteAlarm,
  onSyncPrayerAlarms,
  onTestAlarmRing,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newLabel, setNewLabel] = useState<string>('');
  const [newTime, setNewTime] = useState<string>('05:30');
  const [newSound, setNewSound] = useState<AlarmSoundKind>('fajr_soft');
  const [newRepeatDays, setNewRepeatDays] = useState<number[]>([]);
  const [syncedFlash, setSyncedFlash] = useState<boolean>(false);
  const [customToneName, setCustomToneName] = useState<string | null>(null);
  const phoneAudioRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    void getCustomPhoneAudioMeta().then((meta) => {
      if (meta?.name) setCustomToneName(meta.name);
    });
  }, []);

  const handlePhoneAlarmUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const saved = await saveCustomPhoneAudio(file);
      setCustomToneName(saved.name);
      setNewSound('custom_phone');
      playAlarmRingtone('custom_phone');
    } catch {
      // ignore error
    }
    e.target.value = '';
  };

  const getSoundLabel = (kind: AlarmSoundKind) => {
    const found = ALARM_SOUND_OPTIONS.find((opt) => opt.id === kind);
    if (kind === 'custom_phone' && customToneName) {
      return `${found?.label[language] ?? 'Phone Tone'} (${customToneName})`;
    }
    return found?.label[language] ?? kind;
  };

  const labels = {
    ar: {
      title: 'المنبه الإسلامي المدمج',
      subtitle: 'منبهات مضبوطة لقيام الليل والفجر والأذكار ومواعيدك اليومية مع غفوة ٥ دقائق',
      nextAlarmLabel: 'المنبه القادم بعد:',
      noActiveAlarm: 'لا يوجد منبه مفعّل حالياً',
      syncPrayerBtn: 'مزامنة وقت الفجر والثلث الأخير من المواقيت',
      syncedDone: 'تمت المزامنة مع مواقيت اليوم ✓',
      addBtn: '+ إضافة منبه جديد',
      formTitle: 'ضبط منبه جديد',
      labelField: 'اسم المنبه',
      labelPlaceholder: 'مثال: صلاة الفجر، ورد القرآن، موعد السحور...',
      timeField: 'الوقت',
      soundField: 'نغمة التنبيه',
      repeatField: 'التكرار الأسبوعي (اتركه فارغاً للتكرار يومياً)',
      saveBtn: 'حفظ وتفعيل المنبه',
      cancelBtn: 'إلغاء',
      everyDay: 'كل يوم',
      testRingBtn: 'تجربة الرنين',
      snoozeTag: 'غفوة ٥ د',
      sounds: {
        fajr_soft: 'نغمة الفجر الهادئة',
        birds: 'زقزقة العصافير',
        chime: 'رنين روحاني دافئ',
        bell: 'جرس تنبيه واضح',
      } as Record<AlarmSoundKind, string>,
    },
    fr: {
      title: 'Réveil Islamique Intégré',
      subtitle: 'Alarmes dédiées au Qiyam, Fajr, Adhkar et vos rappels personnels avec rappel 5 min',
      nextAlarmLabel: 'Prochaine alarme dans :',
      noActiveAlarm: 'Aucune alarme active',
      syncPrayerBtn: 'Synchroniser Fajr & Dernier Tiers',
      syncedDone: 'Synchronisé avec les horaires du jour ✓',
      addBtn: '+ Ajouter une alarme',
      formTitle: 'Nouvelle alarme',
      labelField: 'Libellé',
      labelPlaceholder: 'Ex: Prière du Fajr, Lecture Coran...',
      timeField: 'Heure',
      soundField: 'Sonnerie',
      repeatField: 'Jours de répétition (vide = tous les jours)',
      saveBtn: 'Enregistrer',
      cancelBtn: 'Annuler',
      everyDay: 'Tous les jours',
      testRingBtn: 'Tester',
      snoozeTag: 'Rappel 5m',
      sounds: {
        fajr_soft: 'Mélodie Douce du Fajr',
        birds: 'Chant des Oiseaux',
        chime: 'Carillon Spirituel',
        bell: 'Cloche Claire',
      } as Record<AlarmSoundKind, string>,
    },
    en: {
      title: 'Integrated Islamic Alarm Clock',
      subtitle: 'Dedicated alarms for Last Third Qiyam, Fajr, Adhkar, and custom schedules with 5m snooze',
      nextAlarmLabel: 'Next alarm in:',
      noActiveAlarm: 'No active alarm enabled',
      syncPrayerBtn: 'Sync Fajr & Last Third from Prayer Times',
      syncedDone: 'Synced with today’s prayer schedule ✓',
      addBtn: '+ Add New Alarm',
      formTitle: 'Configure New Alarm',
      labelField: 'Alarm Label',
      labelPlaceholder: 'e.g., Fajr Prayer, Suhoor, Quran Wird...',
      timeField: 'Time',
      soundField: 'Ringtone Sound',
      repeatField: 'Repeat Days (leave empty for daily)',
      saveBtn: 'Save & Enable Alarm',
      cancelBtn: 'Cancel',
      everyDay: 'Every day',
      testRingBtn: 'Test Ring',
      snoozeTag: '5m Snooze',
      sounds: {
        fajr_soft: 'Gentle Fajr Melody',
        birds: 'Morning Birds',
        chime: 'Warm Spiritual Chime',
        bell: 'Clear Alert Bell',
      } as Record<AlarmSoundKind, string>,
    },
  }[language];

  const nextAlarmCountdown = useMemo(() => {
    const activeAlarms = alarms.filter((a) => a.enabled);
    if (activeAlarms.length === 0) return null;

    const currentTotalMin = now.getHours() * 60 + now.getMinutes();
    const currentDay = now.getDay();
    let bestDiffMin = Infinity;
    let bestAlarm: AlarmItem | null = null;

    for (const alarm of activeAlarms) {
      const [hStr, mStr] = alarm.time.split(':');
      const alarmMin = (Number(hStr) || 0) * 60 + (Number(mStr) || 0);
      for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
        const targetDay = (currentDay + dayOffset) % 7;
        if (alarm.repeatDays.length > 0 && !alarm.repeatDays.includes(targetDay)) continue;
        const diff = dayOffset * 1440 + alarmMin - currentTotalMin;
        if (diff > 0 && diff < bestDiffMin) {
          bestDiffMin = diff;
          bestAlarm = alarm;
          break;
        }
      }
    }

    if (!bestAlarm || !Number.isFinite(bestDiffMin)) return null;
    const hrs = Math.floor(bestDiffMin / 60);
    const mins = bestDiffMin % 60;
    return {
      alarm: bestAlarm,
      text:
        language === 'ar'
          ? `${formatDigits(hrs)} س ${formatDigits(mins)} د`
          : `${hrs}h ${mins}m`,
    };
  }, [alarms, now, language]);

  const handleSaveNewAlarm = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLabel =
      newLabel.trim() ||
      (language === 'ar' ? 'منبه تذكيري' : language === 'fr' ? 'Alarme quotidienne' : 'Daily Alarm');
    onAddAlarm({
      label: cleanLabel,
      time: newTime,
      enabled: true,
      repeatDays: newRepeatDays,
      sound: newSound,
      snoozeMinutes: 5,
      kind: 'custom',
    });
    setNewLabel('');
    setNewRepeatDays([]);
    setShowAddForm(false);
  };

  const toggleDayInForm = (dayId: number) => {
    setNewRepeatDays((prev) =>
      prev.includes(dayId) ? prev.filter((d) => d !== dayId) : [...prev, dayId].sort()
    );
  };

  const formatRepeatSummary = (days: number[]) => {
    if (days.length === 0 || days.length === 7) return labels.everyDay;
    return days
      .map((d) => WEEKDAYS.find((w) => w.id === d)?.label[language] ?? '')
      .filter(Boolean)
      .join(' · ');
  };

  return (
    <section className="space-y-5">
      {/* Live Digital Clock & Next Alarm Banner */}
      <div
        className="rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
            >
              <AlarmClock className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {labels.title}
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                {labels.subtitle}
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3 text-xs font-bold">
            {nextAlarmCountdown ? (
              <span
                className="px-3 py-1.5 rounded-xl tabular-nums"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
              >
                {labels.nextAlarmLabel} {nextAlarmCountdown.text} ({nextAlarmCountdown.alarm.label})
              </span>
            ) : (
              <span
                className="px-3 py-1.5 rounded-xl"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-muted)' }}
              >
                {labels.noActiveAlarm}
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                onSyncPrayerAlarms();
                setSyncedFlash(true);
                window.setTimeout(() => setSyncedFlash(false), 2200);
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
              style={{
                backgroundColor: syncedFlash ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                color: syncedFlash ? 'var(--accent-gold)' : 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{syncedFlash ? labels.syncedDone : labels.syncPrayerBtn}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
          <div
            dir="ltr"
            className="text-3xl sm:text-4xl font-bold tabular-nums tracking-tight"
            style={{ color: 'var(--accent-primary)' }}
          >
            {formatDigits(
              `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 whitespace-nowrap"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-contrast)',
            }}
          >
            <Plus className="w-4 h-4" />
            <span>{labels.addBtn.replace(/^\+\s*/, '')}</span>
          </button>
        </div>
      </div>

      {/* Ringing Duration Slider (10s - 180s) & Phone Notification Wizard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div
          className="lg:col-span-5 rounded-3xl p-5 flex flex-col justify-between gap-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar'
                  ? 'مدة استمرار رنين المنبه'
                  : language === 'fr'
                    ? 'Durée de la sonnerie'
                    : 'Alarm Ring Duration'}
              </h3>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar'
                  ? 'اختر مدة الرنين المتواصل من ١٠ إلى ١٨٠ ثانية قبل الصمت التلقائي'
                  : 'Adjust continuous ring length (10–180 seconds)'}
              </p>
            </div>
            <span
              dir="ltr"
              className="px-3 py-1 rounded-xl text-sm font-mono font-bold tabular-nums shrink-0"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
            >
              {formatDigits(alertDurationSeconds)}s
            </span>
          </div>

          <input
            type="range"
            min={10}
            max={180}
            step={5}
            value={alertDurationSeconds}
            onChange={(e) => onChangeAlertDuration?.(Number(e.target.value))}
            aria-label={language === 'ar' ? 'مدة استمرار رنين المنبه بالثواني' : 'Alarm ring duration'}
            className="w-full accent-amber-600"
          />

          <div className="flex items-center justify-between gap-1.5">
            {[15, 30, 60, 120, 180].map((sec) => {
              const active = alertDurationSeconds === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => onChangeAlertDuration?.(sec)}
                  className="flex-1 min-h-[30px] rounded-xl text-[11px] font-bold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  }}
                >
                  {formatDigits(sec)}s
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          <PhoneNotificationEnablerCard
            language={language}
            wakeLockEnabled={wakeLockEnabled}
            onToggleWakeLock={onToggleWakeLock}
            compact
          />
        </div>
      </div>

      {/* Add New Alarm Form */}
      {showAddForm && (
        <form
          onSubmit={handleSaveNewAlarm}
          className="rounded-3xl p-5 sm:p-6 space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1.5px solid var(--accent-gold)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            {labels.formTitle}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="alarm-label-input" className="block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {labels.labelField}
              </label>
              <input
                id="alarm-label-input"
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder={labels.labelPlaceholder}
                className="w-full min-h-[42px] px-3.5 rounded-xl text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="alarm-time-input" className="block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {labels.timeField}
              </label>
              <input
                id="alarm-time-input"
                type="time"
                required
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl text-sm font-bold tabular-nums outline-none"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {labels.soundField} ({formatDigits(ALARM_SOUND_OPTIONS.length)})
              </span>
              <input
                ref={phoneAudioRef}
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={handlePhoneAlarmUpload}
              />
              <button
                type="button"
                onClick={() => phoneAudioRef.current?.click()}
                className="min-h-[32px] px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1"
                style={{
                  backgroundColor: 'var(--gold-soft)',
                  color: 'var(--accent-gold)',
                  border: '1px solid var(--accent-gold)',
                }}
              >
                <Upload className="w-3 h-3" />
                <span>{language === 'ar' ? 'نغمة من الهاتف' : 'Pick Phone File'}</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ALARM_SOUND_OPTIONS.map((snd) => {
                const active = newSound === snd.id;
                return (
                  <button
                    key={snd.id}
                    type="button"
                    onClick={() => {
                      if (snd.id === 'custom_phone' && !customToneName) {
                        phoneAudioRef.current?.click();
                        return;
                      }
                      setNewSound(snd.id);
                      playAlarmRingtone(snd.id);
                    }}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                      color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{getSoundLabel(snd.id)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              {labels.repeatField}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {WEEKDAYS.map((day) => {
                const active = newRepeatDays.includes(day.id);
                return (
                  <button
                    key={day.id}
                    type="button"
                    onClick={() => toggleDayInForm(day.id)}
                    className="min-h-[36px] px-3 py-1 rounded-xl text-xs font-semibold"
                    style={{
                      backgroundColor: active ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                      color: active ? 'var(--accent-gold)' : 'var(--text-secondary)',
                      border: `1px solid ${active ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    {day.label[language]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-semibold"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
            >
              {labels.cancelBtn}
            </button>
            <button
              type="submit"
              className="min-h-[40px] px-5 py-1.5 rounded-xl text-xs font-bold"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              {labels.saveBtn}
            </button>
          </div>
        </form>
      )}

      {/* Alarms Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {alarms.map((alarm) => (
          <article
            key={alarm.id}
            className="rounded-3xl p-5 flex flex-col justify-between gap-4 transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: `1px solid ${alarm.enabled ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="text-sm sm:text-base font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                  {alarm.label}
                </div>
                <div className="text-xs flex flex-wrap items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                  <span>{formatRepeatSummary(alarm.repeatDays)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{getSoundLabel(alarm.sound)}</span>
                  {alarm.kind === 'fajr' && livePrayerTimings?.Fajr && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span style={{ color: 'var(--accent-gold)' }}>
                        ({formatDigits(livePrayerTimings.Fajr)})
                      </span>
                    </>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleAlarm(alarm.id)}
                aria-pressed={alarm.enabled}
                className="min-h-[38px] px-3.5 py-1 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
                style={{
                  backgroundColor: alarm.enabled ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: alarm.enabled ? 'var(--accent-contrast)' : 'var(--text-muted)',
                }}
              >
                {alarm.enabled
                  ? language === 'ar'
                    ? 'مفعّل'
                    : language === 'fr'
                      ? 'Actif'
                      : 'ON'
                  : language === 'ar'
                    ? 'متوقف'
                    : language === 'fr'
                      ? 'Arrêt'
                      : 'OFF'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <input
                type="time"
                aria-label={alarm.label}
                value={alarm.time}
                onChange={(e) => onUpdateAlarmTime(alarm.id, e.target.value)}
                className="min-h-[42px] px-3 rounded-xl text-xl font-bold tabular-nums outline-none"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: alarm.enabled ? 'var(--text-primary)' : 'var(--text-muted)',
                  border: '1px solid var(--border-subtle)',
                }}
              />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onTestAlarmRing(alarm)}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                  style={{
                    backgroundColor: 'var(--gold-soft)',
                    color: 'var(--accent-gold)',
                  }}
                >
                  <BellRing className="w-3.5 h-3.5" />
                  <span>{labels.testRingBtn}</span>
                </button>

                {alarm.kind === 'custom' && (
                  <button
                    type="button"
                    onClick={() => onDeleteAlarm(alarm.id)}
                    aria-label="Delete alarm"
                    className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: '#DC2626' }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
