import React from 'react';
import {
  Activity,
  AlarmClock,
  Ambulance,
  Apple,
  AudioLines,
  Award,
  Baby,
  BadgeDollarSign,
  Bell,
  BellRing,
  BookCheck,
  BookCopy,
  BookMarked,
  BookOpen,
  BookOpenCheck,
  BookText,
  Bookmark,
  Briefcase,
  Calculator,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Clapperboard,
  ClipboardCheck,
  Clock,
  CloudRain,
  Coins,
  Compass,
  Crown,
  Disc,
  Droplets,
  Feather,
  FileAudio,
  FileText,
  Film,
  Flame,
  Flower2,
  Footprints,
  Gamepad2,
  Gavel,
  Gem,
  Gift,
  Globe,
  GraduationCap,
  HandHeart,
  Headphones,
  Heart,
  HeartHandshake,
  HeartPulse,
  History,
  Home,
  Image,
  Lamp,
  Landmark,
  Layers,
  Leaf,
  Library,
  Lightbulb,
  ListChecks,
  MapPin,
  Mic,
  Moon,
  Music,
  Newspaper,
  NotebookPen,
  Palette,
  Pill,
  Plane,
  Radio,
  Scale,
  ScrollText,
  Shield,
  ShieldCheck,
  ShieldPlus,
  ShoppingBasket,
  SlidersHorizontal,
  Sprout,
  Star,
  Stethoscope,
  Sun,
  Sunrise,
  Sunset,
  Target,
  Thermometer,
  Timer,
  Trophy,
  Tv,
  Users,
  Utensils,
  Wallet,
  Wand2,
  Zap,
} from 'lucide-react';
import { Language } from '../types';

export type CustomIconId =
  | 'book_open'
  | 'book_text'
  | 'book_marked'
  | 'book_copy'
  | 'bookmark'
  | 'compass'
  | 'sun'
  | 'sunrise'
  | 'sunset'
  | 'moon'
  | 'star'
  | 'heart'
  | 'heart_handshake'
  | 'heart_pulse'
  | 'shield'
  | 'shield_check'
  | 'scale'
  | 'award'
  | 'trophy'
  | 'crown'
  | 'gem'
  | 'layers'
  | 'scroll_text'
  | 'library'
  | 'graduation_cap'
  | 'calculator'
  | 'calendar_days'
  | 'clock'
  | 'alarm_clock'
  | 'bell'
  | 'bell_ring'
  | 'radio'
  | 'tv'
  | 'headphones'
  | 'mic'
  | 'music'
  | 'droplets'
  | 'cloud_rain'
  | 'feather'
  | 'landmark'
  | 'globe'
  | 'lightbulb'
  | 'lamp'
  | 'flame'
  | 'gamepad'
  | 'home'
  | 'disc'
  | 'footprints'
  | 'plane'
  | 'map_pin'
  | 'newspaper'
  | 'notebook_pen'
  | 'leaf'
  | 'flower'
  | 'sprout'
  | 'stethoscope'
  | 'activity'
  | 'apple'
  | 'utensils'
  | 'coins'
  | 'wallet'
  | 'dollar'
  | 'shopping_basket'
  | 'briefcase'
  | 'users'
  | 'baby'
  | 'palette'
  | 'history'
  | 'film'
  | 'clapperboard'
  | 'gift'
  | 'wand'
  | 'file_text'
  | 'image'
  | 'file_audio'
  | 'zap'
  | 'audio_lines'
  | 'sliders'
  | 'book_check'
  | 'book_open_check'
  | 'calendar_check'
  | 'list_checks'
  | 'target'
  | 'clipboard_check'
  | 'check_circle'
  | 'gavel'
  | 'hand_heart'
  | 'shield_plus'
  | 'ambulance'
  | 'pill'
  | 'thermometer'
  | 'timer';

