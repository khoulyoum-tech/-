import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Columns2,
  Copy,
  Download,
  Feather,
  FileText,
  Globe,
  Hash,
  List,
  Loader2,
  MapPin,
  Maximize2,
  Minus,
  PenTool,
  Plus,
  Printer,
  Search,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { Language } from '../types';
import { ShareActionButton } from './ShareActionButton';
import {
  ARABIC_LITERATURE_ERAS,
  ARABIC_POEMS_LIBRARY,
  ArticleCategory,
  buildPoetsDirectory,
  getPoetCountsByEra,
  LITERARY_SCIENTIFIC_ARTICLES,
  LiteraryArticleItem,
  LiteratureEra,
  LiteraturePoem,
  PoetProfile,
} from '../data/arabicLiterature';
import {
  ARAB_WRITER_ERAS,
  ARAB_WRITERS_COLLECTION,
  ArabWriterEra,
  ArabWriterEssay,
  ArabWriterProfile,
} from '../data/arabWritersEssays';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import {
  downloadHtmlEbook,
  downloadTextFile,
  downloadWordDoc,
  ExportSection,
  printOrSaveAsPdf,
} from '../utils/bookExporter';
import { useHistoryBackStep } from '../utils/appHistory';
import { scrollToViewportTop } from '../utils/scrollTop';

interface ArabicLiteratureViewProps {
  language: Language;
}

type LiteratureMode = 'poetry' | 'writers' | 'articles' | 'aldiwan';
type VerseLayoutMode = 'two-col' | 'stacked' | 'continuous';
type FontScale = 0 | 1 | 2 | 3;

interface AldiwanSearchItem {
  title: string;
  poet: string;
  poetUrl?: string;
  url: string;
  excerpt?: string;
}

interface EncyclopediaPortal {
  id: string;
  title: string;
  description: string;
  url: string;
}

interface AldiwanPoemDetail {
  title: string;
  poet: string;
  bahr: string;
  verses: string[];
  url: string;
  isLive: boolean;
}

const POETS_PER_PAGE = 24;
const WRITERS_PER_PAGE = 12;

function removeDiacriticsOnly(text: string): string {
  return text.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');
}

const FONT_SIZE_CLASSES: Record<FontScale, { verse: string; prose: string; label: string }> = {
  0: { verse: 'text-sm sm:text-base leading-loose', prose: 'text-sm sm:text-base leading-8', label: 'صغير' },
  1: { verse: 'text-base sm:text-lg leading-loose', prose: 'text-base sm:text-lg leading-8', label: 'عادي' },
  2: { verse: 'text-lg sm:text-xl leading-[2.15]', prose: 'text-lg sm:text-xl leading-9', label: 'كبير' },
  3: { verse: 'text-xl sm:text-2xl leading-[2.25]', prose: 'text-xl sm:text-2xl leading-10', label: 'مكبر' },
};

