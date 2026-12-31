import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileCode2,
  FileText,
  Headphones,
  Loader2,
  Maximize2,
  Minimize2,
  Monitor,
  Pause,
  Play,
  Printer,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { IslamicBook, Language } from '../types';
import {
  AMBIENT_TRACKS,
  AmbientMultiTrackEngine,
  AmbientTrackId,
} from '../utils/mediaSessionAndMixers';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import { expandBookChaptersToFull } from '../utils/fullContentExpander';
import {
  downloadHtmlEbook,
  downloadTextFile,
  downloadWordDoc,
  ExportSection,
  getExternalBookLinks,
  getIslamWayCuratedLessons,
  printOrSaveAsPdf,
} from '../utils/bookExporter';
import {
  CANONICAL_HADITH_API_SLUGS,
  CANONICAL_TAFSIR_API_SLUGS,
  TURATH_BOOK_MAP,
} from '../data/turathBookMap';
import { useHistoryBackStep } from '../utils/appHistory';
import { ShareActionButton } from './ShareActionButton';

function splitTextIntoHorizontalSlides(rawText: string, maxChars = 720): string[] {
  const cleaned = (rawText || '').trim();
  if (!cleaned) return [''];
  if (cleaned.length <= maxChars) return [cleaned];

  const slides: string[] = [];
  let cursor = 0;
  while (cursor < cleaned.length) {
    const remaining = cleaned.length - cursor;
    if (remaining <= maxChars) {
      slides.push(cleaned.slice(cursor).trim());
      break;
    }
    const windowEnd = cursor + maxChars;
    const minCut = cursor + Math.floor(maxChars * 0.45);
    const sliceWindow = cleaned.slice(0, windowEnd);

    let cutIdx = sliceWindow.lastIndexOf('\n');
    if (cutIdx < minCut) {
      const periodArabic = sliceWindow.lastIndexOf('۔');
      const periodStd = sliceWindow.lastIndexOf('.');
      const commaAr = sliceWindow.lastIndexOf('،');
      cutIdx = Math.max(periodArabic, periodStd, commaAr);
      if (cutIdx >= minCut) {
        cutIdx += 1;
      }
    }
    if (cutIdx < minCut) {
      cutIdx = sliceWindow.lastIndexOf(' ');
    }
    if (cutIdx <= cursor) {
      cutIdx = windowEnd;
    }

    const chunk = cleaned.slice(cursor, cutIdx).trim();
    if (chunk) slides.push(chunk);
    cursor = cutIdx;
    while (cursor < cleaned.length && /\s/.test(cleaned[cursor])) {
      cursor++;
    }
  }
  return slides.length > 0 ? slides : [cleaned];
}

interface StreamPage {
  pageNumber: number;
  volume?: string;
  printedPage?: string | number | null;
  headings?: string[];
  text: string;
}

interface StreamTocItem {
  title: string;
  level: number;
  targetPage: number;
}

interface FullTextApiResponse {
  sourceType: 'turath' | 'hadith_api' | 'tafsir_api';
  sourceLabel: string;
  bookName: string;
  authorName: string;
  turathId?: number;
  totalPages: number;
  pageStart: number;
  pageEnd: number;
  sectionIndex?: number;
  surahNumber?: number;
  totalSections?: number;
  sectionTitle?: string;
  toc: StreamTocItem[];
  pages: StreamPage[];
  metaInfo?: string;
  epubUrl?: string;
  pdfUrls?: string[];
  canSwitchToTurath?: boolean;
}

export type ReaderBookInput = IslamicBook & { turathId?: number };

interface BookReaderViewProps {
  book: ReaderBookInput;
  initialChapterIdx?: number;
  language: Language;
  onClose: () => void;
  onDownloadBook: (book: IslamicBook) => void;
}

