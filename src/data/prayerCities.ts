import { Language, PrayerCityPreset } from '../types';

interface RawAlgerianWilaya {
  code: string;
  id: string;
  ar: string;
  fr: string;
  en: string;
  lat: number;
  lng: number;
}

// Complete 69 Algerian Wilayas (01-58 + 59-69 under the 2027/2029 Administrative Division)
const ALGERIA_69_WILAYAS: RawAlgerianWilaya[] = [
  { code: '12', id: 'tebessa', ar: 'تبسة', fr: 'Tébessa', en: 'Tebessa', lat: 35.4042, lng: 8.1242 },
  { code: '16', id: 'algiers', ar: 'الجزائر العاصمة', fr: 'Alger', en: 'Algiers', lat: 36.7538, lng: 3.0588 },
  { code: '01', id: 'adrar', ar: 'أدرار', fr: 'Adrar', en: 'Adrar', lat: 27.8742, lng: -0.2939 },
  { code: '02', id: 'chlef', ar: 'الشلف', fr: 'Chlef', en: 'Chlef', lat: 36.1653, lng: 1.3345 },
  { code: '03', id: 'laghouat', ar: 'الأغواط', fr: 'Laghouat', en: 'Laghouat', lat: 33.8000, lng: 2.8651 },
  { code: '04', id: 'oum-el-bouaghi', ar: 'أم البواقي', fr: 'Oum El Bouaghi', en: 'Oum El Bouaghi', lat: 35.8754, lng: 7.1135 },
  { code: '05', id: 'batna', ar: 'باتنة', fr: 'Batna', en: 'Batna', lat: 35.5559, lng: 6.1741 },
  { code: '06', id: 'bejaia', ar: 'بجاية', fr: 'Béjaïa', en: 'Bejaia', lat: 36.7525, lng: 5.0556 },
  { code: '07', id: 'biskra', ar: 'بسكرة', fr: 'Biskra', en: 'Biskra', lat: 34.8481, lng: 5.7248 },
  { code: '08', id: 'bechar', ar: 'بشار', fr: 'Béchar', en: 'Bechar', lat: 31.6167, lng: -2.2167 },
  { code: '09', id: 'blida', ar: 'البليدة', fr: 'Blida', en: 'Blida', lat: 36.4700, lng: 2.8277 },
  { code: '10', id: 'bouira', ar: 'البويرة', fr: 'Bouira', en: 'Bouira', lat: 36.3749, lng: 3.9020 },
  { code: '11', id: 'tamanrasset', ar: 'تمنراست', fr: 'Tamanrasset', en: 'Tamanrasset', lat: 22.7850, lng: 5.5228 },
  { code: '13', id: 'tlemcen', ar: 'تلمسان', fr: 'Tlemcen', en: 'Tlemcen', lat: 34.8783, lng: -1.3150 },
  { code: '14', id: 'tiaret', ar: 'تيارت', fr: 'Tiaret', en: 'Tiaret', lat: 35.3710, lng: 1.3170 },
  { code: '15', id: 'tizi-ouzou', ar: 'تيزي وزو', fr: 'Tizi Ouzou', en: 'Tizi Ouzou', lat: 36.7118, lng: 4.0459 },
  { code: '17', id: 'djelfa', ar: 'الجلفة', fr: 'Djelfa', en: 'Djelfa', lat: 34.6728, lng: 3.2630 },
  { code: '18', id: 'jijel', ar: 'جيجل', fr: 'Jijel', en: 'Jijel', lat: 36.8205, lng: 5.7667 },
  { code: '19', id: 'setif', ar: 'سطيف', fr: 'Sétif', en: 'Setif', lat: 36.1911, lng: 5.4137 },
  { code: '20', id: 'saida', ar: 'سعيدة', fr: 'Saïda', en: 'Saida', lat: 34.8303, lng: 0.1517 },
  { code: '21', id: 'skikda', ar: 'سكيكدة', fr: 'Skikda', en: 'Skikda', lat: 36.8762, lng: 6.9092 },
  { code: '22', id: 'sidi-bel-abbes', ar: 'سيدي بلعباس', fr: 'Sidi Bel Abbès', en: 'Sidi Bel Abbes', lat: 35.1899, lng: -0.6309 },
  { code: '23', id: 'annaba', ar: 'عنابة', fr: 'Annaba', en: 'Annaba', lat: 36.9000, lng: 7.7667 },
  { code: '24', id: 'guelma', ar: 'قالمة', fr: 'Guelma', en: 'Guelma', lat: 36.4621, lng: 7.4261 },
  { code: '25', id: 'constantine', ar: 'قسنطينة', fr: 'Constantine', en: 'Constantine', lat: 36.3650, lng: 6.6147 },
  { code: '26', id: 'medea', ar: 'المدية', fr: 'Médéa', en: 'Medea', lat: 36.2642, lng: 2.7539 },
  { code: '27', id: 'mostaganem', ar: 'مستغانم', fr: 'Mostaganem', en: 'Mostaganem', lat: 35.9312, lng: 0.0892 },
  { code: '28', id: 'msila', ar: 'المسيلة', fr: "M'Sila", en: "M'Sila", lat: 35.7058, lng: 4.5419 },
  { code: '29', id: 'mascara', ar: 'معسكر', fr: 'Mascara', en: 'Mascara', lat: 35.3966, lng: 0.1403 },
  { code: '30', id: 'ouargla', ar: 'ورقلة', fr: 'Ouargla', en: 'Ouargla', lat: 31.9493, lng: 5.3250 },
  { code: '31', id: 'oran', ar: 'وهران', fr: 'Oran', en: 'Oran', lat: 35.6969, lng: -0.6331 },
  { code: '32', id: 'el-bayadh', ar: 'البيض', fr: 'El Bayadh', en: 'El Bayadh', lat: 33.6832, lng: 1.0193 },
  { code: '33', id: 'illizi', ar: 'إليزي', fr: 'Illizi', en: 'Illizi', lat: 26.5050, lng: 8.4820 },
  { code: '34', id: 'bordj-bou-arreridj', ar: 'برج بوعريريج', fr: 'Bordj Bou Arréridj', en: 'Bordj Bou Arreridj', lat: 36.0732, lng: 4.7611 },
  { code: '35', id: 'boumerdes', ar: 'بومرداس', fr: 'Boumerdès', en: 'Boumerdes', lat: 36.7664, lng: 3.4772 },
  { code: '36', id: 'el-tarf', ar: 'الطارف', fr: 'El Tarf', en: 'El Tarf', lat: 36.7672, lng: 8.3138 },
  { code: '37', id: 'tindouf', ar: 'تندوف', fr: 'Tindouf', en: 'Tindouf', lat: 27.6711, lng: -8.1474 },
  { code: '38', id: 'tissemsilt', ar: 'تيسمسيلت', fr: 'Tissemsilt', en: 'Tissemsilt', lat: 35.6072, lng: 1.8108 },
  { code: '39', id: 'el-oued', ar: 'الوادي', fr: 'El Oued', en: 'El Oued', lat: 33.3561, lng: 6.8632 },
  { code: '40', id: 'khenchela', ar: 'خنشلة', fr: 'Khenchela', en: 'Khenchela', lat: 35.4358, lng: 7.1433 },
  { code: '41', id: 'souk-ahras', ar: 'سوق أهراس', fr: 'Souk Ahras', en: 'Souk Ahras', lat: 36.2864, lng: 7.9511 },
  { code: '42', id: 'tipaza', ar: 'تيبازة', fr: 'Tipaza', en: 'Tipaza', lat: 36.5897, lng: 2.4475 },
  { code: '43', id: 'mila', ar: 'ميلة', fr: 'Mila', en: 'Mila', lat: 36.4503, lng: 6.2644 },
  { code: '44', id: 'ain-defla', ar: 'عين الدفلى', fr: 'Aïn Defla', en: 'Ain Defla', lat: 36.2641, lng: 1.9679 },
  { code: '45', id: 'naama', ar: 'النعامة', fr: 'Naâma', en: 'Naama', lat: 33.2667, lng: -0.3167 },
  { code: '46', id: 'ain-temouchent', ar: 'عين تموشنت', fr: 'Aïn Témouchent', en: 'Ain Temouchent', lat: 35.2975, lng: -1.1404 },
  { code: '47', id: 'ghardaia', ar: 'غرداية', fr: 'Ghardaïa', en: 'Ghardaia', lat: 32.4909, lng: 3.6735 },
  { code: '48', id: 'relizane', ar: 'غليزان', fr: 'Relizane', en: 'Relizane', lat: 35.7373, lng: 0.5560 },
  { code: '49', id: 'timimoun', ar: 'تيميمون', fr: 'Timimoun', en: 'Timimoun', lat: 29.2639, lng: 0.2310 },
  { code: '50', id: 'bordj-badji-mokhtar', ar: 'برج باجي مختار', fr: 'Bordj Badji Mokhtar', en: 'Bordj Badji Mokhtar', lat: 21.3275, lng: 0.9553 },
  { code: '51', id: 'ouled-djellal', ar: 'أولاد جلال', fr: 'Ouled Djellal', en: 'Ouled Djellal', lat: 34.4333, lng: 5.0667 },
  { code: '52', id: 'beni-abbes', ar: 'بني عباس', fr: 'Béni Abbès', en: 'Beni Abbes', lat: 30.1322, lng: -2.1667 },
  { code: '53', id: 'in-salah', ar: 'عين صالح', fr: 'In Salah', en: 'In Salah', lat: 27.1935, lng: 2.4607 },
  { code: '54', id: 'in-guezzam', ar: 'عين قزام', fr: 'In Guezzam', en: 'In Guezzam', lat: 19.5720, lng: 5.7689 },
  { code: '55', id: 'touggourt', ar: 'تقرت', fr: 'Touggourt', en: 'Touggourt', lat: 33.1053, lng: 6.0580 },
  { code: '56', id: 'djanet', ar: 'جانت', fr: 'Djanet', en: 'Djanet', lat: 24.5542, lng: 9.4844 },
  { code: '57', id: 'el-mghair', ar: 'المغير', fr: "El M'Ghair", en: "El M'Ghair", lat: 33.9506, lng: 5.9242 },
  { code: '58', id: 'el-meniaa', ar: 'المنيعة', fr: 'El Meniaa', en: 'El Meniaa', lat: 30.5792, lng: 2.8792 },
  // New Wilayas (59-69 — 2027/2029 Administrative Division)
  { code: '59', id: 'aflou', ar: 'أفلو', fr: 'Aflou', en: 'Aflou', lat: 34.1128, lng: 2.1023 },
  { code: '60', id: 'barika', ar: 'بريكة', fr: 'Barika', en: 'Barika', lat: 35.3890, lng: 5.3658 },
  { code: '61', id: 'el-kantara', ar: 'القنطرة', fr: 'El Kantara', en: 'El Kantara', lat: 35.2194, lng: 5.7064 },
  { code: '62', id: 'bir-el-ater', ar: 'بئر العاتر', fr: 'Bir El Ater', en: 'Bir El Ater', lat: 34.7450, lng: 8.0600 },
  { code: '63', id: 'el-aricha', ar: 'العريشة', fr: 'El Aricha', en: 'El Aricha', lat: 34.2225, lng: -1.2533 },
  { code: '64', id: 'ksar-chellala', ar: 'قصر الشلالة', fr: 'Ksar Chellala', en: 'Ksar Chellala', lat: 35.2122, lng: 2.3189 },
  { code: '65', id: 'ain-oussara', ar: 'عين وسارة', fr: 'Aïn Oussara', en: 'Ain Oussara', lat: 35.4514, lng: 2.9044 },
  { code: '66', id: 'messaad', ar: 'مسعد', fr: 'Messaad', en: 'Messaad', lat: 34.1667, lng: 3.5000 },
  { code: '67', id: 'ksar-el-boukhari', ar: 'قصر البخاري', fr: 'Ksar El Boukhari', en: 'Ksar El Boukhari', lat: 35.8889, lng: 2.7491 },
  { code: '68', id: 'bou-saada', ar: 'بوسعادة', fr: 'Bou Saâda', en: 'Bou Saada', lat: 35.2092, lng: 4.1817 },
  { code: '69', id: 'el-abiodh-sidi-cheikh', ar: 'الأبيض سيدي الشيخ', fr: 'El Abiodh Sidi Cheikh', en: 'El Abiodh Sidi Cheikh', lat: 32.8930, lng: 0.5484 },
];

