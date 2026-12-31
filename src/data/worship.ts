import { NawafilItem } from '../types';

export const NAWAFIL_ITEMS: NawafilItem[] = [
  {
    id: 'rawatib-fajr',
    kind: 'rawatib',
    title: {
      ar: 'سنة الفجر القبلية',
      fr: 'Sunnah avant Fajr',
      en: 'Sunnah before Fajr',
    },
    rakaat: { ar: '2 ركعتان', fr: '2 Rak’ahs', en: '2 Rak’ahs' },
    timing: { ar: 'قبل صلاة الفجر', fr: 'Avant la prière de Fajr', en: 'Before Fajr prayer' },
    hadithText: '«رَكْعَتَا الْفَجْرِ خَيْرٌ مِنَ الدُّنْيَا وَمَا فِيهَا».',
    hadithTranslation: {
      fr: '« Les deux unités de prière avant Fajr valent mieux que ce bas monde et tout ce qu’il renferme. »',
      en: '"The two Rak’ahs before Fajr are better than this world and everything in it."',
    },
    hadithSource: { ar: 'رواه مسلم', fr: 'Rapporté par Muslim', en: 'Sahih Muslim' },
  },
  {
    id: 'rawatib-dhuhr-pre',
    kind: 'rawatib',
    title: {
      ar: 'سنة الظهر القبلية',
      fr: 'Sunnah avant Dhuhr',
      en: 'Sunnah before Dhuhr',
    },
    rakaat: { ar: '4 ركعات (مثنى مثنى)', fr: '4 Rak’ahs (2+2)', en: '4 Rak’ahs (2+2)' },
    timing: { ar: 'قبل صلاة الظهر', fr: 'Avant la prière de Dhuhr', en: 'Before Dhuhr prayer' },
    hadithText: '«مَنْ حَافَظَ عَلَى أَرْبَعِ رَكَعَاتٍ قَبْلَ الظُّهْرِ وَأَرْبَعٍ بَعْدَهَا حَرَّمَهُ اللَّهُ عَلَى النَّارِ».',
    hadithTranslation: {
      fr: '« Quiconque observe régulièrement quatre unités avant Dhuhr et quatre après, Allah le préservera du Feu. »',
      en: '"Whoever maintains four Rak’ahs before Dhuhr and four after it, Allah will forbid the Fire from touching him."',
    },
    hadithSource: { ar: 'رواه أبو داود والترمذي', fr: 'Abou Dawoud & At-Tirmidhi', en: 'Abu Dawud & At-Tirmidhi' },
  },
  {
    id: 'rawatib-dhuhr-post',
    kind: 'rawatib',
    title: {
      ar: 'سنة الظهر البعدية',
      fr: 'Sunnah après Dhuhr',
      en: 'Sunnah after Dhuhr',
    },
    rakaat: { ar: '2 ركعتان', fr: '2 Rak’ahs', en: '2 Rak’ahs' },
    timing: { ar: 'بعد صلاة الظهر', fr: 'Après la prière de Dhuhr', en: 'After Dhuhr prayer' },
    hadithText: '«مَنْ صَلَّى اثْنَتَيْ عَشْرَةَ رَكْعَةً فِي يَوْمٍ وَلَيْلَةٍ بُنِيَ لَهُ بِهِنَّ بَيْتٌ فِي الْجَنَّةِ: أَرْبَعًا قَبْلَ الظُّهْرِ، وَرَكْعَتَيْنِ بَعْدَهَا...».',
    hadithTranslation: {
      fr: '« Quiconque prie douze Rak’ahs par jour et nuit se verra bâtir une demeure au Paradis : quatre avant Dhuhr et deux après... »',
      en: '"Whoever prays twelve Rak’ahs in a day and night, a house will be built for them in Paradise: four before Dhuhr and two after..."',
    },
    hadithSource: { ar: 'رواه مسلم والترمذي', fr: 'Muslim & At-Tirmidhi', en: 'Muslim & At-Tirmidhi' },
  },
  {
    id: 'rawatib-maghrib',
    kind: 'rawatib',
    title: {
      ar: 'سنة المغرب البعدية',
      fr: 'Sunnah après Maghrib',
      en: 'Sunnah after Maghrib',
    },
    rakaat: { ar: '2 ركعتان', fr: '2 Rak’ahs', en: '2 Rak’ahs' },
    timing: { ar: 'بعد صلاة المغرب', fr: 'Après la prière de Maghrib', en: 'After Maghrib prayer' },
    hadithText: '«...وَرَكْعَتَيْنِ بَعْدَ الْمَغْرِبِ، وَرَكْعَتَيْنِ بَعْدَ الْعِشَاءِ، وَرَكْعَتَيْنِ قَبْلَ صَلَاةِ الْفَجْرِ».',
    hadithTranslation: {
      fr: '« ...et deux Rak’ahs après Maghrib, deux après Isha, et deux avant la prière de Fajr. »',
      en: '"...and two Rak’ahs after Maghrib, two after Isha, and two before the Fajr prayer."',
    },
    hadithSource: { ar: 'رواه مسلم', fr: 'Rapporté par Muslim', en: 'Sahih Muslim' },
  },
  {
    id: 'rawatib-isha',
    kind: 'rawatib',
    title: {
      ar: 'سنة العشاء البعدية',
      fr: 'Sunnah après Isha',
      en: 'Sunnah after Isha',
    },
    rakaat: { ar: '2 ركعتان', fr: '2 Rak’ahs', en: '2 Rak’ahs' },
    timing: { ar: 'بعد صلاة العشاء', fr: 'Après la prière d’Isha', en: 'After Isha prayer' },
    hadithText: '«صَلَّيْتُ مَعَ رَسُولِ اللَّهِ ﷺ رَكْعَتَيْنِ بَعْدَ الْعِشَاءِ فِي بَيْتِهِ».',
    hadithTranslation: {
      fr: '« J’ai prié avec le Messager d’Allah ﷺ deux Rak’ahs après Isha chez lui. »',
      en: '"I prayed two Rak’ahs with the Messenger of Allah ﷺ after Isha in his house."',
    },
    hadithSource: { ar: 'متفق عليه', fr: 'Al-Boukhari & Muslim', en: 'Bukhari & Muslim' },
  },
  {
    id: 'nawafil-duha',
    kind: 'nawafil',
    title: {
      ar: 'صلاة الضحى (صلاة الأوابين)',
      fr: 'Prière de Duha',
      en: 'Duha Prayer',
    },
    rakaat: { ar: '2 إلى 8 ركعات', fr: '2 à 8 Rak’ahs', en: '2 to 8 Rak’ahs' },
    timing: { ar: 'من بعد الشروق بربع ساعة إلى قبيل الظهر', fr: 'Matinée jusqu’avant Dhuhr', en: 'Morning until before Dhuhr' },
    hadithText: '«يُصْبِحُ عَلَى كُلِّ سُلَامَى مِنْ أَحَدِكُمْ صَدَقَةٌ... وَيُجْزِئُ مِنْ ذَلِكَ رَكْعَتَانِ يَرْكَعُهُمَا مِنَ الضُّحَى».',
    hadithTranslation: {
      fr: '« Chaque articulation du corps doit une aumône chaque matin... et deux Rak’ahs de Duha suffisent pour toutes ces aumônes. »',
      en: '"Every joint of a person owes charity each morning... and two Rak’ahs of Duha suffice for all of them."',
    },
    hadithSource: { ar: 'رواه مسلم', fr: 'Rapporté par Muslim', en: 'Sahih Muslim' },
  },
  {
    id: 'nawafil-witr',
    kind: 'nawafil',
    title: {
      ar: 'صلاة الوتر وقيام الليل',
      fr: 'Prière du Witr & Qiyam',
      en: 'Witr & Night Prayer',
    },
    rakaat: { ar: '1 أو 3 ركعات فأكثر', fr: '1, 3 Rak’ahs ou plus', en: '1, 3 Rak’ahs or more' },
    timing: { ar: 'بين العشاء والفجر', fr: 'Entre Isha et Fajr', en: 'Between Isha and Fajr' },
    hadithText: '«اجْعَلُوا آخِرَ صَلَاتِكُمْ بِاللَّيْلِ وِتْرًا».',
    hadithTranslation: {
      fr: '« Faites du Witr votre dernière prière de la nuit. »',
      en: '"Make Witr the last of your prayers at night."',
    },
    hadithSource: { ar: 'متفق عليه', fr: 'Al-Boukhari & Muslim', en: 'Bukhari & Muslim' },
  },
  {
    id: 'nawafil-wudu',
    kind: 'nawafil',
    title: {
      ar: 'سنة الوضوء',
      fr: 'Prière après les ablutions',
      en: 'Sunnah of Wudu',
    },
    rakaat: { ar: '2 ركعتان', fr: '2 Rak’ahs', en: '2 Rak’ahs' },
    timing: { ar: 'عقب إسباغ الوضوء', fr: 'Juste après les ablutions', en: 'Right after performing Wudu' },
    hadithText: '«مَا مِنْ أَحَدٍ يَتَوَضَّأُ فَيُحْسِنُ الْوُضُوءَ وَيُصَلِّي رَكْعَتَيْنِ يُقْبِلُ بِقَلْبِهِ وَوَجْهِهِ عَلَيْهِمَا إِلَّا وَجَبَتْ لَهُ الْجَنَّةُ».',
    hadithTranslation: {
      fr: '« Quiconque fait ses ablutions avec soin puis prie deux Rak’ahs avec recueillement du cœur, le Paradis lui est garanti. »',
      en: '"Whoever performs Wudu thoroughly and prays two Rak’ahs with full presence of heart, Paradise is guaranteed for him."',
    },
    hadithSource: { ar: 'رواه مسلم', fr: 'Rapporté par Muslim', en: 'Sahih Muslim' },
  },
];
