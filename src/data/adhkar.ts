import { DhikrCategory, DhikrItem, TasbeehPreset } from '../types';

export const DHIKR_CATEGORIES: DhikrCategory[] = [
  {
    id: 'all',
    title: { ar: 'جميع الأذكار', fr: 'Tous les Adhkar', en: 'All Adhkar' },
  },
  {
    id: 'morning',
    title: { ar: 'أذكار الصباح', fr: 'Matin', en: 'Morning' },
  },
  {
    id: 'evening',
    title: { ar: 'أذكار المساء', fr: 'Soir', en: 'Evening' },
  },
  {
    id: 'prayer',
    title: { ar: 'أذكار بعد الصلاة', fr: 'Après la prière', en: 'After Prayer' },
  },
  {
    id: 'sleep',
    title: { ar: 'أذكار النوم', fr: 'Sommeil', en: 'Before Sleep' },
  },
  {
    id: 'daily',
    title: { ar: 'أذكار اليوم والليلة', fr: 'Quotidien', en: 'Daily Life' },
  },
  {
    id: 'duas',
    title: { ar: 'الكرب والباقيات', fr: 'Sérénité & Louanges', en: 'Relief & Praise' },
  },
  {
    id: 'mixed',
    title: { ar: 'الأذكار المختلطة', fr: 'Adhkar Mixtes', en: 'Mixed Adhkar' },
  },
  {
    id: 'favorites',
    title: { ar: 'المفضلة', fr: 'Favoris', en: 'Favorites' },
  },
];

