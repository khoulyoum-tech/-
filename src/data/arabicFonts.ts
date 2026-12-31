import { ArabicFontFamily, Language } from '../types';

export interface ArabicFontDefinition {
  id: ArabicFontFamily;
  cssFamily: string;
  uiFamily: string;
  shortLabel: Record<Language, string>;
  label: Record<Language, string>;
  sample: string;
}

export const ARABIC_FONT_OPTIONS: ArabicFontDefinition[] = [
  {
    id: 'amiri',
    cssFamily: "'Amiri', Georgia, serif",
    uiFamily: "'IBM Plex Sans Arabic', system-ui, -apple-system, sans-serif",
    shortLabel: { ar: 'أميري', fr: 'Amiri', en: 'Amiri' },
    label: { ar: 'أميري التراثي', fr: 'Amiri Classique', en: 'Amiri Classic' },
    sample: 'بِسْمِ اللَّهِ الرَّحْمَنِ',
  },
  {
    id: 'naskh',
    cssFamily: "'Noto Naskh Arabic', Georgia, serif",
    uiFamily: "'IBM Plex Sans Arabic', system-ui, -apple-system, sans-serif",
    shortLabel: { ar: 'النسخ', fr: 'Naskh', en: 'Naskh' },
    label: { ar: 'نسخ المصحف', fr: 'Noto Naskh', en: 'Noto Naskh' },
    sample: 'الْحَمْدُ لِلَّهِ رَبِّ',
  },
  {
    id: 'scheherazade',
    cssFamily: "'Scheherazade New', Georgia, serif",
    uiFamily: "'IBM Plex Sans Arabic', system-ui, -apple-system, sans-serif",
    shortLabel: { ar: 'شهرزاد', fr: 'Scheherazade', en: 'Scheherazade' },
    label: { ar: 'شهرزاد للتجويد', fr: 'Scheherazade', en: 'Scheherazade' },
    sample: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
  },
  {
    id: 'plex',
    cssFamily: "'IBM Plex Sans Arabic', system-ui, sans-serif",
    uiFamily: "'IBM Plex Sans Arabic', system-ui, -apple-system, sans-serif",
    shortLabel: { ar: 'بلكس', fr: 'Plex', en: 'Plex' },
    label: { ar: 'حديث واضح (Plex)', fr: 'IBM Plex Moderne', en: 'IBM Plex Clear' },
    sample: 'لَا إِلَهَ إِلَّا اللَّهُ',
  },
  {
    id: 'cairo',
    cssFamily: "'Cairo', system-ui, sans-serif",
    uiFamily: "'Cairo', system-ui, -apple-system, sans-serif",
    shortLabel: { ar: 'القاهرة', fr: 'Cairo', en: 'Cairo' },
    label: { ar: 'القاهرة العصري', fr: 'Cairo Moderne', en: 'Cairo Modern' },
    sample: 'أَلَا بِذِكْرِ اللَّهِ',
  },
  {
    id: 'tajawal',
    cssFamily: "'Tajawal', system-ui, sans-serif",
    uiFamily: "'Tajawal', system-ui, -apple-system, sans-serif",
    shortLabel: { ar: 'تجوال', fr: 'Tajawal', en: 'Tajawal' },
    label: { ar: 'تجوال الهندسي', fr: 'Tajawal', en: 'Tajawal Clean' },
    sample: 'رَبَّنَا تَقَبَّلْ مِنَّا',
  },
  {
    id: 'readex',
    cssFamily: "'Readex Pro', system-ui, sans-serif",
    uiFamily: "'Readex Pro', system-ui, -apple-system, sans-serif",
    shortLabel: { ar: 'ريدكس', fr: 'Readex', en: 'Readex' },
    label: { ar: 'ريدكس المقروء', fr: 'Readex Pro', en: 'Readex Pro' },
    sample: 'وَذَكِّرْ فَإِنَّ الذِّكْرَى',
  },
  {
    id: 'lateef',
    cssFamily: "'Lateef', Georgia, serif",
    uiFamily: "'IBM Plex Sans Arabic', system-ui, -apple-system, sans-serif",
    shortLabel: { ar: 'لطيف', fr: 'Lateef', en: 'Lateef' },
    label: { ar: 'لطيف النستعليق', fr: 'Lateef Calligraphie', en: 'Lateef Calligraphic' },
    sample: 'سَلَامٌ قَوْلًا مِن رَّبٍّ',
  },
  {
    id: 'aref_ruqaa',
    cssFamily: "'Aref Ruqaa', 'Amiri', Georgia, serif",
    uiFamily: "'IBM Plex Sans Arabic', system-ui, -apple-system, sans-serif",
    shortLabel: { ar: 'الرقعة', fr: 'Ruqaa', en: 'Ruqaa' },
    label: { ar: 'عارف رقعة الفاخر', fr: 'Aref Ruqaa', en: 'Aref Ruqaa Ornate' },
    sample: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ',
  },
  {
    id: 'reem_kufi',
    cssFamily: "'Reem Kufi', 'Cairo', sans-serif",
    uiFamily: "'Reem Kufi', system-ui, -apple-system, sans-serif",
    shortLabel: { ar: 'الكوفي', fr: 'Kufi', en: 'Kufi' },
    label: { ar: 'ريم كوفي المعماري', fr: 'Reem Kufi', en: 'Reem Kufi Geometric' },
    sample: 'رَبِّ اشْرَحْ لِي صَدْرِي',
  },
  {
    id: 'almarai',
    cssFamily: "'Almarai', system-ui, sans-serif",
    uiFamily: "'Almarai', system-ui, -apple-system, sans-serif",
    shortLabel: { ar: 'المراعي', fr: 'Almarai', en: 'Almarai' },
    label: { ar: 'المراعي الواضح', fr: 'Almarai Net', en: 'Almarai Crisp' },
    sample: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
  },
  {
    id: 'harmattan',
    cssFamily: "'Harmattan', Georgia, serif",
    uiFamily: "'IBM Plex Sans Arabic', system-ui, -apple-system, sans-serif",
    shortLabel: { ar: 'هرمتان المغربي', fr: 'Harmattan', en: 'Harmattan Maghrebi' },
    label: { ar: 'خط ورش المغربي (Harmattan)', fr: 'Harmattan Maghrebi', en: 'Harmattan Maghrebi' },
    sample: 'قُلْ هُوَ اللَّهُ أَحَدٌ',
  },
  {
    id: 'markazi',
    cssFamily: "'Markazi Text', 'Amiri', Georgia, serif",
    uiFamily: "'IBM Plex Sans Arabic', system-ui, -apple-system, sans-serif",
    shortLabel: { ar: 'مركزي', fr: 'Markazi', en: 'Markazi' },
    label: { ar: 'مركزي للكتب والتفسير', fr: 'Markazi Édition', en: 'Markazi Editorial' },
    sample: 'وَقُل رَّبِّ زِدْنِي عِلْمًا',
  },
  {
    id: 'katibeh',
    cssFamily: "'Katibeh', 'Amiri', Georgia, serif",
    uiFamily: "'IBM Plex Sans Arabic', system-ui, -apple-system, sans-serif",
    shortLabel: { ar: 'كتيبة', fr: 'Katibeh', en: 'Katibeh' },
    label: { ar: 'كتيبة الديواني', fr: 'Katibeh Classique', en: 'Katibeh Display' },
    sample: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
  },
  {
    id: 'el_messiri',
    cssFamily: "'El Messiri', 'Cairo', sans-serif",
    uiFamily: "'El Messiri', 'IBM Plex Sans Arabic', sans-serif",
    shortLabel: { ar: 'المسيري', fr: 'El Messiri', en: 'El Messiri' },
    label: { ar: 'المسيري الأنيق', fr: 'El Messiri Élégant', en: 'El Messiri Elegant' },
    sample: 'وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ',
  },
  {
    id: 'changa',
    cssFamily: "'Changa', 'Cairo', sans-serif",
    uiFamily: "'Changa', 'IBM Plex Sans Arabic', sans-serif",
    shortLabel: { ar: 'تشانغا', fr: 'Changa', en: 'Changa' },
    label: { ar: 'تشانغا المعاصر', fr: 'Changa Géométrique', en: 'Changa Geometric' },
    sample: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ',
  },
  {
    id: 'lalezar',
    cssFamily: "'Lalezar', 'Cairo', sans-serif",
    uiFamily: "'IBM Plex Sans Arabic', system-ui, sans-serif",
    shortLabel: { ar: 'لاليزار', fr: 'Lalezar', en: 'Lalezar' },
    label: { ar: 'لاليزار العنواني الجريء', fr: 'Lalezar Titres', en: 'Lalezar Bold Display' },
    sample: 'اللَّهُ نُورُ السَّمَاوَاتِ وَالْأَرْضِ',
  },
  {
    id: 'rakkas',
    cssFamily: "'Rakkas', 'Aref Ruqaa', Georgia, serif",
    uiFamily: "'IBM Plex Sans Arabic', system-ui, sans-serif",
    shortLabel: { ar: 'رقاص', fr: 'Rakkas', en: 'Rakkas' },
    label: { ar: 'رقاص الفني المزخرف', fr: 'Rakkas Artistique', en: 'Rakkas Artistic' },
    sample: 'سُبْحَانَ رَبِّكَ رَبِّ الْعِزَّةِ',
  },
  {
    id: 'mirza',
    cssFamily: "'Mirza', 'Amiri', Georgia, serif",
    uiFamily: "'IBM Plex Sans Arabic', system-ui, sans-serif",
    shortLabel: { ar: 'ميرزا', fr: 'Mirza', en: 'Mirza' },
    label: { ar: 'ميرزا النسخي المشرقي', fr: 'Mirza Naskh', en: 'Mirza Oriental' },
    sample: 'فَسُبْحَانَ اللَّهِ حِينَ تُمْسُونَ',
  },
  {
    id: 'gulzar',
    cssFamily: "'Gulzar', 'Lateef', Georgia, serif",
    uiFamily: "'IBM Plex Sans Arabic', system-ui, sans-serif",
    shortLabel: { ar: 'غلزار', fr: 'Gulzar', en: 'Gulzar' },
    label: { ar: 'غلزار النستعليق الملكي', fr: 'Gulzar Nastaliq', en: 'Gulzar Nastaliq' },
    sample: 'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
  },
  {
    id: 'playfair',
    cssFamily: "'Playfair Display', 'Amiri', Georgia, serif",
    uiFamily: "'Playfair Display', 'IBM Plex Sans Arabic', Georgia, serif",
    shortLabel: { ar: 'بلايفير FR', fr: 'Playfair FR', en: 'Playfair Serif' },
    label: { ar: 'بلايفير الأدبي (فرنسي/عربي)', fr: 'Playfair Éditorial Luxe', en: 'Playfair Luxury Serif' },
    sample: 'Souvenez-vous de Moi · اذكروني',
  },
  {
    id: 'cormorant',
    cssFamily: "'Cormorant Garamond', 'Amiri', Georgia, serif",
    uiFamily: "'Cormorant Garamond', 'IBM Plex Sans Arabic', Georgia, serif",
    shortLabel: { ar: 'غاراموند FR', fr: 'Cormorant FR', en: 'Cormorant' },
    label: { ar: 'كورمورانت غاراموند الكلاسيكي', fr: 'Cormorant Garamond Classique', en: 'Cormorant Garamond' },
    sample: 'Lumière & Sérénité · نورٌ وسكينة',
  },
];

export function getArabicFontCss(fontId: ArabicFontFamily | undefined): string {
  return (
    ARABIC_FONT_OPTIONS.find((f) => f.id === fontId)?.cssFamily ??
    "'Amiri', Georgia, serif"
  );
}

export function getArabicUiFontCss(fontId: ArabicFontFamily | undefined): string {
  return (
    ARABIC_FONT_OPTIONS.find((f) => f.id === fontId)?.uiFamily ??
    "'IBM Plex Sans Arabic', system-ui, -apple-system, sans-serif"
  );
}
