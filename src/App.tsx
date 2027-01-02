import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  AlarmClock,
  ArrowRight,
  Bell,
  BellOff,
  BellRing,
  BookOpen,
  BookText,
  Bot,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Clock,
  Compass,
  Disc,
  Gamepad2,
  GraduationCap,
  History,
  Home,
  LayoutGrid,
  Library,
  Lightbulb,
  Maximize2,
  Minimize2,
  Moon,
  Palette,
  Radio,
  RefreshCw,
  RotateCcw,
  Search,
  ShoppingBasket,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trophy,
  UserCheck,
  UserPlus,
  Volume2,
  X,
} from 'lucide-react';
import {
  ADHKAR_DATA,
  DHIKR_CATEGORIES,
  DIGIT_STYLE_SYNC_EVENT,
  QUICK_REMINDER_PHRASES,
  TASBEEH_PRESETS,
  formatDigits,
  stripTashkeel,
} from './data/adhkar';
import { APP_THEMES } from './data/themes';
import { BEAD_TASBEEH_THEMES, ELECTRONIC_TASBEEH_THEMES } from './data/tasbeehThemes';
import { getDailyHistoryAndFigure } from './data/dailyWisdom';
import { PRAYER_CITY_PRESETS } from './data/prayerCities';
import {
  MosqueBgConfig,
  loadMosqueBgConfig,
  saveMosqueBgConfig,
} from './data/mosqueBackgrounds';
import { UI_TEXT, formatTebessaDates } from './i18n/translations';
import {
  AdhkarSubTab,
  AlarmItem,
  AppIconStyle,
  AppTab,
  ArabicFontFamily,
  CharityBasketItem,
  CornerSubTab,
  DhikrCategoryId,
  DhikrItem,
  DhikrJournalEntry,
  FontScale,
  Language,
  LibrarySubTab,
  LightingPreset,
  PrayerNameKey,
  PrayerNotificationPrefs,
  PrayersSubTab,
  ReminderSettings,
  ReminderSoundProfile,
  SallatProgramId,
  StandaloneToolId,
  TasbeehSubTab,
  TickerSettings,
  WeatherVisualTheme,
} from './types';
import {
  BottomNavActionId,
  BottomNavItemConfig,
  DEDICATION_BACKDROP_PRESETS,
  DedicationStyleConfig,
  GIFT_FRAME_ORNAMENT_OPTIONS,
  OPEN_DEDICATION_STUDIO_EVENT,
  SECTION_CUSTOMIZER_SYNC_EVENT,
  loadBottomNavItems,
  loadDedicationStyle,
} from './utils/sectionCustomizer';
import {
  AppVisual3DConfig,
  TAB_ACCENT_3D_PRESETS,
  TAB_BG_PRESETS,
  TAB_VISUALS_SYNC_EVENT,
  TabVisualEffectKey,
  getTabOverride,
  loadAppVisual3DConfig,
} from './utils/tabVisualsCustomizer';
import { ADHAN_WALLPAPERS, MUEZZINS_100 } from './data/adhanAndWallpapers';
import { getArabicFontCss, getArabicUiFontCss } from './data/arabicFonts';
import {
  AccessRole,
  AppUpdateConfigRecord,
  BroadcastRecord,
  DEFAULT_APP_UPDATE_CONFIG,
  DEFAULT_DEDICATION_CONFIG,
  DEFAULT_SECTION_TOGGLES,
  DedicationConfigRecord,
  LocalRegisteredMember,
  PlatformConfigRecord,
  SectionTogglesRecord,
  auth,
  checkRedirectAuthResult,
  hasDeveloperPortalAccess,
  loadLocalRegisteredMember,
  resolveUserAccessRole,
  subscribeToAppUpdatesConfig,
  subscribeToBroadcasts,
  subscribeToDedicationConfig,
  subscribeToPlatformConfig,
  subscribeToSectionToggles,
  syncEarnedCoinsToFirestore,
  syncPublicParticipantPresence,
  syncSubscriberRecord,
} from './firebase';
import {
  ADHAN_LINES_FAJR,
  ADHAN_LINES_REGULAR,
  playPreAdhanChime,
  startAdhanKeepAlive,
  startMuezzinAdhan,
  stopAdhanKeepAlive,
  stopAdhanPlayback,
  unlockAdhanAudioContext,
} from './utils/adhanAudio';
import { getEffectiveVolume, updateAudioVolumeSettings } from './utils/audioVolume';
import {
  AdhanAlertConfig,
  loadAdhanAlertConfig,
  saveAdhanAlertConfig,
} from './utils/adhanAlertConfig';
import {
  getPeriodReminderCard,
  playMorningEveningAudio,
  playSleepAyatReminder,
} from './utils/dhikrRecitation';
import {
  CustomIconId,
  getCustomIconComponent,
  loadCustomSectionIcons,
  saveCustomSectionIcons,
} from './utils/iconCustomizer';
import {
  BottomNavStyleId,
  CustomIconColorsConfig,
  ICON_COLORS_SYNC_EVENT,
  loadBottomNavStyle,
  loadCustomIconColors,
  resolveSectionIconColors,
  saveBottomNavStyle,
  saveCustomIconColors,
} from './utils/iconColorCustomizer';
import {
  getAppIconPresentation,
  loadCustomSectionIconStyles,
  saveCustomSectionIconStyles,
} from './utils/iconStyle';
import { playAlarmRingtone, playReminderSound, playTasbeehTap, stopActiveAlertTone } from './utils/sound';
import { awardEngagementCoins } from './utils/coinsManager';
import { startShakeListener } from './utils/shakeDetector';
import { LiveWeatherData, fetchLiveWeather } from './utils/weatherService';
import { scrollToViewportTop } from './utils/scrollTop';
import { popTopHistoryStep, triggerAppBack } from './utils/appHistory';
import { DhikrCard } from './components/DhikrCard';
import { DhikrDetailModal } from './components/DhikrDetailModal';
import { DhikrJournalModal } from './components/DhikrJournalModal';
import { DuasView } from './components/DuasView';
import { QuranView } from './components/QuranView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { WorshipView } from './components/WorshipView';
import { PrayerTimesView } from './components/PrayerTimesView';
import { KnowledgeLibraryView } from './components/KnowledgeLibraryView';
import { LeaderboardView } from './components/LeaderboardView';
import {
  GlobalAtmosphereMode,
  GlobalBgEffectId,
  ThemeDrawer,
} from './components/ThemeDrawer';
import { RemindersView, AYAH_SITUATION_REMINDERS } from './components/RemindersView';
import { TasbeehView } from './components/TasbeehView';
import { AlarmView } from './components/AlarmView';
import { AdhkarWeeklyChart } from './components/AdhkarWeeklyChart';
import { AdhkarStreakCard } from './components/AdhkarStreakCard';
import { OfflineBanner, PWAInstallButton } from './components/PWAStatusAndInstall';
import { LiveDeveloperVoiceOverlay } from './components/LiveDeveloperVoiceOverlay';
import {
  AdhanScreenView,
  GLOBAL_LIVE_BG_EVENT,
  GLOBAL_LIVE_BG_STORAGE_KEY,
  GlobalLiveBgPayload,
} from './components/AdhanScreenView';
import { AppSplashScreen } from './components/AppSplashScreen';
import { IslamicAgendaView } from './components/IslamicAgendaView';
import { CharityOrphansView } from './components/CharityOrphansView';
import { SallatAlKhayrView } from './components/SallatAlKhayrView';
import { HomePortalView } from './components/HomePortalView';
import { AppLauncherModal, PortalRoute } from './components/AppLauncherModal';
import { EarthquakeTrackerView } from './components/EarthquakeTrackerView';
import { VideoCompressorView } from './components/VideoCompressorView';
import {
  AlgeriaEducationMegaHub,
  LiveEncyclopediaArticlesPanel,
  Scholars100DirectoryPanel,
  YoutubeDocumentaryMegaHub,
} from './components/LiveKnowledgeHub';
import { VoiceRoleSelector } from './components/VoiceRoleSelector';
import { ZakatCalculatorView } from './components/ZakatCalculatorView';
import { InheritanceCalculatorView } from './components/InheritanceCalculatorView';
import { AuthModal } from './components/AuthModal';
import { TebessaClockBadge, getTebessaTimeString } from './components/TebessaClockBadge';
import {
  CircularProgressRing,
  IslamicArchDivider,
  IslamicStarMotif,
  MosqueBrandCrest,
} from './components/IslamicOrnament';
import { CornersView } from './components/CornersView';
import { MediaLiveChannelsView } from './components/MediaLiveChannelsView';
import { GamesArcadeView } from './components/GamesArcadeView';
import { CompetitionsView } from './components/CompetitionsView';
import { HijriConverterView } from './components/HijriConverterView';
import { NotesAppView } from './components/NotesAppView';
import { JobsPortalView } from './components/JobsPortalView';
import { LiveSeatRoomView } from './components/LiveSeatRoomView';
import { DeveloperPlatformView } from './components/DeveloperPlatformView';
import { AnasheedView } from './components/AnasheedView';
import { NewsAndPapersView } from './components/NewsAndPapersView';
import { CurrencyConverterView } from './components/CurrencyConverterView';
import { HerbalMedicineView } from './components/HerbalMedicineView';
import { PropheticMedicineView } from './components/PropheticMedicineView';
import { OfflineMapsView } from './components/OfflineMapsView';
import { AltimeterView } from './components/AltimeterView';
import { SportsMotivationView } from './components/SportsMotivationView';
import { AirSeaTrackerView } from './components/AirSeaTrackerView';
import { QuranRecitersAppView } from './components/QuranRecitersAppView';
import { ThinkersView } from './components/ThinkersView';
import { WeatherRadarView } from './components/WeatherRadarView';
import { HajjUmrahGuideView } from './components/HajjUmrahGuideView';
import { AudioRecorderStudioView } from './components/AudioRecorderStudioView';
import { SkyMapView } from './components/SkyMapView';
import { PlantScannerView } from './components/PlantScannerView';
import { PodcastStudioView } from './components/PodcastStudioView';
import { DreamInterpretationView } from './components/DreamInterpretationView';
import {
  CalligraphyStudioView,
  FastingTrackerView,
  ProEncyclopediaView,
  StudyFocusView,
} from './components/ProToolsHubViews';
import {
  ArabicDictionaryView,
  HabitBuilderView,
  ScienceUnitConverterView,
} from './components/ExtraAppsSuiteView';
import { AdvancedCalculatorView } from './components/AdvancedCalculatorView';
import { SmartUtilitiesView } from './components/SmartUtilitiesView';
import { ArabicLiteratureView } from './components/ArabicLiteratureView';
import { BeAPoetStudio } from './components/BeAPoetStudio';
import { CommunityWritingsView } from './components/CommunityWritingsView';
import { AiAssistantHubView } from './components/AiAssistantHubView';
import { FatwasAndBookletsView } from './components/FatwasAndBookletsView';
import { ReligiousSeriesView } from './components/ReligiousSeriesView';
import { DocumentaryFilmsView } from './components/DocumentaryFilmsView';
import { LanguageAcademyView } from './components/LanguageAcademyView';
import { AlgeriaEducationView } from './components/AlgeriaEducationView';
import { OfficeSuiteView } from './components/OfficeSuiteView';
import { EditorCornerView } from './components/EditorCornerView';
import { VideoReaderView } from './components/VideoReaderView';
import { FileConvertersSuiteView } from './components/FileConvertersSuiteView';
import { AdhanAnimatedBackdrop, loadSavedLiveAdhanSceneId } from './components/AdhanAnimatedBackdrop';
import { useCustomMedia } from './utils/customMediaStore';
import { syncAdhanWebPushSchedule } from './utils/webPushClient';
import { isNativeAndroidApp, scheduleNativeAdhanAlarms, stopNativeAdhan } from './utils/nativeAndroidAdhan';
import { AppUpdatesView } from './components/AppUpdatesView';
import { PublicServicesHubView } from './components/PublicServicesHubView';
import { SectionDeveloperExtras } from './components/SectionDeveloperExtras';
import { resolveActiveAppSectionId } from './utils/sectionCatalog';
import {
  FiqhEncyclopediaView,
  FirstAidGuideView,
  KhatmaPlannerView,
} from './components/PracticalIslamicSuiteView';
import { RamadanCornerView } from './components/RamadanCornerView';
import { AlgerianSalaryCalculatorView } from './components/AlgerianSalaryCalculatorView';
import {
  APP_BUILD_VERSION,
  INSTALLED_RELEASE_TOKEN_KEY,
  executeAppUpdateAction,
  getUpdateReleaseToken,
  mergeEffectiveAppUpdate,
} from './utils/appUpdateHelper';

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDefaultPeriodCategory(): DhikrCategoryId {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 12) return 'morning';
  if (hour >= 15 && hour < 21) return 'evening';
  return 'all';
}