export const ADHKAR_DATA: DhikrItem[] = [
  // ================= أذكار الصباح =================
  {
    id: 'm-1',
    category: 'morning',
    title: { ar: 'آية الكرسي', fr: 'Verset du Trône (Ayat Al-Kursi)', en: 'Ayat al-Kursi (Verse of the Throne)' },
    text: 'اللَّهُ لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ.',
    translation: {
      fr: 'Allah ! Point de divinité à part Lui, le Vivant, Celui qui subsiste par Lui-même. Ni somnolence ni sommeil ne Le saisissent...',
      en: 'Allah — there is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep...',
    },
    count: 1,
    virtue: {
      ar: 'من قالها حين يصبح أجير من الجن حتى يمسي، ومن قالها حين يمسي أجير منهم حتى يصبح.',
      fr: 'Protège du mal tout au long de la journée ou de la nuit.',
      en: 'Whoever recites it in the morning is protected until evening, and vice versa.',
    },
    source: { ar: 'سورة البقرة: 255 · النسائي', fr: 'Coran 2:255 · An-Nasa’i', en: 'Quran 2:255 · An-Nasa’i' },
  },
  {
    id: 'm-2',
    category: 'morning',
    title: { ar: 'المعوّذات (الإخلاص والفلق والناس)', fr: 'Les 3 Sourates protectrices', en: 'The Three Protective Surahs' },
    text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ﴿قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ﴾.\nبِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ﴿قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ﴾.\nبِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ﴿قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ﴾.',
    translation: {
      fr: 'Sourates Al-Ikhlas, Al-Falaq et An-Nas (3 fois chacune matin et soir).',
      en: 'Surah Al-Ikhlas, Al-Falaq, and An-Nas (3 times each morning and evening).',
    },
    count: 3,
    virtue: {
      ar: 'من قالها ثلاث مرات حين يصبح وحين يمسي كفته من كل شيء.',
      fr: 'Trois récitations matin et soir suffisent comme protection complète.',
      en: 'Reciting them three times morning and evening suffices against everything.',
    },
    source: { ar: 'رواه أبو داود والترمذي', fr: 'Abou Dawoud & At-Tirmidhi', en: 'Abu Dawud & At-Tirmidhi' },
  },
  {
    id: 'm-3',
    category: 'morning',
    title: { ar: 'سيد الاستغفار', fr: 'La maîtresse des demandes de pardon', en: 'Master Supplication for Forgiveness' },
    text: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.',
    translation: {
      fr: 'Ô Allah, Tu es mon Seigneur, il n’y a de divinité que Toi. Tu m’as créé et je suis Ton serviteur... Pardonne-moi car nul autre que Toi ne pardonne les péchés.',
      en: 'O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant... Forgive me, for none forgives sins except You.',
    },
    count: 1,
    virtue: {
      ar: 'من قالها موقناً بها حين يصبح فمات من يومه دخل الجنة.',
      fr: 'Celui qui la prononce avec certitude matin et soir obtient la promesse du Paradis.',
      en: 'Whoever says it with conviction in the morning or evening enters Paradise if they pass away that day or night.',
    },
    source: { ar: 'رواه البخاري', fr: 'Rapporté par Al-Boukhari', en: 'Sahih al-Bukhari' },
  },
  {
    id: 'm-4',
    category: 'morning',
    title: { ar: 'أصبحنا وأصبح الملك لله', fr: 'Nous voici au matin, la royauté appartient à Allah', en: 'We have reached morning, and all dominion belongs to Allah' },
    text: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ.',
    translation: {
      fr: 'Nous voilà au matin et toute royauté appartient à Allah. Seigneur, je Te demande le bien de ce jour et de ce qui le suit.',
      en: 'We have entered a new day and with it all dominion belongs to Allah. My Lord, I ask You for the goodness of this day and what follows it.',
    },
    count: 1,
    virtue: {
      ar: 'دعاء جامع لخير اليوم واستعاذة من الكسل وسوء الكبر.',
      fr: 'Demande de bénédiction pour toute la journée.',
      en: 'A comprehensive morning supplication for daily goodness and protection.',
    },
    source: { ar: 'رواه مسلم', fr: 'Rapporté par Muslim', en: 'Sahih Muslim' },
  },
  {
    id: 'm-5',
    category: 'morning',
    title: { ar: 'بسم الله الذي لا يضر مع اسمه شيء', fr: 'Au nom d’Allah avec qui rien ne peut nuire', en: 'In the Name of Allah with whose Name nothing harms' },
    text: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.',
    translation: {
      fr: 'Au nom d’Allah, tel qu’avec Son nom rien sur terre ni au ciel ne peut nuire, et Il est l’Audient, l’Omniscient.',
      en: 'In the Name of Allah, with whose Name nothing on earth or in the heavens can cause harm, and He is the All-Hearing, All-Knowing.',
    },
    count: 3,
    virtue: {
      ar: 'من قالها ثلاثاً إذا أصبح لم تصبه فجأة بلاء حتى يمسي.',
      fr: 'Protège contre toute épreuve soudaine.',
      en: 'Whoever recites it three times will not be afflicted by sudden calamity.',
    },
    source: { ar: 'رواه أبو داود والترمذي', fr: 'Abou Dawoud & At-Tirmidhi', en: 'Abu Dawud & At-Tirmidhi' },
  },
  {
    id: 'm-6',
    category: 'morning',
    title: { ar: 'رضيت بالله رباً', fr: 'Je suis satisfait d’Allah comme Seigneur', en: 'I am pleased with Allah as my Lord' },
    text: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا.',
    translation: {
      fr: 'J’agrée Allah comme Seigneur, l’Islam comme religion et Mouhammad ﷺ comme Prophète.',
      en: 'I am pleased with Allah as my Lord, Islam as my religion, and Muhammad ﷺ as my Prophet.',
    },
    count: 3,
    virtue: {
      ar: 'من قالها ثلاثاً حين يصبح وحين يمسي كان حقاً على الله أن يرضيه يوم القيامة.',
      fr: 'Allah s’engage à satisfaire celui qui la répète trois fois matin et soir.',
      en: 'Allah has promised to please whoever recites it three times morning and evening.',
    },
    source: { ar: 'رواه أحمد والترمذي', fr: 'Ahmad & At-Tirmidhi', en: 'Ahmad & At-Tirmidhi' },
  },
  {
    id: 'm-7',
    category: 'morning',
    title: { ar: 'يا حي يا قيوم برحمتك أستغيث', fr: 'Ô Vivant, Ô Subsistant, j’implore Ta miséricorde', en: 'O Ever-Living, O Sustainer, in Your mercy I seek relief' },
    text: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ.',
    translation: {
      fr: 'Ô Vivant, Ô Immuable, j’implore secours par Ta miséricorde ; améliore toutes mes affaires et ne me laisse pas à moi-même le temps d’un clin d’œil.',
      en: 'O Ever-Living, O Sustainer, in Your mercy I seek relief; set right all my affairs and do not leave me to myself even for the blink of an eye.',
    },
    count: 1,
    virtue: {
      ar: 'تفويض الأمر كله لله وطلب صلاح الشأن في الدنيا والآخرة.',
      fr: 'Remettre entièrement ses affaires à Allah.',
      en: 'Entrusting all affairs to Allah for complete rectification.',
    },
    source: { ar: 'رواه الحاكم', fr: 'Rapporté par Al-Hakim', en: 'Al-Hakim' },
  },
  {
    id: 'm-8',
    category: 'morning',
    title: { ar: 'حسبي الله لا إله إلا هو', fr: 'Allah me suffit', en: 'Allah is sufficient for me' },
    text: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.',
    translation: {
      fr: 'Allah me suffit, nul n’est en droit d’être adoré si ce n’est Lui ; en Lui je place ma confiance et Il est le Seigneur du Trône immense.',
      en: 'Allah is sufficient for me; there is no deity except Him. On Him I rely, and He is the Lord of the Mighty Throne.',
    },
    count: 7,
    virtue: {
      ar: 'من قالها حين يصبح وحين يمسي سبع مرات كفاه الله ما أهمه.',
      fr: 'Allah suffit à celui qui la dit sept fois contre tout souci.',
      en: 'Whoever recites it seven times morning and evening, Allah will suffice them against all worries.',
    },
    source: { ar: 'رواه أبو داود', fr: 'Abou Dawoud', en: 'Abu Dawud' },
  },
  {
    id: 'm-9',
    category: 'morning',
    title: { ar: 'سبحان الله وبحمده', fr: 'Gloire et louange à Allah', en: 'Glory and praise be to Allah' },
    text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.',
    translation: {
      fr: 'Gloire et pureté à Allah, et à Lui la louange.',
      en: 'Glory be to Allah and praise Him.',
    },
    count: 100,
    virtue: {
      ar: 'من قالها 100 مرة حين يصبح وحين يمسي لم يأت أحد يوم القيامة بأفضل مما جاء به إلا أحد قال مثل ما قال أو زاد عليه.',
      fr: '100 fois matin et soir effacent les fautes même si elles étaient comme l’écume de la mer.',
      en: '100 times morning and evening brings unmatched reward on the Day of Judgment.',
    },
    source: { ar: 'رواه مسلم', fr: 'Rapporté par Muslim', en: 'Sahih Muslim' },
  },
  {
    id: 'm-10',
    category: 'morning',
    title: { ar: 'أصبحنا على فطرة الإسلام', fr: 'Nous voici au matin sur la saine nature de l’Islam', en: 'We have entered morning upon the Fitrah of Islam' },
    text: 'أَصْبَحْنَا عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ ﷺ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ.',
    translation: {
      fr: 'Nous sommes au matin sur la saine nature de l’Islam, la parole de sincérité, la religion de notre Prophète ﷺ et la voie d’Ibrahim.',
      en: 'We have reached morning upon the natural religion of Islam, the word of sincerity, the religion of Prophet Muhammad ﷺ, and the way of Ibrahim.',
    },
    count: 1,
    virtue: {
      ar: 'تجديد العهد على الفطرة والتوحيد الخالص كل صباح.',
      fr: 'Renouvellement de l’engagement envers le monothéisme pur chaque matin.',
      en: 'Renewing one’s covenant of pure monotheism every morning.',
    },
    source: { ar: 'رواه أحمد', fr: 'Rapporté par Ahmad', en: 'Musnad Ahmad' },
  },
  {
    id: 'm-11',
    category: 'morning',
    title: { ar: 'اللهم إني أسألك العافية', fr: 'Demande de salut et de préservation', en: 'Asking Allah for pardon and wellbeing' },
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي.',
    translation: {
      fr: 'Ô Allah, je Te demande le pardon et la préservation ici-bas et dans l’au-delà, dans ma religion, ma vie, ma famille et mes biens.',
      en: 'O Allah, I ask You for pardon and wellbeing in this world and the next, in my religion, worldly affairs, family, and wealth.',
    },
    count: 1,
    virtue: {
      ar: 'لم يكن رسول الله ﷺ يدع هؤلاء الدعوات حين يمسي وحين يصبح.',
      fr: 'Le Prophète ﷺ n’omettait jamais ces invocations matin et soir.',
      en: 'The Messenger of Allah ﷺ never abandoned these supplications morning or evening.',
    },
    source: { ar: 'رواه أبو داود وابن ماجه', fr: 'Abou Dawoud & Ibn Majah', en: 'Abu Dawud & Ibn Majah' },
  },
  {
    id: 'm-12',
    category: 'morning',
    title: { ar: 'سبحان الله وبحمده عدد خلقه', fr: 'Gloire à Allah autant que le nombre de Ses créatures', en: 'Glory be to Allah as many times as His creation' },
    text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ: عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ.',
    translation: {
      fr: 'Gloire et louange à Allah autant que le nombre de Ses créatures, autant qu’Il le souhaite, au poids de Son Trône et à l’encre de Ses paroles.',
      en: 'Glory and praise be to Allah by the number of His creation, His pleasure, the weight of His Throne, and the ink of His words.',
    },
    count: 3,
    virtue: {
      ar: 'أربع كلمات إذا قيلت ثلاث مرات تعدل أجوراً عظيمة من الذكر الطويل.',
      fr: 'Quatre formules courtes dont la récompense dépasse de longues heures de dhikr.',
      en: 'Four brief phrases carrying immense multiplied reward.',
    },
    source: { ar: 'رواه مسلم', fr: 'Rapporté par Muslim', en: 'Sahih Muslim' },
  },

  // ================= أذكار المساء =================
  {
    id: 'e-1',
    category: 'evening',
    title: { ar: 'أمسينا وأمسى الملك لله', fr: 'Nous voici au soir, la royauté appartient à Allah', en: 'We have reached evening, and all dominion belongs to Allah' },
    text: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا.',
    translation: {
      fr: 'Nous voilà au soir et la royauté appartient à Allah. Seigneur, je Te demande le bien de cette nuit et de ce qui la suit.',
      en: 'We have reached the evening and dominion belongs to Allah. My Lord, I ask You for the good of this night and what follows it.',
    },
    count: 1,
    virtue: {
      ar: 'افتتاح المساء بالثناء على الله وسؤاله خير الليلة والوقاية من شرها.',
      fr: 'Commencer la soirée par la louange et la demande de protection.',
      en: 'Opening the evening with praise of Allah and seeking His protection.',
    },
    source: { ar: 'رواه مسلم', fr: 'Rapporté par Muslim', en: 'Sahih Muslim' },
  },
  {
    id: 'e-2',
    category: 'evening',
    title: { ar: 'أعوذ بكلمات الله التامات', fr: 'Refuge par les paroles parfaites d’Allah', en: 'Refuge in the perfect words of Allah' },
    text: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.',
    translation: {
      fr: 'Je cherche protection auprès des paroles parfaites d’Allah contre le mal de ce qu’Il a créé.',
      en: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
    },
    count: 3,
    virtue: {
      ar: 'من قالها حين يمسي ثلاث مرات لم يضره شيء تلك الليلة.',
      fr: 'Protection contre tout mal durant la nuit.',
      en: 'Whoever recites it three times in the evening will not be harmed that night.',
    },
    source: { ar: 'رواه مسلم والترمذي', fr: 'Muslim & At-Tirmidhi', en: 'Muslim & At-Tirmidhi' },
  },
  {
    id: 'e-3',
    category: 'evening',
    title: { ar: 'اللهم إني أمسيت أشهدك', fr: 'Témoignage du soir devant Allah', en: 'Evening testimony of Tawhid' },
    text: 'اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلَّا أَنْتَ وَحْدَهُ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ.',
    translation: {
      fr: 'Ô Allah, en ce soir je Te prends à témoin, ainsi que les porteurs de Ton Trône et Tes anges, que Tu es Allah sans associé et que Mouhammad est Ton serviteur et Messager.',
      en: 'O Allah, I have reached evening calling upon You and Your angels to witness that You are Allah alone and Muhammad is Your servant and Messenger.',
    },
    count: 4,
    virtue: {
      ar: 'من قالها 4 مرات حين يصبح أو يمسي أعتقه الله من النار.',
      fr: 'Récitée 4 fois, Allah affranchit du Feu celui qui la prononce.',
      en: 'Whoever says it 4 times morning or evening, Allah will free them from the Fire.',
    },
    source: { ar: 'رواه أبو داود', fr: 'Abou Dawoud', en: 'Abu Dawud' },
  },
  {
    id: 'e-4',
    category: 'evening',
    title: { ar: 'اللهم عافني في بدني', fr: 'Demande de santé et de bien-être', en: 'Prayer for wellbeing in body and faith' },
    text: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَهَ إِلَّا أَنْتَ.',
    translation: {
      fr: 'Ô Allah, préserve mon corps, mon ouïe et ma vue. Je cherche refuge auprès de Toi contre la mécréance, la pauvreté et le châtiment de la tombe.',
      en: 'O Allah, grant me health in my body, hearing, and sight. I seek refuge in You from disbelief, poverty, and the punishment of the grave.',
    },
    count: 3,
    virtue: {
      ar: 'دعاء طلب العافية التامة في الجسد والدين والمعاش.',
      fr: 'Invocation pour la santé physique et la sécurité spirituelle.',
      en: 'Supplication for complete physical and spiritual wellbeing.',
    },
    source: { ar: 'رواه أبو داود وأحمد', fr: 'Abou Dawoud & Ahmad', en: 'Abu Dawud & Ahmad' },
  },
  {
    id: 'e-5',
    category: 'evening',
    title: { ar: 'اللهم عالم الغيب والشهادة', fr: 'Connaisseur de l’Invisible et du Visible', en: 'Knower of the Unseen and the Seen' },
    text: 'اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ، فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ.',
    translation: {
      fr: 'Ô Allah, Connaisseur du visible et de l’invisible, Créateur des cieux et de la terre, je cherche refuge auprès de Toi contre le mal de mon âme et contre Satan.',
      en: 'O Allah, Knower of the unseen and the seen, Creator of the heavens and the earth, I seek refuge in You from the evil of my own soul and from Satan.',
    },
    count: 1,
    virtue: {
      ar: 'علّمه النبي ﷺ لأبي بكر الصديق ليقوله إذا أصبح وإذا أمسى وإذا أخذ مضجعه.',
      fr: 'Enseigné par le Prophète ﷺ à Abou Bakr pour le matin, le soir et le coucher.',
      en: 'Taught by the Prophet ﷺ to Abu Bakr for morning, evening, and bedtime.',
    },
    source: { ar: 'رواه الترمذي وأبو داود', fr: 'At-Tirmidhi & Abou Dawoud', en: 'At-Tirmidhi & Abu Dawud' },
  },
  {
    id: 'e-6',
    category: 'evening',
    title: { ar: 'اللهم ما أمسى بي من نعمة', fr: 'Gratitude pour les bienfaits du soir', en: 'Gratitude for evening blessings' },
    text: 'اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ.',
    translation: {
      fr: 'Ô Allah, tout bienfait dont je jouis ce soir ou dont jouit une de Tes créatures provient uniquement de Toi ; à Toi la louange et la gratitude.',
      en: 'O Allah, whatever blessing has come to me or any of Your creation this evening is from You alone; to You belong all praise and thanks.',
    },
    count: 1,
    virtue: {
      ar: 'من قالها حين يمسي فقد أدى شكر ليلته.',
      fr: 'Acquitte la reconnaissance due pour toute la nuit.',
      en: 'Whoever says it in the evening has fulfilled the gratitude for their night.',
    },
    source: { ar: 'رواه أبو داود والنسائي', fr: 'Abou Dawoud & An-Nasa’i', en: 'Abu Dawud & An-Nasa’i' },
  },
  {
    id: 'e-7',
    category: 'evening',
    title: { ar: 'الصلاة على النبي ﷺ', fr: 'Prière sur le Prophète ﷺ', en: 'Blessings upon the Prophet ﷺ' },
    text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ.',
    translation: {
      fr: 'Ô Allah, accorde paix, salut et bénédiction à notre Prophète Mouhammad ﷺ.',
      en: 'O Allah, send peace, salutations, and blessings upon our Prophet Muhammad ﷺ.',
    },
    count: 10,
    virtue: {
      ar: 'من صلى عليَّ حين يصبح عشراً وحين يمسي عشراً أدركته شفاعتي يوم القيامة.',
      fr: 'Dix prières matin et soir assurent l’intercession du Prophète ﷺ.',
      en: 'Ten blessings morning and evening earn the Prophet’s ﷺ intercession.',
    },
    source: { ar: 'رواه الطبراني', fr: 'Rapporté par At-Tabarani', en: 'At-Tabarani' },
  },

  // ================= أذكار بعد الصلاة =================
  {
    id: 'p-1',
    category: 'prayer',
    title: { ar: 'الاستغفار والسلام بعد الصلاة', fr: 'Demande de pardon après la prière', en: 'Istighfar & Peace after prayer' },
    text: 'أَسْتَغْفِرُ اللَّهَ (3 مرات). اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ.',
    translation: {
      fr: 'Je demande pardon à Allah (3 fois). Ô Allah, Tu es la Paix et la paix vient de Toi ; béni sois-Tu, ô Détenteur de majesté et de générosité.',
      en: 'I seek Allah’s forgiveness (3 times). O Allah, You are Peace and from You comes peace; Blessed are You, O Possessor of Majesty and Honor.',
    },
    count: 1,
    virtue: {
      ar: 'كان النبي ﷺ إذا انصرف من صلاته استغفر ثلاثاً وقال هذا الذكر.',
      fr: 'Premier dhikr prononcé par le Prophète ﷺ après les salutations finales.',
      en: 'The Prophet ﷺ recited this immediately upon concluding obligatory prayers.',
    },
    source: { ar: 'رواه مسلم', fr: 'Rapporté par Muslim', en: 'Sahih Muslim' },
  },
  {
    id: 'p-2',
    category: 'prayer',
    title: { ar: 'لا إله إلا الله وحده لا شريك له', fr: 'Témoignage après la prière', en: 'Post-prayer proclamation of Tawhid' },
    text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ.',
    translation: {
      fr: 'Nulle divinité sauf Allah, Seul sans associé. Nul ne peut empêcher ce que Tu donnes ni donner ce que Tu retiens.',
      en: 'None has the right to be worshipped except Allah alone. None can withhold what You give, nor give what You withhold.',
    },
    count: 1,
    virtue: {
      ar: 'إعلان كمال التوحيد والافتقار إلى الله دبر كل صلاة مكتوبة.',
      fr: 'Affirmation de l’unicité divine après chaque prière obligatoire.',
      en: 'Affirming pure monotheism after every obligatory prayer.',
    },
    source: { ar: 'متفق عليه', fr: 'Al-Boukhari & Muslim', en: 'Bukhari & Muslim' },
  },
  {
    id: 'p-3',
    category: 'prayer',
    title: { ar: 'تسبيح بعد الصلاة (سبحان الله)', fr: 'Tasbih après la prière (SubhanAllah)', en: 'Tasbih after prayer (SubhanAllah)' },
    text: 'سُبْحَانَ اللَّهِ.',
    translation: {
      fr: 'Gloire et pureté à Allah (33 fois).',
      en: 'Glory be to Allah (33 times).',
    },
    count: 33,
    virtue: {
      ar: 'من سبّح الله 33، وحمد 33، وكبر 33، ثم ختم بالمائة غفرت خطاياه.',
      fr: 'Fait partie des 99 glorifications qui effacent les fautes après chaque prière.',
      en: 'Part of the 99 post-prayer glorifications that earn forgiveness of sins.',
    },
    source: { ar: 'رواه مسلم', fr: 'Rapporté par Muslim', en: 'Sahih Muslim' },
  },
  {
    id: 'p-4',
    category: 'prayer',
    title: { ar: 'تحميد بعد الصلاة (الحمد لله)', fr: 'Tahmid après la prière (Alhamdulillah)', en: 'Tahmid after prayer (Alhamdulillah)' },
    text: 'الْحَمْدُ لِلَّهِ.',
    translation: {
      fr: 'Louange à Allah (33 fois).',
      en: 'All praise belongs to Allah (33 times).',
    },
    count: 33,
    virtue: {
      ar: 'تملأ الميزان شكراً وثناءً على الله بعد أداء الفريضة.',
      fr: 'Remplit la balance des bonnes actions.',
      en: 'Fills the scale with gratitude and praise.',
    },
    source: { ar: 'رواه مسلم', fr: 'Rapporté par Muslim', en: 'Sahih Muslim' },
  },
  {
    id: 'p-5',
    category: 'prayer',
    title: { ar: 'تكبير بعد الصلاة (الله أكبر)', fr: 'Takbir après la prière (Allahu Akbar)', en: 'Takbir after prayer (Allahu Akbar)' },
    text: 'اللَّهُ أَكْبَرُ.',
    translation: {
      fr: 'Allah est le Plus Grand (33 fois).',
      en: 'Allah is the Greatest (33 times).',
    },
    count: 33,
    virtue: {
      ar: 'إتمام 99 تسبيحة وتحميدة وتكبيرة دبر الصلاة.',
      fr: 'Complète les 99 glorifications après la prière.',
      en: 'Completes the 99 glorifications after prayer.',
    },
    source: { ar: 'رواه مسلم', fr: 'Rapporté par Muslim', en: 'Sahih Muslim' },
  },
  {
    id: 'p-6',
    category: 'prayer',
    title: { ar: 'خاتمة المائة بعد الصلاة', fr: 'Clôture du 100e dhikr après la prière', en: '100th completion after prayer' },
    text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.',
    translation: {
      fr: 'Nulle divinité sauf Allah, Seul sans associé, à Lui la royauté et la louange et Il est Omnipotent.',
      en: 'There is no deity except Allah alone; to Him belong dominion and praise, and He is over all things competent.',
    },
    count: 1,
    virtue: {
      ar: 'تمام المائة دبر كل صلاة مكتوبة: غُفرت خطاياه وإن كانت مثل زبد البحر.',
      fr: 'Complète la centaine ; les péchés sont pardonnés même s’ils sont comme l’écume de la mer.',
      en: 'Completes the 100 count, earning forgiveness even if sins are like sea foam.',
    },
    source: { ar: 'رواه مسلم', fr: 'Rapporté par Muslim', en: 'Sahih Muslim' },
  },
  {
    id: 'p-7',
    category: 'prayer',
    title: { ar: 'اللهم أعني على ذكرك', fr: 'Aide-moi à T’évoquer et T’adorer', en: 'Help me remember and worship You' },
    text: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ.',
    translation: {
      fr: 'Ô Allah, aide-moi à T’évoquer, à Te remercier et à T’adorer de la meilleure manière.',
      en: 'O Allah, help me to remember You, thank You, and worship You in the best manner.',
    },
    count: 1,
    virtue: {
      ar: 'أوصى النبي ﷺ معاذ بن جبل ألا يدعها في دبر كل صلاة.',
      fr: 'Recommandation spéciale du Prophète ﷺ à Mou’adh ibn Jabal.',
      en: 'Specially advised by the Prophet ﷺ to Mu’adh ibn Jabal after every prayer.',
    },
    source: { ar: 'رواه أبو داود والنسائي', fr: 'Abou Dawoud & An-Nasa’i', en: 'Abu Dawud & An-Nasa’i' },
  },
  {
    id: 'p-8',
    category: 'prayer',
    title: { ar: 'آية الكرسي بعد كل صلاة', fr: 'Ayat Al-Kursi après chaque prière', en: 'Ayat al-Kursi after every prayer' },
    text: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ.',
    translation: {
      fr: 'Réciter le Verset du Trône après chaque prière obligatoire.',
      en: 'Reciting the Verse of the Throne after every obligatory prayer.',
    },
    count: 1,
    virtue: {
      ar: 'من قرأ آية الكرسي دبر كل صلاة مكتوبة لم يمنعه من دخول الجنة إلا أن يموت.',
      fr: 'Rien n’empêche celui qui la récite après chaque prière d’entrer au Paradis si ce n’est la mort.',
      en: 'Nothing prevents the one who recites it after every obligatory prayer from entering Paradise except death.',
    },
    source: { ar: 'رواه النسائي وصححه الألباني', fr: 'An-Nasa’i', en: 'An-Nasa’i' },
  },

  // ================= أذكار النوم =================
  {
    id: 's-1',
    category: 'sleep',
    title: { ar: 'باسمك ربي وضعت جنبي', fr: 'En Ton nom je pose mon côté', en: 'In Your Name I lay down' },
    text: 'بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي، وَبِكَ أَرْفَعُهُ، فَإِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ.',
    translation: {
      fr: 'En Ton nom, Seigneur, je pose mon côté et par Toi je le relève. Si Tu retiens mon âme, fais-lui miséricorde, et si Tu la renvoies, protège-la.',
      en: 'In Your Name my Lord I lie down and in Your Name I rise. If You take my soul, have mercy upon it, and if You return it, protect it.',
    },
    count: 1,
    virtue: {
      ar: 'حفظ الروح والبدن في المنام والاستيداع عند الله.',
      fr: 'Confier son âme à la garde d’Allah durant le sommeil.',
      en: 'Entrusting one’s soul to Allah’s protection during sleep.',
    },
    source: { ar: 'متفق عليه', fr: 'Al-Boukhari & Muslim', en: 'Bukhari & Muslim' },
  },
  {
    id: 's-2',
    category: 'sleep',
    title: { ar: 'خواتيم سورة البقرة', fr: 'Les deux derniers versets d’Al-Baqarah', en: 'Last two verses of Al-Baqarah' },
    text: 'آمَنَ الرَّسُولُ بِمَا أُنزِلَ إِلَيْهِ مِن رَّبِّهِ وَالْمُؤْمِنُونَ ۚ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِّن رُّسُلِهِ ۚ وَقَالُوا سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ ۝ لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا ۚ أَنتَ مَوْلَانَا فَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ.',
    translation: {
      fr: 'Le Messager a cru en ce qu’on a fait descendre vers lui venant de son Seigneur, et aussi les croyants...',
      en: 'The Messenger has believed in what was revealed to him from his Lord, and [so have] the believers...',
    },
    count: 1,
    virtue: {
      ar: 'الآيتان من آخر سورة البقرة من قرأهما في ليلة كفتاه.',
      fr: 'Celui qui les récite la nuit, elles lui suffisent comme protection.',
      en: 'Whoever recites them at night, they will suffice for him.',
    },
    source: { ar: 'متفق عليه', fr: 'Al-Boukhari & Muslim', en: 'Bukhari & Muslim' },
  },
  {
    id: 's-3',
    category: 'sleep',
    title: { ar: 'اللهم قني عذابك يوم تبعث عبادك', fr: 'Préserve-moi au Jour de la Résurrection', en: 'Protect me on the Day of Resurrection' },
    text: 'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ.',
    translation: {
      fr: 'Ô Allah, préserve-moi de Ton châtiment le jour où Tu ressusciteras Tes serviteurs.',
      en: 'O Allah, protect me from Your punishment on the Day You resurrect Your servants.',
    },
    count: 3,
    virtue: {
      ar: 'كان النبي ﷺ يضع يده اليمنى تحت خده الأيمن ويقولها 3 مرات.',
      fr: 'Le Prophète ﷺ la récitait 3 fois la main droite sous la joue.',
      en: 'The Prophet ﷺ placed his right hand under his cheek and said it 3 times.',
    },
    source: { ar: 'رواه أبو داود والترمذي', fr: 'Abou Dawoud & At-Tirmidhi', en: 'Abu Dawud & At-Tirmidhi' },
  },
  {
    id: 's-4',
    category: 'sleep',
    title: { ar: 'اللهم أسلمت نفسي إليك', fr: 'Soumission complète avant le sommeil', en: 'Full surrender before sleep' },
    text: 'اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ، وَوَجَّهْتُ وَجْهِي إِلَيْكَ، وَأَلْجَأْتُ ظَهْرِي إِلَيْكَ، رَغْبَةً وَرَهْبَةً إِلَيْكَ، لَا مَلْجَأَ وَلَا مَنْجَا مِنْكَ إِلَّا إِلَيْكَ، آمَنْتُ بِكِتَابِكَ الَّذِي أَنْزَلْتَ، وَبِنَبِيِّكَ الَّذِي أَرْسَلْتَ.',
    translation: {
      fr: 'Ô Allah, je Te soumets mon âme, je Te confie mes affaires, je tourne mon visage vers Toi... Je crois en Ton Livre et en Ton Prophète.',
      en: 'O Allah, I submit my soul to You, entrust my affair to You, and turn my face to You... I believe in Your Book and Your Prophet.',
    },
    count: 1,
    virtue: {
      ar: 'آخر ما يقوله المسلم قبل نومه، فإن مات من ليلته مات على الفطرة.',
      fr: 'Dernière parole du croyant avant de dormir ; s’il meurt cette nuit-là, il meurt sur la saine nature.',
      en: 'The last words before sleep; if one passes that night, they die upon the Fitrah.',
    },
    source: { ar: 'متفق عليه', fr: 'Al-Boukhari & Muslim', en: 'Bukhari & Muslim' },
  },
  {
    id: 's-5',
    category: 'sleep',
    title: { ar: 'تسبيح فاطمة قبل النوم (33 / 33 / 34)', fr: 'Tasbih avant le coucher (33 / 33 / 34)', en: 'Bedtime Tasbih (33 / 33 / 34)' },
    text: 'سُبْحَانَ اللَّهِ (33)، وَالْحَمْدُ لِلَّهِ (33)، وَاللَّهُ أَكْبَرُ (34).',
    translation: {
      fr: 'SubhanAllah (33), Alhamdulillah (33), Allahu Akbar (34) avant de dormir.',
      en: 'SubhanAllah (33), Alhamdulillah (33), Allahu Akbar (34) before sleeping.',
    },
    count: 1,
    virtue: {
      ar: 'أوصى النبي ﷺ بها علياً وفاطمة رضي الله عنهما عند النوم: هي خير لكما من خادم.',
      fr: 'Conseillée par le Prophète ﷺ à Ali et Fatima : meilleure pour eux qu’un serviteur.',
      en: 'Advised by the Prophet ﷺ to Ali and Fatimah as better than a helper.',
    },
    source: { ar: 'متفق عليه', fr: 'Al-Boukhari & Muslim', en: 'Bukhari & Muslim' },
  },

  // ================= أذكار اليوم والليلة =================
  {
    id: 'd-1',
    category: 'daily',
    title: { ar: 'دعاء الاستيقاظ من النوم', fr: 'Invocation au réveil', en: 'Upon waking up' },
    text: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ.',
    translation: {
      fr: 'Louange à Allah qui nous a rendu la vie après nous avoir fait mourir, et vers Lui est la résurrection.',
      en: 'All praise is for Allah who gave us life after having taken it from us, and unto Him is the resurrection.',
    },
    count: 1,
    virtue: {
      ar: 'شكر الله على نعمة اليقظة وتجدد الحياة في يوم جديد.',
      fr: 'Gratitude envers Allah dès le réveil pour un nouveau jour.',
      en: 'Gratitude to Allah upon waking to a new day.',
    },
    source: { ar: 'رواه البخاري', fr: 'Rapporté par Al-Boukhari', en: 'Sahih al-Bukhari' },
  },
  {
    id: 'd-2',
    category: 'daily',
    title: { ar: 'دعاء الخروج من المنزل', fr: 'En sortant de la maison', en: 'Leaving the home' },
    text: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ.',
    translation: {
      fr: 'Au nom d’Allah, je place ma confiance en Allah ; il n’y a de force ni de puissance qu’en Allah.',
      en: 'In the Name of Allah, I place my trust in Allah; there is no might nor power except with Allah.',
    },
    count: 1,
    virtue: {
      ar: 'يُقال له: هُديت وكُفيت ووُقيت وتنحّى عنه الشيطان.',
      fr: 'Celui qui la prononce est guidé, protégé et préservé.',
      en: 'You are guided, sufficed, and protected when you say this.',
    },
    source: { ar: 'رواه أبو داود والترمذي', fr: 'Abou Dawoud & At-Tirmidhi', en: 'Abu Dawud & At-Tirmidhi' },
  },
  {
    id: 'd-3',
    category: 'daily',
    title: { ar: 'دعاء دخول المنزل', fr: 'En entrant à la maison', en: 'Entering the home' },
    text: 'بِسْمِ اللَّهِ وَلَجْنَا، وَبِسْمِ اللَّهِ خَرَجْنَا، وَعَلَى رَبِّنَا تَوَكَّلْنَا.',
    translation: {
      fr: 'Au nom d’Allah nous entrons, au nom d’Allah nous sortons, et en notre Seigneur nous plaçons notre confiance.',
      en: 'In the Name of Allah we enter, in the Name of Allah we leave, and upon our Lord we rely.',
    },
    count: 1,
    virtue: {
      ar: 'ذكر اسم الله عند دخول البيت يطرد الشيطان ويجلب البركة.',
      fr: 'Mentionner le nom d’Allah en entrant apporte la bénédiction au foyer.',
      en: 'Mentioning Allah’s name upon entry brings blessing into the home.',
    },
    source: { ar: 'رواه أبو داود', fr: 'Abou Dawoud', en: 'Abu Dawud' },
  },
  {
    id: 'd-4',
    category: 'daily',
    title: { ar: 'دعاء دخول المسجد', fr: 'En entrant à la mosquée', en: 'Entering the mosque' },
    text: 'أَعُوذُ بِاللَّهِ الْعَظِيمِ، وَبِوَجْهِهِ الْكَرِيمِ، وَسُلْطَانِهِ الْقَدِيمِ، مِنَ الشَّيْطَانِ الرَّجِيمِ. بِسْمِ اللَّهِ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ.',
    translation: {
      fr: 'Au nom d’Allah, paix sur le Messager d’Allah. Ô Allah, ouvre-moi les portes de Ta miséricorde.',
      en: 'In the Name of Allah, peace upon the Messenger of Allah. O Allah, open for me the gates of Your mercy.',
    },
    count: 1,
    virtue: {
      ar: 'استفتاح دخول بيت الله بطلب الرحمة والسكينة.',
      fr: 'Ouvrir sa visite à la mosquée en implorant la miséricorde divine.',
      en: 'Beginning one’s mosque visit by asking for Allah’s mercy.',
    },
    source: { ar: 'رواه مسلم وأبو داود', fr: 'Muslim & Abou Dawoud', en: 'Muslim & Abu Dawud' },
  },
  {
    id: 'd-5',
    category: 'daily',
    title: { ar: 'دعاء الخروج من المسجد', fr: 'En sortant de la mosquée', en: 'Leaving the mosque' },
    text: 'بِسْمِ اللَّهِ وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ، اللَّهُمَّ اعْصِمْنِي مِنَ الشَّيْطَانِ الرَّجِيمِ.',
    translation: {
      fr: 'Au nom d’Allah, ô Allah, je Te demande de Ta grâce et préserve-moi du diable banni.',
      en: 'In the Name of Allah, O Allah I ask You from Your bounty and protect me from the accursed devil.',
    },
    count: 1,
    virtue: {
      ar: 'طلب الرزق الحلال والفضل من الله بعد الخروج من المسجد.',
      fr: 'Implorer la grâce et la subsistance licite en quittant la mosquée.',
      en: 'Seeking Allah’s bounty and lawful provision upon leaving the mosque.',
    },
    source: { ar: 'رواه مسلم وابن ماجه', fr: 'Muslim & Ibn Majah', en: 'Muslim & Ibn Majah' },
  },
  {
    id: 'd-6',
    category: 'daily',
    title: { ar: 'دعاء الركوب والسفر', fr: 'En montant dans un moyen de transport', en: 'Riding & Traveling' },
    text: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ. اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا الْبِرَّ وَالتَّقْوَى، وَمِنَ الْعَمَلِ مَا تَرْضَى.',
    translation: {
      fr: 'Gloire à Celui qui a mis ceci à notre service... Ô Allah, nous Te demandons dans ce voyage la piété et les œuvres qui T’agréent.',
      en: 'Glory to Him who has subjected this to us... O Allah, we ask You in this journey for righteousness, piety, and deeds pleasing to You.',
    },
    count: 1,
    virtue: {
      ar: 'شكر نعمة التسخير وطلب السلامة والبركة في السفر والتنقل.',
      fr: 'Reconnaissance pour le moyen de transport et demande de protection sur la route.',
      en: 'Gratitude for safe transport and seeking safety on the journey.',
    },
    source: { ar: 'سورة الزخرف: 13-14 · مسلم', fr: 'Coran 43:13 · Muslim', en: 'Quran 43:13 · Muslim' },
  },
  {
    id: 'd-7',
    category: 'daily',
    title: { ar: 'دعاء لبس الثوب الجديد', fr: 'En mettant un vêtement neuf', en: 'Wearing a new garment' },
    text: 'اللَّهُمَّ لَكَ الْحَمْدُ أَنْتَ كَسَوْتَنِيهِ، أَسْأَلُكَ مِنْ خَيْرِهِ وَخَيْرِ مَا صُنِعَ لَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّهِ وَشَرِّ مَا صُنِعَ لَهُ.',
    translation: {
      fr: 'Ô Allah, à Toi la louange, c’est Toi qui m’as vêtu de cela ; je Te demande son bien et cherche refuge contre son mal.',
      en: 'O Allah, praise be to You, You have clothed me with it; I ask You for its good and seek refuge from its evil.',
    },
    count: 1,
    virtue: {
      ar: 'شكر الله على نعمة الستر واللباس.',
      fr: 'Remercier Allah pour le bienfait du vêtement.',
      en: 'Thanking Allah for the blessing of clothing.',
    },
    source: { ar: 'رواه أبو داود والترمذي', fr: 'Abou Dawoud & At-Tirmidhi', en: 'Abu Dawud & At-Tirmidhi' },
  },
  {
    id: 'd-8',
    category: 'daily',
    title: { ar: 'دعاء بعد الفراغ من الطعام', fr: 'Après le repas', en: 'After eating' },
    text: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ.',
    translation: {
      fr: 'Louange à Allah qui m’a nourri de ceci et me l’a accordé sans aucune force ni puissance de ma part.',
      en: 'Praise be to Allah who fed me this and provided it for me without any might or power from me.',
    },
    count: 1,
    virtue: {
      ar: 'من قالها بعد الطعام غُفر له ما تقدم من ذنبه.',
      fr: 'Celui qui la prononce après avoir mangé voit ses fautes passées pardonnées.',
      en: 'Whoever says this after eating has their previous sins forgiven.',
    },
    source: { ar: 'رواه أبو داود والترمذي', fr: 'Abou Dawoud & At-Tirmidhi', en: 'Abu Dawud & At-Tirmidhi' },
  },
  {
    id: 'd-9',
    category: 'daily',
    title: { ar: 'دعاء نزول المطر', fr: 'Lors de la pluie', en: 'When it rains' },
    text: 'اللَّهُمَّ صَيِّبًا نَافِعًا.',
    translation: {
      fr: 'Ô Allah, fais que ce soit une pluie bénéfique.',
      en: 'O Allah, make it a beneficial rain.',
    },
    count: 1,
    virtue: {
      ar: 'ساعة نزول المطر من أوقات إجابة الدعاء المباركة.',
      fr: 'Le moment de la pluie est un instant béni où les invocations sont exaucées.',
      en: 'Rain is a blessed time when supplications are answered.',
    },
    source: { ar: 'رواه البخاري', fr: 'Rapporté par Al-Boukhari', en: 'Sahih al-Bukhari' },
  },
  {
    id: 'd-10',
    category: 'daily',
    title: { ar: 'دعاء دخول السوق', fr: 'En entrant au marché', en: 'Entering the market' },
    text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، يُحْيِي وَيُمِيتُ، وَهُوَ حَيٌّ لَا يَمُوتُ، بِيَدِهِ الْخَيْرُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.',
    translation: {
      fr: 'Nulle divinité sauf Allah, Seul sans associé ; Il donne la vie et la mort, Il est le Vivant qui ne meurt jamais, le bien est entre Ses mains.',
      en: 'None has the right to be worshipped except Allah alone; He gives life and death, He is Ever-Living, in His hand is all good.',
    },
    count: 1,
    virtue: {
      ar: 'من قالها في السوق كتب الله له ألف ألف حسنة ومحا عنه ألف ألف سيئة.',
      fr: 'Rappel d’Allah au cœur des lieux de commerce pour une récompense immense.',
      en: 'Remembering Allah amid busy markets carries immense reward.',
    },
    source: { ar: 'رواه الترمذي والحاكم', fr: 'At-Tirmidhi & Al-Hakim', en: 'At-Tirmidhi & Al-Hakim' },
  },
  {
    id: 'd-11',
    category: 'daily',
    title: { ar: 'كفارة المجلس', fr: 'Clôture d’une assemblée', en: 'Expiation of a gathering' },
    text: 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ.',
    translation: {
      fr: 'Gloire et louange à Toi, ô Allah. J’atteste qu’il n’y a de divinité que Toi ; je Te demande pardon et me repens auprès de Toi.',
      en: 'Glory and praise be to You, O Allah. I testify there is none worthy of worship except You; I seek Your forgiveness and repent to You.',
    },
    count: 1,
    virtue: {
      ar: 'من قالها عند القيام من مجلس غُفر له ما كان في مجلسه ذلك.',
      fr: 'Efface les erreurs commises lors d’une réunion ou discussion.',
      en: 'Expiates any slips that occurred during a gathering.',
    },
    source: { ar: 'رواه الترمذي وأبو داود', fr: 'At-Tirmidhi & Abou Dawoud', en: 'At-Tirmidhi & Abu Dawud' },
  },

  // ================= الكرب والباقيات الصالحات =================
  {
    id: 'du-1',
    category: 'duas',
    title: { ar: 'دعاء الكرب العظيم', fr: 'Invocation dans la grande détresse', en: 'Supplication in distress' },
    text: 'لَا إِلَهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ.',
    translation: {
      fr: 'Il n’y a de divinité qu’Allah, l’Immense, le Longanime ; Il n’y a de divinité qu’Allah, le Seigneur du Trône immense...',
      en: 'There is no deity except Allah, the Mighty, the Forbearing; there is no deity except Allah, Lord of the Magnificent Throne...',
    },
    count: 1,
    virtue: {
      ar: 'كان النبي ﷺ يدعو بها عند الكرب والشدائد.',
      fr: 'Le Prophète ﷺ la prononçait dans les moments d’épreuve.',
      en: 'The Prophet ﷺ used to say this during times of distress.',
    },
    source: { ar: 'متفق عليه', fr: 'Al-Boukhari & Muslim', en: 'Bukhari & Muslim' },
  },
  {
    id: 'du-2',
    category: 'duas',
    title: { ar: 'دعاء ذي النون عليه السلام', fr: 'Invocation de Younous (Jonas)', en: 'Supplication of Prophet Yunus' },
    text: 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ.',
    translation: {
      fr: 'Point de divinité que Toi ! Gloire à Toi ! J’ai certes été parmi les injustes.',
      en: 'There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.',
    },
    count: 3,
    virtue: {
      ar: 'لم يدع بها رجل مسلم في شيء قط إلا استجاب الله له.',
      fr: 'Aucun musulman ne prie avec cette formule sans qu’Allah ne l’exauce.',
      en: 'No Muslim calls upon Allah with these words except that Allah answers them.',
    },
    source: { ar: 'رواه الترمذي والحاكم', fr: 'At-Tirmidhi & Al-Hakim', en: 'At-Tirmidhi & Al-Hakim' },
  },
  {
    id: 'du-3',
    category: 'duas',
    title: { ar: 'الباقيات الصالحات', fr: 'Les œuvres durables et bénies', en: 'Enduring Righteous Words' },
    text: 'سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ.',
    translation: {
      fr: 'Gloire à Allah, louange à Allah, nulle divinité sauf Allah, et Allah est le Plus Grand.',
      en: 'Glory be to Allah, praise be to Allah, none has the right to be worshipped except Allah, and Allah is the Greatest.',
    },
    count: 10,
    virtue: {
      ar: 'أحب الكلام إلى الله أربع: سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر.',
      fr: 'Les quatre paroles les plus aimées d’Allah.',
      en: 'The four phrases most beloved to Allah.',
    },
    source: { ar: 'رواه مسلم', fr: 'Rapporté par Muslim', en: 'Sahih Muslim' },
  },
  {
    id: 'du-4',
    category: 'duas',
    title: { ar: 'دعاء قضاء الدَّين وتفريج الهم', fr: 'Soulagement des soucis et des dettes', en: 'Relief from debt and worry' },
    text: 'اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ.',
    translation: {
      fr: 'Ô Allah, suffis-moi par ce que Tu as rendu licite contre l’illicite, et enrichis-moi par Ta grâce afin que je n’aie besoin de nul autre que Toi.',
      en: 'O Allah, suffice me with Your lawful provision against the unlawful, and enrich me by Your bounty from needing anyone besides You.',
    },
    count: 3,
    virtue: {
      ar: 'لو كان عليك مثل جبل صير دَيناً أداه الله عنك.',
      fr: 'Même face à une dette immense, Allah facilite son acquittement.',
      en: 'Even if your debt is like a mountain, Allah will fulfill it for you.',
    },
    source: { ar: 'رواه الترمذي', fr: 'Rapporté par At-Tirmidhi', en: 'Jami` at-Tirmidhi' },
  },
  {
    id: 'du-5',
    category: 'duas',
    title: { ar: 'اللهم رحمتك أرجو', fr: 'J’espère Ta miséricorde', en: 'I hope for Your mercy' },
    text: 'اللَّهُمَّ رَحْمَتَكَ أَرْجُو فَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ، وَأَصْلِحْ لِي شَأْنِي كُلَّهُ، لَا إِلَهَ إِلَّا أَنْتَ.',
    translation: {
      fr: 'Ô Allah, c’est Ta miséricorde que j’espère ; ne me laisse donc pas à moi-même le temps d’un clin d’œil et améliore toute ma situation.',
      en: 'O Allah, it is Your mercy I hope for; do not leave me to myself for the blink of an eye, and set right all my affairs.',
    },
    count: 1,
    virtue: {
      ar: 'دعوات المكروب التي تبعث الطمأنينة والسكينة في القلب.',
      fr: 'Invocation d’apaisement face à l’épreuve.',
      en: 'Supplication of the distressed bringing serenity to the heart.',
    },
    source: { ar: 'رواه أبو داود وأحمد', fr: 'Abou Dawoud & Ahmad', en: 'Abu Dawud & Ahmad' },
  },
  {
    id: 'du-6',
    category: 'duas',
    title: { ar: 'لا حول ولا قوة إلا بالله', fr: 'Il n’y a de force ni de puissance qu’en Allah', en: 'There is no might nor power except with Allah' },
    text: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ.',
    translation: {
      fr: 'Il n’y a de force ni de puissance qu’en Allah, le Très-Haut, l’Immense.',
      en: 'There is no might nor power except with Allah, the Most High, the Supreme.',
    },
    count: 10,
    virtue: {
      ar: 'كنز من كنوز الجنة، ودواء من تسعة وتسعين داءً أيسرها الهم.',
      fr: 'Un trésor parmi les trésors du Paradis.',
      en: 'A treasure from the treasures of Paradise.',
    },
    source: { ar: 'متفق عليه', fr: 'Al-Boukhari & Muslim', en: 'Bukhari & Muslim' },
  },

  // ================= الأذكار المختلطة =================
  {
    id: 'mx-1',
    category: 'mixed',
    title: { ar: 'جامع التهليل والتسبيح والتحميد والحوقلة', fr: 'Synthèse Tahlil, Tasbih, Tahmid & Hawqala', en: 'Combined Tahlil, Tasbih, Tahmid & Hawqala' },
    text: 'لَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ، لَا إِلَهَ إِلَّا اللَّهُ وَلَا شَرِيكَ لَهُ، لَا إِلَهَ إِلَّا اللَّهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، لَا إِلَهَ إِلَّا اللَّهُ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ.',
    translation: {
      fr: 'Nulle divinité sauf Allah, Allah est Grand ; Seul sans associé, à Lui la royauté et la louange, et nulle force ni puissance qu’en Allah.',
      en: 'None has the right to be worshipped except Allah, Allah is Greatest; alone without partner, to Him belong dominion and praise, and there is no might nor power except with Allah.',
    },
    count: 3,
    virtue: {
      ar: 'من قالهن عند مرضه أو في يومه لقّنه الله إياهن عند الموت ولم تمسه النار بإذن الله.',
      fr: 'Formule complète de Tawhid et d’espérance au quotidien.',
      en: 'A comprehensive combination of Tawhid and reliance on Allah.',
    },
    source: { ar: 'سنن الترمذي والنسائي · صحيح', fr: 'At-Tirmidhi & An-Nasa’i', en: 'At-Tirmidhi & An-Nasa’i' },
  },
  {
    id: 'mx-2',
    category: 'mixed',
    title: { ar: 'ذكر اللسان الخفيف الثقيل في الميزان', fr: 'Paroles légères sur la langue, lourdes sur la balance', en: 'Light on the Tongue, Heavy on the Scale' },
    text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ.',
    translation: {
      fr: 'Gloire et louange à Allah, Gloire à Allah l’Immense.',
      en: 'Glory and praise be to Allah; Glory be to Allah, the Supreme.',
    },
    count: 10,
    virtue: {
      ar: 'كلمتان خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن.',
      fr: 'Deux paroles aimées du Tout-Miséricordieux.',
      en: 'Two phrases beloved to the Most Merciful and heavy on the scale.',
    },
    source: { ar: 'متفق عليه (البخاري ومسلم)', fr: 'Al-Boukhari & Mouslim', en: 'Bukhari & Muslim' },
  },
  {
    id: 'mx-3',
    category: 'mixed',
    title: { ar: 'الاستغفار الجامع الماحي للذنوب', fr: 'Demande de pardon majeure', en: 'Comprehensive Istighfar for Forgiveness' },
    text: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ.',
    translation: {
      fr: 'Je demande pardon à Allah l’Immense, Celui hors Qui il n’y a nulle divinité, le Vivant, le Subsistant, et je me repens à Lui.',
      en: 'I seek forgiveness from Allah the Almighty, besides Whom there is no deity, the Ever-Living, the Sustainer, and I repent to Him.',
    },
    count: 3,
    virtue: {
      ar: 'من قالها ثلاثاً غفرت ذنوبه وإن كان قد فرّ من الزحف.',
      fr: 'Source immense de pardon et de renouveau spirituel.',
      en: 'Reciting it brings immense forgiveness and fresh spiritual clarity.',
    },
    source: { ar: 'أبو داود والترمذي والحاكم', fr: 'Abou Dawoud & At-Tirmidhi', en: 'Abu Dawud & At-Tirmidhi' },
  },
  {
    id: 'mx-4',
    category: 'mixed',
    title: { ar: 'الصلاة الإبراهيمية الكاملة', fr: 'Prière Ibrahimienne complète', en: 'Complete Ibrahimiyyah Salawat' },
    text: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ.',
    translation: {
      fr: 'Ô Allah, accorde Tes prières et bénédictions à Mouhammad et sa famille comme Tu les as accordées à Ibrahim et sa famille.',
      en: 'O Allah, send grace, honor, and blessings upon Muhammad and his family as You did upon Ibrahim and his family.',
    },
    count: 3,
    virtue: {
      ar: 'أفضل صيغ الصلاة على النبي ﷺ وأكثرها بركة في تفريج الهموم وغفران الذنوب.',
      fr: 'La meilleure formule de prière sur le Prophète ﷺ.',
      en: 'The finest formula for sending peace and blessings upon the Prophet ﷺ.',
    },
    source: { ar: 'متفق عليه', fr: 'Al-Boukhari & Mouslim', en: 'Bukhari & Muslim' },
  },
  {
    id: 'mx-5',
    category: 'mixed',
    title: { ar: 'دعاء الهداية والتقوى والعفاف والغنى', fr: 'Demande de guidée, piété, chasteté et suffisance', en: 'Supplication for Guidance, Piety & Contentment' },
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى.',
    translation: {
      fr: 'Ô Allah, je Te demande la guidée, la piété, la pudeur et la suffisance morale et matérielle.',
      en: 'O Allah, I ask You for guidance, piety, chastity, and contentment of soul.',
    },
    count: 3,
    virtue: {
      ar: 'يجمع خيري الدين والدنيا في أربع كلمات نبوية موجزة.',
      fr: 'Réunit en quatre mots le bien de la foi et celui de la vie.',
      en: 'Unites worldly and spiritual wellbeing in four Prophetic words.',
    },
    source: { ar: 'صحيح مسلم', fr: 'Sahih Mouslim', en: 'Sahih Muslim' },
  },
  {
    id: 'mx-6',
    category: 'mixed',
    title: { ar: 'جوامع الثبات على الدين والقلب', fr: 'Constance du cœur et de la foi', en: 'Steadfastness of Heart & Faith' },
    text: 'يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ، اللَّهُمَّ مُصَرِّفَ الْقُلُوبِ صَرِّفْ قُلُوبَنَا عَلَى طَاعَتِكَ.',
    translation: {
      fr: 'Ô Toi qui retournes les cœurs, affermis mon cœur sur Ta religion et oriente nos cœurs vers Ton obéissance.',
      en: 'O Turner of hearts, keep my heart firm upon Your religion and direct our hearts toward Your obedience.',
    },
    count: 3,
    virtue: {
      ar: 'أكثر دعاء كان يدعو به رسول الله ﷺ لثبات القلب وصفاء الإيمان.',
      fr: 'L’une des invocations les plus fréquentes du Prophète ﷺ.',
      en: 'Among the most frequent supplications of the Prophet ﷺ.',
    },
    source: { ar: 'صحيح مسلم والترمذي', fr: 'Mouslim & At-Tirmidhi', en: 'Muslim & At-Tirmidhi' },
  },
  {
    id: 'mx-7',
    category: 'mixed',
    title: { ar: 'التهليل المضاعف (مائة حسنة وعتق عشر رقاب)', fr: 'Tahlil complet de protection', en: 'Multiplied Reward Tahlil' },
    text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.',
    translation: {
      fr: 'Il n’y a de divinité qu’Allah, Seul sans associé ; à Lui la royauté et la louange, et Il est Omnipotent.',
      en: 'There is no deity except Allah alone; to Him belong dominion and praise, and He is over all things competent.',
    },
    count: 10,
    virtue: {
      ar: 'من قالها عشراً كان كمن أعتق أربعة أنفس من ولد إسماعيل، ومن قالها مائة كانت حرزاً من الشيطان.',
      fr: 'Protection spirituelle et immense récompense tout au long du jour.',
      en: 'Brings immense daily protection against Shaytan and abundant reward.',
    },
    source: { ar: 'متفق عليه', fr: 'Al-Boukhari & Mouslim', en: 'Bukhari & Muslim' },
  },
  {
    id: 'mx-8',
    category: 'mixed',
    title: { ar: 'الذكر المضاعف بأعداد المخلوقات', fr: 'Glorification multipliée', en: 'Multiplied Praise by Creation’s Measure' },
    text: 'سُبْحَانَ اللَّهِ عَدَدَ مَا خَلَقَ، سُبْحَانَ اللَّهِ مِلْءَ مَا خَلَقَ، سُبْحَانَ اللَّهِ عَدَدَ مَا فِي الْأَرْضِ وَالسَّمَاءِ، سُبْحَانَ اللَّهِ مِلْءَ مَا فِي الْأَرْضِ وَالسَّمَاءِ، وَالْحَمْدُ لِلَّهِ مِثْلُ ذَلِكَ، وَاللَّهُ أَكْبَرُ مِثْلُ ذَلِكَ.',
    translation: {
      fr: 'Gloire à Allah autant et à la mesure de toute Sa création sur terre et aux cieux ; louange et grandeur à Allah de même.',
      en: 'Glory, praise, and greatness be to Allah equal to the count and fullness of everything in earth and heavens.',
    },
    count: 1,
    virtue: {
      ar: 'علّمها النبي ﷺ أبا أمامة حين رآه يكثر الذكر، فهي تعدل ذكراً طويلاً مضاعفاً.',
      fr: 'Enseigné par le Prophète ﷺ à Abou Oumamah pour démultiplier les louanges.',
      en: 'Taught by the Prophet ﷺ to Abu Umamah as multiplied praise.',
    },
    source: { ar: 'صحيح النسائي وابن خزيمة', fr: 'An-Nasa’i · Sahih', en: 'An-Nasa’i · Sahih' },
  },
  {
    id: 'mx-9',
    category: 'mixed',
    title: { ar: 'التعوذ الجامع من فتن الحياة والمال', fr: 'Refuge complet contre les troubles', en: 'Comprehensive Refuge from Trials' },
    text: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ.',
    translation: {
      fr: 'Ô Allah, je cherche refuge auprès de Toi contre le souci, la tristesse, l’incapacité, la paresse, l’avarice, la lâcheté, le poids des dettes et l’oppression.',
      en: 'O Allah, I seek refuge in You from worry, grief, helplessness, laziness, stinginess, cowardice, heavy debt, and being overpowered.',
    },
    count: 1,
    virtue: {
      ar: 'ثمانية أمور تعوّذ منها النبي ﷺ لإصلاح النفس والرزق والعزيمة.',
      fr: 'Huit protections prophétiques pour la sérénité et le courage.',
      en: 'Eight Prophetic shields for mental clarity, courage, and livelihood.',
    },
    source: { ar: 'صحيح البخاري', fr: 'Sahih Al-Boukhari', en: 'Sahih al-Bukhari' },
  },
  {
    id: 'mx-10',
    category: 'mixed',
    title: { ar: 'طلب العلم النافع والرزق الطيب والعمل المتقبل', fr: 'Savoir utile, subsistance pure et œuvres acceptées', en: 'Useful Knowledge, Pure Provision & Accepted Deeds' },
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا.',
    translation: {
      fr: 'Ô Allah, je Te demande un savoir utile, une subsistance licite et pure, et une œuvre agréée.',
      en: 'O Allah, I ask You for beneficial knowledge, good pure provision, and deeds accepted by You.',
    },
    count: 1,
    virtue: {
      ar: 'ثلاثية البركة في كل يوم بعد الفجر وسائر الأوقات.',
      fr: 'La trilogie bénie pour le savoir, les ressources et les actions.',
      en: 'The blessed daily triad for knowledge, livelihood, and deeds.',
    },
    source: { ar: 'سنن ابن ماجه وأحمد · صحيح', fr: 'Ibn Majah & Ahmad', en: 'Ibn Majah & Ahmad' },
  },
  {
    id: 'mx-11',
    category: 'mixed',
    title: { ar: 'جوامع الخير كله في الدارين', fr: 'Demande de tout bien et protection contre tout mal', en: 'Asking for All Good & Refuge from All Evil' },
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنَ الْخَيْرِ كُلِّهِ عَاجِلِهِ وَآجِلِهِ مَا عَلِمْتُ مِنْهُ وَمَا لَمْ أَعْلَمْ، وَأَعُوذُ بِكَ مِنَ الشَّرِّ كُلِّهِ عَاجِلِهِ وَآجِلِهِ مَا عَلِمْتُ مِنْهُ وَمَا لَمْ أَعْلَمْ.',
    translation: {
      fr: 'Ô Allah, je Te demande tout bien présent et futur, connu ou inconnu, et cherche refuge auprès de Toi contre tout mal présent et futur.',
      en: 'O Allah, I ask You for all good, sooner or later, known or unknown, and seek refuge from all evil, sooner or later.',
    },
    count: 1,
    virtue: {
      ar: 'علّمه النبي ﷺ لأم المؤمنين عائشة رضي الله عنها قائلاً: «عليكِ بالجوامع الكوامل».',
      fr: 'Enseigné à Aïcha comme la synthèse complète du bien.',
      en: 'Taught to Aishah (RA) as the all-encompassing supplication.',
    },
    source: { ar: 'ابن ماجه وأحمد · صحيح', fr: 'Ibn Majah & Ahmad', en: 'Ibn Majah & Ahmad' },
  },
  {
    id: 'mx-12',
    category: 'mixed',
    title: { ar: 'الذكر عند نزول المصيبة أو الهم العارض', fr: 'Patience et espérance dans l’épreuve', en: 'Patience & Hope When Tested' },
    text: 'إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ، اللَّهُمَّ أْجُرْنِي فِي مُصِيبَتِي وَأَخْلِفْ لِي خَيْرًا مِنْهَا.',
    translation: {
      fr: 'À Allah nous appartenons et à Lui nous retournons. Ô Allah, récompense-moi dans mon épreuve et remplace-la par quelque chose de meilleur.',
      en: 'Indeed we belong to Allah and to Him we return. O Allah, reward me in my affliction and replace it with something better.',
    },
    count: 1,
    virtue: {
      ar: 'ما من عبد تصيبه مصيبة فيقولها إلا آجره الله في مصيبته وأخلف له خيراً منها.',
      fr: 'Promesse divine d’une récompense et d’un remplacement meilleur.',
      en: 'Allah rewards the patient believer and replaces hardship with better.',
    },
    source: { ar: 'صحيح مسلم', fr: 'Sahih Mouslim', en: 'Sahih Muslim' },
  },
];

