export type Language = 'ar' | 'fr' | 'en';

export type AppTab = 'adhkar' | 'quran' | 'prayers' | 'library' | 'tasbeeh' | 'corner' | 'tool';

export type AdhkarSubTab =
  | 'home'
  | 'adhkar'
  | 'duas'
  | 'reminders'
  | 'agenda'
  | 'goodwill'
  | 'charity'
  | 'zakat'
  | 'mirath';
export type PrayersSubTab = 'times' | 'adhan' | 'worship';

// Pure reading sections inside the Independent Islamic Library (no Corners or Standalone Tools)
export type LibrarySubTab =
  | 'books'
  | 'fatwas'
  | 'booklets'
  | 'daily_info'
  | 'daily_figures'
  | 'alf_sunnah'
  | 'stories'
  | 'siyar'
  | 'sahabah'
  | 'history'
  | 'benefits';

// Dedicated Corners (الأركان المستقلة)
export type CornerSubTab =
  | 'brothers'
  | 'sisters'
  | 'tahara'
  | 'kids'
  | 'arkan'
  | 'names_ruqyah'
  | 'tawhid'
  | 'why_worship'
  | 'upbringing';

// Standalone Interactive Apps & Utilities (الأدوات والبرامج المستقلة)
export type StandaloneToolId =
  | 'tv_live'
  | 'radio_live'
  | 'anasheed'
  | 'news'
  | 'currency'
  | 'herbal'
  | 'prophetic_medicine'
  | 'games'
  | 'competitions'
  | 'hijri_converter'
  | 'notes'
  | 'jobs'
  | 'live_room'
  | 'developer_space'
  | 'offline_maps'
  | 'altimeter'
  | 'sports'
  | 'air_sea_tracker'
  | 'quran_reciters'
  | 'thinkers'
  | 'weather_radar'
  | 'hajj_umrah'
  | 'audio_studio'
  | 'sky_map'
  | 'plant_scanner'
  | 'pro_encyclopedia'
  | 'calligraphy_studio'
  | 'fasting_tracker'
  | 'study_focus'
  | 'dream_interpretation'
  | 'podcast_studio'
  | 'arabic_dictionary'
  | 'habit_builder'
  | 'science_unit_converter'
  | 'shaarawi_lessons'
  | 'religious_series'
  | 'documentaries'
  | 'language_academy'
  | 'algeria_education'
  | 'office_suite'
  | 'editor_corner'
  | 'arabic_poetry'
  | 'video_reader'
  | 'file_converters'
  | 'app_updates'
  | 'public_services'
  | 'khatma_planner'
  | 'fiqh_encyclopedia'
  | 'first_aid_guide'
  | 'ramadan'
  | 'algeria_salary'
  | 'scientific_calculator'
  | 'smart_utilities'
  | 'earthquakes'
  | 'video_compressor'
  | 'be_a_poet';

export type TasbeehSubTab = 'misbaha' | 'race';
export type QuranPaperTheme =
  | 'parchment'
  | 'ivory'
  | 'night'
  | 'andalusi_emerald'
  | 'madinah_royal'
  | 'warsh_maghribi'
  | 'masjid_turquoise'
  | 'rose_ottoman'
  | 'saffron_warm'
  | 'olive_sanctuary'
  | 'obsidian_gold'
  | 'sepia_heritage'
  | 'azure_fajr'
  | 'nabawi_travertine_2027'
  | 'royal_cobalt_2027'
  | 'andalusi_blue_gold'
  | 'damascus_cedar'
  | 'qurtuba_amber'
  | 'madinah_emerald_night'
  | 'fez_turquoise_cream'
  | 'royal_navy_silver'
  | 'algiers_alabaster'
  | 'maghrebi_emerald_gold'
  | 'cairo_cream_naskh'
  | 'qamar_midnight_silver'
  | 'safa_sand_ivory'
  | 'cordoba_royal_indigo'
  | 'damascus_jasmine_cream'
  | 'tlemcen_emerald_gold'
  | '4k_makkah_gold_vellum'
  | '4k_alhambra_sapphire'
  | '4k_oled_night_emerald'
  | '4k_pearl_marble_3d';