const INTERNATIONAL_CITIES: PrayerCityPreset[] = [
  {
    id: 'makkah',
    name: { ar: 'مكة المكرمة', fr: 'La Mecque', en: 'Makkah' },
    country: { ar: 'السعودية', fr: 'Arabie Saoudite', en: 'Saudi Arabia' },
    lat: 21.4225,
    lng: 39.8262,
    method: 4,
  },
  {
    id: 'madinah',
    name: { ar: 'المدينة المنورة', fr: 'Médine', en: 'Madinah' },
    country: { ar: 'السعودية', fr: 'Arabie Saoudite', en: 'Saudi Arabia' },
    lat: 24.4672,
    lng: 39.6112,
    method: 4,
  },
  {
    id: 'paris',
    name: { ar: 'باريس', fr: 'Paris', en: 'Paris' },
    country: { ar: 'فرنسا', fr: 'France', en: 'France' },
    lat: 48.8566,
    lng: 2.3522,
    method: 12,
  },
  {
    id: 'london',
    name: { ar: 'لندن', fr: 'Londres', en: 'London' },
    country: { ar: 'المملكة المتحدة', fr: 'Royaume-Uni', en: 'United Kingdom' },
    lat: 51.5072,
    lng: -0.1276,
    method: 3,
  },
];

