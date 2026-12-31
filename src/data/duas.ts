import { SupplicationItem } from '../types';

export const SUPPLICATIONS_DATA: SupplicationItem[] = [
  // ================= أدعية قرآنية =================
  {
    id: 'dua-q-1',
    kind: 'quranic',
    title: {
      ar: 'ربنا آتنا في الدنيا حسنة',
      fr: 'Le bien dans ce monde et l’au-delà',
      en: 'Good in this world and the Hereafter',
    },
    text: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ.',
    translation: {
      fr: '« Seigneur ! Accorde-nous une belle part ici-bas, et une belle part dans l’au-delà, et protège-nous du châtiment du Feu. »',
      en: '"Our Lord, give us in this world [that which is] good and in the Hereafter [that which is] good and protect us from the punishment of the Fire."',
    },
    benefit: {
      ar: 'من أكثر الأدعية التي كان يدعو بها النبي ﷺ، وهو دعاء جامع لخير الدنيا والآخرة.',
      fr: 'L’invocation la plus fréquente du Prophète ﷺ, réunissant tous les biens des deux mondes.',
      en: 'The most frequent supplication of the Prophet ﷺ, encompassing all good in both worlds.',
    },
    source: {
      ar: 'سورة البقرة: 201',
      fr: 'Sourate Al-Baqarah : 201',
      en: 'Surah Al-Baqarah: 201',
    },
  },
  {
    id: 'dua-q-2',
    kind: 'quranic',
    title: {
      ar: 'ربنا لا تزغ قلوبنا',
      fr: 'Affermissement du cœur sur la guidée',
      en: 'Steadfastness of the heart',
    },
    text: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً ۚ إِنَّكَ أَنْتَ الْوَهَّابُ.',
    translation: {
      fr: '« Seigneur ! Ne laisse pas dévier nos cœurs après que Tu nous aies guidés ; et accorde-nous Ta miséricorde. C’est Toi, certes, le Grand Donateur ! »',
      en: '"Our Lord, let not our hearts deviate after You have guided us and grant us from Yourself mercy. Indeed, You are the Bestower."',
    },
    benefit: {
      ar: 'سؤال الله الثبات على الحق والهداية والرحمة.',
      fr: 'Demander à Allah la constance sur la vérité et Sa miséricorde.',
      en: 'Asking Allah for steadfastness upon guidance and His mercy.',
    },
    source: {
      ar: 'سورة آل عمران: 8',
      fr: 'Sourate Al-Imran : 8',
      en: 'Surah Al-Imran: 8',
    },
  },
  {
    id: 'dua-q-3',
    kind: 'quranic',
    title: {
      ar: 'رب اشرح لي صدري',
      fr: 'Ouverture du cœur et facilité',
      en: 'Expansion of the chest and ease',
    },
    text: 'رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي ۝ وَاحْلُلْ عُقْدَةً مِنْ لِسَانِي ۝ يَفْقَهُوا قَوْلِي.',
    translation: {
      fr: '« Seigneur, ouvre-moi ma poitrine, facilite ma mission, et dénoue un nœud en ma langue, afin qu’ils comprennent mes paroles. »',
      en: '"My Lord, expand for me my breast, ease for me my task, and untie the knot from my tongue that they may understand my speech."',
    },
    benefit: {
      ar: 'دعاء نبي الله موسى عليه السلام لطلب انشراح الصدر وتيسير الأمور وفصاحة البيان.',
      fr: 'Invocation du prophète Moussa pour la sérénité, la facilité et l’éloquence.',
      en: 'Supplication of Prophet Musa for peace of heart, ease in affairs, and clarity.',
    },
    source: {
      ar: 'سورة طه: 25-28',
      fr: 'Sourate Ta-Ha : 25-28',
      en: 'Surah Ta-Ha: 25-28',
    },
  },
  {
    id: 'dua-q-4',
    kind: 'quranic',
    title: {
      ar: 'ربنا هب لنا من أزواجنا وذرياتنا',
      fr: 'Bénédiction pour la famille et la descendance',
      en: 'Blessing for spouse and offspring',
    },
    text: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا.',
    translation: {
      fr: '« Seigneur, donne-nous, en nos épouses et nos descendants, la joie des yeux, et fais de nous un guide pour les pieux. »',
      en: '"Our Lord, grant us from among our wives and offspring comfort to our eyes and make us an example for the righteous."',
    },
    benefit: {
      ar: 'من أدعية عباد الرحمن لصلاح الأهل والأبناء والذرية.',
      fr: 'Invocation pour la droiture et la bénédiction de toute la famille.',
      en: 'A Quranic prayer for righteous, joyful families and descendants.',
    },
    source: {
      ar: 'سورة الفرقان: 74',
      fr: 'Sourate Al-Furqan : 74',
      en: 'Surah Al-Furqan: 74',
    },
  },
  {
    id: 'dua-q-5',
    kind: 'quranic',
    title: {
      ar: 'رب ارحمهما كما ربياني صغيرا',
      fr: 'Miséricorde pour les parents',
      en: 'Mercy upon parents',
    },
    text: 'رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا.',
    translation: {
      fr: '« Seigneur, fais-leur à tous deux miséricorde comme ils m’ont élevé tout petit. »',
      en: '"My Lord, have mercy upon them as they brought me up [when I was] small."',
    },
    benefit: {
      ar: 'من أبرّ الأدعية للوالدين أحياءً وأمواتاً.',
      fr: 'Prière de piété filiale pour les parents, vivants ou disparus.',
      en: 'A blessed supplication for one’s parents, living or deceased.',
    },
    source: {
      ar: 'سورة الإسراء: 24',
      fr: 'Sourate Al-Isra : 24',
      en: 'Surah Al-Isra: 24',
    },
  },
  {
    id: 'dua-q-6',
    kind: 'quranic',
    title: {
      ar: 'رب زدني علما',
      fr: 'Demande de savoir utile',
      en: 'Increase in knowledge',
    },
    text: 'رَبِّ زِدْنِي عِلْمًا.',
    translation: {
      fr: '« Ô mon Seigneur, accrois mes connaissances ! »',
      en: '"My Lord, increase me in knowledge."',
    },
    benefit: {
      ar: 'لم يأمر الله نبيه بطلب الزيادة من شيء إلا من العلم النافع.',
      fr: 'La seule chose dont Allah a ordonné à Son Prophète de demander l’augmentation est le savoir.',
      en: 'The only increase Allah commanded His Prophet to ask for is beneficial knowledge.',
    },
    source: {
      ar: 'سورة طه: 114',
      fr: 'Sourate Ta-Ha : 114',
      en: 'Surah Ta-Ha: 114',
    },
  },

  // ================= أدعية نبوية =================
  {
    id: 'dua-p-1',
    kind: 'prophetic',
    title: {
      ar: 'اللهم إني أسألك الهدى والتقى',
      fr: 'Guidée, piété, chasteté et richesse du cœur',
      en: 'Guidance, piety, chastity, and contentment',
    },
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى، وَالتُّقَى، وَالْعَفَافَ، وَالْغِنَى.',
    translation: {
      fr: '« Ô Allah, je Te demande la guidée, la piété, la chasteté et la suffisance. »',
      en: '"O Allah, I ask You for guidance, piety, chastity, and self-sufficiency."',
    },
    benefit: {
      ar: 'دعاء نبوي مختصر يجمع صلاح الدين والدنيا وعزة النفس.',
      fr: 'Une invocation concise réunissant la rectitude spirituelle et la dignité.',
      en: 'A concise prophetic dua combining spiritual integrity and contentment.',
    },
    source: {
      ar: 'رواه مسلم',
      fr: 'Rapporté par Muslim',
      en: 'Sahih Muslim',
    },
  },
  {
    id: 'dua-p-2',
    kind: 'prophetic',
    title: {
      ar: 'اللهم أصلح لي ديني ودنياي',
      fr: 'Réforme de la religion, du monde et de l’au-delà',
      en: 'Rectification of religion, worldly life, and Hereafter',
    },
    text: 'اللَّهُمَّ أَصْلِحْ لِي دِينِي الَّذِي هُوَ عِصْمَةُ أَمْرِي، وَأَصْلِحْ لِي دُنْيَايَ الَّتِي فِيهَا مَعَاشِي، وَأَصْلِحْ لِي آخِرَتِي الَّتِي فِيهَا مَعَادِي، وَاجْعَلِ الْحَيَاةَ زِيَادَةً لِي فِي كُلِّ خَيْرٍ، وَاجْعَلِ الْمَوْتَ رَاحَةً لِي مِنْ كُلِّ شَرٍّ.',
    translation: {
      fr: '« Ô Allah, réforme ma religion qui est ma sauvegarde, réforme ma vie d’ici-bas où se trouve ma subsistance, et réforme mon au-delà qui est ma demeure finale... »',
      en: '"O Allah, set right my religion which is the safeguard of my affairs, set right my world wherein is my living, and set right my Hereafter to which is my return..."',
    },
    benefit: {
      ar: 'من جوامع الدعاء النبوي لصلاح الأحوال كلها.',
      fr: 'Invocation complète pour l’équilibre entre foi, vie quotidienne et au-delà.',
      en: 'A comprehensive prayer for harmony in faith, livelihood, and the Hereafter.',
    },
    source: {
      ar: 'رواه مسلم',
      fr: 'Rapporté par Muslim',
      en: 'Sahih Muslim',
    },
  },
  {
    id: 'dua-p-3',
    kind: 'prophetic',
    title: {
      ar: 'يا مقلب القلوب ثبت قلبي على دينك',
      fr: 'Affermissement du cœur sur la foi',
      en: 'Steadfastness upon religion',
    },
    text: 'يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ.',
    translation: {
      fr: '« Ô Celui qui retourne les cœurs, affermis mon cœur sur Ta religion. »',
      en: '"O Turner of the hearts, keep my heart firm upon Your religion."',
    },
    benefit: {
      ar: 'كان أكثر دعاء النبي ﷺ طلباً للثبات على الإيمان.',
      fr: 'Invocation très fréquente du Prophète ﷺ pour rester ferme dans la foi.',
      en: 'Frequently recited by the Prophet ﷺ to ask for steadfastness in faith.',
    },
    source: {
      ar: 'رواه الترمذي',
      fr: 'Rapporté par At-Tirmidhi',
      en: 'Jami` at-Tirmidhi',
    },
  },
  {
    id: 'dua-p-4',
    kind: 'prophetic',
    title: {
      ar: 'اللهم إني أسألك علماً نافعاً',
      fr: 'Savoir utile, subsistance licite et œuvre agréée',
      en: 'Beneficial knowledge, lawful provision, accepted deeds',
    },
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا.',
    translation: {
      fr: '« Ô Allah, je Te demande un savoir utile, une subsistance licite et des œuvres agréées. »',
      en: '"O Allah, I ask You for beneficial knowledge, goodly provision, and acceptable deeds."',
    },
    benefit: {
      ar: 'كان النبي ﷺ يقوله بعد السلام من صلاة الفجر كل يوم.',
      fr: 'Récité chaque matin après la prière de Fajr.',
      en: 'Recited by the Prophet ﷺ after the Fajr prayer every morning.',
    },
    source: {
      ar: 'رواه ابن ماجه',
      fr: 'Rapporté par Ibn Majah',
      en: 'Sunan Ibn Majah',
    },
  },
  {
    id: 'dua-p-5',
    kind: 'prophetic',
    title: {
      ar: 'اللهم اغفر لي ذنبي كله',
      fr: 'Pardon complet des péchés',
      en: 'Comprehensive forgiveness',
    },
    text: 'اللَّهُمَّ اغْفِرْ لِي ذَنْبِي كُلَّهُ، دِقَّهُ وَجِلَّهُ، وَأَوَّلَهُ وَآخِرَهُ، وَعَلَانِيَتَهُ وَسِرَّهُ.',
    translation: {
      fr: '« Ô Allah, pardonne-moi tous mes péchés : les petits comme les grands, les premiers comme les derniers, les apparents comme les cachés. »',
      en: '"O Allah, forgive all my sins, great and small, the first and the last, the open and the secret."',
    },
    benefit: {
      ar: 'دعاء عظيم في السجود والابتهال لطلب المغفرة الشاملة.',
      fr: 'Invocation précieuse durant la prosternation pour implorer le pardon total.',
      en: 'A profound supplication during prostration seeking complete forgiveness.',
    },
    source: {
      ar: 'رواه مسلم',
      fr: 'Rapporté par Muslim',
      en: 'Sahih Muslim',
    },
  },
  {
    id: 'dua-p-6',
    kind: 'prophetic',
    title: {
      ar: 'اللهم إني أعوذ بك من الهم والحزن',
      fr: 'Refuge contre l’anxiété et la tristesse',
      en: 'Refuge from anxiety, grief, and debt',
    },
    text: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ.',
    translation: {
      fr: '« Ô Allah, je cherche refuge auprès de Toi contre le souci et la tristesse, l’incapacité et la paresse, l’avarice et la lâcheté, le poids des dettes et la domination des hommes. »',
      en: '"O Allah, I seek refuge in You from anxiety and sorrow, weakness and laziness, miserliness and cowardice, the burden of debts and being overpowered by men."',
    },
    benefit: {
      ar: 'دعاء نبوي عظيم لتفريج الهم وقضاء الدَّين وتقوية العزيمة.',
      fr: 'Protection contre la détresse morale, la paresse et le fardeau des dettes.',
      en: 'Prophetic refuge against distress, sluggishness, and overwhelming debt.',
    },
    source: {
      ar: 'رواه البخاري',
      fr: 'Rapporté par Al-Boukhari',
      en: 'Sahih al-Bukhari',
    },
  },
];