export type MushafEdgeStyle =
  | 'andalusi_mosaic'
  | 'royal_gold_filigree'
  | 'maghrebi_knots'
  | 'madinah_classic'
  | 'minimal_hairline'
  | 'andalusi_star_border'
  | 'ottoman_illumination'
  | 'maghrebi_double_gold'
  | 'fine_arabesque_frame'
  | 'teal_islamic_band'
  | 'moslay_classic'
  | 'andalusi_gold_arch'
  | 'madinah_emerald_lace'
  | 'warsh_azure_gold'
  | 'beveled_3d_gold'
  | 'carved_marble_arch'
  | 'wursha_turquoise_bronze'
  | 'cordoba_cobalt_gold'
  | 'damask_emerald_ivory'
  | 'navy_geometric_gold'
  | 'madinah_sky_lace'
  | 'classic_brown_aqua'
  | 'botanical_floral'
  | 'ivory_turquoise_taj';

export type MushafCartoucheColorId =
  | 'theme'
  | 'gold'
  | 'emerald'
  | 'turquoise'
  | 'indigo'
  | 'burgundy'
  | 'bronze'
  | 'obsidian';

export interface MushafFrameConfig {
  thickness: 'thin' | 'medium' | 'ornate';
  showOuterFrame: boolean;
  showCornerOrnaments: boolean;
  showInnerBorder: boolean;
  borderColor?: 'theme' | 'gold' | 'emerald' | 'sapphire' | 'bronze' | 'obsidian';
  cartoucheColor?: MushafCartoucheColorId;
  innerStyle?: 'solid' | 'double' | 'ornate_dots' | 'dashed';
  surahBoxBgColor?: string;
  surahBoxBorderColor?: string;
  surahBoxTextColor?: string;
  surahBoxScalePct?: number;
  symbolAccentColor?: string;
  symbolBgColor?: string;
  symbolScalePct?: number;
  pageBoxBgColor?: string;
  pageBoxTextColor?: string;
  pageBoxScalePct?: number;
}

export interface MushafSymbolsConfig {
  showMarginBadge: boolean;
  showSurahCartouche: boolean;
  showHizbHeader: boolean;
  showPageFooter: boolean;
  showTajweedColors: boolean;
  showWaqfMarks: boolean;
  rosetteScale: 'compact' | 'normal' | 'large';
  surahTitleLocation?: 'inside_cartouche' | 'top_frame' | 'corner_badge';
  pageNumberLocation?: 'bottom_center' | 'bottom_corners' | 'top_header';
  symbolLocation?: 'side_margin' | 'top_strip' | 'inline_corners';
}

export interface MushafDimensionsConfig {
  widthMode: 'compact' | 'standard' | 'wide' | 'full';
  customWidthPx: number;
  minHeightPx: number;
  fontSizePx: number;
  lineHeightScale: number;
  paddingPx: number;
}

export interface UiDimensionsConfig {
  uiScalePct: number; // 85..125
  cardRadiusPx: number; // 12..32
  cardPaddingPx: number; // 12..28
  heroHeightPx: number; // 220..460
  weatherCardScalePct: number; // 85..120
  wakeLockModeVeille: boolean;
  globalRainOverlay: 'auto' | 'always' | 'off';
  globalAtmosphereEffect?:
    | 'auto'
    | 'rain'
    | 'snow'
    | 'stars_fireflies'
    | 'petals_breeze'
    | 'sacred_geometry'
    | 'aurora_glow'
    | 'off';
}

export type AppIconStyle =
  | 'circle'
  | 'squircle'
  | 'royal_framed'
  | 'outline_elegant'
  | 'glass_badge'
  | 'hex_crest'
  | 'octagon_seal'
  | 'neon_halo'
  | 'double_ring'
  | 'emerald_emblem'
  | 'soft_leaf'
  | 'mihrab_arch'
  | 'diamond_jewel'
  | 'islamic_star8'
  | 'pastel_frosted'
  | '3d_beveled_gem'
  | '3d_gold_coin'
  | '3d_glass_prism'
  | '3d_ceramic_tile'
  | 'glass_emerald_orb'
  | 'glass_aurora_tile'
  | 'glass_gold_frame'
  | 'glass_frost_capsule';

