import { ArabicFontFamily, FontScale, Language } from '../types';
import { CustomIconId } from './iconCustomizer';
import { ARABESQUE_100_BACKGROUNDS, getArabesquePatternCss } from '../data/arabesque100Backgrounds';

export type BottomNavActionId =
  | 'home'
  | 'adhkar'
  | 'quran'
  | 'prayers'
  | 'tasbeeh'
  | 'library'
  | 'tv_live'
  | 'radio_live'
  | 'anasheed'
  | 'news'
  | 'currency'
  | 'herbal'
  | 'prophetic_medicine'
  | 'games'
  | 'brothers'
  | 'sisters'
  | 'kids'
  | 'notes'
  | 'duas'
  | 'agenda'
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
  | 'podcast_studio'
  | 'pro_encyclopedia'
  | 'calligraphy_studio'
  | 'fasting_tracker'
  | 'dream_interpretation'
  | 'study_focus'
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

export interface BottomNavItemConfig {
  id: string;
  action: BottomNavActionId;
  label: Record<Language, string>;
  iconId?: CustomIconId;
  bgColor?: string;
  fgColor?: string;
}

export const DEFAULT_BOTTOM_NAV_ITEMS: BottomNavItemConfig[] = [
  {
    id: 'm-home',
    action: 'home',
    label: { ar: 'الرئيسية', fr: 'Accueil', en: 'Home' },
    bgColor: '#0284C7',
    fgColor: '#FFFFFF',
  },
  {
    id: 'm-adhkar',
    action: 'adhkar',
    label: { ar: 'الأذكار و العطاء', fr: 'Adhkar & Dons', en: 'Adhkar & Giving' },
    bgColor: '#047857',
    fgColor: '#FFFFFF',
  },
  {
    id: 'm-quran',
    action: 'quran',
    label: { ar: 'المصحف و التفاسير', fr: 'Coran & Tafsir', en: 'Quran & Tafsir' },
    bgColor: '#0E2447',
    fgColor: '#FDE047',
  },
  {
    id: 'm-prayers',
    action: 'prayers',
    label: { ar: 'الصلاة و الأذان', fr: 'Prières & Adhan', en: 'Prayers & Adhan' },
    bgColor: '#0F766E',
    fgColor: '#FFFFFF',
  },
  {
    id: 'm-tasbeeh',
    action: 'tasbeeh',
    label: { ar: 'المسبحة و التسابق', fr: 'Chapelet & Défi', en: 'Tasbeeh & Race' },
    bgColor: '#B45309',
    fgColor: '#FFFFFF',
  },
];

