import { FatwaItem, Language } from '../types';

export interface ArkanPillarItem {
  id: string;
  title: Record<Language, string>;
  explanation: Record<Language, string>;
  evidence: Record<Language, string>;
  practicalBenefit: Record<Language, string>;
}

export interface ArkanSection {
  id: string;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  items: ArkanPillarItem[];
}

export type { AllahNameCategory, NameOfAllahEntry } from './namesOfAllah99';
export { NAMES_OF_ALLAH_99 as NAMES_OF_ALLAH_GEMS } from './namesOfAllah99';

export interface RuqyahItem {
  id: string;
  title: Record<Language, string>;
  arabicText: string;
  repeatCount: number;
  source: Record<Language, string>;
}

export const ARKAN_SECTIONS: ArkanSection[] = [
  {
    id: 'islam-pillars',
    title: {
      ar: 'أركان الإسلام الخمسة',
      fr: 'Les 5 Piliers de l’Islam',
      en: 'The Five Pillars of Islam',
    },
    subtitle: {
      ar: 'بني الإسلام على خمسٍ: أعمدة الدين الظاهرة التي ينبني عليها صلاح العبد واستقامته.',
      fr: 'Les cinq fondations pratiques sur lesquelles repose la soumission à Allah.',
      en: 'The five foundational acts upon which the believer’s submission to Allah stands.',
    },
    items: [
      {
        id: 'isl-1',
        title: { ar: 'الشهادتان (لا إله إلا الله محمد رسول الله)', fr: 'La Shahada (Attestation de foi)', en: 'The Two Testimonies of Faith' },
        explanation: {
          ar: 'إفراد الله تعالى بالعبادة قولاً وعملاً واعتقاداً، وتجريد المتابعة لرسوله محمد ﷺ في الشريعة والمنهج.',
          fr: 'N’adorer qu’Allah seul et suivre fidèlement le Messager Mouhammad ﷺ.',
          en: 'Worshipping Allah alone and faithfully following the guidance of Prophet Muhammad ﷺ.',
        },
        evidence: {
          ar: '«بُنِيَ الإِسْلَامُ عَلَى خَمْسٍ: شَهَادَةِ أَنْ لَا إِلَهَ إِلَّا اللهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللهِ...» — متفق عليه',
          fr: '« L’Islam est bâti sur cinq piliers : attester qu’il n’y a de divinité digne d’adoration qu’Allah... » — Boukhari & Mouslim',
          en: '"Islam is built upon five pillars: testifying that none is worthy of worship except Allah..." — Bukhari & Muslim',
        },
        practicalBenefit: {
          ar: 'تجديد النية وتصحيح التوحيد كل صباح عند النطق بأذكار التوحيد والابتعاد عن الشرك والرياء.',
          fr: 'Renouveler la sincérité chaque matin et purifier l’intention de toute ostentation.',
          en: 'Renew sincerity daily and guard the heart against showing off and minor shirk.',
        },
      },
      {
        id: 'isl-2',
        title: { ar: 'إقام الصلاة الخمس في أوقاتها', fr: 'L’accomplissement des 5 prières', en: 'Establishing the Five Daily Prayers' },
        explanation: {
          ar: 'أداء الصلوات الخمس كاملة الطهارة والخشوع والأركان والواجبات في وقتها؛ جماعة للرجال وفي وقتها للنساء.',
          fr: 'Observer les cinq prières quotidiennes avec recueillement, pureté et ponctualité.',
          en: 'Performing the five daily prayers on time with Wudu, tranquility, and full pillars.',
        },
        evidence: {
          ar: '﴿إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا﴾ — النساء ١٠٣',
          fr: '« La Salat demeure pour les croyants une prescription à des temps déterminés » — Coran 4:103',
          en: '"Indeed, prayer has been decreed upon the believers at specified times" — Quran 4:103',
        },
        practicalBenefit: {
          ar: 'ربط القلب بالله خمس مرات يومياً لتكون الصلاة راحةً للروح وحاجزاً عن الفحشاء والمنكر.',
          fr: 'Ancrer le cœur cinq fois par jour et trouver la sérénitude dans le rappel d’Allah.',
          en: 'Anchor the soul five times daily in remembrance and protection from sin.',
        },
      },
      {
        id: 'isl-3',
        title: { ar: 'إيتاء الزكاة المفروضة', fr: 'S’acquitter de la Zakat', en: 'Giving the Obligatory Zakat' },
        explanation: {
          ar: 'إخراج الحق الواجب في المال إذا بلغ النصاب وحال عليه الحول، وزكاة الفطر والزروع، تطهيراً للمال ومواساة للفقراء.',
          fr: 'Purifier ses biens en versant la part due aux ayants droit une fois le Nissab atteint.',
          en: 'Purifying wealth once Nisab and one lunar year are fulfilled to uplift those in need.',
        },
        evidence: {
          ar: '﴿خُذْ مِنْ أَمْوَالِهِمْ صَدَقَةً تُطَهِّرُهُمْ وَتُزَكِّيهِم بِهَا﴾ — التوبة ١٠٣',
          fr: '« Prélève de leurs biens une aumône par laquelle tu les purifies et les bénis » — Coran 9:103',
          en: '"Take from their wealth a charity by which you purify them and cause them increase" — Quran 9:103',
        },
        practicalBenefit: {
          ar: 'استخدام حاسبة الزكاة في التطبيق لحساب نصابك بدقة وإخراجها للمستحقين الثمانية.',
          fr: 'Utiliser le calculateur Zakat de l’application pour évaluer exactement son Nissab.',
          en: 'Use the built-in Zakat calculator to verify Nisab and fulfill the exact obligation.',
        },
      },
      {
        id: 'isl-4',
        title: { ar: 'صوم شهر رمضان المبارك', fr: 'Le jeûne du mois de Ramadan', en: 'Fasting the Month of Ramadan' },
        explanation: {
          ar: 'الإمساك عن المفطرات من طلوع الفجر إلى غروب الشمس بنية التقرب إلى الله وتزكية النفس على التقوى.',
          fr: 'S’abstenir de manger, boire et tout ce qui rompt le jeûne de l’aube au coucher du soleil par piété.',
          en: 'Abstaining from food, drink, and invalidators from Fajr until Maghrib with sincere devotion.',
        },
        evidence: {
          ar: '«مَنْ صَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ» — متفق عليه',
          fr: '« Quiconque jeûne Ramadan avec foi et espoir de récompense verra ses péchés pardonnés » — Boukhari & Mouslim',
          en: '"Whoever fasts Ramadan out of faith and seeking reward will have prior sins forgiven" — Bukhari & Muslim',
        },
        practicalBenefit: {
          ar: 'تعويد النفس على صيام التطوع كالاثنين والخميس والأيام البيض وصون اللسان والسمع.',
          fr: 'Cultiver la maîtrise de soi et accompagner le jeûne des lundis, jeudis et jours blancs.',
          en: 'Build self-discipline and supplement with Monday/Thursday and White Days fasting.',
        },
      },
      {
        id: 'isl-5',
        title: { ar: 'حج بيت الله الحرام لمن استطاع إليه سبيلاً', fr: 'Le Pèlerinage (Hajj) pour qui en a les moyens', en: 'Pilgrimage (Hajj) to Makkah if Able' },
        explanation: {
          ar: 'قصد المسجد الحرام والمشاعر المقدسة لأداء المناسك وفق سنة النبي ﷺ عند القدرة المالية والبدنية.',
          fr: 'Accomplir les rites du pèlerinage à La Mecque dès que la santé et les moyens financiers le permettent.',
          en: 'Performing Hajj rites according to the Sunnah once financially and physically capable.',
        },
        evidence: {
          ar: '﴿وَلِلَّهِ عَلَى النَّاسِ حِجُّ الْبَيْتِ مَنِ اسْتَطَاعَ إِلَيْهِ سَبِيلًا﴾ — آل عمران ٩٧',
          fr: '« Et c’est un devoir envers Allah pour les gens qui ont les moyens d’aller faire le pèlerinage de la Maison » — Coran 3:97',
          en: '"Pilgrimage to the House is a duty owed to Allah by whoever is able to find a way" — Quran 3:97',
        },
        practicalBenefit: {
          ar: 'النية الصادقة وتوفير النفقة الحلال وتعلم مناسك الحج والعمرة قبل السفر.',
          fr: 'Préparer une épargne licite et apprendre les rites selon la Sunnah avant le départ.',
          en: 'Prepare lawful savings and study authentic Hajj and Umrah rites ahead of travel.',
        },
      },
    ],
  },
  {
    id: 'iman-pillars',
    title: {
      ar: 'أركان الإيمان الستة',
      fr: 'Les 6 Piliers de la Foi (Al-Iman)',
      en: 'The Six Articles of Faith (Iman)',
    },
    subtitle: {
      ar: 'أصول العقيدة الصافية التي يرسخ بها يقين القلب ويطمئن بها المؤمن في دنياه وآخرته.',
      fr: 'Les six convictions fondamentales qui éclairent le cœur du croyant.',
      en: 'The six core creedal convictions that anchor certainty in the believer’s heart.',
    },
    items: [
      {
        id: 'im-1',
        title: { ar: 'الإيمان بالله تعالى', fr: 'Croire en Allah', en: 'Belief in Allah' },
        explanation: {
          ar: 'اليقين بوجود الله وربوبيته وألوهيته وأسمائه الحسنى وصفاته العلى دون تحريف أو تشبيه.',
          fr: 'Croire en Son existence, Sa seigneurie unique, Son droit exclusif à l’adoration et Ses Noms parfaits.',
          en: 'Affirming His Lordship, sole right to worship, and His Most Beautiful Names and Attributes.',
        },
        evidence: {
          ar: '﴿لَيْسَ كَمِثْلِهِ شَيْءٌ وَهُوَ السَّمِيعُ الْبَصِيرُ﴾ — الشورى ١١',
          fr: '« Il n’y a rien qui Lui ressemble ; et c’est Lui l’Audient, le Clairvoyant » — Coran 42:11',
          en: '"There is nothing like unto Him, and He is the Hearing, the Seeing" — Quran 42:11',
        },
        practicalBenefit: {
          ar: 'استشعار مراقبة الله في الخلوات ودعاؤه بأسمائه الحسنى في كل حاجة.',
          fr: 'Ressentir la présence et la bienveillance d’Allah en privé comme en public.',
          en: 'Cultivate awareness of Allah in private and invoke Him by His Beautiful Names.',
        },
      },
      {
        id: 'im-2',
        title: { ar: 'الإيمان بالملائكة الكرام', fr: 'Croire aux Anges', en: 'Belief in the Angels' },
        explanation: {
          ar: 'التصديق بأن الله خلق ملائكة من نور لا يعصون الله ما أمرهم؛ ومنهم جبريل وميكائيل وإسرافيل وملك الموت وحفظة العباد.',
          fr: 'Croire aux anges créés de lumière, obéissants en tout point à Allah (Jibril, Mikail, Israfil...).',
          en: 'Believing in the noble angels created from light who unfailingly obey Allah’s commands.',
        },
        evidence: {
          ar: '﴿آمَنَ الرَّسُولُ بِمَا أُنزِلَ إِلَيْهِ مِن رَّبِّهِ وَالْمُؤْمِنُونَ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ﴾ — البقرة ٢٨٥',
          fr: '« Tous ont cru en Allah, en Ses anges, à Ses livres et en Ses messagers » — Coran 2:285',
          en: '"All of them have believed in Allah and His angels and His books and His messengers" — Quran 2:285',
        },
        practicalBenefit: {
          ar: 'إكرام الملائكة الحفظة بحفظ اللسان واجتناب المنكرات وحضور مجالس الذكر والعلم.',
          fr: 'Honorer les anges scribes par des paroles pures et la fréquentation des assemblées de rappel.',
          en: 'Honor the recording angels with pure speech and frequenting gatherings of Dhikr.',
        },
      },
      {
        id: 'im-3',
        title: { ar: 'الإيمان بالكتب المنزلة', fr: 'Croire aux Livres Révélés', en: 'Belief in the Revealed Books' },
        explanation: {
          ar: 'الإيمان بأن الله أنزل كتباً لهداية البشرية؛ أعظمها وخاتمها القرآن الكريم المهيمن على ما قبله.',
          fr: 'Croire aux Écritures révélées (Torah, Évangile, Psaumes...) et surtout au Noble Coran qui les parachève.',
          en: 'Believing in all divine scriptures revealed by Allah, crowned and preserved by the Noble Quran.',
        },
        evidence: {
          ar: '﴿وَأَنزَلْنَا إِلَيْكَ الْكِتَابَ بِالْحَقِّ مُصَدِّقًا لِّمَا بَيْنَ يَدَيْهِ مِنَ الْكِتَابِ وَمُهَيْمِنًا عَلَيْهِ﴾ — المائدة ٤٨',
          fr: '« Et sur toi Nous avons fait descendre le Livre avec la vérité, confirmant le Livre qui était là avant lui » — Coran 5:48',
          en: '"And We have revealed to you the Book in truth, confirming what preceded it and guardian over it" — Quran 5:48',
        },
        practicalBenefit: {
          ar: 'التمسك بتلاوة القرآن وتدبره والعمل بأحكامه وردّه إلى تفاسير أهل العلم.',
          fr: 'Réciter le Coran quotidiennement, méditer ses sens et appliquer ses enseignements.',
          en: 'Maintain a daily Quran Wird, reflect on its Tafsir, and live by its guidance.',
        },
      },
      {
        id: 'im-4',
        title: { ar: 'الإيمان بالرسل عليهم السلام', fr: 'Croire aux Prophètes & Messagers', en: 'Belief in the Messengers' },
        explanation: {
          ar: 'التصديق بجميع أنبياء الله ورسله من أولهم آدم ونوح إلى خاتمهم محمد ﷺ، ومحبتهم واتباع شريعة خاتمهم.',
          fr: 'Croire en tous les prophètes envoyés par Allah depuis Adam et Noé jusqu’au sceau des prophètes Mouhammad ﷺ.',
          en: 'Believing in all Prophets from Adam and Nuh to the final Messenger Muhammad ﷺ.',
        },
        evidence: {
          ar: '﴿لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِّن رُّسُلِهِ﴾ — البقرة ٢٨٥',
          fr: '« Nous ne faisons aucune distinction entre Ses messagers » — Coran 2:285',
          en: '"We make no distinction between any of His messengers" — Quran 2:285',
        },
        practicalBenefit: {
          ar: 'الإكثار من الصلاة والسلام على النبي ﷺ والاقتداء بسننه في اليوم والليلة.',
          fr: 'Multiplier les prières sur le Prophète ﷺ et imiter sa Sunnah quotidienne.',
          en: 'Send abundant Salawat upon the Prophet ﷺ and follow his daily Sunnahs.',
        },
      },
      {
        id: 'im-5',
        title: { ar: 'الإيمان باليوم الآخر', fr: 'Croire au Jour Dernier', en: 'Belief in the Last Day' },
        explanation: {
          ar: 'اليقين بالموت والبرزخ والبعث والحساب والميزان والصراط والجنة والنار، والعمل للاستعداد للقاء الله.',
          fr: 'Croire fermement en la résurrection, au jugement, au Paradis et à l’Enfer.',
          en: 'Certainty in resurrection, accountability, the Scale, Paradise, and Hellfire.',
        },
        evidence: {
          ar: '﴿فَمَن كَانَ يَرْجُو لِقَاءَ رَبِّهِ فَلْيَعْمَلْ عَمَلًا صَالِحًا﴾ — الكهف ١١٠',
          fr: '« Quiconque espère rencontrer son Seigneur, qu’il fasse de bonnes actions » — Coran 18:110',
          en: '"Whoever hopes for the meeting with his Lord — let him do righteous work" — Quran 18:110',
        },
        practicalBenefit: {
          ar: 'قصر الأمل ورد المظالم والحرص على الخاتمة الصالحة والصدقة الجارية.',
          fr: 'Réparer les torts envers autrui et multiplier les bonnes œuvres durables.',
          en: 'Settle rights owed to others and invest in lasting ongoing charity.',
        },
      },
      {
        id: 'im-6',
        title: { ar: 'الإيمان بالقدر خيره وشره', fr: 'Croire au Destin (Al-Qadar)', en: 'Belief in Divine Decree (Qadar)' },
        explanation: {
          ar: 'الإيمان بمراتب القدر الأربع: علم الله الشامل، كتابته في اللوح المحفوظ، مشيئته النافذة، وخلقه لكل شيء مع بذل العبد للأسباب.',
          fr: 'Croire que tout arrive par science et décret d’Allah tout en agissant avec responsabilité et confiance.',
          en: 'Believing in Allah’s complete knowledge, writing, will, and creation while taking lawful means.',
        },
        evidence: {
          ar: '«وَاعْلَمْ أَنَّ مَا أَخْطَأَكَ لَمْ يَكُنْ لِيُصِيبَكَ، وَمَا أَصَابَكَ لَمْ يَكُنْ لِيُخْطِئَكَ» — رواه الترمذي وأبو داود',
          fr: '« Sache que ce qui t’a manqué ne devait pas t’atteindre, et ce qui t’atteint ne devait pas te manquer » — Tirmidhi',
          en: '"Know that what missed you could never have struck you, and what struck you could never have missed you"',
        },
        practicalBenefit: {
          ar: 'الرضا عند المصيبة والشكر عند النعمة وطمأنينة القلب وعدم الحزن على ما فات.',
          fr: 'Rester serein dans l’épreuve, reconnaissant dans l’aisance et confiant en Allah.',
          en: 'Find peace in hardship, gratitude in ease, and freedom from anxious regret.',
        },
      },
    ],
  },
  {
    id: 'prayer-pillars',
    title: {
      ar: 'أركان الصلاة (١٤) وواجباتها',
      fr: 'Les Piliers & Obligations de la Prière',
      en: 'Pillars (14) & Obligations of Prayer',
    },
    subtitle: {
      ar: 'ما لا تصح الصلاة إلا به ولا يسقط سهواً (الأركان)، وما يجبره سجود السهو إذا تُرك سهواً (الواجبات).',
      fr: 'Distinguer les piliers incontournables (Arkan) des obligations compensables par le Soujoud as-Sahw.',
      en: 'Essential pillars that cannot be dropped vs. obligations remedied by prostration of forgetfulness.',
    },
    items: [
      {
        id: 'pr-1',
        title: { ar: 'القيام في الفريضة مع القدرة وتكبيرة الإحرام', fr: 'Station debout & Takbirat al-Ihram', en: 'Standing (if able) & Opening Takbir' },
        explanation: {
          ar: 'الوقوف في صلاة الفرض للقادر، وقول «الله أكبر» بنية الدخول في الصلاة؛ ومن لم يكبر لم تنعقد صلاته.',
          fr: 'Se tenir debout en prière obligatoire si capable et prononcer « Allahu Akbar » pour entrer en prière.',
          en: 'Standing in obligatory prayer when capable and saying "Allahu Akbar" to begin prayer.',
        },
        evidence: {
          ar: '«صَلِّ قَائِمًا، فَإِنْ لَمْ تَسْتَطِعْ فَقَاعِدًا...» — البخاري · «تَحْرِيمُهَا التَّكْبِيرُ» — أبو داود',
          fr: '« Prie debout ; si tu ne peux pas, alors assis... » — Boukhari',
          en: '"Pray standing; if you are unable, then sitting..." — Sahih al-Bukhari',
        },
        practicalBenefit: {
          ar: 'الاستعداد والوقوف بخشوع قبل التكبير واستحضار عظمة الله عند «الله أكبر».',
          fr: 'Se recueillir calmement avant de prononcer le Takbir d’ouverture.',
          en: 'Settle your heart and feel Allah’s greatness upon opening Takbir.',
        },
      },
      {
        id: 'pr-2',
        title: { ar: 'قراءة سورة الفاتحة في كل ركعة', fr: 'Récitation de Sourate Al-Fatiha', en: 'Reciting Surah Al-Fatihah in Every Rakah' },
        explanation: {
          ar: 'قراءة الفاتحة كاملة بآياتها السبع والبسملة مرتبة متصلة في كل ركعة من الصلاة.',
          fr: 'Réciter intégralement Sourate Al-Fatiha dans chaque unité (Rakah) de prière.',
          en: 'Reciting Al-Fatihah completely and accurately in every unit of prayer.',
        },
        evidence: {
          ar: '«لَا صَلَاةَ لِمَنْ لَمْ يَقْرَأْ بِفَاتِحَةِ الْكِتَابِ» — متفق عليه',
          fr: '« Point de prière pour celui qui ne récite pas l’Ouverture du Livre (Al-Fatiha) » — Boukhari & Mouslim',
          en: '"There is no prayer for whoever does not recite the Opening of the Book" — Bukhari & Muslim',
        },
        practicalBenefit: {
          ar: 'تدبر مناجاة الله في الفاتحة وملاحظة مخارج حروفها والوقف على رؤوس الآيات.',
          fr: 'Méditer le dialogue spirituel de la Fatiha et soigner sa prononciation.',
          en: 'Reflect on Al-Fatihah as an intimate conversation with Allah in every rakah.',
        },
      },
      {
        id: 'pr-3',
        title: { ar: 'الركوع والاعتدال منه مع الطمأنينة', fr: 'Inclinaison (Rukû) & redressement avec sérénité', en: 'Bowing (Ruku) & Standing Upright Calmly' },
        explanation: {
          ar: 'الانحناء حتى تمس الراحتان الركبتين ويستوي الظهر، ثم الرفع والاعتدال قائماً مطمئناً في كل منهما.',
          fr: 'S’incliner dos droit mains sur les genoux, puis se redresser complètement avec calme (Toumanina).',
          en: 'Bowing with level back and hands on knees, then rising fully erect with calm stillness.',
        },
        evidence: {
          ar: '«ارْكَعْ حَتَّى تَطْمَئِنَّ رَاكِعًا، ثُمَّ ارْفَعْ حَتَّى تَعْدِلَ قَائِمًا» — متفق عليه',
          fr: '« Incline-toi jusqu’à être apaisé dans ton inclinaison, puis relève-toi droit » — Boukhari & Mouslim',
          en: '"Bow until you feel at ease in bowing, then rise until you stand completely upright"',
        },
        practicalBenefit: {
          ar: 'تجنب العجلة والنقر؛ أعطِ كل ركن حقه من السكون والذكر: «سبحان ربي العظيم» و«ربنا ولك الحمد».',
          fr: 'Éviter toute précipitation ; savourer la paix de chaque posture.',
          en: 'Avoid rushing movements; pause cleanly until every bone settles before transitioning.',
        },
      },
      {
        id: 'pr-4',
        title: { ar: 'السجود على الأعضاء السبعة والجلوس بين السجدتين', fr: 'Prosternation (Sujud) & assise médiane', en: 'Prostration on 7 Bones & Sitting Between' },
        explanation: {
          ar: 'السجود مرتين في كل ركعة على الجبهة والأنف والكفين والركبتين وأطراف القدمين، والجلوس مطمئناً بينهما.',
          fr: 'Se prosterner deux fois sur les sept points d’appui et s’asseoir sereinement entre les deux.',
          en: 'Prostrating twice on forehead/nose, palms, knees, and toes, sitting calmly between them.',
        },
        evidence: {
          ar: '«أُمِرْتُ أَنْ أَسْجُدَ عَلَى سَبْعَةِ أَعْظُمٍ» — متفق عليه · «أَقْرَبُ مَا يَكُونُ الْعَبْدُ مِنْ رَبِّهِ وَهُوَ سَاجِدٌ»',
          fr: '« Il m’a été ordonné de me prosterner sur sept os... » — Boukhari & Mouslim',
          en: '"I have been commanded to prostrate on seven bones... The closest a servant is to his Lord is in Sujud"',
        },
        practicalBenefit: {
          ar: 'الإكثار من الدعاء الصادق في السجود فإنه مظنة الإجابة والقرب الإلهي.',
          fr: 'Profiter du Sujud pour multiplier les invocations sincères.',
          en: 'Pour out heartfelt personal Duas in Sujud after glorifying Allah.',
        },
      },
      {
        id: 'pr-5',
        title: { ar: 'التشهد الأخير والجلوس له والتسليم والترتيب', fr: 'Tashahhud final, Salam & ordre des rites', en: 'Final Tashahhud, Salam & Proper Sequence' },
        explanation: {
          ar: 'الجلوس في آخر الصلاة لقراءة التحيات والصلاة الإبراهيمية، ثم التسليم يميناً وشمالاً، مع الالتزام بالطمأنينة والترتيب.',
          fr: 'S’asseoir pour le Tashahhud final et la prière sur le Prophète, puis conclure par le Salam dans l’ordre prescrit.',
          en: 'Sitting for the final Tashahhud and Salawat, concluding with Salam in proper sequence.',
        },
        evidence: {
          ar: '«وَتَحْلِيلُهَا التَّسْلِيمُ» — أبو داود والترمذي · «صَلُّوا كَمَا رَأَيْتُمُونِي أُصَلِّي» — البخاري',
          fr: '« Priez comme vous m’avez vu prier » — Sahih al-Boukhari',
          en: '"Pray as you have seen me praying" — Sahih al-Bukhari',
        },
        practicalBenefit: {
          ar: 'التعوذ قبل السلام من الأربع: عذاب جهنم، عذاب القبر، فتنة المحيا والممات، وفتنة المسيح الدجال.',
          fr: 'Réciter la protection contre les quatre épreuves juste avant le Salam final.',
          en: 'Seek refuge from the four trials right before giving the final Salam.',
        },
      },
    ],
  },
  {
    id: 'wudu-pillars',
    title: {
      ar: 'فرائض الوضوء وسننه',
      fr: 'Piliers & Sunnahs des Ablutions (Wudu)',
      en: 'Obligatory Acts & Sunnahs of Wudu',
    },
    subtitle: {
      ar: 'مفتاح الصلاة والطهور شطر الإيمان — معرفة فرائضه الستة وسننه ترفع الوسواس وتحفظ الصحة.',
      fr: 'La clé de la prière : maîtriser les 6 piliers obligatoires du Wudu et ses actes recommandés.',
      en: 'Purification is half of faith — mastering the 6 obligatory acts removes all doubt.',
    },
    items: [
      {
        id: 'wu-1',
        title: { ar: 'النية وغسل الوجه كاملاً (مع المضمضة والاستنشاق)', fr: 'Intention & lavage complet du visage', en: 'Intention & Washing the Whole Face' },
        explanation: {
          ar: 'استحضار النية بالقلب والتسمية، ثم غسل الوجه من منبت الشعر إلى الذقن ومن الأذن إلى الأذن شاملاً الفم والأنف.',
          fr: 'Avoir l’intention dans le cœur puis laver le visage intégralement, y compris la bouche et le nez.',
          en: 'Silent heart intention, Bismillah, then washing face completely including mouth and nose.',
        },
        evidence: {
          ar: '﴿فَاغْسِلُوا وُجُوهَكُمْ وَأَيْدِيَكُمْ إِلَى الْمَرَافِقِ﴾ — المائدة ٦',
          fr: '« Lavez vos visages et vos mains jusqu’aux coudes » — Coran 5:6',
          en: '"Wash your faces and your forearms to the elbows" — Quran 5:6',
        },
        practicalBenefit: {
          ar: 'عدم الإسراف في الماء والالتزام بهدي النبي ﷺ الذي كان يتوضأ بالمد.',
          fr: 'Économiser l’eau comme le faisait le Prophète ﷺ.',
          en: 'Use water sparingly without waste, following the Prophetic example.',
        },
      },
      {
        id: 'wu-2',
        title: { ar: 'غسل اليدين إلى المرفقين ومسح الرأس والأذنين', fr: 'Laver avant-bras/coudes & essuyer tête/oreilles', en: 'Wash Arms to Elbows & Wipe Head/Ears' },
        explanation: {
          ar: 'غسل الذراعين مع إدخال المرفقين يقيناً، ومسح الرأس بيدين مبلولتين إقبالاً وإدباراً مع مسح الأذنين.',
          fr: 'Laver soigneusement les avant-bras en incluant les coudes, puis essuyer la tête et les oreilles.',
          en: 'Thoroughly wash both forearms including the elbows, then wipe the head and ears once.',
        },
        evidence: {
          ar: '﴿وَامْسَحُوا بِرُءُوسِكُمْ﴾ — المائدة ٦ · «الْأُذُنَانِ مِنَ الرَّأْسِ» — سنن ابن ماجه',
          fr: '« Essuyez-vous la tête... » — Coran 5:6',
          en: '"And wipe over your heads" — Quran 5:6',
        },
        practicalBenefit: {
          ar: 'تخليل الأصابع وتأكد من وصول الماء خلف المرفق وفي باطن الكفين.',
          fr: 'Passer les doigts entre les doigts et vérifier la couverture des coudes.',
          en: 'Interlace fingers and ensure water reaches cleanly over the elbows.',
        },
      },
      {
        id: 'wu-3',
        title: { ar: 'غسل الرجلين إلى الكعبين والترتيب والموالاة', fr: 'Laver les pieds jusqu’aux chevilles, ordre & continuité', en: 'Wash Feet to Ankles, Order & Continuity' },
        explanation: {
          ar: 'غسل القدمين شاملاً الكعبين البارزين، والالتزام بالترتيب المتتابع دون فاصل زمني طويل يجفف الأعضاء.',
          fr: 'Laver les pieds au-dessus des chevilles dans l’ordre coranique sans longue interruption.',
          en: 'Wash both feet including ankles in Quranic order continuously without long pauses.',
        },
        evidence: {
          ar: '«وَيْلٌ لِلْأَعْقَابِ مِنَ النَّارِ، أَسْبِغُوا الْوُضُوءَ» — متفق عليه',
          fr: '« Parfaites vos ablutions, gare aux talons négligés » — Boukhari & Mouslim',
          en: '"Complete your Wudu thoroughly; woe to neglected heels" — Bukhari & Muslim',
        },
        practicalBenefit: {
          ar: 'تخليل أصابع القدم بالخنصر والعناية بالعقبين ومشاهدة باب الجنة الثمانية بدعاء ما بعد الوضوء.',
          fr: 'Soigner les talons et conclure par l’invocation ouvrant les huit portes du Paradis.',
          en: 'Clean between toes and heels carefully, then recite the Dua opening Paradise’s 8 gates.',
        },
      },
    ],
  },
  {
    id: 'hajj-umrah-pillars',
    title: {
      ar: 'أركان الحج والعمرة وواجباتهما',
      fr: 'Piliers du Hajj et de la Omra',
      en: 'Pillars of Hajj & Umrah',
    },
    subtitle: {
      ar: 'من أخلّ بركن من أركان الحج أو العمرة لم يتم نسكه حتى يأتي به، وتُجبر الواجبات بدم عند تعذرها.',
      fr: 'Les piliers essentiels du pèlerinage sans lesquels le rite ne peut être validé.',
      en: 'Essential rites required for validity of Hajj and Umrah.',
    },
    items: [
      {
        id: 'hj-1',
        title: { ar: 'الإحرام من الميقات المحدد', fr: 'L’Ihram depuis le Miqat', en: 'Entering Ihram from the Miqat' },
        explanation: {
          ar: 'نية الدخول في النسك (الحج أو العمرة) من الميقات المكاني والتجرد من المخيط للرجال والتلبية.',
          fr: 'Formuler l’intention d’entrer en sacralisation depuis le Miqat prescrit et prononcer la Talbiyah.',
          en: 'Making intention to begin Hajj or Umrah at the appointed boundary (Miqat) with Talbiyah.',
        },
        evidence: {
          ar: '«لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ...» — متفق عليه',
          fr: '« Labbayka Allahoumma Labbayk... » — Boukhari & Mouslim',
          en: '"Here I am, O Allah, here I am..." — Sahih al-Bukhari & Muslim',
        },
        practicalBenefit: {
          ar: 'مراجعة محظورات الإحرام قبل السفر للمحافظة على صفاء النسك.',
          fr: 'Réviser les interdits de l’Ihram avant le voyage.',
          en: 'Review the restrictions of Ihram ahead of journey to preserve the rite.',
        },
      },
      {
        id: 'hj-2',
        title: { ar: 'الوقوف بعرفة (ركن الحج الأعظم)', fr: 'Station à Arafat (Pilier suprême du Hajj)', en: 'Standing at Arafat (Supreme Pillar)' },
        explanation: {
          ar: 'الحضور بأرض عرفة ولو للحظة ما بين زوال شمس التاسع من ذي الحجة إلى فجر يوم النحر.',
          fr: 'Être présent sur la plaine d’Arafat entre midi du 9 Dhoul-Hijjah et l’aube du 10.',
          en: 'Being present within Arafat boundaries between Dhuhr on 9th Dhul-Hijjah and Fajr on 10th.',
        },
        evidence: {
          ar: '«الْحَجُّ عَرَفَةُ» — رواه الترمذي وأبو داود والنسائي',
          fr: '« Le Hajj, c’est Arafat » — Tirmidhi & Abou Daoud',
          en: '"Hajj is Arafat" — Tirmidhi & Abu Dawud',
        },
        practicalBenefit: {
          ar: 'استغلال يوم عرفة في التفرغ التام للدعاء والذكر والتوبة سواء للحاج أو للصائم في بلده.',
          fr: 'Consacrer le jour d’Arafat au jeûne (pour le non-pèlerin) et aux invocations sincères.',
          en: 'Dedicate Day of Arafah to fasting (for non-pilgrims) and earnest Duas.',
        },
      },
      {
        id: 'hj-3',
        title: { ar: 'طواف الإفاضة والسعي بين الصفا والمروة', fr: 'Tawaf al-Ifadah & Sa’y entre Safa et Marwa', en: 'Tawaf al-Ifadah & Sa’y (Safa to Marwa)' },
        explanation: {
          ar: 'الطواف سبعة أشواط حول الكعبة المشرفة، والسعي سبعة أشواط بين الصفا والمروة تأسياً بالسيدة هاجر ونبينا ﷺ.',
          fr: 'Sept tours autour de la Kaaba et sept trajets entre Safa et Marwa avec humilité et rappel.',
          en: 'Seven circuits around the Kaaba and seven laps between Safa and Marwa with remembrance.',
        },
        evidence: {
          ar: '﴿وَلْيَطَّوَّفُوا بِالْبَيْتِ الْعَتِيقِ﴾ — الحج ٢٩ · ﴿إِنَّ الصَّفَا وَالْمَرْوَةَ مِن شَعَائِرِ اللَّهِ﴾ — البقرة ١٥٨',
          fr: '« Et qu’ils fassent les circuits autour de l’Antique Maison » — Coran 22:29',
          en: '"And circumambulate the Ancient House" — Quran 22:29',
        },
        practicalBenefit: {
          ar: 'اجتناب التدافع والرفث والإكثار من الدعاء بين الركن اليماني والحجر الأسود: ربنا آتنا في الدنيا حسنة.',
          fr: 'Marcher sereinement sans bousculer les fidèles et réciter « Rabbana atina... ».',
          en: 'Move gently without harming fellow pilgrims while making Dua between the corners.',
        },
      },
    ],
  },
  {
    id: 'tawbah-acceptance',
    title: {
      ar: 'أركان التوبة النصوح وشروط قبول العمل',
      fr: 'Conditions du Repentir & d’Acceptation des Œuvres',
      en: 'Pillars of Repentance & Accepted Deeds',
    },
    subtitle: {
      ar: 'خلاصة نجاة العبد عند ربه: متى تكون التوبة نصوحاً ومتى يُقبل العمل الصالح في الميزان؟',
      fr: 'Les critères coraniques et prophétiques pour que le repentir et les bonnes œuvres soient agréés.',
      en: 'The Quranic criteria ensuring sincere repentance and divine acceptance of deeds.',
    },
    items: [
      {
        id: 'tw-1',
        title: { ar: 'الإخلاص لله والمتابعة لرسوله ﷺ (شرطا القبول)', fr: 'Sincérité (Ikhlas) & Conformité à la Sunnah', en: 'Sincerity for Allah & Following the Sunnah' },
        explanation: {
          ar: 'لا يقبل الله عملاً إلا إذا اجتمع فيه شرطان: أن يكون خالصاً لوجه الله وحده، وأن يكون صواباً على سنة النبي ﷺ.',
          fr: 'Toute adoration n’est agréée que si elle est vouée à Allah seul et conforme à l’exemple du Prophète ﷺ.',
          en: 'An act of worship is accepted only if done purely for Allah and strictly aligned with the Sunnah.',
        },
        evidence: {
          ar: '﴿فَمَن كَانَ يَرْجُو لِقَاءَ رَبِّهِ فَلْيَعْمَلْ عَمَلًا صَالِحًا وَلَا يُشْرِكْ بِعِبَادَةِ رَبِّهِ أَحَدًا﴾ — الكهف ١١٠',
          fr: '« Qu’il fasse de bonnes actions et n’associe dans son adoration aucun autre à son Seigneur » — Coran 18:110',
          en: '"Let him do righteous work and not associate in the worship of his Lord anyone" — Quran 18:110',
        },
        practicalBenefit: {
          ar: 'مراجعة القلب قبل كل عبادة: لمن أفعل هذا؟ وكيف فعله النبي ﷺ؟',
          fr: 'Se poser deux questions avant d’agir : Pour Qui ? Et comment le Prophète ﷺ l’a-t-il fait ?',
          en: 'Ask before every deed: For whom am I doing this, and did the Prophet ﷺ teach it?',
        },
      },
      {
        id: 'tw-2',
        title: { ar: 'شروط التوبة الثلاثة والرابع في حقوق العباد', fr: 'Les 4 conditions du repentir sincère', en: 'The 4 Conditions of Sincere Tawbah' },
        explanation: {
          ar: '١) الإقلاع الفوري عن الذنب، ٢) الندم الحقيقي في القلب، ٣) العزم الجازم على عدم العودة، ٤) رد المظالم إلى أهلها أو التحلل منهم.',
          fr: '1) Cesser le péché, 2) Regretter sincèrement, 3) Résoudre de ne pas y revenir, 4) Restituer les droits lésés.',
          en: '1) Stop the sin immediately, 2) Sincere remorse, 3) Firm resolve never to return, 4) Restore people’s rights.',
        },
        evidence: {
          ar: '﴿يَا أَيُّهَا الَّذِينَ آمَنُوا تُوبُوا إِلَى اللَّهِ تَوْبَةً نَّصُوحًا﴾ — التحريم ٨',
          fr: '« Ô vous qui avez cru ! Repentez-vous à Allah d’un repentir sincère » — Coran 66:8',
          en: '"O you who believe, turn to Allah with sincere repentance" — Quran 66:8',
        },
        practicalBenefit: {
          ar: 'المبادرة بالتوبة قبل الغرغرة مع ركعتين بعد الذنب وإتباع السيئة الحسنة تمحها.',
          fr: 'Ne jamais différer le repentir et faire suivre toute faute d’une bonne action.',
          en: 'Repent immediately, pray two rakahs if needed, and follow bad deeds with good ones.',
        },
      },
    ],
  },
  {
    id: 'heart-pillars',
    title: {
      ar: 'أركان أعمال القلوب ومقامات الإحسان',
      fr: 'Les Piliers du Cœur & Degrés de l’Ihsan',
      en: 'Pillars of Heart Worship & Ihsan',
    },
    subtitle: {
      ar: 'الإحسان: «أن تعبد الله كأنك تراه، فإن لم تكن تراه فإنه يراك» — عبادات القلب هي روح الطاعات.',
      fr: 'Nourrir les actes intérieurs : amour, crainte révérencielle, espérance, confiance et patience.',
      en: 'Worship of the heart gives life to every outward act: love, hope, reliance, patience, and gratitude.',
    },
    items: [
      {
        id: 'ht-1',
        title: { ar: 'المحبة والخوف والرجاء (أجنحة السير إلى الله)', fr: 'Amour, Crainte & Espérance', en: 'Love, Reverent Fear & Hope' },
        explanation: {
          ar: 'يسير المؤمن إلى الله بقلبٍ عامرٍ بمحبة الله، وخوفٍ من عقابه يردعه عن المحرمات، ورجاءٍ لرحمته يبعثه على الطاعة.',
          fr: 'Avancer vers Allah porté par l’amour, équilibré entre la crainte de Sa justice et l’espoir de Sa miséricorde.',
          en: 'Journeying to Allah propelled by love, balanced between fear of disobedience and hope in His mercy.',
        },
        evidence: {
          ar: '﴿أُولَٰئِكَ الَّذِينَ يَدْعُونَ يَبْتَغُونَ إِلَىٰ رَبِّهِمُ الْوَسِيلَةَ... وَيَرْجُونَ رَحْمَتَهُ وَيَخَافُونَ عَذَابَهُ﴾ — الإسراء ٥٧',
          fr: '« Ils espèrent Sa miséricorde et redoutent Son châtiment » — Coran 17:57',
          en: '"They hope for His mercy and fear His punishment" — Quran 17:57',
        },
        practicalBenefit: {
          ar: 'تغليب الرجاء عند المرض والانكسار، وتغليب الخوف عند همّ النفس بالمعصية.',
          fr: 'Nourrir l’espérance dans l’épreuve et la crainte face à la tentation.',
          en: 'Lean on hope during hardship and lean on reverent fear when tempted toward sin.',
        },
      },
      {
        id: 'ht-2',
        title: { ar: 'التوكل الصادق والصبر والشكر', fr: 'Confiance (Tawakkul), Patience & Gratitude', en: 'Reliance on Allah, Patience & Gratitude' },
        explanation: {
          ar: 'الأخذ بالأسباب المباحة مع تفويض النتائج لله وحده، والصبر على البلاء، وشكر النعم بالقلب واللسان والعمل.',
          fr: 'Faire les efforts justes tout en s’en remettant à Allah, patienter dans l’épreuve et remercier dans le bienfait.',
          en: 'Taking practical means while entrusting outcomes solely to Allah, with patience and gratitude.',
        },
        evidence: {
          ar: '«عَجَبًا لِأَمْرِ الْمُؤْمِنِ إِنَّ أَمْرَهُ كُلَّهُ خَيْرٌ... إِنْ أَصَابَتْهُ سَرَّاءُ شَكَرَ، وَإِنْ أَصَابَتْهُ ضَرَّاءُ صَبَرَ» — مسلم',
          fr: '« Étonnante est l’affaire du croyant : tout lui est bien... s’il a un bienfait il remercie, s’il a une épreuve il patiente » — Mouslim',
          en: '"Wondrous is the affair of the believer: every state is good for him — grateful in ease, patient in trial"',
        },
        practicalBenefit: {
          ar: 'ترديد «حسبي الله ونعم الوكيل» وتدوين ثلاث نعم تشكر الله عليها كل مساء.',
          fr: 'Dire « Hasbunallah wa ni’mal Wakil » et remercier Allah pour trois bienfaits chaque soir.',
          en: 'Say "Hasbunallahu wa ni’mal Wakeel" daily and thank Allah for three specific blessings nightly.',
        },
      },
    ],
  },
];

