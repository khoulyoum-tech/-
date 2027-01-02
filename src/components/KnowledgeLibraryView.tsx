import React, { useEffect, useMemo, useState } from 'react';
import {
  BookCopy,
  BookMarked,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  Film,
  History,
  Library,
  Lightbulb,
  Maximize2,
  Monitor,
  Play,
  Printer,
  Scale,
  ScrollText,
  Search,
  SunMedium,
  Users,
  Video,
  X,
} from 'lucide-react';
import { YouTubeEmbedPlayer } from './YouTubeEmbedPlayer';
import {
  DailyBenefit,
  IslamicBook,
  IslamicFigure,
  IslamicHistoryEvent,
  KidsStory,
  Language,
  LibrarySubTab,
} from '../types';
import {
  DAILY_BENEFITS,
  ISLAMIC_HISTORY_EVENTS,
  SAHABAH_FIGURES,
  SIYAR_SCHOLARS,
} from '../data/dailyWisdom';
import {
  FATWAS_COLLECTION,
  ISLAMIC_BOOKS,
  SCHOLARS_BOOKLETS,
} from '../data/scholarsAndCorners';
import { MULTIDISCIPLINARY_BOOKS } from '../data/booksMultidisciplinary';
import { CATALOG_10K_BOOKS } from '../data/booksCatalog10k';
import { KIDS_STORIES } from '../data/kidsAgendaCharity';
import { DAILY_INFO_FACTS } from '../data/dailyInfoFacts';
import { TOTAL_DAILY_SUNNAH_REPETITIONS } from '../data/alfSunnah';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import { UI_TEXT } from '../i18n/translations';
import { IslamicStarMotif } from './IslamicOrnament';
import { FatwasAndBookletsView } from './FatwasAndBookletsView';
import { DailyInfoAndBenefitsView } from './DailyInfoAndBenefitsView';
import { AlfSunnahView } from './AlfSunnahView';
import { DailyFiguresView } from './DailyFiguresView';
import { DAILY_DUAL_PERSONALITIES } from '../data/dailyFiguresDual';
import {
  expandBiographyToFull,
  expandBookChaptersToFull,
  expandHistoryEventToFull,
  expandStoryToFullText,
} from '../utils/fullContentExpander';
import {
  downloadHtmlEbook,
  downloadTextFile,
  downloadWordDoc,
  ExportSection,
  printOrSaveAsPdf,
} from '../utils/bookExporter';
import { BookReaderView, ReaderBookInput } from './BookReaderView';
import {
  LIBRARY_THEMES,
  LibraryThemeId,
  loadSectionLayout,
  saveSectionLayout,
  SECTION_CUSTOMIZER_SYNC_EVENT,
  SectionLayoutConfig,
} from '../utils/sectionCustomizer';
import { useHistoryBackStep } from '../utils/appHistory';
import { scrollToViewportTop } from '../utils/scrollTop';
import { SectionListManager } from './SectionListManager';
import {
  SectionListPreference,
  applySectionListPref,
  loadSectionListPref,
} from '../utils/sectionListPrefs';

import { AccessRole } from '../firebase';
import { CleanWebReaderHub, ISLAMWEB_PRESETS, MIDAD_PRESETS } from './CleanWebReaderHub';

interface KnowledgeLibraryViewProps {
  language: Language;
  accessRole?: AccessRole;
  initialSubTab?: LibrarySubTab;
  onOpenVideoReader?: (url?: string, title?: string) => void;
}

interface SiyarVideoEpisode {
  id: string;
  youtubeId: string;
  title: string;
  series: string;
  scholar: 'suwaidan' | 'mishari';
}

const SIYAR_VIDEO_EPISODES: SiyarVideoEpisode[] = [
  // د. طارق السويدان — السيرة النبوية
  { id: 'sw-s-1', youtubeId: 'PzVUqMYsfro', title: 'السيرة النبوية (١) — مقدمات وعالم ما قبل البعثة', series: 'السيرة النبوية', scholar: 'suwaidan' },
  { id: 'sw-s-2', youtubeId: 'QqeNhIBv2IE', title: 'السيرة النبوية (٢) — البعثة وبداية الدعوة السرية', series: 'السيرة النبوية', scholar: 'suwaidan' },
  { id: 'sw-s-3', youtubeId: 'Grg00H7JH4E', title: 'السيرة النبوية (٣) — الجهر بالدعوة والصبر على الأذى', series: 'السيرة النبوية', scholar: 'suwaidan' },
  { id: 'sw-s-4', youtubeId: 'd_3emteBaeY', title: 'السيرة النبوية (٤) — عام الحزن والإسراء والمعراج', series: 'السيرة النبوية', scholar: 'suwaidan' },
  { id: 'sw-s-5', youtubeId: 'VKKdipTSUDE', title: 'السيرة النبوية (٥) — الهجرة النبوية المباركة إلى المدينة', series: 'السيرة النبوية', scholar: 'suwaidan' },
  { id: 'sw-s-6', youtubeId: 'Oqrnfp-R2AQ', title: 'السيرة النبوية (٦) — تأسيس الدولة وبناء المسجد النبوي', series: 'السيرة النبوية', scholar: 'suwaidan' },
  { id: 'sw-s-7', youtubeId: '4mY0nbKgnA8', title: 'السيرة النبوية (٧) — غزوة بدر الكبرى ويوم الفرقان', series: 'السيرة النبوية', scholar: 'suwaidan' },
  { id: 'sw-s-8', youtubeId: 'EsWsAeD6Qus', title: 'السيرة النبوية (٨) — غزوة أحد والدروس التربوية', series: 'السيرة النبوية', scholar: 'suwaidan' },
  { id: 'sw-s-9', youtubeId: 'RiMnytcFnjU', title: 'السيرة النبوية (٩) — غزوة الأحزاب وصلح الحديبية', series: 'السيرة النبوية', scholar: 'suwaidan' },
  { id: 'sw-s-10', youtubeId: 'TyIm7OGzRho', title: 'السيرة النبوية (١٠) — فتح مكة وغزوة حنين', series: 'السيرة النبوية', scholar: 'suwaidan' },
  { id: 'sw-s-11', youtubeId: 'CzA8cKBdUrg', title: 'السيرة النبوية (١١) — حجة الوداع ووفاة النبي ﷺ', series: 'السيرة النبوية', scholar: 'suwaidan' },
  // د. طارق السويدان — قصص الأنبياء
  { id: 'sw-p-1', youtubeId: 'drSAtXlcFmY', title: 'قصص الأنبياء — قصة آدم عليه السلام وبداية الخلق', series: 'قصص الأنبياء', scholar: 'suwaidan' },
  { id: 'sw-p-2', youtubeId: 'TesiHJjF2qs', title: 'قصص الأنبياء — نوح وهود وصالح عليهم السلام', series: 'قصص الأنبياء', scholar: 'suwaidan' },
  { id: 'sw-p-3', youtubeId: 'myYiNE3HpKc', title: 'قصص الأنبياء — إبراهيم الخليل عليه السلام', series: 'قصص الأنبياء', scholar: 'suwaidan' },
  { id: 'sw-p-4', youtubeId: 'yplayHLcGE8', title: 'قصص الأنبياء — يوسف الصديق عليه السلام', series: 'قصص الأنبياء', scholar: 'suwaidan' },
  { id: 'sw-p-5', youtubeId: 'NtzKh6vUFh0', title: 'قصص الأنبياء — موسى كليم الله وفرعون', series: 'قصص الأنبياء', scholar: 'suwaidan' },
  { id: 'sw-p-6', youtubeId: '-Msu3SwLq2k', title: 'قصص الأنبياء — داود وسليمان وعيسى عليهم السلام', series: 'قصص الأنبياء', scholar: 'suwaidan' },
  // د. طارق السويدان — الخلفاء الراشدون وسير الصحابة
  { id: 'sw-k-1', youtubeId: '9N5VDm4UjqE', title: 'سيرة أبي بكر الصديق رضي الله عنه — الخلافة وحروب الردة', series: 'الخلفاء الراشدون والصحابة', scholar: 'suwaidan' },
  { id: 'sw-k-2', youtubeId: 'Qp2KwMh0Xmg', title: 'سيرة الفاروق عمر بن الخطاب — العدل والفتوحات', series: 'الخلفاء الراشدون والصحابة', scholar: 'suwaidan' },
  { id: 'sw-k-3', youtubeId: 'bR4rZaamJfI', title: 'سيرة ذي النورين عثمان بن عفان رضي الله عنه', series: 'الخلفاء الراشدون والصحابة', scholar: 'suwaidan' },
  { id: 'sw-k-4', youtubeId: 'AaygxD9XASY', title: 'سيرة علي بن أبي طالب رضي الله عنه والحسن والحسين', series: 'الخلفاء الراشدون والصحابة', scholar: 'suwaidan' },
  // د. طارق السويدان — تاريخ الأندلس والحضارة الإسلامية
  { id: 'sw-a-1', youtubeId: 'DNgybER1KQE', title: 'تاريخ الأندلس (١) — الفتح الإسلامي وطارق بن زياد', series: 'تاريخ الأندلس والحضارة', scholar: 'suwaidan' },
  { id: 'sw-a-2', youtubeId: 'Jexmgimzqmo', title: 'تاريخ الأندلس (٢) — صقر قريش عبد الرحمن الداخل', series: 'تاريخ الأندلس والحضارة', scholar: 'suwaidan' },
  { id: 'sw-a-3', youtubeId: 'I_a83XgqMAc', title: 'تاريخ الأندلس (٣) — عصر الخلافة والازدهار العلمي في قرطبة', series: 'تاريخ الأندلس والحضارة', scholar: 'suwaidan' },
  { id: 'sw-a-4', youtubeId: 'dHN_UVOVPTo', title: 'تاريخ الأندلس (٤) — ملوك الطوائف ومعركة الزلاقة', series: 'تاريخ الأندلس والحضارة', scholar: 'suwaidan' },
  { id: 'sw-a-5', youtubeId: '5F0j693tXhE', title: 'تاريخ الأندلس (٥) — دولة الموحدين ومعركة الأرك', series: 'تاريخ الأندلس والحضارة', scholar: 'suwaidan' },
  { id: 'sw-a-6', youtubeId: 'c9znggWM7YM', title: 'تاريخ الأندلس (٦) — سقوط غرناطة والدروس المستفادة', series: 'تاريخ الأندلس والحضارة', scholar: 'suwaidan' },

  // الشيخ بدر المشاري — السيرة النبوية
  { id: 'bm-s-1', youtubeId: 'NtlnwlBNztE', title: 'السيرة النبوية (١) — مولد الهدى ونشأة النبي ﷺ', series: 'السيرة النبوية', scholar: 'mishari' },
  { id: 'bm-s-2', youtubeId: 'z9VlkgVyLhg', title: 'السيرة النبوية (٢) — البعثة النبوية ومواقف الثبات', series: 'السيرة النبوية', scholar: 'mishari' },
  { id: 'bm-s-3', youtubeId: 'Cut8UA4dSS4', title: 'السيرة النبوية (٣) — الهجرة إلى المدينة والمؤاخاة', series: 'السيرة النبوية', scholar: 'mishari' },
  { id: 'bm-s-4', youtubeId: '0uJiyDvihxE', title: 'السيرة النبوية (٤) — غزوات النبي ﷺ والفتح المبين', series: 'السيرة النبوية', scholar: 'mishari' },
  { id: 'bm-s-5', youtubeId: 's5ZPujmYhUE', title: 'السيرة النبوية (٥) — وفاء الصحابة ووفاة خير البشر ﷺ', series: 'السيرة النبوية', scholar: 'mishari' },
  // الشيخ بدر المشاري — سيرة الفاروق عمر بن الخطاب
  { id: 'bm-o-1', youtubeId: 'PX009fvMDUM', title: 'سيرة الفاروق عمر (١) — إسلام عمر وهجرته العلنية', series: 'سيرة الفاروق عمر', scholar: 'mishari' },
  { id: 'bm-o-2', youtubeId: 'O_n4XooxorQ', title: 'سيرة الفاروق عمر (٢) — خلافة عمر وعدله مع الرعية', series: 'سيرة الفاروق عمر', scholar: 'mishari' },
  { id: 'bm-o-3', youtubeId: 'BirdfTudLEg', title: 'سيرة الفاروق عمر (٣) — فتوحات الشام وفارس والقدس', series: 'سيرة الفاروق عمر', scholar: 'mishari' },
  { id: 'bm-o-4', youtubeId: 'MkohQNU-TCU', title: 'سيرة الفاروق عمر (٤) — استشهاد الفاروق رضي الله عنه', series: 'سيرة الفاروق عمر', scholar: 'mishari' },
  // الشيخ بدر المشاري — خالد بن الوليد وصلاح الدين
  { id: 'bm-h-1', youtubeId: 'ThYMG6UpHu8', title: 'سيف الله المسلول خالد بن الوليد (١) — مؤتة واليمامة', series: 'خالد بن الوليد وصلاح الدين', scholar: 'mishari' },
  { id: 'bm-h-2', youtubeId: 'LmGPCwF8erQ', title: 'سيف الله المسلول خالد بن الوليد (٢) — عبقرية اليرموك', series: 'خالد بن الوليد وصلاح الدين', scholar: 'mishari' },
  { id: 'bm-h-3', youtubeId: 'rzg70QsB1zU', title: 'سيف الله المسلول خالد بن الوليد (٣) — الوفاة المؤثرة', series: 'خالد بن الوليد وصلاح الدين', scholar: 'mishari' },
  { id: 'bm-h-4', youtubeId: 'YHTWRhhu99Y', title: 'القائد صلاح الدين الأيوبي — معركة حطين', series: 'خالد بن الوليد وصلاح الدين', scholar: 'mishari' },
  { id: 'bm-h-5', youtubeId: '0fc5v548vz4', title: 'القائد صلاح الدين الأيوبي — تحرير بيت المقدس', series: 'خالد بن الوليد وصلاح الدين', scholar: 'mishari' },
  // الشيخ بدر المشاري — قصص الصحابة الكرام
  { id: 'bm-c-1', youtubeId: 'QR3Vqt0buXY', title: 'قصص الصحابة الكرام — أبو بكر وعمر ومواقف الصدق', series: 'قصص الصحابة الكرام', scholar: 'mishari' },
  { id: 'bm-c-2', youtubeId: 'XS1YzZVy8ho', title: 'قصص الصحابة الكرام — مصعب بن عمير وسعد بن معاذ', series: 'قصص الصحابة الكرام', scholar: 'mishari' },
  { id: 'bm-c-3', youtubeId: 'f2cFLq8eucA', title: 'قصص الصحابة الكرام — بلال بن رباح وسلمان الفارسي', series: 'قصص الصحابة الكرام', scholar: 'mishari' },
  { id: 'bm-c-4', youtubeId: '4nhno4QAg0k', title: 'قصص الصحابة الكرام — أم المؤمنين عائشة وخديجة رضي الله عنهما', series: 'قصص الصحابة الكرام', scholar: 'mishari' },
];