export type QiblaCompassThemeId =
  | 'kaaba_gold'
  | 'andalusi_turquoise'
  | 'rawdah_emerald'
  | 'royal_sapphire'
  | 'antique_brass'
  | 'madinah_pearl'
  | 'obsidian_star'
  | 'algerian_zellige'
  | 'rose_damascus'
  | 'qibla_jade_crystal'
  | 'maghreb_indigo_gold'
  | 'desert_amber_sun'
  | 'haram_marble_teal'
  | 'celestial_silver_dial'
  | 'cordoba_crimson_gold'
  | 'astrolabe_brass'
  | 'maritime_compass'
  | 'digital_qibla_radar'
  | 'algerian_crescent'
  | 'classic_nautical'
  | 'madinah_green_gold'
  | 'quds_dome_gold'
  | 'andalus_astrolabe_night'
  | 'royal_pearl_emerald'
  | 'precision_360_nw'
  | 'royal_3d_brass'
  | 'sapphire_3d_glass'
  | 'emerald_3d_marble'
  | 'moroccan_zellij_compass'
  | 'ottoman_tulip_gold'
  | 'alhambra_terracotta'
  | 'celestial_star_compass'
  | 'sahara_dunes_amber'
  | 'kaaba_kiswah_royal'
  | 'crystal_ivory_pearl'
  | 'algerian_atlas_emerald'
  | 'rose_quartz_sunset'
  | 'cyber_carbon_neon';

export type RecitationVoiceRole = 'al_durahim' | 'alafasy' | 'husary' | 'minshawi';

export type WeatherVisualTheme =
  | 'auto'
  | 'sky_azure'
  | 'rain_mist'
  | 'thunderstorm'
  | 'golden_noon'
  | 'emerald_breeze'
  | 'night_indigo'
  | 'glass_crystal';

export type SallatProgramId =
  | 'book_exchange'
  | 'quran_hifz'
  | 'hadith_mutun'
  | 'siyar_study'
  | 'volunteer_khayr';

export type QuranRiwayah =
  | 'hafs'
  | 'warsh'
  | 'qalun'
  | 'duri'
  | 'susi'
  | 'shubah'
  | 'khalaf'
  | 'khallad'
  | 'hisham'
  | 'bazzi'
  | 'qunbul';
export type ArabicFontFamily =
  | 'amiri'
  | 'plex'
  | 'naskh'
  | 'scheherazade'
  | 'cairo'
  | 'tajawal'
  | 'readex'
  | 'lateef'
  | 'aref_ruqaa'
  | 'reem_kufi'
  | 'almarai'
  | 'harmattan'
  | 'markazi'
  | 'katibeh'
  | 'el_messiri'
  | 'changa'
  | 'lalezar'
  | 'rakkas'
  | 'mirza'
  | 'gulzar'
  | 'playfair'
  | 'cormorant';
export type LightingPreset = 'daylight' | 'warm' | 'soft';

export type DhikrCategoryId =
  | 'all'
  | 'morning'
  | 'evening'
  | 'mixed'
  | 'prayer'
  | 'sleep'
  | 'daily'
  | 'duas'
  | 'favorites';

export type SupplicationFilter = 'all' | 'quranic' | 'prophetic' | 'favorites';

export interface DhikrCategory {
  id: DhikrCategoryId;
  title: Record<Language, string>;
}

export interface DhikrItem {
  id: string;
  category: Exclude<DhikrCategoryId, 'all' | 'favorites'>;
  title: Record<Language, string>;
  text: string;
  translation: Record<'fr' | 'en', string>;
  count: number;
  virtue: Record<Language, string>;
  source: Record<Language, string>;
}

export interface SupplicationItem {
  id: string;
  kind: 'quranic' | 'prophetic';
  title: Record<Language, string>;
  text: string;
  translation: Record<'fr' | 'en', string>;
  benefit: Record<Language, string>;
  source: Record<Language, string>;
}

export interface IslamicHistoryEvent {
  id: string;
  hijriLabel: Record<Language, string>;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  eraTag?: Record<Language, string>;
}

export interface IslamicFigure {
  id: string;
  name: Record<Language, string>;
  era: Record<Language, string>;
  category: 'scholar' | 'companion' | 'leader';
  bio: Record<Language, string>;
  legacy: Record<Language, string>;
  keyWorksOrDeed?: Record<Language, string>;
}

export interface DailyBenefit {
  id: string;
  title: Record<Language, string>;
  category: Record<Language, string>;
  body: Record<Language, string>;
  evidence: Record<Language, string>;
  actionTip: Record<Language, string>;
}