export const BOTTOM_NAV_ADDABLE_CATALOG: Omit<BottomNavItemConfig, 'id'>[] = [
  { action: 'home', label: { ar: 'الرئيسية', fr: 'Accueil', en: 'Home' }, iconId: 'home', bgColor: '#0284C7', fgColor: '#FFFFFF' },
  { action: 'adhkar', label: { ar: 'الأذكار و العطاء', fr: 'Adhkar', en: 'Adhkar' }, iconId: 'book_open', bgColor: '#047857', fgColor: '#FFFFFF' },
  { action: 'quran', label: { ar: 'المصحف و التفاسير', fr: 'Coran', en: 'Quran' }, iconId: 'book_text', bgColor: '#0E2447', fgColor: '#FDE047' },
  { action: 'prayers', label: { ar: 'الصلاة و الأذان', fr: 'Prières', en: 'Prayers' }, iconId: 'clock', bgColor: '#0F766E', fgColor: '#FFFFFF' },
  { action: 'tasbeeh', label: { ar: 'المسبحة و التسابق', fr: 'Chapelet', en: 'Tasbeeh' }, iconId: 'disc', bgColor: '#B45309', fgColor: '#FFFFFF' },
  { action: 'library', label: { ar: 'المكتبة الشاملة', fr: 'Bibliothèque', en: 'Library' }, iconId: 'library', bgColor: '#6D28D9', fgColor: '#FFFFFF' },
  { action: 'duas', label: { ar: 'الأدعية', fr: 'Douas', en: 'Duas' }, iconId: 'heart', bgColor: '#0E7490', fgColor: '#FFFFFF' },
  { action: 'tv_live', label: { ar: 'البث المباشر', fr: 'TV Direct', en: 'Live TV' }, iconId: 'tv', bgColor: '#DC2626', fgColor: '#FFFFFF' },
  { action: 'radio_live', label: { ar: 'إذاعات الراديو', fr: 'Radio', en: 'Radio' }, iconId: 'radio', bgColor: '#EA580C', fgColor: '#FFFFFF' },
  { action: 'anasheed', label: { ar: 'الأناشيد', fr: 'Anachid', en: 'Anasheed' }, iconId: 'headphones', bgColor: '#059669', fgColor: '#FFFFFF' },
  { action: 'news', label: { ar: 'الأخبار و الجرائد', fr: 'Actualités', en: 'News' }, iconId: 'newspaper', bgColor: '#1E40AF', fgColor: '#FFFFFF' },
  { action: 'currency', label: { ar: 'العملات', fr: 'Devises', en: 'Currency' }, iconId: 'coins', bgColor: '#0D9488', fgColor: '#FFFFFF' },
  { action: 'herbal', label: { ar: 'الأعشاب الطبية', fr: 'Phytothérapie', en: 'Herbs' }, iconId: 'leaf', bgColor: '#15803D', fgColor: '#FFFFFF' },
  { action: 'prophetic_medicine', label: { ar: 'الطب النبوي', fr: 'Médecine Prophétique', en: 'Prophetic Med' }, iconId: 'stethoscope', bgColor: '#991B1B', fgColor: '#FFFFFF' },
  { action: 'games', label: { ar: 'الألعاب 3D', fr: 'Jeux 3D', en: '3D Games' }, iconId: 'gamepad', bgColor: '#7C3AED', fgColor: '#FFFFFF' },
  { action: 'brothers', label: { ar: 'ركن الإخوة', fr: 'Frères', en: 'Brothers' }, iconId: 'users', bgColor: '#0369A1', fgColor: '#FFFFFF' },
  { action: 'sisters', label: { ar: 'ركن الأخوات', fr: 'Sœurs', en: 'Sisters' }, iconId: 'flower', bgColor: '#BE185D', fgColor: '#FFFFFF' },
  { action: 'kids', label: { ar: 'ركن الأطفال', fr: 'Enfants', en: 'Kids' }, iconId: 'baby', bgColor: '#0EA5E9', fgColor: '#FFFFFF' },
  { action: 'notes', label: { ar: 'الملاحظات', fr: 'Notes', en: 'Notes' }, iconId: 'notebook_pen', bgColor: '#D97706', fgColor: '#FFFFFF' },
  { action: 'agenda', label: { ar: 'التقويم', fr: 'Agenda', en: 'Agenda' }, iconId: 'calendar_days', bgColor: '#0891B2', fgColor: '#FFFFFF' },
  { action: 'offline_maps', label: { ar: 'خرائط بدون نت', fr: 'Cartes Hors-ligne', en: 'Offline Maps' }, iconId: 'map_pin', bgColor: '#0284C7', fgColor: '#FFFFFF' },
  { action: 'altimeter', label: { ar: 'قياس الارتفاع', fr: 'Altimètre', en: 'Altimeter' }, iconId: 'compass', bgColor: '#0F766E', fgColor: '#FFFFFF' },
  { action: 'sports', label: { ar: 'الرياضة والتحفيز', fr: 'Sport & Motivation', en: 'Sports & Fitness' }, iconId: 'trophy', bgColor: '#15803D', fgColor: '#FFFFFF' },
  { action: 'air_sea_tracker', label: { ar: 'الرحلات الجوية والبحرية', fr: 'Trafic Aérien & Maritime', en: 'Air & Sea Radar' }, iconId: 'plane', bgColor: '#1D4ED8', fgColor: '#FFFFFF' },
  { action: 'quran_reciters', label: { ar: '٤٠٠ قارئ للقرآن', fr: '400 Récitateurs Coran', en: '400 Quran Reciters' }, iconId: 'headphones', bgColor: '#047857', fgColor: '#FDE047' },
  { action: 'thinkers', label: { ar: 'المفكرين العرب والعالميين', fr: 'Penseurs Arabes & Mondiaux', en: 'Arab & Global Thinkers' }, iconId: 'graduation_cap', bgColor: '#1E3A8A', fgColor: '#FDE047' },
  { action: 'weather_radar', label: { ar: 'رادار الطقس المباشر', fr: 'Radar Météo', en: 'Weather Radar' }, iconId: 'globe', bgColor: '#0F172A', fgColor: '#38BDF8' },
  { action: 'hajj_umrah', label: { ar: 'دليل الحاج والمعتمر', fr: 'Guide Hajj & Omra', en: 'Hajj & Umrah Guide' }, iconId: 'compass', bgColor: '#065F46', fgColor: '#FDE047' },
  { action: 'audio_studio', label: { ar: 'استوديو التسجيل الصوتي', fr: 'Studio Audio', en: 'Audio Recorder Studio' }, iconId: 'mic', bgColor: '#7C3AED', fgColor: '#FFFFFF' },
  { action: 'sky_map', label: { ar: 'خريطة السماء والنجوم', fr: 'Carte du Ciel & Étoiles', en: 'Sky Map & Stars' }, iconId: 'moon', bgColor: '#0F172A', fgColor: '#FACC15' },
  { action: 'plant_scanner', label: { ar: 'فاحص النباتات بالكاميرا', fr: 'Scanner Plantes IA', en: 'AI Plant Scanner' }, iconId: 'leaf', bgColor: '#047857', fgColor: '#FFFFFF' },
  { action: 'podcast_studio', label: { ar: 'البودكاست والبث الصوتي', fr: 'Podcast & Studio', en: 'Podcast & Broadcast' }, iconId: 'mic', bgColor: '#6D28D9', fgColor: '#FDE047' },
  { action: 'pro_encyclopedia', label: { ar: 'موسوعة العلوم والمعارف', fr: 'Encyclopédie Pro', en: 'Pro Encyclopedia' }, iconId: 'library', bgColor: '#1E3A8A', fgColor: '#FDE047' },
  { action: 'calligraphy_studio', label: { ar: 'مرسم الخط العربي', fr: 'Studio Calligraphie', en: 'Calligraphy Studio' }, iconId: 'feather', bgColor: '#78350F', fgColor: '#FDE68A' },
  { action: 'fasting_tracker', label: { ar: 'متتبع الصيام والنوافل', fr: 'Suivi du Jeûne', en: 'Fasting Tracker' }, iconId: 'moon', bgColor: '#065F46', fgColor: '#FDE047' },
  { action: 'dream_interpretation', label: { ar: 'تفسير الأحلام لجميع المفسرين', fr: 'Interprétation des Rêves', en: 'Dream Interpretation' }, iconId: 'moon', bgColor: '#312E81', fgColor: '#FDE047' },
  { action: 'study_focus', label: { ar: 'مؤقت التركيز وطلب العلم', fr: 'Focus & Étude', en: 'Study Focus' }, iconId: 'clock', bgColor: '#1E40AF', fgColor: '#FEF08A' },
  { action: 'arabic_dictionary', label: { ar: 'المعجم العربي وبلاغة الكلمات', fr: 'Dictionnaire Arabe', en: 'Arabic Lexicon' }, iconId: 'book_open', bgColor: '#B45309', fgColor: '#FFFFFF' },
  { action: 'habit_builder', label: { ar: 'متتبع العادات والإنجاز اليومي', fr: 'Habitudes Quotidiennes', en: 'Habit Builder' }, iconId: 'calendar_days', bgColor: '#047857', fgColor: '#FDE047' },
  { action: 'science_unit_converter', label: { ar: 'محوّل الوحدات والمقاييس', fr: 'Convertisseur Universel', en: 'Unit Converter' }, iconId: 'scale', bgColor: '#0369A1', fgColor: '#FFFFFF' },
  { action: 'scientific_calculator', label: { ar: 'الآلة الحاسبة المتطورة', fr: 'Calculatrice Scientifique', en: 'Scientific Calculator' }, iconId: 'calculator', bgColor: '#065F46', fgColor: '#FDE68A' },
  { action: 'smart_utilities', label: { ar: 'حقيبة الأدوات الذكية', fr: 'Outils Intelligents', en: 'Smart Utilities' }, iconId: 'wand', bgColor: '#0F766E', fgColor: '#FFFFFF' },
  { action: 'earthquakes', label: { ar: 'راصد الزلازل المباشر', fr: 'Séismes en Direct', en: 'Live Earthquakes' }, iconId: 'globe', bgColor: '#DC2626', fgColor: '#FFFFFF' },
  { action: 'video_compressor', label: { ar: 'ضاغط الفيديو والصوت', fr: 'Compresseur Vidéo', en: 'Video Compressor' }, iconId: 'tv', bgColor: '#EA580C', fgColor: '#FFFFFF' },
  { action: 'arabic_poetry', label: { ar: 'الموسوعة الشعرية والأدباء العرب', fr: 'Poésie & Écrivains Arabes', en: 'Arabic Poetry & Writers' }, iconId: 'feather', bgColor: '#78350F', fgColor: '#FDE68A' },
  { action: 'be_a_poet', label: { ar: 'كن شاعراً (أوزن وعروض)', fr: 'Soyez Poète (Prosodie)', en: 'Be a Poet Studio' }, iconId: 'feather', bgColor: '#92400E', fgColor: '#FEF08A' },
  { action: 'religious_series', label: { ar: 'المسلسلات الدينية الهادفة', fr: 'Séries Religieuses', en: 'Religious Series' }, iconId: 'tv', bgColor: '#7C2D12', fgColor: '#FDE68A' },
  { action: 'documentaries', label: { ar: 'الأفلام الوثائقية', fr: 'Documentaires', en: 'Documentaries' }, iconId: 'tv', bgColor: '#1E3A8A', fgColor: '#FDE047' },
  { action: 'language_academy', label: { ar: 'أكاديمية اللغات والحركات', fr: 'Académie des Langues', en: 'Language Academy' }, iconId: 'graduation_cap', bgColor: '#1D4ED8', fgColor: '#FFFFFF' },
  { action: 'algeria_education', label: { ar: 'بوابة التعليم الجزائري', fr: 'Éducation Algérie', en: 'Algeria Education' }, iconId: 'graduation_cap', bgColor: '#059669', fgColor: '#FFFFFF' },
  { action: 'office_suite', label: { ar: 'مكتب Word و Excel', fr: 'Suite Word & Excel', en: 'Word & Excel Office' }, iconId: 'notebook_pen', bgColor: '#1E3A8A', fgColor: '#FFFFFF' },
  { action: 'editor_corner', label: { ar: 'ركن المحرر والنشر', fr: 'Espace Rédacteur', en: 'Editor Corner' }, iconId: 'feather', bgColor: '#6D28D9', fgColor: '#FFFFFF' },
  { action: 'video_reader', label: { ar: 'قارئ الفيديو الذكي', fr: 'Lecteur Vidéo Pro', en: 'Smart Video Reader' }, iconId: 'tv', bgColor: '#0E7490', fgColor: '#FFFFFF' },
  { action: 'file_converters', label: { ar: 'محول الوثائق والصور والصوت', fr: 'Convertisseur Universel', en: 'File Converters Suite' }, iconId: 'wand', bgColor: '#0F766E', fgColor: '#FDE047' },
  { action: 'app_updates', label: { ar: 'قسم التحديثات والتنزيل', fr: 'Mises à jour OTA', en: 'App Updates Hub' }, iconId: 'shield_check', bgColor: '#059669', fgColor: '#FFFFFF' },
  { action: 'public_services', label: { ar: 'تطبيقات خدمة الناس والمجتمع', fr: 'Services Utiles', en: 'Public Services Hub' }, iconId: 'heart', bgColor: '#0284C7', fgColor: '#FFFFFF' },
  { action: 'khatma_planner', label: { ar: 'مخطط الختمة الأسبوعية', fr: 'Planificateur Khatma', en: 'Khatma Planner' }, iconId: 'book_check', bgColor: '#047857', fgColor: '#FDE047' },
  { action: 'fiqh_encyclopedia', label: { ar: 'موسوعة الفقه الميسر', fr: 'Fiqh Simplifié', en: 'Fiqh Encyclopedia' }, iconId: 'gavel', bgColor: '#B45309', fgColor: '#FFFFFF' },
  { action: 'first_aid_guide', label: { ar: 'دليل الإسعافات الأولية', fr: 'Premiers Secours', en: 'First Aid Guide' }, iconId: 'shield_plus', bgColor: '#DC2626', fgColor: '#FFFFFF' },
  { action: 'ramadan', label: { ar: 'ركن الشهر الفضيل رمضان', fr: 'Espace Ramadan', en: 'Ramadan Corner' }, iconId: 'moon', bgColor: '#064E3B', fgColor: '#FDE047' },
  { action: 'algeria_salary', label: { ar: 'حاسبة الأجور الجزائرية', fr: 'Calcul Salaire Fonction Publique', en: 'Algeria Salary Calculator' }, iconId: 'scale', bgColor: '#0F766E', fgColor: '#FFFFFF' },
];

