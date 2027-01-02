import React, { useEffect, useState } from 'react';
import {
  AlarmClock,
  Award,
  Baby,
  BookCheck,
  BookCopy,
  BookMarked,
  BookOpen,
  BookText,
  Briefcase,
  Calculator,
  Calendar,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Coins,
  Compass,
  Droplets,
  Feather,
  FileSpreadsheet,
  Film,
  Gamepad2,
  Gavel,
  Globe,
  GraduationCap,
  Headphones,
  HeartHandshake,
  History,
  Home,
  Layers,
  Leaf,
  Library,
  Lightbulb,
  Mail,
  Mic,
  Newspaper,
  NotebookPen,
  Radio,
  Scale,
  ScrollText,
  Shield,
  ShieldCheck,
  ShieldPlus,
  ShoppingBasket,
  SlidersHorizontal,
  Stethoscope,
  SunMedium,
  Trophy,
  Tv,
  UserCheck,
  Users,
  CloudRain,
  Camera,
  Plus,
  Telescope,
  Eye,
  EyeOff,
  Clock,
  Moon,
  Podcast,
  RefreshCw,
  Video,
  Wand2,
} from 'lucide-react';
import { AccessRole, hasDeveloperPortalAccess } from '../firebase';
import {
  AppIconStyle,
  CornerSubTab,
  Language,
  LibrarySubTab,
  SallatProgramId,
  StandaloneToolId,
} from '../types';
import { CustomIconId, getCustomIconComponent } from '../utils/iconCustomizer';
import { CustomIconColorsConfig, resolveSectionIconColors } from '../utils/iconColorCustomizer';
import { getAppIconPresentation } from '../utils/iconStyle';
import {
  BOTTOM_NAV_ADDABLE_CATALOG,
  BottomNavActionId,
  loadSectionLayout,
  saveSectionLayout,
  SECTION_CUSTOMIZER_SYNC_EVENT,
  SectionLayoutConfig,
} from '../utils/sectionCustomizer';
import { MosqueBrandCrest } from './IslamicOrnament';

export type PortalRoute =
  | { kind: 'home' }
  | { kind: 'adhkar'; category?: 'all' | 'morning' | 'evening' | 'mixed' }
  | { kind: 'duas' }
  | { kind: 'quran' }
  | { kind: 'tasbeeh'; sub?: 'misbaha' | 'race' }
  | { kind: 'prayers'; sub?: 'times' | 'adhan' | 'worship'; qiblaFocus?: boolean }
  | { kind: 'library'; sub: LibrarySubTab }
  | { kind: 'corner'; corner: CornerSubTab }
  | { kind: 'tool'; tool: StandaloneToolId }
  | { kind: 'goodwill'; program?: SallatProgramId }
  | { kind: 'charity' }
  | { kind: 'zakat' }
  | { kind: 'mirath' }
  | { kind: 'agenda' }
  | { kind: 'reminders' }
  | { kind: 'settings' }
  | { kind: 'auth' };

interface AppLauncherModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  memberName: string | null;
  accessRole?: AccessRole;
  iconStyle?: AppIconStyle;
  customSectionIcons?: Record<string, CustomIconId>;
  customSectionIconStyles?: Record<string, AppIconStyle>;
  customIconColors?: CustomIconColorsConfig;
  disabledSectionIds?: string[];
  onNavigate: (route: PortalRoute) => void;
}

export interface LauncherItem {
  id: string;
  label: Record<Language, string>;
  bg: string;
  fg: string;
  badgeDot?: boolean;
  icon: React.ReactNode;
  defaultIcon?: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  route: PortalRoute;
}

export function renderLauncherItemIcon(
  item: LauncherItem,
  customSectionIcons?: Record<string, CustomIconId>,
  className = 'w-6 h-6'
): React.ReactNode {
  const customId = customSectionIcons?.[item.id];
  if (customId) {
    const CustomIcon = getCustomIconComponent(customId, item.defaultIcon ?? BookOpen);
    return <CustomIcon className={className} />;
  }
  return item.icon;
}

