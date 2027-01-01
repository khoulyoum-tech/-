import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlarmClock,
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Bell,
  BellRing,
  BookCheck,
  BookText,
  Briefcase,
  Building2,
  Calculator,
  Calendar,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cloud,
  CloudDownload,
  Coins,
  Compass,
  Dumbbell,
  ExternalLink,
  Eye,
  EyeOff,
  Feather,
  Gamepad2,
  Gauge,
  Gavel,
  Globe,
  GraduationCap,
  Heart,
  HeartHandshake,
  History,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Leaf,
  Library,
  Lightbulb,
  Loader2,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Maximize2,
  MessageCircle,
  Mic,
  Moon,
  Mountain,
  Music,
  Newspaper,
  NotebookPen,
  Pause,
  Plane,
  Play,
  Plus,
  Podcast,
  Radio,
  RefreshCw,
  RotateCcw,
  Scale,
  Search,
  Share2,
  ShieldPlus,
  ShoppingBasket,
  Sliders,
  SlidersHorizontal,
  Sparkles,
  Square,
  Stethoscope,
  Sun,
  SunMedium,
  Sunrise,
  Sunset,
  Telescope,
  Trash2,
  Trophy,
  Tv,
  Upload,
  Users,
  Utensils,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { AppIconStyle, Language, PrayerNameKey, TickerSettings, WeatherVisualTheme } from '../types';
import { ADHKAR_DATA, formatDigits, stripTashkeel } from '../data/adhkar';
import { DAILY_INFO_FACTS } from '../data/dailyInfoFacts';
import { ALF_SUNNAH_ITEMS } from '../data/alfSunnah';
import { SUPPLICATIONS_DATA } from '../data/duas';
import { PRAYER_CITY_PRESETS } from '../data/prayerCities';
import { ALGERIA_MUNICIPALITIES, getMunicipalitiesForWilaya } from '../data/algeriaMunicipalities';
import { ImeSafeSearchInput } from './ImeSafeSearchInput';
import {
  CrescentShapeId,
  MOSQUE_BG_SYNC_EVENT,
  MOSQUE_HEADER_BACKDROPS,
  MosqueBgConfig,
  MosqueMotionEffect,
  loadMosqueBgConfig,
  saveMosqueBgConfig,
  syncMotionEffectToAdhan,
} from '../data/mosqueBackgrounds';
import {
  getCustomMediaErrorAr,
  saveCustomMediaFile,
  useCustomMedia,
} from '../utils/customMediaStore';
import { UI_TEXT, formatTebessaDates } from '../i18n/translations';
import {
  AccessRole,
  BroadcastRecord,
  LiveSeatRoomRecord,
  LiveSeatSlotRecord,
  hasDeveloperPortalAccess,
  subscribeToLiveSeatRoom,
  subscribeToLiveSeatSlots,
} from '../firebase';
import { getAppIconPresentation } from '../utils/iconStyle';
import { CustomIconId } from '../utils/iconCustomizer';
import { CustomIconColorsConfig, resolveSectionIconColors } from '../utils/iconColorCustomizer';
import { detectLocationViaInternet, resolveCleanPlaceLabel, reverseGeocodePlaceName } from '../utils/internetLocation';
import { getNativeCurrentLocation, isNativeAndroidApp, openNativeLocationSettings } from '../utils/nativeAndroidAdhan';
import {
  RecitationSnapshot,
  getRecitationSnapshot,
  subscribeRecitation,
  toggleDhikrRecitation,
} from '../utils/dhikrRecitation';
import {
  LauncherItem,
  PortalRoute,
  getLauncherGroups,
  renderLauncherItemIcon,
} from './AppLauncherModal';
import { WalkingDhikrWidget } from './WalkingDhikrWidget';
import { WeatherWidgetCard } from './WeatherWidgetCard';
import { WeatherRadarView } from './WeatherRadarView';
import { ScrollingTickerBanner } from './ScrollingTickerBanner';
import { LiveWeatherData } from '../utils/weatherService';
import { useHistoryBackStep } from '../utils/appHistory';
import {
  ONLINE_CONTENT_SYNC_EVENT,
  loadOnlineContentStore,
  syncSectionFromInternet,
} from '../utils/onlineContentManager';
import { OnlineContentManagerModal } from './OnlineContentManagerModal';
import { RealisticCloudsLayer } from './RealisticCloudsLayer';
import { RealisticLightningCanvas } from './RealisticLightningCanvas';
import { filterCleanHeadlines } from '../utils/contentFilters';
import { ISLAMIC_HISTORY_EVENTS } from '../data/dailyWisdom';

interface HomePortalViewProps {
  language: Language;
  isDarkTheme: boolean;
  accessRole?: AccessRole;
  iconStyle?: AppIconStyle;
  customSectionIcons?: Record<string, CustomIconId>;
  customSectionIconStyles?: Record<string, AppIconStyle>;
  customIconColors?: CustomIconColorsConfig;
  memberName: string | null;
  livePrayerTimings: Record<PrayerNameKey, string> | null;
  selectedCityId: string;
  customCoords: { lat: number; lng: number; label: string } | null;
  completedAdhkarCount: number;
  totalAdhkarCount: number;
  quranPagesToday: number;
  quranGoalPages: number;
  tasbeehLifetime: number;
  charityBasketCount: number;
  weatherData?: LiveWeatherData | null;
  weatherLoading?: boolean;
  weatherTheme?: WeatherVisualTheme;
  onChangeWeatherTheme?: (theme: WeatherVisualTheme) => void;
  walkingAutoTrack?: boolean;
  onChangeWalkingAutoTrack?: (v: boolean) => void;
  walkingEndOfDayTime?: string;
  broadcasts?: BroadcastRecord[];
  tickerSettings?: TickerSettings;
  onUpdateTickerSettings?: (patch: Partial<TickerSettings>) => void;
  fridayResponseHourEnabled?: boolean;
  morningEnabled?: boolean;
  eveningEnabled?: boolean;
  sleepReminderEnabled?: boolean;
  onRefreshWeather?: () => void;
  onTestRainReminder?: () => void;
  onTestFridayHour?: () => void;
  onOpenLauncher: () => void;
  onNavigate: (route: PortalRoute) => void;
  onSelectCityPreset: (cityId: string) => void;
  onSetCustomCoords: (coords: { lat: number; lng: number; label: string }) => void;
  onMarkFeaturedDhikrDone: (dhikrId: string, target: number) => void;
  onCreditTasbeeh?: (delta: number) => void;
  progressMap: Record<string, number>;
  mosqueBgConfig?: MosqueBgConfig;
  onChangeMosqueBgConfig?: (cfg: MosqueBgConfig) => void;
}

const FALLBACK_TIMINGS: Record<PrayerNameKey, string> = {
  Fajr: '05:45',
  Sunrise: '07:15',
  Dhuhr: '12:37',
  Asr: '15:25',
  Maghrib: '17:45',
  Isha: '19:05',
};

function parseHHMMToSeconds(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  return (Number(hStr) || 0) * 3600 + (Number(mStr) || 0) * 60;
}

