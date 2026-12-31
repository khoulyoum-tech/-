import mosqueMakkahTwilight from '../assets/images/mosque_makkah_twilight_1796216529733.jpg';
import mosqueMadinahDawn from '../assets/images/mosque_madinah_dawn_1796216531698.jpg';
import mosqueAndalusiCourtyard from '../assets/images/mosque_andalusi_courtyard_1796216531668.jpg';
import mosqueTebessaNight from '../assets/images/mosque_tebessa_night_1796216532574.jpg';
import mosqueGoldCalligraphy from '../assets/images/mosque_gold_calligraphy_1796216532576.jpg';
import mosqueRoyalAzure from '../assets/images/mosque_royal_azure_1796216532707.jpg';
import mosqueAlgiersBay from '../assets/images/mosque_algiers_bay_1796251190343.jpg';
import mosqueAlaqsaDawn from '../assets/images/mosque_alaqsa_dawn_1796251190259.jpg';
import mosqueQubaMorning from '../assets/images/mosque_quba_morning_1796251191400.jpg';
import mosqueBlueIstanbul from '../assets/images/mosque_blue_istanbul_1796251191763.jpg';
import mosqueWhiteMarble from '../assets/images/mosque_white_marble_1796251191169.jpg';
import wallpaperKaabaNight from '../assets/images/wallpaper_kaaba_night_1795919719127.jpg';
import wallpaperMasjidNabawi from '../assets/images/wallpaper_masjid_nabawi_1795919719034.jpg';
import wallpaperMaghrebiMosque from '../assets/images/wallpaper_maghrebi_mosque_1795919719536.jpg';
import wallpaperFajrCrescent from '../assets/images/wallpaper_fajr_crescent_1795919719605.jpg';
import wallpaperMihrabLanterns from '../assets/images/wallpaper_mihrab_lanterns_1795919721845.jpg';
import wallpaperIslamicMandala from '../assets/images/wallpaper_islamic_mandala_1795919720331.jpg';
import haramCourtyardLive from '../assets/images/haram_courtyard_live_1798598621204.jpg';
import nabawiCourtyardLive from '../assets/images/nabawi_courtyard_live_1798598621800.jpg';
import djamaaDjazairLive from '../assets/images/djamaa_djazair_live_1798598621415.jpg';
import alaqsaCourtyardLive from '../assets/images/alaqsa_courtyard_live_1798598644909.jpg';

export type MosqueHeaderBackdropId =
  | 'courtyard_haram_live'
  | 'courtyard_nabawi_live'
  | 'courtyard_djazair_live'
  | 'courtyard_alaqsa_live'
  | 'mosque_royal_azure'
  | 'mosque_algiers_bay'
  | 'mosque_makkah_twilight'
  | 'mosque_madinah_dawn'
  | 'mosque_alaqsa_dawn'
  | 'mosque_quba_morning'
  | 'mosque_blue_istanbul'
  | 'mosque_white_marble'
  | 'mosque_andalusi_courtyard'
  | 'mosque_tebessa_night'
  | 'mosque_gold_calligraphy'
  | 'mosque_kaaba_stars'
  | 'mosque_nabawi_lanterns'
  | 'mosque_maghrebi_zellige'
  | 'mosque_fajr_aures'
  | 'mosque_mihrab_lanterns'
  | 'mosque_mandala_azure'
  | 'scene_blue_dome'
  | 'scene_white_makkah'
  | 'scene_white_madinah'
  | 'scene_white_algiers'
  | 'scene_sunset_arch'
  | 'scene_emerald_mihrab'
  | 'scene_cordoba_arches'
  | 'scene_qairawan_dawn'
  | 'scene_hassan_ocean'
  | 'scene_tebessa_golden'
  | 'scene_samarkand_azure'
  | 'scene_madinah_moonlit'
  | 'scene_andalus_night_stars'
  | 'scene_fez_dawn_mist'
  | 'scene_constantine_bridge'
  | 'scene_salah_gold_sunset'
  | 'scene_fajr_mist_horizon'
  | 'scene_madinah_rain_mercy'
  | 'scene_golden_dome_twilight'
  | 'scene_quds_olive_dawn'
  | 'scene_madinah_date_palms'
  | 'scene_kairouan_starlight'
  | 'scene_istanbul_bosphorus'
  | 'scene_baghdad_abbasid_moon'
  | 'scene_ramadan_laylat_qadr'
  | 'scene_makkah_rain_mercy'
  | 'scene_andalus_pomegranate'
  | 'scene_tebessa_snow_atlas'
  | 'scene_damascus_jasmine_dusk'
  | 'scene_rainy_haram'
  | 'scene_blossom_courtyard'
  | 'scene_sacred_star_gold'
  | 'scene_atlas_winter_sky'
  | 'scene_ramadan_lanterns_night'
  | 'scene_courtyard_fireflies'
  | 'scene_crescent_mist_dawn'
  | 'scene_algiers_ramadan_glow'
  | 'scene_cordoba_fireflies'
  | 'scene_madinah_crescent_mist'
  | 'scene_aurora_polar_4k'
  | 'scene_golden_lanterns_4k'
  | 'scene_makkah_marble_stars_4k'
  | 'scene_andalus_courtyard_fountain_4k'
  | 'scene_royal_emerald_dome_4k'
  | 'scene_velvet_fajr_horizon_4k'
  | 'scene_imperial_sapphire_night_4k'
  | 'scene_desert_golden_crescent_4k'
  | 'custom_upload';

export interface MosqueHeaderBackdropOption {
  id: Exclude<MosqueHeaderBackdropId, 'custom_upload'>;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  kind: 'photo' | 'gradient';
  imageUrl?: string;
  gradientCss: string;
  scrimCss: string;
  domeTint?: string;
  accentTint?: string;
  isCourtyardCinema?: boolean;
}

export type MosqueMotionEffect =
  | 'auto'
  | 'stars'
  | 'clouds'
  | 'sun_rays'
  | 'lantern_glow'
  | 'lanterns'
  | 'fireflies'
  | 'crescent_mist'
  | 'rain'
  | 'petals'
  | 'sacred_geometry'
  | 'none';
export type CrescentShapeId =
  | 'classic_medallion'
  | 'ornate_hilal'
  | 'star_hilal'
  | 'fatimid_lantern'
  | 'royal_ring';

