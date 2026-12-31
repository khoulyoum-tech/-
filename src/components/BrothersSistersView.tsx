import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BookMarked,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Droplets,
  ExternalLink,
  Flame,
  Headphones,
  HeartHandshake,
  Maximize2,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { CornerGuidanceItem, Language } from '../types';
import { BROTHERS_CORNER_ITEMS, SISTERS_CORNER_ITEMS } from '../data/scholarsAndCorners';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import { getIslamWayCuratedLessons } from '../utils/bookExporter';
import { useHistoryBackStep } from '../utils/appHistory';
import { scrollToViewportTop } from '../utils/scrollTop';
import { SectionListManager } from './SectionListManager';
import {
  SectionListPreference,
  applySectionListPref,
  loadSectionListPref,
} from '../utils/sectionListPrefs';

interface BrothersSistersViewProps {
  language: Language;
  corner: 'brothers' | 'sisters';
  canManageVisibility?: boolean;
}

type CornerSectionMode = 'guidance' | 'health' | 'hifz_family';
type HealthGoal = 'cut' | 'maintain' | 'bulk';

interface MealLogEntry {
  id: string;
  name: string;
  calories: number;
  protein: number;
}

const PRESET_MEALS: { id: string; name: Record<Language, string>; calories: number; protein: number }[] = [
  { id: 'dates3', name: { ar: '3 تمرات + ماء دافئ', fr: '3 dattes + eau', en: '3 Dates + Water' }, calories: 70, protein: 1 },
  { id: 'eggs2', name: { ar: 'بيضتان مسلوقتان + زيت زيتون', fr: '2 œufs + huile d’olive', en: '2 Boiled Eggs + Olive Oil' }, calories: 220, protein: 13 },
  { id: 'talbina', name: { ar: 'طبق تلبينة الشعير بالعسل', fr: 'Bol de Talbina au miel', en: 'Barley Talbina Bowl' }, calories: 260, protein: 7 },
  { id: 'chicken', name: { ar: 'صدر دجاج مشوي 150غ + سلطة', fr: 'Poulet grillé 150g + salade', en: 'Grilled Chicken 150g + Salad' }, calories: 310, protein: 38 },
  { id: 'lentils', name: { ar: 'طبق عدس جزائري بزيت الزيتون', fr: 'Soupe de lentilles', en: 'Lentil Stew + Olive Oil' }, calories: 340, protein: 18 },
  { id: 'fish', name: { ar: 'سمك سردين مشوي + خضار', fr: 'Sardines grillées + légumes', en: 'Grilled Sardines + Veggies' }, calories: 380, protein: 32 },
  { id: 'oats', name: { ar: 'شوفان بالحليب والمكسرات (50غ)', fr: 'Flocons d’avoine + noix', en: 'Oatmeal + Nuts' }, calories: 320, protein: 12 },
  { id: 'yogurt', name: { ar: 'لبن/زبادي طبيعي + ملعقة بذور شيا', fr: 'Yaourt nature + chia', en: 'Plain Yogurt + Chia' }, calories: 165, protein: 9 },
];

const HIFZ_WEEKLY_TASKS: { id: string; label: Record<Language, string> }[] = [
  { id: 'hw-wird', label: { ar: 'إتمام ورد التلاوة اليومي (جزء أو نصف جزء)', fr: 'Lecture quotidienne du Wird', en: 'Complete daily Quran reading Wird' } },
  { id: 'hw-new', label: { ar: 'حفظ 5 إلى 10 أسطر جديدة بعد الفجر وتكرارها', fr: 'Mémoriser 5 à 10 lignes après Fajr', en: 'Memorize 5–10 new lines after Fajr' } },
  { id: 'hw-rev', label: { ar: 'مراجعة المحفوظ القديم (صفحتان على الأقل)', fr: 'Réviser l’ancien acquis (2 pages)', en: 'Review previously memorized 2 pages' } },
  { id: 'hw-hadith', label: { ar: 'حفظ حديث نبوي واحد أسبوعياً من الأربعين النووية', fr: 'Apprendre 1 Hadith par semaine', en: 'Memorize 1 Nawawi Hadith weekly' } },
  { id: 'hw-family', label: { ar: 'جلسة أسرية أسبوعية في السيرة والأخلاق والدعاء', fr: 'Cercle familial hebdomadaire', en: 'Weekly family Seerah & Dua circle' } },
  { id: 'hw-charity', label: { ar: 'صدقة أسبوعية وصلة رحم ملموسة (اتصال أو زيارة)', fr: 'Aumône & lien familial de la semaine', en: 'Weekly charity & family check-in' } },
];

function getTodayDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const BrothersSistersView: React.FC<BrothersSistersViewProps> = ({
  language,
  corner,
  canManageVisibility = false,
}) => {
  const [sectionMode, setSectionMode] = useState<CornerSectionMode>('guidance');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<CornerGuidanceItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [listPref, setListPref] = useState<SectionListPreference>(() =>
    loadSectionListPref(`corner_${corner}_list`)
  );

  useHistoryBackStep(Boolean(selectedItem), () => setSelectedItem(null));
  useHistoryBackStep(sectionMode !== 'guidance', () => {
    setSectionMode('guidance');
    scrollToViewportTop();
  });

  const storageKey = `maalem_corner_checks_${corner}`;
  const [checkedActions, setCheckedActions] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  // Health & Calorie Calculator state
  const healthKey = `maalem_corner_health_${corner}`;
  const todayKey = useMemo(() => getTodayDateKey(), []);
  const mealLogKey = `maalem_health_meals_${corner}_${todayKey}`;
  const hifzKey = `maalem_hifz_plan_${corner}`;

  const [age, setAge] = useState<number>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(healthKey) || '{}');
      return Number(saved.age) || 28;
    } catch {
      return 28;
    }
  });
  const [heightCm, setHeightCm] = useState<number>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(healthKey) || '{}');
      return Number(saved.heightCm) || (corner === 'brothers' ? 175 : 163);
    } catch {
      return corner === 'brothers' ? 175 : 163;
    }
  });
  const [weightKg, setWeightKg] = useState<number>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(healthKey) || '{}');
      return Number(saved.weightKg) || (corner === 'brothers' ? 74 : 62);
    } catch {
      return corner === 'brothers' ? 74 : 62;
    }
  });
  const [activityFactor, setActivityFactor] = useState<number>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(healthKey) || '{}');
      return Number(saved.activityFactor) || 1.55;
    } catch {
      return 1.55;
    }
  });
  const [healthGoal, setHealthGoal] = useState<HealthGoal>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(healthKey) || '{}');
      return saved.healthGoal || 'maintain';
    } catch {
      return 'maintain';
    }
  });
  const [waterCups, setWaterCups] = useState<number>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(`maalem_water_${corner}_${todayKey}`) || '0');
      return Number(saved) || 0;
    } catch {
      return 0;
    }
  });
  const [meals, setMeals] = useState<MealLogEntry[]>(() => {
    try {
      const raw = localStorage.getItem(mealLogKey);
      return raw ? (JSON.parse(raw) as MealLogEntry[]) : [];
    } catch {
      return [];
    }
  });
  const [customMealName, setCustomMealName] = useState('');
  const [customMealKcal, setCustomMealKcal] = useState('');
  const [customMealProt, setCustomMealProt] = useState('');

  // Hifz & Family tracker state
  const [dailyLinesTarget, setDailyLinesTarget] = useState<number>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(hifzKey) || '{}');
      return Number(saved.dailyLinesTarget) || 10;
    } catch {
      return 10;
    }
  });
  const [memorizedLinesTotal, setMemorizedLinesTotal] = useState<number>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(hifzKey) || '{}');
      return Number(saved.memorizedLinesTotal) || 0;
    } catch {
      return 0;
    }
  });
  const [weeklyDoneIds, setWeeklyDoneIds] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(hifzKey) || '{}');
      return Array.isArray(saved.weeklyDoneIds) ? saved.weeklyDoneIds : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setSelectedTopic('all');
    setSearchQuery('');
    try {
      const raw = localStorage.getItem(storageKey);
      setCheckedActions(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      setCheckedActions([]);
    }
    try {
      const mRaw = localStorage.getItem(mealLogKey);
      setMeals(mRaw ? (JSON.parse(mRaw) as MealLogEntry[]) : []);
    } catch {
      setMeals([]);
    }
  }, [storageKey, mealLogKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(checkedActions));
    } catch {
      // ignore storage errors
    }
  }, [checkedActions, storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(
        healthKey,
        JSON.stringify({ age, heightCm, weightKg, activityFactor, healthGoal })
      );
    } catch {
      // ignore
    }
  }, [age, heightCm, weightKg, activityFactor, healthGoal, healthKey]);

  useEffect(() => {
    try {
      localStorage.setItem(`maalem_water_${corner}_${todayKey}`, String(waterCups));
      localStorage.setItem(mealLogKey, JSON.stringify(meals));
    } catch {
      // ignore
    }
  }, [waterCups, meals, corner, todayKey, mealLogKey]);

  useEffect(() => {
    try {
      localStorage.setItem(
        hifzKey,
        JSON.stringify({ dailyLinesTarget, memorizedLinesTotal, weeklyDoneIds })
      );
    } catch {
      // ignore
    }
  }, [dailyLinesTarget, memorizedLinesTotal, weeklyDoneIds, hifzKey]);

  // Health Calculations (Mifflin-St Jeor)
  const healthMetrics = useMemo(() => {
    const safeWeight = Math.max(30, Math.min(240, weightKg || 65));
    const safeHeight = Math.max(110, Math.min(230, heightCm || 168));
    const safeAge = Math.max(10, Math.min(100, age || 28));
    const genderOffset = corner === 'brothers' ? 5 : -161;
    const bmr = Math.round(10 * safeWeight + 6.25 * safeHeight - 5 * safeAge + genderOffset);
    const tdee = Math.round(bmr * activityFactor);
    const targetCalories =
      healthGoal === 'cut'
        ? Math.max(1200, tdee - 450)
        : healthGoal === 'bulk'
          ? tdee + 300
          : tdee;

    const hMeters = safeHeight / 100;
    const bmi = Number((safeWeight / (hMeters * hMeters)).toFixed(1));
    const bmiLabel =
      bmi < 18.5
        ? language === 'ar' ? 'نحافة' : 'Underweight'
        : bmi < 25
          ? language === 'ar' ? 'وزن مثالي متوازن' : 'Healthy Weight'
          : bmi < 30
            ? language === 'ar' ? 'زيادة وزن خفيفة' : 'Overweight'
            : language === 'ar' ? 'سمنة تحتاج تدرجاً صحياً' : 'High BMI';

    const proteinGrams = Math.round(safeWeight * (healthGoal === 'cut' ? 1.8 : 1.5));
    const fatGrams = Math.round((targetCalories * 0.27) / 9);
    const carbsGrams = Math.max(
      50,
      Math.round((targetCalories - proteinGrams * 4 - fatGrams * 9) / 4)
    );
    const waterLiters = Number(((safeWeight * 33) / 1000).toFixed(1));

    return {
      bmr,
      tdee,
      targetCalories,
      bmi,
      bmiLabel,
      proteinGrams,
      fatGrams,
      carbsGrams,
      waterLiters,
    };
  }, [age, heightCm, weightKg, activityFactor, healthGoal, corner, language]);

  const consumedCalories = useMemo(
    () => meals.reduce((sum, m) => sum + m.calories, 0),
    [meals]
  );
  const consumedProtein = useMemo(
    () => meals.reduce((sum, m) => sum + m.protein, 0),
    [meals]
  );
  const remainingCalories = healthMetrics.targetCalories - consumedCalories;

  const items = corner === 'brothers' ? BROTHERS_CORNER_ITEMS : SISTERS_CORNER_ITEMS;

  const topics = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of items) {
      map.set(item.topic.ar, item.topic[language]);
    }
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [items, language]);

  const filteredItems = useMemo(() => {
    const q = stripTashkeel(searchQuery);
    const matching = items.filter((item) => {
      if (selectedTopic !== 'all' && item.topic.ar !== selectedTopic) return false;
      if (!q) return true;
      return stripTashkeel(
        `${item.topic[language]} ${item.title[language]} ${item.guidance[language]} ${item.evidence[language]}`
      ).includes(q);
    });
    return applySectionListPref(matching, listPref);
  }, [items, searchQuery, selectedTopic, language, listPref]);

  const totalActionsCount = useMemo(
    () => items.reduce((acc, it) => acc + it.actionItems[language].length, 0),
    [items, language]
  );
  const progressPct =
    totalActionsCount > 0 ? Math.min(100, Math.round((checkedActions.length / totalActionsCount) * 100)) : 0;

  const toggleAction = (actionKey: string) => {
    setCheckedActions((prev) =>
      prev.includes(actionKey) ? prev.filter((k) => k !== actionKey) : [...prev, actionKey]
    );
  };

  const handleCopyItem = async (item: CornerGuidanceItem) => {
    const lines = [
      `${item.topic[language]} — ${item.title[language]}`,
      '',
      item.guidance[language],
      '',
      item.evidence[language],
      '',
      ...item.actionItems[language].map((a) => `• ${a}`),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(lines);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  const addMeal = (name: string, calories: number, protein: number) => {
    if (!name.trim() || calories <= 0) return;
    setMeals((prev) => [
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name: name.trim(), calories, protein },
      ...prev,
    ]);
  };

  const isBrothers = corner === 'brothers';
  const heroGradient = isBrothers
    ? 'linear-gradient(135deg, #0E2A47 0%, #0F5257 60%, #146B5C 100%)'
    : 'linear-gradient(135deg, #4C1D42 0%, #7B2858 55%, #9B3C5E 100%)';
  const accentColor = isBrothers ? 'var(--accent-primary)' : 'var(--accent-gold)';

  const copyMap: Record<
    Language,
    {
      badge: string;
      heading: string;
      subheading: string;
      search: string;
      allTopics: string;
      actionsTitle: string;
      progress: string;
      evidenceLabel: string;
      copyBtn: string;
      copiedBtn: string;
      lessonsCount: string;
    }
  > = isBrothers
    ? {
        ar: {
          badge: 'الواحة الرجولية · سمت الصالحين',
          heading: 'ركن الإخوة — المروءة والعلم والصحة',
          subheading:
            'موسوعة عملية متكاملة للإخوة: المسجد، القوامة، الكسب الحلال، حفظ القرآن، مع برنامج الاهتمام بالصحة وحاسبة السعرات الحرارية',
          search: 'ابحث في توجيهات ركن الإخوة...',
          allTopics: 'جميع المحاور',
          actionsTitle: 'مهام وخطوات عملية للتطبيق',
          progress: 'الإنجاز التربوي: {done} / {total}',
          evidenceLabel: 'الدليل من الكتاب والسنة',
          copyBtn: 'نسخ التوجيه',
          copiedBtn: 'تم النسخ ✓',
          lessonsCount: 'محاور تربوية متكاملة',
        },
        fr: {
          badge: 'Oasis des Frères · Noblesse & Constance',
          heading: 'Espace Frères — Piété, Santé & Fraternité',
          subheading:
            'Repères pratiques complets avec suivi sportif, calculateur de calories (TDEE) et planificateur de mémorisation',
          search: 'Rechercher dans l’espace frères...',
          allTopics: 'Tous les thèmes',
          actionsTitle: 'Actions pratiques quotidiennes',
          progress: 'Progression : {done} / {total}',
          evidenceLabel: 'Preuve du Coran & de la Sunnah',
          copyBtn: 'Copier',
          copiedBtn: 'Copié ✓',
          lessonsCount: 'axes d’élévation',
        },
        en: {
          badge: 'Brothers Sanctuary · Nobility & Steadfastness',
          heading: 'Brothers Corner — Faith, Fitness & Stewardship',
          subheading:
            'Rich guidance on worship, family, career, Quran planning, plus a full Health & Calorie Calculator',
          search: 'Search Brothers Corner...',
          allTopics: 'All Topics',
          actionsTitle: 'Daily Practical Steps',
          progress: 'Progress: {done} / {total}',
          evidenceLabel: 'Evidence from Quran & Sunnah',
          copyBtn: 'Copy',
          copiedBtn: 'Copied ✓',
          lessonsCount: 'curated modules',
        },
      }
    : {
        ar: {
          badge: 'روضة الأخوات · العفاف والضياء',
          heading: 'ركن الأخوات — السكينة والعلم والصحة',
          subheading:
            'منهاج غني للأخت المسلمة: الحجاب، فقه المرأة، تربية الأبناء، الحفظ، مع برنامج الاهتمام بالصحة وحاسبة السعرات الحرارية',
          search: 'ابحث في توجيهات ركن الأخوات...',
          allTopics: 'جميع المحاور',
          actionsTitle: 'خطوات عملية للأخت المباركة',
          progress: 'الإنجاز اليومي: {done} / {total}',
          evidenceLabel: 'الدليل الشرعي',
          copyBtn: 'نسخ التوجيه',
          copiedBtn: 'تم النسخ ✓',
          lessonsCount: 'محاور إيمانية فاخرة',
        },
        fr: {
          badge: 'Jardin des Sœurs · Pudeur & Lumière',
          heading: 'Espace Sœurs — Sérénité, Santé & Foyer',
          subheading:
            'Parcours complet avec programme bien-être, calculateur de calories et planificateur coranique',
          search: 'Rechercher dans l’espace sœurs...',
          allTopics: 'Tous les thèmes',
          actionsTitle: 'Actions pratiques quotidiennes',
          progress: 'Progression : {done} / {total}',
          evidenceLabel: 'Preuve scripturaire',
          copyBtn: 'Copier',
          copiedBtn: 'Copié ✓',
          lessonsCount: 'axes de rayonnement',
        },
        en: {
          badge: 'Sisters Pavilion · Modesty & Radiance',
          heading: 'Sisters Corner — Serenity, Health & Blessed Home',
          subheading:
            'Rich modules on Modesty, Fiqh, Motherhood, Quran Hifz, plus an integrated Health & Calorie Tracker',
          search: 'Search Sisters Corner...',
          allTopics: 'All Topics',
          actionsTitle: 'Daily Practical Steps',
          progress: 'Progress: {done} / {total}',
          evidenceLabel: 'Scriptural Evidence',
          copyBtn: 'Copy',
          copiedBtn: 'Copied ✓',
          lessonsCount: 'curated modules',
        },
      };
  const copyText = copyMap[language];

  return (
    <section className="space-y-6">
      {/* Sanctuary Hero + Section Mode Switcher */}
      <div
        className="rounded-3xl overflow-hidden shadow-md"
        style={{
          border: `1.5px solid ${accentColor}`,
          boxShadow: 'var(--shadow-card)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div
          className="p-6 sm:p-8 text-white relative overflow-hidden"
          style={{ background: heroGradient }}
        >
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="w-13 h-13 rounded-2xl bg-white/15 border border-white/25 backdrop-blur-xs flex items-center justify-center shrink-0 text-amber-300">
                {isBrothers ? <ShieldCheck className="w-7 h-7" /> : <HeartHandshake className="w-7 h-7" />}
              </div>
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-amber-200 text-[11px] font-bold">
                  <Award className="w-3.5 h-3.5" />
                  <span>{copyText.badge}</span>
                </div>
                <h2 className="font-arabic-serif text-2xl sm:text-3xl font-bold leading-snug">
                  {copyText.heading}
                </h2>
                <p className="text-xs sm:text-sm text-white/85 max-w-2xl leading-relaxed">
                  {copyText.subheading}
                </p>
              </div>
            </div>

            {/* Completion Summary Box */}
            <div className="rounded-2xl bg-black/25 border border-white/15 p-4 min-w-[220px] space-y-2 shrink-0">
              <div className="flex items-center justify-between text-xs font-bold text-amber-200">
                <span>
                  {copyText.progress
                    .replace('{done}', formatDigits(checkedActions.length))
                    .replace('{total}', formatDigits(totalActionsCount))}
                </span>
                <span className="tabular-nums">{formatDigits(progressPct)}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-amber-300 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="text-[11px] text-white/80 font-medium">
                {formatDigits(items.length)} {copyText.lessonsCount}
              </div>
            </div>
          </div>

          {/* Rich Corner Workspace Tabs */}
          <div className="mt-5 flex flex-wrap items-center gap-2 pt-4 border-t border-white/15">
            {(
              [
                {
                  id: 'guidance',
                  icon: <BookOpen className="w-4 h-4" />,
                  label:
                    language === 'ar'
                      ? 'الموسوعة التربوية والشريعة'
                      : language === 'fr'
                        ? 'Encyclopédie & Guidance'
                        : 'Guidance Modules',
                },
                {
                  id: 'health',
                  icon: <Activity className="w-4 h-4" />,
                  label:
                    language === 'ar'
                      ? 'برنامج الصحة وحاسبة السعرات الحرارية'
                      : language === 'fr'
                        ? 'Programme Santé & Calcul Calories'
                        : 'Health & Calorie Tracker',
                },
                {
                  id: 'hifz_family',
                  icon: <BookMarked className="w-4 h-4" />,
                  label:
                    language === 'ar'
                      ? 'خطة الحفظ والأسرة والأسبوع'
                      : language === 'fr'
                        ? 'Plan Hifz & Famille'
                        : 'Hifz & Family Planner',
                },
              ] as { id: CornerSectionMode; icon: React.ReactNode; label: string }[]
            ).map((tab) => {
              const active = sectionMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSectionMode(tab.id)}
                  className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors"
                  style={{
                    backgroundColor: active ? '#FFFFFF' : 'rgba(255,255,255,0.12)',
                    color: active ? (isBrothers ? '#0E2A47' : '#4C1D42') : '#FFFFFF',
                  }}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Topic Filter Strip when on guidance mode */}
        {sectionMode === 'guidance' && (
          <div className="p-4 sm:p-5 space-y-3">
            <div className="relative">
              <Search
                className="w-4 h-4 absolute top-1/2 -translate-y-1/2 pointer-events-none"
                style={{
                  color: 'var(--text-muted)',
                  right: language === 'ar' ? '14px' : undefined,
                  left: language !== 'ar' ? '14px' : undefined,
                }}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copyText.search}
                className={`w-full min-h-[44px] py-2 rounded-xl text-sm outline-none ${
                  language === 'ar' ? 'pr-10 pl-4' : 'pl-10 pr-4'
                }`}
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedTopic('all')}
                className="min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold transition-colors"
                style={{
                  backgroundColor: selectedTopic === 'all' ? accentColor : 'var(--bg-surface-alt)',
                  color: selectedTopic === 'all' ? '#FFFFFF' : 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {copyText.allTopics} ({formatDigits(items.length)})
              </button>
              {topics.map((tp) => {
                const active = selectedTopic === tp.key;
                return (
                  <button
                    key={tp.key}
                    type="button"
                    onClick={() => setSelectedTopic(tp.key)}
                    className="min-h-[34px] px-3 py-1 rounded-xl text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: active ? accentColor : 'var(--bg-surface-alt)',
                      color: active ? '#FFFFFF' : 'var(--text-secondary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {tp.label}
                  </button>
                );
              })}
            </div>

            <SectionListManager
              scopeKey={`corner_${corner}_list`}
              language={language}
              title={{
                ar: isBrothers ? 'قائمة ركن الإخوة' : 'قائمة ركن الأخوات',
                fr: isBrothers ? 'des Frères' : 'des Sœurs',
                en: isBrothers ? 'Brothers List' : 'Sisters List',
              }}
              items={items.map((it) => ({ id: it.id, label: it.title[language] }))}
              onPrefChange={setListPref}
              canManageVisibility={canManageVisibility}
            />
          </div>
        )}
      </div>

      {/* MODE 1: GUIDANCE CARDS & ISLAMWAY */}
      {sectionMode === 'guidance' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
            {filteredItems.map((item, cardIdx) => {
              const itemDoneCount = item.actionItems[language].filter((_, idx) =>
                checkedActions.includes(`${item.id}_${idx}`)
              ).length;
              const isCopied = copiedId === item.id;

              return (
                <article
                  key={item.id}
                  className="rounded-3xl p-6 flex flex-col justify-between gap-4 relative overflow-hidden transition-shadow hover:shadow-lg"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: `1.5px solid ${itemDoneCount === item.actionItems[language].length ? accentColor : 'var(--border-subtle)'}`,
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div
                    className="absolute inset-x-0 top-0 h-1"
                    style={{ backgroundColor: accentColor, opacity: 0.75 }}
                    aria-hidden="true"
                  />

                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold tabular-nums"
                          style={{
                            backgroundColor: isBrothers ? 'var(--accent-soft)' : 'var(--gold-soft)',
                            color: accentColor,
                          }}
                        >
                          {formatDigits(cardIdx + 1)}
                        </span>
                        <span
                          className="text-xs font-bold px-2.5 py-0.5 rounded-lg"
                          style={{
                            backgroundColor: 'var(--bg-surface-alt)',
                            color: accentColor,
                          }}
                        >
                          {item.topic[language]}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleCopyItem(item)}
                          aria-label={copyText.copyBtn}
                          className="min-h-[34px] px-2.5 rounded-xl text-[11px] font-semibold flex items-center gap-1"
                          style={{
                            backgroundColor: 'var(--bg-surface-alt)',
                            color: isCopied ? accentColor : 'var(--text-secondary)',
                          }}
                        >
                          {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span className="hidden sm:inline">
                            {isCopied ? copyText.copiedBtn : copyText.copyBtn}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedItem(item)}
                          aria-label={item.title[language]}
                          className="min-h-[34px] min-w-[34px] rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: 'var(--bg-surface-alt)', color: accentColor }}
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="text-start block w-full group"
                    >
                      <h3
                        className="font-arabic-serif text-lg sm:text-xl font-bold group-hover:underline"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.title[language]}
                      </h3>
                    </button>

                    <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {item.guidance[language]}
                    </p>

                    <div
                      className="p-3.5 rounded-2xl space-y-1"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        borderInlineStart: `3px solid ${accentColor}`,
                      }}
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-bold" style={{ color: accentColor }}>
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{copyText.evidenceLabel}</span>
                      </div>
                      <p className="text-xs sm:text-sm font-arabic-serif leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                        {item.evidence[language]}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 space-y-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                    <div className="flex items-center justify-between text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                      <span className="flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5" style={{ color: accentColor }} />
                        <span>{copyText.actionsTitle}</span>
                      </span>
                      <span className="tabular-nums font-bold" style={{ color: accentColor }}>
                        {formatDigits(itemDoneCount)}/{formatDigits(item.actionItems[language].length)}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {item.actionItems[language].map((act, idx) => {
                        const key = `${item.id}_${idx}`;
                        const done = checkedActions.includes(key);
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => toggleAction(key)}
                            className="w-full text-start px-3 py-2 rounded-xl text-xs sm:text-sm flex items-start gap-2.5 transition-colors"
                            style={{
                              backgroundColor: done
                                ? isBrothers
                                  ? 'var(--accent-soft)'
                                  : 'var(--gold-soft)'
                                : 'var(--bg-surface-alt)',
                              color: done ? accentColor : 'var(--text-primary)',
                            }}
                          >
                            {done ? (
                              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                            ) : (
                              <Circle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--text-muted)' }} />
                            )}
                            <span className={done ? 'line-through opacity-85' : ''}>{act}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </article>
              );
            })}

            {listPref.customItems.map((c) => (
              <article
                key={c.id}
                className="rounded-3xl p-6 flex flex-col justify-between gap-3"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: `1.5px solid ${accentColor}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-arabic-serif text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                      {c.title}
                    </h3>
                    {c.subtitle && (
                      <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}>
                        {c.subtitle}
                      </span>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {c.body}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* IslamWay Curated Audio & Written Lessons Direct Links */}
          <div
            className="rounded-3xl p-5 space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center gap-2">
              <Headphones className="w-4 h-4" style={{ color: accentColor }} />
              <h3 className="font-arabic-serif text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar'
                  ? 'سلاسل الدروس الصوتية والمكتوبة الموثوقة (موقع طريق الإسلام)'
                  : language === 'fr'
                    ? 'Séries de Cours Audio & Écrits (IslamWay)'
                    : 'Curated Audio & Written Lessons (IslamWay)'}
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {getIslamWayCuratedLessons().map((lesson) => (
                <a
                  key={lesson.id}
                  href={lesson.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-2xl p-3.5 flex flex-col justify-between gap-2 transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
                      {lesson.title[language]}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
                  </div>
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {lesson.scholar} ·{' '}
                    {lesson.format === 'audio'
                      ? language === 'ar' ? 'درس صوتي' : 'Audio'
                      : language === 'ar' ? 'مكتوب ومفرغ' : 'Written'}
                  </div>
                </a>
              ))}
            </div>
          </div>
        </>
      )}

      {/* MODE 2: HEALTH CARE & CALORIE CALCULATOR (BMR / TDEE / BMI / MEAL LOG) */}
      {sectionMode === 'health' && (
        <div className="space-y-5">
          {/* Top Metrics Dashboard */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl p-4" style={{ backgroundColor: 'var(--bg-surface)', border: `1.5px solid ${accentColor}` }}>
              <div className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar' ? 'هدف السعرات اليومي' : 'Daily Target'}
              </div>
              <div className="text-2xl font-extrabold tabular-nums mt-1" style={{ color: accentColor }}>
                {formatDigits(healthMetrics.targetCalories)} <span className="text-xs font-semibold">kcal</span>
              </div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                BMR: {formatDigits(healthMetrics.bmr)} · TDEE: {formatDigits(healthMetrics.tdee)}
              </div>
            </div>

            <div className="rounded-2xl p-4" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
              <div className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar' ? 'مؤشر كتلة الجسم BMI' : 'Body Mass Index'}
              </div>
              <div className="text-2xl font-extrabold tabular-nums mt-1" style={{ color: 'var(--text-primary)' }}>
                {formatDigits(healthMetrics.bmi)}
              </div>
              <div className="text-[11px] font-semibold mt-0.5" style={{ color: accentColor }}>
                {healthMetrics.bmiLabel}
              </div>
            </div>

            <div className="rounded-2xl p-4" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
              <div className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar' ? 'المغذيات المقترحة يومياً' : 'Daily Macros'}
              </div>
              <div className="mt-1 space-y-0.5 text-xs font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                <div>{language === 'ar' ? 'بروتين:' : 'Protein:'} {formatDigits(healthMetrics.proteinGrams)}g</div>
                <div>{language === 'ar' ? 'كربوهيدرات:' : 'Carbs:'} {formatDigits(healthMetrics.carbsGrams)}g</div>
                <div>{language === 'ar' ? 'دهون صحية:' : 'Fats:'} {formatDigits(healthMetrics.fatGrams)}g</div>
              </div>
            </div>

            <div className="rounded-2xl p-4" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
              <div className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar' ? 'شرب الماء اليوم' : 'Hydration Today'}
              </div>
              <div className="text-xl font-extrabold tabular-nums mt-1 flex items-center gap-1.5" style={{ color: '#0284C7' }}>
                <Droplets className="w-5 h-5" />
                <span>{formatDigits(waterCups)} / {formatDigits(Math.max(8, Math.round(healthMetrics.waterLiters * 4)))}</span>
              </div>
              <div className="mt-1.5 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setWaterCups((c) => c + 1)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-sky-600 text-white"
                >
                  + {language === 'ar' ? 'كوب ماء' : '1 cup'}
                </button>
                {waterCups > 0 && (
                  <button
                    type="button"
                    onClick={() => setWaterCups((c) => Math.max(0, c - 1))}
                    className="px-2 py-1 rounded-lg text-[11px] font-bold"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-muted)' }}
                  >
                    -1
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Calculator Inputs + Daily Meal Calorie Log */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            {/* Mifflin-St Jeor Calculator Form */}
            <div
              className="rounded-3xl p-5 sm:p-6 space-y-4"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5" style={{ color: accentColor }} />
                <h3 className="font-arabic-serif text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  {language === 'ar'
                    ? `حاسبة السعرات الحرارية واللياقة (${isBrothers ? 'برنامج الإخوة' : 'برنامج الأخوات'})`
                    : 'BMR / TDEE Calorie Calculator'}
                </h3>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                    {language === 'ar' ? 'العمر (سنة)' : 'Age'}
                  </label>
                  <input
                    type="number"
                    min="12"
                    max="95"
                    dir="ltr"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value) || 25)}
                    className="w-full min-h-[42px] px-3 rounded-xl text-sm font-bold outline-none tabular-nums"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                    {language === 'ar' ? 'الطول (سم)' : 'Height (cm)'}
                  </label>
                  <input
                    type="number"
                    min="120"
                    max="220"
                    dir="ltr"
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value) || 168)}
                    className="w-full min-h-[42px] px-3 rounded-xl text-sm font-bold outline-none tabular-nums"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                    {language === 'ar' ? 'الوزن (كغ)' : 'Weight (kg)'}
                  </label>
                  <input
                    type="number"
                    min="35"
                    max="220"
                    dir="ltr"
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value) || 68)}
                    className="w-full min-h-[42px] px-3 rounded-xl text-sm font-bold outline-none tabular-nums"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                  {language === 'ar' ? 'مستوى النشاط والحركة' : 'Activity Level'}
                </label>
                <select
                  value={activityFactor}
                  onChange={(e) => setActivityFactor(Number(e.target.value))}
                  className="w-full min-h-[42px] px-3 rounded-xl text-xs sm:text-sm font-semibold outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                >
                  <option value={1.2}>{language === 'ar' ? 'خامل (عمل مكتبي وقلة مشي) — 1.2' : 'Sedentary — 1.2'}</option>
                  <option value={1.375}>{language === 'ar' ? 'خفيف (مشي 2–3 أيام أسبوعياً) — 1.375' : 'Light — 1.375'}</option>
                  <option value={1.55}>{language === 'ar' ? 'متوسط (مشي يومي أو تمرين 4 أيام) — 1.55' : 'Moderate — 1.55'}</option>
                  <option value={1.725}>{language === 'ar' ? 'نشيط (رياضة قوية 5–6 أيام) — 1.725' : 'Active — 1.725'}</option>
                  <option value={1.9}>{language === 'ar' ? 'مكثف (عمل بدني شاق يومي) — 1.9' : 'Athlete — 1.9'}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                  {language === 'ar' ? 'الهدف الصحي' : 'Health Goal'}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'cut', ar: 'إنقاص صحي (-450)', en: 'Fat Loss' },
                      { id: 'maintain', ar: 'ثبات الوزن', en: 'Maintain' },
                      { id: 'bulk', ar: 'بناء وقوة (+300)', en: 'Lean Gain' },
                    ] as { id: HealthGoal; ar: string; en: string }[]
                  ).map((g) => {
                    const active = healthGoal === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setHealthGoal(g.id)}
                        className="min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors"
                        style={{
                          backgroundColor: active ? accentColor : 'var(--bg-surface-alt)',
                          color: active ? '#FFFFFF' : 'var(--text-secondary)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        {language === 'ar' ? g.ar : g.en}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl text-xs leading-relaxed" style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}>
                <strong style={{ color: accentColor }}>
                  {language === 'ar' ? 'هدي نبوي في العافية: ' : 'Prophetic Wellness: '}
                </strong>
                {language === 'ar'
                  ? '«نحن قوم لا نأكل حتى نجوع وإذا أكلنا لا نشبع» مع المشي المنتظم والنوم المبكر وصيام الإثنين والخميس أو الأيام البيض.'
                  : 'Pair balanced calories with daily Sunnah walking, early sleep, and voluntary Monday/Thursday fasting.'}
              </div>
            </div>

            {/* Daily Calorie & Meal Tracker */}
            <div
              className="rounded-3xl p-5 sm:p-6 space-y-4"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Utensils className="w-5 h-5" style={{ color: accentColor }} />
                  <h3 className="font-arabic-serif text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                    {language === 'ar' ? 'سجل وجبات وسعرات اليوم' : 'Today’s Meal Calorie Log'}
                  </h3>
                </div>
                <div className="text-xs font-extrabold tabular-nums flex items-center gap-1" style={{ color: remainingCalories >= 0 ? '#15803D' : '#DC2626' }}>
                  <Flame className="w-4 h-4" />
                  <span>
                    {formatDigits(consumedCalories)} / {formatDigits(healthMetrics.targetCalories)} kcal
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="space-y-1">
                <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.round((consumedCalories / Math.max(1, healthMetrics.targetCalories)) * 100))}%`,
                      backgroundColor: remainingCalories >= 0 ? accentColor : '#DC2626',
                    }}
                  />
                </div>
                <div className="flex justify-between text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  <span>{language === 'ar' ? `المتبقي: ${formatDigits(Math.max(0, remainingCalories))} سعرة` : `Remaining: ${Math.max(0, remainingCalories)} kcal`}</span>
                  <span>{language === 'ar' ? `البروتين اليوم: ${formatDigits(consumedProtein)}غ` : `Protein: ${consumedProtein}g`}</span>
                </div>
              </div>

              {/* Quick Healthy Food Presets */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                  {language === 'ar' ? 'إضافة سريعة لوجبات صحية:' : 'Quick Add Meals:'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_MEALS.map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => addMeal(pm.name[language], pm.calories, pm.protein)}
                      className="px-2.5 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 transition-colors hover:opacity-90"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <Plus className="w-3 h-3" style={{ color: accentColor }} />
                      <span>{pm.name[language]} ({formatDigits(pm.calories)})</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Meal Entry */}
              <div className="grid grid-cols-[1fr_76px_64px_auto] gap-1.5 items-center">
                <input
                  type="text"
                  value={customMealName}
                  onChange={(e) => setCustomMealName(e.target.value)}
                  placeholder={language === 'ar' ? 'اسم الوجبة...' : 'Meal name'}
                  className="min-h-[38px] px-3 rounded-xl text-xs outline-none"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                />
                <input
                  type="number"
                  min="1"
                  dir="ltr"
                  value={customMealKcal}
                  onChange={(e) => setCustomMealKcal(e.target.value)}
                  placeholder="kcal"
                  className="min-h-[38px] px-2 rounded-xl text-xs outline-none tabular-nums"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                />
                <input
                  type="number"
                  min="0"
                  dir="ltr"
                  value={customMealProt}
                  onChange={(e) => setCustomMealProt(e.target.value)}
                  placeholder="P(g)"
                  className="min-h-[38px] px-2 rounded-xl text-xs outline-none tabular-nums"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const kcal = Number(customMealKcal);
                    const prot = Number(customMealProt) || 0;
                    if (customMealName.trim() && kcal > 0) {
                      addMeal(customMealName, kcal, prot);
                      setCustomMealName('');
                      setCustomMealKcal('');
                      setCustomMealProt('');
                    }
                  }}
                  className="min-h-[38px] px-3 rounded-xl text-xs font-bold"
                  style={{ backgroundColor: accentColor, color: '#FFFFFF' }}
                >
                  {language === 'ar' ? 'أضف' : 'Add'}
                </button>
              </div>

              {/* Logged Meals List */}
              <div className="space-y-1.5 max-h-56 overflow-y-auto">
                {meals.length === 0 ? (
                  <p className="text-xs py-3 text-center" style={{ color: 'var(--text-muted)' }}>
                    {language === 'ar' ? 'لم تسجل وجبات بعد اليوم — اختر من القائمة أعلاه أو أضف وجبتك.' : 'No meals logged yet today.'}
                  </p>
                ) : (
                  meals.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs"
                      style={{ backgroundColor: 'var(--bg-surface-alt)' }}
                    >
                      <span className="font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                        {m.name}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-bold tabular-nums" style={{ color: accentColor }}>
                          {formatDigits(m.calories)} kcal · {formatDigits(m.protein)}g P
                        </span>
                        <button
                          type="button"
                          onClick={() => setMeals((prev) => prev.filter((item) => item.id !== m.id))}
                          aria-label="Remove meal"
                          className="p-1 text-rose-500 hover:bg-rose-500/10 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: HIFZ & WEEKLY FAMILY PLANNER */}
      {sectionMode === 'hifz_family' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          <div
            className="rounded-3xl p-5 sm:p-6 space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <h3 className="font-arabic-serif text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {language === 'ar' ? 'خطة حفظ القرآن المتدرجة (عدد الأسطر)' : 'Progressive Quran Hifz Planner'}
            </h3>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
              {language === 'ar'
                ? 'صفحة المصحف القياسية تحتوي على 15 سطراً؛ التزامك بعدد ثابت يومياً يختم القرآن بإتقان دون انقطاع.'
                : 'Standard Mushaf page has 15 lines; steady daily consistency completes the Quran without burnout.'}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {[5, 7, 10, 15].map((lines) => (
                <button
                  key={lines}
                  type="button"
                  onClick={() => setDailyLinesTarget(lines)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold tabular-nums"
                  style={{
                    backgroundColor: dailyLinesTarget === lines ? accentColor : 'var(--bg-surface-alt)',
                    color: dailyLinesTarget === lines ? '#FFFFFF' : 'var(--text-secondary)',
                  }}
                >
                  {formatDigits(lines)} {language === 'ar' ? 'أسطر / يوم' : 'lines/day'}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-2xl flex items-center justify-between gap-3" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
              <div>
                <div className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
                  {language === 'ar' ? 'إجمالي الأسطر المحفوظة المسجلة' : 'Total Logged Memorized Lines'}
                </div>
                <div className="text-2xl font-extrabold tabular-nums mt-0.5" style={{ color: accentColor }}>
                  {formatDigits(memorizedLinesTotal)} {language === 'ar' ? 'سطراً' : 'lines'} ({formatDigits(Math.floor(memorizedLinesTotal / 15))} {language === 'ar' ? 'صفحة' : 'pages'})
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMemorizedLinesTotal((v) => v + dailyLinesTarget)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold"
                  style={{ backgroundColor: accentColor, color: '#FFFFFF' }}
                >
                  + {formatDigits(dailyLinesTarget)}
                </button>
                {memorizedLinesTotal > 0 && (
                  <button
                    type="button"
                    onClick={() => setMemorizedLinesTotal(0)}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold"
                    style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-muted)' }}
                  >
                    {language === 'ar' ? 'تصفير' : 'Reset'}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div
            className="rounded-3xl p-5 sm:p-6 space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <h3 className="font-arabic-serif text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {language === 'ar' ? 'البرنامج الأسبوعي للأسرة وطلب العلم' : 'Weekly Family & Learning Checklist'}
            </h3>
            <div className="space-y-2">
              {HIFZ_WEEKLY_TASKS.map((task) => {
                const done = weeklyDoneIds.includes(task.id);
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() =>
                      setWeeklyDoneIds((prev) =>
                        prev.includes(task.id) ? prev.filter((id) => id !== task.id) : [...prev, task.id]
                      )
                    }
                    className="w-full text-start px-3.5 py-2.5 rounded-xl text-xs sm:text-sm flex items-start gap-2.5 transition-colors"
                    style={{
                      backgroundColor: done
                        ? isBrothers
                          ? 'var(--accent-soft)'
                          : 'var(--gold-soft)'
                        : 'var(--bg-surface-alt)',
                      color: done ? accentColor : 'var(--text-primary)',
                    }}
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--text-muted)' }} />
                    )}
                    <span className={done ? 'line-through opacity-85' : ''}>{task.label[language]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Guidance Detail Popup Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title[language]}
        >
          <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setSelectedItem(null)} />
          <div
            className="relative z-10 w-full sm:max-w-2xl rounded-3xl p-5 sm:p-7 space-y-5 mb-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: `1.5px solid ${accentColor}`,
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.35)',
            }}
          >
            <div className="flex items-start justify-between gap-3 pb-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <div>
                <div className="text-xs font-bold" style={{ color: accentColor }}>
                  {selectedItem.topic[language]}
                </div>
                <h3 className="mt-1 font-arabic-serif text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  {selectedItem.title[language]}
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopyItem(selectedItem)}
                  className="min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: accentColor }}
                >
                  {copiedId === selectedItem.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedId === selectedItem.id ? copyText.copiedBtn : copyText.copyBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  aria-label="Close"
                  className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <p className="text-sm sm:text-base leading-loose" style={{ color: 'var(--text-primary)' }}>
              {selectedItem.guidance[language]}
            </p>

            <p
              className="p-4 rounded-2xl text-sm font-arabic-serif leading-relaxed"
              style={{
                backgroundColor: isBrothers ? 'var(--accent-soft)' : 'var(--gold-soft)',
                color: 'var(--text-primary)',
              }}
            >
              {selectedItem.evidence[language]}
            </p>

            <div className="space-y-2">
              <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                {copyText.actionsTitle}
              </div>
              {selectedItem.actionItems[language].map((act, idx) => {
                const key = `${selectedItem.id}_${idx}`;
                const done = checkedActions.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleAction(key)}
                    className="w-full text-start px-3.5 py-2.5 rounded-xl text-xs sm:text-sm flex items-start gap-2.5"
                    style={{
                      backgroundColor: done
                        ? isBrothers
                          ? 'var(--accent-soft)'
                          : 'var(--gold-soft)'
                        : 'var(--bg-surface-alt)',
                      color: done ? accentColor : 'var(--text-primary)',
                    }}
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--text-muted)' }} />
                    )}
                    <span className={done ? 'line-through opacity-85' : ''}>{act}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
