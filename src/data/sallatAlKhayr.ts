import { Language, SallatProgramId } from '../types';
import {
  BAYQUNIYYAH_34_FULL,
  NAWAQID_AL_ISLAM_FULL,
  NAWAWI_42_FULL_HADITHS,
  QAWAID_ARBA_FULL,
  TUHFAT_AL_ATFAL_61_FULL,
  USOOL_THALATHAH_FULL,
} from './verbatimClassicalTexts';

export interface SallatProgramTabMeta {
  id: SallatProgramId;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
}

export interface ExchangeBookItem {
  id: string;
  title: string;
  author: string;
  category: Record<Language, string>;
  city: string;
  condition: Record<Language, string>;
  ownerLabel: string;
  loanDays: number;
  mode: 'exchange' | 'loan';
}

export interface HifzJuzTrack {
  juzNumber: number;
  titleAr: string;
  surahRangeAr: string;
  surahRangeEn: string;
  pagesCount: number;
}

export type MutunDiscipline = 'aqidah' | 'hadith' | 'fiqh' | 'tajweed' | 'arabic' | 'usul';

export interface MutunStudyUnit {
  title: Record<Language, string>;
  arabicText: string;
  commentary: Record<Language, string>;
}

export interface MutunTrackItem {
  id: string;
  discipline?: MutunDiscipline;
  title: Record<Language, string>;
  author: Record<Language, string>;
  level: Record<Language, string>;
  totalUnits: number;
  unitLabel: Record<Language, string>;
  sampleArabic: string;
  summary: Record<Language, string>;
  studyUnits?: MutunStudyUnit[];
}

export interface SiyarCircleItem {
  id: string;
  title: Record<Language, string>;
  scholarOrBook: Record<Language, string>;
  schedule: Record<Language, string>;
  keyLessons: Record<Language, string[]>;
  libraryTarget: 'siyar' | 'sahabah' | 'history';
}

export interface KhayrInitiativeItem {
  id: string;
  title: Record<Language, string>;
  category: Record<Language, string>;
  description: Record<Language, string>;
  weeklyCommitment: Record<Language, string>;
  actionTarget?: 'quran' | 'alf_sunnah' | 'booklets' | 'adhkar';
}

export const SALLAT_PROGRAMS_META: SallatProgramTabMeta[] = [
  {
    id: 'book_exchange',
    title: {
      ar: 'تبادل الكتب وإعارتها',
      fr: 'Échange & Prêt de Livres',
      en: 'Book Exchange & Lending',
    },
    subtitle: {
      ar: 'تشارك الكتب الورقية المفيدة وأعرها لطلاب العلم والقراء',
      fr: 'Partagez et prêtez vos ouvrages islamiques utiles',
      en: 'Share, swap, and lend beneficial Islamic books with readers',
    },
  },
  {
    id: 'quran_hifz',
    title: {
      ar: 'حفظ القرآن الكريم ومراجعته',
      fr: 'Mémorisation du Coran (Hifz)',
      en: 'Quran Memorization & Review',
    },
    subtitle: {
      ar: 'متابعة حفظ الثلاثين جزءاً وخطة المراجعة اليومية المتقنة',
      fr: 'Suivi des 30 Jouz et planification quotidienne de révision',
      en: 'Track all 30 Juz milestones and daily structured review',
    },
  },
  {
    id: 'hadith_mutun',
    title: {
      ar: 'حفظ الأحاديث والمتون العلمية',
      fr: 'Hadith & Épîtres (Moutoun)',
      en: 'Hadith & Classical Mutun',
    },
    subtitle: {
      ar: 'الأربعون النووية · عمدة الأحكام · رياض الصالحين · الأصول الثلاثة',
      fr: '40 Nawawi · Oumdat al-Ahkam · Jardins des Vertueux · 3 Fondements',
      en: '40 Nawawi · Umdat al-Ahkam · Riyad as-Salihin · Three Principles',
    },
  },
  {
    id: 'siyar_study',
    title: {
      ar: 'تدارس السير والتراجم والتاريخ',
      fr: 'Cercles de Sîrah, Biographies & Histoire',
      en: 'Seerah, Biographies & History Circles',
    },
    subtitle: {
      ar: 'حلقات تدارس السيرة النبوية وسير الصحابة والعلماء وتاريخ الأمة',
      fr: 'Étude de la Sîrah, des Compagnons, des savants et de l’histoire',
      en: 'Structured circles on Prophetic Seerah, Sahabah, scholars & history',
    },
  },
  {
    id: 'volunteer_khayr',
    title: {
      ar: 'برامج الخير والتطوع الدعوي',
      fr: 'Programmes Bénévoles & Solidarité',
      en: 'Goodwill & Community Outreach',
    },
    subtitle: {
      ar: 'إقراء القرآن · نشر الكتيبات · صلة الرحم · إحياء السنن اليومية',
      fr: 'Enseignement du Coran · Diffusion de livrets · Entraide sociale',
      en: 'Teaching Quran · Distributing booklets · Visiting & kindness',
    },
  },
];