export type GiftFrameOrnamentId =
  | 'andalusi_gold'
  | 'emerald_royal'
  | 'kaaba_kiswah'
  | 'sapphire_crystal'
  | 'rose_damascus'
  | 'pearl_kufic'
  | 'ottoman_crescent'
  | 'velvet_bronze'
  | 'arabesque_arch'
  | 'emerald_pearl'
  | 'crystal_3d_glass'
  | 'floral_damascus'
  | 'minimal_elegance'
  | 'kaaba_gold_border'
  | 'starlight_velvet'
  | 'andalusi_corner'
  | 'imperial_obsidian'
  | 'royal_jade_arch'
  | 'damask_bronze_filigree'
  | 'celestial_crescent_frame'
  | 'granada_mosaic_gold'
  | 'ottoman_imperial_tulip';

export type DedicationBackdropId =
  | 'auto'
  | 'gold_silk'
  | 'kaaba_night'
  | 'emerald_marble'
  | 'sapphire_ocean'
  | 'damask_rose'
  | 'starlight_sky'
  | 'royal_parchment'
  | 'andalusi_mosaic'
  | 'madinah_dawn'
  | 'alhambra_terracotta'
  | 'pearl_ivory'
  | 'midnight_galaxy'
  | 'turkish_turquoise'
  | 'imperial_emerald_velvet'
  | 'obsidian_gold_leaf'
  | 'sunset_cordoba_silk'
  | 'celestial_lapis_mist'
  | 'jasmine_champagne'
  | 'royal_burgundy_brocade'
  | 'algiers_white_arch'
  | 'nabawi_green_dome'
  | 'sahara_golden_dunes'
  | 'andalusian_night_fountain'
  | 'granada_ivory_gold'
  | 'qairawan_midnight_jade'
  | `arabesque_${string}`;