export interface CustomIconOption {
  id: CustomIconId;
  label: Record<Language, string>;
  Icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

// 92 distinct curated Lucide icons (strictly excluding Sparkles)
export const CUSTOM_ICON_OPTIONS: CustomIconOption[] = [
  { id: 'home', label: { ar: 'الرئيسية', fr: 'Accueil', en: 'Home' }, Icon: Home },
  { id: 'book_open', label: { ar: 'مصحف وكتاب', fr: 'Livre ouvert', en: 'Open Book' }, Icon: BookOpen },
  { id: 'book_text', label: { ar: 'متن وصفحة', fr: 'Manuscrit', en: 'Text Book' }, Icon: BookText },
  { id: 'book_marked', label: { ar: 'كتاب بعلامة', fr: 'Livre marqué', en: 'Marked Book' }, Icon: BookMarked },
  { id: 'book_copy', label: { ar: 'مجلدات العلم', fr: 'Volumes', en: 'Volumes' }, Icon: BookCopy },
  { id: 'bookmark', label: { ar: 'فاصل ورد', fr: 'Signet', en: 'Bookmark' }, Icon: Bookmark },
  { id: 'library', label: { ar: 'مكتبة شاملة', fr: 'Bibliothèque', en: 'Library' }, Icon: Library },
  { id: 'scroll_text', label: { ar: 'رسائل وصحف', fr: 'Parchemin', en: 'Scroll' }, Icon: ScrollText },
  { id: 'feather', label: { ar: 'أدب وشعر', fr: 'Plume', en: 'Feather' }, Icon: Feather },
  { id: 'graduation_cap', label: { ar: 'طلب العلم', fr: 'Savoir', en: 'Scholarship' }, Icon: GraduationCap },
  { id: 'compass', label: { ar: 'بوصلة القبلة', fr: 'Boussole', en: 'Compass' }, Icon: Compass },
  { id: 'clock', label: { ar: 'مواقيت الصلاة', fr: 'Horloge', en: 'Clock' }, Icon: Clock },
  { id: 'alarm_clock', label: { ar: 'منبّه وتذكير', fr: 'Alarme', en: 'Alarm' }, Icon: AlarmClock },
  { id: 'bell', label: { ar: 'جرس', fr: 'Cloche', en: 'Bell' }, Icon: Bell },
  { id: 'bell_ring', label: { ar: 'جرس الإشعار', fr: 'Sonnerie', en: 'Bell Ring' }, Icon: BellRing },
  { id: 'calendar_days', label: { ar: 'التقويم الهجري', fr: 'Calendrier', en: 'Calendar' }, Icon: CalendarDays },
  { id: 'history', label: { ar: 'التاريخ والسجل', fr: 'Histoire', en: 'History' }, Icon: History },
  { id: 'sun', label: { ar: 'إشراق الصباح', fr: 'Soleil', en: 'Sun' }, Icon: Sun },
  { id: 'sunrise', label: { ar: 'الشروق', fr: 'Lever', en: 'Sunrise' }, Icon: Sunrise },
  { id: 'sunset', label: { ar: 'المغرب', fr: 'Coucher', en: 'Sunset' }, Icon: Sunset },
  { id: 'moon', label: { ar: 'هلال وسكينة', fr: 'Lune', en: 'Moon' }, Icon: Moon },
  { id: 'star', label: { ar: 'نجمة مضيئة', fr: 'Étoile', en: 'Star' }, Icon: Star },
  { id: 'cloud_rain', label: { ar: 'غيث ورحمة', fr: 'Pluie', en: 'Rain' }, Icon: CloudRain },
  { id: 'droplets', label: { ar: 'طهارة ووضوء', fr: 'Pureté', en: 'Droplets' }, Icon: Droplets },
  { id: 'heart', label: { ar: 'قلب مطمئن', fr: 'Cœur', en: 'Heart' }, Icon: Heart },
  { id: 'heart_handshake', label: { ar: 'تآخٍ وعطاء', fr: 'Solidarité', en: 'Fellowship' }, Icon: HeartHandshake },
  { id: 'heart_pulse', label: { ar: 'صحة ونبض', fr: 'Santé', en: 'Health Pulse' }, Icon: HeartPulse },
  { id: 'stethoscope', label: { ar: 'طب نبوي وعلاج', fr: 'Médecine', en: 'Medicine' }, Icon: Stethoscope },
  { id: 'activity', label: { ar: 'لياقة ونشاط', fr: 'Activité', en: 'Activity' }, Icon: Activity },
  { id: 'footprints', label: { ar: 'المشي والخطوات', fr: 'Marche', en: 'Walking' }, Icon: Footprints },
  { id: 'leaf', label: { ar: 'أعشاب طبيعية', fr: 'Herbes', en: 'Herbal Leaf' }, Icon: Leaf },
  { id: 'flower', label: { ar: 'زهرة وراحة', fr: 'Fleur', en: 'Flower' }, Icon: Flower2 },
  { id: 'sprout', label: { ar: 'غرس وعطاء', fr: 'Pousse', en: 'Sprout' }, Icon: Sprout },
  { id: 'apple', label: { ar: 'تغذية سليمة', fr: 'Nutrition', en: 'Nutrition' }, Icon: Apple },
  { id: 'utensils', label: { ar: 'سعرات وطعام', fr: 'Calories', en: 'Food' }, Icon: Utensils },
  { id: 'shield', label: { ar: 'حصن ووقاية', fr: 'Bouclier', en: 'Shield' }, Icon: Shield },
  { id: 'shield_check', label: { ar: 'عقيدة وتوحيد', fr: 'Protection sûre', en: 'Verified Shield' }, Icon: ShieldCheck },
  { id: 'scale', label: { ar: 'ميزان وفقه', fr: 'Balance', en: 'Scale' }, Icon: Scale },
  { id: 'award', label: { ar: 'وسام فضل', fr: 'Distinction', en: 'Award' }, Icon: Award },
  { id: 'trophy', label: { ar: 'تنافس للخير', fr: 'Trophée', en: 'Trophy' }, Icon: Trophy },
  { id: 'crown', label: { ar: 'تاج الوقار', fr: 'Couronne', en: 'Crown' }, Icon: Crown },
  { id: 'gem', label: { ar: 'جوهرة وكنز', fr: 'Joyau', en: 'Gem' }, Icon: Gem },
  { id: 'layers', label: { ar: 'تنظيم وأركان', fr: 'Strates', en: 'Layers' }, Icon: Layers },
  { id: 'disc', label: { ar: 'مسبحة وعداد', fr: 'Chapelet', en: 'Tasbeeh' }, Icon: Disc },
  { id: 'calculator', label: { ar: 'حاسبة الزكاة', fr: 'Calculateur', en: 'Calculator' }, Icon: Calculator },
  { id: 'coins', label: { ar: 'عملات وصرف', fr: 'Devises', en: 'Currency' }, Icon: Coins },
  { id: 'wallet', label: { ar: 'نفقة وصدقة', fr: 'Portefeuille', en: 'Wallet' }, Icon: Wallet },
  { id: 'dollar', label: { ar: 'أسعار الصرف', fr: 'Taux', en: 'Exchange' }, Icon: BadgeDollarSign },
  { id: 'shopping_basket', label: { ar: 'سلة الخير', fr: 'Panier du bien', en: 'Charity Basket' }, Icon: ShoppingBasket },
  { id: 'radio', label: { ar: 'إذاعات الراديو', fr: 'Radio', en: 'Radio' }, Icon: Radio },
  { id: 'tv', label: { ar: 'قنوات البث', fr: 'TV Direct', en: 'Live TV' }, Icon: Tv },
  { id: 'headphones', label: { ar: 'صوتيات وتلاوات', fr: 'Audio', en: 'Headphones' }, Icon: Headphones },
  { id: 'mic', label: { ar: 'أناشيد وإلقاء', fr: 'Micro', en: 'Microphone' }, Icon: Mic },
  { id: 'music', label: { ar: 'نغمة وإنشاد', fr: 'Chant', en: 'Sound' }, Icon: Music },
  { id: 'newspaper', label: { ar: 'جرائد وأخبار', fr: 'Journaux', en: 'Newspapers' }, Icon: Newspaper },
  { id: 'notebook_pen', label: { ar: 'مفكرة وتدوين', fr: 'Notes', en: 'Notes' }, Icon: NotebookPen },
  { id: 'landmark', label: { ar: 'تراث ومساجد', fr: 'Patrimoine', en: 'Heritage' }, Icon: Landmark },
  { id: 'globe', label: { ar: 'عالم وفضاء', fr: 'Monde', en: 'Globe' }, Icon: Globe },
  { id: 'plane', label: { ar: 'سفر وتنقل', fr: 'Voyage', en: 'Traveler' }, Icon: Plane },
  { id: 'map_pin', label: { ar: 'مواقع ومساجد', fr: 'Lieux', en: 'Location Pin' }, Icon: MapPin },
  { id: 'lightbulb', label: { ar: 'فائدة ونور', fr: 'Idée', en: 'Insight' }, Icon: Lightbulb },
  { id: 'lamp', label: { ar: 'فانوس ومصباح', fr: 'Lanterne', en: 'Lantern' }, Icon: Lamp },
  { id: 'flame', label: { ar: 'همة ونشاط', fr: 'Élan', en: 'Zeal' }, Icon: Flame },
  { id: 'gamepad', label: { ar: 'ألعاب وذكاء', fr: 'Jeux', en: 'Games' }, Icon: Gamepad2 },
  { id: 'briefcase', label: { ar: 'وظائف وعمل', fr: 'Emplois', en: 'Jobs' }, Icon: Briefcase },
  { id: 'users', label: { ar: 'أعضاء وتجمع', fr: 'Communauté', en: 'Community' }, Icon: Users },
  { id: 'baby', label: { ar: 'براعم وأطفال', fr: 'Enfants', en: 'Kids' }, Icon: Baby },
  { id: 'palette', label: { ar: 'ألوان وزخرفة', fr: 'Couleurs', en: 'Palette' }, Icon: Palette },
  { id: 'film', label: { ar: 'مسلسلات وأفلام', fr: 'Séries & Films', en: 'Series & Films' }, Icon: Film },
  { id: 'clapperboard', label: { ar: 'وثائقيات وسينما', fr: 'Documentaires', en: 'Documentary' }, Icon: Clapperboard },
  { id: 'gift', label: { ar: 'هدايا ومكافآت', fr: 'Cadeaux', en: 'Gifts' }, Icon: Gift },
  { id: 'wand', label: { ar: 'تحويل ذكي', fr: 'Convertisseur', en: 'Magic Wand' }, Icon: Wand2 },
  { id: 'file_text', label: { ar: 'وثائق ومستندات', fr: 'Documents', en: 'Documents' }, Icon: FileText },
  { id: 'image', label: { ar: 'صور وخلفيات', fr: 'Images', en: 'Images' }, Icon: Image },
  { id: 'file_audio', label: { ar: 'ملفات صوتية', fr: 'Fichiers Audio', en: 'Audio Files' }, Icon: FileAudio },
  { id: 'audio_lines', label: { ar: 'غرف صوتية وبث', fr: 'Salons Audio', en: 'Audio Rooms' }, Icon: AudioLines },
  { id: 'zap', label: { ar: 'أخبار عاجلة', fr: 'Flash Info', en: 'Breaking' }, Icon: Zap },
  { id: 'sliders', label: { ar: 'إعدادات متقدمة', fr: 'Réglages', en: 'Sliders' }, Icon: SlidersHorizontal },
  { id: 'book_check', label: { ar: 'ختمة مكتملة', fr: 'Khatma validée', en: 'Khatma Check' }, Icon: BookCheck },
  { id: 'book_open_check', label: { ar: 'تلاوة يومية', fr: 'Lecture validée', en: 'Verified Reading' }, Icon: BookOpenCheck },
  { id: 'calendar_check', label: { ar: 'جدول أسبوعي', fr: 'Planning', en: 'Weekly Plan' }, Icon: CalendarCheck2 },
  { id: 'list_checks', label: { ar: 'أوراد ومهام', fr: 'Liste de suivi', en: 'Checklist' }, Icon: ListChecks },
  { id: 'target', label: { ar: 'هدف الختمة', fr: 'Objectif', en: 'Target' }, Icon: Target },
  { id: 'clipboard_check', label: { ar: 'تحقق وإنجاز', fr: 'Bilan', en: 'Clipboard Check' }, Icon: ClipboardCheck },
  { id: 'check_circle', label: { ar: 'إتمام العمل', fr: 'Accompli', en: 'Done Circle' }, Icon: CheckCircle2 },
  { id: 'gavel', label: { ar: 'أحكام فقهية', fr: 'Jurisprudence', en: 'Fiqh Ruling' }, Icon: Gavel },
  { id: 'hand_heart', label: { ar: 'إعانة ورحمة', fr: 'Secours', en: 'Care & Aid' }, Icon: HandHeart },
  { id: 'shield_plus', label: { ar: 'إسعاف ووقاية', fr: 'Premiers Secours', en: 'Medical Shield' }, Icon: ShieldPlus },
  { id: 'ambulance', label: { ar: 'إسعاف عاجل', fr: 'Urgence', en: 'Ambulance' }, Icon: Ambulance },
  { id: 'pill', label: { ar: 'دواء وعلاج', fr: 'Traitement', en: 'Medicine' }, Icon: Pill },
  { id: 'thermometer', label: { ar: 'حرارة وفحص', fr: 'Thermomètre', en: 'Thermometer' }, Icon: Thermometer },
  { id: 'timer', label: { ar: 'مؤقت الورد', fr: 'Minuteur', en: 'Timer' }, Icon: Timer },
];

const CUSTOM_ICONS_STORAGE_KEY = 'maalem_custom_section_icons_v1';

export function loadCustomSectionIcons(): Record<string, CustomIconId> {
  try {
    const raw = localStorage.getItem(CUSTOM_ICONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, CustomIconId>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveCustomSectionIcons(map: Record<string, CustomIconId>): void {
  try {
    localStorage.setItem(CUSTOM_ICONS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function getCustomIconComponent(
  iconId: CustomIconId | undefined,
  fallback: React.ComponentType<{ className?: string; style?: React.CSSProperties }>
): React.ComponentType<{ className?: string; style?: React.CSSProperties }> {
  if (!iconId) return fallback;
  const found = CUSTOM_ICON_OPTIONS.find((opt) => opt.id === iconId);
  return found ? found.Icon : fallback;
}