export const TASBEEH_PRESETS: TasbeehPreset[] = [
  {
    id: 'subhanallah',
    text: 'سُبْحَانَ اللَّهِ',
    translation: { fr: 'Gloire à Allah', en: 'Glory be to Allah' },
    defaultTarget: 33,
    virtue: {
      ar: 'كلمة خفيفة على اللسان ثقيلة في الميزان',
      fr: 'Légère sur la langue, lourde dans la balance',
      en: 'Light on the tongue, heavy on the scale',
    },
  },
  {
    id: 'alhamdulillah',
    text: 'الْحَمْدُ لِلَّهِ',
    translation: { fr: 'Louange à Allah', en: 'Praise be to Allah' },
    defaultTarget: 33,
    virtue: {
      ar: 'الحمد لله تملأ الميزان شكراً ونعمة',
      fr: 'Remplit la balance de gratitude',
      en: 'Fills the scale with gratitude',
    },
  },
  {
    id: 'allahuakbar',
    text: 'اللَّهُ أَكْبَرُ',
    translation: { fr: 'Allah est le Plus Grand', en: 'Allah is the Greatest' },
    defaultTarget: 33,
    virtue: {
      ar: 'تعظيم الله فوق كل شيء في القلوب',
      fr: 'Magnifier Allah au-dessus de toute chose',
      en: 'Magnifying Allah above all else',
    },
  },
  {
    id: 'istighfar',
    text: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ',
    translation: { fr: 'Je demande pardon à Allah et me repens à Lui', en: 'I seek Allah’s forgiveness and repent to Him' },
    defaultTarget: 100,
    virtue: {
      ar: 'من لزم الاستغفار جعل الله له من كل هم فرجاً',
      fr: 'Source de soulagement face à tout souci',
      en: 'Brings relief from every distress',
    },
  },
  {
    id: 'tahlil',
    text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
    translation: { fr: 'Nulle divinité sauf Allah, Seul sans associé', en: 'There is no deity except Allah alone' },
    defaultTarget: 100,
    virtue: {
      ar: 'أفضل الذكر لا إله إلا الله',
      fr: 'La meilleure formule de rappel',
      en: 'The best form of remembrance',
    },
  },
  {
    id: 'salawat',
    text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
    translation: { fr: 'Paix et bénédictions sur notre Prophète Mouhammad', en: 'Peace and blessings upon Prophet Muhammad' },
    defaultTarget: 10,
    virtue: {
      ar: 'من صلى عليّ صلاة صلى الله عليه بها عشراً',
      fr: 'Une bénédiction envoyée en attire dix en retour',
      en: 'One blessing sent brings ten in return',
    },
  },
  {
    id: 'hawqala',
    text: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    translation: { fr: 'Il n’y a de force ni de puissance qu’en Allah', en: 'There is no might nor power except with Allah' },
    defaultTarget: 33,
    virtue: {
      ar: 'كنز من كنوز الجنة',
      fr: 'Un trésor parmi les trésors du Paradis',
      en: 'A treasure from the treasures of Paradise',
    },
  },
];