export interface DedicationBackdropPreset {
  id: DedicationBackdropId;
  labelAr: string;
  labelEn: string;
  bgCss: string;
  isDark: boolean;
  defaultAccent: string;
  defaultTextColor?: string;
}

export const DEDICATION_BACKDROP_PRESETS: DedicationBackdropPreset[] = [
  {
    id: 'auto',
    labelAr: 'تلقائي حسب الإطار',
    labelEn: 'Auto Frame Match',
    bgCss: 'linear-gradient(135deg, var(--bg-surface) 0%, var(--bg-surface-alt) 100%)',
    isDark: false,
    defaultAccent: '#D97706',
  },
  {
    id: 'gold_silk',
    labelAr: 'حرير ذهبي ملكي',
    labelEn: 'Royal Gold Silk',
    bgCss:
      'radial-gradient(circle at 20% 20%, rgba(251,191,36,0.28), transparent 55%), linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 48%, #FDE68A 100%)',
    isDark: false,
    defaultAccent: '#B45309',
    defaultTextColor: '#451A03',
  },
  {
    id: 'kaaba_night',
    labelAr: 'ليلة الكعبة المذهبة',
    labelEn: 'Kaaba Sacred Night',
    bgCss:
      'repeating-linear-gradient(45deg, rgba(245,158,11,0.06) 0 10px, transparent 10px 22px), linear-gradient(135deg, #07090F 0%, #161410 55%, #261B0A 100%)',
    isDark: true,
    defaultAccent: '#F59E0B',
    defaultTextColor: '#FEF9C3',
  },
  {
    id: 'emerald_marble',
    labelAr: 'رخام زمردي مدني',
    labelEn: 'Medina Emerald Marble',
    bgCss:
      'radial-gradient(circle at 80% 15%, rgba(16,185,129,0.22), transparent 50%), linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 55%, #A7F3D0 100%)',
    isDark: false,
    defaultAccent: '#047857',
    defaultTextColor: '#064E3B',
  },
  {
    id: 'sapphire_ocean',
    labelAr: 'ياقوت أزرق أندلسي',
    labelEn: 'Andalusian Sapphire',
    bgCss:
      'radial-gradient(circle at 15% 80%, rgba(56,189,248,0.24), transparent 55%), linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 50%, #BAE6FD 100%)',
    isDark: false,
    defaultAccent: '#0369A1',
    defaultTextColor: '#0C4A6E',
  },
  {
    id: 'damask_rose',
    labelAr: 'ورد دمشقي عتيق',
    labelEn: 'Damask Rose Silk',
    bgCss:
      'radial-gradient(circle at 85% 20%, rgba(244,63,94,0.18), transparent 55%), linear-gradient(135deg, #FFF1F2 0%, #FFE4E6 55%, #FECDD3 100%)',
    isDark: false,
    defaultAccent: '#BE123C',
    defaultTextColor: '#4C0519',
  },
  {
    id: 'starlight_sky',
    labelAr: 'سماء النجوم والهلال',
    labelEn: 'Starlight Sky Velvet',
    bgCss:
      'radial-gradient(circle at 25% 25%, rgba(129,140,248,0.26), transparent 50%), linear-gradient(135deg, #090D24 0%, #1E1B4B 55%, #0F234A 100%)',
    isDark: true,
    defaultAccent: '#FDE047',
    defaultTextColor: '#F8FAFC',
  },
  {
    id: 'royal_parchment',
    labelAr: 'رقّ المخطوطات العتيقة',
    labelEn: 'Antique Parchment',
    bgCss:
      'radial-gradient(circle at 50% 50%, rgba(217,119,6,0.08), transparent 65%), linear-gradient(135deg, #FEF9EB 0%, #F7EAD0 55%, #EDD7AF 100%)',
    isDark: false,
    defaultAccent: '#92400E',
    defaultTextColor: '#291D0E',
  },
  {
    id: 'andalusi_mosaic',
    labelAr: 'زليج أندلسي هندسي',
    labelEn: 'Andalusi Mosaic Tiles',
    bgCss:
      'repeating-linear-gradient(45deg, rgba(14,116,144,0.08) 0 12px, rgba(217,119,6,0.06) 12px 24px), repeating-linear-gradient(-45deg, rgba(217,119,6,0.05) 0 12px, transparent 12px 24px), linear-gradient(135deg, #F8FAFC 0%, #F0FDF4 100%)',
    isDark: false,
    defaultAccent: '#0F766E',
    defaultTextColor: '#134E4A',
  },
  {
    id: 'madinah_dawn',
    labelAr: 'شفق الفجر بالمدينة',
    labelEn: 'Madinah Dawn Glow',
    bgCss:
      'radial-gradient(circle at 50% 0%, rgba(251,146,60,0.28), transparent 60%), linear-gradient(160deg, #FFF7ED 0%, #FFEDD5 50%, #FDE68A 100%)',
    isDark: false,
    defaultAccent: '#C2410C',
    defaultTextColor: '#431407',
  },
  {
    id: 'alhambra_terracotta',
    labelAr: 'قصر الحمراء الأندلسي',
    labelEn: 'Alhambra Palace',
    bgCss:
      'repeating-linear-gradient(60deg, rgba(180,83,9,0.08) 0 14px, transparent 14px 28px), linear-gradient(135deg, #451A03 0%, #7C2D12 52%, #4C0519 100%)',
    isDark: true,
    defaultAccent: '#FBBF24',
    defaultTextColor: '#FFFBEB',
  },
  {
    id: 'pearl_ivory',
    labelAr: 'لؤلؤ عاجي ناصع',
    labelEn: 'Pearl Ivory Silk',
    bgCss:
      'radial-gradient(circle at 20% 80%, rgba(148,163,184,0.18), transparent 55%), linear-gradient(135deg, #FFFFFF 0%, #F8FAFC 55%, #F1F5F9 100%)',
    isDark: false,
    defaultAccent: '#475569',
    defaultTextColor: '#0F172A',
  },
  {
    id: 'midnight_galaxy',
    labelAr: 'مجرة الليل البنفسجية',
    labelEn: 'Midnight Royal Violet',
    bgCss:
      'radial-gradient(circle at 80% 25%, rgba(192,132,252,0.26), transparent 50%), linear-gradient(135deg, #1E1035 0%, #2E1065 55%, #172554 100%)',
    isDark: true,
    defaultAccent: '#E9D5FF',
    defaultTextColor: '#FAF5FF',
  },
  {
    id: 'turkish_turquoise',
    labelAr: 'فيروز إسطنبول المزخرف',
    labelEn: 'Istanbul Turquoise',
    bgCss:
      'radial-gradient(circle at 25% 20%, rgba(45,212,191,0.24), transparent 55%), linear-gradient(135deg, #042F2E 0%, #115E59 52%, #0F172A 100%)',
    isDark: true,
    defaultAccent: '#5EEAD4',
    defaultTextColor: '#F0FDFA',
  },
  {
    id: 'imperial_emerald_velvet',
    labelAr: 'مخمل زمردي ملكي',
    labelEn: 'Imperial Emerald Velvet',
    bgCss:
      'radial-gradient(circle at 18% 18%, rgba(250,204,21,0.18), transparent 52%), linear-gradient(135deg, #022C22 0%, #064E3B 55%, #065F46 100%)',
    isDark: true,
    defaultAccent: '#FDE047',
    defaultTextColor: '#ECFDF5',
  },
  {
    id: 'obsidian_gold_leaf',
    labelAr: 'سبج أسود بورق الذهب',
    labelEn: 'Obsidian Gold Leaf',
    bgCss:
      'radial-gradient(circle at 80% 18%, rgba(251,191,36,0.22), transparent 50%), linear-gradient(135deg, #09090B 0%, #18181B 56%, #27272A 100%)',
    isDark: true,
    defaultAccent: '#FBBF24',
    defaultTextColor: '#FEF9C3',
  },
  {
    id: 'sunset_cordoba_silk',
    labelAr: 'شفق قرطبة الحريري',
    labelEn: 'Cordoba Sunset Silk',
    bgCss:
      'radial-gradient(circle at 50% 0%, rgba(251,191,36,0.24), transparent 55%), linear-gradient(135deg, #431407 0%, #9A3412 50%, #7C2D12 100%)',
    isDark: true,
    defaultAccent: '#FDE68A',
    defaultTextColor: '#FFFBEB',
  },
  {
    id: 'celestial_lapis_mist',
    labelAr: 'لازورد السماء الصافي',
    labelEn: 'Celestial Lapis Mist',
    bgCss:
      'radial-gradient(circle at 30% 20%, rgba(56,189,248,0.26), transparent 54%), linear-gradient(135deg, #0C1E3C 0%, #1E3A8A 52%, #0F172A 100%)',
    isDark: true,
    defaultAccent: '#7DD3FC',
    defaultTextColor: '#F0F9FF',
  },
  {
    id: 'jasmine_champagne',
    labelAr: 'ياسمين وشمبانيا دافئة',
    labelEn: 'Jasmine Champagne',
    bgCss:
      'radial-gradient(circle at 80% 20%, rgba(217,119,6,0.14), transparent 52%), linear-gradient(135deg, #FFFCF5 0%, #FEF6E4 55%, #F8E8C8 100%)',
    isDark: false,
    defaultAccent: '#B45309',
    defaultTextColor: '#451A03',
  },
  {
    id: 'royal_burgundy_brocade',
    labelAr: 'ديباج عنابي مذهّب',
    labelEn: 'Royal Burgundy Brocade',
    bgCss:
      'radial-gradient(circle at 22% 22%, rgba(251,191,36,0.20), transparent 52%), linear-gradient(135deg, #3B0718 0%, #6B0F2B 52%, #4C0519 100%)',
    isDark: true,
    defaultAccent: '#FDE047',
    defaultTextColor: '#FFF1F2',
  },
  {
    id: 'algiers_white_arch',
    labelAr: 'بياض القصبة والبحر',
    labelEn: 'Algiers Casbah Pearl',
    bgCss:
      'radial-gradient(circle at 82% 16%, rgba(14,165,233,0.18), transparent 52%), radial-gradient(circle at 15% 85%, rgba(217,119,6,0.12), transparent 50%), linear-gradient(145deg, #FFFFFF 0%, #F0F9FF 52%, #FEFCE8 100%)',
    isDark: false,
    defaultAccent: '#0284C7',
    defaultTextColor: '#0C4A6E',
  },
  {
    id: 'nabawi_green_dome',
    labelAr: 'روضة القبة الخضراء',
    labelEn: 'Green Dome Sanctuary',
    bgCss:
      'repeating-linear-gradient(45deg, rgba(250,204,21,0.05) 0 12px, transparent 12px 24px), radial-gradient(circle at 50% 0%, rgba(16,185,129,0.28), transparent 58%), linear-gradient(155deg, #022C22 0%, #064E3B 50%, #065F46 100%)',
    isDark: true,
    defaultAccent: '#FBBF24',
    defaultTextColor: '#ECFDF5',
  },
  {
    id: 'sahara_golden_dunes',
    labelAr: 'رمال الصحراء الذهبية',
    labelEn: 'Golden Sahara Dunes',
    bgCss:
      'radial-gradient(circle at 75% 18%, rgba(245,158,11,0.32), transparent 52%), linear-gradient(160deg, #FFFBEB 0%, #FDE68A 48%, #F5D08A 100%)',
    isDark: false,
    defaultAccent: '#92400E',
    defaultTextColor: '#451A03',
  },
  {
    id: 'andalusian_night_fountain',
    labelAr: 'نافورة الليل الأندلسية',
    labelEn: 'Andalusian Courtyard Night',
    bgCss:
      'radial-gradient(circle at 50% 90%, rgba(56,189,248,0.24), transparent 54%), radial-gradient(circle at 50% 10%, rgba(251,191,36,0.16), transparent 52%), linear-gradient(160deg, #050D1A 0%, #0F2547 52%, #07192E 100%)',
    isDark: true,
    defaultAccent: '#FCD34D',
    defaultTextColor: '#F0F9FF',
  },
  {
    id: 'granada_ivory_gold',
    labelAr: 'عاج غرناطة الملكي',
    labelEn: 'Granada Royal Ivory',
    bgCss:
      'repeating-linear-gradient(135deg, rgba(180,83,9,0.05) 0 8px, transparent 8px 18px), linear-gradient(135deg, #FFFDF7 0%, #FAF3E0 52%, #F1E3C2 100%)',
    isDark: false,
    defaultAccent: '#B45309',
    defaultTextColor: '#3E2710',
  },
  {
    id: 'qairawan_midnight_jade',
    labelAr: 'يشم القيروان الليلي',
    labelEn: 'Kairouan Midnight Jade',
    bgCss:
      'radial-gradient(circle at 20% 80%, rgba(45,212,191,0.22), transparent 54%), radial-gradient(circle at 80% 20%, rgba(250,204,21,0.18), transparent 50%), linear-gradient(145deg, #03191A 0%, #0A383A 54%, #0E2930 100%)',
    isDark: true,
    defaultAccent: '#5EEAD4',
    defaultTextColor: '#F0FDFA',
  },
  ...ARABESQUE_100_BACKGROUNDS.map((a) => ({
    id: a.id as DedicationBackdropId,
    labelAr: a.labelAr,
    labelEn: a.labelAr,
    bgCss: `${getArabesquePatternCss(a)}, ${a.bgGradient}`,
    isDark: a.isDark,
    defaultAccent: a.borderColor,
    defaultTextColor: a.textColor,
  })),
];