export interface MosqueBgConfig {
  selectedId: MosqueHeaderBackdropId;
  customImageDataUrl?: string;
  /** Height of hero mosque backdrop in pixels (200..460) */
  heightPx?: number;
  /** Image fit mode for photo scenes */
  imageFit?: 'cover' | 'contain';
  /** Vertical focal position percentage (0..100) */
  imagePosY?: number;
  /** Dark scrim opacity over mosque scene (0..0.75) */
  scrimOpacity?: number;
  /** Hanging Crescent horizontal placement (percentage from end/right, 5..90) */
  crescentX?: number;
  /** Hanging Crescent cord length in pixels (12..140) */
  crescentCordPx?: number;
  /** Hanging Crescent scale multiplier (0.65..1.65) */
  crescentScale?: number;
  /** Hanging Crescent visual shape */
  crescentShape?: CrescentShapeId;
  /** Whether crescent emerges from sky or stays tucked */
  crescentVisible?: boolean;
  /** Animated sky overlay effect inside the Home mosque hero */
  motionEffect?: MosqueMotionEffect;
  /** Animation speed */
  motionSpeed?: 'calm' | 'normal';
  /** Show or hide hero HUD overlays (scene/motion chips, location pill, countdown) */
  hudVisible?: boolean;
  /** Scale percentage for hero scene/motion HUD buttons (75..125) */
  hudScalePct?: number;
  /** Vertical offset for countdown & location in px (-28..28) */
  hudOffsetY?: number;
  /** Horizontal offset for location pill (-80..80) */
  locationOffsetX?: number;
  /** Sky creature display mode: exclusively birds, exclusively butterflies, both, or none */
  skyCreatureMode?: 'birds' | 'butterflies' | 'both' | 'none';
  /** Animated flying & perching birds over the mosque */
  birdsEnabled?: boolean;
  /** Bird species */
  birdSpecies?: 'mixed' | 'dove' | 'swallow' | 'sparrow' | 'seagull' | 'falcon';
  /** Number of birds (2..14) */
  birdCount?: number;
  /** Bird size */
  birdSize?: 'sm' | 'md' | 'lg';
  /** Whether birds land & perch on minarets/domes */
  birdsPerchOnMinaret?: boolean;
  /** Animated butterflies fluttering around mosque courtyard */
  butterfliesEnabled?: boolean;
  /** Number of butterflies (1..12) */
  butterflyCount?: number;
  /** Butterfly size */
  butterflySize?: 'sm' | 'md' | 'lg';
  /** Butterfly palette */
  butterflyPalette?: 'mixed' | 'monarch' | 'morpho_blue' | 'emerald_gold';
  /** Mosque lights mode: on, off_for_moon (reveals full moon & stars), or flicker */
  mosqueLightsMode?: 'on' | 'off_for_moon' | 'flicker';
  /** Show hanging brass lanterns */
  lanternsEnabled?: boolean;
  /** Ambient lights & lantern glow intensity (30..140%) */
  lightsBrightnessPct?: number;
  /** Volumetric drifting clouds */
  cloudsEnabled?: boolean;
  /** Twinkling stars & shooting stars overlay */
  starsEnabled?: boolean;
  /** Swaying courtyard date palms */
  palmsEnabled?: boolean;
  /** Courtyard fountain water ripples */
  fountainEnabled?: boolean;
  /** Lightning flashes mode */
  lightningMode?: 'auto' | 'on' | 'off';
  /** Floating animated devotional popups inside the mosque sky */
  floatingPopupsEnabled?: boolean;
}

export const MOSQUE_BG_STORAGE_KEY = 'maalem_mosque_bg_cfg';
const MOSQUE_BG_WHITE_MIGRATION_KEY = 'maalem_mosque_bg_v2_white';

export const DEFAULT_MOSQUE_BG_DIMENSIONS: Required<
  Pick<
    MosqueBgConfig,
    | 'heightPx'
    | 'imageFit'
    | 'imagePosY'
    | 'scrimOpacity'
    | 'crescentX'
    | 'crescentCordPx'
    | 'crescentScale'
    | 'crescentShape'
    | 'crescentVisible'
    | 'motionEffect'
    | 'motionSpeed'
    | 'hudVisible'
    | 'hudScalePct'
    | 'hudOffsetY'
    | 'locationOffsetX'
    | 'skyCreatureMode'
    | 'birdsEnabled'
    | 'birdSpecies'
    | 'birdCount'
    | 'birdSize'
    | 'birdsPerchOnMinaret'
    | 'butterfliesEnabled'
    | 'butterflyCount'
    | 'butterflySize'
    | 'butterflyPalette'
    | 'mosqueLightsMode'
    | 'lanternsEnabled'
    | 'lightsBrightnessPct'
    | 'cloudsEnabled'
    | 'starsEnabled'
    | 'palmsEnabled'
    | 'fountainEnabled'
    | 'lightningMode'
    | 'floatingPopupsEnabled'
  >
> = {
  heightPx: 315,
  imageFit: 'cover',
  imagePosY: 50,
  scrimOpacity: 0.32,
  crescentX: 38,
  crescentCordPx: 30,
  crescentScale: 1,
  crescentShape: 'classic_medallion',
  crescentVisible: true,
  motionEffect: 'auto',
  motionSpeed: 'calm',
  hudVisible: true,
  hudScalePct: 95,
  hudOffsetY: 0,
  locationOffsetX: 0,
  skyCreatureMode: 'birds',
  birdsEnabled: true,
  birdSpecies: 'mixed',
  birdCount: 6,
  birdSize: 'sm',
  birdsPerchOnMinaret: true,
  butterfliesEnabled: false,
  butterflyCount: 4,
  butterflySize: 'sm',
  butterflyPalette: 'mixed',
  mosqueLightsMode: 'on',
  lanternsEnabled: true,
  lightsBrightnessPct: 100,
  cloudsEnabled: true,
  starsEnabled: true,
  palmsEnabled: false,
  fountainEnabled: true,
  lightningMode: 'auto',
  floatingPopupsEnabled: true,
};