export const QUICK_REMINDER_PHRASES: {
  text: string;
  source: string;
  categoryLabel?: string;
  subVerse?: string;
}[] = [
  {
    text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    source: 'متفق عليه · Bukhari & Muslim',
    categoryLabel: 'تسبيح وتحميد',
    subVerse: 'كلمتان خفيفتان على اللسان ثقيلتان في الميزان حبيبتان إلى الرحمن.',
  },
  {
    text: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ',
    source: 'كنز من كنوز الجنة',
    categoryLabel: 'توكل وتفويض',
    subVerse: 'استعن بالله في كل أمرك وتوكل عليه ولا تعجز.',
  },
  {
    text: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ',
    source: 'رواه أبو داود',
    categoryLabel: 'الاستغفار',
    subVerse: 'من لزم الاستغفار جعل الله له من كل ضيق مخرجاً ومن كل هم فرجاً.',
  },
  {
    text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
    source: 'الصلاة على النبي ﷺ',
    categoryLabel: 'الصلاة على النبي ﷺ',
    subVerse: 'من صلى عليَّ صلاة صلى الله عليه بها عشراً.',
  },
  {
    text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    source: 'متفق عليه',
    categoryLabel: 'توحيد وذكر',
    subVerse: 'حرز من الشيطان ورفعة مائة درجة في اليوم.',
  },
  {
    text: 'رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
    source: 'سورة الإسراء: 24',
    categoryLabel: 'بر الوالدين',
    subVerse: 'تذكر الدعاء لوالديك أحياءً وأمواتاً وبِرّهما بكلمة طيبة.',
  },
  {
    text: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    source: 'سورة الرعد: 28',
    categoryLabel: 'آية قرآنية',
    subVerse: 'املأ يومك بذكر الله تسكن روحك ويطمئن قلبك.',
  },
  {
    text: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۞ إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    source: 'سورة الشرح: 5–6',
    categoryLabel: 'آية قرآنية',
    subVerse: 'بشارة ربانية بأن كل ضيق يعقبه فرج ويسر قريب.',
  },
  {
    text: 'وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا ۞ وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ',
    source: 'سورة الطلاق: 2–3',
    categoryLabel: 'آية قرآنية',
    subVerse: 'تقوى الله مفتاح الفرج والرزق المبارك من أبواب لا تُحصى.',
  },
  {
    text: 'وَتَوَكَّلْ عَلَى الْحَيِّ الَّذِي لَا يَمُوتُ وَسَبِّحْ بِحَمْدِهِ',
    source: 'سورة الفرقان: 58',
    categoryLabel: 'آية قرآنية',
    subVerse: 'من توكل على الله كفاه وهداه وأصلح شأنه كله.',
  },
  {
    text: 'قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ',
    source: 'سورة الزمر: 53',
    categoryLabel: 'آية قرآنية',
    subVerse: 'باب التوبة والرحمة مفتوح دائماً فلا ييأس مؤمن من عفو ربه.',
  },
  {
    text: '«مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا، سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ»',
    source: 'صحيح مسلم: 2699',
    categoryLabel: 'حديث شريف',
    subVerse: 'اطلب العلم النافع ولو بآية أو مسألة تتعلمها اليوم.',
  },
  {
    text: '«أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ»',
    source: 'متفق عليه · البخاري: 6464',
    categoryLabel: 'حديث شريف',
    subVerse: 'داوم على وردك اليومي من القرآن والذكر ولو كان يسيراً.',
  },
  {
    text: '«خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ»',
    source: 'صحيح البخاري: 5027',
    categoryLabel: 'حديث شريف',
    subVerse: 'اجعل لك حصة يومية ثابتة مع كتاب الله تلاوة وتدبراً.',
  },
  {
    text: '«اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ، وَأَتْبِعِ السَّيِّئَةَ الْحَسَنَةَ تَمْحُهَا، وَخَالِقِ النَّاسَ بِخُلُقٍ حَسَنٍ»',
    source: 'رواه الترمذي: 1987',
    categoryLabel: 'حديث شريف',
    subVerse: 'وصية نبوية جامعة للسر والعلانية وحسن التعامل مع الناس.',
  },
  {
    text: 'حافظ على ركعتَي صلاة الضحى ولو بأربع دقائق؛ فإنها صدقة عن كل سُلامى من بدنك',
    source: 'صحيح مسلم: 720',
    categoryLabel: 'صلاة الضحى',
    subVerse: 'وقت الضحى يبدأ بعد شروق الشمس بـ 20 دقيقة وحتى قبيل الظهر.',
  },
  {
    text: '«تَسَحَّرُوا فَإِنَّ فِي السَّحُورِ بَرَكَةً» — أحْيِ سنة السحور والاستغفار بالأسحار',
    source: 'متفق عليه · البخاري: 1923',
    categoryLabel: 'تنبيه رمضان · السحور',
    subVerse: 'أفضل وقت للدعاء المستجاب والاستغفار قبيل الإمساك والفجر.',
  },
  {
    text: '«ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ»',
    source: 'رواه أبو داود: 2357',
    categoryLabel: 'تنبيه رمضان · الإفطار',
    subVerse: 'للصائم عند فطره دعوة لا تُرد فأكثر من الدعاء لك ولأهلك.',
  },
  {
    text: '«مَنْ قَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ»',
    source: 'متفق عليه · البخاري: 37',
    categoryLabel: 'تنبيه رمضان · التراويح',
    subVerse: 'حافظ على صلاة التراويح والوتر بقلب حاضر وخشوع.',
  },
  {
    text: '«اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي» — دعاء العشر الأواخر وليلة القدر',
    source: 'رواه الترمذي: 3513',
    categoryLabel: 'رمضان · ليلة القدر',
    subVerse: 'إِنَّا أَنزَلْنَاهُ فِي لَيْلَةِ الْقَدْرِ · القدر: 1–5.',
  },
  {
    text: 'تذكير الصيام التطوعي: صيام الإثنين والخميس والأيام البيض (13-14-15) يباعد الوجه عن النار سبعين خريفاً',
    source: 'متفق عليه · مسلم: 1153',
    categoryLabel: 'سنن الصيام',
    subVerse: 'تُعرض الأعمال يوم الإثنين والخميس فيُحب الصائم أن يُعرض عمله وهو صائم.',
  },
  {
    text: 'اقرأ سورة الكهف يوم الجمعة، وأكثر من الصلاة على النبي ﷺ وتحرَّ ساعة الاستجابة قبل المغرب',
    source: 'سنن يوم الجمعة',
    categoryLabel: 'سنن الجمعة',
    subVerse: 'نور ما بين الجمعتين لمن قرأ سورة الكهف.',
  },
  {
    text: 'تذكير صحي وإيماني: اشرب كأس ماء، أرح عينيك من الشاشة دقيقة، واذكر الله قائماً وقاعداً',
    source: 'سورة آل عمران: 191',
    categoryLabel: 'راحة وعافية',
    subVerse: 'إن لبدنك عليك حقاً وإن لعينك عليك حقاً.',
  },
  {
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    source: 'رواه ابن ماجه: 925',
    categoryLabel: 'العلم والرزق',
    subVerse: 'دعاء نبوي جامع يُقال بعد صلاة الفجر وعند بدء العمل أو الدراسة.',
  },
  {
    text: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
    source: 'سورة آل عمران: 173',
    categoryLabel: 'آية قرآنية · طمأنينة',
    subVerse: 'تفويض الأمر لله يفتح أبواب السكينة والكفاية في كل شدة.',
  },
  {
    text: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    source: 'سورة البقرة: 201',
    categoryLabel: 'دعاء قرآني جامع',
    subVerse: 'كان من أكثر دعاء النبي ﷺ في السفر والحضر.',
  },
  {
    text: 'لَا إِلَهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
    source: 'سورة الأنبياء: 87',
    categoryLabel: 'دعاء الكرب والفرج',
    subVerse: 'ما دعا بها مسلم في شيء قط إلا استجاب الله له.',
  },
  {
    text: 'وَقُل رَّبِّ زِدْنِي عِلْمًا',
    source: 'سورة طه: 114',
    categoryLabel: 'آية قرآنية · علم',
    subVerse: 'استثمر 10 دقائق اليوم في تعلم آية أو تفسير أو معلومة نافعة.',
  },
  {
    text: 'إِنَّ اللَّهَ وَمَلَائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ ۚ يَا أَيُّهَا الَّذِينَ آمَنُوا صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيمًا',
    source: 'سورة الأحزاب: 56',
    categoryLabel: 'الصلاة على النبي ﷺ',
    subVerse: 'الإكثار من الصلاة والسلام على رسول الله ﷺ يكفي الهم ويغفر الذنب.',
  },
  {
    text: '«مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ، وَمَا زَادَ اللَّهُ عَبْدًا بِعَفْوٍ إِلَّا عِزًّا»',
    source: 'صحيح مسلم: 2588',
    categoryLabel: 'حديث شريف · صدقة وعفو',
    subVerse: 'الكلمة الطيبة والابتسامة في وجه أخيك صدقة جارية.',
  },
  {
    text: '«الدُّعَاءُ هُوَ الْعِبَادَةُ» — ارفع يديك ولو بدعوة صادقة دقيقة واحدة',
    source: 'رواه الترمذي: 3247',
    categoryLabel: 'حديث شريف · دعاء',
    subVerse: 'بين الأذان والإقامة دعوة لا تُرد، اغتنمها قبل كل صلاة.',
  },
  {
    text: '«مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ، وَالْحَسَنَةُ بِعَشْرِ أَمْثَالِهَا»',
    source: 'رواه الترمذي: 2910',
    categoryLabel: 'حديث شريف · القرآن',
    subVerse: 'قراءة صفحة واحدة من المصحف لا تستغرق أكثر من دقيقتين وتضاعف الأجر.',
  },
  {
    text: 'يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ',
    source: 'رواه الترمذي: 2140',
    categoryLabel: 'دعاء الثبات',
    subVerse: 'كان هذا أكثر دعاء النبي ﷺ طلباً للثبات والهداية.',
  },
  {
    text: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ الْوَهَّابُ',
    source: 'سورة آل عمران: 8',
    categoryLabel: 'آية قرآنية · هداية',
    subVerse: 'دعاء الراسخين في العلم لطلب الثبات والرحمة.',
  },
  {
    text: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ',
    source: 'رواه أبو داود: 1522',
    categoryLabel: 'أدعية دبر الصلوات',
    subVerse: 'وصية النبي ﷺ لمعاذ بن جبل ألا يدعها دبر كل صلاة مكتوبة.',
  },
  {
    text: 'سَيِّدُ الْاِسْتِغْفَارِ: اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ...',
    source: 'صحيح البخاري: 6306',
    categoryLabel: 'سيد الاستغفار',
    subVerse: 'من قالها صباحاً أو مساءً موقناً بها كان من أهل الجنة.',
  },
  {
    text: '«ثَلَاثُ دَعَوَاتٍ مُسْتَجَابَاتٌ: دَعْوَةُ الصَّائِمِ، وَدَعْوَةُ الْمَظْلُومِ، وَدَعْوَةُ الْمُسَافِرِ»',
    source: 'رواه البيهقي',
    categoryLabel: 'تنبيه رمضان · الصيام',
    subVerse: 'لا تنس الدعاء للأمة والوالدين والمرضى أثناء صيامك.',
  },
  {
    text: '«رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا»',
    source: 'رواه أبو داود: 5072',
    categoryLabel: 'أذكار الصباح والمساء',
    subVerse: 'من قالها 3 مرات صباحاً ومساءً كان حقاً على الله أن يرضيه.',
  },
  {
    text: 'تذكير المشي والذكر: خصّص 15 دقيقة مشياً هادئاً مع التسبيح والاستغفار لنشاط القلب والروح',
    source: 'تذكير صحي وإيماني',
    categoryLabel: 'حركة وذكر',
    subVerse: 'اجعل خطواتك اليومية شاهدة لك بالخير والصحة.',
  },
];

export function stripTashkeel(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase()
    .trim();
}

export type DigitStyle = 'french' | 'arabic';

export const DIGIT_STYLE_STORAGE_KEY = 'maalem_digit_style';
export const DIGIT_STYLE_SYNC_EVENT = 'maalem-digit-style-sync';

export function getDigitStyle(): DigitStyle {
  try {
    const saved = localStorage.getItem(DIGIT_STYLE_STORAGE_KEY);
    return saved === 'arabic' ? 'arabic' : 'french';
  } catch {
    return 'french';
  }
}

export function setDigitStyle(style: DigitStyle): void {
  try {
    localStorage.setItem(DIGIT_STYLE_STORAGE_KEY, style);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(DIGIT_STYLE_SYNC_EVENT));
    }
  } catch {
    // ignore storage errors
  }
}

export function formatDigits(num: number | string): string {
  const str = String(num);
  return str.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}