export const BookReaderView: React.FC<BookReaderViewProps> = ({
  book,
  initialChapterIdx = 0,
  language,
  onClose,
  onDownloadBook,
}) => {
  const fullChapters = useMemo(() => expandBookChaptersToFull(book), [book]);
  const [chapterIdx, setChapterIdx] = useState<number>(() => {
    try {
      if (initialChapterIdx > 0) return initialChapterIdx;
      const savedRaw = localStorage.getItem('maalem_book_bookmarks');
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw) as Record<string, number>;
        if (typeof parsed[book.id] === 'number') {
          return Math.min(fullChapters.length - 1, Math.max(0, parsed[book.id]));
        }
      }
    } catch {
      // ignore
    }
    return Math.min(fullChapters.length - 1, Math.max(0, initialChapterIdx));
  });

  const [readFullMode, setReadFullMode] = useState<boolean>(initialChapterIdx === 0);
  const [fullscreen, setFullscreen] = useState<boolean>(false);

  useHistoryBackStep(fullscreen, () => setFullscreen(false));
  const [fontScale, setFontScale] = useState<'md' | 'lg' | 'xl'>('md');
  const [searchInside, setSearchInside] = useState<string>('');
  const [copiedText, setCopiedText] = useState<boolean>(false);
  const [bookmarkedChapters, setBookmarkedChapters] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem('maalem_book_bookmarks');
      return raw ? (JSON.parse(raw) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });

  // Live full-text streaming states
  const mappedTurathId = book.turathId || TURATH_BOOK_MAP[book.id]?.turathId || 0;
  const isCanonicalHadith = Boolean(CANONICAL_HADITH_API_SLUGS[book.id]);
  const isCanonicalTafsir = Boolean(CANONICAL_TAFSIR_API_SLUGS[book.id]);
  const [readerMode, setReaderMode] = useState<'stream' | 'bundled'>('stream');
  const [sourceMode, setSourceMode] = useState<'auto' | 'turath'>('auto');
  const [pageStart, setPageStart] = useState<number>(1);
  const [sectionIndex, setSectionIndex] = useState<number>(1);
  const [surahNumber, setSurahNumber] = useState<number>(1);
  const [streamData, setStreamData] = useState<FullTextApiResponse | null>(null);
  const [streamLoading, setStreamLoading] = useState<boolean>(false);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [showTocList, setShowTocList] = useState<boolean>(false);
  const [showExternalLinksPanel, setShowExternalLinksPanel] = useState<boolean>(false);
  const [displayLang, setDisplayLang] = useState<Language>(language);
  const [readingLayout, setReadingLayout] = useState<'vertical' | 'horizontal'>('vertical');
  const [streamSlideIdx, setStreamSlideIdx] = useState<number>(0);
  const [bundledSlideIdx, setBundledSlideIdx] = useState<number>(0);
  const [showAmbientMixer, setShowAmbientMixer] = useState<boolean>(false);
  const [readerEngine, setReaderEngine] = useState<'classic' | 'pro_screen'>(() => {
    try {
      return localStorage.getItem('maalem_reader_engine') === 'pro_screen' ? 'pro_screen' : 'classic';
    } catch {
      return 'classic';
    }
  });
  const [proPalette, setProPalette] = useState<'sepia_warm' | 'night_ink' | 'paper_white' | 'emerald_calm' | 'amber_study'>('sepia_warm');
  const [proFocusRuler, setProFocusRuler] = useState<boolean>(true);
  const [proBionicLead, setProBionicLead] = useState<boolean>(false);
  const [proTwoColumn, setProTwoColumn] = useState<boolean>(false);
  const [proAutoScrollSpeed, setProAutoScrollSpeed] = useState<number>(0);
  const [ambientVolumes, setAmbientVolumes] = useState<Record<AmbientTrackId, number>>({
    train: 0,
    stream: 0,
    rain_thunder: 0,
    wind: 0,
    fireplace: 0,
    waves: 0,
    river: 0,
    relax: 0,
    night_crickets: 0,
    dawn_birds: 0,
    library_study: 0,
    desert_breeze: 0,
  });

  const ambientEngineRef = useRef<AmbientMultiTrackEngine | null>(null);
  const proScrollRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const topRef = useRef<HTMLDivElement | null>(null);
  const PAGE_SLICE_SIZE = 15;

  useEffect(() => {
    setDisplayLang(language);
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_reader_engine', readerEngine);
    } catch {
      // ignore storage errors
    }
  }, [readerEngine]);

  useEffect(() => {
    if (readerEngine !== 'pro_screen' || proAutoScrollSpeed <= 0) return;
    const id = window.setInterval(() => {
      if (fullscreen && topRef.current) {
        topRef.current.scrollBy({ top: proAutoScrollSpeed, behavior: 'auto' });
      } else {
        window.scrollBy({ top: proAutoScrollSpeed, behavior: 'auto' });
      }
    }, 65);
    return () => window.clearInterval(id);
  }, [readerEngine, proAutoScrollSpeed, fullscreen]);

  useEffect(() => {
    return () => {
      ambientEngineRef.current?.dispose();
      ambientEngineRef.current = null;
    };
  }, []);

  const handleAmbientVolumeChange = (trackId: AmbientTrackId, value: number) => {
    if (!ambientEngineRef.current) {
      ambientEngineRef.current = new AmbientMultiTrackEngine();
    }
    ambientEngineRef.current.setTrackVolume(trackId, value);
    setAmbientVolumes(ambientEngineRef.current.getVolumes());
  };

  const handleStopAllAmbient = () => {
    ambientEngineRef.current?.stopAll();
    setAmbientVolumes({
      train: 0,
      stream: 0,
      rain_thunder: 0,
      wind: 0,
      fireplace: 0,
      waves: 0,
      river: 0,
      relax: 0,
      night_crickets: 0,
      dawn_birds: 0,
      library_study: 0,
      desert_breeze: 0,
    });
  };

  useEffect(() => {
    setChapterIdx(Math.min(fullChapters.length - 1, Math.max(0, initialChapterIdx)));
    setReadFullMode(initialChapterIdx === 0);
  }, [book.id, initialChapterIdx, fullChapters.length]);

  useEffect(() => {
    setPageStart(1);
    setSectionIndex(1);
    setSurahNumber(1);
    setStreamSlideIdx(0);
    setBundledSlideIdx(0);
    setSourceMode('auto');
    setReaderMode('stream');
    setStreamData(null);
    setStreamError(null);
    setShowTocList(false);
  }, [book.id, book.turathId]);

  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [book.id]);

  const fetchLiveFullText = useCallback(async () => {
    if (readerMode !== 'stream') return;
    setStreamLoading(true);
    setStreamError(null);
    try {
      const params = new URLSearchParams({
        bookId: book.id,
        title: book.title.ar,
        author: book.author.ar,
        sourceMode,
        pageStart: String(pageStart),
        pageCount: String(PAGE_SLICE_SIZE),
        sectionIndex: String(sectionIndex),
        surah: String(surahNumber),
      });
      if (mappedTurathId > 0) {
        params.set('turathId', String(mappedTurathId));
      }
      const res = await fetch(`/api/books/full-text?${params.toString()}`);
      if (!res.ok) {
        throw new Error(`HTTP_${res.status}`);
      }
      const data = (await res.json()) as FullTextApiResponse;
      if (!data.pages || data.pages.length === 0) {
        throw new Error('EMPTY_STREAM');
      }
      setStreamData(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'STREAM_FAILED';
      setStreamError(msg);
      if (fullChapters.length > 0 && (msg.includes('404') || msg.includes('EMPTY_STREAM'))) {
        setReaderMode('bundled');
      }
    } finally {
      setStreamLoading(false);
    }
  }, [
    readerMode,
    book.id,
    book.title.ar,
    book.author.ar,
    mappedTurathId,
    sourceMode,
    pageStart,
    sectionIndex,
    surahNumber,
    fullChapters.length,
  ]);

  useEffect(() => {
    void fetchLiveFullText();
  }, [fetchLiveFullText]);

  const handleToggleBookmark = () => {
    setBookmarkedChapters((prev) => {
      const next = { ...prev, [book.id]: chapterIdx };
      try {
        localStorage.setItem('maalem_book_bookmarks', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleCopy = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedText(true);
      window.setTimeout(() => setCopiedText(false), 1800);
    } catch {
      // ignore
    }
  };

  const exportSections: ExportSection[] = useMemo(() => {
    if (readerMode === 'stream' && streamData && streamData.pages.length > 0) {
      return streamData.pages.map((pg) => ({
        title:
          pg.headings && pg.headings.length > 0
            ? `${pg.headings[0]} (ص ${pg.printedPage ?? pg.pageNumber})`
            : `الصفحة ${pg.pageNumber}${pg.volume ? ` · ج ${pg.volume}` : ''}`,
        body: pg.text,
      }));
    }
    return fullChapters.map((ch) => ({
      title: ch.title[displayLang],
      body: ch.excerpt[displayLang],
      notes: ch.keyBenefits[displayLang],
    }));
  }, [readerMode, streamData, fullChapters, displayLang]);

  const externalLinks = useMemo(
    () => getExternalBookLinks(book.title.ar, book.author.ar, mappedTurathId || undefined),
    [book.title.ar, book.author.ar, mappedTurathId]
  );

  const islamWayLessons = useMemo(() => getIslamWayCuratedLessons(), []);

  const q = stripTashkeel(searchInside.trim());
  const visibleChapters = useMemo(() => {
    if (!q) return fullChapters.map((c, idx) => ({ chapter: c, originalIdx: idx }));
    return fullChapters
      .map((c, idx) => ({ chapter: c, originalIdx: idx }))
      .filter(({ chapter }) =>
        stripTashkeel(
          `${chapter.title[displayLang]} ${chapter.excerpt[displayLang]} ${chapter.keyBenefits[displayLang].join(' ')}`
        ).includes(q)
      );
  }, [fullChapters, q, displayLang]);

  const visibleStreamPages = useMemo(() => {
    if (!streamData?.pages) return [];
    if (!q) return streamData.pages;
    return streamData.pages.filter((pg) =>
      stripTashkeel(`${pg.headings?.join(' ') || ''} ${pg.text}`).includes(q)
    );
  }, [streamData, q]);

  const streamSlides = useMemo(() => {
    return visibleStreamPages.flatMap((pg) => {
      const parts = splitTextIntoHorizontalSlides(pg.text, 720);
      return parts.map((chunk, partIdx) => ({
        page: pg,
        chunk,
        partIdx,
        partTotal: parts.length,
      }));
    });
  }, [visibleStreamPages]);

  const safeStreamSlideIdx = Math.min(
    Math.max(0, streamSlideIdx),
    Math.max(0, streamSlides.length - 1)
  );

  const textSizeClass =
    fontScale === 'xl'
      ? 'text-lg sm:text-xl leading-[2.25]'
      : fontScale === 'lg'
        ? 'text-base sm:text-lg leading-[2.12]'
        : 'text-sm sm:text-base leading-[2.0]';

  const currentChapter = fullChapters[chapterIdx] ?? fullChapters[0];
  const bundledSlides = useMemo(
    () => splitTextIntoHorizontalSlides(currentChapter?.excerpt[displayLang] || '', 720),
    [currentChapter, displayLang]
  );
  const safeBundledSlideIdx = Math.min(
    Math.max(0, bundledSlideIdx),
    Math.max(0, bundledSlides.length - 1)
  );
  const isChapterBookmarked = bookmarkedChapters[book.id] === chapterIdx;

  const tLocal = {
    ar: {
      backToLib: 'العودة إلى المكتبة',
      liveStreamTab: 'النص الكامل المباشر (من التراث والسنن)',
      bundledTab: 'متن وفصول التطبيق المضمنة',
      fullBookBtn: 'قراءة كل الفصول',
      singleChapterBtn: 'فصل بفصل',
      searchPlaceholder: 'ابحث داخل الصفحات أو الفصول الظاهرة...',
      downloadPdf: 'حفظ PDF',
      downloadWord: 'ملف Word (.doc)',
      downloadHtml: 'كتاب إلكتروني (.html)',
      downloadTxt: 'نص (.txt)',
      externalHeading: 'روابط القراءة والتحميل المباشر (الوقفية · الشاملة · طريق الإسلام):',
      bookmarkBtn: isChapterBookmarked ? 'معلَّم هنا ✓' : 'حفظ موضع القراءة',
      copyBtn: copiedText ? 'تم النسخ ✓' : 'نسخ النص',
      benefitsHeading: 'أبرز الفوائد والمسائل المستخلصة',
      prevChapter: 'الفصل السابق',
      nextChapter: 'الفصل التالي',
      prevPages: 'الصفحات السابقة',
      nextPages: 'الصفحات التالية',
      prevSection: 'الكتاب/السورة السابقة',
      nextSection: 'الكتاب/السورة التالية',
      chaptersSummary: `${formatDigits(fullChapters.length)} أبواب مضمنة`,
      noSearchHit: 'لم يُعثر على عبارة مطابقة داخل النطاق المعروض.',
      loadingLive: 'جارٍ جلب النص الكامل الأصلي من المكتبة التراثية الموثقة...',
      switchTurath: 'عرض الطبعة التراثية (صفحة بصفحة)',
      switchCanonical: 'عرض مقسماً بالكتاب/السورة',
      tocButton: 'فهرس الكتاب والأبواب',
      directPdfHeading: 'ملفات النسخة المصورة والإلكترونية المباشرة:',
      islamwayHeading: 'دروس صوتية وشروحات مفرغة (طريق الإسلام):',
    },
    fr: {
      backToLib: 'Retour à la bibliothèque',
      liveStreamTab: 'Texte Intégral Direct (Source Originale)',
      bundledTab: 'Chapitres Intégrés',
      fullBookBtn: 'Tout afficher',
      singleChapterBtn: 'Chapitre par chapitre',
      searchPlaceholder: 'Rechercher dans ces pages...',
      downloadPdf: 'Enregistrer PDF',
      downloadWord: 'Word (.doc)',
      downloadHtml: 'Livre Web (.html)',
      downloadTxt: 'Texte (.txt)',
      externalHeading: 'Liens fiables (Waqfeya · Shamela · IslamWay) :',
      bookmarkBtn: isChapterBookmarked ? 'Marque-page ✓' : 'Marquer cette page',
      copyBtn: copiedText ? 'Copié ✓' : 'Copier',
      benefitsHeading: 'Enseignements et bénéfices clés',
      prevChapter: 'Chapitre précédent',
      nextChapter: 'Chapitre suivant',
      prevPages: 'Pages précédentes',
      nextPages: 'Pages suivantes',
      prevSection: 'Section précédente',
      nextSection: 'Section suivante',
      chaptersSummary: `${fullChapters.length} chapitres intégrés`,
      noSearchHit: 'Aucun passage trouvé.',
      loadingLive: 'Chargement du texte intégral original...',
      switchTurath: 'Édition Turath page par page',
      switchCanonical: 'Vue par chapitre / sourate',
      tocButton: 'Table des matières',
      directPdfHeading: 'Fichiers PDF / EPUB directs :',
      islamwayHeading: 'Cours audio & écrits (IslamWay) :',
    },
    en: {
      backToLib: 'Back to Library',
      liveStreamTab: 'Live Unabridged Edition (Original Archive)',
      bundledTab: 'Bundled App Text',
      fullBookBtn: 'All Chapters',
      singleChapterBtn: 'Chapter by Chapter',
      searchPlaceholder: 'Search visible pages or chapters...',
      downloadPdf: 'Save PDF',
      downloadWord: 'Word (.doc)',
      downloadHtml: 'E-Book (.html)',
      downloadTxt: 'Plain (.txt)',
      externalHeading: 'Verified Libraries & Lessons (Waqfeya · Shamela · IslamWay):',
      bookmarkBtn: isChapterBookmarked ? 'Bookmarked ✓' : 'Bookmark Chapter',
      copyBtn: copiedText ? 'Copied ✓' : 'Copy Text',
      benefitsHeading: 'Key Benefits & Takeaways',
      prevChapter: 'Previous Chapter',
      nextChapter: 'Next Chapter',
      prevPages: 'Previous Pages',
      nextPages: 'Next Pages',
      prevSection: 'Previous Section',
      nextSection: 'Next Section',
      chaptersSummary: `${fullChapters.length} bundled sections`,
      noSearchHit: 'No passages matched.',
      loadingLive: 'Streaming complete unabridged Arabic text...',
      switchTurath: 'Switch to Turath Page Edition',
      switchCanonical: 'Switch to Structured View',
      tocButton: 'Book Table of Contents',
      directPdfHeading: 'Direct Original PDF / EPUB Files:',
      islamwayHeading: 'Audio & Written Lessons (IslamWay):',
    },
  }[displayLang];

  const subtitle = `${book.author[displayLang]} · ${book.era[displayLang]} · ${book.volumesLabel[displayLang]}`;
  const activeAmbientCount = Object.values(ambientVolumes).filter((v) => v > 0.01).length;

  const handleDownloadStreamedTxt = () => {
    if (readerMode === 'stream' && streamData && streamData.pages.length > 0) {
      const text = [
        streamData.bookName || book.title[language],
        streamData.authorName || book.author[language],
        '='.repeat(48),
        ...streamData.pages.map(
          (pg) =>
            `\n--- صفحة ${pg.pageNumber}${pg.headings?.length ? ` (${pg.headings.join(' / ')})` : ''} ---\n${pg.text}`
        ),
      ].join('\n');
      downloadTextFile(`${book.id}-p${streamData.pageStart}.txt`, text);
      return;
    }
    onDownloadBook(book);
  };

  return (
    <div
      ref={topRef}
      className={
        fullscreen
          ? 'fixed inset-0 z-50 overflow-y-auto p-3 sm:p-6'
          : 'rounded-3xl overflow-hidden transition-all'
      }
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1.5px solid var(--accent-primary)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Embedded Reader Top Toolbar */}
      <div
        className="p-5 sm:p-6 space-y-4"
        style={{
          background:
            'linear-gradient(135deg, color-mix(in srgb, var(--accent-primary) 14%, var(--bg-surface)) 0%, var(--bg-surface) 100%)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {language === 'ar' ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            <span>{tLocal.backToLib}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {(mappedTurathId > 0 || isCanonicalHadith || isCanonicalTafsir || streamData) && (
              <button
                type="button"
                onClick={() => setReaderMode((m) => (m === 'stream' ? 'bundled' : 'stream'))}
                className="min-h-[42px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                style={{
                  backgroundColor: readerMode === 'stream' ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: readerMode === 'stream' ? 'var(--accent-contrast)' : 'var(--accent-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <BookOpen className="w-4 h-4" />
                <span>{readerMode === 'stream' ? tLocal.bundledTab : tLocal.liveStreamTab}</span>
              </button>
            )}

            {readerMode === 'bundled' && (
              <button
                type="button"
                onClick={() => setReadFullMode((v) => !v)}
                className="min-h-[42px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                style={{
                  backgroundColor: readFullMode ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: readFullMode ? 'var(--accent-contrast)' : 'var(--accent-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <BookOpen className="w-4 h-4" />
                <span>{readFullMode ? tLocal.singleChapterBtn : tLocal.fullBookBtn}</span>
              </button>
            )}

            {/* Translation Switcher (AR / FR / EN) */}
            <div
              className="inline-flex items-center rounded-xl p-0.5 border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {(
                [
                  { id: 'ar', label: 'عربي' },
                  { id: 'fr', label: 'FR' },
                  { id: 'en', label: 'EN' },
                ] as const
              ).map((lng) => {
                const active = displayLang === lng.id;
                return (
                  <button
                    key={lng.id}
                    type="button"
                    onClick={() => setDisplayLang(lng.id)}
                    className="min-h-[34px] px-2.5 rounded-lg text-[11px] font-extrabold transition"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
                      color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    }}
                  >
                    {lng.label}
                  </button>
                );
              })}
            </div>

            {/* Vertical Scroll vs Horizontal Page-Flip Toggle */}
            <button
              type="button"
              onClick={() =>
                setReadingLayout((l) => (l === 'vertical' ? 'horizontal' : 'vertical'))
              }
              className="min-h-[42px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
              style={{
                backgroundColor:
                  readingLayout === 'horizontal' ? 'var(--accent-primary)' : 'var(--bg-surface)',
                color:
                  readingLayout === 'horizontal'
                    ? 'var(--accent-contrast)'
                    : 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>
                {readingLayout === 'horizontal'
                  ? displayLang === 'ar'
                    ? 'تقليب أفقي ✓'
                    : 'Horizontal Flip ✓'
                  : displayLang === 'ar'
                    ? 'قراءة عمودية'
                    : 'Vertical Scroll'}
              </span>
            </button>

            {/* Second Pro Screen Reader Toggle (قارئ الشاشات المتطور) */}
            <button
              type="button"
              onClick={() => setReaderEngine((eng) => (eng === 'classic' ? 'pro_screen' : 'classic'))}
              className="min-h-[42px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: readerEngine === 'pro_screen' ? 'var(--accent-primary)' : 'var(--bg-surface)',
                color: readerEngine === 'pro_screen' ? 'var(--accent-contrast)' : 'var(--accent-primary)',
                border: `1.5px solid ${readerEngine === 'pro_screen' ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
              }}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>
                {readerEngine === 'pro_screen'
                  ? displayLang === 'ar'
                    ? 'قارئ الشاشات 2 ✓'
                    : 'Pro Screen Reader ✓'
                  : displayLang === 'ar'
                    ? 'قارئ شاشات متطور'
                    : 'Pro Screen Reader'}
              </span>
            </button>

            {/* 12-Channel Ambient Sound Mixer Toggle */}
            <button
              type="button"
              onClick={() => setShowAmbientMixer((v) => !v)}
              className="min-h-[42px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
              style={{
                backgroundColor:
                  activeAmbientCount > 0 || showAmbientMixer
                    ? 'var(--gold-soft)'
                    : 'var(--bg-surface)',
                color:
                  activeAmbientCount > 0 || showAmbientMixer
                    ? 'var(--accent-gold)'
                    : 'var(--text-primary)',
                border: `1px solid ${
                  activeAmbientCount > 0 || showAmbientMixer
                    ? 'var(--accent-gold)'
                    : 'var(--border-subtle)'
                }`,
              }}
            >
              {activeAmbientCount > 0 ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <Headphones className="w-3.5 h-3.5" />
              )}
              <span>
                {displayLang === 'ar'
                  ? `أصوات القراءة (${formatDigits(activeAmbientCount)})`
                  : `Audio Mixer (${activeAmbientCount})`}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setFontScale((s) => (s === 'md' ? 'lg' : s === 'lg' ? 'xl' : 'md'))
              }
              className="min-h-[42px] px-3 rounded-xl text-xs font-bold"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
              title="Font size"
            >
              {fontScale === 'md' ? 'A+' : fontScale === 'lg' ? 'A++' : 'A-'}
            </button>

            <button
              type="button"
              onClick={handleToggleBookmark}
              className="min-h-[42px] px-3 rounded-xl text-xs font-bold flex items-center gap-1.5"
              style={{
                backgroundColor: isChapterBookmarked ? 'var(--gold-soft)' : 'var(--bg-surface)',
                color: isChapterBookmarked ? 'var(--accent-gold)' : 'var(--text-primary)',
                border: `1px solid ${isChapterBookmarked ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
              }}
            >
              <Bookmark className="w-3.5 h-3.5" fill={isChapterBookmarked ? 'currentColor' : 'none'} />
              <span className="hidden sm:inline">{tLocal.bookmarkBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setFullscreen((v) => !v)}
              aria-label={fullscreen ? 'Exit full screen' : 'Expand reader'}
              className="min-h-[42px] min-w-[42px] rounded-xl flex items-center justify-center"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Pro Screen Reader 2 Control Strip */}
        {readerEngine === 'pro_screen' && (
          <div
            className="rounded-2xl p-3.5 space-y-2.5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--accent-primary)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold" style={{ color: 'var(--accent-primary)' }}>
                <Sparkles className="w-4 h-4" />
                <span>
                  {displayLang === 'ar'
                    ? 'قارئ الشاشات المتطور (ثاني محركات القراءة المريحة للعين)'
                    : 'Pro Screen Reader 2 (Eye-Comfort & Focus Studio)'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'sepia_warm', labelAr: 'رق دافئ', bg: '#F4ECD8', fg: '#3E2E1E' },
                    { id: 'night_ink', labelAr: 'ليلي حبري', bg: '#0F172A', fg: '#E2E8F0' },
                    { id: 'paper_white', labelAr: 'ورق أبيض', bg: '#FFFFFF', fg: '#111827' },
                    { id: 'emerald_calm', labelAr: 'زمردي هادئ', bg: '#ECFDF5', fg: '#064E3B' },
                    { id: 'amber_study', labelAr: 'كهرمان ليلي', bg: '#1F160C', fg: '#FDE68A' },
                  ] as const
                ).map((pal) => (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => setProPalette(pal.id)}
                    className="min-h-[32px] px-2.5 rounded-lg text-[11px] font-bold border transition cursor-pointer"
                    style={{
                      backgroundColor: pal.bg,
                      color: pal.fg,
                      borderColor: proPalette === pal.id ? 'var(--accent-gold)' : 'var(--border-subtle)',
                      boxShadow: proPalette === pal.id ? '0 0 0 2px var(--accent-gold)' : undefined,
                    }}
                  >
                    {pal.labelAr}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setProFocusRuler((v) => !v)}
                className="min-h-[34px] px-3 rounded-xl text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: proFocusRuler ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                  color: proFocusRuler ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{displayLang === 'ar' ? 'شريط تركيز القراءة' : 'Focus Spotlight Bar'}</span>
              </button>

              <button
                type="button"
                onClick={() => setProBionicLead((v) => !v)}
                className="min-h-[34px] px-3 rounded-xl text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: proBionicLead ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                  color: proBionicLead ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{displayLang === 'ar' ? 'إبراز الكلمات (Bionic)' : 'Bionic Emphasis'}</span>
              </button>

              <button
                type="button"
                onClick={() => setProTwoColumn((v) => !v)}
                className="hidden lg:inline-flex min-h-[34px] px-3 rounded-xl text-[11px] font-bold items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: proTwoColumn ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                  color: proTwoColumn ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span>{displayLang === 'ar' ? 'عرض صفحتين' : '2-Column Book'}</span>
              </button>

              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[11px]">
                {proAutoScrollSpeed > 0 ? <Pause className="w-3.5 h-3.5 text-[var(--accent-gold)]" /> : <Play className="w-3.5 h-3.5 text-[var(--accent-primary)]" />}
                <span className="font-bold">{displayLang === 'ar' ? 'تمرير تلقائي:' : 'Auto-Scroll:'}</span>
                {[
                  { speed: 0, label: displayLang === 'ar' ? 'متوقف' : 'Off' },
                  { speed: 1, label: '1x' },
                  { speed: 2, label: '2x' },
                  { speed: 4, label: '3x' },
                ].map((opt) => (
                  <button
                    key={opt.speed}
                    type="button"
                    onClick={() => setProAutoScrollSpeed(opt.speed)}
                    className="px-2 py-0.5 rounded-lg font-bold cursor-pointer"
                    style={{
                      backgroundColor: proAutoScrollSpeed === opt.speed ? 'var(--accent-primary)' : 'transparent',
                      color: proAutoScrollSpeed === opt.speed ? '#fff' : 'var(--text-secondary)',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 12-Channel Ambient Sound Mixer Drawer */}
        {showAmbientMixer && (
          <div
            className="rounded-2xl p-4 space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--accent-gold)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold flex items-center gap-2" style={{ color: 'var(--accent-gold)' }}>
                <Volume2 className="w-4 h-4" />
                <span>
                  {displayLang === 'ar'
                    ? 'خلاط المؤثرات الطبيعية أثناء المطالعة (امزج ١٢ صوتاً حياً معاً بتحكم مستقل)'
                    : 'Multi-Track Ambient Reader Mixer (Mix all 12 relaxing sounds simultaneously)'}
                </span>
              </div>
              {activeAmbientCount > 0 && (
                <button
                  type="button"
                  onClick={handleStopAllAmbient}
                  className="px-3 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 bg-rose-500/15 text-rose-600"
                >
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>{displayLang === 'ar' ? 'إيقاف الكل' : 'Stop All'}</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {AMBIENT_TRACKS.map((trk) => {
                const vol = ambientVolumes[trk.id] ?? 0;
                const active = vol > 0.01;
                return (
                  <div
                    key={trk.id}
                    className="rounded-xl p-2.5 space-y-1.5 border"
                    style={{
                      backgroundColor: active ? 'var(--bg-surface-alt)' : 'transparent',
                      borderColor: active ? trk.accent : 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span style={{ color: 'var(--text-primary)' }}>
                        {trk.emoji} {displayLang === 'ar' ? trk.labelAr : trk.labelEn}
                      </span>
                      <span className="font-mono text-[11px]" style={{ color: trk.accent }}>
                        {Math.round(vol * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={vol}
                      onChange={(e) => handleAmbientVolumeChange(trk.id, Number(e.target.value))}
                      className="w-full cursor-pointer"
                      style={{ accentColor: trk.accent }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Multi-Format Export Strip (PDF, DOC, HTML, TXT) */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => printOrSaveAsPdf(book.title[language], subtitle, exportSections, language)}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-contrast)',
            }}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{tLocal.downloadPdf}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              downloadWordDoc(book.id, book.title[language], subtitle, exportSections, language)
            }
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
            style={{
              backgroundColor: 'var(--gold-soft)',
              color: 'var(--accent-gold)',
              border: '1px solid var(--accent-gold)',
            }}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{tLocal.downloadWord}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              downloadHtmlEbook(book.id, book.title[language], subtitle, exportSections, language)
            }
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>{tLocal.downloadHtml}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadStreamedTxt}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <Download className="w-3.5 h-3.5" />
            <span>{tLocal.downloadTxt}</span>
          </button>

          {streamData?.canSwitchToTurath && sourceMode === 'auto' && (
            <button
              type="button"
              onClick={() => {
                setSourceMode('turath');
                setPageStart(1);
              }}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--accent-primary)',
                border: '1px solid var(--accent-primary)',
              }}
            >
              {tLocal.switchTurath}
            </button>
          )}

          {sourceMode === 'turath' && (isCanonicalHadith || isCanonicalTafsir) && (
            <button
              type="button"
              onClick={() => setSourceMode('auto')}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--accent-primary)',
                border: '1px solid var(--accent-primary)',
              }}
            >
              {tLocal.switchCanonical}
            </button>
          )}
        </div>

        {/* Book Header Metadata */}
        <div className="space-y-1.5">
          <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
            {streamData?.authorName || book.author[displayLang]} · {book.era[displayLang]} ·{' '}
            {streamData
              ? `${formatDigits(streamData.totalPages)} ${displayLang === 'ar' ? 'صفحة' : 'pages'}`
              : `${book.volumesLabel[displayLang]} · ${tLocal.chaptersSummary}`}
          </div>
          <h2 className="font-arabic-serif text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {streamData?.bookName || book.title[displayLang]}
          </h2>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {book.summary[displayLang]}
          </p>
          {streamData?.sourceLabel && (
            <p className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
              {streamData.sourceLabel}
              {streamData.sectionTitle ? ` · ${streamData.sectionTitle}` : ''}
            </p>
          )}
        </div>

        {/* Compact Optional External Links Drawer (hidden by default so opening jumps straight to book text) */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowExternalLinksPanel((v) => !v)}
            className="min-h-[34px] px-3 py-1 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>
              {showExternalLinksPanel
                ? language === 'ar'
                  ? 'إخفاء الروابط الخارجية'
                  : 'Masquer liens externes'
                : language === 'ar'
                  ? 'مصادر خارجية وملفات PDF إضافية'
                  : 'Sources & PDF externes'}
            </span>
          </button>
        </div>

        {showExternalLinksPanel && (
          <div
            className="rounded-2xl p-3.5 space-y-2.5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {(streamData?.pdfUrls?.length || streamData?.epubUrl) && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold" style={{ color: 'var(--accent-gold)' }}>
                  {tLocal.directPdfHeading}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {streamData.pdfUrls?.map((pdfUrl, idx) => (
                    <a
                      key={pdfUrl}
                      href={pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 hover:underline"
                      style={{
                        backgroundColor: 'var(--gold-soft)',
                        color: 'var(--accent-gold)',
                        border: '1px solid var(--accent-gold)',
                      }}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF #{formatDigits(idx + 1)}</span>
                    </a>
                  ))}
                  {streamData.epubUrl && (
                    <a
                      href={streamData.epubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 hover:underline"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent-primary)',
                        border: '1px solid var(--accent-primary)',
                      }}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>EPUB</span>
                    </a>
                  )}
                </div>
              </div>
            )}

            <div className="text-[11px] font-bold" style={{ color: 'var(--accent-primary)' }}>
              {tLocal.externalHeading}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {externalLinks.map((lnk) => (
                <a
                  key={lnk.id}
                  href={lnk.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 hover:underline"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {lnk.id.includes('islamway') ? (
                    <Headphones className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
                  ) : (
                    <ExternalLink className="w-3.5 h-3.5" style={{ color: 'var(--accent-gold)' }} />
                  )}
                  <span>{lnk.label[language]}</span>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* In-Book Search + Live TOC Selector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          <div className="lg:col-span-5 relative">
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
              value={searchInside}
              onChange={(e) => setSearchInside(e.target.value)}
              placeholder={tLocal.searchPlaceholder}
              className={`w-full min-h-[42px] py-1.5 rounded-xl text-xs outline-none ${
                language === 'ar' ? 'pr-9 pl-3' : 'pl-9 pr-3'
              }`}
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            />
          </div>

          <div className="lg:col-span-7 flex flex-wrap items-center gap-2">
            {readerMode === 'stream' && streamData && streamData.toc.length > 0 && (
              <>
                <select
                  value={
                    streamData.sourceType === 'hadith_api'
                      ? sectionIndex
                      : streamData.sourceType === 'tafsir_api'
                        ? surahNumber
                        : pageStart
                  }
                  onChange={(e) => {
                    const target = Number(e.target.value) || 1;
                    if (streamData.sourceType === 'hadith_api') setSectionIndex(target);
                    else if (streamData.sourceType === 'tafsir_api') setSurahNumber(target);
                    else setPageStart(target);
                  }}
                  aria-label={tLocal.tocButton}
                  className="flex-1 min-w-[200px] min-h-[42px] px-3 py-1.5 rounded-xl text-xs font-bold outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {streamData.toc.map((entry, idx) => (
                    <option key={`${entry.targetPage}-${idx}`} value={entry.targetPage}>
                      {entry.title}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setShowTocList((v) => !v)}
                  className="min-h-[42px] px-3.5 py-1.5 rounded-xl text-xs font-bold"
                  style={{
                    backgroundColor: showTocList ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: showTocList ? 'var(--accent-contrast)' : 'var(--accent-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {tLocal.tocButton} ({formatDigits(streamData.toc.length)})
                </button>
              </>
            )}

            {readerMode === 'bundled' && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 w-full">
                {fullChapters.map((ch, idx) => {
                  const active = !readFullMode && idx === chapterIdx;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        setReadFullMode(false);
                        setChapterIdx(idx);
                        setBundledSlideIdx(0);
                      }}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                        border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      {formatDigits(idx + 1)}. {ch.title[language]}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Expandable Interactive Table of Contents */}
        {showTocList && readerMode === 'stream' && streamData && streamData.toc.length > 0 && (
          <div
            className="rounded-2xl p-4 max-h-64 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {streamData.toc.map((entry, idx) => (
              <button
                key={`${entry.targetPage}-${idx}`}
                type="button"
                onClick={() => {
                  if (streamData.sourceType === 'hadith_api') setSectionIndex(entry.targetPage);
                  else if (streamData.sourceType === 'tafsir_api') setSurahNumber(entry.targetPage);
                  else setPageStart(entry.targetPage);
                  setShowTocList(false);
                }}
                className="text-start px-3 py-2 rounded-xl text-xs font-semibold hover:underline transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                }}
              >
                <span style={{ color: 'var(--accent-primary)' }}>
                  {streamData.sourceType === 'turath' ? `ص ${formatDigits(entry.targetPage)} · ` : ''}
                </span>
                {entry.title}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Embedded Reading Pane */}
      <div
        ref={proScrollRef}
        className={`p-5 sm:p-8 transition-colors ${
          readerEngine === 'pro_screen' && proTwoColumn ? 'lg:columns-2 lg:gap-10' : ''
        }`}
        style={
          readerEngine === 'pro_screen'
            ? (() => {
                const palMap = {
                  sepia_warm: { bg: '#F4ECD8', fg: '#3E2E1E' },
                  night_ink: { bg: '#0F172A', fg: '#E2E8F0' },
                  paper_white: { bg: '#FFFFFF', fg: '#111827' },
                  emerald_calm: { bg: '#ECFDF5', fg: '#064E3B' },
                  amber_study: { bg: '#1F160C', fg: '#FDE68A' },
                };
                const chosen = palMap[proPalette];
                return {
                  backgroundColor: chosen.bg,
                  color: chosen.fg,
                  ['--text-primary' as string]: chosen.fg,
                  ['--text-secondary' as string]: chosen.fg,
                  boxShadow: proFocusRuler ? 'inset 0 0 0 3px rgba(217,119,6,0.18)' : undefined,
                  fontWeight: proBionicLead ? 600 : undefined,
                };
              })()
            : undefined
        }
      >
        {readerEngine === 'pro_screen' && proFocusRuler && (
          <div
            className="mb-4 px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center justify-between gap-2"
            style={{
              backgroundColor: 'rgba(217,119,6,0.14)',
              border: '1px solid rgba(217,119,6,0.35)',
            }}
          >
            <span>✦ {displayLang === 'ar' ? 'مسطرة التركيز المريحة للعين مفعّلة' : 'Eye-Comfort Reading Ruler Active'}</span>
            <span>{proAutoScrollSpeed > 0 ? `${proAutoScrollSpeed}x` : displayLang === 'ar' ? 'قراءة ثابتة' : 'Manual'}</span>
          </div>
        )}
        {readerMode === 'stream' ? (
          streamLoading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--accent-primary)' }} />
              <p className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {tLocal.loadingLive}
              </p>
            </div>
          ) : streamError && !streamData ? (
            <div className="py-10 text-center space-y-4">
              <p className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {language === 'ar'
                  ? 'تعذّر الاتصال بالمصدر التراثي المباشر حالياً، يمكنك إعادة المحاولة أو تصفح متن التطبيق المضمن.'
                  : 'Could not stream the live archive right now. Retry or switch to bundled chapters.'}
              </p>
              <div className="flex items-center justify-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => void fetchLiveFullText()}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>{language === 'ar' ? 'إعادة المحاولة' : 'Retry'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReaderMode('bundled')}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                >
                  {tLocal.bundledTab}
                </button>
              </div>
            </div>
          ) : streamData && streamSlides.length > 0 ? (
            readingLayout === 'horizontal' ? (
              (() => {
                const activeSlide = streamSlides[safeStreamSlideIdx] || streamSlides[0];
                const pg = activeSlide.page;
                const canStepPrev =
                  safeStreamSlideIdx > 0 ||
                  (streamData.sourceType === 'turath' && streamData.pageStart > 1);
                const canStepNext =
                  safeStreamSlideIdx < streamSlides.length - 1 ||
                  (streamData.sourceType === 'turath' && streamData.pageEnd < streamData.totalPages);

                const goPrevSlide = () => {
                  if (safeStreamSlideIdx > 0) {
                    setStreamSlideIdx((i) => Math.max(0, i - 1));
                  } else if (streamData.sourceType === 'turath' && streamData.pageStart > 1) {
                    setPageStart(Math.max(1, streamData.pageStart - PAGE_SLICE_SIZE));
                    setStreamSlideIdx(0);
                  }
                };

                const goNextSlide = () => {
                  if (safeStreamSlideIdx < streamSlides.length - 1) {
                    setStreamSlideIdx((i) => Math.min(streamSlides.length - 1, i + 1));
                  } else if (streamData.sourceType === 'turath' && streamData.pageEnd < streamData.totalPages) {
                    setPageStart(streamData.pageEnd + 1);
                    setStreamSlideIdx(0);
                  }
                };

                return (
                  <div
                    className="max-w-4xl mx-auto space-y-5"
                    dir={displayLang === 'ar' ? 'rtl' : 'ltr'}
                    onTouchStart={(e) => {
                      touchStartXRef.current = e.touches[0]?.clientX ?? null;
                    }}
                    onTouchEnd={(e) => {
                      const startX = touchStartXRef.current;
                      touchStartXRef.current = null;
                      if (startX == null) return;
                      const diff = (e.changedTouches[0]?.clientX ?? startX) - startX;
                      if (Math.abs(diff) < 40) return;
                      if (displayLang === 'ar') {
                        if (diff > 0) goNextSlide();
                        else goPrevSlide();
                      } else {
                        if (diff < 0) goNextSlide();
                        else goPrevSlide();
                      }
                    }}
                  >
                    <div
                      className="rounded-3xl p-5 sm:p-7 space-y-4 min-h-[340px] flex flex-col justify-between"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className="px-3 py-1 rounded-lg text-xs font-mono font-bold tabular-nums"
                            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                          >
                            {displayLang === 'ar'
                              ? `صفحة ${formatDigits(pg.pageNumber)} · شريحة ${formatDigits(safeStreamSlideIdx + 1)} من ${formatDigits(streamSlides.length)}${
                                  activeSlide.partTotal > 1
                                    ? ` (جزء ${formatDigits(activeSlide.partIdx + 1)}/${formatDigits(activeSlide.partTotal)})`
                                    : ''
                                }`
                              : `Page ${pg.pageNumber} · Slide ${safeStreamSlideIdx + 1} / ${streamSlides.length}`}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <ShareActionButton
                              compact
                              language={displayLang}
                              title={`${streamData.bookName} — ص ${pg.pageNumber}`}
                              text={`${streamData.bookName}\n[${pg.pageNumber}]\n\n${activeSlide.chunk}`}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                void handleCopy(`${streamData.bookName}\n[${pg.pageNumber}]\n\n${pg.text}`)
                              }
                              className="min-h-[36px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                            >
                              {copiedText ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{tLocal.copyBtn}</span>
                            </button>
                          </div>
                        </div>
                        {pg.headings && pg.headings.length > 0 && (
                          <h3 className="font-arabic-serif text-base sm:text-lg font-bold" style={{ color: 'var(--accent-gold)' }}>
                            {pg.headings.join(' — ')}
                          </h3>
                        )}
                        <p className={`font-arabic-serif whitespace-pre-line ${textSizeClass}`} style={{ color: 'var(--text-primary)' }}>
                          {activeSlide.chunk}
                        </p>
                      </div>
                      <div className="text-[11px] font-semibold opacity-75 pt-2" style={{ color: 'var(--text-muted)' }}>
                        {displayLang === 'ar'
                          ? 'اسحب أفقياً أو استخدم أزرار التقليب أسفله لقراءة الكتاب صفحةً بصفحة'
                          : 'Swipe horizontally or tap Prev / Next below to flip pages'}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={!canStepPrev}
                        onClick={goPrevSlide}
                        className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 disabled:opacity-40"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        {displayLang === 'ar' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                        <span>{displayLang === 'ar' ? 'الصفحة السابقة' : 'Prev Slide'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={!canStepNext}
                        onClick={goNextSlide}
                        className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 disabled:opacity-40"
                        style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                      >
                        <span>{displayLang === 'ar' ? 'الصفحة التالية' : 'Next Slide'}</span>
                        {displayLang === 'ar' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                );
              })()
            ) : (
            <div className="space-y-8 max-w-4xl mx-auto">
              {visibleStreamPages.map((pg) => (
                <article
                  key={pg.pageNumber}
                  className="pb-7 space-y-3"
                  style={{ borderBottom: '1px solid var(--border-subtle)' }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="px-3 py-1 rounded-lg text-xs font-mono font-bold tabular-nums"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                      >
                        {displayLang === 'ar' ? `ص ${formatDigits(pg.pageNumber)}` : `P. ${pg.pageNumber}`}
                        {pg.volume ? ` · ج ${pg.volume}` : ''}
                      </span>
                      {pg.headings && pg.headings.length > 0 && (
                        <h3 className="font-arabic-serif text-base sm:text-lg font-bold" style={{ color: 'var(--accent-gold)' }}>
                          {pg.headings.join(' — ')}
                        </h3>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <ShareActionButton
                        compact
                        language={displayLang}
                        title={`${streamData.bookName} — ص ${pg.pageNumber}`}
                        text={`${streamData.bookName}\n[${pg.pageNumber}]\n\n${pg.text.slice(0, 900)}`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy(`${streamData.bookName}\n[${pg.pageNumber}]\n\n${pg.text}`)
                        }
                        className="min-h-[36px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        {copiedText ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{tLocal.copyBtn}</span>
                      </button>
                    </div>
                  </div>

                  <p className={`font-arabic-serif whitespace-pre-line ${textSizeClass}`} style={{ color: 'var(--text-primary)' }}>
                    {pg.text}
                  </p>
                </article>
              ))}

              {/* Pagination Controls for Streamed Turath / Hadith / Tafsir Pages */}
              <div
                className="pt-4 flex flex-wrap items-center justify-between gap-3"
                style={{ borderTop: '1px solid var(--border-subtle)' }}
              >
                {streamData.sourceType === 'turath' ? (
                  <>
                    <button
                      type="button"
                      disabled={pageStart <= 1}
                      onClick={() => {
                        setPageStart((p) => Math.max(1, p - PAGE_SLICE_SIZE));
                        topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 disabled:opacity-40"
                      style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                    >
                      {language === 'ar' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                      <span>{tLocal.prevPages}</span>
                    </button>

                    <span className="text-xs sm:text-sm font-mono font-bold tabular-nums" style={{ color: 'var(--text-muted)' }}>
                      {formatDigits(streamData.pageStart)}–{formatDigits(streamData.pageEnd)} / {formatDigits(streamData.totalPages)}
                    </span>

                    <button
                      type="button"
                      disabled={streamData.pageEnd >= streamData.totalPages}
                      onClick={() => {
                        setPageStart(streamData.pageEnd + 1);
                        topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 disabled:opacity-40"
                      style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                    >
                      <span>{tLocal.nextPages}</span>
                      {language === 'ar' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={
                        streamData.sourceType === 'hadith_api' ? sectionIndex <= 1 : surahNumber <= 1
                      }
                      onClick={() => {
                        if (streamData.sourceType === 'hadith_api') setSectionIndex((s) => Math.max(1, s - 1));
                        else setSurahNumber((s) => Math.max(1, s - 1));
                        topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 disabled:opacity-40"
                      style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                    >
                      {language === 'ar' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                      <span>{tLocal.prevSection}</span>
                    </button>

                    <span className="text-xs sm:text-sm font-mono font-bold tabular-nums" style={{ color: 'var(--text-muted)' }}>
                      {formatDigits(streamData.sourceType === 'hadith_api' ? sectionIndex : surahNumber)} /{' '}
                      {formatDigits(streamData.totalSections || 1)}
                    </span>

                    <button
                      type="button"
                      disabled={
                        streamData.sourceType === 'hadith_api'
                          ? sectionIndex >= (streamData.totalSections || sectionIndex)
                          : surahNumber >= 114
                      }
                      onClick={() => {
                        if (streamData.sourceType === 'hadith_api') setSectionIndex((s) => s + 1);
                        else setSurahNumber((s) => Math.min(114, s + 1));
                        topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 disabled:opacity-40"
                      style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                    >
                      <span>{tLocal.nextSection}</span>
                      {language === 'ar' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                  </>
                )}
              </div>
            </div>
            )
          ) : (
            <div className="py-12 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              {tLocal.noSearchHit}
            </div>
          )
        ) : (q || readFullMode) && readingLayout !== 'horizontal' ? (
          visibleChapters.length === 0 ? (
            <div className="py-12 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              {tLocal.noSearchHit}
            </div>
          ) : (
            <div className="space-y-8 max-w-4xl mx-auto">
              {visibleChapters.map(({ chapter, originalIdx }) => (
                <article
                  key={chapter.id}
                  className="pb-7 space-y-4"
                  style={{ borderBottom: '1px solid var(--border-subtle)' }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-arabic-serif text-lg sm:text-xl font-bold" style={{ color: 'var(--accent-primary)' }}>
                      {formatDigits(originalIdx + 1)}. {chapter.title[displayLang]}
                    </h3>
                    <div className="flex items-center gap-1.5">
                      <ShareActionButton
                        compact
                        language={displayLang}
                        title={`${book.title[displayLang]} — ${chapter.title[displayLang]}`}
                        text={`${book.title[displayLang]}\n${chapter.title[displayLang]}\n\n${chapter.excerpt[displayLang].slice(0, 900)}`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy(
                            `${book.title[displayLang]}\n${chapter.title[displayLang]}\n\n${chapter.excerpt[displayLang]}`
                          )
                        }
                        className="min-h-[36px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        {copiedText ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{tLocal.copyBtn}</span>
                      </button>
                    </div>
                  </div>

                  <p className={`font-arabic-serif whitespace-pre-line ${textSizeClass}`} style={{ color: 'var(--text-primary)' }}>
                    {chapter.excerpt[displayLang]}
                  </p>

                  {chapter.keyBenefits[displayLang].length > 0 && (
                    <div className="p-4 rounded-2xl space-y-2" style={{ backgroundColor: 'var(--gold-soft)' }}>
                      <div className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                        {tLocal.benefitsHeading}
                      </div>
                      <ul className="space-y-1.5 text-xs sm:text-sm list-disc list-inside" style={{ color: 'var(--text-primary)' }}>
                        {chapter.keyBenefits[displayLang].map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )
        ) : (
          currentChapter && (() => {
            const isHoriz = readingLayout === 'horizontal';
            const canBundledPrev = safeBundledSlideIdx > 0 || chapterIdx > 0;
            const canBundledNext =
              safeBundledSlideIdx < bundledSlides.length - 1 || chapterIdx < fullChapters.length - 1;

            const handleBundledPrev = () => {
              if (!isHoriz) {
                setChapterIdx((i) => Math.max(0, i - 1));
                setBundledSlideIdx(0);
                return;
              }
              if (safeBundledSlideIdx > 0) {
                setBundledSlideIdx((s) => Math.max(0, s - 1));
              } else if (chapterIdx > 0) {
                setChapterIdx((i) => Math.max(0, i - 1));
                setBundledSlideIdx(9999);
              }
            };

            const handleBundledNext = () => {
              if (!isHoriz) {
                setChapterIdx((i) => Math.min(fullChapters.length - 1, i + 1));
                setBundledSlideIdx(0);
                return;
              }
              if (safeBundledSlideIdx < bundledSlides.length - 1) {
                setBundledSlideIdx((s) => Math.min(bundledSlides.length - 1, s + 1));
              } else if (chapterIdx < fullChapters.length - 1) {
                setChapterIdx((i) => Math.min(fullChapters.length - 1, i + 1));
                setBundledSlideIdx(0);
              }
            };

            const activeBundledText = isHoriz
              ? bundledSlides[safeBundledSlideIdx] || currentChapter.excerpt[displayLang]
              : currentChapter.excerpt[displayLang];

            return (
              <div
                dir={displayLang === 'ar' ? 'rtl' : 'ltr'}
                className={`max-w-4xl mx-auto space-y-5 ${
                  isHoriz
                    ? 'rounded-3xl p-5 sm:p-7 border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] min-h-[340px] flex flex-col justify-between'
                    : ''
                }`}
                onTouchStart={(e) => {
                  touchStartXRef.current = e.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  if (!isHoriz) return;
                  const startX = touchStartXRef.current;
                  touchStartXRef.current = null;
                  if (startX == null) return;
                  const diff = (e.changedTouches[0]?.clientX ?? startX) - startX;
                  if (Math.abs(diff) < 40) return;
                  if (displayLang === 'ar') {
                    if (diff > 0) handleBundledNext();
                    else handleBundledPrev();
                  } else {
                    if (diff < 0) handleBundledNext();
                    else handleBundledPrev();
                  }
                }}
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="font-arabic-serif text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                        {formatDigits(chapterIdx + 1)}. {currentChapter.title[displayLang]}
                      </h3>
                      {isHoriz && (
                        <span
                          className="inline-block px-2.5 py-0.5 rounded-lg text-[11px] font-mono font-bold tabular-nums"
                          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                        >
                          {displayLang === 'ar'
                            ? `شريحة ${formatDigits(safeBundledSlideIdx + 1)} من ${formatDigits(bundledSlides.length)} · الفصل ${formatDigits(chapterIdx + 1)} من ${formatDigits(fullChapters.length)}`
                            : `Slide ${safeBundledSlideIdx + 1}/${bundledSlides.length} · Ch ${chapterIdx + 1}/${fullChapters.length}`}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <ShareActionButton
                        compact
                        language={displayLang}
                        title={`${book.title[displayLang]} — ${currentChapter.title[displayLang]}`}
                        text={`${book.title[displayLang]}\n${currentChapter.title[displayLang]}\n\n${activeBundledText.slice(0, 900)}`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy(
                            `${book.title[displayLang]}\n${currentChapter.title[displayLang]}\n\n${currentChapter.excerpt[displayLang]}`
                          )
                        }
                        className="min-h-[38px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                        style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                      >
                        {copiedText ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{tLocal.copyBtn}</span>
                      </button>
                    </div>
                  </div>

                  <p className={`font-arabic-serif whitespace-pre-line ${textSizeClass}`} style={{ color: 'var(--text-primary)' }}>
                    {activeBundledText}
                  </p>

                  {(!isHoriz || safeBundledSlideIdx === bundledSlides.length - 1) &&
                    currentChapter.keyBenefits[displayLang].length > 0 && (
                      <div className="p-5 rounded-2xl space-y-2.5" style={{ backgroundColor: 'var(--gold-soft)' }}>
                        <div className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                          {tLocal.benefitsHeading}
                        </div>
                        <ul className="space-y-2 text-xs sm:text-sm list-disc list-inside" style={{ color: 'var(--text-primary)' }}>
                          {currentChapter.keyBenefits[displayLang].map((b, idx) => (
                            <li key={idx}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>

                {/* Chapter / Horizontal Page Flip Navigation Footer */}
                <div
                  className="pt-5 flex items-center justify-between gap-3"
                  style={{ borderTop: '1px solid var(--border-subtle)' }}
                >
                  <button
                    type="button"
                    disabled={isHoriz ? !canBundledPrev : chapterIdx <= 0}
                    onClick={handleBundledPrev}
                    className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 disabled:opacity-40"
                    style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                  >
                    {displayLang === 'ar' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                    <span>{isHoriz ? (displayLang === 'ar' ? 'الصفحة السابقة' : 'Prev Slide') : tLocal.prevChapter}</span>
                  </button>

                  <span className="text-xs sm:text-sm font-mono font-bold tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {isHoriz
                      ? `${formatDigits(safeBundledSlideIdx + 1)} / ${formatDigits(bundledSlides.length)}`
                      : `${formatDigits(chapterIdx + 1)} / ${formatDigits(fullChapters.length)}`}
                  </span>

                  <button
                    type="button"
                    disabled={isHoriz ? !canBundledNext : chapterIdx >= fullChapters.length - 1}
                    onClick={handleBundledNext}
                    className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 disabled:opacity-40"
                    style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                  >
                    <span>{isHoriz ? (displayLang === 'ar' ? 'الصفحة التالية' : 'Next Slide') : tLocal.nextChapter}</span>
                    {displayLang === 'ar' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            );
          })()
        )}

        {/* IslamWay Audio & Written Lessons Strip */}
        <div
          className="mt-8 rounded-2xl p-4 space-y-3"
          style={{
            backgroundColor: 'var(--bg-surface-alt)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="text-xs font-bold flex items-center gap-2" style={{ color: 'var(--accent-primary)' }}>
            <Headphones className="w-4 h-4" />
            <span>{tLocal.islamwayHeading}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {islamWayLessons.map((lesson) => (
              <a
                key={lesson.id}
                href={lesson.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-xl flex items-center justify-between gap-2 transition-colors hover:opacity-90"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                    {lesson.title[language]}
                  </div>
                  <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                    {lesson.scholar}
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-gold)' }} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