export function getLauncherGroups(includeDeveloperPortal = false): {
  group1: LauncherItem[];
  group2: LauncherItem[];
  group3: LauncherItem[];
} {
  const group1: LauncherItem[] = [
    {
      id: 'l-home',
      label: { ar: 'الرئيسية', fr: 'Accueil', en: 'Home' },
      bg: '#0E2447',
      fg: '#38BDF8',
      icon: <Home className="w-6 h-6" />,
      defaultIcon: Home,
      route: { kind: 'home' },
    },
    {
      id: 'l-settings',
      label: { ar: 'الإعدادات', fr: 'Paramètres', en: 'Settings' },
      bg: '#F59E0B',
      fg: '#0F172A',
      icon: <SlidersHorizontal className="w-6 h-6" />,
      defaultIcon: SlidersHorizontal,
      route: { kind: 'settings' },
    },
    {
      id: 'l-app-updates',
      label: { ar: 'التحديثات والتنزيل', fr: 'Mises à jour OTA', en: 'App Updates' },
      bg: '#059669',
      fg: '#FEF08A',
      badgeDot: true,
      icon: <RefreshCw className="w-6 h-6" />,
      defaultIcon: RefreshCw,
      route: { kind: 'tool', tool: 'app_updates' },
    },
    {
      id: 'l-qibla',
      label: { ar: 'القبلة و المواقيت', fr: 'Qibla & Horaires', en: 'Qibla & Times' },
      bg: '#DBEAFE',
      fg: '#1E3A8A',
      icon: <Compass className="w-6 h-6" />,
      defaultIcon: Compass,
      route: { kind: 'prayers', sub: 'times', qiblaFocus: true },
    },
    {
      id: 'l-zakat',
      label: { ar: 'حاسبة الزكاة', fr: 'Calculateur Zakat', en: 'Zakat Calc' },
      bg: '#FEF08A',
      fg: '#15803D',
      icon: <Calculator className="w-6 h-6" />,
      defaultIcon: Calculator,
      route: { kind: 'zakat' },
    },
    {
      id: 'l-alarm',
      label: { ar: 'المنبه الإسلامي', fr: 'Réveil Islamique', en: 'Islamic Alarm' },
      bg: '#7C3AED',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <AlarmClock className="w-6 h-6" />,
      defaultIcon: AlarmClock,
      route: { kind: 'reminders' },
    },
    {
      id: 'l-alf',
      label: { ar: 'عمل اليوم و الليلة', fr: '1000 Sunnahs', en: '1000 Sunnahs' },
      bg: '#E0F2FE',
      fg: '#0284C7',
      icon: <SunMedium className="w-6 h-6" />,
      defaultIcon: SunMedium,
      route: { kind: 'library', sub: 'alf_sunnah' },
    },
    {
      id: 'l-charity',
      label: { ar: 'كفالة الأيتام', fr: 'Orphelins', en: 'Orphans Care' },
      bg: '#0284C7',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <HeartHandshake className="w-6 h-6" />,
      defaultIcon: HeartHandshake,
      route: { kind: 'charity' },
    },
    {
      id: 'l-daily-info',
      label: { ar: 'الفوائد و المعلومات', fr: 'Sagesse du Jour', en: 'Daily Benefits' },
      bg: '#0F172A',
      fg: '#FACC15',
      icon: <Lightbulb className="w-6 h-6" />,
      defaultIcon: Lightbulb,
      route: { kind: 'library', sub: 'daily_info' },
    },
    {
      id: 'l-wird',
      label: { ar: 'ورد المحاسبة', fr: 'Suivi Adoration', en: 'Daily Wird' },
      bg: '#65A30D',
      fg: '#FEF9C3',
      icon: <CheckIcon />,
      route: { kind: 'prayers', sub: 'worship' },
    },
    {
      id: 'l-agenda',
      label: { ar: 'التقويم الهجري', fr: 'Agenda Hégirien', en: 'Hijri Agenda' },
      bg: '#4C1D95',
      fg: '#FDE68A',
      icon: <CalendarDays className="w-6 h-6" />,
      defaultIcon: CalendarDays,
      route: { kind: 'agenda' },
    },
    {
      id: 'l-adhan',
      label: { ar: 'الأذان و 100 مؤذن', fr: 'Adhan & Muezzins', en: 'Adhan & Voices' },
      bg: '#0369A1',
      fg: '#FFFFFF',
      icon: <Radio className="w-6 h-6" />,
      defaultIcon: Radio,
      route: { kind: 'prayers', sub: 'adhan' },
    },
    {
      id: 'l-mirath',
      label: { ar: 'حاسبة الميراث', fr: 'Héritage (Mirath)', en: 'Inheritance' },
      bg: '#0EA5E9',
      fg: '#FFFFFF',
      icon: <Scale className="w-6 h-6" />,
      defaultIcon: Scale,
      route: { kind: 'mirath' },
    },
    {
      id: 'l-race',
      label: { ar: 'استباق للخيرات', fr: 'Course au Bien', en: 'Dhikr Race' },
      bg: '#BAE6FD',
      fg: '#0369A1',
      icon: <Trophy className="w-6 h-6" />,
      defaultIcon: Trophy,
      route: { kind: 'tasbeeh', sub: 'race' },
    },
    {
      id: 'l-goodwill',
      label: { ar: 'سلة الخير و تبادل الكتب', fr: 'Panier Bien & Livres', en: 'Goodwill & Books' },
      bg: '#1E3A8A',
      fg: '#6EE7B7',
      badgeDot: true,
      icon: <ShoppingBasket className="w-6 h-6" />,
      defaultIcon: ShoppingBasket,
      route: { kind: 'goodwill', program: 'book_exchange' },
    },
    {
      id: 'l-daily-figures',
      label: { ar: 'شخصية إسلامية و عربية', fr: 'Figures du Jour', en: 'Daily Personalities' },
      bg: '#0F766E',
      fg: '#FDE047',
      badgeDot: true,
      icon: <Users className="w-6 h-6" />,
      defaultIcon: Users,
      route: { kind: 'library', sub: 'daily_figures' },
    },
    {
      id: 'l-history',
      label: { ar: 'حدث في مثل هذا اليوم', fr: 'Histoire Islamique', en: 'Islamic History' },
      bg: '#FDE68A',
      fg: '#92400E',
      icon: <History className="w-6 h-6" />,
      defaultIcon: History,
      route: { kind: 'library', sub: 'history' },
    },
    {
      id: 'l-tv',
      label: { ar: 'القنوات المباشرة و يوتيوب', fr: 'TV Direct & YouTube', en: 'Live TV & YouTube' },
      bg: '#DC2626',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <Tv className="w-6 h-6" />,
      defaultIcon: Tv,
      route: { kind: 'tool', tool: 'tv_live' },
    },
    {
      id: 'l-radio',
      label: { ar: 'إذاعات الراديو المباشرة', fr: 'Radio Direct', en: 'Live Radio' },
      bg: '#EA580C',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <Radio className="w-6 h-6" />,
      defaultIcon: Radio,
      route: { kind: 'tool', tool: 'radio_live' },
    },
    {
      id: 'l-anasheed',
      label: { ar: 'الأناشيد الإسلامية', fr: 'Anachid Islamiques', en: 'Islamic Anasheed' },
      bg: '#059669',
      fg: '#FEF08A',
      badgeDot: true,
      icon: <Headphones className="w-6 h-6" />,
      defaultIcon: Headphones,
      route: { kind: 'tool', tool: 'anasheed' },
    },
    {
      id: 'l-news',
      label: { ar: 'الجرائد و الأخبار العاجلة', fr: 'Journaux & Info', en: 'News & Papers' },
      bg: '#1E40AF',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <Newspaper className="w-6 h-6" />,
      defaultIcon: Newspaper,
      route: { kind: 'tool', tool: 'news' },
    },
    {
      id: 'l-currency',
      label: { ar: 'محوّل العملات المباشر', fr: 'Devises Live', en: 'Currency Live' },
      bg: '#0D9488',
      fg: '#FEF08A',
      icon: <Coins className="w-6 h-6" />,
      defaultIcon: Coins,
      route: { kind: 'tool', tool: 'currency' },
    },
    {
      id: 'l-herbal',
      label: { ar: 'التداوي بالأعشاب', fr: 'Phytothérapie', en: 'Herbal Medicine' },
      bg: '#15803D',
      fg: '#FFFFFF',
      icon: <Leaf className="w-6 h-6" />,
      defaultIcon: Leaf,
      route: { kind: 'tool', tool: 'herbal' },
    },
    {
      id: 'l-prophetic',
      label: { ar: 'الطب النبوي و الحجامة', fr: 'Médecine Prophétique', en: 'Prophetic Medicine' },
      bg: '#991B1B',
      fg: '#FEF08A',
      icon: <Stethoscope className="w-6 h-6" />,
      defaultIcon: Stethoscope,
      route: { kind: 'tool', tool: 'prophetic_medicine' },
    },
    {
      id: 'l-hijri-conv',
      label: { ar: 'محوّل الهجري و الميلادي', fr: 'Convertisseur Hégirien', en: 'Hijri Converter' },
      bg: '#1E3A8A',
      fg: '#FDE047',
      icon: <Calendar className="w-6 h-6" />,
      defaultIcon: Calendar,
      route: { kind: 'tool', tool: 'hijri_converter' },
    },
    {
      id: 'l-jobs',
      label: { ar: 'بوابة الوظائف و العمل', fr: 'Emploi & Carrières', en: 'Jobs & Careers' },
      bg: '#065F46',
      fg: '#FDE047',
      badgeDot: true,
      icon: <Briefcase className="w-6 h-6" />,
      defaultIcon: Briefcase,
      route: { kind: 'tool', tool: 'jobs' },
    },
    {
      id: 'l-offline-maps',
      label: { ar: 'خرائط بدون نت + خرائط جوجل', fr: 'Cartes Hors-ligne', en: 'Offline Maps' },
      bg: '#0284C7',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <Compass className="w-6 h-6" />,
      defaultIcon: Compass,
      route: { kind: 'tool', tool: 'offline_maps' },
    },
    {
      id: 'l-altimeter',
      label: { ar: 'الارتفاع عن سطح البحر', fr: 'Altimètre Mer', en: 'Sea Level Altimeter' },
      bg: '#0F766E',
      fg: '#FFFFFF',
      icon: <Layers className="w-6 h-6" />,
      defaultIcon: Layers,
      route: { kind: 'tool', tool: 'altimeter' },
    },
    {
      id: 'l-sports',
      label: { ar: 'الرياضة ومشتقاتها والتحفيز', fr: 'Sport & Motivation', en: 'Sports & Motivation' },
      bg: '#15803D',
      fg: '#FDE047',
      badgeDot: true,
      icon: <Trophy className="w-6 h-6" />,
      defaultIcon: Trophy,
      route: { kind: 'tool', tool: 'sports' },
    },
    {
      id: 'l-air-sea-tracker',
      label: { ar: 'الرحلات الجوية والبحرية', fr: 'Trafic Aérien & Maritime', en: 'Air & Sea Radar' },
      bg: '#1D4ED8',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <Globe className="w-6 h-6" />,
      defaultIcon: Globe,
      route: { kind: 'tool', tool: 'air_sea_tracker' },
    },
    {
      id: 'l-thinkers',
      label: { ar: 'المفكرين العرب والعالميين', fr: 'Penseurs Arabes & Mondiaux', en: 'Arab & Global Thinkers' },
      bg: '#1E3A8A',
      fg: '#FDE047',
      badgeDot: true,
      icon: <GraduationCap className="w-6 h-6" />,
      defaultIcon: GraduationCap,
      route: { kind: 'tool', tool: 'thinkers' },
    },
    {
      id: 'l-weather-radar',
      label: { ar: 'رادار الطقس والخرائط', fr: 'Radar Météo Live', en: 'Live Weather Radar' },
      bg: '#0F172A',
      fg: '#38BDF8',
      badgeDot: true,
      icon: <CloudRain className="w-6 h-6" />,
      defaultIcon: CloudRain,
      route: { kind: 'tool', tool: 'weather_radar' },
    },
    {
      id: 'l-hajj-umrah',
      label: { ar: 'دليل الحاج والمعتمر', fr: 'Guide Hajj & Omra', en: 'Hajj & Umrah Guide' },
      bg: '#065F46',
      fg: '#FDE047',
      badgeDot: true,
      icon: <Compass className="w-6 h-6" />,
      defaultIcon: Compass,
      route: { kind: 'tool', tool: 'hajj_umrah' },
    },
    {
      id: 'l-audio-studio',
      label: { ar: 'استوديو التسجيل الصوتي', fr: 'Studio Audio & Éditeur', en: 'Audio Recorder Studio' },
      bg: '#7C3AED',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <Mic className="w-6 h-6" />,
      defaultIcon: Mic,
      route: { kind: 'tool', tool: 'audio_studio' },
    },
    {
      id: 'l-sky-map',
      label: { ar: 'خريطة السماء والنجوم', fr: 'Carte du Ciel Live', en: 'Sky Map & Planetarium' },
      bg: '#0B1120',
      fg: '#FACC15',
      badgeDot: true,
      icon: <Telescope className="w-6 h-6" />,
      defaultIcon: Telescope,
      route: { kind: 'tool', tool: 'sky_map' },
    },
    {
      id: 'l-plant-scanner',
      label: { ar: 'فاحص النباتات وصحتها', fr: 'Scanner Plantes & Santé', en: 'Plant ID & Health' },
      bg: '#047857',
      fg: '#FEF08A',
      badgeDot: true,
      icon: <Camera className="w-6 h-6" />,
      defaultIcon: Camera,
      route: { kind: 'tool', tool: 'plant_scanner' },
    },
    {
      id: 'l-podcast',
      label: { ar: 'البودكاست والبث الحي', fr: 'Podcast & Studio Live', en: 'Podcast & Broadcast' },
      bg: '#6D28D9',
      fg: '#FDE047',
      badgeDot: true,
      icon: <Podcast className="w-6 h-6" />,
      defaultIcon: Podcast,
      route: { kind: 'tool', tool: 'podcast_studio' },
    },
    {
      id: 'l-pro-encyclopedia',
      label: { ar: 'موسوعة العلوم والمعارف', fr: 'Encyclopédie Pro', en: 'Pro Encyclopedia' },
      bg: '#1E3A8A',
      fg: '#FDE047',
      badgeDot: true,
      icon: <Library className="w-6 h-6" />,
      defaultIcon: Library,
      route: { kind: 'tool', tool: 'pro_encyclopedia' },
    },
    {
      id: 'l-calligraphy',
      label: { ar: 'مرسم الخط العربي', fr: 'Studio Calligraphie', en: 'Calligraphy Studio' },
      bg: '#78350F',
      fg: '#FDE68A',
      badgeDot: true,
      icon: <Feather className="w-6 h-6" />,
      defaultIcon: Feather,
      route: { kind: 'tool', tool: 'calligraphy_studio' },
    },
    {
      id: 'l-fasting-tracker',
      label: { ar: 'متتبع الصيام والنوافل', fr: 'Suivi du Jeûne', en: 'Fasting Tracker' },
      bg: '#065F46',
      fg: '#FDE047',
      badgeDot: true,
      icon: <Moon className="w-6 h-6" />,
      defaultIcon: Moon,
      route: { kind: 'tool', tool: 'fasting_tracker' },
    },
    {
      id: 'l-study-focus',
      label: { ar: 'مؤقت التركيز والعلم', fr: 'Focus & Étude', en: 'Study Focus' },
      bg: '#1E40AF',
      fg: '#FEF08A',
      badgeDot: true,
      icon: <Clock className="w-6 h-6" />,
      defaultIcon: Clock,
      route: { kind: 'tool', tool: 'study_focus' },
    },
    {
      id: 'l-dream-interpretation',
      label: { ar: 'تفسير الأحلام (كل المفسرين)', fr: 'Rêves (Tous Savants)', en: 'Dream Interpretation' },
      bg: '#312E81',
      fg: '#FDE047',
      badgeDot: true,
      icon: <Moon className="w-6 h-6" />,
      defaultIcon: Moon,
      route: { kind: 'tool', tool: 'dream_interpretation' },
    },
    {
      id: 'l-arabic-dictionary',
      label: { ar: 'المعجم العربي والبلاغة', fr: 'Dictionnaire Arabe', en: 'Arabic Dictionary' },
      bg: '#B45309',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <BookOpen className="w-6 h-6" />,
      defaultIcon: BookOpen,
      route: { kind: 'tool', tool: 'arabic_dictionary' },
    },
    {
      id: 'l-habit-builder',
      label: { ar: 'متتبع العادات والإنجاز', fr: 'Habitudes & Progrès', en: 'Habit Builder' },
      bg: '#047857',
      fg: '#FDE047',
      badgeDot: true,
      icon: <Clock className="w-6 h-6" />,
      defaultIcon: Clock,
      route: { kind: 'tool', tool: 'habit_builder' },
    },
    {
      id: 'l-unit-converter',
      label: { ar: 'محوّل الوحدات والمقاييس', fr: 'Convertisseur Unités', en: 'Unit Converter' },
      bg: '#0369A1',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <Scale className="w-6 h-6" />,
      defaultIcon: Scale,
      route: { kind: 'tool', tool: 'science_unit_converter' },
    },
    {
      id: 'l-sci-calc',
      label: { ar: 'الآلة الحاسبة المتطورة', fr: 'Calculatrice Scientifique', en: 'Scientific Calculator' },
      bg: '#065F46',
      fg: '#FDE68A',
      badgeDot: true,
      icon: <Calculator className="w-6 h-6" />,
      defaultIcon: Calculator,
      route: { kind: 'tool', tool: 'scientific_calculator' },
    },
    {
      id: 'l-smart-utils',
      label: { ar: 'حقيبة الأدوات الذكية', fr: 'Outils Intelligents', en: 'Smart Utilities' },
      bg: '#0F766E',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <Globe className="w-6 h-6" />,
      defaultIcon: Globe,
      route: { kind: 'tool', tool: 'smart_utilities' },
    },
    {
      id: 'l-earthquakes',
      label: { ar: 'راصد الزلازل المباشر', fr: 'Séismes en Direct', en: 'Live Earthquakes' },
      bg: '#DC2626',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <Globe className="w-6 h-6" />,
      defaultIcon: Globe,
      route: { kind: 'tool', tool: 'earthquakes' },
    },
    {
      id: 'l-video-compressor',
      label: { ar: 'ضاغط الفيديو والصوت', fr: 'Compresseur Vidéo', en: 'Video Compressor' },
      bg: '#EA580C',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <Film className="w-6 h-6" />,
      defaultIcon: Film,
      route: { kind: 'tool', tool: 'video_compressor' },
    },
    {
      id: 'l-arabic-poetry',
      label: { ar: 'الموسوعة الشعرية والأدباء العرب', fr: 'Poésie & Écrivains Arabes', en: 'Arabic Poetry & Writers' },
      bg: '#78350F',
      fg: '#FDE68A',
      badgeDot: true,
      icon: <Feather className="w-6 h-6" />,
      defaultIcon: Feather,
      route: { kind: 'tool', tool: 'arabic_poetry' },
    },
    {
      id: 'l-be-a-poet',
      label: { ar: 'كن شاعراً (أوزن والقافية)', fr: 'Soyez Poète (Prosodie)', en: 'Be a Poet Studio' },
      bg: '#92400E',
      fg: '#FEF08A',
      badgeDot: true,
      icon: <Feather className="w-6 h-6" />,
      defaultIcon: Feather,
      route: { kind: 'tool', tool: 'be_a_poet' },
    },
    {
      id: 'l-religious-series',
      label: { ar: 'المسلسلات الدينية', fr: 'Séries Religieuses', en: 'Religious Series' },
      bg: '#7C2D12',
      fg: '#FDE68A',
      badgeDot: true,
      icon: <Tv className="w-6 h-6" />,
      defaultIcon: Tv,
      route: { kind: 'tool', tool: 'religious_series' },
    },
    {
      id: 'l-documentaries',
      label: { ar: 'الأفلام الوثائقية', fr: 'Documentaires', en: 'Documentaries' },
      bg: '#1E3A8A',
      fg: '#FDE047',
      badgeDot: true,
      icon: <Film className="w-6 h-6" />,
      defaultIcon: Film,
      route: { kind: 'tool', tool: 'documentaries' },
    },
    {
      id: 'l-language-academy',
      label: { ar: 'أكاديمية اللغات', fr: 'Académie Langues', en: 'Language Academy' },
      bg: '#1D4ED8',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <GraduationCap className="w-6 h-6" />,
      defaultIcon: GraduationCap,
      route: { kind: 'tool', tool: 'language_academy' },
    },
    {
      id: 'l-algeria-education',
      label: { ar: 'التعليم الجزائري BEM/BAC', fr: 'Éducation Algérie', en: 'Algeria Education' },
      bg: '#059669',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <GraduationCap className="w-6 h-6" />,
      defaultIcon: GraduationCap,
      route: { kind: 'tool', tool: 'algeria_education' },
    },
    {
      id: 'l-office-suite',
      label: { ar: 'مكتب Word و Excel', fr: 'Word & Excel', en: 'Word & Excel Office' },
      bg: '#1E3A8A',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <FileSpreadsheet className="w-6 h-6" />,
      defaultIcon: FileSpreadsheet,
      route: { kind: 'tool', tool: 'office_suite' },
    },
    {
      id: 'l-video-reader',
      label: { ar: 'قارئ الفيديو الذكي', fr: 'Lecteur Vidéo Pro', en: 'Smart Video Reader' },
      bg: '#4F46E5',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <Video className="w-6 h-6" />,
      defaultIcon: Video,
      route: { kind: 'tool', tool: 'video_reader' },
    },
    {
      id: 'l-file-converters',
      label: { ar: 'محول الوثائق والصور والصوت', fr: 'Convertisseur Universel', en: 'File Converters Suite' },
      bg: '#0F766E',
      fg: '#FDE047',
      badgeDot: true,
      icon: <Wand2 className="w-6 h-6" />,
      defaultIcon: Wand2,
      route: { kind: 'tool', tool: 'file_converters' },
    },
    {
      id: 'l-khatma-planner',
      label: { ar: 'مخطط الختمة الأسبوعية', fr: 'Planificateur Khatma', en: 'Quran Khatma Planner' },
      bg: '#047857',
      fg: '#FDE047',
      badgeDot: true,
      icon: <BookCheck className="w-6 h-6" />,
      defaultIcon: BookCheck,
      route: { kind: 'tool', tool: 'khatma_planner' },
    },
    {
      id: 'l-fiqh-encyclopedia',
      label: { ar: 'موسوعة الفقه الميسر', fr: 'Fiqh Simplifié', en: 'Fiqh Encyclopedia' },
      bg: '#B45309',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <Gavel className="w-6 h-6" />,
      defaultIcon: Gavel,
      route: { kind: 'tool', tool: 'fiqh_encyclopedia' },
    },
    {
      id: 'l-first-aid-guide',
      label: { ar: 'دليل الإسعافات الأولية', fr: 'Premiers Secours', en: 'First Aid Guide' },
      bg: '#DC2626',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <ShieldPlus className="w-6 h-6" />,
      defaultIcon: ShieldPlus,
      route: { kind: 'tool', tool: 'first_aid_guide' },
    },
    {
      id: 'l-ramadan',
      label: { ar: 'ركن الشهر الفضيل رمضان', fr: 'Espace Ramadan', en: 'Ramadan Corner' },
      bg: '#064E3B',
      fg: '#FDE047',
      badgeDot: true,
      icon: <Moon className="w-6 h-6" />,
      defaultIcon: Moon,
      route: { kind: 'tool', tool: 'ramadan' },
    },
    {
      id: 'l-algeria-salary',
      label: { ar: 'حاسبة الأجور الجزائرية', fr: 'Salaire Fonction Publique', en: 'Algeria Salary Calc' },
      bg: '#0F766E',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <Calculator className="w-6 h-6" />,
      defaultIcon: Calculator,
      route: { kind: 'tool', tool: 'algeria_salary' },
    },
  ];

  // Library reading & devotional catalog (strictly Library-separated)
  const group2: LauncherItem[] = [
    {
      id: 'l-mushaf',
      label: { ar: 'المصحف المزخرف', fr: 'Moushaf Orné', en: 'Ornate Mushaf' },
      bg: '#65A30D',
      fg: '#FEF08A',
      badgeDot: true,
      icon: <BookText className="w-6 h-6" />,
      defaultIcon: BookText,
      route: { kind: 'quran' },
    },
    {
      id: 'l-quran-reciters',
      label: { ar: '٤٠٠ قارئ عالمي (أ–ي)', fr: '400 Récitateurs Coran', en: '400 Quran Reciters' },
      bg: '#047857',
      fg: '#FDE047',
      badgeDot: true,
      icon: <Headphones className="w-6 h-6" />,
      defaultIcon: Headphones,
      route: { kind: 'tool', tool: 'quran_reciters' },
    },
    {
      id: 'l-hifz',
      label: { ar: 'حفظ القرآن الكريم', fr: 'Mémorisation Coran', en: 'Quran Hifz' },
      bg: '#4338CA',
      fg: '#FDE047',
      badgeDot: true,
      icon: <GraduationCap className="w-6 h-6" />,
      defaultIcon: GraduationCap,
      route: { kind: 'goodwill', program: 'quran_hifz' },
    },
    {
      id: 'l-adhkar',
      label: { ar: 'الأذكار اليومية', fr: 'Adhkar du Jour', en: 'Daily Adhkar' },
      bg: '#1D4ED8',
      fg: '#FDE68A',
      icon: <BookOpen className="w-6 h-6" />,
      defaultIcon: BookOpen,
      route: { kind: 'adhkar', category: 'all' },
    },
    {
      id: 'l-mixed-adhkar',
      label: { ar: 'الأذكار المختلطة', fr: 'Adhkar Mixtes', en: 'Mixed Adhkar' },
      bg: '#0891B2',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <Layers className="w-6 h-6" />,
      defaultIcon: Layers,
      route: { kind: 'adhkar', category: 'mixed' },
    },
    {
      id: 'l-tasbeeh',
      label: { ar: 'السبحة الإلكترونية', fr: 'Tasbih', en: 'Tasbeeh' },
      bg: '#0F172A',
      fg: '#FACC15',
      icon: <CircleDot className="w-6 h-6" />,
      defaultIcon: CircleDot,
      route: { kind: 'tasbeeh', sub: 'misbaha' },
    },
    {
      id: 'l-mutun',
      label: { ar: 'حفظ الأحاديث و المتون', fr: 'Hadiths & Moutoun', en: 'Hadith & Mutun' },
      bg: '#701A75',
      fg: '#FDE047',
      badgeDot: true,
      icon: <Award className="w-6 h-6" />,
      defaultIcon: Award,
      route: { kind: 'goodwill', program: 'hadith_mutun' },
    },
    {
      id: 'l-duas',
      label: { ar: 'الدعاء المستجاب', fr: 'Invocations', en: 'Duas' },
      bg: '#0284C7',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <ScrollText className="w-6 h-6" />,
      defaultIcon: ScrollText,
      route: { kind: 'duas' },
    },
    {
      id: 'l-siyar-circle',
      label: { ar: 'تدارس السير و التراجم', fr: 'Cercles Sîrah', en: 'Siyar Circles' },
      bg: '#F59E0B',
      fg: '#1E293B',
      badgeDot: true,
      icon: <Users className="w-6 h-6" />,
      defaultIcon: Users,
      route: { kind: 'goodwill', program: 'siyar_study' },
    },
    {
      id: 'l-books',
      label: { ar: 'المكتبة (10,000+ كتاب)', fr: 'Bibliothèque (10,000+)', en: '10,000+ Books' },
      bg: '#7C2D12',
      fg: '#FDE68A',
      icon: <Library className="w-6 h-6" />,
      defaultIcon: Library,
      route: { kind: 'library', sub: 'books' },
    },
    {
      id: 'l-fatwas',
      label: { ar: 'الفتاوى', fr: 'Fatawa', en: 'Fatwas' },
      bg: '#14532D',
      fg: '#FDE68A',
      icon: <Scale className="w-6 h-6" />,
      defaultIcon: Scale,
      route: { kind: 'library', sub: 'fatwas' },
    },
    {
      id: 'l-booklets',
      label: { ar: 'المشايخ والعلماء والشعراوي', fr: 'Savants, Livrets & Shaarawi', en: 'Scholars, Booklets & Shaarawi' },
      bg: '#65A30D',
      fg: '#FFFFFF',
      icon: <BookMarked className="w-6 h-6" />,
      defaultIcon: BookMarked,
      route: { kind: 'library', sub: 'booklets' },
    },
    {
      id: 'l-stories',
      label: { ar: 'القصص الإسلامية', fr: 'Histoires', en: 'Stories' },
      bg: '#0F172A',
      fg: '#38BDF8',
      icon: <BookCopy className="w-6 h-6" />,
      defaultIcon: BookCopy,
      route: { kind: 'library', sub: 'stories' },
    },
    {
      id: 'l-sahabah',
      label: { ar: 'رجال حول الرسول ﷺ', fr: 'Compagnons ﷺ', en: 'Sahabah ﷺ' },
      bg: '#0F766E',
      fg: '#FFFFFF',
      icon: <UserCheck className="w-6 h-6" />,
      defaultIcon: UserCheck,
      route: { kind: 'library', sub: 'sahabah' },
    },
  ];

  // Independent Corners + Standalone Community/Utility Apps (NOT inside Library!)
  const group3: LauncherItem[] = [
    {
      id: 'l-brothers',
      label: { ar: 'ركن الإخوة و الصحة', fr: 'Espace Frères & Santé', en: 'Brothers & Health' },
      bg: '#DBEAFE',
      fg: '#1E40AF',
      icon: <ShieldCheck className="w-6 h-6" />,
      defaultIcon: ShieldCheck,
      route: { kind: 'corner', corner: 'brothers' },
    },
    {
      id: 'l-sisters',
      label: { ar: 'ركن الأخوات و العناية', fr: 'Espace Sœurs & Soin', en: 'Sisters & Care' },
      bg: '#0284C7',
      fg: '#FFFFFF',
      icon: <HeartHandshake className="w-6 h-6" />,
      defaultIcon: HeartHandshake,
      route: { kind: 'corner', corner: 'sisters' },
    },
    {
      id: 'l-kids',
      label: { ar: 'ركن الأطفال', fr: 'Coin Enfants', en: 'Kids Corner' },
      bg: '#10B981',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <Baby className="w-6 h-6" />,
      defaultIcon: Baby,
      route: { kind: 'corner', corner: 'kids' },
    },
    {
      id: 'l-tahara',
      label: { ar: 'ركن الطهارة و الوضوء', fr: 'Tahara & Wudu', en: 'Tahara Corner' },
      bg: '#E0F2FE',
      fg: '#0369A1',
      icon: <Droplets className="w-6 h-6" />,
      defaultIcon: Droplets,
      route: { kind: 'corner', corner: 'tahara' },
    },
    {
      id: 'l-arkan',
      label: {
        ar: 'ركن أركان الإسلام والإيمان والعبادات وشروط الصلاة',
        fr: 'Piliers Islam, Foi & Prière',
        en: 'Pillars of Islam, Iman & Prayer',
      },
      bg: '#047857',
      fg: '#FDE68A',
      badgeDot: true,
      icon: <Layers className="w-6 h-6" />,
      defaultIcon: Layers,
      route: { kind: 'corner', corner: 'arkan' },
    },
    {
      id: 'l-names-ruqyah',
      label: { ar: 'الأسماء الحسنى و الرقية', fr: 'Noms & Roqya', en: 'Names & Ruqyah' },
      bg: '#1E293B',
      fg: '#38BDF8',
      badgeDot: true,
      icon: <Shield className="w-6 h-6" />,
      defaultIcon: Shield,
      route: { kind: 'corner', corner: 'names_ruqyah' },
    },
    {
      id: 'l-tawhid',
      label: { ar: 'ركن التوحيد', fr: 'Coin du Tawhid', en: 'Tawhid Corner' },
      bg: '#064E3B',
      fg: '#FDE047',
      badgeDot: true,
      icon: <Compass className="w-6 h-6" />,
      defaultIcon: Compass,
      route: { kind: 'corner', corner: 'tawhid' },
    },
    {
      id: 'l-why-worship',
      label: { ar: 'لماذا نعبد الله', fr: 'Pourquoi Adorer Allah', en: 'Why We Worship' },
      bg: '#1E3A8A',
      fg: '#FDE68A',
      badgeDot: true,
      icon: <BookOpen className="w-6 h-6" />,
      defaultIcon: BookOpen,
      route: { kind: 'corner', corner: 'why_worship' },
    },
    {
      id: 'l-upbringing',
      label: { ar: 'ركن التربية الإسلامية', fr: 'Éducation Islamique', en: 'Upbringing Corner' },
      bg: '#047857',
      fg: '#FFFFFF',
      icon: <GraduationCap className="w-6 h-6" />,
      defaultIcon: GraduationCap,
      route: { kind: 'corner', corner: 'upbringing' },
    },
    {
      id: 'l-volunteer',
      label: { ar: 'التطوع في سلة الخير', fr: 'Bénévolat Khayr', en: 'Volunteer Khayr' },
      bg: '#F59E0B',
      fg: '#FFFFFF',
      icon: <Users className="w-6 h-6" />,
      defaultIcon: Users,
      route: { kind: 'goodwill', program: 'volunteer_khayr' },
    },
    {
      id: 'l-competitions',
      label: { ar: 'المسابقات الدورية و الشهرية', fr: 'Concours Mensuels', en: 'Monthly Contests' },
      bg: '#B45309',
      fg: '#FEF08A',
      badgeDot: true,
      icon: <Trophy className="w-6 h-6" />,
      defaultIcon: Trophy,
      route: { kind: 'tool', tool: 'competitions' },
    },
    {
      id: 'l-games',
      label: { ar: 'ألعاب 3D و الشطرنج', fr: 'Jeux 3D & Échecs', en: '3D Games & Chess' },
      bg: '#1D4ED8',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <Gamepad2 className="w-6 h-6" />,
      defaultIcon: Gamepad2,
      route: { kind: 'tool', tool: 'games' },
    },
    {
      id: 'l-live-room',
      label: { ar: 'برنامج التجمع و المقاعد', fr: 'Salon Vocal & Rencontre', en: 'Gathering Live Room' },
      bg: '#7C3AED',
      fg: '#FEF08A',
      badgeDot: true,
      icon: <Mic className="w-6 h-6" />,
      defaultIcon: Mic,
      route: { kind: 'tool', tool: 'live_room' },
    },
    {
      id: 'l-notes',
      label: { ar: 'المفكرة و الملاحظات', fr: 'Bloc-Notes', en: 'My Notes' },
      bg: '#0D9488',
      fg: '#FFFFFF',
      icon: <NotebookPen className="w-6 h-6" />,
      defaultIcon: NotebookPen,
      route: { kind: 'tool', tool: 'notes' },
    },
    {
      id: 'l-public-services',
      label: { ar: 'خدمة الناس والمجتمع', fr: 'Services Utiles', en: 'Public Services' },
      bg: '#047857',
      fg: '#FEF08A',
      badgeDot: true,
      icon: <HeartHandshake className="w-6 h-6" />,
      defaultIcon: HeartHandshake,
      route: { kind: 'tool', tool: 'public_services' },
    },
    {
      id: 'l-editor-corner',
      label: { ar: 'ركن المحرر والنشر', fr: 'Espace Rédacteur', en: 'Editor Corner' },
      bg: '#6D28D9',
      fg: '#FFFFFF',
      badgeDot: true,
      icon: <Feather className="w-6 h-6" />,
      defaultIcon: Feather,
      route: { kind: 'tool', tool: 'editor_corner' },
    },
    ...(includeDeveloperPortal
      ? [
          {
            id: 'l-developer',
            label: { ar: 'فضاء المطور و المشتركين', fr: 'Espace Développeur', en: 'Developer Platform' },
            bg: '#0F172A',
            fg: '#38BDF8',
            icon: <Shield className="w-6 h-6" />,
            defaultIcon: Shield,
            route: { kind: 'tool' as const, tool: 'developer_space' as const },
          },
        ]
      : []),
  ];

  return { group1, group2, group3 };
}

