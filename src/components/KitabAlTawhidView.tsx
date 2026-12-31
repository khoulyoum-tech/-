import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileCode2,
  FileText,
  Printer,
  ScrollText,
  Search,
} from 'lucide-react';
import { Language } from '../types';
import { KITAB_AL_TAWHID_CHAPTERS, TawhidChapter } from '../data/kitabAlTawhid';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import {
  downloadHtmlEbook,
  downloadTextFile,
  downloadWordDoc,
  ExportSection,
  printOrSaveAsPdf,
} from '../utils/bookExporter';
import { SectionListManager } from './SectionListManager';
import {
  SectionListPreference,
  applySectionListPref,
  loadSectionListPref,
} from '../utils/sectionListPrefs';

interface KitabAlTawhidViewProps {
  language: Language;
  canManageVisibility?: boolean;
}

export const KitabAlTawhidView: React.FC<KitabAlTawhidViewProps> = ({ language, canManageVisibility = false }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string>(KITAB_AL_TAWHID_CHAPTERS[0].id);
  const [readChapters, setReadChapters] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_tawhid_read');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [listPref, setListPref] = useState<SectionListPreference>(() =>
    loadSectionListPref('corner_tawhid_list')
  );

  useEffect(() => {
    try {
      localStorage.setItem('maalem_tawhid_read', JSON.stringify(readChapters));
    } catch {
      // ignore
    }
  }, [readChapters]);

  const filteredChapters = useMemo(() => {
    const q = stripTashkeel(searchQuery.trim());
    const matching = !q
      ? KITAB_AL_TAWHID_CHAPTERS
      : KITAB_AL_TAWHID_CHAPTERS.filter((ch) => {
          const hay = stripTashkeel(
            `${ch.title.ar} ${ch.title.fr} ${ch.title.en} ${ch.explanation[language]} ${ch.quranProof.arabic} ${ch.hadithProof.arabic} ${ch.masail[language].join(' ')}`
          );
          return hay.includes(q);
        });
    return applySectionListPref(matching, listPref);
  }, [searchQuery, language, listPref]);

  const toggleRead = (id: string) => {
    setReadChapters((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCopyChapter = async (ch: TawhidChapter) => {
    const content = [
      ch.title[language],
      ch.quranProof.arabic,
      ch.hadithProof.arabic,
      ch.explanation[language],
      ...ch.masail[language].map((m, idx) => `${idx + 1}. ${m}`),
    ].join('\n\n');
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(ch.id);
      window.setTimeout(() => setCopiedId((cur) => (cur === ch.id ? null : cur)), 1800);
    } catch {
      // ignore
    }
  };

  const buildTawhidSections = (): ExportSection[] =>
    KITAB_AL_TAWHID_CHAPTERS.map((ch) => ({
      title: `${ch.number}. ${ch.title[language]}`,
      body: `${labels.quranLabel}: ${ch.quranProof.arabic} (${ch.quranProof.reference})\n\n${labels.hadithLabel}: ${ch.hadithProof.arabic} (${ch.hadithProof.source})\n\n${ch.explanation[language]}`,
      notes: ch.masail[language],
      notesHeading: labels.masailLabel,
    }));

  const handleDownloadFullTawhid = () => {
    const lines = [
      labels.heading,
      labels.subheading,
      '='.repeat(48),
      '',
      ...KITAB_AL_TAWHID_CHAPTERS.flatMap((ch) => [
        `${ch.number}. ${ch.title[language]}`,
        '-'.repeat(36),
        `${labels.quranLabel}: ${ch.quranProof.arabic} (${ch.quranProof.reference})`,
        `${labels.hadithLabel}: ${ch.hadithProof.arabic} (${ch.hadithProof.source})`,
        `${labels.explanationLabel}: ${ch.explanation[language]}`,
        ...ch.masail[language].map((m, idx) => `• (${idx + 1}) ${m}`),
        '',
      ]),
    ].join('\n');
    downloadTextFile(`kitab-al-tawhid-${language}.txt`, lines);
  };

  const labels = {
    ar: {
      heading: 'كتاب التوحيد الذي هو حق الله على العبيد',
      subheading: 'تأليف الإمام المجدد محمد بن عبد الوهاب رحمه الله — عرض منهجي بالأدلة من الكتاب والسنة وأهم المسائل',
      searchPlaceholder: 'ابحث في أبواب كتاب التوحيد أو المسائل والأدلة...',
      progressLabel: 'الأبواب المدروسة:',
      quranLabel: 'الدليل من القرآن الكريم',
      hadithLabel: 'الدليل من السنة النبوية',
      explanationLabel: 'خلاصة الباب وشرحه',
      masailLabel: 'فيه مسائل عظيمة:',
      markRead: 'إتمام دراسة الباب',
      readDone: 'تمت الدراسة ✓',
      copyBtn: 'نسخ الباب',
      copiedBtn: 'تم النسخ ✓',
      noResults: 'لم يتم العثور على أبواب مطابقة لبحثك.',
    },
    fr: {
      heading: 'Kitab at-Tawhid (Le Livre de l’Unicité d’Allah)',
      subheading: 'Par l’Imam Mouhammad ibn Abd al-Wahhab — Preuves du Coran, de la Sunnah et enseignements clés',
      searchPlaceholder: 'Rechercher un chapitre ou un enseignement...',
      progressLabel: 'Chapitres étudiés :',
      quranLabel: 'Preuve du Noble Coran',
      hadithLabel: 'Preuve de la Sunnah Prophétique',
      explanationLabel: 'Explication & Synthèse',
      masailLabel: 'Enseignements majeurs (Masa’il) :',
      markRead: 'Marquer comme étudié',
      readDone: 'Étudié ✓',
      copyBtn: 'Copier',
      copiedBtn: 'Copié ✓',
      noResults: 'Aucun chapitre trouvé.',
    },
    en: {
      heading: 'Kitab al-Tawhid (The Book of Monotheism)',
      subheading: 'By Imam Muhammad ibn Abd al-Wahhab — Quranic verses, authentic Hadiths, and key scholarly takeaways',
      searchPlaceholder: 'Search chapters, proofs, or key points...',
      progressLabel: 'Chapters Studied:',
      quranLabel: 'Quranic Evidence',
      hadithLabel: 'Prophetic Hadith Evidence',
      explanationLabel: 'Chapter Summary & Explanation',
      masailLabel: 'Key Takeaways (Masail):',
      markRead: 'Mark as Studied',
      readDone: 'Studied ✓',
      copyBtn: 'Copy Chapter',
      copiedBtn: 'Copied ✓',
      noResults: 'No matching chapters found.',
    },
  }[language];

  const pct = Math.round((readChapters.length / KITAB_AL_TAWHID_CHAPTERS.length) * 100);

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div
        className="rounded-3xl p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              <BookOpenCheck className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-arabic-serif text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {labels.heading}
              </h2>
              <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {labels.subheading}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              className="px-4 py-2 rounded-2xl text-xs font-bold tabular-nums"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
            >
              {labels.progressLabel} {formatDigits(readChapters.length)} / {formatDigits(KITAB_AL_TAWHID_CHAPTERS.length)} ({formatDigits(pct)}%)
            </div>
            <button
              type="button"
              onClick={() =>
                printOrSaveAsPdf(labels.heading, labels.subheading, buildTawhidSections(), language)
              }
              className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-contrast)',
              }}
            >
              <Printer className="w-4 h-4" />
              <span>{language === 'ar' ? 'حفظ PDF' : 'Save PDF'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                downloadWordDoc(
                  `kitab-al-tawhid-${language}.doc`,
                  labels.heading,
                  labels.subheading,
                  buildTawhidSections(),
                  language
                )
              }
              className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
            >
              <FileText className="w-4 h-4" />
              <span>DOC</span>
            </button>
            <button
              type="button"
              onClick={() =>
                downloadHtmlEbook(
                  `kitab-al-tawhid-${language}.html`,
                  labels.heading,
                  labels.subheading,
                  buildTawhidSections(),
                  language
                )
              }
              className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
            >
              <FileCode2 className="w-4 h-4" />
              <span>HTML</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadFullTawhid}
              className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
            >
              <Download className="w-4 h-4" />
              <span>TXT</span>
            </button>
          </div>
        </div>

        <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${pct}%`, backgroundColor: 'var(--accent-primary)' }}
          />
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 absolute top-1/2 -translate-y-1/2 pointer-events-none"
            style={{
              color: 'var(--text-muted)',
              right: language === 'ar' ? '12px' : undefined,
              left: language !== 'ar' ? '12px' : undefined,
            }}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={labels.searchPlaceholder}
            aria-label={labels.searchPlaceholder}
            className={`w-full min-h-[44px] py-2 rounded-xl text-xs sm:text-sm outline-none ${
              language === 'ar' ? 'pr-9 pl-4' : 'pl-9 pr-4'
            }`}
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          />
        </div>

        <SectionListManager
          scopeKey="corner_tawhid_list"
          language={language}
          title={{ ar: 'أبواب كتاب التوحيد', fr: 'du Tawhid', en: 'Tawhid Chapters' }}
          items={KITAB_AL_TAWHID_CHAPTERS.map((ch) => ({ id: ch.id, label: ch.title[language] }))}
          onPrefChange={setListPref}
          canManageVisibility={canManageVisibility}
        />
      </div>

      {/* Chapters List */}
      {filteredChapters.length === 0 ? (
        <div
          className="rounded-3xl p-10 text-center text-sm"
          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-muted)' }}
        >
          {labels.noResults}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredChapters.map((ch) => {
            const isOpen = expandedId === ch.id;
            const isRead = readChapters.includes(ch.id);

            return (
              <article
                key={ch.id}
                className="rounded-3xl overflow-hidden transition-all"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: `1.5px solid ${isRead ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? '' : ch.id)}
                  aria-expanded={isOpen}
                  className="w-full p-5 sm:p-6 flex items-center justify-between gap-3 text-start"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold tabular-nums shrink-0"
                      style={{
                        backgroundColor: isRead ? 'var(--accent-primary)' : 'var(--gold-soft)',
                        color: isRead ? 'var(--accent-contrast)' : 'var(--accent-gold)',
                      }}
                    >
                      {formatDigits(ch.number)}
                    </span>
                    <h3 className="font-arabic-serif text-base sm:text-lg font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
                      {ch.title[language]}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isRead && (
                      <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                    )}
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                    ) : (
                      <ChevronDown className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div
                    className="px-5 pb-5 sm:px-6 sm:pb-6 space-y-4 pt-3"
                    style={{ borderTop: '1px solid var(--border-subtle)' }}
                  >
                    {/* Quranic Proof */}
                    <div
                      className="rounded-2xl p-4 space-y-1.5"
                      style={{ backgroundColor: 'var(--gold-soft)', border: '1px solid var(--accent-gold)' }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                        <span>{labels.quranLabel}</span>
                        <span>{ch.quranProof.reference}</span>
                      </div>
                      <p dir="rtl" className="font-arabic-serif text-base sm:text-lg font-bold leading-loose text-right" style={{ color: 'var(--text-primary)' }}>
                        {ch.quranProof.arabic}
                      </p>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {ch.quranProof.translation[language]}
                      </p>
                    </div>

                    {/* Hadith Proof */}
                    <div
                      className="rounded-2xl p-4 space-y-1.5"
                      style={{ backgroundColor: 'var(--bg-surface-alt)' }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                        <span>{labels.hadithLabel}</span>
                        <span>{ch.hadithProof.source}</span>
                      </div>
                      <p dir="rtl" className="font-arabic-serif text-base leading-loose text-right" style={{ color: 'var(--text-primary)' }}>
                        {ch.hadithProof.arabic}
                      </p>
                      {language !== 'ar' && (
                        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                          {ch.hadithProof.translation[language]}
                        </p>
                      )}
                    </div>

                    {/* Explanation */}
                    <div className="space-y-1">
                      <div className="text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                        {labels.explanationLabel}
                      </div>
                      <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {ch.explanation[language]}
                      </p>
                    </div>

                    {/* Masail (Benefits) */}
                    <div
                      className="rounded-2xl p-4 space-y-2"
                      style={{ backgroundColor: 'var(--accent-soft)' }}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                        <ScrollText className="w-4 h-4" />
                        <span>{labels.masailLabel}</span>
                      </div>
                      <ul className="space-y-1.5 text-xs sm:text-sm" style={{ color: 'var(--text-primary)' }}>
                        {ch.masail[language].map((m, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="font-bold tabular-nums" style={{ color: 'var(--accent-gold)' }}>
                              {formatDigits(idx + 1)}.
                            </span>
                            <span>{m}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => void handleCopyChapter(ch)}
                        className="min-h-[44px] px-4 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        {copiedId === ch.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        <span>{copiedId === ch.id ? labels.copiedBtn : labels.copyBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleRead(ch.id)}
                        className="min-h-[44px] px-5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2"
                        style={{
                          backgroundColor: isRead ? 'var(--accent-primary)' : 'var(--gold-soft)',
                          color: isRead ? 'var(--accent-contrast)' : 'var(--accent-gold)',
                        }}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{isRead ? labels.readDone : labels.markRead}</span>
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}

          {listPref.customItems.map((c) => (
            <article
              key={c.id}
              className="rounded-3xl p-5 sm:p-6 space-y-2"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1.5px solid var(--accent-gold)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-arabic-serif text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  {c.title}
                </h3>
                {c.subtitle && (
                  <span className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                    {c.subtitle}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {c.body}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