export const INITIAL_EXCHANGE_BOOKS: ExchangeBookItem[] = [
  {
    id: 'ex-1',
    title: 'الرحيق المختوم في السيرة النبوية',
    author: 'صفي الرحمن المباركفوري',
    category: { ar: 'السيرة النبوية', fr: 'Sîrah Prophétique', en: 'Prophetic Seerah' },
    city: 'تبسة',
    condition: { ar: 'ممتازة · غلاف فني', fr: 'Excellent état', en: 'Excellent · Hardcover' },
    ownerLabel: 'مكتبة أبي بكر التطوعية',
    loanDays: 21,
    mode: 'loan',
  },
  {
    id: 'ex-2',
    title: 'تيسير الكريم الرحمن في تفسير كلام المنان',
    author: 'الشيخ عبد الرحمن بن ناصر السعدي',
    category: { ar: 'التفسير وعلوم القرآن', fr: 'Exégèse (Tafsir)', en: 'Quranic Tafsir' },
    city: 'الجزائر العاصمة',
    condition: { ar: 'نظيف ومضبوط بالشكل', fr: 'Très bon état', en: 'Very Good Condition' },
    ownerLabel: 'نادي قراء القرآن',
    loanDays: 30,
    mode: 'exchange',
  },
  {
    id: 'ex-3',
    title: 'مدارج السالكين بين منازل إياك نعبد وإياك نستعين (3 مجلدات)',
    author: 'الإمام ابن قيم الجوزية',
    category: { ar: 'التزكية والرقائق', fr: 'Spiritualité', en: 'Purification of Soul' },
    city: 'قسنطينة',
    condition: { ar: 'طبعة محققة · مجلد', fr: 'Édition vérifiée', en: 'Verified Hardcover' },
    ownerLabel: 'دار النور العلمية',
    loanDays: 30,
    mode: 'loan',
  },
  {
    id: 'ex-4',
    title: 'صفة صلاة النبي ﷺ من التكبير إلى التسليم كأنك تراها',
    author: 'العلامة محمد ناصر الدين الألباني',
    category: { ar: 'الفقه والسنة', fr: 'Fiqh & Sunnah', en: 'Fiqh & Sunnah' },
    city: 'تبسة',
    condition: { ar: 'جديد · متاح للتبادل', fr: 'Neuf · Échange', en: 'Like New · Swap' },
    ownerLabel: 'عبد الرحيم م.',
    loanDays: 14,
    mode: 'exchange',
  },
  {
    id: 'ex-5',
    title: 'مختصر منهاج القاصدين',
    author: 'ابن قدامة المقدسي',
    category: { ar: 'الأخلاق والسلوك', fr: 'Éthique musulmane', en: 'Islamic Character' },
    city: 'وهران',
    condition: { ar: 'جيد جداً', fr: 'Très bon état', en: 'Very Good' },
    ownerLabel: 'حلقة طلبة العلم',
    loanDays: 21,
    mode: 'loan',
  },
  {
    id: 'ex-6',
    title: 'صور من حياة الصحابة',
    author: 'الدكتور عبد الرحمن رأفت الباشا',
    category: { ar: 'التراجم والسير', fr: 'Biographies des Compagnons', en: 'Companions Biographies' },
    city: 'عنابة',
    condition: { ar: 'نسخة عائلية نظيفة', fr: 'Édition familiale propre', en: 'Clean Family Edition' },
    ownerLabel: 'أم خالد التطوعية',
    loanDays: 21,
    mode: 'exchange',
  },
];

export const HIFZ_JUZ_TRACKS: HifzJuzTrack[] = [
  { juzNumber: 30, titleAr: 'الجزء الثلاثون (عمّ)', surahRangeAr: 'النبأ ← الناس', surahRangeEn: 'An-Naba → An-Nas', pagesCount: 23 },
  { juzNumber: 29, titleAr: 'الجزء التاسع والعشرون (تبارك)', surahRangeAr: 'الملك ← المرسلات', surahRangeEn: 'Al-Mulk → Al-Mursalat', pagesCount: 20 },
  { juzNumber: 28, titleAr: 'الجزء الثامن والعشرون (قد سمع)', surahRangeAr: 'المجادلة ← التحريم', surahRangeEn: 'Al-Mujadilah → At-Tahrim', pagesCount: 20 },
  { juzNumber: 27, titleAr: 'الجزء السابع والعشرون (قال فما خطبكم)', surahRangeAr: 'الذاريات ← الحديد', surahRangeEn: 'Adh-Dhariyat → Al-Hadid', pagesCount: 20 },
  { juzNumber: 26, titleAr: 'الجزء السادس والعشرون (حم)', surahRangeAr: 'الأحقاف ← الذاريات', surahRangeEn: 'Al-Ahqaf → Adh-Dhariyat', pagesCount: 20 },
  { juzNumber: 1, titleAr: 'الجزء الأول (ألم)', surahRangeAr: 'الفاتحة · البقرة (1–141)', surahRangeEn: 'Al-Fatiha · Al-Baqarah', pagesCount: 21 },
  { juzNumber: 2, titleAr: 'الجزء الثاني (سيقول)', surahRangeAr: 'البقرة (142–252)', surahRangeEn: 'Al-Baqarah (142–252)', pagesCount: 20 },
  { juzNumber: 3, titleAr: 'الجزء الثالث (تلك الرسل)', surahRangeAr: 'البقرة ← آل عمران (92)', surahRangeEn: 'Al-Baqarah → Ali Imran', pagesCount: 20 },
  { juzNumber: 15, titleAr: 'الجزء الخامس عشر (سبحان الذي)', surahRangeAr: 'الإسراء · الكهف (74)', surahRangeEn: 'Al-Isra · Al-Kahf', pagesCount: 20 },
  { juzNumber: 22, titleAr: 'الجزء الثاني والعشرون (ومن يقنت)', surahRangeAr: 'الأحزاب ← يس (27)', surahRangeEn: 'Al-Ahzab → Yasin', pagesCount: 20 },
  { juzNumber: 23, titleAr: 'الجزء الثالث والعشرون (وما لي)', surahRangeAr: 'يس ← الزمر (31)', surahRangeEn: 'Yasin → Az-Zumar', pagesCount: 20 },
  { juzNumber: 24, titleAr: 'الجزء الرابع والعشرون (فمن أظلم)', surahRangeAr: 'الزمر ← فصلت (46)', surahRangeEn: 'Az-Zumar → Fussilat', pagesCount: 20 },
];