export interface GiftFrameOrnamentOption {
  id: GiftFrameOrnamentId;
  labelAr: string;
  labelEn: string;
  cornerGlyph: string;
  accentHex: string;
  suggestedBackdrop?: DedicationBackdropId;
}

export const GIFT_FRAME_ORNAMENT_OPTIONS: GiftFrameOrnamentOption[] = [
  { id: 'andalusi_gold', labelAr: 'ذهبي أندلسي', labelEn: 'Andalusi Gold', cornerGlyph: '۞', accentHex: '#D97706', suggestedBackdrop: 'royal_parchment' },
  { id: 'emerald_royal', labelAr: 'زمرد ملكي', labelEn: 'Emerald Royal', cornerGlyph: '❖', accentHex: '#059669', suggestedBackdrop: 'emerald_marble' },
  { id: 'kaaba_kiswah', labelAr: 'كسوة الكعبة', labelEn: 'Kaaba Kiswah', cornerGlyph: '✦', accentHex: '#F59E0B', suggestedBackdrop: 'kaaba_night' },
  { id: 'sapphire_crystal', labelAr: 'بلور ياقوتي', labelEn: 'Sapphire Crystal', cornerGlyph: '✧', accentHex: '#0284C7', suggestedBackdrop: 'sapphire_ocean' },
  { id: 'rose_damascus', labelAr: 'ورد دمشقي', labelEn: 'Damascus Rose', cornerGlyph: '❀', accentHex: '#BE123C', suggestedBackdrop: 'damask_rose' },
  { id: 'pearl_kufic', labelAr: 'لؤلؤ كوفي', labelEn: 'Pearl Kufic', cornerGlyph: '✦', accentHex: '#64748B', suggestedBackdrop: 'pearl_ivory' },
  { id: 'ottoman_crescent', labelAr: 'هلال عثماني', labelEn: 'Ottoman Crescent', cornerGlyph: '☪', accentHex: '#0D9488', suggestedBackdrop: 'turkish_turquoise' },
  { id: 'velvet_bronze', labelAr: 'مخمل برونزي', labelEn: 'Velvet Bronze', cornerGlyph: '❈', accentHex: '#B45309', suggestedBackdrop: 'alhambra_terracotta' },
  { id: 'arabesque_arch', labelAr: 'قوس عربي مزخرف', labelEn: 'Arabesque Arch', cornerGlyph: '۞', accentHex: '#CA8A04', suggestedBackdrop: 'gold_silk' },
  { id: 'emerald_pearl', labelAr: 'زمرد بلؤلؤ', labelEn: 'Emerald Pearl', cornerGlyph: '❋', accentHex: '#10B981', suggestedBackdrop: 'emerald_marble' },
  { id: 'crystal_3d_glass', labelAr: 'زجاج بلوري 3D', labelEn: '3D Crystal Glass', cornerGlyph: '❖', accentHex: '#0EA5E9', suggestedBackdrop: 'sapphire_ocean' },
  { id: 'floral_damascus', labelAr: 'زهور شامية', labelEn: 'Floral Damascus', cornerGlyph: '✿', accentHex: '#E11D48', suggestedBackdrop: 'damask_rose' },
  { id: 'kaaba_gold_border', labelAr: 'إطار مكة المذهب', labelEn: 'Makkah Gold Frame', cornerGlyph: '✦', accentHex: '#FBBF24', suggestedBackdrop: 'kaaba_night' },
  { id: 'starlight_velvet', labelAr: 'مخمل النجوم', labelEn: 'Starlight Velvet', cornerGlyph: '★', accentHex: '#818CF8', suggestedBackdrop: 'starlight_sky' },
  { id: 'andalusi_corner', labelAr: 'زوايا قصر الحمراء', labelEn: 'Andalusi Corners', cornerGlyph: '۞', accentHex: '#D97706', suggestedBackdrop: 'andalusi_mosaic' },
  { id: 'minimal_elegance', labelAr: 'كلاسيكي ناعم', labelEn: 'Minimal Elegance', cornerGlyph: '·', accentHex: '#6366F1', suggestedBackdrop: 'pearl_ivory' },
  { id: 'imperial_obsidian', labelAr: 'ملكي أسود وذهب', labelEn: 'Imperial Obsidian', cornerGlyph: '✦', accentHex: '#FBBF24', suggestedBackdrop: 'obsidian_gold_leaf' },
  { id: 'royal_jade_arch', labelAr: 'قوس اليشم الأخضر', labelEn: 'Royal Jade Arch', cornerGlyph: '❖', accentHex: '#10B981', suggestedBackdrop: 'imperial_emerald_velvet' },
  { id: 'damask_bronze_filigree', labelAr: 'زخرف برونزي شامي', labelEn: 'Damask Bronze', cornerGlyph: '❈', accentHex: '#EA580C', suggestedBackdrop: 'sunset_cordoba_silk' },
  { id: 'celestial_crescent_frame', labelAr: 'هلال سماوي ملكي', labelEn: 'Celestial Crescent', cornerGlyph: '☪', accentHex: '#38BDF8', suggestedBackdrop: 'celestial_lapis_mist' },
  { id: 'granada_mosaic_gold', labelAr: 'فسيفساء غرناطة', labelEn: 'Granada Mosaic', cornerGlyph: '۞', accentHex: '#EAB308', suggestedBackdrop: 'jasmine_champagne' },
  { id: 'ottoman_imperial_tulip', labelAr: 'عنابي عثماني فاخر', labelEn: 'Ottoman Imperial', cornerGlyph: '❀', accentHex: '#F43F5E', suggestedBackdrop: 'royal_burgundy_brocade' },
];