// Full 99 Beautiful Names of Allah are re-exported from ./namesOfAllah99 above.

export const RUQYAH_SHARIYYAH_LIST: RuqyahItem[] = [
  {
    id: 'rq-1',
    title: { ar: 'سورة الفاتحة (أم الكتاب والشفاء)', fr: 'Sourate Al-Fatiha (La Guérisseuse)', en: 'Surah Al-Fatihah (The Mother of Cure)' },
    arabicText:
      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    repeatCount: 7,
    source: { ar: 'متفق عليه (أعظم سورة في القرآن ورقية شافية بإذن الله)', fr: 'Boukhari & Mouslim', en: 'Sahih al-Bukhari & Muslim' },
  },
  {
    id: 'rq-2',
    title: { ar: 'آية الكرسي (الحصن الأعظم)', fr: 'Verset du Trône (Ayat al-Kursi)', en: 'Ayat al-Kursi (The Greatest Shield)' },
    arabicText:
      'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    repeatCount: 1,
    source: { ar: 'سورة البقرة ٢٥٥ · رواه البخاري (حافظ من الله)', fr: 'Coran 2:255 · Sahih al-Boukhari', en: 'Quran 2:255 · Sahih al-Bukhari' },
  },
  {
    id: 'rq-3',
    title: { ar: 'المعوذات (الإخلاص والفلق والناس)', fr: 'Les Trois Protectrices (Ikhlas, Falaq, Nas)', en: 'The Three Protective Surahs' },
    arabicText:
      'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ ۞ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ ۞ قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
    repeatCount: 3,
    source: { ar: 'سنن أبي داود والترمذي (تكفيك من كل شيء)', fr: 'Abou Daoud & Tirmidhi', en: 'Abu Dawud & Tirmidhi' },
  },
  {
    id: 'rq-4',
    title: { ar: 'دعاء الرقية النبوي الشامل للشفاء', fr: 'Invocation Prophétique de Guérison', en: 'Prophetic Ruqyah for Healing' },
    arabicText:
      'أَذْهِبِ الْبَأْسَ رَبَّ النَّاسِ، اشْفِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا ۞ بِسْمِ اللَّهِ أَرْقِيكَ، مِنْ كُلِّ شَيْءٍ يُؤْذِيكَ، مِنْ شَرِّ كُلِّ نَفْسٍ أَوْ عَيْنٍ حَاسِدَةٍ، اللَّهُ يَشْفِيكَ، بِسْمِ اللَّهِ أَرْقِيكَ.',
    repeatCount: 3,
    source: { ar: 'صحيح البخاري وصحيح مسلم', fr: 'Sahih Boukhari & Mouslim', en: 'Sahih Bukhari & Muslim' },
  },
];