export const MOSQUE_HEADER_BACKDROPS: MosqueHeaderBackdropOption[] = [
  {
    id: 'courtyard_haram_live',
    titleAr: 'ساحة المسجد الحرام (مشهد حي)',
    titleEn: 'Masjid al-Haram Courtyard (Live)',
    subtitleAr: 'ساحة الحرم المكي والرخام عند الفجر بحركة سينمائية حية وإضاءة ذهبية',
    kind: 'photo',
    imageUrl: haramCourtyardLive,
    gradientCss: 'linear-gradient(135deg, #1b2845 0%, #7a5230 55%, #0f172a 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(10, 18, 38, 0.30) 0%, rgba(16, 26, 48, 0.44) 55%, rgba(8, 14, 28, 0.36) 100%)',
    domeTint: '#FACC15',
    accentTint: '#D97706',
    isCourtyardCinema: true,
  },
  {
    id: 'courtyard_nabawi_live',
    titleAr: 'ساحة المسجد النبوي والمظلات (مشهد حي)',
    titleEn: 'Prophet Mosque Courtyard (Live)',
    subtitleAr: 'مظلات المسجد النبوي والقبة الخضراء بحركة سينمائية ناعمة ونسائم السكينة',
    kind: 'photo',
    imageUrl: nabawiCourtyardLive,
    gradientCss: 'linear-gradient(135deg, #064e3b 0%, #0f766e 55%, #042f2e 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(6, 36, 28, 0.28) 0%, rgba(8, 48, 38, 0.42) 55%, rgba(4, 24, 20, 0.34) 100%)',
    domeTint: '#10B981',
    accentTint: '#059669',
    isCourtyardCinema: true,
  },
  {
    id: 'courtyard_djazair_live',
    titleAr: 'ساحة جامع الجزائر الأعظم (مشهد حي)',
    titleEn: 'Djamaâ El Djazaïr Courtyard (Live)',
    subtitleAr: 'ساحة جامع الجزائر عند خليج العاصمة ليلاً بحركة سينمائية وتوهج الفوانيس',
    kind: 'photo',
    imageUrl: djamaaDjazairLive,
    gradientCss: 'linear-gradient(135deg, #082f49 0%, #0369a1 55%, #0c192c 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(6, 24, 48, 0.32) 0%, rgba(10, 34, 64, 0.44) 55%, rgba(6, 16, 34, 0.36) 100%)',
    domeTint: '#F59E0B',
    accentTint: '#0284C7',
    isCourtyardCinema: true,
  },
  {
    id: 'courtyard_alaqsa_live',
    titleAr: 'ساحة المسجد الأقصى وقبة الصخرة (مشهد حي)',
    titleEn: 'Al-Aqsa Courtyard (Live)',
    subtitleAr: 'العقود الحجرية وساحة الأقصى المباركة في ضياء الشمس بحركة سينمائية حية',
    kind: 'photo',
    imageUrl: alaqsaCourtyardLive,
    gradientCss: 'linear-gradient(135deg, #164e63 0%, #a16207 58%, #0f172a 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(12, 30, 52, 0.28) 0%, rgba(20, 42, 68, 0.42) 55%, rgba(10, 20, 38, 0.34) 100%)',
    domeTint: '#EAB308',
    accentTint: '#0E7490',
    isCourtyardCinema: true,
  },
  {
    id: 'scene_blue_dome',
    titleAr: 'المسجد الأبيض السماوي المدمج (الأصلية)',
    titleEn: 'Classic White Mosque on Sky Azure',
    subtitleAr: 'المسجد الأبيض المندمج بنعومة مع السماء الزرقاء والواجهة الرئيسية',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #0673B8 0%, #1CA3EC 52%, #7CCCF7 86%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(6, 115, 184, 0.25) 0%, rgba(28, 163, 236, 0.12) 100%)',
    domeTint: '#D9A74A',
    accentTint: '#0284C7',
  },
  {
    id: 'scene_white_makkah',
    titleAr: 'المسجد الأبيض والذهب المكي',
    titleEn: 'White Sanctuary & Makkah Gold',
    subtitleAr: 'عمارة بيضاء صافية بقباب مذهبة وسماء فجرية مشرقة',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #0F3566 0%, #1E5CA8 52%, #6DA8E8 86%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(15, 53, 102, 0.25) 0%, rgba(30, 92, 168, 0.12) 100%)',
    domeTint: '#EAB308',
    accentTint: '#1D4ED8',
  },
  {
    id: 'scene_white_madinah',
    titleAr: 'المسجد الأبيض والقبة الخضراء',
    titleEn: 'White Madinah Sanctuary',
    subtitleAr: 'جدران بيضاء مدمجة مع قبة خضراء نبوية في سماء صافية',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #065F46 0%, #109E7A 54%, #6EE7B7 86%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(6, 95, 70, 0.22) 0%, rgba(16, 158, 122, 0.10) 100%)',
    domeTint: '#059669',
    accentTint: '#047857',
  },
  {
    id: 'scene_white_algiers',
    titleAr: 'جامع الجزائر الأبيض الساحلي',
    titleEn: 'Algiers White Bay Mosque',
    subtitleAr: 'منارة وجدار أبيض ناصع مدمج مع أزرق المتوسط',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #075985 0%, #0EA5E9 52%, #BAE6FD 86%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(7, 89, 133, 0.22) 0%, rgba(14, 165, 233, 0.10) 100%)',
    domeTint: '#F59E0B',
    accentTint: '#0369A1',
  },
  {
    id: 'scene_emerald_mihrab',
    titleAr: 'المسجد الأبيض ومحراب الفيروز',
    titleEn: 'White Mosque & Turquoise Sky',
    subtitleAr: 'تدرج فيروزي هادئ مريح للعين مدمج مع عمارة المسجد البيضاء',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #0D5E6B 0%, #1496A8 54%, #99E9F2 86%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(13, 94, 107, 0.22) 0%, rgba(20, 150, 168, 0.10) 100%)',
    domeTint: '#D9A74A',
    accentTint: '#0E7490',
  },
  {
    id: 'scene_sunset_arch',
    titleAr: 'المسجد الأبيض وشفق الأصيل',
    titleEn: 'White Mosque & Dusk Horizon',
    subtitleAr: 'سماء مسائية ناعمة تحتضن المسجد الأبيض والقباب الذهبية',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #1E1B4B 0%, #4338CA 48%, #A5B4FC 86%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(30, 27, 75, 0.28) 0%, rgba(67, 56, 202, 0.12) 100%)',
    domeTint: '#FBBF24',
    accentTint: '#3730A3',
  },
  {
    id: 'scene_cordoba_arches',
    titleAr: 'عقود الأندلس والمرمر الذهبي',
    titleEn: 'Cordoba Arches & Warm Sky',
    subtitleAr: 'سماء شفقية دافئة متدرجة مع عقود أندلسية ذهبية هادئة',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #7C2D12 0%, #D97706 54%, #FDE68A 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(124, 45, 18, 0.25) 0%, rgba(217, 119, 6, 0.10) 100%)',
    domeTint: '#F59E0B',
    accentTint: '#B45309',
  },
  {
    id: 'scene_qairawan_dawn',
    titleAr: 'جامع القيروان وإشراقة الفجر',
    titleEn: 'Qairawan Dawn Sanctuary',
    subtitleAr: 'تدرج فجري بنفسجي وردي هادئ فوق المئذنة المربعة المغاربية',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #311042 0%, #7E22CE 48%, #E9D5FF 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(49, 16, 66, 0.26) 0%, rgba(126, 34, 206, 0.12) 100%)',
    domeTint: '#FDE047',
    accentTint: '#6B21A8',
  },
  {
    id: 'scene_hassan_ocean',
    titleAr: 'مئذنة الأطلسي الزمردية',
    titleEn: 'Atlantic Emerald Mosque',
    subtitleAr: 'امتزاج الفيروز العميق ببياض الصومعة الأندلسية الساحلية',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #064E3B 0%, #0D9488 52%, #99F6E4 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(6, 78, 59, 0.22) 0%, rgba(13, 148, 136, 0.10) 100%)',
    domeTint: '#FBBF24',
    accentTint: '#0F766E',
  },
  {
    id: 'scene_tebessa_golden',
    titleAr: 'مسجد تبسة العتيق والنسيم',
    titleEn: 'Tebessa Heritage Horizon',
    subtitleAr: 'إطلالة صباحية صافية تعانق مآذن الشرق الجزائري المبارك',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #0C4A6E 0%, #0284C7 50%, #E0F2FE 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(12, 74, 110, 0.22) 0%, rgba(2, 132, 199, 0.10) 100%)',
    domeTint: '#EAB308',
    accentTint: '#0369A1',
  },
  {
    id: 'scene_samarkand_azure',
    titleAr: 'قباب سمرقند اللازوردية',
    titleEn: 'Samarkand Lapis Domes',
    subtitleAr: 'فسيفساء أزرق لازوردي وقباب بيضاء في سماء الصبح المشرقة',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #0E2954 0%, #1F6E8C 52%, #84A7A1 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(14, 41, 84, 0.25) 0%, rgba(31, 110, 140, 0.10) 100%)',
    domeTint: '#38BDF8',
    accentTint: '#0E7490',
  },
  {
    id: 'scene_madinah_moonlit',
    titleAr: 'بدر المسجد النبوي الساحر',
    titleEn: 'Moonlit Nabawi Sanctuary',
    subtitleAr: 'ليل هادئ يتلألأ فيه البدر المنير فوق القبة الخضراء والمآذن',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #071324 0%, #102B46 54%, #1E496E 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(7, 19, 36, 0.30) 0%, rgba(16, 43, 70, 0.14) 100%)',
    domeTint: '#10B981',
    accentTint: '#047857',
  },
  {
    id: 'scene_andalus_night_stars',
    titleAr: 'ليالي غرناطة والنجوم اللامعة',
    titleEn: 'Granada Starlit Night',
    subtitleAr: 'سماء أندلسية مرصعة بالنجوم وبريق المصابيح الذهبية',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #090D16 0%, #1A233A 50%, #3B496B 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(9, 13, 22, 0.34) 0%, rgba(26, 35, 58, 0.16) 100%)',
    domeTint: '#F59E0B',
    accentTint: '#D97706',
  },
  {
    id: 'scene_fez_dawn_mist',
    titleAr: 'ضباب فجر القرويين الهادئ',
    titleEn: 'Fes Qarawiyyin Dawn Mist',
    subtitleAr: 'ضباب السحر الأبيض وسكينة جامع القرويين العريق',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #1E3A5F 0%, #4A7C9B 54%, #BBD5E8 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(30, 58, 95, 0.22) 0%, rgba(74, 124, 155, 0.10) 100%)',
    domeTint: '#10B981',
    accentTint: '#0F766E',
  },
  {
    id: 'scene_constantine_bridge',
    titleAr: 'مسجد الأمير عبد القادر بقسنطينة',
    titleEn: 'Emir Abdelkader Mosque',
    subtitleAr: 'تحفة معمارية إسلامية تطل على صخور قسنطينة الشاهقة',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #064E3B 0%, #059669 52%, #A7F3D0 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(6, 78, 59, 0.22) 0%, rgba(5, 150, 105, 0.10) 100%)',
    domeTint: '#FACC15',
    accentTint: '#047857',
  },
  {
    id: 'scene_salah_gold_sunset',
    titleAr: 'شفق المسجد الذهبي والغيوم',
    titleEn: 'Golden Cloud Mosque Sunset',
    subtitleAr: 'سحب متدرجة مضيئة عند الغروب فوق القباب والمآذن',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #431407 0%, #C2410C 48%, #FDBA74 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(67, 20, 7, 0.26) 0%, rgba(194, 65, 12, 0.12) 100%)',
    domeTint: '#FDE047',
    accentTint: '#B45309',
  },
  {
    id: 'scene_fajr_mist_horizon',
    titleAr: 'فجر السكينة والضباب الوردي',
    titleEn: 'Misty Pink Dawn Sanctuary',
    subtitleAr: 'نسمات السحر وضباب الصباح الهادئ حول المآذن البيضاء',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #1E293B 0%, #475569 42%, #FBCFE8 86%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(30, 41, 59, 0.28) 0%, rgba(71, 85, 105, 0.12) 100%)',
    domeTint: '#FDE68A',
    accentTint: '#334155',
  },
  {
    id: 'scene_madinah_rain_mercy',
    titleAr: 'سحابة الغيث المباركة والرحمة',
    titleEn: 'Blessed Rainy Courtyard',
    subtitleAr: 'سماء ممطرة مغيثة تنعكس أنوارها على رخام الصحن الشريف',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #0F172A 0%, #1E40AF 48%, #60A5FA 86%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(15, 23, 42, 0.30) 0%, rgba(30, 64, 175, 0.14) 100%)',
    domeTint: '#10B981',
    accentTint: '#1D4ED8',
  },
  {
    id: 'scene_golden_dome_twilight',
    titleAr: 'أصيل القبة الذهبية والأرجوان',
    titleEn: 'Imperial Amber Twilight Mosque',
    subtitleAr: 'تدرج أرجواني وذهبي فخم يبرز زخارف القبة والمآذن',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #2E1065 0%, #6D28D9 46%, #F59E0B 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(46, 16, 101, 0.28) 0%, rgba(109, 40, 217, 0.12) 100%)',
    domeTint: '#FACC15',
    accentTint: '#5B21B6',
  },
  {
    id: 'scene_quds_olive_dawn',
    titleAr: 'فجر القدس وبساتين الزيتون',
    titleEn: 'Al-Quds Olive Dawn',
    subtitleAr: 'سماء ذهبية ناعمة فوق قبة الصخرة وأشجار الزيتون المباركة',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #164E63 0%, #0D9488 42%, #FDE68A 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(22, 78, 99, 0.24) 0%, rgba(13, 148, 136, 0.12) 100%)',
    domeTint: '#EAB308',
    accentTint: '#0F766E',
  },
  {
    id: 'scene_madinah_date_palms',
    titleAr: 'واحة النخيل والمدينة المنورة',
    titleEn: 'Madinah Date Palm Oasis',
    subtitleAr: 'خضرة النخيل الساحرة مع سماء صافية وقبة خضراء نيرة',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #064E3B 0%, #059669 48%, #A7F3D0 86%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(6, 78, 59, 0.24) 0%, rgba(5, 150, 105, 0.10) 100%)',
    domeTint: '#10B981',
    accentTint: '#047857',
  },
  {
    id: 'scene_kairouan_starlight',
    titleAr: 'سماء القيروان المرصعة بالنجوم',
    titleEn: 'Kairouan Starlight Sanctuary',
    subtitleAr: 'ليل هادئ بلون اللازورد الداكن فوق الصومعة المغاربية',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #090D24 0%, #1E295B 52%, #475B99 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(9, 13, 36, 0.34) 0%, rgba(30, 41, 91, 0.14) 100%)',
    domeTint: '#FBBF24',
    accentTint: '#312E81',
  },
  {
    id: 'scene_istanbul_bosphorus',
    titleAr: 'ضباب البوسفور الأزرق والقباب',
    titleEn: 'Bosphorus Azure Mosque Mist',
    subtitleAr: 'إطلالة بحرية فيروزية هادئة تحيط بالمآذن العثمانية',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #082F49 0%, #0369A1 50%, #7DD3FC 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(8, 47, 73, 0.25) 0%, rgba(3, 105, 161, 0.10) 100%)',
    domeTint: '#38BDF8',
    accentTint: '#0284C7',
  },
  {
    id: 'scene_baghdad_abbasid_moon',
    titleAr: 'قمر دجلة فوق المئذنة العباسية',
    titleEn: 'Baghdad Moonlit Dome',
    subtitleAr: 'بدر مضيء فوق القباب الفيروزية في ليلة صافية',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #0C1829 0%, #1D3557 52%, #457B9D 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(12, 24, 41, 0.30) 0%, rgba(29, 53, 87, 0.12) 100%)',
    domeTint: '#FDE047',
    accentTint: '#1D3557',
  },
  {
    id: 'scene_ramadan_laylat_qadr',
    titleAr: 'ليلة القدر السماوية الهادئة',
    titleEn: 'Laylat Al-Qadr Deep Serenity',
    subtitleAr: 'سماء ليلية نورانية صافية للتهجد والقيام والمناجاة',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #050816 0%, #0F172A 46%, #1E293B 86%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(5, 8, 22, 0.36) 0%, rgba(15, 23, 42, 0.16) 100%)',
    domeTint: '#FACC15',
    accentTint: '#1E293B',
  },
  {
    id: 'scene_makkah_rain_mercy',
    titleAr: 'رحمة الغيث على صحن الحرم',
    titleEn: 'Haram Mercy Rain Clouds',
    subtitleAr: 'غيوم الغيث وسكون السماء الرمادية المشرقة حول الحرم',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #1E293B 0%, #334155 46%, #94A3B8 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(30, 41, 59, 0.28) 0%, rgba(51, 65, 85, 0.12) 100%)',
    domeTint: '#F59E0B',
    accentTint: '#475569',
  },
  {
    id: 'scene_andalus_pomegranate',
    titleAr: 'شفق غرناطة الوردي والعقيق',
    titleEn: 'Granada Rose Dusk Mosque',
    subtitleAr: 'سماء شفقية بلون الياقوت والذهب تزين القصر والجامع',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #4C0519 0%, #9F1239 48%, #FDA4AF 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(76, 5, 25, 0.26) 0%, rgba(159, 18, 57, 0.12) 100%)',
    domeTint: '#FDE047',
    accentTint: '#881337',
  },
  {
    id: 'scene_tebessa_snow_atlas',
    titleAr: 'ثلوج تبسة وجبال الأطلس الهادئة',
    titleEn: 'Tebessa Atlas Snow Sanctuary',
    subtitleAr: 'صفاء الشتاء الأبيض فوق القمم المحيطة بمساجد الجزائر',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #0F3B5C 0%, #387CA8 48%, #E0F2FE 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(15, 59, 92, 0.22) 0%, rgba(56, 124, 168, 0.10) 100%)',
    domeTint: '#0284C7',
    accentTint: '#0369A1',
  },
  {
    id: 'scene_damascus_jasmine_dusk',
    titleAr: 'أصيل الياسمين الدمشقي الهادئ',
    titleEn: 'Damascus Jasmine Twilight',
    subtitleAr: 'أمسية صافية دافئة تمزج الأزرق الليلكي بضياء الغسق',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #2B193D 0%, #593C8F 50%, #C4B5FD 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(43, 25, 61, 0.26) 0%, rgba(89, 60, 143, 0.12) 100%)',
    domeTint: '#FBBF24',
    accentTint: '#4C1D95',
  },
  {
    id: 'scene_rainy_haram',
    titleAr: 'غيث المسجد الحرام وسكينة السحب',
    titleEn: 'Sacred Sanctuary Rain Clouds',
    subtitleAr: 'زخات مطر مباركة تتلألأ مع برق خفيف وسحب متحركة فوق الحرم',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #09182C 0%, #163E68 50%, #4A8AB8 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(9, 24, 44, 0.30) 0%, rgba(22, 62, 104, 0.14) 100%)',
    domeTint: '#F59E0B',
    accentTint: '#0284C7',
  },
  {
    id: 'scene_blossom_courtyard',
    titleAr: 'ربيع الصحن الأندلسي والبتلات',
    titleEn: 'Andalusi Spring Courtyard',
    subtitleAr: 'نسائم ربيعية لطيفة وبتلات زهر متساقطة فوق عقود المسجد',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #064E3B 0%, #10B981 48%, #FCE7F3 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(6, 78, 59, 0.22) 0%, rgba(16, 185, 129, 0.10) 100%)',
    domeTint: '#F472B6',
    accentTint: '#047857',
  },
  {
    id: 'scene_sacred_star_gold',
    titleAr: 'الزخرفة الهندسية والذهب الأندلسي',
    titleEn: 'Golden Sacred Geometry Sky',
    subtitleAr: 'نجمة ثمانية هندسية دوّارة وهالة نور ذهبية هادئة',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #1E1308 0%, #5C3A14 50%, #D99B38 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(30, 19, 8, 0.30) 0%, rgba(92, 58, 20, 0.14) 100%)',
    domeTint: '#FDE047',
    accentTint: '#B45309',
  },
  {
    id: 'scene_atlas_winter_sky',
    titleAr: 'فجر الأوراس والثلوج الصافية',
    titleEn: 'Aurès Winter Mist Dawn',
    subtitleAr: 'ندى شتوي نقي وهواء جبل بارد فوق المئذنة البيضاء',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #0A2540 0%, #1E5F8A 50%, #BAE6FD 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(10, 37, 64, 0.24) 0%, rgba(30, 95, 138, 0.10) 100%)',
    domeTint: '#E0F2FE',
    accentTint: '#0369A1',
  },
  {
    id: 'mosque_royal_azure',
    titleAr: 'المسجد السماوي الملكي',
    titleEn: 'Royal Azure Sanctuary',
    subtitleAr: 'قبة أزرق سماوي متناغمة مع الواجهة الرئيسية',
    kind: 'photo',
    imageUrl: mosqueRoyalAzure,
    gradientCss: 'linear-gradient(135deg, #0b4f8c 0%, #1574b8 55%, #0a3c6b 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(6, 26, 56, 0.36) 0%, rgba(8, 36, 76, 0.48) 55%, rgba(6, 22, 48, 0.42) 100%)',
  },
  {
    id: 'mosque_algiers_bay',
    titleAr: 'جامع الجزائر الأعظم',
    titleEn: 'Great Mosque of Algiers',
    subtitleAr: 'منارة الجزائر العظيمة وخليج المتوسط عند الغروب',
    kind: 'photo',
    imageUrl: mosqueAlgiersBay,
    gradientCss: 'linear-gradient(135deg, #0c4476 0%, #1c659c 55%, #0a2a4f 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(8, 28, 56, 0.34) 0%, rgba(10, 34, 68, 0.46) 55%, rgba(6, 20, 42, 0.38) 100%)',
  },
  {
    id: 'mosque_makkah_twilight',
    titleAr: 'المسجد الحرام بمكة المكرمة',
    titleEn: 'Makkah Al-Haram Twilight',
    subtitleAr: 'مآذن الحرم المكي المبارك وقت الأصيل والغسق',
    kind: 'photo',
    imageUrl: mosqueMakkahTwilight,
    gradientCss: 'linear-gradient(135deg, #1b2d52 0%, #5c3a21 60%, #0f1b33 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(14, 24, 50, 0.38) 0%, rgba(20, 34, 66, 0.50) 55%, rgba(10, 18, 38, 0.42) 100%)',
  },
  {
    id: 'mosque_madinah_dawn',
    titleAr: 'فجر المسجد النبوي الشريف',
    titleEn: 'Madinah Prophet Mosque Dawn',
    subtitleAr: 'القبة الخضراء والمآذن عند شروق الفجر الهادئ',
    kind: 'photo',
    imageUrl: mosqueMadinahDawn,
    gradientCss: 'linear-gradient(135deg, #0d4b3b 0%, #166a55 55%, #0c352d 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(8, 42, 34, 0.36) 0%, rgba(12, 56, 46, 0.48) 55%, rgba(6, 30, 26, 0.40) 100%)',
  },
  {
    id: 'mosque_alaqsa_dawn',
    titleAr: 'المسجد الأقصى وقبة الصخرة',
    titleEn: 'Al-Aqsa & Dome of the Rock',
    subtitleAr: 'رحاب بيت المقدس المبارك في ضياء الصباح الذهبي',
    kind: 'photo',
    imageUrl: mosqueAlaqsaDawn,
    gradientCss: 'linear-gradient(135deg, #123e68 0%, #8b6a24 60%, #0d2b49 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(10, 30, 56, 0.34) 0%, rgba(18, 42, 72, 0.48) 55%, rgba(10, 24, 44, 0.38) 100%)',
  },
  {
    id: 'mosque_quba_morning',
    titleAr: 'مسجد قباء بالمدينة المنورة',
    titleEn: 'Quba Mosque Morning',
    subtitleAr: 'أول مسجد أسس على التقوى بقبابه البيضاء المضيئة',
    kind: 'photo',
    imageUrl: mosqueQubaMorning,
    gradientCss: 'linear-gradient(135deg, #0d5494 0%, #1c78c2 55%, #093b69 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(8, 38, 72, 0.32) 0%, rgba(12, 48, 90, 0.46) 55%, rgba(8, 30, 58, 0.38) 100%)',
  },
  {
    id: 'mosque_blue_istanbul',
    titleAr: 'الجامع الأزرق في الشفق',
    titleEn: 'Blue Mosque Cobalt Twilight',
    subtitleAr: 'قباب متدرجة ومآذن مضاءة في الأمسية الزرقاء',
    kind: 'photo',
    imageUrl: mosqueBlueIstanbul,
    gradientCss: 'linear-gradient(135deg, #0b244e 0%, #164486 55%, #081836 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(8, 22, 52, 0.34) 0%, rgba(12, 30, 68, 0.48) 55%, rgba(6, 16, 40, 0.40) 100%)',
  },
  {
    id: 'mosque_white_marble',
    titleAr: 'المسجد الرخامي الأبيض الكبير',
    titleEn: 'Grand White Marble Sanctuary',
    subtitleAr: 'أروقة الرخام الأبيض وانعكاس القباب في الساحة الصافية',
    kind: 'photo',
    imageUrl: mosqueWhiteMarble,
    gradientCss: 'linear-gradient(135deg, #163b64 0%, #2b6090 55%, #0f2947 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(10, 30, 56, 0.36) 0%, rgba(16, 42, 74, 0.50) 55%, rgba(8, 24, 46, 0.40) 100%)',
  },
  {
    id: 'mosque_andalusi_courtyard',
    titleAr: 'فناء المسجد الأندلسي المغاربي',
    titleEn: 'Andalusi Courtyard Mosque',
    subtitleAr: 'أقواس وزليج أندلسي مع ضوء النهار الصافي',
    kind: 'photo',
    imageUrl: mosqueAndalusiCourtyard,
    gradientCss: 'linear-gradient(135deg, #0f5470 0%, #1c7c92 55%, #0c3b50 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(8, 40, 58, 0.34) 0%, rgba(12, 56, 78, 0.48) 55%, rgba(6, 30, 44, 0.40) 100%)',
  },
  {
    id: 'mosque_tebessa_night',
    titleAr: 'مسجد السكينة الليلي المضيء',
    titleEn: 'Starry Night Mosque',
    subtitleAr: 'مسجد مضاء تحت السماء المرصعة بالنجوم والهلال',
    kind: 'photo',
    imageUrl: mosqueTebessaNight,
    gradientCss: 'linear-gradient(135deg, #08182e 0%, #10325a 55%, #060f1e 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(6, 18, 38, 0.36) 0%, rgba(10, 30, 62, 0.46) 55%, rgba(4, 14, 30, 0.42) 100%)',
  },
  {
    id: 'mosque_gold_calligraphy',
    titleAr: 'قبة الذهب والزخرف الإسلامي',
    titleEn: 'Golden Calligraphy Dome',
    subtitleAr: 'قبة ذهبية مهيبة محفورة بالخط العربي الأصيل',
    kind: 'photo',
    imageUrl: mosqueGoldCalligraphy,
    gradientCss: 'linear-gradient(135deg, #2d2010 0%, #5c421a 55%, #1c1308 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(24, 18, 8, 0.36) 0%, rgba(44, 32, 14, 0.50) 55%, rgba(18, 12, 6, 0.42) 100%)',
  },
  {
    id: 'mosque_kaaba_stars',
    titleAr: 'الكعبة المشرفة تحت النجوم',
    titleEn: 'Holy Kaaba Under Starlight',
    subtitleAr: 'سكينة بيت الله الحرام ليلاً في مشهد روحي مهيب',
    kind: 'photo',
    imageUrl: wallpaperKaabaNight,
    gradientCss: 'linear-gradient(135deg, #090e1d 0%, #162040 55%, #050811 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(8, 12, 28, 0.34) 0%, rgba(14, 22, 48, 0.48) 55%, rgba(6, 10, 22, 0.42) 100%)',
  },
  {
    id: 'mosque_nabawi_lanterns',
    titleAr: 'روضة المسجد النبوي والمصابيح',
    titleEn: 'Prophet Mosque Lantern Glow',
    subtitleAr: 'أنوار الحرم النبوي والقبة الخضراء المباركة',
    kind: 'photo',
    imageUrl: wallpaperMasjidNabawi,
    gradientCss: 'linear-gradient(135deg, #0f2f34 0%, #164e4a 55%, #081e22 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(10, 32, 34, 0.34) 0%, rgba(16, 48, 46, 0.48) 55%, rgba(8, 24, 24, 0.42) 100%)',
  },
  {
    id: 'mosque_maghrebi_zellige',
    titleAr: 'صحن المسجد المغاربي والزليج',
    titleEn: 'Maghrebi Zellige Courtyard',
    subtitleAr: 'عمارة مغاربية جزائرية أصيلة بفوانيس النحاس',
    kind: 'photo',
    imageUrl: wallpaperMaghrebiMosque,
    gradientCss: 'linear-gradient(135deg, #10242a 0%, #1b433e 55%, #09171a 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(10, 28, 32, 0.34) 0%, rgba(16, 44, 42, 0.48) 55%, rgba(8, 22, 22, 0.40) 100%)',
  },
  {
    id: 'mosque_fajr_aures',
    titleAr: 'هلال الفجر فوق جبال الأوراس',
    titleEn: 'Dawn Crescent Over Aurès',
    subtitleAr: 'إشراقة السحر والسكينة فوق بساتين تبسة والأوراس',
    kind: 'photo',
    imageUrl: wallpaperFajrCrescent,
    gradientCss: 'linear-gradient(135deg, #0a1d24 0%, #163b3d 55%, #071418 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(8, 24, 30, 0.34) 0%, rgba(14, 38, 44, 0.48) 55%, rgba(6, 18, 22, 0.40) 100%)',
  },
  {
    id: 'mosque_mihrab_lanterns',
    titleAr: 'المحراب المشرق وأشعة الضحى',
    titleEn: 'Sunlit Mihrab & Lanterns',
    subtitleAr: 'أشعة النور الذهبية في رحاب المحراب والسكينة',
    kind: 'photo',
    imageUrl: wallpaperMihrabLanterns,
    gradientCss: 'linear-gradient(135deg, #1e293b 0%, #5c3d1e 55%, #0f172a 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(16, 22, 34, 0.34) 0%, rgba(36, 30, 20, 0.48) 55%, rgba(12, 16, 26, 0.40) 100%)',
  },
  {
    id: 'mosque_mandala_azure',
    titleAr: 'زخرفة التذهيب واللازورد',
    titleEn: 'Gilded Lapis Illumination',
    subtitleAr: 'تذهيب هندسي إسلامي بالأزرق اللازوردي والذهب',
    kind: 'photo',
    imageUrl: wallpaperIslamicMandala,
    gradientCss: 'linear-gradient(135deg, #162447 0%, #1f4068 55%, #0f172a 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(14, 24, 48, 0.34) 0%, rgba(20, 42, 74, 0.48) 55%, rgba(10, 18, 38, 0.40) 100%)',
  },
  {
    id: 'scene_ramadan_lanterns_night',
    titleAr: 'سماء الفوانيس المذهبة الرمضانية',
    titleEn: 'Hanging Ramadan Lanterns Night',
    subtitleAr: 'فوانيس نحاسية مضيئة تتأرجح بلطف فوق القبة والمآذن ليلاً',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #160A05 0%, #431B0B 50%, #B45309 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(22, 10, 5, 0.34) 0%, rgba(67, 27, 11, 0.14) 100%)',
    domeTint: '#FDE047',
    accentTint: '#B45309',
  },
  {
    id: 'scene_courtyard_fireflies',
    titleAr: 'صحن المسجد ويراعات الليل الزمردية',
    titleEn: 'Emerald Courtyard Fireflies',
    subtitleAr: 'نقاط نورانية هادئة تسبح حول المآذن في سكون الليل',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #031B1A 0%, #0D4A42 52%, #5EEAD4 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(3, 27, 26, 0.28) 0%, rgba(13, 74, 66, 0.12) 100%)',
    domeTint: '#34D399',
    accentTint: '#0F766E',
  },
  {
    id: 'scene_crescent_mist_dawn',
    titleAr: 'ضباب الهلال الفضي وإشراقة السحر',
    titleEn: 'Silver Crescent Dawn Mist',
    subtitleAr: 'ضباب السحر المضيء وهالة هلال ذهبية فوق المسجد',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #071224 0%, #17345E 52%, #A5F3FC 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(7, 18, 36, 0.28) 0%, rgba(23, 52, 94, 0.12) 100%)',
    domeTint: '#FDE68A',
    accentTint: '#0284C7',
  },
  {
    id: 'scene_algiers_ramadan_glow',
    titleAr: 'ليلة التراويح في خليج الجزائر',
    titleEn: 'Algiers Bay Taraweeh Glow',
    subtitleAr: 'انوار التراويح والفوانيس فوق خليج المتوسط ليلاً',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #09152B 0%, #1D3E6E 52%, #F59E0B 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(9, 21, 43, 0.30) 0%, rgba(29, 62, 110, 0.14) 100%)',
    domeTint: '#FBBF24',
    accentTint: '#1E40AF',
  },
  {
    id: 'scene_cordoba_fireflies',
    titleAr: 'حدائق قرطبة واليراعات المضيئة',
    titleEn: 'Cordoba Garden Fireflies',
    subtitleAr: 'توهج ذهبي وفيروزي هادئ بين العقود التاريخية',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #09202B 0%, #124E5B 52%, #99F6E4 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(9, 32, 43, 0.26) 0%, rgba(18, 78, 91, 0.12) 100%)',
    domeTint: '#FDE047',
    accentTint: '#0D9488',
  },
  {
    id: 'scene_madinah_crescent_mist',
    titleAr: 'نسيم المدينة المنورة وهلال الفجر',
    titleEn: 'Madinah Crescent Breeze Mist',
    subtitleAr: 'سماء هادئة مدمجة بالضباب المضيء والقبة الخضراء',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #052620 0%, #0D594B 52%, #A7F3D0 88%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(5, 38, 32, 0.26) 0%, rgba(13, 89, 75, 0.12) 100%)',
    domeTint: '#10B981',
    accentTint: '#047857',
  },
  {
    id: 'scene_aurora_polar_4k',
    titleAr: 'الشفق السماوي الزمردي 4K',
    titleEn: '4K Celestial Emerald Aurora',
    subtitleAr: 'موجات ضوء سماوية 4K متدرجة بين الزمردي واللازوردي والذهب',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #03071E 0%, #0A3656 44%, #0E9F6E 78%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(3, 7, 30, 0.34) 0%, rgba(14, 159, 110, 0.14) 100%)',
    domeTint: '#34D399',
    accentTint: '#0EA5E9',
  },
  {
    id: 'scene_golden_lanterns_4k',
    titleAr: 'قصر الفوانيس الملكية 4K',
    titleEn: '4K Royal Golden Lanterns',
    subtitleAr: 'فوانيس مذهبة متأرجحة مع نجوم وشفق دافئ عالي الوضوح',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #12060A 0%, #4A1812 46%, #D97706 84%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(18, 6, 10, 0.34) 0%, rgba(217, 119, 6, 0.14) 100%)',
    domeTint: '#FDE047',
    accentTint: '#D97706',
  },
  {
    id: 'scene_makkah_marble_stars_4k',
    titleAr: 'الحرم المكي والرخام المضيء 4K',
    titleEn: '4K Makkah Marble & Stars',
    subtitleAr: 'مشهد ليلي 4K فائق الوضوح مع شُهب متساقطة وبريق الرخام',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #040914 0%, #111F3C 50%, #334E7B 86%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(4, 9, 20, 0.36) 0%, rgba(51, 78, 123, 0.14) 100%)',
    domeTint: '#FACC15',
    accentTint: '#38BDF8',
  },
  {
    id: 'scene_andalus_courtyard_fountain_4k',
    titleAr: 'بهو الأندلس والنافورة المضيئة 4K',
    titleEn: '4K Andalusian Illuminated Courtyard',
    subtitleAr: 'يراعات ذهبية ورذاذ نافورة هادئ بدقة 4K',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #071923 0%, #0F4C5C 48%, #5EEAD4 86%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(7, 25, 35, 0.28) 0%, rgba(15, 76, 92, 0.12) 100%)',
    domeTint: '#FDE68A',
    accentTint: '#0D9488',
  },
  {
    id: 'scene_royal_emerald_dome_4k',
    titleAr: 'القبة الزمردية الملكية والذهب 4K',
    titleEn: '4K Royal Emerald Dome & Gold',
    subtitleAr: 'موجات ضوء زمردية وأشعة ذهبية دافئة بدقة 4K',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #022C22 0%, #065F46 46%, #10B981 82%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(2, 44, 34, 0.32) 0%, rgba(16, 185, 129, 0.14) 100%)',
    domeTint: '#FDE047',
    accentTint: '#059669',
  },
  {
    id: 'scene_velvet_fajr_horizon_4k',
    titleAr: 'أفق الفجر المخملي والشفق 4K',
    titleEn: '4K Velvet Fajr Horizon',
    subtitleAr: 'تدرج أزرق نيلي ووردي فجري ناعم مع نجوم الفجر',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #0F172A 0%, #3B2667 44%, #D98FA6 82%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(15, 23, 42, 0.34) 0%, rgba(217, 143, 166, 0.12) 100%)',
    domeTint: '#FDE68A',
    accentTint: '#7C3AED',
  },
  {
    id: 'scene_imperial_sapphire_night_4k',
    titleAr: 'ليلة الياقوت الأزرق والشُهب 4K',
    titleEn: '4K Imperial Sapphire Meteor Night',
    subtitleAr: 'نجوم متلألئة وشُهب متحركة فوق سماء ياقوتية عميقة',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #020617 0%, #0C2340 46%, #1D4ED8 82%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(2, 6, 23, 0.38) 0%, rgba(29, 78, 216, 0.14) 100%)',
    domeTint: '#FACC15',
    accentTint: '#38BDF8',
  },
  {
    id: 'scene_desert_golden_crescent_4k',
    titleAr: 'هلال الصحراء الذهبية والسكينة 4K',
    titleEn: '4K Golden Desert Crescent',
    subtitleAr: 'نسائم دافئة وضباب ذهبي متحرك فوق صحراء السحر',
    kind: 'gradient',
    gradientCss: 'linear-gradient(180deg, #1C1208 0%, #713F12 46%, #F59E0B 84%, var(--bg-surface) 100%)',
    scrimCss: 'linear-gradient(180deg, rgba(28, 18, 8, 0.32) 0%, rgba(245, 158, 11, 0.14) 100%)',
    domeTint: '#FEF08A',
    accentTint: '#D97706',
  },
];