export const OPEN_DEDICATION_STUDIO_EVENT = 'maalem-open-dedication-studio';

export interface DedicationStyleConfig {
  fontScale: FontScale;
  fontFamily: ArabicFontFamily;
  frameOrnament?: GiftFrameOrnamentId;
  backdropStyle?: DedicationBackdropId;
  borderThickness?: 'thin' | 'medium' | 'ornate';
  showCornerArabesques?: boolean;
  showShimmerGlow?: boolean;
  accentColorHex?: string;
  customBgColorHex?: string;
  customTextColorHex?: string;
  customBadgeText?: string;
  senderName?: string;
  recipientName?: string;
  userCustomizedAt?: number;
}

export interface CustomUserSection {
  id: string;
  titleAr: string;
  titleEn: string;
  group: 'corner' | 'library' | 'tool';
  iconId: CustomIconId;
  targetRouteAction: BottomNavActionId;
  note?: string;
}

export type LibraryThemeId =
  | 'parchment'
  | 'ivory'
  | 'emerald_sanctuary'
  | 'sapphire_royal'
  | 'night_slate'
  | 'warm_sepia';

export interface LibraryThemeConfig {
  id: LibraryThemeId;
  name: Record<Language, string>;
  cardBg: string;
  bannerBg: string;
  borderColor: string;
  accentColor: string;
  textPrimary: string;
  textSecondary: string;
}