export const PRAYER_CITY_PRESETS: PrayerCityPreset[] = [
  ...ALGERIA_69_WILAYAS.map((w): PrayerCityPreset => ({
    id: w.id,
    wilayaCode: w.code,
    name: { ar: w.ar, fr: w.fr, en: w.en },
    country: { ar: 'الجزائر', fr: 'Algérie', en: 'Algeria' },
    lat: w.lat,
    lng: w.lng,
    method: 19,
  })),
  ...INTERNATIONAL_CITIES,
];

// Great-circle bearing from current coordinates to the Ka'bah (21.4225° N, 39.8262° E)
export function computeQiblaBearing(latDeg: number, lngDeg: number): number {
  const kaabaLat = (21.4225 * Math.PI) / 180;
  const kaabaLng = (39.8262 * Math.PI) / 180;
  const lat = (latDeg * Math.PI) / 180;
  const lng = (lngDeg * Math.PI) / 180;

  const dLng = kaabaLng - lng;
  const y = Math.sin(dLng) * Math.cos(kaabaLat);
  const x =
    Math.cos(lat) * Math.sin(kaabaLat) -
    Math.sin(lat) * Math.cos(kaabaLat) * Math.cos(dLng);
  const bearing = (Math.atan2(y, x) * 180) / Math.PI;
  return (bearing + 360) % 360;
}