function addMinutesToHHMM(hhmm: string, deltaMinutes: number): string {
  const clean = hhmm.split(' ')[0];
  const [hStr, mStr] = clean.split(':');
  const totalMins = (Number(hStr) || 0) * 60 + (Number(mStr) || 0) + deltaMinutes;
  const normalized = ((totalMins % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  enabled: true,
  intervalMinutes: 30,
  morningEnabled: true,
  morningTime: '06:00',
  eveningEnabled: true,
  eveningTime: '17:00',
  sleepReminderEnabled: true,
  sleepReminderTime: '22:00',
  walkingEndOfDayEnabled: true,
  walkingEndOfDayTime: '21:00',
  duhaEnabled: true,
  duhaTime: '08:30',
  duhaAutoFromSunrise: true,
  sunriseBirdsEnabled: true,
  fridayReminderEnabled: true,
  fridayReminderTime: '10:30',
  fridayResponseHourEnabled: true,
  rainReminderEnabled: true,
  quranWirdEnabled: true,
  quranWirdTime: '21:00',
  ramadanSuhoorEnabled: true,
  ramadanSuhoorTime: '03:45',
  ramadanTaraweehEnabled: true,
  ramadanTaraweehTime: '20:30',
  soundEnabled: true,
  soundProfile: 'ramadan_lantern_chime',
  vibrationEnabled: true,
  browserNotifications: false,
  ayahNotificationSituations: ['sleep', 'rain', 'travel', 'knowledge'],
  wakeLockEnabled: false,
  topNotificationsVisible: true,
  popupTransitionSpeed: 'normal',
  popupsDisabled: false,
};

const DEFAULT_TICKER_SETTINGS: TickerSettings = {
  enabled: true,
  showBroadcasts: true,
  showReminders: true,
  showDuas: true,
  showMathurat: true,
  showBreakingNews: true,
  showWorldNews: true,
  showNationalNews: true,
  showLocalNews: true,
  showSportsNews: true,
  showEconomicNews: true,
  showHomeNewsStrip: true,
  newsStripPaused: false,
  newsStripSpeed: 'normal',
  allBarsPaused: false,
  fontFamily: 'aref_ruqaa',
  speed: 'normal',
  durationSeconds: 55,
};

function parseHHMMToDaySeconds(hhmm: string): number {
  const clean = hhmm.trim().split(' ')[0];
  const [hStr, mStr] = clean.split(':');
  return (Number(hStr) || 0) * 3600 + (Number(mStr) || 0) * 60;
}

function loadFiredAlertsForDay(dayKey: string): Set<string> {
  try {
    const raw = localStorage.getItem(`maalem_fired_alerts_${dayKey}`);
    return new Set<string>(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set<string>();
  }
}

function persistFiredAlertsForDay(dayKey: string, set: Set<string>): void {
  try {
    const arr = Array.from(set).slice(-80);
    localStorage.setItem(`maalem_fired_alerts_${dayKey}`, JSON.stringify(arr));
  } catch {
    // ignore quota error
  }
}

const DEFAULT_PRAYER_NOTIFS: PrayerNotificationPrefs = {
  Fajr: true,
  Dhuhr: true,
  Asr: true,
  Maghrib: true,
  Isha: true,
};

const DEFAULT_ALARMS: AlarmItem[] = [
  {
    id: 'alarm-tahajjud',
    label: 'قيام الليل والثلث الأخير',
    time: '03:45',
    enabled: false,
    repeatDays: [],
    sound: 'fajr_soft',
    snoozeMinutes: 5,
    kind: 'tahajjud',
  },
  {
    id: 'alarm-fajr',
    label: 'صلاة الفجر',
    time: '05:15',
    enabled: true,
    repeatDays: [],
    sound: 'fajr_soft',
    snoozeMinutes: 5,
    kind: 'fajr',
  },
  {
    id: 'alarm-morning',
    label: 'أذكار الصباح والشروق',
    time: '06:15',
    enabled: true,
    repeatDays: [],
    sound: 'birds',
    snoozeMinutes: 5,
    kind: 'morning_adhkar',
  },
  {
    id: 'alarm-duha',
    label: 'صلاة الضحى',
    time: '08:30',
    enabled: false,
    repeatDays: [],
    sound: 'chime',
    snoozeMinutes: 5,
    kind: 'duha',
  },
  {
    id: 'alarm-friday',
    label: 'سنن يوم الجمعة وسورة الكهف',
    time: '10:30',
    enabled: true,
    repeatDays: [5],
    sound: 'bell',
    snoozeMinutes: 5,
    kind: 'friday',
  },
];

function computeLastThirdHHMM(maghrib: string, fajr: string): string {
  const [mh, mm] = maghrib.split(':').map(Number);
  const [fh, fm] = fajr.split(':').map(Number);
  const mMins = (mh || 0) * 60 + (mm || 0);
  let fMins = (fh || 0) * 60 + (fm || 0);
  if (fMins <= mMins) fMins += 1440;
  const nightDur = fMins - mMins;
  const target = Math.round(fMins - nightDur / 3) % 1440;
  const norm = (target + 1440) % 1440;
  return `${String(Math.floor(norm / 60)).padStart(2, '0')}:${String(norm % 60).padStart(2, '0')}`;
}

type NavSnapshot = {
  activeTab: AppTab;
  adhkarSubTab: AdhkarSubTab;
  librarySubTab: LibrarySubTab;
  cornerSubTab: CornerSubTab;
  activeToolId: StandaloneToolId;
  prayersSubTab: PrayersSubTab;
  tasbeehSubTab: TasbeehSubTab;
};

function getInitialAppDeepLink(): {
  roomCode: string | null;
  gameType: string | null;
  toolId: StandaloneToolId | null;
  query: string;
} {
  try {
    const params = new URLSearchParams(window.location.search);
    const room = params.get('gameRoom');
    const gameType = params.get('gameType');
    const dictWord = params.get('dict');
    const poetText = params.get('poet');
    const rawTool = params.get('tool');
    const rawQuery = params.get('q') || '';
    if (dictWord) {
      return { roomCode: null, gameType: null, toolId: 'arabic_dictionary', query: dictWord.trim() };
    }
    if (poetText) {
      return { roomCode: null, gameType: null, toolId: 'arabic_poetry', query: poetText.trim() };
    }
    return {
      roomCode: room ? room.trim().toUpperCase() : null,
      gameType: gameType ? gameType.trim() : null,
      toolId: rawTool ? (rawTool.trim() as StandaloneToolId) : null,
      query: rawQuery.trim(),
    };
  } catch {
    return { roomCode: null, gameType: null, toolId: null, query: '' };
  }
}

export default function App() {
  const [initialGameLink] = useState(getInitialAppDeepLink);
  const adhanCustomMedia = useCustomMedia('adhan_bg_v1');
  // Language & Navigation State
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('maalem_adhkar_lang') as Language | null;
    return saved || 'ar';
  });
  const [activeTab, setActiveTab] = useState<AppTab>(() =>
    initialGameLink.roomCode || initialGameLink.toolId ? 'tool' : 'adhkar'
  );
  const [adhkarSubTab, setAdhkarSubTab] = useState<AdhkarSubTab>('home');
  const [prayersSubTab, setPrayersSubTab] = useState<PrayersSubTab>('times');
  const [adhanPanelRequest, setAdhanPanelRequest] = useState<{
    panel: 'stage' | 'muezzins' | 'wallpapers' | 'setup';
    nonce: number;
  }>({ panel: 'stage', nonce: 0 });
  const [qiblaFocus, setQiblaFocus] = useState<boolean>(false);
  const [librarySubTab, setLibrarySubTab] = useState<LibrarySubTab>('books');
  const [cornerSubTab, setCornerSubTab] = useState<CornerSubTab>('brothers');
  const [activeToolId, setActiveToolId] = useState<StandaloneToolId>(() =>
    initialGameLink.roomCode ? 'games' : initialGameLink.toolId || 'tv_live'
  );
  const [mediaLiveInitialTab, setMediaLiveInitialTab] = useState<'tv' | 'radio'>('tv');
  const [tasbeehSubTab, setTasbeehSubTab] = useState<TasbeehSubTab>('misbaha');
  const [selectedSallatProgram, setSelectedSallatProgram] = useState<SallatProgramId>('book_exchange');
  const [navHistory, setNavHistory] = useState<NavSnapshot[]>([]);
  const prevNavRef = useRef<NavSnapshot>({
    activeTab: initialGameLink.roomCode ? 'tool' : 'adhkar',
    adhkarSubTab: 'home',
    librarySubTab: 'books',
    cornerSubTab: 'brothers',
    activeToolId: initialGameLink.roomCode ? 'games' : 'tv_live',
    prayersSubTab: 'times',
    tasbeehSubTab: 'misbaha',
  });
  const isRestoringHistoryRef = useRef<boolean>(false);

  const [digitStyleTick, setDigitStyleTick] = useState<number>(0);
  const [bottomNavItems, setBottomNavItems] = useState<BottomNavItemConfig[]>(loadBottomNavItems);
  const [dedicationStyle, setDedicationStyle] = useState<DedicationStyleConfig>(loadDedicationStyle);
  useEffect(() => {
    const onDigitSync = () => setDigitStyleTick((v) => v + 1);
    const onCustomizerSync = () => {
      setBottomNavItems(loadBottomNavItems());
      setDedicationStyle(loadDedicationStyle());
    };
    const onOpenDedicationStudio = () => setThemeDrawerOpen(true);
    window.addEventListener(DIGIT_STYLE_SYNC_EVENT, onDigitSync);
    window.addEventListener(SECTION_CUSTOMIZER_SYNC_EVENT, onCustomizerSync);
    window.addEventListener(OPEN_DEDICATION_STUDIO_EVENT, onOpenDedicationStudio);
    return () => {
      window.removeEventListener(DIGIT_STYLE_SYNC_EVENT, onDigitSync);
      window.removeEventListener(SECTION_CUSTOMIZER_SYNC_EVENT, onCustomizerSync);
      window.removeEventListener(OPEN_DEDICATION_STUDIO_EVENT, onOpenDedicationStudio);
    };
  }, []);

  const [selectedCategory, setSelectedCategory] = useState<DhikrCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [themeDrawerOpen, setThemeDrawerOpen] = useState(false);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [poetryHubTab, setPoetryHubTab] = useState<'diwan' | 'poet' | 'writings'>('poet');
  const [aiHubOpen, setAiHubOpen] = useState(false);
  const [isAppFullscreen, setIsAppFullscreen] = useState<boolean>(() => {
    try {
      return localStorage.getItem('zad_display_fullscreen_v1') === '1';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    const bridge = (window as unknown as { ZadDisplayBridge?: { setFullscreen?: (enable: boolean) => void } }).ZadDisplayBridge;
    try {
      bridge?.setFullscreen?.(isAppFullscreen);
    } catch {
      // ignore native bridge error
    }
  }, [isAppFullscreen]);
  const toggleAppFullscreen = useCallback(() => {
    setIsAppFullscreen((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('zad_display_fullscreen_v1', next ? '1' : '0');
      } catch {
        // ignore storage error
      }
      const bridge = (window as unknown as { ZadDisplayBridge?: { setFullscreen?: (enable: boolean) => void } }).ZadDisplayBridge;
      try {
        bridge?.setFullscreen?.(next);
      } catch {
        // ignore native bridge error
      }
      try {
        if (next && !document.fullscreenElement && document.documentElement.requestFullscreen) {
          void document.documentElement.requestFullscreen();
        } else if (!next && document.fullscreenElement && document.exitFullscreen) {
          void document.exitFullscreen();
        }
      } catch {
        // browser fullscreen may be blocked inside iframe
      }
      return next;
    });
  }, []);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [firebaseMember, setFirebaseMember] = useState<User | null>(auth.currentUser);
  const [localMember, setLocalMember] = useState<LocalRegisteredMember | null>(() => loadLocalRegisteredMember());
  useEffect(() => {
    const onMemberSync = () => setLocalMember(loadLocalRegisteredMember());
    window.addEventListener('maalem-member-changed', onMemberSync);
    return () => window.removeEventListener('maalem-member-changed', onMemberSync);
  }, []);
  const effectiveMemberUser = useMemo<User | null>(() => {
    if (firebaseMember) return firebaseMember;
    if (!localMember) return null;
    return {
      uid: localMember.uid,
      displayName: localMember.displayName,
      email: localMember.email,
      photoURL: localMember.photoURL || null,
      emailVerified: true,
    } as unknown as User;
  }, [firebaseMember, localMember]);
  const [dailyOffset, setDailyOffset] = useState(0);

  const [preferredRiwayah, setPreferredRiwayah] = useState<'hafs' | 'warsh'>(() => {
    const saved = localStorage.getItem('maalem_quran_riwayah');
    return saved === 'warsh' ? 'warsh' : 'hafs';
  });

  const [charityBasket, setCharityBasket] = useState<CharityBasketItem[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_charity_basket');
      return raw ? (JSON.parse(raw) as CharityBasketItem[]) : [];
    } catch {
      return [];
    }
  });

  // Persistent Theme, Font, Lighting & Android Ergonomic Layout
  const [themeId, setThemeId] = useState<string>(() => {
    try {
      const migrated = localStorage.getItem('maalem_blue_default_v3');
      const saved = localStorage.getItem('maalem_adhkar_theme');
      if (!migrated) {
        localStorage.setItem('maalem_blue_default_v3', '1');
        if (!saved || saved === 'fajr-tebessa') {
          localStorage.setItem('maalem_adhkar_theme', APP_THEMES[0].id);
          return APP_THEMES[0].id;
        }
      }
      return saved || APP_THEMES[0].id;
    } catch {
      return APP_THEMES[0].id;
    }
  });
  const [fontScale, setFontScale] = useState<FontScale>(() => {
    const saved = localStorage.getItem('maalem_adhkar_font') as FontScale | null;
    return saved || 'md';
  });
  const [arabicFont, setArabicFont] = useState<ArabicFontFamily>(() => {
    const saved = localStorage.getItem('maalem_arabic_font') as ArabicFontFamily | null;
    return saved || 'amiri';
  });
  const [mushafFontFamily, setMushafFontFamily] = useState<ArabicFontFamily>(() => {
    const saved = localStorage.getItem('maalem_mushaf_font_v1') as ArabicFontFamily | null;
    return saved || 'amiri';
  });
  const [brightnessPct, setBrightnessPct] = useState<number>(() => {
    const raw = localStorage.getItem('maalem_brightness');
    const n = raw ? Number(raw) : 100;
    return Number.isFinite(n) ? Math.min(105, Math.max(70, n)) : 100;
  });
  const [lightingPreset, setLightingPreset] = useState<LightingPreset>(() => {
    const saved = localStorage.getItem('maalem_lighting_preset') as LightingPreset | null;
    return saved || 'daylight';
  });
  const [androidCompact, setAndroidCompact] = useState<boolean>(() => {
    const raw = localStorage.getItem('maalem_android_compact');
    return raw === null ? true : raw === 'true';
  });
  const [quranNightReading, setQuranNightReading] = useState<boolean>(() => {
    return localStorage.getItem('maalem_quran_night_reading') === 'true';
  });
  const [iconStyle, setIconStyle] = useState<AppIconStyle>(() => {
    return (localStorage.getItem('maalem_icon_style') as AppIconStyle) || 'circle';
  });
  const [customSectionIcons, setCustomSectionIcons] = useState<Record<string, CustomIconId>>(
    loadCustomSectionIcons
  );
  const [customSectionIconStyles, setCustomSectionIconStyles] = useState<
    Record<string, AppIconStyle>
  >(loadCustomSectionIconStyles);
  const [customIconColors, setCustomIconColors] = useState<CustomIconColorsConfig>(
    loadCustomIconColors
  );
  const [bottomNavStyle, setBottomNavStyle] = useState<BottomNavStyleId>(loadBottomNavStyle);
  useEffect(() => {
    const syncColors = () => {
      setCustomIconColors(loadCustomIconColors());
      setBottomNavStyle(loadBottomNavStyle());
    };
    window.addEventListener(ICON_COLORS_SYNC_EVENT, syncColors);
    return () => window.removeEventListener(ICON_COLORS_SYNC_EVENT, syncColors);
  }, []);
  const handleUpdateCustomIconColors = useCallback((cfg: CustomIconColorsConfig) => {
    setCustomIconColors(cfg);
    saveCustomIconColors(cfg);
  }, []);
  const handleUpdateBottomNavStyle = useCallback((style: BottomNavStyleId) => {
    setBottomNavStyle(style);
    saveBottomNavStyle(style);
  }, []);
  const [tickerSettings, setTickerSettings] = useState<TickerSettings>(() => {
    try {
      const raw = localStorage.getItem('maalem_ticker_settings_v1');
      return raw
        ? { ...DEFAULT_TICKER_SETTINGS, ...(JSON.parse(raw) as Partial<TickerSettings>) }
        : DEFAULT_TICKER_SETTINGS;
    } catch {
      return DEFAULT_TICKER_SETTINGS;
    }
  });
  const [weatherTheme, setWeatherTheme] = useState<WeatherVisualTheme>(() => {
    return (localStorage.getItem('maalem_weather_visual_theme') as WeatherVisualTheme) || 'auto';
  });
  const [walkingAutoTrack, setWalkingAutoTrack] = useState<boolean>(() => {
    return localStorage.getItem('maalem_walking_auto_track') === 'true';
  });
  const [mosqueBgConfig, setMosqueBgConfig] = useState<MosqueBgConfig>(loadMosqueBgConfig);
  const [, setGlobalLiveBg] = useState<GlobalLiveBgPayload | null>(() => {
    try {
      const raw = localStorage.getItem(GLOBAL_LIVE_BG_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as GlobalLiveBgPayload;
    } catch {
      return null;
    }
  });
  useEffect(() => {
    const onLiveBg = (ev: Event) => {
      const detail = (ev as CustomEvent<GlobalLiveBgPayload | null>).detail;
      setGlobalLiveBg(detail || null);
    };
    window.addEventListener(GLOBAL_LIVE_BG_EVENT, onLiveBg);
    return () => window.removeEventListener(GLOBAL_LIVE_BG_EVENT, onLiveBg);
  }, []);
  useEffect(() => {
    saveMosqueBgConfig(mosqueBgConfig);
  }, [mosqueBgConfig]);
  const [globalAtmosphere, setGlobalAtmosphere] = useState<GlobalAtmosphereMode>(() => {
    try {
      const cleanMig = localStorage.getItem('maalem_clean_bg_v2');
      if (!cleanMig) {
        localStorage.setItem('maalem_clean_bg_v2', '1');
        localStorage.setItem('maalem_global_atmosphere_v1', 'off');
        localStorage.setItem('maalem_global_bg_effects_v1', '[]');
        return 'off';
      }
      return (localStorage.getItem('maalem_global_atmosphere_v1') as GlobalAtmosphereMode | null) || 'off';
    } catch {
      return 'off';
    }
  });
  const [globalBgEffects, setGlobalBgEffects] = useState<GlobalBgEffectId[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_global_bg_effects_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed as GlobalBgEffectId[];
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [visual3DConfig, setVisual3DConfig] = useState<AppVisual3DConfig>(loadAppVisual3DConfig);
  useEffect(() => {
    const syncVisual3D = () => setVisual3DConfig(loadAppVisual3DConfig());
    window.addEventListener(TAB_VISUALS_SYNC_EVENT, syncVisual3D);
    window.addEventListener('storage', syncVisual3D);
    return () => {
      window.removeEventListener(TAB_VISUALS_SYNC_EVENT, syncVisual3D);
      window.removeEventListener('storage', syncVisual3D);
    };
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem('maalem_global_atmosphere_v1', globalAtmosphere);
    } catch {
      // ignore storage quota errors
    }
  }, [globalAtmosphere]);
  useEffect(() => {
    try {
      localStorage.setItem('maalem_global_bg_effects_v1', JSON.stringify(globalBgEffects));
    } catch {
      // ignore storage quota errors
    }
  }, [globalBgEffects]);
  const [accessRole, setAccessRole] = useState<AccessRole>('subscriber');
  const [broadcasts, setBroadcasts] = useState<BroadcastRecord[]>([]);
  const [platformConfig, setPlatformConfig] = useState<PlatformConfigRecord | null>(null);
  const [appUpdateConfig, setAppUpdateConfig] = useState<AppUpdateConfigRecord>(DEFAULT_APP_UPDATE_CONFIG);
  const [serverUpdateConfig, setServerUpdateConfig] = useState<AppUpdateConfigRecord | null>(null);
  const [installedAppVersion, setInstalledAppVersion] = useState<string>(() => {
    try {
      return localStorage.getItem('maalem_installed_app_version') || '';
    } catch {
      return '';
    }
  });
  const [videoReaderInit, setVideoReaderInit] = useState<{ url?: string; title?: string }>({});
  const [dedicationConfig, setDedicationConfig] = useState<DedicationConfigRecord>(DEFAULT_DEDICATION_CONFIG);
  const [sectionToggles, setSectionToggles] = useState<SectionTogglesRecord>(DEFAULT_SECTION_TOGGLES);
  const [updateBannerDismissedVer, setUpdateBannerDismissedVer] = useState<string | null>(null);
  const [dismissedBroadcastIds, setDismissedBroadcastIds] = useState<string[]>([]);
  const [bgAdhanEnabled, setBgAdhanEnabled] = useState<boolean>(() => {
    return localStorage.getItem('maalem_bg_adhan_enabled') !== 'false';
  });
  const [adhanAlertCfg, setAdhanAlertCfg] = useState<AdhanAlertConfig>(loadAdhanAlertConfig);
  useEffect(() => {
    saveAdhanAlertConfig(adhanAlertCfg);
  }, [adhanAlertCfg]);
  useEffect(() => {
    const onMuezzinChange = (ev: Event) => {
      const nextId = (ev as CustomEvent<string>).detail;
      if (nextId && typeof nextId === 'string') {
        setAdhanAlertCfg((prev) =>
          prev.defaultMuezzinId === nextId ? prev : { ...prev, defaultMuezzinId: nextId }
        );
      }
    };
    window.addEventListener('maalem-default-muezzin-changed', onMuezzinChange);
    const onBgAdhanChange = (ev: Event) => {
      const enabled = (ev as CustomEvent<{ enabled?: boolean }>).detail?.enabled;
      if (typeof enabled === 'boolean') setBgAdhanEnabled(enabled);
    };
    window.addEventListener('maalem-bg-adhan-changed', onBgAdhanChange);
    return () => {
      window.removeEventListener('maalem-default-muezzin-changed', onMuezzinChange);
      window.removeEventListener('maalem-bg-adhan-changed', onBgAdhanChange);
    };
  }, []);
  const [activeBgAdhanAlert, setActiveBgAdhanAlert] = useState<{
    prayerKey: PrayerNameKey;
    label: string;
    time: string;
  } | null>(null);
  useEffect(() => {
    try {
      const bridge = (
        window as unknown as {
          ZadDisplayBridge?: { wakeForAdhan?: (enable: boolean) => void };
        }
      ).ZadDisplayBridge;
      bridge?.wakeForAdhan?.(Boolean(activeBgAdhanAlert));
    } catch {
      // ignore outside native Android WebView
    }
    return () => {
      if (!activeBgAdhanAlert) return;
      try {
        const bridge = (
          window as unknown as {
            ZadDisplayBridge?: { wakeForAdhan?: (enable: boolean) => void };
          }
        ).ZadDisplayBridge;
        bridge?.wakeForAdhan?.(false);
      } catch {
        // ignore
      }
    };
  }, [activeBgAdhanAlert]);
  // Bottom Navigation Dock: long-press horizontal drag offset & auto-hide inside tools
  const [navOffsetX, setNavOffsetX] = useState<number>(() => {
    try {
      const raw = Number(localStorage.getItem('zad_bottom_nav_offset_v1') || '0');
      return Number.isFinite(raw) ? Math.max(-90, Math.min(90, raw)) : 0;
    } catch {
      return 0;
    }
  });
  const [navDragging, setNavDragging] = useState(false);
  const [navHoldPct, setNavHoldPct] = useState(0);
  const navLongPressTimerRef = useRef<number | null>(null);
  const navHoldProgressRafRef = useRef<number | null>(null);
  const navFadeTimerRef = useRef<number | null>(null);
  const navDragOriginRef = useRef<{ startX: number; baseOffset: number } | null>(null);
  const [navExpandedInTool, setNavExpandedInTool] = useState(false);
  const navAutoHideEnabled = useMemo(() => {
    try {
      return localStorage.getItem('zad_bottom_nav_autohide_v1') !== '0';
    } catch {
      return true;
    }
  }, []);
  const scheduleNavAutoFade = useCallback(() => {
    if (navFadeTimerRef.current) window.clearTimeout(navFadeTimerRef.current);
    navFadeTimerRef.current = window.setTimeout(() => {
      if (!navDragging) setNavExpandedInTool(false);
    }, 4500);
  }, [navDragging]);
  useEffect(() => {
    setNavExpandedInTool(false);
    if (navFadeTimerRef.current) window.clearTimeout(navFadeTimerRef.current);
  }, [activeTab, activeToolId]);
  useEffect(() => {
    if (navExpandedInTool && activeTab === 'tool' && !navDragging) {
      scheduleNavAutoFade();
    }
    return () => {
      if (navFadeTimerRef.current) window.clearTimeout(navFadeTimerRef.current);
    };
  }, [navExpandedInTool, activeTab, navDragging, scheduleNavAutoFade]);
  const firedBgAdhanRef = useRef<Set<string>>(new Set());
  const [detailDhikr, setDetailDhikr] = useState<DhikrItem | null>(null);
  const [activeSpotlightModal, setActiveSpotlightModal] = useState<
    'history' | 'figure' | 'benefit' | null
  >(null);

  // Daily Progress (Adhkar, Quran Pages, Nawafil) with auto-rollover past midnight
  const [todayKey, setTodayKey] = useState<string>(getTodayKey);
  useEffect(() => {
    const syncDay = () => {
      const next = getTodayKey();
      setTodayKey((prev) => (prev === next ? prev : next));
    };
    const id = window.setInterval(syncDay, 60_000);
    window.addEventListener('focus', syncDay);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', syncDay);
    };
  }, []);
  const [progressMap, setProgressMap] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(`maalem_adhkar_progress_${getTodayKey()}`);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [quranPagesToday, setQuranPagesToday] = useState<number>(() => {
    const raw = localStorage.getItem(`maalem_quran_pages_${getTodayKey()}`);
    return raw ? Number(raw) || 0 : 0;
  });
  const [quranGoalPages, setQuranGoalPages] = useState<number>(() => {
    const raw = localStorage.getItem('maalem_quran_goal');
    return raw ? Number(raw) || 4 : 4;
  });
  const [dailyAdhkarGoal, setDailyAdhkarGoal] = useState<number>(() => {
    const raw = localStorage.getItem('maalem_adhkar_daily_goal');
    return raw ? Number(raw) || 5 : 5;
  });
  const [completedNawafilIds, setCompletedNawafilIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(`maalem_nawafil_${getTodayKey()}`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Favorites (Adhkar & Duas)
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_adhkar_favorites');
      return raw ? JSON.parse(raw) : ['m-1', 'm-3', 'du-1'];
    } catch {
      return [];
    }
  });
  const [favoriteDuaIds, setFavoriteDuaIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_duas_favorites');
      return raw ? JSON.parse(raw) : ['dua-q-1', 'dua-q-5', 'dua-p-1'];
    } catch {
      return [];
    }
  });
  const [journalEntries, setJournalEntries] = useState<DhikrJournalEntry[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_adhkar_journal');
      return raw ? (JSON.parse(raw) as DhikrJournalEntry[]) : [];
    } catch {
      return [];
    }
  });
  const [activeJournalDhikr, setActiveJournalDhikr] = useState<DhikrItem | null>(null);

  // Prayer Times, Location & Traveler Mode State
  const [travelerMode, setTravelerMode] = useState<boolean>(() => {
    return localStorage.getItem('maalem_traveler_mode') === 'true';
  });
  const [selectedCityId, setSelectedCityId] = useState<string>(() => {
    return localStorage.getItem('maalem_prayer_city') || 'tebessa';
  });
  const [customCoords, setCustomCoords] = useState<{
    lat: number;
    lng: number;
    label: string;
  } | null>(() => {
    try {
      const raw = localStorage.getItem('maalem_prayer_coords');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [prayerNotifPrefs, setPrayerNotifPrefs] = useState<PrayerNotificationPrefs>(() => {
    try {
      const raw = localStorage.getItem('maalem_prayer_notifs');
      return raw ? { ...DEFAULT_PRAYER_NOTIFS, ...JSON.parse(raw) } : DEFAULT_PRAYER_NOTIFS;
    } catch {
      return DEFAULT_PRAYER_NOTIFS;
    }
  });
  const [livePrayerTimings, setLivePrayerTimings] = useState<Record<PrayerNameKey, string> | null>(
    null
  );
  const [liveWeather, setLiveWeather] = useState<LiveWeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(false);

  // Tasbeeh State (Electronic & Traditional Bead Misbaha)
  const [tasbeehMode, setTasbeehMode] = useState<'electronic' | 'traditional'>(() => {
    const saved = localStorage.getItem('maalem_tasbeeh_mode');
    return saved === 'traditional' ? 'traditional' : 'electronic';
  });
  const [electronicThemeId, setElectronicThemeId] = useState<string>(() => {
    return localStorage.getItem('maalem_tasbeeh_etheme') || ELECTRONIC_TASBEEH_THEMES[0].id;
  });
  const [beadThemeId, setBeadThemeId] = useState<string>(() => {
    return localStorage.getItem('maalem_tasbeeh_btheme') || BEAD_TASBEEH_THEMES[0].id;
  });
  const [tasbeehCount, setTasbeehCount] = useState<number>(() => {
    const raw = localStorage.getItem('maalem_tasbeeh_count');
    return raw ? Number(raw) || 0 : 0;
  });
  const [tasbeehTarget, setTasbeehTarget] = useState<number>(() => {
    const raw = localStorage.getItem('maalem_tasbeeh_target');
    return raw !== null ? Number(raw) : 33;
  });
  const [tasbeehPresetId, setTasbeehPresetId] = useState<string>(() => {
    return localStorage.getItem('maalem_tasbeeh_preset') || TASBEEH_PRESETS[0].id;
  });
  const [customTasbeehPhrase, setCustomTasbeehPhrase] = useState<string>(() => {
    return localStorage.getItem('maalem_tasbeeh_custom') || '';
  });
  const [tasbeehLifetime, setTasbeehLifetime] = useState<number>(() => {
    const raw = localStorage.getItem('maalem_tasbeeh_lifetime');
    return raw ? Number(raw) || 0 : 0;
  });

  // Reminders State
  const [reminderSettings, setReminderSettings] = useState<ReminderSettings>(() => {
    try {
      const raw = localStorage.getItem('maalem_reminder_settings');
      return raw ? { ...DEFAULT_REMINDER_SETTINGS, ...JSON.parse(raw) } : DEFAULT_REMINDER_SETTINGS;
    } catch {
      return DEFAULT_REMINDER_SETTINGS;
    }
  });

  useEffect(() => {
    const syncGlobalUiControls = () => {
      try {
        const remRaw = localStorage.getItem('maalem_reminder_settings');
        if (remRaw) {
          setReminderSettings((prev) => ({ ...prev, ...(JSON.parse(remRaw) as Partial<ReminderSettings>) }));
        }
        const tickRaw = localStorage.getItem('maalem_ticker_settings_v1');
        if (tickRaw) {
          setTickerSettings((prev) => ({ ...prev, ...(JSON.parse(tickRaw) as Partial<TickerSettings>) }));
        }
      } catch {
        // ignore storage errors
      }
    };
    window.addEventListener('maalem-global-ui-sync', syncGlobalUiControls);
    return () => window.removeEventListener('maalem-global-ui-sync', syncGlobalUiControls);
  }, []);

  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  const [activeToast, setActiveToast] = useState<{
    text: string;
    source: string;
    subVerse?: string;
    actionCategory?: DhikrCategoryId;
    categoryLabel?: string;
  } | null>(null);
  const firedScheduleKeysRef = useRef<Set<string>>(new Set());

  // Integrated Alarm Clock State
  const [alarms, setAlarms] = useState<AlarmItem[]>(() => {
    try {
      const raw = localStorage.getItem('maalem_alarms');
      return raw ? (JSON.parse(raw) as AlarmItem[]) : DEFAULT_ALARMS;
    } catch {
      return DEFAULT_ALARMS;
    }
  });
  const [ringingAlarm, setRingingAlarm] = useState<AlarmItem | null>(null);
  const [remindersViewTab, setRemindersViewTab] = useState<'alarms' | 'periodic'>('alarms');
  const firedAlarmKeysRef = useRef<Set<string>>(new Set());
  const snoozeTimerRef = useRef<number | null>(null);

  // Global Shake Phone to Stop Alarms, Adhan, and Notification Alerts
  useEffect(() => {
    if (reminderSettings.shakeToStopEnabled === false) return;
    if (!ringingAlarm && !activeBgAdhanAlert && !activeToast) return;

    const stopShake = startShakeListener(
      () => {
        stopActiveAlertTone();
        stopAdhanPlayback();
        setRingingAlarm(null);
        setActiveBgAdhanAlert(null);
        setActiveToast(null);
        if (
          reminderSettings.vibrationEnabled !== false &&
          typeof navigator !== 'undefined' &&
          'vibrate' in navigator
        ) {
          navigator.vibrate?.([35, 30, 35]);
        }
      },
      { sensitivity: reminderSettings.shakeSensitivity ?? 'medium' }
    );
    return stopShake;
  }, [
    ringingAlarm,
    activeBgAdhanAlert,
    activeToast,
    reminderSettings.shakeToStopEnabled,
    reminderSettings.shakeSensitivity,
    reminderSettings.vibrationEnabled,
  ]);

  const t = UI_TEXT[language];

  const activeWilayaLabel = useMemo(() => {
    if (customCoords?.label) return customCoords.label.slice(0, 50);
    const found = PRAYER_CITY_PRESETS.find((c) => c.id === selectedCityId);
    return found ? `${found.name.ar}، الجزائر` : 'تبسة، الجزائر';
  }, [customCoords, selectedCityId]);

  useEffect(() => {
    void checkRedirectAuthResult().catch(() => undefined);
    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseMember(u);
      void resolveUserAccessRole(u).then(setAccessRole);
      if (u) {
        void syncSubscriberRecord(u, {
          totalDhikr: tasbeehLifetime,
          quranPages: quranPagesToday,
        }).catch(() => undefined);
        void syncPublicParticipantPresence(u, {
          online: true,
          wilaya: activeWilayaLabel,
          dhikrScore: tasbeehLifetime,
        }).catch(() => undefined);
      }
    });
    return () => unsub();
  }, [tasbeehLifetime, quranPagesToday, activeWilayaLabel]);

  useEffect(() => {
    if (!firebaseMember) return;
    const markOffline = () => {
      void syncPublicParticipantPresence(firebaseMember, {
        online: false,
        wilaya: activeWilayaLabel,
        dhikrScore: tasbeehLifetime,
      });
    };
    window.addEventListener('beforeunload', markOffline);
    window.addEventListener('pagehide', markOffline);
    return () => {
      window.removeEventListener('beforeunload', markOffline);
      window.removeEventListener('pagehide', markOffline);
    };
  }, [firebaseMember, activeWilayaLabel, tasbeehLifetime]);

  useEffect(() => {
    const unsubBc = subscribeToBroadcasts(setBroadcasts);
    const unsubCfg = subscribeToPlatformConfig(setPlatformConfig);
    const unsubUpdates = subscribeToAppUpdatesConfig(setAppUpdateConfig);
    const unsubDedication = subscribeToDedicationConfig(setDedicationConfig);
    const unsubSections = subscribeToSectionToggles(setSectionToggles);

    const fetchServerOta = () => {
      fetch('/api/app-update/latest', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((payload) => {
          if (payload?.latest) {
            setServerUpdateConfig({
              configKey: 'app_updates',
              version: String(payload.latest.version || ''),
              headline: String(payload.latest.headline || ''),
              notes: String(payload.latest.notes || ''),
              downloadUrl: String(payload.latest.downloadUrl || ''),
              packageFileName: String(payload.latest.packageFileName || ''),
              packageSizeLabel: String(payload.latest.packageSizeLabel || ''),
              forceRefresh: Boolean(payload.latest.forceRefresh),
              isActive: Boolean(payload.latest.isActive),
              updatedBy: String(payload.latest.updatedBy || 'المطور'),
              updatedAt: payload.latest.updatedAt,
            });
          }
        })
        .catch(() => undefined);
    };
    fetchServerOta();
    const otaInterval = window.setInterval(fetchServerOta, 45_000);
    const onOtaVisible = () => {
      if (document.visibilityState === 'visible') fetchServerOta();
    };
    document.addEventListener('visibilitychange', onOtaVisible);
    window.addEventListener('focus', fetchServerOta);

    return () => {
      unsubBc();
      unsubCfg();
      unsubUpdates();
      unsubDedication();
      unsubSections();
      window.clearInterval(otaInterval);
      document.removeEventListener('visibilitychange', onOtaVisible);
      window.removeEventListener('focus', fetchServerOta);
    };
  }, []);

  // Global persistent WebAudio unlock so scheduled Adhan & reminders play reliably even after backgrounding
  useEffect(() => {
    const unlockAudio = () => {
      unlockAdhanAudioContext();
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        unlockAdhanAudioContext();
      }
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_quran_riwayah', preferredRiwayah);
    } catch {
      // ignore
    }
  }, [preferredRiwayah]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_charity_basket', JSON.stringify(charityBasket));
    } catch {
      // ignore
    }
  }, [charityBasket]);

  const addBasketItem = useCallback((item: Omit<CharityBasketItem, 'id'>) => {
    setCharityBasket((prev) => {
      const idx = prev.findIndex(
        (b) => b.causeId === item.causeId && b.amount === item.amount && b.currencyLabel === item.currencyLabel
      );
      if (idx >= 0) {
        return prev.map((b, i) => (i === idx ? { ...b, quantity: b.quantity + item.quantity } : b));
      }
      return [{ ...item, id: `basket_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` }, ...prev];
    });
  }, []);

  const updateBasketQty = useCallback((id: string, delta: number) => {
    setCharityBasket((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeBasketItem = useCallback((id: string) => {
    setCharityBasket((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearBasket = useCallback(() => {
    setCharityBasket([]);
  }, []);

  const basketTotalCount = useMemo(
    () => charityBasket.reduce((sum, item) => sum + item.quantity, 0),
    [charityBasket]
  );

  const currentTheme = useMemo(
    () => APP_THEMES.find((theme) => theme.id === themeId) ?? APP_THEMES[0],
    [themeId]
  );

  const tebessaDates = useMemo(() => {
    void digitStyleTick;
    return formatTebessaDates(language);
  }, [language, digitStyleTick]);
  const { event: dailyEvent, figure: dailyFigure, benefit: dailyBenefit } = useMemo(
    () => getDailyHistoryAndFigure(dailyOffset),
    [dailyOffset]
  );

  // Fetch Sunrise & prayer timings in background so Duha & Prayer notifications work even before opening the Prayers tab
  useEffect(() => {
    let cancelled = false;
    const preset =
      PRAYER_CITY_PRESETS.find((c) => c.id === selectedCityId) ?? PRAYER_CITY_PRESETS[0];
    const lat = customCoords ? customCoords.lat : preset.lat;
    const lng = customCoords ? customCoords.lng : preset.lng;
    const method = customCoords ? 19 : preset.method;

    const cacheKey = `maalem_prayer_cache_${lat.toFixed(2)}_${lng.toFixed(2)}_${method}`;

    fetch(`https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lng}&method=${method}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled || !json?.data?.timings) return;
        const raw = json.data.timings;
        const cleanTimings: Record<PrayerNameKey, string> = {
          Fajr: String(raw.Fajr).slice(0, 5),
          Sunrise: String(raw.Sunrise).slice(0, 5),
          Dhuhr: String(raw.Dhuhr).slice(0, 5),
          Asr: String(raw.Asr).slice(0, 5),
          Maghrib: String(raw.Maghrib).slice(0, 5),
          Isha: String(raw.Isha).slice(0, 5),
        };
        setLivePrayerTimings(cleanTimings);
        try {
          localStorage.setItem(cacheKey, JSON.stringify(cleanTimings));
        } catch {
          // Ignore storage quota
        }
      })
      .catch(() => {
        if (cancelled) return;
        try {
          const cached = localStorage.getItem(cacheKey);
          if (cached) {
            setLivePrayerTimings(JSON.parse(cached) as Record<PrayerNameKey, string>);
          }
        } catch {
          // Silent background fallback
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCityId, customCoords]);

  const refreshLiveWeather = useCallback(async () => {
    const preset =
      PRAYER_CITY_PRESETS.find((c) => c.id === selectedCityId) ?? PRAYER_CITY_PRESETS[0];
    const lat = customCoords ? customCoords.lat : preset.lat;
    const lng = customCoords ? customCoords.lng : preset.lng;
    setWeatherLoading(true);
    try {
      const data = await fetchLiveWeather(lat, lng);
      if (data) setLiveWeather(data);
    } finally {
      setWeatherLoading(false);
    }
  }, [selectedCityId, customCoords]);

  useEffect(() => {
    void refreshLiveWeather();
  }, [refreshLiveWeather]);

  const effectiveDuhaTime = useMemo(() => {
    if (reminderSettings.duhaAutoFromSunrise && livePrayerTimings?.Sunrise) {
      return addMinutesToHHMM(livePrayerTimings.Sunrise, 20);
    }
    return reminderSettings.duhaTime || '08:30';
  }, [reminderSettings.duhaAutoFromSunrise, reminderSettings.duhaTime, livePrayerTimings?.Sunrise]);

  // Sync <html> dir and lang
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('maalem_adhkar_lang', language);
  }, [language]);

  // Apply CSS variables to :root whenever theme changes
  useEffect(() => {
    const root = document.documentElement;
    Object.entries(currentTheme.vars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
    localStorage.setItem('maalem_adhkar_theme', currentTheme.id);
  }, [currentTheme]);

  // Persist user preferences & dynamically update Arabic reading font variables
  useEffect(() => {
    localStorage.setItem('maalem_adhkar_font', fontScale);
  }, [fontScale]);

  useEffect(() => {
    localStorage.setItem('maalem_arabic_font', arabicFont);
    localStorage.setItem('maalem_mushaf_font_v1', mushafFontFamily);
    const root = document.documentElement;
    root.style.setProperty('--font-reading-arabic', getArabicFontCss(arabicFont));
    root.style.setProperty('--font-ui-arabic', getArabicUiFontCss(arabicFont));
    root.style.setProperty('--font-mushaf-arabic', getArabicFontCss(mushafFontFamily));
  }, [arabicFont, mushafFontFamily]);

  useEffect(() => {
    saveCustomSectionIcons(customSectionIcons);
  }, [customSectionIcons]);

  useEffect(() => {
    saveCustomSectionIconStyles(customSectionIconStyles);
  }, [customSectionIconStyles]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_ticker_settings_v1', JSON.stringify(tickerSettings));
    } catch {
      // ignore storage quota
    }
  }, [tickerSettings]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_weather_visual_theme', weatherTheme);
    } catch {
      // ignore
    }
  }, [weatherTheme]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_walking_auto_track', String(walkingAutoTrack));
    } catch {
      // ignore
    }
  }, [walkingAutoTrack]);

  useEffect(() => {
    localStorage.setItem('maalem_brightness', String(brightnessPct));
  }, [brightnessPct]);

  useEffect(() => {
    localStorage.setItem('maalem_lighting_preset', lightingPreset);
  }, [lightingPreset]);

  useEffect(() => {
    localStorage.setItem('maalem_android_compact', String(androidCompact));
  }, [androidCompact]);

  useEffect(() => {
    localStorage.setItem('maalem_quran_night_reading', String(quranNightReading));
  }, [quranNightReading]);

  useEffect(() => {
    localStorage.setItem('maalem_icon_style', iconStyle);
  }, [iconStyle]);

  useEffect(() => {
    localStorage.setItem('maalem_bg_adhan_enabled', String(bgAdhanEnabled));
  }, [bgAdhanEnabled]);

  const triggerBgAdhanOverlay = useCallback(
    (prayerKey: PrayerNameKey, timeStr: string) => {
      unlockAdhanAudioContext();
      const prayerTitle = UI_TEXT[language].prayers.prayerNames[prayerKey];
      setActiveBgAdhanAlert({
        prayerKey,
        label: prayerTitle,
        time: timeStr,
      });

      const savedMuezzinId = localStorage.getItem('maalem_default_muezzin') || adhanAlertCfg.defaultMuezzinId;
      const tebessaFallback = MUEZZINS_100.find((m) => m.city.en === 'Tebessa') ?? MUEZZINS_100[0];
      const muezzin =
        MUEZZINS_100.find((m) => m.id === savedMuezzinId) ?? tebessaFallback;
      // Prevent DOUBLE Adhan audio when native Android Foreground Service already started Adhan during sleep
      if (isNativeAndroidApp() && bgAdhanEnabled) {
        if (document.visibilityState === 'visible') {
          void stopNativeAdhan().finally(() => {
            void startMuezzinAdhan(muezzin, {
              isFajr: prayerKey === 'Fajr',
              preferAuthenticVoice: adhanAlertCfg.useAuthenticVoice,
              repeatCount: 1,
            });
          });
        }
      } else {
        void startMuezzinAdhan(muezzin, {
          isFajr: prayerKey === 'Fajr',
          preferAuthenticVoice: adhanAlertCfg.useAuthenticVoice,
          repeatCount: 1,
        });
      }

      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        const title =
          language === 'ar' ? `حان الآن وقت أذان ${prayerTitle}` : `Adhan Time: ${prayerTitle}`;
        const notifOpts: NotificationOptions & {
          vibrate?: number[];
          renotify?: boolean;
          actions?: Array<{ action: string; title: string }>;
        } = {
          body: `${formatDigits(timeStr)} · ${muezzin.name[language]}`,
          dir: language === 'ar' ? 'rtl' : 'ltr',
          lang: language,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: `adhan-${prayerKey}`,
          renotify: true,
          vibrate: [240, 120, 240, 120, 360],
          requireInteraction: true,
          data: { prayerKey, url: `/?openAdhan=${encodeURIComponent(prayerKey)}` },
          actions: [
            { action: 'open_adhan', title: language === 'ar' ? 'فتح شاشة الأذان' : 'Open Adhan' },
            { action: 'dismiss', title: language === 'ar' ? 'إغلاق' : 'Close' },
          ],
        };
        if ('serviceWorker' in navigator) {
          Promise.race([
            navigator.serviceWorker.ready,
            new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 3500)),
          ])
            .then((reg) => {
              if (reg) return reg.showNotification(title, notifOpts);
              new Notification(title, notifOpts);
              return undefined;
            })
            .catch(() => {
              try {
                new Notification(title, notifOpts);
              } catch {
                // ignore notification failure
              }
            });
        } else {
          try {
            new Notification(title, notifOpts);
          } catch {
            // ignore notification failure
          }
        }
      }
    },
    [language, adhanAlertCfg]
  );

  // Background Adhan Screen WakeLock, MediaSession, Pre-Adhan Alerts & Post-Adhan Iqamah Repeat Watcher
  useEffect(() => {
    let wakeLockSentinel: { release: () => Promise<void> } | null = null;
    const shouldKeepAwake = bgAdhanEnabled || Boolean(reminderSettings.wakeLockEnabled);
    if (bgAdhanEnabled) {
      startAdhanKeepAlive();
    } else {
      stopAdhanKeepAlive();
    }
    const acquireWakeLock = async () => {
      if (!shouldKeepAwake || document.visibilityState !== 'visible') return;
      try {
        const navAny = navigator as unknown as {
          wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
        };
        if (navAny.wakeLock) {
          wakeLockSentinel = await navAny.wakeLock.request('screen');
        }
      } catch {
        // WakeLock optional in unsupported browsers
      }
    };
    void acquireWakeLock();

    try {
      if (bgAdhanEnabled && 'mediaSession' in navigator && typeof MediaMetadata !== 'undefined') {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: language === 'ar' ? 'شاشة الأذان التلقائية' : 'Maalem Adhan Service',
          artist: language === 'ar' ? 'أذكار المسلم' : 'Adhkar Al-Muslim',
        });
      }
    } catch {
      // ignore MediaSession errors
    }

    const checkBgPrayerTrigger = () => {
      if (!livePrayerTimings) return;
      const now = new Date();
      const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
      const activeDay = getTodayKey();
      const persistedSet = loadFiredAlertsForDay(activeDay);
      const alertKeys: (keyof PrayerNotificationPrefs)[] = [
        'Fajr',
        'Dhuhr',
        'Asr',
        'Maghrib',
        'Isha',
      ];

      for (const p of alertKeys) {
        if (!prayerNotifPrefs[p]) continue;
        const tStr = livePrayerTimings[p];
        if (!tStr) continue;
        const targetSec = parseHHMMToDaySeconds(tStr);
        const prayerTitle = UI_TEXT[language].prayers.prayerNames[p];

        // 1. Pre-Adhan Advance Warning (0..120s catch-up)
        if (adhanAlertCfg.preAdhanMinutes > 0) {
          const preTargetSec = targetSec - adhanAlertCfg.preAdhanMinutes * 60;
          const preDiff = nowSec - preTargetSec;
          if (preDiff >= 0 && preDiff <= 120) {
            const preStamp = `${activeDay}:pre-adhan:${p}:${adhanAlertCfg.preAdhanMinutes}`;
            if (!firedBgAdhanRef.current.has(preStamp) && !persistedSet.has(preStamp)) {
              firedBgAdhanRef.current.add(preStamp);
              persistedSet.add(preStamp);
              persistFiredAlertsForDay(activeDay, persistedSet);
              playPreAdhanChime();
              if (
                typeof window !== 'undefined' &&
                'Notification' in window &&
                Notification.permission === 'granted'
              ) {
                const preTitle =
                  language === 'ar'
                    ? `اقترب موعد صلاة ${prayerTitle}`
                    : `${prayerTitle} in ${adhanAlertCfg.preAdhanMinutes} min`;
                const preOpts: NotificationOptions & { vibrate?: number[]; renotify?: boolean } = {
                  body:
                    language === 'ar'
                      ? `متبقي ${formatDigits(adhanAlertCfg.preAdhanMinutes)} دقائق على أذان ${prayerTitle} (${formatDigits(tStr)})`
                      : `${adhanAlertCfg.preAdhanMinutes} minutes remaining until ${prayerTitle}`,
                  dir: language === 'ar' ? 'rtl' : 'ltr',
                  lang: language,
                  icon: '/pwa-192x192.png',
                  badge: '/pwa-192x192.png',
                  tag: `pre-adhan-${p}`,
                  renotify: true,
                  vibrate: [140, 80, 140],
                };
                if ('serviceWorker' in navigator) {
                  navigator.serviceWorker.ready
                    .then((reg) => reg.showNotification(preTitle, preOpts))
                    .catch(() => {
                      try {
                        const n = new Notification(preTitle, preOpts);
                        n.onclick = () => window.focus();
                      } catch {
                        // ignore
                      }
                    });
                } else {
                  try {
                    const n = new Notification(preTitle, preOpts);
                    n.onclick = () => window.focus();
                  } catch {
                    // ignore
                  }
                }
              }
            }
          }
        }

        // 2. Main Adhan Time Trigger (expanded 0..1800s catch-up for mobile sleep wakeup)
        if (bgAdhanEnabled) {
          const diffSec = nowSec - targetSec;
          if (diffSec >= 0 && diffSec <= 1800) {
            const stamp = `${activeDay}:bg-adhan:${p}`;
            if (!firedBgAdhanRef.current.has(stamp) && !persistedSet.has(stamp)) {
              firedBgAdhanRef.current.add(stamp);
              persistedSet.add(stamp);
              persistFiredAlertsForDay(activeDay, persistedSet);
              triggerBgAdhanOverlay(p, tStr);
              break;
            }
          }
        }

        // 3. Post-Adhan Iqamah / Repeat Reminder
        if (adhanAlertCfg.iqamahRepeatMinutes > 0) {
          const iqamahTargetSec = targetSec + adhanAlertCfg.iqamahRepeatMinutes * 60;
          const iqamahDiff = nowSec - iqamahTargetSec;
          if (iqamahDiff >= 0 && iqamahDiff <= 120) {
            const iqamahStamp = `${activeDay}:iqamah-repeat:${p}:${adhanAlertCfg.iqamahRepeatMinutes}`;
            if (!firedBgAdhanRef.current.has(iqamahStamp) && !persistedSet.has(iqamahStamp)) {
              firedBgAdhanRef.current.add(iqamahStamp);
              persistedSet.add(iqamahStamp);
              persistFiredAlertsForDay(activeDay, persistedSet);
              playPreAdhanChime();
              if (
                typeof window !== 'undefined' &&
                'Notification' in window &&
                Notification.permission === 'granted'
              ) {
                const iqamahTitle =
                  language === 'ar'
                    ? `تذكير إقامة صلاة ${prayerTitle}`
                    : `Iqamah Reminder: ${prayerTitle}`;
                const iqamahOpts: NotificationOptions & { vibrate?: number[]; renotify?: boolean } = {
                  body:
                    language === 'ar'
                      ? `إعادة تنبيه: مضى ${formatDigits(adhanAlertCfg.iqamahRepeatMinutes)} دقائق على أذان ${prayerTitle}`
                      : `${adhanAlertCfg.iqamahRepeatMinutes} min after ${prayerTitle} Adhan`,
                  dir: language === 'ar' ? 'rtl' : 'ltr',
                  lang: language,
                  icon: '/pwa-192x192.png',
                  badge: '/pwa-192x192.png',
                  tag: `iqamah-${p}`,
                  renotify: true,
                  vibrate: [180, 90, 180],
                  data: { prayerKey: p, url: `/?openAdhan=${encodeURIComponent(p)}` },
                };
                if ('serviceWorker' in navigator) {
                  navigator.serviceWorker.ready
                    .then((reg) => reg.showNotification(iqamahTitle, iqamahOpts))
                    .catch(() => {
                      try {
                        const n = new Notification(iqamahTitle, iqamahOpts);
                        n.onclick = () => window.focus();
                      } catch {
                        // ignore
                      }
                    });
                } else {
                  try {
                    const n = new Notification(iqamahTitle, iqamahOpts);
                    n.onclick = () => window.focus();
                  } catch {
                    // ignore
                  }
                }
              }
            }
          }
        }
      }
    };

    checkBgPrayerTrigger();
    const intervalId = window.setInterval(checkBgPrayerTrigger, 3000);
    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        void acquireWakeLock();
      }
      checkBgPrayerTrigger();
    };
    document.addEventListener('visibilitychange', onFocusOrVisible);
    window.addEventListener('focus', onFocusOrVisible);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      window.removeEventListener('focus', onFocusOrVisible);
      if (wakeLockSentinel) {
        void wakeLockSentinel.release().catch(() => undefined);
      }
      // Do NOT tear down keep-alive here while bgAdhanEnabled stays true
    };
  }, [bgAdhanEnabled, reminderSettings.wakeLockEnabled, livePrayerTimings, prayerNotifPrefs, adhanAlertCfg, language, triggerBgAdhanOverlay]);

  // Listen for Service Worker notification clicks & ?openAdhan=<prayerKey> deep link
  useEffect(() => {
    const openPrayerAdhanFromNotification = (rawPrayerKey: string) => {
      const validKeys: Array<Exclude<PrayerNameKey, 'Sunrise'>> = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
      const matched = validKeys.includes(rawPrayerKey as Exclude<PrayerNameKey, 'Sunrise'>)
        ? (rawPrayerKey as Exclude<PrayerNameKey, 'Sunrise'>)
        : 'Dhuhr';
      const timeStr = livePrayerTimings?.[matched] || '12:00';
      triggerBgAdhanOverlay(matched, timeStr);
    };

    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get('openAdhan');
      if (fromUrl) {
        openPrayerAdhanFromNotification(fromUrl);
        params.delete('openAdhan');
        const nextQuery = params.toString();
        window.history.replaceState({}, '', `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}`);
      }
    } catch {
      // ignore URL error
    }

    if (!('serviceWorker' in navigator)) return;
    const onSwMsg = (event: MessageEvent) => {
      const data = event.data as { type?: string; prayerKey?: string; tag?: string } | undefined;
      if (data?.type === 'ADHAN_NOTIFICATION_CLICKED') {
        const keyFromTag = (data.tag || '').replace(/^adhan-(?:push-)?/, '');
        openPrayerAdhanFromNotification(data.prayerKey || keyFromTag || 'Dhuhr');
      }
    };
    navigator.serviceWorker.addEventListener('message', onSwMsg);
    return () => {
      navigator.serviceWorker.removeEventListener('message', onSwMsg);
    };
  }, [livePrayerTimings, triggerBgAdhanOverlay]);

  // Keep server-side Web Push AND native Android AlarmManager schedule synchronized whenever timings or prefs update
  useEffect(() => {
    if (!livePrayerTimings) return;
    const savedId = localStorage.getItem('maalem_default_muezzin') || adhanAlertCfg.defaultMuezzinId;
    const selectedMuezzin = MUEZZINS_100.find((m) => m.id === savedId) ?? MUEZZINS_100[0];
    const muezzinName = selectedMuezzin.name[language] || selectedMuezzin.name.ar || 'المؤذن الافتراضي';
    void syncAdhanWebPushSchedule({
      timings: livePrayerTimings,
      enabledPrayers: prayerNotifPrefs,
      cityLabel: activeWilayaLabel,
      muezzinName,
    });
    if (isNativeAndroidApp()) {
      void scheduleNativeAdhanAlarms({
        timings: livePrayerTimings,
        enabledPrayers: prayerNotifPrefs,
        cityLabel: activeWilayaLabel,
        muezzinName,
        audioUrl: selectedMuezzin.audioUrl || '',
        isEnabled: bgAdhanEnabled,
      });
    }
  }, [livePrayerTimings, prayerNotifPrefs, activeWilayaLabel, adhanAlertCfg.defaultMuezzinId, bgAdhanEnabled, language]);

  useEffect(() => {
    localStorage.setItem(`maalem_adhkar_progress_${todayKey}`, JSON.stringify(progressMap));
  }, [progressMap, todayKey]);

  useEffect(() => {
    localStorage.setItem(`maalem_quran_pages_${todayKey}`, String(quranPagesToday));
    localStorage.setItem('maalem_quran_goal', String(quranGoalPages));
    localStorage.setItem('maalem_adhkar_daily_goal', String(dailyAdhkarGoal));
  }, [quranPagesToday, quranGoalPages, dailyAdhkarGoal, todayKey]);

  useEffect(() => {
    localStorage.setItem(`maalem_nawafil_${todayKey}`, JSON.stringify(completedNawafilIds));
  }, [completedNawafilIds, todayKey]);

  useEffect(() => {
    localStorage.setItem('maalem_adhkar_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('maalem_duas_favorites', JSON.stringify(favoriteDuaIds));
  }, [favoriteDuaIds]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_adhkar_journal', JSON.stringify(journalEntries));
    } catch {
      // Ignore storage quota issues
    }
  }, [journalEntries]);

  useEffect(() => {
    localStorage.setItem('maalem_traveler_mode', String(travelerMode));
    localStorage.setItem('maalem_prayer_city', selectedCityId);
    if (customCoords) {
      localStorage.setItem('maalem_prayer_coords', JSON.stringify(customCoords));
    } else {
      localStorage.removeItem('maalem_prayer_coords');
    }
    localStorage.setItem('maalem_prayer_notifs', JSON.stringify(prayerNotifPrefs));
  }, [travelerMode, selectedCityId, customCoords, prayerNotifPrefs]);

  useEffect(() => {
    localStorage.setItem('maalem_tasbeeh_mode', tasbeehMode);
    localStorage.setItem('maalem_tasbeeh_etheme', electronicThemeId);
    localStorage.setItem('maalem_tasbeeh_btheme', beadThemeId);
    localStorage.setItem('maalem_tasbeeh_count', String(tasbeehCount));
    localStorage.setItem('maalem_tasbeeh_target', String(tasbeehTarget));
    localStorage.setItem('maalem_tasbeeh_preset', tasbeehPresetId);
    localStorage.setItem('maalem_tasbeeh_custom', customTasbeehPhrase);
    localStorage.setItem('maalem_tasbeeh_lifetime', String(tasbeehLifetime));
  }, [
    tasbeehMode,
    electronicThemeId,
    beadThemeId,
    tasbeehCount,
    tasbeehTarget,
    tasbeehPresetId,
    customTasbeehPhrase,
    tasbeehLifetime,
  ]);

  useEffect(() => {
    localStorage.setItem('maalem_reminder_settings', JSON.stringify(reminderSettings));
  }, [reminderSettings]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_alarms', JSON.stringify(alarms));
    } catch {
      // ignore quota error
    }
  }, [alarms]);

  // Continuous ringtone while an alarm dialog is active
  useEffect(() => {
    if (!ringingAlarm || !reminderSettings.soundEnabled) return;
    const id = window.setInterval(() => {
      playAlarmRingtone(ringingAlarm.sound);
    }, 4000);
    return () => window.clearInterval(id);
  }, [ringingAlarm, reminderSettings.soundEnabled]);

  useEffect(() => {
    return () => {
      if (snoozeTimerRef.current !== null) {
        window.clearTimeout(snoozeTimerRef.current);
      }
    };
  }, []);

  const dispatchGentleReminder = useCallback(
    (
      customMessage?: {
        text: string;
        source: string;
        subVerse?: string;
        actionCategory?: DhikrCategoryId;
        categoryLabel?: string;
      },
      soundOverride?: ReminderSoundProfile
    ) => {
      const phrase: {
        text: string;
        source: string;
        subVerse?: string;
        actionCategory?: DhikrCategoryId;
        categoryLabel?: string;
      } =
        customMessage ||
        QUICK_REMINDER_PHRASES[Math.floor(Math.random() * QUICK_REMINDER_PHRASES.length)];
      setActiveToast(phrase);

      if (reminderSettings.soundEnabled) {
        playReminderSound(soundOverride ?? reminderSettings.soundProfile ?? 'chime');
      }

      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        const remOpts: NotificationOptions & { vibrate?: number[] } = {
          body: phrase.subVerse ? `${phrase.text}\n${phrase.subVerse}` : phrase.text,
          dir: language === 'ar' ? 'rtl' : 'ltr',
          lang: language,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: 'dhikr-reminder',
          vibrate: [100, 60, 100],
        };
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.ready
            .then((reg) => reg.showNotification(UI_TEXT[language].reminders.toastHeader, remOpts))
            .catch(() => {
              try {
                new Notification(UI_TEXT[language].reminders.toastHeader, remOpts);
              } catch {
                // ignore
              }
            });
        } else {
          try {
            new Notification(UI_TEXT[language].reminders.toastHeader, remOpts);
          } catch {
            // Ignore notification errors
          }
        }
      }
    },
    [reminderSettings.soundEnabled, reminderSettings.soundProfile, language]
  );

  const triggerPeriodReminder = useCallback(
    (period: 'morning' | 'evening' | 'sleep') => {
      const card = getPeriodReminderCard(
        period,
        reminderSettings.morningEveningAlertMode || 'both'
      );
      const mainText = card.verseText
        ? `${card.verseText} (${card.verseRef})`
        : `${card.hadithText} [${card.hadithRef}]`;
      const subText =
        card.verseText && card.hadithText
          ? `${card.hadithText} — ${card.hadithRef}`
          : card.headline;

      dispatchGentleReminder({
        text: mainText,
        source: card.source,
        subVerse: subText,
        actionCategory: period,
      });

      if (reminderSettings.soundEnabled) {
        if (period === 'sleep') {
          void playSleepAyatReminder();
        } else {
          void playMorningEveningAudio(period);
        }
      }
    },
    [
      dispatchGentleReminder,
      reminderSettings.morningEveningAlertMode,
      reminderSettings.soundEnabled,
    ]
  );

  // Periodic Interval Reminder Timer (rotates phrases & selected situational Quranic Ayat)
  useEffect(() => {
    if (!reminderSettings.enabled) return;
    const ms = Math.max(1, reminderSettings.intervalMinutes) * 60 * 1000;
    const timer = window.setInterval(() => {
      const enabledIds = reminderSettings.ayahNotificationSituations || [];
      const matchingSituations = AYAH_SITUATION_REMINDERS.filter((item) =>
        enabledIds.includes(item.id)
      );
      if (matchingSituations.length > 0 && Math.random() < 0.45) {
        const pick =
          matchingSituations[Math.floor(Math.random() * matchingSituations.length)];
        dispatchGentleReminder({
          text: `«${pick.ayah}»`,
          source: `${pick.title} · ${pick.ref}`,
        });
      } else {
        dispatchGentleReminder();
      }
    }, ms);
    return () => window.clearInterval(timer);
  }, [
    reminderSettings.enabled,
    reminderSettings.intervalMinutes,
    reminderSettings.ayahNotificationSituations,
    dispatchGentleReminder,
  ]);

  const triggerQuranWirdNotification = useCallback(() => {
    const remStrings = UI_TEXT[language].reminders;
    const remaining = Math.max(0, quranGoalPages - quranPagesToday);
    const body =
      remaining > 0
        ? remStrings.quranWirdToastBody
            .replace('{goal}', formatDigits(quranGoalPages))
            .replace('{remaining}', formatDigits(remaining))
        : remStrings.quranWirdToastDoneBody.replace('{goal}', formatDigits(quranGoalPages));

    dispatchGentleReminder({
      text: body,
      source: remStrings.quranWirdToastSource,
    });
  }, [dispatchGentleReminder, language, quranGoalPages, quranPagesToday]);

  const triggerFridayHourNotification = useCallback(() => {
    const remStrings = UI_TEXT[language].reminders;
    dispatchGentleReminder({
      text: remStrings.fridayHourToastBody,
      source: remStrings.fridayHourToastSource,
    });
  }, [dispatchGentleReminder, language]);

  // Morning, Evening, Sleep Ayat, Walking End-of-Day, Duha, Quran Wird & Prayer Clock Check
  useEffect(() => {
    const runScheduleCheck = () => {
      const now = new Date();
      const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const firedSet = firedScheduleKeysRef.current;
      const persistedSet = loadFiredAlertsForDay(todayKey);

      const isWithinWindow = (targetHHMM: string) => {
        if (!targetHHMM) return false;
        const targetSec = parseHHMMToDaySeconds(targetHHMM);
        const diff = nowSec - targetSec;
        return diff >= 0 && diff <= 180;
      };

      const fireOnce = (key: string, targetHHMM: string, fn: () => void) => {
        const stamp = `${todayKey}:${targetHHMM}:${key}`;
        if (firedSet.has(stamp) || persistedSet.has(stamp)) return false;
        firedSet.add(stamp);
        persistedSet.add(stamp);
        if (firedSet.size > 60) {
          const oldest = firedSet.values().next().value;
          if (oldest) firedSet.delete(oldest);
        }
        persistFiredAlertsForDay(todayKey, persistedSet);
        fn();
        return true;
      };

      if (reminderSettings.morningEnabled && isWithinWindow(reminderSettings.morningTime)) {
        fireOnce('morning', reminderSettings.morningTime, () => {
          triggerPeriodReminder('morning');
        });
      }
      if (reminderSettings.duhaEnabled && isWithinWindow(effectiveDuhaTime)) {
        fireOnce('duha', effectiveDuhaTime, () =>
          dispatchGentleReminder({
            text: UI_TEXT[language].reminders.duhaToastBody,
            source: UI_TEXT[language].reminders.duhaToastSource,
          })
        );
      }
      if (reminderSettings.eveningEnabled && isWithinWindow(reminderSettings.eveningTime)) {
        fireOnce('evening', reminderSettings.eveningTime, () => {
          triggerPeriodReminder('evening');
        });
      }
      if (reminderSettings.sleepReminderEnabled && isWithinWindow(reminderSettings.sleepReminderTime)) {
        fireOnce('sleepAyat', reminderSettings.sleepReminderTime, () => {
          triggerPeriodReminder('sleep');
        });
      }
      if (
        reminderSettings.walkingEndOfDayEnabled &&
        isWithinWindow(reminderSettings.walkingEndOfDayTime)
      ) {
        fireOnce('walkingEod', reminderSettings.walkingEndOfDayTime, () => {
          const stepsToday = Number(localStorage.getItem(`maalem_walking_${todayKey}`) || '0') || 0;
          dispatchGentleReminder({
            text:
              language === 'ar'
                ? `حصاد المشي اليوم: ${formatDigits(stepsToday)} خطوة — لا تنسَ أذكار الختام والاستغفار قبل النوم.`
                : `Today’s walking tally: ${stepsToday} steps — keep evening istighfar before rest.`,
            source: language === 'ar' ? 'برنامج المشي والذكر' : 'Walking Dhikr Tracker',
          });
        });
      }
      if (reminderSettings.quranWirdEnabled && isWithinWindow(reminderSettings.quranWirdTime)) {
        fireOnce('quranWird', reminderSettings.quranWirdTime, triggerQuranWirdNotification);
      }

      if (
        (reminderSettings.ramadanSuhoorEnabled ?? true) &&
        isWithinWindow(reminderSettings.ramadanSuhoorTime || '03:45')
      ) {
        const tSuhoor = reminderSettings.ramadanSuhoorTime || '03:45';
        fireOnce('ramadanSuhoor', tSuhoor, () =>
          dispatchGentleReminder({
            text:
              language === 'ar'
                ? 'حان وقت السحور والثلث الأخير من الليل — تسحروا فإن في السحور بركة وأحيوا السحر بالاستغفار والتهجد.'
                : 'Time for Suhoor & pre-dawn Tahajjud — take your blessed meal & make Dua.',
            source: language === 'ar' ? 'منبه السحور والتهجد' : 'Ramadan Suhoor Alert',
          })
        );
      }

      if (
        (reminderSettings.ramadanTaraweehEnabled ?? true) &&
        isWithinWindow(reminderSettings.ramadanTaraweehTime || '20:30')
      ) {
        const tTaraweeh = reminderSettings.ramadanTaraweehTime || '20:30';
        fireOnce('ramadanTaraweeh', tTaraweeh, () =>
          dispatchGentleReminder({
            text:
              language === 'ar'
                ? '«مَنْ قَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ» — اقترب موعد التراويح والقيام.'
                : 'Taraweeh & Qiyam prayer reminder — renew your intention for tonight’s prayer.',
            source: language === 'ar' ? 'تنبيه رمضان · التراويح والقيام' : 'Ramadan Taraweeh Alert',
          })
        );
      }

      // Ramadan Imsak (10 min before Fajr) & Iftar Dua (at Maghrib)
      if ((reminderSettings.ramadanSuhoorEnabled ?? true) && livePrayerTimings?.Fajr) {
        const imsakTime = addMinutesToHHMM(livePrayerTimings.Fajr, -10);
        if (isWithinWindow(imsakTime)) {
          fireOnce('ramadanImsak', imsakTime, () =>
            dispatchGentleReminder({
              text:
                language === 'ar'
                  ? `تنبيه الإمساك (${formatDigits(imsakTime)}): بقي 10 دقائق على أذان الفجر — اختم سحورك بالاستغفار والدعاء.`
                  : `Imsak Alert (${imsakTime}): 10 minutes before Fajr.`,
              source: language === 'ar' ? 'تنبيه رمضان · الإمساك' : 'Ramadan Imsak Alert',
            })
          );
        }
      }

      if ((reminderSettings.ramadanTaraweehEnabled ?? true) && livePrayerTimings?.Maghrib) {
        if (isWithinWindow(livePrayerTimings.Maghrib)) {
          fireOnce('ramadanIftar', livePrayerTimings.Maghrib, () =>
            dispatchGentleReminder({
              text:
                language === 'ar'
                  ? '«ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ» — للصائم عند فطره دعوة لا تُرد.'
                  : 'Iftar Dua: Thirst is gone, the veins are moistened, and the reward is assured, InshaAllah.',
              source: language === 'ar' ? 'تنبيه رمضان · الإفطار' : 'Ramadan Iftar Alert',
            })
          );
        }
      }

      if (
        reminderSettings.sunriseBirdsEnabled &&
        livePrayerTimings?.Sunrise &&
        isWithinWindow(livePrayerTimings.Sunrise)
      ) {
        fireOnce('sunriseBirds', livePrayerTimings.Sunrise, () =>
          dispatchGentleReminder(
            {
              text: UI_TEXT[language].reminders.sunriseBirdsToastBody,
              source: UI_TEXT[language].reminders.sunriseBirdsToastSource,
            },
            'birds'
          )
        );
      }

      if (
        now.getDay() === 5 &&
        reminderSettings.fridayReminderEnabled &&
        isWithinWindow(reminderSettings.fridayReminderTime)
      ) {
        fireOnce('fridayJumuah', reminderSettings.fridayReminderTime, () =>
          dispatchGentleReminder({
            text: UI_TEXT[language].reminders.fridayToastBody,
            source: UI_TEXT[language].reminders.fridayToastSource,
          })
        );
      }

      if (
        now.getDay() === 5 &&
        reminderSettings.fridayResponseHourEnabled &&
        livePrayerTimings?.Maghrib
      ) {
        const fridayHourStart = addMinutesToHHMM(livePrayerTimings.Maghrib, -60);
        if (isWithinWindow(fridayHourStart)) {
          fireOnce('fridayResponseHour', fridayHourStart, () =>
            dispatchGentleReminder({
              text: UI_TEXT[language].reminders.fridayHourToastBody,
              source: UI_TEXT[language].reminders.fridayHourToastSource,
            })
          );
        }
      }

      if (livePrayerTimings) {
        const alertKeys: (keyof PrayerNotificationPrefs)[] = [
          'Fajr',
          'Dhuhr',
          'Asr',
          'Maghrib',
          'Isha',
        ];
        for (const p of alertKeys) {
          if (prayerNotifPrefs[p] && livePrayerTimings[p] && isWithinWindow(livePrayerTimings[p])) {
            fireOnce(`prayer-${p}`, livePrayerTimings[p], () => {
              const prayerTitle = UI_TEXT[language].prayers.prayerNames[p];
              dispatchGentleReminder({
                text: `حان الآن موعد صلاة ${prayerTitle} (${formatDigits(livePrayerTimings[p])})${travelerMode ? ' · وضع السفر' : ''}`,
                source: UI_TEXT[language].prayers.heading,
              });
            });
          }
        }
      }

      // Check Integrated Alarms (catch-up window within 90s)
      for (const alarm of alarms) {
        if (!alarm.enabled || !isWithinWindow(alarm.time)) continue;
        if (alarm.repeatDays.length > 0 && !alarm.repeatDays.includes(now.getDay())) continue;
        const stamp = `${todayKey}:${alarm.time}:${alarm.id}`;
        if (firedAlarmKeysRef.current.has(stamp) || persistedSet.has(stamp)) continue;
        firedAlarmKeysRef.current.add(stamp);
        persistedSet.add(stamp);
        if (firedAlarmKeysRef.current.size > 60) {
          const oldest = firedAlarmKeysRef.current.values().next().value;
          if (oldest) firedAlarmKeysRef.current.delete(oldest);
        }
        persistFiredAlertsForDay(todayKey, persistedSet);
        const isFajrOrAdhanAlarm =
          alarm.kind === 'fajr' ||
          /أذان|اذان|صلاة الفجر|adhan/i.test(alarm.label);
        if (isFajrOrAdhanAlarm) {
          triggerBgAdhanOverlay('Fajr', alarm.time);
        } else {
          setRingingAlarm(alarm);
          if (reminderSettings.soundEnabled) {
            playAlarmRingtone(alarm.sound);
          }
        }
        if (
          typeof window !== 'undefined' &&
          'Notification' in window &&
          Notification.permission === 'granted'
        ) {
          try {
            new Notification(alarm.label, {
              body: `${hhmm} · ${UI_TEXT[language].brand}`,
              dir: language === 'ar' ? 'rtl' : 'ltr',
              lang: language,
            });
          } catch {
            // ignore
          }
        }
      }
    };

    runScheduleCheck();
    const checker = window.setInterval(runScheduleCheck, 4000);
    window.addEventListener('focus', runScheduleCheck);
    document.addEventListener('visibilitychange', runScheduleCheck);

    return () => {
      window.clearInterval(checker);
      window.removeEventListener('focus', runScheduleCheck);
      document.removeEventListener('visibilitychange', runScheduleCheck);
    };
  }, [
    todayKey,
    alarms,
    reminderSettings.morningEnabled,
    reminderSettings.morningTime,
    reminderSettings.duhaEnabled,
    effectiveDuhaTime,
    reminderSettings.eveningEnabled,
    reminderSettings.eveningTime,
    reminderSettings.sleepReminderEnabled,
    reminderSettings.sleepReminderTime,
    reminderSettings.walkingEndOfDayEnabled,
    reminderSettings.walkingEndOfDayTime,
    reminderSettings.sunriseBirdsEnabled,
    reminderSettings.fridayReminderEnabled,
    reminderSettings.fridayReminderTime,
    reminderSettings.fridayResponseHourEnabled,
    reminderSettings.quranWirdEnabled,
    reminderSettings.quranWirdTime,
    reminderSettings.ramadanSuhoorEnabled,
    reminderSettings.ramadanSuhoorTime,
    reminderSettings.ramadanTaraweehEnabled,
    reminderSettings.ramadanTaraweehTime,
    reminderSettings.soundEnabled,
    triggerQuranWirdNotification,
    livePrayerTimings,
    prayerNotifPrefs,
    travelerMode,
    dispatchGentleReminder,
    language,
  ]);

  // Integrated Alarm Handlers
  const handleAddAlarm = useCallback((alarm: Omit<AlarmItem, 'id'>) => {
    setAlarms((prev) => [
      { ...alarm, id: `alarm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
      ...prev,
    ]);
  }, []);

  const handleToggleAlarm = useCallback((id: string) => {
    setAlarms((prev) => prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)));
  }, []);

  const handleUpdateAlarmTime = useCallback((id: string, time: string) => {
    setAlarms((prev) => prev.map((a) => (a.id === id ? { ...a, time } : a)));
  }, []);

  const handleDeleteAlarm = useCallback((id: string) => {
    setAlarms((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const handleSyncPrayerAlarms = useCallback(() => {
    if (!livePrayerTimings) return;
    const lastThird = computeLastThirdHHMM(livePrayerTimings.Maghrib, livePrayerTimings.Fajr);
    const duhaCalculated = addMinutesToHHMM(livePrayerTimings.Sunrise, 20);
    setAlarms((prev) =>
      prev.map((a) => {
        if (a.kind === 'fajr') return { ...a, time: livePrayerTimings.Fajr };
        if (a.kind === 'tahajjud') return { ...a, time: lastThird };
        if (a.kind === 'duha') return { ...a, time: duhaCalculated };
        if (a.kind === 'morning_adhkar') {
          return { ...a, time: addMinutesToHHMM(livePrayerTimings.Fajr, 25) };
        }
        return a;
      })
    );
  }, [livePrayerTimings]);

  const handleTestAlarmRing = useCallback(
    (alarm: AlarmItem) => {
      setRingingAlarm(alarm);
      if (reminderSettings.soundEnabled) {
        playAlarmRingtone(alarm.sound);
      }
    },
    [reminderSettings.soundEnabled]
  );

  const handleSnoozeRingingAlarm = useCallback(() => {
    if (!ringingAlarm) return;
    const snoozeAlarmSnapshot: AlarmItem = {
      ...ringingAlarm,
      label:
        language === 'ar'
          ? `${ringingAlarm.label} (غفوة)`
          : `${ringingAlarm.label} (Snooze)`,
    };
    const delayMs = Math.max(1, ringingAlarm.snoozeMinutes || 5) * 60 * 1000;
    setRingingAlarm(null);
    if (snoozeTimerRef.current !== null) {
      window.clearTimeout(snoozeTimerRef.current);
    }
    snoozeTimerRef.current = window.setTimeout(() => {
      setRingingAlarm(snoozeAlarmSnapshot);
      playAlarmRingtone(snoozeAlarmSnapshot.sound);
    }, delayMs);
  }, [ringingAlarm, language]);

  // Handlers
  const handleIncrementDhikr = (id: string, target: number) => {
    setProgressMap((prev) => {
      const current = prev[id] || 0;
      if (current >= target) return prev;
      const next = current + 1;
      setTasbeehLifetime((total) => total + 1);
      if (reminderSettings.soundEnabled) {
        playTasbeehTap(next === target);
      }
      if (
        reminderSettings.vibrationEnabled !== false &&
        typeof navigator !== 'undefined' &&
        'vibrate' in navigator
      ) {
        navigator.vibrate?.(next === target ? [20, 30, 20] : 10);
      }
      if (next === target) {
        awardEngagementCoins(5, 'adhkar_complete');
        if (effectiveMemberUser) {
          void syncEarnedCoinsToFirestore(effectiveMemberUser, 5, 'adhkar_complete').catch(() => undefined);
        }
      }
      return { ...prev, [id]: next };
    });
  };

  const handleResetDhikr = (id: string) => {
    setProgressMap((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const handleResetAllToday = () => {
    setProgressMap({});
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleFavoriteDua = (id: string) => {
    setFavoriteDuaIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSaveJournalEntry = (dhikrId: string, dateKey: string, note: string) => {
    const entryId = `${dhikrId}_${dateKey}`;
    const updatedAt = new Date().toISOString();
    setJournalEntries((prev) => {
      const idx = prev.findIndex((e) => e.id === entryId);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], note, updatedAt };
        return copy;
      }
      return [{ id: entryId, dhikrId, dateKey, note, updatedAt }, ...prev];
    });
  };

  const handleDeleteJournalEntry = (entryId: string) => {
    setJournalEntries((prev) => prev.filter((e) => e.id !== entryId));
  };

  const handleToggleNawafil = (id: string) => {
    setCompletedNawafilIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleTasbeehTap = () => {
    const nextCount = tasbeehCount + 1;
    const hitTarget = tasbeehTarget > 0 && nextCount % tasbeehTarget === 0;
    setTasbeehCount(nextCount);
    setTasbeehLifetime((prev) => prev + 1);
    if (reminderSettings.soundEnabled) {
      playTasbeehTap(hitTarget);
    }
    if (hitTarget) {
      awardEngagementCoins(5, 'tasbeeh_milestone');
      if (effectiveMemberUser) {
        void syncEarnedCoinsToFirestore(effectiveMemberUser, 5, 'tasbeeh_milestone').catch(() => undefined);
      }
    }
    if (
      reminderSettings.vibrationEnabled !== false &&
      typeof navigator !== 'undefined' &&
      'vibrate' in navigator
    ) {
      navigator.vibrate?.(hitTarget ? [25, 40, 25] : 12);
    }
  };

  const handleTasbeehDecrement = () => {
    if (tasbeehCount <= 0) return;
    setTasbeehCount((c) => Math.max(0, c - 1));
    setTasbeehLifetime((prev) => Math.max(0, prev - 1));
    if (
      reminderSettings.vibrationEnabled !== false &&
      typeof navigator !== 'undefined' &&
      'vibrate' in navigator
    ) {
      navigator.vibrate?.(8);
    }
  };

  const handleRequestBrowserPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const result = await Notification.requestPermission();
      setNotificationPermission(result);
      if (result === 'granted') {
        setReminderSettings((prev) => ({ ...prev, browserNotifications: true }));
        dispatchGentleReminder({
          text: 'تم تفعيل إشعارات الأذكار والصلوات بنجاح — نسأل الله لك القبول.',
          source: UI_TEXT[language].brand,
        });
      }
    } catch {
      // Ignore permission rejection
    }
  };

  // Filtered Adhkar
  const filteredAdhkar = useMemo(() => {
    const normalizedQuery = stripTashkeel(searchQuery);
    return ADHKAR_DATA.filter((item) => {
      if (selectedCategory === 'favorites' && !favorites.includes(item.id)) return false;
      if (
        selectedCategory !== 'all' &&
        selectedCategory !== 'favorites' &&
        item.category !== selectedCategory
      ) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack = stripTashkeel(
        `${item.title.ar} ${item.title.fr} ${item.title.en} ${item.text} ${item.translation.fr} ${item.translation.en} ${item.virtue[language]}`
      );
      return haystack.includes(normalizedQuery);
    });
  }, [selectedCategory, searchQuery, favorites, language]);

  // Daily stats
  const completedCount = useMemo(() => {
    return ADHKAR_DATA.filter((item) => (progressMap[item.id] || 0) >= item.count).length;
  }, [progressMap]);

  const totalAdhkarCount = ADHKAR_DATA.length;
  const overallProgress = totalAdhkarCount > 0 ? completedCount / totalAdhkarCount : 0;
  const suggestedCategory = getDefaultPeriodCategory();

  // Strictly 5 concise top-level navigation items
  const navItems: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: 'adhkar', label: t.nav.adhkar, icon: <BookOpen className="w-5 h-5" /> },
    { id: 'quran', label: t.nav.quran, icon: <BookText className="w-5 h-5" /> },
    { id: 'prayers', label: t.nav.prayers, icon: <Clock className="w-5 h-5" /> },
    { id: 'library', label: t.nav.library, icon: <Library className="w-5 h-5" /> },
    { id: 'tasbeeh', label: t.nav.tasbeeh, icon: <CircleDot className="w-5 h-5" /> },
  ];

  const overlayStateRef = useRef({
    themeDrawerOpen: false,
    launcherOpen: false,
    authModalOpen: false,
    hasDetailDhikr: false,
    hasJournalDhikr: false,
    hasSpotlight: false,
  });
  const navStateRef = useRef<{
    isHome: boolean;
    historyLen: number;
  }>({ isHome: true, historyLen: 0 });
  const prevHasOverlayRef = useRef<boolean>(false);

  useEffect(() => {
    const hasOverlay =
      themeDrawerOpen ||
      launcherOpen ||
      authModalOpen ||
      Boolean(detailDhikr) ||
      Boolean(activeJournalDhikr) ||
      Boolean(activeSpotlightModal);

    overlayStateRef.current = {
      themeDrawerOpen,
      launcherOpen,
      authModalOpen,
      hasDetailDhikr: Boolean(detailDhikr),
      hasJournalDhikr: Boolean(activeJournalDhikr),
      hasSpotlight: Boolean(activeSpotlightModal),
    };

    if (hasOverlay && !prevHasOverlayRef.current) {
      try {
        window.history.pushState({ maalemOverlay: true }, '');
      } catch {
        // ignore history API restriction
      }
    }
    prevHasOverlayRef.current = hasOverlay;
  }, [themeDrawerOpen, launcherOpen, authModalOpen, detailDhikr, activeJournalDhikr, activeSpotlightModal]);

  useEffect(() => {
    navStateRef.current = {
      isHome: activeTab === 'adhkar' && adhkarSubTab === 'home',
      historyLen: navHistory.length,
    };
  }, [activeTab, adhkarSubTab, navHistory.length]);

  // Always snap scrollTop cleanly to top whenever view/subtab switches so user never scrolls up/down to find opened content
  useLayoutEffect(() => {
    scrollToViewportTop();
  }, [activeTab, adhkarSubTab, librarySubTab, cornerSubTab, activeToolId, prayersSubTab, tasbeehSubTab, qiblaFocus]);

  // Navigation history tracking + instant scroll-to-top + browser/phone Back sync
  useEffect(() => {
    const prev = prevNavRef.current;
    const next: NavSnapshot = {
      activeTab,
      adhkarSubTab,
      librarySubTab,
      cornerSubTab,
      activeToolId,
      prayersSubTab,
      tasbeehSubTab,
    };
    const changed =
      prev.activeTab !== next.activeTab ||
      prev.adhkarSubTab !== next.adhkarSubTab ||
      prev.librarySubTab !== next.librarySubTab ||
      prev.cornerSubTab !== next.cornerSubTab ||
      prev.activeToolId !== next.activeToolId ||
      prev.prayersSubTab !== next.prayersSubTab ||
      prev.tasbeehSubTab !== next.tasbeehSubTab;

    if (changed) {
      if (isRestoringHistoryRef.current) {
        isRestoringHistoryRef.current = false;
      } else {
        setNavHistory((hist) => [...hist.slice(-19), prev]);
        try {
          window.history.pushState({ maalemNav: true, view: next }, '');
        } catch {
          // ignore history API restriction
        }
      }
      prevNavRef.current = next;
      scrollToViewportTop();
    }
  }, [activeTab, adhkarSubTab, librarySubTab, cornerSubTab, activeToolId, prayersSubTab, tasbeehSubTab]);

  const handleGoBack = useCallback(() => {
    setNavHistory((hist) => {
      if (hist.length === 0) {
        isRestoringHistoryRef.current = true;
        setActiveTab('adhkar');
        setAdhkarSubTab('home');
        return hist;
      }
      const target = hist[hist.length - 1];
      isRestoringHistoryRef.current = true;
      setActiveTab(target.activeTab);
      setAdhkarSubTab(target.adhkarSubTab);
      setLibrarySubTab(target.librarySubTab);
      setCornerSubTab(target.cornerSubTab);
      setActiveToolId(target.activeToolId);
      setPrayersSubTab(target.prayersSubTab);
      setTasbeehSubTab(target.tasbeehSubTab);
      return hist.slice(0, -1);
    });
    scrollToViewportTop();
  }, []);

  useEffect(() => {
    const onPopState = () => {
      if (popTopHistoryStep()) {
        scrollToViewportTop();
        return;
      }
      const ov = overlayStateRef.current;
      if (ov.hasJournalDhikr) {
        setActiveJournalDhikr(null);
        return;
      }
      if (ov.hasDetailDhikr) {
        setDetailDhikr(null);
        return;
      }
      if (ov.hasSpotlight) {
        setActiveSpotlightModal(null);
        return;
      }
      if (ov.themeDrawerOpen) {
        setThemeDrawerOpen(false);
        return;
      }
      if (ov.launcherOpen) {
        setLauncherOpen(false);
        return;
      }
      if (ov.authModalOpen) {
        setAuthModalOpen(false);
        return;
      }
      if (!navStateRef.current.isHome || navStateRef.current.historyLen > 0) {
        handleGoBack();
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [handleGoBack]);

  const openLibrarySection = (section: LibrarySubTab) => {
    setLibrarySubTab(section);
    setActiveTab('library');
  };

  const openCornerSection = (corner: CornerSubTab) => {
    setCornerSubTab(corner);
    setActiveTab('corner');
  };

  const openToolSection = (tool: StandaloneToolId) => {
    setActiveToolId(tool);
    if (tool === 'tv_live') setMediaLiveInitialTab('tv');
    if (tool === 'radio_live') setMediaLiveInitialTab('radio');
    setActiveTab('tool');
  };

  const handleBottomNavAction = useCallback((action: BottomNavActionId) => {
    setQiblaFocus(false);
    switch (action) {
      case 'home':
        setNavHistory([]);
        setActiveTab('adhkar');
        setAdhkarSubTab('home');
        break;
      case 'adhkar':
        setActiveTab('adhkar');
        setAdhkarSubTab('adhkar');
        break;
      case 'quran':
        setActiveTab('quran');
        break;
      case 'prayers':
        setActiveTab('prayers');
        setPrayersSubTab('times');
        break;
      case 'tasbeeh':
        setActiveTab('tasbeeh');
        break;
      case 'library':
        setActiveTab('library');
        setLibrarySubTab('books');
        break;
      case 'duas':
        setActiveTab('adhkar');
        setAdhkarSubTab('duas');
        break;
      case 'agenda':
        setActiveTab('adhkar');
        setAdhkarSubTab('agenda');
        break;
      case 'brothers':
      case 'sisters':
      case 'kids':
        setCornerSubTab(action);
        setActiveTab('corner');
        break;
      default:
        setActiveToolId(action as StandaloneToolId);
        setActiveTab('tool');
        break;
    }
    scrollToViewportTop();
  }, []);

  const handlePortalNavigate = useCallback((route: PortalRoute) => {
    setQiblaFocus(Boolean(route.kind === 'prayers' && route.qiblaFocus));
    switch (route.kind) {
      case 'home':
        setNavHistory([]);
        setActiveTab('adhkar');
        setAdhkarSubTab('home');
        break;
      case 'adhkar':
        setActiveTab('adhkar');
        setAdhkarSubTab('adhkar');
        if (route.category) setSelectedCategory(route.category);
        break;
      case 'duas':
        setActiveTab('adhkar');
        setAdhkarSubTab('duas');
        break;
      case 'quran':
        setActiveTab('quran');
        break;
      case 'tasbeeh':
        setActiveTab('tasbeeh');
        setTasbeehSubTab(route.sub ?? 'misbaha');
        break;
      case 'prayers':
        setActiveTab('prayers');
        setPrayersSubTab(route.sub ?? 'times');
        break;
      case 'library':
        setLibrarySubTab(route.sub);
        setActiveTab('library');
        break;
      case 'corner':
        setCornerSubTab(route.corner);
        setActiveTab('corner');
        break;
      case 'tool':
        if (route.tool === 'tv_live') setMediaLiveInitialTab('tv');
        if (route.tool === 'radio_live') setMediaLiveInitialTab('radio');
        setActiveToolId(route.tool);
        setActiveTab('tool');
        break;
      case 'goodwill':
        setActiveTab('adhkar');
        setAdhkarSubTab('goodwill');
        if (route.program) setSelectedSallatProgram(route.program);
        break;
      case 'charity':
        setActiveTab('adhkar');
        setAdhkarSubTab('charity');
        break;
      case 'zakat':
        setActiveTab('adhkar');
        setAdhkarSubTab('zakat');
        break;
      case 'mirath':
        setActiveTab('adhkar');
        setAdhkarSubTab('mirath');
        break;
      case 'agenda':
        setActiveTab('adhkar');
        setAdhkarSubTab('agenda');
        break;
      case 'reminders':
        setActiveTab('adhkar');
        setAdhkarSubTab('reminders');
        break;
      case 'settings':
        setThemeDrawerOpen(true);
        break;
      case 'auth':
        setAuthModalOpen(true);
        break;
    }
    scrollToViewportTop();
  }, []);

  const containerMaxWidth = androidCompact ? 'max-w-4xl' : 'max-w-7xl';

  const effectiveAppUpdate = useMemo(
    () => mergeEffectiveAppUpdate(appUpdateConfig, serverUpdateConfig),
    [appUpdateConfig, serverUpdateConfig]
  );

  const effectiveReleaseToken = useMemo(
    () => getUpdateReleaseToken(effectiveAppUpdate),
    [effectiveAppUpdate]
  );

  const hasPendingAppUpdate = Boolean(
    effectiveAppUpdate.isActive &&
      installedAppVersion !== effectiveReleaseToken &&
      installedAppVersion !== effectiveAppUpdate.version
  );

  const overlayTintColor =
    lightingPreset === 'warm'
      ? 'rgba(255, 192, 105, 0.09)'
      : lightingPreset === 'soft'
        ? 'rgba(130, 150, 175, 0.08)'
        : 'transparent';
  const dimAlpha = brightnessPct < 100 ? ((100 - brightnessPct) / 100) * 0.85 : 0;

  const activeTabOverride = useMemo(
    () => getTabOverride(visual3DConfig, activeTab),
    [visual3DConfig, activeTab]
  );

  const geometryAllowed =
    visual3DConfig.masterGeometryEnabled && activeTabOverride.geometryEnabled !== 'off';

  const resolvedGlobalAtmosphere = useMemo<Exclude<GlobalAtmosphereMode, 'auto'>>(() => {
    if (globalAtmosphere !== 'auto') return globalAtmosphere;
    const code = liveWeather?.weatherCode;
    if (typeof code === 'number' && ((code >= 71 && code <= 77) || code === 85 || code === 86)) {
      return 'snow';
    }
    if (liveWeather?.isRaining) return 'rain';
    return 'stars_fireflies';
  }, [globalAtmosphere, liveWeather?.weatherCode, liveWeather?.isRaining]);

  const tabAtmosphereEnabled = activeTabOverride.effectsMode !== 'off';
  const hasEffect = (id: GlobalBgEffectId) => {
    if (!tabAtmosphereEnabled) return false;
    const isGeoEffect = id === 'lattice_bg' || id === 'corner_arabesque' || id === 'rotating_khatam';
    if (isGeoEffect && !geometryAllowed) return false;
    if (activeTabOverride.effectsMode === 'custom') {
      return activeTabOverride.customEffects.includes(id as TabVisualEffectKey);
    }
    return globalBgEffects.includes(id);
  };
  const showLattice =
    geometryAllowed &&
    (activeTabOverride.geometryEnabled === 'on' || hasEffect('lattice_bg'));
  const showRain =
    hasEffect('soft_rain') ||
    (tabAtmosphereEnabled && globalAtmosphere !== 'off' && resolvedGlobalAtmosphere === 'rain');
  const showSnow =
    hasEffect('gentle_snow') ||
    (tabAtmosphereEnabled && globalAtmosphere !== 'off' && resolvedGlobalAtmosphere === 'snow');
  const showStars =
    hasEffect('twilight_stars') ||
    (tabAtmosphereEnabled && globalAtmosphere !== 'off' && resolvedGlobalAtmosphere === 'stars_fireflies');
  const showPetals =
    hasEffect('spring_petals') ||
    (tabAtmosphereEnabled && globalAtmosphere !== 'off' && resolvedGlobalAtmosphere === 'petals_breeze');
  const showSacred =
    geometryAllowed &&
    (hasEffect('rotating_khatam') ||
      (tabAtmosphereEnabled && globalAtmosphere === 'sacred_geometry'));
  const showAurora =
    hasEffect('aurora_waves') ||
    (tabAtmosphereEnabled && globalAtmosphere !== 'off' && resolvedGlobalAtmosphere === 'aurora_glow');

  const depth3DClass =
    visual3DConfig.depth3DMode === '3d_metallic'
      ? 'mode-3d-metallic'
      : visual3DConfig.depth3DMode === '3d_elevated'
        ? 'mode-3d-elevated'
        : '';

  const activeTabRootStyle = useMemo(() => {
    const s: React.CSSProperties & Record<string, string> = {};
    if (activeTabOverride.bgPreset === 'custom_color' && activeTabOverride.customBgColor) {
      s.background = `radial-gradient(circle at 18% 12%, rgba(255,255,255,0.22), transparent 55%), linear-gradient(155deg, ${activeTabOverride.customBgColor}, ${activeTabOverride.customBgColor}E6)`;
    } else if (activeTabOverride.bgPreset !== 'inherit') {
      const preset = TAB_BG_PRESETS.find((p) => p.id === activeTabOverride.bgPreset);
      if (preset?.cssBg) {
        s.background = preset.cssBg;
      }
    }
    const accentSpec = TAB_ACCENT_3D_PRESETS[activeTabOverride.accent3D];
    if (accentSpec && activeTabOverride.accent3D !== 'inherit') {
      if (accentSpec.primary) s['--accent-primary'] = accentSpec.primary;
      if (accentSpec.gold) s['--accent-gold'] = accentSpec.gold;
      if (accentSpec.soft) s['--accent-soft'] = accentSpec.soft;
    }
    const popupSpeed = reminderSettings.popupsDisabled
      ? '0.01s'
      : reminderSettings.popupTransitionSpeed === 'instant'
        ? '0.01s'
        : reminderSettings.popupTransitionSpeed === 'fast'
          ? '0.12s'
          : reminderSettings.popupTransitionSpeed === 'slow'
            ? '0.42s'
            : '0.2s';
    s['--popup-duration'] = popupSpeed;
    return s;
  }, [activeTabOverride, reminderSettings.popupsDisabled, reminderSettings.popupTransitionSpeed]);

  const hasAnyGlobalEffect =
    hasEffect('corner_arabesque') ||
    hasEffect('floating_noor') ||
    showRain ||
    showSnow ||
    showStars ||
    showPetals ||
    showSacred ||
    showAurora ||
    hasEffect('fireflies_glow') ||
    hasEffect('morning_mist') ||
    hasEffect('autumn_leaves') ||
    hasEffect('meteor_streaks') ||
    hasEffect('stained_sunbeams') ||
    hasEffect('pearl_bokeh') ||
    hasEffect('mosque_incense') ||
    hasEffect('crescent_sparkles');

  return (
    <div
      style={activeTabRootStyle}
      className={`min-h-screen w-full max-w-[100vw] overflow-x-clip flex flex-col relative pb-28 md:pb-16 ${
        showLattice ? 'islamic-lattice-bg' : ''
      } ${!geometryAllowed ? 'no-geometry-shapes' : ''} ${depth3DClass} ${
        currentTheme.isGlass ? 'theme-glass' : ''
      } ${reminderSettings.popupsDisabled ? 'popups-disabled' : ''}`}
    >
      {/* Branded Zad Al-Muslim Splash Screen */}
      <AppSplashScreen language={language} />

      {/* Live mosque wallpapers are intentionally restricted to the Adhan screen only so the main UI stays clean and readable */}

      {/* Toggleable Global Geometric Shapes & Visual Effects Across Entire App (only mounted when active) */}
      {hasAnyGlobalEffect && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5] overflow-hidden">
        {hasEffect('corner_arabesque') && (
          <>
            <svg viewBox="0 0 180 180" className="absolute -top-6 -left-6 w-48 h-48 opacity-[0.07]" style={{ color: 'var(--accent-gold)' }}>
              <path d="M10 10 L170 10 L90 90 Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="54" cy="54" r="36" fill="none" stroke="currentColor" strokeWidth="1.3" strokeDasharray="4 4" />
              <polygon points="54,18 66,42 90,54 66,66 54,90 42,66 18,54 42,42" fill="none" stroke="var(--accent-primary)" strokeWidth="1.4" />
            </svg>
            <svg viewBox="0 0 180 180" className="absolute -bottom-6 -right-6 w-48 h-48 opacity-[0.07] rotate-180" style={{ color: 'var(--accent-gold)' }}>
              <path d="M10 10 L170 10 L90 90 Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="54" cy="54" r="36" fill="none" stroke="currentColor" strokeWidth="1.3" strokeDasharray="4 4" />
              <polygon points="54,18 66,42 90,54 66,66 54,90 42,66 18,54 42,42" fill="none" stroke="var(--accent-primary)" strokeWidth="1.4" />
            </svg>
          </>
        )}

        {hasEffect('floating_noor') &&
          Array.from({ length: 12 }, (_, i) => (
            <span
              key={`gnoor-${i}`}
              className="absolute rounded-full animate-dust-mote"
              style={{
                left: `${((i * 19 + 8) % 88) + 6}%`,
                top: `${((i * 23 + 11) % 80) + 10}%`,
                width: `${4 + (i % 3) * 2}px`,
                height: `${4 + (i % 3) * 2}px`,
                backgroundColor: i % 2 === 0 ? 'rgba(253,224,71,0.45)' : 'rgba(56,189,248,0.38)',
                boxShadow: '0 0 10px rgba(253,224,71,0.5)',
                animationDelay: `${-(i * 0.65).toFixed(2)}s`,
                animationDuration: `${(6.5 + (i % 4) * 1.1).toFixed(1)}s`,
              }}
            />
          ))}

        {showRain &&
          Array.from({ length: 18 }, (_, i) => (
            <span
              key={`gr-${i}`}
              className="absolute top-0 w-[1.5px] h-7 rounded-full animate-weather-rain"
              style={{
                left: `${((i * 19 + 4) % 96) + 2}%`,
                background: 'linear-gradient(180deg, transparent, rgba(56,189,248,0.45))',
                animationDelay: `${-(i * 0.28).toFixed(2)}s`,
                animationDuration: `${(1.1 + (i % 4) * 0.25).toFixed(2)}s`,
              }}
            />
          ))}

        {showSnow &&
          Array.from({ length: 16 }, (_, i) => (
            <span
              key={`gs-${i}`}
              className="absolute top-0 rounded-full bg-sky-100/70 animate-weather-snow"
              style={{
                left: `${((i * 23 + 3) % 94) + 3}%`,
                width: `${4 + (i % 3) * 2}px`,
                height: `${4 + (i % 3) * 2}px`,
                boxShadow: '0 0 6px rgba(186,230,253,0.6)',
                animationDelay: `${-(i * 0.7).toFixed(2)}s`,
                animationDuration: `${(5.5 + (i % 4) * 1.1).toFixed(2)}s`,
              }}
            />
          ))}

        {showStars &&
          Array.from({ length: 16 }, (_, i) => (
            <span
              key={`gst-${i}`}
              className="absolute rounded-full animate-hero-star"
              style={{
                top: `${((i * 17 + 7) % 88) + 4}%`,
                left: `${((i * 29 + 5) % 92) + 4}%`,
                width: `${3 + (i % 3) * 1.5}px`,
                height: `${3 + (i % 3) * 1.5}px`,
                backgroundColor: i % 2 === 0 ? '#FDE047' : '#38BDF8',
                opacity: 0.45,
                boxShadow: '0 0 8px rgba(253,224,71,0.55)',
                animationDelay: `${-(i * 0.45).toFixed(2)}s`,
                animationDuration: `${(3.2 + (i % 4) * 0.8).toFixed(2)}s`,
              }}
            />
          ))}

        {showPetals &&
          Array.from({ length: 12 }, (_, i) => (
            <span
              key={`gp-${i}`}
              className="absolute top-0 rounded-full animate-global-petal"
              style={{
                left: `${((i * 21 + 6) % 90) + 5}%`,
                width: `${7 + (i % 3) * 2}px`,
                height: `${5 + (i % 2) * 2}px`,
                backgroundColor: i % 2 === 0 ? 'rgba(244,114,182,0.34)' : 'rgba(52,211,153,0.34)',
                borderRadius: '70% 30% 70% 30%',
                animationDelay: `${-(i * 1.1).toFixed(2)}s`,
                animationDuration: `${(11 + (i % 4) * 2).toFixed(1)}s`,
              }}
            />
          ))}

        {showSacred && (
          <div className="absolute -top-24 -right-24 w-96 h-96 opacity-[0.06] animate-spin" style={{ animationDuration: '90s' }}>
            <svg viewBox="0 0 200 200" className="w-full h-full">
              <polygon points="100,10 125,75 190,100 125,125 100,190 75,125 10,100 75,75" fill="none" stroke="var(--accent-gold)" strokeWidth="2.5" />
              <polygon points="100,25 160,60 160,140 100,175 40,140 40,60" fill="none" stroke="var(--accent-primary)" strokeWidth="2" />
              <circle cx="100" cy="100" r="68" fill="none" stroke="var(--accent-gold)" strokeWidth="1.5" strokeDasharray="6 6" />
            </svg>
          </div>
        )}

        {showAurora && (
          <>
            <div
              className="absolute -top-24 left-[10%] w-[70vw] h-64 rounded-full blur-3xl animate-global-aurora"
              style={{
                background: 'radial-gradient(ellipse, rgba(16,185,129,0.14) 0%, rgba(14,165,233,0.11) 50%, transparent 80%)',
              }}
            />
            <div
              className="absolute bottom-10 right-[8%] w-[55vw] h-56 rounded-full blur-3xl animate-global-aurora"
              style={{
                animationDelay: '-6s',
                background: 'radial-gradient(ellipse, rgba(245,158,11,0.1) 0%, rgba(99,102,241,0.09) 55%, transparent 80%)',
              }}
            />
          </>
        )}

        {hasEffect('fireflies_glow') &&
          Array.from({ length: 14 }, (_, i) => (
            <span
              key={`gff-${i}`}
              className="absolute rounded-full animate-global-firefly"
              style={{
                left: `${((i * 17 + 9) % 88) + 6}%`,
                top: `${((i * 21 + 14) % 78) + 10}%`,
                width: `${4 + (i % 3) * 1.8}px`,
                height: `${4 + (i % 3) * 1.8}px`,
                backgroundColor: i % 2 === 0 ? '#FEF08A' : '#A7F3D0',
                boxShadow: i % 2 === 0 ? '0 0 12px rgba(254,240,138,0.8)' : '0 0 12px rgba(110,231,183,0.75)',
                animationDelay: `${-(i * 0.72).toFixed(2)}s`,
                animationDuration: `${(6.8 + (i % 4) * 1.3).toFixed(1)}s`,
              }}
            />
          ))}

        {hasEffect('morning_mist') && (
          <>
            <div
              className="absolute inset-x-0 bottom-0 h-52 animate-global-mist blur-2xl"
              style={{ background: 'linear-gradient(180deg, transparent, rgba(224,242,254,0.22))' }}
            />
            <div
              className="absolute inset-x-0 top-12 h-36 animate-global-mist blur-2xl"
              style={{ animationDelay: '-7s', background: 'linear-gradient(180deg, rgba(255,255,255,0.16), transparent)' }}
            />
          </>
        )}

        {hasEffect('autumn_leaves') &&
          Array.from({ length: 12 }, (_, i) => (
            <span
              key={`gal-${i}`}
              className="absolute top-0 animate-global-autumn"
              style={{
                left: `${((i * 19 + 7) % 90) + 5}%`,
                width: `${9 + (i % 3) * 2}px`,
                height: `${6 + (i % 2) * 2}px`,
                backgroundColor: i % 3 === 0 ? 'rgba(217,119,6,0.42)' : i % 3 === 1 ? 'rgba(180,83,9,0.38)' : 'rgba(234,179,8,0.40)',
                borderRadius: '85% 15% 85% 15%',
                animationDelay: `${-(i * 1.15).toFixed(2)}s`,
                animationDuration: `${(12 + (i % 4) * 2).toFixed(1)}s`,
              }}
            />
          ))}

        {hasEffect('meteor_streaks') &&
          [0, 1, 2, 3].map((i) => (
            <span
              key={`gmt-${i}`}
              className="absolute h-[2px] w-28 rounded-full animate-global-meteor"
              style={{
                top: `${8 + i * 16}%`,
                right: `${8 + i * 18}%`,
                background: 'linear-gradient(90deg, #FEF9C3, rgba(186,230,253,0.45), transparent)',
                boxShadow: '0 0 10px rgba(254,240,138,0.75)',
                animationDelay: `${i * 2.1}s`,
              }}
            />
          ))}

        {hasEffect('stained_sunbeams') && (
          <>
            <div
              className="absolute -top-16 left-[15%] w-28 h-[110vh] rotate-[16deg] opacity-30"
              style={{ background: 'linear-gradient(180deg, rgba(253,230,138,0.22), transparent 72%)' }}
            />
            <div
              className="absolute -top-16 right-[18%] w-36 h-[110vh] -rotate-[12deg] opacity-25"
              style={{ background: 'linear-gradient(180deg, rgba(125,211,252,0.18), transparent 70%)' }}
            />
          </>
        )}

        {hasEffect('pearl_bokeh') &&
          Array.from({ length: 10 }, (_, i) => (
            <span
              key={`gpbk-${i}`}
              className="absolute rounded-full animate-global-bokeh"
              style={{
                left: `${((i * 23 + 11) % 86) + 7}%`,
                top: `${((i * 19 + 15) % 78) + 8}%`,
                width: `${28 + (i % 4) * 18}px`,
                height: `${28 + (i % 4) * 18}px`,
                background: i % 2 === 0
                  ? 'radial-gradient(circle, rgba(255,255,255,0.22), transparent 72%)'
                  : 'radial-gradient(circle, rgba(251,191,36,0.16), transparent 72%)',
                animationDelay: `${-(i * 1.1).toFixed(2)}s`,
              }}
            />
          ))}

        {hasEffect('mosque_incense') &&
          Array.from({ length: 6 }, (_, i) => (
            <span
              key={`ginc-${i}`}
              className="absolute bottom-6 w-16 h-24 rounded-full blur-xl animate-global-incense"
              style={{
                left: `${12 + i * 15}%`,
                background: 'radial-gradient(ellipse, rgba(226,232,240,0.22), transparent 75%)',
                animationDelay: `${-(i * 1.4).toFixed(1)}s`,
              }}
            />
          ))}

        {hasEffect('crescent_sparkles') &&
          Array.from({ length: 8 }, (_, i) => (
            <svg
              key={`gcr-${i}`}
              viewBox="0 0 24 24"
              className="absolute animate-hero-star opacity-45"
              style={{
                top: `${((i * 21 + 8) % 82) + 8}%`,
                left: `${((i * 27 + 9) % 84) + 8}%`,
                width: `${14 + (i % 3) * 4}px`,
                height: `${14 + (i % 3) * 4}px`,
                color: 'var(--accent-gold)',
                animationDelay: `${-(i * 0.6).toFixed(1)}s`,
              }}
            >
              <path d="M14.5 3A9 9 0 1 0 21 17.5 7.5 7.5 0 0 1 14.5 3Z" fill="currentColor" />
            </svg>
          ))}
        </div>
      )}

      {/* Non-blocking Eye-Comfort Brightness & Warmth Veil (preserves fixed stacking contexts) */}
      {(dimAlpha > 0 || overlayTintColor !== 'transparent') && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[60] transition-colors duration-200"
          style={{
            backgroundColor: overlayTintColor,
            boxShadow: dimAlpha > 0 ? `inset 0 0 0 9999px rgba(0, 0, 0, ${dimAlpha.toFixed(3)})` : undefined,
          }}
        />
      )}

      {/* Top Bar — Strictly 3 Zones */}
      <header
        className="sticky top-0 z-30 w-full max-w-[100vw] overflow-x-clip transition-colors duration-200"
        style={{
          backgroundColor: currentTheme.isDark
            ? 'color-mix(in srgb, var(--bg-canvas) 96%, transparent)'
            : 'color-mix(in srgb, var(--bg-canvas) 97%, transparent)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div className={`${containerMaxWidth} mx-auto w-full max-w-full px-2 sm:px-6 h-14 sm:h-16 flex items-center gap-2 sm:gap-3 min-w-0 overflow-hidden`}>
          {/* Zone 1: Grid Launcher Trigger + Single-line Brand Title + Back/Home (Never overlaps Zone 3) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {!(activeTab === 'adhkar' && adhkarSubTab === 'home') && (
              <button
                type="button"
                onClick={() => setLauncherOpen(true)}
                aria-label={language === 'ar' ? 'فتح القائمة الشاملة' : 'Open App Launcher'}
                className="h-[34px] w-[34px] sm:h-[40px] sm:w-[40px] rounded-xl flex items-center justify-center shrink-0 transition-transform active:scale-95"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--accent-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <LayoutGrid className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setNavHistory([]);
                setActiveTab('adhkar');
                setAdhkarSubTab('home');
              }}
              className={`${activeTab === 'adhkar' && adhkarSubTab === 'home' ? 'flex' : 'hidden sm:flex'} text-sm sm:text-xl font-arabic-serif font-bold tracking-tight whitespace-nowrap min-w-0 truncate items-center gap-1.5 sm:gap-2 relative shrink-0`}
              style={{ color: 'var(--text-primary)' }}
            >
              <span className="relative inline-flex shrink-0">
                <MosqueBrandCrest className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
                {hasPendingAppUpdate && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white animate-ping"
                  />
                )}
              </span>
              <span className="truncate max-w-[115px] sm:max-w-none">{t.brand}</span>
            </button>

            {hasPendingAppUpdate && (
              <button
                type="button"
                onClick={() => openToolSection('app_updates')}
                title={language === 'ar' ? 'انقر للدخول إلى قسم التحديثات وتحديث التطبيق' : 'Open App Updates'}
                className="hidden lg:inline-flex max-w-[205px] h-7 px-2 rounded-full items-center gap-1 overflow-hidden border shadow-xs cursor-pointer shrink min-w-0"
                style={{
                  backgroundColor: 'var(--gold-soft)',
                  borderColor: 'var(--accent-gold)',
                  color: 'var(--accent-gold)',
                }}
              >
                <RefreshCw className="w-3 h-3 shrink-0 animate-spin" style={{ animationDuration: '3.2s' }} />
                <span dir="ltr" className="block w-0 flex-1 min-w-0 overflow-hidden whitespace-nowrap text-[10px] font-extrabold">
                  <span
                    className="inline-flex w-max items-center gap-4 animate-ticker-rtl"
                    style={{
                      animationDuration: '12s',
                      animationPlayState: tickerSettings.allBarsPaused ? 'paused' : 'running',
                    }}
                  >
                    <span dir="rtl">
                      {language === 'ar'
                        ? `تحديث جديد v${effectiveAppUpdate.version || APP_BUILD_VERSION} — اضغط للتحديث`
                        : `Update v${effectiveAppUpdate.version || APP_BUILD_VERSION}`}
                    </span>
                    <span dir="rtl">
                      {language === 'ar'
                        ? `تحديث جديد v${effectiveAppUpdate.version || APP_BUILD_VERSION} — اضغط للتحديث`
                        : `Update v${effectiveAppUpdate.version || APP_BUILD_VERSION}`}
                    </span>
                  </span>
                </span>
              </button>
            )}

            {!(activeTab === 'adhkar' && adhkarSubTab === 'home') && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    triggerAppBack(() => {
                      handleGoBack();
                      scrollToViewportTop();
                    })
                  }
                  aria-label={language === 'ar' ? 'رجوع للصفحة السابقة' : 'Back'}
                  className="h-[34px] sm:h-[38px] px-2 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold flex items-center gap-0.5 sm:gap-1 whitespace-nowrap shrink-0 transition-transform active:scale-95"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {language === 'ar' ? (
                    <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" style={{ color: 'var(--accent-primary)' }} />
                  ) : (
                    <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" style={{ color: 'var(--accent-primary)' }} />
                  )}
                  <span className="font-arabic-serif hidden xs:inline sm:inline">
                    {language === 'ar' ? 'رجوع' : language === 'fr' ? 'Retour' : 'Back'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setNavHistory([]);
                    setActiveTab('adhkar');
                    setAdhkarSubTab('home');
                    scrollToViewportTop();
                  }}
                  aria-label={t.nav.home}
                  className="h-[34px] w-[34px] sm:h-[38px] sm:w-auto sm:px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-transform active:scale-95"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-primary)',
                    border: '1px solid var(--accent-primary)',
                  }}
                >
                  <Home className="w-3.5 h-3.5" />
                  <span className="font-arabic-serif hidden sm:inline">{t.nav.home}</span>
                </button>
              </div>
            )}
          </div>

          {/* Zone 2: Clean Single-line Nav Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-4 shrink-0" aria-label="Main navigation">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className="py-2 text-xs lg:text-sm font-medium whitespace-nowrap shrink-0 transition-colors relative"
                  style={{
                    color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  }}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                      style={{ backgroundColor: 'var(--accent-primary)' }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Scrollable non-overlapping action buttons on mobile (safe flex-nowrap without RTL justify-end overflow collision) */}
          <div className="flex flex-nowrap items-center gap-1.5 sm:gap-2 min-w-0 flex-1 overflow-x-auto no-scrollbar py-1 px-0.5 lg:justify-end">
            {basketTotalCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('adhkar');
                  setAdhkarSubTab('charity');
                }}
                aria-label="Charity Basket"
                className="h-[34px] sm:h-[40px] px-2 sm:px-3 rounded-xl text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 transition-transform active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--gold-soft)',
                  color: 'var(--accent-gold)',
                  border: '1px solid var(--accent-gold)',
                }}
              >
                <ShoppingBasket className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="tabular-nums">{formatDigits(basketTotalCount)}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                setReminderSettings((prev) => ({
                  ...prev,
                  topNotificationsVisible: prev.topNotificationsVisible === false,
                }))
              }
              title={
                reminderSettings.topNotificationsVisible !== false
                  ? language === 'ar'
                    ? 'إخفاء الإشعارات العلوية مؤقتاً'
                    : 'Hide top notifications'
                  : language === 'ar'
                    ? 'إظهار الإشعارات أعلى الهاتف'
                    : 'Show top notifications'
              }
              aria-label="Toggle top notifications visibility"
              className="h-[34px] w-[34px] sm:h-[40px] sm:w-[40px] rounded-xl text-xs font-bold flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              style={{
                backgroundColor:
                  reminderSettings.topNotificationsVisible !== false
                    ? 'var(--accent-soft)'
                    : 'var(--bg-surface-alt)',
                color:
                  reminderSettings.topNotificationsVisible !== false
                    ? 'var(--accent-primary)'
                    : 'var(--text-muted)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {reminderSettings.topNotificationsVisible !== false ? (
                <Bell className="w-4 h-4" />
              ) : (
                <BellOff className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              aria-label={language === 'ar' ? 'الحساب' : 'Account'}
              className="h-[34px] w-[34px] sm:h-[40px] sm:w-auto sm:px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              style={{
                backgroundColor: effectiveMemberUser ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                color: effectiveMemberUser ? 'var(--accent-primary)' : 'var(--text-primary)',
                border: `1px solid ${effectiveMemberUser ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
              }}
            >
              {effectiveMemberUser ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
              <span className="hidden sm:inline">
                {effectiveMemberUser
                  ? effectiveMemberUser.displayName?.split(' ')[0] ||
                    (language === 'ar' ? 'حسابي' : language === 'fr' ? 'Mon compte' : 'Account')
                  : language === 'ar'
                    ? 'تسجيل الأعضاء'
                    : language === 'fr'
                      ? 'Membres'
                      : 'Register'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAiHubOpen(true)}
              aria-label={language === 'ar' ? 'بوابة الذكاء الاصطناعي' : 'AI Hub'}
              title={language === 'ar' ? 'بوابة الذكاء الاصطناعي الشاملة' : 'Unified AI Assistant Hub'}
              className="h-[34px] w-[34px] sm:h-[40px] sm:w-auto sm:px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--gold-soft)',
                color: 'var(--accent-gold)',
                border: '1px solid var(--accent-gold)',
              }}
            >
              <Bot className="w-4 h-4" />
              <span className="hidden xl:inline">
                {language === 'ar' ? 'الذكاء الاصطناعي' : language === 'fr' ? 'IA' : 'AI Hub'}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleAppFullscreen}
              aria-label={isAppFullscreen ? 'وضع النافذة العادية' : 'ملء الشاشة'}
              title={isAppFullscreen ? 'الخروج من ملء الشاشة' : 'تفعيل ملء الشاشة'}
              className="h-[34px] w-[34px] sm:h-[40px] sm:w-auto sm:px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: isAppFullscreen ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                color: isAppFullscreen ? 'var(--accent-primary)' : 'var(--text-primary)',
                border: `1px solid ${isAppFullscreen ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
              }}
            >
              {isAppFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              <span className="hidden xl:inline">
                {isAppFullscreen ? 'نافذة' : 'ملء الشاشة'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => openToolSection('games')}
              aria-label={language === 'ar' ? 'الألعاب' : 'Games'}
              title={language === 'ar' ? 'الألعاب التفاعلية' : 'Games'}
              className="h-[34px] w-[34px] sm:h-[40px] sm:w-[40px] rounded-xl text-xs font-bold flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer"
              style={{
                backgroundColor: activeTab === 'tool' && activeToolId === 'games' ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                color: 'var(--accent-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <Gamepad2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => openToolSection('shaarawi_lessons')}
              aria-label={language === 'ar' ? 'المشايخ والعلماء' : 'Sheikhs & Scholars'}
              title={language === 'ar' ? 'دروس المشايخ والعلماء' : 'Sheikhs & Scholars'}
              className="h-[34px] w-[34px] sm:h-[40px] sm:w-[40px] rounded-xl text-xs font-bold flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer"
              style={{
                backgroundColor: activeTab === 'tool' && activeToolId === 'shaarawi_lessons' ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                color: 'var(--accent-gold)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <GraduationCap className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setThemeDrawerOpen(true)}
              aria-label={t.actions.themes}
              className="h-[34px] w-[34px] sm:h-[40px] sm:w-auto sm:px-3.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-contrast)',
              }}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">{t.actions.themes}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={`flex-1 w-full max-w-[100vw] min-w-0 overflow-x-clip ${containerMaxWidth} mx-auto px-2.5 sm:px-6 py-4 sm:py-7 space-y-6`}>
        <OfflineBanner language={language} />
        <LiveDeveloperVoiceOverlay />

        {/* Developer Voice Broadcast / Live Note Banner */}
        {(() => {
          const activeBroadcast = broadcasts.find(
            (b) => b.isActive && !dismissedBroadcastIds.includes(b.id)
          );
          if (!activeBroadcast) return null;
          const isAudio = Boolean(activeBroadcast.streamUrl && /^https?:|^data:audio\//i.test(activeBroadcast.streamUrl));
          return (
            <div
              className="w-full max-w-full min-w-0 rounded-2xl border px-3 py-2.5 shadow-md space-y-2"
              style={{
                background: 'linear-gradient(135deg, rgba(15,118,110,0.16), rgba(217,119,6,0.14))',
                borderColor: 'var(--accent-gold)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[var(--accent-emerald)] text-white text-[10px] font-extrabold">
                      <Volume2 className="w-3 h-3" />
                      <span>{isAudio ? 'بصمة صوتية من المطور' : 'رسالة مباشرة من المطور'}</span>
                    </span>
                    <span className="text-xs font-extrabold text-[var(--text-primary)] truncate">
                      {activeBroadcast.title}
                    </span>
                  </div>
                  {activeBroadcast.message && (
                    <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                      {activeBroadcast.message}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="إغلاق الرسالة"
                  onClick={() =>
                    setDismissedBroadcastIds((prev) =>
                      prev.includes(activeBroadcast.id) ? prev : [...prev, activeBroadcast.id]
                    )
                  }
                  className="shrink-0 p-1 rounded-lg bg-black/10 hover:bg-black/20 text-[var(--text-secondary)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              {isAudio && (
                <audio
                  controls
                  preload="none"
                  src={activeBroadcast.streamUrl}
                  className="w-full h-9 rounded-lg"
                />
              )}
            </div>
          );
        })()}

        {/* Developer OTA App Update Moving Ticker Banner (visible to ALL users until installed) */}
        {(() => {
          if (
            !hasPendingAppUpdate ||
            (!effectiveAppUpdate.forceRefresh &&
              (updateBannerDismissedVer === effectiveReleaseToken ||
                updateBannerDismissedVer === effectiveAppUpdate.version))
          ) {
            return null;
          }
          return (
            <div
              className="w-full max-w-full min-w-0 rounded-2xl border-2 px-2.5 sm:px-3 py-2 shadow-md flex items-center gap-1.5 sm:gap-2 overflow-hidden"
              style={{
                background: 'linear-gradient(90deg, rgba(16,185,129,0.16), rgba(245,158,11,0.16), rgba(14,165,233,0.14))',
                borderColor: 'var(--accent-gold)',
              }}
            >
              <button
                type="button"
                onClick={() => openToolSection('app_updates')}
                className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-[var(--accent-gold)] text-white text-[10px] sm:text-[11px] font-extrabold animate-pulse cursor-pointer"
              >
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>v{effectiveAppUpdate.version}</span>
              </button>

              <div
                role="button"
                tabIndex={0}
                dir="ltr"
                onClick={() => openToolSection('app_updates')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openToolSection('app_updates');
                  }
                }}
                className="block w-0 flex-1 min-w-0 overflow-hidden whitespace-nowrap text-start cursor-pointer"
              >
                <div
                  className="inline-flex w-max items-center gap-8 text-xs sm:text-sm font-bold animate-ticker-rtl"
                  style={{
                    animationDuration: '36s',
                    color: 'var(--text-primary)',
                    animationPlayState: tickerSettings.allBarsPaused ? 'paused' : 'running',
                  }}
                >
                  {[0, 1].map((dup) => (
                    <span key={dup} dir="rtl" className="inline-flex items-center gap-3 shrink-0">
                      <span className="text-[var(--accent-primary)]">{effectiveAppUpdate.headline}</span>
                      {effectiveAppUpdate.notes && (
                        <span className="text-[var(--text-secondary)] font-medium">— {effectiveAppUpdate.notes}</span>
                      )}
                      {effectiveAppUpdate.packageFileName && (
                        <span className="text-[var(--accent-gold)] font-bold">
                          [{effectiveAppUpdate.packageFileName}
                          {effectiveAppUpdate.packageSizeLabel ? ` · ${effectiveAppUpdate.packageSizeLabel}` : ''}]
                        </span>
                      )}
                      <span className="opacity-45">•</span>
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => openToolSection('app_updates')}
                className="hidden sm:inline-flex shrink-0 min-h-[34px] px-3 rounded-xl border border-[var(--accent-gold)] bg-[var(--bg-surface)] text-[var(--accent-gold)] text-[11px] font-bold items-center gap-1 cursor-pointer"
              >
                <span>{language === 'ar' ? 'قسم التحديثات' : 'Updates Hub'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  void executeAppUpdateAction(effectiveAppUpdate, (tok) => {
                    try {
                      localStorage.setItem(INSTALLED_RELEASE_TOKEN_KEY, tok);
                    } catch {
                      // ignore
                    }
                    setInstalledAppVersion(tok);
                  });
                }}
                className="shrink-0 min-h-[34px] px-3 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>
                  {effectiveAppUpdate.downloadUrl
                    ? language === 'ar'
                      ? 'تنزيل وتحديث'
                      : 'Download Update'
                    : language === 'ar'
                    ? 'تحديث الآن'
                    : 'Update'}
                </span>
              </button>

              {!effectiveAppUpdate.forceRefresh && (
                <button
                  type="button"
                  onClick={() => setUpdateBannerDismissedVer(effectiveReleaseToken || effectiveAppUpdate.version)}
                  aria-label="Close update notice"
                  className="shrink-0 p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-black/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          );
        })()}

        <div
          key={`${activeTab}-${adhkarSubTab}-${librarySubTab}-${cornerSubTab}-${activeToolId}-${prayersSubTab}-${tasbeehSubTab}`}
          className={
            activeTab === 'adhkar' && adhkarSubTab === 'home'
              ? 'w-full max-w-full min-w-0 overflow-x-clip animate-page-pop space-y-6'
              : 'w-full max-w-full min-w-0 overflow-x-clip animate-page-pop space-y-6 rounded-3xl p-3 sm:p-5'
          }
          style={
            activeTab === 'adhkar' && adhkarSubTab === 'home'
              ? undefined
              : {
                  backgroundColor: 'color-mix(in srgb, var(--bg-surface) 78%, transparent)',
                  border: '1px solid color-mix(in srgb, var(--accent-primary) 28%, var(--border-subtle))',
                  boxShadow: '0 16px 40px rgba(0, 0, 0, 0.08)',
                }
          }
        >
          <ErrorBoundary key={`eb-${activeTab}-${activeToolId}`}>

        {/* TAB 1: Adhkar, Duas & Reminders */}
        {activeTab === 'adhkar' && (
          <>
            {/* Sub-Navigation Bar for Adhkar / Duas / Reminders */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {(
                  [
                    { id: 'home', label: t.subNav.home },
                    { id: 'adhkar', label: t.subNav.adhkarDaily },
                    { id: 'duas', label: t.subNav.duas },
                    { id: 'goodwill', label: t.subNav.goodwill },
                    {
                      id: 'charity',
                      label:
                        basketTotalCount > 0
                          ? `${t.subNav.charity} (${formatDigits(basketTotalCount)})`
                          : t.subNav.charity,
                    },
                    { id: 'zakat', label: t.subNav.zakat },
                    { id: 'mirath', label: t.subNav.mirath },
                    { id: 'agenda', label: t.subNav.agenda },
                    { id: 'reminders', label: t.subNav.reminders },
                  ] as { id: AdhkarSubTab; label: string }[]
                ).map((sub) => {
                  const active = adhkarSubTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setAdhkarSubTab(sub.id)}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      }}
                    >
                      {sub.label}
                    </button>
                  );
                })}
              </div>

              {/* Quick Jump to Race / Prayers */}
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('tasbeeh');
                    setTasbeehSubTab('race');
                  }}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                  style={{
                    backgroundColor: 'var(--gold-soft)',
                    color: 'var(--accent-gold)',
                  }}
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>{t.subNav.dhikrRace}</span>
                </button>
              </div>
            </div>

            {adhkarSubTab === 'home' && (
              <HomePortalView
                language={language}
                isDarkTheme={currentTheme.isDark}
                accessRole={accessRole}
                iconStyle={iconStyle}
                customSectionIcons={customSectionIcons}
                customSectionIconStyles={customSectionIconStyles}
                customIconColors={customIconColors}
                memberName={firebaseMember?.displayName ?? null}
                livePrayerTimings={livePrayerTimings}
                selectedCityId={selectedCityId}
                customCoords={customCoords}
                completedAdhkarCount={completedCount}
                totalAdhkarCount={totalAdhkarCount}
                quranPagesToday={quranPagesToday}
                quranGoalPages={quranGoalPages}
                tasbeehLifetime={tasbeehLifetime}
                charityBasketCount={basketTotalCount}
                weatherData={liveWeather}
                weatherLoading={weatherLoading}
                weatherTheme={weatherTheme}
                onChangeWeatherTheme={setWeatherTheme}
                walkingAutoTrack={walkingAutoTrack}
                onChangeWalkingAutoTrack={setWalkingAutoTrack}
                walkingEndOfDayTime={reminderSettings.walkingEndOfDayTime}
                broadcasts={broadcasts}
                tickerSettings={tickerSettings}
                onUpdateTickerSettings={(patch) => setTickerSettings((prev) => ({ ...prev, ...patch }))}
                fridayResponseHourEnabled={reminderSettings.fridayResponseHourEnabled}
                morningEnabled={reminderSettings.morningEnabled}
                eveningEnabled={reminderSettings.eveningEnabled}
                sleepReminderEnabled={reminderSettings.sleepReminderEnabled}
                onRefreshWeather={() => void refreshLiveWeather()}
                onTestFridayHour={triggerFridayHourNotification}
                onOpenLauncher={() => setLauncherOpen(true)}
                onNavigate={handlePortalNavigate}
                onSelectCityPreset={(cityId) => {
                  setCustomCoords(null);
                  setSelectedCityId(cityId);
                }}
                onSetCustomCoords={(coords) => setCustomCoords(coords)}
                onMarkFeaturedDhikrDone={handleIncrementDhikr}
                onCreditTasbeeh={(delta) => setTasbeehLifetime((total) => total + delta)}
                progressMap={progressMap}
                mosqueBgConfig={mosqueBgConfig}
                onChangeMosqueBgConfig={setMosqueBgConfig}
              />
            )}

            {adhkarSubTab === 'adhkar' && (
              <>
                {/* Instant Top-Focused Adhkar Categories, Search, Human Voice Selector & Cards */}
                <section className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <VoiceRoleSelector language={language} />
                  </div>
                  <div className="flex flex-col gap-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {DHIKR_CATEGORIES.map((cat) => {
                        const active = selectedCategory === cat.id;
                        const label =
                          cat.id === 'favorites'
                            ? `${cat.title[language]} (${formatDigits(favorites.length)})`
                            : cat.title[language];
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setSelectedCategory(cat.id)}
                            className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all duration-150"
                            style={{
                              backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                              color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                              border: `1.5px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                            }}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedCategory('morning')}
                          aria-pressed={selectedCategory === 'morning'}
                          className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
                          style={{
                            backgroundColor:
                              selectedCategory === 'morning'
                                ? 'var(--accent-gold)'
                                : 'var(--bg-surface)',
                            color:
                              selectedCategory === 'morning'
                                ? '#FFFFFF'
                                : 'var(--text-primary)',
                            border: `1.5px solid ${
                              selectedCategory === 'morning'
                                ? 'var(--accent-gold)'
                                : 'var(--border-subtle)'
                            }`,
                          }}
                        >
                          <Sun className="w-4 h-4 shrink-0" />
                          <span>
                            {language === 'ar'
                              ? 'أذكار الصباح'
                              : language === 'fr'
                                ? 'Adhkar du Matin'
                                : 'Morning Adhkar'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedCategory('evening')}
                          aria-pressed={selectedCategory === 'evening'}
                          className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
                          style={{
                            backgroundColor:
                              selectedCategory === 'evening'
                                ? 'var(--accent-primary)'
                                : 'var(--bg-surface)',
                            color:
                              selectedCategory === 'evening'
                                ? 'var(--accent-contrast)'
                                : 'var(--text-primary)',
                            border: `1.5px solid ${
                              selectedCategory === 'evening'
                                ? 'var(--accent-primary)'
                                : 'var(--border-subtle)'
                            }`,
                          }}
                        >
                          <Moon className="w-4 h-4 shrink-0" />
                          <span>
                            {language === 'ar'
                              ? 'أذكار المساء'
                              : language === 'fr'
                                ? 'Adhkar du Soir'
                                : 'Evening Adhkar'}
                          </span>
                        </button>
                      </div>

                      <div className="relative flex-1 md:w-64 shrink-0">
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
                          placeholder={t.adhkar.searchPlaceholder}
                          aria-label={t.adhkar.searchPlaceholder}
                          className={`w-full min-h-[44px] py-2 rounded-xl text-sm outline-none transition-colors ${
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
                  </div>

                  {filteredAdhkar.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
                      {filteredAdhkar.map((dhikr) => {
                        const dhikrNotes = journalEntries.filter((e) => e.dhikrId === dhikr.id);
                        const hasTodayJournal = dhikrNotes.some((e) => e.dateKey === todayKey);
                        return (
                          <DhikrCard
                            key={dhikr.id}
                            dhikr={dhikr}
                            language={language}
                            currentCount={progressMap[dhikr.id] || 0}
                            isFavorite={favorites.includes(dhikr.id)}
                            journalCount={dhikrNotes.length}
                            hasTodayJournal={hasTodayJournal}
                            fontScale={fontScale}
                            onIncrement={handleIncrementDhikr}
                            onReset={handleResetDhikr}
                            onToggleFavorite={handleToggleFavorite}
                            onOpenJournal={setActiveJournalDhikr}
                            onOpenDetail={setDetailDhikr}
                          />
                        );
                      })}
                    </div>
                  ) : (
                    <div
                      className="rounded-3xl p-10 text-center max-w-lg mx-auto my-8"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <IslamicStarMotif className="w-9 h-9 mx-auto mb-3 opacity-60" />
                      <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                        {selectedCategory === 'favorites'
                          ? t.adhkar.emptyFavTitle
                          : t.adhkar.emptySearchTitle}
                      </h3>
                      <p className="text-xs sm:text-sm mt-1.5" style={{ color: 'var(--text-muted)' }}>
                        {selectedCategory === 'favorites'
                          ? t.adhkar.emptyFavBody
                          : t.adhkar.emptySearchBody}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedCategory('all');
                        }}
                        className="mt-5 min-h-[44px] px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold"
                        style={{
                          backgroundColor: 'var(--accent-primary)',
                          color: 'var(--accent-contrast)',
                        }}
                      >
                        {t.actions.showAll}
                      </button>
                    </div>
                  )}
                </section>

                {/* Daily Progress, Hijri Verse Banner, Streak & Spotlights Below Cards */}
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  <div
                    className="lg:col-span-8 rounded-3xl p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div>
                      <div className="flex flex-col gap-2.5 text-xs sm:text-sm">
                        <p className="font-semibold leading-relaxed" style={{ color: 'var(--accent-gold)' }}>
                          {t.hero.dedicationBadge}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                          <p
                            className="flex flex-wrap items-center gap-1.5 tabular-nums"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            <CalendarDays className="w-4 h-4 shrink-0" />
                            <span>{t.hero.tebessaLocation}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                              {tebessaDates.hijri}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{tebessaDates.gregorian}</span>
                          </p>
                          <TebessaClockBadge language={language} variant="inline" />
                        </div>
                      </div>

                      <h1
                        dir={language === 'ar' ? 'rtl' : 'ltr'}
                        className="mt-4 font-arabic-serif text-2xl sm:text-3xl leading-[1.6] font-bold"
                        style={{ color: 'var(--text-primary)', textWrap: 'balance' }}
                      >
                        {t.hero.verse}
                      </h1>

                      <p
                        className="mt-2.5 text-sm sm:text-base max-w-2xl leading-relaxed"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {t.hero.subtitle}
                      </p>
                    </div>

                    <div
                      className="mt-6 pt-5 flex flex-wrap items-center justify-between gap-3"
                      style={{ borderTop: '1px solid var(--border-subtle)' }}
                    >
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => dispatchGentleReminder()}
                          className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2 whitespace-nowrap transition-colors"
                          style={{
                            backgroundColor: 'var(--gold-soft)',
                            color: 'var(--accent-gold)',
                          }}
                        >
                          <Bell className="w-4 h-4" />
                          <span>{t.actions.quickReminder}</span>
                        </button>

                        <PWAInstallButton language={language} variant="compact" />
                      </div>

                      <div
                        className="flex items-center gap-1 p-1 rounded-xl"
                        style={{ backgroundColor: 'var(--bg-surface-alt)' }}
                        role="group"
                        aria-label={t.actions.language}
                      >
                        {(['ar', 'fr', 'en'] as Language[]).map((lng) => {
                          const active = language === lng;
                          const label = lng === 'ar' ? 'عربي' : lng === 'fr' ? 'FR' : 'EN';
                          return (
                            <button
                              key={lng}
                              type="button"
                              onClick={() => setLanguage(lng)}
                              className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors"
                              style={{
                                backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                                color: active ? 'var(--accent-primary)' : 'var(--text-muted)',
                                boxShadow: active ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                              }}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Daily Progress Card */}
                  <div
                    className="lg:col-span-4 rounded-3xl p-6 sm:p-7 flex flex-col justify-between"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                          {t.hero.todayWird}
                        </h2>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          {t.hero.currentTheme}: {currentTheme.name[language]}
                        </p>
                      </div>
                      {completedCount > 0 && (
                        <button
                          type="button"
                          onClick={handleResetAllToday}
                          title={t.actions.reset}
                          className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5"
                          style={{
                            backgroundColor: 'var(--bg-surface-alt)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{t.actions.reset}</span>
                        </button>
                      )}
                    </div>

                    <div className="my-5 flex items-center gap-5">
                      <CircularProgressRing progress={overallProgress} size={84} strokeWidth={6}>
                        <span
                          className="text-lg font-bold tabular-nums"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {formatDigits(Math.round(overallProgress * 100))}%
                        </span>
                      </CircularProgressRing>

                      <div className="space-y-1.5">
                        <div className="text-sm font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                          {t.hero.completedOf
                            .replace('{done}', formatDigits(completedCount))
                            .replace('{total}', formatDigits(totalAdhkarCount))}
                        </div>
                        <div className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                          {suggestedCategory === 'morning'
                            ? t.hero.morningHint
                            : suggestedCategory === 'evening'
                              ? t.hero.eveningHint
                              : t.hero.generalHint}
                        </div>
                      </div>
                    </div>

                    <div
                      className="w-full min-h-[38px] px-4 py-2 rounded-xl text-xs font-medium flex items-center justify-between"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        color: 'var(--text-secondary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <span>{currentTheme.name[language]}</span>
                      <div className="flex items-center gap-1">
                        {currentTheme.previewColors.map((hex, i) => (
                          <span
                            key={i}
                            className="w-3 h-3 rounded-full"
                            style={{
                              backgroundColor: hex,
                              border: '1px solid rgba(128,128,128,0.25)',
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* Daily Adhkar Consistency Streak */}
                <AdhkarStreakCard
                  language={language}
                  progressMap={progressMap}
                  todayKey={todayKey}
                  dailyGoal={dailyAdhkarGoal}
                  onChangeDailyGoal={setDailyAdhkarGoal}
                />

                {/* 7-Day Morning vs. Evening Adhkar Consistency Chart */}
                <AdhkarWeeklyChart
                  language={language}
                  progressMap={progressMap}
                  todayKey={todayKey}
                />

                {/* Daily Spotlight Trio: Clickable Cards Opening Popup Inspector */}
                <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
                  <article
                    onClick={() => setActiveSpotlightModal('history')}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveSpotlightModal('history');
                      }
                    }}
                    className="rounded-3xl p-6 flex flex-col justify-between cursor-pointer transition-all hover:scale-[1.01]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                          <History className="w-4 h-4" />
                          <span>{t.dailySpotlight.onThisDay}</span>
                        </div>
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          {dailyOffset !== 0 && (
                            <button
                              type="button"
                              onClick={() => setDailyOffset(0)}
                              className="px-2 py-1 rounded-lg text-[11px] font-medium"
                              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
                            >
                              {t.dailySpotlight.todayLabel}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setDailyOffset((d) => d + 1)}
                            className="px-2 py-1 rounded-lg text-[11px] font-medium"
                            style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                          >
                            {t.dailySpotlight.nextDayPreview}
                          </button>
                        </div>
                      </div>
                      <div className="text-[11px] mt-1" style={{ color: 'var(--text-muted)' }}>
                        {dailyEvent.hijriLabel[language]}
                      </div>
                      <h3 className="mt-2 text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                        {dailyEvent.title[language]}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed line-clamp-3" style={{ color: 'var(--text-secondary)' }}>
                        {dailyEvent.summary[language]}
                      </p>
                    </div>
                    <div
                      className="mt-4 pt-3 flex items-center justify-between text-xs font-semibold"
                      style={{
                        color: 'var(--accent-primary)',
                        borderTop: '1px solid var(--border-subtle)',
                      }}
                    >
                      <span>{t.actions.viewAll} ←</span>
                      <Maximize2 className="w-3.5 h-3.5" style={{ color: 'var(--accent-gold)' }} />
                    </div>
                  </article>

                  <article
                    onClick={() => setActiveSpotlightModal('figure')}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveSpotlightModal('figure');
                      }
                    }}
                    className="rounded-3xl p-6 flex flex-col justify-between cursor-pointer transition-all hover:scale-[1.01]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5 text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                        <div className="flex items-center gap-1.5">
                          <UserCheck className="w-4 h-4" />
                          <span>{t.dailySpotlight.figureOfDay}</span>
                        </div>
                        <Maximize2 className="w-3.5 h-3.5" />
                      </div>
                      <div className="text-[11px] mt-1" style={{ color: 'var(--text-muted)' }}>
                        {dailyFigure.era[language]}
                      </div>
                      <h3 className="mt-2 text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                        {dailyFigure.name[language]}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed line-clamp-3" style={{ color: 'var(--text-secondary)' }}>
                        {dailyFigure.bio[language]}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openLibrarySection(
                          dailyFigure.category === 'companion' ? 'sahabah' : 'siyar'
                        );
                      }}
                      className="mt-4 pt-3 text-start text-xs font-semibold"
                      style={{
                        color: 'var(--accent-primary)',
                        borderTop: '1px solid var(--border-subtle)',
                      }}
                    >
                      {t.actions.viewAll} ←
                    </button>
                  </article>

                  <article
                    onClick={() => setActiveSpotlightModal('benefit')}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveSpotlightModal('benefit');
                      }
                    }}
                    className="rounded-3xl p-6 flex flex-col justify-between cursor-pointer transition-all hover:scale-[1.01]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5 text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                        <div className="flex items-center gap-1.5">
                          <Lightbulb className="w-4 h-4" />
                          <span>{t.dailySpotlight.benefitOfDay}</span>
                        </div>
                        <Maximize2 className="w-3.5 h-3.5" />
                      </div>
                      <div className="text-[11px] mt-1" style={{ color: 'var(--text-muted)' }}>
                        {dailyBenefit.category[language]}
                      </div>
                      <h3 className="mt-2 text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                        {dailyBenefit.title[language]}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed line-clamp-3" style={{ color: 'var(--text-secondary)' }}>
                        {dailyBenefit.body[language]}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openLibrarySection('benefits');
                      }}
                      className="mt-4 pt-3 text-start text-xs font-semibold"
                      style={{
                        color: 'var(--accent-primary)',
                        borderTop: '1px solid var(--border-subtle)',
                      }}
                    >
                      {t.actions.viewAll} ←
                    </button>
                  </article>
                </section>
              </>
            )}

            {adhkarSubTab === 'duas' && (
              <DuasView
                language={language}
                fontScale={fontScale}
                favoriteDuaIds={favoriteDuaIds}
                onToggleFavoriteDua={handleToggleFavoriteDua}
              />
            )}

            {adhkarSubTab === 'reminders' && (
              <div className="space-y-5">
                <div
                  className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setRemindersViewTab('alarms')}
                    className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors"
                    style={{
                      backgroundColor:
                        remindersViewTab === 'alarms' ? 'var(--accent-primary)' : 'transparent',
                      color:
                        remindersViewTab === 'alarms'
                          ? 'var(--accent-contrast)'
                          : 'var(--text-secondary)',
                    }}
                  >
                    <AlarmClock className="w-4 h-4" />
                    <span>
                      {language === 'ar'
                        ? 'المنبه الإسلامي'
                        : language === 'fr'
                          ? 'Réveil Islamique'
                          : 'Islamic Alarm Clock'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRemindersViewTab('periodic')}
                    className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors"
                    style={{
                      backgroundColor:
                        remindersViewTab === 'periodic' ? 'var(--accent-primary)' : 'transparent',
                      color:
                        remindersViewTab === 'periodic'
                          ? 'var(--accent-contrast)'
                          : 'var(--text-secondary)',
                    }}
                  >
                    <Bell className="w-4 h-4" />
                    <span>
                      {language === 'ar'
                        ? 'التذكيرات الدورية والأوراد'
                        : language === 'fr'
                          ? 'Rappels Périodiques'
                          : 'Periodic Reminders'}
                    </span>
                  </button>
                </div>

                {remindersViewTab === 'alarms' ? (
                  <AlarmView
                    language={language}
                    alarms={alarms}
                    livePrayerTimings={livePrayerTimings}
                    onAddAlarm={handleAddAlarm}
                    onToggleAlarm={handleToggleAlarm}
                    onUpdateAlarmTime={handleUpdateAlarmTime}
                    onDeleteAlarm={handleDeleteAlarm}
                    onSyncPrayerAlarms={handleSyncPrayerAlarms}
                    onTestAlarmRing={handleTestAlarmRing}
                  />
                ) : (
                  <RemindersView
                    language={language}
                    settings={reminderSettings}
                    effectiveDuhaTime={effectiveDuhaTime}
                    sunriseTime={livePrayerTimings?.Sunrise}
                    maghribTime={livePrayerTimings?.Maghrib}
                    quranPagesToday={quranPagesToday}
                    quranGoalPages={quranGoalPages}
                    notificationPermission={notificationPermission}
                    onUpdateSettings={(patch) =>
                      setReminderSettings((prev) => ({ ...prev, ...patch }))
                    }
                    onChangeQuranGoal={(pages) => setQuranGoalPages(pages)}
                    onRequestBrowserPermission={handleRequestBrowserPermission}
                    onTriggerTestReminder={() => dispatchGentleReminder()}
                    onTriggerQuranWirdTest={triggerQuranWirdNotification}
                    onTriggerSunriseBirdsTest={() =>
                      dispatchGentleReminder(
                        {
                          text: UI_TEXT[language].reminders.sunriseBirdsToastBody,
                          source: UI_TEXT[language].reminders.sunriseBirdsToastSource,
                        },
                        'birds'
                      )
                    }
                    onTriggerFridayTest={() =>
                      dispatchGentleReminder({
                        text: UI_TEXT[language].reminders.fridayToastBody,
                        source: UI_TEXT[language].reminders.fridayToastSource,
                      })
                    }
                    onTriggerFridayHourTest={triggerFridayHourNotification}
                    onTriggerSleepTest={() => triggerPeriodReminder('sleep')}
                    onTriggerMorningTest={() => triggerPeriodReminder('morning')}
                    onTriggerEveningTest={() => triggerPeriodReminder('evening')}
                    onTriggerAyahSituation={(item) =>
                      dispatchGentleReminder({
                        text: `«${item.ayah}»`,
                        source: `${item.title} · ${item.ref}`,
                      })
                    }
                  />
                )}
              </div>
            )}

            {adhkarSubTab === 'agenda' && <IslamicAgendaView language={language} />}

            {adhkarSubTab === 'zakat' && (
              <ZakatCalculatorView language={language} onAddToBasket={addBasketItem} />
            )}

            {adhkarSubTab === 'mirath' && (
              <InheritanceCalculatorView language={language} />
            )}

            {adhkarSubTab === 'goodwill' && (
              <SallatAlKhayrView
                language={language}
                initialProgram={selectedSallatProgram}
                onOpenQuran={() => setActiveTab('quran')}
                onOpenLibrary={(sub) => openLibrarySection(sub)}
                onOpenAdhkar={() => setAdhkarSubTab('adhkar')}
                onOpenCharityOrphans={() => setAdhkarSubTab('charity')}
              />
            )}

            {adhkarSubTab === 'charity' && (
              <CharityOrphansView
                language={language}
                todayKey={todayKey}
                basket={charityBasket}
                onAddToBasket={addBasketItem}
                onUpdateBasketQty={updateBasketQty}
                onRemoveFromBasket={removeBasketItem}
                onClearBasket={clearBasket}
              />
            )}
          </>
        )}

        {/* TAB 2: Holy Quran (Warsh & Hafs + Clickable Ayah Tafsir & FR/EN Translations) */}
        {activeTab === 'quran' && (
          <QuranView
            language={language}
            fontScale={fontScale}
            nightReading={quranNightReading}
            quranPagesToday={quranPagesToday}
            quranGoalPages={quranGoalPages}
            mushafFontFamily={mushafFontFamily}
            onChangeMushafFontFamily={setMushafFontFamily}
            onOpenUpbringing={() => openCornerSection('upbringing')}
            onOpenAdhkar={() => {
              setActiveTab('adhkar');
              setAdhkarSubTab('home');
            }}
            onOpenTasbeeh={() => setActiveTab('tasbeeh')}
            onLogPageToWird={() => {
              setQuranPagesToday((prev) => prev + 1);
              awardEngagementCoins(4, 'quran_page');
              if (effectiveMemberUser) {
                void syncEarnedCoinsToFirestore(effectiveMemberUser, 4, 'quran_page').catch(() => undefined);
              }
            }}
            onGoHome={() => {
              setActiveTab('adhkar');
              setAdhkarSubTab('home');
            }}
          />
        )}

        {/* TAB 3: Prayers (Live Times + GPS + Traveler Mode), Adhan Screen + 100 Muezzins + Wallpapers, & Daily Wird */}
        {activeTab === 'prayers' && (
          <>
            <div
              className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {(
                [
                  { id: 'times', label: t.subNav.prayerTimes, icon: <Clock className="w-4 h-4" /> },
                  { id: 'adhan', label: t.subNav.adhanScreen, icon: <Radio className="w-4 h-4" /> },
                  { id: 'worship', label: t.subNav.worshipWird, icon: <Compass className="w-4 h-4" /> },
                ] as { id: PrayersSubTab; label: string; icon: React.ReactNode }[]
              ).map((sub) => {
                const active = prayersSubTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setPrayersSubTab(sub.id)}
                    className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
                      color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    }}
                  >
                    {sub.icon}
                    <span>{sub.label}</span>
                  </button>
                );
              })}
            </div>

            {prayersSubTab === 'times' && (
              <PrayerTimesView
                language={language}
                travelerMode={travelerMode}
                onToggleTravelerMode={() => setTravelerMode((v) => !v)}
                prayerNotifPrefs={prayerNotifPrefs}
                onTogglePrayerNotif={(prayer) =>
                  setPrayerNotifPrefs((prev) => ({ ...prev, [prayer]: !prev[prayer] }))
                }
                selectedCityId={selectedCityId}
                customCoords={customCoords}
                onSelectCityPreset={(cityId) => {
                  setSelectedCityId(cityId);
                  setCustomCoords(null);
                }}
                onSetCustomCoords={(coords) => setCustomCoords(coords)}
                onSyncPrayerTimings={setLivePrayerTimings}
                weather={liveWeather}
                weatherLoading={weatherLoading}
                onRefreshWeather={() => void refreshLiveWeather()}
                onTestFridayHour={triggerFridayHourNotification}
                prioritizeQibla={qiblaFocus}
                onOpenAdhanPanel={(panel) => {
                  setAdhanPanelRequest((prev) => ({ panel, nonce: prev.nonce + 1 }));
                  setPrayersSubTab('adhan');
                }}
              />
            )}

            {prayersSubTab === 'adhan' && (
              <AdhanScreenView
                language={language}
                livePrayerTimings={livePrayerTimings}
                prayerNotifPrefs={prayerNotifPrefs}
                cityLabel={activeWilayaLabel}
                bgAdhanEnabled={bgAdhanEnabled}
                onToggleBgAdhan={() => setBgAdhanEnabled((v) => !v)}
                initialPanel={adhanPanelRequest.panel}
                panelNonce={adhanPanelRequest.nonce}
                onTestBgAdhanOverlay={() => {
                  const sampleTime = livePrayerTimings?.Dhuhr || '12:35';
                  triggerBgAdhanOverlay('Dhuhr', sampleTime);
                }}
              />
            )}

            {prayersSubTab === 'worship' && (
              <WorshipView
                language={language}
                isFriday={tebessaDates.isFriday}
                pagesToday={quranPagesToday}
                dailyGoalPages={quranGoalPages}
                completedNawafilIds={completedNawafilIds}
                onAddPages={(delta) => {
                  setQuranPagesToday((prev) => prev + delta);
                  if (delta > 0) {
                    const reward = Math.min(40, delta * 4);
                    awardEngagementCoins(reward, 'quran_wird');
                    if (effectiveMemberUser) {
                      void syncEarnedCoinsToFirestore(effectiveMemberUser, reward, 'quran_wird').catch(() => undefined);
                    }
                  }
                }}
                onResetPages={() => setQuranPagesToday(0)}
                onChangeDailyGoal={(pages) => setQuranGoalPages(pages)}
                onToggleNawafil={handleToggleNawafil}
              />
            )}
          </>
        )}

        {/* TAB 4: Knowledge Library (Strictly 12 Reading Sections) */}
        {activeTab === 'library' && (
          <KnowledgeLibraryView
            key={librarySubTab}
            language={language}
            accessRole={accessRole}
            initialSubTab={librarySubTab}
            onOpenVideoReader={(url, title) => {
              setVideoReaderInit({ url, title });
              openToolSection('video_reader');
            }}
          />
        )}

        {/* TAB 5: Dual Tasbeeh & Community Dhikr Race (التسابق في الخير) */}
        {activeTab === 'tasbeeh' && (
          <>
            <div
              className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {(
                [
                  { id: 'misbaha', label: t.subNav.tasbeehCounter, icon: <Disc className="w-4 h-4" /> },
                  { id: 'race', label: t.subNav.dhikrRace, icon: <Trophy className="w-4 h-4" /> },
                ] as { id: TasbeehSubTab; label: string; icon: React.ReactNode }[]
              ).map((sub) => {
                const active = tasbeehSubTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setTasbeehSubTab(sub.id)}
                    className="min-h-[40px] px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
                      color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    }}
                  >
                    {sub.icon}
                    <span>{sub.label}</span>
                  </button>
                );
              })}
            </div>

            {tasbeehSubTab === 'misbaha' ? (
              <TasbeehView
                language={language}
                mode={tasbeehMode}
                electronicThemeId={electronicThemeId}
                beadThemeId={beadThemeId}
                count={tasbeehCount}
                target={tasbeehTarget}
                selectedPresetId={tasbeehPresetId}
                customPhrase={customTasbeehPhrase}
                totalLifetime={tasbeehLifetime}
                vibrationEnabled={reminderSettings.vibrationEnabled !== false}
                isDeveloper={hasDeveloperPortalAccess(accessRole)}
                onChangeMode={setTasbeehMode}
                onSelectElectronicTheme={setElectronicThemeId}
                onSelectBeadTheme={setBeadThemeId}
                onTap={handleTasbeehTap}
                onDecrement={handleTasbeehDecrement}
                onToggleVibration={() =>
                  setReminderSettings((prev) => ({
                    ...prev,
                    vibrationEnabled: !(prev.vibrationEnabled ?? true),
                  }))
                }
                onResetCurrent={() => setTasbeehCount(0)}
                onSelectPreset={(presetId, defaultTarget) => {
                  setTasbeehPresetId(presetId);
                  setTasbeehTarget(defaultTarget);
                  setTasbeehCount(0);
                }}
                onChangeTarget={(nextTarget) => setTasbeehTarget(nextTarget)}
                onChangeCustomPhrase={setCustomTasbeehPhrase}
              />
            ) : (
              <LeaderboardView
                language={language}
                localTasbeehLifetime={tasbeehLifetime}
                onAddLocalDhikr={(delta) => setTasbeehLifetime((prev) => prev + delta)}
              />
            )}
          </>
        )}

        {/* TAB 6: Dedicated Corners (Strictly 9 Independent Corners) */}
        {activeTab === 'corner' && (
          <CornersView
            key={cornerSubTab}
            language={language}
            accessRole={accessRole}
            initialCorner={cornerSubTab}
            onSelectCorner={setCornerSubTab}
            onOpenLibrarySection={openLibrarySection}
          />
        )}

        {/* TAB 7: Standalone Interactive Apps & Tools */}
        {activeTab === 'tool' &&
          (sectionToggles.disabledIds.includes(activeToolId) ? (
            <section
              className="rounded-3xl p-8 text-center space-y-4"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <h2 className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar'
                  ? 'هذا القسم متوقف مؤقتاً للصيانة من إدارة المنصة'
                  : 'This section is temporarily paused for maintenance'}
              </h2>
              <button
                type="button"
                onClick={handleGoBack}
                className="min-h-[42px] px-5 py-2 rounded-xl text-xs font-extrabold"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
              >
                {language === 'ar' ? 'العودة' : 'Go Back'}
              </button>
            </section>
          ) : (
            <>
            {activeToolId === 'tv_live' && (
              <MediaLiveChannelsView
                key="tool-tv-live"
                language={language}
                initialTab="tv"
                lockMode
                isDeveloper={hasDeveloperPortalAccess(accessRole)}
                livePlatformMeetingUrl={platformConfig?.streamUrl}
                livePlatformMeetingTitle={platformConfig?.meetingTitle}
                isDeveloperMeetingLive={platformConfig?.isLive}
                onOpenDeveloperSpace={
                  hasDeveloperPortalAccess(accessRole)
                    ? () => openToolSection('developer_space')
                    : undefined
                }
              />
            )}
            {activeToolId === 'radio_live' && (
              <MediaLiveChannelsView
                key="tool-radio-live"
                language={language}
                initialTab="radio"
                lockMode
                isDeveloper={hasDeveloperPortalAccess(accessRole)}
                livePlatformMeetingUrl={platformConfig?.streamUrl}
                livePlatformMeetingTitle={platformConfig?.meetingTitle}
                isDeveloperMeetingLive={platformConfig?.isLive}
                onOpenDeveloperSpace={
                  hasDeveloperPortalAccess(accessRole)
                    ? () => openToolSection('developer_space')
                    : undefined
                }
              />
            )}
            {activeToolId === 'anasheed' && <AnasheedView language={language} />}
            {activeToolId === 'news' && (
              <NewsAndPapersView
                language={language}
                defaultAuthor={effectiveMemberUser?.displayName || undefined}
              />
            )}
            {activeToolId === 'currency' && <CurrencyConverterView language={language} />}
            {activeToolId === 'herbal' && <HerbalMedicineView language={language} />}
            {activeToolId === 'prophetic_medicine' && <PropheticMedicineView language={language} />}
            {activeToolId === 'games' && (
              <GamesArcadeView
                language={language}
                playerDisplayName={effectiveMemberUser?.displayName ?? undefined}
                initialRoomCode={initialGameLink.roomCode}
                initialGameType={initialGameLink.gameType}
              />
            )}
            {activeToolId === 'competitions' && (
              <CompetitionsView
                language={language}
                firebaseUser={effectiveMemberUser}
                onRequestSignIn={() => setAuthModalOpen(true)}
              />
            )}
            {activeToolId === 'hijri_converter' && <HijriConverterView language={language} />}
            {activeToolId === 'notes' && (
              <NotesAppView language={language} defaultFontFamily={arabicFont} />
            )}
            {activeToolId === 'jobs' && (
              <JobsPortalView
                language={language}
                firebaseUser={effectiveMemberUser}
                accessRole={accessRole}
                onOpenAuth={() => setAuthModalOpen(true)}
              />
            )}
            {activeToolId === 'live_room' && (
              <LiveSeatRoomView
                language={language}
                currentUser={effectiveMemberUser}
                accessRole={accessRole}
                userWilaya={activeWilayaLabel}
                dhikrScore={tasbeehLifetime}
                onOpenDeveloperSpace={
                  hasDeveloperPortalAccess(accessRole)
                    ? () => openToolSection('developer_space')
                    : undefined
                }
                onOpenPodcastStudio={() => openToolSection('podcast_studio')}
                onOpenAuth={() => setAuthModalOpen(true)}
              />
            )}
            {activeToolId === 'developer_space' && (
              <DeveloperPlatformView
                language={language}
                user={effectiveMemberUser}
                accessRole={accessRole}
                onOpenAuth={() => setAuthModalOpen(true)}
                onOpenLiveRoom={() => openToolSection('live_room')}
              />
            )}
            {activeToolId === 'offline_maps' && (() => {
              const p = PRAYER_CITY_PRESETS.find((c) => c.id === selectedCityId) ?? PRAYER_CITY_PRESETS[0];
              return (
                <OfflineMapsView
                  language={language}
                  initialLat={customCoords ? customCoords.lat : p.lat}
                  initialLng={customCoords ? customCoords.lng : p.lng}
                  activeCityLabel={activeWilayaLabel}
                />
              );
            })()}
            {activeToolId === 'altimeter' && (() => {
              const p = PRAYER_CITY_PRESETS.find((c) => c.id === selectedCityId) ?? PRAYER_CITY_PRESETS[0];
              return (
                <AltimeterView
                  language={language}
                  initialLat={customCoords ? customCoords.lat : p.lat}
                  initialLng={customCoords ? customCoords.lng : p.lng}
                  activeCityLabel={activeWilayaLabel}
                />
              );
            })()}
            {activeToolId === 'sports' && <SportsMotivationView language={language} />}
            {activeToolId === 'air_sea_tracker' && (() => {
              const p = PRAYER_CITY_PRESETS.find((c) => c.id === selectedCityId) ?? PRAYER_CITY_PRESETS[0];
              return (
                <AirSeaTrackerView
                  language={language}
                  initialLat={customCoords ? customCoords.lat : p.lat}
                  initialLng={customCoords ? customCoords.lng : p.lng}
                />
              );
            })()}
            {activeToolId === 'quran_reciters' && <QuranRecitersAppView language={language} />}
            {activeToolId === 'thinkers' && <ThinkersView language={language} />}
            {activeToolId === 'weather_radar' && (() => {
              const p = PRAYER_CITY_PRESETS.find((c) => c.id === selectedCityId) ?? PRAYER_CITY_PRESETS[0];
              return (
                <WeatherRadarView
                  language={language}
                  initialLat={customCoords ? customCoords.lat : p.lat}
                  initialLng={customCoords ? customCoords.lng : p.lng}
                  cityLabel={activeWilayaLabel}
                  weather={liveWeather}
                  onBack={handleGoBack}
                />
              );
            })()}
            {activeToolId === 'hajj_umrah' && <HajjUmrahGuideView language={language} />}
            {activeToolId === 'audio_studio' && <AudioRecorderStudioView language={language} />}
            {activeToolId === 'sky_map' && (() => {
              const p = PRAYER_CITY_PRESETS.find((c) => c.id === selectedCityId) ?? PRAYER_CITY_PRESETS[0];
              return (
                <SkyMapView
                  language={language}
                  lat={customCoords ? customCoords.lat : p.lat}
                  lng={customCoords ? customCoords.lng : p.lng}
                  cityLabel={activeWilayaLabel}
                />
              );
            })()}
            {activeToolId === 'plant_scanner' && <PlantScannerView language={language} />}
            {activeToolId === 'podcast_studio' && (
              <PodcastStudioView
                language={language}
                onOpenLiveRoom={() => openToolSection('live_room')}
              />
            )}
            {activeToolId === 'pro_encyclopedia' && (
              <div className="space-y-5">
                <LiveEncyclopediaArticlesPanel
                  defaultTopic="علم النفس المعرفي"
                  heading="موسوعة العلوم وعلم النفس الحية (أكثر من مليون مقال)"
                />
                <ProEncyclopediaView language={language} />
              </div>
            )}
            {activeToolId === 'calligraphy_studio' && <CalligraphyStudioView language={language} />}
            {activeToolId === 'fasting_tracker' && <FastingTrackerView language={language} />}
            {activeToolId === 'study_focus' && <StudyFocusView language={language} />}
            {activeToolId === 'dream_interpretation' && <DreamInterpretationView language={language} />}
            {activeToolId === 'arabic_dictionary' && (
              <ArabicDictionaryView
                language={language}
                initialQuery={
                  initialGameLink.toolId === 'arabic_dictionary' ? initialGameLink.query : ''
                }
              />
            )}
            {activeToolId === 'habit_builder' && <HabitBuilderView language={language} />}
            {activeToolId === 'science_unit_converter' && <ScienceUnitConverterView language={language} />}
            {activeToolId === 'be_a_poet' && (
              <BeAPoetStudio
                language={language}
                initialQuery={
                  initialGameLink.toolId === 'be_a_poet' || initialGameLink.toolId === 'arabic_poetry'
                    ? initialGameLink.query
                    : undefined
                }
              />
            )}
            {activeToolId === 'arabic_poetry' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'diwan' as const, label: language === 'ar' ? 'الموسوعة الشعرية ودواوين العرب' : 'Poetry Anthology' },
                    { id: 'writings' as const, label: language === 'ar' ? 'مشاركة الكتابات والقصائد' : 'Community Writings' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPoetryHubTab(tab.id)}
                      className="min-h-[42px] px-2.5 py-2 rounded-2xl text-xs sm:text-sm font-bold border transition-all"
                      style={{
                        backgroundColor: (poetryHubTab === 'poet' ? 'diwan' : poetryHubTab) === tab.id ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: (poetryHubTab === 'poet' ? 'diwan' : poetryHubTab) === tab.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        borderColor: (poetryHubTab === 'poet' ? 'diwan' : poetryHubTab) === tab.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      }}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                {poetryHubTab === 'writings' ? (
                  <CommunityWritingsView
                    language={language}
                    defaultAuthor={effectiveMemberUser?.displayName || undefined}
                  />
                ) : (
                  <div className="space-y-5">
                    <LiveEncyclopediaArticlesPanel
                      defaultTopic="الأدب العربي والشعر"
                      heading="البحث الحي في آلاف المقالات الأدبية والعلمية والتاريخية"
                      quickTopics={['الأدب العربي', 'البلاغة العربية', 'تاريخ الأندلس', 'النقد الأدبي', 'الشعر الجاهلي', 'الشعر العباسي', 'علم العروض', 'الفكر الإسلامي']}
                    />
                    <ArabicLiteratureView language={language} />
                  </div>
                )}
              </div>
            )}
            {activeToolId === 'public_services' && <PublicServicesHubView language={language} />}
            {activeToolId === 'khatma_planner' && <KhatmaPlannerView language={language} />}
            {activeToolId === 'fiqh_encyclopedia' && <FiqhEncyclopediaView language={language} />}
            {activeToolId === 'first_aid_guide' && <FirstAidGuideView language={language} />}
            {activeToolId === 'ramadan' && <RamadanCornerView language={language} />}
            {activeToolId === 'algeria_salary' && <AlgerianSalaryCalculatorView language={language} />}
            {activeToolId === 'scientific_calculator' && <AdvancedCalculatorView language={language} />}
            {activeToolId === 'smart_utilities' && <SmartUtilitiesView language={language} />}
            {activeToolId === 'earthquakes' && <EarthquakeTrackerView />}
            {activeToolId === 'video_compressor' && <VideoCompressorView />}
            {activeToolId === 'shaarawi_lessons' && (
              <div className="space-y-5">
                <Scholars100DirectoryPanel />
                <FatwasAndBookletsView language={language} mode="booklets" initialScholar="al_shaarawi" />
              </div>
            )}
            {activeToolId === 'religious_series' && <ReligiousSeriesView language={language} />}
            {activeToolId === 'documentaries' && (
              <div className="space-y-5">
                <YoutubeDocumentaryMegaHub />
                <DocumentaryFilmsView language={language} />
              </div>
            )}
            {activeToolId === 'language_academy' && <LanguageAcademyView language={language} />}
            {activeToolId === 'algeria_education' && (
              <div className="space-y-5">
                <AlgeriaEducationMegaHub />
                <AlgeriaEducationView
                  language={language}
                  firebaseUser={firebaseMember}
                  accessRole={accessRole}
                  onOpenAuth={() => setAuthModalOpen(true)}
                />
              </div>
            )}
            {activeToolId === 'office_suite' && <OfficeSuiteView language={language} />}
            {activeToolId === 'editor_corner' && (
              <EditorCornerView
                language={language}
                user={firebaseMember}
                accessRole={accessRole}
                onOpenAuth={() => setAuthModalOpen(true)}
              />
            )}
            {activeToolId === 'video_reader' && (
              <VideoReaderView
                language={language}
                initialUrl={videoReaderInit.url}
                initialTitle={videoReaderInit.title}
              />
            )}
            {activeToolId === 'file_converters' && (
              <FileConvertersSuiteView language={language} />
            )}
            {activeToolId === 'app_updates' && (
              <AppUpdatesView
                language={language}
                effectiveUpdate={effectiveAppUpdate}
                installedReleaseToken={installedAppVersion}
                onMarkUpdated={(tok) => setInstalledAppVersion(tok)}
                accessRole={accessRole}
                onOpenDeveloperSpace={
                  hasDeveloperPortalAccess(accessRole)
                    ? () => openToolSection('developer_space')
                    : undefined
                }
              />
            )}
            </>
          ))}
          </ErrorBoundary>

          {(() => {
            const currentSectionId = resolveActiveAppSectionId({
              activeTab,
              adhkarSubTab,
              librarySubTab,
              cornerSubTab,
              prayersSubTab,
              tasbeehSubTab,
              activeToolId,
            });
            if (
              currentSectionId === 'developer_space' ||
              currentSectionId === 'editor_corner' ||
              currentSectionId === 'algeria_education' ||
              currentSectionId === 'app_updates'
            ) {
              return null;
            }
            return (
              <SectionDeveloperExtras
                sectionId={currentSectionId}
                language={language}
                firebaseUser={effectiveMemberUser}
                accessRole={accessRole}
              />
            );
          })()}
        </div>
      </main>

      {/* Ornate Decorated Gift & Dedication Plaque (Hidden inside Mushaf and immersive full-screen tools so content is never obstructed) */}
      {activeTab !== 'quran' &&
        !(
          activeTab === 'tool' &&
          (activeToolId === 'sky_map' ||
            activeToolId === 'earthquakes' ||
            activeToolId === 'video_compressor' ||
            activeToolId === 'tv_live')
        ) &&
        (() => {
        const plaqueWidthClass =
          dedicationConfig.cardWidth === 'compact'
            ? 'max-w-2xl'
            : dedicationConfig.cardWidth === 'wide'
            ? 'max-w-6xl'
            : dedicationConfig.cardWidth === 'full'
            ? 'max-w-none'
            : containerMaxWidth;
        const userEdited = Boolean(dedicationStyle.userCustomizedAt);
        const plaqueScale = (userEdited ? dedicationStyle.fontScale : dedicationConfig.fontScale || dedicationStyle.fontScale) || 'md';
        const plaqueFont = ((userEdited ? dedicationStyle.fontFamily : dedicationConfig.fontFamily || dedicationStyle.fontFamily) || 'amiri') as ArabicFontFamily;
        const ornament = dedicationStyle.frameOrnament || 'andalusi_gold';
        const ornamentMeta = GIFT_FRAME_ORNAMENT_OPTIONS.find((o) => o.id === ornament);
        const resolvedBackdropId =
          dedicationStyle.backdropStyle && dedicationStyle.backdropStyle !== 'auto'
            ? dedicationStyle.backdropStyle
            : ornamentMeta?.suggestedBackdrop || 'auto';
        const backdropPreset = DEDICATION_BACKDROP_PRESETS.find((b) => b.id === resolvedBackdropId);
        const plaqueAccent =
          (userEdited && dedicationStyle.accentColorHex) ||
          dedicationStyle.accentColorHex ||
          dedicationConfig.accentColor ||
          backdropPreset?.defaultAccent ||
          ornamentMeta?.accentHex ||
          '#D97706';
        const frame = dedicationConfig.frameStyle || 'gold_royal';
        const borderThick = dedicationStyle.borderThickness || 'ornate';
        const borderWidthCss = borderThick === 'thin' ? '1.5px' : borderThick === 'medium' ? '2.5px' : '4px';
        const showCorners = dedicationStyle.showCornerArabesques !== false && ornament !== 'minimal_elegance';
        const showShimmer = dedicationStyle.showShimmerGlow !== false;

        const customBgHex = dedicationStyle.customBgColorHex?.trim() || '';
        const isHexDark = (hex: string): boolean => {
          const clean = hex.replace('#', '');
          if (clean.length !== 6) return false;
          const r = parseInt(clean.slice(0, 2), 16);
          const g = parseInt(clean.slice(2, 4), 16);
          const b = parseInt(clean.slice(4, 6), 16);
          return (r * 299 + g * 587 + b * 114) / 1000 < 135;
        };

        const isDarkOrnate = customBgHex
          ? isHexDark(customBgHex)
          : Boolean(backdropPreset && backdropPreset.id !== 'auto' ? backdropPreset.isDark : (
              frame === 'kaaba_kiswah' ||
              frame === 'crescent_starlight' ||
              ornament === 'kaaba_gold_border' ||
              ornament === 'kaaba_kiswah' ||
              ornament === 'starlight_velvet' ||
              ornament === 'ottoman_crescent' ||
              ornament === 'velvet_bronze'
            ));

        const frameBg = customBgHex
          ? `linear-gradient(135deg, ${customBgHex} 0%, color-mix(in srgb, ${customBgHex} 80%, ${plaqueAccent} 20%) 100%)`
          : backdropPreset && backdropPreset.id !== 'auto'
            ? backdropPreset.bgCss
            : frame === 'emerald_andalusi'
              ? `linear-gradient(135deg, color-mix(in srgb, var(--bg-surface) 88%, #059669 14%), color-mix(in srgb, var(--bg-surface-alt) 88%, ${plaqueAccent} 12%))`
              : frame === 'sapphire_glass'
                ? `linear-gradient(135deg, color-mix(in srgb, var(--bg-surface) 86%, #0284C7 16%), color-mix(in srgb, var(--bg-surface-alt) 86%, ${plaqueAccent} 12%))`
                : frame === 'classic_minimal' || ornament === 'minimal_elegance'
                  ? 'var(--bg-surface)'
                  : frame === 'ottoman_marble'
                    ? 'linear-gradient(135deg, color-mix(in srgb, var(--bg-surface) 94%, #94A3B8 12%), color-mix(in srgb, var(--bg-surface-alt) 90%, #CBD5E1 14%))'
                    : frame === 'moroccan_zellij'
                      ? 'repeating-linear-gradient(45deg, rgba(14,116,144,0.08) 0 14px, rgba(217,119,6,0.06) 14px 28px), var(--bg-surface)'
                      : frame === 'parchment_calligraphy'
                        ? 'linear-gradient(135deg, #FEF6E4 0%, #F5E6C4 100%)'
                        : frame === 'alhambra_palace'
                          ? `linear-gradient(135deg, color-mix(in srgb, var(--bg-surface) 88%, #B45309 14%), color-mix(in srgb, var(--bg-surface-alt) 90%, #BE123C 10%))`
                          : `linear-gradient(135deg, color-mix(in srgb, var(--bg-surface) 92%, ${plaqueAccent} 10%), color-mix(in srgb, var(--bg-surface-alt) 90%, var(--accent-primary) 10%))`;

        const isCustomBody =
          Boolean(dedicationConfig.body?.trim()) &&
          dedicationConfig.body.trim() !== DEFAULT_DEDICATION_CONFIG.body.trim();
        const customTextHex = dedicationStyle.customTextColorHex?.trim() || '';
        const plaquePrimaryText = customTextHex
          ? customTextHex
          : backdropPreset?.defaultTextColor
            ? backdropPreset.defaultTextColor
            : isDarkOrnate
              ? '#F8FAFC'
              : frame === 'parchment_calligraphy'
                ? '#291D0E'
                : 'var(--text-primary)';
        const plaqueSubText = customTextHex
          ? `color-mix(in srgb, ${customTextHex} 80%, ${plaqueAccent} 20%)`
          : isDarkOrnate
            ? '#FDE047'
            : plaqueAccent;
        const effectiveBadgeText = (dedicationStyle.customBadgeText?.trim() || dedicationConfig.badgeText?.trim() || '');
        const cornerGlyph = ornamentMeta?.cornerGlyph || '❖';

        return (
          <footer className={`${plaqueWidthClass} w-full mx-auto px-4 sm:px-6 pt-3 pb-6`}>
            <div
              className="relative rounded-[28px] px-5 sm:px-7 py-5 sm:py-6 text-center overflow-hidden transition-all"
              style={{
                background: frameBg,
                border: `${borderWidthCss} ${borderThick === 'ornate' ? 'double' : 'solid'} ${
                  plaqueAccent
                }`,
                boxShadow: showShimmer
                  ? isDarkOrnate
                    ? `0 18px 44px color-mix(in srgb, ${plaqueAccent} 32%, transparent), inset 0 0 0 2px rgba(253, 224, 71, 0.35), inset 0 1px 0 rgba(255,255,255,0.22)`
                    : `0 16px 38px color-mix(in srgb, ${plaqueAccent} 24%, transparent), inset 0 0 0 2px color-mix(in srgb, ${plaqueAccent} 22%, transparent), inset 0 2px 0 rgba(255,255,255,0.55)`
                  : '0 6px 20px rgba(0, 0, 0, 0.08)',
              }}
            >
              {/* Inner filigree ring when ornate border is selected */}
              {borderThick === 'ornate' && ornament !== 'minimal_elegance' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 rounded-[20px] border border-dashed opacity-50"
                  style={{ borderColor: plaqueAccent }}
                />
              )}

              {/* Subtle 4K Shimmer Glow */}
              {showShimmer && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-64 h-24 rounded-full blur-2xl opacity-35 animate-pulse"
                  style={{ background: isDarkOrnate ? '#FDE047' : plaqueAccent }}
                />
              )}

              {showCorners && (
                <>
                  <span aria-hidden="true" className="pointer-events-none absolute top-3 right-4 text-base font-bold opacity-90" style={{ color: isDarkOrnate ? '#FDE047' : plaqueAccent }}>{cornerGlyph}</span>
                  <span aria-hidden="true" className="pointer-events-none absolute top-3 left-4 text-base font-bold opacity-90" style={{ color: isDarkOrnate ? '#FDE047' : plaqueAccent }}>{cornerGlyph}</span>
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-4 text-base font-bold opacity-90" style={{ color: isDarkOrnate ? '#FDE047' : plaqueAccent }}>{cornerGlyph}</span>
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-4 text-base font-bold opacity-90" style={{ color: isDarkOrnate ? '#FDE047' : plaqueAccent }}>{cornerGlyph}</span>
                </>
              )}

              {effectiveBadgeText && (
                <div
                  className="relative z-10 inline-block px-3.5 py-0.5 rounded-full text-[11px] font-extrabold mb-1.5 border"
                  style={{
                    backgroundColor: isDarkOrnate
                      ? 'rgba(250, 204, 21, 0.16)'
                      : `color-mix(in srgb, ${plaqueAccent} 14%, transparent)`,
                    borderColor: isDarkOrnate ? 'rgba(253, 224, 71, 0.45)' : `color-mix(in srgb, ${plaqueAccent} 35%, transparent)`,
                    color: isDarkOrnate ? '#FDE047' : plaqueAccent,
                  }}
                >
                  {effectiveBadgeText}
                </div>
              )}

              <div
                className="relative z-10 flex items-center justify-center gap-2 mb-1.5 text-xs font-extrabold tracking-wide"
                style={{ color: isDarkOrnate ? '#FDE047' : plaqueAccent }}
              >
                <span>✦</span>
                <span>{dedicationConfig.headline || 'صدقة جارية وإهداء مبارك'}</span>
                <span>✦</span>
              </div>

              {(dedicationStyle.senderName?.trim() || dedicationStyle.recipientName?.trim()) && (
                <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 mb-2 text-xs font-bold">
                  {dedicationStyle.senderName?.trim() && (
                    <span
                      className="px-2.5 py-0.5 rounded-xl"
                      style={{
                        backgroundColor: isDarkOrnate ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.65)',
                        color: plaquePrimaryText,
                      }}
                    >
                      من: {dedicationStyle.senderName.trim()}
                    </span>
                  )}
                  {dedicationStyle.recipientName?.trim() && (
                    <span
                      className="px-2.5 py-0.5 rounded-xl"
                      style={{
                        backgroundColor: isDarkOrnate ? 'rgba(250,204,21,0.18)' : 'var(--gold-soft)',
                        color: isDarkOrnate ? '#FDE047' : plaqueAccent,
                      }}
                    >
                      إلى: {dedicationStyle.recipientName.trim()}
                    </span>
                  )}
                </div>
              )}

              <p
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                className={`relative z-10 leading-relaxed whitespace-pre-line ${
                  plaqueScale === 'sm'
                    ? 'text-xs'
                    : plaqueScale === 'lg'
                      ? 'text-base sm:text-lg'
                      : plaqueScale === 'xl'
                        ? 'text-lg sm:text-xl'
                        : 'text-sm sm:text-base'
                }`}
                style={{
                  color: plaquePrimaryText,
                  fontFamily: getArabicFontCss(plaqueFont),
                }}
              >
                {isCustomBody ? (
                  dedicationConfig.body
                ) : language === 'ar' ? (
                  <>
                    <span className="font-bold" style={{ color: isDarkOrnate ? '#FDE047' : plaqueAccent }}>
                      إهداء ووقف خيري:
                    </span>{' '}
                    تصميم <span className="font-bold" style={{ color: plaqueSubText }}>خليل معلم</span> · صدقةً
                    جاريةً عن روحَي{' '}
                    <span className="whitespace-nowrap inline-block font-extrabold" style={{ color: isDarkOrnate ? '#FDE047' : plaqueAccent }}>
                      عبد الله وعبد الكريم
                    </span>{' '}
                    رحمهما الله،{' '}
                    <span className="font-bold" style={{ color: plaqueSubText }}>
                      وآل بيته الطاهرين، وعلى كل من أحببناه في الله وأحبنا فيه
                    </span>
                    ، وعن <span style={{ color: plaqueSubText }}>عائلة معلم بتبسة ذَكرهم وأنثاهم</span>.
                  </>
                ) : (
                  dedicationConfig.body || t.footer.dedicationMain
                )}
              </p>

              {(dedicationConfig.subline?.trim() || t.footer.dedicationDua) && (
                <p
                  dir={language === 'ar' ? 'rtl' : 'ltr'}
                  className="relative z-10 text-xs font-semibold mt-1.5"
                  style={{
                    color: plaqueSubText,
                    fontFamily: getArabicFontCss(plaqueFont),
                  }}
                >
                  {dedicationConfig.subline || t.footer.dedicationDua}
                </p>
              )}

              {hasDeveloperPortalAccess(accessRole) && (
              <div className="relative z-10 mt-3 flex justify-center">
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event(OPEN_DEDICATION_STUDIO_EVENT))}
                  className="min-h-[34px] px-3 py-1 rounded-xl text-[11px] font-extrabold inline-flex items-center gap-1.5 transition hover:opacity-95 cursor-pointer"
                  style={{
                    backgroundColor: isDarkOrnate ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.72)',
                    color: isDarkOrnate ? '#FDE047' : plaqueAccent,
                    border: `1px solid color-mix(in srgb, ${plaqueAccent} 40%, transparent)`,
                  }}
                >
                  <Palette className="w-3.5 h-3.5" />
                  <span>
                    {language === 'ar'
                      ? 'تخصيص لوحة الإهداء (خاص بالمطور)'
                      : 'Customize Dedication (Dev Only)'}
                  </span>
                </button>
              </div>
              )}
            </div>
          </footer>
        );
      })()}

      {/* Modern Floating Glass Notification Banner */}
      {activeToast && !activeBgAdhanAlert && reminderSettings.topNotificationsVisible !== false && (
        <div
          key={activeToast.text}
          role="status"
          aria-live="polite"
          className="fixed top-3 sm:top-4 left-3 right-3 md:left-6 md:right-auto md:max-w-[440px] z-[9995] rounded-2xl overflow-hidden animate-modern-toast-in"
          style={{
            background:
              'linear-gradient(155deg, color-mix(in srgb, var(--bg-surface) 95%, transparent), color-mix(in srgb, var(--bg-surface-alt) 90%, transparent))',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid color-mix(in srgb, var(--accent-gold) 55%, var(--border-subtle))',
            boxShadow:
              '0 20px 48px rgba(2, 8, 23, 0.28), inset 0 1px 0 rgba(255,255,255,0.45)',
          }}
        >
          <div className="h-[3px] w-full overflow-hidden" style={{ backgroundColor: 'color-mix(in srgb, var(--accent-primary) 16%, transparent)' }}>
            <div
              className="h-full w-full animate-modern-toast-progress"
              style={{ background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-gold))' }}
            />
          </div>
          <div className="p-3.5 sm:p-4">
            <div className="flex items-start justify-between gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  background: 'linear-gradient(145deg, var(--accent-primary), color-mix(in srgb, var(--accent-gold) 72%, var(--accent-primary)))',
                  color: '#FFFFFF',
                  boxShadow: '0 6px 16px color-mix(in srgb, var(--accent-primary) 32%, transparent)',
                }}
              >
                <BellRing className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="text-[11px] font-extrabold tracking-tight"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      {t.reminders.toastHeader}
                    </span>
                    <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>· {activeToast.source}</span>
                  </div>
                  {activeToast.categoryLabel && (
                    <span
                      className="text-[10px] font-bold"
                      style={{ color: 'var(--accent-gold)' }}
                    >
                      {activeToast.categoryLabel}
                    </span>
                  )}
                </div>
                <p
                  dir="rtl"
                  className="mt-1.5 font-arabic-serif text-sm sm:text-[15px] font-bold leading-relaxed text-right"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {activeToast.text}
                </p>
                {activeToast.subVerse && (
                  <div
                    dir="rtl"
                    className="mt-2 px-3 py-2 rounded-2xl text-xs leading-relaxed font-semibold text-right"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      color: 'var(--text-secondary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {activeToast.subVerse}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveToast(null)}
                aria-label={t.actions.close}
                className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center shrink-0 hover:bg-black/10 transition-colors cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-3 pt-2.5 border-t flex flex-wrap items-center justify-between gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => dispatchGentleReminder()}
                  className="min-h-[36px] px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-primary)',
                    border: '1px solid color-mix(in srgb, var(--accent-primary) 35%, transparent)',
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'تنبيه تالٍ ↻' : 'Next ↻'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const snapshot = activeToast;
                    setActiveToast(null);
                    window.setTimeout(() => {
                      setActiveToast(snapshot);
                      if (reminderSettings.soundEnabled) playReminderSound(reminderSettings.soundProfile);
                    }, 5 * 60 * 1000);
                  }}
                  className="min-h-[36px] px-3 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <Clock className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  <span>{language === 'ar' ? 'غفوة ٥ د' : 'Snooze 5m'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReminderSettings((prev) => ({ ...prev, topNotificationsVisible: false }));
                    setActiveToast(null);
                  }}
                  className="min-h-[36px] px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <BellOff className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'إخفاء العلوي' : 'Hide Top'}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {activeToast.actionCategory && (
                  <button
                    type="button"
                    onClick={() => {
                      const cat = activeToast.actionCategory!;
                      setActiveTab('adhkar');
                      setAdhkarSubTab('adhkar');
                      setSelectedCategory(cat);
                      setActiveToast(null);
                    }}
                    className="min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--gold-soft)',
                      color: 'var(--accent-gold)',
                      border: '1px solid var(--accent-gold)',
                    }}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? 'افتح الأذكار' : 'Open Adhkar'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (reminderSettings.soundEnabled) playTasbeehTap(true);
                    setTasbeehLifetime((prev) => prev + 1);
                    setActiveToast(null);
                  }}
                  className="min-h-[36px] px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-contrast)',
                  }}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{t.reminders.toastDone}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ultra-minimal Semi-Transparent Line Handle (no text label) when auto-hidden inside a tool */}
      {navAutoHideEnabled && activeTab === 'tool' && !navExpandedInTool && (
        <div
          role="button"
          tabIndex={0}
          aria-label={language === 'ar' ? 'إظهار القائمة السفلية' : 'Reveal navigation bar'}
          onClick={() => {
            setNavExpandedInTool(true);
            scheduleNavAutoFade();
          }}
          onPointerDown={() => {
            if (navLongPressTimerRef.current) window.clearTimeout(navLongPressTimerRef.current);
            navLongPressTimerRef.current = window.setTimeout(() => {
              setNavExpandedInTool(true);
              scheduleNavAutoFade();
              if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
                navigator.vibrate?.(12);
              }
            }, 220);
          }}
          onPointerUp={() => {
            if (navLongPressTimerRef.current) {
              window.clearTimeout(navLongPressTimerRef.current);
              navLongPressTimerRef.current = null;
            }
          }}
          onPointerCancel={() => {
            if (navLongPressTimerRef.current) {
              window.clearTimeout(navLongPressTimerRef.current);
              navLongPressTimerRef.current = null;
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setNavExpandedInTool(true);
              scheduleNavAutoFade();
            }
          }}
          className="md:hidden fixed bottom-0 left-1/2 -translate-x-1/2 z-40 h-7 w-28 flex items-end justify-center pb-2 cursor-pointer select-none touch-none"
        >
          <span
            aria-hidden="true"
            className="w-11 h-[3px] rounded-full transition-opacity duration-300 opacity-35 hover:opacity-75"
            style={{ backgroundColor: currentTheme.isDark ? '#ffffff' : '#334155' }}
          />
        </div>
      )}

      {/* Upgraded Architectural & Floating Mobile Bottom Dock Bar (7s hold unlocks smooth drag left/right + gradual auto-fade in tools) */}
      <nav
        aria-label="Mobile navigation"
        onPointerDown={(e) => {
          if (navAutoHideEnabled && activeTab === 'tool') {
            scheduleNavAutoFade();
          }
          if (navLongPressTimerRef.current) window.clearTimeout(navLongPressTimerRef.current);
          if (navHoldProgressRafRef.current) cancelAnimationFrame(navHoldProgressRafRef.current);
          const startX = e.clientX;
          const baseOffset = navOffsetX;
          const holdStart = performance.now();
          const HOLD_MS = 7000;
          const tick = (now: number) => {
            const pct = Math.min(100, ((now - holdStart) / HOLD_MS) * 100);
            setNavHoldPct(pct);
            if (pct < 100) {
              navHoldProgressRafRef.current = requestAnimationFrame(tick);
            }
          };
          navHoldProgressRafRef.current = requestAnimationFrame(tick);
          navLongPressTimerRef.current = window.setTimeout(() => {
            if (navHoldProgressRafRef.current) cancelAnimationFrame(navHoldProgressRafRef.current);
            setNavHoldPct(100);
            setNavDragging(true);
            navDragOriginRef.current = { startX, baseOffset };
            if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
              navigator.vibrate?.([18, 30, 18]);
            }
          }, HOLD_MS);
        }}
        onPointerMove={(e) => {
          if (!navDragging || !navDragOriginRef.current) return;
          const delta = e.clientX - navDragOriginRef.current.startX;
          const clamped = Math.max(-110, Math.min(110, navDragOriginRef.current.baseOffset + delta));
          setNavOffsetX(clamped);
        }}
        onPointerUp={() => {
          if (navLongPressTimerRef.current) {
            window.clearTimeout(navLongPressTimerRef.current);
            navLongPressTimerRef.current = null;
          }
          if (navHoldProgressRafRef.current) {
            cancelAnimationFrame(navHoldProgressRafRef.current);
            navHoldProgressRafRef.current = null;
          }
          setNavHoldPct(0);
          if (navDragging) {
            setNavDragging(false);
            navDragOriginRef.current = null;
            try {
              localStorage.setItem('zad_bottom_nav_offset_v1', String(Math.round(navOffsetX)));
            } catch {
              // ignore storage errors
            }
          }
          if (navAutoHideEnabled && activeTab === 'tool') {
            scheduleNavAutoFade();
          }
        }}
        onPointerCancel={() => {
          if (navLongPressTimerRef.current) {
            window.clearTimeout(navLongPressTimerRef.current);
            navLongPressTimerRef.current = null;
          }
          if (navHoldProgressRafRef.current) {
            cancelAnimationFrame(navHoldProgressRafRef.current);
            navHoldProgressRafRef.current = null;
          }
          setNavHoldPct(0);
          setNavDragging(false);
          navDragOriginRef.current = null;
        }}
        className={`md:hidden fixed z-40 grid items-center ${
          navDragging
            ? 'transition-none will-change-transform'
            : 'transition-[transform,opacity] duration-500 ease-out'
        } ${
          navAutoHideEnabled && activeTab === 'tool' && !navExpandedInTool
            ? 'translate-y-24 opacity-0 pointer-events-none'
            : 'translate-y-0 opacity-100'
        } ${
          bottomNavStyle === 'floating_glass_dock'
            ? 'bottom-2.5 left-2.5 right-2.5 h-[72px] px-1.5 rounded-[26px] shadow-[0_14px_34px_-6px_rgba(0,0,0,0.34)]'
            : bottomNavStyle === 'mihrab_center_dock'
              ? 'bottom-0 left-0 right-0 h-[76px] px-1.5 rounded-t-[26px] shadow-[0_-8px_28px_rgba(0,0,0,0.18)]'
              : 'bottom-0 left-0 right-0 h-[72px] shadow-lg'
        } ${navDragging ? 'ring-2 ring-[var(--accent-gold)] scale-[1.015]' : ''}`}
        style={{
          gridTemplateColumns: `repeat(${bottomNavItems.length + 1}, minmax(0, 1fr))`,
          transform:
            !(navAutoHideEnabled && activeTab === 'tool' && !navExpandedInTool) && navOffsetX !== 0
              ? `translate3d(${navOffsetX}px, 0, 0)`
              : undefined,
          backgroundColor: currentTheme.isDark
            ? 'color-mix(in srgb, var(--bg-canvas) 97%, transparent)'
            : 'color-mix(in srgb, var(--bg-surface) 97%, transparent)',
          border:
            bottomNavStyle === 'floating_glass_dock'
              ? '1.5px solid color-mix(in srgb, var(--accent-gold) 65%, var(--border-subtle))'
              : undefined,
          borderTop:
            bottomNavStyle !== 'floating_glass_dock'
              ? bottomNavStyle === 'royal_gold_bar' || bottomNavStyle === 'mihrab_center_dock'
                ? '2px solid var(--accent-gold)'
                : '1.5px solid var(--accent-gold)'
              : undefined,
          paddingBottom: bottomNavStyle === 'floating_glass_dock' ? undefined : 'env(safe-area-inset-bottom, 0px)',
        }}
      >
        {navHoldPct > 4 && !navDragging && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 h-[2px] rounded-full transition-none"
            style={{
              width: `${navHoldPct}%`,
              backgroundColor: 'var(--accent-gold)',
            }}
          />
        )}
        {bottomNavItems.map((navCfg) => {
          const isActive =
            (navCfg.action === 'home' && activeTab === 'adhkar' && adhkarSubTab === 'home') ||
            (navCfg.action === 'adhkar' && activeTab === 'adhkar' && adhkarSubTab !== 'home') ||
            (navCfg.action === 'quran' && activeTab === 'quran') ||
            (navCfg.action === 'prayers' && activeTab === 'prayers') ||
            (navCfg.action === 'tasbeeh' && activeTab === 'tasbeeh') ||
            (navCfg.action === 'library' && activeTab === 'library') ||
            (navCfg.action === cornerSubTab && activeTab === 'corner') ||
            (navCfg.action === activeToolId && activeTab === 'tool');

          const sectionLookup = `l-${navCfg.action}`;
          const fallbackIconComp =
            navCfg.action === 'home'
              ? Home
              : navCfg.action === 'adhkar'
                ? BookOpen
                : navCfg.action === 'quran'
                  ? BookText
                  : navCfg.action === 'prayers'
                    ? Clock
                    : navCfg.action === 'library'
                      ? Library
                      : CircleDot;
          const IconComp = getCustomIconComponent(
            customSectionIcons[sectionLookup] || navCfg.iconId,
            fallbackIconComp
          );
          const colors = resolveSectionIconColors(
            sectionLookup,
            navCfg.bgColor || '#0284C7',
            navCfg.fgColor || '#FFFFFF',
            customIconColors
          );
          const effectiveStyle = customSectionIconStyles[sectionLookup] ?? iconStyle;
          const medallion = getAppIconPresentation(
            effectiveStyle,
            isActive ? colors.bg : 'var(--bg-surface-alt)',
            isActive ? colors.fg : 'var(--text-secondary)'
          );
          const useCustomTasbeehSvg =
            navCfg.action === 'tasbeeh' && !customSectionIcons[sectionLookup] && !navCfg.iconId;

          const isElevatedStyle =
            (bottomNavStyle === 'ornate_pill' ||
              bottomNavStyle === 'floating_glass_dock' ||
              bottomNavStyle === 'mihrab_center_dock') &&
            isActive;

          return (
            <button
              key={navCfg.id}
              type="button"
              onClick={() => {
                if (reminderSettings.vibrationEnabled !== false && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
                  navigator.vibrate?.(7);
                }
                handleBottomNavAction(navCfg.action);
              }}
              className={`relative min-h-[48px] h-full px-0.5 flex flex-col items-center justify-center gap-0.5 transition-all duration-200 active:scale-95 ${
                isElevatedStyle ? (bottomNavStyle === 'mihrab_center_dock' ? '-translate-y-1.5' : '-translate-y-0.5') : ''
              }`}
              style={{
                color: isActive ? 'var(--accent-primary)' : 'var(--text-muted)',
                backgroundColor:
                  bottomNavStyle === 'royal_gold_bar' && isActive
                    ? 'var(--gold-soft)'
                    : bottomNavStyle === 'floating_glass_dock' && isActive
                      ? 'color-mix(in srgb, var(--accent-soft) 80%, transparent)'
                      : 'transparent',
                borderRadius: bottomNavStyle === 'floating_glass_dock' ? '20px' : undefined,
              }}
            >
              {isActive && bottomNavStyle !== 'floating_glass_dock' && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-3 right-3 h-0.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent-gold)' }}
                />
              )}

              {bottomNavStyle === 'minimal_dock' ? (
                <span
                  className="w-8 h-7 rounded-xl flex items-center justify-center transition-colors"
                  style={{
                    backgroundColor: isActive ? 'var(--accent-soft)' : 'transparent',
                    color: isActive ? colors.bg : 'var(--text-muted)',
                  }}
                >
                  {useCustomTasbeehSvg ? (
                    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <circle cx="12" cy="8.5" r="5.5" strokeDasharray="2 2.2" />
                      <circle cx="12" cy="14" r="1.4" fill="currentColor" />
                      <path d="M12 15.5v4.5M10.4 19l1.6-1.5 1.6 1.5" strokeLinecap="round" />
                    </svg>
                  ) : (
                    <IconComp className="w-[18px] h-[18px]" />
                  )}
                </span>
              ) : (
                <span
                  className={`w-8 h-8 flex items-center justify-center transition-all duration-200 ${
                    isActive
                      ? bottomNavStyle === 'mihrab_center_dock'
                        ? 'scale-110 ring-2 ring-[var(--accent-gold)]'
                        : 'scale-105'
                      : 'opacity-90'
                  } ${medallion.className}`}
                  style={{
                    ...medallion.style,
                    border:
                      bottomNavStyle === 'royal_gold_bar' || (bottomNavStyle === 'mihrab_center_dock' && isActive)
                        ? '1.5px solid var(--accent-gold)'
                        : (bottomNavStyle === 'ornate_pill' || bottomNavStyle === 'floating_glass_dock') && isActive
                          ? `2px solid ${colors.bg}`
                          : medallion.style.border,
                    boxShadow:
                      (bottomNavStyle === 'ornate_pill' ||
                        bottomNavStyle === 'floating_glass_dock' ||
                        bottomNavStyle === 'mihrab_center_dock') &&
                      isActive
                        ? `0 5px 14px ${colors.bg}55`
                        : medallion.style.boxShadow,
                  }}
                >
                  {useCustomTasbeehSvg ? (
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <circle cx="12" cy="8.5" r="5.5" strokeDasharray="2 2.2" />
                      <circle cx="12" cy="14" r="1.4" fill="currentColor" />
                      <path d="M12 15.5v4.5M10.4 19l1.6-1.5 1.6 1.5" strokeLinecap="round" />
                    </svg>
                  ) : (
                    <IconComp className="w-4 h-4" />
                  )}
                </span>
              )}

              <span className="font-arabic-serif text-[10px] font-bold truncate max-w-full leading-tight">
                {navCfg.label[language]}
              </span>
              {isActive && bottomNavStyle === 'floating_glass_dock' && (
                <span
                  aria-hidden="true"
                  className="w-4 h-0.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent-gold)' }}
                />
              )}
            </button>
          );
        })}

        {/* Integrated Quick All-Sections & Tools Launcher Slot inside Bottom Dock */}
        <button
          type="button"
          onClick={() => {
            if (reminderSettings.vibrationEnabled !== false && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
              navigator.vibrate?.(7);
            }
            setLauncherOpen(true);
          }}
          aria-label={language === 'ar' ? 'كل الأقسام والأدوات' : language === 'fr' ? 'Toutes les sections' : 'All Sections'}
          className="relative min-h-[48px] h-full px-0.5 flex flex-col items-center justify-center gap-0.5 transition-all duration-200 active:scale-95"
          style={{
            color: launcherOpen ? 'var(--accent-primary)' : 'var(--text-muted)',
          }}
        >
          <span
            className="w-8 h-8 rounded-2xl flex items-center justify-center transition-transform"
            style={{
              background: launcherOpen
                ? 'var(--accent-primary)'
                : 'linear-gradient(135deg, color-mix(in srgb, var(--accent-primary) 18%, var(--bg-surface-alt)), color-mix(in srgb, var(--accent-gold) 18%, var(--bg-surface-alt)))',
              color: launcherOpen ? 'var(--accent-contrast)' : 'var(--accent-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <LayoutGrid className="w-4 h-4" />
          </span>
          <span className="font-arabic-serif text-[10px] font-bold truncate max-w-full leading-tight">
            {language === 'ar' ? 'الأقسام' : language === 'fr' ? 'Menus' : 'More'}
          </span>
        </button>
      </nav>

      {/* Theme, Language, Font, Brightness & App Control Settings Drawer */}
      <ThemeDrawer
        isOpen={themeDrawerOpen}
        onClose={() => setThemeDrawerOpen(false)}
        isDeveloper={hasDeveloperPortalAccess(accessRole)}
        language={language}
        onSelectLanguage={(lng) => setLanguage(lng)}
        activeThemeId={themeId}
        onSelectTheme={(id) => setThemeId(id)}
        fontScale={fontScale}
        onChangeFontScale={(scale) => setFontScale(scale)}
        arabicFont={arabicFont}
        onChangeArabicFont={setArabicFont}
        mushafFontFamily={mushafFontFamily}
        onChangeMushafFontFamily={setMushafFontFamily}
        brightnessPct={brightnessPct}
        onChangeBrightnessPct={setBrightnessPct}
        lightingPreset={lightingPreset}
        onChangeLightingPreset={setLightingPreset}
        androidCompact={androidCompact}
        onToggleAndroidCompact={() => setAndroidCompact((v) => !v)}
        quranNightReading={quranNightReading}
        onToggleQuranNightReading={() => setQuranNightReading((v) => !v)}
        soundEnabled={reminderSettings.soundEnabled}
        onToggleSound={() =>
          setReminderSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
        }
        vibrationEnabled={reminderSettings.vibrationEnabled !== false}
        onToggleVibration={() =>
          setReminderSettings((prev) => ({
            ...prev,
            vibrationEnabled: !(prev.vibrationEnabled ?? true),
          }))
        }
        iconStyle={iconStyle}
        onChangeIconStyle={setIconStyle}
        customSectionIcons={customSectionIcons}
        onChangeCustomSectionIcon={(itemId, nextIcon) =>
          setCustomSectionIcons((prev) => ({ ...prev, [itemId]: nextIcon }))
        }
        onResetCustomSectionIcons={() => setCustomSectionIcons({})}
        customSectionIconStyles={customSectionIconStyles}
        onChangeCustomSectionIconStyle={(itemId, style) =>
          setCustomSectionIconStyles((prev) => {
            const next = { ...prev };
            if (!style) {
              delete next[itemId];
            } else {
              next[itemId] = style;
            }
            return next;
          })
        }
        onResetCustomSectionIconStyles={() => setCustomSectionIconStyles({})}
        customIconColors={customIconColors}
        onChangeCustomIconColors={handleUpdateCustomIconColors}
        bottomNavStyle={bottomNavStyle}
        onChangeBottomNavStyle={handleUpdateBottomNavStyle}
        onTriggerMorningEveningTest={triggerPeriodReminder}
        weatherTheme={weatherTheme}
        onChangeWeatherTheme={setWeatherTheme}
        onOpenLocationPicker={() => {
          setActiveTab('prayers');
          setPrayersSubTab('times');
        }}
        bgAdhanEnabled={bgAdhanEnabled}
        onToggleBgAdhan={() => setBgAdhanEnabled((v) => !v)}
        prayerNotifPrefs={prayerNotifPrefs}
        onTogglePrayerNotif={(prayer) =>
          setPrayerNotifPrefs((prev) => ({ ...prev, [prayer]: !prev[prayer] }))
        }
        adhanAlertCfg={adhanAlertCfg}
        onUpdateAdhanAlertCfg={(patch) =>
          setAdhanAlertCfg((prev) => ({ ...prev, ...patch }))
        }
        onTestAdhanNow={() => {
          const sampleTime = livePrayerTimings?.Dhuhr || '12:35';
          triggerBgAdhanOverlay('Dhuhr', sampleTime);
        }}
        onOpenAdhanStudio={() => {
          setActiveTab('prayers');
          setPrayersSubTab('adhan');
        }}
        reminderSettings={reminderSettings}
        onUpdateReminderSettings={(patch) =>
          setReminderSettings((prev) => ({ ...prev, ...patch }))
        }
        tickerSettings={tickerSettings}
        onUpdateTickerSettings={(patch) =>
          setTickerSettings((prev) => ({ ...prev, ...patch }))
        }
        walkingAutoTrack={walkingAutoTrack}
        onToggleWalkingAutoTrack={() => setWalkingAutoTrack((v) => !v)}
        onOpenReminders={() => {
          setActiveTab('adhkar');
          setAdhkarSubTab('reminders');
        }}
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenDeveloperSpace={
          hasDeveloperPortalAccess(accessRole)
            ? () => openToolSection('developer_space')
            : undefined
        }
        mosqueBgConfig={mosqueBgConfig}
        onChangeMosqueBgConfig={setMosqueBgConfig}
        globalAtmosphere={globalAtmosphere}
        onChangeGlobalAtmosphere={setGlobalAtmosphere}
        globalBgEffects={globalBgEffects}
        onChangeGlobalBgEffects={setGlobalBgEffects}
      />

      {/* Online Member Registration & Firebase Cloud Sync Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        language={language}
        localTasbeehLifetime={tasbeehLifetime}
        quranPagesRead={quranPagesToday}
        preferredRiwayah={preferredRiwayah}
        onChangePreferredRiwayah={setPreferredRiwayah}
        onSyncLocalStats={(remoteDhikr, remoteQuran) => {
          if (remoteDhikr > tasbeehLifetime) setTasbeehLifetime(remoteDhikr);
          if (remoteQuran > quranPagesToday) setQuranPagesToday(remoteQuran);
        }}
      />

      {/* Categorized Full App Launcher Modal */}
      <AppLauncherModal
        isOpen={launcherOpen}
        onClose={() => setLauncherOpen(false)}
        language={language}
        accessRole={accessRole}
        memberName={effectiveMemberUser?.displayName || effectiveMemberUser?.email || null}
        iconStyle={iconStyle}
        customSectionIcons={customSectionIcons}
        customSectionIconStyles={customSectionIconStyles}
        customIconColors={customIconColors}
        disabledSectionIds={sectionToggles.disabledIds}
        onNavigate={handlePortalNavigate}
      />

      {/* Interactive Dhikr Detail Popup Page */}
      <DhikrDetailModal
        dhikr={detailDhikr}
        language={language}
        fontScale={fontScale}
        currentCount={detailDhikr ? progressMap[detailDhikr.id] || 0 : 0}
        isFavorite={detailDhikr ? favorites.includes(detailDhikr.id) : false}
        journalCount={
          detailDhikr
            ? journalEntries.filter((e) => e.dhikrId === detailDhikr.id).length
            : 0
        }
        onClose={() => setDetailDhikr(null)}
        onIncrement={handleIncrementDhikr}
        onReset={handleResetDhikr}
        onToggleFavorite={handleToggleFavorite}
        onOpenJournal={setActiveJournalDhikr}
      />

      {/* Daily Spotlight Popup Inspector (On This Day, Figure, Benefit) */}
      {activeSpotlightModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center p-2 pt-3 sm:p-5 sm:pt-6"
        >
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setActiveSpotlightModal(null)}
          />
          <div
            className="relative z-10 w-full sm:max-w-xl rounded-3xl p-5 sm:p-7 space-y-5 mb-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--accent-gold)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
            }}
          >
            {activeSpotlightModal === 'history' && (
              <>
                <div className="flex items-start justify-between gap-3 pb-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <div>
                    <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                      {t.dailySpotlight.onThisDay} · {dailyEvent.hijriLabel[language]}
                    </div>
                    <h3 className="mt-1 text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                      {dailyEvent.title[language]}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSpotlightModal(null)}
                    aria-label={t.actions.close}
                    className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-sm sm:text-base leading-loose" style={{ color: 'var(--text-primary)' }}>
                  {dailyEvent.summary[language]}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSpotlightModal(null);
                    openLibrarySection('history');
                  }}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                >
                  {t.actions.viewAll}
                </button>
              </>
            )}

            {activeSpotlightModal === 'figure' && (
              <>
                <div className="flex items-start justify-between gap-3 pb-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <div>
                    <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                      {t.dailySpotlight.figureOfDay} · {dailyFigure.era[language]}
                    </div>
                    <h3 className="mt-1 text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                      {dailyFigure.name[language]}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSpotlightModal(null)}
                    aria-label={t.actions.close}
                    className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-sm sm:text-base leading-loose" style={{ color: 'var(--text-primary)' }}>
                  {dailyFigure.bio[language]}
                </p>
                {dailyFigure.keyWorksOrDeed && (
                  <div className="p-4 rounded-2xl text-xs sm:text-sm" style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}>
                    <strong style={{ color: 'var(--accent-primary)' }}>{t.library.keyWorksLabel}: </strong>
                    {dailyFigure.keyWorksOrDeed[language]}
                  </div>
                )}
                <div className="p-4 rounded-2xl text-xs sm:text-sm" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}>
                  <strong style={{ color: 'var(--accent-gold)' }}>{t.library.legacyLabel}: </strong>
                  {dailyFigure.legacy[language]}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSpotlightModal(null);
                    openLibrarySection(dailyFigure.category === 'companion' ? 'sahabah' : 'siyar');
                  }}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                >
                  {t.actions.viewAll}
                </button>
              </>
            )}

            {activeSpotlightModal === 'benefit' && (
              <>
                <div className="flex items-start justify-between gap-3 pb-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <div>
                    <div className="text-xs font-semibold" style={{ color: 'var(--accent-gold)' }}>
                      {t.dailySpotlight.benefitOfDay} · {dailyBenefit.category[language]}
                    </div>
                    <h3 className="mt-1 text-lg sm:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                      {dailyBenefit.title[language]}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSpotlightModal(null)}
                    aria-label={t.actions.close}
                    className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-sm sm:text-base leading-loose" style={{ color: 'var(--text-primary)' }}>
                  {dailyBenefit.body[language]}
                </p>
                <div className="p-4 rounded-2xl text-xs sm:text-sm font-arabic-serif" style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}>
                  <strong style={{ color: 'var(--accent-primary)' }}>{t.library.evidenceLabel}: </strong>
                  {dailyBenefit.evidence[language]}
                </div>
                <div className="p-4 rounded-2xl text-xs sm:text-sm" style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}>
                  <strong style={{ color: 'var(--accent-gold)' }}>{t.library.actionTipLabel}: </strong>
                  {dailyBenefit.actionTip[language]}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSpotlightModal(null);
                    openLibrarySection('benefits');
                  }}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                >
                  {t.actions.viewAll}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Global Ringing Alarm Overlay — Atmospheric Islamic Night Glass Card */}
      {ringingAlarm && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-label={ringingAlarm.label}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 backdrop-blur-md"
            style={{
              background:
                'radial-gradient(circle at 50% 25%, rgba(20,83,68,0.88) 0%, rgba(7,22,28,0.95) 65%, rgba(3,10,16,0.98) 100%)',
            }}
          />
          <div
            className="relative z-10 w-full max-w-md rounded-3xl p-7 text-center space-y-5 overflow-hidden text-white"
            style={{
              background:
                'linear-gradient(160deg, rgba(16,46,48,0.92) 0%, rgba(9,26,34,0.96) 100%)',
              border: '1.5px solid rgba(229,193,88,0.65)',
              boxShadow: '0 28px 90px rgba(0,0,0,0.6), inset 0 0 40px rgba(229,193,88,0.1)',
            }}
          >
            <div
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full opacity-35 blur-3xl"
              style={{ background: 'radial-gradient(circle, #E5C158 0%, transparent 70%)' }}
            />
            <div
              className="relative w-20 h-20 mx-auto rounded-full flex items-center justify-center animate-pulse"
              style={{
                background: 'linear-gradient(135deg, rgba(229,193,88,0.28), rgba(20,184,166,0.22))',
                color: '#F5D576',
                border: '2px solid rgba(245,213,118,0.8)',
                boxShadow: '0 0 32px rgba(229,193,88,0.35)',
              }}
            >
              <BellRing className="w-10 h-10" />
            </div>

            <div className="relative space-y-1.5">
              <div className="text-xs font-bold tracking-wide text-[#F5D576]">
                {language === 'ar'
                  ? 'رنين المنبه الإسلامي'
                  : language === 'fr'
                    ? 'Alarme Islamique'
                    : 'Islamic Alarm Ringing'}
              </div>
              <h2 className="font-arabic-serif text-2xl font-bold text-white">
                {ringingAlarm.label}
              </h2>
              <div
                dir="ltr"
                className="text-4xl font-mono font-bold tabular-nums pt-1 text-[#F5D576]"
              >
                {formatDigits(ringingAlarm.time)}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={handleSnoozeRingingAlarm}
                className="min-h-[48px] px-4 py-2.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-transform active:scale-95"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <Clock className="w-4 h-4" />
                <span>
                  {language === 'ar'
                    ? `غفوة ${formatDigits(ringingAlarm.snoozeMinutes || 5)} د`
                    : `Snooze ${ringingAlarm.snoozeMinutes || 5}m`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stopActiveAlertTone();
                  setRingingAlarm(null);
                }}
                className="min-h-[48px] px-4 py-2.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-transform active:scale-95"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-contrast)',
                }}
              >
                <Check className="w-4 h-4" />
                <span>
                  {language === 'ar'
                    ? 'إيقاف المنبه'
                    : language === 'fr'
                      ? 'Arrêter'
                      : 'Dismiss'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Full-Screen Background Adhan Overlay */}
      {activeBgAdhanAlert && (() => {
        const savedWpId = localStorage.getItem('maalem_adhan_wallpaper');
        const wp = ADHAN_WALLPAPERS.find((w) => w.id === savedWpId) ?? ADHAN_WALLPAPERS[0];
        const savedMuezzinId = localStorage.getItem('maalem_default_muezzin');
        const tebessaFallback = MUEZZINS_100.find((m) => m.city.en === 'Tebessa') ?? MUEZZINS_100[0];
        const muezzin =
          MUEZZINS_100.find((m) => m.id === savedMuezzinId) ?? tebessaFallback;
        const lines = activeBgAdhanAlert.prayerKey === 'Fajr' ? ADHAN_LINES_FAJR : ADHAN_LINES_REGULAR;
        const clockNow = getTebessaTimeString().time;

        return (
          <div
            role="alertdialog"
            aria-modal="true"
            aria-label={activeBgAdhanAlert.label}
            className="fixed inset-0 z-[80] flex flex-col justify-between p-6 sm:p-10 text-white overflow-hidden"
            style={{
              background: `linear-gradient(135deg, ${wp.gradientColors[0]}, ${wp.gradientColors[1]}, ${wp.gradientColors[2]})`,
            }}
          >
            {savedWpId === 'custom_adhan_upload' && adhanCustomMedia?.kind === 'video' ? (
              <>
                <video
                  src={adhanCustomMedia.objectUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/15 to-black/65 pointer-events-none" />
              </>
            ) : savedWpId === 'custom_adhan_upload' && adhanCustomMedia?.kind === 'image' ? (
              <>
                <img
                  src={adhanCustomMedia.objectUrl}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/15 to-black/65 pointer-events-none" />
              </>
            ) : wp.imageUrl ? (
              <>
                <img
                  src={wp.imageUrl}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/15 to-black/65 pointer-events-none" />
              </>
            ) : (
              <AdhanAnimatedBackdrop sceneId={loadSavedLiveAdhanSceneId()} />
            )}

            <div className="relative z-10 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-amber-300">
                  {language === 'ar'
                    ? 'شاشة الأذان التلقائية في الخلفية'
                    : language === 'fr'
                      ? 'Écran d’Adhan Automatique'
                      : 'Automatic Background Adhan Screen'}
                </div>
                <div className="text-xs text-white/85 mt-0.5">
                  {muezzin.name[language]} · {muezzin.mosque[language]}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopAdhanPlayback();
                  void stopNativeAdhan();
                  setActiveBgAdhanAlert(null);
                }}
                aria-label={t.actions.close}
                className="w-11 h-11 rounded-2xl bg-white/15 hover:bg-white/25 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative z-10 text-center space-y-4 my-auto">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-300/60 text-amber-200 text-xs sm:text-sm font-bold">
                <Radio className="w-4 h-4 animate-pulse" />
                <span>
                  {language === 'ar'
                    ? `حان الآن موعد أذان ${activeBgAdhanAlert.label} (${formatDigits(activeBgAdhanAlert.time)})`
                    : `${activeBgAdhanAlert.label} (${activeBgAdhanAlert.time})`}
                </span>
              </div>

              <div dir="ltr" className="text-5xl sm:text-7xl font-mono font-bold tabular-nums tracking-wider drop-shadow-lg">
                {clockNow}
              </div>

              <p dir="rtl" className="font-arabic-serif text-2xl sm:text-4xl font-bold text-amber-200 leading-relaxed">
                {lines[0]} · {lines[2]}
              </p>

              {getEffectiveVolume('adhan') <= 0.001 && (
                <button
                  type="button"
                  onClick={() => {
                    updateAudioVolumeSettings({ masterVolume: 95, adhanVolume: 100, isMuted: false });
                    unlockAdhanAudioContext();
                    void startMuezzinAdhan(muezzin, {
                      isFajr: activeBgAdhanAlert.prayerKey === 'Fajr',
                      preferAuthenticVoice: adhanAlertCfg.useAuthenticVoice,
                      repeatCount: 1,
                    });
                  }}
                  className="mx-auto min-h-[40px] px-4 py-2 rounded-2xl bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-bold inline-flex items-center gap-2 shadow-lg cursor-pointer"
                >
                  <Radio className="w-4 h-4" />
                  <span>
                    {language === 'ar'
                      ? 'صوت الأذان مكتوم — اضغط لإلغاء الكتم وتشغيل الأذان فوراً'
                      : 'Adhan volume muted — tap to unmute & play'}
                  </span>
                </button>
              )}
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (getEffectiveVolume('adhan') <= 0.001) {
                    updateAudioVolumeSettings({ masterVolume: 95, adhanVolume: 100, isMuted: false });
                  }
                  stopAdhanPlayback();
                  void stopNativeAdhan();
                  unlockAdhanAudioContext();
                  void startMuezzinAdhan(muezzin, {
                    isFajr: activeBgAdhanAlert.prayerKey === 'Fajr',
                    preferAuthenticVoice: adhanAlertCfg.useAuthenticVoice,
                    repeatCount: 1,
                  });
                }}
                className="min-h-[48px] px-6 py-2.5 rounded-2xl text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center gap-2 transition-colors"
              >
                <Radio className="w-4 h-4" />
                <span>
                  {language === 'ar'
                    ? 'تشغيل / إعادة صوت الأذان الآن'
                    : 'Play / Replay Adhan Audio'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveBgAdhanAlert(null);
                  setActiveTab('prayers');
                  setPrayersSubTab('adhan');
                }}
                className="min-h-[48px] px-6 py-2.5 rounded-2xl text-sm font-bold bg-white/20 hover:bg-white/30 backdrop-blur-md text-white transition-colors"
              >
                {language === 'ar'
                  ? 'فتح شاشة الأذان والمؤذنين'
                  : language === 'fr'
                    ? 'Ouvrir l’écran d’Adhan'
                    : 'Open Adhan Studio'}
              </button>

              <button
                type="button"
                onClick={() => {
                  stopAdhanPlayback();
                  void stopNativeAdhan();
                  setActiveBgAdhanAlert(null);
                }}
                className="min-h-[48px] px-6 py-2.5 rounded-2xl text-sm font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center gap-2 transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>
                  {language === 'ar'
                    ? 'إيقاف الأذان وإغلاق الشاشة'
                    : language === 'fr'
                      ? 'Arrêter et fermer'
                      : 'Stop & Dismiss'}
                </span>
              </button>
            </div>
          </div>
        );
      })()}

      {/* Date-Linked Dhikr Journal Modal */}
      <DhikrJournalModal
        dhikr={activeJournalDhikr}
        language={language}
        todayKey={todayKey}
        entries={journalEntries}
        onClose={() => setActiveJournalDhikr(null)}
        onSaveEntry={handleSaveJournalEntry}
        onDeleteEntry={handleDeleteJournalEntry}
      />

      {/* Unified AI Assistant Hub Modal */}
      {aiHubOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="بوابة الذكاء الاصطناعي"
          className="fixed inset-0 z-[95] flex flex-col overflow-hidden"
          style={{ backgroundColor: 'var(--bg-canvas)' }}
        >
          <div
            className="flex items-center justify-between gap-3 px-4 py-3 border-b shrink-0"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-center gap-2 font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
              <Bot className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
              <span>{language === 'ar' ? 'بوابة الذكاء الاصطناعي الشاملة' : 'AI Assistant Hub'}</span>
            </div>
            <button
              type="button"
              onClick={() => setAiHubOpen(false)}
              className="min-h-[38px] px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <X className="w-4 h-4" />
              <span>{language === 'ar' ? 'إغلاق' : 'Close'}</span>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 sm:p-6 max-w-5xl w-full mx-auto">
            <AiAssistantHubView language={language} />
          </div>
        </div>
      )}
    </div>
  );
}