export const MUTUN_HADITH_TRACKS: MutunTrackItem[] = [
  {
    id: 'mutun-nawawi',
    discipline: 'hadith',
    title: { ar: 'الأربعون النووية (متن جوامع الكلم)', fr: 'Les 40 Hadiths d’An-Nawawi', en: 'Al-Arba’un an-Nawawiyyah (40 Hadith)' },
    author: { ar: 'الإمام يحيى بن شرف النووي', fr: 'Imam An-Nawawi', en: 'Imam an-Nawawi' },
    level: { ar: 'المستوى الأساسي', fr: 'Fondamental', en: 'Foundation' },
    totalUnits: 42,
    unitLabel: { ar: 'حديثاً', fr: 'hadiths', en: 'hadiths' },
    sampleArabic: 'الحديث الأول: «إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى، فَمَنْ كَانَتْ هِجْرَتُهُ إِلَى اللهِ وَرَسُولِهِ فَهِجْرَتُهُ إِلَى اللهِ وَرَسُولِهِ...»',
    summary: {
      ar: 'أصح وأجمع متن في أصول الدين وقواعد الشريعة؛ يبدأ بحديث النية والإخلاص وينتهي بسعة رحمة الله (٤٢ حديثاً كاملة بالنص الأصلي).',
      fr: 'Recueil essentiel complet des 42 hadiths authentiques.',
      en: 'Complete verbatim collection of all 42 foundational hadiths.',
    },
    studyUnits: NAWAWI_42_FULL_HADITHS,
  },
  {
    id: 'mutun-usool3',
    discipline: 'aqidah',
    title: { ar: 'الأصول الثلاثة وأدلتها', fr: 'Les Trois Fondements (Ousoul ath-Thalatha)', en: 'The Three Fundamental Principles' },
    author: { ar: 'الشيخ محمد بن عبد الوهاب', fr: 'Cheikh M. ibn Abd al-Wahhab', en: 'Shaykh M. ibn Abd al-Wahhab' },
    level: { ar: 'المستوى التأسيسي', fr: 'Débutant', en: 'Beginner' },
    totalUnits: USOOL_THALATHAH_FULL.length,
    unitLabel: { ar: 'فصلاً', fr: 'sections', en: 'sections' },
    sampleArabic: '«اعْلَمْ رَحِمَكَ اللَّهُ أَنَّهُ يَجِبُ عَلَيْنَا تَعَلُّمُ أَرْبَعِ مَسَائِلَ: الأُولَى: العِلْمُ، وَهُوَ مَعْرِفَةُ اللَّهِ، وَمَعْرِفَةُ نَبِيِّهِ، وَمَعْرِفَةُ دِينِ الإِسْلَامِ بِالأَدِلَّةِ...»',
    summary: {
      ar: 'متن الأصول الثلاثة وأدلتها كاملاً كما كتبه المصنف بالأدلة من الكتاب والسنة.',
      fr: 'Texte intégral des Trois Fondements avec leurs preuves coraniques.',
      en: 'Verbatim complete text of The Three Fundamental Principles.',
    },
    studyUnits: USOOL_THALATHAH_FULL,
  },
  {
    id: 'mutun-kitab-tawhid',
    discipline: 'aqidah',
    title: { ar: 'متن كتاب التوحيد الذي هو حق الله على العبيد', fr: 'Kitab at-Tawhid (Texte complet)', en: 'Kitab Al-Tawhid (Matn)' },
    author: { ar: 'الإمام محمد بن عبد الوهاب', fr: 'Imam M. ibn Abd al-Wahhab', en: 'Imam M. ibn Abd al-Wahhab' },
    level: { ar: 'المستوى المتوسط', fr: 'Intermédiaire', en: 'Intermediate' },
    totalUnits: 66,
    unitLabel: { ar: 'باباً', fr: 'chapitres', en: 'chapters' },
    sampleArabic: 'باب فضل التوحيد وما يكفر من الذنوب، وقول الله تعالى: ﴿الَّذِينَ آمَنُوا وَلَمْ يَلْبِسُوا إِيمَانَهُمْ بِظُلْمٍ أُولَٰئِكَ لَهُمُ الْأَمْنُ وَهُمْ مُهْتَدُونَ﴾.',
    summary: {
      ar: 'أعظم متن مرتّب على الآيات والأحاديث في تحقيق توحيد العبادة والتحذير من الشرك والبدع والوسائل المفضية إليه.',
      fr: 'Traité de référence fondé sur le Coran et la Sunnah pour purifier l’adoration d’Allah.',
      en: 'Classic Quran-and-Sunnah anthology establishing pure monotheism and guarding against shirk.',
    },
    studyUnits: [
      {
        title: { ar: 'حق الله على العبيد وحق العباد على الله', fr: 'Droit d’Allah sur Ses serviteurs', en: 'Allah’s Right Over Servants' },
        arabicText: 'عن معاذ بن جبل رضي الله عنه قال: كنت رديف النبي ﷺ فقال: «يَا مُعَاذُ أَتَدْرِي مَا حَقُّ اللَّهِ عَلَى الْعِبَادِ وَمَا حَقُّ الْعِبَادِ عَلَى اللَّهِ؟» قلت: الله ورسوله أعلم، قال: «فَإِنَّ حَقَّ اللَّهِ عَلَى الْعِبَادِ أَنْ يَعْبُدُوهُ وَلَا يُشْرِكُوا بِهِ شَيْئًا».',
        commentary: {
          ar: 'الغاية الكبرى من الخلق هي عبادة الله وحده لا شريك له، وهي سبب الأمن في الدنيا والنجاة في الآخرة.',
          fr: 'Adorer Allah sans associé est le but suprême de la création.',
          en: 'Worshipping Allah without partners is the foundational right of the Creator.',
        },
      },
      {
        title: { ar: 'من حقق التوحيد دخل الجنة بغير حساب', fr: 'Perfectionner le Tawhid', en: 'Actualizing Pure Tawhid' },
        arabicText: 'في حديث السبعين ألفاً: «هُمُ الَّذِينَ لَا يَسْتَرْقُونَ وَلَا يَتَطَيَّرُونَ وَلَا يَكْتَوُونَ وَعَلَى رَبِّهِمْ يَتَوَكَّلُونَ».',
        commentary: {
          ar: 'كمال التوحيد يتحقق بكمال التوكل على الله وتنزيه القلب عن التعلق بالتمائم والطيرة.',
          fr: 'La perfection du Tawhid s’accomplit par une confiance absolue en Allah.',
          en: 'Perfecting Tawhid means complete reliance upon Allah and freedom from superstition.',
        },
      },
    ],
  },
  {
    id: 'mutun-qawaid-arba',
    discipline: 'aqidah',
    title: { ar: 'القواعد الأربع ونواقض الإسلام العشرة', fr: 'Les Quatre Règles & Annulatifs', en: 'The Four Principles & Nullifiers' },
    author: { ar: 'الإمام محمد بن عبد الوهاب', fr: 'Imam M. ibn Abd al-Wahhab', en: 'Imam M. ibn Abd al-Wahhab' },
    level: { ar: 'المستوى التأسيسي', fr: 'Débutant', en: 'Beginner' },
    totalUnits: 14,
    unitLabel: { ar: 'قاعدة ومسألة', fr: 'règles', en: 'principles' },
    sampleArabic: '«أَسْأَلُ اللَّهَ الْكَرِيمَ رَبَّ الْعَرْشِ الْعَظِيمِ أَنْ يَتَوَلَّاكَ فِي الدُّنْيَا وَالْآخِرَةِ، وَأَنْ يَجْعَلَكَ مُبَارَكًا أَيْنَمَا كُنْتَ...»',
    summary: {
      ar: 'رسالتان جامعتان تعرّفان بحقيقة التوحيد والشفاعة المثبتة والمنفية، وتضبطان معالم الاعتقاد الصحيح بوضوح تام.',
      fr: 'Deux textes brefs distinguant l’unicité pure des ambiguïtés liées à l’intercession.',
      en: 'Two concise primers clarifying pure worship and boundaries of Islamic creed.',
    },
    studyUnits: [...QAWAID_ARBA_FULL, NAWAQID_AL_ISLAM_FULL],
  },
  {
    id: 'mutun-wasitiyyah',
    discipline: 'aqidah',
    title: { ar: 'العقيدة الواسطية', fr: 'Al-Aqidah al-Wasitiyyah', en: 'Al-Aqidah Al-Wasitiyyah' },
    author: { ar: 'شيخ الإسلام ابن تيمية', fr: 'Cheikh al-Islam Ibn Taymiyyah', en: 'Ibn Taymiyyah' },
    level: { ar: 'المستوى المتوسط', fr: 'Intermédiaire', en: 'Intermediate' },
    totalUnits: 24,
    unitLabel: { ar: 'فصلاً', fr: 'chapitres', en: 'chapters' },
    sampleArabic: '«أَمَّا بَعْدُ: فَهَذَا اعْتِقَادُ الْفِرْقَةِ النَّاجِيَةِ الْمَنْصُورَةِ إِلَى قِيَامِ السَّاعَةِ، أَهْلِ السُّنَّةِ وَالْجَمَاعَةِ: الإِيمَانُ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ...»',
    summary: {
      ar: 'أشهر متن في عقيدة أهل السنة والجماعة الوسط في الأسماء والصفات والقدر والإيمان والصحابة والأخلاق.',
      fr: 'Exposé équilibré de la croyance sunnite sur les Noms d’Allah, le destin et l’éthique.',
      en: 'Balanced creed primer covering Divine Names, Qadar, faith, and Sunni methodology.',
    },
    studyUnits: [
      {
        title: { ar: 'قاعدة الأسماء والصفات', fr: 'Règle des Noms et Attributs', en: 'Divine Names & Attributes Rule' },
        arabicText: '«فَلَا يُكَيِّفُونَ وَلَا يُمَثِّلُونَ، وَلَا يُحَرِّفُونَ وَلَا يُعَطِّلُونَ، بَلْ يُثْبِتُونَ لِلَّهِ مَا أَثْبَتَهُ لِنَفْسِهِ عَلَى قَوْلِهِ: ﴿لَيْسَ كَمِثْلِهِ شَيْءٌ وَهُوَ السَّمِيعُ الْبَصِيرُ﴾».',
        commentary: {
          ar: 'إثبات بلا تمثيل وتنزيه بلا تعطيل وفق المنهج القرآني المحكم.',
          fr: 'Affirmation sans assimilation et transcendance sans négation.',
          en: 'Affirming what Allah affirmed without likeness or distortion.',
        },
      },
    ],
  },
  {
    id: 'mutun-umdat',
    discipline: 'fiqh',
    title: { ar: 'عمدة الأحكام من كلام خير الأنام ﷺ', fr: 'Oumdat al-Ahkam (Hadiths du Fiqh)', en: 'Umdat al-Ahkam (Legal Hadiths)' },
    author: { ar: 'الحافظ عبد الغني المقدسي', fr: 'Al-Hafidh Al-Maqdisi', en: 'Al-Hafiz al-Maqdisi' },
    level: { ar: 'المستوى المتوسط', fr: 'Intermédiaire', en: 'Intermediate' },
    totalUnits: 32,
    unitLabel: { ar: 'باباً فقهياً', fr: 'chapitres', en: 'chapters' },
    sampleArabic: 'كتاب الطهارة: عن أبي هريرة رضي الله عنه قال: قال رسول الله ﷺ: «لَا يَقْبَلُ اللَّهُ صَلَاةَ أَحَدِكُمْ إِذَا أَحْدَثَ حَتَّى يَتَوَضَّأَ».',
    summary: {
      ar: 'مختصر فقهي بديع جُمعت فيه أحاديث الأحكام المتفق عليها بين البخاري ومسلم في العبادات والمعاملات.',
      fr: 'Compilation de hadiths authentiques consensuels relatifs aux adorations et transactions.',
      en: 'Agreed-upon Bukhari & Muslim legal traditions covering purification, prayer, zakat, and fasting.',
    },
    studyUnits: [
      {
        title: { ar: 'كتاب الطهارة: شرط الوضوء للصلاة', fr: 'Purification : Condition du Woudou', en: 'Purification: Necessity of Wudu' },
        arabicText: 'عن أبي هريرة رضي الله عنه قال: قال رسول الله ﷺ: «لَا يَقْبَلُ اللَّهُ صَلَاةَ أَحَدِكُمْ إِذَا أَحْدَثَ حَتَّى يَتَوَضَّأَ».',
        commentary: {
          ar: 'بيان اشتراط الطهارة من الحدث الأصغر والأكبر لصحة الصلاة.',
          fr: 'La purification rituelle est une condition indispensable de validité de la prière.',
          en: 'Establishes ritual purification as an indispensable prerequisite for prayer.',
        },
      },
    ],
  },
  {
    id: 'mutun-riyad',
    discipline: 'hadith',
    title: { ar: 'مختارات رياض الصالحين في الأخلاق والذكر', fr: 'Jardins des Vertueux (Riyad as-Salihin)', en: 'Riyad as-Salihin (Selected Chapters)' },
    author: { ar: 'الإمام النووي', fr: 'Imam An-Nawawi', en: 'Imam an-Nawawi' },
    level: { ar: 'جميع المستويات', fr: 'Tous niveaux', en: 'All Levels' },
    totalUnits: 30,
    unitLabel: { ar: 'ورداً ومجلساً', fr: 'sessions', en: 'sessions' },
    sampleArabic: 'باب الصدق: عن ابن مسعود رضي الله عنه عن النبي ﷺ قال: «إِنَّ الصِّدْقَ يَهْدِي إِلَى الْبِرِّ، وَإِنَّ الْبِرَّ يَهْدِي إِلَى الْجَنَّةِ».',
    summary: {
      ar: 'أشهر كتاب في الآداب والرقائق والأذكار؛ يرتقي بالقلب عبر أبواب الإخلاص والتوبة والبر والصحبة.',
      fr: 'Chef-d’œuvre sur la sincérité, la patience, la fraternité et la discipline du cœur.',
      en: 'Classic treasury of Prophetic teachings on sincerity, patience, brotherhood, and daily manners.',
    },
    studyUnits: [
      {
        title: { ar: 'باب الصدق وطمأنينة القلب', fr: 'Chapitre de la véracité', en: 'Chapter on Truthfulness' },
        arabicText: '«عَلَيْكُمْ بِالصِّدْقِ، فَإِنَّ الصِّدْقَ يَهْدِي إِلَى الْبِرِّ، وَإِنَّ الْبِرَّ يَهْدِي إِلَى الْجَنَّةِ، وَمَا يَزَالُ الرَّجُلُ يَصْدُقُ وَيَتَحَرَّى الصِّدْقَ حَتَّى يُكْتَبَ عِنْدَ اللهِ صِدِّيقًا».',
        commentary: {
          ar: 'الصدق في القول والنية والعهد طريق البر الأعلى وسبب النجاة.',
          fr: 'La sincérité dans les paroles et les actes élève au rang des véridiques.',
          en: 'Consistent truthfulness guides to righteousness and Paradise.',
        },
      },
    ],
  },
  {
    id: 'mutun-bayquniyyah',
    discipline: 'hadith',
    title: { ar: 'المنظومة البيقونية في مصطلح الحديث', fr: 'Poème Al-Bayqouniyyah (Sciences du Hadith)', en: 'Al-Bayquniyyah (Hadith Terminology)' },
    author: { ar: 'الإمام عمر بن محمد البيقوني', fr: 'Imam Al-Bayqouni', en: 'Imam al-Bayquni' },
    level: { ar: 'المستوى المتقدم', fr: 'Avancé', en: 'Advanced' },
    totalUnits: 34,
    unitLabel: { ar: 'بيتاً شعرياً', fr: 'vers', en: 'verses' },
    sampleArabic: 'أَبْدَأُ بِالْحَمْدِ مُصَلِّيًا عَلَى ** مُحَمَّدٍ خَيْرِ نَبِيٍّ أُرْسِلَا / وَذِي مِنَ أَقْسَامِ الْحَدِيثِ عِدَّةْ ** وَكُلُّ وَاحِدٍ أَتَى وَحَدَّهْ',
    summary: {
      ar: 'منظومة عذبة في 34 بيتاً تشرح أقسام الحديث الصحيح والحسن والضعيف والمرفوع والمسند بسلاسة الحفظ.',
      fr: 'Poème didactique de 34 vers classifiant l’authenticité des chaînes de transmission.',
      en: 'Memorable 34-verse poem introducing authentic, sound, and weak Hadith classifications.',
    },
    studyUnits: BAYQUNIYYAH_34_FULL,
  },
  {
    id: 'mutun-tuhfah-atfal',
    discipline: 'tajweed',
    title: { ar: 'تحفة الأطفال والغلمان في تجويد القرآن', fr: 'Touhfat al-Atfal (Tajwid)', en: 'Tuhfat Al-Atfal (Tajweed Primer)' },
    author: { ar: 'الشيخ سليمان الجمزوري', fr: 'Cheikh Sulayman al-Jamzuri', en: 'Shaykh Sulayman al-Jamzuri' },
    level: { ar: 'المستوى الأساسي', fr: 'Fondamental', en: 'Foundation' },
    totalUnits: 61,
    unitLabel: { ar: 'بيتاً', fr: 'vers', en: 'verses' },
    sampleArabic: 'يَقُولُ رَاجِي رَحْمَةِ الْغَفُورِ ** دَوْمًا سُلَيْمَانُ هُوَ الْجَمْزُورِي\nالْحَمْدُ لِلَّهِ مُصَلِّيًا عَلَى ** مُحَمَّدٍ وَآلِهِ وَمَنْ تَلَا',
    summary: {
      ar: 'منظومة تحفة الأطفال والغلمان في تجويد القرآن كاملةً بالواحد والستين بيتاً.',
      fr: 'Poème intégral de 61 vers couvrant toutes les règles du Noun Sakinah, Mim et Madd.',
      en: 'Complete verbatim 61-verse primer teaching Noon Sakinah, Meem Sakinah, and Madd rules.',
    },
    studyUnits: TUHFAT_AL_ATFAL_61_FULL,
  },
  {
    id: 'mutun-jazariyyah',
    discipline: 'tajweed',
    title: { ar: 'المقدمة الجزرية في مخارج الحروف والصفات', fr: 'Al-Muqaddimah al-Jazariyyah', en: 'Al-Jazariyyah (Advanced Tajweed)' },
    author: { ar: 'الإمام محمد بن الجزري', fr: 'Imam Ibn al-Jazari', en: 'Imam Ibn al-Jazari' },
    level: { ar: 'المستوى المتقدم', fr: 'Avancé', en: 'Advanced' },
    totalUnits: 109,
    unitLabel: { ar: 'بيتاً', fr: 'vers', en: 'verses' },
    sampleArabic: 'إِذْ وَاجِبٌ عَلَيْهِمُ مُحَتَّمُ ** قَبْلَ الشُّرُوعِ أَوَّلًا أَنْ يَعْلَمُوا\nمَخَارِجَ الْحُرُوفِ وَالصِّفَاتِ ** لِيَلْفِظُوا بِأَفْصَحِ اللُّغَاتِ',
    summary: {
      ar: 'عمدة المتقنين في مخارج الحروف وصفاتها والتفخيم والترقيق والوقف والابتداء.',
      fr: 'Référence majeure des points d’articulation, caractéristiques des lettres et règles de pause.',
      en: 'Master poem on letter articulation points, qualities, emphasis, and Quranic stops.',
    },
    studyUnits: [
      {
        title: { ar: 'باب مخارج الحروف السبعة عشر', fr: 'Les 17 points d’articulation', en: 'The 17 Articulation Points' },
        arabicText: 'مَخَارِجُ الْحُرُوفِ سَبْعَةَ عَشَرْ ** عَلَى الَّذِي يَخْتَارُهُ مَنِ اخْتَبَرْ',
        commentary: {
          ar: 'تقسم إلى الجوف والحلق واللسان والشفتين والخيشوم لتحقيق فصاحة القراءة.',
          fr: 'Répartis en cinq zones anatomiques pour une récitation précise.',
          en: 'Organized across five vocal zones for exact Quranic recitation.',
        },
      },
    ],
  },
  {
    id: 'mutun-ajrumiyyah',
    discipline: 'arabic',
    title: { ar: 'متن الآجرومية في قواعد اللغة العربية', fr: 'Al-Ajroumiyyah (Grammaire arabe)', en: 'Al-Ajrumiyyah (Arabic Grammar)' },
    author: { ar: 'الإمام محمد بن محمد بن آجروم', fr: 'Imam Ibn Ajroum', en: 'Imam Ibn Ajurrum' },
    level: { ar: 'المستوى التأسيسي', fr: 'Débutant', en: 'Beginner' },
    totalUnits: 26,
    unitLabel: { ar: 'باباً نحوياً', fr: 'chapitres', en: 'chapters' },
    sampleArabic: '«الْكَلَامُ هُوَ اللَّفْظُ الْمُرَكَّبُ الْمُفِيدُ بِالْوَضْعِ، وَأَقْسَامُهُ ثَلَاثَةٌ: اسْمٌ، وَفِعْلٌ، وَحَرْفٌ جَاءَ لِمَعْنًى».',
    summary: {
      ar: 'مفتاح فهم القرآن والسنة عبر إتقان أبواب الإعراب والمرفوعات والمنصوبات والمجرورات بأقصر عبارة.',
      fr: 'La porte d’entrée classique de la grammaire arabe pour comprendre les textes sacrés.',
      en: 'Timeless gateway to Arabic syntax enabling direct comprehension of Quran and Hadith.',
    },
    studyUnits: [
      {
        title: { ar: 'أقسام الكلام وعلامات الاسم والفعل والحرف', fr: 'Catégories du discours', en: 'Parts of Speech in Arabic' },
        arabicText: '«فَالِاسْمُ يُعْرَفُ بِالْخَفْضِ وَالتَّنْوِينِ وَدُخُولِ الْأَلِفِ وَاللَّامِ وَحُرُوفِ الْخَفْضِ».',
        commentary: {
          ar: 'التمييز الدقيق بين الاسم والفعل والحرف هو الأساس الأول في كل إعراب.',
          fr: 'Distinguer le nom, le verbe et la particule constitue la base de l’analyse.',
          en: 'Recognizing nouns, verbs, and particles unlocks accurate sentence parsing.',
        },
      },
    ],
  },
  {
    id: 'mutun-waraqat',
    discipline: 'usul',
    title: { ar: 'متن الورقات في أصول الفقه', fr: 'Al-Waraqat (Fondements du Fiqh)', en: 'Al-Waraqat (Principles of Fiqh)' },
    author: { ar: 'إمام الحرمين أبو المعالي الجويني', fr: 'Imam al-Juwayni', en: 'Imam al-Juwayni' },
    level: { ar: 'المستوى المتوسط', fr: 'Intermédiaire', en: 'Intermediate' },
    totalUnits: 18,
    unitLabel: { ar: 'مبحثاً أصولياً', fr: 'sections', en: 'sections' },
    sampleArabic: '«أُصُولُ الْفِقْهِ: طُرُقُ الْفِقْهِ عَلَى سَبِيلِ الإِجْمَالِ، وَكَيْفِيَّةُ الاسْتِدْلَالِ بِهَا. وَالْأَحْكَامُ سَبْعَةٌ: الْوَاجِبُ، وَالْمَنْدُوبُ، وَالْمُبَاحُ، وَالْمَحْظُورُ، وَالْمَكْرُوهُ، وَالصَّحِيحُ، وَالْبَاطِلُ».',
    summary: {
      ar: 'أشهر مدخل أصولي يعرّف بالأحكام التكليفية والأمر والنهي والعام والخاص والنسخ والقياس والاجتهاد.',
      fr: 'Introduction incontournable aux règles d’extraction des statuts juridiques.',
      en: 'Classic primer on Islamic legal theory: rulings, general/specific texts, analogy, and ijtihad.',
    },
    studyUnits: [
      {
        title: { ar: 'الأحكام التكليفية الخمسة', fr: 'Les 5 statuts juridiques', en: 'The Five Legal Rulings' },
        arabicText: '«فَالْوَاجِبُ مَا يُثَابُ عَلَى فِعْلِهِ وَيُعَاقَبُ عَلَى تَرْكِهِ، وَالْمَنْدُوبُ مَا يُثَابُ عَلَى فِعْلِهِ وَلَا يُعَاقَبُ عَلَى تَرْكِهِ».',
        commentary: {
          ar: 'فهم مراتب الأفعال يرفع الحرج ويمنح المسلم بصيرة في الأولويات الشرعية.',
          fr: 'Comprendre la hiérarchie des obligations et recommandations.',
          en: 'Clarifies obligations, recommendations, permissible acts, disliked, and forbidden deeds.',
        },
      },
    ],
  },
  {
    id: 'mutun-rahbiyyah',
    discipline: 'fiqh',
    title: { ar: 'متن الرحبية في علم الفرائض والمواريث', fr: 'Ar-Rahbiyyah (Droit successoral)', en: 'Ar-Rahbiyyah (Inheritance Law)' },
    author: { ar: 'الإمام موفق الدين بن علي الرحبي', fr: 'Imam ar-Rahbi', en: 'Imam ar-Rahbi' },
    level: { ar: 'المستوى المتقدم', fr: 'Avancé', en: 'Advanced' },
    totalUnits: 44,
    unitLabel: { ar: 'مقطعاً', fr: 'sections', en: 'sections' },
    sampleArabic: 'أَوَّلُ مَا نَسْتَفْتِحُ الْمَقَالَا ** بِذِكْرِ حَمْدِ رَبِّنَا تَعَالَى\nفَالْحَمْدُ لِلَّهِ عَلَى مَا أَنْعَمَا ** حَمْدًا بِهِ يَجْلُو عَنِ الْقَلْبِ الْعَمَى',
    summary: {
      ar: 'المنظومة المعتمدة في حفظ فروض المواريث وأصحاب النصف والربع والثمن والثلثين والعول والرد.',
      fr: 'Poème classique pour maîtriser les parts d’héritage fixées dans le Coran.',
      en: 'Renowned verse guide to memorizing Quranic inheritance shares and distribution rules.',
    },
    studyUnits: [
      {
        title: { ar: 'أصحاب الفروض المقدرة في كتاب الله', fr: 'Les parts successorales fixées', en: 'Fixed Quranic Shares' },
        arabicText: 'وَاعْلَمْ بِأَنَّ الإِرْثَ نَوْعَانِ هُمَا ** فَرْضٌ وَتَعْصِيبٌ عَلَى مَا قُسِمَا\nفَالْفَرْضُ فِي نَصِّ الْكِتَابِ سِتَّةْ ** لَا فَرْضَ فِي الإِرْثِ سِوَاهَا الْبَتَّةْ',
        commentary: {
          ar: 'الفروض الستة هي: النصف، والربع، والثمن، والثلثان، والثلث، والسدس.',
          fr: 'Les six fractions fixes : moitié, quart, huitième, deux tiers, tiers et sixième.',
          en: 'The six fixed shares: 1/2, 1/4, 1/8, 2/3, 1/3, and 1/6.',
        },
      },
    ],
  },
  {
    id: 'mutun-40-hadith-qiyam',
    discipline: 'hadith',
    title: { ar: 'منظومة اللؤلؤ المكنون في آداب طالب العلم والذكر', fr: 'Épître sur l’éthique de l’étudiant', en: 'Etiquettes of Seeker & Remembrance' },
    author: { ar: 'مختارات السلف والعلماء', fr: 'Anthologie classique', en: 'Classical Scholars Anthology' },
    level: { ar: 'جميع المستويات', fr: 'Tous niveaux', en: 'All Levels' },
    totalUnits: 20,
    unitLabel: { ar: 'وصية علمية', fr: 'conseils', en: 'maxims' },
    sampleArabic: '«طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ» — «مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ».',
    summary: {
      ar: 'مجموعة منتقاة من الآداب والوصايا الجامعة لطالب العلم في الإخلاص وتوقير العلماء والمداومة على المراجعة.',
      fr: 'Conseils précieux sur la méthode d’apprentissage, la mémorisation et l’humilité.',
      en: 'Curated classical counsels on sincerity, review discipline, humility, and beneficial action.',
    },
    studyUnits: [
      {
        title: { ar: 'الإخلاص وتجريد القصد في الطلب', fr: 'Sincérité dans la quête du savoir', en: 'Sincerity in Seeking Knowledge' },
        arabicText: 'قَالَ الإِمَامُ أَحْمَدُ رَحِمَهُ اللهُ: «الْعِلْمُ لَا يَعْدِلُهُ شَيْءٌ لِمَنْ صَحَّتْ نِيَّتُهُ»؛ قِيلَ: وَكَيْفَ تَصِحُّ نِيَّتُهُ؟ قَالَ: «يَنْوِي رَفْعَ الْجَهْلِ عَنْ نَفْسِهِ وَعَنْ غَيْرِهِ».',
        commentary: {
          ar: 'نية رفع الجهل عن النفس والعمل بالعلم وتحبيب الناس في دين الله هي بركة التحصيل.',
          fr: 'L’intention de dissiper son ignorance et d’éclairer autrui bénit l’étude.',
          en: 'Intending to remove ignorance from oneself and benefit others brings immense barakah.',
        },
      },
    ],
  },
];