export interface NawafilItem {
  id: string;
  kind: 'rawatib' | 'nawafil';
  title: Record<Language, string>;
  rakaat: Record<Language, string>;
  timing: Record<Language, string>;
  hadithText: string;
  hadithTranslation: Record<'fr' | 'en', string>;
  hadithSource: Record<Language, string>;
}

export type TafsirEditionId =
  | 'ar.muyassar'
  | 'ar.jalalayn'
  | 'ar.qurtubi'
  | 'ar.baghawi'
  | 'ar.waseet'
  | 'ar.miqbas';

export interface TafsirEdition {
  id: TafsirEditionId;
  name: Record<Language, string>;
  author: Record<Language, string>;
}

export interface SurahMeta {
  number: number;
  nameAr: string;
  nameEn: string;
  nameFr: string;
  ayahsCount: number;
  revelationType: 'Meccan' | 'Medinan';
}

export interface QuranAyahItem {
  numberInSurah: number;
  text: string;
  textWarsh?: string;
  tafsir: string;
  translationFr: string;
  translationEn: string;
  juz: number;
  page: number;
  hizbQuarter?: number;
  surahNumber?: number;
  surahNameAr?: string;
}

export interface QuranReciter {
  id: string;
  name: Record<Language, string>;
  country: Record<Language, string>;
  style: 'tarteel' | 'tajweed' | 'muallim';
  qiraah?: string;
  riwayah: QuranRiwayah;
  everyAyahFolder: string;
}

export interface PrayerCityPreset {
  id: string;
  wilayaCode?: string;
  name: Record<Language, string>;
  country: Record<Language, string>;
  lat: number;
  lng: number;
  method: number;
}

export type PrayerNameKey = 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export interface PrayerNotificationPrefs {
  Fajr: boolean;
  Dhuhr: boolean;
  Asr: boolean;
  Maghrib: boolean;
  Isha: boolean;
}

export interface LeaderboardParticipant {
  userId: string;
  displayName: string;
  city: string;
  totalDhikr: number;
  todayDhikr: number;
  favoritePhrase: string;
  isPublic: boolean;
}

export interface ThemePalette {
  id: string;
  name: Record<Language, string>;
  subtitle: Record<Language, string>;
  isDark: boolean;
  isGlass?: boolean;
  previewColors: [string, string, string];
  vars: {
    '--bg-canvas': string;
    '--bg-surface': string;
    '--bg-surface-alt': string;
    '--border-subtle': string;
    '--text-primary': string;
    '--text-secondary': string;
    '--text-muted': string;
    '--accent-primary': string;
    '--accent-contrast': string;
    '--accent-gold': string;
    '--accent-soft': string;
    '--gold-soft': string;
    '--shadow-card': string;
  };
}

export interface ElectronicTasbeehTheme {
  id: string;
  name: Record<Language, string>;
  bodyBg: string;
  bodyBorder: string;
  screenBg: string;
  screenText: string;
  screenSubtext: string;
  buttonBg: string;
  buttonRing: string;
}

export interface BeadTasbeehTheme {
  id: string;
  name: Record<Language, string>;
  beadFill: string;
  beadMid: string;
  beadHighlight: string;
  beadShadow: string;
  veinColor: string;
  cordColor: string;
  tasselColor: string;
  metalColor: string;
  accentRing: string;
}

export type ReminderSoundProfile =
  | 'birds'
  | 'chime'
  | 'bell'
  | 'makkah_chime'
  | 'makkah_adhan_chime'
  | 'madinah_flute'
  | 'water_brook'
  | 'crystal_water'
  | 'soft_harp'
  | 'andalusi_oud'
  | 'fajr_breeze'
  | 'night_serenade'
  | 'tasbeeh_crystal'
  | 'alert_10s_makkah'
  | 'alert_10s_crystal'
  | 'alert_15s_serene'
  | 'alert_15s_orchestral'
  | 'thunder_storm'
  | 'rain_heavy'
  | 'nature_wind'
  | 'adhan_chime_echo'
  | 'soft_oud_calm'
  | 'sahar_qiyam_bell'
  | 'quds_dawn_chime'
  | 'night_rain_thunder'
  | 'haram_takbir_chime'
  | 'desert_breeze_oud'
  | 'bird_flock_morning'
  | 'crystal_tasbeeh_echo'
  | 'ramadan_lantern_chime'
  | 'tahajjud_harp_echo'
  | 'fajr_dawn_chorus'
  | 'andalus_fountain'
  | 'gentle_marimba'
  | 'suhoor_awakening'
  | 'modern_glass_chime'
  | 'crystal_marimba_3d'
  | 'haram_serene_pad'
  | 'custom_phone';

