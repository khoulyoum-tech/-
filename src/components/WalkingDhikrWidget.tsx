import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  CheckCircle2,
  Flame,
  Footprints,
  Loader2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import { Language, RecitationVoiceRole } from '../types';
import { formatDigits } from '../data/adhkar';
import {
  RecitationSnapshot,
  getRecitationSnapshot,
  setDhikrVoiceRole,
  subscribeRecitation,
  toggleDhikrRecitation,
} from '../utils/dhikrRecitation';

interface WalkingDhikrWidgetProps {
  language: Language;
  isDarkTheme: boolean;
  onCreditTasbeeh?: (delta: number) => void;
  walkingAutoTrack?: boolean;
  onChangeWalkingAutoTrack?: (v: boolean) => void;
  endOfDayReminderTime?: string;
}

interface WalkingDhikrItem {
  id: string;
  ar: string;
  virtue: Record<Language, string>;
}

const WALKING_ADHKAR: WalkingDhikrItem[] = [
  {
    id: 'subhanallah',
    ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    virtue: {
      ar: 'كلمتان خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن',
      fr: 'Deux paroles légères sur la langue, lourdes dans la balance',
      en: 'Light on the tongue, heavy on the scale, beloved to the Most Merciful',
    },
  },
  {
    id: 'alhamdulillah',
    ar: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ حَمْدًا كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ',
    virtue: {
      ar: 'الحمد لله تملأ الميزان وتزيد النعم بركةً وطمأنينة',
      fr: 'La louange à Allah remplit la balance de bénédictions',
      en: 'Alhamdulillah fills the scales with gratitude and barakah',
    },
  },
  {
    id: 'tahlil',
    ar: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    virtue: {
      ar: 'أفضل الذكر لا إله إلا الله، وحرزٌ للمسلم في طريقه وممشاه',
      fr: 'La meilleure évocation et une protection tout au long du chemin',
      en: 'The finest remembrance and a shield along your path',
    },
  },
  {
    id: 'allahuakbar',
    ar: 'اللَّهُ أَكْبَرُ كَبِيرًا، وَالْحَمْدُ لِلَّهِ كَثِيرًا، وَسُبْحَانَ اللَّهِ بُكْرَةً وَأَصِيلًا',
    virtue: {
      ar: 'تفتح لها أبواب السماء وتشحن القلب بالسكينة والعزيمة',
      fr: 'Les portes du ciel s’ouvrent devant cette glorification',
      en: 'The gates of heaven open for it and strengthen the heart',
    },
  },
  {
    id: 'istighfar',
    ar: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيَّ الْقَيُّومَ وَأَتُوبُ إِلَيْهِ',
    virtue: {
      ar: 'الاستغفار يفتح الأقفال ويزيل الهم ويجلب الرزق والقوة',
      fr: 'L’istighfar apaise le cœur et ouvre les portes de la miséricorde',
      en: 'Seeking forgiveness removes worry and brings ease and strength',
    },
  },
  {
    id: 'hawqala',
    ar: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ',
    virtue: {
      ar: 'كنزٌ من كنوز الجنة وسبب في القوة والنشاط أثناء السير',
      fr: 'Un trésor du Paradis qui renouvelle force et sérénité',
      en: 'A treasure of Paradise that renews bodily and spiritual strength',
    },
  },
  {
    id: 'salawat',
    ar: 'اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
    virtue: {
      ar: 'من صلى على النبي ﷺ صلاةً صلى الله عليه بها عشراً',
      fr: 'Celui qui prie sur le Prophète ﷺ une fois, Allah le bénit dix fois',
      en: 'Whoever sends one blessing on the Prophet ﷺ receives ten from Allah',
    },
  },
  {
    id: 'kursi',
    ar: 'اللَّهُ لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ',
    virtue: {
      ar: 'أعظم آية في كتاب الله، حفظٌ وأمانٌ للسائر والمقيم بإذن الله',
      fr: 'Le plus grand verset du Coran, bouclier spirituel tout au long du chemin',
      en: 'The greatest verse of the Quran, protecting the believer along every path',
    },
  },
  {
    id: 'yunus',
    ar: 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
    virtue: {
      ar: 'دعوة ذي النون؛ ما دعا بها مسلمٌ في شيء قط إلا استجاب الله له',
      fr: 'L’invocation de Jonas (Yunus) qui dissipe toute angoisse',
      en: 'The supplication of Prophet Yunus — relief from every hardship',
    },
  },
  {
    id: 'hasbunallah',
    ar: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
    virtue: {
      ar: 'كلمة التوكل واليقين في السير والسفر وقضاء الحوائج',
      fr: 'Parole de confiance absolue en Allah à chaque pas',
      en: 'Ultimate trust and reliance upon Allah during every step',
    },
  },
  {
    id: 'baqiat',
    ar: 'سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ',
    virtue: {
      ar: 'الباقيات الصالحات أحب الكلام إلى الله وغراس الجنة',
      fr: 'Les quatre paroles bien-aimées d’Allah, semences du Paradis',
      en: 'The enduring righteous words beloved to Allah, trees of Paradise',
    },
  },
  {
    id: 'sayyid',
    ar: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ',
    virtue: {
      ar: 'سيد الاستغفار؛ من قاله موقناً به في يومه أو ليلته كان من أهل الجنة',
      fr: 'Le maître des demandes de pardon, source immense de miséricorde',
      en: 'The Master Supplication for Forgiveness during morning and evening walks',
    },
  },
];

function getTodayStorageKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `maalem_walking_${y}-${m}-${day}`;
}

export const WalkingDhikrWidget: React.FC<WalkingDhikrWidgetProps> = ({
  language,
  isDarkTheme,
  onCreditTasbeeh,
  walkingAutoTrack = false,
  onChangeWalkingAutoTrack,
  endOfDayReminderTime = '21:00',
}) => {
  const storageKey = useMemo(() => getTodayStorageKey(), []);

  const [steps, setSteps] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(storageKey) || '0');
      return Number.isFinite(saved) && saved >= 0 ? saved : 0;
    } catch {
      return 0;
    }
  });
  const [stepGoal, setStepGoal] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('maalem_walking_goal') || '5000');
      return [3000, 5000, 8000, 10000].includes(saved) ? saved : 5000;
    } catch {
      return 5000;
    }
  });
  const [cadence, setCadence] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('maalem_walking_cadence') || '50');
      return [25, 50, 100, 200].includes(saved) ? saved : 50;
    } catch {
      return 50;
    }
  });
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(() => {
    return localStorage.getItem('maalem_walking_reminder') !== 'false';
  });
  const [autoAudio, setAutoAudio] = useState<boolean>(() => {
    return localStorage.getItem('maalem_walking_auto_audio') !== 'false';
  });
  const [isTracking, setIsTracking] = useState<boolean>(false);
  const [sensorStatus, setSensorStatus] = useState<'ready' | 'listening' | 'unsupported' | 'denied'>(() => {
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) return 'unsupported';
    return 'ready';
  });
  const [dhikrIndex, setDhikrIndex] = useState<number>(0);
  const [reminderBannerOpen, setReminderBannerOpen] = useState<boolean>(false);
  const [acknowledgedCount, setAcknowledgedCount] = useState<number>(0);
  const [recitationState, setRecitationState] = useState<RecitationSnapshot>(getRecitationSnapshot);
  const [continuousLoop, setContinuousLoop] = useState<boolean>(false);

  const lastStepTimestampRef = useRef<number>(0);
  const prevMagRef = useRef<number>(9.81);
  const lastTriggeredBucketRef = useRef<number>(Math.floor(steps / cadence));
  const continuousLoopRef = useRef<boolean>(continuousLoop);
  continuousLoopRef.current = continuousLoop;

  useEffect(() => subscribeRecitation(setRecitationState), []);

  // Sync automatic step tracking from Settings when enabled
  useEffect(() => {
    if (!walkingAutoTrack || isTracking) return;
    const DM = typeof window !== 'undefined'
      ? (window.DeviceMotionEvent as unknown as { requestPermission?: () => Promise<'granted' | 'denied'> })
      : undefined;
    if (typeof window !== 'undefined' && 'DeviceMotionEvent' in window && typeof DM?.requestPermission !== 'function') {
      setIsTracking(true);
    }
  }, [walkingAutoTrack, isTracking]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, String(steps));
    } catch {
      // ignore
    }
  }, [steps, storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_walking_goal', String(stepGoal));
      localStorage.setItem('maalem_walking_cadence', String(cadence));
      localStorage.setItem('maalem_walking_reminder', String(reminderEnabled));
      localStorage.setItem('maalem_walking_auto_audio', String(autoAudio));
    } catch {
      // ignore
    }
  }, [stepGoal, cadence, reminderEnabled, autoAudio]);

  const currentDhikr = WALKING_ADHKAR[dhikrIndex % WALKING_ADHKAR.length];

  const playWalkingTrackAtIndex = useCallback(
    (idxToPlay: number) => {
      const normalized = ((idxToPlay % WALKING_ADHKAR.length) + WALKING_ADHKAR.length) % WALKING_ADHKAR.length;
      const targetDhikr = WALKING_ADHKAR[normalized];
      setDhikrIndex(normalized);
      void toggleDhikrRecitation(
        `walk-${targetDhikr.id}`,
        targetDhikr.ar,
        language === 'ar' ? 'تعذر تشغيل صوت الذكر' : 'Could not load voice audio',
        undefined,
        () => {
          if (continuousLoopRef.current) {
            playWalkingTrackAtIndex(normalized + 1);
          }
        }
      );
    },
    [language]
  );

  const triggerDhikrReminder = useCallback(
    (nextIndex: number, playVoice: boolean) => {
      const normalized = ((nextIndex % WALKING_ADHKAR.length) + WALKING_ADHKAR.length) % WALKING_ADHKAR.length;
      setDhikrIndex(normalized);
      setReminderBannerOpen(true);
      if (playVoice) {
        playWalkingTrackAtIndex(normalized);
      }
    },
    [playWalkingTrackAtIndex]
  );

  // Watch step count crossing the configured walking Dhikr cadence
  useEffect(() => {
    const currentBucket = Math.floor(steps / cadence);
    if (reminderEnabled && currentBucket > lastTriggeredBucketRef.current && steps > 0) {
      lastTriggeredBucketRef.current = currentBucket;
      triggerDhikrReminder(currentBucket - 1, autoAudio);
    } else if (currentBucket < lastTriggeredBucketRef.current) {
      lastTriggeredBucketRef.current = currentBucket;
    }
  }, [steps, cadence, reminderEnabled, autoAudio, triggerDhikrReminder]);

  // Real DeviceMotionEvent accelerometer step detection while walking
  useEffect(() => {
    if (!isTracking || typeof window === 'undefined' || !('DeviceMotionEvent' in window)) return;

    const handleMotion = (ev: DeviceMotionEvent) => {
      const acc = ev.accelerationIncludingGravity || ev.acceleration;
      if (!acc) return;
      const x = acc.x ?? 0;
      const y = acc.y ?? 0;
      const z = acc.z ?? 0;
      const mag = Math.sqrt(x * x + y * y + z * z);
      const delta = Math.abs(mag - prevMagRef.current);
      prevMagRef.current = mag;

      const nowMs = Date.now();
      // Human walking cadence peak threshold (~2.1 m/s^2 variation, >= 330ms apart)
      if (delta > 2.15 && nowMs - lastStepTimestampRef.current > 330) {
        lastStepTimestampRef.current = nowMs;
        setSteps((s) => s + 1);
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    setSensorStatus('listening');
    return () => {
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [isTracking]);

  const handleToggleTracking = async () => {
    if (isTracking) {
      setIsTracking(false);
      setSensorStatus('ready');
      return;
    }
    const DM = window.DeviceMotionEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof DM?.requestPermission === 'function') {
      try {
        const res = await DM.requestPermission();
        if (res !== 'granted') {
          setSensorStatus('denied');
          return;
        }
      } catch {
        setSensorStatus('denied');
        return;
      }
    }
    setIsTracking(true);
  };

  const addSteps = (amount: number) => {
    setSteps((s) => s + amount);
  };

  const distanceKm = (steps * 0.00074).toFixed(2);
  const caloriesKcal = Math.round(steps * 0.04);
  const goalPct = Math.min(100, Math.round((steps / stepGoal) * 100));
  const stepsUntilNextReminder = cadence - (steps % cadence);

  const trackId = `walk-${currentDhikr.id}`;
  const isPlayingThis = recitationState.activeDhikrId === trackId;
  const playStatus = isPlayingThis ? recitationState.status : 'idle';

  return (
    <section
      className="rounded-3xl overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1.5px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Unified Theme Header Banner */}
      <div
        className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
        style={{
          background: 'var(--accent-primary)',
          color: 'var(--accent-contrast)',
        }}
      >
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center shrink-0">
            <Footprints className="w-6 h-6 text-amber-300" />
          </span>
          <div>
            <h3 className="font-arabic-serif text-base sm:text-lg font-bold leading-snug">
              {language === 'ar'
                ? 'حساب السير والتذكير بالذكر أثناء المشي'
                : language === 'fr'
                  ? 'Podomètre & Rappel Dhikr en Marchant'
                  : 'Step Counter & Walking Dhikr Reminder'}
            </h3>
            <p className="text-[11px] sm:text-xs text-white/90">
              {language === 'ar'
                ? 'امشِ في صحةٍ وذكر — تنبيه صوتي حقيقي بالذكر كل عدد محدد من الخطوات'
                : language === 'fr'
                  ? 'Comptez vos pas et recevez des rappels vocaux de Dhikr'
                  : 'Count steps with live motion sensor & real human Dhikr voice prompts'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleToggleTracking()}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-transform active:scale-95"
            style={{
              backgroundColor: isTracking ? 'var(--accent-gold)' : 'var(--bg-surface)',
              color: isTracking ? '#FFFFFF' : 'var(--accent-primary)',
            }}
          >
            {isTracking ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>
              {isTracking
                ? language === 'ar'
                  ? 'إيقاف العدّ'
                  : 'Pause'
                : language === 'ar'
                  ? 'بدء عدّ المشي'
                  : 'Start Walking'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSteps(0);
              lastTriggeredBucketRef.current = 0;
              setReminderBannerOpen(false);
            }}
            aria-label={language === 'ar' ? 'تصفير الخطوات' : 'Reset steps'}
            className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 sm:p-5 space-y-4">
        {/* Metrics + Goal Bar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
              <div className="text-xl sm:text-2xl font-bold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                {formatDigits(steps)}
              </div>
              <div className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar' ? 'خطوة اليوم' : language === 'fr' ? 'Pas' : 'Steps'}
              </div>
            </div>

            <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
              <div dir="ltr" className="text-xl sm:text-2xl font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                {formatDigits(distanceKm)}
              </div>
              <div className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar' ? 'كم' : 'km'}
              </div>
            </div>

            <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
              <div className="text-xl sm:text-2xl font-bold tabular-nums flex items-center justify-center gap-1" style={{ color: 'var(--accent-gold)' }}>
                <Flame className="w-4 h-4 shrink-0" />
                <span>{formatDigits(caloriesKcal)}</span>
              </div>
              <div className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar' ? 'سعرة' : 'kcal'}
              </div>
            </div>
          </div>

          <div className="md:col-span-7 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              <span style={{ color: 'var(--text-primary)' }}>
                {language === 'ar'
                  ? `الهدف اليومي: ${formatDigits(steps)} / ${formatDigits(stepGoal)} خطوة (${formatDigits(goalPct)}%)`
                  : `Daily Goal: ${steps} / ${stepGoal} steps (${goalPct}%)`}
              </span>
              <span className="tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                {reminderEnabled
                  ? language === 'ar'
                    ? `التذكير القادم بعد ${formatDigits(stepsUntilNextReminder)} خطوة`
                    : `Next Dhikr in ${stepsUntilNextReminder} steps`
                  : language === 'ar'
                    ? 'التذكير موقوف'
                    : 'Reminder paused'}
              </span>
            </div>

            <div className="h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${goalPct}%`,
                  background: 'linear-gradient(90deg, var(--accent-primary) 0%, var(--accent-gold) 100%)',
                }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              {/* Cadence + Goal selectors */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setReminderEnabled((v) => !v)}
                  className="min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1"
                  style={{
                    backgroundColor: reminderEnabled ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                    color: reminderEnabled ? 'var(--accent-primary)' : 'var(--text-muted)',
                  }}
                >
                  {reminderEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                  <span>
                    {language === 'ar' ? 'تذكير كل:' : 'Every:'}
                  </span>
                </button>

                {[25, 50, 100, 200].map((val) => {
                  const active = cadence === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setCadence(val)}
                      className="min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-bold tabular-nums"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      }}
                    >
                      {formatDigits(val)}
                    </button>
                  );
                })}

                <select
                  aria-label={language === 'ar' ? 'هدف الخطوات' : 'Step goal'}
                  value={stepGoal}
                  onChange={(e) => setStepGoal(Number(e.target.value))}
                  className="min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-bold outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {[3000, 5000, 8000, 10000].map((g) => (
                    <option key={g} value={g}>
                      {language === 'ar' ? `هدف ${formatDigits(g)}` : `Goal ${g}`}
                    </option>
                  ))}
                </select>
              </div>

              {/* Manual +steps & Voice Trigger */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => addSteps(25)}
                  className="min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                >
                  <Plus className="w-3 h-3" />
                  <span>{formatDigits(25)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => addSteps(100)}
                  className="min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                >
                  <Plus className="w-3 h-3" />
                  <span>{formatDigits(100)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAutoAudio((v) => !v)}
                  className="min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-bold"
                  style={{
                    backgroundColor: autoAudio ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                    color: autoAudio ? 'var(--accent-gold)' : 'var(--text-muted)',
                  }}
                >
                  {autoAudio
                    ? language === 'ar'
                      ? 'صوت تلقائي ✓'
                      : 'Auto Audio'
                    : language === 'ar'
                      ? 'صامت'
                      : 'Silent'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Active Walking Dhikr Prompt Card + Real Human Studio Voices */}
        <div
          className="rounded-2xl p-4 space-y-3 transition-all"
          style={{
            backgroundColor: reminderBannerOpen ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
            border: `1.5px solid ${reminderBannerOpen ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="text-xs font-bold flex items-center gap-1.5"
              style={{ color: reminderBannerOpen ? 'var(--accent-primary)' : 'var(--accent-gold)' }}
            >
              <Bell className="w-3.5 h-3.5" />
              <span>
                {reminderBannerOpen
                  ? language === 'ar'
                    ? 'حان وقت ذكر الله أثناء المشي!'
                    : 'Time for Dhikr while walking!'
                  : language === 'ar'
                    ? `ذكر السير الحالي (${formatDigits((dhikrIndex % WALKING_ADHKAR.length) + 1)}/${formatDigits(WALKING_ADHKAR.length)})`
                    : `Walking Dhikr (${(dhikrIndex % WALKING_ADHKAR.length) + 1}/${WALKING_ADHKAR.length})`}
              </span>
            </span>

            <span className="text-[11px] font-semibold tabular-nums" style={{ color: 'var(--text-muted)' }}>
              {language === 'ar'
                ? `تسبيحات المشي اليوم: ${formatDigits(acknowledgedCount)} · ${
                    sensorStatus === 'listening'
                      ? 'مستشعر الخطوات يعمل'
                      : sensorStatus === 'denied'
                        ? 'يرجى السماح بمستشعر الحركة'
                        : 'العدّ اليدوي والحساس جاهزان'
                  }`
                : `Walking Dhikr logged: ${acknowledgedCount}`}
            </span>
          </div>

          <p dir="rtl" className="font-arabic-serif text-base sm:text-lg font-bold leading-loose text-right" style={{ color: 'var(--text-primary)' }}>
            {currentDhikr.ar}
          </p>

          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {currentDhikr.virtue[language]}
          </p>

          {/* Real Human Reciter Voice Selector (strictly shows only reciters available for this dhikr) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar' ? 'القارئ المتاح:' : 'Available Voice:'}
              </span>
              {(() => {
                const baseAvailable: { id: RecitationVoiceRole; ar: string; fr: string; en: string }[] = [
                  { id: 'al_durahim', ar: 'الشيخ حمد الدريهم', fr: 'Cheikh Al-Durahim', en: 'Sheikh Al-Durahim' },
                  { id: 'alafasy', ar: 'العفاسي', fr: 'Alafasy', en: 'Alafasy' },
                  { id: 'husary', ar: 'الحصري', fr: 'Al-Husary', en: 'Al-Husary' },
                  { id: 'minshawi', ar: 'المنشاوي', fr: 'Al-Minshawi', en: 'Al-Minshawi' },
                ];
                const isQuranic = ['kursi', 'yunus', 'hasbunallah'].includes(currentDhikr.id);
                const visibleRoles = isQuranic
                  ? baseAvailable.filter((x) => x.id !== 'al_durahim')
                  : baseAvailable.filter((x) => x.id === 'al_durahim');
                return visibleRoles.map((vr) => {
                  const active = isQuranic ? recitationState.voiceRole === vr.id : true;
                  return (
                    <button
                      key={vr.id}
                      type="button"
                      onClick={() => setDhikrVoiceRole(vr.id)}
                      className="min-h-[30px] px-2.5 py-0.5 rounded-lg text-[11px] font-bold"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {vr[language]}
                    </button>
                  );
                });
              })()}
            </div>
            {onChangeWalkingAutoTrack && (
              <button
                type="button"
                onClick={() => onChangeWalkingAutoTrack(!walkingAutoTrack)}
                className="min-h-[30px] px-2.5 py-0.5 rounded-lg text-[11px] font-bold"
                style={{
                  backgroundColor: walkingAutoTrack ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  color: walkingAutoTrack ? 'var(--accent-primary)' : 'var(--text-muted)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {walkingAutoTrack
                  ? language === 'ar'
                    ? `تسجيل تلقائي · تذكير ${formatDigits(endOfDayReminderTime)}`
                    : `Auto Log · Reminder ${endOfDayReminderTime}`
                  : language === 'ar'
                    ? 'تفعيل التسجيل التلقائي'
                    : 'Enable Auto Log'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setContinuousLoop((v) => !v)}
              className="min-h-[30px] px-2.5 py-0.5 rounded-lg text-[11px] font-bold"
              style={{
                backgroundColor: continuousLoop ? 'var(--gold-soft)' : 'var(--bg-surface)',
                color: continuousLoop ? 'var(--accent-gold)' : 'var(--text-muted)',
                border: `1px solid ${continuousLoop ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
              }}
            >
              {continuousLoop
                ? language === 'ar'
                  ? 'تشغيل متتابع أثناء المشي ✓'
                  : 'Continuous Walk Audio ✓'
                : language === 'ar'
                  ? 'ذكر منفرد'
                  : 'Single Track'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => playWalkingTrackAtIndex(dhikrIndex)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
              style={{
                backgroundColor: playStatus === 'playing' ? 'var(--accent-primary)' : 'var(--bg-surface)',
                color: playStatus === 'playing' ? 'var(--accent-contrast)' : 'var(--accent-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {playStatus === 'loading' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : playStatus === 'playing' ? (
                <Square className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
              <span>
                {playStatus === 'playing'
                  ? language === 'ar'
                    ? 'إيقاف الصوت الحقيقي'
                    : 'Stop'
                  : language === 'ar'
                    ? 'سماع بصوت حقيقي'
                    : 'Listen (Human Voice)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAcknowledgedCount((c) => c + 1);
                onCreditTasbeeh?.(1);
                setReminderBannerOpen(false);
                setDhikrIndex((i) => (i + 1) % WALKING_ADHKAR.length);
              }}
              className="min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{language === 'ar' ? 'ذَكَرْتُ الله (+١ تسبيحة)' : 'Completed (+1 Tasbeeh)'}</span>
            </button>

            <button
              type="button"
              onClick={() => triggerDhikrReminder((dhikrIndex + 1) % WALKING_ADHKAR.length, autoAudio)}
              className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold"
              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            >
              {language === 'ar' ? 'ذكر آخر ↻' : 'Next Dhikr ↻'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
