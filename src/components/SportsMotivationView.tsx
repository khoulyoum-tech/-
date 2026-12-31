import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Check,
  Droplets,
  Flame,
  Footprints,
  HeartPulse,
  Pause,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Trophy,
  Utensils,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import {
  ManagedSectionElement,
  ONLINE_CONTENT_SYNC_EVENT,
  loadOnlineContentStore,
} from '../utils/onlineContentManager';
import { OnlineContentManagerModal } from './OnlineContentManagerModal';
import { WalkingDhikrWidget } from './WalkingDhikrWidget';

interface SportsMotivationViewProps {
  language: Language;
}

type SportsHubTab = 'sports' | 'diet' | 'steps';
type DietGoal = 'cut' | 'maintain' | 'gain';

interface SportCategory {
  id: string;
  nameAr: string;
  subtitleAr: string;
  kcalPerMin: number;
  sunnahOrBenefitAr: string;
  routineAr: string;
}

interface WorkoutLogEntry {
  id: string;
  sportId: string;
  sportNameAr: string;
  durationSec: number;
  calories: number;
  dateIso: string;
}

interface DietMealItem {
  id: string;
  slotAr: string;
  titleAr: string;
  detailsAr: string;
  kcal: number;
  proteinG: number;
}

const SPORTS_DERIVATIVES: SportCategory[] = [
  {
    id: 'walking',
    nameAr: 'المشي السريع والمشي للمساجد',
    subtitleAr: 'رياضة القلب والمفاصل',
    kcalPerMin: 5.5,
    sunnahOrBenefitAr: 'بشّر المشّائين في الظُّلم إلى المساجد بالنور التام يوم القيامة، وكل خطوة ترفع درجة وتطهر الجسم.',
    routineAr: '20 إلى 30 دقيقة يومياً بخطوة متزنة مع الذكر والتسبيح.',
  },
  {
    id: 'swimming',
    nameAr: 'السباحة والرياضات المائية',
    subtitleAr: 'من مشتقات الرياضة التراثية الموصى بها',
    kcalPerMin: 9.2,
    sunnahOrBenefitAr: 'تنشّط كافة عضلات الجسم دون ضغط على المفاصل وتقوّي الرئتين والدورة الدموية.',
    routineAr: '3 جولات من 10 دقائق سباحة متصلة أو سباحة الصدر.',
  },
  {
    id: 'archery',
    nameAr: 'الرماية والتركيز البصري',
    subtitleAr: 'قوة الساعدين وضبط النفس',
    kcalPerMin: 4.3,
    sunnahOrBenefitAr: 'قال ﷺ: «ألا إن القوة الرمي» — تعزز الثبات العضلي وتصفي الذهن وتنمي الدقة والخشوع.',
    routineAr: '30 دقيقة تدريب ثبات الكتفين وتمارين التنفس العميق والتركيز.',
  },
  {
    id: 'horsemanship',
    nameAr: 'الفروسية وركوب الخيل',
    subtitleAr: 'المرونة والتوازن والقيادة',
    kcalPerMin: 6.4,
    sunnahOrBenefitAr: 'الخيل معقود في نواصيها الخير؛ تقوي عضلات الجذع والظهر وتغرس الشجاعة والسكينة.',
    routineAr: 'جلسة 45 دقيقة أو تمارين محاكاة التوازن والظهر.',
  },
  {
    id: 'strength',
    nameAr: 'اللياقة البدنية والقوة المنزلية',
    subtitleAr: 'الضغط، السكوات، والبلانك',
    kcalPerMin: 8.1,
    sunnahOrBenefitAr: '«المؤمن القوي خير وأحب إلى الله من المؤمن الضعيف» — القوة تعين على العبادة ونصرة الملهوف.',
    routineAr: '3 مجموعات: 12 ضغط + 15 سكوات + 45 ثانية بلانك.',
  },
  {
    id: 'stretching',
    nameAr: 'الإطالة الصباحية والمرونة',
    subtitleAr: 'حماية العمود الفقري والمفاصل',
    kcalPerMin: 3.1,
    sunnahOrBenefitAr: 'تزيل تيبّس العضلات بعد النوم وتنشط البدن لأداء الصلوات بخشوع وراحة.',
    routineAr: '10 دقائق تمدد لطيف للرقبة والكتفين وأسفل الظهر بعد الفجر.',
  },
];

