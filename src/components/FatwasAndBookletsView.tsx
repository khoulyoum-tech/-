import React, { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Download,
  FileText,
  Maximize2,
  Printer,
  Scale,
  Search,
  X,
} from 'lucide-react';
import {
  FatwaCategoryId,
  FatwaItem,
  Language,
  ScholarBooklet,
  ScholarId,
} from '../types';
import { FATWAS_COLLECTION, SCHOLARS_BOOKLETS } from '../data/scholarsAndCorners';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import {
  downloadTextFile,
  downloadWordDoc,
  ExportSection,
  printOrSaveAsPdf,
} from '../utils/bookExporter';
import { useHistoryBackStep } from '../utils/appHistory';
import { ShaarawiLessonsView } from './ShaarawiLessonsView';
import { CleanWebReaderHub, ISLAMWEB_PRESETS, MIDAD_PRESETS } from './CleanWebReaderHub';

interface FatwasAndBookletsViewProps {
  language: Language;
  mode: 'fatwas' | 'booklets';
  initialScholar?: ScholarFilterId;
}

type ScholarFilterId = 'all' | 'both_classic' | ScholarId;
const FATWAS_PER_PAGE = 20;

export const FatwasAndBookletsView: React.FC<FatwasAndBookletsViewProps> = ({
  language,
  mode,
  initialScholar = 'all',
}) => {
  const [scholarFilter, setScholarFilter] = useState<ScholarFilterId>(initialScholar);
  const [categoryFilter, setCategoryFilter] = useState<FatwaCategoryId>('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedFatwaId, setExpandedFatwaId] = useState<string | null>(FATWAS_COLLECTION[0].id);
  const [savedFatwaIds, setSavedFatwaIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_saved_fatwas');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [activeBooklet, setActiveBooklet] = useState<ScholarBooklet | null>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [readFullBookletMode, setReadFullBookletMode] = useState(false);
  const [activeFatwa, setActiveFatwa] = useState<FatwaItem | null>(null);
  const [copiedFatwa, setCopiedFatwa] = useState(false);
  const [externalReader, setExternalReader] = useState<'none' | 'islamweb' | 'midad'>('none');

  useHistoryBackStep(Boolean(activeBooklet), () => setActiveBooklet(null));
  useHistoryBackStep(Boolean(activeFatwa), () => setActiveFatwa(null));

  useEffect(() => {
    setCurrentPage(1);
  }, [scholarFilter, categoryFilter, savedOnly, searchQuery, mode]);

  const handleCopyFatwa = async (fatwa: FatwaItem) => {
    try {
      await navigator.clipboard.writeText(
        `${fatwa.question[language]}\n\n${fatwa.answer[language]}\n\n${fatwa.evidence[language]}\n— ${fatwa.source[language]}`
      );
      setCopiedFatwa(true);
      setTimeout(() => setCopiedFatwa(false), 1800);
    } catch {
      // ignore
    }
  };

  const toggleSaveFatwa = (id: string) => {
    setSavedFatwaIds((prev) => {
      const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id];
      try {
        localStorage.setItem('maalem_saved_fatwas', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const scholarLabel = (s: ScholarId) => {
    switch (s) {
      case 'ibn_baz':
        return {
          ar: 'الشيخ عبد العزيز بن باز رحمه الله',
          fr: 'Cheikh Abd al-Aziz Ibn Baz',
          en: 'Sheikh Abd al-Aziz Ibn Baz',
        }[language];
      case 'ibn_uthaymeen':
        return {
          ar: 'الشيخ محمد بن صالح العثيمين رحمه الله',
          fr: 'Cheikh Muhammad Ibn Uthaymeen',
          en: 'Sheikh Muhammad Ibn Uthaymeen',
        }[language];
      case 'ibn_taymiyyah':
        return {
          ar: 'شيخ الإسلام ابن تيمية رحمه الله',
          fr: 'Cheikh al-Islam Ibn Taymiyyah',
          en: 'Sheikh al-Islam Ibn Taymiyyah',
        }[language];
      case 'ibn_qayyim':
        return {
          ar: 'الإمام ابن قيم الجوزية رحمه الله',
          fr: 'Imam Ibn al-Qayyim',
          en: 'Imam Ibn al-Qayyim',
        }[language];
      case 'al_shaarawi':
        return {
          ar: 'الشيخ محمد متولي الشعراوي رحمه الله',
          fr: 'Cheikh Muhammad Metwally Al-Shaarawi',
          en: 'Sheikh Muhammad Metwally Al-Shaarawi',
        }[language];
      case 'al_fawzan':
        return {
          ar: 'الشيخ صالح بن فوزان الفوزان حفظه الله',
          fr: 'Cheikh Saleh al-Fawzan',
          en: 'Sheikh Saleh al-Fawzan',
        }[language];
      case 'al_albani':
        return {
          ar: 'الإمام محمد ناصر الدين الألباني رحمه الله',
          fr: 'Imam Muhammad Nasir ad-Din al-Albani',
          en: 'Imam Muhammad Nasir ad-Din al-Albani',
        }[language];
    }
  };

  const categories: { id: FatwaCategoryId; label: Record<Language, string> }[] = [
    { id: 'all', label: { ar: 'جميع الأبواب', fr: 'Toutes', en: 'All Topics' } },
    { id: 'aqidah', label: { ar: 'العقيدة والتوحيد', fr: 'Croyance', en: 'Creed' } },
    { id: 'tahara', label: { ar: 'الطهارة', fr: 'Purification', en: 'Tahara' } },
    { id: 'prayer', label: { ar: 'الصلاة', fr: 'Prière', en: 'Prayer' } },
    { id: 'fasting', label: { ar: 'الصيام', fr: 'Jeûne', en: 'Fasting' } },
    { id: 'zakat', label: { ar: 'الزكاة والصدقة', fr: 'Zakat', en: 'Zakat' } },
    { id: 'hajj', label: { ar: 'الحج والعمرة', fr: 'Hajj & Omra', en: 'Hajj & Umrah' } },
    { id: 'family', label: { ar: 'الأسرة والمرأة', fr: 'Famille & Femme', en: 'Family & Women' } },
    { id: 'muamalat', label: { ar: 'المعاملات والآداب', fr: 'Transactions & Éthique', en: 'Transactions & Ethics' } },
  ];

  const scholarCounts = useMemo(() => {
    const counts: Record<ScholarFilterId, number> = {
      all: FATWAS_COLLECTION.length,
      both_classic: 0,
      ibn_baz: 0,
      ibn_uthaymeen: 0,
      ibn_taymiyyah: 0,
      ibn_qayyim: 0,
      al_shaarawi: 0,
      al_fawzan: 0,
      al_albani: 0,
    };
    for (const f of FATWAS_COLLECTION) {
      counts[f.scholar] = (counts[f.scholar] || 0) + 1;
      if (f.scholar === 'ibn_baz' || f.scholar === 'ibn_uthaymeen') {
        counts.both_classic += 1;
      }
    }
    return counts;
  }, []);

  const q = stripTashkeel(searchQuery);

  const filteredFatwas = useMemo(() => {
    return FATWAS_COLLECTION.filter((f) => {
      if (scholarFilter === 'both_classic') {
        if (f.scholar !== 'ibn_baz' && f.scholar !== 'ibn_uthaymeen') return false;
      } else if (scholarFilter !== 'all' && f.scholar !== scholarFilter) {
        return false;
      }
      if (categoryFilter !== 'all' && f.category !== categoryFilter) return false;
      if (savedOnly && !savedFatwaIds.includes(f.id)) return false;
      if (!q) return true;
      return stripTashkeel(
        `${f.question[language]} ${f.answer[language]} ${f.evidence[language]} ${f.source[language]}`
      ).includes(q);
    });
  }, [scholarFilter, categoryFilter, savedOnly, savedFatwaIds, q, language]);

  const totalPages = Math.max(1, Math.ceil(filteredFatwas.length / FATWAS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedFatwas = useMemo(() => {
    const start = (safePage - 1) * FATWAS_PER_PAGE;
    return filteredFatwas.slice(start, start + FATWAS_PER_PAGE);
  }, [filteredFatwas, safePage]);

  const filteredBooklets = useMemo(() => {
    return SCHOLARS_BOOKLETS.filter((b) => {
      if (scholarFilter !== 'all' && scholarFilter !== 'both_classic' && b.scholar !== scholarFilter) {
        return false;
      }
      if (!q) return true;
      return stripTashkeel(`${b.title[language]} ${b.summary[language]}`).includes(q);
    });
  }, [scholarFilter, q, language]);

  const buildBookletExportSections = (booklet: ScholarBooklet): ExportSection[] =>
    booklet.chapters.map((ch) => ({
      title: ch.title[language],
      body: ch.content[language],
      notes: [ch.keyTakeaway[language]],
    }));

  const handleDownloadBooklet = (booklet: ScholarBooklet) => {
    const lines = [
      booklet.title[language],
      booklet.subtitle[language],
      '='.repeat(40),
      booklet.summary[language],
      '',
      ...booklet.chapters.flatMap((ch, idx) => [
        `${idx + 1}. ${ch.title[language]}`,
        '-'.repeat(30),
        ch.content[language],
        `• ${ch.keyTakeaway[language]}`,
        '',
      ]),
    ].join('\n');
    downloadTextFile(`${booklet.id}.txt`, lines);
  };

  const tLocal = {
    ar: {
      fatwaHeading: 'الفتاوى',
      fatwaSub: `أكثر من ${formatDigits(FATWAS_COLLECTION.length)} فتوى شرعية ومسائل محققة بالدليل من الكتاب والسنة وأقوال كبار العلماء`,
      bookletHeading: 'كتيبات ودروس المشايخ والعلماء (ابن تيمية · ابن القيم · ابن باز · ابن عثيمين · الشعراوي · الألباني · الفوزان)',
      bookletSub: 'مؤلفات ورسائل كبار العلماء، وخواطر وتفسير الشيخ محمد متولي الشعراوي مرئية وصوتية في مكان واحد',
      allScholars: 'جميع المشايخ',
      bothClassic: 'الشيخان (ابن باز وابن عثيمين)',
      ibnTaymiyyah: 'شيخ الإسلام ابن تيمية',
      ibnQayyim: 'الإمام ابن القيم',
      ibnBaz: 'الشيخ ابن باز',
      ibnUth: 'الشيخ ابن عثيمين',
      alShaarawi: 'الشيخ الشعراوي (دروس وخواطر)',
      alFawzan: 'الشيخ صالح الفوزان',
      alAlbani: 'الإمام الألباني',
      searchPlaceholder: 'ابحث في الفتاوى والأحاديث والكتيبات...',
      evidence: 'الدليل الشرعي',
      source: 'المصدر',
      readBooklet: 'قراءة الكتيب',
      downloadBooklet: 'تنزيل نصي',
      chaptersCount: '{n} فصول',
      pagesEst: '~{n} صفحة',
      takeaway: 'خلاصة الفصل',
      closeReader: 'إغلاق',
      savedLabel: 'محفوظة',
      saveLabel: 'حفظ',
      savedFilter: 'المحفوظة فقط',
      resultsCount: 'النتائج: {n}',
      pageOf: 'صفحة {p} من {total}',
      prevPage: 'السابق',
      nextPage: 'التالي',
      emptyMsg: 'لا توجد نتائج مطابقة للبحث أو التصفية الحالية.',
    },
    fr: {
      fatwaHeading: 'Fatawa',
      fatwaSub: `Plus de ${FATWAS_COLLECTION.length} avis et preuves authentiques fondés sur le Coran et la Sunnah`,
      bookletHeading: 'Savants, Épîtres & Cours (Ibn Taymiyyah · Ibn al-Qayyim · Ibn Baz · Ibn Uthaymeen · Al-Shaarawi · Al-Albani · Al-Fawzan)',
      bookletSub: 'Épîtres classiques et leçons audio-vidéo du Cheikh Al-Shaarawi réunies dans un même espace',
      allScholars: 'Tous les savants',
      bothClassic: 'Ibn Baz & Ibn Uthaymeen',
      ibnTaymiyyah: 'Ibn Taymiyyah',
      ibnQayyim: 'Ibn al-Qayyim',
      ibnBaz: 'Cheikh Ibn Baz',
      ibnUth: 'Cheikh Ibn Uthaymeen',
      alShaarawi: 'Cheikh Al-Shaarawi',
      alFawzan: 'Cheikh Saleh al-Fawzan',
      alAlbani: 'Imam al-Albani',
      searchPlaceholder: 'Rechercher une fatwa, un hadith ou un livret...',
      evidence: 'Preuve scripturaire',
      source: 'Référence',
      readBooklet: 'Lire le livret',
      downloadBooklet: 'Télécharger (.txt)',
      chaptersCount: '{n} chapitres',
      pagesEst: '~{n} pages',
      takeaway: 'Point clé',
      closeReader: 'Fermer',
      savedLabel: 'Enregistrée',
      saveLabel: 'Enregistrer',
      savedFilter: 'Enregistrées',
      resultsCount: 'Résultats : {n}',
      pageOf: 'Page {p} / {total}',
      prevPage: 'Précédent',
      nextPage: 'Suivant',
      emptyMsg: 'Aucun résultat ne correspond à ce filtre.',
    },
    en: {
      fatwaHeading: 'Fatwas',
      fatwaSub: `Over ${FATWAS_COLLECTION.length} verified Islamic rulings grounded in Quran and authentic Sunnah`,
      bookletHeading: 'Scholars & Treatises (Ibn Taymiyyah · Ibn al-Qayyim · Ibn Baz · Ibn Uthaymeen · Al-Shaarawi · Al-Albani · Al-Fawzan)',
      bookletSub: 'Structured classical treatises alongside Sheikh Al-Shaarawi’s verified audio & video Tafsir lessons',
      allScholars: 'All Scholars',
      bothClassic: 'Ibn Baz & Ibn Uthaymeen',
      ibnTaymiyyah: 'Ibn Taymiyyah',
      ibnQayyim: 'Ibn al-Qayyim',
      ibnBaz: 'Sheikh Ibn Baz',
      ibnUth: 'Sheikh Ibn Uthaymeen',
      alShaarawi: 'Sheikh Al-Shaarawi',
      alFawzan: 'Sheikh Saleh al-Fawzan',
      alAlbani: 'Imam al-Albani',
      searchPlaceholder: 'Search fatwas, Sahih rulings, or booklets...',
      evidence: 'Evidence',
      source: 'Reference',
      readBooklet: 'Read Booklet',
      downloadBooklet: 'Download (.txt)',
      chaptersCount: '{n} chapters',
      pagesEst: '~{n} pages',
      takeaway: 'Key Takeaway',
      closeReader: 'Close',
      savedLabel: 'Saved',
      saveLabel: 'Save',
      savedFilter: 'Saved only',
      resultsCount: 'Results: {n}',
      pageOf: 'Page {p} of {total}',
      prevPage: 'Previous',
      nextPage: 'Next',
      emptyMsg: 'No entries match your current filter or search.',
    },
  }[language];

  const bookletCountByScholar = useMemo(() => {
    const map: Record<ScholarFilterId, number> = {
      all: SCHOLARS_BOOKLETS.length,
      both_classic: 0,
      ibn_baz: 0,
      ibn_uthaymeen: 0,
      ibn_taymiyyah: 0,
      ibn_qayyim: 0,
      al_shaarawi: 0,
      al_fawzan: 0,
      al_albani: 0,
    };
    for (const b of SCHOLARS_BOOKLETS) {
      map[b.scholar] = (map[b.scholar] || 0) + 1;
      if (b.scholar === 'ibn_baz' || b.scholar === 'ibn_uthaymeen') {
        map.both_classic += 1;
      }
    }
    return map;
  }, []);

  const scholarTabs: { id: ScholarFilterId; label: string; count?: number }[] =
    mode === 'fatwas'
      ? [
          { id: 'all', label: tLocal.allScholars, count: scholarCounts.all },
          { id: 'both_classic', label: tLocal.bothClassic, count: scholarCounts.both_classic },
          { id: 'ibn_baz', label: tLocal.ibnBaz, count: scholarCounts.ibn_baz },
          { id: 'ibn_uthaymeen', label: tLocal.ibnUth, count: scholarCounts.ibn_uthaymeen },
          { id: 'al_fawzan', label: tLocal.alFawzan, count: scholarCounts.al_fawzan },
          { id: 'al_albani', label: tLocal.alAlbani, count: scholarCounts.al_albani },
        ]
      : [
          { id: 'all', label: tLocal.allScholars, count: bookletCountByScholar.all },
          { id: 'ibn_taymiyyah', label: tLocal.ibnTaymiyyah, count: bookletCountByScholar.ibn_taymiyyah },
          { id: 'ibn_qayyim', label: tLocal.ibnQayyim, count: bookletCountByScholar.ibn_qayyim },
          { id: 'ibn_baz', label: tLocal.ibnBaz, count: bookletCountByScholar.ibn_baz },
          { id: 'ibn_uthaymeen', label: tLocal.ibnUth, count: bookletCountByScholar.ibn_uthaymeen },
          { id: 'al_shaarawi', label: tLocal.alShaarawi, count: bookletCountByScholar.al_shaarawi },
          { id: 'al_albani', label: tLocal.alAlbani, count: bookletCountByScholar.al_albani },
          { id: 'al_fawzan', label: tLocal.alFawzan, count: bookletCountByScholar.al_fawzan },
        ];

  return (
    <section className="space-y-6">
      {/* Header + Scholar Filter + Search */}
      <div
        className="rounded-3xl p-6 sm:p-8 space-y-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              {mode === 'fatwas' ? <Scale className="w-5 h-5" /> : <BookMarked className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {mode === 'fatwas' ? tLocal.fatwaHeading : tLocal.bookletHeading}
              </h2>
              <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                {mode === 'fatwas' ? tLocal.fatwaSub : tLocal.bookletSub}
              </p>
            </div>
          </div>

          <div className="relative w-full lg:w-80 shrink-0">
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
        </div>

        {/* Scholar Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {scholarTabs.map((sch) => {
            const active = scholarFilter === sch.id;
            return (
              <button
                key={sch.id}
                type="button"
                onClick={() => setScholarFilter(sch.id)}
                className="min-h-[42px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors flex items-center gap-2"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                }}
              >
                <span>{sch.label}</span>
                {typeof sch.count === 'number' && (
                  <span
                    className="px-2 py-0.5 rounded-lg text-[11px] font-bold tabular-nums"
                    style={{
                      backgroundColor: active ? 'rgba(255,255,255,0.18)' : 'var(--bg-surface)',
                      color: active ? 'var(--accent-contrast)' : 'var(--accent-gold)',
                    }}
                  >
                    {formatDigits(sch.count)}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Topic Filter & Saved Toggle (Fatwas Mode) */}
        {mode === 'fatwas' && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 flex-1 min-w-0">
              {categories.map((cat) => {
                const active = categoryFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--gold-soft)' : 'transparent',
                      color: active ? 'var(--accent-gold)' : 'var(--text-muted)',
                      border: `1px solid ${active ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    {cat.label[language]}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSavedOnly((v) => !v)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                style={{
                  backgroundColor: savedOnly ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                  color: savedOnly ? 'var(--accent-gold)' : 'var(--text-secondary)',
                  border: `1px solid ${savedOnly ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                }}
              >
                <Bookmark className="w-3.5 h-3.5" fill={savedOnly ? 'currentColor' : 'none'} />
                <span>{tLocal.savedFilter}</span>
                <span className="tabular-nums">({formatDigits(savedFatwaIds.length)})</span>
              </button>

              <span
                className="px-3 py-1.5 rounded-xl text-xs font-semibold tabular-nums"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-muted)',
                }}
              >
                {tLocal.resultsCount.replace('{n}', formatDigits(filteredFatwas.length))}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Zero-Ad Offline External Islamic Sources (Islamweb & Midad) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setExternalReader((v) => (v === 'islamweb' ? 'none' : 'islamweb'))}
            className="min-h-[38px] px-4 rounded-xl text-xs font-extrabold border cursor-pointer transition"
            style={{
              backgroundColor: externalReader === 'islamweb' ? '#047857' : 'var(--bg-surface)',
              color: externalReader === 'islamweb' ? '#FFFFFF' : 'var(--text-primary)',
              borderColor: externalReader === 'islamweb' ? '#047857' : 'var(--border-subtle)',
            }}
          >
            {externalReader === 'islamweb' ? 'إخفاء إسلام ويب (بدون إعلانات)' : 'تصفح فتاوى ومكتبة إسلام ويب (بدون إعلانات)'}
          </button>
          <button
            type="button"
            onClick={() => setExternalReader((v) => (v === 'midad' ? 'none' : 'midad'))}
            className="min-h-[38px] px-4 rounded-xl text-xs font-extrabold border cursor-pointer transition"
            style={{
              backgroundColor: externalReader === 'midad' ? '#1D4ED8' : 'var(--bg-surface)',
              color: externalReader === 'midad' ? '#FFFFFF' : 'var(--text-primary)',
              borderColor: externalReader === 'midad' ? '#1D4ED8' : 'var(--border-subtle)',
            }}
          >
            {externalReader === 'midad' ? 'إخفاء موقع مداد (بدون إعلانات)' : 'تصفح فتاوى ودروس مداد (بدون إعلانات)'}
          </button>
        </div>

        {externalReader === 'islamweb' && (
          <CleanWebReaderHub
            siteId="islamweb"
            title="شبكة إسلام ويب (islamweb.net) — بدون إعلانات وأوفلاين"
            subtitle="مركز الفتوى، الاستشارات، المقالات، المكتبة الإسلامية، الصوتيات، السيرة النبوية وركن البنين والبنات مع الحفظ التلقائي بدون إنترنت."
            accentColor="#047857"
            presets={ISLAMWEB_PRESETS}
            autoLoadFirst
          />
        )}

        {externalReader === 'midad' && (
          <CleanWebReaderHub
            siteId="midad"
            title="موقع مداد (midad.com) — بدون إعلانات وأوفلاين"
            subtitle="موسوعة المقالات، الخطب، المحاضرات، الكتب، الفتاوى والتلاوات القرآنية مصفّاة بالكامل من الإعلانات ومحفوظة للقراءة بدون إنترنت."
            accentColor="#1D4ED8"
            presets={MIDAD_PRESETS}
            autoLoadFirst
          />
        )}
      </div>

      {/* FATWAS LIST */}
      {mode === 'fatwas' && (
        <div className="space-y-4">
          {paginatedFatwas.length === 0 ? (
            <div
              className="rounded-3xl p-8 text-center text-sm"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              {tLocal.emptyMsg}
            </div>
          ) : (
            paginatedFatwas.map((fatwa) => {
              const open = expandedFatwaId === fatwa.id;
              const saved = savedFatwaIds.includes(fatwa.id);
              return (
                <article
                  key={fatwa.id}
                  className="rounded-3xl p-5 sm:p-6 transition-colors"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: `1px solid ${open ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setExpandedFatwaId(open ? null : fatwa.id)}
                      className="flex-1 text-start space-y-1.5"
                    >
                      <div className="text-xs font-medium" style={{ color: 'var(--accent-gold)' }}>
                        {scholarLabel(fatwa.scholar)}
                      </div>
                      <h3 className="text-base sm:text-lg font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
                        {fatwa.question[language]}
                      </h3>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveFatwa(fatwa);
                          setCopiedFatwa(false);
                        }}
                        aria-label={fatwa.question[language]}
                        className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center transition-colors"
                        style={{
                          backgroundColor: 'var(--bg-surface-alt)',
                          color: 'var(--accent-gold)',
                        }}
                      >
                        <Maximize2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSaveFatwa(fatwa.id)}
                        aria-label={saved ? tLocal.savedLabel : tLocal.saveLabel}
                        className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center transition-colors"
                        style={{
                          backgroundColor: saved ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                          color: saved ? 'var(--accent-gold)' : 'var(--text-muted)',
                        }}
                      >
                        <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedFatwaId(open ? null : fatwa.id)}
                        aria-expanded={open}
                        className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center"
                        style={{
                          backgroundColor: 'var(--bg-surface-alt)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {open && (
                    <div
                      className="mt-4 pt-4 space-y-3"
                      style={{ borderTop: '1px solid var(--border-subtle)' }}
                    >
                      <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                        {fatwa.answer[language]}
                      </p>
                      <div
                        className="p-3.5 rounded-2xl text-xs font-arabic-serif leading-relaxed"
                        style={{
                          backgroundColor: 'var(--bg-surface-alt)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <strong style={{ color: 'var(--accent-primary)' }}>{tLocal.evidence}: </strong>
                        {fatwa.evidence[language]}
                      </div>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {tLocal.source}: {fatwa.source[language]}
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div
              className="rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 disabled:opacity-40"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {language === 'ar' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                <span>{tLocal.prevPage}</span>
              </button>

              <span className="text-xs sm:text-sm font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                {tLocal.pageOf
                  .replace('{p}', formatDigits(safePage))
                  .replace('{total}', formatDigits(totalPages))}
              </span>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 disabled:opacity-40"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-contrast)',
                }}
              >
                <span>{tLocal.nextPage}</span>
                {language === 'ar' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          )}
        </div>
      )}

      {/* BOOKLETS GRID + INTEGRATED SHAARAWI SCHOLARS LESSONS */}
      {mode === 'booklets' && (
        <div className="space-y-6">
          {(scholarFilter === 'al_shaarawi' || scholarFilter === 'all') && (
            <ShaarawiLessonsView language={language} />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
            {filteredBooklets.map((booklet) => (
            <article
              key={booklet.id}
              className="rounded-3xl p-6 flex flex-col justify-between gap-5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--accent-gold)' }}>
                  <span>{scholarLabel(booklet.scholar)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {tLocal.chaptersCount.replace('{n}', formatDigits(booklet.chapters.length))}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {tLocal.pagesEst.replace('{n}', formatDigits(booklet.pagesEstimate))}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveBooklet(booklet);
                    setActiveChapterIdx(0);
                    setReadFullBookletMode(true);
                  }}
                  className="text-start block w-full group"
                >
                  <h3 className="text-lg sm:text-xl font-bold group-hover:underline" style={{ color: 'var(--text-primary)' }}>
                    {booklet.title[language]}
                  </h3>
                </button>
                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {booklet.summary[language]}
                </p>

                <ul className="space-y-1.5 pt-2">
                  {booklet.chapters.map((ch, idx) => (
                    <li key={ch.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveBooklet(booklet);
                          setActiveChapterIdx(idx);
                          setReadFullBookletMode(false);
                        }}
                        className="text-xs flex items-center gap-2 text-start hover:underline py-0.5"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <span className="font-mono tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                          {formatDigits(idx + 1)}.
                        </span>
                        <span>{ch.title[language]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className="pt-4 flex flex-wrap items-center gap-2"
                style={{ borderTop: '1px solid var(--border-subtle)' }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveBooklet(booklet);
                    setActiveChapterIdx(0);
                    setReadFullBookletMode(true);
                  }}
                  className="flex-1 min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-contrast)',
                  }}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>{tLocal.readBooklet}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    printOrSaveAsPdf(
                      booklet.title[language],
                      booklet.subtitle[language],
                      buildBookletExportSections(booklet),
                      language
                    )
                  }
                  className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                  style={{
                    backgroundColor: 'var(--gold-soft)',
                    color: 'var(--accent-gold)',
                    border: '1px solid var(--accent-gold)',
                  }}
                >
                  <Printer className="w-4 h-4" />
                  <span>PDF</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    downloadWordDoc(
                      booklet.id,
                      booklet.title[language],
                      booklet.subtitle[language],
                      buildBookletExportSections(booklet),
                      language
                    )
                  }
                  className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <FileText className="w-4 h-4" />
                  <span>DOC</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDownloadBooklet(booklet)}
                  className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <Download className="w-4 h-4" />
                  <span>TXT</span>
                </button>
              </div>
            </article>
            ))}
          </div>
        </div>
      )}

      {/* Booklet Reader Modal */}
      {activeBooklet && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6 bg-black/55 backdrop-blur-sm"
        >
          <div
            className="w-full max-w-2xl rounded-3xl p-5 sm:p-7 space-y-5 mb-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.3)',
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                  {activeBooklet.subtitle[language]}
                </div>
                <h3 className="text-xl font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
                  {activeBooklet.title[language]}
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    printOrSaveAsPdf(
                      activeBooklet.title[language],
                      activeBooklet.subtitle[language],
                      buildBookletExportSections(activeBooklet),
                      language
                    )
                  }
                  className="min-h-[38px] px-3 rounded-xl text-xs font-bold flex items-center gap-1"
                  style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadBooklet(activeBooklet)}
                  className="min-h-[38px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>TXT</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReadFullBookletMode((v) => !v)}
                  className="min-h-[38px] px-3 rounded-xl text-xs font-bold"
                  style={{
                    backgroundColor: readFullBookletMode ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: readFullBookletMode ? 'var(--accent-contrast)' : 'var(--accent-primary)',
                  }}
                >
                  {readFullBookletMode
                    ? language === 'ar' ? 'فصل بفصل' : 'By Chapter'
                    : language === 'ar' ? 'قراءة الكتيب كاملاً' : 'Full Booklet'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveBooklet(null)}
                  aria-label={tLocal.closeReader}
                  className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {!readFullBookletMode && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {activeBooklet.chapters.map((ch, idx) => {
                  const active = idx === activeChapterIdx;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setActiveChapterIdx(idx)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      }}
                    >
                      {formatDigits(idx + 1)}. {ch.title[language]}
                    </button>
                  );
                })}
              </div>
            )}

            {readFullBookletMode ? (
              <div className="space-y-6">
                {activeBooklet.chapters.map((ch, idx) => (
                  <article key={ch.id} className="space-y-3 pb-5" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <h4 className="text-lg font-bold" style={{ color: 'var(--accent-primary)' }}>
                      {formatDigits(idx + 1)}. {ch.title[language]}
                    </h4>
                    <p className="font-arabic-serif text-base sm:text-lg leading-[2.0] whitespace-pre-line" style={{ color: 'var(--text-primary)' }}>
                      {ch.content[language]}
                    </p>
                    <div className="p-4 rounded-2xl text-xs sm:text-sm" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}>
                      <strong style={{ color: 'var(--accent-gold)' }}>{tLocal.takeaway}: </strong>
                      {ch.keyTakeaway[language]}
                    </div>
                  </article>
                ))}
              </div>
            ) : activeBooklet.chapters[activeChapterIdx] && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                    {activeBooklet.chapters[activeChapterIdx].title[language]}
                  </h4>
                  <button
                    type="button"
                    onClick={() => handleDownloadBooklet(activeBooklet)}
                    className="min-h-[34px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                    style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{tLocal.downloadBooklet}</span>
                  </button>
                </div>

                <p className="font-arabic-serif text-base sm:text-lg leading-[2.0] whitespace-pre-line" style={{ color: 'var(--text-primary)' }}>
                  {activeBooklet.chapters[activeChapterIdx].content[language]}
                </p>

                <div
                  className="p-4 rounded-2xl text-xs sm:text-sm"
                  style={{
                    backgroundColor: 'var(--gold-soft)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <strong style={{ color: 'var(--accent-gold)' }}>{tLocal.takeaway}: </strong>
                  {activeBooklet.chapters[activeChapterIdx].keyTakeaway[language]}
                </div>

                <div className="pt-3 flex items-center justify-between gap-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <button
                    type="button"
                    disabled={activeChapterIdx <= 0}
                    onClick={() => setActiveChapterIdx((i) => Math.max(0, i - 1))}
                    className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    {language === 'ar' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                    <span>{tLocal.prevPage}</span>
                  </button>
                  <span className="text-xs font-mono tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {formatDigits(activeChapterIdx + 1)} / {formatDigits(activeBooklet.chapters.length)}
                  </span>
                  <button
                    type="button"
                    disabled={activeChapterIdx >= activeBooklet.chapters.length - 1}
                    onClick={() => setActiveChapterIdx((i) => Math.min(activeBooklet.chapters.length - 1, i + 1))}
                    className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40"
                    style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                  >
                    <span>{tLocal.nextPage}</span>
                    {language === 'ar' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Fatwa Reader Popup Modal */}
      {activeFatwa && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeFatwa.question[language]}
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
        >
          <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setActiveFatwa(null)} />
          <div
            className="relative z-10 w-full sm:max-w-2xl rounded-3xl p-5 sm:p-7 space-y-5 mb-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--accent-gold)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.32)',
            }}
          >
            <div className="flex items-start justify-between gap-4 pb-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <div>
                <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                  {scholarLabel(activeFatwa.scholar)}
                </div>
                <h3 className="text-lg sm:text-xl font-bold mt-1 leading-snug" style={{ color: 'var(--text-primary)' }}>
                  {activeFatwa.question[language]}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveFatwa(null)}
                aria-label={tLocal.closeReader}
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm sm:text-base leading-loose" style={{ color: 'var(--text-primary)' }}>
              {activeFatwa.answer[language]}
            </p>

            <div className="p-4 rounded-2xl text-sm font-arabic-serif leading-relaxed" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}>
              <strong style={{ color: 'var(--accent-gold)' }}>{tLocal.evidence}: </strong>
              {activeFatwa.evidence[language]}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {tLocal.source}: {activeFatwa.source[language]}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyFatwa(activeFatwa)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                  style={{
                    backgroundColor: copiedFatwa ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                    color: copiedFatwa ? 'var(--accent-gold)' : 'var(--text-primary)',
                  }}
                >
                  {copiedFatwa ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedFatwa ? '✓' : language === 'ar' ? 'نسخ' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleSaveFatwa(activeFatwa.id)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                  style={{
                    backgroundColor: savedFatwaIds.includes(activeFatwa.id) ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: savedFatwaIds.includes(activeFatwa.id) ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  }}
                >
                  <Bookmark className="w-3.5 h-3.5" fill={savedFatwaIds.includes(activeFatwa.id) ? 'currentColor' : 'none'} />
                  <span>{savedFatwaIds.includes(activeFatwa.id) ? tLocal.savedLabel : tLocal.saveLabel}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