export const EXTRA_CURATED_FATWAS: FatwaItem[] = [
  {
    id: 'fatwa-extra-1',
    scholar: 'ibn_baz',
    category: 'prayer',
    question: {
      ar: 'ما أفضل وقت لصلاة الوتر وقيام الليل وهل يُصلّى ركعتين ركعتين؟',
      fr: 'Quel est le meilleur moment pour le Witr et le Qiyam al-Layl ?',
      en: 'What is the best time for Witr and Qiyam al-Layl, and is it prayed two by two?',
    },
    answer: {
      ar: 'أفضل وقت لقيام الليل والوتر هو الثلث الأخير من الليل لمن وثق من قيامه، ومن خشي ألا يقوم آخر الليل فليوتر قبل أن ينام؛ والسنة في صلاة الليل أن تكون مثنى مثنى ثم يوتر بركعة واحدة.',
      fr: 'Le dernier tiers de la nuit est le meilleur moment pour qui est sûr de se réveiller ; sinon il prie Witr avant de dormir, deux par deux puis une finale.',
      en: 'The last third of the night is best if confident of waking; otherwise pray Witr before sleeping, two rakahs at a time ending with one.',
    },
    evidence: {
      ar: '«صَلَاةُ اللَّيْلِ مَثْنَى مَثْنَى، فَإِذَا خَشِيَ أَحَدُكُمُ الصُّبْحَ صَلَّى رَكْعَةً وَاحِدَةً تُوتِرُ لَهُ مَا قَدْ صَلَّى» — متفق عليه',
      fr: '« La prière de la nuit s’accomplit deux par deux... » — Boukhari & Mouslim',
      en: '"Night prayer is two by two; when one fears dawn, pray one rakah to make it odd" — Bukhari & Muslim',
    },
    source: { ar: 'مجموع فتاوى الشيخ ابن باز رحمه الله', fr: 'Fatawa Cheikh Ibn Baz', en: 'Fatawa of Sheikh Ibn Baz' },
  },
  {
    id: 'fatwa-extra-2',
    scholar: 'ibn_uthaymeen',
    category: 'aqidah',
    question: {
      ar: 'ما حكم قول المسلم عند البلاء: «ما شاء الله وقدّر فعل» بدلاً من التحسّر بـ«لو»؟',
      fr: 'Comment réagir face à une épreuve entre dire « Qaddar Allah » et regretter par « Si seulement » ?',
      en: 'How should a believer respond to loss: "Qaddar Allah" vs saying "If only"?',
    },
    answer: {
      ar: 'المؤمن يبذل الأسباب النافعة، فإن أصابه ما يكره بعد ذلك فلا يقل «لو أني فعلت كذا كان كذا»، بل يرضى ويسلم ويقول: «قدّر الله وما شاء فعل» لأن «لو» تفتح عمل الشيطان وتضعف الإيمان بالقدر.',
      fr: 'Après avoir pris les moyens licites, le croyant dit avec sérénité « Qaddar Allahou wa ma sha’a fa’al » car « si seulement » ouvre la porte au chagrin inutile.',
      en: 'After taking proper means, say "Allah decreed and whatever He wills He does," as dwelling on "if only" opens doors to Satan’s whisper.',
    },
    evidence: {
      ar: '«احْرِصْ عَلَى مَا يَنْفَعُكَ، وَاسْتَعِنْ بِاللَّهِ وَلَا تَعْجَزْ، وَإِنْ أَصَابَكَ شَيْءٌ فَلَا تَقُلْ لَوْ أَنِّي فَعَلْتُ كَانَ كَذَا وَكَذَا، وَلَكِنْ قُلْ قَدَرُ اللَّهِ وَمَا شَاءَ فَعَلَ» — صحيح مسلم',
      fr: '« Cherche ce qui t’est utile, demande l’aide d’Allah... et dis : Allah a décrété et fait ce qu’Il veut » — Mouslim',
      en: '"Strive for what benefits you, seek Allah’s help, and say: Allah decreed and did as He willed" — Muslim',
    },
    source: { ar: 'فتاوى الشيخ ابن عثيمين رحمه الله', fr: 'Fatawa Cheikh Ibn Outhaymin', en: 'Fatawa of Sheikh Ibn Uthaymeen' },
  },
  {
    id: 'fatwa-extra-3',
    scholar: 'al_fawzan',
    category: 'prayer',
    question: {
      ar: 'ما حكم صلاة الاستخارة وهل يلزم أن يرى المستخير رؤيا في المنام؟',
      fr: 'Faut-il voir un rêve après la prière de consultation (Istikhara) ?',
      en: 'Must one see a dream after praying Salat al-Istikhara?',
    },
    answer: {
      ar: 'لا يُشترط رؤية منام بعد الاستخارة، بل يصلي المسلم ركعتين من غير الفريضة ويدعو بدعاء الاستخارة ثم يمضي في الأمر المستخار فيه مع استشارة أهل الخبرة؛ فإن تيسر وانشرح صدره فهذا التوفيق، وإن انصرف عنه فهو الخير بإذن الله.',
      fr: 'Nul besoin d’attendre un rêve : on accomplit 2 rakahs, récite l’invocation d’Istikhara et avance avec conseil ; la facilitation ou le détournement est le signe du choix d’Allah.',
      en: 'No dream is required; pray two voluntary rakahs, recite the Istikhara Dua, consult wise people, and proceed—ease or redirection is Allah’s guidance.',
    },
    evidence: {
      ar: 'حديث جابر رضي الله عنه في تعليم النبي ﷺ أصحابه الاستخارة في الأمور كلها — صحيح البخاري',
      fr: 'Hadith de Jabir rapporté par Al-Boukhari sur l’Istikhara',
      en: 'Hadith of Jabir (RA) in Sahih al-Bukhari on Salat al-Istikhara',
    },
    source: { ar: 'فتاوى الشيخ صالح الفوزان حفظه الله', fr: 'Fatawa Cheikh al-Fawzan', en: 'Fatawa of Sheikh al-Fawzan' },
  },
  {
    id: 'fatwa-extra-4',
    scholar: 'al_albani',
    category: 'fasting',
    question: {
      ar: 'ما حكم صيام الست من شوال قبل قضاء ما أفطره المسلم من رمضان؟',
      fr: 'Peut-on jeûner les 6 jours de Chawwal avant de rattraper les jours manqués de Ramadan ?',
      en: 'Can one fast the six days of Shawwal before making up missed Ramadan days?',
    },
    answer: {
      ar: 'الحديث يقول: «من صام رمضان ثم أتبعه ستاً من شوال كان كصيام الدهر»، فظاهر النص والاحتياط للأكمل أن يبدأ المسلم بقضاء ما عليه من أيام رمضان أولاً حتى يصدق عليه أنه صام رمضان كاملاً ثم يتبعه بست من شوال.',
      fr: 'Il est préférable et plus conforme au texte prophétique de rattraper d’abord ses jours obligatoires de Ramadan avant de jeûner les six jours de Chawwal.',
      en: 'To earn the full reward of completing Ramadan followed by six days of Shawwal, make up missed obligatory days first when possible.',
    },
    evidence: {
      ar: '«مَنْ صَامَ رَمَضَانَ ثُمَّ أَتْبَعَهُ سِتًّا مِنْ شَوَّالٍ كَانَ كَصِيَامِ الدَّهْرِ» — صحيح مسلم (صحيح الجامع)',
      fr: '« Quiconque jeûne Ramadan puis le fait suivre de six jours de Chawwal... » — Mouslim',
      en: '"Whoever fasts Ramadan then follows it with six of Shawwal is like fasting the whole year" — Muslim',
    },
    source: { ar: 'سلسلة الفتاوى وصحيح الجامع للشيخ الألباني رحمه الله', fr: 'Fatawa & Sahih al-Jami de Cheikh al-Albani', en: 'Fatawa & Sahih al-Jami by Sheikh al-Albani' },
  },
  {
    id: 'fatwa-extra-5',
    scholar: 'ibn_baz',
    category: 'muamalat',
    question: {
      ar: 'ما حكم التصدق بنية الدعاء والصدقة الجارية عن الوالدين الأحياء والأموات؟',
      fr: 'Est-il permis de faire une aumône (Sadaqah) au nom de ses parents vivants ou décédés ?',
      en: 'Is it permissible to give Sadaqah on behalf of living or deceased parents?',
    },
    answer: {
      ar: 'نعم، الصدقة عن الوالدين الأحياء والأموات من أعظم البر والإحسان، ويصل ثوابها إلى الميت بإجماع أهل العلم، وكذلك الدعاء لهما والاستغفار وسداد دينهما وصلة رحمهما.',
      fr: 'Oui, l’aumône en faveur des parents vivants ou défunts fait partie de la plus belle piété filiale et sa récompense leur parvient par consensus.',
      en: 'Yes, giving charity on behalf of living or deceased parents is among the finest acts of filial piety, and its reward reaches them by scholarly consensus.',
    },
    evidence: {
      ar: '«إِذَا مَاتَ الْإِنْسَانُ انْقَطَعَ عَمَلُهُ إِلَّا مِنْ ثَلَاثٍ: صَدَقَةٍ جَارِيَةٍ، أَوْ عِلْمٍ يُنْتَفَعُ بِهِ، أَوْ وَلَدٍ صَالِحٍ يَدْعُو لَهُ» — مسلم',
      fr: '« ...ou une aumône continue, ou un enfant pieux qui invoque pour lui » — Sahih Mouslim',
      en: '"...an ongoing charity, beneficial knowledge, or a righteous child who prays for them" — Muslim',
    },
    source: { ar: 'فتاوى نور على الدرب — ابن باز', fr: 'Nour ala ad-Darb — Ibn Baz', en: 'Nur ala al-Darb — Ibn Baz' },
  },
  {
    id: 'fatwa-extra-6',
    scholar: 'ibn_uthaymeen',
    category: 'tahara',
    question: {
      ar: 'هل يجوز المسح على الجوارب العادية إذا كانت ساترة للقدمين؟',
      fr: 'Est-il permis d’essuyer sur les chaussettes ordinaires lors des ablutions ?',
      en: 'Is wiping over regular socks permissible during Wudu?',
    },
    answer: {
      ar: 'نعم، يجوز المسح على الجوارب الصفيقة الساترة للقدمين إذا لُبست على طهارة كاملة، لمدة يوم وليلة للمقيم وثلاثة أيام بلياليها للمسافر؛ رحمة وتيسيراً من الله.',
      fr: 'Oui, on peut essuyer sur des chaussettes couvrantes enfilées après un Wudu complet : 24h pour le résident et 72h pour le voyageur.',
      en: 'Yes, wiping over opaque socks put on in a state of Wudu is permissible for 24 hours (resident) or 72 hours (traveler).',
    },
    evidence: {
      ar: '«مَسَحَ رَسُولُ اللَّهِ ﷺ عَلَى الْجَوْرَبَيْنِ وَالنَّعْلَيْنِ» — صححه الألباني وأحمد والترمذي',
      fr: '« Le Prophète ﷺ a essuyé sur les chaussettes et les sandales » — Tirmidhi',
      en: '"The Messenger of Allah ﷺ wiped over his socks and sandals" — Tirmidhi',
    },
    source: { ar: 'فتاوى الطهارة — الشيخ ابن عثيمين', fr: 'Fatawa Tahara — Ibn Outhaymin', en: 'Tahara Fatawa — Ibn Uthaymeen' },
  },
  {
    id: 'fatwa-extra-7',
    scholar: 'al_fawzan',
    category: 'family',
    question: {
      ar: 'ما واجب الزوجين عند حدوث الخلاف الأسري وكيف تُعالج المشكلات الزوجية في الإسلام؟',
      fr: 'Comment gérer les désaccords conjugaux selon les principes islamiques ?',
      en: 'How should spouses resolve marital disagreements according to Islamic guidance?',
    },
    answer: {
      ar: 'يجب على الزوجين حفظ الأسرار الزوجية ومعاشرة كل منهما للآخر بالمعروف وتغليب الحلم والصفح والعتاب اللطيف بعيداً عن السب أو الهجر الطويل، وتذكّر الوصية النبوية باستوصاء الخير في الأهل.',
      fr: 'Préserver la confidentialité du foyer, dialoguer avec douceur et patience, éviter les paroles blessantes et privilégier le pardon.',
      en: 'Guard household privacy, treat each other kindly, avoid harshness, and resolve differences calmly with mutual patience and forgiveness.',
    },
    evidence: {
      ar: '﴿وَعَاشِرُوهُنَّ بِالْمَعْرُوفِ﴾ — النساء ١٩ · «خَيْرُكُمْ خَيْرُكُمْ لِأَهْلِهِ، وَأَنَا خَيْرُكُمْ لِأَهْلِي» — الترمذي',
      fr: '« Le meilleur d’entre vous est le meilleur envers sa famille » — Tirmidhi',
      en: '"The best of you are those who are best to their families" — Tirmidhi',
    },
    source: { ar: 'الملتقى الفقهي — الشيخ صالح الفوزان', fr: 'Recueil de Fiqh — Al-Fawzan', en: 'Fiqh Compendium — Al-Fawzan' },
  },
  {
    id: 'fatwa-extra-8',
    scholar: 'al_albani',
    category: 'prayer',
    question: {
      ar: 'ما حكم قراءة القرآن من المصحف أو الهاتف في صلاة التهجد والقيام؟',
      fr: 'Peut-on lire dans le Moushaf ou le téléphone durant la prière de nuit (Qiyam) ?',
      en: 'Is reading from the Mushaf or phone allowed during voluntary night prayer?',
    },
    answer: {
      ar: 'يجوز ذلك في صلاة التطوع والقيام إذا احتاج المصلي إليه ليطيل القراءة ويتدبر كلام الله؛ وقد ثبت أن ذكوان مولى عائشة رضي الله عنها كان يؤمها في رمضان من المصحف.',
      fr: 'Cela est permis dans la prière surérogatoire (Qiyam/Tarawih) pour prolonger la récitation avec méditation.',
      en: 'It is permissible in voluntary night prayers when needed to lengthen recitation and reflect, as practiced by companions.',
    },
    evidence: {
      ar: 'أثر ذكوان مولى عائشة رضي الله عنها في صحيح البخاري تعليقاً — تمام المنة للألباني',
      fr: 'Récit de Dhakwan dirigeant la prière d’Aïcha avec le Moushaf — Boukhari',
      en: 'Report of Dhakwan leading Aisha (RA) in Ramadan prayer from the Mushaf — Bukhari',
    },
    source: { ar: 'تمام المنة وصفة صلاة النبي ﷺ للألباني', fr: 'Sifat Salat an-Nabi — Al-Albani', en: 'The Prophet’s Prayer Described — Al-Albani' },
  },
  {
    id: 'fatwa-extra-9',
    scholar: 'ibn_baz',
    category: 'aqidah',
    question: {
      ar: 'ما هي أسباب زيادة الإيمان وذهاب القسوة والغفلة عن القلب؟',
      fr: 'Quelles sont les causes principales de l’augmentation de la foi et du réveil du cœur ?',
      en: 'What increases faith and removes hardness or heedlessness from the heart?',
    },
    answer: {
      ar: 'أعظم أسباب زيادة الإيمان: تدبر القرآن الكريم، والمحافظة على الصلوات الخمس بخشوع، والإكثار من ذكر الله في كل حين، ومجالسة الصالحين، وزيارة القبور لتذكر الآخرة، والصدقة على الفقراء والمساكين.',
      fr: 'Méditer le Coran, prier avec recueillement, multiplier le Dhikr, fréquenter les pieux, penser à l’Au-delà et aider les nécessiteux.',
      en: 'Reflecting on the Quran, guarding prayers with humility, constant Dhikr, righteous companionship, remembering the Hereafter, and giving charity.',
    },
    evidence: {
      ar: '﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾ — الرعد ٢٨ · ﴿وَإِذَا تُلِيَتْ عَلَيْهِمْ آيَاتُهُ زَادَتْهُمْ إِيمَانًا﴾ — الأنفال ٢',
      fr: '« C’est par l’évocation d’Allah que les cœurs s’apaisent » — Coran 13:28',
      en: '"Unquestionably, by the remembrance of Allah hearts are assured" — Quran 13:28',
    },
    source: { ar: 'مجموع فتاوى ومقالات الشيخ ابن باز', fr: 'Fatawa Cheikh Ibn Baz', en: 'Fatawa of Sheikh Ibn Baz' },
  },
  {
    id: 'fatwa-extra-10',
    scholar: 'ibn_uthaymeen',
    category: 'zakat',
    question: {
      ar: 'هل تجب الزكاة في الراتب الشهري الذي ينفقه صاحبه قبل مرور الحول؟',
      fr: 'Le salaire mensuel entièrement dépensé avant la fin de l’année est-il soumis à la Zakat ?',
      en: 'Is Zakat due on monthly salary spent before completing a lunar year?',
    },
    answer: {
      ar: 'لا زكاة في المال الذي يُنفق قبل تمام الحول؛ وإنما تجب الزكاة في المال المدّخر الذي يبلغ النصاب ويمر عليه حول هجري كامل، أو يحدد المسلم يوماً في السنة (مثل أول رمضان) ويزكي جميع مدخراته البالغة للنصاب.',
      fr: 'Non, la Zakat ne porte que sur l’épargne ayant atteint le Nissab et demeurée un an lunaire ; on peut aussi fixer une date annuelle pour tout calculer.',
      en: 'No Zakat is due on money spent before a year passes; Zakat applies to savings reaching Nisab for a full lunar year.',
    },
    evidence: {
      ar: '«لَا زَكَاةَ فِي مَالٍ حَتَّى يَحُولَ عَلَيْهِ الْحَوْلُ» — رواه ابن ماجه والبيهقي وحسنه الألباني',
      fr: '« Pas de Zakat sur un bien avant qu’une année ne s’écoule dessus » — Ibn Majah',
      en: '"No Zakat is due on wealth until a full lunar year passes over it" — Ibn Majah',
    },
    source: { ar: 'فتاوى أركان الإسلام — ابن عثيمين', fr: 'Fatawa Piliers de l’Islam — Ibn Outhaymin', en: 'Fatawa Arkhan al-Islam — Ibn Uthaymeen' },
  },
  {
    id: 'fatwa-extra-11',
    scholar: 'al_fawzan',
    category: 'muamalat',
    question: {
      ar: 'ما حكم التأخير في سداد الديون مع القدرة المالية؟',
      fr: 'Quel est le jugement du retard dans le remboursement d’une dette alors qu’on en a les moyens ?',
      en: 'What is the ruling on delaying debt repayment while financially able?',
    },
    answer: {
      ar: 'مماطلة الغني القادر عن سداد دينه في موعده محرمة وظلم كبير؛ ويجب على المسلم الوفاء بحقوق الناس فور الاستطاعة، ومن أخذ أموال الناس يريد أداءها أدى الله عنه.',
      fr: 'Procrastiner le remboursement d’une dette quand on est solvable est une injustice interdite ; le croyant s’empresse d’honorer ses engagements.',
      en: 'Procrastinating debt repayment when able is strictly forbidden injustice; a believer hastens to fulfill trusts.',
    },
    evidence: {
      ar: '«مَطْلُ الْغَنِيِّ ظُلْمٌ» — متفق عليه · «مَنْ أَخَذَ أَمْوَالَ النَّاسِ يُرِيدُ أَدَاءَهَا أَدَّى اللَّهُ عَنْهُ» — البخاري',
      fr: '« Le atermoiement du riche est une injustice » — Boukhari & Mouslim',
      en: '"Procrastination in repaying debts by a wealthy person is injustice" — Bukhari & Muslim',
    },
    source: { ar: 'الملخص الفقهي — الشيخ صالح الفوزان', fr: 'Al-Moulakhas al-Fiqhi — Al-Fawzan', en: 'Al-Mulakhkhas al-Fiqhi — Al-Fawzan' },
  },
  {
    id: 'fatwa-extra-12',
    scholar: 'al_albani',
    category: 'aqidah',
    question: {
      ar: 'ما حكم تعليق التمائم والخرزة الزرقاء لدفع العين والحسد؟',
      fr: 'Quel est le statut du port d’amulettes ou talismans contre le mauvais œil ?',
      en: 'What is the ruling on wearing charms or amulets against the evil eye?',
    },
    answer: {
      ar: 'تعليق التمائم والخيوط والأحجبة من الأمور المحرمة شرعاً التي تنافي كمال التوحيد؛ وإنما يُدفع الأذى والعين بالأذكار الشرعية الصباحية والمسائية، وقراءة المعوذات، والرقية النبوية الصحيحة.',
      fr: 'Porter des amulettes ou perles porte-bonheur est interdit en Islam ; la vraie protection réside dans les Adhkar et la Roqya légiférée.',
      en: 'Wearing amulets or lucky charms contradicts Tawheed and is forbidden; protection is sought solely through Allah via Adhkar and authentic Ruqyah.',
    },
    evidence: {
      ar: '«مَنْ تَعَلَّقَ تَمِيمَةً فَلَا أَتَمَّ اللَّهُ لَهُ» — رواه أحمد والحاكم (صحيح الجامع)',
      fr: '« Quiconque accroche une amulette commet un grave égarement » — Mousnad Ahmad',
      en: '"Whoever wears an amulet, may Allah not fulfill his affair" — Musnad Ahmad',
    },
    source: { ar: 'السلسلة الصحيحة وفتاوى العقيدة للألباني', fr: 'Silsila Sahiha — Al-Albani', en: 'Silsilah Sahihah — Al-Albani' },
  },
];
