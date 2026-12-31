import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Globe2,
  MapPin,
  Printer,
  Quote,
  Search,
  Star,
} from 'lucide-react';
import { Language } from '../types';
import { DAILY_DUAL_PERSONALITIES, DailyPersonalityEntry } from '../data/dailyFiguresDual';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import { expandDualPersonalityToFull } from '../utils/fullContentExpander';
import {
  downloadTextFile,
  downloadWordDoc,
  ExportSection,
  printOrSaveAsPdf,
} from '../utils/bookExporter';

interface DailyFiguresViewProps {
  language: Language;
}

export const DailyFiguresView: React.FC<DailyFiguresViewProps> = ({ language }) => {
  // Deterministic daily index based on day of month (1..30)
  const defaultDayIndex = useMemo(() => {
    const dayOfMonth = new Date().getDate();
    return (dayOfMonth - 1) % DAILY_DUAL_PERSONALITIES.length;
  }, []);

  const [selectedIndex, setSelectedIndex] = useState<number>(defaultDayIndex);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const labels = {
    ar: {
      heading: 'كل يوم شخصية إسلامية وشخصية عربية',
      subheading: 'رحلة متجددة يومياً عبر سير القادة والصحابة والعلماء والأدباء والمخترعين في الحضارة الإسلامية والعربية',
      islamicBadge: 'شخصية إسلامية',
      arabBadge: 'شخصية عربية',
      dayLabel: 'اليوم',
      todayBtn: 'شخصية اليوم',
      originLabel: 'الموطن / النشأة',
      specialtyLabel: 'أبرز مجال',
      quoteLabel: 'من أقوالهم ومآثرهم',
      legacyLabel: 'الأثر التاريخي',
      searchPlaceholder: 'ابحث عن شخصية إسلامية أو عربية...',
      browseDays: 'تصفح سلسلة الأيام (٣٠ يوماً)',
      copyText: 'نسخ السيرة',
      copied: 'تم النسخ ✓',
    },
    fr: {
      heading: 'Chaque Jour : Figure Islamique & Figure Arabe',
      subheading: 'Découvrez chaque jour une grande figure spirituelle de l’Islam et un pionnier de la civilisation arabe',
      islamicBadge: 'Figure Islamique',
      arabBadge: 'Figure Arabe',
      dayLabel: 'Jour',
      todayBtn: 'Sélection du jour',
      originLabel: 'Origine',
      specialtyLabel: 'Domaine majeur',
      quoteLabel: 'Parole marquante',
      legacyLabel: 'Héritage durable',
      searchPlaceholder: 'Rechercher une figure islamique ou arabe...',
      browseDays: 'Parcourir les 30 jours',
      copyText: 'Copier la fiche',
      copied: 'Copié ✓',
    },
    en: {
      heading: 'Every Day: An Islamic Figure & an Arab Figure',
      subheading: 'A daily pairing highlighting a luminous personality in Islamic history alongside a trailblazing Arab scholar, poet, or pioneer',
      islamicBadge: 'Islamic Figure',
      arabBadge: 'Arab Figure',
      dayLabel: 'Day',
      todayBtn: 'Today’s Pair',
      originLabel: 'Origin',
      specialtyLabel: 'Specialty',
      quoteLabel: 'Memorable Saying',
      legacyLabel: 'Lasting Legacy',
      searchPlaceholder: 'Search any Islamic or Arab figure...',
      browseDays: 'Browse 30-Day Cycle',
      copyText: 'Copy Profile',
      copied: 'Copied ✓',
    },
  }[language];

  const filteredList = useMemo(() => {
    const q = stripTashkeel(searchQuery);
    if (!q) return DAILY_DUAL_PERSONALITIES;
    return DAILY_DUAL_PERSONALITIES.filter((pair) => {
      const hay = stripTashkeel(
        [
          pair.islamicFigure.name[language],
          pair.islamicFigure.specialty[language],
          pair.islamicFigure.biography[language],
          pair.arabFigure.name[language],
          pair.arabFigure.specialty[language],
          pair.arabFigure.biography[language],
        ].join(' ')
      );
      return hay.includes(q);
    });
  }, [searchQuery, language]);

  const activePair =
    DAILY_DUAL_PERSONALITIES[selectedIndex] ?? DAILY_DUAL_PERSONALITIES[0];

  const getFullStages = (entry: DailyPersonalityEntry) =>
    expandDualPersonalityToFull(entry, language);

  const handleCopyProfile = async (tag: string, entry: DailyPersonalityEntry) => {
    const stages = getFullStages(entry);
    const text = [
      `${entry.name[language]} (${entry.era[language]})`,
      `${entry.specialty[language]} — ${entry.origin[language]}`,
      '',
      ...stages.map((st) => `${st.stageTitle}\n${st.body}`),
    ].join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(tag);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard restriction
    }
  };

  const renderPersonalityCard = (
    kind: 'islamic' | 'arab',
    entry: DailyPersonalityEntry
  ) => {
    const isIslamic = kind === 'islamic';
    const copyKey = `${activePair.id}-${kind}`;
    const isCopied = copiedId === copyKey;
    const accentColor = isIslamic ? 'var(--accent-primary)' : 'var(--accent-gold)';
    const softBg = isIslamic ? 'var(--accent-soft)' : 'var(--gold-soft)';

    return (
      <article
        className="rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-5 relative overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: `1.5px solid ${accentColor}`,
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div
          className="absolute inset-x-0 top-0 h-1.5"
          style={{ backgroundColor: accentColor }}
          aria-hidden="true"
        />

        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: softBg, color: accentColor }}
              >
                {isIslamic ? (
                  <Star className="w-5 h-5" />
                ) : (
                  <Globe2 className="w-5 h-5" />
                )}
              </div>
              <div>
                <span
                  className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-bold"
                  style={{ backgroundColor: softBg, color: accentColor }}
                >
                  {isIslamic ? labels.islamicBadge : labels.arabBadge}
                </span>
                <div className="text-xs mt-1 font-medium" style={{ color: 'var(--text-muted)' }}>
                  {entry.era[language]}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const stages = getFullStages(entry);
                  const sections: ExportSection[] = stages.map((st) => ({
                    title: st.stageTitle,
                    body: st.body,
                  }));
                  printOrSaveAsPdf(
                    entry.name[language],
                    `${entry.era[language]} · ${entry.origin[language]}`,
                    sections,
                    language
                  );
                }}
                className="min-h-[34px] px-2.5 rounded-xl text-xs font-bold flex items-center gap-1"
                style={{ backgroundColor: softBg, color: accentColor }}
              >
                <Printer className="w-3.5 h-3.5" />
                <span>PDF</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const stages = getFullStages(entry);
                  const sections: ExportSection[] = stages.map((st) => ({
                    title: st.stageTitle,
                    body: st.body,
                  }));
                  downloadWordDoc(
                    copyKey,
                    entry.name[language],
                    `${entry.era[language]} · ${entry.origin[language]}`,
                    sections,
                    language
                  );
                }}
                className="min-h-[34px] px-2 rounded-xl text-xs font-semibold flex items-center gap-1"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>DOC</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const stages = getFullStages(entry);
                  const txt = [
                    `${entry.name[language]} (${entry.era[language]})`,
                    `${entry.origin[language]} · ${entry.specialty[language]}`,
                    '='.repeat(40),
                    ...stages.map((st) => `${st.stageTitle}\n${st.body}`),
                  ].join('\n\n');
                  downloadTextFile(`${copyKey}.txt`, txt);
                }}
                className="min-h-[34px] px-2 rounded-xl text-xs font-semibold flex items-center gap-1"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <Download className="w-3.5 h-3.5" />
                <span>TXT</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCopyProfile(copyKey, entry)}
                className="min-h-[34px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: isCopied ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{isCopied ? labels.copied : labels.copyText}</span>
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-xl sm:text-2xl font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
              {entry.name[language]}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" style={{ color: accentColor }} />
                <span>{entry.origin[language]}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5" style={{ color: accentColor }} />
                <span>{entry.specialty[language]}</span>
              </span>
            </div>
          </div>

          {/* Complete Multi-Stage Biography */}
          <div className="space-y-3">
            {getFullStages(entry).map((st, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl space-y-1"
                style={{ backgroundColor: 'var(--bg-surface-alt)' }}
              >
                <div className="text-xs font-bold" style={{ color: accentColor }}>
                  {st.stageTitle}
                </div>
                <p className="font-arabic-serif text-xs sm:text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--text-primary)' }}>
                  {st.body}
                </p>
              </div>
            ))}
          </div>

          <div
            className="p-4 rounded-2xl space-y-1.5"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              borderInlineStart: `3px solid ${accentColor}`,
            }}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: accentColor }}>
              <Quote className="w-3.5 h-3.5" />
              <span>{labels.quoteLabel}</span>
            </div>
            <p className="font-arabic-serif text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              {entry.famousQuote[language]}
            </p>
          </div>
        </div>

        <div
          className="pt-3.5 flex items-start gap-2 text-xs sm:text-sm"
          style={{ borderTop: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}
        >
          <BookOpen className="w-4 h-4 shrink-0 mt-0.5" style={{ color: accentColor }} />
          <div>
            <strong style={{ color: 'var(--text-primary)' }}>{labels.legacyLabel}: </strong>
            <span>{entry.legacy[language]}</span>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section className="space-y-6">
      {/* Header & Controls */}
      <div
        className="rounded-3xl p-6 sm:p-8 space-y-5"
        style={{
          background:
            'linear-gradient(135deg, var(--accent-soft), var(--bg-surface), var(--gold-soft))',
          border: '1.5px solid var(--accent-gold)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
              <CalendarDays className="w-4 h-4" />
              <span>
                {labels.dayLabel} {formatDigits(activePair.dayNumber)} / {formatDigits(DAILY_DUAL_PERSONALITIES.length)}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {labels.heading}
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {labels.subheading}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSelectedIndex(defaultDayIndex)}
              className="min-h-[42px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5"
              style={{
                backgroundColor:
                  selectedIndex === defaultDayIndex ? 'var(--accent-primary)' : 'var(--bg-surface)',
                color:
                  selectedIndex === defaultDayIndex ? 'var(--accent-contrast)' : 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <CalendarDays className="w-4 h-4" />
              <span>{labels.todayBtn}</span>
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous day"
                onClick={() =>
                  setSelectedIndex((prev) =>
                    prev > 0 ? prev - 1 : DAILY_DUAL_PERSONALITIES.length - 1
                  )
                }
                className="min-h-[42px] min-w-[42px] rounded-xl flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {language === 'ar' ? (
                  <ChevronRight className="w-4 h-4" />
                ) : (
                  <ChevronLeft className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                aria-label="Next day"
                onClick={() =>
                  setSelectedIndex((prev) => (prev + 1) % DAILY_DUAL_PERSONALITIES.length)
                }
                className="min-h-[42px] min-w-[42px] rounded-xl flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {language === 'ar' ? (
                  <ChevronLeft className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Search Input */}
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
            placeholder={labels.searchPlaceholder}
            aria-label={labels.searchPlaceholder}
            className={`w-full min-h-[44px] py-2 rounded-xl text-sm outline-none ${
              language === 'ar' ? 'pr-10 pl-4' : 'pl-10 pr-4'
            }`}
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          />
        </div>
      </div>

      {/* Featured Active Dual Pair */}
      {!searchQuery.trim() && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          {renderPersonalityCard('islamic', activePair.islamicFigure)}
          {renderPersonalityCard('arab', activePair.arabFigure)}
        </div>
      )}

      {/* Search Results or 30-Day Quick Selector */}
      {searchQuery.trim() ? (
        <div className="space-y-6">
          {filteredList.map((pair) => (
            <div key={pair.id} className="space-y-3">
              <div className="text-xs font-bold px-2" style={{ color: 'var(--accent-gold)' }}>
                {labels.dayLabel} {formatDigits(pair.dayNumber)}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
                {renderPersonalityCard('islamic', pair.islamicFigure)}
                {renderPersonalityCard('arab', pair.arabFigure)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          className="rounded-3xl p-5 sm:p-6 space-y-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
            {labels.browseDays}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
            {DAILY_DUAL_PERSONALITIES.map((pair, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={pair.id}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className="p-2.5 rounded-2xl text-start transition-all"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <div className="text-[10px] font-bold opacity-80">
                    {labels.dayLabel} {formatDigits(pair.dayNumber)}
                  </div>
                  <div className="text-xs font-bold truncate mt-0.5">
                    {pair.islamicFigure.name[language]}
                  </div>
                  <div className="text-[11px] truncate opacity-85">
                    {pair.arabFigure.name[language]}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
