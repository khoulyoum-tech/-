import { Language } from '../types';

export interface WhyWorshipPillar {
  id: string;
  number: number;
  category: Record<Language, string>;
  question: Record<Language, string>;
  quranVerse: {
    arabic: string;
    reference: string;
  };
  coreAnswer: Record<Language, string>;
  deepReflection: Record<Language, string>;
  practicalFruit: Record<Language, string>;
}

export const WHY_WE_WORSHIP_ALLAH_MODULES: WhyWorshipPillar[] = [
  {
    id: 'ww-1',
    number: 1,
    category: { ar: 'حاجة الخالق والمخلوق', fr: 'Souveraineté & Besoin', en: 'Creator & Creation' },
    question: {
      ar: 'لماذا أمرنا الله بعبادته مع أنه الغني الحميد الذي لا تنفعه طاعتنا؟',
      fr: 'Pourquoi Allah demande-t-Il notre adoration alors qu’Il se suffit absolument à Lui-même ?',
      en: 'Why does Allah command worship when He needs nothing from us?',
    },
    quranVerse: {
      arabic: '﴿يَا أَيُّهَا النَّاسُ أَنتُمُ الْفُقَرَاءُ إِلَى اللَّهِ ۖ وَاللَّهُ هُوَ الْغَنِيُّ الْحَمِيدُ﴾',
      reference: 'سورة فاطر ١٥',
    },
    coreAnswer: {
      ar: 'نحن الذين نحتاج إلى عبادة الله لا هو سبحانه؛ فالعبادة غذاء الروح، وبها يصفو القلب ويرتقي الإنسان عن الحيوانية ويزداد سعادة وطمأنينة.',
      fr: 'Ce n’est pas Allah qui a besoin de notre prière ; c’est notre âme qui a vitalement besoin de se relier à sa Source pour vivre en paix.',
      en: 'Allah gains nothing from our prayer and loses nothing from neglect—worship exists solely for our spiritual nourishment, dignity, and eternal elevation.',
    },
    deepReflection: {
      ar: 'كما يحتاج الجسد إلى الهواء والماء، تحتاج الروح إلى الاتصال بربها؛ ومن انقطع عن عبادة الله ضاق صدره مهما ملك من متاع الدنيا.',
      fr: 'Tout comme le corps respire l’oxygène, le cœur humain étouffe lorsqu’il oublie son Créateur.',
      en: 'Just as the lungs require air, the human soul withers without connection to its Maker, regardless of outward wealth.',
    },
    practicalFruit: {
      ar: 'اقبل على صلاتك كأنها راحة لقلبك وهدية من الله إليك لا كأنها عبء ثقيل.',
      fr: 'Accueille chaque prière comme un refuge apaisant et non comme une contrainte.',
      en: 'Approach each prayer as a healing gift for your heart rather than a mechanical chore.',
    },
  },
  {
    id: 'ww-2',
    number: 2,
    category: { ar: 'الحرية الحقيقية', fr: 'Liberté Authentique', en: 'True Liberation' },
    question: {
      ar: 'كيف تحررنا العبودية لله من ذل العبودية للمخلوقين والأهواء؟',
      fr: 'Comment l’adoration d’Allah libère-t-elle l’être humain des autres servitudes ?',
      en: 'How does worshipping Allah free us from enslavement to people and desires?',
    },
    quranVerse: {
      arabic: '﴿ضَرَبَ اللَّهُ مَثَلًا رَّجُلًا فِيهِ شُرَكَاءُ مُتَشَاكِسُونَ وَرَجُلًا سَلَمًا لِّرَجُلٍ هَلْ يَسْتَوِيَانِ مَثَلًا﴾',
      reference: 'سورة الزمر ٢٩',
    },
    coreAnswer: {
      ar: 'الإنسان مفطور على التعبد والتعلق؛ فإن لم يعبد الله الواحد القهار، صار عبداً لماله أو لشهوته أو للموضة أو لخوفه من الناس.',
      fr: 'Celui qui refuse de se soumettre au Créateur unique finit inévitablement esclave de ses désirs, de l’argent ou du regard d’autrui.',
      en: 'Human nature always serves something; refusing servitude to the One Merciful Lord inevitably bends the heart to greed, ego, status, or fear.',
    },
    deepReflection: {
      ar: 'حين يخر العبد ساجداً لله وحده يرفع الله رأسه أمام الدنيا كلها؛ فلا ينحني لظالم ولا يذل لرزق يعلم أنه بيد الله.',
      fr: 'Le front qui se pose au sol pour Allah ne s’incline jamais servilement devant une créature.',
      en: 'The forehead that bows to Allah never grovels before tyrants or anxious illusions.',
    },
    practicalFruit: {
      ar: 'تذكّر في سجودك: أنا عبدٌ للملك الأعظم، فلا أخشى غيره ولا أذل لشهوة.',
      fr: 'Rappelle-toi en Soujoud : serviteur du Roi suprême, libre devant toute créature.',
      en: 'Whisper in Sujud: I belong to the Sovereign King, so I fear no one else.',
    },
  },
  {
    id: 'ww-3',
    number: 3,
    category: { ar: 'دليل الفطرة والعقل', fr: 'Raison & Nature Saine (Fitrah)', en: 'Reason & Innate Fitrah' },
    question: {
      ar: 'لماذا تدل الفطرة والعقل والكون على استحقاق الله وحده للعبادة؟',
      fr: 'Pourquoi la raison saine (Fitrah) et l’univers témoignent-ils du droit exclusif d’Allah ?',
      en: 'Why do innate human intuition (Fitrah) and cosmic order point to worshipping Allah?',
    },
    quranVerse: {
      arabic: '﴿فِطْرَتَ اللَّهِ الَّتِي فَطَرَ النَّاسَ عَلَيْهَا ۚ لَا تَبْدِيلَ لِخَلْقِ اللَّهِ﴾ · ﴿أَمْ خُلِقُوا مِنْ غَيْرِ شَيْءٍ أَمْ هُمُ الْخَالِقُونَ﴾',
      reference: 'الروم ٣٠ · الطور ٣٥',
    },
    coreAnswer: {
      ar: 'من البداهة العقلية أن كل مصنوع بديع لا بد له من صانع حكيم، وأن المخلوق العاجز لا يملك أن يخلق ذبابة؛ فحق الخالق المدبر أن يُحب ويُطاع ويُشكر.',
      fr: 'Chaque être humain naît avec l’élan naturel vers le Créateur qui a agencé avec perfection l’univers, l’œil, le cœur et les astres.',
      en: 'Nothing intricate comes from nothingness, nor did humanity create itself. Naturally, the Wise Designer who sustains every breath merits love and obedience.',
    },
    deepReflection: {
      ar: 'في لحظات الخطر والغرق، تسقط كل الأوهام ويهتف حتى المنكر: يا رب! لأن الفطرة محفورة في أعماق النفس.',
      fr: 'Dans la détresse extrême, les voiles tombent et l’âme crie spontanément vers son Seigneur.',
      en: 'In moments of sudden crisis, every ideological mask falls and the heart instinctively cries out to God.',
    },
    practicalFruit: {
      ar: 'تأمل كل يوم آية في جسمك أو في السماء وقل: سبحان من أبدع وأحكم!',
      fr: 'Contemple chaque jour un signe dans les cieux ou en toi-même avec gratitude.',
      en: 'Pause daily to observe one sign in creation and proclaim SubhanAllah.',
    },
  },
  {
    id: 'ww-4',
    number: 4,
    category: { ar: 'شكر المنعم الجواد', fr: 'Gratitude envers le Bienfaiteur', en: 'Gratitude to the Benefactor' },
    question: {
      ar: 'ما علاقة العبادة بشكر نعم الله التي لا تُحصى علينا في كل لحظة؟',
      fr: 'Quel lien unit l’adoration à la reconnaissance des bienfaits infinis ?',
      en: 'How is worship the natural expression of gratitude for endless blessings?',
    },
    quranVerse: {
      arabic: '﴿وَإِن تَعُدُّوا نِعْمَةَ اللَّهِ لَا تُحْصُوهَا﴾ · ﴿وَمَا بِكُم مِّن نِّعْمَةٍ فَمِنَ اللَّهِ﴾',
      reference: 'النحل ١٨ و٥٣ · إبراهيم ٧',
    },
    coreAnswer: {
      ar: 'البصر والسمع والعقل والهواء والماء والوالدان كلها عطايا مجانية من الله؛ ومن المروءة والعدل أن يُشكر المنعم على نعمه بالقلب واللسان والجوارح، وهو عين العبادة.',
      fr: 'La vue, le souffle, la santé et l’amour familial sont des dons purs ; remercier le Donateur par l’amour et la loyauté est la plus noble justice.',
      en: 'Sight, heartbeat, intellect, rain, and loved ones are unmerited gifts; honoring the Giver with gratitude in heart, tongue, and deeds is pure justice.',
    },
    deepReflection: {
      ar: 'كان النبي ﷺ يقوم الليل حتى تتفطر قدماه؛ فلما سُئل وقد غُفر له قال: «أفلا أكون عبداً شكوراً!»؛ فالعبادة قمة الوفاء والامتنان لا خوف الخائفين فقط.',
      fr: 'Le Prophète ﷺ priait longuement la nuit en disant : « Ne serais-je pas un serviteur reconnaissant ? »',
      en: 'The Prophet ﷺ stood in long night prayer simply saying: "Should I not be a grateful servant?" Worship at its peak is pure love and gratitude.',
    },
    practicalFruit: {
      ar: 'ابدأ صباحك بحمد الله على ثلاث نعم محددة لم تنتبه لها من قبل.',
      fr: 'Remercie Allah chaque matin pour trois bienfaits précis.',
      en: 'Begin each morning thanking Allah for three specific blessings you rarely notice.',
    },
  },
  {
    id: 'ww-5',
    number: 5,
    category: { ar: 'سكينة القلب وعلاج القلق', fr: 'Sérénité du Cœur', en: 'Peace of Heart' },
    question: {
      ar: 'لماذا يجد العابد لله طمأنينة يعجز عن شرائها أثرياء العالم؟',
      fr: 'Pourquoi l’adorateur sincère jouit-il d’une sérénité que nulle fortune ne peut acheter ?',
      en: 'Why do worshippers experience a tranquility wealth cannot buy?',
    },
    quranVerse: {
      arabic: '﴿الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾',
      reference: 'سورة الرعد ٢٨',
    },
    coreAnswer: {
      ar: 'لأن المخلوقات فانية ومتغيرة، والقلب إذا تعلّق بالفاني عاش في قلق الفقد، أما من تعلّق بالحي القيوم اطمأن لأنه يستند إلى ركن لا يزول.',
      fr: 'Tout attachement aux choses éphémères engendre l’angoisse ; seul le lien avec l’Éternel stabilise le cœur.',
      en: 'Everything worldly is fragile and temporary; tying your heart to temporary things breeds anxiety, whereas relying on the Ever-Living brings unshakable calm.',
    },
    deepReflection: {
      ar: 'في الدعاء والذكر يعلم المؤمن أن هناك رباً يسمعه، يرحمه، يدبر أمره، ويعوضه في الآخرة عن كل دمعة ووجع.',
      fr: 'Dans la prière, le croyant sait qu’un Seigneur Miséricordieux entend sa peine et transforme toute épreuve en élévation.',
      en: 'In prayer and Dhikr, the believer knows a Merciful Lord hears every tear, arranges every affair, and rewards every patient step.',
    },
    practicalFruit: {
      ar: 'عند الشعور بضيق أو توتر، توضأ وصلِّ ركعتين وناجِ الله بصدق خمس دقائق.',
      fr: 'Lors d’une angoisse, accomplis le Wudu et prie deux rakahs en confiant ton cœur à Allah.',
      en: 'When overwhelmed by stress, make Wudu, pray two calm rakahs, and speak honestly to Allah.',
    },
  },
  {
    id: 'ww-6',
    number: 6,
    category: { ar: 'العدل والغاية من الحياة', fr: 'Sens de la Vie & Justice', en: 'Meaning & Ultimate Justice' },
    question: {
      ar: 'ماذا تفقد الحياة لو أزلنا منها عبادة الله واليوم الآخر؟',
      fr: 'Quel sens aurait l’existence sans Dieu et sans Jour du Jugement ?',
      en: 'What happens to human meaning and justice without Allah and the Hereafter?',
    },
    quranVerse: {
      arabic: '﴿أَفَحَسِبْتُمْ أَنَّمَا خَلَقْنَاكُمْ عَبَثًا وَأَنَّكُمْ إِلَيْنَا لَا تُرْجَعُونَ﴾',
      reference: 'سورة المؤمنون ١١٥',
    },
    coreAnswer: {
      ar: 'بعبادة الله تصبح لحياتك رسالة وكرامة وهدف لا ينقطع بالموت؛ ويطمئن المظلوم أن هناك حكماً عدلاً لا يضيع عنده مثقال ذرة.',
      fr: 'Sans Allah ni vie future, la souffrance serait absurde et l’injustice resterait impunie ; avec Lui, chaque bien est éternisé.',
      en: 'Without God and accountability, tyranny could go unpunished and sacrifice would vanish; with Allah, every atom of goodness lives forever.',
    },
    deepReflection: {
      ar: 'العبادة تمنح كل عمل عادي قيمة خالدة: ابتسامتك، لقمة في فم أهلك، صدقك في عملك، كلها تتحول بالنية لله إلى حسنات باقية.',
      fr: 'L’intention sincère transforme le moindre acte quotidien — un sourire, un travail honnête — en adoration récompensée.',
      en: 'Through sincere intention, ordinary moments—honest work, caring for family, a kind word—become eternal acts of worship.',
    },
    practicalFruit: {
      ar: 'احتسب عملك ودراستك ورعايتك لأسرتك اليوم قربة إلى الله.',
      fr: 'Fais aujourd’hui de ton travail et de ton service familial une intention sincère pour Allah.',
      en: 'Renew your intention today so your daily work and family care count as worship.',
    },
  },
  {
    id: 'ww-7',
    number: 7,
    category: { ar: 'كمال أسمائه وجماله', fr: 'Beauté des Noms Divins', en: 'Beauty of Divine Names' },
    question: {
      ar: 'لماذا يُعبد الله محبةً وتعظيماً لكمال أسمائه الحسنى؟',
      fr: 'Pourquoi adore-t-on Allah d’abord par amour et admiration pour Ses Noms parfaits ?',
      en: 'Why do hearts fall in love with worshipping Allah through His Beautiful Names?',
    },
    quranVerse: {
      arabic: '﴿وَلِلَّهِ الْمَثَلُ الْأَعْلَىٰ ۚ وَهُوَ الْعَزِيزُ الْحَكِيمُ﴾ · ﴿وَرَحْمَتِي وَسِعَتْ كُلَّ شَيْءٍ﴾',
      reference: 'النحل ٦٠ · الأعراف ١٥٦',
    },
    coreAnswer: {
      ar: 'الله هو الودود اللطيف الكريم الشكور؛ كل جمال ورحمة في الخلق هي أثر من رحمته، وكلما عرف العبد ربه ازداد شوقاً إلى مناجاته.',
      fr: 'Toute beauté, bonté et tendresse dans la création n’est qu’un reflet infime de la perfection d’Allah.',
      en: 'Every trace of beauty, kindness, and mercy in the universe is a tiny reflection of Allah’s infinite perfection; knowing Him makes worship a joy.',
    },
    deepReflection: {
      ar: 'ليس الله قاسياً يتربص بالعباد كما يصوره بعض الجاهلين، بل هو أرحم بعبده من الأم بولدها، ويفرح بتوبة التائبين.',
      fr: 'Allah est plus miséricordieux envers Son serviteur que la mère la plus tendre envers son enfant.',
      en: 'Allah is far more merciful to His servant than a loving mother is to her own child, rejoicing whenever a heart turns back.',
    },
    practicalFruit: {
      ar: 'احفظ كل يوم اسماً واحداً من أسماء الله الحسنى وادعُ الله به في سجودك.',
      fr: 'Mémorise un Nom d’Allah chaque jour et invoque-Le par ce Nom.',
      en: 'Reflect on one Name of Allah daily and invoke Him by it in your personal Dua.',
    },
  },
  {
    id: 'ww-8',
    number: 8,
    category: { ar: 'شبهات وتساؤلات شائعة', fr: 'Réponses aux Questions', en: 'Answering Deep Questions' },
    question: {
      ar: 'ما الحكمة من الابتلاء والألم في الدنيا وكيف نجيب من يتساءل عنها؟',
      fr: 'Quel est le sens des épreuves et de la souffrance dans ce monde ?',
      en: 'If Allah is All-Merciful, why do tests and hardships exist in this life?',
    },
    quranVerse: {
      arabic: '﴿الَّذِي خَلَقَ الْمَوْتَ وَالْحَيَاةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا ۚ وَهُوَ الْعَزِيزُ الْغَفُورُ﴾',
      reference: 'سورة الملك ٢',
    },
    coreAnswer: {
      ar: 'الدنيا دار امتحان مؤقتة وليست دار الجنة الأبدية؛ والألم يكشف معادن الناس في الصبر والرحمة والتضامن، ويرفع الدرجات، وعنده تعالى جنة تنسي كل بلاء بمجرد غمسة.',
      fr: 'Ce monde est une salle d’épreuve temporaire où la patience et la solidarité révèlent la valeur morale, avant la justice et la béatitude éternelles.',
      en: 'This world is a brief testing ground rather than eternal Paradise; trials refine character, awaken compassion, and earn immeasurable eternal reward.',
    },
    deepReflection: {
      ar: 'النظر إلى الدنيا وحدها يربك الإنسان، أما النظر إلى القصة كاملة (دنيا فانية + بعث وحساب + جنة خالدة) فيجعل كل حكمة الله واضحة مشرقة.',
      fr: 'En intégrant l’Au-delà dans l’équation, l’apparente énigme de l’épreuve s’illumine de sagesse.',
      en: 'Viewing worldly pain without the Hereafter is like judging a novel from one torn page; the eternal picture reveals perfect justice and mercy.',
    },
    practicalFruit: {
      ar: 'عند رؤية بلاء حولك بادر بالإحسان والمساعدة، وادعُ الله بالثبات واللطف.',
      fr: 'Réponds à toute souffrance autour de toi par l’entraide et la prière.',
      en: 'Respond to suffering around you with practical kindness, charity, and sincere prayer.',
    },
  },
];