export const LIBRARY_THEMES: LibraryThemeConfig[] = [
  {
    id: 'parchment',
    name: { ar: 'معتق المكتبة الكلاسيكي', fr: 'Parchemin Classique', en: 'Classic Parchment' },
    cardBg: '#FFFDF7',
    bannerBg: 'linear-gradient(135deg, #FEF8EB 0%, #F7EBCD 100%)',
    borderColor: '#D6B67C',
    accentColor: '#9A631A',
    textPrimary: '#24190B',
    textSecondary: '#5F492C',
  },
  {
    id: 'ivory',
    name: { ar: 'أبيض لؤلؤي ناصع', fr: 'Ivoire Pur', en: 'Pearl Ivory' },
    cardBg: '#FFFFFF',
    bannerBg: 'linear-gradient(135deg, #F8FAFC 0%, #EEF2FF 100%)',
    borderColor: '#CBD5E1',
    accentColor: '#0369A1',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
  },
  {
    id: 'emerald_sanctuary',
    name: { ar: 'الأخضر الزمردي العلمي', fr: 'Émeraude Académique', en: 'Academic Emerald' },
    cardBg: '#F6FCF8',
    bannerBg: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
    borderColor: '#34D399',
    accentColor: '#047857',
    textPrimary: '#063326',
    textSecondary: '#1B5E48',
  },
  {
    id: 'sapphire_royal',
    name: { ar: 'الأزرق الملكي والأندلسي', fr: 'Saphir Royal', en: 'Royal Sapphire' },
    cardBg: '#F7FAFF',
    bannerBg: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
    borderColor: '#60A5FA',
    accentColor: '#1D4ED8',
    textPrimary: '#0F1E3F',
    textSecondary: '#334E80',
  },
  {
    id: 'warm_sepia',
    name: { ar: 'الخط المغاربي المعتق', fr: 'Sépia Maghrébin', en: 'Maghrebi Sepia' },
    cardBg: '#FBF4E4',
    bannerBg: 'linear-gradient(135deg, #F7E8CC 0%, #ECD3A7 100%)',
    borderColor: '#B37B3E',
    accentColor: '#7C4312',
    textPrimary: '#2B1707',
    textSecondary: '#664021',
  },
  {
    id: 'night_slate',
    name: { ar: 'المطالعة الليلية المريحة', fr: 'Lecture Nocturne', en: 'Night Scholar' },
    cardBg: '#131C2B',
    bannerBg: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
    borderColor: '#334155',
    accentColor: '#38BDF8',
    textPrimary: '#F1F5F9',
    textSecondary: '#94A3B8',
  },
];