const MOTIVATION_QUOTES = [
  {
    id: 'mq-1',
    text: '«المؤمن القوي خير وأحب إلى الله من المؤمن الضعيف، وفي كلٍّ خير، احرص على ما ينفعك واستعن بالله ولا تعجز»',
    source: 'رواه مسلم',
    action: 'جدد نيتك قبل التمرين بأن تقوّي بدنك لطاعة الله وبر والديك وخدمة مجتمعك.',
  },
  {
    id: 'mq-2',
    text: '«إن لربك عليك حقاً، ولنفسك عليك حقاً، ولأهلك عليك حقاً، فأعط كل ذي حق حقه»',
    source: 'رواه البخاري',
    action: 'خصص 30 دقيقة يومياً للنشاط البدني كحق أصيل لبدنك عليك.',
  },
  {
    id: 'mq-3',
    text: '«اللهم عافني في بدني، اللهم عافني في سمعي، اللهم عافني في بصري»',
    source: 'أدعية الصباح والمساء المأثورة',
    action: 'ادمج الدعاء بالعافية مع الحركة السليمة والغذاء الطيب المتوازن.',
  },
];

const DIET_MEALS_BY_GOAL: Record<DietGoal, DietMealItem[]> = {
  cut: [
    {
      id: 'cut-b',
      slotAr: 'فطور الصباح (07:30)',
      titleAr: 'بيض مسلوق + خبز شعير + زيت زيتون وتمر',
      detailsAr: '2 بيض مسلوق + شريحة خبز شعير كامل + 3 حبات تمر + شاي أخضر بدون سكر.',
      kcal: 360,
      proteinG: 20,
    },
    {
      id: 'cut-l',
      slotAr: 'الغداء (13:00)',
      titleAr: 'طبق عدس جزائري أو صدر دجاج مشوي مع سلطة',
      detailsAr: '150غ صدر دجاج متبّل أو صحن عدس معتدل + سلطة خضراء بزيت الزيتون والليمون.',
      kcal: 510,
      proteinG: 40,
    },
    {
      id: 'cut-s',
      slotAr: 'وجبة خفيفة (16:30)',
      titleAr: 'تفاحة أو برتقالة مع حفنة لوز نيء',
      detailsAr: '10 حبات لوز غير محمّص + ثمرة موسمية + كوب ماء كبير.',
      kcal: 190,
      proteinG: 5,
    },
    {
      id: 'cut-d',
      slotAr: 'العشاء الخفيف (19:30)',
      titleAr: 'شربة خضار دافئة + ياغورت طبيعي',
      detailsAr: 'صحن شربة خضار بدون دسم (كوسا، جزر، كرفس) + علبة ياغورت طبيعي.',
      kcal: 280,
      proteinG: 14,
    },
  ],
  maintain: [
    {
      id: 'mnt-b',
      slotAr: 'فطور الصباح (07:30)',
      titleAr: 'كسرة شعير مع زيت زيتون وجبن طبيعي',
      detailsAr: 'قطعة كسرة متوسطة + جبن أبيض قليل الملح + 3 حبات تمر + حليب دافئ.',
      kcal: 470,
      proteinG: 22,
    },
    {
      id: 'mnt-l',
      slotAr: 'الغداء (13:00)',
      titleAr: 'كسكس خضار صحي أو سردين مشوي بالفرن',
      detailsAr: 'حصة متوازنة من الكسكس الكامل أو سردين مشوي + حمص وخضار موسمية.',
      kcal: 680,
      proteinG: 38,
    },
    {
      id: 'mnt-s',
      slotAr: 'وجبة خفيفة (16:30)',
      titleAr: 'تين مجفف مع زيت زيتون وجوز',
      detailsAr: '2 حبات تين مجفف + حفنة جوز + شاي بالنعناع.',
      kcal: 260,
      proteinG: 6,
    },
    {
      id: 'mnt-d',
      slotAr: 'العشاء (20:00)',
      titleAr: 'شكشوكة خضار بزيت الزيتون + سلطة',
      detailsAr: '2 بيض مع فلفل وطماطم + قطعة خبز كامل + كوب رايب طبيعي.',
      kcal: 410,
      proteinG: 19,
    },
  ],
  gain: [
    {
      id: 'gn-b',
      slotAr: 'فطور الصباح (07:30)',
      titleAr: 'شوفان بالحليب والموز والعسل واللوز',
      detailsAr: '80غ شوفان + كوب حليب + موزة + ملعقة عسل + 2 بيض مسلوق.',
      kcal: 650,
      proteinG: 32,
    },
    {
      id: 'gn-l',
      slotAr: 'الغداء (13:00)',
      titleAr: 'أرز كامل مع لحم أو دجاج مشوي وحمص',
      detailsAr: '200غ دجاج أو لحم خالي من الدهن + كوب أرز + حمص + سلطة خضراء.',
      kcal: 820,
      proteinG: 50,
    },
    {
      id: 'gn-s',
      slotAr: 'وجبة ما بعد التمرين (17:00)',
      titleAr: 'عصير طبيعي + تمر + مكسرات',
      detailsAr: '5 حبات تمر + ياغورت يوناني أو لبن + حفنة لوز وفستق.',
      kcal: 420,
      proteinG: 18,
    },
    {
      id: 'gn-d',
      slotAr: 'العشاء (20:30)',
      titleAr: 'سمك مشوي مع بطاطا حلوة وخضار',
      detailsAr: '180غ سمك + حبة بطاطا حلوة متوسطة + خضار مطبوخة على البخار.',
      kcal: 560,
      proteinG: 36,
    },
  ],
};