export const SIYAR_STUDY_CIRCLES: SiyarCircleItem[] = [
  {
    id: 'sc-seerah',
    title: {
      ar: 'مجلس تدارس السيرة النبوية العطرة',
      fr: 'Cercle d’étude : La Sîrah du Prophète ﷺ',
      en: 'Study Circle: The Prophetic Seerah ﷺ',
    },
    scholarOrBook: {
      ar: 'زاد المعاد لابن القيم · الرحيق المختوم',
      fr: 'Zad al-Ma’ad & Ar-Rahiq al-Makhtum',
      en: 'Zad al-Ma’ad & The Sealed Nectar',
    },
    schedule: { ar: 'كل يوم إثنين وخميس · 20 دقيقة', fr: 'Lundis & jeudis · 20 min', en: 'Mondays & Thursdays · 20 mins' },
    keyLessons: {
      ar: [
        'المرحلة المكية: بناء العقيدة والصبر على الأذى في مكة.',
        'الهجرة وبناء مجتمع المدينة والمؤاخاة بين المهاجرين والأنصار.',
        'الرحمة والعفو يوم فتح مكة ووصايا حجة الوداع.',
      ],
      fr: [
        'Période mecquoise : foi solide et patience face à l’épreuve.',
        'Hégire et fraternisation entre Mouhajiroun et Ansar.',
        'Clémence à la conquête de La Mecque et Sermon d’Adieu.',
      ],
      en: [
        'Makkan era: anchoring pure faith and steadfast patience.',
        'Hijrah, building Madinah’s brotherhood, and constitutional justice.',
        'Noble pardon at Makkah’s opening and timeless Farewell Sermon principles.',
      ],
    },
    libraryTarget: 'siyar',
  },
  {
    id: 'sc-sahabah',
    title: {
      ar: 'تدارس سير الصحابة والصحابيات رضي الله عنهم',
      fr: 'Biographies des Compagnons & Compagnonnes',
      en: 'Biographies of Sahabah & Sahabiyat',
    },
    scholarOrBook: {
      ar: 'الإصابة لابن حجر · صور من حياة الصحابة',
      fr: 'Al-Isabah & Portraits des Compagnons',
      en: 'Al-Isabah & Companions Biographies',
    },
    schedule: { ar: 'مجلس العائلة الأسبوعي · الجمعة بعد العصر', fr: 'Cercle familial du vendredi', en: 'Friday Family Circle' },
    keyLessons: {
      ar: [
        'صدق أبي بكر الصديق وإنفاقه وعزيمة عمر بن الخطاب في العدل.',
        'حياء وبذل عثمان بن عفان وشجاعة وعلم علي بن أبي طالب.',
        'فقه وعلم أم المؤمنين عائشة وتضحية أسماء وخديجة رضي الله عنهن.',
      ],
      fr: [
        'Véracité d’Abou Bakr et justice d’Oumar.',
        'Générosité d’Othman et science d’Ali.',
        'Érudition d’Aïcha et dévouement de Khadija.',
      ],
      en: [
        'Abu Bakr’s certainty and Umar’s uncompromising justice.',
        'Uthman’s generosity and Ali’s courage and insight.',
        'Aishah’s scholarly legacy and Khadijah’s steadfast support.',
      ],
    },
    libraryTarget: 'sahabah',
  },
  {
    id: 'sc-scholars',
    title: {
      ar: 'حلقات تراجم العلماء الأعلام وتاريخ الأمة',
      fr: 'Témoignages des grands savants & Histoire islamique',
      en: 'Lives of Great Scholars & Islamic History',
    },
    scholarOrBook: {
      ar: 'سير أعلام النبلاء للذهبي · البداية والنهاية لابن كثير',
      fr: 'Siyar A’lam an-Nubala & Al-Bidayah',
      en: 'Siyar A’lam an-Nubala & Al-Bidayah wan-Nihayah',
    },
    schedule: { ar: 'قراءة مسائية · 3 مرات أسبوعياً', fr: 'Lecture du soir · 3×/semaine', en: 'Evening reading · 3×/week' },
    keyLessons: {
      ar: [
        'رحلة الأئمة الأربعة (أبو حنيفة، مالك، الشافعي، أحمد) في طلب العلم والورع.',
        'إسهامات ابن تيمية وابن القيم والنووي وابن حجر في خدمة السنة.',
        'دروس النهضة الإسلامية في قرطبة وبغداد والقيروان وتلمسان.',
      ],
      fr: [
        'Parcours des quatre Imams dans la science et la piété.',
        'Apports d’Ibn Taymiyyah, Ibn al-Qayyim et An-Nawawi.',
        'Rayonnement scientifique de Cordoue, Bagdad et Tlemcen.',
      ],
      en: [
        'The four Imams’ devotion to authentic knowledge and humility.',
        'Scholarly synthesis of Ibn Taymiyyah, Ibn al-Qayyim, and An-Nawawi.',
        'Lessons from scholarly centers in Cordoba, Baghdad, and Maghreb.',
      ],
    },
    libraryTarget: 'history',
  },
];

