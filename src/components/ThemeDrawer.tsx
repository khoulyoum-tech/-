import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  BookText,
  CalendarClock,
  Check,
  CloudRain,
  Compass,
  Download,
  Eye,
  EyeOff,
  Footprints,
  Gauge,
  Gift,
  Image as ImageIcon,
  MapPin,
  Megaphone,
  Minus,
  Moon,
  Palette,
  Pause,
  Play,
  Plus,
  Radio,
  RotateCcw,
  Search,
  Shapes,
  Shield,
  Sliders,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  Type,
  Upload,
  UserCheck,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AdhanPhoneSetupModal } from './AdhanPhoneSetupModal';
import { PhoneNotificationEnablerCard } from './PhoneNotificationEnablerCard';
import { ThemesAndIconsModal } from './ThemesAndIconsModal';
import {
  clearCustomMedia,
  copyCustomMedia,
  getCustomMediaErrorAr,
  saveCustomMediaFile,
} from '../utils/customMediaStore';
import {
  AppIconStyle,
  ArabicFontFamily,
  FontScale,
  Language,
  LightingPreset,
  MushafEdgeStyle,
  MushafFrameConfig,
  MushafSymbolsConfig,
  PrayerNotificationPrefs,
  QiblaCompassThemeId,
  QuranPaperTheme,
  ReminderSettings,
  ThemePalette,
  TickerSettings,
  WeatherVisualTheme,
} from '../types';
import { APP_THEMES } from '../data/themes';
import { ARABIC_FONT_OPTIONS } from '../data/arabicFonts';
import {
  ADHAN_WALLPAPER_SYNC_EVENT,
  MOSQUE_HEADER_BACKDROPS,
  MosqueBgConfig,
  MosqueMotionEffect,
  syncMotionEffectToAdhan,
} from '../data/mosqueBackgrounds';
import { MUSHAF_CARTOUCHE_COLORS, MUSHAF_EDGE_STYLES, MUSHAF_PAPER_THEMES } from '../data/mushafThemes';
import { DigitStyle, formatDigits, getDigitStyle, setDigitStyle } from '../data/adhkar';
import { UI_TEXT } from '../i18n/translations';
import { APP_ICON_STYLES, getAppIconPresentation } from '../utils/iconStyle';
import { CUSTOM_ICON_OPTIONS, CustomIconId } from '../utils/iconCustomizer';
import {
  BOTTOM_NAV_ADDABLE_CATALOG,
  BottomNavItemConfig,
  CustomUserSection,
  DEDICATION_BACKDROP_PRESETS,
  DedicationBackdropId,
  DedicationStyleConfig,
  DEFAULT_BOTTOM_NAV_ITEMS,
  DEFAULT_SECTION_LAYOUT,
  GIFT_FRAME_ORNAMENT_OPTIONS,
  GiftFrameOrnamentId,
  LIBRARY_THEMES,
  OPEN_DEDICATION_STUDIO_EVENT,
  SectionLayoutConfig,
  loadBottomNavItems,
  loadDedicationStyle,
  loadSectionLayout,
  saveBottomNavItems,
  saveDedicationStyle,
  saveSectionLayout,
} from '../utils/sectionCustomizer';
import {
  BOTTOM_NAV_STYLES,
  BottomNavStyleId,
  CustomIconColorsConfig,
  ICON_COLOR_PRESETS,
  loadBottomNavStyle,
  loadCustomIconColors,
  saveBottomNavStyle,
  saveCustomIconColors,
} from '../utils/iconColorCustomizer';
import { REMINDER_SOUND_OPTIONS, playChannelVolumeTest, playReminderSound } from '../utils/sound';
import {
  AudioVolumeChannel,
  AudioVolumeSettings,
  getAudioVolumeSettings,
  resetAudioVolumeSettings,
  subscribeAudioVolume,
  updateAudioVolumeSettings,
} from '../utils/audioVolume';
import { stopAdhanPlayback, toggleMuezzinAdhan, unlockAdhanAudioContext } from '../utils/adhanAudio';
import { AdhanAlertConfig } from '../utils/adhanAlertConfig';
import { MUEZZINS_100 } from '../data/adhanAndWallpapers';
import {
  clearCustomPhoneAudio,
  getCustomPhoneAudioMeta,
  saveCustomPhoneAudio,
} from '../utils/customSoundStorage';
import { getLauncherGroups, renderLauncherItemIcon } from './AppLauncherModal';
import { PWAInstallButton } from './PWAStatusAndInstall';
import { VoiceRoleSelector } from './VoiceRoleSelector';
import {
  AppVisual3DConfig,
  DEFAULT_APP_VISUAL_3D_CONFIG,
  TAB_ACCENT_3D_PRESETS,
  TAB_BG_PRESETS,
  TAB_LABELS_3D,
  TAB_VISUALS_SYNC_EVENT,
  TabAccent3DPreset,
  TabBgPresetId,
  TabVisualEffectKey,
  TabVisualOverride,
  Visual3DDepthMode,
  getTabOverride,
  loadAppVisual3DConfig,
  saveAppVisual3DConfig,
} from '../utils/tabVisualsCustomizer';
import { AppTab } from '../types';

interface ThemeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  activeThemeId: string;
  onSelectTheme: (themeId: string) => void;
  fontScale: FontScale;
  onChangeFontScale: (scale: FontScale) => void;
  arabicFont: ArabicFontFamily;
  onChangeArabicFont: (font: ArabicFontFamily) => void;
  mushafFontFamily?: ArabicFontFamily;
  onChangeMushafFontFamily?: (font: ArabicFontFamily) => void;
  brightnessPct: number;
  onChangeBrightnessPct: (pct: number) => void;
  lightingPreset: LightingPreset;
  onChangeLightingPreset: (preset: LightingPreset) => void;
  androidCompact: boolean;
  onToggleAndroidCompact: () => void;
  quranNightReading: boolean;
  onToggleQuranNightReading: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  vibrationEnabled?: boolean;
  onToggleVibration?: () => void;
  iconStyle: AppIconStyle;
  onChangeIconStyle: (style: AppIconStyle) => void;
  customSectionIcons?: Record<string, CustomIconId>;
  onChangeCustomSectionIcon?: (itemId: string, iconId: CustomIconId) => void;
  onResetCustomSectionIcons?: () => void;
  customSectionIconStyles?: Record<string, AppIconStyle>;
  onChangeCustomSectionIconStyle?: (itemId: string, style: AppIconStyle | null) => void;
  onResetCustomSectionIconStyles?: () => void;
  customIconColors?: CustomIconColorsConfig;
  onChangeCustomIconColors?: (cfg: CustomIconColorsConfig) => void;
  bottomNavStyle?: BottomNavStyleId;
  onChangeBottomNavStyle?: (style: BottomNavStyleId) => void;
  onTriggerMorningEveningTest?: (period: 'morning' | 'evening' | 'sleep') => void;
  weatherTheme?: WeatherVisualTheme;
  onChangeWeatherTheme?: (theme: WeatherVisualTheme) => void;
  onOpenLocationPicker?: () => void;
  bgAdhanEnabled: boolean;
  onToggleBgAdhan: () => void;
  prayerNotifPrefs?: PrayerNotificationPrefs;
  onTogglePrayerNotif?: (prayer: keyof PrayerNotificationPrefs) => void;
  adhanAlertCfg?: AdhanAlertConfig;
  onUpdateAdhanAlertCfg?: (patch: Partial<AdhanAlertConfig>) => void;
  onTestAdhanNow?: () => void;
  onOpenAdhanStudio?: () => void;
  reminderSettings?: ReminderSettings;
  onUpdateReminderSettings?: (patch: Partial<ReminderSettings>) => void;
  tickerSettings?: TickerSettings;
  onUpdateTickerSettings?: (patch: Partial<TickerSettings>) => void;
  walkingAutoTrack?: boolean;
  onToggleWalkingAutoTrack?: () => void;
  onOpenReminders: () => void;
  onOpenAuth?: () => void;
  onOpenDeveloperSpace?: () => void;
  mosqueBgConfig?: MosqueBgConfig;
  onChangeMosqueBgConfig?: (cfg: MosqueBgConfig) => void;
  globalAtmosphere?: GlobalAtmosphereMode;
  onChangeGlobalAtmosphere?: (mode: GlobalAtmosphereMode) => void;
  globalBgEffects?: GlobalBgEffectId[];
  onChangeGlobalBgEffects?: (effects: GlobalBgEffectId[]) => void;
  isDeveloper?: boolean;
}

export type GlobalAtmosphereMode =
  | 'auto'
  | 'rain'
  | 'snow'
  | 'stars_fireflies'
  | 'petals_breeze'
  | 'sacred_geometry'
  | 'aurora_glow'
  | 'off';

export type GlobalBgEffectId =
  | 'lattice_bg'
  | 'corner_arabesque'
  | 'rotating_khatam'
  | 'floating_noor'
  | 'twilight_stars'
  | 'soft_rain'
  | 'gentle_snow'
  | 'spring_petals'
  | 'aurora_waves'
  | 'fireflies_glow'
  | 'morning_mist'
  | 'autumn_leaves'
  | 'meteor_streaks'
  | 'stained_sunbeams'
  | 'pearl_bokeh'
  | 'mosque_incense'
  | 'crescent_sparkles';

const LANGUAGES: { id: Language; label: string }[] = [
  { id: 'ar', label: 'العربية' },
  { id: 'fr', label: 'Français' },
  { id: 'en', label: 'English' },
];

const ARABIC_FONTS = ARABIC_FONT_OPTIONS;

const WEATHER_THEME_OPTIONS: { id: WeatherVisualTheme; label: Record<Language, string> }[] = [
  { id: 'auto', label: { ar: 'تلقائي حسب الجو', fr: 'Auto', en: 'Auto' } },
  { id: 'sky_azure', label: { ar: 'سماء صافية', fr: 'Ciel bleu', en: 'Sky Azure' } },
  { id: 'rain_mist', label: { ar: 'غيث وندى', fr: 'Pluie & brume', en: 'Rain Mist' } },
  { id: 'thunderstorm', label: { ar: 'برق ورعد', fr: 'Orage & Foudre', en: 'Thunderstorm' } },
  { id: 'golden_noon', label: { ar: 'شمس الظهيرة', fr: 'Soleil doré', en: 'Golden Noon' } },
  { id: 'emerald_breeze', label: { ar: 'نسيم أخضر', fr: 'Brise émeraude', en: 'Emerald' } },
  { id: 'night_indigo', label: { ar: 'سكون الليل', fr: 'Nuit indigo', en: 'Night Indigo' } },
  { id: 'glass_crystal', label: { ar: 'زجاج بلوري', fr: 'Verre cristal', en: 'Glass Crystal' } },
];

