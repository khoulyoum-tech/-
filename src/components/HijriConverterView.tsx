import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Calendar, CalendarDays, Clock } from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';

interface HijriConverterViewProps {
  language: Language;
}

const HIJRI_MONTHS_AR = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
];

const HIJRI_MONTHS_EN = [
  'Muharram',
  'Safar',
  'Rabi al-Awwal',
  'Rabi al-Thani',
  'Jumada al-Ula',
  'Jumada al-Akhirah',
  'Rajab',
  'Sha‘ban',
  'Ramadan',
  'Shawwal',
  'Dhu al-Qi‘dah',
  'Dhu al-Hijjah',
];

const HIJRI_MONTHS_FR = [
  'Mouharram',
  'Safar',
  'Rabi‘ al-Awwal',
  'Rabi‘ al-Thani',
  'Joumada al-Oula',
  'Joumada al-Thania',
  'Rajab',
  'Cha‘bane',
  'Ramadan',
  'Chawwal',
  'Dhou al-Qi‘da',
  'Dhou al-Hijja',
];

function getUmmAlQuraParts(date: Date): { hYear: number; hMonth: number; hDay: number; formattedAr: string } {
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      timeZone: 'UTC',
    });
    const parts = fmt.formatToParts(date);
    const y = Number(parts.find((p) => p.type === 'year')?.value || 1447);
    const m = Number(parts.find((p) => p.type === 'month')?.value || 1);
    const d = Number(parts.find((p) => p.type === 'day')?.value || 1);
    const arFmt = new Intl.DateTimeFormat('ar-DZ-u-ca-islamic-umalqura', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(date);
    return { hYear: y, hMonth: m, hDay: d, formattedAr: arFmt };
  } catch {
    // Fallback tabular Kuwaity approximation
    const jd = Math.floor(date.getTime() / 86400000) + 2440588;
    const l = jd - 1948440 + 10632;
    const n = Math.floor((l - 1) / 10631);
    const l2 = l - 10631 * n + 354;
    const j =
      Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
      Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
    const l3 =
      l2 -
      Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
      Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
      29;
    const hMonth = Math.floor((24 * l3) / 709);
    const hDay = l3 - Math.floor((709 * hMonth) / 24);
    const hYear = 30 * n + j - 30;
    return {
      hYear,
      hMonth,
      hDay,
      formattedAr: `${hDay} ${HIJRI_MONTHS_AR[hMonth - 1] || ''} ${hYear} هـ`,
    };
  }
}

function hijriToGregorianDate(hYear: number, hMonth: number, hDay: number): Date {
  // Tabular estimate for initial anchor, then refine against Intl Umm al-Qura within +/- 6 days
  const approxDays = Math.floor((hYear - 1) * 354.36667 + (hMonth - 1) * 29.530588 + hDay);
  const hijriEpochUtc = Date.UTC(622, 6, 16);
  const anchorMs = hijriEpochUtc + approxDays * 86400000;

  for (let offset = -8; offset <= 8; offset++) {
    const candidate = new Date(anchorMs + offset * 86400000);
    const p = getUmmAlQuraParts(candidate);
    if (p.hYear === hYear && p.hMonth === hMonth && p.hDay === hDay) {
      return candidate;
    }
  }
  return new Date(anchorMs);
}

