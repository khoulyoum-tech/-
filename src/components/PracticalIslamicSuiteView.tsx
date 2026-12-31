import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Ambulance,
  BookCheck,
  BookOpen,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Droplets,
  Flame,
  Gavel,
  HandHeart,
  HeartPulse,
  Phone,
  RotateCcw,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldPlus,
  Siren,
  Target,
  Thermometer,
} from 'lucide-react';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import { Language } from '../types';

/* ============================================================================
 * 1) KhatmaPlannerView — مخطط ختمة القرآن والورد الأسبوعي
 * ============================================================================ */

const KHATMA_STORAGE_KEY = 'maalem_khatma_planner_v1';

interface KhatmaSavedState {
  targetDays: number;
  completedJuz: number[];
  startDateIso: string;
}

const JUZ_LIST: { num: number; nameAr: string; rangeAr: string }[] = [
  { num: 1, nameAr: 'الجزء الأول (آلم)', rangeAr: 'الفاتحة ١ ← البقرة ١٤١' },
  { num: 2, nameAr: 'الجزء الثاني (سيقول)', rangeAr: 'البقرة ١٤٢ ← البقرة ٢٥٢' },
  { num: 3, nameAr: 'الجزء الثالث (تلك الرسل)', rangeAr: 'البقرة ٢٥٣ ← آل عمران ٩٢' },
  { num: 4, nameAr: 'الجزء الرابع (لن تنالوا)', rangeAr: 'آل عمران ٩٣ ← النساء ٢٣' },
  { num: 5, nameAr: 'الجزء الخامس (والمحصنات)', rangeAr: 'النساء ٢٤ ← النساء ١٤٧' },
  { num: 6, nameAr: 'الجزء السادس (لا يحب الله)', rangeAr: 'النساء ١٤٨ ← المائدة ٨١' },
  { num: 7, nameAr: 'الجزء السابع (وإذا سمعوا)', rangeAr: 'المائدة ٨٢ ← الأنعام ١١٠' },
  { num: 8, nameAr: 'الجزء الثامن (ولو أننا)', rangeAr: 'الأنعام ١١١ ← الأعراف ٨٧' },
  { num: 9, nameAr: 'الجزء التاسع (قال الملأ)', rangeAr: 'الأعراف ٨٨ ← الأنفال ٤٠' },
  { num: 10, nameAr: 'الجزء العاشر (واعلموا)', rangeAr: 'الأنفال ٤١ ← التوبة ٩٢' },
  { num: 11, nameAr: 'الجزء الحادي عشر (يعتذرون)', rangeAr: 'التوبة ٩٣ ← هود ٥' },
  { num: 12, nameAr: 'الجزء الثاني عشر (وما من دابة)', rangeAr: 'هود ٦ ← يوسف ٥٢' },
  { num: 13, nameAr: 'الجزء الثالث عشر (وما أبرئ)', rangeAr: 'يوسف ٥٣ ← إبراهيم ٥٢' },
  { num: 14, nameAr: 'الجزء الرابع عشر (ربما)', rangeAr: 'الحجر ١ ← النحل ١٢٨' },
  { num: 15, nameAr: 'الجزء الخامس عشر (سبحان الذي)', rangeAr: 'الإسراء ١ ← الكهف ٧٤' },
  { num: 16, nameAr: 'الجزء السادس عشر (قال ألم)', rangeAr: 'الكهف ٧٥ ← طه ١٣٥' },
  { num: 17, nameAr: 'الجزء السابع عشر (اقترب)', rangeAr: 'الأنبياء ١ ← الحج ٧٨' },
  { num: 18, nameAr: 'الجزء الثامن عشر (قد أفلح)', rangeAr: 'المؤمنون ١ ← الفرقان ٢٠' },
  { num: 19, nameAr: 'الجزء التاسع عشر (وقال الذين)', rangeAr: 'الفرقان ٢١ ← النمل ٥٥' },
  { num: 20, nameAr: 'الجزء العشرون (أمن خلق)', rangeAr: 'النمل ٥٦ ← العنكبوت ٤٥' },
  { num: 21, nameAr: 'الجزء الحادي والعشرون (اتل ما أوحي)', rangeAr: 'العنكبوت ٤٦ ← الأحزاب ٣٠' },
  { num: 22, nameAr: 'الجزء الثاني والعشرون (ومن يقنت)', rangeAr: 'الأحزاب ٣١ ← يس ٢٧' },
  { num: 23, nameAr: 'الجزء الثالث والعشرون (وما لي)', rangeAr: 'يس ٢٨ ← الزمر ٣١' },
  { num: 24, nameAr: 'الجزء الرابع والعشرون (فمن أظلم)', rangeAr: 'الزمر ٣٢ ← فصلت ٤٦' },
  { num: 25, nameAr: 'الجزء الخامس والعشرون (إليه يرد)', rangeAr: 'فصلت ٤٧ ← الجاثية ٣٧' },
  { num: 26, nameAr: 'الجزء السادس والعشرون (حم)', rangeAr: 'الأحقاف ١ ← الذاريات ٣٠' },
  { num: 27, nameAr: 'الجزء السابع والعشرون (قال فما خطبكم)', rangeAr: 'الذاريات ٣١ ← الحديد ٢٩' },
  { num: 28, nameAr: 'الجزء الثامن والعشرون (قد سمع)', rangeAr: 'المجادلة ١ ← التحريم ١٢' },
  { num: 29, nameAr: 'الجزء التاسع والعشرون (تبارك)', rangeAr: 'الملك ١ ← المرسلات ٥٠' },
  { num: 30, nameAr: 'الجزء الثلاثون (عمّ)', rangeAr: 'النبأ ١ ← الناس ٦' },
];

