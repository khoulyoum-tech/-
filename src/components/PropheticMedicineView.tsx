import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Droplets,
  HeartPulse,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import {
  HIJAMAH_ANATOMICAL_POINTS,
  HIJAMAH_SUNNAH_DAYS,
  HijamahPointItem,
  PROPHETIC_MEDICINE_ITEMS,
} from '../data/herbalAndPropheticMedicine';
import { useHistoryBackStep } from '../utils/appHistory';
import { scrollToViewportTop } from '../utils/scrollTop';

interface PropheticMedicineViewProps {
  language: Language;
}

type PropheticSubTab = 'remedies' | 'hijamah';

function getCurrentHijriSummary(): { day: number; monthName: string; year: number } {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-TN-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).formatToParts(now);
    const dayNum = Number(parts.find((p) => p.type === 'day')?.value || '1') || 1;
    const yearNum = Number((parts.find((p) => p.type === 'year')?.value || '1448').replace(/\D/g, '')) || 1448;
    const arParts = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      month: 'long',
    }).format(now);
    return { day: dayNum, monthName: arParts, year: yearNum };
  } catch {
    return { day: 15, monthName: 'جمادى الآخرة', year: 1448 };
  }
}

export const PropheticMedicineView: React.FC<PropheticMedicineViewProps> = ({ language }) => {
  const [subTab, setSubTab] = useState<PropheticSubTab>('remedies');
  const [selectedPoint, setSelectedPoint] = useState<HijamahPointItem>(HIJAMAH_ANATOMICAL_POINTS[2]); // Al-Kahil default
  const [hijamahType, setHijamahType] = useState<'wet' | 'dry'>('wet');

  useHistoryBackStep(subTab !== 'remedies', () => {
    setSubTab('remedies');
    scrollToViewportTop();
  });

  const hijriToday = useMemo(() => getCurrentHijriSummary(), []);
  const isTodaySunnahHijamah = HIJAMAH_SUNNAH_DAYS.some((d) => d.day === hijriToday.day);

  return (
    <section className="space-y-6">
      {/* Prophetic Medicine Royal Header */}
      <div
        className="rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #4A1C24 0%, #7C2D36 55%, #B46A28 100%)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-13 h-13 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0 text-amber-200">
              <HeartPulse className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-amber-200">
                {language === 'ar'
                  ? 'ما أنزل الله داءً إلا أنزل له شفاء · هدي نبوي موثق'
                  : language === 'fr'
                    ? 'Médecine Prophétique Authentique & Hijama'
                    : 'Authentic Prophetic Medicine & Hijamah'}
              </div>
              <h2 className="font-arabic-serif text-2xl sm:text-3xl font-bold">
                {language === 'ar'
                  ? 'الطب النبوي وأطلس الحجامة الشرعية'
                  : language === 'fr'
                    ? 'Médecine Prophétique & Guide Hijama'
                    : 'Prophetic Medicine & Hijamah Atlas'}
              </h2>
              <p className="text-xs sm:text-sm text-white/85 max-w-2xl leading-relaxed">
                {language === 'ar'
                  ? 'موسوعة التداوي بالقرآن والسنة الصحيحة: الحبة السوداء، العسل، ماء زمزم، التلبينة، السواك، ودليل مواضع الحجامة النبوية التفاعلي'
                  : language === 'fr'
                    ? 'Nigelle, miel, Zamzam, Talbina, Siwak et carte interactive des points de Hijama'
                    : 'Black seed, raw honey, Zamzam, Talbina, Siwak, and interactive Hijamah anatomical atlas'}
              </p>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-black/25 border border-white/15 shrink-0 self-start">
            <button
              type="button"
              onClick={() => setSubTab('remedies')}
              className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors"
              style={{
                backgroundColor: subTab === 'remedies' ? '#FFFFFF' : 'transparent',
                color: subTab === 'remedies' ? '#5C1E26' : '#FFFFFF',
              }}
            >
              <BookOpen className="w-4 h-4" />
              <span>{language === 'ar' ? 'العلاجات النبوية' : language === 'fr' ? 'Remèdes' : 'Remedies'}</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('hijamah')}
              className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors"
              style={{
                backgroundColor: subTab === 'hijamah' ? '#FFFFFF' : 'transparent',
                color: subTab === 'hijamah' ? '#5C1E26' : '#FFFFFF',
              }}
            >
              <Activity className="w-4 h-4" />
              <span>{language === 'ar' ? 'أطلس الحجامة' : language === 'fr' ? 'Atlas Hijama' : 'Hijamah Atlas'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: Prophetic Medicine Chapters */}
      {subTab === 'remedies' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {PROPHETIC_MEDICINE_ITEMS.map((item, idx) => (
            <article
              key={item.id}
              className="rounded-3xl p-5 sm:p-6 space-y-4"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1.5px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-lg"
                    style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                  >
                    {formatDigits(idx + 1)} · {item.category}
                  </span>
                  <h3 className="mt-1.5 font-arabic-serif text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                    {item.title[language]}
                  </h3>
                </div>
              </div>

              <div
                className="p-3.5 rounded-2xl space-y-1"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  borderInlineStart: '3px solid var(--accent-gold)',
                }}
              >
                <p className="font-arabic-serif text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                  {item.evidence[language]}
                </p>
                <div className="text-[11px] font-semibold" style={{ color: 'var(--accent-gold)' }}>
                  {item.source}
                </div>
              </div>

              <ul className="space-y-1.5 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                {item.benefits[language].map((b, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-primary)' }} />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs">
                <div className="p-3 rounded-2xl" style={{ backgroundColor: 'var(--accent-soft)' }}>
                  <div className="font-bold mb-1" style={{ color: 'var(--accent-primary)' }}>
                    {language === 'ar' ? 'الاستخدام العملي' : 'Practical Use'}
                  </div>
                  <p className="leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                    {item.practicalUse[language]}
                  </p>
                </div>
                <div className="p-3 rounded-2xl" style={{ backgroundColor: 'var(--gold-soft)' }}>
                  <div className="font-bold mb-1" style={{ color: 'var(--accent-gold)' }}>
                    {language === 'ar' ? 'تنبيه وضابط مهم' : 'Important Precaution'}
                  </div>
                  <p className="leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                    {item.caution[language]}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* TAB 2: Interactive Hijamah Atlas & Sunnah Calendar */}
      {subTab === 'hijamah' && (
        <div className="space-y-5">
          {/* Hijamah Sunnah Days Banner */}
          <div
            className="rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--accent-gold)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--accent-gold)' }}>
                <CalendarDays className="w-4 h-4" />
                <span>
                  {language === 'ar'
                    ? `التقويم القمري الحالي: ${formatDigits(hijriToday.day)} ${hijriToday.monthName} ${formatDigits(hijriToday.year)} هـ`
                    : `Hijri Month Day ${formatDigits(hijriToday.day)} (${formatDigits(hijriToday.year)} AH)`}
                </span>
              </div>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                {isTodaySunnahHijamah
                  ? language === 'ar'
                    ? 'اليوم يوافق أحد الأيام النبوية المسنونة للحجامة (17 / 19 / 21)!'
                    : 'Today matches one of the blessed Sunnah Hijamah days!'
                  : language === 'ar'
                    ? 'قال ﷺ: «من احتجم لسبع عشرة وتسع عشرة وإحدى وعشرين كان شفاء من كل داء» (حسن — رواه أبو داود). والحجامة عند الحاجة تجوز في أي وقت.'
                    : 'Sunnah preventive days are the 17th, 19th, and 21st of the lunar month (therapeutic Hijamah is valid anytime when needed).'}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {HIJAMAH_SUNNAH_DAYS.map((sd) => {
                const match = hijriToday.day === sd.day;
                return (
                  <div
                    key={sd.day}
                    className="px-3.5 py-2 rounded-2xl text-center"
                    style={{
                      backgroundColor: match ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
                      color: match ? '#FFFFFF' : 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div className="text-base font-extrabold tabular-nums">{formatDigits(sd.day)}</div>
                    <div className="text-[10px] font-semibold">هجري</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Anatomical Map + Selected Point Detail */}
          <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5 items-start">
            {/* Interactive Posterior Anatomical Diagram */}
            <div
              className="rounded-3xl p-5 space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1.5px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-arabic-serif text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                  {language === 'ar' ? 'خريطة مواضع الحجامة التفاعلية' : 'Interactive Hijamah Map'}
                </h3>
                <span className="text-[11px] font-bold" style={{ color: 'var(--accent-primary)' }}>
                  {language === 'ar' ? 'اضغط على النقطة' : 'Tap point'}
                </span>
              </div>

              <div
                className="relative w-full aspect-[3/4.2] rounded-2xl overflow-hidden"
                style={{
                  background: 'radial-gradient(circle at 50% 35%, rgba(180,106,40,0.10), rgba(15,82,87,0.06))',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {/* Clean SVG Posterior Body Silhouette */}
                <svg viewBox="0 0 200 280" className="w-full h-full" aria-hidden="true">
                  {/* Head & Neck */}
                  <ellipse cx="100" cy="30" rx="18" ry="22" fill="none" stroke="currentColor" strokeWidth="1.6" opacity="0.35" />
                  <path d="M90 50 L88 64 L60 74 Q48 80 46 96 L42 152 L54 154 L60 100 L68 96 L70 154 L66 258 L84 260 L94 172 L106 172 L116 260 L134 258 L130 154 L132 96 L140 100 L146 154 L158 152 L154 96 Q152 80 140 74 L112 64 L110 50" fill="rgba(180,106,40,0.08)" stroke="currentColor" strokeWidth="1.6" opacity="0.45" />
                  {/* Spine Guide Line */}
                  <line x1="100" y1="60" x2="100" y2="165" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.35" />
                </svg>

                {/* Interactive Anatomical Hotspots */}
                {HIJAMAH_ANATOMICAL_POINTS.map((pt) => {
                  const active = selectedPoint.id === pt.id;
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => setSelectedPoint(pt)}
                      style={{ left: `${pt.xPct}%`, top: `${pt.yPct}%` }}
                      className={`-translate-x-1/2 -translate-y-1/2 absolute rounded-full transition-all flex items-center justify-center font-bold text-[10px] ${
                        active
                          ? 'w-9 h-9 bg-rose-700 text-white ring-4 ring-amber-300/70 shadow-lg z-20 scale-110'
                          : 'w-7 h-7 bg-amber-600/90 hover:bg-rose-700 text-white shadow z-10'
                      }`}
                      title={pt.name[language]}
                    >
                      {pt.code.split(' ')[0]}
                    </button>
                  );
                })}
              </div>

              {/* Quick Point Selector Pills */}
              <div className="flex flex-wrap gap-1.5">
                {HIJAMAH_ANATOMICAL_POINTS.map((pt) => {
                  const active = selectedPoint.id === pt.id;
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => setSelectedPoint(pt)}
                      className="px-2.5 py-1 rounded-xl text-[11px] font-bold transition-colors"
                      style={{
                        backgroundColor: active ? '#7C2D36' : 'var(--bg-surface-alt)',
                        color: active ? '#FFFFFF' : 'var(--text-secondary)',
                      }}
                    >
                      {pt.code}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Panel: Selected Point Detail + Protocol + Dry vs Wet */}
            <div className="space-y-4">
              <div
                className="rounded-3xl p-5 sm:p-6 space-y-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1.5px solid #7C2D36',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-extrabold" style={{ color: '#7C2D36' }}>
                      {selectedPoint.code}
                    </span>
                    <h3 className="mt-0.5 font-arabic-serif text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                      {selectedPoint.name[language]}
                    </h3>
                    <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                      {selectedPoint.location[language]}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl space-y-2" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                  <div className="text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                    {language === 'ar' ? 'دواعي الاستعمال والفوائد:' : 'Key Indications & Benefits:'}
                  </div>
                  <ul className="space-y-1.5 text-sm" style={{ color: 'var(--text-primary)' }}>
                    {selectedPoint.indications[language].map((ind, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Droplets className="w-4 h-4 shrink-0 mt-0.5" style={{ color: '#7C2D36' }} />
                        <span>{ind}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-2xl text-xs sm:text-sm" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}>
                  <span className="font-bold" style={{ color: 'var(--accent-gold)' }}>
                    {language === 'ar' ? 'ملاحظة تطبيقية: ' : 'Clinical Note: '}
                  </span>
                  {selectedPoint.note[language]}
                </div>
              </div>

              {/* Dry vs Wet Cupping + Medical Contraindications */}
              <div
                className="rounded-3xl p-5 space-y-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                    <h4 className="font-arabic-serif text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                      {language === 'ar' ? 'الفرق بين الحجامة الرطبة والجافة وآدابها' : 'Wet vs Dry Cupping & Protocol'}
                    </h4>
                  </div>
                  <div className="inline-flex gap-1.5 p-1 rounded-xl" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                    <button
                      type="button"
                      onClick={() => setHijamahType('wet')}
                      className="px-3 py-1 rounded-lg text-xs font-bold"
                      style={{
                        backgroundColor: hijamahType === 'wet' ? '#7C2D36' : 'transparent',
                        color: hijamahType === 'wet' ? '#FFFFFF' : 'var(--text-secondary)',
                      }}
                    >
                      {language === 'ar' ? 'الحجامة الرطبة (الدموية)' : 'Wet Hijamah'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setHijamahType('dry')}
                      className="px-3 py-1 rounded-lg text-xs font-bold"
                      style={{
                        backgroundColor: hijamahType === 'dry' ? 'var(--accent-primary)' : 'transparent',
                        color: hijamahType === 'dry' ? '#FFFFFF' : 'var(--text-secondary)',
                      }}
                    >
                      {language === 'ar' ? 'الحجامة الجافة والمتزحلقة' : 'Dry Cupping'}
                    </button>
                  </div>
                </div>

                {hijamahType === 'wet' ? (
                  <ul className="space-y-1.5 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                    <li>• {language === 'ar' ? 'تُجرى على معدة شبه فارغة (ساعتين إلى ثلاث بعد الطعام) مع التدفئة والهدوء.' : 'Perform 2–3 hours after eating in a warm clean setting.'}</li>
                    <li>• {language === 'ar' ? 'استعمال مشارط وكؤوس معقمة تُستخدم لمرة واحدة فقط (أمر إلزامي للسلامة).' : 'Single-use sterile blades and cups are mandatory.'}</li>
                    <li>• {language === 'ar' ? 'تشريط سطحي جداً (أقل من 1 ملم) لا يترك ندباً ولا يقطع أوردة.' : 'Very superficial micro-scratches (<1 mm) only.'}</li>
                    <li>• {language === 'ar' ? 'الراحة وشرب السوائل والعسل بعدها وتجنب المجهود والألبان الثقيلة في نفس اليوم.' : 'Rest, hydrate with honey water, avoid heavy exertion that day.'}</li>
                  </ul>
                ) : (
                  <ul className="space-y-1.5 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                    <li>• {language === 'ar' ? 'لا تتطلب تشريطاً أو إخراج دم؛ تعتمد على الشفط اللطيف لتحفيز التروية الدموية.' : 'No incisions; gentle vacuum stimulates local blood flow.'}</li>
                    <li>• {language === 'ar' ? 'ممتازة لتشنجات العضلات والظهر والرقبة وآلام المفاصل والرياضيين.' : 'Ideal for muscle knots, back tension, and athletic recovery.'}</li>
                    <li>• {language === 'ar' ? 'تُترك الكؤوس 5 إلى 10 دقائق فقط حتى لا تتضرر الأنسجة السطحية.' : 'Keep cups 5–10 minutes max to protect superficial tissue.'}</li>
                  </ul>
                )}

                <div
                  className="p-4 rounded-2xl flex items-start gap-2.5 text-xs"
                  style={{
                    backgroundColor: 'var(--gold-soft)',
                    border: '1px solid var(--accent-gold)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-gold)' }} />
                  <div>
                    <span className="font-bold">
                      {language === 'ar' ? 'موانع طبية تستوجب مراجعة الطبيب قبل الحجامة: ' : 'Medical Contraindications: '}
                    </span>
                    {language === 'ar'
                      ? 'فقر الدم الحاد، تناول أدوية سيولة الدم (الوارفارين ونحوه)، النزيف أو الهيموفيليا، انخفاض الضغط الشديد أو الإعياء الكلوي/الكبدي المتقدم، ولا تُجرى في موضع جرح مفتوح أو دمل.'
                      : 'Severe anemia, anticoagulants/blood thinners, bleeding disorders, severe hypotension, acute kidney/liver failure, or open skin lesions.'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