export type AlarmSoundKind =
  | 'birds'
  | 'chime'
  | 'bell'
  | 'fajr_soft'
  | 'makkah_chime'
  | 'makkah_adhan_chime'
  | 'madinah_flute'
  | 'water_brook'
  | 'crystal_water'
  | 'soft_harp'
  | 'andalusi_oud'
  | 'fajr_breeze'
  | 'night_serenade'
  | 'tasbeeh_crystal'
  | 'alert_10s_makkah'
  | 'alert_10s_crystal'
  | 'alert_15s_serene'
  | 'alert_15s_orchestral'
  | 'thunder_storm'
  | 'rain_heavy'
  | 'nature_wind'
  | 'adhan_chime_echo'
  | 'soft_oud_calm'
  | 'sahar_qiyam_bell'
  | 'quds_dawn_chime'
  | 'night_rain_thunder'
  | 'haram_takbir_chime'
  | 'desert_breeze_oud'
  | 'bird_flock_morning'
  | 'crystal_tasbeeh_echo'
  | 'ramadan_lantern_chime'
  | 'tahajjud_harp_echo'
  | 'fajr_dawn_chorus'
  | 'andalus_fountain'
  | 'gentle_marimba'
  | 'suhoor_awakening'
  | 'modern_glass_chime'
  | 'crystal_marimba_3d'
  | 'haram_serene_pad'
  | 'custom_phone';

export interface TickerSettings {
  enabled: boolean;
  showBroadcasts: boolean;
  showReminders: boolean;
  showDuas: boolean;
  showMathurat: boolean;
  showBreakingNews?: boolean;
  showWorldNews?: boolean;
  showNationalNews?: boolean;
  showLocalNews?: boolean;
  showSportsNews?: boolean;
  showEconomicNews?: boolean;
  showHomeNewsStrip?: boolean;
  newsStripPaused?: boolean;
  newsStripSpeed?: 'slow' | 'normal' | 'fast';
  newsStripDurationSeconds?: number;
  allBarsPaused?: boolean;
  fontFamily: ArabicFontFamily;
  speed: 'slow' | 'normal' | 'fast';
  durationSeconds?: number;
  heightPx?: number;
  fontSizePx?: number;
  customItems?: string[];
  breakingNewsItems?: string[];
  customMarqueeSource?: 'all' | 'duas' | 'adhkar' | 'news' | 'custom_only';
}

export const DEFAULT_TICKER_SETTINGS: TickerSettings = {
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

export interface AlarmItem {
  id: string;
  label: string;
  time: string; // HH:MM (24h)
  enabled: boolean;
  repeatDays: number[]; // 0=Sun..6=Sat (empty = daily)
  sound: AlarmSoundKind;
  snoozeMinutes: number;
  kind: 'custom' | 'fajr' | 'tahajjud' | 'morning_adhkar' | 'duha' | 'friday';
}

export interface ReminderSettings {
  enabled: boolean;
  intervalMinutes: number;
  morningEnabled: boolean;
  morningTime: string;
  eveningEnabled: boolean;
  eveningTime: string;
  morningEveningAlertMode?: 'both' | 'ayat' | 'hadith';
  duhaEnabled: boolean;
  duhaTime: string;
  duhaAutoFromSunrise: boolean;
  sunriseBirdsEnabled: boolean;
  fridayReminderEnabled: boolean;
  fridayReminderTime: string;
  fridayResponseHourEnabled: boolean;
  rainReminderEnabled: boolean;
  quranWirdEnabled: boolean;
  quranWirdTime: string;
  sleepReminderEnabled: boolean;
  sleepReminderTime: string;
  walkingEndOfDayEnabled: boolean;
  walkingEndOfDayTime: string;
  vibrationEnabled?: boolean;
  soundEnabled: boolean;
  soundProfile: ReminderSoundProfile;
  customPhoneSoundName?: string;
  browserNotifications: boolean;
  ayahNotificationSituations?: string[];
  alertDurationSeconds?: number;
  wakeLockEnabled?: boolean;
  topNotificationsVisible?: boolean;
  popupTransitionSpeed?: 'instant' | 'fast' | 'normal' | 'slow';
  popupsDisabled?: boolean;
  shakeToStopEnabled?: boolean;
  shakeSensitivity?: 'low' | 'medium' | 'high';
  ramadanSuhoorEnabled?: boolean;
  ramadanSuhoorTime?: string;
  ramadanTaraweehEnabled?: boolean;
  ramadanTaraweehTime?: string;
}

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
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
  soundEnabled: true,
  soundProfile: 'modern_glass_chime',
  vibrationEnabled: true,
  browserNotifications: false,
  ayahNotificationSituations: ['sleep', 'rain', 'travel', 'knowledge'],
  wakeLockEnabled: false,
  topNotificationsVisible: true,
  popupTransitionSpeed: 'normal',
  popupsDisabled: false,
  shakeToStopEnabled: true,
  shakeSensitivity: 'medium',
  ramadanSuhoorEnabled: true,
  ramadanSuhoorTime: '04:05',
  ramadanTaraweehEnabled: true,
  ramadanTaraweehTime: '20:45',
};