export const ArabicLiteratureView: React.FC<ArabicLiteratureViewProps> = ({ language }) => {
  const [mode, setMode] = useState<LiteratureMode>('poetry');

  // Poetry states
  const [selectedEra, setSelectedEra] = useState<'all' | LiteratureEra>('all');
  const [selectedBahr, setSelectedBahr] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState<number>(1);
  const [selectedPoetId, setSelectedPoetId] = useState<string>('');
  const [activePoemId, setActivePoemId] = useState<string>(ARABIC_POEMS_LIBRARY[0].id);
  const [poetReaderOpen, setPoetReaderOpen] = useState<boolean>(false);

  // Writers states
  const [writerEra, setWriterEra] = useState<'all' | ArabWriterEra>('all');
  const [writerSearch, setWriterSearch] = useState<string>('');
  const [writerPage, setWriterPage] = useState<number>(1);
  const [selectedWriterId, setSelectedWriterId] = useState<string>(ARAB_WRITERS_COLLECTION[0]?.id || '');
  const [activeEssayId, setActiveEssayId] = useState<string>(ARAB_WRITERS_COLLECTION[0]?.essays[0]?.id || '');
  const [writerReaderOpen, setWriterReaderOpen] = useState<boolean>(false);

  // Integrated Reader UI Controls
  const [fontScale, setFontScale] = useState<FontScale>(1);
  const [verseLayout, setVerseLayout] = useState<VerseLayoutMode>('two-col');
  const [showTashkeel, setShowTashkeel] = useState<boolean>(true);
  const [showVerseNumbers, setShowVerseNumbers] = useState<boolean>(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Aldiwan.net & Encyclopedia Live Integration state
  const [aldiwanQuery, setAldiwanQuery] = useState<string>('المتنبي');
  const [aldiwanLoading, setAldiwanLoading] = useState<boolean>(false);
  const [aldiwanResults, setAldiwanResults] = useState<AldiwanSearchItem[]>([]);
  const [aldiwanPoem, setAldiwanPoem] = useState<AldiwanPoemDetail | null>(null);
  const [aldiwanPoemLoading, setAldiwanPoemLoading] = useState<boolean>(false);
  const [aldiwanStatusNote, setAldiwanStatusNote] = useState<string>('');
  const [activeAldiwanPoetHeading, setActiveAldiwanPoetHeading] = useState<string>('');
  const [encyclopediaPortals, setEncyclopediaPortals] = useState<EncyclopediaPortal[]>([]);

  // Direct Inside-Modal Live Works for Clicked Poet
  const [poetModalExtraPoems, setPoetModalExtraPoems] = useState<AldiwanSearchItem[]>([]);
  const [poetModalExtraLoading, setPoetModalExtraLoading] = useState<boolean>(false);
  const [poetModalSelectedLive, setPoetModalSelectedLive] = useState<AldiwanPoemDetail | null>(null);
  const [poetModalLiveLoading, setPoetModalLiveLoading] = useState<boolean>(false);

  // Scientific & Literary Articles state
  const [articleCategory, setArticleCategory] = useState<'all' | ArticleCategory>('all');
  const [articleSearch, setArticleSearch] = useState<string>('');
  const [selectedArticleId, setSelectedArticleId] = useState<string>(LITERARY_SCIENTIFIC_ARTICLES[0]?.id || '');

  const loadEncyclopediaPortals = async (q: string) => {
    try {
      const r = await fetch(`/api/poetry/encyclopedia?q=${encodeURIComponent(q)}`);
      if (r.ok) {
        const d = (await r.json()) as { portals?: EncyclopediaPortal[] };
        if (Array.isArray(d.portals)) setEncyclopediaPortals(d.portals);
      }
    } catch {
      // ignore portal helper fallback
    }
  };

  const handleSearchAldiwan = async (qOverride?: string) => {
    const q = (qOverride ?? aldiwanQuery).trim();
    if (!q) return;
    setAldiwanLoading(true);
    setAldiwanStatusNote('');
    setActiveAldiwanPoetHeading('');
    void loadEncyclopediaPortals(q);
    try {
      const res = await fetch(`/api/poetry/aldiwan-search?q=${encodeURIComponent(q)}`);
      const data = (await res.json()) as { results?: AldiwanSearchItem[]; note?: string };
      setAldiwanResults(Array.isArray(data.results) ? data.results : []);
      if (data.note) setAldiwanStatusNote(data.note);
    } catch {
      setAldiwanStatusNote('تعذر الاتصال بالخادم، يمكنك فتح روابط الديوان والموسوعة الشعرية أدناه مباشرة.');
    } finally {
      setAldiwanLoading(false);
    }
  };

  const handleFetchPoetCompleteWorks = async (poetName: string, poetUrl?: string) => {
    const cleanName = poetName.replace(/\s*—.*$/, '').replace(/\s*رضي الله عنه/, '').trim();
    if (!cleanName) return;
    setMode('aldiwan');
    setPoetReaderOpen(false);
    setAldiwanQuery(cleanName);
    setActiveAldiwanPoetHeading(cleanName);
    setAldiwanLoading(true);
    setAldiwanStatusNote('');

    const targetNorm = stripTashkeel(cleanName).trim();
    const offlinePoet = buildPoetsDirectory('all').find((p) => {
      const pNorm = stripTashkeel(p.poetName.ar.replace(/\s*—.*$/, '')).trim();
      return pNorm === targetNorm || pNorm.includes(targetNorm) || targetNorm.includes(pNorm);
    });
    const offlineItems: AldiwanSearchItem[] = offlinePoet
      ? offlinePoet.poems.map((pm) => ({
          title: pm.poemTitle.ar,
          poet: offlinePoet.poetName.ar,
          url: `offline://${pm.id}`,
          excerpt: pm.verses[0]?.replace(' :: ', ' ... ') || '',
        }))
      : [];

    if (offlinePoet && offlinePoet.poems[0]) {
      const firstPoem = offlinePoet.poems[0];
      setAldiwanPoem({
        title: firstPoem.poemTitle.ar,
        poet: offlinePoet.poetName.ar,
        bahr: firstPoem.bahr.ar,
        verses: firstPoem.verses,
        url: `offline://${firstPoem.id}`,
        isLive: false,
      });
    }

    try {
      const qs = new URLSearchParams({ poet: cleanName });
      if (poetUrl) qs.set('poetUrl', poetUrl);
      const res = await fetch(`/api/poetry/aldiwan-poet?${qs.toString()}`);
      const data = (await res.json()) as { poems?: AldiwanSearchItem[]; poet?: string; isLive?: boolean };
      const liveList = Array.isArray(data.poems) ? data.poems : [];
      const seenTitles = new Set(offlineItems.map((it) => stripTashkeel(it.title).trim()));
      const merged = [
        ...offlineItems,
        ...liveList.filter((it) => !seenTitles.has(stripTashkeel(it.title).trim())),
      ];
      setAldiwanResults(merged);
      setAldiwanStatusNote(
        merged.length > 0
          ? `ديوان الشاعر «${cleanName}» — (${formatDigits(merged.length)} قصيدة متاحة للقراءة المباشرة داخل التطبيق)`
          : `لم تُعثر قصائد إضافية للشاعر «${cleanName}» حالياً.`
      );
      if (!offlinePoet && merged[0]) {
        void handleOpenAldiwanPoem(merged[0]);
      }
    } catch {
      if (offlineItems.length > 0) {
        setAldiwanResults(offlineItems);
        setAldiwanStatusNote(`تم فتح أعمال الشاعر «${cleanName}» (${formatDigits(offlineItems.length)} قصيدة محفوظة داخل التطبيق)`);
      } else {
        void handleSearchAldiwan(cleanName);
      }
    } finally {
      setAldiwanLoading(false);
    }
  };

  const handleOpenAldiwanPoem = async (item: AldiwanSearchItem) => {
    if (item.url.startsWith('offline://')) {
      const id = item.url.replace('offline://', '');
      const localPoem = ARABIC_POEMS_LIBRARY.find((p) => p.id === id);
      if (localPoem) {
        setAldiwanPoem({
          title: localPoem.poemTitle.ar,
          poet: localPoem.poetName.ar,
          bahr: localPoem.bahr.ar,
          verses: localPoem.verses,
          url: item.url,
          isLive: false,
        });
        return;
      }
    }
    setAldiwanPoemLoading(true);
    try {
      const res = await fetch(`/api/poetry/aldiwan-poem?url=${encodeURIComponent(item.url)}&title=${encodeURIComponent(item.title)}&poet=${encodeURIComponent(item.poet)}`);
      const data = (await res.json()) as AldiwanPoemDetail;
      if (data?.verses) setAldiwanPoem(data);
    } catch {
      setAldiwanPoem({
        title: item.title,
        poet: item.poet,
        bahr: 'الديوان الشعري',
        verses: item.excerpt ? [item.excerpt] : [],
        url: item.url,
        isLive: false,
      });
    } finally {
      setAldiwanPoemLoading(false);
    }
  };

  const poetModalRef = useRef<HTMLDivElement | null>(null);
  const writerModalRef = useRef<HTMLDivElement | null>(null);

  // Step-back registration synced with phone hardware/gesture back button & header back
  useHistoryBackStep(poetReaderOpen, () => {
    setPoetReaderOpen(false);
    scrollToViewportTop();
  });
  useHistoryBackStep(writerReaderOpen, () => {
    setWriterReaderOpen(false);
    scrollToViewportTop();
  });
  useHistoryBackStep(mode === 'writers', () => {
    setMode('poetry');
    scrollToViewportTop();
  });

  useEffect(() => {
    if (poetReaderOpen && poetModalRef.current) {
      poetModalRef.current.scrollTop = 0;
    }
  }, [poetReaderOpen, activePoemId, selectedPoetId]);

  useEffect(() => {
    if (writerReaderOpen && writerModalRef.current) {
      writerModalRef.current.scrollTop = 0;
    }
  }, [writerReaderOpen, activeEssayId, selectedWriterId]);

  const eraCounts = useMemo(() => getPoetCountsByEra(), []);
  const totalEssaysCount = useMemo(
    () => ARAB_WRITERS_COLLECTION.reduce((sum, w) => sum + w.essays.length, 0),
    []
  );

  // Poets filtering
  const poetsDirectory: PoetProfile[] = useMemo(() => {
    const base = buildPoetsDirectory(selectedEra);
    const q = stripTashkeel(searchQuery.trim());
    return base
      .map((poet) => {
        const bahrFiltered =
          selectedBahr === 'all'
            ? poet.poems
            : poet.poems.filter((p) => p.bahr.ar === selectedBahr);
        if (bahrFiltered.length === 0) return null;
        if (!q) return { ...poet, poems: bahrFiltered };
        const poetMatch = stripTashkeel(
          `${poet.poetName[language]} ${poet.poetName.ar} ${poet.poetTitle[language]}`
        ).includes(q);
        if (poetMatch) return { ...poet, poems: bahrFiltered };
        const matchedPoems = bahrFiltered.filter((p) =>
          stripTashkeel(
            `${p.poemTitle[language]} ${p.poemTitle.ar} ${p.bahr[language]} ${p.verses.join(' ')}`
          ).includes(q)
        );
        return matchedPoems.length > 0 ? { ...poet, poems: matchedPoems } : null;
      })
      .filter((x): x is PoetProfile => Boolean(x));
  }, [selectedEra, selectedBahr, searchQuery, language]);

  const totalPages = Math.max(1, Math.ceil(poetsDirectory.length / POETS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedPoets = useMemo(() => {
    const start = (safePage - 1) * POETS_PER_PAGE;
    return poetsDirectory.slice(start, start + POETS_PER_PAGE);
  }, [poetsDirectory, safePage]);

  const bahrOptions = useMemo(() => {
    const set = new Set<string>();
    for (const p of ARABIC_POEMS_LIBRARY) {
      if (p.bahr.ar) set.add(p.bahr.ar);
    }
    return ['all', ...Array.from(set)];
  }, []);

  const activePoet: PoetProfile | null = useMemo(() => {
    if (poetsDirectory.length === 0) return null;
    return poetsDirectory.find((p) => p.poetId === selectedPoetId) || poetsDirectory[0];
  }, [poetsDirectory, selectedPoetId]);

  const displayedPoems: LiteraturePoem[] = useMemo(
    () => (activePoet ? activePoet.poems : []),
    [activePoet]
  );

  const activePoemIndex = useMemo(() => {
    const idx = displayedPoems.findIndex((p) => p.id === activePoemId);
    return idx >= 0 ? idx : 0;
  }, [displayedPoems, activePoemId]);

  const activePoem: LiteraturePoem = useMemo(
    () => displayedPoems[activePoemIndex] || ARABIC_POEMS_LIBRARY[0],
    [displayedPoems, activePoemIndex]
  );

  // Writers filtering
  const filteredWriters: ArabWriterProfile[] = useMemo(() => {
    const q = stripTashkeel(writerSearch.trim());
    return ARAB_WRITERS_COLLECTION.filter((writer) => {
      if (writerEra !== 'all' && writer.era !== writerEra) return false;
      if (!q) return true;
      const haystack = stripTashkeel(
        [
          writer.name.ar,
          writer.name[language],
          writer.epithet[language],
          writer.origin[language],
          writer.bio.ar,
          writer.notableWorks.join(' '),
          writer.essays.map((e) => `${e.title} ${e.topic} ${e.paragraphs.join(' ')}`).join(' '),
        ].join(' ')
      );
      return haystack.includes(q);
    });
  }, [writerEra, writerSearch, language]);

  const writerEraCounts = useMemo(() => {
    const counts: Record<'all' | ArabWriterEra, number> = {
      all: ARAB_WRITERS_COLLECTION.length,
      classic_prose: 0,
      andalusian_prose: 0,
      nahda: 0,
      modern: 0,
      algerian: 0,
    };
    for (const w of ARAB_WRITERS_COLLECTION) {
      counts[w.era] += 1;
    }
    return counts;
  }, []);

  const totalWriterPages = Math.max(1, Math.ceil(filteredWriters.length / WRITERS_PER_PAGE));
  const safeWriterPage = Math.min(writerPage, totalWriterPages);
  const paginatedWriters = useMemo(() => {
    const start = (safeWriterPage - 1) * WRITERS_PER_PAGE;
    return filteredWriters.slice(start, start + WRITERS_PER_PAGE);
  }, [filteredWriters, safeWriterPage]);

  const activeWriter: ArabWriterProfile | null = useMemo(() => {
    if (filteredWriters.length === 0) return null;
    return filteredWriters.find((w) => w.id === selectedWriterId) || filteredWriters[0];
  }, [filteredWriters, selectedWriterId]);

  const activeEssays: ArabWriterEssay[] = useMemo(
    () => (activeWriter ? activeWriter.essays : []),
    [activeWriter]
  );

  const activeEssayIndex = useMemo(() => {
    const idx = activeEssays.findIndex((e) => e.id === activeEssayId);
    return idx >= 0 ? idx : 0;
  }, [activeEssays, activeEssayId]);

  const activeEssay: ArabWriterEssay | null = useMemo(
    () => activeEssays[activeEssayIndex] || null,
    [activeEssays, activeEssayIndex]
  );

  const formatLiteraryText = (text: string): string =>
    showTashkeel ? text : removeDiacriticsOnly(text);

  const loadLivePoemsIntoPoetModal = async (poetNameAr: string) => {
    const cleanName = poetNameAr.replace(/\s*—.*$/, '').replace(/\s*رضي الله عنه/, '').trim();
    if (!cleanName) return;
    setPoetModalExtraLoading(true);
    setPoetModalExtraPoems([]);
    setPoetModalSelectedLive(null);
    try {
      const res = await fetch(`/api/poetry/aldiwan-poet?poet=${encodeURIComponent(cleanName)}`);
      if (res.ok) {
        const data = (await res.json()) as { poems?: AldiwanSearchItem[] };
        setPoetModalExtraPoems(Array.isArray(data.poems) ? data.poems : []);
      }
    } catch {
      // ignore offline
    } finally {
      setPoetModalExtraLoading(false);
    }
  };

  const handleOpenLivePoemInModal = async (item: AldiwanSearchItem) => {
    setPoetModalLiveLoading(true);
    try {
      const res = await fetch(
        `/api/poetry/aldiwan-poem?url=${encodeURIComponent(item.url)}&title=${encodeURIComponent(item.title)}&poet=${encodeURIComponent(item.poet)}`
      );
      if (res.ok) {
        const data = (await res.json()) as AldiwanPoemDetail;
        if (data?.verses) setPoetModalSelectedLive(data);
      }
    } catch {
      setPoetModalSelectedLive({
        title: item.title,
        poet: item.poet,
        bahr: 'الديوان',
        verses: item.excerpt ? [item.excerpt] : [],
        url: item.url,
        isLive: false,
      });
    } finally {
      setPoetModalLiveLoading(false);
    }
  };

  const handleSelectPoet = (poet: PoetProfile) => {
    setSelectedPoetId(poet.poetId);
    if (poet.poems[0]) {
      setActivePoemId(poet.poems[0].id);
    }
    setPoetModalSelectedLive(null);
    setPoetReaderOpen(true);
    void loadLivePoemsIntoPoetModal(poet.poetName.ar);
  };

  const handleSelectEra = (era: 'all' | LiteratureEra) => {
    setSelectedEra(era);
    setPage(1);
    const list = buildPoetsDirectory(era);
    if (list[0]) {
      setSelectedPoetId(list[0].poetId);
      if (list[0].poems[0]) setActivePoemId(list[0].poems[0].id);
    }
  };

  const handleSelectWriter = (writer: ArabWriterProfile) => {
    setSelectedWriterId(writer.id);
    if (writer.essays[0]) {
      setActiveEssayId(writer.essays[0].id);
    }
    setWriterReaderOpen(true);
  };

  const handleStepPoem = (delta: number) => {
    if (displayedPoems.length <= 1) return;
    const nextIdx = (activePoemIndex + delta + displayedPoems.length) % displayedPoems.length;
    setActivePoemId(displayedPoems[nextIdx].id);
  };

  const handleStepEssay = (delta: number) => {
    if (activeEssays.length <= 1) return;
    const nextIdx = (activeEssayIndex + delta + activeEssays.length) % activeEssays.length;
    setActiveEssayId(activeEssays[nextIdx].id);
  };

  const handleCopyPoem = async (poem: LiteraturePoem) => {
    const formatted = [
      formatLiteraryText(poem.poemTitle[language]),
      `${poem.poetName[language]} — ${poem.bahr[language]}`,
      '',
      ...poem.verses.map((v) => formatLiteraryText(v.replace(' :: ', '   ***   '))),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedId(poem.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard restricted
    }
  };

  const handleCopyEssay = async (writer: ArabWriterProfile, essay: ArabWriterEssay) => {
    const formatted = [
      formatLiteraryText(essay.title),
      `${writer.name[language]} · ${essay.sourceWork}`,
      '',
      ...essay.paragraphs.map((p) => formatLiteraryText(p)),
    ].join('\n\n');
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedId(essay.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard restricted
    }
  };

  const buildPoemExportSections = (poem: LiteraturePoem): ExportSection[] => [
    {
      title: poem.poemTitle[language],
      body: [
        `${poem.poetName[language]} (${poem.deathYear[language]})`,
        `${poem.bahr[language]} · ${poem.eraLabel[language]}`,
        '',
        poem.occasion[language],
        '',
        ...poem.verses.map((v, i) => `${formatDigits(i + 1)}. ${v.replace(' :: ', '   —   ')}`),
      ].join('\n'),
      notes: poem.glossaryNotes,
      notesHeading:
        language === 'ar' ? 'شرح المفردات والألفاظ' : language === 'fr' ? 'Lexique' : 'Glossary Notes',
    },
  ];

  const handleDownloadPoem = (format: 'pdf' | 'doc' | 'html' | 'txt') => {
    const sections = buildPoemExportSections(activePoem);
    const title = activePoem.poemTitle[language];
    const subtitle = `${activePoem.poetName[language]} · ${activePoem.bahr[language]}`;
    const slug = `poem-${activePoem.id}`;
    if (format === 'pdf') {
      printOrSaveAsPdf(title, subtitle, sections, language);
    } else if (format === 'doc') {
      downloadWordDoc(slug, title, subtitle, sections, language);
    } else if (format === 'html') {
      downloadHtmlEbook(slug, title, subtitle, sections, language);
    } else {
      downloadTextFile(slug, sections.map((s) => `${s.title}\n\n${s.body}`).join('\n\n'));
    }
  };

  const handleDownloadEssay = (
    writer: ArabWriterProfile,
    essay: ArabWriterEssay,
    format: 'pdf' | 'doc' | 'html' | 'txt'
  ) => {
    const sections: ExportSection[] = [
      {
        title: essay.title,
        body: [
          `${writer.name[language]} (${writer.lifeSpan[language]})`,
          `${essay.topic} · ${essay.sourceWork}`,
          '',
          ...essay.paragraphs,
        ].join('\n\n'),
        notes: essay.keyIdeas,
        notesHeading: language === 'ar' ? 'أبرز الأفكار والدروس البلاغية' : 'Key Takeaways',
      },
    ];
    const slug = `essay-${essay.id}`;
    const subtitle = `${writer.name[language]} · ${essay.sourceWork}`;
    if (format === 'pdf') {
      printOrSaveAsPdf(essay.title, subtitle, sections, language);
    } else if (format === 'doc') {
      downloadWordDoc(slug, essay.title, subtitle, sections, language);
    } else if (format === 'html') {
      downloadHtmlEbook(slug, essay.title, subtitle, sections, language);
    } else {
      downloadTextFile(slug, `${essay.title}\n${subtitle}\n\n${essay.paragraphs.join('\n\n')}`);
    }
  };

  const handleExportPoetDiwan = (poet: PoetProfile) => {
    const sections: ExportSection[] = poet.poems.map((p) => ({
      title: p.poemTitle.ar,
      body: `${p.bahr.ar}\n${p.occasion.ar}\n\n${p.verses
        .map((v, i) => `${formatDigits(i + 1)}. ${v.replace(' :: ', '   —   ')}`)
        .join('\n')}`,
      notes: p.glossaryNotes,
      notesHeading: 'معاني المفردات',
    }));
    printOrSaveAsPdf(
      `ديوان ${poet.poetName.ar}`,
      `${poet.poetTitle.ar} · ${poet.eraLabel.ar}`,
      sections,
      language
    );
  };

  const handleExportWriterWorks = (writer: ArabWriterProfile) => {
    const sections: ExportSection[] = writer.essays.map((e) => ({
      title: e.title,
      body: `${e.topic} · ${e.sourceWork}\n\n${e.paragraphs.join('\n\n')}`,
      notes: e.keyIdeas,
      notesHeading: 'أبرز الأفكار',
    }));
    printOrSaveAsPdf(
      `مختارات ${writer.name.ar}`,
      `${writer.epithet.ar} · ${writer.eraLabel.ar}`,
      sections,
      language
    );
  };

  const handleExportAnthology = () => {
    const subset = ARABIC_POEMS_LIBRARY.slice(0, 180);
    const sections: ExportSection[] = subset.map((p) => ({
      title: `${p.poemTitle.ar} — ${p.poetName.ar}`,
      body: `${p.occasion.ar}\n\n${p.verses
        .map((v, i) => `${formatDigits(i + 1)}. ${v.replace(' :: ', '   —   ')}`)
        .join('\n')}`,
      notes: p.glossaryNotes,
      notesHeading: 'معاني المفردات',
    }));
    printOrSaveAsPdf(
      language === 'ar' ? 'موسوعة ديوان الأدب والشعر العربي' : 'Anthology of Classical Arabic Poetry',
      `${formatDigits(eraCounts.all)} شاعراً · ${formatDigits(ARABIC_POEMS_LIBRARY.length)} قصيدة عبر جميع العصور`,
      sections,
      language
    );
  };

  // Shared Integrated Reader Control Toolbar for Poetry
  const renderPoetryControlBar = (inModal: boolean) => (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3 flex flex-wrap items-center justify-between gap-2.5">
      {/* Prev / Next Poem inside Poet's Diwan */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleStepPoem(-1)}
          disabled={displayedPoems.length <= 1}
          className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-primary)] disabled:opacity-40 inline-flex items-center gap-1 hover:border-[var(--accent-primary)] transition"
        >
          <ChevronRight className="w-3.5 h-3.5" />
          <span>{language === 'ar' ? 'القصيدة السابقة' : 'Prev'}</span>
        </button>
        <span className="px-2 text-[11px] font-bold text-[var(--text-muted)] tabular-nums">
          {formatDigits(activePoemIndex + 1)} / {formatDigits(Math.max(1, displayedPoems.length))}
        </span>
        <button
          type="button"
          onClick={() => handleStepPoem(1)}
          disabled={displayedPoems.length <= 1}
          className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-primary)] disabled:opacity-40 inline-flex items-center gap-1 hover:border-[var(--accent-primary)] transition"
        >
          <span>{language === 'ar' ? 'القصيدة التالية' : 'Next'}</span>
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Layout + Typography + Tashkeel + Verse Numbers */}
      <div className="flex flex-wrap items-center gap-1.5">
        {/* Verse Layout Mode */}
        <div className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
          <button
            type="button"
            onClick={() => setVerseLayout('two-col')}
            title={language === 'ar' ? 'شطران متقابلان' : 'Two Columns'}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition ${
              verseLayout === 'two-col'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{language === 'ar' ? 'شطرين' : 'Split'}</span>
          </button>
          <button
            type="button"
            onClick={() => setVerseLayout('stacked')}
            title={language === 'ar' ? 'بيت متتابع' : 'Stacked'}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition ${
              verseLayout === 'stacked'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{language === 'ar' ? 'متتابع' : 'Stacked'}</span>
          </button>
          <button
            type="button"
            onClick={() => setVerseLayout('continuous')}
            title={language === 'ar' ? 'عرض متواصل' : 'Flow'}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition ${
              verseLayout === 'continuous'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Feather className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{language === 'ar' ? 'متصل' : 'Flow'}</span>
          </button>
        </div>

        {/* Font Size */}
        <div className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1 py-0.5 gap-1">
          <button
            type="button"
            onClick={() => setFontScale((s) => (Math.max(0, s - 1) as FontScale))}
            disabled={fontScale === 0}
            aria-label={language === 'ar' ? 'تصغير الخط' : 'Decrease font size'}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)] disabled:opacity-35"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-bold text-[var(--text-secondary)] px-1 min-w-[34px] text-center">
            {FONT_SIZE_CLASSES[fontScale].label}
          </span>
          <button
            type="button"
            onClick={() => setFontScale((s) => (Math.min(3, s + 1) as FontScale))}
            disabled={fontScale === 3}
            aria-label={language === 'ar' ? 'تكبير الخط' : 'Increase font size'}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)] disabled:opacity-35"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Toggle Tashkeel */}
        <button
          type="button"
          onClick={() => setShowTashkeel((v) => !v)}
          className={`min-h-[36px] px-2.5 py-1 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1 transition ${
            showTashkeel
              ? 'bg-[var(--gold-soft)] border-[var(--accent-gold)] text-[var(--accent-gold)]'
              : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{language === 'ar' ? 'التشكيل' : 'Tashkeel'}</span>
        </button>

        {/* Toggle Verse Numbers */}
        <button
          type="button"
          onClick={() => setShowVerseNumbers((v) => !v)}
          className={`min-h-[36px] px-2.5 py-1 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1 transition ${
            showVerseNumbers
              ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
              : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)]'
          }`}
        >
          <Hash className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{language === 'ar' ? 'الأرقام' : 'Numbers'}</span>
        </button>

        {!inModal && (
          <button
            type="button"
            onClick={() => setPoetReaderOpen(true)}
            className="min-h-[36px] px-2.5 py-1 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-[11px] font-bold inline-flex items-center gap-1 hover:opacity-95"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'فتح في الأعلى' : 'Focus Reader'}</span>
          </button>
        )}
      </div>
    </div>
  );

  // Shared Poem Stage Renderer
  const renderPoemStage = (inModal: boolean) => (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[var(--accent-gold)]">
            {activePoem.eraLabel[language]} · {activePoem.bahr[language]} ·{' '}
            {formatDigits(activePoem.deathYear[language])} · {formatDigits(activePoem.verses.length)}{' '}
            {language === 'ar' ? 'أبيات' : 'verses'}
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] font-serif-arabic leading-snug">
            {formatLiteraryText(activePoem.poemTitle[language])}
          </h3>
          <button
            type="button"
            onClick={() => void handleFetchPoetCompleteWorks(activePoem.poetName.ar)}
            title={language === 'ar' ? 'اضغط لعرض كافة أعمال هذا الشاعر من الديوان' : 'Load all poems by this poet'}
            className="text-sm font-bold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1.5 text-start cursor-pointer"
          >
            <span>{activePoem.poetName[language]} — {activePoem.poetTitle[language]}</span>
            <span className="text-[11px] px-2 py-0.5 rounded-lg bg-[var(--accent-soft)]">
              {language === 'ar' ? 'كل أعمال الشاعر ↗' : 'All Works ↗'}
            </span>
          </button>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed pt-0.5">
            {activePoem.occasion[language]}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleFetchPoetCompleteWorks(activePoem.poetName.ar)}
            className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[var(--accent-gold)]/45 bg-[var(--gold-soft)] text-xs font-bold text-[var(--accent-gold)] inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
          >
            <Globe className="w-4 h-4" />
            <span>{language === 'ar' ? 'دواوين الشاعر بالديوان والموسوعة' : 'Aldiwan & Encyclopedia'}</span>
          </button>
          <ShareActionButton
            language={language}
            title={`${activePoem.poemTitle[language]} — ${activePoem.poetName[language]}`}
            text={`${activePoem.poemTitle[language]} (${activePoem.poetName[language]})\n\n${activePoem.verses.slice(0, 12).map((v) => v.replace(' :: ', '   ***   ')).join('\n')}`}
          />
          <button
            type="button"
            onClick={() => handleCopyPoem(activePoem)}
            className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 hover:border-[var(--accent-primary)]"
          >
            {copiedId === activePoem.id ? (
              <Check className="w-4 h-4 text-emerald-600" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            <span>
              {copiedId === activePoem.id
                ? language === 'ar'
                  ? 'نُسخت'
                  : 'Copied'
                : language === 'ar'
                ? 'نسخ'
                : 'Copy'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => handleDownloadPoem('pdf')}
            className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* Integrated Reader Control Bar */}
      {renderPoetryControlBar(inModal)}

      {/* Unified Single-Surface Verses Container */}
      <div
        className="rounded-3xl bg-[var(--bg-surface-alt)]/65 border border-[var(--border-subtle)] px-4 sm:px-8 py-5 sm:py-7 divide-y divide-[var(--border-subtle)]/35 shadow-inner"
        dir="rtl"
      >
        {activePoem.verses.map((line, index) => {
          const parts = line.split(' :: ');
          const sadr = formatLiteraryText(parts[0] || line);
          const ajz = parts[1] ? formatLiteraryText(parts[1]) : '';
          return (
            <div
              key={`${activePoem.id}-v-${index}`}
              className="py-3 first:pt-1 last:pb-1"
            >
              <div className="flex items-start gap-3">
                {showVerseNumbers && (
                  <span className="text-[11px] font-bold text-[var(--accent-primary)] pt-1.5 shrink-0 w-5 text-center tabular-nums">
                    {formatDigits(index + 1)}
                  </span>
                )}
                {verseLayout === 'two-col' && (
                  <div
                    className={`flex-1 grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-8 font-serif-arabic text-[var(--text-primary)] ${FONT_SIZE_CLASSES[fontScale].verse}`}
                  >
                    <div className="text-right font-medium">{sadr}</div>
                    {ajz ? <div className="text-right md:text-left font-medium">{ajz}</div> : null}
                  </div>
                )}
                {verseLayout === 'stacked' && (
                  <div
                    className={`flex-1 flex flex-col items-center text-center gap-1 font-serif-arabic text-[var(--text-primary)] ${FONT_SIZE_CLASSES[fontScale].verse}`}
                  >
                    <div className="font-medium">{sadr}</div>
                    {ajz ? <div className="font-medium text-[var(--text-secondary)]">{ajz}</div> : null}
                  </div>
                )}
                {verseLayout === 'continuous' && (
                  <div
                    className={`flex-1 font-serif-arabic text-[var(--text-primary)] font-medium text-right ${FONT_SIZE_CLASSES[fontScale].verse}`}
                  >
                    {sadr}
                    {ajz ? <span className="text-[var(--accent-gold)] mx-2.5">۞</span> : null}
                    {ajz}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[var(--border-subtle)]">
        {activePoem.glossaryNotes.length > 0 && (
          <div className="rounded-2xl bg-[var(--gold-soft)] border border-[var(--accent-gold)]/25 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent-gold)]">
              <BookOpen className="w-4 h-4" />
              <span>{language === 'ar' ? 'شرح المفردات اللغوية' : 'Lexical Commentary'}</span>
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
              {activePoem.glossaryNotes.map((note, idx) => (
                <li key={idx}>• {formatLiteraryText(note)}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="rounded-2xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
            <Download className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>{language === 'ar' ? 'تنزيل القصيدة كاملة بالشرح' : 'Export Full Poem'}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleDownloadPoem('doc')}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 hover:border-[var(--accent-primary)]"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Word (.doc)</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadPoem('html')}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 hover:border-[var(--accent-primary)]"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>HTML</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadPoem('txt')}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 hover:border-[var(--accent-primary)]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>TXT</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Shared Essay Stage Renderer (for Arab Writers)
  const renderEssayStage = (writer: ArabWriterProfile, essay: ArabWriterEssay, inModal: boolean) => (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--accent-gold)]">
            <span>{writer.eraLabel[language]}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {formatDigits(essay.readMinutes)} {language === 'ar' ? 'دقائق قراءة' : 'min read'}
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] font-serif-arabic leading-snug">
            {formatLiteraryText(essay.title)}
          </h3>
          <p className="text-sm font-semibold text-[var(--accent-primary)]">
            {writer.name[language]} — {writer.epithet[language]}
          </p>
          <div className="text-xs text-[var(--text-muted)]">
            {essay.topic} · {essay.sourceWork}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <ShareActionButton
            language={language}
            title={`${essay.title} — ${writer.name[language]}`}
            text={`${essay.title} (${writer.name[language]})\n${essay.paragraphs.slice(0, 2).join('\n\n').slice(0, 900)}`}
          />
          <button
            type="button"
            onClick={() => handleCopyEssay(writer, essay)}
            className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 hover:border-[var(--accent-primary)]"
          >
            {copiedId === essay.id ? (
              <Check className="w-4 h-4 text-emerald-600" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            <span>{copiedId === essay.id ? (language === 'ar' ? 'نُسخ' : 'Copied') : language === 'ar' ? 'نسخ' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleDownloadEssay(writer, essay, 'pdf')}
            className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* Writers Control Bar */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleStepEssay(-1)}
            disabled={activeEssays.length <= 1}
            className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-primary)] disabled:opacity-40 inline-flex items-center gap-1"
          >
            <ChevronRight className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'النص السابق' : 'Prev'}</span>
          </button>
          <span className="px-2 text-[11px] font-bold text-[var(--text-muted)] tabular-nums">
            {formatDigits(activeEssayIndex + 1)} / {formatDigits(Math.max(1, activeEssays.length))}
          </span>
          <button
            type="button"
            onClick={() => handleStepEssay(1)}
            disabled={activeEssays.length <= 1}
            className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-primary)] disabled:opacity-40 inline-flex items-center gap-1"
          >
            <span>{language === 'ar' ? 'النص التالي' : 'Next'}</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1 py-0.5 gap-1">
            <button
              type="button"
              onClick={() => setFontScale((s) => (Math.max(0, s - 1) as FontScale))}
              disabled={fontScale === 0}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)] disabled:opacity-35"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-bold text-[var(--text-secondary)] px-1 min-w-[34px] text-center">
              {FONT_SIZE_CLASSES[fontScale].label}
            </span>
            <button
              type="button"
              onClick={() => setFontScale((s) => (Math.min(3, s + 1) as FontScale))}
              disabled={fontScale === 3}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)] disabled:opacity-35"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowTashkeel((v) => !v)}
            className={`min-h-[36px] px-2.5 py-1 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1 transition ${
              showTashkeel
                ? 'bg-[var(--gold-soft)] border-[var(--accent-gold)] text-[var(--accent-gold)]'
                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'التشكيل' : 'Tashkeel'}</span>
          </button>

          {!inModal && (
            <button
              type="button"
              onClick={() => setWriterReaderOpen(true)}
              className="min-h-[36px] px-2.5 py-1 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-[11px] font-bold inline-flex items-center gap-1"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'فتح في الأعلى' : 'Focus Reader'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Unified Single-Surface Essay Sheet */}
      <div
        className="rounded-3xl bg-[var(--bg-surface-alt)]/65 border border-[var(--border-subtle)] px-5 sm:px-8 py-6 space-y-4 shadow-inner"
        dir="rtl"
      >
        {essay.paragraphs.map((para, idx) => (
          <p
            key={`${essay.id}-p-${idx}`}
            className={`font-serif-arabic text-[var(--text-primary)] text-justify ${FONT_SIZE_CLASSES[fontScale].prose}`}
          >
            {formatLiteraryText(para)}
          </p>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[var(--border-subtle)]">
        {essay.keyIdeas.length > 0 && (
          <div className="rounded-2xl bg-[var(--gold-soft)] border border-[var(--accent-gold)]/25 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent-gold)]">
              <BookOpen className="w-4 h-4" />
              <span>{language === 'ar' ? 'أبرز الأفكار والدروس البلاغية' : 'Key Literary Insights'}</span>
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
              {essay.keyIdeas.map((idea, idx) => (
                <li key={idx}>• {formatLiteraryText(idea)}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="rounded-2xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
            <Download className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>{language === 'ar' ? 'تنزيل النص كاملاً' : 'Export Full Essay'}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleDownloadEssay(writer, essay, 'doc')}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 hover:border-[var(--accent-primary)]"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Word (.doc)</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadEssay(writer, essay, 'html')}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 hover:border-[var(--accent-primary)]"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>HTML</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadEssay(writer, essay, 'txt')}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 hover:border-[var(--accent-primary)]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>TXT</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 pb-8">
      {/* 1. Header + Primary Mode Toggle (Poetry vs Arab Writers) */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 shadow-[var(--shadow-card)] space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent-primary)]">
              <Feather className="w-4 h-4" />
              <span>
                {language === 'ar'
                  ? `منصة الأدب العربي الشاملة — ${formatDigits(eraCounts.all)} شاعراً · ${formatDigits(ARABIC_POEMS_LIBRARY.length)} قصيدة كاملة · ${formatDigits(ARAB_WRITERS_COLLECTION.length)} أديباً وكاتباً`
                  : `Complete Arabic Literature — ${formatDigits(eraCounts.all)} Poets, ${formatDigits(ARABIC_POEMS_LIBRARY.length)} Poems & ${formatDigits(ARAB_WRITERS_COLLECTION.length)} Writers`}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] font-serif-arabic">
              {language === 'ar'
                ? 'موسوعة الشعر والدواوين وكبار الأدباء والكتّاب العرب'
                : 'Arabic Poetry, Diwans & Classical/Modern Arab Writers'}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-3xl leading-relaxed">
              {language === 'ar'
                ? 'اضغط على أي شاعر أو أديب لتنبثق نافذة القراءة الكاملة فوراً أعلى الشاشة مع أدوات التحكم بالخط والتشكيل ونظام الأبيات والرجوع التدريجي.'
                : 'Tap any poet or writer to open the full reader cleanly at the top of the screen with integrated typography, layout, and step-back controls.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportAnthology}
            className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0 hover:opacity-95 transition"
          >
            <Printer className="w-4 h-4" />
            <span>{language === 'ar' ? 'تنزيل مختارات الموسوعة PDF' : 'Download Anthology PDF'}</span>
          </button>
        </div>

        {/* Mode Switcher Tabs: Poets, Writers, Scientific & Literary Articles, Live Aldiwan & Encyclopedia */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => setMode('poetry')}
            className={`p-3.5 rounded-2xl border text-start flex items-center justify-between gap-3 transition ${
              mode === 'poetry'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-[var(--accent-primary)] shadow-sm'
                : 'bg-[var(--bg-surface-alt)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/50'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  mode === 'poetry' ? 'bg-white/20' : 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                }`}
              >
                <Feather className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold truncate">
                  {language === 'ar' ? 'الشعراء والدواوين' : 'Poets & Complete Poems'}
                </div>
                <div
                  className={`text-xs truncate ${
                    mode === 'poetry' ? 'text-white/85' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {formatDigits(eraCounts.all)} {language === 'ar' ? 'شاعراً ·' : 'poets ·'}{' '}
                  {formatDigits(ARABIC_POEMS_LIBRARY.length)} {language === 'ar' ? 'قصيدة' : 'poems'}
                </div>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMode('writers')}
            className={`p-3.5 rounded-2xl border text-start flex items-center justify-between gap-3 transition ${
              mode === 'writers'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-[var(--accent-primary)] shadow-sm'
                : 'bg-[var(--bg-surface-alt)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/50'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  mode === 'writers' ? 'bg-white/20' : 'bg-[var(--gold-soft)] text-[var(--accent-gold)]'
                }`}
              >
                <PenTool className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold truncate">
                  {language === 'ar' ? 'الأدباء والنثر العربي' : 'Arab Writers & Prose'}
                </div>
                <div
                  className={`text-xs truncate ${
                    mode === 'writers' ? 'text-white/85' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {formatDigits(ARAB_WRITERS_COLLECTION.length)} {language === 'ar' ? 'أديباً ·' : 'writers ·'}{' '}
                  {formatDigits(totalEssaysCount)} {language === 'ar' ? 'نصاً' : 'essays'}
                </div>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMode('articles')}
            className={`p-3.5 rounded-2xl border text-start flex items-center justify-between gap-3 transition ${
              mode === 'articles'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-[var(--accent-primary)] shadow-sm'
                : 'bg-[var(--bg-surface-alt)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/50'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  mode === 'articles' ? 'bg-white/20' : 'bg-sky-500/15 text-sky-600'
                }`}
              >
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold truncate">
                  {language === 'ar' ? 'المقالات العلمية والأدبية' : 'Scientific & Literary Articles'}
                </div>
                <div
                  className={`text-xs truncate ${
                    mode === 'articles' ? 'text-white/85' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {formatDigits(LITERARY_SCIENTIFIC_ARTICLES.length)} {language === 'ar' ? 'مقالات علمية وأدبية' : 'articles'}
                </div>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('aldiwan');
              if (aldiwanResults.length === 0) void handleSearchAldiwan('المتنبي');
              if (encyclopediaPortals.length === 0) void loadEncyclopediaPortals(aldiwanQuery || 'المتنبي');
            }}
            className={`p-3.5 rounded-2xl border text-start flex items-center justify-between gap-3 transition ${
              mode === 'aldiwan'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-[var(--accent-primary)] shadow-sm'
                : 'bg-[var(--bg-surface-alt)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/50'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  mode === 'aldiwan' ? 'bg-white/20' : 'bg-emerald-500/15 text-emerald-600'
                }`}
              >
                <Globe className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold truncate">
                  {language === 'ar' ? 'الديوان والموسوعة الشعرية' : 'Aldiwan & Encyclopedia'}
                </div>
                <div
                  className={`text-xs truncate ${
                    mode === 'aldiwan' ? 'text-white/85' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {language === 'ar' ? 'أعمال الشعراء والموسوعة' : 'Poet works & portals'}
                </div>
              </div>
            </div>
          </button>
        </div>

        {/* POETRY SEARCH + FILTERS + POETS DIRECTORY */}
        {mode === 'poetry' && (
          <>
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <div className="md:col-span-4 relative">
                  <Search className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setPage(1);
                    }}
                    placeholder={
                      language === 'ar' ? 'ابحث في 630+ شاعر وقصيدة...' : 'Search 630+ poets & poems...'
                    }
                    className="w-full min-h-[44px] ps-10 pe-4 py-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                  />
                </div>
                <div className="md:col-span-8 flex flex-wrap gap-2">
                  {ARABIC_LITERATURE_ERAS.map((era) => {
                    const active = selectedEra === era.id;
                    return (
                      <button
                        key={era.id}
                        type="button"
                        onClick={() => handleSelectEra(era.id)}
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition inline-flex items-center gap-1.5 ${
                          active
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-[var(--accent-primary)]'
                            : 'bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span>{era.label[language]}</span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md tabular-nums ${
                            active ? 'bg-white/20 text-white' : 'bg-[var(--bg-surface)] text-[var(--accent-gold)]'
                          }`}
                        >
                          {formatDigits(eraCounts[era.id])}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <span className="text-[11px] font-bold text-[var(--text-muted)] shrink-0">
                  {language === 'ar' ? 'البحر العروضي:' : 'Meter:'}
                </span>
                {bahrOptions.map((b) => {
                  const active = selectedBahr === b;
                  return (
                    <button
                      key={b}
                      type="button"
                      onClick={() => {
                        setSelectedBahr(b);
                        setPage(1);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition ${
                        active
                          ? 'bg-[var(--accent-gold)] text-white'
                          : 'bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                      }`}
                    >
                      {b === 'all' ? (language === 'ar' ? 'كل البحور' : 'All Meters') : b}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-[var(--accent-gold)]" />
                  {language === 'ar'
                    ? `شعراء العصر المختار (${formatDigits(poetsDirectory.length)} شاعراً · صفحة ${formatDigits(safePage)} من ${formatDigits(totalPages)})`
                    : `Poets (${formatDigits(poetsDirectory.length)} · Page ${formatDigits(safePage)}/${formatDigits(totalPages)})`}
                </span>

                {totalPages > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="min-h-[34px] px-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold disabled:opacity-40 inline-flex items-center gap-1"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'السابق' : 'Prev'}</span>
                    </button>
                    <span className="px-2 tabular-nums text-[11px]">
                      {formatDigits(safePage)} / {formatDigits(totalPages)}
                    </span>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="min-h-[34px] px-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold disabled:opacity-40 inline-flex items-center gap-1"
                    >
                      <span>{language === 'ar' ? 'التالي' : 'Next'}</span>
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
                {paginatedPoets.map((poet) => {
                  const isSelected = activePoet?.poetId === poet.poetId;
                  const initial = poet.poetName.ar.trim().slice(0, 1) || 'ش';
                  return (
                    <button
                      key={poet.poetId}
                      type="button"
                      onClick={() => handleSelectPoet(poet)}
                      className={`text-start p-3 rounded-2xl border flex items-center gap-3 transition ${
                        isSelected
                          ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] shadow-sm'
                          : 'bg-[var(--bg-surface-alt)]/70 border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/40'
                      }`}
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-base font-serif-arabic shrink-0"
                        style={{
                          backgroundColor: isSelected ? 'var(--accent-primary)' : 'var(--bg-surface)',
                          color: isSelected ? 'var(--accent-contrast)' : 'var(--accent-gold)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        {initial}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">
                          {poet.poetName[language]}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] truncate">
                          {poet.eraLabel[language]} · {formatDigits(poet.poems.length)}{' '}
                          {language === 'ar' ? 'قصائد كاملة' : 'poems'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* WRITERS SEARCH + ERA FILTERS + WRITERS DIRECTORY */}
        {mode === 'writers' && (
          <>
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <div className="md:col-span-4 relative">
                  <Search className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                  <input
                    type="text"
                    value={writerSearch}
                    onChange={(e) => {
                      setWriterSearch(e.target.value);
                      setWriterPage(1);
                    }}
                    placeholder={
                      language === 'ar' ? 'ابحث في الأدباء والرسائل والمقالات...' : 'Search writers & essays...'
                    }
                    className="w-full min-h-[44px] ps-10 pe-4 py-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                  />
                </div>
                <div className="md:col-span-8 flex flex-wrap gap-2">
                  {ARAB_WRITER_ERAS.map((era) => {
                    const active = writerEra === era.id;
                    return (
                      <button
                        key={era.id}
                        type="button"
                        onClick={() => {
                          setWriterEra(era.id);
                          setWriterPage(1);
                        }}
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition inline-flex items-center gap-1.5 ${
                          active
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-[var(--accent-primary)]'
                            : 'bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span>{era.label[language]}</span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md tabular-nums ${
                            active ? 'bg-white/20 text-white' : 'bg-[var(--bg-surface)] text-[var(--accent-gold)]'
                          }`}
                        >
                          {formatDigits(writerEraCounts[era.id])}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <PenTool className="w-4 h-4 text-[var(--accent-gold)]" />
                  {language === 'ar'
                    ? `الأدباء والمفكرون (${formatDigits(filteredWriters.length)} أديباً · صفحة ${formatDigits(safeWriterPage)} من ${formatDigits(totalWriterPages)})`
                    : `Writers (${formatDigits(filteredWriters.length)} · Page ${formatDigits(safeWriterPage)}/${formatDigits(totalWriterPages)})`}
                </span>
                {totalWriterPages > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safeWriterPage <= 1}
                      onClick={() => setWriterPage((p) => Math.max(1, p - 1))}
                      className="min-h-[34px] px-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold disabled:opacity-40 inline-flex items-center gap-1"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'السابق' : 'Prev'}</span>
                    </button>
                    <span className="px-2 tabular-nums text-[11px]">
                      {formatDigits(safeWriterPage)} / {formatDigits(totalWriterPages)}
                    </span>
                    <button
                      type="button"
                      disabled={safeWriterPage >= totalWriterPages}
                      onClick={() => setWriterPage((p) => Math.min(totalWriterPages, p + 1))}
                      className="min-h-[34px] px-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold disabled:opacity-40 inline-flex items-center gap-1"
                    >
                      <span>{language === 'ar' ? 'التالي' : 'Next'}</span>
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {paginatedWriters.map((writer) => {
                  const isSelected = activeWriter?.id === writer.id;
                  const initial = writer.name.ar.trim().slice(0, 1) || 'أ';
                  return (
                    <button
                      key={writer.id}
                      type="button"
                      onClick={() => handleSelectWriter(writer)}
                      className={`text-start p-3.5 rounded-2xl border flex items-start gap-3 transition ${
                        isSelected
                          ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] shadow-sm'
                          : 'bg-[var(--bg-surface-alt)]/70 border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/40'
                      }`}
                    >
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center font-bold text-base font-serif-arabic shrink-0"
                        style={{
                          backgroundColor: isSelected ? 'var(--accent-primary)' : 'var(--bg-surface)',
                          color: isSelected ? 'var(--accent-contrast)' : 'var(--accent-gold)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        {initial}
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="text-sm font-bold text-[var(--text-primary)] truncate">
                          {writer.name[language]}
                        </div>
                        <div className="text-[11px] font-semibold text-[var(--accent-gold)] truncate">
                          {writer.epithet[language]}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] truncate flex items-center gap-1">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span>
                            {writer.origin[language]} · {formatDigits(writer.essays.length)}{' '}
                            {language === 'ar' ? 'نصوص أدبية' : 'essays'}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </section>

      {/* 2. Inline Poetry Diwan & Reader Stage */}
      {mode === 'poetry' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <aside className="lg:col-span-4 space-y-3">
            {activePoet && (
              <div className="rounded-2xl border border-[var(--accent-gold)]/35 bg-[var(--gold-soft)] p-4 space-y-2">
                <div className="text-xs font-bold text-[var(--accent-gold)]">
                  {activePoet.eraLabel[language]} · {formatDigits(activePoet.deathYear[language])}
                </div>
                <button
                  type="button"
                  onClick={() => void handleFetchPoetCompleteWorks(activePoet.poetName.ar)}
                  className="text-base font-bold text-[var(--text-primary)] font-serif-arabic hover:text-[var(--accent-primary)] hover:underline text-start block cursor-pointer"
                >
                  ديوان {activePoet.poetName[language]} ↗
                </button>
                <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {activePoet.poetBio[language]}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleExportPoetDiwan(activePoet)}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--accent-primary)] inline-flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? 'تصدير ديوان الشاعر PDF' : 'Export Diwan PDF'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleFetchPoetCompleteWorks(activePoet.poetName.ar)}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? 'جميع قصائده في الديوان' : 'All Works (Aldiwan)'}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="text-xs font-semibold text-[var(--text-muted)] px-1">
              {language === 'ar'
                ? `قصائد الشاعر (${formatDigits(displayedPoems.length)})`
                : `${displayedPoems.length} Poems`}
            </div>
            <div className="space-y-2 max-h-[540px] overflow-y-auto pe-1">
              {displayedPoems.map((poem) => {
                const isSelected = activePoem.id === poem.id;
                return (
                  <button
                    key={poem.id}
                    type="button"
                    onClick={() => {
                      setActivePoemId(poem.id);
                      setPoetReaderOpen(true);
                    }}
                    className={`w-full text-start p-4 rounded-2xl border transition ${
                      isSelected
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] shadow-sm'
                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/40'
                    }`}
                  >
                    <div className="text-xs text-[var(--accent-primary)] font-semibold mb-1">
                      {poem.bahr[language]} · {formatDigits(poem.verses.length)}{' '}
                      {language === 'ar' ? 'أبيات' : 'verses'}
                    </div>
                    <div className="font-bold text-sm text-[var(--text-primary)] leading-snug">
                      {formatLiteraryText(poem.poemTitle[language])}
                    </div>
                  </button>
                );
              })}
              {displayedPoems.length === 0 && (
                <div className="p-6 text-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-muted)]">
                  {language === 'ar' ? 'لا توجد قصائد مطابقة للبحث.' : 'No matching poems found.'}
                </div>
              )}
            </div>
          </aside>

          <article className="lg:col-span-8 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-8 shadow-[var(--shadow-card)]">
            {renderPoemStage(false)}
          </article>
        </div>
      )}

      {/* 3. Inline Writers & Essays Reader Stage */}
      {mode === 'writers' && activeWriter && activeEssay && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <aside className="lg:col-span-4 space-y-3">
            <div className="rounded-2xl border border-[var(--accent-gold)]/35 bg-[var(--gold-soft)] p-4 space-y-2.5">
              <div className="text-xs font-bold text-[var(--accent-gold)]">
                {activeWriter.eraLabel[language]} · {formatDigits(activeWriter.lifeSpan[language])}
              </div>
              <div className="text-base font-bold text-[var(--text-primary)] font-serif-arabic">
                {activeWriter.name[language]}
              </div>
              <div className="text-xs font-semibold text-[var(--accent-primary)]">
                {activeWriter.epithet[language]}
              </div>
              <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {activeWriter.bio[language]}
              </div>
              {activeWriter.notableWorks.length > 0 && (
                <div className="pt-1 border-t border-[var(--accent-gold)]/20 space-y-1">
                  <div className="text-[11px] font-bold text-[var(--text-muted)]">
                    {language === 'ar' ? 'أبرز المؤلفات:' : 'Notable Works:'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeWriter.notableWorks.map((w) => (
                      <span
                        key={w}
                        className="text-[11px] px-2 py-0.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                      >
                        {w}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={() => handleExportWriterWorks(activeWriter)}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--accent-primary)] inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'تصدير مختارات الأديب PDF' : 'Export Writer PDF'}</span>
              </button>
            </div>

            <div className="text-xs font-semibold text-[var(--text-muted)] px-1">
              {language === 'ar'
                ? `نصوص ومقالات الأديب (${formatDigits(activeEssays.length)})`
                : `${activeEssays.length} Essays`}
            </div>
            <div className="space-y-2 max-h-[480px] overflow-y-auto pe-1">
              {activeEssays.map((essay) => {
                const isSelected = activeEssay.id === essay.id;
                return (
                  <button
                    key={essay.id}
                    type="button"
                    onClick={() => {
                      setActiveEssayId(essay.id);
                      setWriterReaderOpen(true);
                    }}
                    className={`w-full text-start p-4 rounded-2xl border transition ${
                      isSelected
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] shadow-sm'
                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/40'
                    }`}
                  >
                    <div className="text-xs text-[var(--accent-primary)] font-semibold mb-1">
                      {essay.topic} · {formatDigits(essay.readMinutes)} {language === 'ar' ? 'د' : 'min'}
                    </div>
                    <div className="font-bold text-sm text-[var(--text-primary)] leading-snug">
                      {formatLiteraryText(essay.title)}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          <article className="lg:col-span-8 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-8 shadow-[var(--shadow-card)]">
            {renderEssayStage(activeWriter, activeEssay, false)}
          </article>
        </div>
      )}

      {/* 4. SCIENTIFIC & LITERARY ARTICLES SECTION */}
      {mode === 'articles' && (() => {
        const filteredArticles = LITERARY_SCIENTIFIC_ARTICLES.filter((a) => {
          if (articleCategory !== 'all' && a.category !== articleCategory) return false;
          const q = stripTashkeel(articleSearch.trim());
          if (!q) return true;
          return stripTashkeel(`${a.title.ar} ${a.summary.ar} ${a.author.ar} ${a.paragraphs.join(' ')}`).includes(q);
        });
        const currentArticle: LiteraryArticleItem =
          filteredArticles.find((a) => a.id === selectedArticleId) ??
          filteredArticles[0] ??
          LITERARY_SCIENTIFIC_ARTICLES[0];

        return (
          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 shadow-[var(--shadow-card)] space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold font-serif-arabic text-[var(--text-primary)]">
                  المقالات العلمية والأدبية والفكرية
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  مكتبة مختارة من المقالات المحكّمة في تاريخ العلوم العربية والبلاغة والنقد والحضارة واللغة.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', ar: 'الكل' },
                    { id: 'scientific', ar: 'علمية' },
                    { id: 'literary', ar: 'أدبية' },
                    { id: 'historical', ar: 'تاريخية' },
                    { id: 'intellectual', ar: 'فكرية' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setArticleCategory(cat.id)}
                    className="min-h-[34px] px-3 rounded-xl text-xs font-bold border"
                    style={{
                      backgroundColor: articleCategory === cat.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                      color: articleCategory === cat.id ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      borderColor: articleCategory === cat.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    }}
                  >
                    {cat.ar}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
              <input
                type="search"
                value={articleSearch}
                onChange={(e) => setArticleSearch(e.target.value)}
                placeholder="ابحث في المقالات العلمية والأدبية..."
                className="w-full min-h-[42px] ps-10 pe-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-sm text-[var(--text-primary)]"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-5 space-y-2.5 max-h-[560px] overflow-y-auto pe-1">
                {filteredArticles.map((art) => {
                  const selected = currentArticle.id === art.id;
                  return (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() => setSelectedArticleId(art.id)}
                      className="w-full text-start p-4 rounded-2xl border transition space-y-1.5 cursor-pointer"
                      style={{
                        backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                        borderColor: selected ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                        <span style={{ color: 'var(--accent-gold)' }}>{art.categoryLabel[language]}</span>
                        <span style={{ color: 'var(--text-muted)' }}>
                          {formatDigits(art.readMinutes)} {language === 'ar' ? 'دقائق' : 'min'}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-[var(--text-primary)] font-serif-arabic leading-snug">
                        {art.title[language]}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{art.summary[language]}</p>
                    </button>
                  );
                })}
              </div>

              <article className="lg:col-span-7 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/60 p-5 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                  <div>
                    <div className="text-xs font-bold text-[var(--accent-gold)]">
                      {currentArticle.categoryLabel[language]} · {currentArticle.author[language]}
                    </div>
                    <h4 className="text-lg sm:text-xl font-bold font-serif-arabic text-[var(--text-primary)] mt-1">
                      {currentArticle.title[language]}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      printOrSaveAsPdf(
                        currentArticle.title[language],
                        currentArticle.author[language],
                        [
                          {
                            title: currentArticle.title[language],
                            body: currentArticle.paragraphs.join('\n\n'),
                            notes: currentArticle.keyTakeaways,
                            notesHeading:
                              language === 'ar'
                                ? 'أبرز الفوائد والخلاصات العلمية'
                                : 'Key Takeaways',
                          },
                        ],
                        language
                      );
                    }}
                    className="min-h-[38px] px-3.5 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                </div>

                <div className="space-y-3 text-sm sm:text-base leading-8 font-serif-arabic text-[var(--text-primary)]">
                  {currentArticle.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                {currentArticle.keyTakeaways.length > 0 && (
                  <div className="rounded-2xl bg-[var(--gold-soft)] border border-[var(--accent-gold)]/35 p-4 space-y-1.5">
                    <div className="text-xs font-bold text-[var(--accent-gold)]">أبرز الفوائد والخلاصات العلمية:</div>
                    <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm text-[var(--text-secondary)]">
                      {currentArticle.keyTakeaways.map((k, idx) => (
                        <li key={idx}>{k}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            </div>
          </section>
        );
      })()}

      {/* 5. LIVE ALDIWAN.NET & POETRY ENCYCLOPEDIA SEARCH & READER STAGE */}
      {mode === 'aldiwan' && (
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 shadow-[var(--shadow-card)] space-y-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold font-serif-arabic text-[var(--text-primary)]">
                {activeAldiwanPoetHeading
                  ? `أعمال الشاعر «${activeAldiwanPoetHeading}» — الديوان والموسوعة الشعرية`
                  : 'الربط المباشر مع الديوان والموسوعة الشعرية وبوابة الشعراء'}
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                ابحث عن أي شاعر أو قصيدة، أو انقر على اسم أي شاعر لجلب كافة قصائده وأعماله من الديوان وتصفح الموسوعة الشعرية.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void handleSearchAldiwan(aldiwanQuery || 'المتنبي')}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--gold-soft)] border border-[var(--accent-gold)]/45 text-xs font-bold text-[var(--accent-gold)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>تحديث أعمال الديوان</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('poetry')}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Feather className="w-3.5 h-3.5" />
                <span>دليل الشعراء الكامل</span>
              </button>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSearchAldiwan();
            }}
            className="flex flex-wrap gap-2"
          >
            <input
              type="text"
              value={aldiwanQuery}
              onChange={(e) => setAldiwanQuery(e.target.value)}
              placeholder="اكتب اسم الشاعر أو عنوان القصيدة أو شطر بيت..."
              className="flex-1 min-w-[220px] min-h-[44px] px-4 py-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            />
            <button
              type="submit"
              disabled={aldiwanLoading}
              className="min-h-[44px] px-5 py-2 rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs sm:text-sm font-bold inline-flex items-center gap-2 disabled:opacity-60"
            >
              {aldiwanLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>بحث في الديوان</span>
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {['محمود درويش', 'نزار قباني', 'المتنبي', 'امرؤ القيس', 'أحمد شوقي', 'أبو القاسم الشابي', 'إيليا أبو ماضي', 'عنترة بن شداد', 'مفدي زكريا', 'ابن زيدون', 'أبو تمام', 'الشافعي'].map((presetPoet) => (
              <button
                key={presetPoet}
                type="button"
                onClick={() => void handleFetchPoetCompleteWorks(presetPoet)}
                className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
              >
                {presetPoet}
              </button>
            ))}
          </div>

          {encyclopediaPortals.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[var(--text-muted)]">
              <span>تصنيفات وبوابات البحث المتاحة داخل التطبيق:</span>
              {encyclopediaPortals.map((portal) => (
                <button
                  key={portal.id}
                  type="button"
                  onClick={() => void handleSearchAldiwan(aldiwanQuery || 'المتنبي')}
                  className="px-2.5 py-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--accent-primary)] hover:border-[var(--accent-primary)] transition cursor-pointer"
                >
                  {portal.title}
                </button>
              ))}
            </div>
          )}

          {aldiwanStatusNote && (
            <div className="rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] px-4 py-2.5 text-xs text-[var(--text-secondary)]">
              {aldiwanStatusNote}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 space-y-2 max-h-[540px] overflow-y-auto pe-1">
              {aldiwanResults.map((item, idx) => (
                <div
                  key={`${item.url}-${idx}`}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/75 p-3.5 space-y-2"
                >
                  <div className="text-sm font-bold text-[var(--text-primary)]">{item.title}</div>
                  <button
                    type="button"
                    onClick={() => void handleFetchPoetCompleteWorks(item.poet, item.poetUrl)}
                    className="text-xs font-bold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>{item.poet}</span>
                    <span className="text-[10px] opacity-80">(عرض أعمال الشاعر)</span>
                  </button>
                  {item.excerpt && <p className="text-xs text-[var(--text-muted)] line-clamp-2">{item.excerpt}</p>}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => void handleOpenAldiwanPoem(item)}
                      className="px-3 py-1.5 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>قراءة القصيدة كاملة</span>
                    </button>
                  </div>
                </div>
              ))}
              {!aldiwanLoading && aldiwanResults.length === 0 && (
                <div className="p-6 text-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs text-[var(--text-muted)]">
                  اكتب اسم شاعر أو قصيدة ثم اضغط على «بحث في الديوان».
                </div>
              )}
            </div>

            <div className="lg:col-span-7">
              {aldiwanPoemLoading ? (
                <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-10 flex items-center justify-center gap-2 text-sm text-[var(--text-secondary)]">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>جارٍ جلب القصيدة وعرضها داخل التطبيق...</span>
                </div>
              ) : aldiwanPoem ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h4 className="text-xl font-bold font-serif-arabic text-[var(--text-primary)]">
                        {aldiwanPoem.title}
                      </h4>
                      <div className="text-xs font-semibold text-[var(--accent-primary)] mt-1 flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleFetchPoetCompleteWorks(aldiwanPoem.poet)}
                          className="font-bold hover:underline cursor-pointer"
                        >
                          {aldiwanPoem.poet} ↗
                        </button>
                        {aldiwanPoem.bahr ? <span>· {aldiwanPoem.bahr}</span> : null}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleFetchPoetCompleteWorks(aldiwanPoem.poet)}
                      className="px-3 py-1.5 rounded-xl bg-[var(--gold-soft)] border border-[var(--accent-gold)]/40 text-xs font-bold text-[var(--accent-gold)] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Feather className="w-3.5 h-3.5" />
                      <span>كل قصائد الشاعر</span>
                    </button>
                  </div>
                  <div
                    className="rounded-3xl bg-[var(--bg-surface-alt)]/65 border border-[var(--border-subtle)] px-5 sm:px-8 py-6 divide-y divide-[var(--border-subtle)]/35 shadow-inner"
                    dir="rtl"
                  >
                    {aldiwanPoem.verses.map((line, i) => {
                      const parts = line.split(' :: ');
                      return (
                        <div key={i} className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-8 font-serif-arabic text-base sm:text-lg text-[var(--text-primary)]">
                          <div className="text-right font-medium">{parts[0]}</div>
                          {parts[1] ? <div className="text-right md:text-left font-medium">{parts[1]}</div> : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/65 p-8 text-center text-xs sm:text-sm text-[var(--text-muted)]">
                  اختر قصيدة من نتائج البحث لعرضها في خلفية موحدة أنيقة.
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* TOP-OPENING POET DIWAN & POEM READER MODAL */}
      {poetReaderOpen && activePoet && (
        <div
          ref={poetModalRef}
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => {
              setPoetReaderOpen(false);
              scrollToViewportTop();
            }}
          />
          <div className="relative z-10 w-full max-w-5xl rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden mb-6">
            {/* Modal Sticky Top Bar with Back Arrow + Poem Tabs */}
            <div className="sticky top-0 z-20 bg-[var(--bg-surface)]/95 backdrop-blur-md border-b border-[var(--border-subtle)] p-3.5 sm:px-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setPoetReaderOpen(false);
                    scrollToViewportTop();
                  }}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 hover:border-[var(--accent-primary)] shrink-0"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>{language === 'ar' ? 'رجوع' : 'Back'}</span>
                </button>
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-bold text-[var(--text-primary)] font-serif-arabic truncate">
                    ديوان {activePoet.poetName[language]}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate">
                    {activePoet.eraLabel[language]} · {formatDigits(activePoet.deathYear[language])}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleExportPoetDiwan(activePoet)}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold text-[var(--accent-primary)] inline-flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{language === 'ar' ? 'ديوان الشاعر PDF' : 'Diwan PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPoetReaderOpen(false);
                    scrollToViewportTop();
                  }}
                  aria-label={language === 'ar' ? 'إغلاق' : 'Close'}
                  className="w-9 h-9 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-7 space-y-5">
              {/* Poet Bio + Direct In-App Complete Works Action */}
              <div className="rounded-2xl border border-[var(--accent-gold)]/30 bg-[var(--gold-soft)] px-4 py-3 space-y-2.5">
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {activePoet.poetBio[language]}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void loadLivePoemsIntoPoetModal(activePoet.poetName.ar)}
                    className="px-3 py-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] font-bold text-[var(--accent-primary)] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Globe className="w-3 h-3" />
                    <span>تحديث القصائد الحية للشاعر داخل الديوان</span>
                  </button>
                </div>
              </div>

              {/* ALL Offline Poems Grid Directly Visible on Poet Click */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-[var(--text-primary)] flex items-center justify-between gap-2">
                  <span>
                    {language === 'ar'
                      ? `جميع قصائد ${activePoet.poetName.ar} المتاحة بدون إنترنت (${formatDigits(displayedPoems.length)})`
                      : `All offline poems by ${activePoet.poetName[language]} (${displayedPoems.length})`}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {displayedPoems.map((poem, idx) => {
                    const selected = !poetModalSelectedLive && activePoem.id === poem.id;
                    return (
                      <button
                        key={poem.id}
                        type="button"
                        onClick={() => {
                          setPoetModalSelectedLive(null);
                          setActivePoemId(poem.id);
                        }}
                        className={`p-3 rounded-2xl border text-start transition cursor-pointer ${
                          selected
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-[var(--accent-primary)] shadow-sm'
                            : 'bg-[var(--bg-surface-alt)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/45'
                        }`}
                      >
                        <div className="text-xs sm:text-sm font-bold line-clamp-1 font-serif-arabic">
                          {formatDigits(idx + 1)}. {formatLiteraryText(poem.poemTitle[language])}
                        </div>
                        <div className={`text-[10px] mt-0.5 ${selected ? 'text-white/85' : 'text-[var(--text-muted)]'}`}>
                          {poem.bahr[language]} · {formatDigits(poem.verses.length)} {language === 'ar' ? 'أبيات' : 'lines'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Fetched Additional Poems from Aldiwan / Wikisource Inside Same Modal */}
              {(poetModalExtraLoading || poetModalExtraPoems.length > 0) && (
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/55 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--accent-primary)]">
                    <span className="inline-flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5" />
                      <span>قصائد إضافية من الديوان والمكتبة الشعرية الحية</span>
                    </span>
                    {poetModalExtraLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  </div>
                  {poetModalExtraPoems.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {poetModalExtraPoems.slice(0, 12).map((ep, i) => {
                        const isLiveSelected = poetModalSelectedLive?.title === ep.title;
                        return (
                          <button
                            key={`${ep.url}-${i}`}
                            type="button"
                            onClick={() => void handleOpenLivePoemInModal(ep)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                              isLiveSelected
                                ? 'bg-[var(--accent-gold)] text-white border-[var(--accent-gold)]'
                                : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]'
                            }`}
                          >
                            {ep.title}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Active Poem Stage: Either Selected Live Poem OR Offline Diwan Poem */}
              {poetModalLiveLoading ? (
                <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-8 flex items-center justify-center gap-2 text-sm text-[var(--text-secondary)]">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>جارٍ تحميل القصيدة المختارة...</span>
                </div>
              ) : poetModalSelectedLive ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                    <div>
                      <h3 className="text-xl font-bold font-serif-arabic text-[var(--text-primary)]">
                        {poetModalSelectedLive.title}
                      </h3>
                      <div className="text-xs font-semibold text-[var(--accent-primary)] mt-1">
                        {poetModalSelectedLive.poet} {poetModalSelectedLive.bahr ? `· ${poetModalSelectedLive.bahr}` : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPoetModalSelectedLive(null)}
                        className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold cursor-pointer"
                      >
                        العودة لقصائد الديوان المحفوظة
                      </button>
                    </div>
                  </div>
                  <div
                    className="rounded-3xl bg-[var(--bg-surface-alt)]/65 border border-[var(--border-subtle)] px-5 sm:px-8 py-6 divide-y divide-[var(--border-subtle)]/35 shadow-inner"
                    dir="rtl"
                  >
                    {poetModalSelectedLive.verses.map((line, i) => {
                      const parts = line.split(' :: ');
                      return (
                        <div key={i} className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-8 font-serif-arabic text-base sm:text-lg text-[var(--text-primary)]">
                          <div className="text-right font-medium">{parts[0]}</div>
                          {parts[1] ? <div className="text-right md:text-left font-medium">{parts[1]}</div> : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                renderPoemStage(true)
              )}
            </div>
          </div>
        </div>
      )}

      {/* TOP-OPENING ARAB WRITER ESSAY READER MODAL */}
      {writerReaderOpen && activeWriter && activeEssay && (
        <div
          ref={writerModalRef}
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => {
              setWriterReaderOpen(false);
              scrollToViewportTop();
            }}
          />
          <div className="relative z-10 w-full max-w-5xl rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden mb-6">
            <div className="sticky top-0 z-20 bg-[var(--bg-surface)]/95 backdrop-blur-md border-b border-[var(--border-subtle)] p-3.5 sm:px-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setWriterReaderOpen(false);
                    scrollToViewportTop();
                  }}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 hover:border-[var(--accent-primary)] shrink-0"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>{language === 'ar' ? 'رجوع' : 'Back'}</span>
                </button>
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-bold text-[var(--text-primary)] font-serif-arabic truncate">
                    {activeWriter.name[language]}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate">
                    {activeWriter.eraLabel[language]} · {formatDigits(activeWriter.lifeSpan[language])}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleExportWriterWorks(activeWriter)}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold text-[var(--accent-primary)] inline-flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{language === 'ar' ? 'مختارات الأديب PDF' : 'Writer PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWriterReaderOpen(false);
                    scrollToViewportTop();
                  }}
                  aria-label={language === 'ar' ? 'إغلاق' : 'Close'}
                  className="w-9 h-9 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-7 space-y-5">
              <div className="rounded-2xl border border-[var(--accent-gold)]/30 bg-[var(--gold-soft)] px-4 py-3 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                {activeWriter.bio[language]}
              </div>

              {activeEssays.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {activeEssays.map((essay, idx) => {
                    const selected = activeEssay.id === essay.id;
                    return (
                      <button
                        key={essay.id}
                        type="button"
                        onClick={() => setActiveEssayId(essay.id)}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold whitespace-nowrap transition ${
                          selected
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-[var(--accent-primary)]'
                            : 'bg-[var(--bg-surface-alt)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/40'
                        }`}
                      >
                        {formatDigits(idx + 1)}. {formatLiteraryText(essay.title)}
                      </button>
                    );
                  })}
                </div>
              )}

              {renderEssayStage(activeWriter, activeEssay, true)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