const SPORTS_LOG_KEY = 'maalem_sports_log_v1';
const SPORTS_HABITS_KEY = 'maalem_sports_habits_v1';
const DIET_STATE_KEY = 'maalem_diet_tracker_v1';
const AUTO_WALK_KEY = 'maalem_walking_autotrack_v1';

export const SportsMotivationView: React.FC<SportsMotivationViewProps> = ({ language }) => {
  const [hubTab, setHubTab] = useState<SportsHubTab>('sports');
  const [selectedSportId, setSelectedSportId] = useState<string>('walking');
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [running, setRunning] = useState<boolean>(false);
  const [quoteIdx, setQuoteIdx] = useState<number>(0);

  const [weightKg, setWeightKg] = useState<number>(72);
  const [heightCm, setHeightCm] = useState<number>(175);
  const [ageYears, setAgeYears] = useState<number>(30);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [dietGoal, setDietGoal] = useState<DietGoal>('cut');
  const [activityLevel, setActivityLevel] = useState<number>(1.375);

  const [waterCups, setWaterCups] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(DIET_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { date?: string; waterCups?: number };
        if (parsed.date === new Date().toISOString().slice(0, 10)) return parsed.waterCups || 0;
      }
    } catch {
      // ignore
    }
    return 0;
  });

  const [checkedMeals, setCheckedMeals] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(DIET_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { date?: string; meals?: Record<string, boolean> };
        if (parsed.date === new Date().toISOString().slice(0, 10)) return parsed.meals || {};
      }
    } catch {
      // ignore
    }
    return {};
  });

  const [walkingAutoTrack, setWalkingAutoTrack] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AUTO_WALK_KEY) !== '0';
    } catch {
      return true;
    }
  });

  const [logs, setLogs] = useState<WorkoutLogEntry[]>(() => {
    try {
      const raw = localStorage.getItem(SPORTS_LOG_KEY);
      return raw ? (JSON.parse(raw) as WorkoutLogEntry[]) : [];
    } catch {
      return [];
    }
  });

  const [habits, setHabits] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(SPORTS_HABITS_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const [onlineItems, setOnlineItems] = useState<ManagedSectionElement[]>([]);
  const [managerOpen, setManagerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(
        DIET_STATE_KEY,
        JSON.stringify({
          date: new Date().toISOString().slice(0, 10),
          waterCups,
          meals: checkedMeals,
        })
      );
    } catch {
      // ignore
    }
  }, [waterCups, checkedMeals]);

  useEffect(() => {
    const syncItems = () => {
      const st = loadOnlineContentStore();
      setOnlineItems((st.elementsBySection.sports || []).filter((e) => !e.hidden));
    };
    syncItems();
    window.addEventListener(ONLINE_CONTENT_SYNC_EVENT, syncItems);
    return () => window.removeEventListener(ONLINE_CONTENT_SYNC_EVENT, syncItems);
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const activeSport = useMemo(
    () => SPORTS_DERIVATIVES.find((s) => s.id === selectedSportId) || SPORTS_DERIVATIVES[0],
    [selectedSportId]
  );

  const liveCalories = Math.round((elapsedSec / 60) * activeSport.kcalPerMin);
  const formattedTimer = `${String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:${String(elapsedSec % 60).padStart(2, '0')}`;

  const saveWorkout = () => {
    if (elapsedSec < 5) return;
    const entry: WorkoutLogEntry = {
      id: `wk-${Date.now().toString(36)}`,
      sportId: activeSport.id,
      sportNameAr: activeSport.nameAr,
      durationSec: elapsedSec,
      calories: Math.max(1, liveCalories),
      dateIso: new Date().toISOString(),
    };
    const next = [entry, ...logs].slice(0, 30);
    setLogs(next);
    localStorage.setItem(SPORTS_LOG_KEY, JSON.stringify(next));
    setRunning(false);
    setElapsedSec(0);
  };

  const toggleHabit = (hid: string) => {
    const next = { ...habits, [hid]: !habits[hid] };
    setHabits(next);
    localStorage.setItem(SPORTS_HABITS_KEY, JSON.stringify(next));
  };

  const handleToggleAutoWalk = (v: boolean) => {
    setWalkingAutoTrack(v);
    try {
      localStorage.setItem(AUTO_WALK_KEY, v ? '1' : '0');
    } catch {
      // ignore
    }
  };

  const healthMetrics = useMemo(() => {
    const hM = Math.max(1.2, heightCm / 100);
    const bmi = Number((weightKg / (hM * hM)).toFixed(1));
    const waterLiters = Number((weightKg * 0.035).toFixed(1));
    const targetCups = Math.max(6, Math.round(waterLiters * 4));
    const bmr =
      gender === 'male'
        ? 10 * weightKg + 6.25 * heightCm - 5 * ageYears + 5
        : 10 * weightKg + 6.25 * heightCm - 5 * ageYears - 161;
    const tdee = Math.round(bmr * activityLevel);
    const dailyGoalKcal = dietGoal === 'cut' ? Math.max(1200, tdee - 450) : dietGoal === 'gain' ? tdee + 350 : tdee;
    const proteinTargetG = Math.round(weightKg * (dietGoal === 'gain' ? 1.8 : 1.5));
    const bmiLabel =
      bmi < 18.5
        ? 'نحافة'
        : bmi < 25
          ? 'وزن مثالي وصحي'
          : bmi < 30
            ? 'زيادة طفيفة'
            : 'تحتاج لبرنامج مشي وريجيم منتظم';
    return { bmi, waterLiters, targetCups, tdee, dailyGoalKcal, proteinTargetG, bmiLabel };
  }, [weightKg, heightCm, ageYears, gender, activityLevel, dietGoal]);

  const activeMeals = DIET_MEALS_BY_GOAL[dietGoal];
  const eatenKcal = useMemo(
    () => activeMeals.reduce((sum, m) => (checkedMeals[m.id] ? sum + m.kcal : sum), 0),
    [activeMeals, checkedMeals]
  );
  const totalPlanKcal = useMemo(() => activeMeals.reduce((sum, m) => sum + m.kcal, 0), [activeMeals]);

  const totalKcalAll = useMemo(() => logs.reduce((acc, x) => acc + x.calories, 0), [logs]);
  const totalMinutesAll = useMemo(() => Math.round(logs.reduce((acc, x) => acc + x.durationSec, 0) / 60), [logs]);
  const quote = MOTIVATION_QUOTES[quoteIdx % MOTIVATION_QUOTES.length];
  const isDarkTheme = typeof document !== 'undefined' && document.documentElement.dataset.themeMode === 'dark';

  return (
    <section className="space-y-5">
      {/* Muslim Athletic Motivation Banner */}
      <div
        className="rounded-3xl p-5 sm:p-7 text-white space-y-4 shadow-lg"
        style={{ background: 'linear-gradient(135deg, #065f46 0%, #047857 52%, #0f766e 100%)', border: '1.5px solid rgba(253, 224, 71, 0.45)' }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
              <Sparkles className="w-4 h-4" />
              <span>{language === 'ar' ? 'الصحة، الرياضة، الريجيم والمشي التلقائي' : 'Fitness, Diet & Automatic Step Counter'}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold">
              {language === 'ar' ? 'الرياضة، الريجيم الغذائي وعدّاد الخطوات' : 'Sports, Diet & Step Counter'}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQuoteIdx((i) => i + 1)}
              className="min-h-[38px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
            >
              {language === 'ar' ? 'حافز إيماني آخر ↻' : 'Next Motivation ↻'}
            </button>
            <button
              type="button"
              onClick={() => setManagerOpen(true)}
              className="min-h-[38px] px-3.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
            >
              {language === 'ar' ? 'تحديث وإدارة القسم' : 'Sync & Edit'}
            </button>
          </div>
        </div>

        <div className="rounded-2xl p-4 bg-black/20 border border-white/15 space-y-1.5">
          <p className="font-arabic-serif text-base sm:text-lg font-bold leading-relaxed text-amber-100">
            {quote.text}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-100">
            <span>{quote.action}</span>
            <span className="font-bold text-amber-300">{quote.source}</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-2xl p-3 bg-white/10">
            <div className="text-xs text-emerald-100">إجمالي التمارين</div>
            <div className="text-lg font-black tabular-nums">{formatDigits(logs.length)}</div>
          </div>
          <div className="rounded-2xl p-3 bg-white/10">
            <div className="text-xs text-emerald-100">الدقائق المنجزة</div>
            <div className="text-lg font-black tabular-nums">{formatDigits(totalMinutesAll)} د</div>
          </div>
          <div className="rounded-2xl p-3 bg-white/10">
            <div className="text-xs text-emerald-100">السعرات المحروقة</div>
            <div className="text-lg font-black tabular-nums">{formatDigits(totalKcalAll)}</div>
          </div>
        </div>

        {/* Section Switcher Tabs */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          {[
            { id: 'sports' as const, label: 'الرياضة والمؤقت', icon: Trophy },
            { id: 'diet' as const, label: 'الريجيم والتغذية', icon: Utensils },
            { id: 'steps' as const, label: 'عداد الخطوات التلقائي', icon: Footprints },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = hubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setHubTab(tab.id)}
                className="min-h-[42px] px-2.5 py-2 rounded-2xl text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition"
                style={{
                  backgroundColor: active ? '#FBBF24' : 'rgba(255,255,255,0.14)',
                  color: active ? '#0F172A' : '#FFFFFF',
                }}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: SPORTS & WORKOUT TIMER */}
      {hubTab === 'sports' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div
              className="lg:col-span-5 rounded-3xl p-5 flex flex-col justify-between gap-4"
              style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-card)' }}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                  <Activity className="w-4 h-4" />
                  <span>{language === 'ar' ? 'مؤقت التمرين المباشر' : 'Live Workout Tracker'}</span>
                </div>
                <h2 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  {activeSport.nameAr}
                </h2>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {activeSport.routineAr}
                </p>
              </div>

              <div
                className="rounded-2xl p-5 text-center space-y-2"
                style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
              >
                <div dir="ltr" className="text-4xl sm:text-5xl font-black tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {formatDigits(formattedTimer)}
                </div>
                <div className="flex items-center justify-center gap-4 text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                  <span className="flex items-center gap-1">
                    <Flame className="w-4 h-4" />
                    {formatDigits(liveCalories)} سعرة حرارية
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRunning((r) => !r)}
                  className="flex-1 min-h-[44px] px-4 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  style={{ backgroundColor: running ? '#d97706' : '#059669', color: '#FFFFFF' }}
                >
                  {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{running ? 'إيقاف مؤقت' : 'بدء التمرين'}</span>
                </button>
                <button
                  type="button"
                  disabled={elapsedSec < 5}
                  onClick={saveWorkout}
                  className="min-h-[44px] px-4 rounded-2xl text-xs font-bold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                >
                  <Save className="w-4 h-4" />
                  <span>حفظ</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setElapsedSec(0);
                  }}
                  aria-label="تصفير"
                  className="min-h-[44px] w-11 rounded-2xl flex items-center justify-center cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              className="lg:col-span-7 rounded-3xl p-5 space-y-3"
              style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-card)' }}
            >
              <h2 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <Trophy className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                <span>{language === 'ar' ? 'الرياضات ومشتقاتها الموصى بها' : 'Sports & Recommended Derivatives'}</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SPORTS_DERIVATIVES.map((sp) => {
                  const active = sp.id === selectedSportId;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => setSelectedSportId(sp.id)}
                      className="rounded-2xl p-3.5 text-start space-y-1.5 transition-all cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                        border: `1.5px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                          {sp.nameAr}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}>
                          {formatDigits(sp.kcalPerMin)} كالوري/د
                        </span>
                      </div>
                      <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {sp.sunnahOrBenefitAr}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div
            className="rounded-3xl p-5 space-y-3"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          >
            <h3 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Award className="w-4 h-4 text-emerald-600" />
              <span>برنامج التحفيز اليومي للمسلم النشيط</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { id: 'hb-fajr', text: 'المشي لصلاة الفجر أو التمدد 5 دقائق بعد الشروق' },
                { id: 'hb-steps', text: 'إتمام 20 إلى 30 دقيقة مشي أو رياضة خفيفة بنية القوة' },
                { id: 'hb-water', text: 'شرب الماء الكافي والالتزام بسنة الاعتدال في الطعام (ثلث للطعام)' },
                { id: 'hb-dhikr', text: 'ممارسة التسبيح والأذكار أثناء الحركة والنشاط' },
              ].map((hb) => {
                const checked = Boolean(habits[hb.id]);
                return (
                  <button
                    key={hb.id}
                    type="button"
                    onClick={() => toggleHabit(hb.id)}
                    className="w-full rounded-2xl p-3 flex items-center gap-3 text-start cursor-pointer"
                    style={{
                      backgroundColor: checked ? 'rgba(5, 150, 105, 0.12)' : 'var(--bg-surface-alt)',
                      border: `1px solid ${checked ? '#059669' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <span
                      className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: checked ? '#059669' : 'var(--bg-surface)',
                        color: checked ? '#FFFFFF' : 'var(--text-muted)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {checked && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {hb.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {logs.length > 0 && (
            <div
              className="rounded-3xl p-5 space-y-2.5"
              style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
            >
              <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                سجل آخر التمارين المحفوظة ({formatDigits(logs.length)})
              </h3>
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {logs.slice(0, 8).map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs"
                    style={{ backgroundColor: 'var(--bg-surface-alt)' }}
                  >
                    <span className="font-bold truncate">{entry.sportNameAr}</span>
                    <span className="tabular-nums font-semibold shrink-0" style={{ color: 'var(--accent-gold)' }}>
                      {formatDigits(Math.round(entry.durationSec / 60))} د · {formatDigits(entry.calories)} سعرة
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* TAB 2: DIET, CALORIES & HEALTHY ALGERIAN MEAL PLAN */}
      {hubTab === 'diet' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Calorie & BMI Calculator */}
            <div
              className="lg:col-span-5 rounded-3xl p-5 space-y-4"
              style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-card)' }}
            >
              <h2 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <HeartPulse className="w-4 h-4 text-rose-500" />
                <span>حاسبة السعرات ومؤشر الكتلة (BMI)</span>
              </h2>

              <div className="grid grid-cols-3 gap-2">
                {([
                  { id: 'cut' as const, label: 'تنحيف صحي' },
                  { id: 'maintain' as const, label: 'ثبات الوزن' },
                  { id: 'gain' as const, label: 'بناء عضلات' },
                ]).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setDietGoal(g.id)}
                    className="min-h-[38px] rounded-xl text-[11px] font-extrabold cursor-pointer border"
                    style={{
                      backgroundColor: dietGoal === g.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                      color: dietGoal === g.id ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      borderColor: dietGoal === g.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    }}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                  <span>الوزن (كغ)</span>
                  <input
                    type="number"
                    min={30}
                    max={220}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value) || 70)}
                    className="w-full min-h-[40px] px-3 rounded-xl text-sm outline-none tabular-nums"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                  />
                </label>
                <label className="space-y-1 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                  <span>الطول (سم)</span>
                  <input
                    type="number"
                    min={110}
                    max={230}
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value) || 170)}
                    className="w-full min-h-[40px] px-3 rounded-xl text-sm outline-none tabular-nums"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                  />
                </label>
                <label className="space-y-1 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                  <span>العمر (سنة)</span>
                  <input
                    type="number"
                    min={12}
                    max={100}
                    value={ageYears}
                    onChange={(e) => setAgeYears(Number(e.target.value) || 30)}
                    className="w-full min-h-[40px] px-3 rounded-xl text-sm outline-none tabular-nums"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                  />
                </label>
                <label className="space-y-1 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                  <span>الجنس</span>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'male' | 'female')}
                    className="w-full min-h-[40px] px-3 rounded-xl text-xs font-bold outline-none"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                  >
                    <option value="male">ذكر</option>
                    <option value="female">أنثى</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-1 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                <span>مستوى النشاط اليومي</span>
                <select
                  value={activityLevel}
                  onChange={(e) => setActivityLevel(Number(e.target.value))}
                  className="w-full min-h-[40px] px-3 rounded-xl text-xs font-bold outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                >
                  <option value={1.2}>قليل الحركة (عمل مكتبي)</option>
                  <option value={1.375}>خفيف (مشي أو تمرين 1-3 أيام)</option>
                  <option value={1.55}>متوسط (نشاط 3-5 أيام أسبوعياً)</option>
                  <option value={1.725}>عالٍ (رياضي يومي)</option>
                </select>
              </label>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>هدفك اليومي</div>
                  <div className="text-xl font-black tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                    {formatDigits(healthMetrics.dailyGoalKcal)} <span className="text-xs font-bold">سعرة</span>
                  </div>
                  <div className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                    بروتين: {formatDigits(healthMetrics.proteinTargetG)}غ / يوم
                  </div>
                </div>
                <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>مؤشر الكتلة BMI</div>
                  <div className="text-xl font-black tabular-nums" style={{ color: 'var(--accent-gold)' }}>
                    {formatDigits(healthMetrics.bmi)}
                  </div>
                  <div className="text-[10px] font-bold" style={{ color: 'var(--text-primary)' }}>
                    {healthMetrics.bmiLabel}
                  </div>
                </div>
              </div>

              {/* Interactive Water Cup Tracker */}
              <div className="rounded-2xl p-3.5 space-y-2.5" style={{ backgroundColor: 'rgba(2, 132, 199, 0.08)', border: '1px solid rgba(2, 132, 199, 0.2)' }}>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-300">
                    <Droplets className="w-4 h-4" />
                    متتبع الماء اليومي ({formatDigits(waterCups)} / {formatDigits(healthMetrics.targetCups)} أكواب)
                  </span>
                  <span className="text-[11px] tabular-nums text-sky-600">{formatDigits(healthMetrics.waterLiters)} لتر</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setWaterCups((c) => Math.max(0, c - 1))}
                    className="min-h-[34px] px-3 rounded-xl text-xs font-bold cursor-pointer bg-white/80 dark:bg-slate-800"
                  >
                    −1 كوب
                  </button>
                  <button
                    type="button"
                    onClick={() => setWaterCups((c) => Math.min(20, c + 1))}
                    className="flex-1 min-h-[34px] px-3 rounded-xl text-xs font-extrabold text-white cursor-pointer bg-sky-600 hover:bg-sky-700"
                  >
                    +1 كوب ماء (250مل)
                  </button>
                </div>
              </div>
            </div>

            {/* Algerian Healthy Daily Meal Plan */}
            <div
              className="lg:col-span-7 rounded-3xl p-5 space-y-4"
              style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-card)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                  <Utensils className="w-4 h-4 text-emerald-600" />
                  <span>برنامج الوجبات الجزائرية الصحية ليومك</span>
                </h2>
                <span className="px-2.5 py-1 rounded-xl text-xs font-extrabold tabular-nums" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}>
                  المُنجز: {formatDigits(eatenKcal)} / {formatDigits(totalPlanKcal)} سعرة
                </span>
              </div>

              <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.round((eatenKcal / Math.max(1, totalPlanKcal)) * 100))}%`,
                    background: 'linear-gradient(90deg, #059669, #10B981)',
                  }}
                />
              </div>

              <div className="space-y-2.5">
                {activeMeals.map((meal) => {
                  const done = Boolean(checkedMeals[meal.id]);
                  return (
                    <button
                      key={meal.id}
                      type="button"
                      onClick={() => setCheckedMeals((prev) => ({ ...prev, [meal.id]: !prev[meal.id] }))}
                      className="w-full rounded-2xl p-3.5 text-start flex items-start gap-3 cursor-pointer transition border"
                      style={{
                        backgroundColor: done ? 'rgba(5, 150, 105, 0.10)' : 'var(--bg-surface-alt)',
                        borderColor: done ? '#059669' : 'var(--border-subtle)',
                      }}
                    >
                      <span
                        className="w-6 h-6 mt-0.5 rounded-lg flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: done ? '#059669' : 'var(--bg-surface)',
                          color: done ? '#FFFFFF' : 'var(--text-muted)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        {done && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-bold" style={{ color: 'var(--accent-gold)' }}>
                            {meal.slotAr}
                          </span>
                          <span className="text-[11px] font-extrabold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                            {formatDigits(meal.kcal)} سعرة · {formatDigits(meal.proteinG)}غ بروتين
                          </span>
                        </div>
                        <div className="text-xs sm:text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                          {meal.titleAr}
                        </div>
                        <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                          {meal.detailsAr}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AUTOMATIC WALKING STEP COUNTER */}
      {hubTab === 'steps' && (
        <div className="space-y-4">
          <div
            className="rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          >
            <div className="space-y-0.5">
              <div className="text-sm font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <Footprints className="w-4 h-4 text-emerald-600" />
                <span>حساب المشي التلقائي عبر مستشعرات الهاتف</span>
              </div>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                يحتسب الخطوات تلقائياً عند المشي باستخدام مستشعر الحركة (مع إمكانية العد اليدوي والربط بالذكر والتسبيح).
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleToggleAutoWalk(!walkingAutoTrack)}
              className="min-h-[38px] px-4 rounded-xl text-xs font-extrabold cursor-pointer"
              style={{
                backgroundColor: walkingAutoTrack ? '#059669' : 'var(--bg-surface-alt)',
                color: walkingAutoTrack ? '#FFFFFF' : 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {walkingAutoTrack ? 'المشي التلقائي: مفعّل ✓' : 'تفعيل المشي التلقائي'}
            </button>
          </div>

          <WalkingDhikrWidget
            language={language}
            isDarkTheme={isDarkTheme}
            walkingAutoTrack={walkingAutoTrack}
            onChangeWalkingAutoTrack={handleToggleAutoWalk}
          />
        </div>
      )}

      {/* Synced Online Sports Plans if any */}
      {onlineItems.length > 0 && (
        <div
          className="rounded-3xl p-5 space-y-3"
          style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--accent-primary)' }}
        >
          <div className="text-sm font-bold" style={{ color: 'var(--accent-primary)' }}>
            برامج رياضية وتحفيزية محدّثة عبر الإنترنت
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {onlineItems.map((el) => (
              <div key={el.id} className="rounded-2xl p-3.5 space-y-1" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{el.titleAr}</div>
                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{el.bodyAr}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <OnlineContentManagerModal
        open={managerOpen}
        onClose={() => setManagerOpen(false)}
        language={language}
        sectionId="sports"
        sectionLabelAr="الرياضة والريجيم وعدّاد الخطوات"
        baseItems={SPORTS_DERIVATIVES.map((s) => ({ id: s.id, titleAr: s.nameAr, subtitleAr: s.sunnahOrBenefitAr }))}
      />
    </section>
  );
};