export interface SectionLayoutConfig {
  hiddenIds: string[];
  cornerOrder: string[];
  libraryOrder: string[];
  toolOrder: string[];
  customSections: CustomUserSection[];
  libraryThemeId: LibraryThemeId;
}

const BOTTOM_NAV_ITEMS_KEY = 'maalem_bottom_nav_items_v1';
const DEDICATION_STYLE_KEY = 'maalem_dedication_style_v1';
const SECTION_LAYOUT_KEY = 'maalem_section_layout_v1';
export const SECTION_CUSTOMIZER_SYNC_EVENT = 'maalem-section-customizer-sync';

function emitSync(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SECTION_CUSTOMIZER_SYNC_EVENT));
  }
}

export function loadBottomNavItems(): BottomNavItemConfig[] {
  try {
    const raw = localStorage.getItem(BOTTOM_NAV_ITEMS_KEY);
    if (!raw) return DEFAULT_BOTTOM_NAV_ITEMS;
    const parsed = JSON.parse(raw) as BottomNavItemConfig[];
    if (Array.isArray(parsed) && parsed.length >= 2) return parsed;
  } catch {
    // ignore
  }
  return DEFAULT_BOTTOM_NAV_ITEMS;
}

export function saveBottomNavItems(items: BottomNavItemConfig[]): void {
  try {
    localStorage.setItem(BOTTOM_NAV_ITEMS_KEY, JSON.stringify(items.slice(0, 8)));
  } catch {
    // ignore
  }
  emitSync();
}

export function loadDedicationStyle(): DedicationStyleConfig {
  try {
    const raw = localStorage.getItem(DEDICATION_STYLE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DedicationStyleConfig>;
      return {
        fontScale: parsed.fontScale || 'md',
        fontFamily: parsed.fontFamily || 'amiri',
        frameOrnament: parsed.frameOrnament || 'andalusi_gold',
        backdropStyle: parsed.backdropStyle || 'auto',
        borderThickness: parsed.borderThickness || 'medium',
        showCornerArabesques: parsed.showCornerArabesques ?? true,
        showShimmerGlow: parsed.showShimmerGlow ?? true,
        accentColorHex: parsed.accentColorHex || '#D97706',
        customBgColorHex: parsed.customBgColorHex || '',
        customTextColorHex: parsed.customTextColorHex || '',
        customBadgeText: parsed.customBadgeText || '',
        senderName: parsed.senderName || '',
        recipientName: parsed.recipientName || '',
        userCustomizedAt: parsed.userCustomizedAt,
      };
    }
  } catch {
    // ignore
  }
  return {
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
  };
}

export function saveDedicationStyle(cfg: DedicationStyleConfig): void {
  try {
    localStorage.setItem(
      DEDICATION_STYLE_KEY,
      JSON.stringify({ ...cfg, userCustomizedAt: cfg.userCustomizedAt || Date.now() })
    );
  } catch {
    // ignore
  }
  emitSync();
}

export const DEFAULT_SECTION_LAYOUT: SectionLayoutConfig = {
  hiddenIds: [],
  cornerOrder: [],
  libraryOrder: [],
  toolOrder: [],
  customSections: [],
  libraryThemeId: 'parchment',
};

export function loadSectionLayout(): SectionLayoutConfig {
  try {
    const raw = localStorage.getItem(SECTION_LAYOUT_KEY);
    if (raw) {
      return { ...DEFAULT_SECTION_LAYOUT, ...(JSON.parse(raw) as Partial<SectionLayoutConfig>) };
    }
  } catch {
    // ignore
  }
  return DEFAULT_SECTION_LAYOUT;
}

export function saveSectionLayout(cfg: SectionLayoutConfig): void {
  try {
    localStorage.setItem(SECTION_LAYOUT_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
  emitSync();
}
