import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  BookOpenCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Copy,
  Download,
  Eye,
  EyeOff,
  GraduationCap,
  Headphones,
  Home,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Loader2,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Moon,
  NotebookPen,
  Pause,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Repeat,
  Search,
  Share2,
  Square,
  Sun,
  Timer,
  Trash2,
  Tv,
  Volume2,
  X,
  ZoomIn,
  ZoomOut,
  Languages,
  Palette,
  SlidersHorizontal,
  Sparkles,
  Type,
} from 'lucide-react';
import {
  ArabicFontFamily,
  FontScale,
  Language,
  MushafCartoucheColorId,
  MushafDimensionsConfig,
  MushafEdgeStyle,
  MushafFrameConfig,
  MushafSymbolsConfig,
  QuranAyahItem,
  QuranPaperTheme,
  QuranRiwayah,
} from '../types';
import {
  FALLBACK_SURAH_DATA,
  JUZ_START_PAGES,
  QURAN_RECITERS,
  SURAH_LIST,
  getJuzForPage,
  getSurahNumberForPage,
  getSurahStartPage,
} from '../data/quran';
import { formatDigits, stripTashkeel } from '../data/adhkar';
import { ARABIC_FONT_OPTIONS } from '../data/arabicFonts';
import {
  MUSHAF_CARTOUCHE_COLORS,
  MUSHAF_EDGE_STYLES,
  MUSHAF_PAPER_THEMES,
  getMushafThemeConfig,
} from '../data/mushafThemes';
import {
  AyahNumberRosette,
  MushafManuscriptPageFrame,
  MushafSurahCartouche,
} from './IslamicOrnament';
import { WurshaLiveMediaPanel } from './WurshaLiveMediaPanel';
import { MushafControlStudioModal } from './MushafControlStudioModal';
import { QuranRecitersAppView } from './QuranRecitersAppView';
import { SmartKhatma2027Card } from './SmartKhatma2027Card';
import {
  QuranAudioState,
  getQuranAudioState,
  playQuranAyah,
  setQuranAudioReciter,
  setQuranPlaybackRate,
  stopQuranAudio,
  subscribeQuranAudio,
} from '../utils/quranAudio';
import { TAJWEED_COLORS_DAY, TAJWEED_COLORS_NIGHT, renderTajweedText } from '../utils/tajweedHighlighter';
import {
  getEffectiveVolume,
  subscribeAudioVolume,
  updateAudioVolumeSettings,
} from '../utils/audioVolume';
import { useHistoryBackStep } from '../utils/appHistory';

interface QuranViewProps {
  language: Language;
  fontScale: FontScale;
  nightReading?: boolean;
  quranPagesToday?: number;
  quranGoalPages?: number;
  mushafFontFamily?: ArabicFontFamily;
  onChangeMushafFontFamily?: (font: ArabicFontFamily) => void;
  onOpenUpbringing?: () => void;
  onOpenAdhkar?: () => void;
  onOpenTasbeeh?: () => void;
  onLogPageToWird: () => void;
  onGoHome?: () => void;
}

type SuiteTab = 'mushaf' | 'khatmas' | 'tafsir' | 'audio' | 'radio' | 'hifz' | 'search' | 'apps';
type RenderMode = 'image' | 'text';
type PaperId = 'ivory' | 'white' | 'sepia' | 'mint' | 'sky' | 'night';

interface MushafEditionDef {
  id: string;
  titleAr: string;
  titleEn: string;
  riwayah: QuranRiwayah;
  subtitleAr: string;
  defaultMode: RenderMode;
  tajweed?: boolean;
  shamarlyStyle?: boolean;
  apiSlug?: string;
}

const MUSHAF_EDITIONS: MushafEditionDef[] = [
  {
    id: 'madina_hafs',
    titleAr: 'مصحف المدينة (حفص)',
    titleEn: 'Madina Mushaf (Hafs)',
    riwayah: 'hafs',
    subtitleAr: 'صفحات أصلية عالية الدقة · 604 صفحة',
    defaultMode: 'image',
  },
  {
    id: 'warsh_azraq',
    titleAr: 'مصحف ورش عن نافع',
    titleEn: 'Warsh an Nafi',
    riwayah: 'warsh',
    subtitleAr: 'طريق الأزرق · تلاوة مغاربية أصيلة',
    defaultMode: 'text',
    apiSlug: 'ara-quranwarsh',
  },
  {
    id: 'tajweed_color',
    titleAr: 'مصحف التجويد الملون',
    titleEn: 'Color Tajweed Mushaf',
    riwayah: 'hafs',
    subtitleAr: 'تلوين أحكام التجويد بدقة',
    defaultMode: 'text',
    tajweed: true,
  },
  {
    id: 'qalun',
    titleAr: 'مصحف قالون عن نافع',
    titleEn: 'Qalun an Nafi',
    riwayah: 'qalun',
    subtitleAr: 'رواية قالون المعتمدة في ليبيا وتونس',
    defaultMode: 'text',
    apiSlug: 'ara-quranqaloon',
  },
  {
    id: 'shamarly',
    titleAr: 'مصحف الشمرلي (15 سطراً)',
    titleEn: 'Shamarly Layout',
    riwayah: 'hafs',
    subtitleAr: 'تخطيط كلاسيكي واضح ومريح للعين',
    defaultMode: 'text',
    shamarlyStyle: true,
  },
  {
    id: 'duri',
    titleAr: 'مصحف الدوري عن أبي عمرو',
    titleEn: 'Ad-Duri an Abi Amr',
    riwayah: 'duri',
    subtitleAr: 'قراءة أبي عمرو البصري',
    defaultMode: 'text',
    apiSlug: 'ara-qurandoori',
  },
  {
    id: 'susi',
    titleAr: 'مصحف السوسي عن أبي عمرو',
    titleEn: 'As-Susi an Abi Amr',
    riwayah: 'susi',
    subtitleAr: 'رواية السوسي كاملة',
    defaultMode: 'text',
    apiSlug: 'ara-quransoosi',
  },
  {
    id: 'shubah',
    titleAr: 'مصحف شعبة عن عاصم',
    titleEn: "Shu'bah an Asim",
    riwayah: 'shubah',
    subtitleAr: 'رواية شعبة كاملة',
    defaultMode: 'text',
    apiSlug: 'ara-quranshouba',
  },
  {
    id: 'bazzi',
    titleAr: 'مصحف البزي عن ابن كثير',
    titleEn: 'Al-Bazzi an Ibn Kathir',
    riwayah: 'bazzi',
    subtitleAr: 'رواية البزي المكي كاملة',
    defaultMode: 'text',
    apiSlug: 'ara-quranbazzi',
  },
  {
    id: 'qunbul',
    titleAr: 'مصحف قنبل عن ابن كثير',
    titleEn: 'Qunbul an Ibn Kathir',
    riwayah: 'qunbul',
    subtitleAr: 'رواية قنبل المكي كاملة',
    defaultMode: 'text',
    apiSlug: 'ara-quranqumbul',
  },
];

const PAPER_STYLES: Record<PaperId, { labelAr: string; bg: string; text: string; border: string; frame: string; dark?: boolean; imgFilter?: string }> = {
  ivory: { labelAr: 'عاجي دافئ', bg: '#FDF8EE', text: '#1C1610', border: '#C9A86A', frame: '#EDE2C8', imgFilter: 'sepia(0.14) brightness(0.98)' },
  white: { labelAr: 'أبيض نقي', bg: '#FFFFFF', text: '#111827', border: '#CBD5E1', frame: '#F1F5F9', imgFilter: 'none' },
  sepia: { labelAr: 'ورق قديم', bg: '#F4E6CC', text: '#2C1D0E', border: '#A47B48', frame: '#E5CFA8', imgFilter: 'sepia(0.28) contrast(0.97) brightness(0.96)' },
  mint: { labelAr: 'أخضر هادئ', bg: '#ECF7F1', text: '#0F291E', border: '#4E9A75', frame: '#D2ECE0', imgFilter: 'hue-rotate(15deg) saturate(0.85) brightness(0.97)' },
  sky: { labelAr: 'سماوي مريح', bg: '#EEF6FC', text: '#0B253A', border: '#3B82B6', frame: '#D5E9F7', imgFilter: 'hue-rotate(-10deg) saturate(0.85) brightness(0.97)' },
  night: { labelAr: 'وضع ليلي', bg: '#0E141B', text: '#E7EEF6', border: '#2E4359', frame: '#16202B', dark: true, imgFilter: 'invert(0.92) hue-rotate(180deg) brightness(0.94) contrast(0.96)' },
};

const WURSHA_TAFSIR_LIST: {
  id: string;
  slug: string;
  fallbackAlquran?: string;
  nameAr: string;
  authorAr: string;
}[] = [
  { id: 'muyassar', slug: 'ar-tafsir-muyassar', fallbackAlquran: 'ar.muyassar', nameAr: 'التفسير الميسر', authorAr: 'مجمع الملك فهد' },
  { id: 'ibn_kathir', slug: 'ar-tafsir-ibn-kathir', fallbackAlquran: 'ar.muyassar', nameAr: 'تفسير ابن كثير', authorAr: 'الحافظ ابن كثير' },
  { id: 'saadi', slug: 'ar-tafseer-al-saddi', fallbackAlquran: 'ar.waseet', nameAr: 'تيسير الكريم الرحمن', authorAr: 'الشيخ عبد الرحمن السعدي' },
  { id: 'qurtubi', slug: 'ar-tafseer-al-qurtubi', fallbackAlquran: 'ar.qurtubi', nameAr: 'الجامع لأحكام القرآن', authorAr: 'الإمام القرطبي' },
  { id: 'tabari', slug: 'ar-tafsir-al-tabari', fallbackAlquran: 'ar.tabari', nameAr: 'جامع البيان (الطبري)', authorAr: 'الإمام ابن جرير الطبري' },
  { id: 'baghawi', slug: 'ar-tafsir-al-baghawi', fallbackAlquran: 'ar.baghawi', nameAr: 'معالم التنزيل', authorAr: 'الإمام البغوي' },
  { id: 'jalalayn', slug: 'ar-tafsir-al-jalalayn', fallbackAlquran: 'ar.jalalayn', nameAr: 'تفسير الجلالين', authorAr: 'المحلي والسيوطي' },
  { id: 'tanwir', slug: 'ar-tafseer-tahrir-al-tanwir', fallbackAlquran: 'ar.waseet', nameAr: 'التحرير والتنوير', authorAr: 'الإمام ابن عاشور' },
];

const WURSHA_TRANSLATION_LIST: { id: string; labelAr: string }[] = [
  { id: 'fr.hamidullah', labelAr: 'الفرنسية — حميد الله' },
  { id: 'en.sahih', labelAr: 'الإنجليزية — Sahih International' },
  { id: 'es.cortes', labelAr: 'الإسبانية — Julio Cortés' },
  { id: 'tr.ates', labelAr: 'التركية — Süleyman Ateş' },
  { id: 'id.indonesian', labelAr: 'الإندونيسية — Kemenag' },
  { id: 'ur.jalandhry', labelAr: 'الأردية — جالندهري' },
  { id: 'ru.kuliev', labelAr: 'الروسية — Elmir Kuliev' },
];

interface KhatmaRecord {
  id: string;
  name: string;
  editionId: string;
  page: number;
  dailyGoal: number;
  reciterId: string;
  createdAt: string;
  updatedAt: string;
}

interface BookmarkItem {
  id: string;
  page: number;
  surahNumber: number;
  surahNameAr: string;
  ayahNumber?: number;
  note?: string;
  createdAt: string;
}

interface NoteItem {
  id: string;
  surahNumber: number;
  ayahNumber: number;
  surahNameAr: string;
  text: string;
  page: number;
  createdAt: string;
}

interface WorldReciterDto {
  id: number | string;
  name: string;
  country?: string;
  moshafName: string;
  riwayahKey?: string;
  serverUrl: string;
  surahTotal?: number;
}

interface PageAyah {
  surahNumber: number;
  surahNameAr: string;
  numberInSurah: number;
  text: string;
  page: number;
  juz: number;
  hizbQuarter?: number;
}

const STORAGE_KHATMAS = 'wursha_khatmas_v1';
const STORAGE_ACTIVE_KHATMA = 'wursha_active_khatma_v1';
const STORAGE_BOOKMARKS = 'wursha_bookmarks_v1';
const STORAGE_NOTES = 'wursha_notes_v1';
const STORAGE_LAST_PAGE = 'maalem_quran_last_page';
const STORAGE_PAPER = 'wursha_paper_v1';
const STORAGE_EDITION = 'wursha_edition_v1';
const STORAGE_MUSHAF_THEME = 'maalem_mushaf_theme_id';
const STORAGE_MUSHAF_EDGE = 'maalem_mushaf_edge_style';
const STORAGE_MUSHAF_CARTOUCHE = 'maalem_mushaf_cartouche_color';
const STORAGE_MUSHAF_BRIGHTNESS = 'maalem_mushaf_brightness';
const STORAGE_MUSHAF_FRAME_CFG = 'maalem_mushaf_frame_cfg_v1';
const STORAGE_MUSHAF_SYMBOLS_CFG = 'maalem_mushaf_symbols_cfg_v1';
const STORAGE_MUSHAF_DIMS_CFG = 'maalem_mushaf_dims_cfg_v1';
const STORAGE_MUSHAF_INLINE_TRANS = 'maalem_mushaf_inline_trans_v1';

const DEFAULT_FRAME_CONFIG: MushafFrameConfig = {
  thickness: 'medium',
  showOuterFrame: true,
  showCornerOrnaments: true,
  showInnerBorder: true,
  borderColor: 'theme',
  cartoucheColor: 'theme',
  innerStyle: 'solid',
  surahBoxScalePct: 100,
  symbolScalePct: 100,
  pageBoxScalePct: 100,
};

const DEFAULT_SYMBOLS_CONFIG: MushafSymbolsConfig = {
  showMarginBadge: true,
  showSurahCartouche: true,
  showHizbHeader: true,
  showPageFooter: true,
  showTajweedColors: true,
  showWaqfMarks: true,
  rosetteScale: 'normal',
};

const DEFAULT_DIMENSIONS_CONFIG: MushafDimensionsConfig = {
  widthMode: 'standard',
  customWidthPx: 720,
  minHeightPx: 460,
  fontSizePx: 25,
  lineHeightScale: 2.4,
  paddingPx: 18,
};

const pageTextCache = new Map<string, PageAyah[]>();
const surahRiwayahCache = new Map<string, QuranAyahItem[]>();
const tafsirCache = new Map<string, Record<number, string>>();
const translationCache = new Map<string, Record<number, string>>();