function mapCustomTargetToRoute(action: string): PortalRoute {
  switch (action) {
    case 'home':
      return { kind: 'home' };
    case 'adhkar':
      return { kind: 'adhkar', category: 'all' };
    case 'quran':
      return { kind: 'quran' };
    case 'prayers':
      return { kind: 'prayers', sub: 'times' };
    case 'tasbeeh':
      return { kind: 'tasbeeh', sub: 'misbaha' };
    case 'library':
      return { kind: 'library', sub: 'books' };
    case 'duas':
      return { kind: 'duas' };
    case 'agenda':
      return { kind: 'agenda' };
    case 'brothers':
    case 'sisters':
    case 'kids':
      return { kind: 'corner', corner: action };
    default:
      return { kind: 'tool', tool: action as StandaloneToolId };
  }
}

const LAUNCHER_ORDER_KEY = 'maalem_launcher_order_v1';
type LauncherGroupKey = 'group1' | 'group2' | 'group3';

function loadLauncherOrder(): Record<LauncherGroupKey, string[]> {
  try {
    const raw = localStorage.getItem(LAUNCHER_ORDER_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Record<LauncherGroupKey, string[]>>;
      return {
        group1: Array.isArray(p.group1) ? p.group1 : [],
        group2: Array.isArray(p.group2) ? p.group2 : [],
        group3: Array.isArray(p.group3) ? p.group3 : [],
      };
    }
  } catch {
    // ignore storage errors
  }
  return { group1: [], group2: [], group3: [] };
}

