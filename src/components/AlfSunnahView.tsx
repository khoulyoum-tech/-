import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Circle,
  Copy,
  RotateCcw,
  Search,
  SunMedium,
} from 'lucide-react';
import { Language, SunnahDailyItem, SunnahTimeSlot } from '../types';
import {
  ALF_SUNNAH_ITEMS,
  SUNNAH_SLOTS_META,
  TOTAL_DAILY_SUNNAH_REPETITIONS,
} from '../data/alfSunnah';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import { ShareActionButton } from './ShareActionButton';

interface AlfSunnahViewProps {
  language: Language;
}

export const AlfSunnahView: React.FC<AlfSunnahViewProps> = ({ language }) => {
  const todayKey = new Date().toISOString().slice(0, 10);
  const storageKey = `maalem_alf_sunnah_${todayKey}`;

  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [slotFilter, setSlotFilter] = useState<'all' | SunnahTimeSlot>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const persistCompleted = (next: string[]) => {
    setCompletedIds(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const toggleItem = (id: string) => {
    if (completedIds.includes(id)) {
      persistCompleted(completedIds.filter((x) => x !== id));
    } else {
      persistCompleted([...completedIds, id]);
    }
  };

  const handleResetDay = () => {
    persistCompleted([]);
  };

  const handleCopy = async (item: SunnahDailyItem) => {
    try {
      const dhikrPart = item.dhikrOrDua ? `\n${item.dhikrOrDua}` : '';
      await navigator.clipboard.writeText(
        `${item.title[language]}\n${item.description[language]}${dhikrPart}\n— ${item.hadithSource[language]}`
      );
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  const completedSunnahCount = useMemo(() => {
    return ALF_SUNNAH_ITEMS.reduce(
      (sum, item) => (completedIds.includes(item.id) ? sum + item.dailyRepetitions : sum),
      0
    );
  }, [completedIds]);

  const progressPct = Math.min(
    100,
    Math.round((completedSunnahCount / TOTAL_DAILY_SUNNAH_REPETITIONS) * 100)
  );

  const q = stripTashkeel(searchQuery);

  const filteredItems = useMemo(() => {
    return ALF_SUNNAH_ITEMS.filter((item) => {
      if (slotFilter !== 'all' && item.slot !== slotFilter) return false;
      if (!q) return true;
      return stripTashkeel(
        `${item.title[language]} ${item.description[language]} ${item.dhikrOrDua ?? ''} ${item.hadithSource[language]}`
      ).includes(q);
    });
  }, [slotFilter, q, language]);

  const tLocal = {
    ar: {
      heading: 'ألف سنّة في اليوم والليلة',
      subheading: `برنامج عملي مرتب زمنياً من الاستيقاظ حتى المنام لإحياء أكثر من ${formatDigits(TOTAL_DAILY_SUNNAH_REPETITIONS)} سنة نبوية يومياً`,
      completedLabel: 'سنة مطبّقة اليوم',
      outOf: `من أصل ${formatDigits(TOTAL_DAILY_SUNNAH_REPETITIONS)} سنة`,
      itemsDone: `${formatDigits(completedIds.length)} / ${formatDigits(ALF_SUNNAH_ITEMS.length)} بنداً`,
      resetDay: 'إعادة عداد اليوم',
      allSlots: 'جميع الأوقات',
      searchPlaceholder: 'ابحث عن سنة أو ذكر...',
      repsTag: '{n} سنن يومياً',
      repSingle: 'مرة يومياً',
      evidence: 'الدليل والمصدر',
      copy: 'نسخ',
      copied: 'تم النسخ',
      markDone: 'تحديد كمطبق',
    },
    fr: {
      heading: 'Mille Sunnahs par Jour et Nuit',
      subheading: `Programme chronologique du réveil au coucher couvrant ${TOTAL_DAILY_SUNNAH_REPETITIONS} actes prophétiques quotidiens`,
      completedLabel: 'Accomplies aujourd’hui',
      outOf: `sur ${TOTAL_DAILY_SUNNAH_REPETITIONS} Sunnahs`,
      itemsDone: `${completedIds.length} / ${ALF_SUNNAH_ITEMS.length} rubriques`,
      resetDay: 'Réinitialiser le jour',
      allSlots: 'Toute la journée',
      searchPlaceholder: 'Rechercher une Sunnah ou invocation...',
      repsTag: '{n} / jour',
      repSingle: '1 / jour',
      evidence: 'Source authentique',
      copy: 'Copier',
      copied: 'Copié',
      markDone: 'Marquer accompli',
    },
    en: {
      heading: '1,000+ Sunnahs in the Day & Night',
      subheading: `Chronological daily checklist from waking up until sleep covering ${TOTAL_DAILY_SUNNAH_REPETITIONS} daily Prophetic practices`,
      completedLabel: 'Practiced Today',
      outOf: `out of ${TOTAL_DAILY_SUNNAH_REPETITIONS} Sunnahs`,
      itemsDone: `${completedIds.length} / ${ALF_SUNNAH_ITEMS.length} items`,
      resetDay: 'Reset Today',
      allSlots: 'All Day Stages',
      searchPlaceholder: 'Search a Sunnah or Dua...',
      repsTag: '{n} daily',
      repSingle: '1 daily',
      evidence: 'Hadith Source',
      copy: 'Copy',
      copied: 'Copied',
      markDone: 'Toggle complete',
    },
  }[language];

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPct / 100) * circumference;

  return (
    <section className="space-y-6">
      {/* Progress & Header Card */}
      <div
        className="rounded-3xl p-6 sm:p-8 space-y-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              <SunMedium className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {tLocal.heading}
              </h2>
              <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                {tLocal.subheading}
              </p>
            </div>
          </div>

          {/* Progress Ring */}
          <div
            className="rounded-2xl p-4 flex items-center gap-4 shrink-0"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="var(--border-subtle)"
                  strokeWidth="8"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="var(--accent-gold)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-base font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {formatDigits(progressPct)}%
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                {tLocal.completedLabel}
              </div>
              <div className="text-xl font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                {formatDigits(completedSunnahCount)}
                <span className="text-xs font-normal mx-1.5" style={{ color: 'var(--text-muted)' }}>
                  {tLocal.outOf}
                </span>
              </div>
              <div className="flex items-center gap-3 pt-1">
                <span className="text-xs tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                  {tLocal.itemsDone}
                </span>
                {completedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetDay}
                    className="text-xs font-semibold flex items-center gap-1"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{tLocal.resetDay}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Time Slot Filter + Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setSlotFilter('all')}
              className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0"
              style={{
                backgroundColor: slotFilter === 'all' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: slotFilter === 'all' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                border: `1px solid ${slotFilter === 'all' ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
              }}
            >
              {tLocal.allSlots} ({formatDigits(TOTAL_DAILY_SUNNAH_REPETITIONS)})
            </button>
            {SUNNAH_SLOTS_META.map((slot) => {
              const active = slotFilter === slot.id;
              const slotSum = ALF_SUNNAH_ITEMS.filter((x) => x.slot === slot.id).reduce(
                (s, x) => s + x.dailyRepetitions,
                0
              );
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setSlotFilter(slot.id)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  }}
                >
                  {slot.title[language]} ({formatDigits(slotSum)})
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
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
              placeholder={tLocal.searchPlaceholder}
              className={`w-full min-h-[42px] py-2 rounded-xl text-sm outline-none ${
                language === 'ar' ? 'pr-10 pl-4' : 'pl-10 pr-4'
              }`}
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Sunnah Items List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        {filteredItems.map((item) => {
          const done = completedIds.includes(item.id);
          const slotMeta = SUNNAH_SLOTS_META.find((s) => s.id === item.slot);
          return (
            <article
              key={item.id}
              className="rounded-3xl p-5 flex flex-col justify-between gap-4 transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: `1px solid ${done ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-label={tLocal.markDone}
                    className="flex items-start gap-3 text-start flex-1"
                  >
                    <span
                      className="mt-0.5 shrink-0"
                      style={{ color: done ? 'var(--accent-gold)' : 'var(--text-muted)' }}
                    >
                      {done ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                    </span>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                        <span style={{ color: 'var(--accent-primary)' }}>{slotMeta?.title[language]}</span>
                        <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>·</span>
                        <span className="tabular-nums" style={{ color: 'var(--accent-gold)' }}>
                          {item.dailyRepetitions > 1
                            ? tLocal.repsTag.replace('{n}', formatDigits(item.dailyRepetitions))
                            : tLocal.repSingle}
                        </span>
                      </div>
                      <h3
                        className="text-base font-bold leading-snug"
                        style={{
                          color: 'var(--text-primary)',
                          textDecoration: done ? 'line-through' : 'none',
                          opacity: done ? 0.78 : 1,
                        }}
                      >
                        {item.title[language]}
                      </h3>
                    </div>
                  </button>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {item.description[language]}
                </p>

                {item.dhikrOrDua && (
                  <div
                    className="p-3.5 rounded-2xl text-sm sm:text-base font-arabic-serif leading-loose text-center"
                    dir="rtl"
                    style={{
                      backgroundColor: 'var(--gold-soft)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {item.dhikrOrDua}
                  </div>
                )}
              </div>

              <div
                className="pt-3 flex items-center justify-between gap-2"
                style={{ borderTop: '1px solid var(--border-subtle)' }}
              >
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {tLocal.evidence}: {item.hadithSource[language]}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <ShareActionButton
                    compact
                    language={language}
                    title={item.title[language]}
                    text={`${item.title[language]}\n${item.description[language]}${item.dhikrOrDua ? `\n${item.dhikrOrDua}` : ''}\n(${item.hadithSource[language]})`}
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopy(item)}
                    className="min-h-[34px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {copiedId === item.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === item.id ? tLocal.copied : tLocal.copy}</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