const MOSQUE_CRESCENT_POS_V2_KEY = 'maalem_crescent_pos_v2';

export function loadMosqueBgConfig(): MosqueBgConfig {
  try {
    const raw = localStorage.getItem(MOSQUE_BG_STORAGE_KEY);
    const migrated = localStorage.getItem(MOSQUE_BG_WHITE_MIGRATION_KEY);
    const posMigrated = localStorage.getItem(MOSQUE_CRESCENT_POS_V2_KEY);
    if (!raw) {
      localStorage.setItem(MOSQUE_BG_WHITE_MIGRATION_KEY, '1');
      localStorage.setItem(MOSQUE_CRESCENT_POS_V2_KEY, '1');
      return { selectedId: 'scene_blue_dome', ...DEFAULT_MOSQUE_BG_DIMENSIONS };
    }
    const parsed = JSON.parse(raw) as Partial<MosqueBgConfig>;
    if (!migrated) {
      localStorage.setItem(MOSQUE_BG_WHITE_MIGRATION_KEY, '1');
      if (!parsed.selectedId || parsed.selectedId === 'mosque_royal_azure') {
        const nextCfg: MosqueBgConfig = {
          ...DEFAULT_MOSQUE_BG_DIMENSIONS,
          selectedId: 'scene_blue_dome',
          customImageDataUrl: parsed.customImageDataUrl,
        };
        saveMosqueBgConfig(nextCfg);
        return nextCfg;
      }
    }
    let finalCfg: MosqueBgConfig = {
      ...DEFAULT_MOSQUE_BG_DIMENSIONS,
      ...parsed,
      selectedId: parsed.selectedId || 'scene_blue_dome',
      customImageDataUrl:
        typeof parsed.customImageDataUrl === 'string' && parsed.customImageDataUrl.startsWith('data:image/')
          ? parsed.customImageDataUrl
          : undefined,
    };
    if (!posMigrated) {
      localStorage.setItem(MOSQUE_CRESCENT_POS_V2_KEY, '1');
      if (parsed.crescentX === undefined || parsed.crescentX === 16) {
        finalCfg = { ...finalCfg, crescentX: 38, crescentCordPx: 30 };
        saveMosqueBgConfig(finalCfg);
      }
    }
    return finalCfg;
  } catch {
    return { selectedId: 'scene_blue_dome', ...DEFAULT_MOSQUE_BG_DIMENSIONS };
  }
}

