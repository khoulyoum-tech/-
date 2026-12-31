import React, { useEffect, useState } from 'react';
import {
  Backpack,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Compass,
  Footprints,
  MapPin,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { playTasbeehTap } from '../utils/sound';

interface HajjUmrahGuideViewProps {
  language: Language;
}

type GuideTab = 'umrah' | 'counter' | 'hajj' | 'mawaqit_bag';

const UMRAH_STEPS = [
  {
    step: 1,
    title: 'الإحرام من الميقات والنية',
    summary: 'الاغتسال والتطيب في البدن قبل الإحرام، ولبس إزار ورداء أبيضين للرجل، والمرأة تلبس ما شاءت من غير تبرج ولا نقاب ولا قفازين.',
    dhikr: 'لَبَّيْكَ اللَّهُمَّ عُمْرَةً — لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الحَمْدَ وَالنِّعْمَةَ لَكَ وَالمُلْكَ، لا شَرِيكَ لَكَ.',
    note: 'تُستحب التلبية جهراً للرجال وسراً للنساء حتى استلام الحجر الأسود للشروع في الطواف.',
  },
  {
    step: 2,
    title: 'الطواف بالبيت الحرام (٧ أشواط)',
    summary: 'يبدأ من الحجر الأسود ويجعل الكعبة عن يساره، ويضطبع الرجل في الطواف كله ويرمل في الأشواط الثلاثة الأولى.',
    dhikr: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ (بين الركن اليماني والحجر الأسود).',
    note: 'لا يشترط لكل شوط دعاء مخصص؛ يدعو المسلم بما يفتح الله عليه مع استحضار الخشوع.',
  },
  {
    step: 3,
    title: 'صلاة ركعتين خلف مقام إبراهيم',
    summary: 'بعد إتمام الأشواط السبعة يغطي الرجل كتفه الأيمن ويصلي ركعتين خلف المقام أو في أي موضع بالمسجد الحرام.',
    dhikr: 'يُقرأ في الأولى بسورة الكافرون وفي الثانية بسورة الإخلاص بعد الفاتحة، ثم يشرب من ماء زمزم ويدعو.',
    note: '«وَاتَّخِذُوا مِن مَّقَامِ إِبْرَاهِيمَ مُصَلًّى».',
  },
  {
    step: 4,
    title: 'السعي بين الصفا والمروة (٧ أشواط)',
    summary: 'يتجه إلى الصفا فيقرأ آية الصفا والمروة، ويستقبل القبلة ويكبّر ويدعو ثلاثاً، ثم يسعى إلى المروة ذهاباً (شوط) ومنها للصفا (شوط) حتى يتم ٧ أشواط.',
    dhikr: 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير، لا إله إلا الله وحده أنجز وعده ونصر عبده وهزم الأحزاب وحده.',
    note: 'يُسنّ للرجل الهرولة بين العلمين الأخضرين في كل شوط.',
  },
  {
    step: 5,
    title: 'الحلق أو التقصير والتحلل',
    summary: 'يحلق الرجل رأسه أو يقصّر من جميع شعره (والحلق أفضل)، وتقصّر المرأة قدر أنملة من أطراف شعرها، وبذلك تتم العمرة ويحل من إحرامه.',
    dhikr: 'الحمد لله الذي بنعمته تتم الصالحات، اللهم تقبل منا واعفُ عنا.',
    note: 'يُمنع الأخذ من الشعر قبل إتمام السعي كاملاً.',
  },
];

const TAWAF_LAPS_DUA = [
  'الشوط ١: بسم الله والله أكبر، اللهم إيماناً بك وتصديقاً بكتابك ووفاءً بعهدك واتباعاً لسنة نبيك ﷺ.',
  'الشوط ٢: اللهم إن البيت بيتك والحرم حرمك والأمن أمنك، وهذا مقام العائذ بك من النار.',
  'الشوط ٣: اللهم إني أسألك العفو والعافية والمعافاة الدائمة في الديني والدنيا والآخرة.',
  'الشوط ٤: ربِّ اغفر لي ولوالديّ وللمؤمنين والمؤمنات يوم يقوم الحساب، واجعل عملي خالصاً لوجهك.',
  'الشوط ٥: اللهم أظلنا تحت عرشك يوم لا ظل إلا ظلك، واسقنا من حوض نبيك شربة لا نظمأ بعدها أبداً.',
  'الشوط ٦: اللهم يسر أمورنا واشرح صدورنا وأصلح ذرياتنا واختم بالصالحات أعمالنا.',
  'الشوط ٧: رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ.',
];

const SAI_LAPS_DUA = [
  'الشوط ١ (الصفا ← المروة): إِنَّ الصَّفَا وَالمَرْوَةَ مِن شَعَائِرِ اللَّهِ، أبدأ بما بدأ الله به.',
  'الشوط ٢ (المروة ← الصفا): رب اغفر وارحم وتجاوز عما تعلم إنك أنت الأعز الأكرم.',
  'الشوط ٣ (الصفا ← المروة): اللهم اهدنا فيمن هديت وعافنا فيمن عافيت وتولنا فيمن توليت.',
  'الشوط ٤ (المروة ← الصفا): لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.',
  'الشوط ٥ (الصفا ← المروة): اللهم أصلح لي ديني الذي هو عصمة أمري وأصلح لي دنياي وآخرتي.',
  'الشوط ٦ (المروة ← الصفا): يا حي يا قيوم برحمتك أستغيث أصلح لي شأني كله ولا تكلني إلى نفسي طرفة عين.',
  'الشوط ٧ (الصفا ← المروة): اللهم تقبل سعينا واغفر ذنبنا واستر عيبنا وردنا إلى أهلنا سالمين غانمين.',
];

const NUSUK_TYPES = [
  {
    name: 'حج التمتع (الأفضل لغير القارن)',
    badge: 'الأكثر شيوعاً',
    desc: 'يُحرم بالعمرة في أشهر الحج، فيطوف ويسعى ويحلّ إحرامه، ثم يُحرم بالحج يوم ٨ ذي الحجة، وعليه هدي التمتع.',
  },
  {
    name: 'حج القران',
    badge: 'بدون تحلل بينهما',
    desc: 'يُحرم بالعمرة والحج معاً من الميقات بقوله «لبيك عمرة وحجاً» ويبقى محرماً حتى يوم النحر، وعليه هدي القران.',
  },
  {
    name: 'حج الإفراد',
    badge: 'لا هدي عليه',
    desc: 'يُحرم بالحج وحده «لبيك حجاً» ويستمر على إحرامه حتى يرمي جمرة العقبة ويحلق يوم النحر، ولا هدي عليه.',
  },
];

const HAJJ_TIMELINE = [
  {
    day: '٨ ذو الحجة — يوم التروية',
    place: 'منى',
    actions: 'الإحرام بالحج للمتمتع، المبيت في منى، وصلاة الظهر والعصر والمغرب والعشاء قصراً دون جمع.',
  },
  {
    day: '٩ ذو الحجة — يوم عرفة (الركن الأعظم)',
    place: 'عرفات ← مزدلفة',
    actions: 'الوقوف بعرفة بعد الزوال حتى الغروب مع الإكثار من الدعاء والذكر، والجمع تقديماً بين الظهر والعصر، ثم النفر لمزدلفة بعد الغروب لصلاة المغرب والعشاء جمعاً والمبيت.',
  },
  {
    day: '١٠ ذو الحجة — يوم النحر (العيد)',
    place: 'منى ← المسجد الحرام',
    actions: 'رمي جمرة العقبة الكبرى بـ ٧ حصيات، نحر الهدي، الحلق أو التقصير (التحلل الأول)، ثم طواف الإفاضة وسعي الحج لمن لم يسعَ (التحلل الأكبر).',
  },
  {
    day: '١١–١٣ ذو الحجة — أيام التشريق',
    place: 'منى',
    actions: 'المبيت بمنى ورمي الجمرات الثلاث بعد الزوال (الصغرى ثم الوسطى ثم العقبة، كل منها ٧ حصيات)؛ يجوز التعجل في اليوم ١٢ قبل الغروب.',
  },
  {
    day: 'الختام — طواف الوداع',
    place: 'المسجد الحرام',
    actions: 'آخر عهد الحاج بالبيت قبل السفر (يسقط عن الحائض والنفساء تيسيراً من الشريعة).',
  },
];

const MAWAQIT_LIST = [
  { name: 'ذو الحليفة (أبيار علي)', forPeople: 'أهل المدينة المنورة ومن مرّ بها', dist: '~410 كم شمال مكة' },
  { name: 'الجحفة (رابغ)', forPeople: 'أهل الشام ومصر والمغرب والجزائر جواً/بحراً بالمحاذاة', dist: '~183 كم شمال غرب مكة' },
  { name: 'قرن المنازل (السيل الكبير)', forPeople: 'أهل نجد والخليج العربي والطائف', dist: '~75 كم شرق مكة' },
  { name: 'يلملم (السعدية)', forPeople: 'أهل اليمن ومن يمر بجهتهم', dist: '~92 كم جنوب مكة' },
  { name: 'ذات عرق', forPeople: 'أهل العراق والمشرق', dist: '~94 كم شمال شرق مكة' },
];

const DEFAULT_BAG_ITEMS = [
  { id: 'ihram', label: 'ثوبا إحرام (إزار ورداء) + حزام مشبك', checked: false },
  { id: 'sandals', label: 'نعل خفيف مريح كاشف للكعبين', checked: false },
  { id: 'docs', label: 'جواز السفر + التأشيرة + بطاقة التعريف والصحة', checked: false },
  { id: 'duas', label: 'كتيب الأدعية أو تطبيق أذكار المسلم في الوضع بدون إنترنت', checked: false },
  { id: 'hygiene', label: 'صابون وشامبو بدون عطر لفترة الإحرام', checked: false },
  { id: 'meds', label: 'أدوية شخصية + مسكنات + مرهم تسلخات + كمادات', checked: false },
  { id: 'sun', label: 'مظلة شمسية بيضاء + قارورة ماء لزمزم', checked: false },
  { id: 'power', label: 'شاحن متنقل (Power Bank) ومحفظة نقود آمنة', checked: false },
];

export const HajjUmrahGuideView: React.FC<HajjUmrahGuideViewProps> = ({ language }) => {
  const [tab, setTab] = useState<GuideTab>('umrah');
  const [ritualType, setRitualType] = useState<'tawaf' | 'sai'>('tawaf');
  const [tawafLap, setTawafLap] = useState<number>(() => Number(localStorage.getItem('maalem_tawaf_lap') || '0') || 0);
  const [saiLap, setSaiLap] = useState<number>(() => Number(localStorage.getItem('maalem_sai_lap') || '0') || 0);

  const [bagItems, setBagItems] = useState<{ id: string; label: string; checked: boolean }[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_hajj_bag_v1');
      return raw ? JSON.parse(raw) : DEFAULT_BAG_ITEMS;
    } catch {
      return DEFAULT_BAG_ITEMS;
    }
  });
  const [newBagText, setNewBagText] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('maalem_tawaf_lap', String(tawafLap));
      localStorage.setItem('maalem_sai_lap', String(saiLap));
      localStorage.setItem('maalem_hajj_bag_v1', JSON.stringify(bagItems));
    } catch {
      // ignore storage quota
    }
  }, [tawafLap, saiLap, bagItems]);

  const activeLap = ritualType === 'tawaf' ? tawafLap : saiLap;
  const setActiveLap = ritualType === 'tawaf' ? setTawafLap : setSaiLap;
  const lapDuas = ritualType === 'tawaf' ? TAWAF_LAPS_DUA : SAI_LAPS_DUA;

  const advanceLap = () => {
    playTasbeehTap(activeLap + 1 >= 7);
    setActiveLap((prev) => (prev >= 7 ? 7 : prev + 1));
  };

  const resetLap = () => {
    setActiveLap(0);
  };

  const addBagItem = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newBagText.trim();
    if (!clean) return;
    setBagItems((prev) => [...prev, { id: `b-${Date.now()}`, label: clean, checked: false }]);
    setNewBagText('');
  };

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'} className="space-y-5 pb-10">
      {/* Header Banner */}
      <section
        className="rounded-3xl p-5 sm:p-7 border shadow-[var(--shadow-card)] relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #064e3b 0%, #0f766e 55%, #115e59 100%)',
          borderColor: 'rgba(251, 191, 36, 0.4)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 text-white">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0">
              <Compass className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h1 className="font-arabic-display text-xl sm:text-2xl font-bold text-white">
                {language === 'ar' ? 'دليل مناسك الحج والعمرة التفاعلي' : 'Interactive Hajj & Umrah Companion'}
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 max-w-2xl leading-relaxed">
                صفة العمرة والحج خطوة بخطوة على هدي النبي ﷺ، مع عداد الأشواط الذكي للطواف والسعي، وخريطة المواقيت وحقيبة المعتمر.
              </p>
            </div>
          </div>

          <div className="text-xs font-bold text-amber-200 bg-black/25 px-3.5 py-2 rounded-2xl border border-amber-300/30">
            لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { id: 'umrah', label: 'صفة العمرة خطوة بخطوة', icon: BookOpen },
            { id: 'counter', label: 'عداد الطواف والسعي (٧ أشواط)', icon: Footprints },
            { id: 'hajj', label: 'مناسك الحج والأنساك', icon: Calendar },
            { id: 'mawaqit_bag', label: 'المواقيت وحقيبة الزاد', icon: Backpack },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as GuideTab)}
                className="min-h-[42px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition"
                style={{
                  backgroundColor: active ? '#FBBF24' : 'rgba(255,255,255,0.12)',
                  color: active ? '#0F172A' : '#FFFFFF',
                  border: active ? '1px solid #FDE68A' : '1px solid rgba(255,255,255,0.2)',
                }}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: UMRAH STEP BY STEP */}
      {tab === 'umrah' && (
        <div className="space-y-3.5">
          {UMRAH_STEPS.map((st) => (
            <article
              key={st.step}
              className="rounded-3xl p-5 border space-y-2.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex items-center gap-3">
                <span
                  className="w-9 h-9 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                >
                  {formatDigits(st.step)}
                </span>
                <h2 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  {st.title}
                </h2>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {st.summary}
              </p>
              <div
                className="rounded-2xl p-3.5 font-arabic-serif text-sm sm:text-base leading-relaxed"
                style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}
              >
                <span className="text-xs font-bold block mb-1" style={{ color: 'var(--accent-gold)' }}>
                  الذكر والدعاء المأثور:
                </span>
                {st.dhikr}
              </div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                تنبيه: {st.note}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* TAB 2: TAWAF & SAI 7-LAP INTERACTIVE COUNTER */}
      {tab === 'counter' && (
        <section
          className="rounded-3xl p-5 sm:p-7 border space-y-6 max-w-2xl mx-auto"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRitualType('tawaf')}
                className="min-h-[42px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold border"
                style={{
                  backgroundColor: ritualType === 'tawaf' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: ritualType === 'tawaf' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                عداد الطواف ({formatDigits(tawafLap)} / ٧)
              </button>
              <button
                type="button"
                onClick={() => setRitualType('sai')}
                className="min-h-[42px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold border"
                style={{
                  backgroundColor: ritualType === 'sai' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: ritualType === 'sai' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                عداد السعي ({formatDigits(saiLap)} / ٧)
              </button>
            </div>

            <button
              type="button"
              onClick={resetLap}
              className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>تصفير العداد</span>
            </button>
          </div>

          {/* 7-Lap Visual Stones */}
          <div className="grid grid-cols-7 gap-2">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => {
              const done = n <= activeLap;
              const current = n === activeLap + 1;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => setActiveLap(n)}
                  className="min-h-[48px] rounded-2xl font-bold text-sm flex flex-col items-center justify-center transition"
                  style={{
                    backgroundColor: done
                      ? 'var(--accent-primary)'
                      : current
                        ? 'var(--gold-soft)'
                        : 'var(--bg-surface-alt)',
                    color: done ? 'var(--accent-contrast)' : current ? 'var(--accent-gold)' : 'var(--text-muted)',
                    border: current ? '2px solid var(--accent-gold)' : '1px solid var(--border-subtle)',
                  }}
                >
                  <span>{formatDigits(n)}</span>
                </button>
              );
            })}
          </div>

          {/* Main Circular Tap Area */}
          <div className="flex flex-col items-center gap-4 py-2">
            <button
              type="button"
              onClick={advanceLap}
              className="w-48 h-48 rounded-full flex flex-col items-center justify-center gap-1.5 shadow-xl transition-transform active:scale-95"
              style={{
                background:
                  activeLap >= 7
                    ? 'linear-gradient(135deg, #059669 0%, #047857 100%)'
                    : 'linear-gradient(135deg, var(--accent-primary) 0%, #0369a1 100%)',
                color: '#FFFFFF',
                border: '6px solid var(--accent-gold)',
              }}
            >
              <span className="text-xs font-bold opacity-85">
                {ritualType === 'tawaf' ? 'طواف البيت الحرام' : 'سعي الصفا والمروة'}
              </span>
              <span className="text-5xl font-extrabold tabular-nums">
                {formatDigits(activeLap)} <span className="text-2xl opacity-75">/ ٧</span>
              </span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-black/25 mt-1">
                {activeLap >= 7 ? 'اكتملت الأشواط السبعة!' : 'اضغط لإتمام شوط'}
              </span>
            </button>

            {ritualType === 'sai' && activeLap < 7 && (
              <p className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                اتجاه الشوط القادم:{' '}
                {(activeLap + 1) % 2 === 1 ? 'من الصفا إلى المروة' : 'من المروة إلى الصفا'}
              </p>
            )}
          </div>

          {/* Active Lap Recommended Dua */}
          <div
            className="rounded-2xl p-4 space-y-1.5"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
              <Sparkles className="w-4 h-4" />
              <span>دعاء مستحب في هذا الشوط (وما فتح الله به على قلبك):</span>
            </div>
            <p className="font-arabic-serif text-base leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              {lapDuas[Math.min(6, activeLap)]}
            </p>
          </div>
        </section>
      )}

      {/* TAB 3: HAJJ TYPES & TIMELINE */}
      {tab === 'hajj' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {NUSUK_TYPES.map((n) => (
              <div
                key={n.name}
                className="rounded-3xl p-5 border space-y-2"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                  {n.badge}
                </div>
                <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                  {n.name}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {n.desc}
                </p>
              </div>
            ))}
          </div>

          <section
            className="rounded-3xl p-5 sm:p-6 border space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              البرنامج اليومي لأعمال الحج (٨ – ١٣ ذو الحجة)
            </h2>
            <div className="space-y-3">
              {HAJJ_TIMELINE.map((item) => (
                <div
                  key={item.day}
                  className="rounded-2xl p-4 border space-y-1.5"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-bold" style={{ color: 'var(--accent-primary)' }}>
                      {item.day}
                    </h3>
                    <span className="text-xs font-semibold flex items-center gap-1" style={{ color: 'var(--accent-gold)' }}>
                      <MapPin className="w-3.5 h-3.5" />
                      {item.place}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {item.actions}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: MAWAQIT & PACKING CHECKLIST */}
      {tab === 'mawaqit_bag' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* 5 Mawaqit */}
          <section
            className="lg:col-span-6 rounded-3xl p-5 sm:p-6 border space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <h2 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              المواقيت المكانية الخمسة للإحرام
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              لا يجوز لمن أراد الحج أو العمرة أن يتجاوز الميقات دون إحرام أو محاذاته في الطائرة.
            </p>
            <div className="space-y-2.5">
              {MAWAQIT_LIST.map((m) => (
                <div
                  key={m.name}
                  className="rounded-2xl p-3.5 border space-y-1"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm" style={{ color: 'var(--accent-primary)' }}>
                      {m.name}
                    </span>
                    <span className="text-[11px] font-bold" style={{ color: 'var(--accent-gold)' }}>
                      {m.dist}
                    </span>
                  </div>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {m.forPeople}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Interactive Travel Checklist */}
          <section
            className="lg:col-span-6 rounded-3xl p-5 sm:p-6 border space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                قائمة تجهيز حقيبة المعتمر والحاج
              </h2>
              <span className="text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                {formatDigits(bagItems.filter((i) => i.checked).length)} / {formatDigits(bagItems.length)}
              </span>
            </div>

            <form onSubmit={addBagItem} className="flex gap-2">
              <input
                type="text"
                value={newBagText}
                onChange={(e) => setNewBagText(e.target.value)}
                placeholder="أضف غرضاً خاصاً لحقيبتك..."
                className="flex-1 min-h-[42px] px-3.5 rounded-xl text-xs sm:text-sm border outline-none"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <button
                type="submit"
                className="min-h-[42px] px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
              >
                <Plus className="w-4 h-4" />
                <span>إضافة</span>
              </button>
            </form>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-0.5">
              {bagItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl p-3 border flex items-center justify-between gap-2"
                  style={{
                    backgroundColor: item.checked ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                    borderColor: item.checked ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setBagItems((prev) =>
                        prev.map((x) => (x.id === item.id ? { ...x, checked: !x.checked } : x))
                      )
                    }
                    className="flex-1 flex items-center gap-2.5 text-start"
                  >
                    {item.checked ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                    ) : (
                      <span
                        className="w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center"
                        style={{ borderColor: 'var(--text-muted)' }}
                      >
                        <Check className="w-3 h-3 opacity-0" />
                      </span>
                    )}
                    <span
                      className={`text-xs sm:text-sm font-medium ${item.checked ? 'line-through opacity-70' : ''}`}
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {item.label}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBagItems((prev) => prev.filter((x) => x.id !== item.id))}
                    className="p-1.5 rounded-lg hover:bg-red-500/15 text-red-500"
                    aria-label="حذف"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