export const ThemeDrawer: React.FC<ThemeDrawerProps> = ({
  isOpen,
  onClose,
  language,
  onSelectLanguage,
  activeThemeId,
  onSelectTheme,
  fontScale,
  onChangeFontScale,
  arabicFont,
  onChangeArabicFont,
  mushafFontFamily = 'amiri',
  onChangeMushafFontFamily,
  brightnessPct,
  onChangeBrightnessPct,
  lightingPreset,
  onChangeLightingPreset,
  androidCompact,
  onToggleAndroidCompact,
  quranNightReading,
  onToggleQuranNightReading,
  soundEnabled,
  onToggleSound,
  vibrationEnabled = true,
  onToggleVibration,
  iconStyle,
  onChangeIconStyle,
  customSectionIcons = {},
  onChangeCustomSectionIcon,
  onResetCustomSectionIcons,
  customSectionIconStyles = {},
  onChangeCustomSectionIconStyle,
  onResetCustomSectionIconStyles,
  customIconColors,
  onChangeCustomIconColors,
  bottomNavStyle,
  onChangeBottomNavStyle,
  onTriggerMorningEveningTest,
  weatherTheme = 'auto',
  onChangeWeatherTheme,
  onOpenLocationPicker,
  bgAdhanEnabled,
  onToggleBgAdhan,
  prayerNotifPrefs,
  onTogglePrayerNotif,
  adhanAlertCfg,
  onUpdateAdhanAlertCfg,
  onTestAdhanNow,
  onOpenAdhanStudio,
  reminderSettings,
  onUpdateReminderSettings,
  tickerSettings,
  onUpdateTickerSettings,
  walkingAutoTrack = false,
  onToggleWalkingAutoTrack,
  onOpenReminders,
  onOpenAuth,
  isDeveloper = false,
  onOpenDeveloperSpace,
  mosqueBgConfig,
  onChangeMosqueBgConfig,
  globalAtmosphere = 'auto',
  onChangeGlobalAtmosphere,
  globalBgEffects = [],
  onChangeGlobalBgEffects,
}) => {
  const [mosqueMediaFeedback, setMosqueMediaFeedback] = useState<string | null>(null);
  const launcherItems = useMemo(() => {
    const { group1, group2, group3 } = getLauncherGroups();
    return [...group1, ...group2, ...group3].filter((it) => it.id !== 'l-home' && it.id !== 'l-settings');
  }, []);
  const [selectedSectionId, setSelectedSectionId] = useState<string>('l-quran');
  const [newTickerText, setNewTickerText] = useState<string>('');
  const [localIconColors, setLocalIconColors] = useState<CustomIconColorsConfig>(loadCustomIconColors);
  const [localBottomNavStyle, setLocalBottomNavStyle] = useState<BottomNavStyleId>(loadBottomNavStyle);
  const [digitStyleState, setDigitStyleState] = useState<DigitStyle>(getDigitStyle);
  const [dedicationCfg, setDedicationCfg] = useState<DedicationStyleConfig>(loadDedicationStyle);
  const [bottomNavItemsCfg, setBottomNavItemsCfg] = useState<BottomNavItemConfig[]>(loadBottomNavItems);
  const [sectionLayoutCfg, setSectionLayoutCfg] = useState<SectionLayoutConfig>(loadSectionLayout);
  const [newSectionTitle, setNewSectionTitle] = useState<string>('');
  const [newSectionGroup, setNewSectionGroup] = useState<'corner' | 'library' | 'tool'>('corner');
  const [newSectionIcon, setNewSectionIcon] = useState<CustomIconId>('star');
  const [newSectionTarget, setNewSectionTarget] = useState<BottomNavItemConfig['action']>('library');
  const [visual3DCfg, setVisual3DCfg] = useState<AppVisual3DConfig>(loadAppVisual3DConfig);
  const [selectedVisualTab, setSelectedVisualTab] = useState<AppTab>('adhkar');
  useEffect(() => {
    const syncV = () => setVisual3DCfg(loadAppVisual3DConfig());
    window.addEventListener(TAB_VISUALS_SYNC_EVENT, syncV);
    return () => window.removeEventListener(TAB_VISUALS_SYNC_EVENT, syncV);
  }, []);

  const updateVisual3DCfg = (next: AppVisual3DConfig) => {
    setVisual3DCfg(next);
    saveAppVisual3DConfig(next);
  };

  const updateSelectedTabVisual = (patch: Partial<TabVisualOverride>) => {
    const cur = getTabOverride(visual3DCfg, selectedVisualTab);
    updateVisual3DCfg({
      ...visual3DCfg,
      tabOverrides: {
        ...visual3DCfg.tabOverrides,
        [selectedVisualTab]: { ...cur, ...patch },
      },
    });
  };
  const activeIconColors = customIconColors ?? localIconColors;
  const activeBottomNavStyle = bottomNavStyle ?? localBottomNavStyle;

  const updateDigitStyleChoice = (next: DigitStyle) => {
    setDigitStyle(next);
    setDigitStyleState(next);
  };

  const updateDedicationCfg = (patch: Partial<DedicationStyleConfig>) => {
    const next = { ...dedicationCfg, ...patch };
    setDedicationCfg(next);
    saveDedicationStyle(next);
  };

  const updateBottomNavItemsList = (next: BottomNavItemConfig[]) => {
    setBottomNavItemsCfg(next);
    saveBottomNavItems(next);
  };

  const updateSectionLayoutCfg = (patch: Partial<SectionLayoutConfig>) => {
    const next = { ...sectionLayoutCfg, ...patch };
    setSectionLayoutCfg(next);
    saveSectionLayout(next);
  };

  const updateIconColors = (next: CustomIconColorsConfig) => {
    setLocalIconColors(next);
    saveCustomIconColors(next);
    onChangeCustomIconColors?.(next);
  };

  const updateBottomNavStyle = (next: BottomNavStyleId) => {
    setLocalBottomNavStyle(next);
    saveBottomNavStyle(next);
    onChangeBottomNavStyle?.(next);
  };

  const [mushafPaperTheme, setMushafPaperTheme] = useState<QuranPaperTheme>(() => {
    return (localStorage.getItem('maalem_quran_paper_theme') as QuranPaperTheme | null) || 'parchment';
  });
  const [mushafEdgeStyle, setMushafEdgeStyle] = useState<MushafEdgeStyle>(() => {
    return (localStorage.getItem('maalem_quran_edge_style') as MushafEdgeStyle | null) || 'andalusi_mosaic';
  });
  const [mushafFrameCfg, setMushafFrameCfg] = useState<MushafFrameConfig>(() => {
    const def: MushafFrameConfig = {
      showOuterFrame: true,
      thickness: 'medium',
      showCornerOrnaments: true,
      showInnerBorder: true,
      borderColor: 'theme',
      innerStyle: 'solid',
    };
    try {
      const raw = localStorage.getItem('maalem_mushaf_frame_cfg');
      return raw ? { ...def, ...(JSON.parse(raw) as Partial<MushafFrameConfig>) } : def;
    } catch {
      return def;
    }
  });
  const [mushafSymbolsCfg, setMushafSymbolsCfg] = useState<MushafSymbolsConfig>(() => {
    const def: MushafSymbolsConfig = {
      showMarginBadge: true,
      showSurahCartouche: true,
      showHizbHeader: true,
      showPageFooter: true,
      showTajweedColors: localStorage.getItem('maalem_quran_tajweed_colors') !== 'off',
      showWaqfMarks: true,
      rosetteScale: 'normal',
    };
    try {
      const raw = localStorage.getItem('maalem_mushaf_symbols_cfg');
      return raw ? { ...def, ...(JSON.parse(raw) as Partial<MushafSymbolsConfig>) } : def;
    } catch {
      return def;
    }
  });

  const emitMushafSync = () => {
    window.dispatchEvent(new Event('maalem-mushaf-settings-sync'));
  };

  const updateMushafPaper = (next: QuranPaperTheme) => {
    setMushafPaperTheme(next);
    try {
      localStorage.setItem('maalem_quran_paper_theme', next);
    } catch {
      // ignore
    }
    emitMushafSync();
  };

  const updateMushafEdge = (next: MushafEdgeStyle) => {
    setMushafEdgeStyle(next);
    try {
      localStorage.setItem('maalem_quran_edge_style', next);
    } catch {
      // ignore
    }
    emitMushafSync();
  };

  const updateMushafFrame = (patch: Partial<MushafFrameConfig>) => {
    const next = { ...mushafFrameCfg, ...patch };
    setMushafFrameCfg(next);
    try {
      localStorage.setItem('maalem_mushaf_frame_cfg', JSON.stringify(next));
    } catch {
      // ignore
    }
    emitMushafSync();
  };

  const updateMushafSymbols = (patch: Partial<MushafSymbolsConfig>) => {
    const next = { ...mushafSymbolsCfg, ...patch };
    setMushafSymbolsCfg(next);
    try {
      localStorage.setItem('maalem_mushaf_symbols_cfg', JSON.stringify(next));
      if (typeof patch.showTajweedColors === 'boolean') {
        localStorage.setItem('maalem_quran_tajweed_colors', patch.showTajweedColors ? 'on' : 'off');
      }
    } catch {
      // ignore
    }
    emitMushafSync();
  };

  const [defaultCompassTheme, setDefaultCompassTheme] = useState<QiblaCompassThemeId>(() => {
    try {
      return (localStorage.getItem('maalem_qibla_compass_theme') as QiblaCompassThemeId) || 'kaaba_gold';
    } catch {
      return 'kaaba_gold';
    }
  });
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [confirmResetAll, setConfirmResetAll] = useState<boolean>(false);
  const [customToneName, setCustomToneName] = useState<string | null>(
    reminderSettings?.customPhoneSoundName || null
  );
  const [activeSettingsTab, setActiveSettingsTab] = useState<
    'adhan' | 'sound' | 'fonts' | 'visuals' | 'icons' | 'mosque' | 'mushaf' | 'tickers'
  >('adhan');
  const [settingsSearchQuery, setSettingsSearchQuery] = useState('');
  const [showShortcutsPanel, setShowShortcutsPanel] = useState(true);
  const [themesPopupOpen, setThemesPopupOpen] = useState(false);
  const [phoneSetupModalOpen, setPhoneSetupModalOpen] = useState(false);
  const [volumeSettings, setVolumeSettings] = useState<AudioVolumeSettings>(getAudioVolumeSettings);
  const phoneToneInputRef = useRef<HTMLInputElement | null>(null);
  const backupImportRef = useRef<HTMLInputElement | null>(null);
  const volumeSectionRef = useRef<HTMLDivElement | null>(null);
  const adhanSectionRef = useRef<HTMLDivElement | null>(null);
  const fontsSectionRef = useRef<HTMLDivElement | null>(null);
  const dedicationStudioRef = useRef<HTMLDivElement | null>(null);
  const iconsSectionRef = useRef<HTMLDivElement | null>(null);
  const mosqueBgSectionRef = useRef<HTMLDivElement | null>(null);
  const themesSectionRef = useRef<HTMLDivElement | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => subscribeAudioVolume(setVolumeSettings), []);

  useEffect(() => {
    const onOpenDedication = () => {
      if (!isDeveloper) return;
      setActiveSettingsTab('fonts');
      setShowShortcutsPanel(false);
      window.setTimeout(() => {
        dedicationStudioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    };
    window.addEventListener(OPEN_DEDICATION_STUDIO_EVENT, onOpenDedication);
    return () => window.removeEventListener(OPEN_DEDICATION_STUDIO_EVENT, onOpenDedication);
  }, [isDeveloper]);

  useEffect(() => {
    if (!isOpen) return;
    setShowShortcutsPanel(true);
    setSettingsSearchQuery('');
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = 0;
    }
    setDedicationCfg(loadDedicationStyle());
    void getCustomPhoneAudioMeta().then((meta) => {
      if (meta?.name) setCustomToneName(meta.name);
    });
    const storedPaper = localStorage.getItem('maalem_quran_paper_theme') as QuranPaperTheme | null;
    if (storedPaper) setMushafPaperTheme(storedPaper);
    const storedEdge = localStorage.getItem('maalem_quran_edge_style') as MushafEdgeStyle | null;
    if (storedEdge) setMushafEdgeStyle(storedEdge);
  }, [isOpen]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = 0;
    }
  }, [activeSettingsTab]);

  useEffect(() => {
    if (!isOpen) {
      stopAdhanPlayback();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const adjustChannelVolume = (
    key: 'masterVolume' | 'notificationsVolume' | 'adhanVolume' | 'quranAdhkarVolume' | 'mediaVolume',
    delta: number
  ) => {
    const nextVal = Math.min(100, Math.max(0, volumeSettings[key] + delta));
    updateAudioVolumeSettings({ [key]: nextVal, isMuted: false });
  };

  const handleTestChannelSound = (channel: AudioVolumeChannel) => {
    if (channel === 'notifications') {
      playReminderSound(reminderSettings?.soundProfile || 'chime');
      return;
    }
    if (channel === 'adhan') {
      const sampleMuezzin = MUEZZINS_100[0];
      if (sampleMuezzin) {
        void toggleMuezzinAdhan(sampleMuezzin, {
          isFajr: false,
          preferAuthenticVoice: false,
          previewDurationMs: 10000,
        });
      }
      return;
    }
    playChannelVolumeTest(channel);
  };

  const handleUploadCustomTone = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const saved = await saveCustomPhoneAudio(file);
      setCustomToneName(saved.name);
      onUpdateReminderSettings?.({
        soundProfile: 'custom_phone',
        customPhoneSoundName: saved.name,
        soundEnabled: true,
      });
      playReminderSound('custom_phone');
    } catch {
      // ignore error
    }
    e.target.value = '';
  };

  const handleClearCustomTone = async () => {
    await clearCustomPhoneAudio();
    setCustomToneName(null);
    onUpdateReminderSettings?.({
      soundProfile: reminderSettings?.soundProfile === 'custom_phone' ? 'chime' : reminderSettings?.soundProfile,
      customPhoneSoundName: undefined,
    });
  };

  const t = UI_TEXT[language];
  const fontOptions: { id: FontScale; label: string }[] = [
    { id: 'sm', label: t.drawer.fontSizes.sm },
    { id: 'md', label: t.drawer.fontSizes.md },
    { id: 'lg', label: t.drawer.fontSizes.lg },
    { id: 'xl', label: t.drawer.fontSizes.xl },
  ];

  const ctrlLabels = {
    ar: {
      fontFamilyTitle: 'نوع الخط العربي ووضوح القراءة',
      lightingTitle: 'الإضاءة وراحة العين',
      brightnessLabel: 'سطوع الشاشة',
      presetDaylight: 'صفاء نهاري',
      presetWarm: 'دافئة مريحة',
      presetSoft: 'مخففة للعين',
      androidTitle: 'تناسب شاشة الأندرويد والهاتف',
      androidSubtitle: 'تنظيم العرض بمسافات مدمجة وأزرار أوضح للقراءة المريحة بيد واحدة',
      iconStyleTitle: 'تغيير شكل أيقونات التطبيق',
      iconStyleSubtitle: 'اختر تصميم الأيقونات في القائمة الرئيسية والمختصرات',
      bgAdhanTitle: 'تمكين شاشة الأذان في الخلفية',
      bgAdhanSubtitle: 'إظهار شاشة الأذان التلقائية بالصوت الحقيقي للمؤذن عند دخول وقت الصلاة مع إبقاء التنبيه جاهزاً',
      onLabel: 'مفعّل',
      offLabel: 'افتراضي',
    },
    fr: {
      fontFamilyTitle: 'Police arabe & lisibilité',
      lightingTitle: 'Éclairage & confort visuel',
      brightnessLabel: 'Luminosité',
      presetDaylight: 'Naturelle',
      presetWarm: 'Chaude (Ambre)',
      presetSoft: 'Douce',
      androidTitle: 'Proportions Confort Android / Mobile',
      androidSubtitle: 'Mise en page compacte optimisée pour les écrans de téléphone',
      iconStyleTitle: 'Style des icônes de l’application',
      iconStyleSubtitle: 'Personnalisez la forme des icônes des sections',
      bgAdhanTitle: 'Écran d’Adhan en arrière-plan',
      bgAdhanSubtitle: 'Affiche automatiquement l’écran d’Adhan avec la voix réelle du muezzin à l’heure de la prière',
      onLabel: 'Activé',
      offLabel: 'Standard',
    },
    en: {
      fontFamilyTitle: 'Arabic Font Style & Clarity',
      lightingTitle: 'Lighting & Eye Comfort',
      brightnessLabel: 'Screen Brightness',
      presetDaylight: 'Daylight',
      presetWarm: 'Warm Amber',
      presetSoft: 'Soft Dim',
      androidTitle: 'Android & Mobile Comfort Proportions',
      androidSubtitle: 'Compact centered layout with ergonomic spacing for handheld screens',
      iconStyleTitle: 'App Icon Style',
      iconStyleSubtitle: 'Customize section badge shapes across menus & directory',
      bgAdhanTitle: 'Enable Background Adhan Screen',
      bgAdhanSubtitle: 'Keep Adhan trigger ready and launch full-screen authentic muezzin call on prayer time',
      onLabel: 'On',
      offLabel: 'Standard',
    },
  }[language];

  const lightingPresets: { id: LightingPreset; label: string }[] = [
    { id: 'daylight', label: ctrlLabels.presetDaylight },
    { id: 'warm', label: ctrlLabels.presetWarm },
    { id: 'soft', label: ctrlLabels.presetSoft },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.drawer.title}
    >
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div
        className="relative w-full sm:max-w-2xl rounded-3xl p-4 sm:p-6 flex flex-col max-h-[90vh] overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-subtle)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.32)',
        }}
      >
        {(() => {
          const settingsTabs = [
            { id: 'adhan' as const, ar: 'الأذان والتنبيه', en: 'Adhan', icon: <Radio className="w-3.5 h-3.5" /> },
            { id: 'sound' as const, ar: 'الصوت والقرآن', en: 'Audio', icon: <Volume2 className="w-3.5 h-3.5" /> },
            { id: 'fonts' as const, ar: isDeveloper ? 'الخطوط والإهداء' : 'الخطوط واللغة', en: isDeveloper ? 'Fonts & Gift' : 'Fonts', icon: <Type className="w-3.5 h-3.5" /> },
            { id: 'visuals' as const, ar: 'الأجواء و3D', en: '3D & Glow', icon: <Sparkles className="w-3.5 h-3.5" /> },
            { id: 'mosque' as const, ar: 'خلفيات المسجد', en: 'Mosque', icon: <ImageIcon className="w-3.5 h-3.5" /> },
            { id: 'icons' as const, ar: 'الأيقونات والقوائم', en: 'Icons & Nav', icon: <Shapes className="w-3.5 h-3.5" /> },
            { id: 'mushaf' as const, ar: 'المصحف والقبلة', en: 'Mushaf', icon: <BookText className="w-3.5 h-3.5" /> },
            { id: 'tickers' as const, ar: 'الأخبار والنسخ', en: 'News & Data', icon: <Sliders className="w-3.5 h-3.5" /> },
          ];
          const currentTabMeta = settingsTabs.find((item) => item.id === activeSettingsTab) || settingsTabs[0];

          if (!showShortcutsPanel) {
            return (
              <div
                className="flex items-center justify-between gap-2 pb-3 shrink-0"
                style={{ borderBottom: '1px solid var(--border-subtle)' }}
              >
                <button
                  type="button"
                  onClick={() => setShowShortcutsPanel(true)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-transform active:scale-[0.98]"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <span>{language === 'ar' ? '→ رجوع لقائمة الإعدادات' : '← All Settings'}</span>
                </button>
                <div className="flex items-center gap-1.5 text-sm font-black truncate min-w-0" style={{ color: 'var(--text-primary)' }}>
                  {currentTabMeta.icon}
                  <span className="truncate">{language === 'ar' ? currentTabMeta.ar : currentTabMeta.en}</span>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.actions.close}
                  className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            );
          }

          const proGroups: {
            titleAr: string;
            titleEn: string;
            items: {
              id: typeof activeSettingsTab;
              ar: string;
              en: string;
              descAr: string;
              descEn: string;
              keywords: string;
              badgeColor: string;
              icon: React.ReactNode;
              scrollToDedication?: boolean;
            }[];
          }[] = [
            {
              titleAr: 'الصلاة والأذان والصوت',
              titleEn: 'Prayer, Adhan & Audio',
              items: [
                {
                  id: 'adhan',
                  ar: 'الأذان والتنبيهات الهاتفية',
                  en: 'Adhan & Phone Alerts',
                  descAr: 'المؤذن الافتراضي، التكرار، العمل بالخلفية وإشعارات الهاتف',
                  descEn: 'Default muezzin, auto-stop preview & background alerts',
                  keywords: 'اذان أذان تنبيه صلاة إقامة اشعار إشعار هاتف مؤذن',
                  badgeColor: '#D97706',
                  icon: <Radio className="w-4 h-4 text-white" />,
                },
                {
                  id: 'sound',
                  ar: 'الصوت ومستوى القرآن والنغمات',
                  en: 'Sound, Volume & Chimes',
                  descAr: 'مستويات الصوت المستقلة، نغمة هاتف مخصصة ومعاينة سريعة',
                  descEn: 'Independent volume sliders & custom tones',
                  keywords: 'صوت نغمة قران قرآن تلاوة مستوى نغمات هزاز',
                  badgeColor: '#059669',
                  icon: <Volume2 className="w-4 h-4 text-white" />,
                },
              ],
            },
            {
              titleAr: 'المظهر والثيمات والمسجد',
              titleEn: 'Appearance & Mosque',
              items: [
                {
                  id: 'mosque',
                  ar: 'خلفيات المسجد والساحات الحية',
                  en: 'Mosque Sky & Courtyards',
                  descAr: 'ساحات الحرمين والجامع الأعظم، الهلال، السحب والمطر',
                  descEn: 'Living courtyard backdrops & atmospheric sky',
                  keywords: 'مسجد خلفيات هلال حركة طيور ساحة غيوم مطر',
                  badgeColor: '#0284C7',
                  icon: <ImageIcon className="w-4 h-4 text-white" />,
                },
                {
                  id: 'visuals',
                  ar: 'الأجواء التفاعلية والإضاءة 3D',
                  en: '3D Glow & Eye Comfort',
                  descAr: 'سطوع الشاشة، الإضاءة الدافئة، التأثيرات الزجاجية والبصرية',
                  descEn: 'Lighting presets, glassmorphism & 3D accents',
                  keywords: 'اضاءة إضاءة ثري دي 3d اجواء أجواء سطوع نجوم مظهر',
                  badgeColor: '#7C3AED',
                  icon: <Sparkles className="w-4 h-4 text-white" />,
                },
                {
                  id: 'icons',
                  ar: 'الأيقونات والشريط السفلي والقوائم',
                  en: 'Icons & Bottom Navigation',
                  descAr: 'شكل وألوان الأيقونات وترتيب أقسام الشريط السفلي',
                  descEn: 'Icon styles, colors & customizable nav bar',
                  keywords: 'ايقونات أيقونات شريط تنقل قائمة الوان أيقونة',
                  badgeColor: '#0F766E',
                  icon: <Shapes className="w-4 h-4 text-white" />,
                },
              ],
            },
            {
              titleAr: 'المصحف والقراءة والمحتوى',
              titleEn: 'Mushaf, Fonts & Reading',
              items: [
                {
                  id: 'mushaf',
                  ar: 'المصحف الشريف والقبلة',
                  en: 'Mushaf & Qibla Settings',
                  descAr: 'لون ورق المصحف، الحواف والزخارف وخيارات بوصلة القبلة',
                  descEn: 'Paper themes, illuminated borders & compass options',
                  keywords: 'مصحف ورش حفص قبلة تجويد صفحات ورق إطار',
                  badgeColor: '#B45309',
                  icon: <BookText className="w-4 h-4 text-white" />,
                },
                {
                  id: 'fonts',
                  ar: isDeveloper ? 'الخطوط واللغة واستوديو الإهداء' : 'الخطوط واللغة وحجم النص',
                  en: isDeveloper ? 'Fonts, Language & Dedication' : 'Fonts, Language & Text Size',
                  descAr: isDeveloper ? 'نوع الخط العربي، حجم القراءة وتخصيص خلفية الإهداء' : 'نوع الخط العربي، حجم القراءة ولغة الواجهة',
                  descEn: 'Arabic font family, reading scale & interface language',
                  keywords: 'اهداء إهداء خلفية اطار إطار خط خطوط الوان ألوان زخرفة صدقة لغة عربية',
                  badgeColor: '#BE185D',
                  icon: <Type className="w-4 h-4 text-white" />,
                },
              ],
            },
            {
              titleAr: 'الأخبار والبيانات والنظام',
              titleEn: 'News, Backup & System',
              items: [
                {
                  id: 'tickers',
                  ar: 'شريط الأخبار والنسخ الاحتياطي',
                  en: 'News Ticker & Backup',
                  descAr: 'ضبط شريط الأخبار العاجلة، تصدير واستيراد إعداداتك',
                  descEn: 'Ticker preferences, data export & restore',
                  keywords: 'اخبار أخبار شريط نسخ احتياطي تصدير استيراد نظام',
                  badgeColor: '#334155',
                  icon: <Sliders className="w-4 h-4 text-white" />,
                },
              ],
            },
          ];

          const normalizedQ = settingsSearchQuery.trim().toLowerCase();

          return (
            <div className="overflow-y-auto flex-1 min-h-0 flex flex-col">
              {/* Pro Settings Header */}
              <div
                className="flex items-center justify-between gap-3 pb-3 shrink-0"
                style={{ borderBottom: '1px solid var(--border-subtle)' }}
              >
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-black truncate">{t.drawer.title}</h2>
                  <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                    {language === 'ar'
                      ? 'مركز التحكم الذكي · اختر قسماً ليفتح بكامل الشاشة'
                      : 'Smart control center · Tap any section to open full view'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.actions.close}
                  className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Search Bar */}
              <div className="py-3 shrink-0">
                <div className="relative">
                  <Search
                    className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                    style={{ color: 'var(--text-muted)' }}
                  />
                  <input
                    type="text"
                    value={settingsSearchQuery}
                    onChange={(e) => setSettingsSearchQuery(e.target.value)}
                    placeholder={
                      language === 'ar'
                        ? 'ابحث في الإعدادات (الأذان، الصوت، المصحف، الثيمات، الإهداء...)'
                        : 'Search settings...'
                    }
                    className="w-full min-h-[42px] ps-10 pe-9 rounded-2xl text-xs font-semibold outline-none"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  />
                  {settingsSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setSettingsSearchQuery('')}
                      className="absolute top-1/2 -translate-y-1/2 end-2.5 text-sm font-bold px-1.5 py-0.5 rounded cursor-pointer"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>

              {/* Smart Quick Cards Row (4K Gallery & Phone Adhan Setup) */}
              {!normalizedQ && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pb-3.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setThemesPopupOpen(true)}
                    className="min-h-[54px] px-3.5 py-2.5 rounded-2xl flex items-center gap-3 text-start cursor-pointer transition-transform active:scale-[0.98] shadow-sm"
                    style={{
                      background: 'linear-gradient(135deg, var(--accent-primary), #0f766e)',
                      color: '#FFFFFF',
                    }}
                  >
                    <span className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                      <Palette className="w-4.5 h-4.5 text-amber-200" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-extrabold truncate">
                        {language === 'ar' ? 'معرض الثيمات 4K والأيقونات' : '4K Themes & Icons'}
                      </div>
                      <div className="text-[10px] text-white/80 truncate">
                        {language === 'ar' ? 'تخصيص الألوان والمظهر بضغطة واحدة' : '115+ curated themes'}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPhoneSetupModalOpen(true)}
                    className="min-h-[54px] px-3.5 py-2.5 rounded-2xl flex items-center gap-3 text-start cursor-pointer transition-transform active:scale-[0.98] shadow-sm"
                    style={{
                      background: 'linear-gradient(135deg, #d97706, #b45309)',
                      color: '#FFFFFF',
                    }}
                  >
                    <span className="w-9 h-9 rounded-xl bg-black/15 flex items-center justify-center shrink-0">
                      <Smartphone className="w-4.5 h-4.5 text-white" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-extrabold truncate">
                        {language === 'ar' ? 'تمكين الأذان وإعدادات الهاتف' : 'Phone Adhan Setup'}
                      </div>
                      <div className="text-[10px] text-white/85 truncate">
                        {language === 'ar' ? 'الإشعارات، البطارية والعمل بالخلفية' : 'Background & battery'}
                      </div>
                    </div>
                  </button>
                </div>
              )}

              {/* Grouped Smartphone-Style Settings Directory */}
              <div className="space-y-4 pb-3">
                {proGroups.map((group) => {
                  const visibleItems = normalizedQ
                    ? group.items.filter(
                        (it) =>
                          it.keywords.includes(normalizedQ) ||
                          it.ar.toLowerCase().includes(normalizedQ) ||
                          it.en.toLowerCase().includes(normalizedQ) ||
                          it.descAr.toLowerCase().includes(normalizedQ)
                      )
                    : group.items;
                  if (visibleItems.length === 0) return null;
                  return (
                    <div key={group.titleAr} className="space-y-1.5">
                      <div
                        className="px-2 text-[11px] font-extrabold tracking-wide"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {language === 'ar' ? group.titleAr : group.titleEn}
                      </div>
                      <div
                        className="rounded-2xl overflow-hidden divide-y"
                        style={{
                          backgroundColor: 'var(--bg-surface-alt)',
                          border: '1px solid var(--border-subtle)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        {visibleItems.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              stopAdhanPlayback();
                              setActiveSettingsTab(item.id);
                              setSettingsSearchQuery('');
                              setShowShortcutsPanel(false);
                            }}
                            className="w-full px-3.5 py-3 flex items-center gap-3 text-start cursor-pointer transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                            style={{ borderColor: 'var(--border-subtle)' }}
                          >
                            <span
                              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs"
                              style={{ backgroundColor: item.badgeColor }}
                            >
                              {item.icon}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div
                                className="text-xs sm:text-sm font-extrabold truncate"
                                style={{ color: 'var(--text-primary)' }}
                              >
                                {language === 'ar' ? item.ar : item.en}
                              </div>
                              <div
                                className="text-[11px] truncate mt-0.5"
                                style={{ color: 'var(--text-muted)' }}
                              >
                                {language === 'ar' ? item.descAr : item.descEn}
                              </div>
                            </div>
                            <span
                              className="text-lg font-bold leading-none shrink-0 px-1"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              {language === 'ar' ? '‹' : '›'}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
                {isDeveloper && !normalizedQ && (
                  <button
                    type="button"
                    onClick={() => {
                      stopAdhanPlayback();
                      setActiveSettingsTab('fonts');
                      setShowShortcutsPanel(false);
                      window.setTimeout(() => {
                        dedicationStudioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }, 120);
                    }}
                    className="w-full px-3.5 py-3 rounded-2xl flex items-center justify-between gap-2 text-xs font-extrabold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--gold-soft)',
                      color: 'var(--accent-gold)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <span>{language === 'ar' ? 'فتح استوديو خلفية وإطار الإهداء مباشرة' : 'Open Dedication Studio'}</span>
                    <span>{language === 'ar' ? '‹' : '›'}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })()}

        {/* Active Category Body (hidden while browsing shortcuts menu so selected setting fills modal cleanly) */}
        {!showShortcutsPanel && (
        <div ref={scrollAreaRef} className="overflow-y-auto flex-1 pt-3 pe-0.5 space-y-4">
        {activeSettingsTab === 'adhan' && (
          <div className="space-y-3">
            {/* Instant Adhan & Background Mode Toggle right at the top (Zero Scrolling!) */}
            <div
              className="p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-2.5"
              style={{
                background: bgAdhanEnabled
                  ? 'linear-gradient(135deg, color-mix(in srgb, var(--accent-primary) 16%, var(--bg-surface-alt)), var(--bg-surface))'
                  : 'var(--bg-surface-alt)',
                border: `1.5px solid ${bgAdhanEnabled ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
              }}
            >
              <div className="min-w-0 flex-1">
                <div className="text-xs sm:text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                  {language === 'ar' ? 'الأذان التلقائي والعمل في الخلفية' : 'Auto Adhan & Background Mode'}
                </div>
                <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'ar'
                    ? 'فعّله ليؤذن التطبيق تلقائياً ويُبقي التنبيهات جاهزة'
                    : 'Keep Adhan & prayer alerts ready automatically'}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {onTestAdhanNow && (
                  <button
                    type="button"
                    onClick={onTestAdhanNow}
                    className="min-h-[38px] px-3 rounded-xl text-[11px] font-bold cursor-pointer whitespace-nowrap"
                    style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)', border: '1px solid var(--accent-gold)' }}
                  >
                    {language === 'ar' ? 'تجربة الأذان' : 'Test'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onToggleBgAdhan}
                  className="min-h-[38px] px-4 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: bgAdhanEnabled ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: bgAdhanEnabled ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {bgAdhanEnabled
                    ? language === 'ar' ? 'مفعّل ✓' : 'On ✓'
                    : language === 'ar' ? 'تفعيل' : 'Enable'}
                </button>
              </div>
            </div>

            <PhoneNotificationEnablerCard
              language={language}
              wakeLockEnabled={Boolean(reminderSettings?.wakeLockEnabled)}
              onToggleWakeLock={
                onUpdateReminderSettings
                  ? () =>
                      onUpdateReminderSettings({
                        wakeLockEnabled: !reminderSettings?.wakeLockEnabled,
                      })
                  : undefined
              }
              compact
            />
          </div>
        )}

        {/* 1. Language Selector */}
        {activeSettingsTab === 'fonts' && (
        <>
        <div className="mt-5">
          <div className="text-sm font-semibold mb-2.5" style={{ color: 'var(--text-secondary)' }}>
            {t.drawer.languageTitle}
          </div>
          <div
            className="grid grid-cols-3 gap-1.5 p-1.5 rounded-xl"
            style={{ backgroundColor: 'var(--bg-surface-alt)' }}
          >
            {LANGUAGES.map((lang) => {
              const active = lang.id === language;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => onSelectLanguage(lang.id)}
                  className="min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-150"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  }}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 1A-2. Numeral Format Selector (French 0-9 Default vs Arabic ٠-٩) */}
        <div className="mt-4">
          <div className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
            {language === 'ar'
              ? 'صيغة الأرقام في كامل التطبيق (التاريخ، المواقيت، التسبيح، المصحف)'
              : language === 'fr'
                ? 'Format des chiffres (0-9 par défaut ou ٠-٩)'
                : 'Application Numeral Format'}
          </div>
          <div
            className="grid grid-cols-2 gap-1.5 p-1.5 rounded-xl"
            style={{ backgroundColor: 'var(--bg-surface-alt)' }}
          >
            {(
              [
                {
                  id: 'french' as DigitStyle,
                  titleAr: 'أرقام فرنسية (0 1 2 3 4 5)',
                  titleFr: 'Chiffres occidentaux (0 1 2 3)',
                  titleEn: 'French / Western (0 1 2 3)',
                },
                {
                  id: 'arabic' as DigitStyle,
                  titleAr: 'أرقام عربية (٠ ١ ٢ ٣ ٤ ٥)',
                  titleFr: 'Chiffres arabes (٠ ١ ٢ ٣)',
                  titleEn: 'Arabic Indic (٠ ١ ٢ ٣)',
                },
              ]
            ).map((opt) => {
              const active = digitStyleState === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateDigitStyleChoice(opt.id)}
                  className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  }}
                >
                  {language === 'ar' ? opt.titleAr : language === 'fr' ? opt.titleFr : opt.titleEn}
                </button>
              );
            })}
          </div>
        </div>
        </>
        )}

        {/* 1B. Central Volume Control Panel (Master + Notifications + Adhan + Quran/Adhkar + Media) */}
        {activeSettingsTab === 'sound' && (
        <div
          ref={volumeSectionRef}
          className="space-y-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              <Volume2 className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              <span>
                {language === 'ar'
                  ? 'التحكم في مستوى الصوت (رفع وخفض الصوت)'
                  : language === 'fr'
                    ? 'Contrôle du Volume Audio'
                    : 'Audio Volume Control (Master & Channels)'}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => updateAudioVolumeSettings({ isMuted: !volumeSettings.isMuted })}
                className="min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1"
                style={{
                  backgroundColor: volumeSettings.isMuted ? '#DC2626' : 'var(--bg-surface-alt)',
                  color: volumeSettings.isMuted ? '#FFFFFF' : 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {volumeSettings.isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume1 className="w-3.5 h-3.5" />}
                <span>
                  {volumeSettings.isMuted
                    ? language === 'ar'
                      ? 'إلغاء الكتم'
                      : 'Unmute'
                    : language === 'ar'
                      ? 'كتم الكل'
                      : 'Mute All'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => resetAudioVolumeSettings()}
                title={language === 'ar' ? 'استعادة مستويات الصوت الافتراضية' : 'Reset Volume'}
                className="min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-semibold flex items-center gap-1"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <RotateCcw className="w-3 h-3" />
                <span>{language === 'ar' ? 'افتراضي' : 'Reset'}</span>
              </button>
            </div>
          </div>

          <div
            className="p-3.5 rounded-2xl space-y-3.5"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {/* Master Volume + Quick Presets */}
            <div className="space-y-2 pb-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
                  {language === 'ar' ? 'مستوى الصوت العام للتطبيق' : 'Master Volume'}
                </span>
                <span className="font-mono font-bold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                  {volumeSettings.isMuted ? (language === 'ar' ? 'مكتوم' : 'Muted') : `${formatDigits(volumeSettings.masterVolume)}%`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustChannelVolume('masterVolume', -10)}
                  aria-label={language === 'ar' ? 'خفض الصوت العام' : 'Decrease Master Volume'}
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={volumeSettings.isMuted ? 0 : volumeSettings.masterVolume}
                  onChange={(e) => updateAudioVolumeSettings({ masterVolume: Number(e.target.value), isMuted: false })}
                  aria-label={language === 'ar' ? 'مستوى الصوت العام' : 'Master Volume Slider'}
                  className="flex-1 accent-sky-600 cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => adjustChannelVolume('masterVolume', 10)}
                  aria-label={language === 'ar' ? 'رفع الصوت العام' : 'Increase Master Volume'}
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {[
                  { label: language === 'ar' ? 'هادئ ٢٥٪' : 'Quiet 25%', val: 25 },
                  { label: language === 'ar' ? 'متوسط ٥٠٪' : 'Mid 50%', val: 50 },
                  { label: language === 'ar' ? 'متوازن ٨٠٪' : 'Balanced 80%', val: 80 },
                  { label: language === 'ar' ? 'أقصى ١٠٠٪' : 'Max 100%', val: 100 },
                ].map((preset) => {
                  const active = !volumeSettings.isMuted && volumeSettings.masterVolume === preset.val;
                  return (
                    <button
                      key={preset.val}
                      type="button"
                      onClick={() => updateAudioVolumeSettings({ masterVolume: preset.val, isMuted: false })}
                      className="min-h-[30px] px-1.5 py-1 rounded-lg text-[10px] font-bold transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Individual Channels */}
            {(
              [
                {
                  key: 'notificationsVolume',
                  channel: 'notifications',
                  label: language === 'ar' ? 'صوت التنبيهات والمنبه والسبحة ونغمة الهاتف' : 'Notifications, Alarms & Tasbeeh',
                  canTest: true,
                },
                {
                  key: 'adhanVolume',
                  channel: 'adhan',
                  label: language === 'ar' ? 'صوت الأذان والمؤذنين' : 'Adhan & Muezzin Voices',
                  canTest: true,
                },
                {
                  key: 'quranAdhkarVolume',
                  channel: 'quranAdhkar',
                  label: language === 'ar' ? 'صوت تلاوة القرآن الكريم والأذكار' : 'Quran Recitation & Adhkar',
                  canTest: true,
                },
                {
                  key: 'mediaVolume',
                  channel: 'media',
                  label: language === 'ar' ? 'صوت القنوات المباشرة والراديو' : 'Live TV & Radio Streams',
                  canTest: false,
                },
              ] as const
            ).map((ch) => (
              <div key={ch.key} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                    {ch.label}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    {ch.canTest && (
                      <button
                        type="button"
                        onClick={() => handleTestChannelSound(ch.channel)}
                        className="px-2 py-0.5 rounded-lg text-[10px] font-bold"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                      >
                        {language === 'ar' ? 'تجربة' : 'Test'}
                      </button>
                    )}
                    <span className="font-mono font-bold tabular-nums w-9 text-end" style={{ color: 'var(--accent-gold)' }}>
                      {formatDigits(volumeSettings[ch.key])}%
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustChannelVolume(ch.key, -10)}
                    aria-label={`${ch.label} -`}
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={volumeSettings[ch.key]}
                    onChange={(e) => updateAudioVolumeSettings({ [ch.key]: Number(e.target.value), isMuted: false })}
                    aria-label={ch.label}
                    className="flex-1 accent-sky-600 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => adjustChannelVolume(ch.key, 10)}
                    aria-label={`${ch.label} +`}
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        )}

        {/* 2. Arabic Font Family & Size */}
        {activeSettingsTab === 'fonts' && (
        <>
        <div ref={fontsSectionRef} className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
            <Type className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
            <span>{ctrlLabels.fontFamilyTitle}</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {ARABIC_FONTS.map((font) => {
              const active = font.id === arabicFont;
              return (
                <button
                  key={font.id}
                  type="button"
                  onClick={() => onChangeArabicFont(font.id)}
                  className="p-2.5 rounded-2xl text-start transition-all"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                    border: `1.5px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <div className="text-xs font-bold" style={{ color: active ? 'var(--accent-primary)' : 'var(--text-primary)' }}>
                    {font.label[language]}
                  </div>
                  <div
                    dir="rtl"
                    className="mt-1 text-sm truncate"
                    style={{ fontFamily: font.cssFamily, color: 'var(--text-secondary)' }}
                  >
                    {font.sample}
                  </div>
                </button>
              );
            })}
          </div>

          {onChangeMushafFontFamily && (
            <div className="pt-2 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                <BookOpen className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
                <span>
                  {language === 'ar'
                    ? `خط صفحات المصحف الشريف (${formatDigits(ARABIC_FONTS.length)} خطاً)`
                    : language === 'fr'
                      ? `Police dédiée au Mushaf (${ARABIC_FONTS.length} polices)`
                      : `Dedicated Mushaf Font (${ARABIC_FONTS.length} Fonts)`}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {ARABIC_FONTS.map((font) => {
                  const active = font.id === mushafFontFamily;
                  return (
                    <button
                      key={`mushaf-${font.id}`}
                      type="button"
                      onClick={() => onChangeMushafFontFamily(font.id)}
                      className="p-2 rounded-xl text-start transition-all"
                      style={{
                        backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                        border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      <div className="text-[11px] font-bold truncate" style={{ color: active ? 'var(--accent-primary)' : 'var(--text-primary)' }}>
                        {font.label[language]}
                      </div>
                      <div dir="rtl" className="text-xs truncate" style={{ fontFamily: font.cssFamily, color: 'var(--text-secondary)' }}>
                        {font.sample}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between gap-4 mb-2">
              <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {t.drawer.fontSizeTitle}
              </span>
              <span className="text-xs font-arabic-serif" style={{ color: 'var(--text-muted)' }}>
                بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
              </span>
            </div>

            <div
              className="grid grid-cols-4 gap-1.5 p-1.5 rounded-xl"
              style={{ backgroundColor: 'var(--bg-surface-alt)' }}
            >
              {fontOptions.map((opt) => {
                const active = opt.id === fontScale;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeFontScale(opt.id)}
                    className="min-h-[42px] px-2 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-150"
                    style={{
                      backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                      color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                      boxShadow: active ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dedication & Decorative Gift Frame Studio — Developer Only */}
          {isDeveloper && (
          <div
            ref={dedicationStudioRef}
            className="p-3.5 rounded-2xl space-y-3.5"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-extrabold flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
                <Gift className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                <span>
                  {language === 'ar'
                    ? 'استوديو خلفية وإطار الإهداء والصدقة الجارية'
                    : 'Dedication Backdrop, Frame & Typography Studio'}
                </span>
              </span>
              <button
                type="button"
                onClick={() =>
                  updateDedicationCfg({
                    fontScale: 'md',
                    fontFamily: 'amiri',
                    frameOrnament: 'andalusi_gold',
                    backdropStyle: 'auto',
                    borderThickness: 'medium',
                    showCornerArabesques: true,
                    showShimmerGlow: true,
                    accentColorHex: '#D97706',
                    customBgColorHex: '',
                    customTextColorHex: '',
                    customBadgeText: '',
                    senderName: '',
                    recipientName: '',
                  })
                }
                className="text-[11px] font-bold px-2.5 py-1 rounded-lg cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {language === 'ar' ? 'استعادة الافتراضي ↺' : 'Reset'}
              </button>
            </div>

            {/* Live Mini Preview of Dedication Card */}
            {(() => {
              const selectedOrn = GIFT_FRAME_ORNAMENT_OPTIONS.find(
                (o) => o.id === (dedicationCfg.frameOrnament || 'andalusi_gold')
              );
              const activeBackdropId: DedicationBackdropId =
                dedicationCfg.backdropStyle && dedicationCfg.backdropStyle !== 'auto'
                  ? dedicationCfg.backdropStyle
                  : selectedOrn?.suggestedBackdrop || 'auto';
              const activeBackdrop = DEDICATION_BACKDROP_PRESETS.find((b) => b.id === activeBackdropId);
              const previewAccent = dedicationCfg.accentColorHex || activeBackdrop?.defaultAccent || '#D97706';
              const customBg = dedicationCfg.customBgColorHex?.trim() || '';
              const previewBg = customBg
                ? `linear-gradient(135deg, ${customBg} 0%, color-mix(in srgb, ${customBg} 80%, ${previewAccent} 20%) 100%)`
                : activeBackdrop?.bgCss || 'var(--bg-surface)';
              const previewText =
                dedicationCfg.customTextColorHex?.trim() ||
                activeBackdrop?.defaultTextColor ||
                (activeBackdrop?.isDark ? '#F8FAFC' : 'var(--text-primary)');
              const glyph = selectedOrn?.cornerGlyph || '❖';
              const previewFontCss =
                ARABIC_FONTS.find((f) => f.id === dedicationCfg.fontFamily)?.cssFamily ||
                "'Amiri', serif";
              const bThick = dedicationCfg.borderThickness || 'medium';
              return (
                <div
                  className="relative rounded-2xl p-3 text-center overflow-hidden transition-all"
                  style={{
                    background: previewBg,
                    border: `${bThick === 'thin' ? '1.5px' : bThick === 'ornate' ? '3.5px' : '2.5px'} ${bThick === 'ornate' ? 'double' : 'solid'} ${previewAccent}`,
                  }}
                >
                  {dedicationCfg.showCornerArabesques !== false && dedicationCfg.frameOrnament !== 'minimal_elegance' && (
                    <>
                      <span className="absolute top-1.5 right-2.5 text-xs font-bold opacity-85" style={{ color: previewAccent }}>{glyph}</span>
                      <span className="absolute top-1.5 left-2.5 text-xs font-bold opacity-85" style={{ color: previewAccent }}>{glyph}</span>
                    </>
                  )}
                  <div className="text-[10px] font-extrabold mb-0.5" style={{ color: previewAccent }}>
                    ✦ {dedicationCfg.customBadgeText?.trim() || 'معاينة لوحة الإهداء المباشرة'} ✦
                  </div>
                  <div
                    className="text-sm font-bold leading-relaxed"
                    style={{ color: previewText, fontFamily: previewFontCss }}
                  >
                    {dedicationCfg.recipientName?.trim()
                      ? `إهداء إلى: ${dedicationCfg.recipientName.trim()}`
                      : 'صدقةً جاريةً عن روحَي عبد الله وعبد الكريم رحمهما الله'}
                  </div>
                </div>
              );
            })()}

            {/* 1. 14 Rich Backdrop Presets */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                {language === 'ar'
                  ? `١. اختر خلفية لوحة الإهداء (${formatDigits(DEDICATION_BACKDROP_PRESETS.length)} خلفية):`
                  : `1. Dedication Backdrop (${DEDICATION_BACKDROP_PRESETS.length}):`}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {DEDICATION_BACKDROP_PRESETS.map((bg) => {
                  const active = (dedicationCfg.backdropStyle || 'auto') === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() =>
                        updateDedicationCfg({
                          backdropStyle: bg.id,
                          customBgColorHex: '',
                          accentColorHex: bg.defaultAccent,
                        })
                      }
                      className="min-h-[42px] px-2.5 py-1.5 rounded-xl text-[10px] font-extrabold flex items-center gap-2 text-start transition cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-primary)' : 'var(--text-primary)',
                        border: active ? '1.5px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                      }}
                    >
                      <span
                        className="w-5 h-5 rounded-lg shrink-0 border border-black/15 shadow-xs"
                        style={{ background: bg.bgCss }}
                      />
                      <span className="truncate">{language === 'ar' ? bg.labelAr : bg.labelEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. 16 Ornate Gift Frame Styles */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                {language === 'ar'
                  ? `٢. اختر نوع الإطار والزخرفة (${formatDigits(GIFT_FRAME_ORNAMENT_OPTIONS.length)} إطاراً):`
                  : `2. Ornate Frame (${GIFT_FRAME_ORNAMENT_OPTIONS.length}):`}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {GIFT_FRAME_ORNAMENT_OPTIONS.map((fr) => {
                  const active = (dedicationCfg.frameOrnament || 'andalusi_gold') === fr.id;
                  return (
                    <button
                      key={fr.id}
                      type="button"
                      onClick={() =>
                        updateDedicationCfg({
                          frameOrnament: fr.id,
                          accentColorHex: fr.accentHex,
                        })
                      }
                      className="min-h-[36px] px-2 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        border: `1.5px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      <span>{fr.cornerGlyph}</span>
                      <span className="truncate">{language === 'ar' ? fr.labelAr : fr.labelEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Colors Studio (Frame Accent, Background Color, Text Color) */}
            <div className="space-y-2 rounded-xl p-2.5 border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
              <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                {language === 'ar' ? '٣. ألوان الإطار والخلفية والخط:' : '3. Frame, Background & Text Colors:'}
              </div>

              {/* Frame & Ornament Color */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'ar' ? 'لون الإطار:' : 'Frame:'}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {['#D97706', '#059669', '#0284C7', '#BE123C', '#7C3AED', '#B45309', '#0F766E', '#F59E0B'].map((hex) => (
                    <button
                      key={`acc-${hex}`}
                      type="button"
                      onClick={() => updateDedicationCfg({ accentColorHex: hex })}
                      className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                        (dedicationCfg.accentColorHex || '').toLowerCase() === hex.toLowerCase()
                          ? 'scale-110 border-[var(--text-primary)]'
                          : 'border-white/70'
                      }`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Accent ${hex}`}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label="Custom Frame Accent Color"
                    value={dedicationCfg.accentColorHex || '#D97706'}
                    onChange={(e) => updateDedicationCfg({ accentColorHex: e.target.value })}
                    className="w-7 h-7 rounded-lg cursor-pointer border-0 bg-transparent"
                  />
                </div>
              </div>

              {/* Custom Background Color */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'ar' ? 'لون الخلفية:' : 'Background:'}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {['#FFFBEB', '#ECFDF5', '#EFF6FF', '#FFF1F2', '#0B1120', '#1E1B4B', '#042F2E', '#291D0E'].map((hex) => (
                    <button
                      key={`bg-${hex}`}
                      type="button"
                      onClick={() => updateDedicationCfg({ customBgColorHex: hex })}
                      className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                        (dedicationCfg.customBgColorHex || '').toLowerCase() === hex.toLowerCase()
                          ? 'scale-110 border-[var(--accent-primary)]'
                          : 'border-slate-300'
                      }`}
                      style={{ backgroundColor: hex }}
                      aria-label={`BG ${hex}`}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label="Custom Background Color"
                    value={dedicationCfg.customBgColorHex || '#FFFBEB'}
                    onChange={(e) => updateDedicationCfg({ customBgColorHex: e.target.value })}
                    className="w-7 h-7 rounded-lg cursor-pointer border-0 bg-transparent"
                  />
                  {dedicationCfg.customBgColorHex && (
                    <button
                      type="button"
                      onClick={() => updateDedicationCfg({ customBgColorHex: '' })}
                      className="text-[10px] font-bold px-2 py-0.5 rounded bg-[var(--bg-surface-alt)] text-[var(--text-muted)] cursor-pointer"
                    >
                      تلقائي
                    </button>
                  )}
                </div>
              </div>

              {/* Custom Text Color */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'ar' ? 'لون النص:' : 'Text Color:'}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {['#0F172A', '#291D0E', '#064E3B', '#1E3A8A', '#881337', '#F8FAFC', '#FEF08A'].map((hex) => (
                    <button
                      key={`txt-${hex}`}
                      type="button"
                      onClick={() => updateDedicationCfg({ customTextColorHex: hex })}
                      className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                        (dedicationCfg.customTextColorHex || '').toLowerCase() === hex.toLowerCase()
                          ? 'scale-110 border-[var(--accent-primary)]'
                          : 'border-slate-300'
                      }`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Text ${hex}`}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label="Custom Text Color"
                    value={dedicationCfg.customTextColorHex || '#0F172A'}
                    onChange={(e) => updateDedicationCfg({ customTextColorHex: e.target.value })}
                    className="w-7 h-7 rounded-lg cursor-pointer border-0 bg-transparent"
                  />
                  {dedicationCfg.customTextColorHex && (
                    <button
                      type="button"
                      onClick={() => updateDedicationCfg({ customTextColorHex: '' })}
                      className="text-[10px] font-bold px-2 py-0.5 rounded bg-[var(--bg-surface-alt)] text-[var(--text-muted)] cursor-pointer"
                    >
                      تلقائي
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* 4. Font Scale, Border Width & Arabesque Toggles */}
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'sm', ar: 'صغير' },
                  { id: 'md', ar: 'متوسط' },
                  { id: 'lg', ar: 'كبير' },
                  { id: 'xl', ar: 'واسع' },
                ] as const
              ).map((sz) => {
                const active = dedicationCfg.fontScale === sz.id;
                return (
                  <button
                    key={`ded-sz-${sz.id}`}
                    type="button"
                    onClick={() => updateDedicationCfg({ fontScale: sz.id })}
                    className="min-h-[34px] rounded-lg text-[11px] font-bold cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {language === 'ar' ? sz.ar : sz.id.toUpperCase()}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'thin', ar: 'إطار رفيع' },
                    { id: 'medium', ar: 'متوسط' },
                    { id: 'ornate', ar: 'فاخر عريض' },
                  ] as const
                ).map((bw) => (
                  <button
                    key={bw.id}
                    type="button"
                    onClick={() => updateDedicationCfg({ borderThickness: bw.id })}
                    className="min-h-[32px] px-2.5 rounded-lg text-[10px] font-bold cursor-pointer"
                    style={{
                      backgroundColor: (dedicationCfg.borderThickness || 'medium') === bw.id ? 'var(--accent-gold)' : 'var(--bg-surface)',
                      color: (dedicationCfg.borderThickness || 'medium') === bw.id ? '#0F172A' : 'var(--text-secondary)',
                    }}
                  >
                    {bw.ar}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateDedicationCfg({ showCornerArabesques: dedicationCfg.showCornerArabesques === false })}
                  className="min-h-[32px] px-2.5 rounded-lg text-[10px] font-bold cursor-pointer"
                  style={{
                    backgroundColor: dedicationCfg.showCornerArabesques !== false ? 'var(--accent-soft)' : 'var(--bg-surface)',
                    color: dedicationCfg.showCornerArabesques !== false ? 'var(--accent-primary)' : 'var(--text-muted)',
                  }}
                >
                  {language === 'ar' ? 'زوايا مزخرفة ✓' : 'Corners'}
                </button>
                <button
                  type="button"
                  onClick={() => updateDedicationCfg({ showShimmerGlow: dedicationCfg.showShimmerGlow === false })}
                  className="min-h-[32px] px-2.5 rounded-lg text-[10px] font-bold cursor-pointer"
                  style={{
                    backgroundColor: dedicationCfg.showShimmerGlow !== false ? 'var(--gold-soft)' : 'var(--bg-surface)',
                    color: dedicationCfg.showShimmerGlow !== false ? 'var(--accent-gold)' : 'var(--text-muted)',
                  }}
                >
                  {language === 'ar' ? 'وهج مضيء ✦' : 'Glow'}
                </button>
              </div>
            </div>

            {/* 5. Optional Custom Badge, Sender & Recipient */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              <input
                type="text"
                value={dedicationCfg.customBadgeText || ''}
                onChange={(e) => updateDedicationCfg({ customBadgeText: e.target.value })}
                placeholder={language === 'ar' ? 'شارة مخصصة (مثال: صدقة جارية)...' : 'Custom badge...'}
                className="min-h-[36px] px-2.5 rounded-xl text-[11px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
              <input
                type="text"
                value={dedicationCfg.senderName || ''}
                onChange={(e) => updateDedicationCfg({ senderName: e.target.value })}
                placeholder={language === 'ar' ? 'من المهدي (اختياري)...' : 'From (optional)...'}
                className="min-h-[36px] px-2.5 rounded-xl text-[11px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
              <input
                type="text"
                value={dedicationCfg.recipientName || ''}
                onChange={(e) => updateDedicationCfg({ recipientName: e.target.value })}
                placeholder={language === 'ar' ? 'إلى المهدى له (اختياري)...' : 'To (optional)...'}
                className="min-h-[36px] px-2.5 rounded-xl text-[11px] outline-none"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
            </div>

            {/* 6. All 22 Arabic Fonts for Dedication */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                {language === 'ar'
                  ? `٤. خط لوحة الإهداء (${formatDigits(ARABIC_FONTS.length)} خطاً عربياً وأندلسياً):`
                  : `4. Dedication Font (${ARABIC_FONTS.length} Fonts):`}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-52 overflow-y-auto pe-1">
                {ARABIC_FONTS.map((f) => {
                  const active = dedicationCfg.fontFamily === f.id;
                  return (
                    <button
                      key={`ded-font-${f.id}`}
                      type="button"
                      onClick={() => updateDedicationCfg({ fontFamily: f.id })}
                      className="min-h-[40px] px-2.5 py-1.5 rounded-xl text-start transition cursor-pointer flex flex-col justify-center"
                      style={{
                        fontFamily: f.cssFamily,
                        backgroundColor: active ? 'var(--accent-gold)' : 'var(--bg-surface)',
                        color: active ? '#0F172A' : 'var(--text-primary)',
                        border: active ? '1.5px solid var(--accent-gold)' : '1px solid var(--border-subtle)',
                      }}
                    >
                      <span className="text-xs font-extrabold truncate">{f.shortLabel[language]}</span>
                      <span className="text-[10px] opacity-80 truncate">{f.sample}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          )}
        </div>
        </>
        )}

        {/* 3. Lighting, Brightness & Android Proportions */}
        {activeSettingsTab === 'visuals' && (
        <div className="space-y-4">
          {/* Quick 1-Tap Visual & Reading Modes */}
          <div
            className="p-3 rounded-2xl space-y-2"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="text-xs font-extrabold flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
              <Sparkles className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
              <span>{language === 'ar' ? 'أوضاع مظهر سريعة بلمسة واحدة' : 'One-Tap Visual Modes'}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  onSelectTheme('emerald');
                  onChangeLightingPreset('daylight');
                  onChangeBrightnessPct(100);
                }}
                className="min-h-[42px] px-3 py-1.5 rounded-xl text-xs font-bold text-start cursor-pointer transition"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                ☀️ {language === 'ar' ? 'الوضع الإيماني المشرق' : 'Bright Sanctuary'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectTheme('night');
                  onChangeLightingPreset('soft');
                  onChangeBrightnessPct(85);
                }}
                className="min-h-[42px] px-3 py-1.5 rounded-xl text-xs font-bold text-start cursor-pointer transition"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                🌙 {language === 'ar' ? 'وضع القراءة الليلية المريح' : 'Calm Night Reading'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectTheme('amber');
                  onChangeLightingPreset('warm');
                  onChangeBrightnessPct(105);
                }}
                className="min-h-[42px] px-3 py-1.5 rounded-xl text-xs font-bold text-start cursor-pointer transition"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                ✨ {language === 'ar' ? 'الوضع الذهبي الفاخر نهاراً' : 'Crisp Gold Daylight'}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
            <Sun className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
            <span>{ctrlLabels.lightingTitle}</span>
          </div>

          <div
            className="grid grid-cols-3 gap-1.5 p-1.5 rounded-xl"
            style={{ backgroundColor: 'var(--bg-surface-alt)' }}
          >
            {lightingPresets.map((preset) => {
              const active = lightingPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onChangeLightingPreset(preset.id)}
                  className="min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  }}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span style={{ color: 'var(--text-secondary)' }}>{ctrlLabels.brightnessLabel}</span>
              <span className="font-mono font-bold tabular-nums" style={{ color: 'var(--accent-gold)' }}>
                {formatDigits(brightnessPct)}%
              </span>
            </div>
            <input
              type="range"
              min={70}
              max={105}
              step={5}
              value={brightnessPct}
              onChange={(e) => onChangeBrightnessPct(Number(e.target.value))}
              aria-label={ctrlLabels.brightnessLabel}
              className="w-full accent-emerald-700 cursor-pointer"
            />
          </div>

          {/* Android / Mobile Ergonomic Proportions Toggle */}
          <div className="flex items-center justify-between gap-4 pt-1">
            <div className="flex items-start gap-3 min-w-0">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                style={{
                  backgroundColor: androidCompact ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                  color: androidCompact ? 'var(--accent-primary)' : 'var(--text-muted)',
                }}
              >
                <Smartphone className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold">{ctrlLabels.androidTitle}</div>
                <div className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {ctrlLabels.androidSubtitle}
                </div>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={androidCompact}
              onClick={onToggleAndroidCompact}
              className="min-h-[42px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
              style={{
                backgroundColor: androidCompact ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: androidCompact ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                border: androidCompact ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
              }}
            >
              {androidCompact ? ctrlLabels.onLabel : ctrlLabels.offLabel}
            </button>
          </div>

          {/* Global App Background Geometric Shapes & Atmosphere Multi-Toggles */}
          {onChangeGlobalAtmosphere && (
            <div
              className="p-3.5 rounded-2xl space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                  <Sparkles className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                  <span>
                    {language === 'ar'
                      ? 'الأشكال الهندسية ومؤثرات خلفية التطبيق الكاملة'
                      : language === 'fr'
                        ? 'Formes géométriques & Effets d’arrière-plan'
                        : 'App-Wide Geometry & Visual Effects'}
                  </span>
                </div>
                {onChangeGlobalBgEffects && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        onChangeGlobalBgEffects([
                          'lattice_bg',
                          'corner_arabesque',
                          'rotating_khatam',
                          'floating_noor',
                          'twilight_stars',
                          'spring_petals',
                          'aurora_waves',
                          'fireflies_glow',
                          'morning_mist',
                          'stained_sunbeams',
                          'pearl_bokeh',
                          'crescent_sparkles',
                        ])
                      }
                      className="px-2 py-0.5 rounded-lg text-[10px] font-bold"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                    >
                      {language === 'ar' ? 'إضافة الكل' : 'All'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onChangeGlobalBgEffects([]);
                        onChangeGlobalAtmosphere('off');
                      }}
                      className="px-2 py-0.5 rounded-lg text-[10px] font-bold"
                      style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }}
                    >
                      {language === 'ar' ? 'إزالة الكل' : 'Clear'}
                    </button>
                  </div>
                )}
              </div>

              {onChangeGlobalBgEffects && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'lattice_bg', ar: 'الشبكة الهندسية', fr: 'Treillis islamique', en: 'Lattice Grid' },
                      { id: 'corner_arabesque', ar: 'أرابيسك الزوايا', fr: 'Arabesques angles', en: 'Corner Arabesque' },
                      { id: 'rotating_khatam', ar: 'نجمة الخاتم الدوارة', fr: 'Étoile rotative', en: 'Rotating Khatam' },
                      { id: 'floating_noor', ar: 'ذرات النور السابحة', fr: 'Lueurs flottantes', en: 'Floating Noor' },
                      { id: 'twilight_stars', ar: 'نجوم الشفق', fr: 'Étoiles du soir', en: 'Twilight Stars' },
                      { id: 'soft_rain', ar: 'رذاذ المطر', fr: 'Pluie douce', en: 'Soft Rain' },
                      { id: 'gentle_snow', ar: 'ندف الثلج', fr: 'Neige douce', en: 'Gentle Snow' },
                      { id: 'spring_petals', ar: 'بتلات الربيع', fr: 'Pétales', en: 'Spring Petals' },
                      { id: 'aurora_waves', ar: 'موجات الشفق', fr: 'Aurore boréale', en: 'Aurora Waves' },
                      { id: 'fireflies_glow', ar: 'يراعات الليل المضيئة', fr: 'Lucioles nocturnes', en: 'Night Fireflies' },
                      { id: 'morning_mist', ar: 'ضباب الصباح الهادي', fr: 'Brume matinale', en: 'Morning Mist' },
                      { id: 'autumn_leaves', ar: 'أوراق الخريف والنسيم', fr: 'Feuilles d’automne', en: 'Autumn Breeze' },
                      { id: 'meteor_streaks', ar: 'الشهب السماوية', fr: 'Étoiles filantes', en: 'Meteor Streaks' },
                      { id: 'stained_sunbeams', ar: 'أشعة النوافذ الذهبية', fr: 'Rayons solaires', en: 'Sunbeam Rays' },
                      { id: 'pearl_bokeh', ar: 'لآلئ الضوء الناعمة', fr: 'Bokeh nacré', en: 'Pearl Bokeh' },
                      { id: 'mosque_incense', ar: 'أطياف المسك والعود', fr: 'Brume d’encens', en: 'Oud Incense Mist' },
                      { id: 'crescent_sparkles', ar: 'ومضات الهلال الفضية', fr: 'Éclats de croissant', en: 'Crescent Sparkles' },
                    ] as const
                  ).map((fx) => {
                    const active = globalBgEffects.includes(fx.id);
                    return (
                      <button
                        key={`gfx-${fx.id}`}
                        type="button"
                        onClick={() => {
                          const next = active
                            ? globalBgEffects.filter((x) => x !== fx.id)
                            : [...globalBgEffects, fx.id];
                          onChangeGlobalBgEffects(next);
                        }}
                        className="min-h-[34px] px-2 py-1.5 rounded-xl text-[10px] font-bold flex items-center justify-between gap-1 transition-colors"
                        style={{
                          backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                          color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                          border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                        }}
                      >
                        <span className="truncate">{fx[language]}</span>
                        <span>{active ? '✓' : '+'}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
                {(
                  [
                    { id: 'auto', ar: 'تلقائي مع الطقس', fr: 'Auto Météo', en: 'Weather Auto' },
                    { id: 'stars_fireflies', ar: 'نجوم ومصابيح ليلية', fr: 'Étoiles & Lueurs', en: 'Stars & Glow' },
                    { id: 'rain', ar: 'زخات مطر لطيفة', fr: 'Pluie Douce', en: 'Soft Rain' },
                    { id: 'snow', ar: 'تساقط ثلوج هادئة', fr: 'Neige Douce', en: 'Gentle Snow' },
                    { id: 'petals_breeze', ar: 'بتلات ونسيم ربيعي', fr: 'Pétales & Brise', en: 'Breeze Petals' },
                    { id: 'sacred_geometry', ar: 'زخرفة هندسية دوارة', fr: 'Géométrie Sacrée', en: 'Sacred Geo' },
                    { id: 'aurora_glow', ar: 'شفق سماوي متموج', fr: 'Aurore Boréale', en: 'Aurora Glow' },
                    { id: 'off', ar: 'إيقاف المؤثر التلقائي', fr: 'Désactivé', en: 'Off' },
                  ] as const
                ).map((modeOpt) => {
                  const active = globalAtmosphere === modeOpt.id;
                  return (
                    <button
                      key={`atm-${modeOpt.id}`}
                      type="button"
                      onClick={() => onChangeGlobalAtmosphere(modeOpt.id)}
                      className="min-h-[34px] px-2 py-1.5 rounded-xl text-[10px] font-bold transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      {modeOpt[language]}
                    </button>
                  );
                })}
              </div>

              {/* Master Geometry Kill Switch + Global 3D Depth + Per-Tab 3D Colors, Backgrounds & Effects */}
              {(() => {
                const tabOverride = getTabOverride(visual3DCfg, selectedVisualTab);
                const TAB_FX_OPTIONS: { id: TabVisualEffectKey; ar: string; fr: string; en: string }[] = [
                  { id: 'lattice_bg', ar: 'شبكة هندسية', fr: 'Treillis', en: 'Lattice' },
                  { id: 'corner_arabesque', ar: 'أرابيسك الزوايا', fr: 'Angles', en: 'Corners' },
                  { id: 'rotating_khatam', ar: 'خاتم دوار', fr: 'Rosace', en: 'Rosette' },
                  { id: 'floating_noor', ar: 'ذرات النور', fr: 'Lueurs', en: 'Noor' },
                  { id: 'twilight_stars', ar: 'نجوم الشفق', fr: 'Étoiles', en: 'Stars' },
                  { id: 'aurora_waves', ar: 'موجات الشفق', fr: 'Aurore', en: 'Aurora' },
                  { id: 'fireflies_glow', ar: 'يراعات مضيئة', fr: 'Lucioles', en: 'Fireflies' },
                  { id: 'pearl_bokeh', ar: 'لآلئ الضوء', fr: 'Bokeh', en: 'Bokeh' },
                  { id: 'stained_sunbeams', ar: 'أشعة ذهبية', fr: 'Rayons', en: 'Sunbeams' },
                  { id: 'spring_petals', ar: 'بتلات الربيع', fr: 'Pétales', en: 'Petals' },
                  { id: 'soft_rain', ar: 'مطر لطيف', fr: 'Pluie', en: 'Rain' },
                  { id: 'gentle_snow', ar: 'ثلج هادئ', fr: 'Neige', en: 'Snow' },
                  { id: 'morning_mist', ar: 'ضباب ناعم', fr: 'Brume', en: 'Mist' },
                  { id: 'crescent_sparkles', ar: 'ومضات الهلال', fr: 'Croissants', en: 'Crescents' },
                ];
                return (
                  <div
                    className="mt-3 pt-3 space-y-3"
                    style={{ borderTop: '1px dashed var(--border-subtle)' }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                        {language === 'ar'
                          ? 'الألوان الحقيقية 3D ومظهر ومؤثرات كل تبويب وقسم'
                          : language === 'fr'
                            ? 'Couleurs 3D Réelles & Arrière-plan par Onglet'
                            : 'True 3D Colors & Per-Tab Backgrounds'}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateVisual3DCfg(DEFAULT_APP_VISUAL_3D_CONFIG)}
                        className="px-2 py-1 rounded-lg text-[10px] font-bold"
                        style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-muted)' }}
                      >
                        {language === 'ar' ? 'إعادة الضبط' : 'Reset'}
                      </button>
                    </div>

                    {/* Master Geometry Switch (Fixes broken off toggle everywhere!) */}
                    <div
                      className="p-2.5 rounded-xl flex items-center justify-between gap-2"
                      style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold" style={{ color: 'var(--text-primary)' }}>
                          {language === 'ar'
                            ? 'إظهار / إيقاف جميع الأشكال الهندسية بالتطبيق'
                            : language === 'fr'
                              ? 'Formes géométriques globales'
                              : 'Master Geometric Shapes Switch'}
                        </div>
                        <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                          {visual3DCfg.masterGeometryEnabled
                            ? (language === 'ar' ? 'مفعّلة — يمكنك إيقافها كلياً بنقرة' : 'Active')
                            : (language === 'ar' ? 'متوقفة تماماً في كل الصفحات والتبويبات' : 'Completely Hidden')}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const nextGeo = !visual3DCfg.masterGeometryEnabled;
                          updateVisual3DCfg({ ...visual3DCfg, masterGeometryEnabled: nextGeo });
                          if (!nextGeo && onChangeGlobalBgEffects) {
                            onChangeGlobalBgEffects(
                              globalBgEffects.filter(
                                (id) => id !== 'lattice_bg' && id !== 'corner_arabesque' && id !== 'rotating_khatam'
                              )
                            );
                            if (globalAtmosphere === 'sacred_geometry') {
                              onChangeGlobalAtmosphere('off');
                            }
                          }
                        }}
                        className="min-h-[34px] px-3 py-1 rounded-xl text-[11px] font-bold shrink-0"
                        style={{
                          backgroundColor: visual3DCfg.masterGeometryEnabled ? 'var(--accent-primary)' : '#DC2626',
                          color: '#FFFFFF',
                        }}
                      >
                        {visual3DCfg.masterGeometryEnabled
                          ? (language === 'ar' ? 'شغّالة ✓' : 'ON')
                          : (language === 'ar' ? 'موقوفة كلياً ✕' : 'OFF')}
                      </button>
                    </div>

                    {/* Global 3D Depth Mode */}
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'standard', ar: 'مسطح قياسي', fr: 'Standard', en: 'Flat' },
                          { id: '3d_elevated', ar: 'تجسيم 3D بارز', fr: '3D Élevé', en: '3D Elevated' },
                          { id: '3d_metallic', ar: 'معدني 3D عميق', fr: '3D Métallique', en: '3D Rich' },
                        ] as { id: Visual3DDepthMode; ar: string; fr: string; en: string }[]
                      ).map((dm) => {
                        const active = visual3DCfg.depth3DMode === dm.id;
                        return (
                          <button
                            key={dm.id}
                            type="button"
                            onClick={() => updateVisual3DCfg({ ...visual3DCfg, depth3DMode: dm.id })}
                            className="min-h-[36px] px-2 py-1.5 rounded-xl text-[10px] font-bold transition-colors"
                            style={{
                              backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                              color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                              border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                            }}
                          >
                            {dm[language]}
                          </button>
                        );
                      })}
                    </div>

                    {/* Per-Tab Selector */}
                    <div className="space-y-2 p-2.5 rounded-xl" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
                      <div className="text-[10px] font-bold" style={{ color: 'var(--text-muted)' }}>
                        {language === 'ar' ? 'اختر التبويب لتخصيص خلفيته ومؤثراته وألوانه 3D:' : 'Customize Per Tab:'}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {TAB_LABELS_3D.map((tb) => {
                          const active = selectedVisualTab === tb.id;
                          return (
                            <button
                              key={`vtab-${tb.id}`}
                              type="button"
                              onClick={() => setSelectedVisualTab(tb.id)}
                              className="px-2 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap"
                              style={{
                                backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                                color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                              }}
                            >
                              {tb.label[language]}
                            </button>
                          );
                        })}
                      </div>

                      {/* Tab Background Presets */}
                      <div className="grid grid-cols-3 gap-1.5 pt-1">
                        {TAB_BG_PRESETS.map((bgOpt) => {
                          const active = tabOverride.bgPreset === bgOpt.id;
                          return (
                            <button
                              key={`tbg-${bgOpt.id}`}
                              type="button"
                              onClick={() => updateSelectedTabVisual({ bgPreset: bgOpt.id as TabBgPresetId })}
                              className="px-2 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1.5"
                              style={{
                                backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                                color: 'var(--text-primary)',
                                border: `1.5px solid ${active ? 'var(--accent-primary)' : 'transparent'}`,
                              }}
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                                style={{ background: bgOpt.swatch }}
                              />
                              <span className="truncate">{bgOpt.label[language]}</span>
                            </button>
                          );
                        })}
                      </div>

                      {tabOverride.bgPreset === 'custom_color' && (
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="text-[10px] font-bold" style={{ color: 'var(--text-primary)' }}>
                            {language === 'ar' ? 'اختر لون الخلفية 3D:' : 'Custom Color:'}
                          </span>
                          <input
                            type="color"
                            value={tabOverride.customBgColor || '#0E2447'}
                            onChange={(e) => updateSelectedTabVisual({ customBgColor: e.target.value })}
                            className="w-10 h-7 rounded cursor-pointer border-0"
                          />
                        </div>
                      )}

                      {/* Tab 3D Accent Override */}
                      <div className="flex flex-wrap gap-1 pt-1">
                        {(Object.keys(TAB_ACCENT_3D_PRESETS) as TabAccent3DPreset[]).map((accKey) => {
                          const spec = TAB_ACCENT_3D_PRESETS[accKey];
                          const active = tabOverride.accent3D === accKey;
                          return (
                            <button
                              key={`tacc-${accKey}`}
                              type="button"
                              onClick={() => updateSelectedTabVisual({ accent3D: accKey })}
                              className="px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1"
                              style={{
                                backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                                color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                              }}
                            >
                              {spec.primary && (
                                <span
                                  className="w-2.5 h-2.5 rounded-full inline-block"
                                  style={{ backgroundColor: spec.primary }}
                                />
                              )}
                              <span>{spec.label[language]}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Tab Geometry & Effects Mode */}
                      <div className="grid grid-cols-3 gap-1 pt-1">
                        {(
                          [
                            { id: 'inherit', ar: 'أشكال: تلقائي', en: 'Geo: Inherit' },
                            { id: 'on', ar: 'أشكال: مفعّلة', en: 'Geo: On' },
                            { id: 'off', ar: 'أشكال: موقوفة', en: 'Geo: Off' },
                          ] as const
                        ).map((gm) => (
                          <button
                            key={`tgm-${gm.id}`}
                            type="button"
                            onClick={() => updateSelectedTabVisual({ geometryEnabled: gm.id })}
                            className="py-1 px-1.5 rounded-lg text-[10px] font-bold"
                            style={{
                              backgroundColor: tabOverride.geometryEnabled === gm.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                              color: tabOverride.geometryEnabled === gm.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                            }}
                          >
                            {language === 'ar' ? gm.ar : gm.en}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-3 gap-1">
                        {(
                          [
                            { id: 'inherit', ar: 'مؤثرات: عام', en: 'FX: Global' },
                            { id: 'custom', ar: 'مؤثرات: مخصص', en: 'FX: Custom' },
                            { id: 'off', ar: 'مؤثرات: إيقاف', en: 'FX: Off' },
                          ] as const
                        ).map((em) => (
                          <button
                            key={`tem-${em.id}`}
                            type="button"
                            onClick={() => updateSelectedTabVisual({ effectsMode: em.id })}
                            className="py-1 px-1.5 rounded-lg text-[10px] font-bold"
                            style={{
                              backgroundColor: tabOverride.effectsMode === em.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                              color: tabOverride.effectsMode === em.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                            }}
                          >
                            {language === 'ar' ? em.ar : em.en}
                          </button>
                        ))}
                      </div>

                      {tabOverride.effectsMode === 'custom' && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {TAB_FX_OPTIONS.map((fx) => {
                            const has = tabOverride.customEffects.includes(fx.id);
                            return (
                              <button
                                key={`tfx-${fx.id}`}
                                type="button"
                                onClick={() => {
                                  const nextFx = has
                                    ? tabOverride.customEffects.filter((x) => x !== fx.id)
                                    : [...tabOverride.customEffects, fx.id];
                                  updateSelectedTabVisual({ customEffects: nextFx });
                                }}
                                className="px-2 py-0.5 rounded-lg text-[10px] font-bold"
                                style={{
                                  backgroundColor: has ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                                  color: has ? 'var(--accent-contrast)' : 'var(--text-primary)',
                                }}
                              >
                                {has ? '✓ ' : '+ '}{fx[language]}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
        )}

        {/* 4. Quran Night Reading Mode & Acoustic Feedback */}
        {(activeSettingsTab === 'sound' || activeSettingsTab === 'adhan') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                style={{
                  backgroundColor: quranNightReading ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                  color: quranNightReading ? 'var(--accent-primary)' : 'var(--text-muted)',
                }}
              >
                <Moon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold">{t.drawer.quranNightModeTitle}</div>
                <div className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {t.drawer.quranNightModeSubtitle}
                </div>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={quranNightReading}
              aria-label={t.drawer.quranNightModeTitle}
              onClick={onToggleQuranNightReading}
              className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 whitespace-nowrap shrink-0 transition-colors"
              style={{
                backgroundColor: quranNightReading ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: quranNightReading ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                border: quranNightReading ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
              }}
            >
              <span>
                {quranNightReading ? t.drawer.quranNightModeOn : t.drawer.quranNightModeOff}
              </span>
              <span
                dir="ltr"
                aria-hidden="true"
                className="w-9 h-5 rounded-full p-0.5 flex items-center transition-colors"
                style={{
                  backgroundColor: quranNightReading
                    ? 'rgba(255, 255, 255, 0.25)'
                    : 'rgba(128, 128, 128, 0.28)',
                }}
              >
                <span
                  className={`w-4 h-4 rounded-full transition-transform duration-200 ${
                    quranNightReading ? 'translate-x-4' : 'translate-x-0'
                  }`}
                  style={{
                    backgroundColor: quranNightReading ? 'var(--accent-contrast)' : 'var(--bg-surface)',
                  }}
                />
              </span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold">{t.drawer.soundTitle}</div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {t.drawer.soundSubtitle}
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
              style={{
                backgroundColor: soundEnabled ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: soundEnabled ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                border: soundEnabled ? 'none' : '1px solid var(--border-subtle)',
              }}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{soundEnabled ? t.drawer.soundOn : t.drawer.soundOff}</span>
            </button>
          </div>

          <div
            ref={adhanSectionRef}
            className="rounded-2xl p-4 space-y-3.5"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1.5px solid var(--accent-primary)',
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    backgroundColor: bgAdhanEnabled ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: bgAdhanEnabled ? 'var(--accent-contrast)' : 'var(--text-muted)',
                  }}
                >
                  <Radio className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    {language === 'ar' ? 'تمكين الأذان التلقائي وشاشة الأذان' : ctrlLabels.bgAdhanTitle}
                  </div>
                  <div className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {ctrlLabels.bgAdhanSubtitle}
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={bgAdhanEnabled}
                onClick={() => {
                  unlockAdhanAudioContext();
                  onToggleBgAdhan();
                }}
                className="min-h-[42px] px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
                style={{
                  backgroundColor: bgAdhanEnabled ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: bgAdhanEnabled ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  border: bgAdhanEnabled ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                }}
              >
                {bgAdhanEnabled ? ctrlLabels.onLabel : ctrlLabels.offLabel}
              </button>
            </div>

            {/* Per-Prayer Adhan Enable Switches */}
            {prayerNotifPrefs && onTogglePrayerNotif && (
              <div className="space-y-1.5 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                <div className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                  {language === 'ar' ? 'تفعيل الأذان لكل صلاة:' : 'Adhan per Prayer:'}
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {(
                    [
                      { key: 'Fajr', label: language === 'ar' ? 'الفجر' : 'Fajr' },
                      { key: 'Dhuhr', label: language === 'ar' ? 'الظهر' : 'Dhuhr' },
                      { key: 'Asr', label: language === 'ar' ? 'العصر' : 'Asr' },
                      { key: 'Maghrib', label: language === 'ar' ? 'المغرب' : 'Maghrib' },
                      { key: 'Isha', label: language === 'ar' ? 'العشاء' : 'Isha' },
                    ] as { key: keyof PrayerNotificationPrefs; label: string }[]
                  ).map((p) => {
                    const active = prayerNotifPrefs[p.key];
                    return (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => {
                          unlockAdhanAudioContext();
                          onTogglePrayerNotif(p.key);
                        }}
                        className="min-h-[38px] px-1.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors"
                        style={{
                          backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                          color: active ? 'var(--accent-contrast)' : 'var(--text-muted)',
                          border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                        }}
                      >
                        {p.label} {active ? '✓' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Pre-Adhan Advance Warning, Repeat Count, & Iqamah Repeat */}
            {adhanAlertCfg && onUpdateAdhanAlertCfg && (
              <div className="space-y-3 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                {/* Pre-Adhan Warning */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                    {language === 'ar' ? 'التنبيه المسبق قبل الأذان:' : 'Pre-Adhan Alert:'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {([0, 5, 10, 15] as const).map((mins) => {
                      const active = adhanAlertCfg.preAdhanMinutes === mins;
                      return (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => onUpdateAdhanAlertCfg({ preAdhanMinutes: mins })}
                          className="min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-bold"
                          style={{
                            backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                            color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        >
                          {mins === 0 ? 'إيقاف' : `${formatDigits(mins)} د`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Adhan Audio Repeats */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                    {language === 'ar' ? 'تكرار صوت الأذان عند دخول الوقت:' : 'Adhan Repeat Count:'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {([1, 2, 3] as const).map((cnt) => {
                      const active = adhanAlertCfg.repeatCount === cnt;
                      return (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => onUpdateAdhanAlertCfg({ repeatCount: cnt })}
                          className="min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-bold"
                          style={{
                            backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                            color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        >
                          {cnt === 1 ? 'مرة' : cnt === 2 ? 'مرتان' : '٣ مرات'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Post-Adhan Iqamah Repeat Reminder */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                    {language === 'ar' ? 'إعادة التذكير / الإقامة بعد الأذان:' : 'Iqamah Repeat Reminder:'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {([0, 5, 10, 15] as const).map((mins) => {
                      const active = adhanAlertCfg.iqamahRepeatMinutes === mins;
                      return (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => onUpdateAdhanAlertCfg({ iqamahRepeatMinutes: mins })}
                          className="min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-bold"
                          style={{
                            backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                            color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        >
                          {mins === 0 ? 'إيقاف' : `بعد ${formatDigits(mins)} د`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Default Muezzin Selector */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold block" style={{ color: 'var(--text-secondary)' }}>
                    {language === 'ar' ? 'المؤذن الافتراضي للأذان:' : 'Default Muezzin Voice:'}
                  </label>
                  <select
                    value={adhanAlertCfg.defaultMuezzinId}
                    onChange={(e) => onUpdateAdhanAlertCfg({ defaultMuezzinId: e.target.value })}
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold outline-none"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {MUEZZINS_100.slice(0, 35).map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name[language]} — {m.mosque[language]}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quick Audio Unlock + Live Adhan Test + Open 100 Muezzins */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {onTestAdhanNow && (
                    <button
                      type="button"
                      onClick={() => {
                        unlockAdhanAudioContext();
                        onClose();
                        onTestAdhanNow();
                      }}
                      className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--accent-contrast)',
                      }}
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>
                        {language === 'ar'
                          ? 'تفعيل الصوت وتجربة الأذان الآن'
                          : 'Enable Sound & Test Adhan Now'}
                      </span>
                    </button>
                  )}
                  {onOpenAdhanStudio && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenAdhanStudio();
                      }}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--accent-primary)',
                        border: '1px solid var(--accent-primary)',
                      }}
                    >
                      {language === 'ar' ? 'استوديو الـ ١٠٠ مؤذن' : '100 Muezzins Studio'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="pt-2">
            <VoiceRoleSelector language={language} />
          </div>

          {/* Vibration Toggle */}
          {onToggleVibration && (
            <div className="flex items-center justify-between gap-4 pt-2">
              <div>
                <div className="text-sm font-semibold">
                  {language === 'ar'
                    ? 'تفعيل الاهتزاز (الهزاز) عند التسبيح والأذكار'
                    : language === 'fr'
                      ? 'Vibration tactile (Tasbeeh & Adhkar)'
                      : 'Haptic Vibration (Tasbeeh & Adhkar)'}
                </div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {language === 'ar'
                    ? 'نبضة خفيفة عند كل تسبيحة أو ذكر مع إمكانية تعطيله في أي وقت'
                    : 'Subtle vibration feedback on taps'}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={vibrationEnabled}
                onClick={onToggleVibration}
                className="min-h-[42px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                style={{
                  backgroundColor: vibrationEnabled ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: vibrationEnabled ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  border: vibrationEnabled ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                }}
              >
                {vibrationEnabled ? ctrlLabels.onLabel : ctrlLabels.offLabel}
              </button>
            </div>
          )}

          {/* Notification Sound Profile & Custom Phone Audio Picker */}
          {reminderSettings && onUpdateReminderSettings && (
            <div
              className="mt-3 p-3.5 rounded-2xl space-y-2.5"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                  {language === 'ar'
                    ? `نغمة التنبيهات والإشعارات (${formatDigits(REMINDER_SOUND_OPTIONS.length)} أصوات)`
                    : `Notification Sounds (${REMINDER_SOUND_OPTIONS.length})`}
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    ref={phoneToneInputRef}
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={handleUploadCustomTone}
                  />
                  <button
                    type="button"
                    onClick={() => phoneToneInputRef.current?.click()}
                    className="min-h-[30px] px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1"
                    style={{
                      backgroundColor: 'var(--gold-soft)',
                      color: 'var(--accent-gold)',
                      border: '1px solid var(--accent-gold)',
                    }}
                  >
                    <Upload className="w-3 h-3" />
                    <span>{language === 'ar' ? 'نغمة من الهاتف' : 'Pick Phone Tone'}</span>
                  </button>
                  {customToneName && (
                    <button
                      type="button"
                      onClick={() => void handleClearCustomTone()}
                      aria-label={language === 'ar' ? 'حذف النغمة' : 'Remove tone'}
                      className="min-h-[30px] px-2 rounded-xl text-[11px] font-semibold flex items-center gap-1"
                      style={{ backgroundColor: 'var(--bg-surface)', color: '#DC2626' }}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {REMINDER_SOUND_OPTIONS.map((opt) => {
                  const active = reminderSettings.soundProfile === opt.id;
                  return (
                    <button
                      key={`drw-snd-${opt.id}`}
                      type="button"
                      onClick={() => {
                        if (opt.id === 'custom_phone' && !customToneName) {
                          phoneToneInputRef.current?.click();
                          return;
                        }
                        onUpdateReminderSettings({ soundProfile: opt.id, soundEnabled: true });
                        playReminderSound(opt.id);
                      }}
                      className="min-h-[32px] px-2.5 py-1 rounded-xl text-[11px] font-semibold transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                        border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      {opt.id === 'custom_phone' && customToneName
                        ? `${opt.label[language]} (${customToneName})`
                        : opt.label[language]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        )}

        {/* 4A. Walking Auto-Track, Weather Theme & Scheduled Alerts Controls */}
        {(onChangeWeatherTheme || onOpenLocationPicker || onToggleWalkingAutoTrack || (reminderSettings && onUpdateReminderSettings)) && (activeSettingsTab === 'adhan' || activeSettingsTab === 'visuals') && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
              <CloudRain className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              <span>
                {language === 'ar'
                  ? 'الأحوال الجوية وبرنامج المشي والتنبيهات السريعة'
                  : language === 'fr'
                    ? 'Météo, Marche & Alertes Rapides'
                    : 'Weather, Walking Tracker & Alerts'}
              </span>
            </div>

            {onChangeWeatherTheme && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {language === 'ar' ? 'ثيم بطاقة الأحوال الجوية (7 ثيمات)' : 'Weather Widget Theme'}
                  </span>
                  {onOpenLocationPicker && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenLocationPicker();
                      }}
                      className="min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                    >
                      <MapPin className="w-3 h-3" />
                      <span>{language === 'ar' ? 'تحديد الموقع' : 'Set Location'}</span>
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {WEATHER_THEME_OPTIONS.map((wt) => {
                    const active = weatherTheme === wt.id;
                    return (
                      <button
                        key={wt.id}
                        type="button"
                        onClick={() => onChangeWeatherTheme(wt.id)}
                        className="min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-semibold transition-colors"
                        style={{
                          backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                          color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                          border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                        }}
                      >
                        {wt.label[language]}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {onToggleWalkingAutoTrack && (
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-start gap-2.5 min-w-0">
                  <Footprints className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--accent-gold)' }} />
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold">
                      {language === 'ar' ? 'تسجيل خطوات المشي تلقائياً' : 'Automatic Walking Step Tracking'}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {language === 'ar'
                        ? 'يحسب خطواتك تلقائياً ويذكرك بحصاد آخر اليوم'
                        : 'Tracks steps automatically and reminds at end of day'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={walkingAutoTrack}
                  onClick={onToggleWalkingAutoTrack}
                  className="min-h-[38px] px-3 py-1 rounded-xl text-xs font-semibold shrink-0"
                  style={{
                    backgroundColor: walkingAutoTrack ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: walkingAutoTrack ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  }}
                >
                  {walkingAutoTrack ? ctrlLabels.onLabel : ctrlLabels.offLabel}
                </button>
              </div>
            )}

            {reminderSettings && onUpdateReminderSettings && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateReminderSettings({
                      fridayResponseHourEnabled: !reminderSettings.fridayResponseHourEnabled,
                    })
                  }
                  className="p-2.5 rounded-xl flex items-center justify-between gap-2 text-start"
                  style={{
                    backgroundColor: reminderSettings.fridayResponseHourEnabled
                      ? 'var(--accent-soft)'
                      : 'var(--bg-surface-alt)',
                    border: `1px solid ${reminderSettings.fridayResponseHourEnabled ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <span className="flex items-center gap-1.5 text-xs font-bold">
                    <CalendarClock className="w-3.5 h-3.5" style={{ color: 'var(--accent-gold)' }} />
                    <span>{language === 'ar' ? 'إعلان ساعة الجمعة' : 'Friday Hour Banner'}</span>
                  </span>
                  <span className="text-[11px] font-bold" style={{ color: 'var(--accent-primary)' }}>
                    {reminderSettings.fridayResponseHourEnabled ? ctrlLabels.onLabel : ctrlLabels.offLabel}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateReminderSettings({
                      sleepReminderEnabled: !reminderSettings.sleepReminderEnabled,
                    })
                  }
                  className="p-2.5 rounded-xl flex items-center justify-between gap-2 text-start"
                  style={{
                    backgroundColor: reminderSettings.sleepReminderEnabled
                      ? 'var(--accent-soft)'
                      : 'var(--bg-surface-alt)',
                    border: `1px solid ${reminderSettings.sleepReminderEnabled ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <span className="flex items-center gap-1.5 text-xs font-bold">
                    <Moon className="w-3.5 h-3.5" style={{ color: 'var(--accent-gold)' }} />
                    <span>{language === 'ar' ? 'تلاوة آيات أذكار النوم' : 'Bedtime Ayat Audio'}</span>
                  </span>
                  <span className="text-[11px] font-bold" style={{ color: 'var(--accent-primary)' }}>
                    {reminderSettings.sleepReminderEnabled ? ctrlLabels.onLabel : ctrlLabels.offLabel}
                  </span>
                </button>

                {/* Morning / Evening / Sleep Ayat & Hadith Notification Mode */}
                <div
                  className="sm:col-span-2 p-3 rounded-2xl space-y-2.5"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                      {language === 'ar'
                        ? 'تنبيهات الصباح والمساء والنوم (آيات وأحاديث نبوية)'
                        : 'Morning, Evening & Sleep Alerts (Ayat & Hadith)'}
                    </span>
                    <div className="flex items-center gap-1">
                      {(
                        [
                          { id: 'both', ar: 'آية + حديث', en: 'Both' },
                          { id: 'ayat', ar: 'آيات قرآنية', en: 'Ayat' },
                          { id: 'hadith', ar: 'أحاديث صحيحة', en: 'Hadith' },
                        ] as const
                      ).map((modeOpt) => {
                        const activeMode = (reminderSettings.morningEveningAlertMode || 'both') === modeOpt.id;
                        return (
                          <button
                            key={modeOpt.id}
                            type="button"
                            onClick={() => onUpdateReminderSettings({ morningEveningAlertMode: modeOpt.id })}
                            className="min-h-[28px] px-2 py-0.5 rounded-lg text-[10px] font-bold"
                            style={{
                              backgroundColor: activeMode ? 'var(--accent-primary)' : 'var(--bg-surface)',
                              color: activeMode ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                            }}
                          >
                            {language === 'ar' ? modeOpt.ar : modeOpt.en}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateReminderSettings({ morningEnabled: !reminderSettings.morningEnabled })
                      }
                      className="min-h-[34px] px-2 py-1 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1"
                      style={{
                        backgroundColor: reminderSettings.morningEnabled ? 'var(--accent-soft)' : 'var(--bg-surface)',
                        color: reminderSettings.morningEnabled ? 'var(--accent-primary)' : 'var(--text-muted)',
                      }}
                    >
                      <Sun className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'الصباح' : 'Morning'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateReminderSettings({ eveningEnabled: !reminderSettings.eveningEnabled })
                      }
                      className="min-h-[34px] px-2 py-1 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1"
                      style={{
                        backgroundColor: reminderSettings.eveningEnabled ? 'var(--accent-soft)' : 'var(--bg-surface)',
                        color: reminderSettings.eveningEnabled ? 'var(--accent-primary)' : 'var(--text-muted)',
                      }}
                    >
                      <Moon className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'المساء' : 'Evening'}</span>
                    </button>
                    {onTriggerMorningEveningTest && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onTriggerMorningEveningTest('morning');
                        }}
                        className="min-h-[34px] px-2 py-1 rounded-xl text-[11px] font-bold"
                        style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
                      >
                        {language === 'ar' ? 'تجربة التنبيه' : 'Preview Alert'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4A-2. Home Scrolling Ticker Controls (Broadcasts, Reminders, Duas, Mathurat, Font & Speed) */}
        {tickerSettings && onUpdateTickerSettings && activeSettingsTab === 'tickers' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
                <Megaphone className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                <span>
                  {language === 'ar'
                    ? 'إعدادات شريط الأدعية والمأثورات والتنبيهات'
                    : 'Scrolling Duas Banner Settings'}
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={tickerSettings.enabled}
                onClick={() => onUpdateTickerSettings({ enabled: !tickerSettings.enabled })}
                className="min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold"
                style={{
                  backgroundColor: tickerSettings.enabled ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: tickerSettings.enabled ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                }}
              >
                {tickerSettings.enabled ? ctrlLabels.onLabel : ctrlLabels.offLabel}
              </button>
            </div>

            {tickerSettings.enabled && (
              <div
                className="p-3.5 rounded-2xl space-y-3"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { key: 'showBroadcasts', ar: 'الإعلانات المباشرة', en: 'Broadcasts' },
                      { key: 'showReminders', ar: 'التنبيهات التذكيرية', en: 'Reminders' },
                      { key: 'showDuas', ar: 'الأدعية المختارة', en: 'Selected Duas' },
                      { key: 'showMathurat', ar: 'المأثورات والحكم', en: 'Ma’thurat Gems' },
                    ] as const
                  ).map((item) => {
                    const active = tickerSettings[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => onUpdateTickerSettings({ [item.key]: !active })}
                        className="min-h-[32px] px-2.5 py-1 rounded-xl text-[11px] font-bold"
                        style={{
                          backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                          color: active ? 'var(--accent-primary)' : 'var(--text-muted)',
                          border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                        }}
                      >
                        {language === 'ar' ? item.ar : item.en} {active ? '✓' : '✕'}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {language === 'ar' ? 'سرعة الشريط:' : 'Scroll Speed:'}
                  </span>
                  <div className="flex items-center gap-1">
                    {(
                      [
                        { id: 'slow', ar: 'هادئ', en: 'Slow' },
                        { id: 'normal', ar: 'معتدل', en: 'Normal' },
                        { id: 'fast', ar: 'سريع', en: 'Fast' },
                      ] as const
                    ).map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => onUpdateTickerSettings({ speed: sp.id })}
                        className="min-h-[30px] px-2.5 rounded-lg text-[11px] font-bold"
                        style={{
                          backgroundColor: tickerSettings.speed === sp.id ? 'var(--accent-primary)' : 'var(--bg-surface)',
                          color: tickerSettings.speed === sp.id ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                        }}
                      >
                        {language === 'ar' ? sp.ar : sp.en}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {language === 'ar' ? 'خط الشريط المتحرك:' : 'Banner Calligraphy Font:'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ARABIC_FONTS.map((f) => {
                      const active = tickerSettings.fontFamily === f.id;
                      return (
                        <button
                          key={`ticker-font-${f.id}`}
                          type="button"
                          onClick={() => onUpdateTickerSettings({ fontFamily: f.id })}
                          className="min-h-[30px] px-2.5 rounded-lg text-[11px] font-bold"
                          style={{
                            fontFamily: f.cssFamily,
                            backgroundColor: active ? 'var(--accent-gold)' : 'var(--bg-surface)',
                            color: active ? '#FFFFFF' : 'var(--text-primary)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        >
                          {f.shortLabel[language]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Exact Scrolling Duration Slider (60s - 360s) */}
                <div className="space-y-1.5 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <div className="flex items-center justify-between text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    <span>{language === 'ar' ? 'زمن دورة الشريط بالثواني (أبطأ وواضح ⟵ أسرع):' : 'Cycle Duration (seconds):'}</span>
                    <span dir="ltr" className="tabular-nums font-bold" style={{ color: 'var(--accent-primary)' }}>
                      {tickerSettings.durationSeconds ?? 220}s
                    </span>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={360}
                    step={5}
                    value={tickerSettings.durationSeconds ?? 220}
                    onChange={(e) => onUpdateTickerSettings({ durationSeconds: Number(e.target.value) })}
                    className="w-full accent-sky-600 cursor-pointer"
                  />
                </div>

                {/* Custom User Ticker Entries */}
                <div className="space-y-2 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {language === 'ar' ? 'إضافة دعاء أو تنبيه خاص بك للشريط:' : 'Add Custom Banner Texts:'}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={newTickerText}
                      onChange={(e) => setNewTickerText(e.target.value)}
                      placeholder={language === 'ar' ? 'اكتب دعاء أو ذكراً ليظهر في الشريط...' : 'Enter custom ticker phrase...'}
                      className="flex-1 min-h-[36px] px-3 rounded-xl text-xs outline-none"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const txt = newTickerText.trim();
                        if (!txt) return;
                        const prev = tickerSettings.customItems ?? [];
                        onUpdateTickerSettings({ customItems: [...prev, txt] });
                        setNewTickerText('');
                      }}
                      className="min-h-[36px] px-3 rounded-xl text-xs font-bold flex items-center gap-1"
                      style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'إضافة' : 'Add'}</span>
                    </button>
                  </div>
                  {(tickerSettings.customItems ?? []).length > 0 && (
                    <div className="space-y-1">
                      {(tickerSettings.customItems ?? []).map((item, idx) => (
                        <div
                          key={`${idx}-${item}`}
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-[11px]"
                          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                        >
                          <span className="truncate">{item}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const next = (tickerSettings.customItems ?? []).filter((_, i) => i !== idx);
                              onUpdateTickerSettings({ customItems: next });
                            }}
                            aria-label="Remove item"
                            className="text-red-500 p-1 shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Global Controls: Home Red News Bar + All Bars + Top Alerts + Popup Speed */}
                <div className="space-y-2.5 pt-2.5" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <div className="flex items-center gap-1.5 text-xs font-extrabold" style={{ color: 'var(--accent-primary)' }}>
                    <Gauge className="w-4 h-4" />
                    <span>
                      {language === 'ar'
                        ? 'التحكم الشامل بشريط الأخبار، الأشرطة، الإشعارات العلوية، وسرعة الانبثاقات'
                        : 'Global News Bar, All Bars, Top Notifications & Popup Speed'}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateTickerSettings({ showHomeNewsStrip: tickerSettings.showHomeNewsStrip === false })
                      }
                      className="min-h-[34px] px-3 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      style={{
                        backgroundColor:
                          tickerSettings.showHomeNewsStrip !== false ? 'var(--accent-soft)' : 'var(--bg-surface)',
                        color:
                          tickerSettings.showHomeNewsStrip !== false ? 'var(--accent-primary)' : 'var(--text-muted)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {tickerSettings.showHomeNewsStrip !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>
                        {tickerSettings.showHomeNewsStrip !== false ? 'شريط الأخبار بالرئيسية: ظاهر' : 'شريط الأخبار بالرئيسية: مخفي'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onUpdateTickerSettings({ allBarsPaused: !tickerSettings.allBarsPaused })}
                      className="min-h-[34px] px-3 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      style={{
                        backgroundColor: tickerSettings.allBarsPaused ? 'var(--gold-soft)' : 'var(--bg-surface)',
                        color: tickerSettings.allBarsPaused ? 'var(--accent-gold)' : 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {tickerSettings.allBarsPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                      <span>{tickerSettings.allBarsPaused ? 'استئناف جميع الأشرطة' : 'إيقاف كل الأشرطة مؤقتاً'}</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(
                      [
                        { key: 'showBreakingNews', ar: 'عاجلة', en: 'Breaking' },
                        { key: 'showWorldNews', ar: 'عالمية', en: 'World' },
                        { key: 'showNationalNews', ar: 'وطنية', en: 'National' },
                        { key: 'showLocalNews', ar: 'محلية', en: 'Local' },
                        { key: 'showSportsNews', ar: 'رياضية', en: 'Sports' },
                        { key: 'showEconomicNews', ar: 'اقتصادية', en: 'Economy' },
                      ] as const
                    ).map((cat) => {
                      const active = (tickerSettings[cat.key] ?? true) !== false;
                      return (
                        <button
                          key={`drawer-${cat.key}`}
                          type="button"
                          onClick={() => onUpdateTickerSettings({ [cat.key]: !active })}
                          className="min-h-[28px] px-2.5 py-0.5 rounded-xl text-[10px] font-bold cursor-pointer"
                          style={{
                            backgroundColor: active ? '#b91c1c' : 'var(--bg-surface)',
                            color: active ? '#ffffff' : 'var(--text-secondary)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        >
                          {active ? '✓ ' : ''}
                          {language === 'ar' ? cat.ar : cat.en}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {language === 'ar' ? 'سرعة شريط الأخبار بالرئيسية:' : 'Home News Strip Speed:'}
                    </span>
                    <div className="flex items-center gap-1">
                      {(
                        [
                          { id: 'slow', ar: 'بطيء', sec: 85 },
                          { id: 'normal', ar: 'عادي', sec: 48 },
                          { id: 'fast', ar: 'سريع', sec: 22 },
                        ] as const
                      ).map((sp) => {
                        const active = (tickerSettings.newsStripSpeed || 'normal') === sp.id;
                        return (
                          <button
                            key={`news-sp-${sp.id}`}
                            type="button"
                            onClick={() =>
                              onUpdateTickerSettings({ newsStripSpeed: sp.id, newsStripDurationSeconds: sp.sec })
                            }
                            className="min-h-[30px] px-2.5 rounded-lg text-[11px] font-bold cursor-pointer"
                            style={{
                              backgroundColor: active ? 'var(--accent-gold)' : 'var(--bg-surface)',
                              color: active ? '#0f172a' : 'var(--text-secondary)',
                            }}
                          >
                            {sp.ar}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {reminderSettings && onUpdateReminderSettings && (
                    <div className="space-y-2 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateReminderSettings({
                              topNotificationsVisible: reminderSettings.topNotificationsVisible === false,
                            })
                          }
                          className="min-h-[34px] px-3 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          style={{
                            backgroundColor:
                              reminderSettings.topNotificationsVisible !== false
                                ? 'var(--accent-primary)'
                                : 'var(--bg-surface)',
                            color:
                              reminderSettings.topNotificationsVisible !== false
                                ? 'var(--accent-contrast)'
                                : 'var(--text-secondary)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        >
                          <Bell className="w-3.5 h-3.5" />
                          <span>
                            {reminderSettings.topNotificationsVisible !== false
                              ? 'الإشعارات في أعلى الهاتف: ظاهرة ✓'
                              : 'الإشعارات في أعلى الهاتف: مخفية'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onUpdateReminderSettings({ popupsDisabled: !reminderSettings.popupsDisabled })
                          }
                          className="min-h-[34px] px-3 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          style={{
                            backgroundColor: reminderSettings.popupsDisabled
                              ? 'rgba(239,68,68,0.15)'
                              : 'var(--bg-surface)',
                            color: reminderSettings.popupsDisabled ? '#dc2626' : 'var(--text-primary)',
                            border: '1px solid var(--border-subtle)',
                          }}
                        >
                          <span>{reminderSettings.popupsDisabled ? 'حركة الانبثاقات: معطلة (فوري)' : 'حركة الانبثاقات: مفعلة'}</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                          {language === 'ar' ? 'سرعة ظهور جميع النوافذ المنبثقة:' : 'Global Popup Speed:'}
                        </span>
                        <div className="flex items-center gap-1">
                          {(
                            [
                              { id: 'instant', ar: 'فوري' },
                              { id: 'fast', ar: 'سريع' },
                              { id: 'normal', ar: 'متوازن' },
                              { id: 'slow', ar: 'ناعم' },
                            ] as const
                          ).map((ps) => {
                            const active = (reminderSettings.popupTransitionSpeed || 'normal') === ps.id;
                            return (
                              <button
                                key={ps.id}
                                type="button"
                                onClick={() => onUpdateReminderSettings({ popupTransitionSpeed: ps.id })}
                                className="min-h-[30px] px-2.5 rounded-lg text-[11px] font-bold cursor-pointer"
                                style={{
                                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                                  color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                                }}
                              >
                                {ps.ar}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4B. App Icon Style Selector (Global Shapes + Per-Section Shape & 36 Icons) */}
        {activeSettingsTab === 'icons' && (
        <div ref={iconsSectionRef} className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
            <Shapes className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
            <span>
              {ctrlLabels.iconStyleTitle} ({formatDigits(APP_ICON_STYLES.length)})
            </span>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {ctrlLabels.iconStyleSubtitle}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {APP_ICON_STYLES.map((styleCfg) => {
              const selected = styleCfg.id === iconStyle;
              const preview = getAppIconPresentation(styleCfg.id, '#0284C7', '#FFFFFF');
              return (
                <button
                  key={styleCfg.id}
                  type="button"
                  onClick={() => onChangeIconStyle(styleCfg.id)}
                  className="p-3 rounded-2xl flex items-center gap-2.5 text-start transition-all active:scale-[0.98]"
                  style={{
                    backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                    border: `1.5px solid ${selected ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <span
                    className={`w-9 h-9 flex items-center justify-center shrink-0 ${preview.className}`}
                    style={preview.style}
                  >
                    <Shapes className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div
                      className="text-xs font-bold truncate"
                      style={{ color: selected ? 'var(--accent-primary)' : 'var(--text-primary)' }}
                    >
                      {styleCfg.name[language]}
                    </div>
                    <div className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                      {styleCfg.subtitle[language]}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Per-Section 36-Icon & Shape Customizer */}
          {onChangeCustomSectionIcon && (
            <div
              className="mt-4 p-3.5 rounded-2xl space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                  {language === 'ar'
                    ? `تخصيص شكل وأيقونة كل قسم (${formatDigits(CUSTOM_ICON_OPTIONS.length)} أيقونة · ${formatDigits(APP_ICON_STYLES.length)} شكلاً)`
                    : `Customize Section Icon & Shape (${CUSTOM_ICON_OPTIONS.length} Icons)`}
                </div>
                {(onResetCustomSectionIcons || onResetCustomSectionIconStyles) &&
                  (Object.keys(customSectionIcons).length > 0 ||
                    Object.keys(customSectionIconStyles).length > 0) && (
                    <button
                      type="button"
                      onClick={() => {
                        onResetCustomSectionIcons?.();
                        onResetCustomSectionIconStyles?.();
                      }}
                      className="text-[11px] font-bold flex items-center gap-1"
                      style={{ color: 'var(--accent-gold)' }}
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{language === 'ar' ? 'استعادة الافتراضي' : 'Reset'}</span>
                    </button>
                  )}
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {launcherItems.map((sec) => {
                  const selected = selectedSectionId === sec.id;
                  return (
                    <button
                      key={`pick-sec-${sec.id}`}
                      type="button"
                      onClick={() => setSelectedSectionId(sec.id)}
                      className="min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      style={{
                        backgroundColor: selected ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: selected ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      }}
                    >
                      <span className="w-4 h-4 flex items-center justify-center">
                        {renderLauncherItemIcon(sec, customSectionIcons, 'w-3.5 h-3.5')}
                      </span>
                      <span>{sec.label[language]}</span>
                    </button>
                  );
                })}
              </div>

              {onChangeCustomSectionIconStyle && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {language === 'ar' ? 'شكل إطار هذا القسم:' : 'Shape for Selected Section:'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => onChangeCustomSectionIconStyle(selectedSectionId, null)}
                      className="min-h-[30px] px-2.5 rounded-lg text-[11px] font-semibold"
                      style={{
                        backgroundColor: !customSectionIconStyles[selectedSectionId]
                          ? 'var(--accent-primary)'
                          : 'var(--bg-surface)',
                        color: !customSectionIconStyles[selectedSectionId]
                          ? 'var(--accent-contrast)'
                          : 'var(--text-secondary)',
                      }}
                    >
                      {language === 'ar' ? 'تبع الشكل العام' : 'Follow Global'}
                    </button>
                    {APP_ICON_STYLES.map((st) => {
                      const active = customSectionIconStyles[selectedSectionId] === st.id;
                      return (
                        <button
                          key={`sec-sh-${st.id}`}
                          type="button"
                          onClick={() => onChangeCustomSectionIconStyle(selectedSectionId, st.id)}
                          className="min-h-[30px] px-2.5 rounded-lg text-[11px] font-semibold"
                          style={{
                            backgroundColor: active ? 'var(--accent-gold)' : 'var(--bg-surface)',
                            color: active ? '#FFFFFF' : 'var(--text-secondary)',
                          }}
                        >
                          {st.name[language]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-6 sm:grid-cols-9 gap-1.5">
                {CUSTOM_ICON_OPTIONS.map((opt) => {
                  const IconComp = opt.Icon;
                  const active = customSectionIcons[selectedSectionId] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      title={opt.label[language]}
                      aria-label={opt.label[language]}
                      onClick={() => onChangeCustomSectionIcon(selectedSectionId, opt.id)}
                      className="min-h-[38px] rounded-xl flex items-center justify-center transition-transform active:scale-95"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      <IconComp className="w-4 h-4" />
                    </button>
                  );
                })}
              </div>

              {/* Icon Color Studio (Global Swatches & Pickers + Selected Section Override) */}
              <div className="pt-3 space-y-2.5" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                    <Palette className="w-3.5 h-3.5" style={{ color: 'var(--accent-gold)' }} />
                    <span>
                      {language === 'ar'
                        ? 'التحكم في ألوان الأيقونات (العام والمخصص لكل قسم)'
                        : 'Icon Color Studio (Global & Per-Section)'}
                    </span>
                  </span>
                  {(activeIconColors.globalBg ||
                    activeIconColors.globalFg ||
                    Object.keys(activeIconColors.perSection).length > 0) && (
                    <button
                      type="button"
                      onClick={() => updateIconColors({ perSection: {} })}
                      className="text-[11px] font-bold flex items-center gap-1"
                      style={{ color: 'var(--accent-gold)' }}
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{language === 'ar' ? 'الألوان الافتراضية' : 'Reset Colors'}</span>
                    </button>
                  )}
                </div>

                {/* Preset Swatches */}
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateIconColors({ ...activeIconColors, globalBg: undefined, globalFg: undefined })}
                    className="min-h-[30px] px-2.5 rounded-lg text-[10px] font-bold"
                    style={{
                      backgroundColor: !activeIconColors.globalBg ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: !activeIconColors.globalBg ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {language === 'ar' ? 'ألوان متنوعة' : 'Multi-Color'}
                  </button>
                  {ICON_COLOR_PRESETS.map((preset) => {
                    const selected = activeIconColors.globalBg === preset.bg;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          updateIconColors({
                            ...activeIconColors,
                            globalBg: preset.bg,
                            globalFg: preset.fg,
                          })
                        }
                        className="min-h-[30px] px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1.5"
                        style={{
                          backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg-surface)',
                          color: 'var(--text-primary)',
                          border: `1.5px solid ${selected ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                        }}
                      >
                        <span
                          className="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
                          style={{ backgroundColor: preset.bg, color: preset.fg }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        </span>
                        <span>{preset.label[language]}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Global & Selected-Section Color Pickers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div
                    className="p-2.5 rounded-xl flex items-center justify-between gap-2"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  >
                    <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {language === 'ar' ? 'لون كل الأيقونات:' : 'Global Colors:'}
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <span>{language === 'ar' ? 'خلفية' : 'Bg'}</span>
                        <input
                          type="color"
                          value={activeIconColors.globalBg || '#0284C7'}
                          onChange={(e) =>
                            updateIconColors({
                              ...activeIconColors,
                              globalBg: e.target.value,
                              globalFg: activeIconColors.globalFg || '#FFFFFF',
                            })
                          }
                          className="w-6 h-6 rounded border-0 cursor-pointer bg-transparent"
                        />
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <span>{language === 'ar' ? 'رمز' : 'Icon'}</span>
                        <input
                          type="color"
                          value={activeIconColors.globalFg || '#FFFFFF'}
                          onChange={(e) =>
                            updateIconColors({
                              ...activeIconColors,
                              globalBg: activeIconColors.globalBg || '#0284C7',
                              globalFg: e.target.value,
                            })
                          }
                          className="w-6 h-6 rounded border-0 cursor-pointer bg-transparent"
                        />
                      </label>
                    </div>
                  </div>

                  <div
                    className="p-2.5 rounded-xl flex items-center justify-between gap-2"
                    style={{ backgroundColor: 'var(--bg-surface)' }}
                  >
                    <span className="font-semibold truncate" style={{ color: 'var(--text-secondary)' }}>
                      {language === 'ar' ? 'لون القسم المختار:' : 'Section Colors:'}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        type="color"
                        aria-label={language === 'ar' ? 'خلفية القسم' : 'Section Background'}
                        value={activeIconColors.perSection[selectedSectionId]?.bg || activeIconColors.globalBg || '#0284C7'}
                        onChange={(e) =>
                          updateIconColors({
                            ...activeIconColors,
                            perSection: {
                              ...activeIconColors.perSection,
                              [selectedSectionId]: {
                                bg: e.target.value,
                                fg:
                                  activeIconColors.perSection[selectedSectionId]?.fg ||
                                  activeIconColors.globalFg ||
                                  '#FFFFFF',
                              },
                            },
                          })
                        }
                        className="w-6 h-6 rounded border-0 cursor-pointer bg-transparent"
                      />
                      <input
                        type="color"
                        aria-label={language === 'ar' ? 'رمز القسم' : 'Section Glyph'}
                        value={activeIconColors.perSection[selectedSectionId]?.fg || activeIconColors.globalFg || '#FFFFFF'}
                        onChange={(e) =>
                          updateIconColors({
                            ...activeIconColors,
                            perSection: {
                              ...activeIconColors.perSection,
                              [selectedSectionId]: {
                                bg:
                                  activeIconColors.perSection[selectedSectionId]?.bg ||
                                  activeIconColors.globalBg ||
                                  '#0284C7',
                                fg: e.target.value,
                              },
                            },
                          })
                        }
                        className="w-6 h-6 rounded border-0 cursor-pointer bg-transparent"
                      />
                      {activeIconColors.perSection[selectedSectionId] && (
                        <button
                          type="button"
                          onClick={() => {
                            const nextPer = { ...activeIconColors.perSection };
                            delete nextPer[selectedSectionId];
                            updateIconColors({ ...activeIconColors, perSection: nextPer });
                          }}
                          className="text-[10px] font-bold text-red-500"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Fixed Navigation Bar Icons Style + Items Manager */}
              <div className="pt-3 space-y-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                  {language === 'ar'
                    ? 'تصميم أيقونات القائمة الثابتة في أسفل التطبيق'
                    : 'Bottom Fixed Navigation Icons Style'}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {BOTTOM_NAV_STYLES.map((st) => {
                    const active = activeBottomNavStyle === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => updateBottomNavStyle(st.id)}
                        className="p-2 rounded-xl text-start transition-colors"
                        style={{
                          backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                          color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                          border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                        }}
                      >
                        <div className="text-[11px] font-bold truncate">{st.name[language]}</div>
                        <div className="text-[10px] opacity-80 truncate">{st.subtitle[language]}</div>
                      </button>
                    );
                  })}
                </div>

                {/* Add / Remove / Reorder Bottom Navigation Bar Items */}
                <div className="p-3 rounded-xl space-y-2.5" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                      {language === 'ar'
                        ? `التحكم في القائمة السفلى (${formatDigits(bottomNavItemsCfg.length)} عناصر — إضافة وحذف وتحريك)`
                        : `Customize Bottom Nav Bar (${bottomNavItemsCfg.length} items)`}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateBottomNavItemsList(DEFAULT_BOTTOM_NAV_ITEMS)}
                      className="text-[10px] font-bold"
                      style={{ color: 'var(--accent-gold)' }}
                    >
                      {language === 'ar' ? 'استعادة الافتراضي' : 'Reset'}
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {bottomNavItemsCfg.map((navIt, idx) => (
                      <div
                        key={navIt.id}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[11px]"
                        style={{ backgroundColor: 'var(--bg-surface-alt)' }}
                      >
                        <span className="font-bold truncate">{navIt.label[language]}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => {
                              const arr = [...bottomNavItemsCfg];
                              [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                              updateBottomNavItemsList(arr);
                            }}
                            className="px-2 py-0.5 rounded bg-white/80 text-slate-800 disabled:opacity-35 font-bold"
                            aria-label="Move earlier"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            disabled={idx === bottomNavItemsCfg.length - 1}
                            onClick={() => {
                              const arr = [...bottomNavItemsCfg];
                              [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
                              updateBottomNavItemsList(arr);
                            }}
                            className="px-2 py-0.5 rounded bg-white/80 text-slate-800 disabled:opacity-35 font-bold"
                            aria-label="Move later"
                          >
                            ↓
                          </button>
                          {bottomNavItemsCfg.length > 2 && (
                            <button
                              type="button"
                              onClick={() => updateBottomNavItemsList(bottomNavItemsCfg.filter((x) => x.id !== navIt.id))}
                              className="px-2 py-0.5 rounded bg-red-500/15 text-red-600 font-bold"
                              aria-label="Delete bottom nav item"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {bottomNavItemsCfg.length < 7 && (
                    <div className="space-y-1">
                      <div className="text-[10px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                        {language === 'ar' ? 'أضف عنصراً إلى القائمة السفلى (حتى 7 عناصر):' : 'Add to Bottom Nav Bar (max 7):'}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {BOTTOM_NAV_ADDABLE_CATALOG.filter(
                          (cat) => !bottomNavItemsCfg.some((cur) => cur.action === cat.action)
                        )
                          .slice(0, 12)
                          .map((cat) => (
                            <button
                              key={`add-nav-${cat.action}`}
                              type="button"
                              onClick={() =>
                                updateBottomNavItemsList([
                                  ...bottomNavItemsCfg,
                                  { ...cat, id: `m-custom-${cat.action}-${Date.now()}` },
                                ])
                              }
                              className="px-2 py-1 rounded-lg text-[10px] font-bold"
                              style={{
                                backgroundColor: 'var(--accent-soft)',
                                color: 'var(--accent-primary)',
                              }}
                            >
                              + {cat.label[language]}
                            </button>
                          ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Sections & Corners Order, Visibility & Custom Creation */}
                <div className="p-3 rounded-xl space-y-2.5" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                      {language === 'ar'
                        ? 'إدارة الأقسام والأركان (إضافة قسم، إخفاء، ثيم المكتبة)'
                        : 'Sections, Corners & Library Themes'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSectionLayoutCfg(DEFAULT_SECTION_LAYOUT)}
                      className="text-[10px] font-bold"
                      style={{ color: 'var(--accent-gold)' }}
                    >
                      {language === 'ar' ? 'إعادة ضبط' : 'Reset'}
                    </button>
                  </div>

                  {/* Library Theme Chooser */}
                  <div className="space-y-1">
                    <div className="text-[10px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {language === 'ar' ? 'ثيم المكتبة الإسلامية المستقلة:' : 'Library Section Theme:'}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {LIBRARY_THEMES.map((lt) => {
                        const active = sectionLayoutCfg.libraryThemeId === lt.id;
                        return (
                          <button
                            key={`lib-thm-${lt.id}`}
                            type="button"
                            onClick={() => updateSectionLayoutCfg({ libraryThemeId: lt.id })}
                            className="px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1.5"
                            style={{
                              backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                              color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                              border: '1px solid var(--border-subtle)',
                            }}
                          >
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: lt.accentColor }} />
                            <span>{lt.name[language]}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Add New Custom Section / Corner */}
                  <div className="pt-2 space-y-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                    <div className="text-[10px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {language === 'ar' ? 'إضافة ركن أو قسم جديد خاص بك:' : 'Add Custom Section or Corner:'}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <input
                        type="text"
                        value={newSectionTitle}
                        onChange={(e) => setNewSectionTitle(e.target.value)}
                        placeholder={language === 'ar' ? 'اسم القسم أو الركن الجديد...' : 'Custom section title...'}
                        className="flex-1 min-w-[140px] min-h-[34px] px-2.5 rounded-lg text-xs outline-none"
                        style={{
                          backgroundColor: 'var(--bg-surface-alt)',
                          color: 'var(--text-primary)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      />
                      <select
                        value={newSectionGroup}
                        onChange={(e) => setNewSectionGroup(e.target.value as 'corner' | 'library' | 'tool')}
                        className="min-h-[34px] px-2 rounded-lg text-[11px] font-bold"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        <option value="corner">{language === 'ar' ? 'الأركان' : 'Corner'}</option>
                        <option value="library">{language === 'ar' ? 'المكتبة' : 'Library'}</option>
                        <option value="tool">{language === 'ar' ? 'البرامج' : 'Tool'}</option>
                      </select>
                      <select
                        value={newSectionTarget}
                        onChange={(e) => setNewSectionTarget(e.target.value as BottomNavItemConfig['action'])}
                        className="min-h-[34px] px-2 rounded-lg text-[11px] font-bold"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        {BOTTOM_NAV_ADDABLE_CATALOG.map((cat) => (
                          <option key={`tgt-${cat.action}`} value={cat.action}>
                            {cat.label[language]}
                          </option>
                        ))}
                      </select>
                      <select
                        value={newSectionIcon}
                        onChange={(e) => setNewSectionIcon(e.target.value as CustomIconId)}
                        className="min-h-[34px] px-2 rounded-lg text-[11px] font-bold"
                        style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
                      >
                        {CUSTOM_ICON_OPTIONS.slice(0, 30).map((ic) => (
                          <option key={`nsi-${ic.id}`} value={ic.id}>
                            {ic.label[language]}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const name = newSectionTitle.trim();
                          if (!name) return;
                          const item: CustomUserSection = {
                            id: `user-sec-${Date.now()}`,
                            titleAr: name,
                            titleEn: name,
                            group: newSectionGroup,
                            iconId: newSectionIcon,
                            targetRouteAction: newSectionTarget,
                          };
                          updateSectionLayoutCfg({
                            customSections: [...sectionLayoutCfg.customSections, item],
                          });
                          setNewSectionTitle('');
                        }}
                        className="min-h-[34px] px-3 rounded-lg text-[11px] font-bold"
                        style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                      >
                        + {language === 'ar' ? 'إضافة' : 'Add'}
                      </button>
                    </div>

                    {sectionLayoutCfg.customSections.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {sectionLayoutCfg.customSections.map((cs) => (
                          <span
                            key={cs.id}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold"
                            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                          >
                            <span>{cs.titleAr}</span>
                            <button
                              type="button"
                              onClick={() =>
                                updateSectionLayoutCfg({
                                  customSections: sectionLayoutCfg.customSections.filter((x) => x.id !== cs.id),
                                })
                              }
                              className="text-red-600 font-bold"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        )}

        {/* 4B-2. Dedicated Mushaf Appearance, Borders & Ornaments Settings (Synced with Mushaf) */}
        {activeSettingsTab === 'mushaf' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
            <BookText className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
            <span>
              {language === 'ar'
                ? 'إعدادات المصحف الشريف والزخارف والإطارات'
                : 'Mushaf Appearance, Illuminated Borders & Ornaments'}
            </span>
          </div>

          <div
            className="p-3.5 rounded-2xl space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {/* Paper Theme Selector */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar' ? `لون ورق المصحف (${formatDigits(MUSHAF_PAPER_THEMES.length)})` : 'Mushaf Paper Theme'}
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {MUSHAF_PAPER_THEMES.map((pt) => {
                  const selected = mushafPaperTheme === pt.id;
                  return (
                    <button
                      key={`drw-mp-${pt.id}`}
                      type="button"
                      onClick={() => updateMushafPaper(pt.id)}
                      className="min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      style={{
                        backgroundColor: selected ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: selected ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        border: `1.5px solid ${selected ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${pt.previewSwatches[0]} 50%, ${pt.previewSwatches[2]} 50%)`,
                          border: `1px solid ${pt.previewSwatches[1]}`,
                        }}
                      />
                      <span>{pt.name[language]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Illuminated Border / Edge Pattern Selector */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar' ? `زخرف حواف وإطار المصحف (${formatDigits(MUSHAF_EDGE_STYLES.length)})` : 'Illuminated Edge Border'}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {MUSHAF_EDGE_STYLES.map((ed) => {
                  const selected = mushafEdgeStyle === ed.id;
                  return (
                    <button
                      key={`drw-ed-${ed.id}`}
                      type="button"
                      onClick={() => updateMushafEdge(ed.id)}
                      className="min-h-[30px] px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1.5"
                      style={{
                        backgroundColor: selected ? 'var(--accent-gold)' : 'var(--bg-surface)',
                        color: selected ? '#FFFFFF' : 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: ed.previewColor }} />
                      <span>{ed.name[language]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Frame Thickness & Border Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {language === 'ar' ? 'سُمك الإطار:' : 'Frame Width:'}
              </span>
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'thin', ar: 'رفيع', en: 'Thin' },
                    { id: 'medium', ar: 'متوسط', en: 'Medium' },
                    { id: 'ornate', ar: 'فاخر عريض', en: 'Ornate' },
                  ] as const
                ).map((th) => {
                  const active = mushafFrameCfg.thickness === th.id;
                  return (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => updateMushafFrame({ thickness: th.id, showOuterFrame: true })}
                      className="min-h-[28px] px-2.5 rounded-lg text-[10px] font-bold"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      }}
                    >
                      {language === 'ar' ? th.ar : th.en}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Surah Banner / Cartouche Color Chooser */}
            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {language === 'ar'
                  ? 'لون مكان وشارة كتابة السور في المصحف:'
                  : 'Surah Cartouche Banner Color:'}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {MUSHAF_CARTOUCHE_COLORS.map((cc) => {
                  const active = (mushafFrameCfg.cartoucheColor || 'theme') === cc.id;
                  return (
                    <button
                      key={`cc-${cc.id}`}
                      type="button"
                      onClick={() => updateMushafFrame({ cartoucheColor: cc.id })}
                      className="min-h-[28px] px-2.5 rounded-lg text-[10px] font-bold flex items-center gap-1.5"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {cc.border && (
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: cc.bg, border: `1.5px solid ${cc.border}` }}
                        />
                      )}
                      <span>{cc.name[language]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mushaf Symbols & Illuminated Ornaments Toggles */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {(
                [
                  {
                    key: 'showOuterFrame',
                    ar: 'الإطار الخارجي المزخرف',
                    en: 'Outer Border',
                    val: mushafFrameCfg.showOuterFrame,
                    onClick: () => updateMushafFrame({ showOuterFrame: !mushafFrameCfg.showOuterFrame }),
                  },
                  {
                    key: 'showCornerOrnaments',
                    ar: 'زوايا المصحف الذهبية',
                    en: 'Corner Ornaments',
                    val: mushafFrameCfg.showCornerOrnaments,
                    onClick: () => updateMushafFrame({ showCornerOrnaments: !mushafFrameCfg.showCornerOrnaments }),
                  },
                  {
                    key: 'showTajweedColors',
                    ar: 'ألوان أحكام التجويد',
                    en: 'Tajweed Colors',
                    val: mushafSymbolsCfg.showTajweedColors,
                    onClick: () => updateMushafSymbols({ showTajweedColors: !mushafSymbolsCfg.showTajweedColors }),
                  },
                  {
                    key: 'showWaqfMarks',
                    ar: 'رموز الوقف والوصل',
                    en: 'Waqf Symbols',
                    val: mushafSymbolsCfg.showWaqfMarks,
                    onClick: () => updateMushafSymbols({ showWaqfMarks: !mushafSymbolsCfg.showWaqfMarks }),
                  },
                  {
                    key: 'showMarginBadge',
                    ar: 'شارة الربع والحزب',
                    en: 'Hizb Margin Badge',
                    val: mushafSymbolsCfg.showMarginBadge,
                    onClick: () => updateMushafSymbols({ showMarginBadge: !mushafSymbolsCfg.showMarginBadge }),
                  },
                  {
                    key: 'showPageFooter',
                    ar: 'رقم الصفحة بالأسفل',
                    en: 'Bottom Page #',
                    val: mushafSymbolsCfg.showPageFooter,
                    onClick: () => updateMushafSymbols({ showPageFooter: !mushafSymbolsCfg.showPageFooter }),
                  },
                ] as const
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={item.onClick}
                  className="min-h-[32px] px-2 py-1 rounded-xl text-[10px] font-bold flex items-center justify-between gap-1"
                  style={{
                    backgroundColor: item.val ? 'var(--accent-soft)' : 'var(--bg-surface)',
                    color: item.val ? 'var(--accent-primary)' : 'var(--text-muted)',
                    border: `1px solid ${item.val ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <span className="truncate">{language === 'ar' ? item.ar : item.en}</span>
                  <span>{item.val ? '✓' : '✕'}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        )}

        {/* 4C. Mosque Header Backdrop Chooser & Custom Upload */}
        {mosqueBgConfig && onChangeMosqueBgConfig && activeSettingsTab === 'mosque' && (
          <div ref={mosqueBgSectionRef} className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
                <ImageIcon className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                <span>
                  {language === 'ar'
                    ? `خلفيات وصور المسجد في أعلى الرئيسية (${formatDigits(MOSQUE_HEADER_BACKDROPS.length)})`
                    : `Home Mosque Backdrops (${MOSQUE_HEADER_BACKDROPS.length})`}
                </span>
              </div>
              <label
                className="min-h-[34px] px-3 rounded-xl text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-primary)',
                  border: '1px solid var(--accent-primary)',
                }}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'رفع صورة / فيديو حي' : 'Upload Image / Video'}</span>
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
                      // Keep small preview out of localStorage to avoid quota failures
                      const nextMotion =
                        !mosqueBgConfig.motionEffect || mosqueBgConfig.motionEffect === 'none'
                          ? 'auto'
                          : mosqueBgConfig.motionEffect;
                      onChangeMosqueBgConfig({
                        ...mosqueBgConfig,
                        selectedId: 'custom_upload',
                        customImageDataUrl: meta.kind === 'image' ? meta.objectUrl : undefined,
                        motionEffect: nextMotion,
                      });
                      setMosqueMediaFeedback(
                        meta.kind === 'video'
                          ? `تم تفعيل خلفية الفيديو الحية تلقائياً: ${meta.name}`
                          : `تم تفعيل الخلفية الحية تلقائياً: ${meta.name}`
                      );
                      window.setTimeout(() => setMosqueMediaFeedback(null), 3200);
                    } catch (err) {
                      setMosqueMediaFeedback(getCustomMediaErrorAr(err));
                      window.setTimeout(() => setMosqueMediaFeedback(null), 4000);
                    }
                  }}
                />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={async () => {
                  const copied = await copyCustomMedia('mosque_bg_v1', 'adhan_bg_v1');
                  if (copied) {
                    try {
                      localStorage.setItem('maalem_adhan_wallpaper', 'custom_adhan_upload');
                    } catch {
                      // ignore
                    }
                    window.dispatchEvent(
                      new CustomEvent(ADHAN_WALLPAPER_SYNC_EVENT, {
                        detail: { wallpaperId: 'custom_adhan_upload', motionOverride: 'auto' },
                      })
                    );
                    setMosqueMediaFeedback('تم دمج نفس الخلفية الحية مع شاشة الأذان بنجاح');
                  } else {
                    setMosqueMediaFeedback('ارفع صورة أو فيديو للمسجد أولاً لمشاركته مع شاشة الأذان');
                  }
                  window.setTimeout(() => setMosqueMediaFeedback(null), 3000);
                }}
                className="px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer border"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--accent-primary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {language === 'ar' ? 'تطبيق نفس الخلفية على شاشة الأذان' : 'Apply to Adhan Screen'}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await clearCustomMedia('mosque_bg_v1');
                  if (mosqueBgConfig.selectedId === 'custom_upload') {
                    onChangeMosqueBgConfig({
                      ...mosqueBgConfig,
                      selectedId: MOSQUE_HEADER_BACKDROPS[0].id,
                      customImageDataUrl: undefined,
                    });
                  }
                  setMosqueMediaFeedback('تمت إزالة الخلفية المخصصة');
                  window.setTimeout(() => setMosqueMediaFeedback(null), 2200);
                }}
                className="px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer border"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-muted)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {language === 'ar' ? 'إزالة الخلفية المرفوعة' : 'Remove custom'}
              </button>
            </div>
            {mosqueMediaFeedback && (
              <div
                className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold border"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-primary)',
                  borderColor: 'var(--accent-primary)',
                }}
              >
                {mosqueMediaFeedback}
              </div>
            )}
            <div
              className="rounded-2xl p-2.5 space-y-2"
              style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold" style={{ color: 'var(--text-primary)' }}>
                  {language === 'ar' ? 'الحركة السماوية والمزامنة' : 'Sky Motion & Adhan Sync'}
                </span>
                <button
                  type="button"
                  onClick={() => syncMotionEffectToAdhan(mosqueBgConfig.motionEffect || 'stars')}
                  className="px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                >
                  {language === 'ar' ? 'مزامنة مع شاشة الأذان' : 'Sync with Adhan Screen'}
                </button>
              </div>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { id: 'auto', ar: 'تلقائي', en: 'Auto' },
                    { id: 'stars', ar: 'نجوم', en: 'Stars' },
                    { id: 'clouds', ar: 'سحب', en: 'Clouds' },
                    { id: 'sun_rays', ar: 'أشعة', en: 'Rays' },
                    { id: 'lantern_glow', ar: 'قناديل', en: 'Lanterns' },
                    { id: 'rain', ar: 'غيث ومطر', en: 'Rain' },
                    { id: 'petals', ar: 'بتلات', en: 'Petals' },
                    { id: 'sacred_geometry', ar: 'زخرفة', en: 'Geometry' },
                    { id: 'none', ar: 'سكون', en: 'Static' },
                  ] as { id: MosqueMotionEffect; ar: string; en: string }[]
                ).map((m) => {
                  const active = (mosqueBgConfig.motionEffect || 'auto') === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onChangeMosqueBgConfig({ ...mosqueBgConfig, motionEffect: m.id })}
                      className="px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                      }}
                    >
                      {language === 'ar' ? m.ar : m.en}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {MOSQUE_HEADER_BACKDROPS.map((item) => {
                const selected = mosqueBgConfig.selectedId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      const nextMotion = !mosqueBgConfig.motionEffect || mosqueBgConfig.motionEffect === 'none' ? 'auto' : mosqueBgConfig.motionEffect;
                      onChangeMosqueBgConfig({ ...mosqueBgConfig, selectedId: item.id, motionEffect: nextMotion });
                    }}
                    className="rounded-xl overflow-hidden text-start border transition-all cursor-pointer"
                    style={{
                      borderColor: selected ? 'var(--accent-gold)' : 'var(--border-subtle)',
                      backgroundColor: 'var(--bg-surface-alt)',
                      minHeight: '88px',
                    }}
                  >
                    <div className="relative w-full" style={{ height: '60px', background: item.gradientCss }}>
                      {item.imageUrl && (
                        <img src={item.imageUrl} alt={item.titleAr} className="w-full h-full object-cover" />
                      )}
                      {item.isCourtyardCinema && (
                        <span className="absolute bottom-1 start-1 px-1.5 py-0.5 rounded bg-black/70 text-[9px] font-bold text-amber-300 backdrop-blur-xs">
                          {language === 'ar' ? 'ساحة حية' : 'Live'}
                        </span>
                      )}
                      {selected && (
                        <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <div className="p-1.5 text-[10px] font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                      {language === 'ar' ? item.titleAr : item.titleEn}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 4D. Default Qibla Compass Theme */}
        {activeSettingsTab === 'mushaf' && (
        <div className="mt-4 pt-4 space-y-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
            <Compass className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
            <span>{language === 'ar' ? `ثيم بوصلة القبلة الافتراضي (${formatDigits(20)} ثيماً)` : 'Default Qibla Compass Theme (20)'}</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'kaaba_gold', ar: 'الذهبي المكي', dot: '#EAB308' },
                { id: 'andalusi_turquoise', ar: 'الأزرق الأندلسي', dot: '#38BDF8' },
                { id: 'rawdah_emerald', ar: 'الزمرد النبوي', dot: '#34D399' },
                { id: 'royal_sapphire', ar: 'الياقوتي الملكي', dot: '#818CF8' },
                { id: 'antique_brass', ar: 'النحاسي التراثي', dot: '#D97706' },
                { id: 'madinah_pearl', ar: 'لؤلؤة المدينة', dot: '#0369A1' },
                { id: 'obsidian_star', ar: 'الأوبسيديان الليلي', dot: '#22D3EE' },
                { id: 'algerian_zellige', ar: 'الزليج الجزائري', dot: '#10B981' },
                { id: 'rose_damascus', ar: 'الورد الدمشقي', dot: '#F472B6' },
                { id: 'qibla_jade_crystal', ar: 'اليشب الكريستالي', dot: '#2DD4BF' },
                { id: 'maghreb_indigo_gold', ar: 'النيلي المغربي', dot: '#F59E0B' },
                { id: 'desert_amber_sun', ar: 'عنبر الصحراء', dot: '#F97316' },
                { id: 'haram_marble_teal', ar: 'رخام الحرم', dot: '#0F766E' },
                { id: 'celestial_silver_dial', ar: 'الفضي الفلكي', dot: '#94A3B8' },
                { id: 'cordoba_crimson_gold', ar: 'قرمزي قرطبة', dot: '#E11D48' },
                { id: 'astrolabe_brass', ar: 'الأسطرلاب النحاسي', dot: '#F59E0B' },
                { id: 'maritime_compass', ar: 'البوصلة البحرية', dot: '#38BDF8' },
                { id: 'digital_qibla_radar', ar: 'رادار القبلة الرقمي', dot: '#10B981' },
                { id: 'algerian_crescent', ar: 'الهلال الجزائري', dot: '#DC2626' },
                { id: 'classic_nautical', ar: 'وردة الرياح', dot: '#1E3A8A' },
              ] as { id: QiblaCompassThemeId; ar: string; dot: string }[]
            ).map((ct) => {
              const active = defaultCompassTheme === ct.id;
              return (
                <button
                  key={ct.id}
                  type="button"
                  onClick={() => {
                    setDefaultCompassTheme(ct.id);
                    try {
                      localStorage.setItem('maalem_qibla_compass_theme', ct.id);
                    } catch {
                      // ignore
                    }
                  }}
                  className="min-h-[34px] px-2 py-1 rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: ct.dot }} />
                  <span className="truncate">{ct.ar}</span>
                </button>
              );
            })}
          </div>
        </div>
        )}

        {/* 4E. Backup Export / Restore JSON & Safe Reset */}
        {activeSettingsTab === 'tickers' && (
        <div className="mt-4 pt-4 space-y-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <div className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {language === 'ar' ? 'النسخ الاحتياطي للإعدادات والملاحظات' : 'Backup, Restore & Reset'}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                try {
                  const keys = [
                    'maalem_notes_v1',
                    'maalem_ticker_settings_v1',
                    'maalem_mosque_bg_cfg',
                    'maalem_adhkar_theme',
                    'maalem_qibla_compass_theme',
                    'maalem_custom_section_icons',
                    'maalem_adhkar_lang',
                  ];
                  const payload: Record<string, string | null> = {};
                  keys.forEach((k) => {
                    payload[k] = localStorage.getItem(k);
                  });
                  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `adhkar-backup-${new Date().toISOString().slice(0, 10)}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                  setBackupNotice(language === 'ar' ? 'تم تصدير النسخة الاحتياطية ✓' : 'Backup exported ✓');
                } catch {
                  setBackupNotice(language === 'ar' ? 'تعذر التصدير' : 'Export failed');
                }
              }}
              className="min-h-[40px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'تصدير نسخة JSON' : 'Export JSON'}</span>
            </button>

            <button
              type="button"
              onClick={() => backupImportRef.current?.click()}
              className="min-h-[40px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'استيراد نسخة' : 'Import JSON'}</span>
            </button>
            <input
              ref={backupImportRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  try {
                    const parsed = JSON.parse(String(reader.result || '{}')) as Record<string, string | null>;
                    Object.entries(parsed).forEach(([k, v]) => {
                      if (k.startsWith('maalem_') && typeof v === 'string') {
                        localStorage.setItem(k, v);
                      }
                    });
                    setBackupNotice(
                      language === 'ar'
                        ? 'تم الاستيراد بنجاح، أعد تحميل الصفحة لتطبيق كل التغييرات.'
                        : 'Imported! Reload page to apply all settings.'
                    );
                  } catch {
                    setBackupNotice(language === 'ar' ? 'ملف غير صالح' : 'Invalid JSON file');
                  }
                };
                reader.readAsText(file);
                e.target.value = '';
              }}
            />
          </div>

          {!confirmResetAll ? (
            <button
              type="button"
              onClick={() => setConfirmResetAll(true)}
              className="w-full min-h-[38px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
              style={{
                backgroundColor: 'rgba(220, 38, 38, 0.08)',
                color: '#DC2626',
                border: '1px solid rgba(220, 38, 38, 0.25)',
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'إعادة ضبط الإعدادات للوضع الافتراضي' : 'Reset Settings'}</span>
            </button>
          ) : (
            <div className="p-3 rounded-xl flex items-center justify-between gap-2 text-xs" style={{ backgroundColor: 'rgba(220, 38, 38, 0.08)', color: '#DC2626' }}>
              <span>{language === 'ar' ? 'تأكيد إعادة الضبط؟' : 'Confirm reset?'}</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onSelectTheme(APP_THEMES[0].id);
                    onChangeFontScale('md');
                    onChangeArabicFont('amiri');
                    onChangeBrightnessPct(100);
                    onResetCustomSectionIcons?.();
                    onResetCustomSectionIconStyles?.();
                    setConfirmResetAll(false);
                    setBackupNotice(language === 'ar' ? 'تم استعادة الإعدادات الافتراضية ✓' : 'Defaults restored ✓');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-bold"
                >
                  {language === 'ar' ? 'نعم' : 'Yes'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(false)}
                  className="px-2.5 py-1 rounded-lg bg-white text-slate-800 font-bold"
                >
                  {language === 'ar' ? 'إلغاء' : 'No'}
                </button>
              </div>
            </div>
          )}
          {backupNotice && (
            <p className="text-[11px] font-semibold" style={{ color: 'var(--accent-primary)' }}>
              {backupNotice}
            </p>
          )}
        </div>
        )}

        {/* Compact Bottom Quick Links (Always visible cleanly inside Footer or Tickets tab) */}
        <div className="mt-4 pt-3 space-y-2.5" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <div ref={themesSectionRef} className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenReminders();
              }}
              className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--gold-soft)',
                color: 'var(--accent-gold)',
              }}
            >
              <Bell className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.drawer.openRemindersBtn}</span>
            </button>

            {onOpenAuth && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAuth();
                }}
                className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-primary)',
                  border: '1px solid var(--accent-primary)',
                }}
              >
                <UserCheck className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {language === 'ar' ? 'تسجيل الأعضاء' : 'Members'}
                </span>
              </button>
            )}
          </div>

          {onOpenDeveloperSpace && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDeveloperSpace();
              }}
              className="w-full min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--accent-gold)',
              }}
            >
              <Shield className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
              <span className="truncate">
                {language === 'ar'
                  ? 'لوحة المطور والمشرفين وقاعدة البيانات'
                  : 'Developer Console & Database'}
              </span>
            </button>
          )}

          <PWAInstallButton language={language} variant="drawer" />
        </div>
        </div>
        )}
      </div>

      {/* Standalone 4K Themes & 3D Icons Popup Modal */}
      <ThemesAndIconsModal
        open={themesPopupOpen}
        onClose={() => setThemesPopupOpen(false)}
        language={language}
        activeThemeId={activeThemeId}
        onSelectTheme={onSelectTheme}
        iconStyle={iconStyle}
        onChangeIconStyle={onChangeIconStyle}
      />

      {/* Direct Phone Adhan & Battery Settings Modal */}
      <AdhanPhoneSetupModal
        open={phoneSetupModalOpen}
        language={language}
        onClose={() => setPhoneSetupModalOpen(false)}
      />
    </div>
  );
};