export const KHAYR_INITIATIVES: KhayrInitiativeItem[] = [
  {
    id: 'ki-iqra',
    title: {
      ar: 'برنامج «خيركم من تعلم القرآن وعلمه»',
      fr: 'Programme d’enseignement du Coran & Tajwid',
      en: 'Teach & Recite Quran Outreach',
    },
    category: { ar: 'إقراء وتعليم', fr: 'Coran & Tajwid', en: 'Quran Teaching' },
    description: {
      ar: 'تخصيص 15 دقيقة يومياً لتصحيح الفاتحة وقصار السور للأهل والأبناء وكبار السن.',
      fr: 'Consacrer 15 min par jour pour corriger Al-Fatiha et les courtes sourates en famille.',
      en: 'Dedicating 15 minutes daily to help family or neighbors perfect Al-Fatiha and short Surahs.',
    },
    weeklyCommitment: { ar: '7 جلسات خفيفة في البيت أو المسجد', fr: '7 sessions courtes', en: '7 short sessions weekly' },
    actionTarget: 'quran',
  },
  {
    id: 'ki-sunnah1000',
    title: {
      ar: 'حملة إحياء ألف سنة في اليوم والليلة',
      fr: 'Campagne des 1 000 Sunnahs quotidiennes',
      en: 'Revive 1,000 Daily Sunnahs Campaign',
    },
    category: { ar: 'إحياء السنن', fr: 'Sunnah vivante', en: 'Living Sunnah' },
    description: {
      ar: 'التعاهد مع صديق أو أفراد الأسرة على تطبيق سنن الوضوء والمسجد والطعام والنوم مع متابعة يومية.',
      fr: 'Pratiquer et partager les Sunnahs prophétiques du matin au coucher.',
      en: 'Practicing Prophetic Sunnahs from waking through sleep with family accountability.',
    },
    weeklyCommitment: { ar: 'التطبيق اليومي والتذكير باللين', fr: 'Pratique quotidienne', en: 'Daily gentle practice' },
    actionTarget: 'alf_sunnah',
  },
  {
    id: 'ki-booklets',
    title: {
      ar: 'وقف ونشر الكتيبات والمطويات الدعوية',
      fr: 'Diffusion de livrets et dépliants utiles',
      en: 'Distribute Authentic Islamic Booklets',
    },
    category: { ar: 'نشر العلم', fr: 'Partage du savoir', en: 'Knowledge Waqf' },
    description: {
      ar: 'طباعة أو مشاركة كتيبات صفة الوضوء والصلاة وأذكار الصباح والمساء وهديها في المساجد والمدارس.',
      fr: 'Partager des livrets fiables sur la prière, les ablutions et les Adhkar.',
      en: 'Sharing reliable booklets on prayer, purification, and daily Adhkar.',
    },
    weeklyCommitment: { ar: 'مشاركة كتيب أسبوعياً', fr: '1 livret partagé/semaine', en: '1 booklet shared weekly' },
    actionTarget: 'booklets',
  },
  {
    id: 'ki-visiting',
    title: {
      ar: 'صلة الرحم وعيادة المريض وجبر الخواطر',
      fr: 'Liens familiaux, visite aux malades & réconfort',
      en: 'Family Ties & Visiting the Sick',
    },
    category: { ar: 'التكافل الاجتماعي', fr: 'Solidarité humaine', en: 'Social Kindness' },
    description: {
      ar: 'اتصال أسبوعي بالأقارب وكبار السن وزيارة مريض مع دعاء الشفاء وهدية رمزية طيبة.',
      fr: 'Appeler ses proches et visiter un malade avec bienveillance et prières.',
      en: 'Calling elders and visiting a sick neighbor with warm Dua and thoughtful care.',
    },
    weeklyCommitment: { ar: 'زيارة أو اتصال رحم أسبوعي', fr: '1 geste fraternel/semaine', en: '1 caring visit or call weekly' },
    actionTarget: 'adhkar',
  },
  {
    id: 'ki-student',
    title: {
      ar: 'دعم ومرافقة طالب علم أو حافظ قرآن',
      fr: 'Accompagner un étudiant en sciences religieuses',
      en: 'Support a Student of Knowledge or Hafiz',
    },
    category: { ar: 'تعاون على البر', fr: 'Soutien éducatif', en: 'Scholarly Support' },
    description: {
      ar: 'تشجيع طلاب القرآن والعلوم الشرعية بتوفير المصاحف والكتب والأدوات ومتابعة تسميعهم.',
      fr: 'Encourager les étudiants par le prêt d’ouvrages et le suivi de récitation.',
      en: 'Encouraging Quran students with Mushafs, notebooks, and weekly review support.',
    },
    weeklyCommitment: { ar: 'متابعة وتشجيع مستمر', fr: 'Soutien régulier', en: 'Ongoing mentorship' },
  },
];