type DetailModalState =
  | { kind: 'figure'; list: IslamicFigure[]; index: number }
  | { kind: 'history'; list: IslamicHistoryEvent[]; index: number }
  | { kind: 'benefit'; list: DailyBenefit[]; index: number }
  | null;

const ALL_LIBRARY_BOOKS: IslamicBook[] = [
  ...ISLAMIC_BOOKS,
  ...MULTIDISCIPLINARY_BOOKS,
  ...CATALOG_10K_BOOKS,
];

export const KnowledgeLibraryView: React.FC<KnowledgeLibraryViewProps> = ({
  language,
  accessRole = 'subscriber',
  initialSubTab = 'books',
  onOpenVideoReader,
}) => {
  const t = UI_TEXT[language];
  const [subTab, setSubTab] = useState<LibrarySubTab>(initialSubTab);
  const [sectionMenuOpen, setSectionMenuOpen] = useState<boolean>(false);
  const [layoutCfg, setLayoutCfg] = useState<SectionLayoutConfig>(loadSectionLayout);
  const [libListPref, setLibListPref] = useState<SectionListPreference>(() =>
    loadSectionListPref('library_sections_list')
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [bookCategoryFilter, setBookCategoryFilter] = useState<
    'all' | IslamicBook['category']
  >('all');
  const [bookAuthorFilter, setBookAuthorFilter] = useState<
    | 'all'
    | 'ibn_taymiyyah'
    | 'ibn_qayyim'
    | 'al_fawzan'
    | 'al_albani'
    | 'kutub_sittah'
    | 'history_scholars'
    | 'tafsir_scholars'
    | 'other'
  >('all');
  const [bookPage, setBookPage] = useState(1);
  const [storyFilter, setStoryFilter] = useState<'all' | KidsStory['section']>('all');
  const [activeBook, setActiveBook] = useState<ReaderBookInput | null>(null);
  const [externalLibSource, setExternalLibSource] = useState<'none' | 'midad' | 'islamweb'>('none');
  const [activeBookChapterIdx, setActiveBookChapterIdx] = useState(0);
  const [activeStory, setActiveStory] = useState<KidsStory | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<DetailModalState>(null);
  const [copiedDetail, setCopiedDetail] = useState(false);

  // Live 8,609-book Turath Archive Search state (Popup Modal toggle)
  const [showTurathModal, setShowTurathModal] = useState<boolean>(false);
  const [turathSearchInput, setTurathSearchInput] = useState<string>('');
  const [turathTotalCatalog, setTurathTotalCatalog] = useState<number>(8609);
  const [turathResults, setTurathResults] = useState<
    { id: number; name: string; author: string; pages: number; hasPdf: boolean }[]
  >([]);
  const [turathLoading, setTurathLoading] = useState<boolean>(false);

  // Tariq Al-Suwaidan & Badr Al-Mishari Siyar YouTube explorer state
  const [siyarScholarTab, setSiyarScholarTab] = useState<'suwaidan' | 'mishari'>('suwaidan');
  const [siyarSeriesFilter, setSiyarSeriesFilter] = useState<string>('all');
  const [activeSiyarVideoId, setActiveSiyarVideoId] = useState<string>(SIYAR_VIDEO_EPISODES[0].id);

  const BOOKS_PER_PAGE = 24;
  const q = stripTashkeel(searchQuery);

  useEffect(() => {
    const sync = () => setLayoutCfg(loadSectionLayout());
    window.addEventListener(SECTION_CUSTOMIZER_SYNC_EVENT, sync);
    return () => window.removeEventListener(SECTION_CUSTOMIZER_SYNC_EVENT, sync);
  }, []);

  const activeLibraryTheme = useMemo(
    () =>
      LIBRARY_THEMES.find((th) => th.id === layoutCfg.libraryThemeId) ?? LIBRARY_THEMES[0],
    [layoutCfg.libraryThemeId]
  );

  const handleSelectLibraryTheme = (themeId: LibraryThemeId) => {
    const next = { ...layoutCfg, libraryThemeId: themeId };
    setLayoutCfg(next);
    saveSectionLayout(next);
  };

  useEffect(() => {
    if (!showTurathModal && subTab !== 'books') return;
    const trimmed = (turathSearchInput || searchQuery).trim();
    const delay = trimmed.length >= 2 ? 300 : 0;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setTurathLoading(true);
      try {
        const res = await fetch(
          `/api/books/turath-search?q=${encodeURIComponent(trimmed)}&limit=18`
        );
        if (!res.ok) return;
        const data = (await res.json()) as {
          totalCatalog?: number;
          results?: { id: number; name: string; author: string; pages: number; hasPdf: boolean }[];
        };
        if (!cancelled) {
          if (typeof data.totalCatalog === 'number' && data.totalCatalog > 0) {
            setTurathTotalCatalog(data.totalCatalog);
          }
          setTurathResults(Array.isArray(data.results) ? data.results : []);
        }
      } catch {
        // ignore network hiccup
      } finally {
        if (!cancelled) setTurathLoading(false);
      }
    }, delay);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [subTab, searchQuery, showTurathModal, turathSearchInput]);

  useHistoryBackStep(Boolean(activeBook), () => {
    setActiveBook(null);
    scrollToViewportTop();
  });
  useHistoryBackStep(Boolean(activeStory), () => setActiveStory(null));
  useHistoryBackStep(Boolean(selectedDetail), () => setSelectedDetail(null));
  useHistoryBackStep(subTab !== initialSubTab, () => {
    setSubTab(initialSubTab);
    scrollToViewportTop();
  });

  useEffect(() => {
    setSubTab(initialSubTab);
    setSectionMenuOpen(false);
    scrollToViewportTop();
  }, [initialSubTab]);

  useEffect(() => {
    if (activeBook) {
      scrollToViewportTop();
    }
  }, [activeBook]);

  useEffect(() => {
    setBookPage(1);
  }, [bookCategoryFilter, bookAuthorFilter, q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedDetail(null);
        setActiveBook(null);
        setActiveStory(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openBookImmediately = (book: ReaderBookInput, chapterIdx = 0) => {
    setActiveBook(book);
    setActiveBookChapterIdx(chapterIdx);
    scrollToViewportTop();
  };

  const filteredSiyar = useMemo(() => {
    if (!q) return SIYAR_SCHOLARS;
    return SIYAR_SCHOLARS.filter((item) =>
      stripTashkeel(
        `${item.name.ar} ${item.name.fr} ${item.name.en} ${item.bio[language]} ${item.legacy[language]}`
      ).includes(q)
    );
  }, [q, language]);

  const filteredSahabah = useMemo(() => {
    if (!q) return SAHABAH_FIGURES;
    return SAHABAH_FIGURES.filter((item) =>
      stripTashkeel(
        `${item.name.ar} ${item.name.fr} ${item.name.en} ${item.bio[language]} ${item.legacy[language]}`
      ).includes(q)
    );
  }, [q, language]);

  const filteredHistory = useMemo(() => {
    if (!q) return ISLAMIC_HISTORY_EVENTS;
    return ISLAMIC_HISTORY_EVENTS.filter((item) =>
      stripTashkeel(
        `${item.hijriLabel[language]} ${item.title.ar} ${item.title.fr} ${item.title.en} ${item.summary[language]}`
      ).includes(q)
    );
  }, [q, language]);

  const filteredBenefits = useMemo(() => {
    if (!q) return DAILY_BENEFITS;
    return DAILY_BENEFITS.filter((item) =>
      stripTashkeel(
        `${item.title.ar} ${item.title.fr} ${item.title.en} ${item.category[language]} ${item.body[language]} ${item.actionTip[language]}`
      ).includes(q)
    );
  }, [q, language]);

  const filteredBooks = useMemo(() => {
    return ALL_LIBRARY_BOOKS.filter((book) => {
      if (bookCategoryFilter !== 'all' && book.category !== bookCategoryFilter) return false;
      if (bookAuthorFilter !== 'all' && book.authorTag !== bookAuthorFilter) return false;
      if (!q) return true;
      return stripTashkeel(
        `${book.title.ar} ${book.title.fr} ${book.title.en} ${book.author.ar} ${book.author.fr} ${book.author.en} ${book.era[language]} ${book.summary[language]}`
      ).includes(q);
    });
  }, [bookCategoryFilter, bookAuthorFilter, q, language]);

  const totalBookPages = Math.max(1, Math.ceil(filteredBooks.length / BOOKS_PER_PAGE));
  const paginatedBooks = useMemo(() => {
    const safePage = Math.min(bookPage, totalBookPages);
    const start = (safePage - 1) * BOOKS_PER_PAGE;
    return filteredBooks.slice(start, start + BOOKS_PER_PAGE);
  }, [filteredBooks, bookPage, totalBookPages]);

  const filteredStories = useMemo(() => {
    return KIDS_STORIES.filter((st) => {
      if (storyFilter !== 'all' && st.section !== storyFilter) return false;
      if (!q) return true;
      return stripTashkeel(
        `${st.title.ar} ${st.title.fr} ${st.title.en} ${st.heroName[language]} ${st.story[language]}`
      ).includes(q);
    });
  }, [storyFilter, q, language]);

  const extraLabels = {
    ar: {
      fatwas: 'الفتاوى',
      booklets: 'المشايخ والعلماء والشعراوي',
      books: 'المكتبة و الكتب والمجالات العلمية',
      dailyInfo: 'كل يوم فائدة كل يوم معلومة',
      dailyFigures: 'شخصية إسلامية و عربية يومياً',
      alfSunnah: 'ألف سنة في اليوم و الليلة',
      stories: 'القصص الإسلامية و العبر',
      readBook: 'قراءة الكتاب (فتح مباشر)',
      downloadBook: 'تنزيل الكتاب (.txt)',
      downloadBundle: 'تنزيل الكتب الظاهرة',
      openStory: 'قراءة القصة كاملة',
      prevItem: 'السابق',
      nextItem: 'التالي',
      allCats: 'الكل',
      catHadith: 'الحديث و السنن',
      catHistory: 'التاريخ الإسلامي',
      catSeerah: 'السيرة النبوية',
      catTafsir: 'التفسير و القرآن',
      catAqidah: 'العقيدة',
      catFiqh: 'الفقه و المواريث',
      catTazkiyah: 'التزكية و الأدب',
      catPsychology: 'علم النفس',
      catEduPsych: 'علم النفس التربوي',
      catSociology: 'علم الاجتماع (السوسيولوجيا)',
      catEconomics: 'الاقتصاد و المالية',
      catMarketing: 'التسويق والمبيعات',
      catManagement: 'الإدارة والقيادة',
      catHr: 'الموارد البشرية',
      catSecretarial: 'السكرتارية وإدارة المكاتب',
      catMedicine: 'الطب والعلوم الصحية',
      catEngineering: 'الهندسة والتقنية',
      catSciences: 'العلوم الطبيعية',
      catLaw: 'القانون والأنظمة',
      catPolitics: 'السياسة والدبلوماسية',
      catPhilosophy: 'الفلسفة والمنطق',
      catNovels: 'الأدب والروايات النثرية',
      catJournalism: 'المقالات والصحافة',
      authorAll: 'جميع المؤلفين',
      authorTaymiyyah: 'شيخ الإسلام ابن تيمية',
      authorQayyim: 'الإمام ابن القيم',
      authorFawzan: 'الشيخ صالح الفوزان',
      authorAlbani: 'الإمام الألباني',
      authorKutubSittah: 'الكتب الستة و الحديث',
      authorHistory: 'التاريخ و التراجم',
      authorTafsir: 'أئمة التفسير',
      authorModern: 'مؤلفو العلوم والمعارف',
      showingBooksCount: 'كتاباً متاحاً (عربي · فرنسي · إنجليزي)',
      storyAll: 'جميع القصص',
      storyProphets: 'قصص الأنبياء',
      storySahabah: 'الصحابة',
      storyKids: 'قصص تربوية',
      storyWisdom: 'الحكمة و الصالحون',
    },
    fr: {
      fatwas: 'Fatawa',
      booklets: 'Livrets des Savants',
      books: 'Livres & Bibliothèque Complète',
      dailyInfo: 'Sagesse & Savoir du Jour',
      dailyFigures: 'Figure Islamique & Arabe',
      alfSunnah: 'Mille Sunnahs Jour/Nuit',
      stories: 'Histoires & Sagesse',
      readBook: 'Lire le livre (Accès Direct)',
      downloadBook: 'Télécharger (.txt)',
      downloadBundle: 'Télécharger la sélection',
      openStory: 'Lire l’histoire',
      prevItem: 'Précédent',
      nextItem: 'Suivant',
      allCats: 'Tous',
      catHadith: 'Hadith & Sunan',
      catHistory: 'Histoire Islamique',
      catSeerah: 'Sira Prophétique',
      catTafsir: 'Tafsir & Coran',
      catAqidah: 'Croyance',
      catFiqh: 'Fiqh, Zakat & Mirath',
      catTazkiyah: 'Spiritualité',
      catPsychology: 'Psychologie',
      catEduPsych: 'Psychopédagogie',
      catSociology: 'Sociologie',
      catEconomics: 'Économie & Finance',
      catMarketing: 'Marketing',
      catManagement: 'Management',
      catHr: 'Ressources Humaines',
      catSecretarial: 'Secrétariat & Bureau',
      catMedicine: 'Médecine & Santé',
      catEngineering: 'Ingénierie & Tech',
      catSciences: 'Sciences Naturelles',
      catLaw: 'Droit & Réglementation',
      catPolitics: 'Sciences Politiques',
      catPhilosophy: 'Philosophie',
      catNovels: 'Littérature & Romans',
      catJournalism: 'Journalisme & Essais',
      authorAll: 'Tous les auteurs',
      authorTaymiyyah: 'Ibn Taymiyyah',
      authorQayyim: 'Ibn al-Qayyim',
      authorFawzan: 'Cheikh al-Fawzan',
      authorAlbani: 'Imam al-Albani',
      authorKutubSittah: 'Kutub as-Sittah',
      authorHistory: 'Historiens',
      authorTafsir: 'Exégètes',
      authorModern: 'Sciences & Académique',
      showingBooksCount: 'ouvrages (Arabe · Français · Anglais)',
      storyAll: 'Toutes',
      storyProphets: 'Prophètes',
      storySahabah: 'Compagnons',
      storyKids: 'Récits éducatifs',
      storyWisdom: 'Sagesse',
    },
    en: {
      fatwas: 'Fatwas',
      booklets: 'Scholars’ Booklets',
      books: 'Comprehensive Books Library',
      dailyInfo: 'Daily Benefit & Fact',
      dailyFigures: 'Daily Islamic & Arab Figure',
      alfSunnah: '1,000 Sunnahs Day & Night',
      stories: 'Islamic Stories',
      readBook: 'Read Book (Instant Reader)',
      downloadBook: 'Download (.txt)',
      downloadBundle: 'Download Filtered Books',
      openStory: 'Read Full Story',
      prevItem: 'Previous',
      nextItem: 'Next',
      allCats: 'All',
      catHadith: 'Hadith & Sunan',
      catHistory: 'Islamic History',
      catSeerah: 'Prophetic Seerah',
      catTafsir: 'Tafsir & Quran',
      catAqidah: 'Creed',
      catFiqh: 'Fiqh, Zakat & Mirath',
      catTazkiyah: 'Tazkiyah',
      catPsychology: 'Psychology',
      catEduPsych: 'Educational Psychology',
      catSociology: 'Sociology',
      catEconomics: 'Economics & Finance',
      catMarketing: 'Marketing',
      catManagement: 'Management',
      catHr: 'Human Resources',
      catSecretarial: 'Secretarial & Office',
      catMedicine: 'Medicine & Health',
      catEngineering: 'Engineering & Tech',
      catSciences: 'Natural Sciences',
      catLaw: 'Law & Legislation',
      catPolitics: 'Political Science',
      catPhilosophy: 'Philosophy & Logic',
      catNovels: 'Literature & Novels',
      catJournalism: 'Journalism & Media',
      authorAll: 'All Authors',
      authorTaymiyyah: 'Ibn Taymiyyah',
      authorQayyim: 'Ibn al-Qayyim',
      authorFawzan: 'Sheikh al-Fawzan',
      authorAlbani: 'Imam al-Albani',
      authorKutubSittah: 'Six Books & Hadith',
      authorHistory: 'History Scholars',
      authorTafsir: 'Tafsir Imams',
      authorModern: 'Sciences & Multidisciplinary',
      showingBooksCount: 'books available (AR · FR · EN)',
      storyAll: 'All Stories',
      storyProphets: 'Prophets',
      storySahabah: 'Sahabah',
      storyKids: 'Educational',
      storyWisdom: 'Wisdom & Pious',
    },
  }[language];

  // Strictly ONLY the 11 Library sections (NO Corners, NO Standalone Apps — Poetry moved to standalone app)
  const tabs = useMemo(() => {
    const base: { id: LibrarySubTab; label: string; count: number; icon: React.ReactNode }[] = [
      { id: 'books', label: extraLabels.books, count: ALL_LIBRARY_BOOKS.length, icon: <BookCopy className="w-4 h-4" /> },
      { id: 'fatwas', label: extraLabels.fatwas, count: FATWAS_COLLECTION.length, icon: <Scale className="w-4 h-4" /> },
      { id: 'booklets', label: extraLabels.booklets, count: SCHOLARS_BOOKLETS.length, icon: <BookMarked className="w-4 h-4" /> },
      { id: 'stories', label: extraLabels.stories, count: KIDS_STORIES.length, icon: <ScrollText className="w-4 h-4" /> },
      { id: 'siyar', label: t.library.tabSiyar, count: SIYAR_SCHOLARS.length, icon: <BookOpen className="w-4 h-4" /> },
      { id: 'sahabah', label: t.library.tabSahabah, count: SAHABAH_FIGURES.length, icon: <Users className="w-4 h-4" /> },
      { id: 'history', label: t.library.tabHistory, count: ISLAMIC_HISTORY_EVENTS.length, icon: <History className="w-4 h-4" /> },
      { id: 'benefits', label: t.library.tabBenefits, count: DAILY_BENEFITS.length, icon: <Lightbulb className="w-4 h-4" /> },
      { id: 'daily_info', label: extraLabels.dailyInfo, count: DAILY_INFO_FACTS.length, icon: <Lightbulb className="w-4 h-4" /> },
      { id: 'daily_figures', label: extraLabels.dailyFigures, count: DAILY_DUAL_PERSONALITIES.length, icon: <Users className="w-4 h-4" /> },
      { id: 'alf_sunnah', label: extraLabels.alfSunnah, count: TOTAL_DAILY_SUNNAH_REPETITIONS, icon: <SunMedium className="w-4 h-4" /> },
    ];

    const hidden = new Set(layoutCfg.hiddenIds);
    const visible = base.filter((tb) => !hidden.has(tb.id) && !hidden.has(`l-${tb.id}`));
    const sorted =
      layoutCfg.libraryOrder.length > 0
        ? [...visible].sort(
            (a, b) =>
              (new Map(layoutCfg.libraryOrder.map((id, i) => [id, i])).get(a.id) ?? 999) -
              (new Map(layoutCfg.libraryOrder.map((id, i) => [id, i])).get(b.id) ?? 999)
          )
        : visible;
    return applySectionListPref(sorted, libListPref);
  }, [extraLabels, t.library, language, layoutCfg, libListPref]);

  const usesGenericSearch =
    subTab === 'siyar' ||
    subTab === 'sahabah' ||
    subTab === 'history' ||
    subTab === 'benefits' ||
    subTab === 'books' ||
    subTab === 'stories';

  const buildBookExportSections = (book: IslamicBook): ExportSection[] =>
    expandBookChaptersToFull(book).map((ch) => ({
      title: ch.title[language],
      body: ch.excerpt[language],
      notes: ch.keyBenefits[language],
    }));

  const formatBookAsText = (book: IslamicBook) => {
    const chapters = expandBookChaptersToFull(book);
    return [
      book.title[language],
      `${book.author[language]} · ${book.era[language]} · ${book.volumesLabel[language]}`,
      '='.repeat(48),
      book.summary[language],
      '',
      ...chapters.flatMap((ch, idx) => [
        `${idx + 1}. ${ch.title[language]}`,
        '-'.repeat(36),
        ch.excerpt[language],
        '',
        ...ch.keyBenefits[language].map((b) => `• ${b}`),
        '',
      ]),
    ].join('\n');
  };

  const handleDownloadBook = (book: IslamicBook) => {
    downloadTextFile(`${book.id}.txt`, formatBookAsText(book));
  };

  const handleDownloadFilteredBooks = () => {
    const slice = filteredBooks.slice(0, 60);
    const compiled = slice.map((book) => formatBookAsText(book)).join('\n\n' + '#'.repeat(56) + '\n\n');
    downloadTextFile(`islamic-library-${language}.txt`, compiled);
  };

  const handleDownloadFilteredHtml = () => {
    const slice = filteredBooks.slice(0, 40);
    const sections: ExportSection[] = slice.map((book) => ({
      title: `${book.title[language]} — ${book.author[language]}`,
      body: expandBookChaptersToFull(book)
        .map((c, idx) => `${idx + 1}. ${c.title[language]}\n${c.excerpt[language]}`)
        .join('\n\n'),
    }));
    downloadHtmlEbook(
      `islamic-library-${language}.html`,
      extraLabels.books,
      `${formatDigits(slice.length)} ${extraLabels.showingBooksCount}`,
      sections,
      language
    );
  };

  const buildStorySections = (story: KidsStory): ExportSection[] => {
    const s = expandStoryToFullText(story, language);
    return [
      { title: story.title[language], body: s.opening },
      { title: language === 'ar' ? 'أحداث القصة الكاملة' : 'Full Narrative', body: s.events },
      { title: language === 'ar' ? 'الحكمة و العبرة' : 'Moral & Wisdom', body: s.dialogueAndWisdom },
      ...(s.familyPractice.trim()
        ? [{ title: language === 'ar' ? 'التطبيق الأسري' : 'Family Practice', body: s.familyPractice }]
        : []),
    ];
  };

  const handleDownloadStory = (story: KidsStory) => {
    const sections = expandStoryToFullText(story, language);
    const text = [
      story.title[language],
      `${story.heroName[language]} · ${story.ageNote[language]}`,
      '='.repeat(40),
      sections.opening,
      '',
      sections.events,
      '',
      sections.dialogueAndWisdom,
      ...(sections.familyPractice.trim() ? ['', sections.familyPractice] : []),
    ].join('\n');
    downloadTextFile(`${story.id}.txt`, text);
  };

  const handleCopyModalDetail = async (textToCopy: string) => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedDetail(true);
      setTimeout(() => setCopiedDetail(false), 1800);
    } catch {
      // ignore
    }
  };

  const activeTabMeta = tabs.find((tab) => tab.id === subTab) ?? tabs[0];

  const isLibraryCoreTab =
    subTab === 'books' ||
    subTab === 'stories' ||
    subTab === 'siyar' ||
    subTab === 'sahabah' ||
    subTab === 'history' ||
    subTab === 'benefits';

  return (
    <section className="space-y-4">
      {/* Dedicated Library Bar + Library Theme Strip + Sections Switcher (Hidden on standalone non-book sections) */}
      {isLibraryCoreTab && (
      <div
        className="rounded-2xl p-3.5 sm:p-4 space-y-3 overflow-x-clip w-full max-w-full"
        style={{
          background: activeLibraryTheme.bannerBg,
          border: `1.5px solid ${activeLibraryTheme.borderColor}`,
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 w-full min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: activeLibraryTheme.cardBg,
                color: activeLibraryTheme.accentColor,
                border: `1px solid ${activeLibraryTheme.borderColor}`,
              }}
            >
              {activeTabMeta?.icon}
            </span>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold truncate" style={{ color: activeLibraryTheme.textPrimary }}>
                {activeTabMeta?.label}
                {activeTabMeta && activeTabMeta.count > 0 ? ` (${formatDigits(activeTabMeta.count)})` : ''}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto sm:flex-initial justify-start sm:justify-end min-w-0 max-w-full">
            {usesGenericSearch && (
              <div className="relative basis-full sm:basis-auto sm:w-64 min-w-0">
                <Search
                  className="w-4 h-4 absolute top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{
                    color: activeLibraryTheme.textSecondary,
                    right: language === 'ar' ? '12px' : undefined,
                    left: language !== 'ar' ? '12px' : undefined,
                  }}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.library.searchPlaceholder}
                  aria-label={t.library.searchPlaceholder}
                  className={`w-full min-h-[38px] py-1.5 rounded-xl text-xs sm:text-sm outline-none ${
                    language === 'ar' ? 'pr-9 pl-3' : 'pl-9 pr-3'
                  }`}
                  style={{
                    backgroundColor: activeLibraryTheme.cardBg,
                    color: activeLibraryTheme.textPrimary,
                    border: `1px solid ${activeLibraryTheme.borderColor}`,
                  }}
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowTurathModal(true)}
              className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: 'var(--gold-soft)',
                color: 'var(--accent-gold)',
                border: '1px solid var(--accent-gold)',
              }}
            >
              <Library className="w-3.5 h-3.5" />
              <span>
                {language === 'ar'
                  ? `الأرشيف (${formatDigits(turathTotalCatalog)})`
                  : `Archive (${turathTotalCatalog})`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.setItem('maalem_reader_engine', 'pro_screen');
                } catch {
                  // ignore
                }
                if (activeBook) {
                  setActiveBook({ ...activeBook });
                } else if (ALL_LIBRARY_BOOKS[0]) {
                  openBookImmediately(ALL_LIBRARY_BOOKS[0], 0);
                }
              }}
              className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: activeLibraryTheme.cardBg,
                color: activeLibraryTheme.accentColor,
                border: `1px solid ${activeLibraryTheme.accentColor}`,
              }}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{language === 'ar' ? 'قارئ الشاشات 2' : 'Pro Reader'}</span>
            </button>

            {onOpenVideoReader && (
              <button
                type="button"
                onClick={() => onOpenVideoReader()}
                className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: '#0F172A',
                  color: '#FFFFFF',
                  border: '1px solid rgba(255,255,255,0.2)',
                }}
              >
                <Film className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{language === 'ar' ? 'قارئ الفيديو' : 'Video Reader'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setSectionMenuOpen((v) => !v)}
              aria-expanded={sectionMenuOpen}
              className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              style={{
                backgroundColor: sectionMenuOpen ? activeLibraryTheme.accentColor : activeLibraryTheme.cardBg,
                color: sectionMenuOpen ? '#FFFFFF' : activeLibraryTheme.textPrimary,
                border: `1px solid ${activeLibraryTheme.borderColor}`,
              }}
            >
              <span>
                {language === 'ar'
                  ? `أقسام المكتبة (${formatDigits(tabs.length)})`
                  : `Library Sections (${tabs.length})`}
              </span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${sectionMenuOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* Always-accessible Horizontal Library Tabs + Library Theme Swatches */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {LIBRARY_THEMES.map((th) => {
              const selected = activeLibraryTheme.id === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => handleSelectLibraryTheme(th.id)}
                  title={th.name[language]}
                  className="min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all"
                  style={{
                    backgroundColor: th.cardBg,
                    color: th.textPrimary,
                    border: `${selected ? '2px' : '1px'} solid ${selected ? th.accentColor : th.borderColor}`,
                  }}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: th.accentColor }}
                  />
                  <span>{th.name[language]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {sectionMenuOpen && (
          <div
            className="flex flex-wrap items-center gap-1.5 pt-2.5"
            style={{ borderTop: `1px solid ${activeLibraryTheme.borderColor}` }}
          >
            {tabs.map((tab) => {
              const active = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setSubTab(tab.id);
                    setActiveBook(null);
                    setSectionMenuOpen(false);
                    scrollToViewportTop();
                  }}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors"
                  style={{
                    backgroundColor: active ? activeLibraryTheme.accentColor : activeLibraryTheme.cardBg,
                    color: active ? '#FFFFFF' : activeLibraryTheme.textPrimary,
                    border: `1px solid ${active ? activeLibraryTheme.accentColor : activeLibraryTheme.borderColor}`,
                  }}
                >
                  {tab.icon}
                  <span>
                    {tab.label}
                    {tab.count > 0 ? ` (${formatDigits(tab.count)})` : ''}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <SectionListManager
          scopeKey="library_sections_list"
          language={language}
          title={{ ar: 'أقسام المكتبة', fr: 'des Sections', en: 'Library Sections' }}
          items={[
            { id: 'books', label: extraLabels.books },
            { id: 'fatwas', label: extraLabels.fatwas },
            { id: 'booklets', label: extraLabels.booklets },
            { id: 'stories', label: extraLabels.stories },
            { id: 'siyar', label: t.library.tabSiyar },
            { id: 'sahabah', label: t.library.tabSahabah },
            { id: 'history', label: t.library.tabHistory },
            { id: 'benefits', label: t.library.tabBenefits },
            { id: 'daily_info', label: extraLabels.dailyInfo },
            { id: 'daily_figures', label: extraLabels.dailyFigures },
            { id: 'alf_sunnah', label: extraLabels.alfSunnah },
          ]}
          onPrefChange={setLibListPref}
          allowAddCustom={false}
          canManageVisibility={accessRole === 'developer' || accessRole === 'super_admin'}
        />
      </div>
      )}

      {/* 11 Strictly Library Sections */}
      {subTab === 'fatwas' && <FatwasAndBookletsView language={language} mode="fatwas" />}
      {subTab === 'booklets' && <FatwasAndBookletsView language={language} mode="booklets" />}
      {subTab === 'daily_info' && <DailyInfoAndBenefitsView language={language} />}
      {subTab === 'daily_figures' && <DailyFiguresView language={language} />}
      {subTab === 'alf_sunnah' && <AlfSunnahView language={language} />}

      {/* Tab: المكتبة و الكتب الإسلامية (Direct Book Reader Jump on Click) */}
      {subTab === 'books' && (
        <div className="space-y-4">
          {activeBook ? (
            <BookReaderView
              book={activeBook}
              initialChapterIdx={activeBookChapterIdx}
              language={language}
              onClose={() => {
                setActiveBook(null);
                scrollToViewportTop();
              }}
              onDownloadBook={handleDownloadBook}
            />
          ) : (
            <>
              {/* Integrated Zero-Ad Offline Islamic Libraries (Midad & Islamweb) */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setExternalLibSource((v) => (v === 'midad' ? 'none' : 'midad'))}
                    className="min-h-[40px] px-4 rounded-2xl text-xs font-extrabold border cursor-pointer transition"
                    style={{
                      backgroundColor: externalLibSource === 'midad' ? '#1D4ED8' : activeLibraryTheme.cardBg,
                      color: externalLibSource === 'midad' ? '#FFFFFF' : activeLibraryTheme.textPrimary,
                      borderColor: externalLibSource === 'midad' ? '#1D4ED8' : activeLibraryTheme.borderColor,
                    }}
                  >
                    {externalLibSource === 'midad' ? 'إغلاق مكتبة مداد' : 'موقع مداد (كتب · مقالات · خطب · صوتيات — بلا إعلانات)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setExternalLibSource((v) => (v === 'islamweb' ? 'none' : 'islamweb'))}
                    className="min-h-[40px] px-4 rounded-2xl text-xs font-extrabold border cursor-pointer transition"
                    style={{
                      backgroundColor: externalLibSource === 'islamweb' ? '#047857' : activeLibraryTheme.cardBg,
                      color: externalLibSource === 'islamweb' ? '#FFFFFF' : activeLibraryTheme.textPrimary,
                      borderColor: externalLibSource === 'islamweb' ? '#047857' : activeLibraryTheme.borderColor,
                    }}
                  >
                    {externalLibSource === 'islamweb' ? 'إغلاق إسلام ويب' : 'إسلام ويب (المكتبة · المقالات · الفتاوى · الاستشارات — بلا إعلانات)'}
                  </button>
                </div>

                {externalLibSource === 'midad' && (
                  <CleanWebReaderHub
                    siteId="midad"
                    title="موقع مداد (midad.com) — بدون إعلانات وأوفلاين"
                    subtitle="مقالات، خطب، محاضرات، كتب، فتاوى، وتلاوات قرآنية — تُحفظ تلقائياً للتصفح بدون إنترنت."
                    accentColor="#1D4ED8"
                    presets={MIDAD_PRESETS}
                    autoLoadFirst
                  />
                )}

                {externalLibSource === 'islamweb' && (
                  <CleanWebReaderHub
                    siteId="islamweb"
                    title="شبكة إسلام ويب (islamweb.net) — بدون إعلانات وأوفلاين"
                    subtitle="المكتبة الإسلامية، الفتاوى، الاستشارات، المقالات، القرآن والسيرة — بدون إعلانات وتدعم الحفظ بدون إنترنت."
                    accentColor="#047857"
                    presets={ISLAMWEB_PRESETS}
                    autoLoadFirst
                  />
                )}
              </div>

              {/* Prominent Always-Visible Academic & Islamic Disciplines Directory (23 Fields) */}
              <div
                className="rounded-3xl p-4 sm:p-5 space-y-3"
                style={{
                  backgroundColor: activeLibraryTheme.cardBg,
                  border: `1.5px solid ${activeLibraryTheme.borderColor}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm sm:text-base font-extrabold" style={{ color: activeLibraryTheme.textPrimary }}>
                      {language === 'ar'
                        ? 'المجالات العلمية والأكاديمية والشرعية (٢٣ تخصصاً شاملاً)'
                        : 'Academic, Scientific & Islamic Disciplines (23 Fields)'}
                    </h2>
                    <p className="text-[11px]" style={{ color: activeLibraryTheme.textSecondary }}>
                      {language === 'ar'
                        ? 'انقر على أي مجال (علم النفس، السوسيولوجيا، الاقتصاد، التسويق، الطب، الهندسة، الموارد البشرية...) لعرض مؤلفاته فوراً'
                        : 'Select any discipline below to browse its curated books and chapters immediately'}
                    </p>
                  </div>
                  <span
                    className="px-3 py-1 rounded-xl text-[11px] font-bold"
                    style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                  >
                    {formatDigits(ALL_LIBRARY_BOOKS.length)} {language === 'ar' ? 'كتاباً' : 'books'}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                  {(
                    [
                      { id: 'all', label: extraLabels.allCats },
                      { id: 'psychology', label: extraLabels.catPsychology },
                      { id: 'educational_psychology', label: extraLabels.catEduPsych },
                      { id: 'sociology', label: extraLabels.catSociology },
                      { id: 'economics', label: extraLabels.catEconomics },
                      { id: 'marketing', label: extraLabels.catMarketing },
                      { id: 'management', label: extraLabels.catManagement },
                      { id: 'hr', label: extraLabels.catHr },
                      { id: 'secretarial', label: extraLabels.catSecretarial },
                      { id: 'medicine', label: extraLabels.catMedicine },
                      { id: 'engineering', label: extraLabels.catEngineering },
                      { id: 'sciences', label: extraLabels.catSciences },
                      { id: 'law', label: extraLabels.catLaw },
                      { id: 'politics', label: extraLabels.catPolitics },
                      { id: 'philosophy', label: extraLabels.catPhilosophy },
                      { id: 'literature_novels', label: extraLabels.catNovels },
                      { id: 'journalism', label: extraLabels.catJournalism },
                      { id: 'tafsir', label: extraLabels.catTafsir },
                      { id: 'hadith', label: extraLabels.catHadith },
                      { id: 'aqidah', label: extraLabels.catAqidah },
                      { id: 'fiqh', label: extraLabels.catFiqh },
                      { id: 'seerah', label: extraLabels.catSeerah },
                      { id: 'history', label: extraLabels.catHistory },
                      { id: 'tazkiyah', label: extraLabels.catTazkiyah },
                    ] as { id: 'all' | IslamicBook['category']; label: string }[]
                  ).map((cat) => {
                    const active = bookCategoryFilter === cat.id;
                    const count =
                      cat.id === 'all'
                        ? ALL_LIBRARY_BOOKS.length
                        : ALL_LIBRARY_BOOKS.filter((b) => b.category === cat.id).length;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setBookCategoryFilter(cat.id)}
                        className="min-h-[42px] px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center justify-between gap-1.5 text-start transition-all cursor-pointer"
                        style={{
                          backgroundColor: active ? activeLibraryTheme.accentColor : 'var(--bg-surface-alt)',
                          color: active ? '#FFFFFF' : activeLibraryTheme.textPrimary,
                          border: `1px solid ${active ? activeLibraryTheme.accentColor : activeLibraryTheme.borderColor}`,
                        }}
                      >
                        <span className="truncate">{cat.label}</span>
                        <span
                          className="shrink-0 text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded-md"
                          style={{
                            backgroundColor: active ? 'rgba(255,255,255,0.22)' : activeLibraryTheme.cardBg,
                            color: active ? '#FFFFFF' : 'var(--accent-gold)',
                          }}
                        >
                          {formatDigits(count)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Compact Trigger Banner for Turath 8,609-Book Archive Popup (Hidden/Folded by default) */}
              <div
                className="rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2.5"
                style={{
                  backgroundColor: activeLibraryTheme.cardBg,
                  border: `1px dashed ${activeLibraryTheme.borderColor}`,
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Library className="w-5 h-5 shrink-0" style={{ color: activeLibraryTheme.accentColor }} />
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold truncate" style={{ color: activeLibraryTheme.textPrimary }}>
                      {language === 'ar'
                        ? `أرشيف التراث الشامل (${formatDigits(turathTotalCatalog)} كتاباً تراثياً)`
                        : `Turath Archive (${turathTotalCatalog.toLocaleString()} Volumes)`}
                    </div>
                    <div className="text-[11px] truncate" style={{ color: activeLibraryTheme.textSecondary }}>
                      {language === 'ar'
                        ? 'تم طي الأرشيف في نافذة منبثقة مستقلة ليبقى التصفح خفيفاً ومرتباً'
                        : 'Archive folded into a dedicated popup explorer'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTurathModal(true)}
                  className="min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                  style={{ backgroundColor: activeLibraryTheme.accentColor, color: '#FFFFFF' }}
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'إظهار وفتح الأرشيف الشامل' : 'Open Turath Archive'}</span>
                </button>
              </div>

              {/* Author Filter Chips + Download Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {(
                    [
                      { id: 'all', label: extraLabels.authorAll },
                      { id: 'ibn_taymiyyah', label: extraLabels.authorTaymiyyah },
                      { id: 'ibn_qayyim', label: extraLabels.authorQayyim },
                      { id: 'al_fawzan', label: extraLabels.authorFawzan },
                      { id: 'al_albani', label: extraLabels.authorAlbani },
                      { id: 'kutub_sittah', label: extraLabels.authorKutubSittah },
                      { id: 'history_scholars', label: extraLabels.authorHistory },
                      { id: 'tafsir_scholars', label: extraLabels.authorTafsir },
                      { id: 'other', label: extraLabels.authorModern },
                    ] as const
                  ).map((tag) => {
                    const active = bookAuthorFilter === tag.id;
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => setBookAuthorFilter(tag.id)}
                        className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                        style={{
                          backgroundColor: active ? activeLibraryTheme.accentColor : activeLibraryTheme.cardBg,
                          color: active ? '#FFFFFF' : activeLibraryTheme.textSecondary,
                          border: `1px solid ${active ? activeLibraryTheme.accentColor : activeLibraryTheme.borderColor}`,
                        }}
                      >
                        {tag.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="text-xs font-semibold px-3 py-1.5" style={{ color: 'var(--accent-gold)' }}>
                    {formatDigits(filteredBooks.length)} {extraLabels.showingBooksCount}
                  </div>
                  {filteredBooks.length > 0 && (
                    <>
                      <button
                        type="button"
                        onClick={handleDownloadFilteredHtml}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                        style={{
                          backgroundColor: 'var(--accent-soft)',
                          color: activeLibraryTheme.accentColor,
                          border: `1px solid ${activeLibraryTheme.accentColor}`,
                        }}
                      >
                        <FileCode2 className="w-3.5 h-3.5" />
                        <span>{language === 'ar' ? 'موسوعة إلكترونية (.html)' : 'Bundle (.html)'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadFilteredBooks}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                        style={{
                          backgroundColor: 'var(--gold-soft)',
                          color: 'var(--accent-gold)',
                          border: '1px solid var(--accent-gold)',
                        }}
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{extraLabels.downloadBundle}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {paginatedBooks.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
                    {paginatedBooks.map((book) => {
                      const fullChapters = expandBookChaptersToFull(book);
                      const opener = fullChapters[0]?.excerpt[language] || book.summary[language];
                      return (
                        <article
                          key={book.id}
                          className="rounded-3xl p-6 flex flex-col justify-between gap-5"
                          style={{
                            backgroundColor: activeLibraryTheme.cardBg,
                            border: `1px solid ${activeLibraryTheme.borderColor}`,
                            boxShadow: 'var(--shadow-card)',
                          }}
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2 text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                              <span>{book.author[language]}</span>
                              <span>{book.volumesLabel[language]}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => openBookImmediately(book, 0)}
                              className="text-start block w-full group"
                            >
                              <h2 className="font-arabic-serif text-lg sm:text-xl font-bold group-hover:underline" style={{ color: activeLibraryTheme.textPrimary }}>
                                {book.title[language]}
                              </h2>
                            </button>
                            <div className="text-xs" style={{ color: activeLibraryTheme.textSecondary }}>
                              {book.era[language]}
                            </div>
                            <p className="font-arabic-serif text-xs sm:text-sm leading-relaxed whitespace-pre-line" style={{ color: activeLibraryTheme.textSecondary }}>
                              {opener}
                            </p>
                            <ul className="space-y-1 pt-2">
                              {fullChapters.map((ch, idx) => (
                                <li key={ch.id}>
                                  <button
                                    type="button"
                                    onClick={() => openBookImmediately(book, idx)}
                                    className="text-xs flex items-center gap-2 text-start hover:underline py-0.5"
                                    style={{ color: activeLibraryTheme.textPrimary }}
                                  >
                                    <span className="font-mono tabular-nums shrink-0" style={{ color: activeLibraryTheme.accentColor }}>
                                      {formatDigits(idx + 1)}.
                                    </span>
                                    <span>{ch.title[language]}</span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="pt-4 space-y-2.5" style={{ borderTop: `1px solid ${activeLibraryTheme.borderColor}` }}>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openBookImmediately(book, 0)}
                                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2"
                                style={{
                                  backgroundColor: activeLibraryTheme.accentColor,
                                  color: '#FFFFFF',
                                }}
                              >
                                <BookOpen className="w-4 h-4" />
                                <span>{extraLabels.readBook}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  printOrSaveAsPdf(
                                    book.title[language],
                                    `${book.author[language]} · ${book.volumesLabel[language]}`,
                                    buildBookExportSections(book),
                                    language
                                  )
                                }
                                className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                                style={{
                                  backgroundColor: 'var(--gold-soft)',
                                  color: 'var(--accent-gold)',
                                  border: '1px solid var(--accent-gold)',
                                }}
                              >
                                <Printer className="w-4 h-4" />
                                <span>PDF</span>
                              </button>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  downloadWordDoc(
                                    book.id,
                                    book.title[language],
                                    `${book.author[language]} · ${book.volumesLabel[language]}`,
                                    buildBookExportSections(book),
                                    language
                                  )
                                }
                                className="min-h-[34px] px-2.5 rounded-xl text-[11px] font-semibold flex items-center gap-1"
                                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                              >
                                <FileText className="w-3.5 h-3.5" style={{ color: activeLibraryTheme.accentColor }} />
                                <span>Word (.doc)</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  downloadHtmlEbook(
                                    book.id,
                                    book.title[language],
                                    `${book.author[language]} · ${book.volumesLabel[language]}`,
                                    buildBookExportSections(book),
                                    language
                                  )
                                }
                                className="min-h-[34px] px-2.5 rounded-xl text-[11px] font-semibold flex items-center gap-1"
                                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                              >
                                <FileCode2 className="w-3.5 h-3.5" style={{ color: activeLibraryTheme.accentColor }} />
                                <span>HTML</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDownloadBook(book)}
                                className="min-h-[34px] px-2.5 rounded-xl text-[11px] font-semibold flex items-center gap-1"
                                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>TXT</span>
                              </button>

                              <a
                                href={`https://archive.org/search?query=${encodeURIComponent(book.title.ar)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="min-h-[34px] px-2.5 rounded-xl text-[11px] font-semibold flex items-center gap-1"
                                style={{ backgroundColor: 'var(--bg-surface-alt)', color: activeLibraryTheme.accentColor }}
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span>{language === 'ar' ? 'رابط المصدر' : 'Source'}</span>
                              </a>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  {totalBookPages > 1 && (
                    <div
                      className="rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
                      style={{
                        backgroundColor: activeLibraryTheme.cardBg,
                        border: `1px solid ${activeLibraryTheme.borderColor}`,
                      }}
                    >
                      <button
                        type="button"
                        disabled={bookPage <= 1}
                        onClick={() => {
                          setBookPage((p) => Math.max(1, p - 1));
                          scrollToViewportTop();
                        }}
                        className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        <ChevronRight className="w-4 h-4" />
                        <span>{extraLabels.prevItem}</span>
                      </button>

                      <div className="flex items-center gap-1.5 flex-wrap justify-center">
                        {(() => {
                          const pages: (number | 'dots')[] = [];
                          const addPage = (p: number) => {
                            if (p >= 1 && p <= totalBookPages && !pages.includes(p)) pages.push(p);
                          };
                          addPage(1);
                          if (bookPage > 4) pages.push('dots');
                          for (let p = Math.max(2, bookPage - 2); p <= Math.min(totalBookPages - 1, bookPage + 2); p++) {
                            addPage(p);
                          }
                          if (bookPage < totalBookPages - 3) pages.push('dots');
                          if (totalBookPages > 1) addPage(totalBookPages);
                          return pages.map((entry, idx) =>
                            entry === 'dots' ? (
                              <span key={`dots-${idx}`} className="px-1.5 text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
                                …
                              </span>
                            ) : (
                              <button
                                key={entry}
                                type="button"
                                onClick={() => {
                                  setBookPage(entry);
                                  scrollToViewportTop();
                                }}
                                className="min-w-[36px] min-h-[36px] px-2 rounded-xl text-xs font-mono font-bold tabular-nums"
                                style={{
                                  backgroundColor: entry === bookPage ? activeLibraryTheme.accentColor : 'var(--bg-surface-alt)',
                                  color: entry === bookPage ? '#FFFFFF' : 'var(--text-secondary)',
                                }}
                              >
                                {formatDigits(entry)}
                              </button>
                            )
                          );
                        })()}
                      </div>

                      <button
                        type="button"
                        disabled={bookPage >= totalBookPages}
                        onClick={() => {
                          setBookPage((p) => Math.min(totalBookPages, p + 1));
                          scrollToViewportTop();
                        }}
                        className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        <span>{extraLabels.nextItem}</span>
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <EmptyLibraryState message={t.library.emptyResults} />
              )}
            </>
          )}
        </div>
      )}

      {/* Tab: القصص الإسلامية والعبر */}
      {subTab === 'stories' && (
        <div className="space-y-5">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(
              [
                { id: 'all', label: extraLabels.storyAll },
                { id: 'prophets', label: extraLabels.storyProphets },
                { id: 'sahabah', label: extraLabels.storySahabah },
                { id: 'kids_stories', label: extraLabels.storyKids },
                { id: 'wisdom', label: extraLabels.storyWisdom },
              ] as { id: 'all' | KidsStory['section']; label: string }[]
            ).map((sec) => {
              const active = storyFilter === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setStoryFilter(sec.id)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: active ? 'var(--gold-soft)' : activeLibraryTheme.cardBg,
                    color: active ? 'var(--accent-gold)' : activeLibraryTheme.textSecondary,
                    border: `1px solid ${active ? 'var(--accent-gold)' : activeLibraryTheme.borderColor}`,
                  }}
                >
                  {sec.label}
                </button>
              );
            })}
          </div>

          {filteredStories.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
              {filteredStories.map((st) => {
                const fullSections = expandStoryToFullText(st, language);
                return (
                  <article
                    key={st.id}
                    onClick={() => setActiveStory(st)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveStory(st);
                      }
                    }}
                    className="rounded-3xl p-6 flex flex-col justify-between gap-4 cursor-pointer transition-all hover:scale-[1.01]"
                    style={{
                      backgroundColor: activeLibraryTheme.cardBg,
                      border: `1px solid ${activeLibraryTheme.borderColor}`,
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div className="space-y-2.5 min-w-0 w-full">
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold min-w-0 w-full" style={{ color: 'var(--accent-gold)' }}>
                        <span className="min-w-0 flex-1 truncate">{st.heroName[language]} · {st.ageNote[language]}</span>
                        <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                      </div>
                      <h2
                        dir={language === 'ar' ? 'rtl' : 'ltr'}
                        className="w-full block font-arabic-serif text-base sm:text-lg font-bold leading-snug break-normal whitespace-normal hover:underline"
                        style={{ color: activeLibraryTheme.textPrimary }}
                      >
                        {st.title[language]}
                      </h2>
                      <p className="font-arabic-serif text-xs sm:text-sm leading-loose whitespace-pre-line break-words" style={{ color: activeLibraryTheme.textSecondary }}>
                        {fullSections.events}
                      </p>
                      {fullSections.dialogueAndWisdom && (
                        <div className="p-3 rounded-2xl text-xs leading-relaxed border" style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: activeLibraryTheme.textPrimary }}>
                          {fullSections.dialogueAndWisdom}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      <div className="p-3.5 rounded-2xl text-xs font-medium" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}>
                        {st.moralLesson[language]}
                      </div>
                      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => setActiveStory(st)}
                          className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold"
                          style={{ backgroundColor: activeLibraryTheme.accentColor, color: '#FFFFFF' }}
                        >
                          {extraLabels.openStory}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadStory(st)}
                          aria-label={extraLabels.downloadBook}
                          className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                          style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{language === 'ar' ? 'تنزيل' : 'Save'}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyLibraryState message={t.library.emptyResults} />
          )}
        </div>
      )}

      {/* Tab: سير و تراجم */}
      {subTab === 'siyar' && (
        <div className="space-y-6">
          {/* سلاسل وحلقات التراجم والسير المرئية (د. طارق السويدان والشيخ بدر المشاري) */}
          {(() => {
            const scholarEpisodes = SIYAR_VIDEO_EPISODES.filter((ep) => ep.scholar === siyarScholarTab);
            const seriesNames = Array.from(new Set(scholarEpisodes.map((ep) => ep.series)));
            const shownEpisodes =
              siyarSeriesFilter === 'all'
                ? scholarEpisodes
                : scholarEpisodes.filter((ep) => ep.series === siyarSeriesFilter);
            const activeEp =
              shownEpisodes.find((ep) => ep.id === activeSiyarVideoId) ||
              scholarEpisodes.find((ep) => ep.id === activeSiyarVideoId) ||
              shownEpisodes[0] ||
              scholarEpisodes[0];

            return (
              <div
                className="rounded-3xl p-4 sm:p-6 space-y-4"
                style={{
                  backgroundColor: activeLibraryTheme.cardBg,
                  border: `1.5px solid ${activeLibraryTheme.accentColor}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-extrabold" style={{ color: 'var(--accent-gold)' }}>
                      ★ مكتبة التراجم والسير المرئية (يوتيوب مدمج + قارئ الفيديو)
                    </div>
                    <h2 className="text-base sm:text-lg font-extrabold" style={{ color: activeLibraryTheme.textPrimary }}>
                      سلاسل وحلقات د. طارق السويدان والشيخ بدر المشاري ({formatDigits(SIYAR_VIDEO_EPISODES.length)} حلقة)
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSiyarScholarTab('suwaidan');
                        setSiyarSeriesFilter('all');
                        const first = SIYAR_VIDEO_EPISODES.find((e) => e.scholar === 'suwaidan');
                        if (first) setActiveSiyarVideoId(first.id);
                      }}
                      className="min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold cursor-pointer"
                      style={{
                        backgroundColor: siyarScholarTab === 'suwaidan' ? activeLibraryTheme.accentColor : 'var(--bg-surface-alt)',
                        color: siyarScholarTab === 'suwaidan' ? '#FFFFFF' : activeLibraryTheme.textPrimary,
                      }}
                    >
                      د. طارق السويدان ({formatDigits(SIYAR_VIDEO_EPISODES.filter((e) => e.scholar === 'suwaidan').length)})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSiyarScholarTab('mishari');
                        setSiyarSeriesFilter('all');
                        const first = SIYAR_VIDEO_EPISODES.find((e) => e.scholar === 'mishari');
                        if (first) setActiveSiyarVideoId(first.id);
                      }}
                      className="min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold cursor-pointer"
                      style={{
                        backgroundColor: siyarScholarTab === 'mishari' ? activeLibraryTheme.accentColor : 'var(--bg-surface-alt)',
                        color: siyarScholarTab === 'mishari' ? '#FFFFFF' : activeLibraryTheme.textPrimary,
                      }}
                    >
                      الشيخ بدر المشاري ({formatDigits(SIYAR_VIDEO_EPISODES.filter((e) => e.scholar === 'mishari').length)})
                    </button>
                  </div>
                </div>

                {/* Series filter chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setSiyarSeriesFilter('all')}
                    className="min-h-[32px] px-3 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer"
                    style={{
                      backgroundColor: siyarSeriesFilter === 'all' ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
                      color: siyarSeriesFilter === 'all' ? '#fff' : activeLibraryTheme.textPrimary,
                    }}
                  >
                    كل السلاسل ({formatDigits(scholarEpisodes.length)})
                  </button>
                  {seriesNames.map((sr) => (
                    <button
                      key={sr}
                      type="button"
                      onClick={() => setSiyarSeriesFilter(sr)}
                      className="min-h-[32px] px-3 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer"
                      style={{
                        backgroundColor: siyarSeriesFilter === sr ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
                        color: siyarSeriesFilter === sr ? '#fff' : activeLibraryTheme.textPrimary,
                      }}
                    >
                      {sr}
                    </button>
                  ))}
                </div>

                {/* Active Embedded Player */}
                {activeEp && (
                  <div className="rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-black">
                    <YouTubeEmbedPlayer
                      key={activeEp.youtubeId}
                      videoId={activeEp.youtubeId}
                      title={activeEp.title}
                      searchFallbackQuery={`${activeEp.scholar === 'suwaidan' ? 'طارق السويدان' : 'بدر المشاري'} ${activeEp.title}`}
                    />
                    <div
                      className="p-3 flex flex-wrap items-center justify-between gap-2"
                      style={{ backgroundColor: 'var(--bg-surface-alt)' }}
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold" style={{ color: 'var(--accent-gold)' }}>
                          {activeEp.scholar === 'suwaidan' ? 'د. طارق السويدان' : 'الشيخ بدر المشاري'} · {activeEp.series}
                        </div>
                        <div className="text-xs sm:text-sm font-extrabold truncate" style={{ color: 'var(--text-primary)' }}>
                          {activeEp.title}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {onOpenVideoReader && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenVideoReader(
                                `https://www.youtube.com/watch?v=${activeEp.youtubeId}`,
                                activeEp.title
                              )
                            }
                            className="min-h-[34px] px-3 rounded-xl text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
                            style={{ backgroundColor: 'var(--accent-primary)', color: '#fff' }}
                          >
                            <Film className="w-3.5 h-3.5" />
                            <span>فتح في قارئ الفيديو</span>
                          </button>
                        )}
                        <a
                          href={`https://www.youtube.com/watch?v=${activeEp.youtubeId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[34px] px-3 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 bg-red-600 text-white"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>يوتيوب مباشر</span>
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {/* Episodes Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-72 overflow-y-auto pr-1">
                  {shownEpisodes.map((ep, eIdx) => {
                    const isSelected = activeEp?.id === ep.id;
                    return (
                      <button
                        key={ep.id}
                        type="button"
                        onClick={() => setActiveSiyarVideoId(ep.id)}
                        className="text-start p-2.5 rounded-xl flex items-start gap-2.5 transition cursor-pointer"
                        style={{
                          backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                          border: `1px solid ${isSelected ? activeLibraryTheme.accentColor : activeLibraryTheme.borderColor}`,
                        }}
                      >
                        <span
                          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                          style={{
                            backgroundColor: isSelected ? activeLibraryTheme.accentColor : 'var(--gold-soft)',
                            color: isSelected ? '#fff' : 'var(--accent-gold)',
                          }}
                        >
                          {isSelected ? <Play className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-bold" style={{ color: 'var(--accent-gold)' }}>
                            {ep.series} · #{formatDigits(eIdx + 1)}
                          </div>
                          <div className="text-xs font-bold line-clamp-2" style={{ color: activeLibraryTheme.textPrimary }}>
                            {ep.title}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {filteredSiyar.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
              {filteredSiyar.map((item, idx) => (
              <article
                key={item.id}
                onClick={() => {
                  setCopiedDetail(false);
                  setSelectedDetail({ kind: 'figure', list: filteredSiyar, index: idx });
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedDetail({ kind: 'figure', list: filteredSiyar, index: idx });
                  }
                }}
                className="rounded-3xl p-6 flex flex-col justify-between gap-4 cursor-pointer transition-all hover:scale-[1.01]"
                style={{
                  backgroundColor: activeLibraryTheme.cardBg,
                  border: `1px solid ${activeLibraryTheme.borderColor}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                    <span>{item.era[language]}</span>
                    <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                  </div>
                  <h2 className="mt-1.5 text-lg font-bold" style={{ color: activeLibraryTheme.textPrimary }}>
                    {item.name[language]}
                  </h2>
                  <p className="mt-2.5 text-xs sm:text-sm leading-relaxed" style={{ color: activeLibraryTheme.textSecondary }}>
                    {item.bio[language]}
                  </p>
                </div>

                <div
                  className="pt-3 space-y-1.5 text-xs"
                  style={{ borderTop: `1px solid ${activeLibraryTheme.borderColor}`, color: activeLibraryTheme.textSecondary }}
                >
                  {item.keyWorksOrDeed && (
                    <p>
                      <strong style={{ color: activeLibraryTheme.textPrimary }}>
                        {t.library.keyWorksLabel}:
                      </strong>{' '}
                      {item.keyWorksOrDeed[language]}
                    </p>
                  )}
                  <p>
                    <strong style={{ color: activeLibraryTheme.textPrimary }}>
                      {t.library.legacyLabel}:
                    </strong>{' '}
                    {item.legacy[language]}
                  </p>
                </div>
              </article>
            ))}
            </div>
          ) : (
            <EmptyLibraryState message={t.library.emptyResults} />
          )}
        </div>
      )}

      {/* Tab: رجال حول الرسول ﷺ */}
      {subTab === 'sahabah' && (
        filteredSahabah.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
            {filteredSahabah.map((item, idx) => (
              <article
                key={item.id}
                onClick={() => {
                  setCopiedDetail(false);
                  setSelectedDetail({ kind: 'figure', list: filteredSahabah, index: idx });
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedDetail({ kind: 'figure', list: filteredSahabah, index: idx });
                  }
                }}
                className="rounded-3xl p-6 flex flex-col justify-between gap-4 cursor-pointer transition-all hover:scale-[1.01]"
                style={{
                  backgroundColor: activeLibraryTheme.cardBg,
                  border: `1px solid ${activeLibraryTheme.borderColor}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                    <span>{item.era[language]}</span>
                    <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                  </div>
                  <h2 className="mt-1.5 text-lg font-bold" style={{ color: activeLibraryTheme.textPrimary }}>
                    {item.name[language]}
                  </h2>
                  <p className="mt-2.5 text-xs sm:text-sm leading-relaxed" style={{ color: activeLibraryTheme.textSecondary }}>
                    {item.bio[language]}
                  </p>
                </div>

                <div
                  className="pt-3 space-y-1.5 text-xs"
                  style={{ borderTop: `1px solid ${activeLibraryTheme.borderColor}`, color: activeLibraryTheme.textSecondary }}
                >
                  {item.keyWorksOrDeed && (
                    <p>
                      <strong style={{ color: activeLibraryTheme.textPrimary }}>
                        {t.library.keyWorksLabel}:
                      </strong>{' '}
                      {item.keyWorksOrDeed[language]}
                    </p>
                  )}
                  <p>
                    <strong style={{ color: activeLibraryTheme.textPrimary }}>
                      {t.library.legacyLabel}:
                    </strong>{' '}
                    {item.legacy[language]}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyLibraryState message={t.library.emptyResults} />
        )
      )}

      {/* Tab: حدث في مثل هذا اليوم */}
      {subTab === 'history' && (
        filteredHistory.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {filteredHistory.map((ev, idx) => (
              <article
                key={ev.id}
                onClick={() => {
                  setCopiedDetail(false);
                  setSelectedDetail({ kind: 'history', list: filteredHistory, index: idx });
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedDetail({ kind: 'history', list: filteredHistory, index: idx });
                  }
                }}
                className="rounded-3xl p-6 flex flex-col justify-between gap-3 cursor-pointer transition-all hover:scale-[1.01]"
                style={{
                  backgroundColor: activeLibraryTheme.cardBg,
                  border: `1px solid ${activeLibraryTheme.borderColor}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div>
                  <div className="text-xs font-semibold flex items-center justify-between gap-1.5" style={{ color: 'var(--accent-gold)' }}>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span>{ev.hijriLabel[language]}</span>
                      {ev.eraTag && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span style={{ color: activeLibraryTheme.textSecondary }}>{ev.eraTag[language]}</span>
                        </>
                      )}
                    </div>
                    <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                  </div>
                  <h2 className="mt-2 text-base sm:text-lg font-bold" style={{ color: activeLibraryTheme.textPrimary }}>
                    {ev.title[language]}
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed" style={{ color: activeLibraryTheme.textSecondary }}>
                    {ev.summary[language]}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyLibraryState message={t.library.emptyResults} />
        )
      )}

      {/* Tab: فائدة كل يوم */}
      {subTab === 'benefits' && (
        filteredBenefits.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
            {filteredBenefits.map((ben, idx) => (
              <article
                key={ben.id}
                onClick={() => {
                  setCopiedDetail(false);
                  setSelectedDetail({ kind: 'benefit', list: filteredBenefits, index: idx });
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedDetail({ kind: 'benefit', list: filteredBenefits, index: idx });
                  }
                }}
                className="rounded-3xl p-6 flex flex-col justify-between gap-4 cursor-pointer transition-all hover:scale-[1.01]"
                style={{
                  backgroundColor: activeLibraryTheme.cardBg,
                  border: `1px solid ${activeLibraryTheme.borderColor}`,
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div>
                  <div className="text-xs font-semibold flex items-center justify-between gap-1.5" style={{ color: 'var(--accent-gold)' }}>
                    <div className="flex items-center gap-1.5">
                      <span>#{formatDigits(idx + 1)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ben.category[language]}</span>
                    </div>
                    <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                  </div>
                  <h2 className="mt-1.5 text-lg font-bold" style={{ color: activeLibraryTheme.textPrimary }}>
                    {ben.title[language]}
                  </h2>
                  <p className="mt-2.5 text-xs sm:text-sm leading-relaxed" style={{ color: activeLibraryTheme.textSecondary }}>
                    {ben.body[language]}
                  </p>
                </div>

                <div
                  className="pt-3 space-y-1.5 text-xs"
                  style={{ borderTop: `1px solid ${activeLibraryTheme.borderColor}`, color: activeLibraryTheme.textSecondary }}
                >
                  <p>
                    <strong style={{ color: activeLibraryTheme.textPrimary }}>
                      {t.library.evidenceLabel}:
                    </strong>{' '}
                    {ben.evidence[language]}
                  </p>
                  <p style={{ color: activeLibraryTheme.accentColor }}>
                    <strong>{t.library.actionTipLabel}:</strong> {ben.actionTip[language]}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyLibraryState message={t.library.emptyResults} />
        )
      )}

      {/* Story Reader Modal */}
      {activeStory && (() => {
        const sections = expandStoryToFullText(activeStory, language);
        const currentIdx = filteredStories.findIndex((s) => s.id === activeStory.id);
        const fullCopyText = `${activeStory.title[language]}\n${sections.opening}\n\n${sections.events}\n\n${sections.dialogueAndWisdom}\n\n${sections.familyPractice}`;
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeStory.title[language]}
            className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
          >
            <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setActiveStory(null)} />
            <div
              className="relative z-10 w-full sm:max-w-2xl rounded-3xl p-5 sm:p-7 space-y-5 mb-6"
              style={{
                backgroundColor: activeLibraryTheme.cardBg,
                border: '1.5px solid var(--accent-gold)',
                boxShadow: '0 24px 60px rgba(0,0,0,0.32)',
              }}
            >
              <div className="flex flex-col gap-3 pb-4 min-w-0" style={{ borderBottom: `1px solid ${activeLibraryTheme.borderColor}` }}>
                <div className="flex items-start justify-between gap-2 min-w-0">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                      {activeStory.heroName[language]} · {activeStory.ageNote[language]}
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold mt-1 leading-snug break-words" style={{ color: activeLibraryTheme.textPrimary }}>
                      {activeStory.title[language]}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveStory(null)}
                    aria-label={t.actions.close}
                    className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      printOrSaveAsPdf(
                        activeStory.title[language],
                        `${activeStory.heroName[language]} · ${activeStory.ageNote[language]}`,
                        buildStorySections(activeStory),
                        language
                      )
                    }
                    className="min-h-[36px] px-3 rounded-xl text-xs font-bold flex items-center gap-1"
                    style={{ backgroundColor: activeLibraryTheme.accentColor, color: '#FFFFFF' }}
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadWordDoc(
                        activeStory.id,
                        activeStory.title[language],
                        `${activeStory.heroName[language]} · ${activeStory.ageNote[language]}`,
                        buildStorySections(activeStory),
                        language
                      )
                    }
                    className="min-h-[36px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                    style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>DOC</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadStory(activeStory)}
                    className="min-h-[36px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>TXT</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopyModalDetail(fullCopyText)}
                    className="min-h-[36px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    {copiedDetail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedDetail ? t.actions.copied : t.actions.copy}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-xs sm:text-sm font-semibold leading-relaxed" style={{ color: activeLibraryTheme.accentColor }}>
                  {sections.opening}
                </p>
                <p className="font-arabic-serif whitespace-pre-line text-base sm:text-lg leading-[2.05]" style={{ color: activeLibraryTheme.textPrimary }}>
                  {sections.events}
                </p>
                <div className="p-4 rounded-2xl text-xs sm:text-sm font-medium whitespace-pre-line leading-relaxed" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}>
                  {sections.dialogueAndWisdom}
                </div>
                {sections.familyPractice.trim() && (
                  <div className="p-4 rounded-2xl text-xs sm:text-sm whitespace-pre-line leading-relaxed" style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}>
                    {sections.familyPractice}
                  </div>
                )}
              </div>

              {currentIdx >= 0 && (
                <div className="pt-3 flex items-center justify-between gap-3" style={{ borderTop: `1px solid ${activeLibraryTheme.borderColor}` }}>
                  <button
                    type="button"
                    disabled={currentIdx <= 0}
                    onClick={() => setActiveStory(filteredStories[currentIdx - 1])}
                    className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    {language === 'ar' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                    <span>{extraLabels.prevItem}</span>
                  </button>
                  <span className="text-xs font-mono tabular-nums" style={{ color: activeLibraryTheme.textSecondary }}>
                    {formatDigits(currentIdx + 1)} / {formatDigits(filteredStories.length)}
                  </span>
                  <button
                    type="button"
                    disabled={currentIdx >= filteredStories.length - 1}
                    onClick={() => setActiveStory(filteredStories[currentIdx + 1])}
                    className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40"
                    style={{ backgroundColor: activeLibraryTheme.accentColor, color: '#FFFFFF' }}
                  >
                    <span>{extraLabels.nextItem}</span>
                    {language === 'ar' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Interactive Popup Inspector for Siyar, Sahabah, History & Benefits */}
      {selectedDetail && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
        >
          <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setSelectedDetail(null)} />
          <div
            className="relative z-10 w-full sm:max-w-2xl rounded-3xl p-5 sm:p-7 space-y-5 mb-6"
            style={{
              backgroundColor: activeLibraryTheme.cardBg,
              border: '1px solid var(--accent-gold)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.32)',
            }}
          >
            {selectedDetail.kind === 'figure' && (() => {
              const item = selectedDetail.list[selectedDetail.index];
              const stages = expandBiographyToFull(item, language);
              const bioSections: ExportSection[] = stages.map((st) => ({
                title: st.stageTitle,
                body: st.body,
                notes: st.highlights,
              }));
              const fullCopyText = [
                `${item.name[language]} (${item.era[language]})`,
                '',
                ...stages.map((st) => `${st.stageTitle}${st.period ? ` (${st.period})` : ''}\n${st.body}`),
                '',
                item.legacy[language],
              ].join('\n\n');

              return (
                <>
                  <div className="flex flex-col gap-3 pb-4 min-w-0" style={{ borderBottom: `1px solid ${activeLibraryTheme.borderColor}` }}>
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                          {item.era[language]}
                        </div>
                        <h3 className="font-arabic-serif text-xl sm:text-2xl font-bold mt-1 leading-snug break-words" style={{ color: activeLibraryTheme.textPrimary }}>
                          {item.name[language]}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedDetail(null)}
                        aria-label={t.actions.close}
                        className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          printOrSaveAsPdf(item.name[language], item.era[language], bioSections, language)
                        }
                        className="min-h-[36px] px-3 rounded-xl text-xs font-bold flex items-center gap-1"
                        style={{ backgroundColor: activeLibraryTheme.accentColor, color: '#FFFFFF' }}
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadWordDoc(item.id, item.name[language], item.era[language], bioSections, language)
                        }
                        className="min-h-[36px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                        style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>DOC</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadHtmlEbook(item.id, item.name[language], item.era[language], bioSections, language)
                        }
                        className="min-h-[36px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        <FileCode2 className="w-3.5 h-3.5" />
                        <span>HTML</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadTextFile(`${item.id}.txt`, fullCopyText)}
                        className="min-h-[36px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>TXT</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCopyModalDetail(fullCopyText)}
                        className="min-h-[36px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        {copiedDetail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedDetail ? t.actions.copied : t.actions.copy}</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {stages.map((st, sIdx) => (
                      <section
                        key={sIdx}
                        className="p-4 sm:p-5 rounded-2xl space-y-2.5"
                        style={{
                          backgroundColor: 'var(--bg-surface-alt)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-sm sm:text-base font-bold" style={{ color: activeLibraryTheme.accentColor }}>
                            {st.stageTitle}
                          </h4>
                          {st.period && (
                            <span className="text-[11px] font-semibold" style={{ color: 'var(--accent-gold)' }}>
                              {st.period}
                            </span>
                          )}
                        </div>
                        <p className="font-arabic-serif whitespace-pre-line text-sm sm:text-base leading-[2.0]" style={{ color: 'var(--text-primary)' }}>
                          {st.body}
                        </p>
                        {st.highlights && st.highlights.length > 0 && (
                          <ul className="pt-2 space-y-1 text-xs list-disc list-inside" style={{ color: 'var(--accent-gold)' }}>
                            {st.highlights.map((h, hIdx) => (
                              <li key={hIdx}>{h}</li>
                            ))}
                          </ul>
                        )}
                      </section>
                    ))}
                  </div>

                  {item.keyWorksOrDeed && (
                    <div className="p-4 rounded-2xl text-xs sm:text-sm" style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}>
                      <strong style={{ color: activeLibraryTheme.accentColor }}>{t.library.keyWorksLabel}: </strong>
                      {item.keyWorksOrDeed[language]}
                    </div>
                  )}
                  <div className="p-4 rounded-2xl text-xs sm:text-sm" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}>
                    <strong style={{ color: 'var(--accent-gold)' }}>{t.library.legacyLabel}: </strong>
                    {item.legacy[language]}
                  </div>
                </>
              );
            })()}

            {selectedDetail.kind === 'history' && (() => {
              const ev = selectedDetail.list[selectedDetail.index];
              const stages = expandHistoryEventToFull(ev, language);
              const histSections: ExportSection[] = stages.map((st) => ({
                title: st.stageTitle,
                body: st.body,
              }));
              const copyText = `${ev.hijriLabel[language]} — ${ev.title[language]}\n\n${stages.map((s) => `${s.stageTitle}\n${s.body}`).join('\n\n')}`;
              return (
                <>
                  <div className="flex flex-col gap-3 pb-4 min-w-0" style={{ borderBottom: `1px solid ${activeLibraryTheme.borderColor}` }}>
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                          {ev.hijriLabel[language]} {ev.eraTag ? `· ${ev.eraTag[language]}` : ''}
                        </div>
                        <h3 className="text-lg sm:text-xl font-bold mt-1 leading-snug break-words" style={{ color: activeLibraryTheme.textPrimary }}>
                          {ev.title[language]}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedDetail(null)}
                        aria-label={t.actions.close}
                        className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => printOrSaveAsPdf(ev.title[language], ev.hijriLabel[language], histSections, language)}
                        className="min-h-[36px] px-3 rounded-xl text-xs font-bold flex items-center gap-1"
                        style={{ backgroundColor: activeLibraryTheme.accentColor, color: '#FFFFFF' }}
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadTextFile(`${ev.id}.txt`, copyText)}
                        className="min-h-[36px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>TXT</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCopyModalDetail(copyText)}
                        className="min-h-[36px] px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        {copiedDetail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedDetail ? t.actions.copied : t.actions.copy}</span>
                      </button>
                    </div>
                  </div>
                  <div className="space-y-4">
                    {stages.map((st, idx) => (
                      <section key={idx} className="p-4 rounded-2xl space-y-1.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                        <h4 className="text-sm font-bold" style={{ color: activeLibraryTheme.accentColor }}>{st.stageTitle}</h4>
                        <p className="font-arabic-serif text-sm sm:text-base leading-loose whitespace-pre-line" style={{ color: 'var(--text-primary)' }}>
                          {st.body}
                        </p>
                      </section>
                    ))}
                  </div>
                </>
              );
            })()}

            {selectedDetail.kind === 'benefit' && (() => {
              const ben = selectedDetail.list[selectedDetail.index];
              const copyText = `${ben.title[language]}\n${ben.body[language]}\n${ben.evidence[language]}\n${ben.actionTip[language]}`;
              return (
                <>
                  <div className="flex flex-col gap-3 pb-4 min-w-0" style={{ borderBottom: `1px solid ${activeLibraryTheme.borderColor}` }}>
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                          {ben.category[language]}
                        </div>
                        <h3 className="text-lg sm:text-xl font-bold mt-1 leading-snug break-words" style={{ color: activeLibraryTheme.textPrimary }}>
                          {ben.title[language]}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedDetail(null)}
                        aria-label={t.actions.close}
                        className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopyModalDetail(copyText)}
                        className="min-h-[36px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        {copiedDetail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedDetail ? t.actions.copied : t.actions.copy}</span>
                      </button>
                    </div>
                  </div>
                  <p className="text-sm sm:text-base leading-loose" style={{ color: activeLibraryTheme.textPrimary }}>
                    {ben.body[language]}
                  </p>
                  <div className="p-4 rounded-2xl text-xs sm:text-sm font-arabic-serif" style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}>
                    <strong style={{ color: activeLibraryTheme.accentColor }}>{t.library.evidenceLabel}: </strong>
                    {ben.evidence[language]}
                  </div>
                  <div className="p-4 rounded-2xl text-xs sm:text-sm" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}>
                    <strong style={{ color: 'var(--accent-gold)' }}>{t.library.actionTipLabel}: </strong>
                    {ben.actionTip[language]}
                  </div>
                </>
              );
            })()}

            <div className="pt-4 flex items-center justify-between gap-3" style={{ borderTop: `1px solid ${activeLibraryTheme.borderColor}` }}>
              <button
                type="button"
                disabled={selectedDetail.index <= 0}
                onClick={() => {
                  setCopiedDetail(false);
                  setSelectedDetail((prev) =>
                    prev && prev.index > 0 ? { ...prev, index: prev.index - 1 } : prev
                  );
                }}
                className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                {language === 'ar' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                <span>{extraLabels.prevItem}</span>
              </button>

              <span className="text-xs font-mono tabular-nums" style={{ color: activeLibraryTheme.textSecondary }}>
                {formatDigits(selectedDetail.index + 1)} / {formatDigits(selectedDetail.list.length)}
              </span>

              <button
                type="button"
                disabled={selectedDetail.index >= selectedDetail.list.length - 1}
                onClick={() => {
                  setCopiedDetail(false);
                  setSelectedDetail((prev) =>
                    prev && prev.index < prev.list.length - 1 ? { ...prev, index: prev.index + 1 } : prev
                  );
                }}
                className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40"
                style={{ backgroundColor: activeLibraryTheme.accentColor, color: '#FFFFFF' }}
              >
                <span>{extraLabels.nextItem}</span>
                {language === 'ar' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Turath 8,609-Book Archive Popup Explorer Modal */}
      {showTurathModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="أرشيف التراث الشامل"
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-3 sm:p-6"
        >
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setShowTurathModal(false)} />
          <div
            className="relative z-10 w-full max-w-4xl rounded-3xl p-5 sm:p-6 space-y-4 mb-6"
            style={{
              backgroundColor: activeLibraryTheme.cardBg,
              border: `1.5px solid ${activeLibraryTheme.accentColor}`,
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.36)',
            }}
          >
            <div className="flex items-center justify-between gap-3 pb-3" style={{ borderBottom: `1px solid ${activeLibraryTheme.borderColor}` }}>
              <div className="flex items-center gap-2.5">
                <Library className="w-5 h-5" style={{ color: activeLibraryTheme.accentColor }} />
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold" style={{ color: activeLibraryTheme.textPrimary }}>
                    {language === 'ar'
                      ? `أرشيف التراث الشامل (${formatDigits(turathTotalCatalog)} كتاباً بالنص الكامل)`
                      : `Turath Complete Archive (${turathTotalCatalog.toLocaleString()} Classical Volumes)`}
                  </h3>
                  <p className="text-xs" style={{ color: activeLibraryTheme.textSecondary }}>
                    {language === 'ar'
                      ? 'ابحث عن أي كتاب تراثي وانقر عليه ليُفتح فوراً في قارئ المكتبة أو قارئ الشاشات ٢'
                      : 'Search and open any classical book directly'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowTurathModal(false)}
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: activeLibraryTheme.textPrimary }}
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative">
              <Search
                className="w-4 h-4 absolute top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: activeLibraryTheme.textSecondary, right: '12px' }}
              />
              <input
                type="search"
                value={turathSearchInput}
                onChange={(e) => setTurathSearchInput(e.target.value)}
                placeholder="اكتب اسم الكتاب أو المؤلف في أرشيف التراث..."
                className="w-full min-h-[44px] pr-10 pl-4 rounded-xl text-xs sm:text-sm outline-none border"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: activeLibraryTheme.textPrimary,
                  borderColor: activeLibraryTheme.borderColor,
                }}
              />
            </div>

            {turathLoading ? (
              <div className="py-10 text-center text-xs font-bold" style={{ color: activeLibraryTheme.accentColor }}>
                جارٍ البحث في أرشيف التراث الشامل...
              </div>
            ) : turathResults.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[60vh] overflow-y-auto pr-1">
                {turathResults.map((tb) => (
                  <button
                    key={tb.id}
                    type="button"
                    onClick={() => {
                      setShowTurathModal(false);
                      setSubTab('books');
                      openBookImmediately(
                        {
                          id: `turath-${tb.id}`,
                          turathId: tb.id,
                          category: 'hadith',
                          authorTag: 'history_scholars',
                          title: { ar: tb.name, fr: tb.name, en: tb.name },
                          author: { ar: tb.author, fr: tb.author, en: tb.author },
                          era: { ar: 'المكتبة التراثية الشاملة', fr: 'Archive Turath', en: 'Turath Archive' },
                          volumesLabel: {
                            ar: `${formatDigits(tb.pages)} صفحة`,
                            fr: `${tb.pages} p.`,
                            en: `${tb.pages} pages`,
                          },
                          summary: { ar: tb.name, fr: tb.name, en: tb.name },
                          chapters: [
                            {
                              id: `turath-ch-${tb.id}`,
                              title: { ar: tb.name, fr: tb.name, en: tb.name },
                              excerpt: { ar: tb.name, fr: tb.name, en: tb.name },
                              keyBenefits: { ar: [], fr: [], en: [] },
                            },
                          ],
                        },
                        0
                      );
                    }}
                    className="text-start p-3 rounded-2xl flex flex-col justify-between gap-1.5 transition hover:opacity-95 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      border: `1px solid ${activeLibraryTheme.borderColor}`,
                    }}
                  >
                    <div className="font-arabic-serif text-xs sm:text-sm font-bold line-clamp-2" style={{ color: activeLibraryTheme.textPrimary }}>
                      {tb.name}
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px]" style={{ color: activeLibraryTheme.textSecondary }}>
                      <span className="truncate">{tb.author}</span>
                      <span className="shrink-0 font-mono tabular-nums" style={{ color: 'var(--accent-gold)' }}>
                        {formatDigits(tb.pages)} ص{tb.hasPdf ? ' · PDF' : ''}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center text-xs" style={{ color: activeLibraryTheme.textSecondary }}>
                لم يتم العثور على نتائج مطابقة، جرّب كلمة بحث أخرى.
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

const EmptyLibraryState: React.FC<{ message: string }> = ({ message }) => (
  <div
    className="rounded-3xl p-10 text-center max-w-md mx-auto"
    style={{
      backgroundColor: 'var(--bg-surface)',
      border: '1px solid var(--border-subtle)',
    }}
  >
    <IslamicStarMotif className="w-8 h-8 mx-auto mb-3 opacity-60" />
    <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
      {message}
    </p>
  </div>
);