export interface TasbeehPreset {
  id: string;
  text: string;
  translation: Record<'fr' | 'en', string>;
  defaultTarget: number;
  virtue: Record<Language, string>;
}

export interface DhikrJournalEntry {
  id: string;
  dhikrId: string;
  dateKey: string;
  note: string;
  updatedAt: string;
}

export type FontScale = 'sm' | 'md' | 'lg' | 'xl';

export type ScholarId =
  | 'ibn_baz'
  | 'ibn_uthaymeen'
  | 'al_fawzan'
  | 'al_albani'
  | 'ibn_taymiyyah'
  | 'ibn_qayyim'
  | 'al_shaarawi';

export type FatwaCategoryId =
  | 'all'
  | 'aqidah'
  | 'prayer'
  | 'tahara'
  | 'fasting'
  | 'zakat'
  | 'hajj'
  | 'family'
  | 'muamalat';

export interface FatwaItem {
  id: string;
  scholar: ScholarId;
  category: Exclude<FatwaCategoryId, 'all'>;
  question: Record<Language, string>;
  answer: Record<Language, string>;
  evidence: Record<Language, string>;
  source: Record<Language, string>;
}

export interface BookletChapter {
  id: string;
  title: Record<Language, string>;
  content: Record<Language, string>;
  keyTakeaway: Record<Language, string>;
}

export interface ScholarBooklet {
  id: string;
  scholar: ScholarId;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  summary: Record<Language, string>;
  pagesEstimate: number;
  chapters: BookletChapter[];
}

export interface IslamicBookChapter {
  id: string;
  title: Record<Language, string>;
  excerpt: Record<Language, string>;
  keyBenefits: Record<Language, string[]>;
}

export type BookAuthorTag =
  | 'ibn_taymiyyah'
  | 'ibn_qayyim'
  | 'kutub_sittah'
  | 'al_fawzan'
  | 'al_albani'
  | 'history_scholars'
  | 'tafsir_scholars'
  | 'other';

export interface IslamicBook {
  id: string;
  category:
    | 'hadith'
    | 'seerah'
    | 'history'
    | 'tafsir'
    | 'aqidah'
    | 'fiqh'
    | 'tazkiyah'
    | 'psychology'
    | 'educational_psychology'
    | 'sociology'
    | 'economics'
    | 'marketing'
    | 'management'
    | 'hr'
    | 'secretarial'
    | 'medicine'
    | 'engineering'
    | 'sciences'
    | 'law'
    | 'politics'
    | 'philosophy'
    | 'literature_novels'
    | 'journalism';
  authorTag?: BookAuthorTag;
  title: Record<Language, string>;
  author: Record<Language, string>;
  era: Record<Language, string>;
  summary: Record<Language, string>;
  volumesLabel: Record<Language, string>;
  chapters: IslamicBookChapter[];
}

export interface CornerGuidanceItem {
  id: string;
  corner: 'brothers' | 'sisters';
  topic: Record<Language, string>;
  title: Record<Language, string>;
  guidance: Record<Language, string>;
  evidence: Record<Language, string>;
  actionItems: Record<Language, string[]>;
}

export interface WuduStep {
  step: number;
  title: Record<Language, string>;
  description: Record<Language, string>;
  rulingTag: Record<Language, string>;
}