export function describeQiblaCompass(deg: number, lang: Language): string {
  const dirs: Record<Language, string[]> = {
    ar: ['الشمال', 'الشمال الشرقي', 'الشرق', 'الجنوب الشرقي', 'الجنوب', 'الجنوب الغربي', 'الغرب', 'الشمال الغربي'],
    fr: ['Nord', 'Nord-Est', 'Est', 'Sud-Est', 'Sud', 'Sud-Ouest', 'Ouest', 'Nord-Ouest'],
    en: ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West'],
  };
  const idx = Math.round(deg / 45) % 8;
  return dirs[lang][idx];
}

export interface TravelerPrayerGuide {
  title: Record<Language, string>;
  summary: Record<Language, string>;
  qasrRules: Record<Language, string[]>;
  jamRules: Record<Language, string[]>;
  evidence: Record<Language, string>;
}

export const TRAVELER_MODE_GUIDE: TravelerPrayerGuide = {
  title: {
    ar: 'أحكام صلاة المسافر (القصر والجمع)',
    fr: 'Règles de la prière du voyageur (Qasr & Jam’)',
    en: 'Traveler Prayer Rulings (Shortening & Combining)',
  },
  summary: {
    ar: 'إذا سافر المسلم مسافة القصر (نحو 81–83 كم فأكثر) شُرع له قصر الصلاة الرباعية ركعتين والجمع بين الظهر والعصر أو المغرب والعشاء.',
    fr: 'En voyage (environ 81 km ou plus), il est recommandé de raccourcir les prières de 4 rak’ahs à 2 et de regrouper Dhouhr/Asr ou Maghrib/Isha.',
    en: 'When traveling (~81 km or more), 4-rak’ah prayers shorten to 2 rak’ahs (Qasr), and Dhuhr/Asr or Maghrib/Isha may be combined (Jam’).',
  },
  qasrRules: {
    ar: [
      'الظهر: تُقصر من 4 ركعات إلى ركعتين.',
      'العصر: تُقصر من 4 ركعات إلى ركعتين.',
      'العشاء: تُقصر من 4 ركعات إلى ركعتين.',
      'الفجر (ركعتان) والمغرب (3 ركعات): تبقى على أصلها بلا قصر.',
    ],
    fr: [
      'Dhouhr : 2 rak’ahs au lieu de 4.',
      'Asr : 2 rak’ahs au lieu de 4.',
      'Isha : 2 rak’ahs au lieu de 4.',
      'Fajr (2) et Maghrib (3) ne se raccourcissent pas.',
    ],
    en: [
      'Dhuhr: shortened from 4 to 2 rak’ahs.',
      'Asr: shortened from 4 to 2 rak’ahs.',
      'Isha: shortened from 4 to 2 rak’ahs.',
      'Fajr (2) and Maghrib (3) remain unchanged.',
    ],
  },
  jamRules: {
    ar: [
      'جمع التقديم: صلاة العصر في وقت الظهر، أو العشاء في وقت المغرب.',
      'جمع التأخير: تأخير الظهر إلى وقت العصر، أو المغرب إلى وقت العشاء.',
      'تُسنّ النوافِل في السفر بالوتر وركعتي سنة الفجر.',
    ],
    fr: [
      'Jam’ Taqdim : regrouper au temps de la première prière (Dhouhr ou Maghrib).',
      'Jam’ Ta’khir : regrouper au temps de la seconde prière (Asr ou Isha).',
      'Conservez le Witr et la Sunnah du Fajr durant le voyage.',
    ],
    en: [
      'Jam’ Taqdim: combine at the earlier prayer time (Dhuhr or Maghrib).',
      'Jam’ Ta’khir: combine at the later prayer time (Asr or Isha).',
      'Maintain Witr and Fajr Sunnah during travel.',
    ],
  },
  evidence: {
    ar: '﴿وَإِذَا ضَرَبْتُمْ فِي الْأَرْضِ فَلَيْسَ عَلَيْكُمْ جُنَاحٌ أَن تَقْصُرُوا مِنَ الصَّلَاةِ﴾ · النساء 101 · وصحيح مسلم: «صدقة تصدّق الله بها عليكم فاقبلوا صدقته»',
    fr: '« Lorsque vous parcourez la terre, ce n’est pas un péché pour vous de raccourcir la prière » (Coran 4:101) · Sahih Mouslim',
    en: '"When you travel throughout the land, there is no blame upon you for shortening the prayer" (Quran 4:101) · Sahih Muslim',
  },
};