function buildMadinaPageUrl(pageNum: number): string {
  const padded = String(Math.max(1, Math.min(604, pageNum))).padStart(3, '0');
  return `https://cdn.jsdelivr.net/gh/GovarJabbar/Quran-PNG@master/${padded}.png`;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function normalizeArabicForCompare(input: string): string {
  return stripTashkeel(input)
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getHizbEdgeDetails(
  hizbQuarter: number | undefined,
  pageNum: number
): { hizbNum: number; juzNum: number; rightEdgeBadge: string; leftEdgeBadge: string } {
  const juzNum = getJuzForPage(pageNum);
  const q = hizbQuarter && hizbQuarter >= 1 && hizbQuarter <= 240
    ? hizbQuarter
    : Math.min(240, Math.max(1, Math.ceil((pageNum / 604) * 240)));
  const hizbNum = Math.min(60, Math.max(1, Math.ceil(q / 4)));
  const quarterInHizb = ((q - 1) % 4) + 1; // 1..4
  const thumnInHizb = Math.min(8, (quarterInHizb - 1) * 2 + 1);
  const quarterWord =
    quarterInHizb === 1
      ? 'الربع 1'
      : quarterInHizb === 2
        ? 'نصف الحزب'
        : quarterInHizb === 3
          ? '3/4 الحزب'
          : 'الربع 4';
  return {
    hizbNum,
    juzNum,
    rightEdgeBadge: `الجزء ${formatDigits(juzNum)}`,
    leftEdgeBadge: `${quarterWord} · الثمن ${formatDigits(thumnInHizb)}`,
  };
}

function extractTafsirRows(raw: unknown): { ayah: number; text: string }[] {
  if (Array.isArray(raw)) {
    return raw.filter(
      (x): x is { ayah: number; text: string } =>
        Boolean(x && typeof x === 'object' && 'ayah' in x && 'text' in x)
    );
  }
  if (raw && typeof raw === 'object' && 'ayahs' in raw && Array.isArray((raw as { ayahs?: unknown }).ayahs)) {
    return (raw as { ayahs: { ayah: number; text: string }[] }).ayahs;
  }
  return [];
}

async function fetchTafsirSurahMap(
  def: { slug: string; fallbackAlquran?: string },
  surahNum: number
): Promise<Record<number, string>> {
  const map: Record<number, string> = {};
  try {
    const resp = await fetch(`https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/${def.slug}/${surahNum}.json`);
    if (resp.ok) {
      const data = await resp.json();
      for (const row of extractTafsirRows(data)) {
        if (row.text) map[Number(row.ayah)] = row.text;
      }
    }
  } catch {
    // try fallback below
  }
  if (Object.keys(map).length === 0 && def.fallbackAlquran) {
    try {
      const fbResp = await fetch(`https://api.alquran.cloud/v1/surah/${surahNum}/${def.fallbackAlquran}`);
      if (fbResp.ok) {
        const fbJson = (await fbResp.json()) as {
          data?: { ayahs?: { numberInSurah: number; text: string }[] };
        };
        for (const a of fbJson.data?.ayahs || []) {
          if (a.text) map[a.numberInSurah] = a.text;
        }
      }
    } catch {
      // leave empty
    }
  }
  return map;
}

export const QuranView: React.FC<QuranViewProps> = ({
  language,
  fontScale,
  nightReading = false,
  quranPagesToday = 0,
  quranGoalPages = 4,
  mushafFontFamily = 'amiri',
  onChangeMushafFontFamily,
  onOpenUpbringing,
  onOpenAdhkar,
  onOpenTasbeeh,
  onLogPageToWird,
  onGoHome,
}) => {
  const [suiteTab, setSuiteTab] = useState<SuiteTab>('mushaf');
  const [liveMediaInitialMode, setLiveMediaInitialMode] = useState<'radio' | 'tv'>('radio');
  const [page, setPage] = useState<number>(() => {
    const saved = Number(localStorage.getItem(STORAGE_LAST_PAGE) || '1');
    return Number.isFinite(saved) && saved >= 1 && saved <= 604 ? saved : 1;
  });
  const [editionId, setEditionId] = useState<string>(() => {
    return localStorage.getItem(STORAGE_EDITION) || 'madina_hafs';
  });
  const activeEdition = useMemo(
    () => MUSHAF_EDITIONS.find((e) => e.id === editionId) || MUSHAF_EDITIONS[0],
    [editionId]
  );

  // Default to the ornate illuminated interactive Mushaf ('text'), while keeping optional scanned PNG mode ('image')
  const [renderMode, setRenderMode] = useState<RenderMode>('text');
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [dualPage, setDualPage] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [colorizeHarakat, setColorizeHarakat] = useState<boolean>(() => {
    try {
      return localStorage.getItem('zad_mushaf_color_harakat_v1') === '1';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('zad_mushaf_color_harakat_v1', colorizeHarakat ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [colorizeHarakat]);
  const [fullscreen, setFullscreen] = useState(false);
  const [chromeVisible, setChromeVisible] = useState(true);
  const [paper, setPaper] = useState<PaperId>(() => {
    const saved = localStorage.getItem(STORAGE_PAPER) as PaperId | null;
    if (saved && saved in PAPER_STYLES) return saved;
    return nightReading ? 'night' : 'ivory';
  });

  // Classic Ornate Mushaf Theme + Border + Cartouche + Brightness
  const [mushafThemeId, setMushafThemeId] = useState<QuranPaperTheme>(() => {
    const saved = localStorage.getItem(STORAGE_MUSHAF_THEME) as QuranPaperTheme | null;
    if (saved && MUSHAF_PAPER_THEMES.some((t) => t.id === saved)) return saved;
    return nightReading ? 'night' : 'parchment';
  });
  const [mushafEdgeStyle, setMushafEdgeStyle] = useState<MushafEdgeStyle>(() => {
    const saved = localStorage.getItem(STORAGE_MUSHAF_EDGE) as MushafEdgeStyle | null;
    if (saved && MUSHAF_EDGE_STYLES.some((e) => e.id === saved)) return saved;
    return 'wursha_turquoise_bronze';
  });
  const [mushafCartoucheColor, setMushafCartoucheColor] = useState<MushafCartoucheColorId>(() => {
    const saved = localStorage.getItem(STORAGE_MUSHAF_CARTOUCHE) as MushafCartoucheColorId | null;
    if (saved && MUSHAF_CARTOUCHE_COLORS.some((c) => c.id === saved)) return saved;
    return 'theme';
  });
  const [mushafBrightness, setMushafBrightness] = useState<number>(() => {
    const saved = Number(localStorage.getItem(STORAGE_MUSHAF_BRIGHTNESS) || '100');
    return Number.isFinite(saved) && saved >= 45 && saved <= 130 ? saved : 100;
  });
  const [frameConfig, setFrameConfig] = useState<MushafFrameConfig>(() => {
    const saved = loadJson<Partial<MushafFrameConfig>>(STORAGE_MUSHAF_FRAME_CFG, {});
    return {
      ...DEFAULT_FRAME_CONFIG,
      ...saved,
      showOuterFrame: saved.showOuterFrame !== false,
      showInnerBorder: saved.showInnerBorder !== false,
      showCornerOrnaments: saved.showCornerOrnaments !== false,
    };
  });
  const [symbolsConfig, setSymbolsConfig] = useState<MushafSymbolsConfig>(() => {
    const saved = loadJson<Partial<MushafSymbolsConfig>>(STORAGE_MUSHAF_SYMBOLS_CFG, {});
    return {
      ...DEFAULT_SYMBOLS_CONFIG,
      ...saved,
      showSurahCartouche: saved.showSurahCartouche !== false,
      showHizbHeader: saved.showHizbHeader !== false,
      showMarginBadge: saved.showMarginBadge !== false,
      showPageFooter: saved.showPageFooter !== false,
    };
  });
  const [dimensionsConfig, setDimensionsConfig] = useState<MushafDimensionsConfig>(() => ({
    ...DEFAULT_DIMENSIONS_CONFIG,
    ...loadJson<Partial<MushafDimensionsConfig>>(STORAGE_MUSHAF_DIMS_CFG, {}),
  }));
  const [volumeLevel, setVolumeLevel] = useState<number>(() => getEffectiveVolume('quranAdhkar'));

  // Inline Mushaf Control Bar & Direct On-Page Translation
  const [controlsExpanded, setControlsExpanded] = useState(true);
  const [inlineControlTab, setInlineControlTab] = useState<'themes' | 'borders' | 'display' | 'audio'>('themes');
  const [inlineTranslationId, setInlineTranslationId] = useState<string>(
    () => localStorage.getItem(STORAGE_MUSHAF_INLINE_TRANS) || 'none'
  );
  const [pageTranslationMap, setPageTranslationMap] = useState<Record<string, string>>({});
  const [pageTranslationLoading, setPageTranslationLoading] = useState(false);

  // Translations inside Tafsir tab & Ayah Inspector
  const [selectedTranslationId, setSelectedTranslationId] = useState<string>('fr.hamidullah');
  const [ayahTranslationText, setAyahTranslationText] = useState<string>('');
  const [tafsirLibMode, setTafsirLibMode] = useState<'tafsir' | 'translation'>('tafsir');
  const [translationFullMap, setTranslationFullMap] = useState<Record<number, string>>({});
  const [translationFullLoading, setTranslationFullLoading] = useState(false);

  // Page text & loading
  const [pageAyahs, setPageAyahs] = useState<PageAyah[]>([]);
  const [pageLoading, setPageLoading] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);

  // Modals / Panels
  const [indexOpen, setIndexOpen] = useState(false);
  const [indexTab, setIndexTab] = useState<'surahs' | 'juz' | 'pages' | 'bookmarks'>('surahs');
  const [pageJumpInput, setPageJumpInput] = useState<string>('');
  const [indexFilter, setIndexFilter] = useState('');
  const [styleOpen, setStyleOpen] = useState(false);
  const [selectedAyah, setSelectedAyah] = useState<PageAyah | null>(null);
  const [ayahTafsirText, setAyahTafsirText] = useState('');
  const [ayahTafsirLoading, setAyahTafsirLoading] = useState(false);
  const [selectedTafsirId, setSelectedTafsirId] = useState('muyassar');
  const [wordMeanings, setWordMeanings] = useState<{ text: string; translation?: string }[]>([]);
  const [noteDraft, setNoteDraft] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Khatmas, Bookmarks, Notes
  const [khatmas, setKhatmas] = useState<KhatmaRecord[]>(() =>
    loadJson<KhatmaRecord[]>(STORAGE_KHATMAS, [
      {
        id: 'default-hafs',
        name: 'الختمة الأساسية (مصحف المدينة)',
        editionId: 'madina_hafs',
        page: Number(localStorage.getItem(STORAGE_LAST_PAGE) || '1') || 1,
        dailyGoal: 4,
        reciterId: 'yassin-warsh',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ])
  );
  const [activeKhatmaId, setActiveKhatmaId] = useState<string>(
    () => localStorage.getItem(STORAGE_ACTIVE_KHATMA) || 'default-hafs'
  );
  const [newKhatmaName, setNewKhatmaName] = useState('');
  const [newKhatmaEdition, setNewKhatmaEdition] = useState('warsh_azraq');
  const [newKhatmaGoal, setNewKhatmaGoal] = useState(4);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() =>
    loadJson<BookmarkItem[]>(STORAGE_BOOKMARKS, [])
  );
  const [notes, setNotes] = useState<NoteItem[]>(() => loadJson<NoteItem[]>(STORAGE_NOTES, []));

  // Tafsir Library Explorer
  const [tafsirSurah, setTafsirSurah] = useState(1);
  const [tafsirFullMap, setTafsirFullMap] = useState<Record<number, string>>({});
  const [tafsirFullLoading, setTafsirFullLoading] = useState(false);

  // Audio Player & World Reciters
  const [audioState, setAudioState] = useState<QuranAudioState>(getQuranAudioState);
  const [worldReciters, setWorldReciters] = useState<WorldReciterDto[]>([]);
  const [worldLoading, setWorldLoading] = useState(false);
  const [reciterSearch, setReciterSearch] = useState('');
  const [riwayahFilter, setRiwayahFilter] = useState<'all' | 'warsh' | 'hafs' | 'qalun'>('all');
  const [playingSurahUrl, setPlayingSurahUrl] = useState<string | null>(null);
  const [playingSurahLabel, setPlayingSurahLabel] = useState('');
  const [surahPlayerError, setSurahPlayerError] = useState<string | null>(null);
  const [sleepTimerMin, setSleepTimerMin] = useState(0);
  const surahAudioRef = useRef<HTMLAudioElement | null>(null);

  // Hifz & Live Recitation Test
  const [hifzSurah, setHifzSurah] = useState(1);
  const [hifzAyahs, setHifzAyahs] = useState<QuranAyahItem[]>([]);
  const [hifzLoading, setHifzLoading] = useState(false);
  const [hifzFrom, setHifzFrom] = useState(1);
  const [hifzTo, setHifzTo] = useState(7);
  const [hifzRepeatCount, setHifzRepeatCount] = useState(3);
  const [hifzPauseSec, setHifzPauseSec] = useState(2);
  const [hifzHideMode, setHifzHideMode] = useState<'none' | 'partial' | 'full'>('partial');
  const [revealedAyahs, setRevealedAyahs] = useState<Record<number, boolean>>({});
  const [isRecitingTest, setIsRecitingTest] = useState(false);
  const [recitedTranscript, setRecitedTranscript] = useState('');
  const [hifzLoopActive, setHifzLoopActive] = useState(false);
  const hifzLoopRef = useRef(false);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  // Search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<
    { surahNumber: number; surahNameAr: string; numberInSurah: number; text: string; page: number }[]
  >([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchDone, setSearchDone] = useState(false);

  // Touch swipe tracking for Mushaf page turning
  const swipeRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const fullscreenRef = useRef<HTMLDivElement | null>(null);

  const activeMushafTheme = useMemo(() => getMushafThemeConfig(mushafThemeId), [mushafThemeId]);
  const paperStyle = useMemo(() => {
    const base = PAPER_STYLES[paper];
    // Keep the ornate manuscript theme synchronized cleanly
    return {
      ...base,
      bg: activeMushafTheme.paperBg,
      text: activeMushafTheme.textColor,
      border: activeMushafTheme.frameGold,
      frame: activeMushafTheme.frameOuterBg,
      dark: activeMushafTheme.isDark,
    };
  }, [paper, activeMushafTheme]);
  const currentSurahNum = getSurahNumberForPage(page);
  const currentSurahMeta = SURAH_LIST.find((s) => s.number === currentSurahNum) || SURAH_LIST[0];
  const currentJuz = getJuzForPage(page);
  const hizbApprox = Math.min(60, Math.max(1, Math.ceil((page / 604) * 60)));

  const fontScalePx = fontScale === 'sm' ? 20 : fontScale === 'lg' ? 28 : fontScale === 'xl' ? 32 : 24;
  const activeFontCss = useMemo(() => {
    const found = ARABIC_FONT_OPTIONS.find((f) => f.id === mushafFontFamily);
    return found?.cssFamily || "'Amiri', Georgia, serif";
  }, [mushafFontFamily]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  // History back bindings for modals/fullscreen
  useHistoryBackStep(Boolean(selectedAyah), () => setSelectedAyah(null));
  useHistoryBackStep(indexOpen, () => setIndexOpen(false));
  useHistoryBackStep(styleOpen, () => setStyleOpen(false));
  useHistoryBackStep(fullscreen, () => setFullscreen(false));

  // Persist state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LAST_PAGE, String(page));
    } catch {
      // ignore
    }
    setKhatmas((prev) => {
      const idx = prev.findIndex((k) => k.id === activeKhatmaId);
      if (idx === -1 || prev[idx].page === page) return prev;
      const updated = [...prev];
      updated[idx] = { ...updated[idx], page, updatedAt: new Date().toISOString() };
      saveJson(STORAGE_KHATMAS, updated);
      return updated;
    });
  }, [page, activeKhatmaId]);

  useEffect(() => saveJson(STORAGE_KHATMAS, khatmas), [khatmas]);
  useEffect(() => saveJson(STORAGE_BOOKMARKS, bookmarks), [bookmarks]);
  useEffect(() => saveJson(STORAGE_NOTES, notes), [notes]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVE_KHATMA, activeKhatmaId);
      localStorage.setItem(STORAGE_PAPER, paper);
      localStorage.setItem(STORAGE_EDITION, editionId);
      localStorage.setItem(STORAGE_MUSHAF_THEME, mushafThemeId);
      localStorage.setItem(STORAGE_MUSHAF_EDGE, mushafEdgeStyle);
      localStorage.setItem(STORAGE_MUSHAF_CARTOUCHE, mushafCartoucheColor);
      localStorage.setItem(STORAGE_MUSHAF_BRIGHTNESS, String(mushafBrightness));
      localStorage.setItem(STORAGE_MUSHAF_INLINE_TRANS, inlineTranslationId);
      saveJson(STORAGE_MUSHAF_FRAME_CFG, frameConfig);
      saveJson(STORAGE_MUSHAF_SYMBOLS_CFG, symbolsConfig);
      saveJson(STORAGE_MUSHAF_DIMS_CFG, dimensionsConfig);
    } catch {
      // ignore
    }
  }, [
    activeKhatmaId,
    paper,
    editionId,
    mushafThemeId,
    mushafEdgeStyle,
    mushafCartoucheColor,
    mushafBrightness,
    inlineTranslationId,
    frameConfig,
    symbolsConfig,
    dimensionsConfig,
  ]);

  useEffect(() => subscribeQuranAudio(setAudioState), []);
  useEffect(
    () =>
      subscribeAudioVolume(() => {
        const vol = getEffectiveVolume('quranAdhkar');
        setVolumeLevel(vol);
        if (surahAudioRef.current) {
          surahAudioRef.current.volume = vol;
          surahAudioRef.current.muted = vol <= 0.001;
        }
      }),
    []
  );

  // Lock body scroll ONLY while fullscreen Mushaf portal is open
  useEffect(() => {
    if (!fullscreen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [fullscreen]);

  // Reset image error when switching pages
  useEffect(() => {
    setImageError(false);
    setImageLoaded(false);
  }, [page, editionId]);

  // Sleep timer for audio
  useEffect(() => {
    if (sleepTimerMin <= 0) return;
    const timer = window.setTimeout(() => {
      stopQuranAudio();
      if (surahAudioRef.current) {
        surahAudioRef.current.pause();
        surahAudioRef.current = null;
      }
      setPlayingSurahUrl(null);
      setSleepTimerMin(0);
      showToast('تم إيقاف التلاوة تلقائياً حسب مؤقت النوم');
    }, sleepTimerMin * 60 * 1000);
    return () => window.clearTimeout(timer);
  }, [sleepTimerMin, showToast]);

  // Clean up speech recognition & audio on unmount
  useEffect(() => {
    return () => {
      hifzLoopRef.current = false;
      recognitionRef.current?.stop();
      if (surahAudioRef.current) {
        surahAudioRef.current.pause();
        surahAudioRef.current = null;
      }
    };
  }, []);

  // Load page text from verified APIs (Hafs / Tajweed / Warsh / Qalun / Duri / Susi / Shubah)
  const loadPageText = useCallback(
    async (targetPage: number, edition: MushafEditionDef) => {
      const cacheKey = `${edition.id}:${targetPage}`;
      const cached = pageTextCache.get(cacheKey);
      if (cached) {
        setPageAyahs(cached);
        setPageError(null);
        return;
      }

      setPageLoading(true);
      setPageError(null);
      try {
        if (edition.apiSlug) {
          // Fetch Hafs page skeleton to know which surahs/ayahs belong on this page, then overlay riwayah text!
          const skelResp = await fetch(`https://api.alquran.cloud/v1/page/${targetPage}/quran-uthmani`);
          if (!skelResp.ok) throw new Error('HTTP_ERROR');
          const skelJson = (await skelResp.json()) as {
            data?: {
              ayahs?: {
                numberInSurah: number;
                text: string;
                page: number;
                juz: number;
                hizbQuarter?: number;
                surah: { number: number; name: string };
              }[];
            };
          };
          const baseAyahs = skelJson.data?.ayahs || [];
          const surahNums = Array.from(new Set(baseAyahs.map((a) => a.surah.number)));

          await Promise.all(
            surahNums.map(async (sNum) => {
              const rKey = `${edition.apiSlug}:${sNum}`;
              if (surahRiwayahCache.has(rKey)) return;
              try {
                const resp = await fetch(
                  `https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/${edition.apiSlug}/${sNum}.json`
                );
                if (!resp.ok) return;
                const data = (await resp.json()) as { chapter?: { verse: number; text: string }[] };
                if (Array.isArray(data.chapter)) {
                  surahRiwayahCache.set(
                    rKey,
                    data.chapter.map((v) => ({
                      numberInSurah: v.verse,
                      text: v.text,
                      juz: getJuzForPage(targetPage),
                      page: targetPage,
                      tafsir: '',
                      translationFr: '',
                      translationEn: '',
                    }))
                  );
                }
              } catch {
                // fallback to Hafs text below
              }
            })
          );

          const mapped: PageAyah[] = baseAyahs.map((a) => {
            const riwayahList = surahRiwayahCache.get(`${edition.apiSlug}:${a.surah.number}`);
            const hit = riwayahList?.find((r) => r.numberInSurah === a.numberInSurah);
            return {
              surahNumber: a.surah.number,
              surahNameAr: a.surah.name,
              numberInSurah: a.numberInSurah,
              text: hit?.text || a.text,
              page: a.page || targetPage,
              juz: a.juz || getJuzForPage(targetPage),
              hizbQuarter: a.hizbQuarter,
            };
          });
          pageTextCache.set(cacheKey, mapped);
          setPageAyahs(mapped);
        } else {
          const apiEdition = edition.tajweed ? 'quran-tajweed' : 'quran-uthmani';
          const resp = await fetch(`https://api.alquran.cloud/v1/page/${targetPage}/${apiEdition}`);
          if (!resp.ok) throw new Error('HTTP_ERROR');
          const json = (await resp.json()) as {
            data?: {
              ayahs?: {
                numberInSurah: number;
                text: string;
                page: number;
                juz: number;
                hizbQuarter?: number;
                surah: { number: number; name: string };
              }[];
            };
          };
          const mapped: PageAyah[] = (json.data?.ayahs || []).map((a) => ({
            surahNumber: a.surah.number,
            surahNameAr: a.surah.name,
            numberInSurah: a.numberInSurah,
            text: a.text,
            page: a.page || targetPage,
            juz: a.juz || getJuzForPage(targetPage),
            hizbQuarter: a.hizbQuarter,
          }));
          pageTextCache.set(cacheKey, mapped);
          setPageAyahs(mapped);
        }
      } catch {
        const fbSurah = getSurahNumberForPage(targetPage);
        const fb = FALLBACK_SURAH_DATA[fbSurah];
        if (fb && fb.length > 0) {
          const meta = SURAH_LIST.find((s) => s.number === fbSurah);
          setPageAyahs(
            fb.map((a) => ({
              surahNumber: fbSurah,
              surahNameAr: meta?.nameAr || `سورة ${fbSurah}`,
              numberInSurah: a.numberInSurah,
              text: a.text,
              page: targetPage,
              juz: a.juz,
            }))
          );
        } else {
          setPageError('تعذر تحميل نص الصفحة حالياً. تحقق من الاتصال ثم أعد المحاولة.');
        }
      } finally {
        setPageLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (suiteTab === 'mushaf' && (renderMode === 'text' || imageError)) {
      void loadPageText(page, activeEdition);
    }
  }, [suiteTab, renderMode, imageError, page, activeEdition, loadPageText]);

  // Load inline translation for verses currently displayed on the Mushaf page
  useEffect(() => {
    if (suiteTab !== 'mushaf' || inlineTranslationId === 'none' || pageAyahs.length === 0) {
      if (inlineTranslationId === 'none') setPageTranslationMap({});
      return;
    }
    const surahNums = Array.from(new Set(pageAyahs.map((a) => a.surahNumber)));
    let cancelled = false;
    const applyFromCache = () => {
      const merged: Record<string, string> = {};
      for (const a of pageAyahs) {
        const hit = translationCache.get(`${inlineTranslationId}:${a.surahNumber}`)?.[a.numberInSurah];
        if (hit) merged[`${a.surahNumber}:${a.numberInSurah}`] = hit;
      }
      if (!cancelled) setPageTranslationMap(merged);
    };
    const missing = surahNums.filter((sNum) => {
      const c = translationCache.get(`${inlineTranslationId}:${sNum}`);
      return !c || Object.keys(c).length === 0;
    });
    if (missing.length === 0) {
      applyFromCache();
      return;
    }
    setPageTranslationLoading(true);
    Promise.all(
      missing.map(async (sNum) => {
        try {
          const resp = await fetch(`https://api.alquran.cloud/v1/surah/${sNum}/${inlineTranslationId}`);
          if (!resp.ok) return;
          const data = (await resp.json()) as { data?: { ayahs?: { numberInSurah: number; text: string }[] } };
          const map: Record<number, string> = {};
          for (const item of data.data?.ayahs || []) map[item.numberInSurah] = item.text;
          if (Object.keys(map).length > 0) translationCache.set(`${inlineTranslationId}:${sNum}`, map);
        } catch {
          // ignore network errors silently
        }
      })
    ).finally(() => {
      if (!cancelled) {
        applyFromCache();
        setPageTranslationLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [suiteTab, inlineTranslationId, pageAyahs]);

  // Load ALL 400+ world reciters immediately (backend API + direct CORS mp3quran.net v3 fallback for standalone APK + localStorage cache)
  useEffect(() => {
    if (worldReciters.length > 0 || worldLoading) return;
    setWorldLoading(true);
    const cacheKey = 'maalem_world_reciters_v3';
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached) as WorldReciterDto[];
        if (Array.isArray(parsed) && parsed.length > 50) {
          setWorldReciters(parsed);
        }
      }
    } catch {
      // ignore cache errors
    }
    const loadDirectMp3Quran = async (): Promise<WorldReciterDto[]> => {
      const resp = await fetch('https://www.mp3quran.net/api/v3/reciters?language=ar');
      if (!resp.ok) return [];
      const json = (await resp.json()) as {
        reciters?: Array<{
          id: number;
          name: string;
          moshaf?: Array<{ id: number; name: string; server: string; surah_total?: number }>;
        }>;
      };
      const flat: WorldReciterDto[] = [];
      for (const r of json.reciters || []) {
        for (const m of r.moshaf || []) {
          if (!m.server) continue;
          flat.push({
            id: `${r.id}_${m.id}`,
            name: r.name,
            moshafName: m.name,
            riwayahKey: m.name,
            serverUrl: m.server.replace(/\/?$/, '/'),
            surahTotal: m.surah_total || 114,
          });
        }
      }
      return flat;
    };
    (async () => {
      try {
        let list: WorldReciterDto[] = [];
        try {
          const r = await fetch('/api/quran/reciters');
          if (r.ok) {
            const data = (await r.json()) as { reciters?: WorldReciterDto[] };
            if (Array.isArray(data?.reciters) && data.reciters.length > 20) {
              list = data.reciters;
            }
          }
        } catch {
          // standalone APK has no local backend
        }
        if (list.length < 50) {
          list = await loadDirectMp3Quran();
        }
        if (list.length > 0) {
          setWorldReciters(list);
          try {
            localStorage.setItem(cacheKey, JSON.stringify(list));
          } catch {
            // ignore storage quota
          }
        }
      } catch {
        // ignore network failure
      } finally {
        setWorldLoading(false);
      }
    })();
  }, [worldReciters.length, worldLoading]);

  // Smoothly scroll the currently playing ayah into view inside the Mushaf as recitation advances
  useEffect(() => {
    if (audioState.status !== 'playing' || !audioState.surahNumber || !audioState.ayahNumber) return;
    const el = document.querySelector(`[data-ayah-key="${audioState.surahNumber}:${audioState.ayahNumber}"]`);
    if (el instanceof HTMLElement) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [audioState.status, audioState.surahNumber, audioState.ayahNumber]);

  // Load Tafsir for library tab (supports spa5k array schema + alquran.cloud fallback)
  const loadFullTafsir = useCallback(async (surahNum: number, tafsirId: string) => {
    const def = WURSHA_TAFSIR_LIST.find((t) => t.id === tafsirId) || WURSHA_TAFSIR_LIST[0];
    const cacheKey = `${def.slug}:${surahNum}`;
    const cached = tafsirCache.get(cacheKey);
    if (cached && Object.keys(cached).length > 0) {
      setTafsirFullMap(cached);
      return;
    }
    setTafsirFullLoading(true);
    try {
      const map = await fetchTafsirSurahMap(def, surahNum);
      if (Object.keys(map).length > 0) tafsirCache.set(cacheKey, map);
      setTafsirFullMap(map);
    } catch {
      setTafsirFullMap({});
    } finally {
      setTafsirFullLoading(false);
    }
  }, []);

  useEffect(() => {
    if (suiteTab === 'tafsir') {
      void loadFullTafsir(tafsirSurah, selectedTafsirId);
    }
  }, [suiteTab, tafsirSurah, selectedTafsirId, loadFullTafsir]);

  // Load Ayah inspector tafsir + word-by-word breakdown
  useEffect(() => {
    if (!selectedAyah) return;
    setAyahTafsirLoading(true);
    setAyahTafsirText('');
    setWordMeanings([]);
    const existingNote = notes.find(
      (n) => n.surahNumber === selectedAyah.surahNumber && n.ayahNumber === selectedAyah.numberInSurah
    );
    setNoteDraft(existingNote?.text || '');

    const def = WURSHA_TAFSIR_LIST.find((t) => t.id === selectedTafsirId) || WURSHA_TAFSIR_LIST[0];
    const tKey = `${def.slug}:${selectedAyah.surahNumber}`;
    const cached = tafsirCache.get(tKey);
    if (cached && cached[selectedAyah.numberInSurah]) {
      setAyahTafsirText(cached[selectedAyah.numberInSurah]);
      setAyahTafsirLoading(false);
    } else {
      fetchTafsirSurahMap(def, selectedAyah.surahNumber)
        .then((map) => {
          if (Object.keys(map).length > 0) tafsirCache.set(tKey, map);
          setAyahTafsirText(map[selectedAyah.numberInSurah] || 'لا يتوفر تفسير لهذه الآية حالياً.');
        })
        .catch(() => setAyahTafsirText('تعذر تحميل التفسير حالياً.'))
        .finally(() => setAyahTafsirLoading(false));
    }

    // Word-by-word lookup from Quran.com v4
    fetch(
      `https://api.quran.com/api/v4/verses/by_key/${selectedAyah.surahNumber}:${selectedAyah.numberInSurah}?language=ar&words=true&word_fields=text_uthmani`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          data: {
            verse?: {
              words?: { text_uthmani?: string; char_type_name?: string; translation?: { text?: string } }[];
            };
          } | null
        ) => {
          const words = (data?.verse?.words || [])
            .filter((w) => w.char_type_name === 'word' && w.text_uthmani)
            .map((w) => ({
              text: w.text_uthmani || '',
              translation: w.translation?.text || '',
            }));
          setWordMeanings(words);
        }
      )
      .catch(() => undefined);

    // Fetch selected global translation for this ayah
    setAyahTranslationText('');
    const trKey = `${selectedTranslationId}:${selectedAyah.surahNumber}`;
    const cachedTrans = translationCache.get(trKey);
    if (cachedTrans?.[selectedAyah.numberInSurah]) {
      setAyahTranslationText(cachedTrans[selectedAyah.numberInSurah]);
    } else {
      fetch(`https://api.alquran.cloud/v1/ayah/${selectedAyah.surahNumber}:${selectedAyah.numberInSurah}/${selectedTranslationId}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { data?: { text?: string } } | null) => {
          const txt = data?.data?.text;
          if (txt) {
            setAyahTranslationText(txt);
            const prev = translationCache.get(trKey) || {};
            translationCache.set(trKey, { ...prev, [selectedAyah.numberInSurah]: txt });
          }
        })
        .catch(() => undefined);
    }
  }, [selectedAyah, selectedTafsirId, selectedTranslationId, notes]);

  // Load full Surah translation when Tafsir Library is switched to 'translation' mode
  useEffect(() => {
    if (suiteTab !== 'tafsir' || tafsirLibMode !== 'translation') return;
    const tKey = `${selectedTranslationId}:${tafsirSurah}`;
    const cached = translationCache.get(tKey);
    if (cached && Object.keys(cached).length > 0) {
      setTranslationFullMap(cached);
      return;
    }
    setTranslationFullLoading(true);
    fetch(`https://api.alquran.cloud/v1/surah/${tafsirSurah}/${selectedTranslationId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { data?: { ayahs?: { numberInSurah: number; text: string }[] } } | null) => {
        const list = data?.data?.ayahs || [];
        const map: Record<number, string> = {};
        for (const a of list) map[a.numberInSurah] = a.text;
        translationCache.set(tKey, map);
        setTranslationFullMap(map);
      })
      .catch(() => setTranslationFullMap({}))
      .finally(() => setTranslationFullLoading(false));
  }, [suiteTab, tafsirLibMode, selectedTranslationId, tafsirSurah]);

  // Load Hifz Surah ayahs
  useEffect(() => {
    if (suiteTab !== 'hifz') return;
    setHifzLoading(true);
    setRevealedAyahs({});
    fetch(`https://api.alquran.cloud/v1/surah/${hifzSurah}/quran-uthmani`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { data?: { ayahs?: { numberInSurah: number; text: string; juz: number; page: number }[] } } | null) => {
        const list: QuranAyahItem[] =
          data?.data?.ayahs?.map((a) => ({
            ...a,
            tafsir: '',
            translationFr: '',
            translationEn: '',
          })) ||
          FALLBACK_SURAH_DATA[hifzSurah] ||
          [];
        setHifzAyahs(list);
        setHifzFrom(1);
        setHifzTo(Math.min(7, list.length || 1));
      })
      .catch(() => {
        const list = FALLBACK_SURAH_DATA[hifzSurah] || [];
        setHifzAyahs(list);
      })
      .finally(() => setHifzLoading(false));
  }, [suiteTab, hifzSurah]);

  const goToPage = useCallback(
    (nextPage: number, logWird = false) => {
      const clamped = Math.max(1, Math.min(604, nextPage));
      if (clamped !== page && logWird) onLogPageToWird();
      setPage(clamped);
    },
    [page, onLogPageToWird]
  );

  const selectEdition = (ed: MushafEditionDef) => {
    setEditionId(ed.id);
    setRenderMode('text');
    setImageError(false);
    setSuiteTab('mushaf');
    showToast(`تم التحويل إلى ${ed.titleAr}`);
  };

  const toggleBookmarkPage = () => {
    const existing = bookmarks.find((b) => b.page === page && !b.ayahNumber);
    if (existing) {
      setBookmarks((prev) => prev.filter((b) => b.id !== existing.id));
      showToast('تمت إزالة العلامة المرجعية');
    } else {
      setBookmarks((prev) => [
        {
          id: `bm-${Date.now()}`,
          page,
          surahNumber: currentSurahMeta.number,
          surahNameAr: currentSurahMeta.nameAr,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      showToast(`تم حفظ علامة مرجعية في الصفحة ${formatDigits(page)}`);
    }
  };

  const isCurrentPageBookmarked = bookmarks.some((b) => b.page === page && !b.ayahNumber);

  const saveAyahNote = () => {
    if (!selectedAyah) return;
    const trimmed = noteDraft.trim();
    if (!trimmed) {
      setNotes((prev) =>
        prev.filter((n) => !(n.surahNumber === selectedAyah.surahNumber && n.ayahNumber === selectedAyah.numberInSurah))
      );
      showToast('تم حذف الملاحظة');
      return;
    }
    setNotes((prev) => {
      const rest = prev.filter(
        (n) => !(n.surahNumber === selectedAyah.surahNumber && n.ayahNumber === selectedAyah.numberInSurah)
      );
      return [
        {
          id: `note-${Date.now()}`,
          surahNumber: selectedAyah.surahNumber,
          ayahNumber: selectedAyah.numberInSurah,
          surahNameAr: selectedAyah.surahNameAr,
          text: trimmed,
          page: selectedAyah.page,
          createdAt: new Date().toISOString(),
        },
        ...rest,
      ];
    });
    showToast('تم حفظ ملاحظتك في دفتر القرآن');
  };

  const downloadAyahCard = (ayah: PageAyah) => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1080;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
      grad.addColorStop(0, '#0F3D2E');
      grad.addColorStop(1, '#195E46');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1080, 1080);

      // Gold border
      ctx.strokeStyle = '#D9B166';
      ctx.lineWidth = 8;
      ctx.strokeRect(48, 48, 984, 984);
      ctx.lineWidth = 2;
      ctx.strokeRect(68, 68, 944, 944);

      ctx.fillStyle = '#EBD39D';
      ctx.font = 'bold 34px Amiri, serif';
      ctx.textAlign = 'center';
      ctx.direction = 'rtl';
      ctx.fillText(`﴿ ${ayah.surahNameAr} · الآية ${formatDigits(ayah.numberInSurah)} ﴾`, 540, 165);

      // Wrap verse text
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 48px Amiri, serif';
      const words = ayah.text.replace(/\[\S+\]/g, '').split(' ');
      const lines: string[] = [];
      let cur = '';
      for (const w of words) {
        const test = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(test).width > 820) {
          lines.push(cur);
          cur = w;
        } else {
          cur = test;
        }
      }
      if (cur) lines.push(cur);
      const startY = Math.max(290, 520 - (lines.length * 76) / 2);
      lines.slice(0, 8).forEach((ln, idx) => {
        ctx.fillText(ln, 540, startY + idx * 76);
      });

      if (ayahTafsirText) {
        ctx.fillStyle = '#D5E9E0';
        ctx.font = '26px Cairo, sans-serif';
        ctx.fillText(ayahTafsirText.slice(0, 110) + (ayahTafsirText.length > 110 ? '...' : ''), 540, 895);
      }

      ctx.fillStyle = '#D9B166';
      ctx.font = 'bold 26px Cairo, sans-serif';
      ctx.fillText('المصحف الشريف · تطبيق أذكار المسلم', 540, 975);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `ayah-${ayah.surahNumber}-${ayah.numberInSurah}.png`;
      a.click();
      showToast('تم تحميل بطاقة الآية بنجاح');
    } catch {
      showToast('تعذر إنشاء الصورة على هذا الجهاز');
    }
  };

  const runQuranSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchLoading(true);
    setSearchDone(false);
    try {
      const resp = await fetch(`https://api.alquran.cloud/v1/search/${encodeURIComponent(q)}/all/quran-simple-clean`);
      if (!resp.ok) throw new Error('SEARCH_ERR');
      const data = (await resp.json()) as {
        data?: {
          matches?: {
            numberInSurah: number;
            text: string;
            surah: { number: number; name: string };
          }[];
        };
      };
      const matches = (data.data?.matches || []).slice(0, 60).map((m) => ({
        surahNumber: m.surah.number,
        surahNameAr: m.surah.name,
        numberInSurah: m.numberInSurah,
        text: m.text,
        page: getSurahStartPage(m.surah.number),
      }));
      setSearchResults(matches);
    } catch {
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
      setSearchDone(true);
    }
  };

  const playSurahStream = async (serverUrl: string, surahNum: number, label: string) => {
    const cleanBase = serverUrl.endsWith('/') ? serverUrl : `${serverUrl}/`;
    const url = `${cleanBase}${String(surahNum).padStart(3, '0')}.mp3`;
    if (playingSurahUrl === url && surahAudioRef.current && !surahAudioRef.current.paused) {
      surahAudioRef.current.pause();
      setPlayingSurahUrl(null);
      return;
    }
    stopQuranAudio();
    if (surahAudioRef.current) {
      surahAudioRef.current.pause();
      surahAudioRef.current = null;
    }
    setSurahPlayerError(null);
    const audio = new Audio(url);
    const vol = getEffectiveVolume('quranAdhkar');
    audio.volume = vol;
    audio.muted = vol <= 0.001;
    surahAudioRef.current = audio;
    setPlayingSurahUrl(url);
    setPlayingSurahLabel(label);
    audio.onended = () => setPlayingSurahUrl(null);
    audio.onerror = () => {
      setSurahPlayerError('تعذر تشغيل هذا التسجيل حالياً — جرّب قارئاً آخر');
      setPlayingSurahUrl(null);
    };
    try {
      await audio.play();
    } catch {
      setSurahPlayerError('اضغط تشغيل مرة أخرى لبدء التلاوة');
      setPlayingSurahUrl(null);
    }
  };

  const toggleHifzAudioLoop = async () => {
    if (hifzLoopActive) {
      hifzLoopRef.current = false;
      setHifzLoopActive(false);
      stopQuranAudio();
      return;
    }
    const rec = QURAN_RECITERS.find((r) => r.id === audioState.reciterId) || QURAN_RECITERS[0];
    const start = Math.max(1, Math.min(hifzFrom, hifzTo));
    const end = Math.max(start, hifzTo);
    setHifzLoopActive(true);
    hifzLoopRef.current = true;
    for (let rep = 0; rep < hifzRepeatCount; rep += 1) {
      if (!hifzLoopRef.current) break;
      await playQuranAyah({
        surahNumber: hifzSurah,
        ayahNumber: start,
        totalAyahsInSurah: end,
        reciterId: rec.id,
        everyAyahFolder: rec.everyAyahFolder,
        continuous: true,
        fallbackErrorMsg: 'تعذر تشغيل الصوت للتكرار',
      });
      if (!hifzLoopRef.current) break;
      await new Promise((r) => setTimeout(r, Math.max(1000, hifzPauseSec * 1000)));
    }
    hifzLoopRef.current = false;
    setHifzLoopActive(false);
  };

  const toggleSpeechRecitationTest = () => {
    if (isRecitingTest) {
      recognitionRef.current?.stop();
      setIsRecitingTest(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      showToast('التسميع الصوتي غير مدعوم في هذا المتصفح — يمكنك استخدام إخفاء الكلمات');
      return;
    }
    try {
      const recog = new SR();
      recog.lang = 'ar-SA';
      recog.continuous = true;
      recog.interimResults = true;
      setRecitedTranscript('');
      recog.onresult = (ev) => {
        const parts: string[] = [];
        for (let i = 0; i < ev.results.length; i += 1) {
          parts.push(ev.results[i][0].transcript);
        }
        setRecitedTranscript(parts.join(' '));
      };
      recog.onerror = () => setIsRecitingTest(false);
      recog.onend = () => setIsRecitingTest(false);
      recognitionRef.current = recog;
      recog.start();
      setIsRecitingTest(true);
    } catch {
      showToast('تعذر تشغيل الميكروفون لاختبار التسميع');
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    swipeRef.current = { x: t.clientX, y: t.clientY, active: true };
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!swipeRef.current.active) return;
    swipeRef.current.active = false;
    const t = e.changedTouches[0];
    const dx = t.clientX - swipeRef.current.x;
    const dy = t.clientY - swipeRef.current.y;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      // RTL reading: swipe right -> next page; swipe left -> previous page
      if (dx > 0) goToPage(page + (dualPage ? 2 : 1), true);
      else goToPage(page - (dualPage ? 2 : 1), false);
    }
  };

  const activeReciter = useMemo(
    () => QURAN_RECITERS.find((r) => r.id === audioState.reciterId) || QURAN_RECITERS[0],
    [audioState.reciterId]
  );

  const togglePlayCurrentPageSurah = useCallback(async () => {
    if (audioState.status === 'playing' && audioState.surahNumber === currentSurahMeta.number) {
      stopQuranAudio();
      return;
    }
    if (surahAudioRef.current) {
      surahAudioRef.current.pause();
      surahAudioRef.current = null;
      setPlayingSurahUrl(null);
    }
    const firstOnPage = pageAyahs.find((a) => a.surahNumber === currentSurahMeta.number)?.numberInSurah || 1;
    await playQuranAyah({
      surahNumber: currentSurahMeta.number,
      ayahNumber: firstOnPage,
      totalAyahsInSurah: currentSurahMeta.ayahsCount,
      reciterId: activeReciter.id,
      everyAyahFolder: activeReciter.everyAyahFolder,
      continuous: true,
      fallbackErrorMsg: 'تعذر تشغيل التلاوة — جرّب قارئاً آخر',
    });
  }, [audioState.status, audioState.surahNumber, currentSurahMeta, pageAyahs, activeReciter]);

  const groupedPageSurahs = useMemo(() => {
    const groups: { surahNumber: number; surahNameAr: string; ayahs: PageAyah[] }[] = [];
    for (const a of pageAyahs) {
      const last = groups[groups.length - 1];
      if (!last || last.surahNumber !== a.surahNumber) {
        groups.push({ surahNumber: a.surahNumber, surahNameAr: a.surahNameAr, ayahs: [a] });
      } else {
        last.ayahs.push(a);
      }
    }
    return groups;
  }, [pageAyahs]);

  const filteredSurahs = useMemo(() => {
    const q = normalizeArabicForCompare(indexFilter);
    if (!q) return SURAH_LIST;
    return SURAH_LIST.filter(
      (s) =>
        normalizeArabicForCompare(s.nameAr).includes(q) ||
        s.nameEn.toLowerCase().includes(indexFilter.toLowerCase()) ||
        String(s.number) === q
    );
  }, [indexFilter]);

  const filteredWorldReciters = useMemo(() => {
    return worldReciters
      .filter((r) => {
        if (riwayahFilter !== 'all') {
          const hay = `${r.moshafName} ${r.riwayahKey || ''}`.toLowerCase();
          if (riwayahFilter === 'warsh' && !hay.includes('ورش') && !hay.includes('warsh')) return false;
          if (riwayahFilter === 'qalun' && !hay.includes('قالون') && !hay.includes('qalun')) return false;
          if (riwayahFilter === 'hafs' && !hay.includes('حفص') && !hay.includes('hafs')) return false;
        }
        if (reciterSearch.trim()) {
          return r.name.includes(reciterSearch.trim()) || r.moshafName.includes(reciterSearch.trim());
        }
        return true;
      });
  }, [worldReciters, riwayahFilter, reciterSearch]);

  const renderPageCanvas = (pNum: number, isFS = false) => {
    const imgUrl = buildMadinaPageUrl(pNum);
    const useImg = renderMode === 'image' && !imageError && activeEdition.id === 'madina_hafs';
    const surahMetaForPage = SURAH_LIST.find((s) => s.number === getSurahNumberForPage(pNum)) || SURAH_LIST[0];
    const firstPageQuarter = pageAyahs[0]?.hizbQuarter;
    const hizbEdge = getHizbEdgeDetails(firstPageQuarter, pNum);
    const isBookmarked = bookmarks.some((b) => b.page === pNum);
    const isZoomed = zoom > 1.05;
    const widthClass = isZoomed
      ? 'max-w-none w-full'
      : isFS
        ? 'max-w-[920px]'
        : dimensionsConfig.widthMode === 'compact'
          ? 'max-w-[540px]'
          : dimensionsConfig.widthMode === 'wide'
            ? 'max-w-[900px]'
            : dimensionsConfig.widthMode === 'full'
              ? 'max-w-full'
              : 'max-w-[720px]';

    const effectiveShowTajweed = activeEdition.tajweed || symbolsConfig.showTajweedColors;
    const quarterInHizbNum = firstPageQuarter && firstPageQuarter >= 1 ? ((firstPageQuarter - 1) % 4) + 1 : 1;

    return (
      <div
        className={`mx-auto w-full ${isZoomed ? 'px-0' : 'px-3 sm:px-6'} ${widthClass}`}
        style={{ isolation: 'isolate', opacity: 1 }}
      >
        <MushafManuscriptPageFrame
          surahLabel={`${formatDigits(surahMetaForPage.number)} · ${surahMetaForPage.nameAr}`}
          juzHizbLabel={`الحزب ${formatDigits(hizbEdge.hizbNum)}`}
          rightEdgeBadge={hizbEdge.rightEdgeBadge}
          leftEdgeBadge={hizbEdge.leftEdgeBadge}
          pageNumberText={formatDigits(pNum)}
          isBookmarked={isBookmarked}
          onToggleBookmark={toggleBookmarkPage}
          onClickSurah={() => {
            setIndexTab('surahs');
            setIndexOpen(true);
          }}
          onClickJuz={() => {
            setIndexTab('juz');
            setIndexOpen(true);
          }}
          onClickPageNumber={() => {
            setPageJumpInput(String(pNum));
            setIndexTab('pages');
            setIndexOpen(true);
          }}
          onPrevPage={() => goToPage(page - (dualPage ? 2 : 1), false)}
          onNextPage={() => goToPage(page + (dualPage ? 2 : 1), true)}
          canPrev={page > 1}
          canNext={page < 604}
          isRtl={true}
          paperFinish={mushafThemeId}
          edgeStyle={mushafEdgeStyle}
          nightReading={activeMushafTheme.isDark}
          mushafBrightness={mushafBrightness}
          onBrightnessChange={setMushafBrightness}
          isFullscreen={isFS}
          frameConfig={{ ...frameConfig, cartoucheColor: frameConfig.cartoucheColor || mushafCartoucheColor }}
          symbolsConfig={symbolsConfig}
          dimensionsConfig={dimensionsConfig}
          onToggleFullscreenEdge={() => {
            setChromeVisible(true);
            setFullscreen((f) => !f);
          }}
        >
          <div
            className="flex flex-col justify-center"
            style={{ minHeight: `${dimensionsConfig.minHeightPx}px` }}
            onClick={() => isFS && setChromeVisible((v) => !v)}
          >
            {useImg ? (
              <div className="relative flex items-center justify-center w-full overflow-auto">
                {!imageLoaded && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 opacity-70">
                    <Loader2 className="w-7 h-7 animate-spin" />
                    <span className="text-xs font-bold">جارٍ تحميل صفحة المصحف {formatDigits(pNum)}...</span>
                  </div>
                )}
                <img
                  src={imgUrl}
                  alt={`صفحة المصحف ${formatDigits(pNum)}`}
                  onLoad={() => setImageLoaded(true)}
                  onError={() => {
                    setImageError(true);
                    setImageLoaded(false);
                  }}
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: 'top center',
                    filter: activeMushafTheme.isDark ? 'invert(0.92) hue-rotate(180deg) brightness(0.94)' : 'none',
                    opacity: imageLoaded ? 1 : 0,
                    transition: 'opacity 180ms ease, transform 180ms ease',
                  }}
                  className="w-full h-auto max-h-[82vh] object-contain mx-auto rounded-lg"
                  draggable={false}
                />
              </div>
            ) : pageLoading ? (
              <div className="flex flex-col items-center justify-center gap-3 py-20 opacity-75">
                <Loader2 className="w-7 h-7 animate-spin" />
                <span className="text-sm font-bold">
                  جارٍ تحميل الصفحة {formatDigits(pNum)} ({activeEdition.titleAr})...
                </span>
              </div>
            ) : pageError ? (
              <div className="text-center py-16 space-y-3">
                <p className="text-sm font-bold">{pageError}</p>
                <button
                  type="button"
                  onClick={() => void loadPageText(pNum, activeEdition)}
                  className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>إعادة المحاولة</span>
                </button>
              </div>
            ) : (
              <div
                dir="rtl"
                className="space-y-4"
                style={{
                  fontFamily: activeFontCss,
                  fontSize: `${Math.round((dimensionsConfig.fontSizePx || fontScalePx) * zoom)}px`,
                  lineHeight: activeEdition.shamarlyStyle ? Math.min(2.2, dimensionsConfig.lineHeightScale) : dimensionsConfig.lineHeightScale,
                  color: activeMushafTheme.textColor,
                }}
              >
                {/* Ornate Surah Banner is intentionally rendered ONLY when a new Surah begins (ayah === 1) */}

                {groupedPageSurahs.map((group) => {
                  const sMeta = SURAH_LIST.find((s) => s.number === group.surahNumber);
                  return (
                    <div key={`sg-${group.surahNumber}`} className="space-y-2.5">
                      {group.ayahs[0]?.numberInSurah === 1 && symbolsConfig.showSurahCartouche && (
                        <div className="space-y-2 text-center my-2">
                          <MushafSurahCartouche
                            title={`سورة ${group.surahNameAr.replace(/^سورة\s+/u, '')}`}
                            rightMeta={sMeta?.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}
                            leftMeta={`آياتها ${formatDigits(sMeta?.ayahsCount || group.ayahs.length)}`}
                            nightReading={activeMushafTheme.isDark}
                            cartoucheColor={frameConfig.cartoucheColor || mushafCartoucheColor}
                            customBgColor={frameConfig.surahBoxBgColor}
                            customBorderColor={frameConfig.surahBoxBorderColor}
                            customTextColor={frameConfig.surahBoxTextColor}
                            scalePct={frameConfig.surahBoxScalePct ?? 100}
                            onClick={() => {
                              setIndexTab('surahs');
                              setIndexOpen(true);
                            }}
                          />
                          {group.surahNumber !== 1 && group.surahNumber !== 9 && (
                            <div
                              className="text-center font-bold py-0.5"
                              style={{
                                fontSize: '0.96em',
                                color: activeMushafTheme.bismillahColor,
                              }}
                            >
                              بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                            </div>
                          )}
                        </div>
                      )}

                      <p className="text-justify" style={{ textAlignLast: 'center' }}>
                        {group.ayahs.map((a, idx) => {
                          const prevAyah = idx > 0 ? group.ayahs[idx - 1] : null;
                          const isNewQuarter =
                            prevAyah &&
                            a.hizbQuarter &&
                            prevAyah.hizbQuarter &&
                            a.hizbQuarter !== prevAyah.hizbQuarter;
                          const qInHizb = a.hizbQuarter ? ((a.hizbQuarter - 1) % 4) + 1 : 0;
                          const quarterShort =
                            qInHizb === 1
                              ? `الحزب ${formatDigits(Math.ceil((a.hizbQuarter || 1) / 4))}`
                              : qInHizb === 2
                                ? 'ربع'
                                : qInHizb === 3
                                  ? 'نصف'
                                  : '3/4';
                          const isPlaying =
                            audioState.status === 'playing' &&
                            audioState.surahNumber === a.surahNumber &&
                            audioState.ayahNumber === a.numberInSurah;
                          const displayTxt =
                            a.surahNumber !== 1 && a.numberInSurah === 1
                              ? a.text.replace(/^بِسْمِ.*?ٱلرَّحِيمِ\s*/u, '')
                              : a.text;

                          return (
                            <React.Fragment key={`${a.surahNumber}-${a.numberInSurah}`}>
                              {isNewQuarter && (
                                <span
                                  className="inline-flex items-center px-1.5 py-0.5 mx-1 rounded-full text-[10px] font-extrabold align-middle border"
                                  style={{
                                    fontFamily: 'ui-sans-serif, system-ui, sans-serif',
                                    backgroundColor: activeMushafTheme.isDark ? '#17333A' : '#E0F2F4',
                                    color: activeMushafTheme.isDark ? '#7DD3FC' : '#0E5E6F',
                                    borderColor: `${activeMushafTheme.frameGold}AA`,
                                  }}
                                >
                                  {quarterShort}
                                </span>
                              )}
                              <span
                                data-ayah-key={`${a.surahNumber}:${a.numberInSurah}`}
                                role="button"
                                tabIndex={0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedAyah(a);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    setSelectedAyah(a);
                                  }
                                }}
                                className={`rounded-lg px-0.5 transition-colors cursor-pointer ${
                                  isPlaying ? 'bg-amber-300/55 ring-2 ring-amber-500 shadow-xs' : 'hover:bg-emerald-500/12'
                                }`}
                              >
                                {effectiveShowTajweed || colorizeHarakat || !symbolsConfig.showWaqfMarks
                                  ? renderTajweedText(
                                      displayTxt,
                                      activeMushafTheme.isDark ? TAJWEED_COLORS_NIGHT : TAJWEED_COLORS_DAY,
                                      language,
                                      {
                                        showTajweed: effectiveShowTajweed,
                                        showWaqf: symbolsConfig.showWaqfMarks,
                                        colorizeHarakat,
                                      }
                                    )
                                  : displayTxt}
                                <AyahNumberRosette
                                  numeral={formatDigits(a.numberInSurah)}
                                  nightReading={activeMushafTheme.isDark}
                                  scale={symbolsConfig.rosetteScale}
                                  scalePct={frameConfig.symbolScalePct}
                                  accentColor={frameConfig.symbolAccentColor}
                                  bgColor={frameConfig.symbolBgColor}
                                />
                              </span>
                            </React.Fragment>
                          );
                        })}
                      </p>

                      {inlineTranslationId !== 'none' && (
                        <div
                          dir={inlineTranslationId.startsWith('ur.') ? 'rtl' : 'ltr'}
                          className="rounded-xl px-3 py-2 text-[12px] sm:text-[13px] leading-relaxed space-y-1 border"
                          style={{
                            fontFamily: inlineTranslationId.startsWith('ur.')
                              ? "'Noto Naskh Arabic', 'Amiri', serif"
                              : 'ui-sans-serif, system-ui, sans-serif',
                            backgroundColor: activeMushafTheme.isDark
                              ? 'rgba(255,255,255,0.04)'
                              : 'rgba(255,255,255,0.58)',
                            borderColor: `${activeMushafTheme.frameGold}55`,
                            color: activeMushafTheme.isDark ? '#D1DCE8' : '#3B3024',
                          }}
                        >
                          {pageTranslationLoading &&
                          !group.ayahs.some((a) => pageTranslationMap[`${a.surahNumber}:${a.numberInSurah}`]) ? (
                            <div className="flex items-center justify-center gap-1.5 opacity-70 text-[11px] font-semibold py-1">
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>جارٍ تحميل الترجمة...</span>
                            </div>
                          ) : (
                            group.ayahs.map((a) => {
                              const tr = pageTranslationMap[`${a.surahNumber}:${a.numberInSurah}`];
                              if (!tr) return null;
                              return (
                                <p key={`tr-${a.surahNumber}-${a.numberInSurah}`}>
                                  <span
                                    className="font-bold tabular-nums opacity-75 mx-1"
                                    style={{ color: activeMushafTheme.frameTurquoise }}
                                  >
                                    [{formatDigits(a.numberInSurah)}]
                                  </span>
                                  {tr}
                                </p>
                              );
                            })
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </MushafManuscriptPageFrame>
      </div>
    );
  };

  // True Fullscreen Portal (never hidden behind dedication plaque!)
  const fullscreenOverlay =
    fullscreen && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={fullscreenRef}
            dir="rtl"
            className="fixed inset-0 z-[9999] overflow-y-auto flex flex-col"
            style={{ backgroundColor: paperStyle.dark ? '#05080C' : paperStyle.frame, WebkitOverflowScrolling: 'touch' }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {chromeVisible && (
              <div
                className="sticky top-0 z-20 flex items-center justify-between gap-2 px-3 py-2.5 border-b backdrop-blur-md"
                style={{
                  backgroundColor: paperStyle.dark ? 'rgba(14,20,27,0.92)' : 'rgba(253,248,238,0.94)',
                  borderColor: paperStyle.border,
                  color: paperStyle.text,
                }}
              >
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFullscreen(false)}
                    className="min-h-[38px] px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border cursor-pointer"
                    style={{ borderColor: paperStyle.border, backgroundColor: paperStyle.bg }}
                  >
                    <Minimize2 className="w-4 h-4" />
                    <span>إغلاق</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIndexOpen(true)}
                    className="min-h-[38px] px-3 rounded-xl text-xs font-bold border cursor-pointer"
                    style={{ borderColor: paperStyle.border, backgroundColor: paperStyle.bg }}
                  >
                    الفهرس
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const isNight = activeMushafTheme.isDark;
                      setMushafThemeId(isNight ? 'parchment' : 'night');
                      setPaper(isNight ? 'ivory' : 'night');
                    }}
                    aria-label="الوضع الليلي"
                    className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center border cursor-pointer"
                    style={{ borderColor: paperStyle.border, backgroundColor: paperStyle.bg }}
                  >
                    {activeMushafTheme.isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.1).toFixed(2))))}
                    aria-label="تصغير"
                    className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center border cursor-pointer"
                    style={{ borderColor: paperStyle.border, backgroundColor: paperStyle.bg }}
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.1).toFixed(2))))}
                    aria-label="تكبير"
                    className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center border cursor-pointer"
                    style={{ borderColor: paperStyle.border, backgroundColor: paperStyle.bg }}
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex-1 p-2 sm:p-4 flex items-start justify-center">
              {dualPage && page < 604 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 w-full max-w-[1440px]">
                  {renderPageCanvas(page, true)}
                  {renderPageCanvas(page + 1, true)}
                </div>
              ) : (
                renderPageCanvas(page, true)
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'} className="w-full max-w-full min-w-0 overflow-x-clip space-y-4">
      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[10000] px-4 py-2 rounded-full bg-emerald-900 text-white text-xs font-bold shadow-xl border border-amber-400/50">
          {toastMsg}
        </div>
      )}

      {/* Compact Mushaf-First Top Header Bar */}
      <header
        className="rounded-2xl px-3 py-2.5 shadow-sm flex flex-wrap items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          {onGoHome && (
            <button
              type="button"
              onClick={onGoHome}
              aria-label="الرئيسية"
              className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center border cursor-pointer shrink-0 hover:brightness-95 transition"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
            >
              <Home className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setIndexTab('surahs');
              setIndexOpen(true);
            }}
            className="min-h-[36px] px-3 rounded-xl flex items-center gap-2 cursor-pointer border transition hover:brightness-95 min-w-0"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--accent-primary)',
            }}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="font-bold text-sm truncate font-arabic-serif">
              {currentSurahMeta.nameAr}
            </span>
            <span className="text-[11px] font-bold tabular-nums opacity-85 hidden sm:inline whitespace-nowrap">
              · ص {formatDigits(page)}/604 · ج {formatDigits(currentJuz)} · ح {formatDigits(hizbApprox)}
            </span>
          </button>
          <span
            className="hidden md:inline-flex items-center px-2 py-1 rounded-lg text-[11px] font-bold tabular-nums"
            style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
          >
            الورد: {formatDigits(quranPagesToday)}/{formatDigits(quranGoalPages)}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => {
              const isNight = activeMushafTheme.isDark;
              setMushafThemeId(isNight ? 'parchment' : 'night');
              setPaper(isNight ? 'ivory' : 'night');
            }}
            aria-label={activeMushafTheme.isDark ? 'الوضع النهاري' : 'الوضع الليلي'}
            title={activeMushafTheme.isDark ? 'الوضع النهاري' : 'الوضع الليلي'}
            className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center border cursor-pointer"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
          >
            {activeMushafTheme.isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={toggleBookmarkPage}
            aria-label="علامة مرجعية"
            className="min-h-[36px] px-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 border cursor-pointer"
            style={{
              borderColor: isCurrentPageBookmarked ? 'var(--accent-gold)' : 'var(--border-subtle)',
              backgroundColor: isCurrentPageBookmarked ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
              color: isCurrentPageBookmarked ? 'var(--accent-primary)' : 'var(--text-primary)',
            }}
          >
            {isCurrentPageBookmarked ? (
              <BookmarkCheck className="w-4 h-4 text-amber-600" />
            ) : (
              <Bookmark className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">{isCurrentPageBookmarked ? 'محفوظة' : 'علامة'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (suiteTab !== 'mushaf') setSuiteTab('mushaf');
              setControlsExpanded((v) => !v);
            }}
            className="min-h-[36px] px-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 border cursor-pointer"
            style={{
              borderColor: controlsExpanded && suiteTab === 'mushaf' ? 'var(--accent-primary)' : 'var(--border-subtle)',
              backgroundColor: controlsExpanded && suiteTab === 'mushaf' ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
              color: controlsExpanded && suiteTab === 'mushaf' ? 'var(--accent-primary)' : 'var(--text-primary)',
            }}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>التحكم</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setChromeVisible(true);
              setFullscreen(true);
            }}
            className="min-h-[36px] px-3 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>ملء الشاشة</span>
          </button>
        </div>
      </header>

      {/* Slim Neutral Module Switcher Strip */}
      <nav
        aria-label="أقسام المصحف"
        className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
      >
        {(
          [
            { id: 'mushaf', label: 'المصحف', icon: BookOpen },
            { id: 'tafsir', label: 'التفسير والترجمات', icon: BookOpenCheck },
            { id: 'audio', label: 'القراء (400+)', icon: Headphones },
            { id: 'radio', label: 'الإذاعة والتلفاز', icon: Radio },
            { id: 'khatmas', label: `الختمات (${formatDigits(khatmas.length)})`, icon: Layers },
            { id: 'hifz', label: 'الحفظ والتسميع', icon: GraduationCap },
            { id: 'search', label: 'البحث', icon: Search },
            { id: 'apps', label: 'المزيد', icon: LayoutGrid },
          ] as { id: SuiteTab; label: string; icon: React.ComponentType<{ className?: string }> }[]
        ).map((item) => {
          const Icon = item.icon;
          const active = suiteTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSuiteTab(item.id)}
              className="min-h-[34px] px-3 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer shrink-0 border"
              style={{
                backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
              }}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* TAB 1: MUSHAF READER (Mushaf-First Full-Control Experience) */}
      {suiteTab === 'mushaf' && (
        <div className="space-y-3">
          {/* Quick Riwayah / Edition Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            {MUSHAF_EDITIONS.map((ed) => {
              const active = ed.id === editionId;
              return (
                <button
                  key={ed.id}
                  type="button"
                  onClick={() => selectEdition(ed)}
                  className="min-h-[31px] px-2.5 rounded-full text-[11.5px] font-bold cursor-pointer border transition shrink-0"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                    color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  }}
                >
                  {ed.titleAr}
                </button>
              );
            })}
          </div>

          {/* Mobile Quick Reading Toolbar */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-2 rounded-2xl border"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <button
              type="button"
              onClick={() => {
                setIndexTab('juz');
                setIndexOpen(true);
              }}
              className="min-h-[34px] px-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer border"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <span>{currentSurahMeta.nameAr}</span>
              <span style={{ color: 'var(--text-muted)' }}>·</span>
              <span className="tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                ج{formatDigits(currentJuz)} / ص{formatDigits(page)}
              </span>
            </button>

            <div className="flex items-center gap-1.5 flex-wrap">
              <div
                className="inline-flex items-center rounded-xl border overflow-hidden"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <button
                  type="button"
                  onClick={() =>
                    setDimensionsConfig((prev) => ({
                      ...prev,
                      fontSizePx: Math.max(16, prev.fontSizePx - 2),
                    }))
                  }
                  aria-label="تصغير الخط"
                  className="min-w-[34px] min-h-[32px] px-2 text-xs font-black cursor-pointer hover:opacity-80"
                  style={{ color: 'var(--text-primary)' }}
                >
                  A-
                </button>
                <span
                  className="px-1.5 text-[11px] font-bold tabular-nums border-x"
                  style={{
                    color: 'var(--text-secondary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  {formatDigits(dimensionsConfig.fontSizePx)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setDimensionsConfig((prev) => ({
                      ...prev,
                      fontSizePx: Math.min(44, prev.fontSizePx + 2),
                    }))
                  }
                  aria-label="تكبير الخط"
                  className="min-w-[34px] min-h-[32px] px-2 text-xs font-black cursor-pointer hover:opacity-80"
                  style={{ color: 'var(--text-primary)' }}
                >
                  A+
                </button>
              </div>

              <button
                type="button"
                onClick={toggleBookmarkPage}
                className="min-h-[34px] px-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                style={{
                  backgroundColor: isCurrentPageBookmarked ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                  borderColor: isCurrentPageBookmarked ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  color: isCurrentPageBookmarked ? 'var(--accent-primary)' : 'var(--text-primary)',
                }}
              >
                {isCurrentPageBookmarked ? (
                  <BookmarkCheck className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Bookmark className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{isCurrentPageBookmarked ? 'محفوظة' : 'حفظ'}</span>
              </button>

              <button
                type="button"
                onClick={() => setControlsExpanded((prev) => !prev)}
                className="min-h-[34px] px-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                style={{
                  backgroundColor: controlsExpanded ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  borderColor: controlsExpanded ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  color: controlsExpanded ? 'var(--accent-contrast)' : 'var(--text-primary)',
                }}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                <span>{controlsExpanded ? 'إخفاء' : 'الأدوات'}</span>
              </button>
            </div>
          </div>

          {/* Direct Inline Control Studio Bar (Themes · Borders · Display/Fonts/Translation · Audio/Reciter) */}
          {controlsExpanded && (
            <section
              className="rounded-2xl p-2.5 sm:p-3 space-y-2.5 shadow-sm"
              style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
            >
              {/* Inline Control Category Tabs + Full Studio Modal Shortcut */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1 flex-wrap">
                  {(
                    [
                      { id: 'themes', label: `الثيمات (${formatDigits(MUSHAF_PAPER_THEMES.length)})`, icon: Palette },
                      { id: 'borders', label: `الحواف (${formatDigits(MUSHAF_EDGE_STYLES.length)})`, icon: Layers },
                      { id: 'display', label: 'العرض والخط والترجمة', icon: Type },
                      { id: 'audio', label: 'المقرئ والصوت', icon: Headphones },
                    ] as const
                  ).map((ct) => {
                    const Icon = ct.icon;
                    const active = inlineControlTab === ct.id;
                    return (
                      <button
                        key={ct.id}
                        type="button"
                        onClick={() => setInlineControlTab(ct.id)}
                        className="min-h-[32px] px-2.5 rounded-xl text-[11.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer border transition"
                        style={{
                          backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                          color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                          borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                        }}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{ct.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setStyleOpen(true)}
                  className="min-h-[32px] px-2.5 rounded-xl text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer border"
                  style={{
                    borderColor: 'var(--accent-gold)',
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>استوديو الكل</span>
                </button>
              </div>

              {/* 1. ALL 33 THEMES SWATCH STRIP */}
              {inlineControlTab === 'themes' && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {MUSHAF_PAPER_THEMES.map((thm) => {
                    const active = mushafThemeId === thm.id;
                    return (
                      <button
                        key={thm.id}
                        type="button"
                        onClick={() => {
                          setMushafThemeId(thm.id);
                          setPaper(thm.isDark ? 'night' : 'ivory');
                        }}
                        className="shrink-0 flex flex-col items-center gap-1 p-1.5 rounded-xl border transition cursor-pointer min-w-[68px]"
                        style={{
                          borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                          backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                          boxShadow: active ? '0 0 0 1px var(--accent-primary)' : undefined,
                        }}
                      >
                        <span
                          className="w-11 h-7 rounded-lg border-2 flex items-center justify-center text-[10px] font-bold"
                          style={{
                            backgroundColor: thm.paperBg,
                            borderColor: thm.frameGold,
                            color: thm.textColor,
                            boxShadow: `inset 0 0 0 2px ${thm.frameOuterBg}`,
                          }}
                        >
                          بِسْمِ
                        </span>
                        <span
                          className="text-[10px] font-bold whitespace-nowrap max-w-[74px] truncate"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {thm.name.ar}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* 2. ALL 24 BORDERS + CARTOUCHE + FRAME TOGGLES */}
              {inlineControlTab === 'borders' && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                    {MUSHAF_EDGE_STYLES.map((es) => {
                      const active = mushafEdgeStyle === es.id;
                      return (
                        <button
                          key={es.id}
                          type="button"
                          onClick={() => setMushafEdgeStyle(es.id)}
                          className="shrink-0 min-h-[32px] px-2.5 rounded-xl text-[11px] font-bold border transition cursor-pointer inline-flex items-center gap-1.5"
                          style={{
                            backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                            color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                            borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                          }}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                            style={{ backgroundColor: es.previewColor }}
                          />
                          <span>{es.name.ar}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {MUSHAF_CARTOUCHE_COLORS.map((cc) => {
                      const active = (frameConfig.cartoucheColor || mushafCartoucheColor) === cc.id;
                      return (
                        <button
                          key={cc.id}
                          type="button"
                          onClick={() => {
                            setMushafCartoucheColor(cc.id);
                            setFrameConfig((prev) => ({ ...prev, cartoucheColor: cc.id }));
                          }}
                          className="min-h-[28px] px-2 rounded-lg text-[10.5px] font-bold border inline-flex items-center gap-1 cursor-pointer"
                          style={{
                            borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                            backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-black/15"
                            style={{ backgroundColor: cc.border || '#C8A052' }}
                          />
                          <span>{cc.name.ar}</span>
                        </button>
                      );
                    })}
                    {(
                      [
                        {
                          label: 'الإطار الخارجي',
                          active: frameConfig.showOuterFrame,
                          toggle: () => setFrameConfig((p) => ({ ...p, showOuterFrame: !p.showOuterFrame })),
                        },
                        {
                          label: 'الإطار الداخلي',
                          active: frameConfig.showInnerBorder,
                          toggle: () => setFrameConfig((p) => ({ ...p, showInnerBorder: !p.showInnerBorder })),
                        },
                        {
                          label: 'الزخارف',
                          active: frameConfig.showCornerOrnaments,
                          toggle: () => setFrameConfig((p) => ({ ...p, showCornerOrnaments: !p.showCornerOrnaments })),
                        },
                        {
                          label: 'شريط السورة',
                          active: symbolsConfig.showSurahCartouche,
                          toggle: () => setSymbolsConfig((p) => ({ ...p, showSurahCartouche: !p.showSurahCartouche })),
                        },
                        {
                          label: 'رأس الحزب',
                          active: symbolsConfig.showHizbHeader,
                          toggle: () => setSymbolsConfig((p) => ({ ...p, showHizbHeader: !p.showHizbHeader })),
                        },
                        {
                          label: 'رقم الصفحة',
                          active: symbolsConfig.showPageFooter,
                          toggle: () => setSymbolsConfig((p) => ({ ...p, showPageFooter: !p.showPageFooter })),
                        },
                      ]
                    ).map((tg) => (
                      <button
                        key={tg.label}
                        type="button"
                        onClick={tg.toggle}
                        className="min-h-[28px] px-2 rounded-lg text-[10.5px] font-bold border cursor-pointer"
                        style={{
                          backgroundColor: tg.active ? 'var(--accent-soft)' : 'transparent',
                          color: tg.active ? 'var(--accent-primary)' : 'var(--text-muted)',
                          borderColor: tg.active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                        }}
                      >
                        {tg.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. DISPLAY, WIDTH, FONTS, BRIGHTNESS, TAJWEED & INLINE TRANSLATION */}
              {inlineControlTab === 'display' && (
                <div className="flex flex-wrap items-center gap-2">
                  {/* Font Family */}
                  <select
                    aria-label="نوع الخط"
                    value={mushafFontFamily}
                    onChange={(e) => onChangeMushafFontFamily?.(e.target.value as ArabicFontFamily)}
                    className="min-h-[34px] px-2.5 rounded-xl text-xs font-bold border cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {ARABIC_FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label[language] || f.label.ar}
                      </option>
                    ))}
                  </select>

                  {/* Inline Translation Selector */}
                  <select
                    aria-label="الترجمة أسفل الآيات"
                    value={inlineTranslationId}
                    onChange={(e) => setInlineTranslationId(e.target.value)}
                    className="min-h-[34px] px-2.5 rounded-xl text-xs font-bold border cursor-pointer"
                    style={{
                      backgroundColor: inlineTranslationId !== 'none' ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      borderColor: inlineTranslationId !== 'none' ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <option value="none">بدون ترجمة مباشرة</option>
                    {WURSHA_TRANSLATION_LIST.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        ترجمة: {tr.labelAr}
                      </option>
                    ))}
                  </select>

                  {/* Font Size */}
                  <div
                    className="inline-flex items-center rounded-xl border overflow-hidden"
                    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface-alt)' }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setDimensionsConfig((p) => ({ ...p, fontSizePx: Math.max(16, p.fontSizePx - 1) }))
                      }
                      className="min-h-[32px] px-2.5 text-xs font-bold cursor-pointer hover:bg-black/5"
                    >
                      A−
                    </button>
                    <span className="px-1.5 text-[11px] font-bold tabular-nums">
                      {formatDigits(dimensionsConfig.fontSizePx)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDimensionsConfig((p) => ({ ...p, fontSizePx: Math.min(44, p.fontSizePx + 1) }))
                      }
                      className="min-h-[32px] px-2.5 text-xs font-bold cursor-pointer hover:bg-black/5"
                    >
                      A+
                    </button>
                  </div>

                  {/* Width Mode */}
                  <div className="inline-flex items-center gap-1">
                    {(
                      [
                        { id: 'compact', label: 'مدمج' },
                        { id: 'standard', label: 'قياسي' },
                        { id: 'wide', label: 'عريض' },
                        { id: 'full', label: 'كامل' },
                      ] as const
                    ).map((wm) => {
                      const active = dimensionsConfig.widthMode === wm.id;
                      return (
                        <button
                          key={wm.id}
                          type="button"
                          onClick={() => setDimensionsConfig((p) => ({ ...p, widthMode: wm.id }))}
                          className="min-h-[32px] px-2 rounded-lg text-[11px] font-bold border cursor-pointer"
                          style={{
                            backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                            color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                            borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                          }}
                        >
                          {wm.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Tajweed & Waqf Toggles */}
                  <button
                    type="button"
                    onClick={() => setSymbolsConfig((p) => ({ ...p, showTajweedColors: !p.showTajweedColors }))}
                    className="min-h-[32px] px-2.5 rounded-xl text-[11px] font-bold border cursor-pointer"
                    style={{
                      backgroundColor: symbolsConfig.showTajweedColors ? 'var(--accent-soft)' : 'transparent',
                      color: symbolsConfig.showTajweedColors ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      borderColor: symbolsConfig.showTajweedColors ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    }}
                  >
                    التجويد الملون
                  </button>
                  <button
                    type="button"
                    onClick={() => setColorizeHarakat((v) => !v)}
                    className="min-h-[32px] px-2.5 rounded-xl text-[11px] font-bold border cursor-pointer"
                    style={{
                      backgroundColor: colorizeHarakat ? 'rgba(200,40,56,0.14)' : 'transparent',
                      color: colorizeHarakat ? '#B91C1C' : 'var(--text-secondary)',
                      borderColor: colorizeHarakat ? '#C82838' : 'var(--border-subtle)',
                    }}
                  >
                    تلوين الحركات والمدود
                  </button>
                  <button
                    type="button"
                    onClick={() => setSymbolsConfig((p) => ({ ...p, showWaqfMarks: !p.showWaqfMarks }))}
                    className="min-h-[32px] px-2.5 rounded-xl text-[11px] font-bold border cursor-pointer"
                    style={{
                      backgroundColor: symbolsConfig.showWaqfMarks ? 'var(--accent-soft)' : 'transparent',
                      color: symbolsConfig.showWaqfMarks ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      borderColor: symbolsConfig.showWaqfMarks ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    }}
                  >
                    الوقف
                  </button>

                  {/* Brightness */}
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-1 rounded-xl border" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface-alt)' }}>
                    <Sun className="w-3.5 h-3.5" />
                    <input
                      type="range"
                      min={45}
                      max={130}
                      value={mushafBrightness}
                      onChange={(e) => setMushafBrightness(Number(e.target.value))}
                      className="w-20 accent-emerald-700 cursor-pointer"
                    />
                    <span className="tabular-nums">{formatDigits(mushafBrightness)}%</span>
                  </label>

                  {/* Dual Page & Scanned Image */}
                  <button
                    type="button"
                    onClick={() => setDualPage((d) => !d)}
                    className="hidden lg:inline-flex min-h-[32px] px-2.5 rounded-xl text-[11px] font-bold items-center gap-1 border cursor-pointer"
                    style={{
                      borderColor: dualPage ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      backgroundColor: dualPage ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                      color: dualPage ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    }}
                  >
                    <Columns2 className="w-3.5 h-3.5" />
                    <span>صفحتان</span>
                  </button>
                  {activeEdition.id === 'madina_hafs' && (
                    <button
                      type="button"
                      onClick={() => setRenderMode((m) => (m === 'image' ? 'text' : 'image'))}
                      className="min-h-[32px] px-2.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 border cursor-pointer"
                      style={{
                        borderColor: renderMode === 'image' ? 'var(--accent-primary)' : 'var(--border-subtle)',
                        backgroundColor: renderMode === 'image' ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>{renderMode === 'image' ? 'المصحف المزخرف' : 'صفحة مصورة'}</span>
                    </button>
                  )}

                  {/* Zoom */}
                  <div className="inline-flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.1).toFixed(2))))}
                      aria-label="تصغير"
                      className="min-h-[32px] min-w-[32px] rounded-xl flex items-center justify-center border cursor-pointer"
                      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[11px] font-bold tabular-nums px-1" style={{ color: 'var(--text-secondary)' }}>
                      {formatDigits(Math.round(zoom * 100))}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.1).toFixed(2))))}
                      aria-label="تكبير"
                      className="min-h-[32px] min-w-[32px] rounded-xl flex items-center justify-center border cursor-pointer"
                      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* 4. DIRECT INLINE RECITER & AUDIO BAR */}
              {inlineControlTab === 'audio' && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void togglePlayCurrentPageSurah()}
                    className="min-h-[34px] px-3.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                  >
                    {audioState.status === 'playing' && audioState.surahNumber === currentSurahMeta.number ? (
                      <>
                        <Square className="w-3.5 h-3.5" />
                        <span>إيقاف</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>تلاوة {currentSurahMeta.nameAr}</span>
                      </>
                    )}
                  </button>

                  <select
                    aria-label="اختيار المقرئ بجميع الروايات"
                    value={activeReciter.id}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val.startsWith('world:')) {
                        const worldObj = worldReciters.find((w) => `world:${w.id}` === val);
                        if (worldObj) {
                          const surahPad = String(currentSurahMeta.number).padStart(3, '0');
                          const url = `${worldObj.serverUrl.replace(/\/?$/, '/')}${surahPad}.mp3`;
                          setPlayingSurahUrl(url);
                          if (surahAudioRef.current) surahAudioRef.current.pause();
                          const au = new Audio(url);
                          surahAudioRef.current = au;
                          au.play().catch(() => undefined);
                          showToast(`تشغيل سورة ${currentSurahMeta.nameAr} — ${worldObj.name} (${worldObj.moshafName})`);
                        }
                        return;
                      }
                      const next = QURAN_RECITERS.find((r) => r.id === val);
                      if (next) setQuranAudioReciter(next.id);
                    }}
                    className="min-h-[34px] px-2.5 rounded-xl text-xs font-bold border max-w-[230px] cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <optgroup label="القراء المعتمدون (آية بآية مع التحديد)">
                      {QURAN_RECITERS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name.ar} ({r.riwayah === 'warsh' ? 'ورش' : r.riwayah === 'qalun' ? 'قالون' : 'حفص'})
                        </option>
                      ))}
                    </optgroup>
                    {worldReciters.length > 0 && (
                      <optgroup label={`مكتبة القراء العالمية (${formatDigits(worldReciters.length)} تلاوة ورواية)`}>
                        {worldReciters.map((w) => (
                          <option key={`world:${w.id}`} value={`world:${w.id}`}>
                            {w.name} — {w.moshafName}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                  <button
                    type="button"
                    onClick={() => setSuiteTab('audio')}
                    className="min-h-[34px] px-2.5 rounded-xl text-[11px] font-bold border cursor-pointer shrink-0"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary)',
                    }}
                  >
                    {worldReciters.length > 0
                      ? `كل القراء (${formatDigits(worldReciters.length)})`
                      : 'تصفح القراء'}
                  </button>

                  <select
                    aria-label="سرعة التلاوة"
                    value={audioState.playbackRate}
                    onChange={(e) => setQuranPlaybackRate(Number(e.target.value))}
                    className="min-h-[34px] px-2 rounded-xl text-xs font-bold border cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {[0.75, 1, 1.25, 1.5].map((spd) => (
                      <option key={spd} value={spd}>
                        {formatDigits(spd)}x
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="مؤقت النوم"
                    value={sleepTimerMin}
                    onChange={(e) => setSleepTimerMin(Number(e.target.value))}
                    className="min-h-[34px] px-2 rounded-xl text-xs font-bold border cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <option value={0}>مؤقت النوم: إيقاف</option>
                    <option value={15}>15 دقيقة</option>
                    <option value={30}>30 دقيقة</option>
                    <option value={60}>60 دقيقة</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => setSuiteTab('audio')}
                    className="min-h-[34px] px-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 border cursor-pointer"
                    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface-alt)', color: 'var(--accent-primary)' }}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>جميع القراء (400+)</span>
                  </button>

                  {volumeLevel <= 0.001 && (
                    <button
                      type="button"
                      onClick={() => updateAudioVolumeSettings({ isMuted: false, masterVolume: 90, quranAdhkarVolume: 90 })}
                      className="min-h-[32px] px-2.5 rounded-xl text-[11px] font-bold bg-amber-500 text-amber-950 cursor-pointer"
                    >
                      الصوت مكتوم — تشغيل الصوت
                    </button>
                  )}

                  {audioState.status === 'loading' && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold opacity-80">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>جارٍ التحميل...</span>
                    </span>
                  )}

                  {audioState.status === 'playing' && audioState.ayahNumber && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold bg-emerald-600/15 text-emerald-700">
                      <span>الآية {formatDigits(audioState.ayahNumber)}</span>
                    </span>
                  )}

                  {audioState.status === 'error' && (
                    <div className="w-full flex flex-wrap items-center gap-2 rounded-xl px-3 py-2 bg-rose-500/10 border border-rose-500/30 text-xs font-bold text-rose-700">
                      <span>{audioState.errorMsg || 'تعذر تشغيل هذا القارئ حالياً'}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setQuranAudioReciter('alafasy');
                          const alafasy = QURAN_RECITERS.find((r) => r.id === 'alafasy') || QURAN_RECITERS[0];
                          void playQuranAyah({
                            surahNumber: currentSurahMeta.number,
                            ayahNumber: 1,
                            totalAyahsInSurah: currentSurahMeta.ayahsCount,
                            reciterId: alafasy.id,
                            everyAyahFolder: alafasy.everyAyahFolder,
                            continuous: true,
                            fallbackErrorMsg: 'تعذر الاتصال بخادم التلاوة',
                          });
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-[11px] cursor-pointer"
                      >
                        التشغيل بصوت العفاسي
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Page View with Swipe Navigation */}
          <div onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
            {dualPage && page < 604 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {renderPageCanvas(page)}
                {renderPageCanvas(page + 1)}
              </div>
            ) : (
              renderPageCanvas(page)
            )}
          </div>

          {/* Subtle Tajweed Color Legend when Tajweed is Active */}
          {(activeEdition.tajweed || symbolsConfig.showTajweedColors) && renderMode !== 'image' && (
            <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-bold">
              {(
                [
                  { label: 'مد', color: activeMushafTheme.isDark ? TAJWEED_COLORS_NIGHT.madd : TAJWEED_COLORS_DAY.madd },
                  { label: 'غنة', color: activeMushafTheme.isDark ? TAJWEED_COLORS_NIGHT.ghunnah : TAJWEED_COLORS_DAY.ghunnah },
                  { label: 'إقلاب', color: activeMushafTheme.isDark ? TAJWEED_COLORS_NIGHT.iqlab : TAJWEED_COLORS_DAY.iqlab },
                  { label: 'وقف', color: activeMushafTheme.isDark ? TAJWEED_COLORS_NIGHT.waqf : TAJWEED_COLORS_DAY.waqf },
                ]
              ).map((item) => (
                <span key={item.label} className="inline-flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span>{item.label}</span>
                </span>
              ))}
            </div>
          )}

          <p className="text-center text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
            {activeEdition.id === 'madina_hafs' && renderMode === 'image' && !imageError
              ? 'اسحب يميناً أو يساراً لتقليب الصفحات · اضغط "المصحف المزخرف" للنقر على أي آية والتفسير والترجمة'
              : 'اضغط على أي آية لعرض التفسير والترجمة ومعاني الكلمات والاستماع والتدوين ومشاركة البطاقة'}
          </p>
        </div>
      )}

      {/* TAB 2: MULTIPLE KHATMAS (Wursha Signature Feature) */}
      {suiteTab === 'khatmas' && (
        <div className="space-y-4">
          <SmartKhatma2027Card
            currentPage={page}
            sampleAyahText={selectedAyah?.text || 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ'}
            sampleAyahRef={
              selectedAyah
                ? `سورة ${currentSurahMeta.nameAr} · الآية ${formatDigits(selectedAyah.numberInSurah)}`
                : `سورة ${currentSurahMeta.nameAr} · الصفحة ${formatDigits(page)}`
            }
          />
          <div
            className="rounded-3xl p-4 sm:p-5 space-y-4"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          >
            <h3 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              إدارة الختمات المتعددة
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {khatmas.map((k) => {
                const ed = MUSHAF_EDITIONS.find((e) => e.id === k.editionId) || MUSHAF_EDITIONS[0];
                const pct = Math.min(100, Math.round((k.page / 604) * 100));
                const isAct = k.id === activeKhatmaId;
                return (
                  <div
                    key={k.id}
                    className="rounded-2xl p-4 space-y-2.5 border"
                    style={{
                      backgroundColor: isAct ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      borderColor: isAct ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                          {k.name}
                        </div>
                        <div className="text-xs opacity-75">
                          {ed.titleAr} · صفحة {formatDigits(k.page)} / 604 · ورد يومي: {formatDigits(k.dailyGoal)} صفحات
                        </div>
                      </div>
                      {khatmas.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setKhatmas((prev) => prev.filter((x) => x.id !== k.id))}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                          aria-label="حذف الختمة"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="h-2 rounded-full overflow-hidden bg-black/10">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold tabular-nums">{formatDigits(pct)}% مكتمل</span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveKhatmaId(k.id);
                          setEditionId(k.editionId);
                          setRenderMode('text');
                          setPage(k.page);
                          setSuiteTab('mushaf');
                        }}
                        className="min-h-[34px] px-3 rounded-xl bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        متابعة القراءة
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t space-y-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                إنشاء ختمة جديدة
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  value={newKhatmaName}
                  onChange={(e) => setNewKhatmaName(e.target.value)}
                  placeholder="اسم الختمة (مثل: ختمة رمضان)"
                  className="px-3 py-2 rounded-xl border text-xs bg-transparent"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
                <select
                  value={newKhatmaEdition}
                  onChange={(e) => setNewKhatmaEdition(e.target.value)}
                  className="px-3 py-2 rounded-xl border text-xs"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                >
                  {MUSHAF_EDITIONS.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.titleAr}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={newKhatmaGoal}
                    onChange={(e) => setNewKhatmaGoal(Math.max(1, Number(e.target.value) || 4))}
                    className="w-20 px-2.5 py-2 rounded-xl border text-xs bg-transparent text-center"
                    style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const id = `kh-${Date.now()}`;
                      const name = newKhatmaName.trim() || `ختمة جديدة ${formatDigits(khatmas.length + 1)}`;
                      setKhatmas((prev) => [
                        ...prev,
                        {
                          id,
                          name,
                          editionId: newKhatmaEdition,
                          page: 1,
                          dailyGoal: newKhatmaGoal,
                          reciterId: activeReciter.id,
                          createdAt: new Date().toISOString(),
                          updatedAt: new Date().toISOString(),
                        },
                      ]);
                      setNewKhatmaName('');
                      showToast(`تم إنشاء "${name}"`);
                    }}
                    className="flex-1 px-3 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>إضافة</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Saved Notes Notebook */}
          <div
            className="rounded-3xl p-4 sm:p-5 space-y-3"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          >
            <div className="flex items-center gap-2 font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
              <NotebookPen className="w-4 h-4 text-emerald-700" />
              <span>دفتر الملاحظات والتدبر ({formatDigits(notes.length)})</span>
            </div>
            {notes.length === 0 ? (
              <p className="text-xs opacity-70">اضغط على أي آية داخل المصحف لإضافة ملاحظاتك وتدبرك الشخصي.</p>
            ) : (
              <div className="space-y-2">
                {notes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-2xl p-3 flex items-start justify-between gap-2 border"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setPage(n.page);
                        setSuiteTab('mushaf');
                      }}
                      className="text-start flex-1 cursor-pointer"
                    >
                      <div className="text-xs font-bold text-emerald-700">
                        {n.surahNameAr} · الآية {formatDigits(n.ayahNumber)} · صفحة {formatDigits(n.page)}
                      </div>
                      <p className="text-xs mt-1 leading-relaxed">{n.text}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotes((prev) => prev.filter((x) => x.id !== n.id))}
                      className="p-1 text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: TAFSIR & GLOBAL TRANSLATIONS LIBRARY */}
      {suiteTab === 'tafsir' && (
        <div
          className="rounded-3xl p-4 sm:p-5 space-y-4"
          style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center p-1 rounded-2xl border gap-1" style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}>
              <button
                type="button"
                onClick={() => setTafsirLibMode('tafsir')}
                className="min-h-[34px] px-3 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                style={{
                  backgroundColor: tafsirLibMode === 'tafsir' ? 'var(--accent-primary)' : 'transparent',
                  color: tafsirLibMode === 'tafsir' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                }}
              >
                <BookOpenCheck className="w-3.5 h-3.5" />
                <span>التفاسير (8)</span>
              </button>
              <button
                type="button"
                onClick={() => setTafsirLibMode('translation')}
                className="min-h-[34px] px-3 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                style={{
                  backgroundColor: tafsirLibMode === 'translation' ? 'var(--accent-primary)' : 'transparent',
                  color: tafsirLibMode === 'translation' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                }}
              >
                <Languages className="w-3.5 h-3.5" />
                <span>ترجمات المعاني (7)</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {tafsirLibMode === 'tafsir' ? (
                <select
                  value={selectedTafsirId}
                  onChange={(e) => setSelectedTafsirId(e.target.value)}
                  className="min-h-[40px] px-3 rounded-xl border text-xs sm:text-sm font-bold"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                >
                  {WURSHA_TAFSIR_LIST.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nameAr} — {t.authorAr}
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  value={selectedTranslationId}
                  onChange={(e) => setSelectedTranslationId(e.target.value)}
                  className="min-h-[40px] px-3 rounded-xl border text-xs sm:text-sm font-bold"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                >
                  {WURSHA_TRANSLATION_LIST.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.labelAr}
                    </option>
                  ))}
                </select>
              )}
              <select
                value={tafsirSurah}
                onChange={(e) => setTafsirSurah(Number(e.target.value))}
                className="min-h-[40px] px-3 rounded-xl border text-xs sm:text-sm font-bold"
                style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                {SURAH_LIST.map((s) => (
                  <option key={s.number} value={s.number}>
                    {formatDigits(s.number)}. {s.nameAr}
                  </option>
                ))}
              </select>
              {tafsirSurah !== currentSurahMeta.number && (
                <button
                  type="button"
                  onClick={() => setTafsirSurah(currentSurahMeta.number)}
                  className="min-h-[40px] px-3 rounded-xl text-xs font-bold border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  {currentSurahMeta.nameAr}
                </button>
              )}
            </div>
          </div>

          {tafsirLibMode === 'tafsir' ? (
            tafsirFullLoading ? (
              <div className="flex items-center justify-center py-12 gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-sm font-bold">جارٍ تحميل التفسير...</span>
              </div>
            ) : Object.keys(tafsirFullMap).length === 0 ? (
              <p className="text-sm opacity-75 text-center py-10">تعذر جلب التفسير الآن — تحقق من الاتصال.</p>
            ) : (
              <div className="space-y-2.5">
                {Object.entries(tafsirFullMap)
                  .sort((a, b) => Number(a[0]) - Number(b[0]))
                  .map(([ayahNum, txt]) => (
                    <div
                      key={ayahNum}
                      className="rounded-2xl p-3.5 border space-y-1.5"
                      style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
                    >
                      <div className="text-xs font-extrabold text-emerald-700">
                        الآية {formatDigits(Number(ayahNum))}
                      </div>
                      <p className="font-arabic-serif text-base leading-loose">{txt}</p>
                    </div>
                  ))}
              </div>
            )
          ) : translationFullLoading ? (
            <div className="flex items-center justify-center py-12 gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm font-bold">جارٍ تحميل الترجمة...</span>
            </div>
          ) : Object.keys(translationFullMap).length === 0 ? (
            <p className="text-sm opacity-75 text-center py-10">تعذر جلب الترجمة الآن — تحقق من الاتصال.</p>
          ) : (
            <div className="space-y-2.5">
              {Object.entries(translationFullMap)
                .sort((a, b) => Number(a[0]) - Number(b[0]))
                .map(([ayahNum, txt]) => (
                  <div
                    key={ayahNum}
                    className="rounded-2xl p-3.5 border space-y-1.5"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="text-xs font-extrabold text-sky-700">
                      الآية {formatDigits(Number(ayahNum))}
                    </div>
                    <p
                      dir={selectedTranslationId.startsWith('ur.') ? 'rtl' : 'ltr'}
                      className="text-sm leading-relaxed"
                    >
                      {txt}
                    </p>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4B: WURSHA LIVE QURAN RADIO & HARAMAIN TV */}
      {suiteTab === 'radio' && (
        <WurshaLiveMediaPanel
          initialMode={liveMediaInitialMode}
          onBeforePlay={() => {
            stopQuranAudio();
            if (surahAudioRef.current) {
              surahAudioRef.current.pause();
              surahAudioRef.current = null;
            }
            setPlayingSurahUrl(null);
          }}
        />
      )}

      {/* TAB 4: AUDIO RECITATIONS & WORLD RECITERS */}
      {suiteTab === 'audio' && (
        <div
          className="rounded-3xl p-4 sm:p-5 space-y-4"
          style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
        >
          {/* Verse-by-Verse Active Controls */}
          <div
            className="rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 border"
            style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="space-y-1">
              <div className="text-xs font-bold opacity-75">القارئ للتلاوة آية بآية</div>
              <select
                value={audioState.reciterId}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val.startsWith('world:')) {
                    const worldObj = worldReciters.find((w) => `world:${w.id}` === val);
                    if (worldObj) {
                      const surahPad = String(currentSurahMeta.number).padStart(3, '0');
                      const url = `${worldObj.serverUrl.replace(/\/?$/, '/')}${surahPad}.mp3`;
                      setPlayingSurahUrl(url);
                      if (surahAudioRef.current) surahAudioRef.current.pause();
                      const au = new Audio(url);
                      surahAudioRef.current = au;
                      au.play().catch(() => undefined);
                      showToast(`تشغيل سورة ${currentSurahMeta.nameAr} — ${worldObj.name}`);
                    }
                    return;
                  }
                  setQuranAudioReciter(val);
                }}
                className="min-h-[38px] px-3 rounded-xl border text-xs font-bold max-w-[280px]"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                <optgroup label="القراء المعتمدون (آية بآية)">
                  {QURAN_RECITERS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name.ar} ({r.riwayah === 'warsh' ? 'ورش' : r.riwayah === 'qalun' ? 'قالون' : 'حفص'})
                    </option>
                  ))}
                </optgroup>
                {worldReciters.length > 0 && (
                  <optgroup label={`مكتبة القراء العالمية (${formatDigits(worldReciters.length)} تلاوة)`}>
                    {worldReciters.map((w) => (
                      <option key={`world:${w.id}`} value={`world:${w.id}`}>
                        {w.name} — {w.moshafName}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const first = currentSurahMeta;
                  if (audioState.status === 'playing') stopQuranAudio();
                  else {
                    void playQuranAyah({
                      surahNumber: first.number,
                      ayahNumber: 1,
                      totalAyahsInSurah: first.ayahsCount,
                      reciterId: activeReciter.id,
                      everyAyahFolder: activeReciter.everyAyahFolder,
                      continuous: true,
                      fallbackErrorMsg: 'تعذر تشغيل التلاوة',
                    });
                  }
                }}
                className="min-h-[38px] px-4 rounded-xl bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {audioState.status === 'playing' ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{audioState.status === 'playing' ? 'إيقاف' : `تشغيل ${currentSurahMeta.nameAr}`}</span>
              </button>
              <select
                value={audioState.playbackRate}
                onChange={(e) => setQuranPlaybackRate(Number(e.target.value))}
                className="min-h-[38px] px-2.5 rounded-xl border text-xs font-bold"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                {[0.75, 1, 1.25, 1.5].map((r) => (
                  <option key={r} value={r}>
                    {r}x
                  </option>
                ))}
              </select>
              <div className="inline-flex items-center gap-1 px-2.5 min-h-[38px] rounded-xl border text-xs font-bold" style={{ borderColor: 'var(--border-subtle)' }}>
                <Timer className="w-3.5 h-3.5" />
                <select
                  value={sleepTimerMin}
                  onChange={(e) => setSleepTimerMin(Number(e.target.value))}
                  className="bg-transparent outline-none"
                >
                  <option value={0}>بدون مؤقت</option>
                  <option value={15}>15 د</option>
                  <option value={30}>30 د</option>
                  <option value={60}>60 د</option>
                </select>
              </div>
            </div>
          </div>

          {playingSurahUrl && (
            <div className="rounded-2xl p-3 bg-emerald-900 text-white flex items-center justify-between gap-2 text-xs font-bold">
              <span className="truncate">جارٍ تشغيل: {playingSurahLabel}</span>
              <button
                type="button"
                onClick={() => {
                  surahAudioRef.current?.pause();
                  setPlayingSurahUrl(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-white/20 cursor-pointer"
              >
                إيقاف
              </button>
            </div>
          )}
          {surahPlayerError && <p className="text-xs text-rose-600 font-bold">{surahPlayerError}</p>}

          {/* Original Organized 400+ World Reciters App with Alphabet, 10 Riwayat & Favorites */}
          <QuranRecitersAppView language={language} />
        </div>
      )}

      {/* TAB 5: HIFZ & OFFLINE SPEECH RECITATION TEST */}
      {suiteTab === 'hifz' && (
        <div
          className="rounded-3xl p-4 sm:p-5 space-y-4"
          style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={hifzSurah}
              onChange={(e) => setHifzSurah(Number(e.target.value))}
              className="min-h-[38px] px-3 rounded-xl border text-xs font-bold"
              style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            >
              {SURAH_LIST.map((s) => (
                <option key={s.number} value={s.number}>
                  {formatDigits(s.number)}. {s.nameAr}
                </option>
              ))}
            </select>
            <label className="text-xs font-bold inline-flex items-center gap-1">
              <span>من:</span>
              <input
                type="number"
                min={1}
                max={hifzAyahs.length || 1}
                value={hifzFrom}
                onChange={(e) => setHifzFrom(Math.max(1, Number(e.target.value) || 1))}
                className="w-14 px-2 py-1.5 rounded-lg border text-center bg-transparent"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
            </label>
            <label className="text-xs font-bold inline-flex items-center gap-1">
              <span>إلى:</span>
              <input
                type="number"
                min={hifzFrom}
                max={hifzAyahs.length || 1}
                value={hifzTo}
                onChange={(e) => setHifzTo(Math.max(hifzFrom, Number(e.target.value) || hifzFrom))}
                className="w-14 px-2 py-1.5 rounded-lg border text-center bg-transparent"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
            </label>
            <label className="text-xs font-bold inline-flex items-center gap-1">
              <span>تكرار:</span>
              <select
                value={hifzRepeatCount}
                onChange={(e) => setHifzRepeatCount(Number(e.target.value))}
                className="px-2 py-1.5 rounded-lg border bg-transparent"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                {[1, 2, 3, 5, 7, 10, 20].map((c) => (
                  <option key={c} value={c}>
                    {formatDigits(c)}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold inline-flex items-center gap-1">
              <span>فاصل:</span>
              <select
                value={hifzPauseSec}
                onChange={(e) => setHifzPauseSec(Number(e.target.value))}
                className="px-2 py-1.5 rounded-lg border bg-transparent"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                {[1, 2, 3, 5, 8].map((s) => (
                  <option key={s} value={s}>
                    {formatDigits(s)} ث
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void toggleHifzAudioLoop()}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                hifzLoopActive ? 'bg-rose-600 text-white' : 'bg-emerald-700 text-white'
              }`}
            >
              {hifzLoopActive ? <Pause className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
              <span>{hifzLoopActive ? 'إيقاف التكرار' : 'تشغيل التكرار للترديد'}</span>
            </button>

            <button
              type="button"
              onClick={toggleSpeechRecitationTest}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                isRecitingTest ? 'bg-rose-600 text-white animate-pulse' : 'bg-sky-700 text-white'
              }`}
            >
              {isRecitingTest ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{isRecitingTest ? 'إيقاف اختبار التسميع' : 'اختبار التسميع الصوتي'}</span>
            </button>

            {(['none', 'partial', 'full'] as const).map((hm) => (
              <button
                key={hm}
                type="button"
                onClick={() => setHifzHideMode(hm)}
                className="min-h-[40px] px-3 rounded-xl text-xs font-bold border inline-flex items-center gap-1 cursor-pointer"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: hifzHideMode === hm ? 'var(--accent-soft)' : 'transparent',
                  color: hifzHideMode === hm ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
              >
                {hm === 'none' ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{hm === 'none' ? 'إظهار الكل' : hm === 'partial' ? 'إخفاء جزئي' : 'إخفاء كامل'}</span>
              </button>
            ))}
          </div>

          {recitedTranscript && (
            <div className="rounded-2xl p-3 bg-sky-500/10 border border-sky-500/30 text-xs">
              <div className="font-bold text-sky-700 mb-1">ما سُمع من تلاوتك (محلياً على جهازك):</div>
              <p className="font-arabic-serif text-base leading-relaxed">{recitedTranscript}</p>
            </div>
          )}

          {hifzLoading ? (
            <div className="flex items-center justify-center py-10 gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-xs font-bold">جارٍ تحميل الآيات...</span>
            </div>
          ) : (
            <div className="space-y-2.5">
              {hifzAyahs
                .filter((a) => a.numberInSurah >= hifzFrom && a.numberInSurah <= hifzTo)
                .map((a) => {
                  const revealed = revealedAyahs[a.numberInSurah] || hifzHideMode === 'none';
                  const spokenNorm = normalizeArabicForCompare(recitedTranscript);
                  const words = a.text.split(' ');
                  return (
                    <div
                      key={a.numberInSurah}
                      onClick={() =>
                        setRevealedAyahs((prev) => ({ ...prev, [a.numberInSurah]: !prev[a.numberInSurah] }))
                      }
                      className="rounded-2xl p-4 border cursor-pointer space-y-1.5"
                      style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-emerald-700">
                        <span>الآية {formatDigits(a.numberInSurah)}</span>
                        <span className="opacity-70">{revealed ? 'اضغط للإخفاء' : 'اضغط للكشف'}</span>
                      </div>
                      <p dir="rtl" className="font-arabic-serif text-xl sm:text-2xl leading-[2.2]">
                        {words.map((w, wi) => {
                          const wNorm = normalizeArabicForCompare(w);
                          const matched = spokenNorm.length > 0 && wNorm.length > 1 && spokenNorm.includes(wNorm);
                          const hidden =
                            !revealed && (hifzHideMode === 'full' || (hifzHideMode === 'partial' && wi >= 2));
                          return (
                            <span
                              key={wi}
                              className={`inline-block mx-1 rounded px-1 ${
                                hidden
                                  ? 'bg-slate-400/35 text-transparent select-none'
                                  : matched
                                    ? 'bg-emerald-500/25 text-emerald-900'
                                    : ''
                              }`}
                            >
                              {w}
                            </span>
                          );
                        })}
                      </p>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: ADVANCED QURAN SEARCH */}
      {suiteTab === 'search' && (
        <div
          className="rounded-3xl p-4 sm:p-5 space-y-4"
          style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
        >
          <form onSubmit={runQuranSearch} className="flex flex-wrap gap-2">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن كلمة أو آية (مثال: الصبر، الرحمة، الكرسي)..."
              className="flex-1 min-w-[200px] min-h-[42px] px-4 rounded-xl border text-sm bg-transparent"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            <button
              type="submit"
              disabled={searchLoading}
              className="min-h-[42px] px-5 rounded-xl bg-emerald-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {searchLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>بحث</span>
            </button>
          </form>

          {searchDone && (
            <div className="space-y-2.5">
              <div className="text-xs font-bold opacity-75">
                عدد النتائج: {formatDigits(searchResults.length)}
              </div>
              {searchResults.map((m, idx) => (
                <button
                  key={`${m.surahNumber}-${m.numberInSurah}-${idx}`}
                  type="button"
                  onClick={() => {
                    setPage(m.page);
                    setRenderMode('text');
                    setSuiteTab('mushaf');
                  }}
                  className="w-full text-start rounded-2xl p-3.5 border hover:border-emerald-500/60 transition cursor-pointer space-y-1"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
                >
                  <div className="text-xs font-bold text-emerald-700">
                    {m.surahNameAr} · الآية {formatDigits(m.numberInSurah)} · صفحة {formatDigits(m.page)}
                  </div>
                  <p className="font-arabic-serif text-base leading-loose">{m.text}</p>
                </button>
              ))}
              {searchResults.length === 0 && (
                <p className="text-sm text-center py-6 opacity-70">لم يتم العثور على آيات مطابقة.</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 7: ALL WURSHA ECOSYSTEM APPS */}
      {suiteTab === 'apps' && (
        <div className="space-y-4">
          <div className="text-xs font-bold opacity-75 px-1">
            جميع روايات المصحف الشريف والتطبيقات القرآنية المدمجة في مكان واحد:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {MUSHAF_EDITIONS.map((ed) => (
              <button
                key={ed.id}
                type="button"
                onClick={() => {
                  selectEdition(ed);
                  setRenderMode('text');
                }}
                className="rounded-2xl p-4 text-start border hover:border-emerald-600/60 transition space-y-2 cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-emerald-700/12 text-emerald-800 flex items-center justify-center">
                    <BookOpen className="w-5 h-5" />
                  </span>
                  {ed.id === editionId && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-700 text-white">
                      مفعّل
                    </span>
                  )}
                </div>
                <div className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                  {ed.titleAr}
                </div>
                <div className="text-xs opacity-75">{ed.subtitleAr}</div>
              </button>
            ))}
            {[
              {
                title: 'إذاعة القرآن المباشرة (+100 إذاعة)',
                desc: 'بث حي على مدار الساعة لكبار القراء بروايتي حفص وورش',
                action: () => {
                  setLiveMediaInitialMode('radio');
                  setSuiteTab('radio');
                },
                icon: Radio,
              },
              {
                title: 'تلفزيون القرآن والسنة (الحرمين)',
                desc: 'بث مرئي مباشر من مكة المكرمة والمدينة المنورة',
                action: () => {
                  setLiveMediaInitialMode('tv');
                  setSuiteTab('radio');
                },
                icon: Tv,
              },
              {
                title: 'مكتبة التفاسير الثمانية',
                desc: 'الميسر وابن كثير والسعدي والقرطبي والطبري والتحرير والتنوير',
                action: () => {
                  setTafsirLibMode('tafsir');
                  setSuiteTab('tafsir');
                },
                icon: BookOpenCheck,
              },
              {
                title: 'ترجمات معاني القرآن العالمية',
                desc: 'الفرنسية والإنجليزية والإسبانية والتركية والإندونيسية والأردية والروسية',
                action: () => {
                  setTafsirLibMode('translation');
                  setSuiteTab('tafsir');
                },
                icon: Languages,
              },
              {
                title: 'إدارة الختمات المتعددة والتدبر',
                desc: 'عدة ختمات مستقلة بعلاماتها ووردها اليومي ودفتر ملاحظات',
                action: () => setSuiteTab('khatmas'),
                icon: Layers,
              },
              {
                title: 'مختبر الحفظ والتسميع الصوتي',
                desc: 'تكرار آيات وإخفاء كلمات واختبار تسميع محلي بالميكروفون',
                action: () => setSuiteTab('hifz'),
                icon: GraduationCap,
              },
              {
                title: 'مكتبة القراء العالميين (+200 قارئ)',
                desc: 'تلاوات كاملة وآية بآية مع فلترة الروايات ومؤقت نوم',
                action: () => setSuiteTab('audio'),
                icon: Headphones,
              },
              {
                title: 'البحث القرآني الشامل',
                desc: 'بحث فوري بالتشكيل أو بدونه عبر كامل المصحف الشريف',
                action: () => setSuiteTab('search'),
                icon: Search,
              },
              {
                title: 'ثيمات وإطارات المصحف (33 ثيماً)',
                desc: '24 إطاراً مزخرفاً و8 ألوان لسور المصحف والتحكم بالسطوع',
                action: () => setStyleOpen(true),
                icon: Sparkles,
              },
            ].map((appCard) => {
              const Icon = appCard.icon;
              return (
                <button
                  key={appCard.title}
                  type="button"
                  onClick={appCard.action}
                  className="rounded-2xl p-4 text-start border hover:border-amber-500/60 transition space-y-2 cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                >
                  <span className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-700 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                    {appCard.title}
                  </div>
                  <div className="text-xs opacity-75">{appCard.desc}</div>
                </button>
              );
            })}
            {onOpenAdhkar && (
              <button
                type="button"
                onClick={onOpenAdhkar}
                className="rounded-2xl p-4 text-start border hover:border-emerald-600/60 transition space-y-2 cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <span className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-700 flex items-center justify-center">
                  <Home className="w-5 h-5" />
                </span>
                <div className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                  أذكار اليوم والليلة
                </div>
                <div className="text-xs opacity-75">الانتقال إلى قسم الأذكار الصباحية والمسائية واليومية</div>
              </button>
            )}
            {onOpenTasbeeh && (
              <button
                type="button"
                onClick={onOpenTasbeeh}
                className="rounded-2xl p-4 text-start border hover:border-emerald-600/60 transition space-y-2 cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <span className="w-10 h-10 rounded-xl bg-teal-500/15 text-teal-700 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </span>
                <div className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                  السبحة باليد والإلكترونية
                </div>
                <div className="text-xs opacity-75">الانتقال إلى السبحة اللمسية بخرزة واحدة تلو الأخرى</div>
              </button>
            )}
            {onOpenUpbringing && (
              <button
                type="button"
                onClick={onOpenUpbringing}
                className="rounded-2xl p-4 text-start border hover:border-emerald-600/60 transition space-y-2 cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <span className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-700 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5" />
                </span>
                <div className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                  تحفيظ الأطفال والتربية القرآنية
                </div>
                <div className="text-xs opacity-75">ركن تعليم القرآن والآداب للناشئة</div>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Index Modal (Surahs / Juz / Bookmarks) */}
      {indexOpen &&
        createPortal(
          <div role="dialog" aria-modal="true" className="fixed inset-0 z-[10000] flex items-center justify-center p-3">
            <div className="fixed inset-0 bg-black/60" onClick={() => setIndexOpen(false)} />
            <div
              dir="rtl"
              className="relative z-10 w-full max-w-lg max-h-[85dvh] rounded-3xl flex flex-col overflow-hidden shadow-2xl"
              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            >
              <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex gap-1.5">
                  {(['surahs', 'juz', 'pages', 'bookmarks'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setIndexTab(t)}
                      className="px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold cursor-pointer whitespace-nowrap"
                      style={{
                        backgroundColor: indexTab === t ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                        color: indexTab === t ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      }}
                    >
                      {t === 'surahs' ? 'السور (114)' : t === 'juz' ? 'الأجزاء (30)' : t === 'pages' ? 'الصفحة (604)' : `العلامات (${formatDigits(bookmarks.length)})`}
                    </button>
                  ))}
                </div>
                <button type="button" onClick={() => setIndexOpen(false)} className="p-1.5 rounded-xl cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {indexTab === 'surahs' && (
                <div className="px-4 pt-3">
                  <input
                    value={indexFilter}
                    onChange={(e) => setIndexFilter(e.target.value)}
                    placeholder="ابحث عن سورة أو رقمها..."
                    className="w-full px-3 py-2 rounded-xl border text-xs bg-transparent"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  />
                </div>
              )}
              <div className="p-4 overflow-y-auto space-y-1.5 flex-1">
                {indexTab === 'surahs' &&
                  filteredSurahs.map((s) => (
                    <button
                      key={s.number}
                      type="button"
                      onClick={() => {
                        goToPage(getSurahStartPage(s.number));
                        setIndexOpen(false);
                        setSuiteTab('mushaf');
                      }}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-emerald-500/10 cursor-pointer text-xs sm:text-sm"
                    >
                      <span className="font-bold">
                        {formatDigits(s.number)}. {s.nameAr}
                      </span>
                      <span className="opacity-70 text-xs tabular-nums">
                        {formatDigits(s.ayahsCount)} آية · ص {formatDigits(getSurahStartPage(s.number))}
                      </span>
                    </button>
                  ))}
                {indexTab === 'juz' &&
                  JUZ_START_PAGES.map((startPg, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        goToPage(startPg);
                        setIndexOpen(false);
                        setSuiteTab('mushaf');
                      }}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-emerald-500/10 cursor-pointer text-sm font-bold"
                    >
                      <span>الجزء {formatDigits(idx + 1)}</span>
                      <span className="text-xs opacity-70 tabular-nums">صفحة {formatDigits(startPg)}</span>
                    </button>
                  ))}
                {indexTab === 'pages' && (
                  <div className="space-y-4">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const num = Math.max(1, Math.min(604, parseInt(pageJumpInput, 10) || page));
                        goToPage(num);
                        setIndexOpen(false);
                        setSuiteTab('mushaf');
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="number"
                        min={1}
                        max={604}
                        value={pageJumpInput}
                        onChange={(e) => setPageJumpInput(e.target.value)}
                        placeholder="أدخل رقم الصفحة (1 - 604)"
                        className="flex-1 min-h-[42px] px-3.5 rounded-xl border text-sm font-bold tabular-nums outline-none"
                        style={{
                          backgroundColor: 'var(--bg-surface-alt)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      />
                      <button
                        type="submit"
                        className="min-h-[42px] px-4 rounded-xl text-xs font-bold cursor-pointer"
                        style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                      >
                        انتقال
                      </button>
                    </form>
                    <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5 max-h-[52dvh] overflow-y-auto">
                      {Array.from({ length: 604 }, (_, i) => i + 1).map((pNo) => {
                        const isCur = pNo === page;
                        return (
                          <button
                            key={pNo}
                            type="button"
                            onClick={() => {
                              goToPage(pNo);
                              setIndexOpen(false);
                              setSuiteTab('mushaf');
                            }}
                            className="min-h-[36px] rounded-xl text-xs font-bold tabular-nums cursor-pointer"
                            style={{
                              backgroundColor: isCur ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
                              color: isCur ? '#0F172A' : 'var(--text-primary)',
                            }}
                          >
                            {formatDigits(pNo)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                {indexTab === 'bookmarks' &&
                  (bookmarks.length === 0 ? (
                    <p className="text-xs text-center py-8 opacity-70">لا توجد علامات مرجعية محفوظة بعد.</p>
                  ) : (
                    bookmarks.map((b) => (
                      <div key={b.id} className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-emerald-500/10">
                        <button
                          type="button"
                          onClick={() => {
                            goToPage(b.page);
                            setIndexOpen(false);
                            setSuiteTab('mushaf');
                          }}
                          className="text-start flex-1 cursor-pointer"
                        >
                          <div className="text-sm font-bold">{b.surahNameAr}</div>
                          <div className="text-xs opacity-70 tabular-nums">صفحة {formatDigits(b.page)}</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setBookmarks((prev) => prev.filter((x) => x.id !== b.id))}
                          className="p-1 text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  ))}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Complete Mushaf Control Studio (Themes, Borders, Frame, Symbols, Tajweed, Dimensions, Font, Brightness) */}
      <MushafControlStudioModal
        open={styleOpen}
        onClose={() => setStyleOpen(false)}
        language={language}
        themeId={mushafThemeId}
        onChangeThemeId={(id) => {
          setMushafThemeId(id);
          const cfg = getMushafThemeConfig(id);
          setPaper(cfg.isDark ? 'night' : 'ivory');
        }}
        edgeStyle={mushafEdgeStyle}
        onChangeEdgeStyle={setMushafEdgeStyle}
        frameConfig={frameConfig}
        onChangeFrameConfig={(cfg) => {
          setFrameConfig(cfg);
          if (cfg.cartoucheColor) setMushafCartoucheColor(cfg.cartoucheColor);
        }}
        symbolsConfig={symbolsConfig}
        onChangeSymbolsConfig={setSymbolsConfig}
        dimensionsConfig={dimensionsConfig}
        onChangeDimensionsConfig={setDimensionsConfig}
        brightness={mushafBrightness}
        onChangeBrightness={setMushafBrightness}
        fontFamily={mushafFontFamily}
        onChangeFontFamily={onChangeMushafFontFamily}
        onResetAll={() => {
          setMushafThemeId('parchment');
          setMushafEdgeStyle('wursha_turquoise_bronze');
          setMushafCartoucheColor('theme');
          setMushafBrightness(100);
          setFrameConfig(DEFAULT_FRAME_CONFIG);
          setSymbolsConfig(DEFAULT_SYMBOLS_CONFIG);
          setDimensionsConfig(DEFAULT_DIMENSIONS_CONFIG);
          setPaper('ivory');
          showToast('تمت إعادة ضبط المصحف للوضع الافتراضي');
        }}
      />

      {/* Ayah Inspector Modal (Tafsir + Word Meanings + Audio + Note + Share Card) */}
      {selectedAyah &&
        createPortal(
          <div role="dialog" aria-modal="true" className="fixed inset-0 z-[10000] flex items-center justify-center p-3">
            <div className="fixed inset-0 bg-black/65" onClick={() => setSelectedAyah(null)} />
            <div
              dir="rtl"
              className="relative z-10 w-full max-w-xl max-h-[88dvh] rounded-3xl flex flex-col overflow-hidden shadow-2xl"
              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            >
              <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="font-bold text-sm">
                  {selectedAyah.surahNameAr} · الآية {formatDigits(selectedAyah.numberInSurah)}
                </div>
                <button type="button" onClick={() => setSelectedAyah(null)} className="p-1 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 overflow-y-auto space-y-4">
                <p className="font-arabic-serif text-2xl leading-[2.2] text-center">{selectedAyah.text}</p>

                {/* Full Inline Reciter & Audio Controls inside Ayah Inspector */}
                <div
                  className="rounded-2xl p-3 space-y-2.5 border"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex-1 min-w-[160px]">
                      <label htmlFor="ayah-modal-reciter" className="block text-[10px] font-bold opacity-70 mb-1">
                        اختر القارئ مباشرة
                      </label>
                      <select
                        id="ayah-modal-reciter"
                        value={activeReciter.id}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val.startsWith('world:')) {
                            const worldObj = worldReciters.find((w) => `world:${w.id}` === val);
                            if (worldObj) {
                              const surahPad = String(selectedAyah.surahNumber).padStart(3, '0');
                              const url = `${worldObj.serverUrl.replace(/\/?$/, '/')}${surahPad}.mp3`;
                              setPlayingSurahUrl(url);
                              if (surahAudioRef.current) surahAudioRef.current.pause();
                              const au = new Audio(url);
                              surahAudioRef.current = au;
                              au.play().catch(() => undefined);
                              showToast(`تشغيل سورة ${selectedAyah.surahNameAr} — ${worldObj.name}`);
                            }
                            return;
                          }
                          const next = QURAN_RECITERS.find((r) => r.id === val);
                          if (!next) return;
                          setQuranAudioReciter(next.id);
                          if (
                            audioState.status !== 'idle' &&
                            audioState.surahNumber === selectedAyah.surahNumber &&
                            audioState.ayahNumber === selectedAyah.numberInSurah
                          ) {
                            const sm = SURAH_LIST.find((s) => s.number === selectedAyah.surahNumber);
                            void playQuranAyah({
                              surahNumber: selectedAyah.surahNumber,
                              ayahNumber: selectedAyah.numberInSurah,
                              totalAyahsInSurah: sm?.ayahsCount || selectedAyah.numberInSurah,
                              reciterId: next.id,
                              everyAyahFolder: next.everyAyahFolder,
                              continuous: false,
                              fallbackErrorMsg: 'تعذر تشغيل الآية بهذا القارئ',
                            });
                          }
                        }}
                        className="w-full min-h-[36px] px-2.5 rounded-xl border text-xs font-bold outline-none"
                        style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', borderColor: 'var(--border-subtle)' }}
                      >
                        <optgroup label="القراء المعتمدون (تلاوة آية بآية مع التحديد)">
                          {QURAN_RECITERS.map((r) => {
                            const riwayahLabel =
                              r.riwayah === 'warsh'
                                ? 'ورش'
                                : r.riwayah === 'qalun'
                                  ? 'قالون'
                                  : 'حفص';
                            return (
                              <option key={r.id} value={r.id}>
                                {r.name.ar} ({riwayahLabel})
                              </option>
                            );
                          })}
                        </optgroup>
                        {worldReciters.length > 0 && (
                          <optgroup label={`مكتبة القراء العالمية (${formatDigits(worldReciters.length)} قارئ بجميع الروايات)`}>
                            {worldReciters.map((w) => (
                              <option key={`world:${w.id}`} value={`world:${w.id}`}>
                                {w.name} — {w.moshafName}
                              </option>
                            ))}
                          </optgroup>
                        )}
                      </select>
                    </div>
                    <div className="w-[82px]">
                      <label htmlFor="ayah-modal-rate" className="block text-[10px] font-bold opacity-70 mb-1">
                        السرعة
                      </label>
                      <select
                        id="ayah-modal-rate"
                        value={audioState.playbackRate}
                        onChange={(e) => setQuranPlaybackRate(Number(e.target.value))}
                        className="w-full min-h-[36px] px-1.5 rounded-xl border text-xs font-bold tabular-nums outline-none"
                        style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', borderColor: 'var(--border-subtle)' }}
                      >
                        <option value={0.75}>0.75x</option>
                        <option value={1}>1.0x</option>
                        <option value={1.25}>1.25x</option>
                        <option value={1.5}>1.5x</option>
                      </select>
                    </div>
                  </div>

                  {volumeLevel <= 0.001 && (
                    <button
                      type="button"
                      onClick={() => updateAudioVolumeSettings({ masterVolume: 90, quranAdhkarVolume: 95, isMuted: false })}
                      className="w-full min-h-[34px] px-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>صوت القرآن مكتوم حالياً — اضغط لرفع الصوت</span>
                    </button>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {(() => {
                      const isThisAyahActive =
                        audioState.status !== 'idle' &&
                        audioState.surahNumber === selectedAyah.surahNumber &&
                        audioState.ayahNumber === selectedAyah.numberInSurah;
                      const isThisAyahLoading = isThisAyahActive && audioState.status === 'loading';
                      const isThisAyahPlaying = isThisAyahActive && audioState.status === 'playing';
                      return (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              if (isThisAyahPlaying || isThisAyahLoading) {
                                stopQuranAudio();
                                return;
                              }
                              const sm = SURAH_LIST.find((s) => s.number === selectedAyah.surahNumber);
                              void playQuranAyah({
                                surahNumber: selectedAyah.surahNumber,
                                ayahNumber: selectedAyah.numberInSurah,
                                totalAyahsInSurah: sm?.ayahsCount || selectedAyah.numberInSurah,
                                reciterId: activeReciter.id,
                                everyAyahFolder: activeReciter.everyAyahFolder,
                                continuous: false,
                                fallbackErrorMsg: 'تعذر تشغيل الآية بهذا القارئ',
                              });
                            }}
                            className={`min-h-[36px] px-3.5 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                              isThisAyahPlaying ? 'bg-rose-700' : 'bg-emerald-700'
                            }`}
                          >
                            {isThisAyahLoading ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : isThisAyahPlaying ? (
                              <Square className="w-3.5 h-3.5" />
                            ) : (
                              <Volume2 className="w-4 h-4" />
                            )}
                            <span>
                              {isThisAyahLoading
                                ? 'جارٍ التحميل...'
                                : isThisAyahPlaying
                                  ? 'إيقاف التلاوة'
                                  : 'استماع للآية'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const sm = SURAH_LIST.find((s) => s.number === selectedAyah.surahNumber);
                              void playQuranAyah({
                                surahNumber: selectedAyah.surahNumber,
                                ayahNumber: selectedAyah.numberInSurah,
                                totalAyahsInSurah: sm?.ayahsCount || selectedAyah.numberInSurah,
                                reciterId: activeReciter.id,
                                everyAyahFolder: activeReciter.everyAyahFolder,
                                continuous: true,
                                fallbackErrorMsg: 'تعذر تشغيل التلاوة المتواصلة',
                              });
                            }}
                            className="min-h-[36px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>تلاوة متواصلة</span>
                          </button>
                        </>
                      );
                    })()}
                  </div>

                  {audioState.errorMsg && (
                    <div className="rounded-xl px-2.5 py-2 bg-rose-500/10 border border-rose-500/30 text-[11px] flex flex-wrap items-center justify-between gap-2 text-rose-700 dark:text-rose-300">
                      <span>{audioState.errorMsg}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const alafasy = QURAN_RECITERS.find((r) => r.id === 'alafasy') || QURAN_RECITERS[0];
                          setQuranAudioReciter(alafasy.id);
                          const sm = SURAH_LIST.find((s) => s.number === selectedAyah.surahNumber);
                          void playQuranAyah({
                            surahNumber: selectedAyah.surahNumber,
                            ayahNumber: selectedAyah.numberInSurah,
                            totalAyahsInSurah: sm?.ayahsCount || selectedAyah.numberInSurah,
                            reciterId: alafasy.id,
                            everyAyahFolder: alafasy.everyAyahFolder,
                            continuous: false,
                            fallbackErrorMsg: 'تعذر تشغيل الآية',
                          });
                        }}
                        className="px-2 py-0.5 rounded-lg bg-rose-700 text-white font-bold cursor-pointer"
                      >
                        تشغيل بصوت العفاسي
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(`${selectedAyah.text} [${selectedAyah.surahNameAr}: ${formatDigits(selectedAyah.numberInSurah)}]`).catch(() => undefined);
                      showToast('تم نسخ الآية');
                    }}
                    className="min-h-[36px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <Copy className="w-4 h-4" />
                    <span>نسخ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadAyahCard(selectedAyah)}
                    className="min-h-[36px] px-3 rounded-xl bg-amber-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>بطاقة صورة</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (navigator.share) {
                        void navigator.share({
                          text: `${selectedAyah.text}\n[${selectedAyah.surahNameAr}: ${formatDigits(selectedAyah.numberInSurah)}]`,
                        }).catch(() => undefined);
                      } else {
                        navigator.clipboard?.writeText(selectedAyah.text).catch(() => undefined);
                        showToast('تم نسخ الآية للمشاركة');
                      }
                    }}
                    className="min-h-[36px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <Share2 className="w-4 h-4" />
                    <span>مشاركة</span>
                  </button>
                </div>

                {/* Tafsir Selector + Text */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-emerald-700">التفسير</span>
                    <select
                      value={selectedTafsirId}
                      onChange={(e) => setSelectedTafsirId(e.target.value)}
                      className="px-2.5 py-1 rounded-lg border text-xs font-bold"
                      style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
                    >
                      {WURSHA_TAFSIR_LIST.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.nameAr}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="rounded-2xl p-3.5 text-sm leading-loose font-arabic-serif" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                    {ayahTafsirLoading ? (
                      <span className="inline-flex items-center gap-2 text-xs">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        جارٍ تحميل التفسير...
                      </span>
                    ) : (
                      ayahTafsirText
                    )}
                  </div>
                </div>

                {/* Global Translation */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-sky-700">ترجمة المعاني</span>
                    <select
                      value={selectedTranslationId}
                      onChange={(e) => setSelectedTranslationId(e.target.value)}
                      className="px-2.5 py-1 rounded-lg border text-xs font-bold"
                      style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
                    >
                      {WURSHA_TRANSLATION_LIST.map((tr) => (
                        <option key={tr.id} value={tr.id}>
                          {tr.labelAr}
                        </option>
                      ))}
                    </select>
                  </div>
                  {ayahTranslationText && (
                    <div
                      dir={selectedTranslationId.startsWith('ur.') ? 'rtl' : 'ltr'}
                      className="rounded-2xl p-3 text-xs sm:text-sm leading-relaxed"
                      style={{ backgroundColor: 'var(--bg-surface-alt)' }}
                    >
                      {ayahTranslationText}
                    </div>
                  )}
                </div>

                {/* Word-by-Word Breakdown */}
                {wordMeanings.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-emerald-700">معاني الكلمات</div>
                    <div className="flex flex-wrap gap-1.5">
                      {wordMeanings.map((w, i) => (
                        <div
                          key={i}
                          className="rounded-xl px-2.5 py-1.5 text-center border"
                          style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
                        >
                          <div className="font-arabic-serif text-base font-bold">{w.text}</div>
                          {w.translation && <div className="text-[10px] opacity-70">{w.translation}</div>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Personal Note */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-emerald-700">ملاحظتي وتدبري</div>
                  <textarea
                    rows={2}
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="اكتب فائدة أو تأملاً حول هذه الآية..."
                    className="w-full px-3 py-2 rounded-xl border text-xs bg-transparent"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  />
                  <button
                    type="button"
                    onClick={saveAyahNote}
                    className="min-h-[34px] px-4 rounded-xl bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>حفظ الملاحظة</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {fullscreenOverlay}
    </div>
  );
};