export interface TaharaTopic {
  id: string;
  category: 'water' | 'wudu' | 'ghusl' | 'tayammum' | 'khuffain' | 'nullifiers';
  title: Record<Language, string>;
  summary: Record<Language, string>;
  points: Record<Language, string[]>;
  evidence: Record<Language, string>;
}

export type AdhanMaqam =
  | 'Hijaz'
  | 'Rast'
  | 'Bayati'
  | 'Saba'
  | 'Nahawand'
  | 'Maghrebi'
  | 'Ajam';

export type MuezzinRegionId =
  | 'all'
  | 'haramain'
  | 'algeria_maghreb'
  | 'egypt_sham'
  | 'turkey_europe'
  | 'gulf'
  | 'global';

export interface MuezzinEntry {
  id: string;
  number: number;
  region: Exclude<MuezzinRegionId, 'all'>;
  name: Record<Language, string>;
  mosque: Record<Language, string>;
  city: Record<Language, string>;
  country: Record<Language, string>;
  maqam: AdhanMaqam;
  timbre: 'deep' | 'warm' | 'bright' | 'resonant';
  styleNote: Record<Language, string>;
  audioUrl: string;
  attributionNote?: string;
}

export interface AdhanWallpaperItem {
  id: string;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  aspect: '9:16' | '16:9';
  imageUrl?: string;
  gradientColors: [string, string, string];
  accentColor: string;
  animationStyle:
    | 'motes'
    | 'stars'
    | 'geometry'
    | 'aurora'
    | 'rain'
    | 'petals'
    | 'clouds'
    | 'lanterns'
    | 'fireflies'
    | 'crescent_mist';
}

export type KidsSectionTab =
  | 'fundamentals'
  | 'prophets'
  | 'sahabah'
  | 'kids_stories'
  | 'cartoons'
  | 'wisdom'
  | 'golden_tips'
  | 'drawing_studio'
  | 'focus_games';

export interface KidsFundamental {
  id: string;
  pillarGroup: Record<Language, string>;
  title: Record<Language, string>;
  explanation: Record<Language, string>;
  keyPoints: Record<Language, string[]>;
  quizQuestion: Record<Language, string>;
  quizOptions: Record<Language, string[]>;
  correctOptionIndex: number;
}

export interface KidsStory {
  id: string;
  section: 'prophets' | 'sahabah' | 'kids_stories' | 'wisdom';
  title: Record<Language, string>;
  heroName: Record<Language, string>;
  ageNote: Record<Language, string>;
  story: Record<Language, string>;
  moralLesson: Record<Language, string>;
}

export interface KidsGoldenTip {
  id: string;
  number: number;
  title: Record<Language, string>;
  advice: Record<Language, string>;
  evidence: Record<Language, string>;
}

export interface IslamicOccasionItem {
  id: string;
  category: 'eid' | 'fasting' | 'season';
  hijriMonth: number;
  hijriDay: number;
  hijriDateLabel: Record<Language, string>;
  title: Record<Language, string>;
  virtue: Record<Language, string>;
  sunnahActions: Record<Language, string[]>;
}

export interface CharityCause {
  id: string;
  title: Record<Language, string>;
  category: Record<Language, string>;
  description: Record<Language, string>;
  suggestedAmountDzd: number;
  impactUnit: Record<Language, string>;
}

export interface CharityLogEntry {
  id: string;
  causeId: string;
  causeTitle: string;
  amountDzd: number;
  recipientNote: string;
  dateKey: string;
}

export interface CharityBasketItem {
  id: string;
  causeId: string;
  title: Record<Language, string>;
  amount: number;
  currencyLabel: string;
  quantity: number;
  category: 'orphan' | 'charity' | 'zakat';
}

export interface DailyInfoFact {
  id: string;
  kind: 'benefit' | 'fact';
  category: Record<Language, string>;
  title: Record<Language, string>;
  body: Record<Language, string>;
  reference: Record<Language, string>;
  actionOrLesson: Record<Language, string>;
}

export type SunnahTimeSlot =
  | 'waking'
  | 'dressing_bathroom'
  | 'wudu'
  | 'mosque_prayer'
  | 'rawatib_qiyam'
  | 'food_social'
  | 'sleep_friday';

export interface SunnahDailyItem {
  id: string;
  slot: SunnahTimeSlot;
  dailyRepetitions: number;
  title: Record<Language, string>;
  description: Record<Language, string>;
  dhikrOrDua?: string;
  hadithSource: Record<Language, string>;
}