export const KhatmaPlannerView: React.FC<{ language: Language }> = ({ language }) => {
  const [state, setState] = useState<KhatmaSavedState>(() => {
    try {
      const raw = localStorage.getItem(KHATMA_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<KhatmaSavedState>;
        return {
          targetDays: Math.max(3, Math.min(365, Number(parsed.targetDays) || 30)),
          completedJuz: Array.isArray(parsed.completedJuz)
            ? parsed.completedJuz.filter((n) => Number.isInteger(n) && n >= 1 && n <= 30)
            : [],
          startDateIso: typeof parsed.startDateIso === 'string' ? parsed.startDateIso : new Date().toISOString().slice(0, 10),
        };
      }
    } catch {
      // ignore
    }
    return {
      targetDays: 30,
      completedJuz: [],
      startDateIso: new Date().toISOString().slice(0, 10),
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(KHATMA_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const TOTAL_PAGES = 604;
  const remainingJuz = Math.max(0, 30 - state.completedJuz.length);
  const completedPagesEstimate = Math.round((state.completedJuz.length / 30) * TOTAL_PAGES);
  const remainingPages = Math.max(0, TOTAL_PAGES - completedPagesEstimate);
  const pagesPerDay = Math.max(1, Math.ceil(TOTAL_PAGES / state.targetDays));
  const pagesPerPrayer = Math.max(1, Math.ceil(pagesPerDay / 5));
  const hizbPerDay = (60 / state.targetDays).toFixed(1);
  const progressPct = Math.round((state.completedJuz.length / 30) * 100);

  const toggleJuz = (num: number) => {
    setState((prev) => {
      const exists = prev.completedJuz.includes(num);
      return {
        ...prev,
        completedJuz: exists
          ? prev.completedJuz.filter((n) => n !== num)
          : [...prev.completedJuz, num].sort((a, b) => a - b),
      };
    });
  };

  return (
    <section className="space-y-5">
      <div
        className="rounded-3xl p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              <BookCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-arabic-serif text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar'
                  ? 'مخطط ختمة القرآن الكريم والورد اليومي'
                  : language === 'fr'
                    ? 'Planificateur de Khatma du Coran'
                    : 'Quran Khatma & Daily Wird Planner'}
              </h2>
              <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {language === 'ar'
                  ? 'حدّد مدة الختمة لتحصل فوراً على نصيبك بعد كل صلاة مع تتبع الأجزاء الثلاثين'
                  : 'Set your target duration and track daily prayer-split recitation across all 30 Juz'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setState({
                targetDays: state.targetDays,
                completedJuz: [],
                startDateIso: new Date().toISOString().slice(0, 10),
              })
            }
            className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <RotateCcw className="w-4 h-4" />
            <span>{language === 'ar' ? 'ختمة جديدة' : 'New Khatma'}</span>
          </button>
        </div>

        {/* Duration Presets */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
            <span className="flex items-center gap-1.5">
              <Target className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
              {language === 'ar' ? 'اختر مدة الختمة المستهدفة:' : 'Select Target Duration:'}
            </span>
            <span className="tabular-nums" style={{ color: 'var(--accent-primary)' }}>
              {formatDigits(state.targetDays)} {language === 'ar' ? 'يوماً' : 'days'}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { days: 7, ar: 'ختمة أسبوع (٧ أيام)' },
              { days: 15, ar: 'نصف شهر (١٥ يوماً)' },
              { days: 30, ar: 'ختمة شهر (٣٠ يوماً)' },
              { days: 60, ar: 'ختمة هادئة (٦٠ يوماً)' },
              { days: 90, ar: '٣ أشهر بالتدبر (٩٠ يوماً)' },
            ].map((p) => {
              const active = state.targetDays === p.days;
              return (
                <button
                  key={p.days}
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, targetDays: p.days }))}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  }}
                >
                  {p.ar}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 pt-1">
            <input
              type="range"
              min={3}
              max={180}
              value={state.targetDays}
              onChange={(e) => setState((prev) => ({ ...prev, targetDays: Number(e.target.value) }))}
              className="flex-1 accent-[var(--accent-primary)]"
              aria-label={language === 'ar' ? 'عدد الأيام' : 'Days'}
            />
            <span className="text-xs font-bold tabular-nums min-w-[68px] text-end" style={{ color: 'var(--text-secondary)' }}>
              {formatDigits(state.targetDays)} {language === 'ar' ? 'يوم' : 'd'}
            </span>
          </div>
        </div>

        {/* Metrics Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl p-3.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
            <div className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
              {language === 'ar' ? 'الورد اليومي' : 'Daily Target'}
            </div>
            <div className="text-lg sm:text-xl font-bold tabular-nums mt-0.5" style={{ color: 'var(--accent-primary)' }}>
              {formatDigits(pagesPerDay)} {language === 'ar' ? 'صفحة' : 'pages'}
            </div>
            <div className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
              {formatDigits(hizbPerDay)} {language === 'ar' ? 'حزب يومياً' : 'hizb/day'}
            </div>
          </div>

          <div className="rounded-2xl p-3.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
            <div className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
              {language === 'ar' ? 'بعد كل صلاة مكتوبة' : 'After Each Prayer'}
            </div>
            <div className="text-lg sm:text-xl font-bold tabular-nums mt-0.5" style={{ color: 'var(--accent-gold)' }}>
              {formatDigits(pagesPerPrayer)} {language === 'ar' ? 'صفحات' : 'pages'}
            </div>
            <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              {language === 'ar' ? 'مقسّمة على ٥ فروض' : 'Across 5 daily prayers'}
            </div>
          </div>

          <div className="rounded-2xl p-3.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
            <div className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
              {language === 'ar' ? 'نسبة الإنجاز' : 'Progress'}
            </div>
            <div className="text-lg sm:text-xl font-bold tabular-nums mt-0.5" style={{ color: 'var(--text-primary)' }}>
              {formatDigits(progressPct)}%
            </div>
            <div className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
              {formatDigits(state.completedJuz.length)} / {formatDigits(30)} {language === 'ar' ? 'أجزاء' : 'Juz'}
            </div>
          </div>

          <div className="rounded-2xl p-3.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
            <div className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
              {language === 'ar' ? 'المتبقي للختم' : 'Remaining'}
            </div>
            <div className="text-lg sm:text-xl font-bold tabular-nums mt-0.5" style={{ color: 'var(--text-primary)' }}>
              {formatDigits(remainingPages)} {language === 'ar' ? 'صفحة' : 'pages'}
            </div>
            <div className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
              {formatDigits(remainingJuz)} {language === 'ar' ? 'جزءاً' : 'Juz left'}
            </div>
          </div>
        </div>

        {/* Linear Progress Bar */}
        <div className="space-y-1.5">
          <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%`, backgroundColor: 'var(--accent-primary)' }}
            />
          </div>
          {progressPct === 100 && (
            <div
              className="rounded-2xl p-3.5 text-xs sm:text-sm font-bold flex items-center gap-2"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)', border: '1px solid var(--accent-gold)' }}
            >
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>
                {language === 'ar'
                  ? 'هنيئاً لك ختم القرآن الكريم كاملاً! تقبّل الله منك وجعل القرآن ربيع قلبك ونور صدرك.'
                  : 'Mabrook! You have completed all 30 Juz of the Holy Quran.'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 30 Juz Interactive Grid */}
      <div
        className="rounded-3xl p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-base sm:text-lg flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <CalendarCheck2 className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <span>{language === 'ar' ? 'سجل الأجزاء الثلاثين (اضغط للتعليم)' : '30-Juz Completion Tracker'}</span>
          </h3>
          <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {formatDigits(state.completedJuz.length)} / {formatDigits(30)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {JUZ_LIST.map((juz) => {
            const done = state.completedJuz.includes(juz.num);
            return (
              <button
                key={juz.num}
                type="button"
                onClick={() => toggleJuz(juz.num)}
                className="min-h-[60px] p-3 rounded-2xl text-start flex items-center justify-between gap-2.5 transition-all cursor-pointer"
                style={{
                  backgroundColor: done ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                  border: `1.5px solid ${done ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                }}
              >
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                    {juz.nameAr}
                  </div>
                  <div className="text-[11px] truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {juz.rangeAr}
                  </div>
                </div>
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold"
                  style={{
                    backgroundColor: done ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: done ? 'var(--accent-contrast)' : 'var(--text-muted)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {done ? <Check className="w-4 h-4" /> : formatDigits(juz.num)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
 * 2) FiqhEncyclopediaView — موسوعة الفقه الميسر والعبادات
 * ============================================================================ */

type FiqhCategoryId = 'all' | 'taharah' | 'salah' | 'zakah' | 'siyam' | 'hajj' | 'muamalat';

interface FiqhTopicEntry {
  id: string;
  category: Exclude<FiqhCategoryId, 'all'>;
  titleAr: string;
  rulingBadgeAr: string;
  summaryAr: string;
  evidenceAr: string;
  stepsAr: string[];
  mistakesAr: string;
  madhabNoteAr: string;
}

const FIQH_TOPICS: FiqhTopicEntry[] = [
  {
    id: 'fq-wudu',
    category: 'taharah',
    titleAr: 'فرائض الوضوء وسننه ونواقضه',
    rulingBadgeAr: 'شرط صحة الصلاة',
    summaryAr: 'الوضوء طهارة مائية تشمل أربعة فروض مجمع عليها في القرآن الكريم مع سنن نبوية مؤكدة تزيد الأجر وتكفّر الخطايا.',
    evidenceAr: 'قوله تعالى: ﴿يَا أَيُّهَا الَّذِينَ آمَنُوا إِذَا قُمْتُمْ إِلَى الصَّلَاةِ فَاغْسِلُوا وُجُوهَكُمْ وَأَيْدِيَكُمْ إِلَى الْمَرَافِقِ وَامْسَحُوا بِرُءُوسِكُمْ وَأَرْجُلَكُمْ إِلَى الْكَعْبَيْنِ﴾ [المائدة: ٦].',
    stepsAr: [
      'النية بالقلب، ثم التسمية، وغسل الكفين ثلاثاً.',
      'المضمضة والاستنشاق ثلاثاً، ثم غسل الوجه كاملاً من منابت الشعر إلى الذقن.',
      'غسل اليدين مع المرفقين، ثم مسح الرأس كله مع الأذنين.',
      'غسل الرجلين مع الكعبين مع تخليل الأصابع.',
    ],
    mistakesAr: 'الإسراف في الماء، أو ترك الأعقاب والكعبين دون وصول الماء إليهما، أو التلفظ الجهر بالنية.',
    madhabNoteAr: 'في المذهب المالكي يُعدّ الدلك والفور (الموالاة) ومسح جميع الرأس من فرائض الوضوء المؤكدة.',
  },
  {
    id: 'fq-tayammum',
    category: 'taharah',
    titleAr: 'أحكام التيمم عند فقد الماء أو العجز عن استعماله',
    rulingBadgeAr: 'رخصة شرعية',
    summaryAr: 'التيمم بدل شرعي للوضوء أو الغسل بالصعيد الطاهر لمن لم يجد الماء أو خاف على نفسه المرض أو زيادته.',
    evidenceAr: 'قوله تعالى: ﴿فَلَمْ تَجِدُوا مَاءً فَتَيَمَّمُوا صَعِيدًا طَيِّبًا فَامْسَحُوا بِوُجُوهِكُمْ وَأَيْدِيكُمْ مِنْهُ﴾ [النساء: ٤٣].',
    stepsAr: [
      'النية بالقلب لاستباحة الصلاة ثم التسمية.',
      'ضرب التراب أو الحجر الطاهر بالكفين ضربة واحدة خفيفة.',
      'مسح الوجه ثم مسح ظاهر الكفين.',
    ],
    mistakesAr: 'التيمم مع القدرة على إحضار الماء دون عذر، أو استخدام طلاء وأسطح مدهونة لا صلة لها بالصعيد الطاهر.',
    madhabNoteAr: 'يرى المالكية أن التيمم يُصلّى به فرض واحد فقط وتُستباح به النوافل، وينتقض بوجود الماء قبل الدخول في الصلاة.',
  },
  {
    id: 'fq-sujud-sahw',
    category: 'salah',
    titleAr: 'أحكام سجود السهو (القبلي والبعدي)',
    rulingBadgeAr: 'جبر خلل الصلاة',
    summaryAr: 'سجدتان يسجدهما المصلي لجبر نقصٍ أو زيادةٍ أو شكٍ وقع سهواً أثناء الصلاة دون تعمد.',
    evidenceAr: 'حديث أبي سعيد الخدري رضي الله عنه: «إِذَا شَكَّ أَحَدُكُمْ فِي صَلَاتِهِ، فَلَمْ يَدْرِ كَمْ صَلَّى ثَلَاثًا أَمْ أَرْبَعًا، فَلْيَطْرَحِ الشَّكَّ وَلْيَبْنِ عَلَى مَا اسْتَيْقَنَ، ثُمَّ يَسْجُدُ سَجْدَتَيْنِ قَبْلَ أَنْ يُسَلِّمَ» (رواه مسلم).',
    stepsAr: [
      'إذا كان السهو عن نقص في السنن المؤكدة (مثل ترك التشهد الأول أو الجهر في محل السر): يسجد سجدتين قبل السلام (القبلي).',
      'إذا كان السهو عن زيادة (مثل ركعة زائدة أو سلام قبل التمام ثم تذكر فوراً): يسجد سجدتين بعد السلام (البعدي).',
      'إذا اجتمع النقص والزيادة غلّب النقص وسجد قبل السلام على المشهور عند المالكية.',
    ],
    mistakesAr: 'إعادة الصلاة من بدايتها عند كل سهو يسير، أو سجود السهو عند ترك ركنٍ كالركوع دون الإتيان به.',
    madhabNoteAr: 'المذهب المالكي يمتاز بتفصيل دقيق بين القبلي للنقصان والبعدي للزيادة رعايةً لعمل أهل المدينة.',
  },
  {
    id: 'fq-musafir',
    category: 'salah',
    titleAr: 'صلاة المسافر: القصر والجمع',
    rulingBadgeAr: 'رخصة السفر',
    summaryAr: 'يُشرع للمسافر سفر طاعة أو مباحاً مسافة تتجاوز نحو ٨٠ كم قصرُ الصلاة الرباعية إلى ركعتين والجمع بين الظهر والعصر أو المغرب والعشاء عند الحاجة.',
    evidenceAr: 'قوله تعالى: ﴿وَإِذَا ضَرَبْتُمْ فِي الْأَرْضِ فَلَيْسَ عَلَيْكُمْ جُنَاحٌ أَنْ تَقْصُرُوا مِنَ الصَّلَاةِ﴾ [النساء: ١٠١].',
    stepsAr: [
      'الرباعية (الظهر، العصر، العشاء) تُصلى ركعتين قصراً.',
      'أما الفجر والمغرب فلا قصر فيهما.',
      'إذا أتم المسافر خلف إمام مقيم وجب عليه الإتمام تبعاً لإمامه.',
    ],
    mistakesAr: 'ترك القصر ظناً أن الإتمام أفضل في السفر، أو القصر داخل حدود البلد قبل مغادرة البنيان.',
    madhabNoteAr: 'مسافة القصر عند المالكية والشافعية والحنابلة أربعة بُرد وتُقدّر بنحو ٨١ إلى ٨٣ كيلومتراً.',
  },
  {
    id: 'fq-zakah',
    category: 'zakah',
    titleAr: 'شروط وجوب الزكاة ونصاب النقود والذهب',
    rulingBadgeAr: 'ركن إسلامي',
    summaryAr: 'تجب الزكاة في المال إذا بلغ النصاب الشرعي (ما يعادل ٨٥ غراماً من الذهب الخالص) وحال عليه الحول الهجري الكامل بنسبة ٢.٥٪ (ربع العشر).',
    evidenceAr: 'قوله تعالى: ﴿خُذْ مِنْ أَمْوَالِهِمْ صَدَقَةً تُطَهِّرُهُمْ وَتُزَكِّيهِم بِهَا﴾ [التوبة: ١٠٣].',
    stepsAr: [
      'تحديد يوم حولان الحول السنوي بالهجري لحصر مدخراتك وعروض التجارة.',
      'إخراج ربع العشر (قسمة إجمالي المال الزكوي على ٤٠).',
      'دفعها في مصارفها الثمانية (الفقراء، المساكين، الغارمين...).',
    ],
    mistakesAr: 'حساب الزكاة على الراتب الشهري الذي يُنفق ولا يدخر دون بلوغ النصاب والحول، أو حساب الحول بالميلادي دون تعديل النسبة.',
    madhabNoteAr: 'في الفقه المالكي يُعتبر مال القراض والتجارة مزكىً بحول أصله وتقوّم عروض التجارة وقت وجوب الزكاة.',
  },
  {
    id: 'fq-fasting',
    category: 'siyam',
    titleAr: 'مبطلات الصيام وما لا يفطر الصائم',
    rulingBadgeAr: 'فقه الصيام',
    summaryAr: 'أباح الشرع للصائم ما يعينه على إتمام صومه دون مشقة وبيّن المفطرات الحقيقية القائمة على الأكل والشرب وما في معناهما.',
    evidenceAr: 'قوله صلى الله عليه وسلم: «مَنْ نَسِيَ وَهُوَ صَائِمٌ فَأَكَلَ أَوْ شَرِبَ، فَلْيُتِمَّ صَوْمَهُ، فَإِنَّمَا أَطْعَمَهُ اللَّهُ وَسَقَاهُ» (متفق عليه).',
    stepsAr: [
      'الأكل والشرب عمداً والحقن المغذية تفطر.',
      'لا يُفطر: الأكل ناسياً، قطرة العين والأذن، معجون الأسنان دون بلع، وبخاخ الربو للضرورة عند جمع من المعاصرين.',
      'تبييت نية صيام الفريضة قبل طلوع الفجر.',
    ],
    mistakesAr: 'الوسوسة من بلع الريق الطبيعي أو التظنّن بفساد الصوم بسبب الحلم أو الفحص المخبري اليسير للدم.',
    madhabNoteAr: 'تُجزئ النية الواحدة في أول رمضان لصيام الشهر كله عند المالكية ما لم ينقطع التتابع بعذر كسفر أو مرض.',
  },
  {
    id: 'fq-umrah',
    category: 'hajj',
    titleAr: 'أركان العمرة وواجباتها خطوة بخطوة',
    rulingBadgeAr: 'فقه المناسك',
    summaryAr: 'العمرة عبادة ميسورة تتألف من أربعة أعمال رئيسية تبتدئ من الميقات وتنتهي بالتحلل في مكة المكرمة.',
    evidenceAr: 'قوله صلى الله عليه وسلم: «الْعُمْرَةُ إِلَى الْعُمْرَةِ كَفَّارَةٌ لِمَا بَيْنَهُمَا» (متفق عليه).',
    stepsAr: [
      'الإحرام من الميقات والغسل والتطيّب في البدن قبل عقد النية والتلبية.',
      'الطواف حول الكعبة المشرفة سبعة أشواط ابتداءً وانتهاءً بالحجر الأسود، ثم صلاة ركعتين خلف المقام.',
      'السعي بين الصفا والمروة سبعة أشواط (يُبدأ بالصفا ويُختم بالمروة).',
      'الحلق أو التقصير للرجال وتقصير قدر أنملة من أطراف الشعر للنساء.',
    ],
    mistakesAr: 'تخطي الميقات دون إحرام لأهل العمرة، أو احتساب الذهاب والعودة بين الصفا والمروة شوطاً واحداً (بل الذهاب شوط والعودة شوط).',
    madhabNoteAr: 'الموالاة بين أشواط الطواف واجبة عند المالكية إلا لعذر شديد كإقامة الصلاة المكتوبة.',
  },
  {
    id: 'fq-muamalat',
    category: 'muamalat',
    titleAr: 'ضوابط البيع والشراء الحلال والغرر',
    rulingBadgeAr: 'فقه المعاملات',
    summaryAr: 'الأصل في المعاملات المالية الإباحة ما لم تشتمل على رباً أو غررٍ فاحش أو غشٍ أو بيع ما لا يملكه البائع.',
    evidenceAr: 'قوله تعالى: ﴿وَأَحَلَّ اللَّهُ الْبَيْعَ وَحَرَّمَ الرِّبَا﴾ [البقرة: ٢٧٥]، وحديث «مَنْ غَشَّنَا فَلَيْسَ مِنَّا» (رواه مسلم).',
    stepsAr: [
      'التراضي الصريح ووضوح الثمن والسلعة وأجل التسليم.',
      'بيان العيوب الخفية في المبيع بكل أمانة قبل إتمام العقد.',
      'توثيق الديون والآجال بالكتابة كما أرشد القرآن الكريم في آية المداينة.',
    ],
    mistakesAr: 'التساهل في بيع السلع المعيبة دون تنبيه، أو التعامل بالفوائد الربوية والبيوع الصورية.',
    madhabNoteAr: 'أولى الإمام مالك عناية خاصة بسد ذرائع الربا وحماية المستهلك من الجهالة والتدليس.',
  },
];

export const FiqhEncyclopediaView: React.FC<{ language: Language }> = ({ language }) => {
  const [cat, setCat] = useState<FiqhCategoryId>('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string>(FIQH_TOPICS[0].id);

  const cats: { id: FiqhCategoryId; ar: string; en: string }[] = [
    { id: 'all', ar: 'جميع الأبواب', en: 'All Chapters' },
    { id: 'taharah', ar: 'الطهارة والوضوء', en: 'Purification' },
    { id: 'salah', ar: 'الصلاة وأحكامها', en: 'Prayer' },
    { id: 'zakah', ar: 'الزكاة', en: 'Zakah' },
    { id: 'siyam', ar: 'الصيام', en: 'Fasting' },
    { id: 'hajj', ar: 'الحج والعمرة', en: 'Hajj & Umrah' },
    { id: 'muamalat', ar: 'المعاملات', en: 'Transactions' },
  ];

  const filtered = useMemo(() => {
    const q = stripTashkeel(query.trim());
    return FIQH_TOPICS.filter((item) => {
      if (cat !== 'all' && item.category !== cat) return false;
      if (!q) return true;
      return stripTashkeel(
        `${item.titleAr} ${item.summaryAr} ${item.evidenceAr} ${item.stepsAr.join(' ')} ${item.madhabNoteAr}`
      ).includes(q);
    });
  }, [cat, query]);

  return (
    <section className="space-y-5">
      <div
        className="rounded-3xl p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex items-start gap-3">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
          >
            <Gavel className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-arabic-serif text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {language === 'ar'
                ? 'موسوعة الفقه الميسر وأحكام العبادات'
                : language === 'fr'
                  ? 'Encyclopédie du Fiqh Simplifié'
                  : 'Simplified Fiqh & Worship Encyclopedia'}
            </h2>
            <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {language === 'ar'
                ? 'دليل منهجي موثق بالكتاب والسنة مع التنبيه على الأخطاء الشائعة وفقه المذهب المالكي'
                : 'Structured rulings with Quranic & Sunnah evidence and practical steps'}
            </p>
          </div>
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={language === 'ar' ? 'ابحث في مسائل الوضوء، السهو، الزكاة، الصيام...' : 'Search Fiqh rulings...'}
            className="w-full min-h-[44px] ps-10 pe-4 rounded-xl text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {cats.map((c) => {
            const active = cat === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCat(c.id)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                }}
              >
                {language === 'ar' ? c.ar : c.en}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((item) => {
          const open = expandedId === item.id;
          return (
            <article
              key={item.id}
              className="rounded-2xl overflow-hidden transition-all"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: `1.5px solid ${open ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <button
                type="button"
                onClick={() => setExpandedId(open ? '' : item.id)}
                className="w-full min-h-[64px] p-4 sm:p-5 text-start flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                      {item.rulingBadgeAr}
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>·</span>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {cats.find((c) => c.id === item.category)?.ar}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                    {item.titleAr}
                  </h3>
                </div>
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                >
                  {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </span>
              </button>

              {open && (
                <div
                  className="px-4 sm:px-5 pb-5 pt-3 space-y-3.5 text-xs sm:text-sm leading-relaxed border-t"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                >
                  <p style={{ color: 'var(--text-primary)' }}>{item.summaryAr}</p>

                  <div
                    className="rounded-xl p-3.5 font-arabic-serif"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--text-primary)' }}
                  >
                    <strong className="block text-xs mb-1" style={{ color: 'var(--accent-primary)' }}>
                      الدليل الشرعي:
                    </strong>
                    {item.evidenceAr}
                  </div>

                  <div className="space-y-1.5">
                    <strong className="block text-xs" style={{ color: 'var(--text-primary)' }}>
                      الخطوات والأحكام العملية:
                    </strong>
                    <ul className="space-y-1.5">
                      {item.stepsAr.map((st, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span
                            className="w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums"
                            style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--accent-primary)' }}
                          >
                            {formatDigits(idx + 1)}
                          </span>
                          <span>{st}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    <div
                      className="rounded-xl p-3"
                      style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                    >
                      <strong className="flex items-center gap-1.5 text-xs text-rose-600 mb-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>أخطاء شائعة ينبغي تجنبها:</span>
                      </strong>
                      <span>{item.mistakesAr}</span>
                    </div>
                    <div
                      className="rounded-xl p-3"
                      style={{ backgroundColor: 'var(--gold-soft)', border: '1px solid var(--accent-gold)' }}
                    >
                      <strong className="flex items-center gap-1.5 text-xs mb-1" style={{ color: 'var(--accent-gold)' }}>
                        <Scale className="w-3.5 h-3.5" />
                        <span>ملاحظة فقهية (المذهب المالكي):</span>
                      </strong>
                      <span style={{ color: 'var(--text-primary)' }}>{item.madhabNoteAr}</span>
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};

/* ============================================================================
 * 3) FirstAidGuideView — دليل الإسعافات الأولية والعناية الصحية
 * ============================================================================ */

const FIRST_AID_KIT_KEY = 'maalem_first_aid_kit_v1';

interface FirstAidCase {
  id: string;
  cat: 'breathing' | 'burns' | 'bleeding' | 'fainting' | 'fractures' | 'bites';
  titleAr: string;
  urgencyAr: string;
  doStepsAr: string[];
  avoidAr: string[];
  callEmergencyWhenAr: string;
}

const FIRST_AID_CASES: FirstAidCase[] = [
  {
    id: 'fa-choking',
    cat: 'breathing',
    titleAr: 'الغصّة وانسداد مجرى التنفس (مناورة هيمليك)',
    urgencyAr: 'حالة عاجلة جداً',
    doStepsAr: [
      'شجّع المصاب على السعال القوي إذا كان قادراً على التنفس والكلام.',
      'إذا عجز عن التنفس: وجّه ٥ ضربات حازمة بكعب اليد بين لوحي الكتف مع إمالة الصدر للأمام.',
      'إذا لم يخرج الجسم الغريب: قف خلفه واضغط ٥ ضغطات بطنية فوق السرة مباشرة باتجاه الداخل والأعلى (مناورة هيمليك).',
      'للرضيع أقل من سنة: وجه ٥ ضربات على الظهر وهو منبطح على ساعدك برأس مائل للأسفل، ثم ٥ ضغطات إصبعين في منتصف الصدر.',
    ],
    avoidAr: [
      'تجنّب إدخال الأصابع عشوائياً في الحلق إذا لم ترَ الجسم بوضوح حتى لا تدفعه للداخل.',
      'لا تعطِ المصاب ماءً أو خبزاً لابتلاع الغصة.',
    ],
    callEmergencyWhenAr: 'اتصل فوراً بـ ١٤ عند فقدان الوعي أو ازرقاق الشفتين وابدأ الإنعاش القلبي الرئوي.',
  },
  {
    id: 'fa-burns',
    cat: 'burns',
    titleAr: 'إسعاف الحروق المنزلية والكيميائية',
    urgencyAr: 'عناية فورية',
    doStepsAr: [
      'أبعد المصاب عن مصدر الحرارة فوراً وانزع الخواتم والساعات بلطف قبل التورم.',
      'برّد موضع الحرق بماء بارد جارٍ (ليس مثلجاً) لمدة ١٥ إلى ٢٠ دقيقة متواصلة.',
      'غطِّ الحرق بضمادة معقمة غير لاصقة أو غلاف نظيف فضفاض.',
    ],
    avoidAr: [
      'لا تضع معجون الأسنان، القهوة، الزبدة، الزيت، أو الثلج مباشرة على الحرق أبداً.',
      'لا تفقأ الفقاعات الجلدية المتكوّنة لأنها تحمي الجلد من العدوى.',
      'لا تنزع الملابس الملتصقة بالجلد المحترق.',
    ],
    callEmergencyWhenAr: 'اتصل بالإسعاف إذا شمل الحرق الوجه أو اليدين أو المفاصل أو كان أكبر من حجم كف اليد.',
  },
  {
    id: 'fa-bleeding',
    cat: 'bleeding',
    titleAr: 'إيقاف النزيف الخارجي والرعاف (نزيف الأنف)',
    urgencyAr: 'عناية فورية',
    doStepsAr: [
      'للجروح: اضغط مباشرة وبثبات بقطعة شاش نظيفة لمدة ١٠ دقائق متواصلة، ولا ترفع الشاش قبل التوقف.',
      'ارفع الطرف المصاب فوق مستوى القلب إن لم يكن هناك اشتباه بكسر.',
      'للرعاف: أجلس المصاب وأمل رأسه قليلاً للأمام، واضغط على الجزء اللين من الأنف لمدة ١٠ دقائق مع التنفس من الفم.',
    ],
    avoidAr: [
      'في الرعاف، لا تُرجِع الرأس للخلف أبداً حتى لا يتسرب الدم إلى الحلق أو القصبة الهوائية.',
      'لا تضع البن أو التراب أو القطن السائب داخل الجرح.',
    ],
    callEmergencyWhenAr: 'إذا استمر النزيف أكثر من ١٥ دقيقة رغم الضغط أو ظهر شحوب ودوخة شديدة.',
  },
  {
    id: 'fa-fainting',
    cat: 'fainting',
    titleAr: 'الإغماء وضربة الشمس وهبوط السكر',
    urgencyAr: 'مراقبة دقيقة',
    doStepsAr: [
      'انقل المصاب لمكان ظليل وجيد التهوية وفك الملابس الضيقة حول الرقبة.',
      'إذا كان يتنفس بانتظام: مدّده على ظهره وارفع ساقيه نحو ٣٠ سم، أو ضعه في وضعية الإفاقة الجانبية.',
      'إذا أفاق وتأكدت أنه مريض سكر وواعٍ: أعطه رشفة عصير محلى أو ماء بسكر.',
    ],
    avoidAr: [
      'لا تسقِ الشخص فاقد الوعي أي سوائل أو طعام عن طريق الفم نهائياً.',
      'لا تصفعه على وجهه ولا تُجلسه فجأة بمجرد فتح عينيه.',
    ],
    callEmergencyWhenAr: 'إذا لم يستعد وعيه خلال دقيقة واحدة، أو رافق الإغماء ألم صدر أو تشنج.',
  },
  {
    id: 'fa-fractures',
    cat: 'fractures',
    titleAr: 'الكسور والالتواء وإصابات العمود الفقري',
    urgencyAr: 'تثبيت وحذر',
    doStepsAr: [
      'ثبّت الطرف المصاب في وضعه الحالي بجبيرة بسيطة مبطنة دون محاولة تقويم العظم.',
      'ضع كمادة باردة ملفوفة بقماش لتخفيف التورم في حالات الالتواء.',
    ],
    avoidAr: [
      'لا تحرك المصاب نهائياً في حوادث السقوط والمرور إذا اشتبهت بإصابة الرقبة أو الظهر.',
      'لا تقم بالتدليك الشعبي أو شد المفصل المصاب قبل التصوير الطبي.',
    ],
    callEmergencyWhenAr: 'عند تشوه ظاهر في العظم أو شلل أو تنميل في الأطراف أو اشتباه إصابة الرأس والظهر.',
  },
  {
    id: 'fa-bites',
    cat: 'bites',
    titleAr: 'التسمم الدوائي ولدغات العقارب والأفاعي',
    urgencyAr: 'طوارئ طبية',
    doStepsAr: [
      'هدّئ المصاب وثبّت الطرف الملدوغ على مستوى القلب أو أدنى قليلاً لتقليل انتشار السم.',
      'انزع الخواتم والأساور واغسل الموضع بلطف بالماء والصابون.',
      'في التسمم الدوائي أو الكيميائي، احتفظ بعلبة المادة لإبلاغ الطبيب باسمها الدقيق.',
    ],
    avoidAr: [
      'لا تجرح مكان اللدغة بالسكين ولا تحاول مص السم بالفم ولا تربط عاصبة ضيقة تحبس الدم.',
      'لا تجبر المتسمم بمواد كيميائية أو منظفات على التقيؤ أبداً.',
    ],
    callEmergencyWhenAr: 'اتصل فوراً بالإسعاف (١٤ أو ١١٥) وتوجه لأقرب مصلحة استعجالات لتلقي المصل المضاد.',
  },
];

const FIRST_AID_KIT_ITEMS = [
  'شاش طبي معقم وضمادات لاصقة بمقاسات متعددة',
  'محلول مطهر للجروح (بيتادين أو كلورهيكسيدين) ومحلول ملحي فيزيولوجي',
  'مقص طبي وملقط نظيف وقفازات فحص طبية',
  'ميزان حرارة رقمي ورباط ضاغط مرن للالتواءات',
  'مرهم مهدئ للحروق البسيطة وكيس تبريد فوري',
  'مسكن وخافض حرارة مناسب مع مراعاة تاريخ الصلاحية',
];

export const FirstAidGuideView: React.FC<{ language: Language }> = ({ language }) => {
  const [cat, setCat] = useState<'all' | FirstAidCase['cat']>('all');
  const [query, setQuery] = useState('');
  const [checkedKit, setCheckedKit] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(FIRST_AID_KIT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(FIRST_AID_KIT_KEY, JSON.stringify(checkedKit));
    } catch {
      // ignore
    }
  }, [checkedKit]);

  const toggleKitItem = (label: string) => {
    setCheckedKit((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const filtered = useMemo(() => {
    const q = stripTashkeel(query.trim());
    return FIRST_AID_CASES.filter((item) => {
      if (cat !== 'all' && item.cat !== cat) return false;
      if (!q) return true;
      return stripTashkeel(
        `${item.titleAr} ${item.doStepsAr.join(' ')} ${item.avoidAr.join(' ')} ${item.callEmergencyWhenAr}`
      ).includes(q);
    });
  }, [cat, query]);

  return (
    <section className="space-y-5">
      {/* Header & Algeria Emergency Strip */}
      <div
        className="rounded-3xl p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 bg-rose-600/15 text-rose-600">
            <ShieldPlus className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-arabic-serif text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {language === 'ar'
                ? 'دليل الإسعافات الأولية والطوارئ الطبية'
                : language === 'fr'
                  ? 'Guide des Premiers Secours & Urgences'
                  : 'First Aid & Emergency Guide'}
            </h2>
            <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {language === 'ar'
                ? 'إرشادات إنقاذ عملية واضحة لما يجب فعله وتجنبه ريثما تصل فرق الإسعاف'
                : 'Actionable rescue protocols and essential emergency hotlines'}
            </p>
          </div>
        </div>

        <div
          className="rounded-2xl p-3.5 text-xs leading-relaxed flex items-start gap-2.5"
          style={{
            backgroundColor: 'var(--gold-soft)',
            border: '1px solid var(--accent-gold)',
            color: 'var(--text-primary)',
          }}
        >
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-gold)' }} />
          <span>
            {language === 'ar'
              ? 'تنبيه مهم: هذا الدليل للتثقيف الإسعافي الأولي ولا يغني عن الاتصال الفوري بالطوارئ أو استشارة الطبيب في الحالات الحرجة.'
              : 'Disclaimer: First-aid educational guidance only; always call professional emergency services in critical cases.'}
          </span>
        </div>

        {/* Emergency Numbers Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { num: '14', labelAr: 'الحماية المدنية (الإسعاف)', icon: Ambulance },
            { num: '115', labelAr: 'الاستعجالات الطبية SAMU', icon: HeartPulse },
            { num: '17', labelAr: 'الأمن الوطني والشرطة', icon: Siren },
            { num: '1055', labelAr: 'الدرك الوطني والطرقات', icon: Phone },
          ].map((e) => {
            const IconComp = e.icon;
            return (
              <a
                key={e.num}
                href={`tel:${e.num}`}
                className="min-h-[58px] p-3 rounded-2xl flex items-center justify-between gap-2 transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <div className="min-w-0">
                  <div className="text-base font-bold tabular-nums text-rose-600" dir="ltr">
                    {e.num}
                  </div>
                  <div className="text-[11px] font-semibold truncate" style={{ color: 'var(--text-secondary)' }}>
                    {e.labelAr}
                  </div>
                </div>
                <IconComp className="w-5 h-5 text-rose-600 shrink-0" />
              </a>
            );
          })}
        </div>

        {/* Filter & Search */}
        <div className="space-y-3">
          <div className="relative">
            <Search
              className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={language === 'ar' ? 'ابحث عن إسعاف الحروق، الغصة، النزيف، الكسور...' : 'Search emergency protocol...'}
              className="w-full min-h-[44px] ps-10 pe-4 rounded-xl text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(
              [
                { id: 'all', ar: 'جميع الحالات' },
                { id: 'breathing', ar: 'الاختناق والغصّة' },
                { id: 'burns', ar: 'الحروق' },
                { id: 'bleeding', ar: 'النزيف والجروح' },
                { id: 'fainting', ar: 'الإغماء وضربة الشمس' },
                { id: 'fractures', ar: 'الكسور' },
                { id: 'bites', ar: 'اللدغات والتسمم' },
              ] as const
            ).map((t) => {
              const active = cat === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCat(t.id)}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                  style={{
                    backgroundColor: active ? '#dc2626' : 'var(--bg-surface-alt)',
                    color: active ? '#FFFFFF' : 'var(--text-primary)',
                    border: `1px solid ${active ? '#dc2626' : 'var(--border-subtle)'}`,
                  }}
                >
                  {t.ar}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Case Protocol Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="rounded-3xl p-5 space-y-3.5 flex flex-col justify-between"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                  {item.titleAr}
                </h3>
                <span className="text-[11px] font-bold text-rose-600 shrink-0">{item.urgencyAr}</span>
              </div>

              <div className="space-y-1.5 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                <strong className="flex items-center gap-1.5 text-xs text-emerald-700">
                  <ShieldCheck className="w-4 h-4" />
                  <span>ما يجب فعله فوراً:</span>
                </strong>
                <ul className="space-y-1.5">
                  {item.doStepsAr.map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-emerald-600/15 text-emerald-700 text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                        {formatDigits(i + 1)}
                      </span>
                      <span style={{ color: 'var(--text-primary)' }}>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className="rounded-2xl p-3 space-y-1 text-xs"
                style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
              >
                <strong className="flex items-center gap-1.5 text-rose-600">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>محظورات ينبغي تجنبها:</span>
                </strong>
                <ul className="space-y-1 list-disc ps-4" style={{ color: 'var(--text-secondary)' }}>
                  {item.avoidAr.map((av, idx) => (
                    <li key={idx}>{av}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-2 border-t text-xs font-semibold text-rose-600 flex items-start gap-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
              <Phone className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{item.callEmergencyWhenAr}</span>
            </div>
          </article>
        ))}
      </div>

      {/* First Aid Kit Preparedness Checklist */}
      <div
        className="rounded-3xl p-5 sm:p-6 space-y-3"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-bold text-base flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Thermometer className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <span>{language === 'ar' ? 'فحص جاهزية حقيبة الإسعافات المنزلية والسيارة' : 'Home & Car First-Aid Kit Checklist'}</span>
          </h3>
          <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
            {formatDigits(checkedKit.length)} / {formatDigits(FIRST_AID_KIT_ITEMS.length)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {FIRST_AID_KIT_ITEMS.map((item) => {
            const done = checkedKit.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleKitItem(item)}
                className="min-h-[48px] p-3 rounded-2xl text-start text-xs font-semibold flex items-center gap-2.5 cursor-pointer transition-colors"
                style={{
                  backgroundColor: done ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: `1px solid ${done ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                }}
              >
                <span
                  className="w-5 h-5 rounded-md flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: done ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: done ? 'var(--accent-contrast)' : 'var(--text-muted)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {done && <Check className="w-3.5 h-3.5" />}
                </span>
                <span>{item}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