export const AppLauncherModal: React.FC<AppLauncherModalProps> = ({
  isOpen,
  onClose,
  language,
  memberName,
  accessRole = 'subscriber',
  iconStyle = 'circle',
  customSectionIcons,
  customSectionIconStyles,
  customIconColors,
  disabledSectionIds = [],
  onNavigate,
}) => {
  const canManageGlobalVisibility = hasDeveloperPortalAccess(accessRole) || accessRole === 'super_admin';
  const [sectionLayout, setSectionLayout] = useState<SectionLayoutConfig>(loadSectionLayout);
  const [editMenuMode, setEditMenuMode] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemAction, setNewItemAction] = useState<BottomNavActionId>('quran');
  const [launcherOrder, setLauncherOrder] = useState<Record<LauncherGroupKey, string[]>>(loadLauncherOrder);

  useEffect(() => {
    const refresh = () => setSectionLayout(loadSectionLayout());
    window.addEventListener(SECTION_CUSTOMIZER_SYNC_EVENT, refresh);
    return () => window.removeEventListener(SECTION_CUSTOMIZER_SYNC_EVENT, refresh);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isRtl = language === 'ar';
  const { group1, group2, group3 } = getLauncherGroups(true);
  const hiddenSet = new Set(sectionLayout.hiddenIds);
  const devDisabledSet = new Set(disabledSectionIds);

  const toggleItemVisibility = (id: string) => {
    if (!canManageGlobalVisibility) return;
    const nextHidden = hiddenSet.has(id)
      ? sectionLayout.hiddenIds.filter((x) => x !== id)
      : [...sectionLayout.hiddenIds, id];
    const nextCfg = { ...sectionLayout, hiddenIds: nextHidden };
    setSectionLayout(nextCfg);
    saveSectionLayout(nextCfg);
  };

  const reorderLauncherItem = (groupKey: LauncherGroupKey, items: LauncherItem[], id: string, delta: -1 | 1) => {
    const allIds = items.map((x) => x.id);
    const saved = launcherOrder[groupKey].filter((x) => allIds.includes(x));
    const currentOrder = [...saved, ...allIds.filter((x) => !saved.includes(x))];
    const idx = currentOrder.indexOf(id);
    const target = idx + delta;
    if (idx < 0 || target < 0 || target >= currentOrder.length) return;
    [currentOrder[idx], currentOrder[target]] = [currentOrder[target], currentOrder[idx]];
    const nextOrder = { ...launcherOrder, [groupKey]: currentOrder };
    setLauncherOrder(nextOrder);
    try {
      localStorage.setItem(LAUNCHER_ORDER_KEY, JSON.stringify(nextOrder));
    } catch {
      // ignore storage errors
    }
  };

  const sortLauncherItems = (groupKey: LauncherGroupKey, items: LauncherItem[]) => {
    const saved = launcherOrder[groupKey];
    if (!saved || saved.length === 0) return items;
    const map = new Map(saved.map((id, i) => [id, i]));
    return items.slice().sort((a, b) => {
      const ia = map.get(a.id);
      const ib = map.get(b.id);
      if (ia !== undefined && ib !== undefined) return ia - ib;
      if (ia !== undefined) return -1;
      if (ib !== undefined) return 1;
      return 0;
    });
  };

  const handleAddCustomMenuItem = () => {
    const title = newItemTitle.trim();
    if (!title) return;
    const catalogMatch = BOTTOM_NAV_ADDABLE_CATALOG.find((c) => c.action === newItemAction);
    const nextCustom = {
      id: `custom-${Date.now()}`,
      titleAr: title,
      titleEn: title,
      group: 'tool' as const,
      iconId: catalogMatch?.iconId || 'compass',
      targetRouteAction: newItemAction,
    };
    const nextCfg: SectionLayoutConfig = {
      ...sectionLayout,
      customSections: [...sectionLayout.customSections, nextCustom],
    };
    setSectionLayout(nextCfg);
    saveSectionLayout(nextCfg);
    setNewItemTitle('');
  };

  const handleRemoveCustomMenuItem = (id: string) => {
    const nextCfg: SectionLayoutConfig = {
      ...sectionLayout,
      customSections: sectionLayout.customSections.filter((cs) => cs.id !== id),
      hiddenIds: sectionLayout.hiddenIds.filter((x) => x !== id),
    };
    setSectionLayout(nextCfg);
    saveSectionLayout(nextCfg);
  };

  const isRouteDisabled = (route: PortalRoute): boolean => {
    if (route.kind === 'tool') return devDisabledSet.has(route.tool);
    if (route.kind === 'corner') return devDisabledSet.has(route.corner);
    if (route.kind === 'library') return devDisabledSet.has(route.sub) || devDisabledSet.has('library');
    return devDisabledSet.has(route.kind);
  };

  const customItems: LauncherItem[] = sectionLayout.customSections
    .filter((cs) => (editMenuMode && canManageGlobalVisibility) || !hiddenSet.has(cs.id))
    .map((cs) => {
      const IconComp = getCustomIconComponent(cs.iconId, Compass);
      return {
        id: cs.id,
        label: { ar: cs.titleAr, fr: cs.titleEn || cs.titleAr, en: cs.titleEn || cs.titleAr },
        bg: cs.group === 'corner' ? '#047857' : cs.group === 'library' ? '#7C2D12' : '#0284C7',
        fg: '#FFFFFF',
        icon: <IconComp className="w-6 h-6" />,
        defaultIcon: IconComp,
        route: mapCustomTargetToRoute(cs.targetRouteAction),
      };
    });

  const filterVisible = (groupKey: LauncherGroupKey, items: LauncherItem[]) => {
    const ordered = sortLauncherItems(groupKey, items);
    return editMenuMode && canManageGlobalVisibility
      ? ordered
      : ordered.filter((it) => !hiddenSet.has(it.id) && !isRouteDisabled(it.route));
  };

  const handleSelect = (route: PortalRoute) => {
    onClose();
    onNavigate(route);
  };

  const renderGridCard = (groupKey: LauncherGroupKey, items: LauncherItem[], heading?: string) => (
    <div
      className="rounded-3xl p-4 sm:p-5 space-y-3"
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {heading && (
        <div className="text-xs font-bold px-1" style={{ color: 'var(--accent-primary)' }}>
          {heading}
        </div>
      )}
      <div className="grid grid-cols-4 gap-x-2 gap-y-4">
        {items.map((item, idx) => {
          const effectiveShape = customSectionIconStyles?.[item.id] ?? iconStyle;
          const resolvedColors = resolveSectionIconColors(item.id, item.bg, item.fg, customIconColors);
          const iconVisual = getAppIconPresentation(effectiveShape, resolvedColors.bg, resolvedColors.fg);
          const isHiddenItem = hiddenSet.has(item.id);
          const isCustom = item.id.startsWith('custom-');
          return (
            <div key={item.id} className={`relative flex flex-col items-center gap-1.5 text-center ${isHiddenItem ? 'opacity-45' : ''}`}>
              <button
                type="button"
                onClick={() =>
                  editMenuMode && canManageGlobalVisibility
                    ? toggleItemVisibility(item.id)
                    : !editMenuMode && handleSelect(item.route)
                }
                className="flex flex-col items-center gap-1.5 text-center group transition-transform active:scale-95 w-full"
              >
                <span
                  className={`relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center transition-transform group-hover:scale-105 ${iconVisual.className}`}
                  style={iconVisual.style}
                >
                  {renderLauncherItemIcon(item, customSectionIcons, 'w-6 h-6')}
                  {editMenuMode && canManageGlobalVisibility && (
                    <span
                      className={`absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-white shadow-sm ${
                        isHiddenItem ? 'bg-rose-600' : 'bg-emerald-600'
                      }`}
                    >
                      {isHiddenItem ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </span>
                  )}
                </span>
                <span
                  className="text-[11px] sm:text-xs font-bold leading-tight line-clamp-2 px-0.5"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {item.label[language]}
                </span>
              </button>
              {editMenuMode && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => reorderLauncherItem(groupKey, items, item.id, -1)}
                    title={language === 'ar' ? 'تقديم' : 'Move backward'}
                    className="w-6 h-6 rounded-md bg-black/10 dark:bg-white/10 text-[10px] font-black flex items-center justify-center disabled:opacity-30 cursor-pointer"
                  >
                    →
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => reorderLauncherItem(groupKey, items, item.id, 1)}
                    title={language === 'ar' ? 'تأخير' : 'Move forward'}
                    className="w-6 h-6 rounded-md bg-black/10 dark:bg-white/10 text-[10px] font-black flex items-center justify-center disabled:opacity-30 cursor-pointer"
                  >
                    ←
                  </button>
                  {isCustom && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomMenuItem(item.id)}
                      className="text-[10px] font-bold text-rose-600 hover:underline px-1 cursor-pointer"
                    >
                      ×
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={language === 'ar' ? 'قائمة الأقسام الشاملة' : 'All App Sections'}
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain sm:overflow-hidden flex items-start sm:items-center justify-center p-0 sm:p-4"
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={onClose} />

      <div
        className="relative z-10 w-full sm:max-w-lg min-h-full sm:min-h-0 sm:max-h-[92vh] sm:overflow-y-auto sm:overscroll-contain sm:rounded-3xl flex flex-col"
        style={{ backgroundColor: 'var(--bg-canvas)' }}
      >
        {/* Teal-Cyan Header */}
        <div
          className="sticky top-0 z-20 px-4 sm:px-5 pt-4 pb-5 rounded-b-3xl flex items-center justify-between gap-3 text-white shadow-md"
          style={{
            background: 'linear-gradient(135deg, #009BC7 0%, #0EA5E9 100%)',
          }}
        >
          <button
            type="button"
            onClick={() => handleSelect({ kind: 'auth' })}
            className="flex items-center gap-3 text-start min-h-[44px]"
          >
            <span className="w-12 h-12 rounded-full bg-white/95 border-2 border-white/60 flex items-center justify-center text-[#0284C7] shadow-xs shrink-0">
              <UserCheck className="w-6 h-6" />
            </span>
            <div>
              <div className="text-base sm:text-lg font-bold leading-tight">
                {memberName
                  ? memberName
                  : language === 'ar'
                    ? 'تسجيل الدخول'
                    : language === 'fr'
                      ? 'Se connecter'
                      : 'Sign In'}
              </div>
              <div className="text-[11px] text-white/85">
                {language === 'ar'
                  ? 'المزامنة السحابية و حفظ الأوراد'
                  : language === 'fr'
                    ? 'Compte membre & sauvegarde'
                    : 'Member Cloud Sync'}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setEditMenuMode((p) => !p)}
              aria-label={language === 'ar' ? 'تخصيص القائمة الرئيسية' : 'Customize Menu'}
              className={`px-2.5 h-11 rounded-2xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-transform active:scale-95 ${
                editMenuMode ? 'bg-emerald-400 text-emerald-950' : 'bg-white/20 text-white'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">{language === 'ar' ? (editMenuMode ? 'تم' : 'تخصيص') : 'Edit'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelect({ kind: 'reminders' })}
              aria-label={language === 'ar' ? 'التنبيهات' : 'Reminders'}
              className="w-11 h-11 rounded-2xl bg-amber-300/95 text-amber-950 flex items-center justify-center shadow-xs transition-transform active:scale-95"
            >
              <Mail className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={language === 'ar' ? 'إغلاق القائمة' : 'Close menu'}
              className="w-11 h-11 rounded-2xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
            >
              {isRtl ? <ChevronLeft className="w-6 h-6" /> : <ChevronRight className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Categorized Circular Grid Cards */}
        <div className="p-4 space-y-4">
          {editMenuMode && (
            <div
              className="rounded-3xl p-4 space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--accent-primary)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                {language === 'ar'
                  ? canManageGlobalVisibility
                    ? 'ترتيب وإخفاء وإضافة عناصر القائمة (صلاحية الإدارة: اضغط على الأيقونة لإخفائها/إظهارها)'
                    : 'إعادة ترتيب القائمة الرئيسية أو إضافة اختصاراتك الشخصية (الحذف والإخفاء للمطور والمشرف العام فقط)'
                  : canManageGlobalVisibility
                    ? 'Reorder, add, or hide menu items (tap icon to hide/show)'
                    : 'Reorder main sections or add personal shortcuts (hiding built-in items is admin-only)'}
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={newItemTitle}
                  onChange={(e) => setNewItemTitle(e.target.value)}
                  placeholder={language === 'ar' ? 'اسم العنصر الجديد...' : 'New item title...'}
                  className="flex-1 rounded-xl px-3 py-2 text-xs font-bold border"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
                <select
                  value={newItemAction}
                  onChange={(e) => setNewItemAction(e.target.value as BottomNavActionId)}
                  className="rounded-xl px-2.5 py-2 text-xs font-bold border"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {BOTTOM_NAV_ADDABLE_CATALOG.map((cat) => (
                    <option key={cat.action} value={cat.action}>
                      {cat.label[language]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddCustomMenuItem}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white flex items-center justify-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  <span>{language === 'ar' ? 'إضافة' : 'Add'}</span>
                </button>
              </div>
            </div>
          )}

          {renderGridCard(
            'group1',
            filterVisible('group1', group1),
            language === 'ar'
              ? 'الخدمات و الأدوات المباشرة'
              : language === 'fr'
                ? 'Services & Applications Live'
                : 'Services & Live Apps'
          )}
          {renderGridCard(
            'group2',
            filterVisible('group2', group2),
            language === 'ar'
              ? 'المكتبة و القرآن و الأذكار'
              : language === 'fr'
                ? 'Bibliothèque, Coran & Adhkar'
                : 'Library, Quran & Adhkar'
          )}
          {renderGridCard(
            'group3',
            [...filterVisible('group3', group3), ...customItems],
            language === 'ar'
              ? 'الأركان المستقلة و المجتمع'
              : language === 'fr'
                ? 'Espaces Indépendants & Communauté'
                : 'Independent Corners & Community'
          )}

          {/* Dignified Islamic Crest Card at Bottom */}
          <button
            type="button"
            onClick={() => handleSelect({ kind: 'home' })}
            className="w-full rounded-3xl py-5 px-4 flex flex-col items-center justify-center gap-2 text-center"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <span
              className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm"
              style={{ backgroundColor: '#0F172A', color: '#FACC15' }}
            >
              <MosqueBrandCrest className="w-8 h-8" />
            </span>
            <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              {language === 'ar'
                ? 'أذكار المسلم · المسار الإيماني المتكامل'
                : language === 'fr'
                  ? 'Adhkar Al-Muslim · Compagnon Quotidien'
                  : 'Adhkar Al-Muslim · Daily Companion'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

function CheckIcon() {
  return (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}