export function saveMosqueBgConfig(cfg: MosqueBgConfig): void {
  try {
    localStorage.setItem(MOSQUE_BG_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore storage quota overflow gracefully
  }
}

export const MOSQUE_BG_SYNC_EVENT = 'maalem-mosque-bg-sync';
export const ADHAN_WALLPAPER_SYNC_EVENT = 'maalem-adhan-wp-sync';
export const APP_WALLPAPER_STORAGE_KEY = 'maalem_app_wallpaper_v1';

export function mapMotionEffectToAdhanStyle(
  motion: MosqueMotionEffect | undefined
): 'motes' | 'stars' | 'geometry' | 'aurora' | 'rain' | 'petals' | 'clouds' | 'lanterns' | 'fireflies' | 'crescent_mist' {
  switch (motion) {
    case 'rain':
      return 'rain';
    case 'petals':
      return 'petals';
    case 'clouds':
      return 'clouds';
    case 'sacred_geometry':
      return 'geometry';
    case 'sun_rays':
      return 'motes';
    case 'lantern_glow':
      return 'aurora';
    case 'lanterns':
      return 'lanterns';
    case 'fireflies':
      return 'fireflies';
    case 'crescent_mist':
      return 'crescent_mist';
    case 'stars':
    default:
      return 'stars';
  }
}

export function mapAdhanStyleToMotionEffect(
  style: 'motes' | 'stars' | 'geometry' | 'aurora' | 'rain' | 'petals' | 'clouds' | 'lanterns' | 'fireflies' | 'crescent_mist'
): MosqueMotionEffect {
  switch (style) {
    case 'rain':
      return 'rain';
    case 'petals':
      return 'petals';
    case 'clouds':
      return 'clouds';
    case 'geometry':
      return 'sacred_geometry';
    case 'motes':
      return 'sun_rays';
    case 'aurora':
      return 'lantern_glow';
    case 'lanterns':
      return 'lanterns';
    case 'fireflies':
      return 'fireflies';
    case 'crescent_mist':
      return 'crescent_mist';
    case 'stars':
    default:
      return 'stars';
  }
}

export function syncMotionEffectToAdhan(motion: MosqueMotionEffect): void {
  try {
    const adhanStyle = mapMotionEffectToAdhanStyle(motion);
    localStorage.setItem('maalem_adhan_motion_override', adhanStyle);
    window.dispatchEvent(new CustomEvent(ADHAN_WALLPAPER_SYNC_EVENT, { detail: { motionStyle: adhanStyle } }));
  } catch {
    // ignore
  }
}

export function applyBackdropDirectly(
  id: MosqueHeaderBackdropId,
  imageUrl?: string
): MosqueBgConfig {
  const prev = loadMosqueBgConfig();
  const next: MosqueBgConfig = {
    ...prev,
    selectedId: id,
    motionEffect: !prev.motionEffect || prev.motionEffect === 'none' ? 'auto' : prev.motionEffect,
    hudVisible: true,
    ...(id === 'custom_upload' && imageUrl ? { customImageDataUrl: imageUrl } : {}),
  };
  saveMosqueBgConfig(next);
  try {
    if (imageUrl) {
      localStorage.setItem(APP_WALLPAPER_STORAGE_KEY, imageUrl);
    }
    const matchingBackdrop = MOSQUE_HEADER_BACKDROPS.find((b) => b.id === id);
    if (matchingBackdrop?.imageUrl) {
      localStorage.setItem(APP_WALLPAPER_STORAGE_KEY, matchingBackdrop.imageUrl);
    }
    window.dispatchEvent(new CustomEvent(MOSQUE_BG_SYNC_EVENT, { detail: next }));
  } catch {
    // ignore
  }
  return next;
}