function toIsoDateInput(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const HijriConverterView: React.FC<HijriConverterViewProps> = ({ language }) => {
  const todayUtc = useMemo(() => {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  }, []);

  const initialHijri = useMemo(() => getUmmAlQuraParts(todayUtc), [todayUtc]);

  const [mode, setMode] = useState<'g_to_h' | 'h_to_g'>('g_to_h');
  const [gregorianInput, setGregorianInput] = useState<string>(toIsoDateInput(todayUtc));
  const [hijriYear, setHijriYear] = useState<number>(initialHijri.hYear);
  const [hijriMonth, setHijriMonth] = useState<number>(initialHijri.hMonth);
  const [hijriDay, setHijriDay] = useState<number>(initialHijri.hDay);

  const monthNames =
    language === 'fr' ? HIJRI_MONTHS_FR : language === 'en' ? HIJRI_MONTHS_EN : HIJRI_MONTHS_AR;

  const gToHResult = useMemo(() => {
    const [yStr, mStr, dStr] = gregorianInput.split('-');
    const y = Number(yStr) || todayUtc.getUTCFullYear();
    const m = Number(mStr) || 1;
    const d = Number(dStr) || 1;
    const dt = new Date(Date.UTC(y, m - 1, d));
    const h = getUmmAlQuraParts(dt);
    const weekday = new Intl.DateTimeFormat(
      language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-US',
      { weekday: 'long', timeZone: 'UTC' }
    ).format(dt);
    const gregFormatted = new Intl.DateTimeFormat(
      language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-US',
      { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }
    ).format(dt);
    const diffDays = Math.round((dt.getTime() - todayUtc.getTime()) / 86400000);
    return { ...h, weekday, gregFormatted, diffDays, date: dt };
  }, [gregorianInput, language, todayUtc]);

  const hToGResult = useMemo(() => {
    const safeY = Math.min(1600, Math.max(1300, hijriYear || 1447));
    const safeM = Math.min(12, Math.max(1, hijriMonth || 1));
    const safeD = Math.min(30, Math.max(1, hijriDay || 1));
    const dt = hijriToGregorianDate(safeY, safeM, safeD);
    const weekday = new Intl.DateTimeFormat(
      language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-US',
      { weekday: 'long', timeZone: 'UTC' }
    ).format(dt);
    const gregFormatted = new Intl.DateTimeFormat(
      language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-US',
      { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }
    ).format(dt);
    const iso = toIsoDateInput(dt);
    const diffDays = Math.round((dt.getTime() - todayUtc.getTime()) / 86400000);
    return {
      iso,
      weekday,
      gregFormatted,
      hijriLabel: `${formatDigits(safeD)} ${monthNames[safeM - 1]} ${formatDigits(safeY)} هـ`,
      diffDays,
    };
  }, [hijriYear, hijriMonth, hijriDay, language, monthNames, todayUtc]);

  const applyToday = () => {
    setGregorianInput(toIsoDateInput(todayUtc));
    const nowH = getUmmAlQuraParts(todayUtc);
    setHijriYear(nowH.hYear);
    setHijriMonth(nowH.hMonth);
    setHijriDay(nowH.hDay);
  };

  const applyMilestone = (m: number, d: number) => {
    setMode('h_to_g');
    let targetYear = initialHijri.hYear;
    if (m < initialHijri.hMonth || (m === initialHijri.hMonth && d < initialHijri.hDay)) {
      targetYear += 1;
    }
    setHijriYear(targetYear);
    setHijriMonth(m);
    setHijriDay(d);
  };

  const formatDiff = (diff: number) => {
    if (diff === 0) return language === 'ar' ? 'يوافق اليوم الحالي' : language === 'fr' ? "Aujourd'hui" : 'Today';
    if (diff > 0) {
      return language === 'ar'
        ? `بعد ${formatDigits(diff)} يوماً من اليوم`
        : language === 'fr'
        ? `Dans ${diff} jours`
        : `In ${diff} days`;
    }
    return language === 'ar'
      ? `قبل ${formatDigits(Math.abs(diff))} يوماً`
      : language === 'fr'
      ? `Il y a ${Math.abs(diff)} jours`
      : `${Math.abs(diff)} days ago`;
  };

  return (
    <section className="space-y-6 pb-8">
      <div
        className="rounded-3xl p-6 sm:p-8 space-y-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              <ArrowLeftRight className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-serif-arabic" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar'
                  ? 'محوّل التاريخ الهجري والميلادي الدقيق'
                  : language === 'fr'
                  ? 'Convertisseur de dates Hégirien / Grégorien'
                  : 'Hijri & Gregorian Date Converter'}
              </h2>
              <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                {language === 'ar'
                  ? 'تحويل فوري ثنائي الاتجاه وفق تقويم أم القرى الرسمي مع حساب اليوم والفارق الزمني والمواسم القادمة.'
                  : language === 'fr'
                  ? 'Conversion bidirectionnelle précise selon le calendrier Umm al-Qura.'
                  : 'Accurate bidirectional conversion using Umm al-Qura Astronomical Calendar.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={applyToday}
            className="min-h-[42px] px-4 py-2 rounded-2xl text-xs font-bold inline-flex items-center gap-2 shrink-0"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <Clock className="w-4 h-4" />
            <span>{language === 'ar' ? 'ضبط على تاريخ اليوم' : 'Reset to Today'}</span>
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setMode('g_to_h')}
            className="min-h-[48px] px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition"
            style={{
              backgroundColor: mode === 'g_to_h' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
              color: mode === 'g_to_h' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <Calendar className="w-4 h-4" />
            <span>{language === 'ar' ? 'من الميلادي إلى الهجري' : 'Gregorian → Hijri'}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('h_to_g')}
            className="min-h-[48px] px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition"
            style={{
              backgroundColor: mode === 'h_to_g' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
              color: mode === 'h_to_g' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <CalendarDays className="w-4 h-4" />
            <span>{language === 'ar' ? 'من الهجري إلى الميلادي' : 'Hijri → Gregorian'}</span>
          </button>
        </div>

        {/* Inputs + Result */}
        {mode === 'g_to_h' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div
              className="lg:col-span-5 rounded-2xl p-5 space-y-3"
              style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
            >
              <label className="block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                {language === 'ar' ? 'اختر التاريخ الميلادي' : 'Select Gregorian Date'}
              </label>
              <input
                type="date"
                value={gregorianInput}
                onChange={(e) => setGregorianInput(e.target.value)}
                className="w-full min-h-[46px] px-4 py-2 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {gToHResult.gregFormatted} · {gToHResult.weekday}
              </div>
            </div>

            <div
              className="lg:col-span-7 rounded-2xl p-6 space-y-3"
              style={{
                background: 'linear-gradient(135deg, var(--accent-soft), var(--gold-soft))',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                {language === 'ar' ? 'التاريخ الهجري المقابل (أم القرى)' : 'Corresponding Hijri Date'}
              </div>
              <div className="text-2xl sm:text-3xl font-bold font-serif-arabic" style={{ color: 'var(--text-primary)' }}>
                {gToHResult.weekday}، {formatDigits(gToHResult.hDay)} {monthNames[(gToHResult.hMonth - 1 + 12) % 12]}{' '}
                {formatDigits(gToHResult.hYear)} هـ
              </div>
              <div className="flex flex-wrap gap-3 text-xs pt-1" style={{ color: 'var(--text-secondary)' }}>
                <span>• {formatDiff(gToHResult.diffDays)}</span>
                <span>
                  • {language === 'ar' ? `الشهر ${formatDigits(gToHResult.hMonth)} من ١٢` : `Month ${gToHResult.hMonth}/12`}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div
              className="lg:col-span-5 rounded-2xl p-5 space-y-3"
              style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
            >
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                    {language === 'ar' ? 'اليوم' : 'Day'}
                  </label>
                  <select
                    value={hijriDay}
                    onChange={(e) => setHijriDay(Number(e.target.value))}
                    className="w-full min-h-[44px] px-2 rounded-xl text-sm font-bold"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        {formatDigits(d)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                    {language === 'ar' ? 'الشهر الهجري' : 'Month'}
                  </label>
                  <select
                    value={hijriMonth}
                    onChange={(e) => setHijriMonth(Number(e.target.value))}
                    className="w-full min-h-[44px] px-2 rounded-xl text-xs font-bold"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {monthNames.map((mName, idx) => (
                      <option key={mName} value={idx + 1}>
                        {idx + 1}. {mName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                    {language === 'ar' ? 'السنة الهجرية' : 'Year'}
                  </label>
                  <input
                    type="number"
                    min={1300}
                    max={1600}
                    value={hijriYear}
                    onChange={(e) => setHijriYear(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3 rounded-xl text-sm font-bold tabular-nums"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  />
                </div>
              </div>
            </div>

            <div
              className="lg:col-span-7 rounded-2xl p-6 space-y-3"
              style={{
                background: 'linear-gradient(135deg, var(--accent-soft), var(--gold-soft))',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                {language === 'ar' ? 'التاريخ الميلادي المقابل' : 'Corresponding Gregorian Date'}
              </div>
              <div className="text-2xl sm:text-3xl font-bold font-serif-arabic" style={{ color: 'var(--text-primary)' }}>
                {hToGResult.weekday}، {hToGResult.gregFormatted}
              </div>
              <div className="flex flex-wrap gap-3 text-xs pt-1" style={{ color: 'var(--text-secondary)' }}>
                <span>• {hToGResult.hijriLabel}</span>
                <span>• {formatDiff(hToGResult.diffDays)}</span>
                <span className="tabular-nums">• ({hToGResult.iso})</span>
              </div>
            </div>
          </div>
        )}

        {/* Quick Hijri Seasons Lookup */}
        <div className="pt-2 space-y-2.5">
          <div className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
            {language === 'ar' ? 'استعلام سريع عن مواسم إسلامية قادمة:' : 'Quick Hijri Milestones:'}
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: '١ محرم (رأس السنة الهجرية)', m: 1, d: 1 },
              { label: '١٠ محرم (عاشوراء)', m: 1, d: 10 },
              { label: '١ رمضان المبارك', m: 9, d: 1 },
              { label: '٢٧ رمضان', m: 9, d: 27 },
              { label: '١ شوال (عيد الفطر)', m: 10, d: 1 },
              { label: '٩ ذو الحجة (يوم عرفة)', m: 12, d: 9 },
              { label: '١٠ ذو الحجة (عيد الأضحى)', m: 12, d: 10 },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => applyMilestone(item.m, item.d)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