function formatSecondsToHHMM(totalSec: number): string {
  const norm = ((Math.round(totalSec) % 86400) + 86400) % 86400;
  const h = Math.floor(norm / 3600);
  const m = Math.floor((norm % 3600) / 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

type HomeItemSize = 'sm' | 'md' | 'lg' | 'wide';
type HomeBlockId =
  | 'live_featured'
  | 'apps_dock'
  | 'walking'
  | 'hadith'
  | 'feed_cards'
  | 'online_synced_home'
  | 'directory';

interface HomeQuickTabEntry {
  id: string;
  size: HomeItemSize;
  launcherId?: string;
}

interface HomeBlockConfig {
  id: HomeBlockId;
  size: HomeItemSize;
  hidden?: boolean;
}

interface HomeLayoutConfig {
  quickTabs: HomeQuickTabEntry[];
  blocks: HomeBlockConfig[];
}

const HOME_LAYOUT_STORAGE_KEY = 'maalem_home_layout_v2';

const DEFAULT_HOME_QUICK_TABS: HomeQuickTabEntry[] = [
  { id: 'hq-app-updates', size: 'md' },
  { id: 'hq-traveler', size: 'md' },
  { id: 'hq-podcast', size: 'md' },
  { id: 'hq-encyclopedia', size: 'md' },
  { id: 'hq-calligraphy', size: 'md' },
  { id: 'hq-fasting', size: 'md' },
  { id: 'hq-study', size: 'md' },
  { id: 'hq-dreams', size: 'md' },
  { id: 'hq-dictionary', size: 'md' },
  { id: 'hq-habits', size: 'md' },
  { id: 'hq-units', size: 'md' },
  { id: 'hq-sky-map', size: 'md' },
  { id: 'hq-plant-scanner', size: 'md' },
  { id: 'hq-quran-reciters', size: 'md' },
  { id: 'hq-thinkers', size: 'md' },
  { id: 'hq-offline-maps', size: 'md' },
  { id: 'hq-altimeter', size: 'md' },
  { id: 'hq-sports', size: 'md' },
  { id: 'hq-air-sea-tracker', size: 'md' },
  { id: 'hq-tv', size: 'md' },
  { id: 'hq-radio', size: 'md' },
  { id: 'hq-anasheed', size: 'md' },
  { id: 'hq-news', size: 'md' },
  { id: 'hq-currency', size: 'md' },
  { id: 'hq-herbal', size: 'md' },
  { id: 'hq-prophetic', size: 'md' },
  { id: 'hq-games', size: 'md' },
];

const DEFAULT_HOME_BLOCKS: HomeBlockConfig[] = [
  { id: 'live_featured', size: 'md' },
  { id: 'apps_dock', size: 'md' },
  { id: 'online_synced_home', size: 'md' },
  { id: 'walking', size: 'md' },
  { id: 'hadith', size: 'md' },
  { id: 'feed_cards', size: 'md' },
  { id: 'directory', size: 'md' },
];

function loadHomeLayoutConfig(): HomeLayoutConfig {
  try {
    const raw = localStorage.getItem(HOME_LAYOUT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<HomeLayoutConfig>;
      const existingTabs = Array.isArray(parsed.quickTabs) && parsed.quickTabs.length > 0
        ? parsed.quickTabs
        : DEFAULT_HOME_QUICK_TABS;
      // Ensure the 4 newly added tools appear if missing from an older saved list
      const tabIds = new Set(existingTabs.map((t) => t.id));
      const mergedTabs = [...existingTabs];
      for (const def of DEFAULT_HOME_QUICK_TABS) {
        if (!tabIds.has(def.id)) {
          mergedTabs.splice(Math.min(1, mergedTabs.length), 0, def);
        }
      }
      const existingBlocks = Array.isArray(parsed.blocks) && parsed.blocks.length > 0
        ? parsed.blocks
        : DEFAULT_HOME_BLOCKS;
      const blockIds = new Set(existingBlocks.map((b) => b.id));
      const mergedBlocks = [...existingBlocks];
      for (const b of DEFAULT_HOME_BLOCKS) {
        if (!blockIds.has(b.id)) {
          mergedBlocks.push(b);
        }
      }
      return { quickTabs: mergedTabs, blocks: mergedBlocks };
    }
  } catch {
    // ignore storage errors
  }
  return { quickTabs: DEFAULT_HOME_QUICK_TABS, blocks: DEFAULT_HOME_BLOCKS };
}

function nextHomeSize(s: HomeItemSize): HomeItemSize {
  if (s === 'sm') return 'md';
  if (s === 'md') return 'lg';
  if (s === 'lg') return 'wide';
  return 'sm';
}

function homeSizeLabel(s: HomeItemSize, language: Language): string {
  if (language === 'ar') {
    return s === 'sm' ? 'صغير' : s === 'md' ? 'متوسط' : s === 'lg' ? 'كبير' : 'عريض';
  }
  return s === 'sm' ? 'S' : s === 'md' ? 'M' : s === 'lg' ? 'L' : 'Wide';
}

function getBlockWrapperClass(size: HomeItemSize): string {
  switch (size) {
    case 'sm':
      return 'max-w-3xl mx-auto scale-[0.98] transition-all';
    case 'lg':
      return 'ring-1 ring-[var(--border-subtle)] rounded-3xl p-0.5 transition-all';
    case 'wide':
      return 'w-full transition-all';
    default:
      return 'transition-all';
  }
}

const MOTION_MODES: { id: MosqueMotionEffect; labelAr: string; labelEn: string }[] = [
  { id: 'auto', labelAr: 'تلقائي حسب المشهد', labelEn: 'Auto' },
  { id: 'stars', labelAr: 'نجوم متلألئة', labelEn: 'Stars' },
  { id: 'clouds', labelAr: 'سحب سابحة', labelEn: 'Clouds' },
  { id: 'sun_rays', labelAr: 'أشعة النور', labelEn: 'Rays' },
  { id: 'lantern_glow', labelAr: 'وهج القناديل', labelEn: 'Lantern Glow' },
  { id: 'lanterns', labelAr: 'فوانيس معلقة', labelEn: 'Hanging Lanterns' },
  { id: 'fireflies', labelAr: 'يراعات مضيئة', labelEn: 'Fireflies' },
  { id: 'crescent_mist', labelAr: 'ضباب الهلال', labelEn: 'Crescent Mist' },
  { id: 'rain', labelAr: 'زخات الغيث', labelEn: 'Rain' },
  { id: 'petals', labelAr: 'بتلات ونسيم', labelEn: 'Petals' },
  { id: 'sacred_geometry', labelAr: 'زخرفة هندسية', labelEn: 'Geometry' },
  { id: 'none', labelAr: 'سكون', labelEn: 'Static' },
];

const HERO_STARS = [
  { top: '14%', left: '12%', size: 8, delay: '0s' },
  { top: '24%', left: '26%', size: 6, delay: '0.7s' },
  { top: '11%', left: '42%', size: 9, delay: '1.3s' },
  { top: '28%', left: '58%', size: 7, delay: '0.4s' },
  { top: '16%', left: '74%', size: 8, delay: '1.9s' },
  { top: '34%', left: '84%', size: 6, delay: '1.1s' },
  { top: '42%', left: '18%', size: 6, delay: '2.1s' },
  { top: '39%', left: '49%', size: 7, delay: '0.9s' },
];

function formatCountdown(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  return `${String(h).padStart(2, '0')} : ${String(m).padStart(2, '0')} : ${String(rem).padStart(2, '0')}`;
}

export const HomePortalView: React.FC<HomePortalViewProps> = ({
  language,
  isDarkTheme,
  accessRole = 'subscriber',
  iconStyle = 'circle',
  customSectionIcons,
  customSectionIconStyles,
  customIconColors,
  memberName,
  livePrayerTimings,
  selectedCityId,
  customCoords,
  completedAdhkarCount,
  totalAdhkarCount,
  quranPagesToday,
  quranGoalPages,
  tasbeehLifetime,
  charityBasketCount,
  weatherData = null,
  weatherLoading = false,
  weatherTheme = 'auto',
  onChangeWeatherTheme,
  walkingAutoTrack = false,
  onChangeWalkingAutoTrack,
  walkingEndOfDayTime = '21:00',
  broadcasts = [],
  tickerSettings,
  onUpdateTickerSettings,
  fridayResponseHourEnabled = true,
  morningEnabled = true,
  eveningEnabled = true,
  sleepReminderEnabled = true,
  onRefreshWeather,
  onTestRainReminder,
  onTestFridayHour,
  onOpenLauncher,
  onNavigate,
  onSelectCityPreset,
  onSetCustomCoords,
  onMarkFeaturedDhikrDone,
  onCreditTasbeeh,
  progressMap,
  mosqueBgConfig,
  onChangeMosqueBgConfig,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [syncDismissed, setSyncDismissed] = useState<boolean>(() => {
    return localStorage.getItem('maalem_home_sync_dismissed') === 'true';
  });
  const [sunnahChecked, setSunnahChecked] = useState<boolean>(false);
  const [factIdx, setFactIdx] = useState<number>(0);
  const [duaIdx, setDuaIdx] = useState<number>(0);
  const [dailyHadithIdx, setDailyHadithIdx] = useState<number>(() => new Date().getDate());
  const [crescentMode, setCrescentMode] = useState<'hijri_day' | 'ramadan_countdown'>('hijri_day');
  const [crescentPullY, setCrescentPullY] = useState<number>(0);
  const crescentDragRef = useRef<{ startY: number; dragged: boolean } | null>(null);
  const crescentLongPressRef = useRef<number | null>(null);
  const crescentLongPressedRef = useRef<boolean>(false);
  const [crescentEditorOpen, setCrescentEditorOpen] = useState<boolean>(false);
  const [hudEditorOpen, setHudEditorOpen] = useState<boolean>(false);
  const [travelerOpen, setTravelerOpen] = useState<boolean>(false);
  const [ameenCount, setAmeenCount] = useState<number>(15);
  const [shareToast, setShareToast] = useState<string | null>(null);
  const [locationModalOpen, setLocationModalOpen] = useState<boolean>(false);
  const [mosqueGalleryOpen, setMosqueGalleryOpen] = useState<boolean>(false);
  const [homeDetailModal, setHomeDetailModal] = useState<{
    title: string;
    subtitle: string;
    body: string;
    reference?: string;
  } | null>(null);
  const [homeLayout, setHomeLayout] = useState<HomeLayoutConfig>(() => loadHomeLayoutConfig());
  const [quickEditMode, setQuickEditMode] = useState<boolean>(false);
  const [draggingQuickId, setDraggingQuickId] = useState<string | null>(null);
  const [insertTabModalOpen, setInsertTabModalOpen] = useState<boolean>(false);
  const [insertTabIndex, setInsertTabIndex] = useState<number>(Math.floor(DEFAULT_HOME_QUICK_TABS.length / 2));
  const [insertTabSize, setInsertTabSize] = useState<HomeItemSize>('md');
  const [blockCustomizerOpen, setBlockCustomizerOpen] = useState<boolean>(false);
  const [homeSyncModalOpen, setHomeSyncModalOpen] = useState<boolean>(false);
  const [homeSyncTick, setHomeSyncTick] = useState<number>(0);
  const [homeQuickSyncing, setHomeQuickSyncing] = useState<boolean>(false);
  const [homeRadarExpanded, setHomeRadarExpanded] = useState<boolean>(true);
  const [dailyEventModalOpen, setDailyEventModalOpen] = useState<boolean>(false);
  const todayHistoricalEvent = useMemo(() => {
    const list = ISLAMIC_HISTORY_EVENTS;
    if (!list || list.length === 0) return null;
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((now.getTime() - startOfYear.getTime()) / 86400000);
    return list[Math.abs(dayOfYear) % list.length];
  }, []);
  const [homeHeadlines, setHomeHeadlines] = useState<Array<{ id: string; title: string; source: string; url?: string }>>(() => [
    { id: 'def-1', title: 'عاجل | بث مباشر لمواقيت الصلاة والأحوال الجوية والرادار التفاعلي عبر المنصة', source: 'المرصد الإخباري' },
    { id: 'def-2', title: 'أدعية الصباح والمساء وتلاوات الحرمين الشريفين متوفرة على مدار الساعة', source: 'البث الإسلامي' },
    { id: 'def-3', title: 'تحديث مستمر لأسعار العملات والذهب ونصاب الزكاة اليومي', source: 'النشرة الاقتصادية' },
  ]);
  const [homeHeadlineIdx, setHomeHeadlineIdx] = useState<number>(0);
  const [newsBarSettingsOpen, setNewsBarSettingsOpen] = useState<boolean>(false);
  const [homeBannerIdx, setHomeBannerIdx] = useState<number>(0);
  const [homeBannersPaused, setHomeBannersPaused] = useState<boolean>(false);
  const [homeBannersHidden, setHomeBannersHidden] = useState<boolean>(() => {
    try {
      return localStorage.getItem('maalem_home_banners_hidden') === 'true';
    } catch {
      return false;
    }
  });
  const quickLongPressRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_home_banners_hidden', String(homeBannersHidden));
    } catch {
      // ignore
    }
  }, [homeBannersHidden]);

  useEffect(() => {
    if (homeBannersPaused || homeBannersHidden) return;
    const id = window.setInterval(() => {
      setHomeBannerIdx((prev) => (prev + 1) % 7);
    }, 9000);
    return () => window.clearInterval(id);
  }, [homeBannersPaused, homeBannersHidden]);

  useHistoryBackStep(locationModalOpen, () => setLocationModalOpen(false));
  useHistoryBackStep(mosqueGalleryOpen, () => setMosqueGalleryOpen(false));
  useHistoryBackStep(travelerOpen, () => setTravelerOpen(false));
  useHistoryBackStep(Boolean(homeDetailModal), () => setHomeDetailModal(null));
  useHistoryBackStep(insertTabModalOpen, () => setInsertTabModalOpen(false));
  useHistoryBackStep(blockCustomizerOpen, () => setBlockCustomizerOpen(false));
  useHistoryBackStep(homeSyncModalOpen, () => setHomeSyncModalOpen(false));

  useEffect(() => {
    try {
      localStorage.setItem(HOME_LAYOUT_STORAGE_KEY, JSON.stringify(homeLayout));
    } catch {
      // ignore storage errors
    }
  }, [homeLayout]);

  useEffect(() => {
    const onSync = () => setHomeSyncTick((v) => v + 1);
    window.addEventListener(ONLINE_CONTENT_SYNC_EVENT, onSync);
    return () => window.removeEventListener(ONLINE_CONTENT_SYNC_EVENT, onSync);
  }, []);

  const [mosqueGalleryFilter, setMosqueGalleryFilter] = useState<'all' | '4k' | 'photo' | 'scene'>('all');

  useEffect(() => {
    let cancelled = false;
    fetch('/api/news/headlines?v=4')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.headlines)) {
          const clean = filterCleanHeadlines(
            data.headlines as Array<{ id: string; title: string; source: string; url: string }>
          );
          setHomeHeadlines(clean.slice(0, 30));
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [homeSyncTick]);

  useEffect(() => {
    if (homeHeadlines.length <= 1) return;
    const timer = window.setInterval(() => {
      setHomeHeadlineIdx((prev) => (prev + 1) % homeHeadlines.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [homeHeadlines.length]);

  const homeSyncedTips = useMemo(() => {
    void homeSyncTick;
    return (loadOnlineContentStore().elementsBySection.home_tips || []).filter((e) => !e.hidden);
  }, [homeSyncTick]);

  const allLauncherItemsMap = useMemo(() => {
    const { group1, group2, group3 } = getLauncherGroups(hasDeveloperPortalAccess(accessRole));
    const map = new Map<string, LauncherItem>();
    [...group1, ...group2, ...group3].forEach((it) => map.set(it.id, it));
    return map;
  }, [accessRole]);

  const [localMosqueBg, setLocalMosqueBg] = useState<MosqueBgConfig>(() => loadMosqueBgConfig());
  const effectiveMosqueBg = mosqueBgConfig ?? localMosqueBg;
  const updateMosqueBg = (next: MosqueBgConfig) => {
    setLocalMosqueBg(next);
    saveMosqueBgConfig(next);
    onChangeMosqueBgConfig?.(next);
  };
  useEffect(() => {
    const onBgSync = (ev: Event) => {
      const detail = (ev as CustomEvent<MosqueBgConfig>).detail;
      if (detail && typeof detail === 'object') {
        setLocalMosqueBg(detail);
        onChangeMosqueBgConfig?.(detail);
      }
    };
    window.addEventListener(MOSQUE_BG_SYNC_EVENT, onBgSync);
    return () => window.removeEventListener(MOSQUE_BG_SYNC_EVENT, onBgSync);
  }, [onChangeMosqueBgConfig]);
  const [liveRoomState, setLiveRoomState] = useState<LiveSeatRoomRecord | null>(null);
  const [liveRoomSlots, setLiveRoomSlots] = useState<LiveSeatSlotRecord[]>([]);
  useEffect(() => {
    const unsubR = subscribeToLiveSeatRoom('main', setLiveRoomState);
    const unsubS = subscribeToLiveSeatSlots('main', setLiveRoomSlots);
    return () => {
      unsubR();
      unsubS();
    };
  }, []);
  const activeBackdropOption = useMemo(
    () =>
      MOSQUE_HEADER_BACKDROPS.find((b) => b.id === effectiveMosqueBg.selectedId) ??
      MOSQUE_HEADER_BACKDROPS[0],
    [effectiveMosqueBg.selectedId]
  );
  const customMosqueMedia = useCustomMedia('mosque_bg_v1');
  const [mosqueUploadMsg, setMosqueUploadMsg] = useState<string | null>(null);
  const isCustomMosqueVideo =
    effectiveMosqueBg.selectedId === 'custom_upload' && customMosqueMedia?.kind === 'video';
  const activeMosqueImageUrl =
    effectiveMosqueBg.selectedId === 'custom_upload' && (customMosqueMedia?.objectUrl || effectiveMosqueBg.customImageDataUrl)
      ? (customMosqueMedia?.objectUrl || effectiveMosqueBg.customImageDataUrl)
      : activeBackdropOption.imageUrl;
  const [wilayaSearch, setWilayaSearch] = useState<string>('');
  const [locatingGps, setLocatingGps] = useState<boolean>(false);
  const [locatingNet, setLocatingNet] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [recitationState, setRecitationState] = useState<RecitationSnapshot>(getRecitationSnapshot);

  const filteredWilayas = useMemo(() => {
    const q = stripTashkeel(wilayaSearch.trim());
    if (!q) return PRAYER_CITY_PRESETS;
    const matchingWilayaIdsFromCommunes = new Set(
      ALGERIA_MUNICIPALITIES.filter((m) =>
        stripTashkeel(`${m.nameAr} ${m.nameFr} ${m.wilayaNameAr} ${m.wilayaCode}`).includes(q)
      ).map((m) => m.wilayaId)
    );
    return PRAYER_CITY_PRESETS.filter(
      (c) =>
        matchingWilayaIdsFromCommunes.has(c.id) ||
        stripTashkeel(`${c.wilayaCode ?? ''} ${c.name.ar} ${c.name.fr} ${c.name.en} ${c.country[language]}`).includes(q)
    );
  }, [wilayaSearch, language]);

  const filteredMunicipalities = useMemo(() => {
    const q = stripTashkeel(wilayaSearch.trim());
    if (!q) {
      return getMunicipalitiesForWilaya(selectedCityId);
    }
    return ALGERIA_MUNICIPALITIES.filter((m) =>
      stripTashkeel(`${m.nameAr} ${m.nameFr} ${m.wilayaNameAr} ${m.wilayaCode}`).includes(q)
    ).slice(0, 24);
  }, [wilayaSearch, selectedCityId]);

  const handleDetectGps = async () => {
    setLocatingGps(true);
    setGpsError(null);
    if (isNativeAndroidApp()) {
      try {
        const pos = await getNativeCurrentLocation();
        const lat = Number(pos.lat.toFixed(4));
        const lng = Number(pos.lng.toFixed(4));
        const cleanLabel = await reverseGeocodePlaceName(lat, lng, language).catch(() =>
          resolveCleanPlaceLabel(lat, lng, language)
        );
        onSetCustomCoords({ lat, lng, label: cleanLabel });
        setLocatingGps(false);
        setLocationModalOpen(false);
        return;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err || '');
        if (msg.includes('GPS_DISABLED')) {
          setGpsError('خدمة الموقع (GPS) مغلقة في هاتفك. جارٍ فتح إعدادات الموقع لتفعيلها.');
          void openNativeLocationSettings();
        } else if (msg.includes('LOCATION_PERMISSION_DENIED')) {
          setGpsError('يرجى السماح بصلاحية الموقع للتطبيق من إعدادات الأندرويد ثم إعادة المحاولة.');
        } else {
          setGpsError(UI_TEXT[language].prayers.gpsError);
        }
        setLocatingGps(false);
        return;
      }
    }
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGpsError(UI_TEXT[language].prayers.gpsError);
      setLocatingGps(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        const cleanLabel = await reverseGeocodePlaceName(lat, lng, language).catch(() =>
          resolveCleanPlaceLabel(lat, lng, language)
        );
        onSetCustomCoords({
          lat,
          lng,
          label: cleanLabel,
        });
        setLocatingGps(false);
        setLocationModalOpen(false);
      },
      () => {
        setGpsError(UI_TEXT[language].prayers.gpsError);
        setLocatingGps(false);
      },
      { enableHighAccuracy: true, timeout: 9000 }
    );
  };

  const handleDetectViaInternet = async () => {
    setLocatingNet(true);
    setGpsError(null);
    const res = await detectLocationViaInternet(language);
    if (res) {
      onSetCustomCoords({
        lat: res.lat,
        lng: res.lng,
        label: res.label,
      });
      setLocatingNet(false);
      setLocationModalOpen(false);
    } else {
      setGpsError(
        language === 'ar'
          ? 'تعذر تحديد الموقع عبر الإنترنت حالياً، جرّب GPS أو اختر ولايتك من القائمة.'
          : language === 'fr'
            ? 'Impossible de détecter votre position via Internet.'
            : 'Unable to detect location via Internet right now.'
      );
      setLocatingNet(false);
    }
  };

  useEffect(() => subscribeRecitation(setRecitationState), []);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const timings = livePrayerTimings || FALLBACK_TIMINGS;
  const tebessaDates = useMemo(() => formatTebessaDates(language), [language]);

  const hijriDayBadge = useMemo(() => {
    const match = tebessaDates.hijri.match(/\d+/);
    return match ? match[0] : '19';
  }, [tebessaDates.hijri]);

  const ramadanInfo = useMemo(() => {
    try {
      const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
        month: 'numeric',
        day: 'numeric',
      });
      const getMD = (d: Date) => {
        const parts = fmt.formatToParts(d);
        const m = Number(parts.find((p) => p.type === 'month')?.value || 0);
        const day = Number(parts.find((p) => p.type === 'day')?.value || 0);
        return { m, day };
      };
      const cur = getMD(now);
      if (cur.m === 9) {
        return {
          isRamadanNow: true,
          daysUntil: 0,
          currentHijriDay: cur.day || Number(hijriDayBadge) || 1,
        };
      }
      for (let i = 1; i <= 360; i++) {
        const probe = new Date(now.getTime() + i * 86400000);
        const md = getMD(probe);
        if (md.m === 9 && md.day === 1) {
          return {
            isRamadanNow: false,
            daysUntil: i,
            currentHijriDay: cur.day || Number(hijriDayBadge) || 1,
          };
        }
      }
      return {
        isRamadanNow: false,
        daysUntil: 120,
        currentHijriDay: cur.day || Number(hijriDayBadge) || 1,
      };
    } catch {
      return {
        isRamadanNow: false,
        daysUntil: 90,
        currentHijriDay: Number(hijriDayBadge) || 1,
      };
    }
  }, [now, hijriDayBadge]);

  const DAILY_HOME_HADITHS = useMemo(
    () => [
      {
        hadith: '﴿مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا، سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ﴾',
        ref: 'رواه مسلم (٢٦٩٩)',
        headline: 'بشرى لطالب العلم والسائر في الخيرات:',
        reflection: 'كل خطوة تخطوها نحو كتاب الله أو فائدة تنفع بها قلبك وأهلك، يرفعك الله بها درجات ويسهل لك طريق الجنة.',
      },
      {
        hadith: '﴿كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ، ثَقِيلَتَانِ فِي الْمِيزَانِ، حَبِيبَتَانِ إِلَى الرَّحْمَٰنِ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ﴾',
        ref: 'متفق عليه (البخاري ومسلم)',
        headline: 'كنز عظيم بجهد يسير في يومك:',
        reflection: 'لا تدع لحظات الانتظار والمشي تمر دون ذكر؛ فهاتان الكلمتان محبوبتان عند الرحمن وتملآن الميزان.',
      },
      {
        hadith: '﴿أَحَبُّ النَّاسِ إِلَى اللَّهِ أَنْفَعُهُمْ لِلنَّاسِ، وَأَحَبُّ الأَعْمَالِ إِلَى اللَّهِ سُرُورٌ تُدْخِلُهُ عَلَى مُسْلِمٍ﴾',
        ref: 'رواه الطبراني وحسنه الألباني',
        headline: 'أثرٌ طيب يفتح أبواب السعادة:',
        reflection: 'كلمة طيبة، قضاء حاجة، أو تبسّم صادق في وجه أخيك قد يكون سبباً في تفريج كربك يوم القيامة.',
      },
      {
        hadith: '﴿مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ، وَمَا زَادَ اللَّهُ عَبْدًا بِعَفْوٍ إِلَّا عِزًّا، وَمَا تَوَاضَعَ أَحَدٌ لِلَّهِ إِلَّا رَفَعَهُ اللَّهُ﴾',
        ref: 'رواه مسلم (٢٥٨٨)',
        headline: 'ميزان البركة والرفعة عند الله:',
        reflection: 'العطاء يزيد المال بركةً، والعفو يرفع القدر، والتواضع يفتح للقلب محبة الله والناس.',
      },
      {
        hadith: '﴿عَجَبًا لِأَمْرِ الْمُؤْمِنِ، إِنَّ أَمْرَهُ كُلَّهُ خَيْرٌ، إِنْ أَصَابَتْهُ سَرَّاءُ شَكَرَ فَكَانَ خَيْرًا لَهُ، وَإِنْ أَصَابَتْهُ ضَرَّاءُ صَبَرَ فَكَانَ خَيْرًا لَهُ﴾',
        ref: 'رواه مسلم (٢٩٩٩)',
        headline: 'تسلية لأهل البلاء وبشرى بفضل الله:',
        reflection: 'المؤمن يربح في كل أحواله بين شكرٍ على النعمة وصبرٍ جميلٍ على الابتلاء واحتساب الأجر.',
      },
      {
        hadith: '﴿الدُّعَاءُ هُوَ الْعِبَادَةُ﴾ وَقَالَ رَبُّكُمُ: ﴿ادْعُونِي أَسْتَجِبْ لَكُمْ﴾',
        ref: 'رواه الترمذي وأبو داود',
        headline: 'أقرب أبواب الفرج والسكينة:',
        reflection: 'ارفع يديك بيقين فإن الله حييٌ كريم يستحي أن يرد يدي عبده صفراً إذا دعاه بإخلاص.',
      },
      {
        hadith: '﴿خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ﴾',
        ref: 'رواه البخاري (٥٠٢٧)',
        headline: 'وسام الشرف لأهل القرآن:',
        reflection: 'حزبٌ يسير تتلوه بتدبر كل يوم ينير قلبك ويبارك وقتك ويشفع لك عند ربك.',
      },
    ],
    []
  );

  const featuredHadith = DAILY_HOME_HADITHS[Math.abs(dailyHadithIdx) % DAILY_HOME_HADITHS.length];

  const activeCityCoords = useMemo(() => {
    if (customCoords) return { lat: customCoords.lat, lng: customCoords.lng };
    const preset = PRAYER_CITY_PRESETS.find((c) => c.id === selectedCityId) ?? PRAYER_CITY_PRESETS[0];
    return { lat: preset.lat, lng: preset.lng };
  }, [selectedCityId, customCoords]);

  const activeCityLabel = useMemo(() => {
    if (customCoords) {
      // Strip legacy prefixes and raw coordinate numbers so only clean place/city name displays
      const cleaned = customCoords.label
        .replace(/^(?:الموقع بالإنترنت|الموقع عبر GPS|Position IP|Position GPS|Online IP|GPS):\s*/i, '')
        .replace(/\([^)]*\d+[^)]*\)/g, '')
        .replace(/[-+]?\d{1,3}\.\d+\s*[,،]\s*[-+]?\d{1,3}\.\d+/g, '')
        .trim();
      if (cleaned && cleaned.length >= 2) return cleaned;
      return resolveCleanPlaceLabel(customCoords.lat, customCoords.lng, language);
    }
    const preset = PRAYER_CITY_PRESETS.find((c) => c.id === selectedCityId) ?? PRAYER_CITY_PRESETS[0];
    return `${preset.name[language]}، ${preset.country[language]}`;
  }, [selectedCityId, customCoords, language]);

  // Compute Next Prayer countdown, Midnight, and Last Third of Night
  const prayerScheduleStats = useMemo(() => {
    const currentSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    const order: { key: PrayerNameKey; label: Record<Language, string> }[] = [
      { key: 'Fajr', label: { ar: 'الفجر', fr: 'Fajr', en: 'Fajr' } },
      { key: 'Sunrise', label: { ar: 'الشروق', fr: 'Chourouq', en: 'Sunrise' } },
      { key: 'Dhuhr', label: { ar: 'الظهر', fr: 'Dhouhr', en: 'Dhuhr' } },
      { key: 'Asr', label: { ar: 'العصر', fr: 'Asr', en: 'Asr' } },
      { key: 'Maghrib', label: { ar: 'المغرب', fr: 'Maghrib', en: 'Maghrib' } },
      { key: 'Isha', label: { ar: 'العشاء', fr: 'Isha', en: 'Isha' } },
    ];

    let nextKey: PrayerNameKey = 'Fajr';
    let nextLabel = order[0].label[language];
    let diffSec = 0;
    let found = false;

    for (const item of order) {
      const pSec = parseHHMMToSeconds(timings[item.key]);
      if (pSec > currentSec) {
        nextKey = item.key;
        nextLabel = item.label[language];
        diffSec = pSec - currentSec;
        found = true;
        break;
      }
    }

    if (!found) {
      const fajrSec = parseHHMMToSeconds(timings.Fajr) + 86400;
      nextKey = 'Fajr';
      nextLabel = order[0].label[language];
      diffSec = fajrSec - currentSec;
    }

    const maghribSec = parseHHMMToSeconds(timings.Maghrib);
    let nextFajrSec = parseHHMMToSeconds(timings.Fajr);
    if (nextFajrSec <= maghribSec) nextFajrSec += 86400;
    const nightDuration = nextFajrSec - maghribSec;
    const midnightTime = formatSecondsToHHMM(maghribSec + nightDuration / 2);
    const lastThirdTime = formatSecondsToHHMM(nextFajrSec - nightDuration / 3);

    return {
      order,
      nextKey,
      nextLabel,
      countdown: formatCountdown(diffSec),
      midnightTime,
      lastThirdTime,
    };
  }, [now, timings, language]);

  // Featured Dhikr (Morning if morning, else Mixed!)
  const featuredDhikr = useMemo(() => {
    const hour = now.getHours();
    if (hour >= 4 && hour < 12) {
      return ADHKAR_DATA.find((d) => d.id === 'm-10') || ADHKAR_DATA[0];
    }
    return ADHKAR_DATA.find((d) => d.category === 'mixed') || ADHKAR_DATA[0];
  }, [now]);

  const featuredSunnah = ALF_SUNNAH_ITEMS[42] || ALF_SUNNAH_ITEMS[0];
  const featuredFact = DAILY_INFO_FACTS[factIdx % DAILY_INFO_FACTS.length];
  const featuredDua = SUPPLICATIONS_DATA[duaIdx % SUPPLICATIONS_DATA.length];
  const adhkarPercent = totalAdhkarCount > 0 ? Math.round((completedAdhkarCount / totalAdhkarCount) * 100) : 0;

  const isAudioThis = recitationState.activeDhikrId === `home-${featuredDhikr.id}`;
  const audioStatus = isAudioThis ? recitationState.status : 'idle';

  const handleCopyShare = async (msg: string) => {
    try {
      await navigator.clipboard.writeText(msg);
      setShareToast(language === 'ar' ? 'تم النسخ للمشاركة ✓' : 'Copied to share ✓');
      window.setTimeout(() => setShareToast(null), 2000);
    } catch {
      // ignore
    }
  };

  const prayerIcon = (key: PrayerNameKey) => {
    switch (key) {
      case 'Fajr':
        return <Sunrise className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />;
      case 'Sunrise':
        return <SunMedium className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />;
      case 'Dhuhr':
        return <Sun className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />;
      case 'Asr':
        return <Sun className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />;
      case 'Maghrib':
        return <Sunset className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />;
      case 'Isha':
        return <Moon className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />;
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* 1. Scenic Mosque Hero + Date & 6-Prayer Strip + Midnight & Last Third (Unified Palette) */}
      <section
        className="rounded-3xl overflow-hidden"
        style={{
          order: -10,
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {/* Top Sky & Switchable Animated Mosque Backdrop Hero Artwork */}
        {(() => {
          const requestedMotion = effectiveMosqueBg.motionEffect || 'auto';
          const lightsMode = effectiveMosqueBg.mosqueLightsMode || 'on';
          const lanternsEnabled = effectiveMosqueBg.lanternsEnabled !== false;
          const lightsBrightness = Math.max(40, Math.min(140, effectiveMosqueBg.lightsBrightnessPct ?? 100)) / 100;
          const cloudsEnabled = effectiveMosqueBg.cloudsEnabled !== false;
          const starsEnabled = effectiveMosqueBg.starsEnabled !== false;
          const fountainEnabled = effectiveMosqueBg.fountainEnabled !== false;
          const lightningMode = effectiveMosqueBg.lightningMode || 'auto';
          const floatingPopupsEnabled = effectiveMosqueBg.floatingPopupsEnabled !== false;
          const birdSpecies = effectiveMosqueBg.birdSpecies || 'mixed';
          const birdCount = Math.max(1, Math.min(14, effectiveMosqueBg.birdCount ?? 6));
          const birdSize = effectiveMosqueBg.birdSize || 'sm';
          const birdSizeMult = birdSize === 'sm' ? 0.62 : birdSize === 'lg' ? 1.05 : 0.82;
          const perchOnMinaret = effectiveMosqueBg.birdsPerchOnMinaret !== false;

          const skyCreatureMode =
            effectiveMosqueBg.skyCreatureMode ||
            (effectiveMosqueBg.butterfliesEnabled && effectiveMosqueBg.birdsEnabled !== false
              ? 'both'
              : effectiveMosqueBg.butterfliesEnabled
                ? 'butterflies'
                : effectiveMosqueBg.birdsEnabled === false
                  ? 'none'
                  : 'birds');
          const showBirdsLayer =
            skyCreatureMode === 'birds' || skyCreatureMode === 'both';
          const butterfliesEnabled =
            skyCreatureMode === 'butterflies' || skyCreatureMode === 'both';
          const butterflyCount = Math.max(1, Math.min(12, effectiveMosqueBg.butterflyCount ?? 4));
          const butterflySize = effectiveMosqueBg.butterflySize || 'sm';
          const butterflySizeMult = butterflySize === 'sm' ? 0.68 : butterflySize === 'lg' ? 1.15 : 0.9;
          const butterflyPalette = effectiveMosqueBg.butterflyPalette || 'mixed';

          const isNightishScene =
            lightsMode === 'off_for_moon' ||
            effectiveMosqueBg.selectedId.includes('night') ||
            effectiveMosqueBg.selectedId.includes('twilight') ||
            effectiveMosqueBg.selectedId.includes('kaaba') ||
            effectiveMosqueBg.selectedId.includes('mihrab') ||
            effectiveMosqueBg.selectedId.includes('lantern') ||
            isDarkTheme;
          const resolvedMotion: MosqueMotionEffect =
            requestedMotion === 'auto'
              ? effectiveMosqueBg.selectedId.includes('rain')
                ? 'rain'
                : effectiveMosqueBg.selectedId.includes('blossom')
                  ? 'petals'
                  : effectiveMosqueBg.selectedId.includes('fireflies')
                    ? 'fireflies'
                    : effectiveMosqueBg.selectedId.includes('lantern')
                      ? 'lanterns'
                      : effectiveMosqueBg.selectedId.includes('crescent_mist')
                        ? 'crescent_mist'
                        : effectiveMosqueBg.selectedId.includes('sacred')
                          ? 'sacred_geometry'
                          : isNightishScene
                            ? 'stars'
                            : 'clouds'
              : requestedMotion;
          const motionFactor = effectiveMosqueBg.motionSpeed === 'normal' ? 0.65 : 1;
          const heroMinH = effectiveMosqueBg.heightPx ?? (activeMosqueImageUrl ? 295 : 270);
          const lightningActive =
            lightningMode === 'on' ||
            (lightningMode === 'auto' &&
              Boolean(
                weatherData?.isRaining ||
                  (typeof weatherData?.weatherCode === 'number' && weatherData.weatherCode >= 95)
              ));

          const flyingCount = Math.max(1, Math.min(10, Math.ceil(birdCount * 0.65)));
          const perchCount = perchOnMinaret ? Math.min(4, Math.max(1, birdCount - flyingCount + 2)) : 0;

          const resolveBirdPalette = (
            idx: number
          ): {
            bodyTop: string;
            bodyBelly: string;
            wingTip: string;
            beak: string;
            forkedTail: boolean;
            wideRaptor: boolean;
            crest?: boolean;
          } => {
            const species =
              birdSpecies === 'mixed'
                ? (['dove', 'swallow', 'sparrow', 'seagull', 'falcon'] as const)[idx % 5]
                : birdSpecies;
            switch (species) {
              case 'dove':
                return {
                  bodyTop: '#F8FAFC',
                  bodyBelly: '#CBD5E1',
                  wingTip: '#94A3B8',
                  beak: '#F59E0B',
                  forkedTail: false,
                  wideRaptor: false,
                };
              case 'swallow':
                return {
                  bodyTop: '#1E293B',
                  bodyBelly: '#E2E8F0',
                  wingTip: '#0F172A',
                  beak: '#334155',
                  forkedTail: true,
                  wideRaptor: false,
                };
              case 'sparrow':
                return {
                  bodyTop: '#92400E',
                  bodyBelly: '#FDE68A',
                  wingTip: '#451A03',
                  beak: '#D97706',
                  forkedTail: false,
                  wideRaptor: false,
                  crest: true,
                };
              case 'seagull':
                return {
                  bodyTop: '#F1F5F9',
                  bodyBelly: '#E2E8F0',
                  wingTip: '#334155',
                  beak: '#F97316',
                  forkedTail: false,
                  wideRaptor: true,
                };
              case 'falcon':
                return {
                  bodyTop: '#78350F',
                  bodyBelly: '#FDE68A',
                  wingTip: '#451A03',
                  beak: '#F59E0B',
                  forkedTail: false,
                  wideRaptor: true,
                  crest: true,
                };
            }
          };

          const resolveButterflyColors = (idx: number): { upper: string; lower: string; rim: string; spots: string } => {
            const scheme =
              butterflyPalette === 'mixed'
                ? (['monarch', 'morpho_blue', 'emerald_gold'] as const)[idx % 3]
                : butterflyPalette;
            switch (scheme) {
              case 'monarch':
                return { upper: '#F97316', lower: '#FBBF24', rim: '#1E293B', spots: '#FEF3C7' };
              case 'morpho_blue':
                return { upper: '#0EA5E9', lower: '#38BDF8', rim: '#0F172A', spots: '#E0F2FE' };
              case 'emerald_gold':
                return { upper: '#10B981', lower: '#FACC15', rim: '#064E3B', spots: '#FEF08A' };
            }
          };

          const landingSpots = activeMosqueImageUrl
            ? [
                { style: { bottom: '74px', left: '19%' }, delay: '0s', dur: 13.5 },
                { style: { bottom: '90px', right: '21%' }, delay: '-4.2s', dur: 15.2 },
                { style: { bottom: '78px', left: '49%' }, delay: '-8.6s', dur: 14.1 },
                { style: { bottom: '70px', right: '36%' }, delay: '-2.1s', dur: 16.0 },
              ]
            : [
                { style: { bottom: '128px', left: '15%' }, delay: '0s', dur: 13.5 },
                { style: { bottom: '144px', right: '15%' }, delay: '-4.4s', dur: 15.0 },
                { style: { bottom: '148px', left: '50%' }, delay: '-8.8s', dur: 14.2 },
                { style: { bottom: '124px', left: '26%' }, delay: '-2.3s', dur: 15.8 },
              ];

          return (
            <div
              className="relative px-4 sm:px-6 pt-4 overflow-hidden flex flex-col justify-between pb-3 transition-all duration-500"
              style={{
                minHeight: `${heroMinH}px`,
                background:
                  lightsMode === 'off_for_moon'
                    ? 'linear-gradient(180deg, #04091A 0%, #0B1938 56%, #13294B 86%, var(--bg-surface) 100%)'
                    : activeBackdropOption.gradientCss ||
                      'linear-gradient(180deg, var(--accent-primary) 0%, color-mix(in srgb, var(--accent-primary) 78%, var(--bg-surface-alt)) 72%, var(--bg-surface) 100%)',
              }}
            >
              {activeMosqueImageUrl && (
                <>
                  {isCustomMosqueVideo ? (
                    <video
                      src={activeMosqueImageUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className={`absolute inset-0 w-full h-full pointer-events-none select-none ${
                        lightsMode === 'flicker' ? 'animate-mosque-flicker' : ''
                      }`}
                      style={{
                        objectFit: effectiveMosqueBg.imageFit || 'cover',
                        objectPosition: `center ${effectiveMosqueBg.imagePosY ?? 50}%`,
                        filter: lightsMode === 'off_for_moon' ? 'brightness(0.45) contrast(1.08) saturate(0.75)' : undefined,
                      }}
                    />
                  ) : (
                    <img
                      src={activeMosqueImageUrl}
                      alt={activeBackdropOption.titleAr}
                      referrerPolicy="no-referrer"
                      className={`absolute inset-0 w-full h-full transition-all duration-500 ${
                        resolvedMotion !== 'none' ? 'animate-ken-burns' : ''
                      } ${
                        lightsMode === 'flicker' ? 'animate-mosque-flicker' : ''
                      }`}
                      style={{
                        objectFit: effectiveMosqueBg.imageFit || 'cover',
                        objectPosition: `center ${effectiveMosqueBg.imagePosY ?? 50}%`,
                        filter: lightsMode === 'off_for_moon' ? 'brightness(0.45) contrast(1.08) saturate(0.75)' : undefined,
                        animationDuration: motionFactor === 1 ? '26s' : '18s',
                      }}
                    />
                  )}
                  {resolvedMotion !== 'none' && (
                    <>
                      <div
                        aria-hidden="true"
                        className="absolute -inset-y-8 left-0 w-1/3 pointer-events-none animate-golden-shimmer"
                        style={{
                          background: 'linear-gradient(90deg, transparent 0%, rgba(253,230,138,0.18) 50%, transparent 100%)',
                          animationDuration: `${(8.5 * motionFactor).toFixed(1)}s`,
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="absolute -top-12 left-[-14%] w-[95%] h-40 rounded-full blur-3xl pointer-events-none animate-aurora-wave opacity-45"
                        style={{
                          background: isNightishScene
                            ? 'radial-gradient(ellipse, rgba(56,189,248,0.34) 0%, rgba(250,204,21,0.18) 50%, transparent 78%)'
                            : 'radial-gradient(ellipse, rgba(254,240,138,0.36) 0%, rgba(255,255,255,0.18) 52%, transparent 78%)',
                          animationDuration: `${(11 * motionFactor).toFixed(1)}s`,
                        }}
                      />
                    </>
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none transition-opacity duration-500"
                    style={{
                      background:
                        lightsMode === 'off_for_moon'
                          ? 'linear-gradient(180deg, rgba(4,9,26,0.72) 0%, rgba(11,25,56,0.58) 70%, rgba(15,23,42,0.72) 100%)'
                          : activeBackdropOption.scrimCss,
                      opacity:
                        lightsMode === 'off_for_moon'
                          ? 0.92
                          : Math.max(0.2, Math.min(1, (effectiveMosqueBg.scrimOpacity ?? 0.32) * 2.2)),
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-14 pointer-events-none"
                    style={{
                      background: 'linear-gradient(180deg, transparent 0%, var(--bg-surface) 100%)',
                    }}
                  />
                </>
              )}

              {/* Luminous Full Moon when Mosque Lights are Dimmed/Off for Moon Viewing */}
              {lightsMode === 'off_for_moon' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-7 left-[16%] sm:left-[20%] z-[6] animate-moon-glow"
                >
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center">
                    <div
                      className="absolute inset-0 rounded-full blur-xl"
                      style={{ background: 'radial-gradient(circle, rgba(224,242,254,0.65) 0%, rgba(186,230,253,0.18) 62%, transparent 100%)' }}
                    />
                    <svg viewBox="0 0 64 64" className="relative w-12 h-12 sm:w-14 sm:h-14 drop-shadow-[0_0_14px_rgba(248,250,252,0.85)]">
                      <defs>
                        <radialGradient id="fullMoonSurface" cx="35%" cy="32%" r="68%">
                          <stop offset="0%" stopColor="#FFFFFF" />
                          <stop offset="65%" stopColor="#E2E8F0" />
                          <stop offset="100%" stopColor="#94A3B8" />
                        </radialGradient>
                      </defs>
                      <circle cx="32" cy="32" r="24" fill="url(#fullMoonSurface)" />
                      <circle cx="24" cy="24" r="4" fill="#CBD5E1" opacity="0.55" />
                      <circle cx="40" cy="36" r="5.5" fill="#94A3B8" opacity="0.4" />
                      <circle cx="29" cy="43" r="3" fill="#CBD5E1" opacity="0.45" />
                    </svg>
                  </div>
                </div>
              )}

              {/* Distant high-altitude photographic clouds receding cleanly behind mosque domes & minarets */}
              {cloudsEnabled && resolvedMotion !== 'none' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[30%] overflow-hidden z-[4]"
                  style={{
                    maskImage:
                      'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.68) 46%, rgba(0,0,0,0) 100%)',
                    WebkitMaskImage:
                      'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.68) 46%, rgba(0,0,0,0) 100%)',
                  }}
                >
                  <RealisticCloudsLayer
                    variant={lightningActive ? 'storm' : isNightishScene ? 'night' : 'sky'}
                    density="normal"
                    speedFactor={motionFactor === 1 ? 0.65 : 0.95}
                    skyOnly
                    distant
                  />
                </div>
              )}

              {/* Procedural Atmospheric Branching Lightning Overlay (Weather-Synced or Manual) */}
              {lightningActive && (
                <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden z-[7]">
                  <RealisticLightningCanvas
                    intervalMs={Math.round(5200 * motionFactor)}
                    intensity="normal"
                  />
                </div>
              )}

              {/* Animated Sky Overlay (Stars, Shooting Stars, Sun Rays, Dust Motes, Hanging Lanterns & Courtyard Shimmer) */}
              {resolvedMotion !== 'none' && (
                <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden z-[5]">
                  {starsEnabled &&
                    (resolvedMotion === 'stars' || (requestedMotion === 'auto' && isNightishScene) || lightsMode === 'off_for_moon') && (
                    <>
                      {HERO_STARS.map((st, idx) => (
                        <span
                          key={idx}
                          className="absolute animate-hero-star"
                          style={{
                            top: st.top,
                            left: st.left,
                            width: `${st.size}px`,
                            height: `${st.size}px`,
                            animationDelay: st.delay,
                            animationDuration: `${(3.8 * motionFactor).toFixed(1)}s`,
                          }}
                        >
                          <svg viewBox="0 0 24 24" className="w-full h-full drop-shadow-[0_0_6px_rgba(253,224,71,0.85)]">
                            <path
                              d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z"
                              fill="#FEF08A"
                            />
                          </svg>
                        </span>
                      ))}
                      {/* Diagonal Shooting Stars */}
                      <span
                        className="absolute top-[14%] right-[16%] w-24 h-[2px] rounded-full animate-shooting-star"
                        style={{
                          background: 'linear-gradient(90deg, #FEF9C3 0%, rgba(254,240,138,0.6) 40%, transparent 100%)',
                          boxShadow: '0 0 8px rgba(254,240,138,0.9)',
                          animationDelay: '1.2s',
                          animationDuration: `${(7.5 * motionFactor).toFixed(1)}s`,
                        }}
                      />
                      <span
                        className="hidden sm:block absolute top-[26%] right-[42%] w-20 h-[1.5px] rounded-full animate-shooting-star"
                        style={{
                          background: 'linear-gradient(90deg, #FFFFFF 0%, rgba(186,230,253,0.55) 45%, transparent 100%)',
                          boxShadow: '0 0 6px rgba(224,242,254,0.85)',
                          animationDelay: '-3.1s',
                          animationDuration: `${(9.2 * motionFactor).toFixed(1)}s`,
                        }}
                      />
                    </>
                  )}

                  {(resolvedMotion === 'sun_rays' || (requestedMotion === 'auto' && !isNightishScene)) && lightsMode !== 'off_for_moon' && (
                    <>
                      <div
                        className="absolute -top-10 left-[18%] w-24 h-[140%] animate-hero-ray"
                        style={{
                          background: 'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, transparent 78%)',
                          animationDuration: `${(9 * motionFactor).toFixed(1)}s`,
                        }}
                      />
                      <div
                        className="absolute -top-10 left-[52%] w-32 h-[140%] animate-hero-ray"
                        style={{
                          background: 'linear-gradient(180deg, rgba(253,230,138,0.18) 0%, transparent 75%)',
                          animationDelay: '-3.5s',
                          animationDuration: `${(10.5 * motionFactor).toFixed(1)}s`,
                        }}
                      />
                      {/* Floating Golden Dust Motes inside Sunbeams */}
                      {[
                        { left: '22%', top: '34%', size: 4, delay: '0s' },
                        { left: '28%', top: '52%', size: 3, delay: '-1.8s' },
                        { left: '48%', top: '28%', size: 4.5, delay: '-3.2s' },
                        { left: '56%', top: '48%', size: 3.5, delay: '-0.9s' },
                        { left: '63%', top: '62%', size: 3, delay: '-4.4s' },
                        { left: '37%', top: '42%', size: 3.5, delay: '-2.5s' },
                      ].map((mote, idx) => (
                        <span
                          key={`mote-${idx}`}
                          className="absolute rounded-full bg-amber-100/85 animate-dust-mote"
                          style={{
                            left: mote.left,
                            top: mote.top,
                            width: `${mote.size}px`,
                            height: `${mote.size}px`,
                            boxShadow: '0 0 8px rgba(253,230,138,0.85)',
                            animationDelay: mote.delay,
                            animationDuration: `${(6.5 * motionFactor).toFixed(1)}s`,
                          }}
                        />
                      ))}
                    </>
                  )}

                  {lanternsEnabled && (resolvedMotion === 'lantern_glow' || isNightishScene) && lightsMode !== 'off_for_moon' && (
                    <div style={{ opacity: lightsBrightness }}>
                      {resolvedMotion === 'lantern_glow' && (
                        <>
                          <div
                            className="absolute bottom-8 left-[22%] w-36 h-36 rounded-full animate-pulse"
                            style={{
                              background: 'radial-gradient(circle, rgba(251,191,36,0.34) 0%, transparent 70%)',
                            }}
                          />
                          <div
                            className="absolute bottom-10 right-[20%] w-40 h-40 rounded-full animate-pulse"
                            style={{
                              background: 'radial-gradient(circle, rgba(245,158,11,0.3) 0%, transparent 70%)',
                              animationDelay: '1.2s',
                            }}
                          />
                        </>
                      )}
                      {/* Brass Hanging Mosque Lantern — Left */}
                      <div
                        className={`absolute top-0 left-[6%] sm:left-[8%] flex flex-col items-center animate-lantern-sway opacity-90 ${
                          lightsMode === 'flicker' ? 'animate-mosque-flicker' : ''
                        }`}
                        style={{ animationDuration: `${(5.2 * motionFactor).toFixed(1)}s` }}
                      >
                        <div className="w-[1.5px] h-7 sm:h-10 bg-gradient-to-b from-amber-200/80 to-amber-500/80" />
                        <div className="relative flex items-center justify-center">
                          <div
                            className="absolute w-16 h-16 rounded-full blur-md animate-pulse"
                            style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.5) 0%, transparent 70%)' }}
                          />
                          <svg viewBox="0 0 36 56" className="relative w-7 h-11 drop-shadow-[0_2px_6px_rgba(245,158,11,0.5)]">
                            <circle cx="18" cy="4" r="2.5" fill="none" stroke="#FCD34D" strokeWidth="1.5" />
                            <path d="M11 13 L18 7 L25 13 Z" fill="#D97706" stroke="#FDE68A" strokeWidth="1" />
                            <path d="M10 15 L26 15 L24 38 L12 38 Z" fill="rgba(254,243,199,0.28)" stroke="#F59E0B" strokeWidth="1.4" />
                            <ellipse cx="18" cy="26" rx="4" ry="7" fill="#FEF08A" opacity="0.92" />
                            <path d="M18 15 V38 M11 26 H25" stroke="#B45309" strokeWidth="0.9" opacity="0.7" />
                            <path d="M12 38 L24 38 L18 48 Z" fill="#B45309" stroke="#FCD34D" strokeWidth="1" />
                          </svg>
                        </div>
                      </div>
                      {/* Brass Hanging Mosque Lantern — Right */}
                      <div
                        className={`hidden sm:flex absolute top-0 right-[6%] flex-col items-center animate-lantern-sway opacity-85 ${
                          lightsMode === 'flicker' ? 'animate-mosque-flicker' : ''
                        }`}
                        style={{ animationDelay: '-2.3s', animationDuration: `${(5.8 * motionFactor).toFixed(1)}s` }}
                      >
                        <div className="w-[1.5px] h-8 bg-gradient-to-b from-amber-200/80 to-amber-500/80" />
                        <div className="relative flex items-center justify-center">
                          <div
                            className="absolute w-14 h-14 rounded-full blur-md animate-pulse"
                            style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.45) 0%, transparent 70%)', animationDelay: '0.8s' }}
                          />
                          <svg viewBox="0 0 36 56" className="relative w-6 h-10 drop-shadow-[0_2px_6px_rgba(245,158,11,0.45)]">
                            <circle cx="18" cy="4" r="2.5" fill="none" stroke="#FCD34D" strokeWidth="1.5" />
                            <path d="M11 13 L18 7 L25 13 Z" fill="#D97706" stroke="#FDE68A" strokeWidth="1" />
                            <path d="M10 15 L26 15 L24 38 L12 38 Z" fill="rgba(254,243,199,0.26)" stroke="#F59E0B" strokeWidth="1.4" />
                            <ellipse cx="18" cy="26" rx="3.8" ry="6.5" fill="#FEF08A" opacity="0.9" />
                            <path d="M12 38 L24 38 L18 48 Z" fill="#B45309" stroke="#FCD34D" strokeWidth="1" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  )}

                  {resolvedMotion === 'rain' && (
                    <>
                      {Array.from({ length: 24 }, (_, idx) => (
                        <span
                          key={`hrain-${idx}`}
                          className="absolute w-[1.5px] rounded-full animate-weather-rain"
                          style={{
                            top: `${(idx * 9) % 28}%`,
                            left: `${((idx * 17 + 3) % 94) + 3}%`,
                            height: `${18 + (idx % 4) * 5}px`,
                            background: 'linear-gradient(180deg, transparent, rgba(186,230,253,0.9), #FFFFFF)',
                            opacity: 0.72,
                            animationDelay: `${-(idx * 0.14).toFixed(2)}s`,
                            animationDuration: `${(0.88 * motionFactor + (idx % 3) * 0.12).toFixed(2)}s`,
                          }}
                        />
                      ))}
                    </>
                  )}

                  {resolvedMotion === 'petals' && (
                    <>
                      {Array.from({ length: 16 }, (_, idx) => (
                        <span
                          key={`hpetal-${idx}`}
                          className="absolute animate-global-petal"
                          style={{
                            top: '-10%',
                            left: `${((idx * 19 + 4) % 92) + 4}%`,
                            width: `${8 + (idx % 3) * 2}px`,
                            height: `${5 + (idx % 2) * 2}px`,
                            borderRadius: '70% 30% 70% 30%',
                            backgroundColor: idx % 3 === 0 ? '#F9A8D4' : idx % 3 === 1 ? '#FDE68A' : '#A7F3D0',
                            boxShadow: '0 0 8px rgba(249,168,212,0.55)',
                            animationDelay: `${-(idx * 0.9).toFixed(2)}s`,
                            animationDuration: `${(10.5 * motionFactor + (idx % 4) * 1.2).toFixed(1)}s`,
                          }}
                        />
                      ))}
                    </>
                  )}

                  {resolvedMotion === 'sacred_geometry' && (
                    <>
                      <div
                        className="absolute -top-14 -left-14 w-56 h-56 opacity-30 animate-spin"
                        style={{ animationDuration: `${(52 * motionFactor).toFixed(0)}s` }}
                      >
                        <svg viewBox="0 0 200 200" className="w-full h-full">
                          <polygon
                            points="100,10 126,74 190,100 126,126 100,190 74,126 10,100 74,74"
                            fill="none"
                            stroke="#FDE047"
                            strokeWidth="2"
                          />
                          <polygon
                            points="100,28 152,48 172,100 152,152 100,172 48,152 28,100 48,48"
                            fill="none"
                            stroke="#FFFFFF"
                            strokeOpacity="0.65"
                            strokeWidth="1.5"
                          />
                          <circle cx="100" cy="100" r="64" fill="none" stroke="#FDE047" strokeDasharray="5 5" strokeWidth="1.2" />
                        </svg>
                      </div>
                      <div
                        className="hidden sm:block absolute -top-12 -right-12 w-48 h-48 opacity-25 animate-spin"
                        style={{ animationDuration: `${(64 * motionFactor).toFixed(0)}s`, animationDirection: 'reverse' }}
                      >
                        <svg viewBox="0 0 200 200" className="w-full h-full">
                          <polygon
                            points="100,14 130,70 186,100 130,130 100,186 70,130 14,100 70,70"
                            fill="none"
                            stroke="#FEF08A"
                            strokeWidth="2"
                          />
                          <circle cx="100" cy="100" r="46" fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1.4" />
                        </svg>
                      </div>
                    </>
                  )}

                  {resolvedMotion === 'lanterns' && (
                    <>
                      {Array.from({ length: 6 }, (_, idx) => (
                        <div
                          key={`hlant-${idx}`}
                          className="absolute top-0 flex flex-col items-center animate-crescent-sway pointer-events-none"
                          style={{
                            left: `${10 + idx * 15.5}%`,
                            animationDelay: `${-(idx * 0.55).toFixed(2)}s`,
                            animationDuration: `${(4.4 * motionFactor + (idx % 3) * 0.6).toFixed(1)}s`,
                          }}
                        >
                          <div
                            className="w-[1px]"
                            style={{
                              height: `${20 + (idx % 3) * 18}px`,
                              background: 'linear-gradient(180deg, transparent, #FDE047)',
                            }}
                          />
                          <div
                            className="w-4 h-6 rounded-b-lg rounded-t-sm border border-amber-300"
                            style={{
                              background: 'radial-gradient(circle at 50% 55%, #FEF9C3 0%, #F59E0B 70%, rgba(120,53,15,0.85) 100%)',
                              boxShadow: '0 0 18px rgba(251, 191, 36, 0.85)',
                            }}
                          />
                        </div>
                      ))}
                    </>
                  )}

                  {resolvedMotion === 'fireflies' && (
                    <>
                      {Array.from({ length: 18 }, (_, idx) => (
                        <span
                          key={`hff-${idx}`}
                          className="absolute rounded-full animate-dust-mote pointer-events-none"
                          style={{
                            bottom: `${((idx * 17 + 12) % 72) + 8}%`,
                            left: `${((idx * 21 + 6) % 88) + 5}%`,
                            width: `${4 + (idx % 3) * 2}px`,
                            height: `${4 + (idx % 3) * 2}px`,
                            backgroundColor: idx % 2 === 0 ? '#5EEAD4' : '#FDE047',
                            boxShadow: `0 0 14px ${idx % 2 === 0 ? '#5EEAD4' : '#FDE047'}`,
                            animationDelay: `${-(idx * 0.45).toFixed(2)}s`,
                            animationDuration: `${(4.2 * motionFactor + (idx % 4) * 0.8).toFixed(1)}s`,
                          }}
                        />
                      ))}
                    </>
                  )}

                  {resolvedMotion === 'crescent_mist' && (
                    <>
                      <div
                        className="absolute -top-8 left-1/2 -translate-x-1/2 w-64 h-36 rounded-full blur-2xl animate-global-aurora opacity-70 pointer-events-none"
                        style={{
                          background: 'radial-gradient(circle, rgba(254,243,199,0.34) 0%, rgba(56,189,248,0.18) 55%, transparent 80%)',
                        }}
                      />
                      {Array.from({ length: 3 }, (_, idx) => (
                        <div
                          key={`hcm-${idx}`}
                          className="absolute inset-x-[-10%] rounded-full blur-xl animate-hero-cloud pointer-events-none"
                          style={{
                            bottom: `${10 + idx * 18}%`,
                            height: '44px',
                            background: 'linear-gradient(90deg, transparent, rgba(254,243,199,0.24), rgba(167,243,208,0.18), transparent)',
                            animationDelay: `${-(idx * 2.5).toFixed(1)}s`,
                            animationDuration: `${(13 * motionFactor + idx * 2).toFixed(1)}s`,
                          }}
                        />
                      ))}
                    </>
                  )}

                  {/* Subtle Shimmering Courtyard Reflection Band */}
                  <div
                    className="absolute bottom-0 inset-x-0 h-14 animate-water-shimmer pointer-events-none"
                    style={{
                      background: isNightishScene
                        ? 'linear-gradient(180deg, transparent 0%, rgba(251,191,36,0.08) 55%, rgba(56,189,248,0.1) 100%)'
                        : 'linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.12) 60%, rgba(186,230,253,0.14) 100%)',
                      animationDuration: `${(4.6 * motionFactor).toFixed(1)}s`,
                    }}
                  />

                  {/* Courtyard Fountain Ripple Rings */}
                  {fountainEnabled && (
                    <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-24 h-6 flex items-center justify-center opacity-55">
                      <span className="absolute w-12 h-3 rounded-full border border-sky-200/70 animate-fountain-ripple" />
                      <span
                        className="absolute w-12 h-3 rounded-full border border-amber-200/55 animate-fountain-ripple"
                        style={{ animationDelay: '1.3s' }}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Toggleable Floating Hero Devotional Popup Badge */}
              {floatingPopupsEnabled && (
                <div
                  className="pointer-events-none absolute top-16 left-4 sm:left-6 z-[8] hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold text-white/95 shadow-sm animate-popup-float"
                  style={{
                    backgroundColor: 'rgba(15, 23, 42, 0.44)',
                    border: '1px solid rgba(255,255,255,0.26)',
                    backdropFilter: 'blur(6px)',
                    transform: `scale(${(effectiveMosqueBg.hudScalePct ?? 95) / 100})`,
                  }}
                >
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  <span>
                    {language === 'ar'
                      ? 'اذكر الله يذكرك'
                      : language === 'fr'
                        ? 'Invoquez Allah, Il se souviendra de vous'
                        : 'Remember Allah'}
                  </span>
                </div>
              )}

              {/* Small Realistic Wing-Flapping & Dynamic Fly-and-Land Birds (No Static Perched Birds) */}
              {showBirdsLayer && (
                <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden z-[6]">
                  {Array.from({ length: flyingCount }, (_, idx) => {
                    const pal = resolveBirdPalette(idx);
                    const isRightToLeft = idx % 2 === 1;
                    const topPct = 9 + ((idx * 9) % 32);
                    const duration = (16 + (idx % 4) * 3.2) * motionFactor;
                    const delay = -(idx * 2.9);
                    const widthPx = Math.round((pal.wideRaptor ? 21 : 16) * birdSizeMult);
                    const heightPx = Math.round(13 * birdSizeMult);

                    return (
                      <div
                        key={`fly-bird-${idx}`}
                        className={`absolute left-0 ${isRightToLeft ? 'animate-bird-glide-b' : 'animate-bird-glide-a'}`}
                        style={{
                          top: `${topPct}%`,
                          animationDelay: `${delay.toFixed(1)}s`,
                          animationDuration: `${duration.toFixed(1)}s`,
                        }}
                      >
                        <svg
                          viewBox="0 0 64 38"
                          style={{ width: `${widthPx}px`, height: `${heightPx}px` }}
                          className="drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.35)]"
                        >
                          <g className="animate-bird-wing" style={{ animationDuration: `${(0.44 * motionFactor).toFixed(2)}s`, animationDelay: '0.06s' }}>
                            <path
                              d="M27 21 C20 11, 12 6, 5 4 C11 10, 17 15, 22 21 Z"
                              fill={pal.wingTip}
                              opacity="0.78"
                            />
                          </g>
                          {pal.forkedTail ? (
                            <path d="M17 22 L4 17 L11 22 L4 27 Z" fill={pal.wingTip} />
                          ) : (
                            <path d="M18 21 L6 18 L5 23 L17 24 Z" fill={pal.wingTip} />
                          )}
                          <path
                            d="M16 21 C23 18, 35 17, 44 19 C47 20, 47 22, 43 23 C34 25, 22 25, 16 22 Z"
                            fill={pal.bodyTop}
                          />
                          <path
                            d="M21 22 C28 24, 37 24, 43 22 C41 24.5, 29 25.5, 21 24 Z"
                            fill={pal.bodyBelly}
                            opacity="0.88"
                          />
                          <circle cx="44" cy="18.5" r="2.7" fill={pal.bodyTop} />
                          <path d="M46.5 18 L51.5 19.3 L46.4 19.9 Z" fill={pal.beak} />
                          <g className="animate-bird-wing" style={{ animationDuration: `${(0.44 * motionFactor).toFixed(2)}s` }}>
                            <path
                              d={
                                pal.wideRaptor
                                  ? 'M29 20 C24 9, 16 2, 7 3 C11 8, 13 13, 19 20 C23 22, 27 22, 29 20 Z'
                                  : 'M31 20 C26 10, 19 4, 10 5 C13 10, 16 15, 22 20 C25 22, 29 22, 31 20 Z'
                              }
                              fill={pal.bodyTop}
                              stroke={pal.wingTip}
                              strokeWidth="0.6"
                            />
                          </g>
                        </svg>
                      </div>
                    );
                  })}

                  {/* Dynamic Fly-Down, Briefly Land on Minaret & Take Off Birds */}
                  {perchOnMinaret &&
                    landingSpots.slice(0, perchCount).map((spot, pIdx) => {
                      const pal = resolveBirdPalette(pIdx + 1);
                      const widthPx = Math.round(15 * birdSizeMult);
                      const heightPx = Math.round(12 * birdSizeMult);
                      return (
                        <div
                          key={`landing-bird-${pIdx}`}
                          className="absolute z-[15] animate-bird-fly-land"
                          style={{
                            ...spot.style,
                            animationDelay: spot.delay,
                            animationDuration: `${(spot.dur * motionFactor).toFixed(1)}s`,
                          }}
                        >
                          <svg
                            viewBox="0 0 64 38"
                            style={{ width: `${widthPx}px`, height: `${heightPx}px` }}
                            className="drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.35)]"
                          >
                            <path d="M18 21 L6 18 L5 23 L17 24 Z" fill={pal.wingTip} />
                            <path
                              d="M16 21 C23 18, 35 17, 44 19 C47 20, 47 22, 43 23 C34 25, 22 25, 16 22 Z"
                              fill={pal.bodyTop}
                            />
                            <path d="M21 22 C28 24, 37 24, 43 22 C41 24.5, 29 25.5, 21 24 Z" fill={pal.bodyBelly} />
                            <circle cx="44" cy="18.5" r="2.7" fill={pal.bodyTop} />
                            <path d="M46.5 18 L51.5 19.3 L46.4 19.9 Z" fill={pal.beak} />
                            <g className="animate-bird-wing" style={{ animationDuration: `${(0.48 * motionFactor).toFixed(2)}s` }}>
                              <path
                                d="M31 20 C26 10, 19 4, 10 5 C13 10, 16 15, 22 20 C25 22, 29 22, 31 20 Z"
                                fill={pal.bodyTop}
                                stroke={pal.wingTip}
                                strokeWidth="0.6"
                              />
                            </g>
                          </svg>
                        </div>
                      );
                    })}
                </div>
              )}

              {/* Animated Fluttering Courtyard & Sky Butterflies */}
              {butterfliesEnabled && (
                <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden z-[7]">
                  {Array.from({ length: butterflyCount }, (_, bIdx) => {
                    const bf = resolveButterflyColors(bIdx);
                    const rtl = bIdx % 2 === 1;
                    const topPct = 30 + ((bIdx * 11) % 44);
                    const duration = (13.5 + (bIdx % 4) * 2.8) * motionFactor;
                    const delay = -(bIdx * 2.4);
                    const sizePx = Math.round(24 * butterflySizeMult);
                    return (
                      <div
                        key={`butterfly-${bIdx}`}
                        className={`absolute left-0 ${rtl ? 'animate-butterfly-glide-b' : 'animate-butterfly-glide-a'}`}
                        style={{
                          top: `${topPct}%`,
                          animationDelay: `${delay.toFixed(1)}s`,
                          animationDuration: `${duration.toFixed(1)}s`,
                        }}
                      >
                        <svg
                          viewBox="0 0 36 32"
                          style={{ width: `${sizePx}px`, height: `${sizePx}px` }}
                          className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]"
                        >
                          <g className="animate-butterfly-wings" style={{ animationDelay: `${(bIdx * 0.08).toFixed(2)}s` }}>
                            {/* Left forewing & hindwing */}
                            <path d="M17 15 C11 5, 3 5, 4 13 C5 17, 11 18, 17 16 Z" fill={bf.upper} stroke={bf.rim} strokeWidth="0.9" />
                            <path d="M17 17 C10 18, 6 24, 11 27 C14 28, 16 23, 17 18 Z" fill={bf.lower} stroke={bf.rim} strokeWidth="0.9" />
                            <circle cx="9" cy="11" r="1.4" fill={bf.spots} opacity="0.9" />
                            <circle cx="11" cy="23" r="1" fill={bf.spots} opacity="0.85" />
                            {/* Right forewing & hindwing */}
                            <path d="M19 15 C25 5, 33 5, 32 13 C31 17, 25 18, 19 16 Z" fill={bf.upper} stroke={bf.rim} strokeWidth="0.9" />
                            <path d="M19 17 C26 18, 30 24, 25 27 C22 28, 20 23, 19 18 Z" fill={bf.lower} stroke={bf.rim} strokeWidth="0.9" />
                            <circle cx="27" cy="11" r="1.4" fill={bf.spots} opacity="0.9" />
                            <circle cx="25" cy="23" r="1" fill={bf.spots} opacity="0.85" />
                          </g>
                          {/* Slender thorax & antennae */}
                          <rect x="17.1" y="11" width="1.8" height="12" rx="0.9" fill={bf.rim} />
                          <path d="M17.5 11 Q14 7 12.5 6 M18.5 11 Q22 7 23.5 6" stroke={bf.rim} strokeWidth="0.8" fill="none" strokeLinecap="round" />
                        </svg>
                      </div>
                    );
                  })}
                </div>
              )}

          {/* Hanging Brass Crescent — Long-press to Move / Resize / Change Shape; Tap or Pull to toggle Hijri / Ramadan */}
          {effectiveMosqueBg.crescentVisible !== false && (() => {
            const cX = effectiveMosqueBg.crescentX ?? 38;
            const cCord = effectiveMosqueBg.crescentCordPx ?? 30;
            const cScale = effectiveMosqueBg.crescentScale ?? 1;
            const cShape = effectiveMosqueBg.crescentShape || 'classic_medallion';
            return (
              <div
                className="absolute top-0 z-30 flex flex-col items-center select-none touch-none cursor-grab active:cursor-grabbing"
                style={{ insetInlineEnd: `${cX}%` }}
                role="button"
                tabIndex={0}
                aria-label={
                  crescentMode === 'hijri_day'
                    ? `اليوم ${hijriDayBadge} هجري — انقر للتبديل أو اضغط مطولاً لتخصيص الهلال`
                    : `باقي ${ramadanInfo.daysUntil} يوماً على رمضان — انقر للتبديل أو اضغط مطولاً لتخصيص الهلال`
                }
                title={
                  language === 'ar'
                    ? 'انقر لتبديل التاريخ • اضغط مطولاً لتحريك الهلال وتغيير شكله وحجمه'
                    : 'Tap to toggle • Long-press to customize crescent shape, position & size'
                }
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  crescentLongPressedRef.current = false;
                  crescentDragRef.current = { startY: e.clientY, dragged: false };
                  if (crescentLongPressRef.current) window.clearTimeout(crescentLongPressRef.current);
                  crescentLongPressRef.current = window.setTimeout(() => {
                    crescentLongPressedRef.current = true;
                    setCrescentEditorOpen(true);
                  }, 520);
                }}
                onPointerMove={(e) => {
                  if (!crescentDragRef.current) return;
                  const dy = Math.max(0, Math.min(28, e.clientY - crescentDragRef.current.startY));
                  if (dy > 6) {
                    crescentDragRef.current.dragged = true;
                    if (crescentLongPressRef.current) {
                      window.clearTimeout(crescentLongPressRef.current);
                      crescentLongPressRef.current = null;
                    }
                  }
                  setCrescentPullY(dy);
                }}
                onPointerUp={(e) => {
                  if (crescentLongPressRef.current) {
                    window.clearTimeout(crescentLongPressRef.current);
                    crescentLongPressRef.current = null;
                  }
                  if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                    e.currentTarget.releasePointerCapture(e.pointerId);
                  }
                  const wasPullToggle = crescentPullY >= 12 || !crescentDragRef.current?.dragged;
                  crescentDragRef.current = null;
                  setCrescentPullY(0);
                  if (!crescentLongPressedRef.current && wasPullToggle) {
                    setCrescentMode((m) => (m === 'hijri_day' ? 'ramadan_countdown' : 'hijri_day'));
                  }
                }}
                onPointerCancel={() => {
                  if (crescentLongPressRef.current) {
                    window.clearTimeout(crescentLongPressRef.current);
                    crescentLongPressRef.current = null;
                  }
                  crescentDragRef.current = null;
                  setCrescentPullY(0);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setCrescentEditorOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setCrescentMode((m) => (m === 'hijri_day' ? 'ramadan_countdown' : 'hijri_day'));
                  }
                }}
              >
                <span
                  aria-hidden="true"
                  className="w-3 h-1.5 rounded-b-full shadow-xs"
                  style={{ background: 'linear-gradient(180deg, #fde68a, #d97706)' }}
                />
                <div
                  className="flex flex-col items-center animate-crescent-sway origin-top transition-transform duration-150"
                  style={{ transform: `translateY(${crescentPullY}px) scale(${cScale})` }}
                >
                  <span
                    className="w-0.5 rounded-full transition-all"
                    style={{
                      height: `${cCord + Math.round(crescentPullY * 0.55)}px`,
                      background: 'linear-gradient(180deg, rgba(253,230,138,0.65), #f59e0b)',
                    }}
                  />
                  <div className="relative w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] -mt-1">
                    <svg viewBox="0 0 64 64" className="w-full h-full">
                      <defs>
                        <linearGradient id="brassCrescentGrad" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#fde68a" />
                          <stop offset="50%" stopColor="#f59e0b" />
                          <stop offset="100%" stopColor="#b45309" />
                        </linearGradient>
                      </defs>
                      <circle cx="32" cy="6" r="3" fill="none" stroke="#fde68a" strokeWidth="1.8" />
                      {cShape === 'ornate_hilal' && (
                        <>
                          <circle cx="32" cy="34" r="24" fill="rgba(12, 30, 56, 0.72)" stroke="url(#brassCrescentGrad)" strokeWidth="1.5" strokeDasharray="3 2" />
                          <path d="M39 12 A21 21 0 1 0 53 45 A16 16 0 1 1 39 12 Z" fill="url(#brassCrescentGrad)" />
                        </>
                      )}
                      {cShape === 'star_hilal' && (
                        <>
                          <circle cx="32" cy="34" r="24" fill="rgba(15, 23, 42, 0.8)" stroke="#38bdf8" strokeWidth="2.2" />
                          <path d="M35 14 A18 18 0 1 0 49 44 A14 14 0 1 1 35 14 Z" fill="url(#brassCrescentGrad)" />
                          <polygon points="46,19 48,23 52,23 49,26 50,30 46,28 42,30 43,26 40,23 44,23" fill="#fef08a" />
                        </>
                      )}
                      {cShape === 'fatimid_lantern' && (
                        <>
                          <polygon points="32,10 52,24 46,54 18,54 12,24" fill="rgba(24, 24, 48, 0.82)" stroke="url(#brassCrescentGrad)" strokeWidth="2.2" />
                          <circle cx="32" cy="35" r="14" fill="rgba(245,158,11,0.2)" />
                        </>
                      )}
                      {cShape === 'royal_ring' && (
                        <>
                          <circle cx="32" cy="34" r="25" fill="rgba(6, 78, 59, 0.84)" stroke="url(#brassCrescentGrad)" strokeWidth="2.6" />
                          <circle cx="32" cy="34" r="20" fill="none" stroke="#fde68a" strokeWidth="1" />
                        </>
                      )}
                      {cShape === 'classic_medallion' && (
                        <>
                          <circle cx="32" cy="34" r="24" fill="rgba(15, 23, 42, 0.76)" stroke="url(#brassCrescentGrad)" strokeWidth="2.4" />
                          <path d="M36 13 A19 19 0 1 0 51 43 A14.5 14.5 0 1 1 36 13 Z" fill="url(#brassCrescentGrad)" opacity="0.95" />
                        </>
                      )}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pt-1.5 text-center leading-none">
                      {crescentMode === 'hijri_day' ? (
                        <>
                          <span className="text-[13px] sm:text-[14px] font-black text-white tabular-nums drop-shadow">
                            {formatDigits(ramadanInfo.currentHijriDay)}
                          </span>
                          <span className="text-[7.5px] sm:text-[8px] font-bold text-amber-200 mt-0.5">
                            {language === 'ar' ? 'هجري' : 'Hijri'}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="text-[11px] sm:text-[12px] font-black text-amber-300 tabular-nums drop-shadow">
                            {ramadanInfo.isRamadanNow
                              ? (language === 'ar' ? 'رمضان' : 'Now!')
                              : formatDigits(ramadanInfo.daysUntil)}
                          </span>
                          <span className="text-[7px] sm:text-[7.5px] font-bold text-white/95 mt-0.5">
                            {ramadanInfo.isRamadanNow
                              ? (language === 'ar' ? 'كريم!' : 'Mubarak')
                              : (language === 'ar' ? 'لرمضان' : 'to Ram.')}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Inline Crescent Studio Editor Popover (opened on Long-Press) */}
          {crescentEditorOpen && (
            <div
              role="dialog"
              aria-label={language === 'ar' ? 'تخصيص الهلال المعلق' : 'Customize Hanging Crescent'}
              className="relative z-40 mt-2 mx-auto w-full max-w-md rounded-2xl p-3.5 shadow-2xl space-y-2.5 animate-page-pop"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1.5px solid var(--accent-gold)',
                color: 'var(--text-primary)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                  {language === 'ar' ? 'تخصيص الهلال المعلق (الموقع والشكل والحجم)' : 'Crescent Shape, Position & Size'}
                </span>
                <button
                  type="button"
                  onClick={() => setCrescentEditorOpen(false)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: 'var(--bg-surface-alt)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {([
                  { id: 'classic_medallion', ar: 'الهلال الميدالية' },
                  { id: 'ornate_hilal', ar: 'هلال مزخرف' },
                  { id: 'star_hilal', ar: 'هلال ونجمة' },
                  { id: 'fatimid_lantern', ar: 'فانوس فاطمي' },
                  { id: 'royal_ring', ar: 'خاتم ملكي' },
                ] as Array<{ id: CrescentShapeId; ar: string }>).map((s) => {
                  const active = (effectiveMosqueBg.crescentShape || 'classic_medallion') === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => updateMosqueBg({ ...effectiveMosqueBg, crescentShape: s.id })}
                      className="px-2.5 py-1 rounded-xl text-[11px] font-bold"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                      }}
                    >
                      {s.ar}
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                <label className="flex flex-col gap-1">
                  <span>{language === 'ar' ? 'الموضع الأفقي' : 'Position X'}</span>
                  <input
                    type="range"
                    min={5}
                    max={88}
                    value={effectiveMosqueBg.crescentX ?? 38}
                    onChange={(e) => updateMosqueBg({ ...effectiveMosqueBg, crescentX: Number(e.target.value) })}
                    className="accent-[var(--accent-primary)]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span>{language === 'ar' ? 'الحجم والمقاس' : 'Scale'}</span>
                  <input
                    type="range"
                    min={65}
                    max={160}
                    value={Math.round((effectiveMosqueBg.crescentScale ?? 1) * 100)}
                    onChange={(e) => updateMosqueBg({ ...effectiveMosqueBg, crescentScale: Number(e.target.value) / 100 })}
                    className="accent-[var(--accent-primary)]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span>{language === 'ar' ? 'طول الخيط' : 'Cord'}</span>
                  <input
                    type="range"
                    min={12}
                    max={110}
                    value={effectiveMosqueBg.crescentCordPx ?? 30}
                    onChange={(e) => updateMosqueBg({ ...effectiveMosqueBg, crescentCordPx: Number(e.target.value) })}
                    className="accent-[var(--accent-primary)]"
                  />
                </label>
              </div>
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => updateMosqueBg({ ...effectiveMosqueBg, crescentVisible: false })}
                  className="text-[11px] font-bold px-2.5 py-1 rounded-lg"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
                >
                  {language === 'ar' ? 'إخفاء الهلال' : 'Hide Crescent'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateMosqueBg({
                      ...effectiveMosqueBg,
                      crescentX: 38,
                      crescentCordPx: 30,
                      crescentScale: 1,
                      crescentShape: 'classic_medallion',
                    })
                  }
                  className="text-[11px] font-bold"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  {language === 'ar' ? 'افتراضي' : 'Reset'}
                </button>
              </div>
            </div>
          )}

          {/* Top Action Bar inside Hero */}
          <div className="relative z-20 flex items-center justify-between gap-1.5 flex-nowrap">
            <div className="flex items-center gap-1.5 flex-nowrap min-w-0">
              <button
                type="button"
                onClick={onOpenLauncher}
                aria-label={language === 'ar' ? 'كل الأقسام' : 'All Sections'}
                className="min-h-[38px] sm:min-h-[42px] px-2.5 sm:px-3 py-1.5 rounded-2xl flex items-center gap-1.5 text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 transition-transform active:scale-95 shadow-xs"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <LayoutGrid className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                <span>{language === 'ar' ? 'كل الأقسام' : language === 'fr' ? 'Sections' : 'All Sections'}</span>
              </button>

              {/* Standalone Quick Radio Launcher Tile */}
              <button
                type="button"
                onClick={() => onNavigate({ kind: 'tool', tool: 'radio_live' })}
                aria-label={language === 'ar' ? 'الراديو المباشر' : 'Live Radio'}
                className="min-h-[38px] sm:min-h-[42px] px-2.5 sm:px-3 py-1.5 rounded-2xl flex items-center gap-1.5 text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 transition-transform active:scale-95 shadow-xs"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1.5px solid var(--accent-primary)',
                }}
              >
                <Radio className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                <span className="sm:hidden">{language === 'ar' ? 'الراديو' : 'Radio'}</span>
                <span className="hidden sm:inline">{language === 'ar' ? 'الراديو المباشر' : 'Radio'}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setHudEditorOpen((v) => !v)}
                aria-label={language === 'ar' ? 'إعدادات انبثاقات الخلفية' : 'Hero Overlay Settings'}
                title={language === 'ar' ? 'تحكم في إظهار وحجم وموضع الانبثاقات والهلال' : 'Customize Hero Overlays'}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center shadow-xs transition-transform active:scale-95"
                style={{
                  backgroundColor: hudEditorOpen ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: hudEditorOpen ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <Sliders className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ kind: 'reminders' })}
                aria-label={language === 'ar' ? 'التنبيهات' : 'Notifications'}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center shadow-xs transition-transform active:scale-95"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--accent-gold)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>

          {/* Inline Background Graphics & Lighting Studio Popover */}
          {hudEditorOpen && (
            <div
              className="relative z-40 my-2 mx-auto w-full max-w-xl rounded-2xl p-3.5 shadow-xl space-y-3 animate-page-pop max-h-[68vh] overflow-y-auto"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1.5px solid var(--accent-primary)',
                color: 'var(--text-primary)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                  {language === 'ar'
                    ? 'استوديو التحكم في رسومات المسجد (الطيور، الفراشات، الأنوار والمؤثرات)'
                    : language === 'fr'
                      ? 'Studio Graphique Mosquée (Oiseaux, Papillons, Lumières)'
                      : 'Mosque Background Graphics Studio'}
                </span>
                <button
                  type="button"
                  onClick={() => setHudEditorOpen(false)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--bg-surface-alt)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Exclusive Sky Creature Selector: Either Birds OR Butterflies OR Both OR None */}
              <div className="rounded-xl p-2 space-y-1.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <span className="text-[11px] font-bold block" style={{ color: 'var(--text-primary)' }}>
                  {language === 'ar' ? 'اختيار كائنات سماء المسجد (إما الطيور أو الفراشات):' : language === 'fr' ? 'Créatures du ciel (Oiseaux ou Papillons) :' : 'Mosque Sky Creatures:'}
                </span>
                <div className="flex flex-wrap gap-1">
                  {([
                    { id: 'birds', ar: 'الطيور فقط', fr: 'Oiseaux seuls', en: 'Birds Only' },
                    { id: 'butterflies', ar: 'الفراشات فقط', fr: 'Papillons seuls', en: 'Butterflies Only' },
                    { id: 'both', ar: 'كلاهما معاً', fr: 'Les deux', en: 'Both' },
                    { id: 'none', ar: 'بدون', fr: 'Aucun', en: 'None' },
                  ] as const).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        updateMosqueBg({
                          ...effectiveMosqueBg,
                          skyCreatureMode: m.id,
                          birdsEnabled: m.id === 'birds' || m.id === 'both',
                          butterfliesEnabled: m.id === 'butterflies' || m.id === 'both',
                        })
                      }
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold"
                      style={{
                        backgroundColor: skyCreatureMode === m.id ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: skyCreatureMode === m.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                      }}
                    >
                      {m[language]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Core Visual Graphics Layer Toggles (Add / Remove Elements) */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  {
                    active: showBirdsLayer,
                    label: { ar: 'الطيور الحقيقية', fr: 'Oiseaux', en: 'Birds' },
                    toggle: () =>
                      updateMosqueBg({
                        ...effectiveMosqueBg,
                        skyCreatureMode: showBirdsLayer ? (butterfliesEnabled ? 'butterflies' : 'none') : (butterfliesEnabled ? 'both' : 'birds'),
                        birdsEnabled: !showBirdsLayer,
                      }),
                  },
                  {
                    active: butterfliesEnabled,
                    label: { ar: 'الفراشات', fr: 'Papillons', en: 'Butterflies' },
                    toggle: () =>
                      updateMosqueBg({
                        ...effectiveMosqueBg,
                        skyCreatureMode: butterfliesEnabled ? (showBirdsLayer ? 'birds' : 'none') : (showBirdsLayer ? 'both' : 'butterflies'),
                        butterfliesEnabled: !butterfliesEnabled,
                      }),
                  },
                  {
                    active: lanternsEnabled,
                    label: { ar: 'الفوانيس', fr: 'Lanternes', en: 'Lanterns' },
                    toggle: () => updateMosqueBg({ ...effectiveMosqueBg, lanternsEnabled: !lanternsEnabled }),
                  },
                  {
                    active: cloudsEnabled,
                    label: { ar: 'السحب', fr: 'Nuages', en: 'Clouds' },
                    toggle: () => updateMosqueBg({ ...effectiveMosqueBg, cloudsEnabled: !cloudsEnabled }),
                  },
                  {
                    active: starsEnabled,
                    label: { ar: 'النجوم', fr: 'Étoiles', en: 'Stars' },
                    toggle: () => updateMosqueBg({ ...effectiveMosqueBg, starsEnabled: !starsEnabled }),
                  },
                  {
                    active: fountainEnabled,
                    label: { ar: 'نافورة الصحن', fr: 'Fontaine', en: 'Fountain' },
                    toggle: () => updateMosqueBg({ ...effectiveMosqueBg, fountainEnabled: !fountainEnabled }),
                  },
                  {
                    active: floatingPopupsEnabled,
                    label: { ar: 'شعار الذكر', fr: 'Badge Dhikr', en: 'Dhikr Badge' },
                    toggle: () => updateMosqueBg({ ...effectiveMosqueBg, floatingPopupsEnabled: !floatingPopupsEnabled }),
                  },
                  {
                    active: effectiveMosqueBg.crescentVisible !== false,
                    label: { ar: 'الهلال المعلق', fr: 'Croissant', en: 'Crescent' },
                    toggle: () => updateMosqueBg({ ...effectiveMosqueBg, crescentVisible: !(effectiveMosqueBg.crescentVisible !== false) }),
                  },
                  {
                    active: effectiveMosqueBg.hudVisible !== false,
                    label: { ar: 'أزرار الخلفية', fr: 'Boutons HUD', en: 'HUD Bar' },
                    toggle: () => updateMosqueBg({ ...effectiveMosqueBg, hudVisible: !(effectiveMosqueBg.hudVisible !== false) }),
                  },
                ].map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={chip.toggle}
                    className="px-2.5 py-1 rounded-xl text-[11px] font-bold transition-colors"
                    style={{
                      backgroundColor: chip.active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                      color: chip.active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      border: `1px solid ${chip.active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    {chip.active ? `+ ${chip.label[language]}` : `× ${chip.label[language]}`}
                  </button>
                ))}
              </div>

              {/* Mosque Lights, Brightness & Lightning Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-xl p-2.5 space-y-1.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                  <div className="flex items-center justify-between">
                    <span className="font-bold flex items-center gap-1">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                      {language === 'ar' ? 'أنوار المسجد والقمر:' : language === 'fr' ? 'Lumières & Lune :' : 'Mosque Lights:'}
                    </span>
                    <span className="tabular-nums font-bold" style={{ color: 'var(--accent-gold)' }}>
                      {Math.round(lightsBrightness * 100)}%
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {([
                      { id: 'on', ar: 'أنوار مشغلة', fr: 'Allumées', en: 'Lights On' },
                      { id: 'off_for_moon', ar: 'ليلي مع القمر', fr: 'Mode Lune', en: 'Moon Night' },
                      { id: 'flicker', ar: 'وميض دافئ', fr: 'Scintillement', en: 'Warm Flicker' },
                    ] as const).map((lm) => (
                      <button
                        key={lm.id}
                        type="button"
                        onClick={() => updateMosqueBg({ ...effectiveMosqueBg, mosqueLightsMode: lm.id })}
                        className="px-2 py-1 rounded-lg font-bold"
                        style={{
                          backgroundColor: lightsMode === lm.id ? 'var(--accent-primary)' : 'var(--bg-surface)',
                          color: lightsMode === lm.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        }}
                      >
                        {lm[language]}
                      </button>
                    ))}
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={140}
                    value={Math.round(lightsBrightness * 100)}
                    onChange={(e) => updateMosqueBg({ ...effectiveMosqueBg, lightsBrightnessPct: Number(e.target.value) })}
                    className="w-full accent-[var(--accent-gold)]"
                  />
                </div>

                <div className="rounded-xl p-2.5 space-y-1.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                  <span className="font-bold flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-sky-500" />
                    {language === 'ar' ? 'البرق والمؤثرات الجوية:' : language === 'fr' ? 'Éclairs & Ciel :' : 'Lightning:'}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {([
                      { id: 'auto', ar: 'تلقائي حسب الجو', fr: 'Auto Météo', en: 'Auto' },
                      { id: 'on', ar: 'تشغيل البرق', fr: 'Activer', en: 'On' },
                      { id: 'off', ar: 'إيقاف', fr: 'Désactivé', en: 'Off' },
                    ] as const).map((lt) => (
                      <button
                        key={lt.id}
                        type="button"
                        onClick={() => updateMosqueBg({ ...effectiveMosqueBg, lightningMode: lt.id })}
                        className="px-2 py-1 rounded-lg font-bold"
                        style={{
                          backgroundColor: lightningMode === lt.id ? 'var(--accent-primary)' : 'var(--bg-surface)',
                          color: lightningMode === lt.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        }}
                      >
                        {lt[language]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bird Species, Count, Size & Minaret Perch Controls */}
              <div className="rounded-xl p-2.5 space-y-2 text-[11px]" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold flex items-center gap-1">
                    <Feather className="w-3.5 h-3.5 text-emerald-500" />
                    {language === 'ar' ? 'الطيور الحقيقية وحطّها على المنارات:' : language === 'fr' ? 'Oiseaux réalistes & minarets :' : 'Birds & Minaret Perching:'}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateMosqueBg({ ...effectiveMosqueBg, birdsPerchOnMinaret: !perchOnMinaret })}
                    className="px-2 py-0.5 rounded-lg font-bold"
                    style={{
                      backgroundColor: perchOnMinaret ? 'var(--accent-gold)' : 'var(--bg-surface)',
                      color: perchOnMinaret ? '#0F172A' : 'var(--text-secondary)',
                    }}
                  >
                    {perchOnMinaret
                      ? (language === 'ar' ? '✓ تحط على المنارات' : language === 'fr' ? '✓ Posés sur minarets' : '✓ Perch on Minarets')
                      : (language === 'ar' ? 'طيران فقط' : language === 'fr' ? 'En vol uniquement' : 'Flying Only')}
                  </button>
                </div>

                <div className="flex flex-wrap gap-1">
                  {([
                    { id: 'mixed', ar: 'طيور متنوعة', fr: 'Mixte', en: 'Mixed' },
                    { id: 'dove', ar: 'حمام الحرم', fr: 'Colombe', en: 'Dove' },
                    { id: 'swallow', ar: 'السنونو', fr: 'Hirondelle', en: 'Swallow' },
                    { id: 'sparrow', ar: 'العصافير', fr: 'Moineau', en: 'Sparrow' },
                    { id: 'seagull', ar: 'النورس', fr: 'Mouette', en: 'Seagull' },
                    { id: 'falcon', ar: 'الصقر', fr: 'Faucon', en: 'Falcon' },
                  ] as const).map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => updateMosqueBg({ ...effectiveMosqueBg, birdSpecies: sp.id, birdsEnabled: true })}
                      className="px-2 py-1 rounded-lg font-bold"
                      style={{
                        backgroundColor: birdSpecies === sp.id ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: birdSpecies === sp.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                      }}
                    >
                      {sp[language]}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="flex items-center gap-2">
                    <span>{language === 'ar' ? 'العدد' : language === 'fr' ? 'Nombre' : 'Count'} ({formatDigits(birdCount)}):</span>
                    <input
                      type="range"
                      min={1}
                      max={14}
                      value={birdCount}
                      onChange={(e) => updateMosqueBg({ ...effectiveMosqueBg, birdCount: Number(e.target.value), birdsEnabled: true })}
                      className="flex-1 accent-[var(--accent-primary)]"
                    />
                  </label>
                  <div className="flex items-center gap-1.5">
                    <span>{language === 'ar' ? 'الحجم:' : language === 'fr' ? 'Taille :' : 'Size:'}</span>
                    {(['sm', 'md', 'lg'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => updateMosqueBg({ ...effectiveMosqueBg, birdSize: sz })}
                        className="px-2 py-0.5 rounded-lg font-bold"
                        style={{
                          backgroundColor: birdSize === sz ? 'var(--accent-primary)' : 'var(--bg-surface)',
                          color: birdSize === sz ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        }}
                      >
                        {sz === 'sm' ? (language === 'ar' ? 'صغير' : 'S') : sz === 'lg' ? (language === 'ar' ? 'كبير' : 'L') : (language === 'ar' ? 'متوسط' : 'M')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Butterflies Count, Size & Wing Color Controls */}
              <div className="rounded-xl p-2.5 space-y-2 text-[11px]" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    {language === 'ar' ? 'التحكم في الفراشات الملونة:' : language === 'fr' ? 'Contrôle des papillons :' : 'Butterflies Control:'}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateMosqueBg({ ...effectiveMosqueBg, butterfliesEnabled: !butterfliesEnabled })}
                    className="px-2 py-0.5 rounded-lg font-bold"
                    style={{
                      backgroundColor: butterfliesEnabled ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: butterfliesEnabled ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    }}
                  >
                    {butterfliesEnabled
                      ? (language === 'ar' ? 'مفعّلة ✓' : language === 'fr' ? 'Activés ✓' : 'On')
                      : (language === 'ar' ? 'مخفية' : language === 'fr' ? 'Masqués' : 'Off')}
                  </button>
                </div>

                <div className="flex flex-wrap gap-1">
                  {([
                    { id: 'mixed', ar: 'ألوان متنوعة', fr: 'Multicolore', en: 'Mixed' },
                    { id: 'monarch', ar: 'برتقالي وذهبي', fr: 'Monarque Or', en: 'Monarch' },
                    { id: 'morpho_blue', ar: 'أزرق سماوي', fr: 'Bleu Morpho', en: 'Morpho Blue' },
                    { id: 'emerald_gold', ar: 'زمردي وذهبي', fr: 'Émeraude Or', en: 'Emerald Gold' },
                  ] as const).map((bp) => (
                    <button
                      key={bp.id}
                      type="button"
                      onClick={() => updateMosqueBg({ ...effectiveMosqueBg, butterflyPalette: bp.id, butterfliesEnabled: true })}
                      className="px-2 py-1 rounded-lg font-bold"
                      style={{
                        backgroundColor: butterflyPalette === bp.id ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: butterflyPalette === bp.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                      }}
                    >
                      {bp[language]}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="flex items-center gap-2">
                    <span>{language === 'ar' ? 'العدد' : language === 'fr' ? 'Nombre' : 'Count'} ({formatDigits(butterflyCount)}):</span>
                    <input
                      type="range"
                      min={1}
                      max={12}
                      value={butterflyCount}
                      onChange={(e) => updateMosqueBg({ ...effectiveMosqueBg, butterflyCount: Number(e.target.value), butterfliesEnabled: true })}
                      className="flex-1 accent-[var(--accent-primary)]"
                    />
                  </label>
                  <div className="flex items-center gap-1.5">
                    <span>{language === 'ar' ? 'الحجم:' : language === 'fr' ? 'Taille :' : 'Size:'}</span>
                    {(['sm', 'md', 'lg'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => updateMosqueBg({ ...effectiveMosqueBg, butterflySize: sz })}
                        className="px-2 py-0.5 rounded-lg font-bold"
                        style={{
                          backgroundColor: butterflySize === sz ? 'var(--accent-primary)' : 'var(--bg-surface)',
                          color: butterflySize === sz ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        }}
                      >
                        {sz === 'sm' ? (language === 'ar' ? 'صغير' : 'S') : sz === 'lg' ? (language === 'ar' ? 'كبير' : 'L') : (language === 'ar' ? 'متوسط' : 'M')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                <label className="flex flex-col gap-1">
                  <span>{language === 'ar' ? 'حجم الانبثاقات' : language === 'fr' ? 'Taille HUD' : 'HUD Size'} ({effectiveMosqueBg.hudScalePct ?? 95}%)</span>
                  <input
                    type="range"
                    min={72}
                    max={125}
                    value={effectiveMosqueBg.hudScalePct ?? 95}
                    onChange={(e) => updateMosqueBg({ ...effectiveMosqueBg, hudScalePct: Number(e.target.value) })}
                    className="accent-[var(--accent-primary)]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span>{language === 'ar' ? 'إزاحة عمودية' : language === 'fr' ? 'Décalage Y' : 'Vertical Move'}</span>
                  <input
                    type="range"
                    min={-28}
                    max={28}
                    value={effectiveMosqueBg.hudOffsetY ?? 0}
                    onChange={(e) => updateMosqueBg({ ...effectiveMosqueBg, hudOffsetY: Number(e.target.value) })}
                    className="accent-[var(--accent-primary)]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span>{language === 'ar' ? 'موضع المكان أفقياً' : language === 'fr' ? 'Position X' : 'Location X'}</span>
                  <input
                    type="range"
                    min={-80}
                    max={80}
                    value={effectiveMosqueBg.locationOffsetX ?? 0}
                    onChange={(e) => updateMosqueBg({ ...effectiveMosqueBg, locationOffsetX: Number(e.target.value) })}
                    className="accent-[var(--accent-primary)]"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Center Next Prayer Countdown & Clean Place Pill (never overlapped by bottom HUD pills) */}
          <div
            className="relative z-20 text-center mt-8 sm:mt-5 mb-2 transition-transform"
            style={{ transform: `translateY(${effectiveMosqueBg.hudOffsetY ?? 0}px)` }}
          >
            <div
              className="text-sm sm:text-base font-bold"
              style={{
                color: '#FFFFFF',
                textShadow: '0 2px 10px rgba(0,0,0,0.45)',
              }}
            >
              {language === 'ar'
                ? `${prayerScheduleStats.nextLabel} بعد`
                : language === 'fr'
                  ? `${prayerScheduleStats.nextLabel} dans`
                  : `${prayerScheduleStats.nextLabel} in`}
            </div>
            <div
              dir="ltr"
              className="text-4xl sm:text-5xl font-bold tracking-tight tabular-nums mt-0.5"
              style={{
                color: '#FFFFFF',
                textShadow: '0 3px 16px rgba(0,0,0,0.52)',
              }}
            >
              {formatDigits(prayerScheduleStats.countdown)}
            </div>

            <div
              className="mt-2.5 flex flex-wrap items-center justify-center gap-2 transition-transform"
              style={{ transform: `translateX(${effectiveMosqueBg.locationOffsetX ?? 0}px)` }}
            >
              <button
                type="button"
                onClick={() => setLocationModalOpen(true)}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-xs transition-transform active:scale-95"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                  transform: `scale(${(effectiveMosqueBg.hudScalePct ?? 95) / 100})`,
                }}
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-gold)' }} />
                <span>{activeCityLabel}</span>
              </button>
            </div>
          </div>

          {/* Crisp Classic Integrated White Mosque Architectural Skyline (Seamless with Sky & Card Base) */}
          {!activeMosqueImageUrl && (() => {
            const domeColor = activeBackdropOption.domeTint || 'var(--accent-gold)';
            const archAccent = activeBackdropOption.accentTint || 'var(--accent-primary)';
            const windowsLit = lightsMode !== 'off_for_moon';
            const windowCls = lightsMode === 'flicker' ? 'animate-mosque-flicker' : '';
            return (
              <svg
                viewBox="0 0 800 170"
                className="relative z-10 w-full max-w-2xl mx-auto block select-none mt-1 transition-all duration-500"
                style={{
                  filter: lightsMode === 'off_for_moon' ? 'brightness(0.55) contrast(1.05)' : undefined,
                }}
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="whiteMosqueWall" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
                    <stop offset="82%" stopColor="#F8FAFC" stopOpacity="0.98" />
                    <stop offset="100%" stopColor="var(--bg-surface)" stopOpacity="1" />
                  </linearGradient>
                </defs>

                <path d="M0 148 Q200 118 400 146 T800 136 L800 170 L0 170 Z" fill="rgba(255,255,255,0.28)" />
                <path d="M0 160 Q250 135 520 156 T800 148 L800 170 L0 170 Z" fill="var(--bg-surface)" />

                <rect x="86" y="42" width="22" height="118" fill="url(#whiteMosqueWall)" stroke="rgba(255,255,255,0.65)" strokeWidth="1" />
                <path d="M84 42 Q97 14 110 42 Z" fill={domeColor} />
                <rect x="82" y="42" width="30" height="6" rx="2" fill={archAccent} />
                <rect
                  x="93"
                  y="66"
                  width="8"
                  height="15"
                  rx="4"
                  className={windowCls}
                  fill={windowsLit ? '#FDE047' : '#1E293B'}
                  opacity={windowsLit ? '0.92' : '0.45'}
                />

                <rect x="135" y="46" width="128" height="116" rx="3" fill="url(#whiteMosqueWall)" stroke="#FFFFFF" strokeWidth="2" />
                <path d="M150 162 L150 90 Q199 54 248 90 L248 162 Z" fill={archAccent} opacity="0.16" />
                <path
                  d="M174 162 L174 114 Q199 90 224 114 L224 162 Z"
                  className={windowCls}
                  fill={windowsLit ? domeColor : '#334155'}
                  opacity={windowsLit ? '0.92' : '0.4'}
                />

                <path d="M445 86 Q520 6 595 86 Z" fill={domeColor} />
                <rect x="440" y="84" width="160" height="8" rx="3" fill={archAccent} />
                <line x1="520" y1="6" x2="520" y2="28" stroke={domeColor} strokeWidth="3" />
                <circle cx="520" cy="6" r="3" fill="#FFFFFF" />

                <rect x="263" y="88" width="384" height="74" fill="url(#whiteMosqueWall)" stroke="rgba(255,255,255,0.75)" strokeWidth="1.2" />
                {[286, 336, 386, 446, 488, 530, 572, 610].map((wx) => (
                  <path
                    key={wx}
                    d={`M${wx} 152 L${wx} 118 Q${wx + 11} 102 ${wx + 22} 118 L${wx + 22} 152 Z`}
                    className={windowCls}
                    fill={windowsLit ? '#FACC15' : '#1E293B'}
                    opacity={windowsLit ? '0.82' : '0.35'}
                  />
                ))}

                <rect x="670" y="24" width="26" height="138" fill="url(#whiteMosqueWall)" stroke="rgba(255,255,255,0.65)" strokeWidth="1" />
                <path d="M668 24 Q683 -2 698 24 Z" fill={domeColor} />
                <rect x="665" y="24" width="36" height="7" rx="2" fill={archAccent} />
                <rect
                  x="679"
                  y="54"
                  width="8"
                  height="16"
                  rx="4"
                  className={windowCls}
                  fill={windowsLit ? '#FDE047' : '#1E293B'}
                  opacity={windowsLit ? '0.92' : '0.45'}
                />
              </svg>
            );
          })()}

          {/* Bottom Flow HUD Controls Row (in layout flow so it NEVER covers the location pill!) */}
          {effectiveMosqueBg.hudVisible !== false && (
            <div
              className="relative z-20 mt-2 flex items-center justify-between gap-2 flex-wrap origin-bottom"
              style={{ transform: `scale(${(effectiveMosqueBg.hudScalePct ?? 95) / 100})` }}
            >
              <div className="flex items-center gap-1.5 flex-wrap">
                <div
                  className="min-h-[34px] px-1 py-0.5 rounded-2xl flex items-center gap-0.5 shadow-sm"
                  style={{
                    backgroundColor: activeMosqueImageUrl ? 'rgba(15, 23, 42, 0.48)' : 'rgba(15, 23, 42, 0.58)',
                    border: '1px solid rgba(255, 255, 255, 0.35)',
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      const idx = MOSQUE_HEADER_BACKDROPS.findIndex((b) => b.id === effectiveMosqueBg.selectedId);
                      const prevIdx = idx <= 0 ? MOSQUE_HEADER_BACKDROPS.length - 1 : idx - 1;
                      updateMosqueBg({ ...effectiveMosqueBg, selectedId: MOSQUE_HEADER_BACKDROPS[prevIdx].id });
                    }}
                    aria-label={language === 'ar' ? 'خلفية المسجد السابقة' : 'Previous Mosque Scene'}
                    className="w-6 h-6 rounded-xl flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMosqueGalleryOpen(true)}
                    aria-label={language === 'ar' ? 'خلفيات المسجد' : 'Mosque Scenes'}
                    className="px-1.5 py-0.5 rounded-xl flex items-center gap-1 text-[11px] font-bold text-white hover:bg-white/15 transition-colors whitespace-nowrap"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-amber-200" />
                    <span>{language === 'ar' ? 'المسجد' : 'Scene'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const idx = MOSQUE_HEADER_BACKDROPS.findIndex((b) => b.id === effectiveMosqueBg.selectedId);
                      const nextIdx = idx < 0 || idx >= MOSQUE_HEADER_BACKDROPS.length - 1 ? 0 : idx + 1;
                      updateMosqueBg({ ...effectiveMosqueBg, selectedId: MOSQUE_HEADER_BACKDROPS[nextIdx].id });
                    }}
                    aria-label={language === 'ar' ? 'خلفية المسجد التالية' : 'Next Mosque Scene'}
                    className="w-6 h-6 rounded-xl flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const cur = effectiveMosqueBg.motionEffect || 'auto';
                    const idx = MOTION_MODES.findIndex((m) => m.id === cur);
                    const nextMode = MOTION_MODES[(idx + 1) % MOTION_MODES.length].id;
                    updateMosqueBg({ ...effectiveMosqueBg, motionEffect: nextMode });
                  }}
                  className="min-h-[34px] px-2.5 py-1 rounded-2xl flex items-center gap-1 text-[11px] font-bold text-white shadow-sm hover:bg-black/45 transition-colors"
                  style={{
                    backgroundColor: 'rgba(15, 23, 42, 0.52)',
                    border: '1px solid rgba(255, 255, 255, 0.32)',
                    backdropFilter: 'blur(8px)',
                  }}
                  title={language === 'ar' ? 'تبديل حركة خلفية المسجد' : 'Cycle animated sky'}
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    {language === 'ar'
                      ? (MOTION_MODES.find((m) => m.id === (effectiveMosqueBg.motionEffect || 'auto'))?.labelAr ?? 'تلقائي')
                      : (MOTION_MODES.find((m) => m.id === (effectiveMosqueBg.motionEffect || 'auto'))?.labelEn ?? 'Auto')}
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => updateMosqueBg({ ...effectiveMosqueBg, hudVisible: false })}
                className="min-h-[30px] px-2.5 py-1 rounded-xl text-[10px] font-bold text-white/90 hover:text-white transition-colors"
                style={{
                  backgroundColor: 'rgba(15, 23, 42, 0.45)',
                  border: '1px solid rgba(255,255,255,0.22)',
                }}
              >
                {language === 'ar' ? 'إخفاء الأزرار' : 'Hide HUD'}
              </button>
            </div>
          )}
        </div>
          );
        })()}

        {/* Date Bar + 6 Prayer Columns + Midnight & Last Third */}
        <div className="px-4 sm:px-6 py-4 space-y-4">
          {/* Date & Quick Actions Row */}
          <div
            className="flex items-center justify-between gap-3 pb-3"
            style={{ borderBottom: '1px solid var(--border-subtle)' }}
          >
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'agenda' })}
              className="flex items-center gap-1.5 text-xs sm:text-sm font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              <ChevronRight className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              <span>{tebessaDates.hijri}</span>
            </button>

            <span className="text-xs sm:text-sm font-semibold tabular-nums" style={{ color: 'var(--text-secondary)' }}>
              {tebessaDates.gregorian}
            </span>

            <button
              type="button"
              onClick={() =>
                void handleCopyShare(
                  `${activeCityLabel} · ${tebessaDates.hijri}\nالفجر ${timings.Fajr} | الظهر ${timings.Dhuhr} | العصر ${timings.Asr} | المغرب ${timings.Maghrib} | العشاء ${timings.Isha}`
                )
              }
              aria-label={language === 'ar' ? 'مشاركة المواقيت' : 'Share timings'}
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          {/* 6 Prayer Times Columns */}
          <div className="grid grid-cols-6 gap-1 sm:gap-2 text-center">
            {prayerScheduleStats.order.map((p) => {
              const isNext = prayerScheduleStats.nextKey === p.key;
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => onNavigate({ kind: 'prayers', sub: 'times' })}
                  className="py-2 px-1 rounded-2xl flex flex-col items-center gap-1.5 transition-colors"
                  style={{
                    backgroundColor: isNext ? 'var(--accent-soft)' : 'transparent',
                    border: isNext ? '1px solid var(--accent-primary)' : '1px solid transparent',
                  }}
                >
                  <span
                    className="text-[11px] sm:text-xs font-bold truncate max-w-full"
                    style={{ color: isNext ? 'var(--accent-primary)' : 'var(--text-primary)' }}
                  >
                    {p.label[language]}
                  </span>
                  {prayerIcon(p.key)}
                  <span
                    dir="ltr"
                    className="text-[11px] sm:text-xs font-bold tabular-nums"
                    style={{ color: isNext ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
                  >
                    {formatDigits(timings[p.key])}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Midnight & Last Third of Night Strip */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 pt-1">
            <div
              className="px-4 py-1.5 rounded-xl text-xs font-bold tabular-nums flex items-center gap-1.5"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
            >
              <span>{language === 'ar' ? 'منتصف الليل :' : language === 'fr' ? 'Minuit :' : 'Midnight:'}</span>
              <span style={{ color: 'var(--accent-primary)' }}>{formatDigits(prayerScheduleStats.midnightTime)}</span>
            </div>

            <div
              className="px-4 py-1.5 rounded-xl text-xs font-bold tabular-nums flex items-center gap-1.5"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
            >
              <span>{language === 'ar' ? 'الثلث الأخير :' : language === 'fr' ? 'Dernier tiers :' : 'Last Third:'}</span>
              <span style={{ color: 'var(--accent-primary)' }}>{formatDigits(prayerScheduleStats.lastThirdTime)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Scrolling Announcements & Live Breaking News Ticker */}
      <div style={{ order: -9 }} className="space-y-2">
        <ScrollingTickerBanner
          language={language}
          broadcasts={broadcasts}
          fridayResponseHourEnabled={fridayResponseHourEnabled}
          morningEnabled={morningEnabled}
          eveningEnabled={eveningEnabled}
          sleepReminderEnabled={sleepReminderEnabled}
          isRaining={weatherData?.isRaining}
          maghribTime={timings.Maghrib}
          tickerSettings={tickerSettings}
          onUpdateTickerSettings={onUpdateTickerSettings}
          onOpenDeveloperSpace={
            hasDeveloperPortalAccess(accessRole)
              ? () => onNavigate({ kind: 'tool', tool: 'developer_space' })
              : undefined
          }
        />

        {tickerSettings?.showHomeNewsStrip === false && onUpdateTickerSettings && (
          <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-2xl border border-red-500/30 bg-red-500/10 text-xs">
            <span className="font-bold text-red-700 dark:text-red-300 flex items-center gap-1.5">
              <Newspaper className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'شريط الأخبار الرئيسي مخفي' : 'Home News Bar hidden'}</span>
            </span>
            <button
              type="button"
              onClick={() => onUpdateTickerSettings({ showHomeNewsStrip: true })}
              className="px-2.5 py-1 rounded-xl bg-red-600 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'إظهار شريط الأخبار' : 'Show News Bar'}</span>
            </button>
          </div>
        )}

        {tickerSettings?.showHomeNewsStrip !== false && (() => {
          const categorizedItems: Array<{ id: string; title: string; source: string }> = [];
          if (tickerSettings?.showBreakingNews !== false) {
            if (Array.isArray(tickerSettings?.breakingNewsItems)) {
              tickerSettings.breakingNewsItems.forEach((txt, i) => {
                const clean = txt.trim();
                if (clean) categorizedItems.push({ id: `home-brk-${i}`, title: `عاجل | ${clean}`, source: 'عاجل' });
              });
            }
            homeHeadlines.forEach((h) => categorizedItems.push({ id: h.id, title: h.title, source: h.source }));
          }
          if (tickerSettings?.showWorldNews !== false) {
            categorizedItems.push({
              id: 'home-wld-1',
              title:
                language === 'ar'
                  ? 'عالمية | تطورات الملاحة الجوية والبحرية الدولية والمؤتمرات الثقافية العالمية'
                  : language === 'fr'
                    ? 'MONDE | Trafic international et conférences culturelles'
                    : 'WORLD | Global aviation & cultural conferences update',
              source: language === 'ar' ? 'العالم' : 'World',
            });
          }
          if (tickerSettings?.showNationalNews !== false) {
            categorizedItems.push({
              id: 'home-nat-1',
              title:
                language === 'ar'
                  ? 'وطنية | تغطية شاملة لإذاعات 69 ولاية والبرامج الوطنية ومواعيد الصلاة والطقس'
                  : language === 'fr'
                    ? 'NATIONAL | Couverture des 69 radios régionales et programmes nationaux'
                    : 'NATIONAL | Regional radios & national schedules coverage',
              source: language === 'ar' ? 'وطني' : 'National',
            });
          }
          if (tickerSettings?.showLocalNews !== false) {
            categorizedItems.push({
              id: 'home-loc-1',
              title:
                language === 'ar'
                  ? 'محلية | متابعة حالة الطرقات المحلية والمساجد القريبة ونشرة الطقس لمدينتك'
                  : language === 'fr'
                    ? 'LOCAL | Météo locale, routes et mosquées voisines'
                    : 'LOCAL | Local roads, nearby mosques & city weather bulletin',
              source: language === 'ar' ? 'محلي' : 'Local',
            });
          }
          if (tickerSettings?.showSportsNews !== false) {
            categorizedItems.push({
              id: 'home-spt-1',
              title:
                language === 'ar'
                  ? 'رياضية | نتائج البطولات الرياضية وتحدي المشي اليومي 10 آلاف خطوة'
                  : language === 'fr'
                    ? 'SPORT | Compétitions en direct et objectif santé 10 000 pas'
                    : 'SPORTS | Live championships & daily 10k walking challenge',
              source: language === 'ar' ? 'رياضة' : 'Sports',
            });
          }
          if (tickerSettings?.showEconomicNews !== false) {
            categorizedItems.push({
              id: 'home-eco-1',
              title:
                language === 'ar'
                  ? 'اقتصادية | متابعة أسعار صرف العملات والذهب ومؤشر نصاب الزكاة المحدث'
                  : language === 'fr'
                    ? 'ÉCONOMIE | Devises, or et indice du Nisab de la Zakat'
                    : 'ECONOMY | Currency rates, gold price & updated Zakat Nisab',
              source: language === 'ar' ? 'اقتصاد' : 'Economy',
            });
          }

          const effectiveHeadlines =
            categorizedItems.length > 0
              ? categorizedItems
              : homeHeadlines.length > 0
                ? homeHeadlines
                : [{ id: 'fallback-news', title: 'تابع آخر الأخبار العاجلة والمحلية والعالمية عبر قسم الأخبار والجرائد', source: 'المرصد الإخباري' }];

          const marqueeItems = [...effectiveHeadlines, ...effectiveHeadlines];
          const newsSpeed = tickerSettings?.newsStripSpeed || 'normal';
          const baseDur = Math.max(28, effectiveHeadlines.length * 7);
          const tickerDurationSec =
            typeof tickerSettings?.newsStripDurationSeconds === 'number'
              ? tickerSettings.newsStripDurationSeconds
              : newsSpeed === 'fast'
                ? Math.max(16, Math.round(baseDur * 0.55))
                : newsSpeed === 'slow'
                  ? Math.round(baseDur * 1.75)
                  : baseDur;
          const isNewsPaused = Boolean(tickerSettings?.newsStripPaused || tickerSettings?.allBarsPaused);
          const nextSpeed: 'slow' | 'normal' | 'fast' =
            newsSpeed === 'normal' ? 'fast' : newsSpeed === 'fast' ? 'slow' : 'normal';
          const speedLabel =
            newsSpeed === 'fast'
              ? language === 'ar' ? 'سريع' : 'Fast'
              : newsSpeed === 'slow'
                ? language === 'ar' ? 'بطيء' : 'Slow'
                : language === 'ar' ? 'عادي' : 'Normal';
          return (
            <div className="space-y-1.5 min-w-0 max-w-full">
              <div
                className="rounded-2xl px-2.5 sm:px-3 py-2 flex items-center justify-between gap-1.5 sm:gap-2 shadow-sm overflow-hidden min-w-0 max-w-full"
                style={{
                  background: 'linear-gradient(90deg, rgba(153,27,27,0.96) 0%, rgba(185,28,28,0.94) 60%, rgba(127,29,29,0.97) 100%)',
                  border: '1px solid rgba(254,202,202,0.4)',
                  color: '#ffffff',
                }}
              >
                <button
                  type="button"
                  onClick={() => onNavigate({ kind: 'tool', tool: 'news' })}
                  className="px-2 sm:px-2.5 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-[11px] font-extrabold shrink-0 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <span className={`w-2 h-2 rounded-full bg-amber-300 ${isNewsPaused ? '' : 'animate-ping'}`} />
                  <Newspaper className="w-3.5 h-3.5 text-amber-200" />
                  <span>{language === 'ar' ? 'شريط الأخبار' : language === 'fr' ? 'Actu Live' : 'Breaking News'}</span>
                </button>

                <div
                  dir="ltr"
                  className="w-0 flex-1 min-w-0 overflow-hidden whitespace-nowrap"
                  onClick={() => onNavigate({ kind: 'tool', tool: 'news' })}
                >
                  <div
                    className={`inline-flex w-max items-center gap-6 cursor-pointer ${
                      language === 'ar' ? 'animate-ticker-rtl' : 'animate-ticker-ltr'
                    }`}
                    style={{
                      ['--ticker-duration' as string]: `${tickerDurationSec}s`,
                      animationDuration: `${tickerDurationSec}s`,
                      animationPlayState: isNewsPaused ? 'paused' : 'running',
                    }}
                  >
                    {marqueeItems.map((item, idx) => (
                      <button
                        key={`${item.id}-${idx}`}
                        type="button"
                        dir={language === 'ar' ? 'rtl' : 'ltr'}
                        onClick={() => onNavigate({ kind: 'tool', tool: 'news' })}
                        className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold hover:underline cursor-pointer shrink-0"
                      >
                        <span className="text-amber-300">✦</span>
                        <span>{item.title}</span>
                        <span className="text-[10px] opacity-80 font-normal">({item.source})</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {onUpdateTickerSettings && (
                    <>
                      <button
                        type="button"
                        onClick={() => onUpdateTickerSettings({ newsStripPaused: !tickerSettings?.newsStripPaused })}
                        title={isNewsPaused ? 'تشغيل شريط الأخبار' : 'إيقاف شريط الأخبار'}
                        className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
                        aria-label={isNewsPaused ? 'Play news strip' : 'Pause news strip'}
                      >
                        {isNewsPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateTickerSettings({ newsStripSpeed: nextSpeed, newsStripDurationSeconds: undefined })}
                        title="تبديل سرعة شريط الأخبار"
                        className="px-1.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[10px] font-extrabold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Gauge className="w-3 h-3 text-amber-200" />
                        <span className="hidden sm:inline">{speedLabel}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewsBarSettingsOpen((prev) => !prev)}
                        title="تخصيص مصادر شريط الأخبار"
                        className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
                        aria-label="News bar categories"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateTickerSettings({ showHomeNewsStrip: false })}
                        title="إخفاء شريط الأخبار"
                        className="p-1.5 rounded-lg bg-white/15 hover:bg-black/25 cursor-pointer"
                        aria-label="Hide home news strip"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {newsBarSettingsOpen && onUpdateTickerSettings && (
                <div
                  className="rounded-2xl border p-3 shadow-md space-y-2.5 text-xs animate-page-pop"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'rgba(185,28,28,0.45)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-red-700 dark:text-red-300">
                      {language === 'ar' ? 'تصنيفات وإعدادات شريط الأخبار بالرئيسية' : 'Home News Bar Categories'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setNewsBarSettingsOpen(false)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer"
                      style={{ backgroundColor: 'var(--bg-surface-alt)' }}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { key: 'showBreakingNews', ar: 'أخبار عاجلة', fr: 'Urgent', en: 'Breaking' },
                        { key: 'showWorldNews', ar: 'عالمية', fr: 'Monde', en: 'World' },
                        { key: 'showNationalNews', ar: 'وطنية', fr: 'National', en: 'National' },
                        { key: 'showLocalNews', ar: 'محلية', fr: 'Local', en: 'Local' },
                        { key: 'showSportsNews', ar: 'رياضية', fr: 'Sport', en: 'Sports' },
                        { key: 'showEconomicNews', ar: 'اقتصادية', fr: 'Économie', en: 'Economy' },
                      ] as const
                    ).map((cat) => {
                      const active = (tickerSettings?.[cat.key] ?? true) !== false;
                      return (
                        <button
                          key={cat.key}
                          type="button"
                          onClick={() => onUpdateTickerSettings({ [cat.key]: !active })}
                          className="px-2.5 py-1 rounded-xl text-[11px] font-bold cursor-pointer"
                          style={{
                            backgroundColor: active ? 'rgba(185,28,28,0.92)' : 'var(--bg-surface-alt)',
                            color: active ? '#ffffff' : 'var(--text-secondary)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        >
                          {active ? '✓ ' : ''}
                          {cat[language]}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onNavigate({ kind: 'tool', tool: 'news' })}
                      className="px-3 py-1 rounded-xl text-[11px] font-bold bg-red-600 text-white cursor-pointer"
                    >
                      {language === 'ar' ? 'فتح قسم الأخبار والجرائد الكامل ↗' : 'Open Full News Hub ↗'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateTickerSettings({ showHomeNewsStrip: false })}
                      className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-red-500/10 text-red-600 cursor-pointer"
                    >
                      {language === 'ar' ? 'إخفاء شريط الأخبار' : 'Hide Bar'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Interactive Home Awareness Banners & Quick Smart Alert Cards */}
        {(() => {
          const homeBanners: Array<{
            id: string;
            badge: string;
            title: string;
            subtitle: string;
            ctaLabel: string;
            gradient: string;
            route: PortalRoute;
          }> = [
            {
              id: 'banner-khatma',
              badge: 'لافتة الختمة القرآنية',
              title: 'وردك اليومي من القرآن الكريم في انتظارك',
              subtitle: `أنجزت اليوم ${formatDigits(quranPagesToday)} من أصل ${formatDigits(quranGoalPages)} صفحات — خصص ١٠ دقائق لتلاوة وتدبر آيات الله.`,
              ctaLabel: 'افتح المصحف والختمة',
              gradient: 'linear-gradient(135deg, #065F46 0%, #047857 55%, #0D9488 100%)',
              route: { kind: 'tool', tool: 'khatma_planner' },
            },
            {
              id: 'banner-ramadan',
              badge: 'لافتة الشهر الفضيل',
              title: 'واحة رمضان: العشر الأواخر، الفتاوى، التراويح و٣٠ موعظة',
              subtitle: 'برنامج شامل للختمة اليومية، تحري ليلة القدر، متابع شرب الماء، وحاسبة زكاة الفطر والفدية.',
              ctaLabel: 'دخول ركن رمضان',
              gradient: 'linear-gradient(135deg, #1E3A8A 0%, #0F766E 55%, #B45309 100%)',
              route: { kind: 'tool', tool: 'ramadan' },
            },
            {
              id: 'banner-adhkar',
              badge: 'لافتة التحصين اليومي',
              title: 'أذكار الصباح والمساء حصن المؤمن وسكينة قلبه',
              subtitle: `تذكّر دوماً: "ألا بذكر الله تطمئن القلوب" — تابع سلسلة تسابيحك (${formatDigits(tasbeehLifetime)} تسبيحة).`,
              ctaLabel: 'حصن نفسك الآن',
              gradient: 'linear-gradient(135deg, #0F766E 0%, #0284C7 100%)',
              route: { kind: 'adhkar', category: 'morning' },
            },
            {
              id: 'banner-edu',
              badge: 'لافتة التعليم الجزائري',
              title: 'جميع دروس الأطوار الثلاثة كاملة مع الأمثلة والفروض والاختبارات',
              subtitle: 'محتوى مطابق للمنهاج الرسمي الجزائري للابتدائي والمتوسط والثانوي مع ركن الأساتذة والأولياء.',
              ctaLabel: 'بوابة التعليم',
              gradient: 'linear-gradient(135deg, #3730A3 0%, #4338CA 55%, #0369A1 100%)',
              route: { kind: 'tool', tool: 'algeria_education' },
            },
            {
              id: 'banner-prayers',
              badge: 'لافتة إقامة الصلاة',
              title: 'صلاة الضحى وقيام الثلث الأخير من الليل والوتر',
              subtitle: `مواقيت الصلاة الدقيقة لمدينتك + منبهات الأذان والثلث الأخير (${formatDigits(prayerScheduleStats.lastThirdTime)}).`,
              ctaLabel: 'مواقيت الصلاة والأذان',
              gradient: 'linear-gradient(135deg, #7C2D12 0%, #B45309 60%, #D97706 100%)',
              route: { kind: 'prayers', sub: 'times' },
            },
            {
              id: 'banner-fasting',
              badge: 'لافتة سنن الصيام',
              title: 'أيام النوافل: الإثنين والخميس والأيام البيض',
              subtitle: 'تابع أيامك الصيامية، احتسب القضاء بسهولة، واستعد لمواسم الطاعات بجدول منظم.',
              ctaLabel: 'متابع الصيام',
              gradient: 'linear-gradient(135deg, #115E59 0%, #15803D 100%)',
              route: { kind: 'tool', tool: 'fasting_tracker' },
            },
            {
              id: 'banner-kids',
              badge: 'لافتة ركن الأطفال والأسرة',
              title: '٥٦ قصة ورسوم متحركة تربوية + ألعاب التركيز للأطفال',
              subtitle: 'محتوى آمن وهادف يعلم الأطفال القيم الإسلامية والقصص القرآنية والسيرة النبوية.',
              ctaLabel: 'افتح ركن الأطفال',
              gradient: 'linear-gradient(135deg, #9D174D 0%, #BE185D 55%, #7E22CE 100%)',
              route: { kind: 'corner', corner: 'kids' },
            },
          ];

          const currentBanner = homeBanners[homeBannerIdx % homeBanners.length];

          if (homeBannersHidden) {
            return (
              <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-xs">
                <span className="font-bold flex items-center gap-1.5" style={{ color: 'var(--accent-primary)' }}>
                  <BellRing className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'اللافتات التوجيهية والتنبيهات السريعة مخفية' : 'Home Banners Hidden'}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setHomeBannersHidden(false)}
                  className="px-2.5 py-1 rounded-xl font-bold inline-flex items-center gap-1 cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'إظهار اللافتات' : 'Show Banners'}</span>
                </button>
              </div>
            );
          }

          return (
            <div className="space-y-2">
              <div
                className="rounded-3xl p-4 sm:p-5 text-white relative overflow-hidden shadow-md"
                style={{ background: currentBanner.gradient }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-white/15 text-[11px] font-extrabold text-amber-200">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{currentBanner.badge}</span>
                      </span>
                      <span className="text-[11px] text-white/80 tabular-nums font-bold">
                        {formatDigits((homeBannerIdx % homeBanners.length) + 1)} / {formatDigits(homeBanners.length)}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-extrabold leading-snug">
                      {currentBanner.title}
                    </h3>
                    <p className="text-xs text-white/90 leading-relaxed max-w-2xl">
                      {currentBanner.subtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onNavigate(currentBanner.route)}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white text-slate-900 hover:bg-amber-50 text-xs font-extrabold cursor-pointer shadow-xs whitespace-nowrap"
                    >
                      {currentBanner.ctaLabel} ↗
                    </button>
                    <button
                      type="button"
                      aria-label="اللافتة السابقة"
                      onClick={() => setHomeBannerIdx((prev) => (prev - 1 + homeBanners.length) % homeBanners.length)}
                      className="min-h-[38px] min-w-[38px] rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="اللافتة التالية"
                      onClick={() => setHomeBannerIdx((prev) => (prev + 1) % homeBanners.length)}
                      className="min-h-[38px] min-w-[38px] rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={homeBannersPaused ? 'تشغيل التبديل التلقائي' : 'إيقاف التبديل التلقائي'}
                      onClick={() => setHomeBannersPaused((v) => !v)}
                      className="min-h-[38px] min-w-[38px] rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                    >
                      {homeBannersPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      aria-label="إخفاء اللافتات"
                      onClick={() => setHomeBannersHidden(true)}
                      className="min-h-[38px] min-w-[38px] rounded-xl bg-black/20 hover:bg-black/35 flex items-center justify-center cursor-pointer"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Progress dots */}
                <div className="flex items-center gap-1.5 mt-3">
                  {homeBanners.map((b, idx) => (
                    <button
                      key={b.id}
                      type="button"
                      aria-label={b.badge}
                      onClick={() => setHomeBannerIdx(idx)}
                      className="h-1.5 rounded-full transition-all cursor-pointer"
                      style={{
                        width: homeBannerIdx % homeBanners.length === idx ? '22px' : '7px',
                        backgroundColor: homeBannerIdx % homeBanners.length === idx ? '#FDE047' : 'rgba(255,255,255,0.35)',
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* 3 Compact Smart Notification & Worship Quick Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate({ kind: 'adhkar', category: 'morning' })}
                  className="min-h-[48px] px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-2 text-start cursor-pointer transition hover:opacity-95"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <BellRing className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold truncate" style={{ color: 'var(--text-primary)' }}>
                        تنبيه الأذكار والتحصين
                      </div>
                      <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                        {formatDigits(completedAdhkarCount)} / {formatDigits(totalAdhkarCount)} اليوم
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold shrink-0" style={{ color: 'var(--accent-primary)' }}>
                    فتح ↗
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate({ kind: 'quran' })}
                  className="min-h-[48px] px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-2 text-start cursor-pointer transition hover:opacity-95"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <BookCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-gold)' }} />
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold truncate" style={{ color: 'var(--text-primary)' }}>
                        إشعار الورد القرآني
                      </div>
                      <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                        {formatDigits(quranPagesToday)} / {formatDigits(quranGoalPages)} صفحة
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold shrink-0" style={{ color: 'var(--accent-gold)' }}>
                    تلاوة ↗
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate({ kind: 'reminders' })}
                  className="min-h-[48px] px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-2 text-start cursor-pointer transition hover:opacity-95"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Bell className="w-4 h-4 shrink-0 text-amber-500" />
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold truncate" style={{ color: 'var(--text-primary)' }}>
                        مركز التنبيهات والمنبه الذكي
                      </div>
                      <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                        الجمعة · الضحى · السحور · الآيات
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold shrink-0 text-amber-600 dark:text-amber-400">
                    إدارة ↗
                  </span>
                </button>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Live Weather, Condition Themes, Rain Dua & Friday Hour of Response */}
      <div style={{ order: -8 }} className="space-y-3">
        {/* Compact Home Quick Widget & "ماذا حدث في هذا اليوم" Popup Trigger */}
        {todayHistoricalEvent && (
          <section
            className="rounded-3xl p-4 shadow-sm space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <button
                type="button"
                onClick={() => setDailyEventModalOpen(true)}
                className="flex-1 min-w-[200px] text-start space-y-1 group cursor-pointer"
              >
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold" style={{ color: 'var(--accent-gold)' }}>
                  <History className="w-3.5 h-3.5 shrink-0" />
                  <span>{language === 'ar' ? 'حدث في مثل هذا اليوم' : language === 'fr' ? 'Ce jour dans l’histoire' : 'On This Day'}</span>
                  <span aria-hidden="true">•</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{todayHistoricalEvent.hijriLabel[language]}</span>
                </div>
                <div className="text-sm font-extrabold line-clamp-1 group-hover:underline" style={{ color: 'var(--text-primary)' }}>
                  {todayHistoricalEvent.title[language]}
                </div>
                <div className="text-xs line-clamp-2 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {todayHistoricalEvent.summary[language]}
                </div>
              </button>
              <button
                type="button"
                onClick={() => setDailyEventModalOpen(true)}
                className="min-h-[38px] px-3 rounded-xl text-[11px] font-bold shrink-0 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-primary)',
                }}
              >
                {language === 'ar' ? 'قراءة كاملة' : language === 'fr' ? 'Lire plus' : 'Read More'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <button
                type="button"
                onClick={() => onNavigate({ kind: 'quran' })}
                className="min-h-[38px] px-3 rounded-xl text-[11px] font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                {language === 'ar' ? 'المصحف' : language === 'fr' ? 'Coran' : 'Quran'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ kind: 'tasbeeh' })}
                className="min-h-[38px] px-3 rounded-xl text-[11px] font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                {language === 'ar' ? 'المسبحة' : language === 'fr' ? 'Tasbih' : 'Tasbeeh'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ kind: 'library', sub: 'history' })}
                className="min-h-[38px] px-3 rounded-xl text-[11px] font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--accent-primary)' }}
              >
                {language === 'ar' ? 'أرشيف الأحداث' : language === 'fr' ? 'Archives' : 'History Archive'}
              </button>
            </div>
          </section>
        )}

        {dailyEventModalOpen && todayHistoricalEvent &&
          createPortal(
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-[9990] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
              onClick={() => setDailyEventModalOpen(false)}
            >
              <div
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-3xl p-6 space-y-4 shadow-2xl"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1.5px solid var(--accent-gold)',
                  color: 'var(--text-primary)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold" style={{ color: 'var(--accent-gold)' }}>
                    <History className="w-4 h-4" />
                    <span>{language === 'ar' ? 'ماذا حدث في هذا اليوم' : language === 'fr' ? 'Ce jour dans l’histoire' : 'On This Day'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDailyEventModalOpen(false)}
                    aria-label="إغلاق"
                    className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                  <span>{todayHistoricalEvent.hijriLabel[language]}</span>
                  {todayHistoricalEvent.eraTag && (
                    <>
                      <span aria-hidden="true">•</span>
                      <span>{todayHistoricalEvent.eraTag[language]}</span>
                    </>
                  )}
                </div>

                <h3 className="text-lg sm:text-xl font-black leading-snug">
                  {todayHistoricalEvent.title[language]}
                </h3>

                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {todayHistoricalEvent.summary[language]}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDailyEventModalOpen(false);
                      onNavigate({ kind: 'library', sub: 'history' });
                    }}
                    className="flex-1 min-h-[44px] px-4 rounded-xl text-xs font-extrabold cursor-pointer"
                    style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                  >
                    {language === 'ar' ? 'تصفح جميع أحداث التاريخ الإسلامي' : language === 'fr' ? 'Voir toute l’histoire' : 'Browse All Events'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDailyEventModalOpen(false)}
                    className="min-h-[44px] px-4 rounded-xl text-xs font-bold cursor-pointer"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    {language === 'ar' ? 'إغلاق' : language === 'fr' ? 'Fermer' : 'Close'}
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )}

        <WeatherWidgetCard
          language={language}
          cityLabel={activeCityLabel}
          weather={weatherData ?? null}
          loading={weatherLoading}
          maghribTime={timings.Maghrib}
          forcedTheme={weatherTheme}
          onChangeTheme={onChangeWeatherTheme}
          onOpenLocationModal={() => setLocationModalOpen(true)}
          onRefresh={onRefreshWeather ?? (() => undefined)}
          onTestRainReminder={onTestRainReminder}
          onTestFridayHour={onTestFridayHour}
        />

        {/* Embedded Live Interactive Weather Radar Directly on Home Interface */}
        <section
          className="rounded-3xl overflow-hidden shadow-sm"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="px-4 py-2.5 flex items-center justify-between gap-2" style={{ borderBottom: homeRadarExpanded ? '1px solid var(--border-subtle)' : 'none' }}>
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <h3 className="text-xs sm:text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar'
                  ? 'رادار الطقس والسحب الحي المباشر'
                  : language === 'fr'
                    ? 'Radar Météo & Nuages en Direct'
                    : 'Live Weather & Cloud Radar'}
              </h3>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate({ kind: 'tool', tool: 'weather_radar' })}
                className="px-2.5 py-1 rounded-xl text-[11px] font-bold"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--accent-primary)' }}
              >
                {language === 'ar' ? 'ملء الشاشة' : language === 'fr' ? 'Plein écran' : 'Full Radar'}
              </button>
              <button
                type="button"
                onClick={() => setHomeRadarExpanded((v) => !v)}
                className="px-2.5 py-1 rounded-xl text-[11px] font-bold"
                style={{
                  backgroundColor: homeRadarExpanded ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: homeRadarExpanded ? 'var(--accent-contrast)' : 'var(--text-primary)',
                }}
              >
                {homeRadarExpanded
                  ? language === 'ar' ? 'طيّ' : 'Réduire'
                  : language === 'ar' ? 'إظهار الرادار' : 'Afficher'}
              </button>
            </div>
          </div>
          {homeRadarExpanded && (
            <div className="p-2 sm:p-3 max-h-[540px] overflow-y-auto">
              <WeatherRadarView
                language={language}
                initialLat={activeCityCoords.lat}
                initialLng={activeCityCoords.lng}
                cityLabel={activeCityLabel}
                weather={weatherData ?? null}
              />
            </div>
          )}
        </section>
      </div>

      {/* Quick Home Strip + Traveler (المسافر) + Customization & Middle-Insert Bar */}
      <section className="relative space-y-2.5" style={{ order: -7 }}>
        {travelerOpen && (
          <div
            role="dialog"
            aria-label={language === 'ar' ? 'أدوات المسافر' : 'Traveler Utilities'}
            className="relative z-30 rounded-3xl p-4 sm:p-5 shadow-2xl mx-auto max-w-2xl animate-fade-in"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--accent-primary)',
              boxShadow: '0 22px 46px rgba(15, 23, 42, 0.24)',
            }}
          >
            {/* Floating circular X badge above speech bubble */}
            <button
              type="button"
              onClick={() => setTravelerOpen(false)}
              aria-label={language === 'ar' ? 'إغلاق المسافر' : 'Close Traveler'}
              className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full flex items-center justify-center shadow-md border transition-transform active:scale-95"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center mb-3">
              <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar' ? 'رفيق المسافر المسلم' : 'Muslim Traveler Companion'}
              </h3>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setTravelerOpen(false);
                  setHomeDetailModal({
                    title: language === 'ar' ? 'مواقيت الصلاة في الطائرة وأحكام السفر' : 'Flight Prayer & Qasr Rulings',
                    subtitle: language === 'ar' ? 'فقه المسافر ورخصة الجمع والقصر' : 'Traveler Prayer Rules',
                    body:
                      'يُشرع للمسافر قصر الصلاة الرباعية إلى ركعتين والجمع بين الظهر والعصر أو المغرب والعشاء جمع تقديم أو تأخير. وفي الطائرة يُصلي الفرض قائماً مستقبل القبلة إن استطاع وإلا فحسب حاله عند دخول الوقت.',
                    reference: 'يمكنك التحقق من اتجاه القبلة وتوقيت مدينتك عبر قسم المواقيت.',
                  });
                }}
                className="min-h-[40px] px-3.5 py-2 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5 transition hover:brightness-95"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
              >
                <Plane className="w-4 h-4 text-sky-600" />
                <span>{language === 'ar' ? 'مواقيت الطائرة' : 'Flight Times'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTravelerOpen(false);
                  onNavigate({ kind: 'prayers', qiblaFocus: true });
                }}
                className="min-h-[40px] px-3.5 py-2 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5 transition hover:brightness-95"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
              >
                <Building2 className="w-4 h-4 text-emerald-600" />
                <span>{language === 'ar' ? 'المساجد والقبلة' : 'Mosques & Qibla'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTravelerOpen(false);
                  onNavigate({ kind: 'adhkar', category: 'all' });
                }}
                className="min-h-[40px] px-3.5 py-2 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5 transition hover:brightness-95"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
              >
                <Compass className="w-4 h-4 text-amber-600" />
                <span>{language === 'ar' ? 'أذكار السفر' : 'Travel Adhkar'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTravelerOpen(false);
                  onNavigate({ kind: 'prayers', sub: 'times' });
                }}
                className="min-h-[40px] px-3.5 py-2 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5 transition hover:brightness-95"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
              >
                <Globe className="w-4 h-4 text-indigo-600" />
                <span>{language === 'ar' ? 'الصلاة حول العالم' : 'World Prayer Times'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTravelerOpen(false);
                  setHomeDetailModal({
                    title: language === 'ar' ? 'دليل المطاعم والغذاء الحلال للمسافر' : 'Halal Dining Guide for Travelers',
                    subtitle: language === 'ar' ? 'ضوابط الطعام الحلال في الأسفار' : 'Halal Certification & Checks',
                    body:
                      'احرص في سفرك على التحقق من شهادة الذبح الحلال المعتمدة أو تناول المأكولات البحرية والنباتية المضمونة، مع تجنب الدهون والصلصات المشتملة على مشتقات محرمة أو كحول في الطهي.',
                    reference: 'قال ﷺ: «إن الله طيب لا يقبل إلا طيباً» — رواه مسلم',
                  });
                }}
                className="min-h-[40px] px-3.5 py-2 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5 transition hover:brightness-95"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
              >
                <Utensils className="w-4 h-4 text-rose-600" />
                <span>{language === 'ar' ? 'المطاعم الحلال' : 'Halal Food'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Home Customization & Online Sync Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setInsertTabIndex(Math.floor(homeLayout.quickTabs.length / 2));
                setInsertTabModalOpen(true);
              }}
              className="min-h-[34px] px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-transform active:scale-95"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
                border: '1px solid var(--accent-primary)',
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'إضافة تبويب في الوسط' : 'Insert Tab in Middle'}</span>
            </button>

            <button
              type="button"
              onClick={() => setQuickEditMode((v) => !v)}
              className="min-h-[34px] px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-colors"
              style={{
                backgroundColor: quickEditMode ? 'var(--accent-primary)' : 'var(--bg-surface)',
                color: quickEditMode ? 'var(--accent-contrast)' : 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>
                {quickEditMode
                  ? language === 'ar' ? 'حفظ التبويبات ✓' : 'Done'
                  : language === 'ar' ? 'حجم وترتيب التبويبات' : 'Resize & Reorder'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setBlockCustomizerOpen(true)}
              className="min-h-[34px] px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <Sliders className="w-3.5 h-3.5" style={{ color: 'var(--accent-gold)' }} />
              <span>{language === 'ar' ? 'تخصيص كتل الرئيسية' : 'Home Blocks'}</span>
            </button>

            <button
              type="button"
              onClick={() => setHomeSyncModalOpen(true)}
              className="min-h-[34px] px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--accent-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <CloudDownload className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'تحديث وتحكم المحتوى' : 'Online Sync'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenLauncher}
              className="min-h-[34px] px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--accent-gold)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'إضافة وإزالة من القائمة الرئيسية' : 'Customize Main Menu'}</span>
            </button>
          </div>

          <a
            href="https://www.google.com/maps"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[34px] px-3 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5"
            style={{
              backgroundColor: 'var(--gold-soft)',
              color: 'var(--accent-gold)',
              border: '1px solid var(--accent-gold)',
            }}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'خرائط Google المباشرة' : 'Google Maps'}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div
          className="rounded-3xl p-3 sm:p-4 flex items-center gap-3 overflow-x-auto"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          {homeLayout.quickTabs.map((entry, tabIdx) => {
            const builtinMap: Record<
              string,
              {
                label: string;
                icon: React.ComponentType<{ className?: string }>;
                bg: string;
                fg: string;
                onClick: () => void;
              }
            > = {
              'hq-traveler': {
                label: language === 'ar' ? 'المسافر' : language === 'fr' ? 'Voyageur' : 'Traveler',
                icon: Plane,
                bg: 'rgba(249, 115, 22, 0.14)',
                fg: '#ea580c',
                onClick: () => setTravelerOpen((v) => !v),
              },
              'hq-sky-map': {
                label: language === 'ar' ? 'خريطة السماء' : language === 'fr' ? 'Carte du Ciel' : 'Sky Map',
                icon: Telescope,
                bg: 'rgba(15, 23, 42, 0.16)',
                fg: '#0369a1',
                onClick: () => onNavigate({ kind: 'tool', tool: 'sky_map' }),
              },
              'hq-plant-scanner': {
                label: language === 'ar' ? 'فحص النباتات' : language === 'fr' ? 'Scanner Plantes' : 'Plant ID',
                icon: Camera,
                bg: 'rgba(5, 150, 105, 0.14)',
                fg: '#047857',
                onClick: () => onNavigate({ kind: 'tool', tool: 'plant_scanner' }),
              },
              'hq-offline-maps': {
                label: language === 'ar' ? 'خرائط أوفلاين' : language === 'fr' ? 'Cartes Hors-ligne' : 'Offline Maps',
                icon: MapIcon,
                bg: 'rgba(16, 185, 129, 0.14)',
                fg: '#059669',
                onClick: () => onNavigate({ kind: 'tool', tool: 'offline_maps' }),
              },
              'hq-altimeter': {
                label: language === 'ar' ? 'الارتفاع والبارومتر' : language === 'fr' ? 'Altimètre Mer' : 'Altimeter',
                icon: Mountain,
                bg: 'rgba(14, 165, 233, 0.14)',
                fg: '#0284c7',
                onClick: () => onNavigate({ kind: 'tool', tool: 'altimeter' }),
              },
              'hq-sports': {
                label: language === 'ar' ? 'الرياضة والتحفيز' : language === 'fr' ? 'Sport & Santé' : 'Sports & Health',
                icon: Dumbbell,
                bg: 'rgba(245, 158, 11, 0.14)',
                fg: '#d97706',
                onClick: () => onNavigate({ kind: 'tool', tool: 'sports' }),
              },
              'hq-air-sea-tracker': {
                label: language === 'ar' ? 'الرادار الجوي والبحري' : language === 'fr' ? 'Radar Air & Mer' : 'Air & Sea Radar',
                icon: Globe,
                bg: 'rgba(99, 102, 241, 0.14)',
                fg: '#4f46e5',
                onClick: () => onNavigate({ kind: 'tool', tool: 'air_sea_tracker' }),
              },
              'hq-quran-reciters': {
                label: language === 'ar' ? '٤٠٠ قارئ للقرآن' : language === 'fr' ? '400 Récitateurs' : '400 Reciters',
                icon: Mic,
                bg: 'rgba(4, 120, 87, 0.14)',
                fg: '#047857',
                onClick: () => onNavigate({ kind: 'tool', tool: 'quran_reciters' }),
              },
              'hq-thinkers': {
                label: language === 'ar' ? 'المفكرين العرب والعالميين' : language === 'fr' ? 'Grands Penseurs' : 'Global Thinkers',
                icon: GraduationCap,
                bg: 'rgba(30, 58, 138, 0.14)',
                fg: '#1e3a8a',
                onClick: () => onNavigate({ kind: 'tool', tool: 'thinkers' }),
              },
              'hq-tv': {
                label: language === 'ar' ? 'القنوات المباشرة' : language === 'fr' ? 'TV Direct' : 'Live TV',
                icon: Tv,
                bg: 'rgba(225, 29, 72, 0.14)',
                fg: '#e11d48',
                onClick: () => onNavigate({ kind: 'tool', tool: 'tv_live' }),
              },
              'hq-radio': {
                label: language === 'ar' ? 'الراديو' : 'Radio',
                icon: Radio,
                bg: 'rgba(2, 132, 199, 0.14)',
                fg: '#0284c7',
                onClick: () => onNavigate({ kind: 'tool', tool: 'radio_live' }),
              },
              'hq-anasheed': {
                label: language === 'ar' ? 'الأناشيد' : language === 'fr' ? 'Anachid' : 'Anasheed',
                icon: Music,
                bg: 'rgba(139, 92, 246, 0.14)',
                fg: '#7c3aed',
                onClick: () => onNavigate({ kind: 'tool', tool: 'anasheed' }),
              },
              'hq-news': {
                label: language === 'ar' ? 'الجرائد والأخبار' : language === 'fr' ? 'Actualités' : 'News',
                icon: Newspaper,
                bg: 'rgba(15, 118, 110, 0.14)',
                fg: '#0f766e',
                onClick: () => onNavigate({ kind: 'tool', tool: 'news' }),
              },
              'hq-currency': {
                label: language === 'ar' ? 'العملات' : language === 'fr' ? 'Devises' : 'Currency',
                icon: Coins,
                bg: 'rgba(217, 119, 6, 0.14)',
                fg: '#d97706',
                onClick: () => onNavigate({ kind: 'tool', tool: 'currency' }),
              },
              'hq-herbal': {
                label: language === 'ar' ? 'الأعشاب' : language === 'fr' ? 'Phytothérapie' : 'Herbal Med',
                icon: Leaf,
                bg: 'rgba(22, 163, 74, 0.14)',
                fg: '#16a34a',
                onClick: () => onNavigate({ kind: 'tool', tool: 'herbal' }),
              },
              'hq-prophetic': {
                label: language === 'ar' ? 'الطب النبوي' : language === 'fr' ? 'Méd. Prophétique' : 'Prophetic Med',
                icon: Stethoscope,
                bg: 'rgba(180, 83, 9, 0.14)',
                fg: '#b45309',
                onClick: () => onNavigate({ kind: 'tool', tool: 'prophetic_medicine' }),
              },
              'hq-games': {
                label: language === 'ar' ? 'الألعاب 3D' : language === 'fr' ? 'Jeux 3D' : '3D Games',
                icon: Gamepad2,
                bg: 'rgba(37, 99, 235, 0.14)',
                fg: '#2563eb',
                onClick: () => onNavigate({ kind: 'tool', tool: 'games' }),
              },
              'hq-podcast': {
                label: language === 'ar' ? 'البودكاست الحي' : language === 'fr' ? 'Podcast Live' : 'Podcast Studio',
                icon: Podcast,
                bg: 'rgba(109, 40, 217, 0.14)',
                fg: '#6d28d9',
                onClick: () => onNavigate({ kind: 'tool', tool: 'podcast_studio' }),
              },
              'hq-encyclopedia': {
                label: language === 'ar' ? 'الموسوعة العلمية' : language === 'fr' ? 'Encyclopédie' : 'Encyclopedia',
                icon: Library,
                bg: 'rgba(30, 58, 138, 0.14)',
                fg: '#1e3a8a',
                onClick: () => onNavigate({ kind: 'tool', tool: 'pro_encyclopedia' }),
              },
              'hq-calligraphy': {
                label: language === 'ar' ? 'مرسم الخط' : language === 'fr' ? 'Calligraphie' : 'Calligraphy',
                icon: Feather,
                bg: 'rgba(120, 53, 15, 0.14)',
                fg: '#92400e',
                onClick: () => onNavigate({ kind: 'tool', tool: 'calligraphy_studio' }),
              },
              'hq-fasting': {
                label: language === 'ar' ? 'تتبع الصيام' : language === 'fr' ? 'Suivi Jeûne' : 'Fasting',
                icon: Moon,
                bg: 'rgba(6, 95, 70, 0.14)',
                fg: '#065f46',
                onClick: () => onNavigate({ kind: 'tool', tool: 'fasting_tracker' }),
              },
              'hq-study': {
                label: language === 'ar' ? 'مؤقت التركيز' : language === 'fr' ? 'Focus Étude' : 'Study Focus',
                icon: Clock,
                bg: 'rgba(30, 64, 175, 0.14)',
                fg: '#1e40af',
                onClick: () => onNavigate({ kind: 'tool', tool: 'study_focus' }),
              },
              'hq-dreams': {
                label: language === 'ar' ? 'تفسير الأحلام' : language === 'fr' ? 'Rêves & Songes' : 'Dreams',
                icon: Moon,
                bg: 'rgba(49, 46, 129, 0.16)',
                fg: '#4338ca',
                onClick: () => onNavigate({ kind: 'tool', tool: 'dream_interpretation' }),
              },
              'hq-dictionary': {
                label: language === 'ar' ? 'المعجم العربي' : language === 'fr' ? 'Dictionnaire Arabe' : 'Lexicon',
                icon: BookText,
                bg: 'rgba(180, 83, 9, 0.14)',
                fg: '#b45309',
                onClick: () => onNavigate({ kind: 'tool', tool: 'arabic_dictionary' }),
              },
              'hq-habits': {
                label: language === 'ar' ? 'العادات اليومية' : language === 'fr' ? 'Habitudes' : 'Habits',
                icon: Check,
                bg: 'rgba(4, 120, 87, 0.14)',
                fg: '#047857',
                onClick: () => onNavigate({ kind: 'tool', tool: 'habit_builder' }),
              },
              'hq-units': {
                label: language === 'ar' ? 'محوّل الوحدات' : language === 'fr' ? 'Unités' : 'Units',
                icon: Scale,
                bg: 'rgba(3, 105, 161, 0.14)',
                fg: '#0369a1',
                onClick: () => onNavigate({ kind: 'tool', tool: 'science_unit_converter' }),
              },
              'hq-app-updates': {
                label: language === 'ar' ? 'التحديثات OTA' : language === 'fr' ? 'Mises à jour' : 'Updates',
                icon: RefreshCw,
                bg: 'rgba(5, 150, 105, 0.16)',
                fg: '#059669',
                onClick: () => onNavigate({ kind: 'tool', tool: 'app_updates' }),
              },
            };

            const builtin = builtinMap[entry.id];
            const launcher = entry.launcherId ? allLauncherItemsMap.get(entry.launcherId) : allLauncherItemsMap.get(entry.id);
            if (!builtin && !launcher) return null;

            const tabLabel = builtin ? builtin.label : launcher!.label[language];
            const tabBg = builtin ? builtin.bg : launcher!.bg;
            const tabFg = builtin ? builtin.fg : launcher!.fg;
            const handleTabOpen = () => {
              if (quickEditMode) return;
              if (builtin) builtin.onClick();
              else if (launcher) onNavigate(launcher.route);
            };

            const iconBoxSize =
              entry.size === 'sm'
                ? 'w-10 h-10'
                : entry.size === 'lg'
                  ? 'w-14 h-14'
                  : entry.size === 'wide'
                    ? 'w-10 h-10'
                    : 'w-12 h-12';
            const containerClasses =
              entry.size === 'sm'
                ? 'min-w-[58px] flex-col gap-1'
                : entry.size === 'lg'
                  ? 'min-w-[84px] flex-col gap-2'
                  : entry.size === 'wide'
                    ? 'min-w-[144px] px-3 py-2 rounded-2xl flex-row gap-2.5 bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)]'
                    : 'min-w-[68px] flex-col gap-1.5';

            return (
              <div
                key={entry.id}
                draggable={quickEditMode}
                onPointerDown={() => {
                  if (quickLongPressRef.current !== null) window.clearTimeout(quickLongPressRef.current);
                  quickLongPressRef.current = window.setTimeout(() => {
                    setQuickEditMode(true);
                  }, 480);
                }}
                onPointerUp={() => {
                  if (quickLongPressRef.current !== null) {
                    window.clearTimeout(quickLongPressRef.current);
                    quickLongPressRef.current = null;
                  }
                }}
                onPointerCancel={() => {
                  if (quickLongPressRef.current !== null) {
                    window.clearTimeout(quickLongPressRef.current);
                    quickLongPressRef.current = null;
                  }
                }}
                onDragStart={() => setDraggingQuickId(entry.id)}
                onDragOver={(e) => {
                  if (quickEditMode && draggingQuickId) e.preventDefault();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (!draggingQuickId || draggingQuickId === entry.id) return;
                  setHomeLayout((prev) => {
                    const list = [...prev.quickTabs];
                    const fromIdx = list.findIndex((t) => t.id === draggingQuickId);
                    const toIdx = list.findIndex((t) => t.id === entry.id);
                    if (fromIdx === -1 || toIdx === -1) return prev;
                    const [moved] = list.splice(fromIdx, 1);
                    list.splice(toIdx, 0, moved);
                    return { ...prev, quickTabs: list };
                  });
                  setDraggingQuickId(null);
                }}
                className={`shrink-0 flex flex-col items-center gap-1 ${
                  quickEditMode ? 'p-1.5 rounded-2xl ring-1 ring-[var(--accent-primary)]/50 bg-[var(--bg-surface-alt)]/70 cursor-grab' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={handleTabOpen}
                  className={`flex items-center justify-center shrink-0 group transition-transform active:scale-95 cursor-pointer ${containerClasses}`}
                >
                  <span
                    className={`${iconBoxSize} rounded-full flex items-center justify-center shadow-xs transition-transform group-hover:scale-105 shrink-0`}
                    style={{ backgroundColor: tabBg, color: tabFg }}
                  >
                    {builtin ? (
                      <builtin.icon className={entry.size === 'lg' ? 'w-6 h-6' : 'w-5 h-5'} />
                    ) : (
                      renderLauncherItemIcon(launcher!, customSectionIcons, entry.size === 'lg' ? 'w-6 h-6' : 'w-5 h-5')
                    )}
                  </span>
                  <span
                    className={`${entry.size === 'lg' ? 'text-xs' : 'text-[11px]'} font-bold whitespace-nowrap`}
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {tabLabel}
                  </span>
                </button>

                {quickEditMode && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={tabIdx === 0}
                      onClick={() =>
                        setHomeLayout((prev) => {
                          const list = [...prev.quickTabs];
                          if (tabIdx <= 0) return prev;
                          [list[tabIdx - 1], list[tabIdx]] = [list[tabIdx], list[tabIdx - 1]];
                          return { ...prev, quickTabs: list };
                        })
                      }
                      aria-label="Move back"
                      className="w-6 h-6 rounded-lg flex items-center justify-center disabled:opacity-35"
                      style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                    >
                      {language === 'ar' ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setHomeLayout((prev) => ({
                          ...prev,
                          quickTabs: prev.quickTabs.map((t) =>
                            t.id === entry.id ? { ...t, size: nextHomeSize(t.size) } : t
                          ),
                        }))
                      }
                      className="px-1.5 h-6 rounded-lg text-[10px] font-bold"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                      title={language === 'ar' ? 'تغيير الحجم' : 'Change Size'}
                    >
                      {homeSizeLabel(entry.size, language)}
                    </button>
                    <button
                      type="button"
                      disabled={tabIdx === homeLayout.quickTabs.length - 1}
                      onClick={() =>
                        setHomeLayout((prev) => {
                          const list = [...prev.quickTabs];
                          if (tabIdx >= list.length - 1) return prev;
                          [list[tabIdx], list[tabIdx + 1]] = [list[tabIdx + 1], list[tabIdx]];
                          return { ...prev, quickTabs: list };
                        })
                      }
                      aria-label="Move forward"
                      className="w-6 h-6 rounded-lg flex items-center justify-center disabled:opacity-35"
                      style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                    >
                      {language === 'ar' ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                    </button>
                    {entry.launcherId && (
                      <button
                        type="button"
                        onClick={() =>
                          setHomeLayout((prev) => ({
                            ...prev,
                            quickTabs: prev.quickTabs.filter((t) => t.id !== entry.id),
                          }))
                        }
                        aria-label="Remove tab"
                        className="w-6 h-6 rounded-lg flex items-center justify-center bg-rose-500/15 text-rose-600"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Home Featured Strip: Direct Radio Launch, Live Voice Seats & Community Chat, and Personal Notes */}
      {(() => {
        const blk = homeLayout.blocks.find((b) => b.id === 'live_featured');
        const idx = homeLayout.blocks.findIndex((b) => b.id === 'live_featured');
        if (blk?.hidden) return null;
        return (
      <section
        className={`grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch ${getBlockWrapperClass(blk?.size || 'md')}`}
        style={{ order: idx >= 0 ? idx : 0 }}
      >
        {/* Live Voice Seats & Group Chat Showcase Card */}
        <article
          className="md:col-span-7 rounded-3xl p-5 text-white flex flex-col justify-between gap-4 shadow-lg"
          style={{
            background: 'linear-gradient(135deg, #0b3a70 0%, #155fa0 55%, #07264a 100%)',
            border: '1.5px solid rgba(251, 191, 36, 0.55)',
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[11px] font-bold text-amber-200">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>
                  {liveRoomState?.isLive
                    ? language === 'ar'
                      ? 'بث غرفة المقاعد نشط الآن'
                      : 'Live Room Active'
                    : language === 'ar'
                      ? 'مجلس الأعضاء والمقاعد التفاعلية (8 مقاعد)'
                      : 'Live 8-Seat Voice & Group Chat'}
                </span>
              </div>
              <h3 className="font-arabic-serif text-lg sm:text-xl font-bold">
                {liveRoomState?.title ||
                  (language === 'ar'
                    ? 'غرفة المقاعد الصوتية والدردشة الجماعية'
                    : 'Live Seat Room & Community Chat')}
              </h3>
              <p className="text-xs text-sky-100/90 leading-relaxed">
                {liveRoomState?.announcement ||
                  (language === 'ar'
                    ? 'دردشة جماعية فورية للمشتركين، 8 مقاعد صوتية على المنصة، وطلبات صعود بإدارة المطور.'
                    : 'Join 8 interactive seats, group chat messages, and moderated Q&A.')}
              </p>
            </div>
            <span className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Mic className="w-6 h-6 text-amber-300" />
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-100">
              <Users className="w-4 h-4 text-amber-300" />
              <span>
                {language === 'ar'
                  ? `المقاعد المشغولة الآن: ${formatDigits(liveRoomSlots.filter((s) => s.occupantUid).length)} من ٨`
                  : `${liveRoomSlots.filter((s) => s.occupantUid).length} / 8 seats occupied`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate({ kind: 'tool', tool: 'podcast_studio' })}
                className="min-h-[42px] px-3.5 py-2 rounded-2xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-sm transition-transform active:scale-95 cursor-pointer"
              >
                <Podcast className="w-4 h-4 text-amber-300" />
                <span>
                  {language === 'ar' ? 'استوديو البودكاست' : 'Podcast Studio'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ kind: 'tool', tool: 'live_room' })}
                className="min-h-[42px] px-4 py-2 rounded-2xl bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-sm transition-transform active:scale-95 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {language === 'ar' ? 'دخول غرفة المقاعد والدردشة' : 'Enter Live Room'}
                </span>
              </button>
            </div>
          </div>
        </article>

        {/* Direct Live Radio + Notes App + Jobs Portal Quick Launch */}
        <div className="md:col-span-5 grid grid-cols-1 sm:grid-cols-3 md:grid-cols-1 gap-3">
          <button
            type="button"
            onClick={() => onNavigate({ kind: 'tool', tool: 'radio_live' })}
            className="rounded-3xl p-4 text-start flex items-center justify-between gap-3 transition-transform active:scale-[0.98] cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--accent-primary)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="min-w-0 space-y-0.5">
              <div className="text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                {language === 'ar' ? 'بث حي محدّث يومياً' : 'Daily Synced Streams'}
              </div>
              <div className="text-sm sm:text-base font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar' ? 'الراديو والإذاعات المباشرة' : 'Live Radio Stations'}
              </div>
              <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar'
                  ? 'إذاعة القرآن وإذاعات 69 ولاية والعالمية'
                  : 'Algerian 69 Wilayas & Global Quran Radio'}
              </div>
            </div>
            <span
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              <Radio className="w-6 h-6" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ kind: 'tool', tool: 'notes' })}
            className="rounded-3xl p-4 text-start flex items-center justify-between gap-3 transition-transform active:scale-[0.98] cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--accent-gold)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="min-w-0 space-y-0.5">
              <div className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                {language === 'ar' ? 'تدوين الفوائد والحفظ' : 'Journal & Study Notes'}
              </div>
              <div className="text-sm sm:text-base font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar' ? 'المفكرة والملاحظات' : 'Personal Notes App'}
              </div>
              <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar'
                  ? 'مذكرات ملونة ومهام مع تصدير وتثبيت'
                  : 'Rich Notes, Checklists & TXT Export'}
              </div>
            </div>
            <span
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
            >
              <NotebookPen className="w-6 h-6" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ kind: 'tool', tool: 'jobs' })}
            className="rounded-3xl p-4 text-start flex items-center justify-between gap-3 transition-transform active:scale-[0.98] cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid #059669',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="min-w-0 space-y-0.5">
              <div className="text-xs font-bold" style={{ color: '#059669' }}>
                {language === 'ar' ? 'فرص عمل وبناء سيرة PDF' : 'Careers & Resume Builder'}
              </div>
              <div className="text-sm sm:text-base font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar' ? 'بوابة الوظائف والتوظيف' : 'Jobs & Employment Portal'}
              </div>
              <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar'
                  ? 'وظائف الأعضاء، عن بُعد، والوكالات الرسمية'
                  : 'Verified Openings, Remote Jobs & Official Portals'}
              </div>
            </div>
            <span
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'rgba(5, 150, 105, 0.14)', color: '#059669' }}
            >
              <Briefcase className="w-6 h-6" />
            </span>
          </button>
        </div>
      </section>
        );
      })()}

      {/* 1.8 Built-in Daily Apps & Utilities Dock (Notes + Alarm + Zakat + Mirath + Hijri + Games + 4 New Sub-Apps) */}
      {(() => {
        const blk = homeLayout.blocks.find((b) => b.id === 'apps_dock');
        const idx = homeLayout.blocks.findIndex((b) => b.id === 'apps_dock');
        if (blk?.hidden) return null;
        return (
      <section
        className={`rounded-3xl p-4 sm:p-5 space-y-3 ${getBlockWrapperClass(blk?.size || 'md')}`}
        style={{
          order: idx >= 0 ? idx : 1,
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5">
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              <LayoutGrid className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-arabic-serif text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar'
                  ? 'التطبيقات والأدوات المدمجة'
                  : language === 'fr'
                    ? 'Applications & outils intégrés'
                    : 'Built-in Apps & Daily Utilities'}
              </h2>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar'
                  ? 'المفكرة، المنبه، الزكاة، الخرائط أوفلاين، مقياس الارتفاع، الرياضة، الرادار الجوي والبحري'
                  : 'Notes, Alarm, Zakat, Offline Maps, Altimeter, Sports, Air & Sea Radar & Google Maps'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenLauncher}
            className="text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer"
            style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--accent-primary)' }}
          >
            {language === 'ar' ? 'كل الأقسام' : 'All Apps'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {[
            {
              id: 'mini-offline-maps',
              title: language === 'ar' ? 'الخرائط أوفلاين' : 'Offline Maps',
              subtitle: language === 'ar' ? 'حفظ البلاطات والمسارات' : 'Offline tiles & routing',
              icon: MapIcon,
              color: '#059669',
              bg: 'rgba(5, 150, 105, 0.14)',
              route: { kind: 'tool', tool: 'offline_maps' } as PortalRoute,
            },
            {
              id: 'mini-altimeter',
              title: language === 'ar' ? 'مقياس الارتفاع' : 'Altimeter',
              subtitle: language === 'ar' ? 'العلو والضغط الجوي' : 'Elevation & barometer',
              icon: Mountain,
              color: '#0284c7',
              bg: 'rgba(2, 132, 199, 0.14)',
              route: { kind: 'tool', tool: 'altimeter' } as PortalRoute,
            },
            {
              id: 'mini-sports',
              title: language === 'ar' ? 'الرياضة والتحفيز' : 'Sports & Health',
              subtitle: language === 'ar' ? 'تمارين وسعرات ومؤقت' : 'Timer, habits & BMI',
              icon: Dumbbell,
              color: '#d97706',
              bg: 'rgba(217, 119, 6, 0.14)',
              route: { kind: 'tool', tool: 'sports' } as PortalRoute,
            },
            {
              id: 'mini-air-sea',
              title: language === 'ar' ? 'رادار الجو والبحر' : 'Air & Sea Radar',
              subtitle: language === 'ar' ? 'الطيران والسفن والموانئ' : 'Flights & marine radar',
              icon: Globe,
              color: '#4f46e5',
              bg: 'rgba(79, 70, 229, 0.14)',
              route: { kind: 'tool', tool: 'air_sea_tracker' } as PortalRoute,
            },
            {
              id: 'mini-quran-reciters',
              title: language === 'ar' ? '٤٠٠ قارئ للقرآن' : '400 Quran Reciters',
              subtitle: language === 'ar' ? 'مرتب أبجدياً مع الروايات' : 'Alphabetical A–Y & Riwayat',
              icon: Mic,
              color: '#047857',
              bg: 'rgba(4, 120, 87, 0.14)',
              route: { kind: 'tool', tool: 'quran_reciters' } as PortalRoute,
            },
            {
              id: 'mini-thinkers',
              title: language === 'ar' ? 'المفكرون العرب والعالميون' : 'Arab & Global Thinkers',
              subtitle: language === 'ar' ? 'فلاسفة وعلماء ومفكرون' : 'Philosophers & scientists',
              icon: GraduationCap,
              color: '#1e3a8a',
              bg: 'rgba(30, 58, 138, 0.14)',
              route: { kind: 'tool', tool: 'thinkers' } as PortalRoute,
            },
            {
              id: 'mini-public-services',
              title: language === 'ar' ? 'تطبيقات خدمة الناس والمجتمع' : 'Community & Public Services',
              subtitle: language === 'ar' ? 'إسعاف ووثائق وميزانية وفلاحة' : 'Aid, civic docs & family budget',
              icon: HeartHandshake,
              color: '#047857',
              bg: 'rgba(4, 120, 87, 0.14)',
              route: { kind: 'tool', tool: 'public_services' } as PortalRoute,
            },
            {
              id: 'mini-khatma-planner',
              title: language === 'ar' ? 'مخطط الختمة الأسبوعية والشهرية' : 'Quran Khatma Planner',
              subtitle: language === 'ar' ? 'توزيع الأوراد على الصلوات و٣٠ جزءاً' : 'Daily prayer split & 30-Juz tracker',
              icon: BookCheck,
              color: '#047857',
              bg: 'rgba(4, 120, 87, 0.14)',
              route: { kind: 'tool', tool: 'khatma_planner' } as PortalRoute,
            },
            {
              id: 'mini-fiqh-encyclopedia',
              title: language === 'ar' ? 'موسوعة الفقه الميسر' : 'Simplified Fiqh Encyclopedia',
              subtitle: language === 'ar' ? 'الطهارة والصلاة والزكاة والصيام' : 'Worship rulings & evidence',
              icon: Gavel,
              color: '#b45309',
              bg: 'rgba(180, 83, 9, 0.14)',
              route: { kind: 'tool', tool: 'fiqh_encyclopedia' } as PortalRoute,
            },
            {
              id: 'mini-first-aid-guide',
              title: language === 'ar' ? 'دليل الإسعافات الأولية' : 'First Aid & Emergency Guide',
              subtitle: language === 'ar' ? 'بروتوكولات الإنقاذ وأرقام الطوارئ' : 'Rescue steps & emergency lines',
              icon: ShieldPlus,
              color: '#dc2626',
              bg: 'rgba(220, 38, 38, 0.14)',
              route: { kind: 'tool', tool: 'first_aid_guide' } as PortalRoute,
            },
            {
              id: 'mini-notes',
              title: language === 'ar' ? 'المفكرة والملاحظات' : 'Notes App',
              subtitle: language === 'ar' ? 'مذكرات وخطوط ومهام' : 'Rich notes & tasks',
              icon: NotebookPen,
              color: '#d97706',
              bg: 'rgba(217, 119, 6, 0.14)',
              route: { kind: 'tool', tool: 'notes' } as PortalRoute,
            },
            {
              id: 'mini-alarm',
              title: language === 'ar' ? 'المنبه الإسلامي' : 'Islamic Alarm',
              subtitle: language === 'ar' ? 'أذان وتنبيهات الأذكار' : 'Adhan & Dhikr alerts',
              icon: AlarmClock,
              color: '#0284c7',
              bg: 'rgba(2, 132, 199, 0.14)',
              route: { kind: 'reminders' } as PortalRoute,
            },
            {
              id: 'mini-zakat',
              title: language === 'ar' ? 'حاسبة الزكاة' : 'Zakat Calculator',
              subtitle: language === 'ar' ? 'النقد والذهب والتجارة' : 'Gold, cash & trade',
              icon: Calculator,
              color: '#059669',
              bg: 'rgba(5, 150, 105, 0.14)',
              route: { kind: 'zakat' } as PortalRoute,
            },
            {
              id: 'mini-mirath',
              title: language === 'ar' ? 'حاسبة الميراث' : 'Mirath Calculator',
              subtitle: language === 'ar' ? 'تقسيم التركة شرعياً' : 'Islamic inheritance',
              icon: Scale,
              color: '#7c3aed',
              bg: 'rgba(124, 58, 237, 0.14)',
              route: { kind: 'mirath' } as PortalRoute,
            },
            {
              id: 'mini-weather-radar',
              title: language === 'ar' ? 'رادار الطقس والأمطار' : 'Weather Radar',
              subtitle: language === 'ar' ? 'رادار تفاعلي على الخريطة' : 'Live rain & wind radar',
              icon: Cloud,
              color: '#0EA5E9',
              bg: 'rgba(14, 165, 233, 0.14)',
              route: { kind: 'tool', tool: 'weather_radar' } as PortalRoute,
            },
            {
              id: 'mini-hajj-umrah',
              title: language === 'ar' ? 'مناسك الحج والعمرة' : 'Hajj & Umrah Guide',
              subtitle: language === 'ar' ? 'الطواف والسعي والمواقيت' : 'Tawaf, Sai & rituals',
              icon: Compass,
              color: '#10B981',
              bg: 'rgba(16, 185, 129, 0.14)',
              route: { kind: 'tool', tool: 'hajj_umrah' } as PortalRoute,
            },
            {
              id: 'mini-audio-studio',
              title: language === 'ar' ? 'استوديو التسجيل الصوتي' : 'Audio Studio',
              subtitle: language === 'ar' ? 'تسجيل، قص، نسخ وصدى' : 'Record, trim & Mosque reverb',
              icon: Mic,
              color: '#EC4899',
              bg: 'rgba(236, 72, 153, 0.14)',
              route: { kind: 'tool', tool: 'audio_studio' } as PortalRoute,
            },
            {
              id: 'mini-hijri',
              title: language === 'ar' ? 'محول الهجري' : 'Hijri Converter',
              subtitle: language === 'ar' ? 'تحويل التاريخ والمواسم' : 'Hijri & Gregorian',
              icon: Calendar,
              color: '#0d9488',
              bg: 'rgba(13, 148, 136, 0.14)',
              route: { kind: 'tool', tool: 'hijri_converter' } as PortalRoute,
            },
            {
              id: 'mini-app-updates',
              title: language === 'ar' ? 'قسم التحديثات وتنزيل النسخ' : 'App Updates Hub',
              subtitle: language === 'ar' ? 'التحديث الهوائي OTA وتثبيت الحزم' : 'Click to update app & OTA',
              icon: RefreshCw,
              color: '#059669',
              bg: 'rgba(5, 150, 105, 0.16)',
              route: { kind: 'tool', tool: 'app_updates' } as PortalRoute,
            },
          ].map((appItem) => {
            const IconComp = appItem.icon;
            return (
              <button
                key={appItem.id}
                type="button"
                onClick={() => onNavigate(appItem.route)}
                className="rounded-2xl p-3 text-start flex flex-col gap-2 transition-transform active:scale-[0.98] cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <span
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: appItem.bg, color: appItem.color }}
                >
                  <IconComp className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                    {appItem.title}
                  </div>
                  <div className="text-[10px] truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {appItem.subtitle}
                  </div>
                </div>
              </button>
            );
          })}

          <a
            href="https://www.google.com/maps"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl p-3 text-start flex flex-col gap-2 transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--accent-gold)',
            }}
          >
            <span
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'rgba(225, 29, 72, 0.14)', color: '#e11d48' }}
            >
              <MapPin className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold truncate flex items-center gap-1" style={{ color: 'var(--text-primary)' }}>
                <span>{language === 'ar' ? 'خرائط Google' : 'Google Maps'}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </div>
              <div className="text-[10px] truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {language === 'ar' ? 'فتح خرائط جوجل الرسمية' : 'Direct Google Maps link'}
              </div>
            </div>
          </a>
        </div>
      </section>
        );
      })()}

      {/* Online Synced Home Tips & Dynamic Additions Card */}
      {(() => {
        const blk = homeLayout.blocks.find((b) => b.id === 'online_synced_home');
        const idx = homeLayout.blocks.findIndex((b) => b.id === 'online_synced_home');
        if (blk?.hidden) return null;
        return (
          <section
            className={`rounded-3xl p-4 sm:p-5 space-y-3 ${getBlockWrapperClass(blk?.size || 'md')}`}
            style={{
              order: idx >= 0 ? idx : 2,
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                >
                  <CloudDownload className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-arabic-serif text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                    {language === 'ar' ? 'مختارات متجددة عبر الإنترنت' : 'Online Synced Home Picks'}
                  </h2>
                  <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {language === 'ar'
                      ? 'تحديث تلقائي للفوائد والأدعية والمقالات مع تحكم كامل بإضافة أو إخفاء أي عنصر'
                      : 'Fetch fresh items online and add, edit, or hide any element'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={homeQuickSyncing}
                  onClick={async () => {
                    setHomeQuickSyncing(true);
                    try {
                      await syncSectionFromInternet('home_tips');
                      setHomeSyncTick((v) => v + 1);
                    } finally {
                      setHomeQuickSyncing(false);
                    }
                  }}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                >
                  {homeQuickSyncing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CloudDownload className="w-3.5 h-3.5" />}
                  <span>{language === 'ar' ? 'تحديث الآن' : 'Sync Now'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHomeSyncModalOpen(true)}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                >
                  {language === 'ar' ? 'إدارة العناصر' : 'Manage'}
                </button>
              </div>
            </div>

            {homeSyncedTips.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {homeSyncedTips.slice(0, 4).map((tip) => (
                  <div
                    key={tip.id}
                    className="rounded-2xl p-3.5 space-y-1.5"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                      <span style={{ color: 'var(--accent-gold)' }}>{tip.tagAr}</span>
                      <span style={{ color: 'var(--text-muted)' }}>{tip.source}</span>
                    </div>
                    <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                      {tip.titleAr}
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {tip.bodyAr}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="rounded-2xl p-3.5 text-xs flex flex-wrap items-center justify-between gap-2"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
              >
                <span>
                  {language === 'ar'
                    ? 'انقر على «تحديث الآن» لجلب لطائف وفوائد حية من الإنترنت وإضافتها هنا مباشرة.'
                    : 'Click Sync Now to fetch fresh live content from the internet.'}
                </span>
              </div>
            )}
          </section>
        );
      })()}

      {/* 2. Dismissible Profile Completion & Cloud Sync Banner */}
      {!memberName && !syncDismissed && (
        <section
          className="rounded-3xl p-4 sm:p-5 flex items-center justify-between gap-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setSyncDismissed(true);
              try {
                localStorage.setItem('maalem_home_sync_dismissed', 'true');
              } catch {
                // ignore
              }
            }}
            aria-label={language === 'ar' ? 'إخفاء' : 'Dismiss'}
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
          >
            <X className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ kind: 'auth' })}
            className="flex-1 text-start sm:text-end space-y-2"
          >
            <div className="text-sm sm:text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              {language === 'ar'
                ? 'احصل على تجربة استخدام مثالية ومزامنة سحابية'
                : language === 'fr'
                  ? 'Activez la sauvegarde cloud de vos progrès'
                  : 'Get the full cloud-synced member experience'}
            </div>
            <div className="text-xs sm:text-sm font-bold" style={{ color: 'var(--accent-gold)' }}>
              {language === 'ar'
                ? 'استكمل بياناتك الشخصية وفعّل المزامنة الآن ←'
                : language === 'fr'
                  ? 'Complétez votre inscription maintenant →'
                  : 'Complete your profile & cloud sync now →'}
            </div>
            <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
              <div className="h-full w-1/2 rounded-full" style={{ backgroundColor: 'var(--accent-primary)' }} />
            </div>
          </button>
        </section>
      )}

      {/* 3. Walking Step Counter & Real Human Voice Dhikr Reminder */}
      {(() => {
        const blk = homeLayout.blocks.find((b) => b.id === 'walking');
        const idx = homeLayout.blocks.findIndex((b) => b.id === 'walking');
        if (blk?.hidden) return null;
        return (
          <div className={getBlockWrapperClass(blk?.size || 'md')} style={{ order: idx >= 0 ? idx : 3 }}>
            <WalkingDhikrWidget
              language={language}
              isDarkTheme={isDarkTheme}
              onCreditTasbeeh={onCreditTasbeeh}
              walkingAutoTrack={walkingAutoTrack}
              onChangeWalkingAutoTrack={onChangeWalkingAutoTrack}
              endOfDayReminderTime={walkingEndOfDayTime}
            />
          </div>
        );
      })()}

      {shareToast && (
        <div
          className="rounded-2xl px-4 py-2.5 text-xs font-bold text-center"
          style={{ order: -6, backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
        >
          {shareToast}
        </div>
      )}

      {/* Featured Home Window: كل يوم حديث (Daily Prophetic Hadith Scenic Card matching screenshot 09-15-00) */}
      {(() => {
        const blk = homeLayout.blocks.find((b) => b.id === 'hadith');
        const idx = homeLayout.blocks.findIndex((b) => b.id === 'hadith');
        if (blk?.hidden) return null;
        return (
      <section
        className={`rounded-3xl overflow-hidden ${getBlockWrapperClass(blk?.size || 'md')}`}
        style={{
          order: idx >= 0 ? idx : 4,
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: '#13294b', color: '#fbbf24' }}
            >
              <Lightbulb className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-arabic-serif text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar' ? 'كل يوم حديث — لطائف وفوائد' : 'Daily Prophetic Hadith'}
              </h3>
              <p className="text-[11px] font-bold" style={{ color: '#0284c7' }}>
                {language === 'ar' ? 'انشر تؤجر — بلغوا عني ولو آية' : 'Share to earn ongoing reward'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDailyHadithIdx((v) => v - 1)}
              aria-label={language === 'ar' ? 'الحديث السابق' : 'Previous'}
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setDailyHadithIdx((v) => v + 1)}
              aria-label={language === 'ar' ? 'الحديث التالي' : 'Next'}
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Atmospheric Dusk/Sunbeams Artwork Panel */}
        <div
          className="relative px-5 py-7 sm:px-8 sm:py-9 text-white overflow-hidden"
          style={{
            background:
              'radial-gradient(circle at 22% 55%, rgba(251, 191, 36, 0.42) 0%, rgba(217, 119, 6, 0.25) 25%, rgba(15, 38, 66, 0.94) 68%, #09182b 100%)',
          }}
        >
          {/* Decorative Rays */}
          <div
            aria-hidden="true"
            className="absolute -left-10 top-1/2 -translate-y-1/2 w-64 h-64 rounded-full pointer-events-none opacity-45"
            style={{
              background:
                'repeating-conic-gradient(from 0deg, rgba(253,224,71,0.22) 0deg 8deg, transparent 8deg 20deg)',
            }}
          />

          <div className="relative z-10 max-w-2xl ms-auto space-y-3 text-center sm:text-right">
            <div className="text-sm sm:text-base font-bold text-amber-200 font-arabic-serif">
              قَالَ رَسُولُ اللَّهِ ﷺ :
            </div>
            <div
              className="inline-block px-4 py-2 rounded-2xl font-arabic-serif text-lg sm:text-2xl font-bold leading-relaxed"
              style={{
                background: 'linear-gradient(90deg, rgba(14,116,144,0.85), rgba(15,82,115,0.65))',
                border: '1px solid rgba(103, 232, 249, 0.35)',
                boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
              }}
            >
              {featuredHadith.hadith}
            </div>
            <div className="text-xs font-semibold text-sky-200/90">
              [{featuredHadith.ref}]
            </div>

            <div className="pt-2 space-y-1">
              <div className="text-base sm:text-lg font-bold text-amber-300 font-arabic-serif">
                {featuredHadith.headline}
              </div>
              <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                {featuredHadith.reflection}
              </p>
            </div>
          </div>
        </div>

        {/* Twin Action Strip: نشر | المزيد */}
        <div
          className="grid grid-cols-2 divide-x divide-x-reverse"
          style={{
            borderTop: '1px solid var(--border-subtle)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() =>
              void handleCopyShare(
                `قال رسول الله ﷺ: ${featuredHadith.hadith}\n[${featuredHadith.ref}]\n${featuredHadith.reflection}`
              )
            }
            className="min-h-[46px] flex items-center justify-center gap-2 text-xs sm:text-sm font-bold transition hover:bg-[var(--bg-surface-alt)]"
            style={{ color: 'var(--text-primary)' }}
          >
            <Share2 className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
            <span>{language === 'ar' ? 'نشر الحديث' : 'Share'}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ kind: 'library', sub: 'alf_sunnah' })}
            className="min-h-[46px] flex items-center justify-center gap-2 text-xs sm:text-sm font-bold transition hover:bg-[var(--bg-surface-alt)]"
            style={{ color: 'var(--text-primary)' }}
          >
            <span>{language === 'ar' ? 'المزيد من السنن والأحاديث' : 'More Hadiths'}</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </section>
        );
      })()}

      {/* 4. Modular Screenshot-Inspired Interactive Feed Cards (Unified Palette) */}
      {(() => {
        const blk = homeLayout.blocks.find((b) => b.id === 'feed_cards');
        const idx = homeLayout.blocks.findIndex((b) => b.id === 'feed_cards');
        if (blk?.hidden) return null;
        return (
      <section
        className={`grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch ${getBlockWrapperClass(blk?.size || 'md')}`}
        style={{ order: idx >= 0 ? idx : 5 }}
      >
        {/* Card A: عمل اليوم والليلة (ألف سنة في اليوم والليلة) */}
        <article
          className="rounded-3xl overflow-hidden flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div
            className="p-5 flex items-center justify-between gap-3"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-contrast)',
            }}
          >
            <div>
              <h3 className="font-arabic-serif text-lg sm:text-xl font-bold">
                {language === 'ar' ? 'عمل اليوم والليلة' : 'Daily Sunnah & Deeds'}
              </h3>
              <p className="text-xs opacity-90 mt-0.5">
                {language === 'ar' ? 'نرجو أن نكون خير معين لك في طريقك إلى الله' : '1,000 Prophetic Sunnahs Day & Night'}
              </p>
            </div>
            <span
              className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-gold)' }}
            >
              <SunMedium className="w-6 h-6" />
            </span>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm sm:text-base font-bold leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                {featuredSunnah.title[language]} — {featuredSunnah.description[language]}
              </p>
              <button
                type="button"
                onClick={() => setSunnahChecked((v) => !v)}
                aria-label={language === 'ar' ? 'تحديد كمكتمل' : 'Toggle check'}
                className="w-9 h-9 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors"
                style={{
                  borderColor: 'var(--accent-primary)',
                  backgroundColor: sunnahChecked ? 'var(--accent-primary)' : 'transparent',
                  color: sunnahChecked ? 'var(--accent-contrast)' : 'var(--accent-primary)',
                }}
              >
                {sunnahChecked && <Check className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleCopyShare(`${featuredSunnah.title.ar}\n${featuredSunnah.description.ar}`)}
                aria-label={language === 'ar' ? 'مشاركة' : 'Share'}
                className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--accent-gold)' }}
              >
                <Share2 className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate({ kind: 'library', sub: 'alf_sunnah' })}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
              >
                {language === 'ar' ? 'عرض كل مهام اليوم (ألف سنة)' : 'View All Daily Sunnahs'}
              </button>
            </div>
          </div>
        </article>

        {/* Card B: ورد المحاسبة */}
        <article
          className="rounded-3xl p-5 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-arabic-serif text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar' ? 'ورد المحاسبة' : 'Daily Accountability'}
              </h3>
              <p className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                {language === 'ar' ? 'حقق هدفك من الأذكار والعبادات اليوم' : 'Track your daily remembrance goals'}
              </p>
            </div>
            <span
              className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              <Check className="w-5 h-5" />
            </span>
          </div>

          <div
            className="rounded-2xl p-4 space-y-3 text-center"
            style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
          >
            <span
              className="inline-block px-3.5 py-1 rounded-xl text-xs font-bold"
              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-primary)' }}
            >
              {language === 'ar' ? 'هل أديت وردك اليوم؟' : 'Did you complete today’s Wird?'}
            </span>
            <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              {language === 'ar'
                ? `تم إنجاز ${formatDigits(completedAdhkarCount)} من ${formatDigits(totalAdhkarCount)} ذكراً`
                : `${completedAdhkarCount} of ${totalAdhkarCount} Adhkar completed`}
            </div>
            <div className="space-y-1">
              <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)' }}>
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${adhkarPercent}%`, backgroundColor: 'var(--accent-primary)' }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-bold tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                <span>0%</span>
                <span>{formatDigits(adhkarPercent)}%</span>
                <span>100%</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 divide-x divide-x-reverse" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => onMarkFeaturedDhikrDone(featuredDhikr.id, featuredDhikr.count)}
              className="min-h-[42px] text-xs sm:text-sm font-bold"
              style={{ color: 'var(--accent-gold)' }}
            >
              {language === 'ar' ? 'تم ✓' : 'Done ✓'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'adhkar', category: 'all' })}
              className="min-h-[42px] text-xs sm:text-sm font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {language === 'ar' ? 'المزيد' : 'More'}
            </button>
          </div>
        </article>

        {/* Card C: أذكار الصباح والمساء والأذكار المختلطة */}
        <article
          className="rounded-3xl p-5 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-arabic-serif text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar' ? 'أذكار الصباح والمساء والأذكار المختلطة' : 'Morning, Evening & Mixed Adhkar'}
              </h3>
              <p className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                {language === 'ar' ? 'ألا بذكر الله تطمئن القلوب' : 'Verily in remembrance of Allah hearts find peace'}
              </p>
            </div>
            <span
              className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              <Layers className="w-5 h-5" />
            </span>
          </div>

          <div
            className="rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12"
            style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
          >
            {/* Sun over Theme Arch Vector Artwork */}
            <div
              className="sm:col-span-4 flex items-center justify-center p-4"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <svg viewBox="0 0 110 110" className="w-20 h-20">
                <path d="M12 95 L12 48 Q55 12 98 48 L98 95 Z" fill="var(--bg-surface)" fillOpacity="0.18" stroke="var(--accent-contrast)" strokeWidth="2.5" />
                <circle cx="55" cy="56" r="21" fill="var(--accent-gold)" />
                <circle cx="55" cy="56" r="27" fill="none" stroke="var(--accent-contrast)" strokeWidth="2" strokeDasharray="4 4" opacity="0.65" />
                <path d="M18 82 Q55 72 92 82 L92 95 L18 95 Z" fill="var(--bg-surface)" opacity="0.9" />
              </svg>
            </div>

            <div className="sm:col-span-8 p-4 flex flex-col justify-between gap-3">
              <p dir="rtl" className="font-arabic-serif text-base sm:text-lg leading-loose text-right" style={{ color: 'var(--text-primary)' }}>
                {featuredDhikr.text}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold" style={{ color: 'var(--accent-gold)' }}>
                  {featuredDhikr.title[language]}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onMarkFeaturedDhikrDone(featuredDhikr.id, featuredDhikr.count)}
                    className="min-h-[34px] px-2.5 py-1 rounded-xl text-xs font-bold"
                    style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-gold)' }}
                  >
                    {(progressMap[featuredDhikr.id] || 0) >= featuredDhikr.count
                      ? (language === 'ar' ? 'مكتمل ✓' : 'Done ✓')
                      : (language === 'ar' ? 'تمت القراءة' : 'Mark Read')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void toggleDhikrRecitation(
                        `home-${featuredDhikr.id}`,
                        featuredDhikr.text,
                        'تعذر تشغيل الصوت'
                      )
                    }
                    className="min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5"
                    style={{
                      backgroundColor: audioStatus === 'playing' ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: audioStatus === 'playing' ? 'var(--accent-contrast)' : 'var(--accent-primary)',
                    }}
                  >
                    {audioStatus === 'loading' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : audioStatus === 'playing' ? (
                      <Square className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    <span>{audioStatus === 'playing' ? (language === 'ar' ? 'إيقاف' : 'Stop') : (language === 'ar' ? 'استماع' : 'Listen')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'adhkar', category: 'morning' })}
              className="min-h-[44px] px-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)', border: '1px solid var(--accent-gold)' }}
            >
              <Sun className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-gold)' }} />
              <span>{language === 'ar' ? 'أذكار الصباح' : language === 'fr' ? 'Matin' : 'Morning'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'adhkar', category: 'evening' })}
              className="min-h-[44px] px-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
            >
              <Moon className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-primary)' }} />
              <span>{language === 'ar' ? 'أذكار المساء' : language === 'fr' ? 'Soir' : 'Evening'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'adhkar', category: 'mixed' })}
              className="min-h-[44px] px-2 rounded-xl text-xs sm:text-sm font-bold"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              {language === 'ar' ? 'الأذكار المختلطة' : 'Mixed Adhkar'}
            </button>
          </div>
        </article>

        {/* Card D: استباق (التنافس على الخير) */}
        <article
          className="rounded-3xl p-5 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--accent-contrast)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-arabic-serif text-lg sm:text-xl font-bold">
                {language === 'ar' ? 'استباق — التنافس على الخير' : 'Istibaq — Dhikr Race'}
              </h3>
              <p className="text-xs opacity-90 mt-1">
                {language === 'ar'
                  ? 'فعاليات مستمرة للتنافس في الذكر والخيرات، اغتنموا الفرصة واستبقوا الخيرات.'
                  : 'Global community Dhikr & Tasbeeh milestones'}
              </p>
            </div>
            <span
              className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-primary)' }}
            >
              <Trophy className="w-5 h-5" />
            </span>
          </div>

          <div className="space-y-2.5">
            {[
              { label: language === 'ar' ? '30 مليون تسبيح (يثقل الميزان)' : '30M Tasbeeh Goal', val: '25.6M', pct: 85 },
              { label: language === 'ar' ? '45 مليون حوقلة (كنز بالجنة)' : '45M Hawqala Goal', val: '38.9M', pct: 86 },
              {
                label: language === 'ar' ? '50 مليون تهليلة + تسبيحك' : '50M Tahlil Goal',
                val: `${formatDigits(tasbeehLifetime)} + 42.6M`,
                pct: 88,
              },
            ].map((bar, i) => (
              <div
                key={i}
                className="relative rounded-2xl overflow-hidden px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-bold"
                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
              >
                <div
                  className="absolute inset-y-0 left-0 pointer-events-none"
                  style={{ width: `${bar.pct}%`, backgroundColor: 'var(--accent-soft)' }}
                />
                <span className="relative z-10">{bar.label}</span>
                <span dir="ltr" className="relative z-10 tabular-nums" style={{ color: 'var(--accent-gold)' }}>
                  {bar.val}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ kind: 'tasbeeh', sub: 'race' })}
            className="w-full min-h-[44px] rounded-2xl text-xs sm:text-sm font-bold shadow-xs transition-transform active:scale-[0.99]"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-primary)' }}
          >
            {language === 'ar' ? 'اكتشف كل المبادرات وشارك بتسبيحك' : 'Explore All Initiatives'}
          </button>
        </article>

        {/* Card E: سلة الخير */}
        <article
          className="rounded-3xl p-5 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1.5px solid var(--accent-primary)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-arabic-serif text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar' ? 'سلة الخير — برامج العلم والعمل الصالح' : 'Sallat Al-Khayr Programs'}
              </h3>
              <p className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                {language === 'ar' ? 'صنائع المعروف تقي مصارع السوء' : 'Community knowledge & uplifting deeds'}
              </p>
            </div>
            <span
              className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              <ShoppingBasket className="w-5 h-5" />
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                { id: 'book_exchange', label: { ar: 'تبادل الكتب وإعارتها', fr: 'Échange Livres', en: 'Book Exchange' }, icon: <ArrowLeftRight className="w-4 h-4" /> },
                { id: 'quran_hifz', label: { ar: 'حفظ القرآن الكريم', fr: 'Hifz Coran', en: 'Quran Hifz' }, icon: <BookText className="w-4 h-4" /> },
                { id: 'hadith_mutun', label: { ar: 'حفظ الأحاديث والمتون', fr: 'Hadith & Moutoun', en: 'Hadith & Mutun' }, icon: <GraduationCap className="w-4 h-4" /> },
                { id: 'siyar_study', label: { ar: 'تدارس السير والتراجم', fr: 'Cercles Sîrah', en: 'Siyar Circles' }, icon: <History className="w-4 h-4" /> },
              ] as const
            ).map((prog) => (
              <button
                key={prog.id}
                type="button"
                onClick={() => onNavigate({ kind: 'goodwill', program: prog.id })}
                className="min-h-[54px] p-3 rounded-2xl text-start flex items-center gap-2.5 transition-transform active:scale-[0.98]"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <span className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}>
                  {prog.icon}
                </span>
                <span className="text-xs font-bold leading-snug">{prog.label[language]}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ kind: 'goodwill', program: 'book_exchange' })}
            className="w-full min-h-[44px] rounded-xl text-xs sm:text-sm font-bold"
            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
          >
            {language === 'ar' ? 'فتح سلة الخير وبرامج التطوع ←' : 'Open Sallat Al-Khayr →'}
          </button>
        </article>

        {/* Card F: كفالة اليتامى والمساكين */}
        <article
          className="rounded-3xl p-5 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1.5px solid var(--accent-gold)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-arabic-serif text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar' ? 'كفالة اليتامى والمساكين' : 'Orphans & Needy Care'}
              </h3>
              <p className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                {language === 'ar' ? '«أنا وكافل اليتيم في الجنة هكذا»' : 'Dedicated Orphan Care & Direct Aid'}
              </p>
            </div>
            <span
              className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent-gold)', color: '#FFFFFF' }}
            >
              <HeartHandshake className="w-5 h-5" />
            </span>
          </div>

          <div
            className="p-4 rounded-2xl space-y-2"
            style={{ backgroundColor: 'var(--bg-surface-alt)' }}
          >
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {language === 'ar'
                ? 'ركن مستقل لتنسيق كفالة الأيتام، قفاف الأرامل والمعوزين، كسوة العيد، وسقيا الماء والتبرعات المباشرة عبر البريد الرسمي khoulyoum@gmail.com.'
                : 'Dedicated hub for orphan sponsorship, family food baskets, medical aid, and clean water charity coordinated via khoulyoum@gmail.com.'}
            </p>
            {charityBasketCount > 0 && (
              <div className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                {language === 'ar'
                  ? `مساهمات محفوظة في سلة التبرعات: ${formatDigits(charityBasketCount)}`
                  : `Saved orphan aid items: ${charityBasketCount}`}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'charity' })}
              className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold"
              style={{ backgroundColor: 'var(--accent-gold)', color: '#FFFFFF' }}
            >
              {language === 'ar' ? 'صفحة كفالة الأيتام' : 'Orphans Page'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'zakat' })}
              className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
            >
              {language === 'ar' ? 'حاسبة الزكاة والصدقة' : 'Zakat Calculator'}
            </button>
          </div>
        </article>

        {/* Card G: الفوائد — كل يوم فائدة كل يوم معلومة */}
        <article
          className="rounded-3xl p-5 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-arabic-serif text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar' ? 'الفوائد — كل يوم فائدة ومعلومة' : 'Daily Benefits & Wisdom'}
              </h3>
              <p className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                {language === 'ar' ? 'وقل رب زدني علماً' : 'My Lord, increase me in knowledge'}
              </p>
            </div>
            <span
              className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
            >
              <Lightbulb className="w-5 h-5" />
            </span>
          </div>

          <div
            onClick={() =>
              setHomeDetailModal({
                title: featuredFact.title[language],
                subtitle: featuredFact.category[language],
                body: featuredFact.body[language],
                reference: featuredFact.reference[language],
              })
            }
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setHomeDetailModal({
                  title: featuredFact.title[language],
                  subtitle: featuredFact.category[language],
                  body: featuredFact.body[language],
                  reference: featuredFact.reference[language],
                });
              }
            }}
            className="rounded-2xl p-4 space-y-2.5 cursor-pointer transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--bg-surface-alt)' }}
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
              <span style={{ color: 'var(--accent-gold)' }}>
                {featuredFact.category[language]}
              </span>
              <span style={{ color: 'var(--accent-primary)' }}>{featuredFact.reference[language]}</span>
            </div>
            <h4 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              {featuredFact.title[language]}
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {featuredFact.body[language]}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setFactIdx((i) => (i - 1 + DAILY_INFO_FACTS.length) % DAILY_INFO_FACTS.length)}
                aria-label="Prev"
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setFactIdx((i) => (i + 1) % DAILY_INFO_FACTS.length)}
                aria-label="Next"
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate({ kind: 'library', sub: 'daily_info' })}
              className="flex-1 min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              {language === 'ar'
                ? `المزيد من الفوائد (${formatDigits(DAILY_INFO_FACTS.length)})`
                : `More Benefits (${DAILY_INFO_FACTS.length})`}
            </button>
          </div>
        </article>

        {/* Card H: الدعاء + ختمة القرآن */}
        <article
          className="rounded-3xl p-5 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-arabic-serif text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar' ? 'الدعاء وختمة القرآن' : 'Supplications & Quran Khatmah'}
              </h3>
              <p className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                {language === 'ar'
                  ? 'دعوة المسلم لأخيه بظهر الغيب مستجابة'
                  : 'Supplications & daily Mushaf tracker'}
              </p>
            </div>
            <span
              className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
            >
              <BookText className="w-5 h-5" />
            </span>
          </div>

          <div
            onClick={() =>
              setHomeDetailModal({
                title: featuredDua.title[language],
                subtitle: language === 'ar' ? 'الدعاء المأثور' : 'Featured Dua',
                body: featuredDua.text,
                reference: featuredDua.source?.[language],
              })
            }
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setHomeDetailModal({
                  title: featuredDua.title[language],
                  subtitle: language === 'ar' ? 'الدعاء المأثور' : 'Featured Dua',
                  body: featuredDua.text,
                  reference: featuredDua.source?.[language],
                });
              }
            }}
            className="rounded-2xl p-4 space-y-2.5 cursor-pointer transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--bg-surface-alt)' }}
          >
            <div className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
              {featuredDua.title[language]}
            </div>
            <p dir="rtl" className="font-arabic-serif text-base leading-loose text-right" style={{ color: 'var(--text-primary)' }}>
              {featuredDua.text}
            </p>
            <div className="flex items-center justify-between gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setAmeenCount((c) => c + 1)}
                className="min-h-[34px] px-3 rounded-xl text-xs font-bold flex items-center gap-1.5"
                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-primary)' }}
              >
                <Heart className="w-3.5 h-3.5" style={{ color: 'var(--accent-gold)' }} />
                <span>{language === 'ar' ? `آمين (${formatDigits(ameenCount)})` : `Ameen (${ameenCount})`}</span>
              </button>
              <button
                type="button"
                onClick={() => setDuaIdx((i) => (i + 1) % SUPPLICATIONS_DATA.length)}
                className="text-xs font-bold"
                style={{ color: 'var(--accent-primary)' }}
              >
                {language === 'ar' ? 'دعاء آخر ↻' : 'Next Dua ↻'}
              </button>
            </div>
          </div>

          <div
            className="rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2"
            style={{ backgroundColor: 'var(--gold-soft)' }}
          >
            <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
              {language === 'ar'
                ? `ختمة اليوم: ${formatDigits(quranPagesToday)} / ${formatDigits(quranGoalPages)} صفحات`
                : `Daily Khatmah: ${quranPagesToday} / ${quranGoalPages} pages`}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate({ kind: 'quran' })}
                className="min-h-[36px] px-3 rounded-xl text-xs font-bold"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
              >
                {language === 'ar' ? 'المصحف' : 'Mushaf'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ kind: 'duas' })}
                className="min-h-[36px] px-3 rounded-xl text-xs font-bold"
                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
              >
                {language === 'ar' ? 'كل الأدعية' : 'All Duas'}
              </button>
            </div>
          </div>
        </article>
      </section>
        );
      })()}

      {/* 5. Unified All-Shortcuts Directory Inside Blue Interface */}
      {(() => {
        const blk = homeLayout.blocks.find((b) => b.id === 'directory');
        const idx = homeLayout.blocks.findIndex((b) => b.id === 'directory');
        if (blk?.hidden) return null;
        return (
          <div className={getBlockWrapperClass(blk?.size || 'md')} style={{ order: idx >= 0 ? idx : 6 }}>
            <HomeUnifiedDirectory
              language={language}
              iconStyle={iconStyle}
              includeDeveloperPortal={hasDeveloperPortalAccess(accessRole)}
              customSectionIcons={customSectionIcons}
              customSectionIconStyles={customSectionIconStyles}
              customIconColors={customIconColors}
              onNavigate={onNavigate}
            />
          </div>
        );
      })()}

      {/* Inline Home Location & GPS Picker Modal (All 69 Algerian Wilayas + Worldwide) */}
      {locationModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={language === 'ar' ? 'تحديد الموقع والولاية' : 'Select Location & GPS'}
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
        >
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setLocationModalOpen(false)}
          />
          <div
            className="relative z-10 w-full sm:max-w-lg max-h-[88vh] flex flex-col rounded-3xl p-5 sm:p-6 space-y-4 mb-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--accent-gold)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-arabic-serif text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  {language === 'ar' ? 'تحديد الموقع الجغرافي (69 ولاية)' : 'Location & 69 Algerian Wilayas'}
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {activeCityLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLocationModalOpen(false)}
                aria-label={language === 'ar' ? 'إغلاق' : 'Close'}
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleDetectGps}
                disabled={locatingGps || locatingNet}
                className="w-full min-h-[46px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.99]"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
              >
                {locatingGps ? <Loader2 className="w-4 h-4 animate-spin" /> : <LocateFixed className="w-4 h-4" />}
                <span>
                  {locatingGps
                    ? UI_TEXT[language].prayers.detectingGps
                    : UI_TEXT[language].prayers.detectGpsBtn}
                </span>
              </button>

              <button
                type="button"
                onClick={() => void handleDetectViaInternet()}
                disabled={locatingNet || locatingGps}
                className="w-full min-h-[46px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.99]"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--accent-primary)',
                  border: '1.5px solid var(--accent-primary)',
                }}
              >
                {locatingNet ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
                <span>
                  {locatingNet
                    ? language === 'ar'
                      ? 'جاري التحديد بالإنترنت...'
                      : 'Detecting via IP...'
                    : language === 'ar'
                      ? 'تحديد الموقع بالإنترنت'
                      : language === 'fr'
                        ? 'Localisation Internet'
                        : 'Locate via Internet'}
                </span>
              </button>
            </div>

            {gpsError && (
              <p className="text-xs text-center" style={{ color: 'var(--accent-gold)' }}>
                {gpsError}
              </p>
            )}

            <ImeSafeSearchInput
              value={wilayaSearch}
              onValueChange={setWilayaSearch}
              placeholder={
                language === 'ar'
                  ? 'ابحث باسم البلدية أو الولاية أو الرقم (01 إلى 69)...'
                  : language === 'fr'
                    ? 'Chercher une commune ou wilaya (01-69)...'
                    : 'Search commune or 69 Algerian Wilayas...'
              }
              ariaLabel={language === 'ar' ? 'بحث في البلديات والولايات' : 'Search wilayas'}
              isRtl={language === 'ar'}
              iconSize="sm"
              inputClassName={`min-h-[42px] py-2 rounded-xl text-xs sm:text-sm ${
                language === 'ar' ? 'pr-9 pl-9' : 'pl-9 pr-9'
              }`}
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            />

            {filteredMunicipalities.length > 0 && (
              <div
                className="rounded-2xl p-3 space-y-2 shrink-0"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between text-[11px] font-bold" style={{ color: 'var(--accent-primary)' }}>
                  <span>
                    {wilayaSearch.trim()
                      ? language === 'ar'
                        ? 'البلديات المطابقة للبحث:'
                        : 'Matching Municipalities:'
                      : language === 'ar'
                        ? `بلديات الولاية (${filteredMunicipalities[0]?.wilayaNameAr || ''}):`
                        : `Communes (${filteredMunicipalities[0]?.wilayaNameAr || ''}):`}
                  </span>
                  <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {formatDigits(filteredMunicipalities.length)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                  {filteredMunicipalities.map((m) => (
                    <button
                      key={`${m.wilayaId}-${m.nameAr}`}
                      type="button"
                      onClick={() => {
                        onSelectCityPreset(m.wilayaId);
                        onSetCustomCoords({
                          lat: m.lat,
                          lng: m.lng,
                          label:
                            language === 'ar'
                              ? `بلدية ${m.nameAr}، ${m.wilayaNameAr}، الجزائر`
                              : `${m.nameFr}, ${m.wilayaNameAr}, Algérie`,
                        });
                        setLocationModalOpen(false);
                      }}
                      className="min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <MapPin className="w-3 h-3 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                      <span>{language === 'ar' ? m.nameAr : m.nameFr}</span>
                      {wilayaSearch.trim() && (
                        <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                          ({m.wilayaNameAr})
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto space-y-1.5 pe-1">
              {filteredWilayas.map((city) => {
                const selected = !customCoords && selectedCityId === city.id;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => {
                      onSelectCityPreset(city.id);
                      setLocationModalOpen(false);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-2 text-start transition-colors"
                    style={{
                      backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      border: `1px solid ${selected ? 'var(--accent-primary)' : 'transparent'}`,
                      color: 'var(--text-primary)',
                    }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {city.wilayaCode && (
                        <span
                          className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold tabular-nums shrink-0"
                          style={{
                            backgroundColor: selected ? 'var(--accent-primary)' : 'var(--bg-surface)',
                            color: selected ? 'var(--accent-contrast)' : 'var(--accent-gold)',
                          }}
                        >
                          {formatDigits(city.wilayaCode)}
                        </span>
                      )}
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-bold truncate">{city.name[language]}</div>
                        <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                          {city.country[language]}
                        </div>
                      </div>
                    </div>
                    {selected && <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mosque Header Backdrop Gallery & Upload Modal — Portaled to avoid Android WebView flex collapse */}
      {mosqueGalleryOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={language === 'ar' ? 'معرض صور المسجد' : 'Mosque Backdrop Gallery'}
            dir={language === 'ar' ? 'rtl' : 'ltr'}
            className="fixed inset-0 z-[9990] flex items-center justify-center p-3 sm:p-5"
            style={{ backgroundColor: 'rgba(2, 8, 23, 0.68)', backdropFilter: 'blur(6px)' }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setMosqueGalleryOpen(false);
            }}
          >
            <div
              className="w-full max-w-2xl rounded-3xl shadow-2xl"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1.5px solid var(--accent-gold)',
                maxHeight: '88dvh',
                overflowY: 'auto',
                WebkitOverflowScrolling: 'touch',
                display: 'block',
                padding: '18px',
              }}
            >
              {/* Sticky header */}
              <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="min-w-0">
                  <h3 className="font-arabic-serif text-lg sm:text-xl font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                    {language === 'ar'
                      ? `خلفيات المسجد المتحركة (${formatDigits(MOSQUE_HEADER_BACKDROPS.length)})`
                      : `Animated Mosque Backdrops (${MOSQUE_HEADER_BACKDROPS.length})`}
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {language === 'ar'
                      ? 'اختر الخلفية وتأثير الحركة أو ارفع صورتك لدمجها فوراً بالحركة السماوية'
                      : 'Choose a scene, motion effect, or upload your photo with live motion'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMosqueGalleryOpen(false)}
                  aria-label={language === 'ar' ? 'إغلاق' : 'Close'}
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Motion & quick controls */}
              <div
                className="rounded-2xl p-3 space-y-2.5 mb-4"
                style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
                    <Sparkles className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                    {language === 'ar' ? 'تأثير الحركة السماوية' : 'Sky Animation'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => syncMotionEffectToAdhan(effectiveMosqueBg.motionEffect || 'stars')}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                    >
                      {language === 'ar' ? 'مزامنة مع الأذان' : 'Sync to Adhan'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateMosqueBg({
                          ...effectiveMosqueBg,
                          motionSpeed: effectiveMosqueBg.motionSpeed === 'normal' ? 'calm' : 'normal',
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap"
                      style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--accent-primary)' }}
                    >
                      {effectiveMosqueBg.motionSpeed === 'normal'
                        ? language === 'ar' ? 'السرعة: حيوية' : 'Speed: Vivid'
                        : language === 'ar' ? 'السرعة: هادئة' : 'Speed: Calm'}
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {MOTION_MODES.map((m) => {
                    const active = (effectiveMosqueBg.motionEffect || 'auto') === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => updateMosqueBg({ ...effectiveMosqueBg, motionEffect: m.id })}
                        className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                        style={{
                          backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                          color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        }}
                      >
                        {language === 'ar' ? m.labelAr : m.labelEn}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-3 text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  <span>{language === 'ar' ? 'ارتفاع الخلفية:' : 'Height:'}</span>
                  <input
                    type="range"
                    min={220}
                    max={410}
                    step={5}
                    value={effectiveMosqueBg.heightPx ?? 315}
                    onChange={(e) => updateMosqueBg({ ...effectiveMosqueBg, heightPx: Number(e.target.value) })}
                    className="flex-1 accent-[var(--accent-primary)]"
                  />
                  <span dir="ltr" className="tabular-nums font-bold">{effectiveMosqueBg.heightPx ?? 315}px</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => updateMosqueBg({ ...effectiveMosqueBg, hudVisible: !(effectiveMosqueBg.hudVisible ?? true) })}
                    className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: (effectiveMosqueBg.hudVisible ?? true) ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      color: (effectiveMosqueBg.hudVisible ?? true) ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {(effectiveMosqueBg.hudVisible ?? true)
                      ? language === 'ar' ? 'الأزرار العائمة: ظاهرة' : 'Overlay: Shown'
                      : language === 'ar' ? 'الأزرار العائمة: مخفية' : 'Overlay: Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateMosqueBg({ ...effectiveMosqueBg, birdsEnabled: !(effectiveMosqueBg.birdsEnabled ?? true) })}
                    className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: (effectiveMosqueBg.birdsEnabled ?? true) ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      color: (effectiveMosqueBg.birdsEnabled ?? true) ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {(effectiveMosqueBg.birdsEnabled ?? true)
                      ? language === 'ar' ? 'الطيور: مفعّلة' : 'Birds: On'
                      : language === 'ar' ? 'الطيور: متوقفة' : 'Birds: Off'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMosqueGalleryOpen(false);
                      setCrescentEditorOpen(true);
                    }}
                    className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--accent-gold)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {language === 'ar' ? 'تخصيص الهلال' : 'Crescent'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(
                    [
                      { id: 'all', label: language === 'ar' ? `الكل (${formatDigits(MOSQUE_HEADER_BACKDROPS.length)})` : 'All' },
                      { id: '4k', label: language === 'ar' ? 'مشاهد 4K فاخرة' : '4K Luxury' },
                      { id: 'photo', label: language === 'ar' ? 'صور مساجد حقيقية' : 'Mosque Photos' },
                      { id: 'scene', label: language === 'ar' ? 'مشاهد مرسومة' : 'Artistic Scenes' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setMosqueGalleryFilter(tab.id)}
                      className="px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                      style={{
                        backgroundColor: mosqueGalleryFilter === tab.id ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: mosqueGalleryFilter === tab.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Upload custom photo bar */}
              <div className="mb-4">
                <label
                  className="rounded-2xl p-3.5 flex items-center gap-3 cursor-pointer border-2 border-dashed w-full"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: effectiveMosqueBg.selectedId === 'custom_upload' ? 'var(--accent-gold)' : 'var(--accent-primary)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {customMosqueMedia?.kind === 'video' ? (
                    <video
                      src={customMosqueMedia.objectUrl}
                      muted
                      loop
                      autoPlay
                      playsInline
                      className="w-16 h-12 rounded-xl object-cover shrink-0 border"
                      style={{ borderColor: 'var(--accent-gold)' }}
                    />
                  ) : (customMosqueMedia?.objectUrl || effectiveMosqueBg.customImageDataUrl) ? (
                    <img
                      src={customMosqueMedia?.objectUrl || effectiveMosqueBg.customImageDataUrl}
                      alt="Custom mosque preview"
                      className="w-16 h-12 rounded-xl object-cover shrink-0 border"
                      style={{ borderColor: 'var(--accent-gold)' }}
                    />
                  ) : (
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                    >
                      <Upload className="w-5 h-5" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold">
                      {language === 'ar' ? 'رفع صورة أو فيديو حي (MP4/WebM) ودمجه تلقائياً' : 'Upload image or live video (MP4/WebM)'}
                    </div>
                    <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {mosqueUploadMsg || (language === 'ar' ? 'يُحفظ بأمان على الجهاز ويُفعّل فوراً مع المؤثرات السماوية الحية' : 'Saved safely locally and applied immediately')}
                    </div>
                  </div>
                  <input
                    type="file"
                    accept="image/*,video/mp4,video/webm,video/quicktime"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      try {
                        const meta = await saveCustomMediaFile('mosque_bg_v1', file);
                        updateMosqueBg({
                          ...effectiveMosqueBg,
                          selectedId: 'custom_upload',
                          customImageDataUrl: meta.kind === 'image' ? meta.objectUrl : undefined,
                          motionEffect:
                            !effectiveMosqueBg.motionEffect || effectiveMosqueBg.motionEffect === 'none'
                              ? 'stars'
                              : effectiveMosqueBg.motionEffect,
                          hudVisible: true,
                        });
                        setMosqueUploadMsg(
                          meta.kind === 'video'
                            ? `تم دمج فيديو الخلفية بنجاح: ${meta.name}`
                            : `تم دمج صورة الخلفية بنجاح: ${meta.name}`
                        );
                        setMosqueGalleryOpen(false);
                      } catch (err) {
                        setMosqueUploadMsg(getCustomMediaErrorAr(err));
                      }
                    }}
                  />
                </label>
              </div>

              {/* Explicitly sized grid cards (immune to Android WebView flex collapse) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                  gridAutoRows: '176px',
                  gap: '12px',
                  paddingBottom: '12px',
                }}
              >
                {(customMosqueMedia?.objectUrl || effectiveMosqueBg.customImageDataUrl) && mosqueGalleryFilter !== '4k' && (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      updateMosqueBg({
                        ...effectiveMosqueBg,
                        selectedId: 'custom_upload',
                        motionEffect:
                          !effectiveMosqueBg.motionEffect || effectiveMosqueBg.motionEffect === 'none'
                            ? 'stars'
                            : effectiveMosqueBg.motionEffect,
                        hudVisible: true,
                      });
                      setMosqueGalleryOpen(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        updateMosqueBg({ ...effectiveMosqueBg, selectedId: 'custom_upload', hudVisible: true });
                        setMosqueGalleryOpen(false);
                      }
                    }}
                    className="rounded-2xl overflow-hidden cursor-pointer select-none"
                    style={{
                      height: '176px',
                      backgroundColor: 'var(--bg-surface-alt)',
                      border: `2px solid ${effectiveMosqueBg.selectedId === 'custom_upload' ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <div style={{ position: 'relative', width: '100%', height: '116px', overflow: 'hidden' }}>
                      {customMosqueMedia?.kind === 'video' ? (
                        <video
                          src={customMosqueMedia.objectUrl}
                          autoPlay
                          muted
                          loop
                          playsInline
                          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <img
                          src={customMosqueMedia?.objectUrl || effectiveMosqueBg.customImageDataUrl}
                          alt={language === 'ar' ? 'صورتي المرفوعة' : 'Uploaded photo'}
                          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      )}
                      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 25%, rgba(0,0,0,0.65) 100%)' }} />
                      <div style={{ position: 'absolute', bottom: '8px', insetInlineStart: '8px', insetInlineEnd: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#FFFFFF' }}>
                        <span className="text-[11px] font-bold truncate">
                          {customMosqueMedia?.kind === 'video'
                            ? (language === 'ar' ? 'فيديو المسجد الحي' : 'Live Video')
                            : (language === 'ar' ? 'صورتي المرفوعة' : 'My Photo')}
                        </span>
                        {effectiveMosqueBg.selectedId === 'custom_upload' && (
                          <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                    </div>
                    <div style={{ height: '56px', padding: '8px 10px' }}>
                      <p className="text-[11px] line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                        {language === 'ar' ? 'مدمجة مباشرة مع التأثيرات المتحركة' : 'Live motion active on photo'}
                      </p>
                    </div>
                  </div>
                )}

                {MOSQUE_HEADER_BACKDROPS.filter((item) => {
                  if (mosqueGalleryFilter === '4k') return item.id.endsWith('_4k');
                  if (mosqueGalleryFilter === 'photo') return item.kind === 'photo';
                  if (mosqueGalleryFilter === 'scene') return item.kind === 'gradient';
                  return true;
                }).map((item) => {
                  const selected = effectiveMosqueBg.selectedId === item.id;
                  const selectItem = () => {
                    updateMosqueBg({
                      ...effectiveMosqueBg,
                      selectedId: item.id,
                      motionEffect:
                        !effectiveMosqueBg.motionEffect || effectiveMosqueBg.motionEffect === 'none'
                          ? 'auto'
                          : effectiveMosqueBg.motionEffect,
                      hudVisible: true,
                    });
                    setMosqueGalleryOpen(false);
                  };
                  return (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onClick={selectItem}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          selectItem();
                        }
                      }}
                      className="rounded-2xl overflow-hidden text-start transition-transform active:scale-[0.98] cursor-pointer select-none"
                      style={{
                        height: '176px',
                        backgroundColor: 'var(--bg-surface-alt)',
                        border: `2px solid ${selected ? 'var(--accent-gold)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      <div
                        style={{
                          position: 'relative',
                          width: '100%',
                          height: '116px',
                          overflow: 'hidden',
                          background: item.gradientCss,
                        }}
                      >
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={item.titleAr}
                            referrerPolicy="no-referrer"
                            style={{
                              position: 'absolute',
                              inset: 0,
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                            }}
                          />
                        )}
                        <div style={{ position: 'absolute', inset: 0, background: item.scrimCss }} />
                        <div
                          style={{
                            position: 'absolute',
                            bottom: '8px',
                            insetInlineStart: '8px',
                            insetInlineEnd: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '6px',
                            color: '#FFFFFF',
                          }}
                        >
                          <span className="text-[11px] font-bold leading-tight drop-shadow line-clamp-2">
                            {language === 'ar' ? item.titleAr : item.titleEn}
                          </span>
                          {selected && (
                            <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                              <Check className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                      </div>
                      <div
                        style={{
                          height: '56px',
                          padding: '8px 10px',
                          overflow: 'hidden',
                        }}
                      >
                        <p className="text-[11px] leading-snug line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                          {item.subtitleAr}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Pop-up Modal for Selected Home Benefit or Dua */}
      {homeDetailModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={homeDetailModal.title}
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
        >
          <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setHomeDetailModal(null)} />
          <div
            className="relative z-10 w-full sm:max-w-lg rounded-3xl p-5 sm:p-6 space-y-4 mb-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--accent-gold)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                  {homeDetailModal.subtitle}
                </div>
                <h3 className="font-arabic-serif text-lg sm:text-xl font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
                  {homeDetailModal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setHomeDetailModal(null)}
                aria-label={language === 'ar' ? 'إغلاق' : 'Close'}
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p
              dir="rtl"
              className="font-arabic-serif text-base sm:text-lg leading-[2.0] text-right p-4 rounded-2xl"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
            >
              {homeDetailModal.body}
            </p>
            {homeDetailModal.reference && (
              <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                {homeDetailModal.reference}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Insert Tab at Chosen Index (Default: Middle of Home Quick Tabs) */}
      {insertTabModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={language === 'ar' ? 'إضافة تبويب في وسط الرئيسية' : 'Insert Home Tab'}
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-4 sm:p-5 sm:pt-6"
        >
          <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setInsertTabModalOpen(false)} />
          <div
            className="relative z-10 w-full sm:max-w-xl max-h-[88vh] flex flex-col rounded-3xl p-5 space-y-4 overflow-hidden mb-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--accent-primary)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.38)',
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-arabic-serif text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  {language === 'ar' ? 'إضافة تبويب في وسط الرئيسية أو أي موضع' : 'Insert Shortcut Tab in Home'}
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {language === 'ar'
                    ? 'حدد موضع الإدراج (افتراضياً في المنتصف تماماً) وحجم الأيقونة ثم اختر القسم'
                    : 'Choose insertion position (default middle) and tab size'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInsertTabModalOpen(false)}
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl p-3 space-y-2.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
              <div className="flex items-center justify-between gap-2 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                <span>
                  {language === 'ar'
                    ? `موضع الإدراج: رقم ${formatDigits(insertTabIndex + 1)} من ${formatDigits(homeLayout.quickTabs.length + 1)}`
                    : `Insert at index ${insertTabIndex + 1} / ${homeLayout.quickTabs.length + 1}`}
                </span>
                <button
                  type="button"
                  onClick={() => setInsertTabIndex(Math.floor(homeLayout.quickTabs.length / 2))}
                  className="px-2 py-0.5 rounded-lg text-[11px] font-bold"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                >
                  {language === 'ar' ? 'الوسط تماماً' : 'Exact Middle'}
                </button>
              </div>
              <input
                type="range"
                min={0}
                max={homeLayout.quickTabs.length}
                value={insertTabIndex}
                onChange={(e) => setInsertTabIndex(Number(e.target.value))}
                className="w-full accent-[var(--accent-primary)]"
              />
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'ar' ? 'الحجم:' : 'Size:'}
                </span>
                {(['sm', 'md', 'lg', 'wide'] as HomeItemSize[]).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setInsertTabSize(sz)}
                    className="px-2.5 py-1 rounded-xl text-[11px] font-bold"
                    style={{
                      backgroundColor: insertTabSize === sz ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: insertTabSize === sz ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    }}
                  >
                    {homeSizeLabel(sz, language)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto pe-1">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pb-2">
                {Array.from(allLauncherItemsMap.values()).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      const newEntry: HomeQuickTabEntry = {
                        id: `custom-${item.id}-${Date.now()}`,
                        size: insertTabSize,
                        launcherId: item.id,
                      };
                      setHomeLayout((prev) => {
                        const nextTabs = [...prev.quickTabs];
                        const safeIdx = Math.max(0, Math.min(nextTabs.length, insertTabIndex));
                        nextTabs.splice(safeIdx, 0, newEntry);
                        return { ...prev, quickTabs: nextTabs };
                      });
                      setInsertTabModalOpen(false);
                    }}
                    className="p-2.5 rounded-2xl text-start flex items-center gap-2 shrink-0 w-full transition hover:brightness-95"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                  >
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: item.bg, color: item.fg }}
                    >
                      {renderLauncherItemIcon(item, customSectionIcons, 'w-4 h-4')}
                    </span>
                    <span className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                      {item.label[language]}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Home Blocks Order, Size & Visibility Customizer */}
      {blockCustomizerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={language === 'ar' ? 'تخصيص كتل الرئيسية' : 'Customize Home Blocks'}
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-4 sm:p-5 sm:pt-6"
        >
          <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setBlockCustomizerOpen(false)} />
          <div
            className="relative z-10 w-full sm:max-w-lg rounded-3xl p-5 space-y-4 mb-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--accent-gold)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.38)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-arabic-serif text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar' ? 'ترتيب وأحجام أقسام الرئيسية' : 'Home Blocks Order & Size'}
              </h3>
              <button
                type="button"
                onClick={() => setBlockCustomizerOpen(false)}
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {homeLayout.blocks.map((blk, i) => {
                const titles: Record<HomeBlockId, string> = {
                  live_featured: language === 'ar' ? 'غرفة المقاعد والراديو والمفكرة والوظائف' : 'Live Room & Quick Cards',
                  apps_dock: language === 'ar' ? 'التطبيقات والأدوات المدمجة' : 'Built-in Apps Dock',
                  online_synced_home: language === 'ar' ? 'مختارات متجددة عبر الإنترنت' : 'Online Synced Picks',
                  walking: language === 'ar' ? 'عداد الخطوات والذكر أثناء المشي' : 'Walking Dhikr Tracker',
                  hadith: language === 'ar' ? 'نافذة كل يوم حديث' : 'Daily Hadith Card',
                  feed_cards: language === 'ar' ? 'بطاقات السنن والورد واليتامى والفوائد والدعاء' : 'Main Feed Cards',
                  directory: language === 'ar' ? 'دليل الأقسام والخدمات الشامل' : 'Unified Directory',
                };
                return (
                  <div
                    key={blk.id}
                    className="rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
                  >
                    <span className="text-xs font-bold" style={{ color: blk.hidden ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                      {titles[blk.id]}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={i === 0}
                        onClick={() =>
                          setHomeLayout((prev) => {
                            const next = [...prev.blocks];
                            [next[i - 1], next[i]] = [next[i], next[i - 1]];
                            return { ...prev, blocks: next };
                          })
                        }
                        className="w-7 h-7 rounded-lg flex items-center justify-center disabled:opacity-35"
                        style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={i === homeLayout.blocks.length - 1}
                        onClick={() =>
                          setHomeLayout((prev) => {
                            const next = [...prev.blocks];
                            [next[i], next[i + 1]] = [next[i + 1], next[i]];
                            return { ...prev, blocks: next };
                          })
                        }
                        className="w-7 h-7 rounded-lg flex items-center justify-center disabled:opacity-35"
                        style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setHomeLayout((prev) => ({
                            ...prev,
                            blocks: prev.blocks.map((b) =>
                              b.id === blk.id ? { ...b, size: nextHomeSize(b.size) } : b
                            ),
                          }))
                        }
                        className="px-2.5 h-7 rounded-lg text-[11px] font-bold"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                      >
                        {homeSizeLabel(blk.size, language)}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setHomeLayout((prev) => ({
                            ...prev,
                            blocks: prev.blocks.map((b) =>
                              b.id === blk.id ? { ...b, hidden: !b.hidden } : b
                            ),
                          }))
                        }
                        className="px-2.5 h-7 rounded-lg text-[11px] font-bold"
                        style={{
                          backgroundColor: blk.hidden ? 'var(--gold-soft)' : 'var(--bg-surface)',
                          color: blk.hidden ? 'var(--accent-gold)' : 'var(--text-secondary)',
                        }}
                      >
                        {blk.hidden ? (language === 'ar' ? 'إظهار' : 'Show') : (language === 'ar' ? 'إخفاء' : 'Hide')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  setHomeLayout({ quickTabs: DEFAULT_HOME_QUICK_TABS, blocks: DEFAULT_HOME_BLOCKS })
                }
                className="px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'استعادة الترتيب الافتراضي' : 'Reset Default Layout'}</span>
              </button>
              <button
                type="button"
                onClick={() => setBlockCustomizerOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
              >
                {language === 'ar' ? 'حفظ' : 'Done'}
              </button>
            </div>
          </div>
        </div>
      )}

      <OnlineContentManagerModal
        open={homeSyncModalOpen}
        onClose={() => setHomeSyncModalOpen(false)}
        language={language}
        sectionId="home_tips"
        sectionLabelAr="مختارات الرئيسية المتجددة"
      />
    </div>
  );
};

const HOME_DIR_ORDER_STORAGE_KEY = 'maalem_home_dir_order_v1';

const HomeUnifiedDirectory: React.FC<{
  language: Language;
  iconStyle: AppIconStyle;
  includeDeveloperPortal?: boolean;
  customSectionIcons?: Record<string, CustomIconId>;
  customSectionIconStyles?: Record<string, AppIconStyle>;
  customIconColors?: CustomIconColorsConfig;
  onNavigate: (route: PortalRoute) => void;
}> = ({
  language,
  iconStyle,
  includeDeveloperPortal = false,
  customSectionIcons,
  customSectionIconStyles,
  customIconColors,
  onNavigate,
}) => {
  const { group1, group2, group3 } = useMemo(
    () => getLauncherGroups(includeDeveloperPortal),
    [includeDeveloperPortal]
  );
  // Deduplicate Home & Settings shortcuts from Home Directory so Settings remains strictly once in the sticky header
  const cleanGroup1 = useMemo(
    () => group1.filter((it) => it.id !== 'l-home' && it.id !== 'l-settings'),
    [group1]
  );

  const [sectionOrderMap, setSectionOrderMap] = useState<Record<string, string[]>>(() => {
    try {
      const raw = localStorage.getItem(HOME_DIR_ORDER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
    } catch {
      return {};
    }
  });
  const [reorderMode, setReorderMode] = useState(false);
  const [dirTileSize, setDirTileSize] = useState<HomeItemSize>(() => {
    try {
      const saved = localStorage.getItem('maalem_home_dir_size_v1');
      if (saved === 'sm' || saved === 'md' || saved === 'lg' || saved === 'wide') return saved;
    } catch {
      // ignore
    }
    return 'md';
  });
  const [draggingItem, setDraggingItem] = useState<{ secId: string; id: string } | null>(null);
  const longPressTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_home_dir_size_v1', dirTileSize);
    } catch {
      // ignore
    }
  }, [dirTileSize]);

  useEffect(() => {
    try {
      localStorage.setItem(HOME_DIR_ORDER_STORAGE_KEY, JSON.stringify(sectionOrderMap));
    } catch {
      // ignore storage error
    }
  }, [sectionOrderMap]);

  const sortItemsByOrder = (secId: string, baseItems: LauncherItem[]): LauncherItem[] => {
    const saved = sectionOrderMap[secId];
    if (!saved || saved.length === 0) return baseItems;
    const rank = new Map<string, number>();
    saved.forEach((id, idx) => rank.set(id, idx));
    return [...baseItems].sort((a, b) => {
      const ra = rank.has(a.id) ? (rank.get(a.id) as number) : 9999;
      const rb = rank.has(b.id) ? (rank.get(b.id) as number) : 9999;
      return ra - rb;
    });
  };

  const moveItemInSection = (secId: string, baseItems: LauncherItem[], idA: string, idB: string) => {
    const ordered = sortItemsByOrder(secId, baseItems).map((x) => x.id);
    const idxA = ordered.indexOf(idA);
    const idxB = ordered.indexOf(idB);
    if (idxA === -1 || idxB === -1 || idxA === idxB) return;
    const next = [...ordered];
    const [removed] = next.splice(idxA, 1);
    next.splice(idxB, 0, removed);
    setSectionOrderMap((prev) => ({ ...prev, [secId]: next }));
  };

  const stepItemInSection = (secId: string, baseItems: LauncherItem[], itemId: string, delta: -1 | 1) => {
    const ordered = sortItemsByOrder(secId, baseItems).map((x) => x.id);
    const idx = ordered.indexOf(itemId);
    const target = idx + delta;
    if (idx === -1 || target < 0 || target >= ordered.length) return;
    const next = [...ordered];
    [next[idx], next[target]] = [next[target], next[idx]];
    setSectionOrderMap((prev) => ({ ...prev, [secId]: next }));
  };

  const cancelLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const startLongPress = () => {
    cancelLongPress();
    longPressTimerRef.current = window.setTimeout(() => {
      setReorderMode(true);
      try {
        navigator.vibrate?.(18);
      } catch {
        // ignore vibrate error
      }
    }, 480);
  };

  const sections: {
    id: string;
    title: Record<Language, string>;
    items: LauncherItem[];
  }[] = [
    {
      id: 'dir-essentials',
      title: {
        ar: 'الأدوات الأساسية والزكاة والمواقيت والبث',
        fr: 'Outils Essentiels, Horaires & Direct',
        en: 'Core Tools, Prayer Utilities & Live TV',
      },
      items: sortItemsByOrder('dir-essentials', cleanGroup1),
    },
    {
      id: 'dir-knowledge',
      title: {
        ar: 'القرآن والأذكار والسبحة والأدب والمكتبة',
        fr: 'Coran, Adhkar, Littérature & Bibliothèque',
        en: 'Quran, Adhkar, Poetry & Library',
      },
      items: sortItemsByOrder('dir-knowledge', group2),
    },
    {
      id: 'dir-corners',
      title: {
        ar: 'الأركان الإيمانية والتربية وفضاء المطور',
        fr: 'Espaces Foi, Éducation & Plateforme',
        en: 'Faith Corners, Upbringing & Developer Space',
      },
      items: sortItemsByOrder('dir-corners', group3),
    },
  ];

  const dirGridColsClass =
    dirTileSize === 'sm'
      ? 'grid-cols-5 sm:grid-cols-7 md:grid-cols-10 gap-2'
      : dirTileSize === 'lg'
        ? 'grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4'
        : dirTileSize === 'wide'
          ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3'
          : 'grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3';

  return (
    <section
      className="rounded-3xl p-5 sm:p-6 space-y-5"
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1.5px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-arabic-serif text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {language === 'ar'
              ? 'دليل الأقسام والخدمات الشامل'
              : language === 'fr'
                ? 'Répertoire complet des sections'
                : 'Complete Sections Directory'}
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {language === 'ar'
              ? 'اضغط مطوّلاً على أي قسم لتحريكه وإعادة ترتيب مكانه بالسحب أو الأسهم، أو غيّر حجم الأيقونات'
              : language === 'fr'
                ? 'Appuyez longuement sur une icône pour réorganiser l’ordre des sections'
                : 'Long-press any section tile to drag, shift, or adjust tile size'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDirTileSize((s) => nextHomeSize(s))}
            className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--accent-gold)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>
              {language === 'ar'
                ? `الحجم: ${homeSizeLabel(dirTileSize, language)}`
                : `Size: ${homeSizeLabel(dirTileSize, language)}`}
            </span>
          </button>
          {Object.keys(sectionOrderMap).length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSectionOrderMap({});
                localStorage.removeItem(HOME_DIR_ORDER_STORAGE_KEY);
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'الترتيب الافتراضي' : 'Reset'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setReorderMode((v) => !v)}
            className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
            style={{
              backgroundColor: reorderMode ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
              color: reorderMode ? 'var(--accent-contrast)' : 'var(--accent-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>
              {reorderMode
                ? language === 'ar'
                  ? 'حفظ الترتيب'
                  : 'Done'
                : language === 'ar'
                  ? 'ترتيب الأقسام'
                  : 'Reorder'}
            </span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {sections.map((sec) => {
          const baseItems =
            sec.id === 'dir-essentials' ? cleanGroup1 : sec.id === 'dir-knowledge' ? group2 : group3;
          return (
            <div
              key={sec.id}
              className="rounded-2xl p-4 space-y-3"
              style={{ backgroundColor: 'var(--bg-surface-alt)' }}
            >
              <h3 className="text-xs sm:text-sm font-bold" style={{ color: 'var(--accent-gold)' }}>
                {sec.title[language]}
              </h3>
              <div className={`grid ${dirGridColsClass}`}>
                {sec.items.map((item, idx) => {
                  const effectiveShape = customSectionIconStyles?.[item.id] ?? iconStyle;
                  const resolvedColors = resolveSectionIconColors(item.id, item.bg, item.fg, customIconColors);
                  const iconVisual = getAppIconPresentation(effectiveShape, resolvedColors.bg, resolvedColors.fg);
                  return (
                    <div
                      key={`home-${item.id}`}
                      draggable={reorderMode}
                      onPointerDown={startLongPress}
                      onPointerUp={cancelLongPress}
                      onPointerCancel={cancelLongPress}
                      onDragStart={() => setDraggingItem({ secId: sec.id, id: item.id })}
                      onDragOver={(e) => {
                        if (reorderMode && draggingItem?.secId === sec.id) {
                          e.preventDefault();
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (draggingItem && draggingItem.secId === sec.id && draggingItem.id !== item.id) {
                          moveItemInSection(sec.id, baseItems, draggingItem.id, item.id);
                        }
                        setDraggingItem(null);
                      }}
                      className={`relative flex flex-col items-center gap-1.5 text-center transition-transform ${
                        reorderMode ? 'cursor-grab rounded-2xl p-1.5 ring-1 ring-[var(--accent-primary)]/45 bg-[var(--bg-surface)]/50' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (!reorderMode) onNavigate(item.route);
                        }}
                        className="flex flex-col items-center gap-1.5 text-center group transition-transform active:scale-95 w-full"
                      >
                        <span
                          className={`w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center transition-transform group-hover:scale-105 ${iconVisual.className}`}
                          style={iconVisual.style}
                        >
                          {renderLauncherItemIcon(item, customSectionIcons, 'w-6 h-6')}
                        </span>
                        <span
                          className="text-[11px] font-bold leading-tight line-clamp-2"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {item.label[language]}
                        </span>
                      </button>

                      {reorderMode && (
                        <div className="flex items-center gap-1 pt-0.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => stepItemInSection(sec.id, baseItems, item.id, -1)}
                            aria-label="Move back"
                            className="w-6 h-6 rounded-lg flex items-center justify-center disabled:opacity-35"
                            style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                          >
                            {language === 'ar' ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            disabled={idx === sec.items.length - 1}
                            onClick={() => stepItemInSection(sec.id, baseItems, item.id, 1)}
                            aria-label="Move forward"
                            className="w-6 h-6 rounded-lg flex items-center justify-center disabled:opacity-35"
                            style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                          >
                            {language === 'ar' ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

