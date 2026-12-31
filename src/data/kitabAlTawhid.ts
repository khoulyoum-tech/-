import { Language } from '../types';

export interface TawhidChapter {
  id: string;
  number: number;
  title: Record<Language, string>;
  quranProof: {
    arabic: string;
    translation: Record<Language, string>;
    reference: string;
  };
  hadithProof: {
    arabic: string;
    translation: Record<Language, string>;
    source: string;
  };
  explanation: Record<Language, string>;
  masail: Record<Language, string[]>;
}

export const KITAB_AL_TAWHID_CHAPTERS: TawhidChapter[] = [
  {
    id: 'kt-1',
    number: 1,
    title: {
      ar: 'باب كتاب التوحيد وقول الله تعالى: ﴿وَمَا خَلَقْتُ الْجِنَّ وَالْإِنسَ إِلَّا لِيَعْبُدُونِ﴾',
      fr: 'Chapitre 1 : Le Tawhid — La finalité de la création',
      en: 'Chapter 1: Kitab al-Tawhid — Purpose of Creation',
    },
    quranProof: {
      arabic: '﴿وَمَا خَلَقْتُ الْجِنَّ وَالْإِنسَ إِلَّا لِيَعْبُدُونِ﴾ · ﴿وَلَقَدْ بَعَثْنَا فِي كُلِّ أُمَّةٍ رَّسُولًا أَنِ اعْبُدُوا اللَّهَ وَاجْتَنِبُوا الطَّاغُوتَ﴾',
      translation: {
        ar: 'الحكمة العظمى من خلق الثقلين وإرسال جميع الرسل هي توحيد الله بالعبادة وإفراده بها.',
        fr: '« Je n’ai créé les djinns et les hommes que pour qu’ils M’adorent. » (Coran 51:56)',
        en: '"I did not create jinn and mankind except to worship Me." (Quran 51:56)',
      },
      reference: 'الذاريات ٥٦ · النحل ٣٦ · الإسراء ٢٣',
    },
    hadithProof: {
      arabic: 'عَنْ مُعَاذِ بْنِ جَبَلٍ رضي الله عنه قَالَ: قَالَ رَسُولُ اللَّهِ ﷺ: «حَقُّ اللَّهِ عَلَى الْعِبَادِ أَنْ يَعْبُدُوهُ وَلَا يُشْرِكُوا بِهِ شَيْئًا، وَحَقُّ الْعِبَادِ عَلَى اللَّهِ أَلَّا يُعَذِّبَ مَنْ لَا يُشْرِكُ بِهِ شَيْئًا».',
      translation: {
        ar: 'حق الله على العباد أن يعبدوه ولا يشركوا به شيئاً، ومن حققه نجا من العذاب.',
        fr: '« Le droit d’Allah sur Ses serviteurs est qu’ils L’adorent sans rien Lui associer. » — Boukhari & Mouslim',
        en: '"Allah’s right upon His servants is that they worship Him and associate nothing with Him." — Bukhari & Muslim',
      },
      source: 'متفق عليه (صحيح البخاري ومسلم)',
    },
    explanation: {
      ar: 'يبدأ الإمام محمد بن عبد الوهاب رحمه الله كتاب التوحيد ببيان أعظم أصل في الإسلام: أن العبادة حق خالص لله وحده، وبها أُرسل كل رسول من نوح عليه السلام إلى خاتمهم محمد ﷺ، وبها تتحرر نفس الإنسان من عبودية المخلوقين.',
      fr: 'Ce chapitre fondateur établit que le Tawhid (l’unicité dans l’adoration) est la raison même de notre existence et le message commun de tous les Prophètes.',
      en: 'This opening chapter establishes that pure monotheistic worship is the core purpose of existence and the unifying message sent through every Prophet.',
    },
    masail: {
      ar: [
        'بيان الحكمة الربانية في خلق الجن والإنس وهي عبادة الله وحده.',
        'أن العبادة هي التوحيد، لأن الخصومة بين الرسل وأممهم كانت في إفراد الله بالعبادة.',
        'وجوب الكفر بالطاغوت مع الإيمان بالله كما في قوله ﴿أَنِ اعْبُدُوا اللَّهَ وَاجْتَنِبُوا الطَّاغُوتَ﴾.',
        'عظم فضل من أقام حق الله في التوحيد وحسن ظنه بالله في النجاة.',
      ],
      fr: [
        'L’adoration (Al-Ibadah) signifie l’unicité d’Allah dans tous les actes de dévotion.',
        'Tous les Prophètes ont appelé à adorer Allah seul et à délaisser les fausses divinités.',
        'La récompense immense promise à celui qui meurt sur le Tawhid pur.',
      ],
      en: [
        'The supreme wisdom of creating mankind and jinn is worshipping Allah alone.',
        'Worship is only accepted when anchored in pure Tawhid free of association.',
        'The immense mercy promised to whoever upholds Allah’s right without Shirk.',
      ],
    },
  },
  {
    id: 'kt-2',
    number: 2,
    title: {
      ar: 'باب فضل التوحيد وما يُكفِّر من الذنوب',
      fr: 'Chapitre 2 : Le mérite du Tawhid et l’expiation des péchés',
      en: 'Chapter 2: The Virtue of Tawhid & How It Expiates Sins',
    },
    quranProof: {
      arabic: '﴿الَّذِينَ آمَنُوا وَلَمْ يَلْبِسُوا إِيمَانَهُم بِظُلْمٍ أُولَٰئِكَ لَهُمُ الْأَمْنُ وَهُم مُّهْتَدُونَ﴾',
      translation: {
        ar: 'الظلم في الآية فسّره النبي ﷺ بالشرك؛ فمن خلص إيمانه من الشرك نال الأمن التام والهداية.',
        fr: '« Ceux qui ont cru et n’ont point troublé la pureté de leur foi par une injustice (le shirk) ont la sécurité et sont bien guidés. » (6:82)',
        en: '"Those who believe and do not mix their belief with injustice [shirk] — they will have security and are rightly guided." (6:82)',
      },
      reference: 'سورة الأنعام ٨٢',
    },
    hadithProof: {
      arabic: '«مَنْ شَهِدَ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ... أَدْخَلَهُ اللَّهُ الْجَنَّةَ عَلَى مَا كَانَ مِنَ الْعَمَلِ».',
      translation: {
        ar: 'من حقق الشهادتين وعرف حقهما أدخله الله الجنة ومحا عنه ما سلف من خطاياه.',
        fr: '« Quiconque atteste sincèrement qu’il n’y a de divinité qu’Allah seul... Allah le fera entrer au Paradis. » — Boukhari & Mouslim',
        en: '"Whoever testifies sincerely that none is worthy of worship except Allah alone... Allah will admit him to Paradise." — Bukhari & Muslim',
      },
      source: 'متفق عليه · وحديث البطاقة في الترمذي',
    },
    explanation: {
      ar: 'التوحيد الخالص ليس مجرد كلمة باللسان، بل يقين في القلب وإخلاص في العمل، وهو أعظم سبب لمحو الذنوب ونيل الأمن التام في الدنيا والآخرة.',
      fr: 'Le Tawhid vécu avec sincérité efface les fautes et procure au cœur une sérénité que rien en ce monde ne peut ébranler.',
      en: 'Genuine Tawhid lived with conviction and humility is the greatest expiation of sins and brings inner peace and lasting security.',
    },
    masail: {
      ar: [
        'سعة فضل الله وكرمه في مضاعفة الحسنات وتكفير السيئات بأهل التوحيد.',
        'تفسير الظلم في آية الأنعام بالشرك بالله كما فسره النبي ﷺ بآية لقمان.',
        'رجحان كلمة التوحيد الصادقة في الميزان يوم القيامة.',
      ],
      fr: [
        'L’immense générosité d’Allah envers celui qui purifie sa foi.',
        'Le sens du mot « Dhulm » dans Coran 6:82 est le polythéisme (Shirk).',
        'Le poids incomparable de La ilaha illa Allah dans la Balance.',
      ],
      en: [
        'Allah’s immense grace in wiping away sins through sincere monotheism.',
        'Clarifying that "injustice" in Quran 6:82 refers to Shirk, as explained by the Prophet ﷺ.',
        'The unmatched weight of sincere La ilaha illa Allah on the Scale.',
      ],
    },
  },
  {
    id: 'kt-3',
    number: 3,
    title: {
      ar: 'باب من حقق التوحيد دخل الجنة بغير حساب',
      fr: 'Chapitre 3 : Quiconque réalise pleinement le Tawhid entre au Paradis sans jugement',
      en: 'Chapter 3: Fulfilling Pure Tawhid & Entering Paradise Without Reckoning',
    },
    quranProof: {
      arabic: '﴿إِنَّ إِبْرَاهِيمَ كَانَ أُمَّةً قَانِتًا لِّلَّهِ حَنِيفًا وَلَمْ يَكُ مِنَ الْمُشْرِكِينَ﴾',
      translation: {
        ar: 'وصف الله خليله إبراهيم بأربع صفات كمال: أمة قدوة، قانتاً مطيعاً، حنيفاً مقبلاً على الله، مبرأ من الشرك.',
        fr: '« Ibrahim était un guide (Oummah) obéissant envers Allah, voué exclusivement à Lui, et n’était point du nombre des associateurs. » (16:120)',
        en: '"Indeed, Ibrahim was a comprehensive leader, devoutly obedient to Allah, inclining toward truth, and never of the polytheists." (16:120)',
      },
      reference: 'سورة النحل ١٢٠ · المؤمنون ٥٩',
    },
    hadithProof: {
      arabic: '«هُمُ الَّذِينَ لَا يَسْتَرْقُونَ، وَلَا يَكْتَوُونَ، وَلَا يَتَطَيَّرُونَ، وَعَلَى رَبِّهِمْ يَتَوَكَّلُونَ».',
      translation: {
        ar: 'هؤلاء السبعون ألفاً الذين يدخلون الجنة بلا حساب ولا عذاب؛ لكمال توكلهم على الله وتعلق قلوبهم به وحده.',
        fr: '« Ce sont ceux qui ne demandent pas qu’on leur fasse de roqya par dépendance, ne pratiquent pas la cautérisation, ne croient pas aux mauvais présages et placent leur confiance absolue en leur Seigneur. »',
        en: '"They are those who do not seek superficial charms, do not practice branding, do not believe in omens, and upon their Lord they solely rely." — Bukhari & Muslim',
      },
      source: 'متفق عليه (حديث ابن عباس رضي الله عنهما)',
    },
    explanation: {
      ar: 'تحقيق التوحيد يعني تصفيته من الشرك الأكبر والشرك الأصغر والبدع والمعاصي، مع بلوغ كمال التوكل واليقين بأن النافع الضار هو الله وحده مع الأخذ بالأسباب المشروعة.',
      fr: 'Réaliser le Tawhid au degré d’excellence consiste à purifier son cœur de toute superstition et à s’appuyer entièrement sur Allah.',
      en: 'Perfecting Tawhid elevates the believer into complete trust in Allah, free from superstitions and spiritual dependency on created things.',
    },
    masail: {
      ar: [
        'مراتب الناس في التوحيد ومنزلة السبعين ألفاً ومعهم مع كل ألف سبعون ألفاً.',
        'فضل كمال التوكل على الله مع جواز التداوي المباح دون تعلق القلب بالمخلوق.',
        'ذم التطير والتشاؤم لأنه يقدح في كمال التوحيد وحسن الظن بالله.',
      ],
      fr: [
        'Les degrés des croyants dans l’accomplissement du Tawhid.',
        'La vertu de la confiance absolue en Allah (Tawakkul).',
        'Le rejet total des superstitions et mauvais présages.',
      ],
      en: [
        'The high rank of believers who refine Tawhid to its purest form.',
        'Complete reliance on Allah while taking permissible practical means.',
        'Why superstition and omens contradict serene trust in Allah.',
      ],
    },
  },
  {
    id: 'kt-4',
    number: 4,
    title: {
      ar: 'باب الخوف من الشرك',
      fr: 'Chapitre 4 : La crainte du polythéisme (Shirk)',
      en: 'Chapter 4: Fearing Shirk & Guarding the Heart',
    },
    quranProof: {
      arabic: '﴿إِنَّ اللَّهَ لَا يَغْفِرُ أَن يُشْرَكَ بِهِ وَيَغْفِرُ مَا دُونَ ذَٰلِكَ لِمَن يَشَاءُ﴾',
      translation: {
        ar: 'من مات على الشرك الأكبر دون توبة لا يُغفر له، أما ما دون الشرك فهو تحت مشيئة الله.',
        fr: '« Certes Allah ne pardonne pas qu’on Lui associe quoi que ce soit, à part cela Il pardonne à qui Il veut. » (Coran 4:48)',
        en: '"Indeed, Allah does not forgive association with Him, but He forgives what is less than that for whom He wills." (4:48)',
      },
      reference: 'النساء ٤٨ · إبراهيم ٣٥',
    },
    hadithProof: {
      arabic: '«أَخْوَفُ مَا أَخَافُ عَلَيْكُمُ الشِّرْكُ الأَصْغَرُ»، قَالُوا: وَمَا الشِّرْكُ الأَصْغَرُ؟ قَالَ: «الرِّيَاءُ».',
      translation: {
        ar: 'خاف النبي ﷺ على أصحابه وخيار الأمة من الرياء الخفي الذي يفسد العمل إذا قارنه.',
        fr: '« Ce que je crains le plus pour vous est le petit shirk : l’ostentation (Ar-Riya’). » — Ahmad',
        en: '"What I fear most for you is minor shirk: showing off (Riya)." — Musnad Ahmad',
      },
      source: 'رواه أحمد وصححه الألباني',
    },
    explanation: {
      ar: 'إذا كان خليل الله إبراهيم عليه السلام دعا ربه: ﴿وَاجْنُبْنِي وَبَنِيَّ أَن نَّعْبُدَ الْأَصْنَامَ﴾ فالمؤمن أولى أن يخاف على قلبه من الشرك الجلي والخفي، فيتعلم حدود التوحيد ويخلص نيته لله في كل ساعة.',
      fr: 'Si le Prophète Ibrahim implorait la protection contre l’idolâtrie, le croyant doit veiller constamment sur la pureté de son intention.',
      en: 'If Prophet Ibrahim prayed to be protected from idolatry, believers must continually guard their hearts from visible and hidden showing off.',
    },
    masail: {
      ar: [
        'عظم خطر الشرك وأنه أعظم الذنوب عند الله تعالى.',
        'خوف الأنبياء والصالحين على أنفسهم من الزيغ والفتن في التوحيد.',
        'تعلم الدعاء النبوي: «اللهم إني أعوذ بك أن أشرك بك وأنا أعلم وأستغفرك لما لا أعلم».',
      ],
      fr: [
        'La gravité extrême du Shirk comme seul péché impardonnable sans repentir.',
        'L’humilité des Prophètes qui redoutaient toute déviation du cœur.',
        'L’importance de l’invocation quotidienne contre l’ostentation.',
      ],
      en: [
        'Understanding why Shirk is the gravest spiritual danger.',
        'Learning the Prophetic Dua seeking refuge from known and unknown Shirk.',
        'Guarding acts of worship from seeking praise of people.',
      ],
    },
  },
  {
    id: 'kt-5',
    number: 5,
    title: {
      ar: 'باب الدعاء إلى شهادة أن لا إله إلا الله',
      fr: 'Chapitre 5 : L’appel à l’attestation de La ilaha illa Allah',
      en: 'Chapter 5: Calling to the Testimony of La ilaha illa Allah',
    },
    quranProof: {
      arabic: '﴿قُلْ هَٰذِهِ سَبِيلِي أَدْعُو إِلَى اللَّهِ ۚ عَلَىٰ بَصِيرَةٍ أَنَا وَمَنِ اتَّبَعَنِي﴾',
      translation: {
        ar: 'طريق النبي ﷺ وأتباعه هو الدعوة إلى الله وإخلاص الدين على علم ويقين وبصيرة وحكمة.',
        fr: '« Dis : Voici ma voie ; j’appelle les gens à Allah avec clairvoyance, moi et ceux qui me suivent. » (12:108)',
        en: '"Say: This is my way; I invite to Allah with insight and clear knowledge, I and those who follow me." (12:108)',
      },
      reference: 'سورة يوسف ١٠٨',
    },
    hadithProof: {
      arabic: '«فَلْيَكُنْ أَوَّلَ مَا تَدْعُوهُمْ إِلَيْهِ شَهَادَةُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ...» — حديث بعث معاذ إلى اليمن.',
      translation: {
        ar: 'تُقدَّم الدعوة إلى التوحيد أولاً ثم الصلاة ثم الزكاة بالتدرج والرفق والعلم.',
        fr: '« Que la première chose à laquelle tu les appelles soit d’attester qu’il n’y a de divinité digne d’adoration qu’Allah... » — Boukhari & Mouslim',
        en: '"Let the first thing you invite them to be testifying that none has the right to be worshipped except Allah..." — Bukhari & Muslim',
      },
      source: 'متفق عليه',
    },
    explanation: {
      ar: 'لا تصح الدعوة إلا بالعلم والرفق والإخلاص لله لا للحزب أو النفس؛ فيبدأ الداعي بالأهم فالأهم، ويخاطب الناس بالحكمة والموعظة الحسنة.',
      fr: 'Inviter à Allah exige science, sagesse, douceur et sincérité afin de guider les cœurs vers la vérité.',
      en: 'Calling others to faith requires sound knowledge, gentleness, and pure sincerity—prioritizing Tawhid before branches of law.',
    },
    masail: {
      ar: [
        'اشتراط البصيرة (العلم واليقين) في الدعوة إلى الله.',
        'وجوب البدء بأصل الدين والتوحيد قبل الفروع.',
        'التنبيه على الإخلاص لله في الدعوة والبعد عن التعصب.',
      ],
      fr: [
        'La nécessité d’agir avec science et clairvoyance.',
        'La priorité méthodologique du Tawhid dans l’éducation religieuse.',
      ],
      en: [
        'Insight (Basirah) requires deep understanding of both scripture and human wisdom.',
        'Educational priority starts with creed before secondary details.',
      ],
    },
  },
  {
    id: 'kt-6',
    number: 6,
    title: {
      ar: 'باب تفسير التوحيد وشهادة أن لا إله إلا الله',
      fr: 'Chapitre 6 : Le sens réel du Tawhid et de la Shahada',
      en: 'Chapter 6: Explaining the True Meaning of La ilaha illa Allah',
    },
    quranProof: {
      arabic: '﴿وَإِذْ قَالَ إِبْرَاهِيمُ لِأَبِيهِ وَقَوْمِهِ إِنَّنِي بَرَاءٌ مِّمَّا تَعْبُدُونَ ۝ إِلَّا الَّذِي فَطَرَنِي﴾',
      translation: {
        ar: 'التوحيد يقوم على ركنين متلازمين: النفي (البراءة مما يُعبد من دون الله) والإثبات (العبادة للخالق الفاطر وحده).',
        fr: '« Je désavoue totalement ce que vous adorez, à l’exception de Celui qui m’a créé. » (43:26-27)',
        en: '"Indeed, I am disassociated from that which you worship, except for He who created me." (43:26-27)',
      },
      reference: 'الزخرف ٢٦–٢٨ · الإسراء ٥٧ · التوبة ٣١',
    },
    hadithProof: {
      arabic: '«مَنْ قَالَ لَا إِلَهَ إِلَّا اللَّهُ، وَكَفَرَ بِمَا يُعْبَدُ مِنْ دُونِ اللَّهِ، حَرُمَ مَالُهُ وَدَمُهُ، وَحِسَابُهُ عَلَى اللَّهِ».',
      translation: {
        ar: 'لا ينفع النطق المجرد إلا إذا اقترن بالتبرؤ من كل معبود سوى الله وبإفراد الله بالطاعة.',
        fr: '« Celui qui dit La ilaha illa Allah et rejette ce qui est adoré en dehors d’Allah... » — Sahih Mouslim',
        en: '"Whoever says La ilaha illa Allah and rejects whatever is worshipped besides Allah..." — Sahih Muslim',
      },
      source: 'صحيح مسلم',
    },
    explanation: {
      ar: 'هذا الباب يوضح حقيقة «لا إله إلا الله»: أي لا معبود بحق في الوجود إلا الله؛ فلا يكفي الإقرار بأن الله هو الخالق الرازق، بل لا بد أن يكون هو المعبود المحبوب المطاع وحده.',
      fr: 'La ilaha illa Allah signifie « Nul ne mérite l’adoration si ce n’est Allah », unissant négation de tout faux culte et dévotion exclusive au Créateur.',
      en: 'La ilaha illa Allah means none has the rightful claim to worship except Allah—uniting rejection of all false devotion with exclusive worship of the Creator.',
    },
    masail: {
      ar: [
        'ركنا لا إله إلا الله: النفي والإثبات.',
        'أهمية طاعة العلماء والأمراء في معروف الله، والتحذير من الطاعة في تحليل الحرام أو تحريم الحلال.',
        'أن محبة الله ورجاءه والخوف منه من صميم العبادة.',
      ],
      fr: [
        'Les deux piliers de la Shahada : négation (La ilaha) et affirmation (illa Allah).',
        'Ne suivre aucune autorité dans la désobéissance au Créateur.',
      ],
      en: [
        'Two inseparable pillars of the testimony: negation and affirmation.',
        'True love, hope, and reverent awe belong solely to Allah.',
      ],
    },
  },
  {
    id: 'kt-7',
    number: 7,
    title: {
      ar: 'باب من الشرك لبس الحلقة والخيط ونحوهما لرفع البلاء أو دفعه',
      fr: 'Chapitre 7 : Porter anneaux ou talismans pour repousser un mal relève du Shirk',
      en: 'Chapter 7: Wearing Rings, Threads or Charms for Protection',
    },
    quranProof: {
      arabic: '﴿قُلْ أَفَرَأَيْتُم مَّا تَدْعُونَ مِن دُونِ اللَّهِ إِنْ أَرَادَنِيَ اللَّهُ بِضُرٍّ هَلْ هُنَّ كَاشِفَاتُ ضُرِّهِ﴾',
      translation: {
        ar: 'لا كاشف للضر ولا جالب للخير إلا الله وحده؛ فلا خيط ولا تميمة تملك نفعاً أو ضراً.',
        fr: '« Si Allah me veut un mal, ces divinités pourraient-elles dissiper Son mal ? » (Coran 39:38)',
        en: '"If Allah intended for me some harm, could they remove His harm?" (Quran 39:38)',
      },
      reference: 'سورة الزمر ٣٨',
    },
    hadithProof: {
      arabic: 'أن النبي ﷺ رأى رجلاً في يده حلقة من صُفر فقال: «ما هذه؟» قال: من الواهنة. فقال: «انْزِعْهَا فَإِنَّهَا لَا تَزِيدُكَ إِلَّا وَهْنًا، فَإِنَّكَ لَوْ مِتَّ وَهِيَ عَلَيْكَ مَا أَفْلَحْتَ أَبَدًا».',
      translation: {
        ar: 'نهى النبي ﷺ عن تعليق الخيوط والحلقات طلباً للشفاء أو الوقاية لأنه تعلق بغير الله.',
        fr: '« Ôte-la, car elle ne fera qu’augmenter ta faiblesse ! » — Mousnad Ahmad',
        en: '"Take it off, for it only increases you in weakness!" — Musnad Ahmad',
      },
      source: 'رواه أحمد وابن ماجه · والترمذي في التمائم',
    },
    explanation: {
      ar: 'الشريعة تأمر بالتداوي بالأسباب المعلومة المشروعة (الطب المباح والرقية الشرعية والدعاء)، وتُحرِّم التعلق بالتمائم والخرز والخيوط لأنها أوهام تُفسد العقيدة وتُعلِّق القلب بجماد لا ينفع.',
      fr: 'L’Islam encourage les soins médicaux authentiques et l’invocation, tout en interdisant amulettes et porte-bonheur qui corrompent la foi.',
      en: 'Islam encourages verified medical care and authentic prayer while forbidding charms and superstitious bracelets that corrupt faith.',
    },
    masail: {
      ar: [
        'التفريق بين الأسباب المشروعة الثابتة طبياً أو شرعياً وبين الخرافات الوهمية.',
        'التغليظ الشديد في التمائم ولو ظن صاحبها فيها الخير.',
        'كفاية القرآن والأذكار النبوية للتحصين الحقيقي بإذن الله.',
      ],
      fr: [
        'Distinguer les causes réelles reconnues des superstitions interdites.',
        'La suffisance du Coran et des Adhkar pour la vraie protection.',
      ],
      en: [
        'Distinguishing genuine medical/scriptural means from superstition.',
        'Why prophetic Adhkar and authentic Ruqyah suffice the believer.',
      ],
    },
  },
  {
    id: 'kt-8',
    number: 8,
    title: {
      ar: 'باب ما جاء في الرقى والتمائم',
      fr: 'Chapitre 8 : Des Roqyas légiférées et des amulettes interdites',
      en: 'Chapter 8: Permissible Ruqyah vs. Forbidden Incantations',
    },
    quranProof: {
      arabic: '﴿وَنُنَزِّلُ مِنَ الْقُرْآنِ مَا هُوَ شِفَاءٌ وَرَحْمَةٌ لِّلْمُؤْمِنِينَ﴾',
      translation: {
        ar: 'القرآن شفاء لأسقام القلوب بالشبهات والشهوات، وشفاء للأبدان بالرقية الشرعية الصافية.',
        fr: '« Nous faisons descendre du Coran ce qui est guérison et miséricorde pour les croyants. » (17:82)',
        en: '"We send down of the Quran that which is healing and mercy for the believers." (17:82)',
      },
      reference: 'الإسراء ٨٢',
    },
    hadithProof: {
      arabic: '«اعْرِضُوا عَلَيَّ رُقَاكُمْ، لَا بَأْسَ بِالرُّقَى مَا لَمْ يَكُنْ فِيهِ شِرْكٌ».',
      translation: {
        ar: 'تجوز الرقية إذا كانت بكلام الله أو الأدعية النبوية الصحيحة وبمعنى مفهوم، مع اليقين أن الشافي هو الله.',
        fr: '« Il n’y a aucun mal dans la roqya tant qu’elle ne contient pas de shirk. » — Sahih Mouslim',
        en: '"There is no harm in Ruqyah as long as it contains no Shirk." — Sahih Muslim',
      },
      source: 'صحيح مسلم · وسنن أبي داود',
    },
    explanation: {
      ar: 'وضع العلماء ثلاثة شروط لجواز الرقية الشرعية: أن تكون بكلام الله أو أسمائه وصفاته أو المأثور الصحيح، وأن تكون بلسان عربي مفهوم، وأن يعتقد الراقي والمرقي أن الرقية سبب لا تؤثر بذاتها بل الشفاء من الله وحده.',
      fr: 'La Roqya est permise lorsqu’elle utilise le Coran et la Sunnah en langue compréhensible, avec la certitude qu’Allah seul guérit.',
      en: 'Scholarly consensus permits Ruqyah using Quran and authentic Sunnah in clear speech while recognizing Allah alone as the Healer.',
    },
    masail: {
      ar: [
        'الشروط الثلاثة لصحة الرقية الشرعية.',
        'تحريم الرقى المجهولة والطلاسم واستحضار غير الله.',
        'مشروعية رقية الإنسان لنفسه وأهله بالفاتحة والمعوذات.',
      ],
      fr: [
        'Les trois conditions d’une Roqya conforme à la Sunnah.',
        'L’encouragement à pratiquer soi-même la Roqya sur soi et sa famille.',
      ],
      en: [
        'Three conditions for authentic, valid Ruqyah.',
        'Encouragement to recite Al-Fatihah and protective Surahs for oneself and family.',
      ],
    },
  },
  {
    id: 'kt-9',
    number: 9,
    title: {
      ar: 'باب من تبرك بشجر أو حجر ونحوهما',
      fr: 'Chapitre 9 : Chercher la bénédiction auprès des arbres ou des pierres',
      en: 'Chapter 9: Seeking Blessings (Tabarruk) Through Trees or Stones',
    },
    quranProof: {
      arabic: '﴿أَفَرَأَيْتُمُ اللَّاتَ وَالْعُزَّىٰ ۝ وَمَنَاةَ الثَّالِثَةَ الْأُخْرَىٰ﴾',
      translation: {
        ar: 'البركة كلها من الله وحده وبما شرعه الله؛ أما التبرك بالأشجار والأحجار والمشاهد فمن عمل الجاهلية.',
        fr: '« Avez-vous considéré Al-Lat et Al-Ouzza... » — Toute bénédiction vient exclusivement d’Allah (53:19-20)',
        en: '"Have you considered al-Lat and al-Uzza..." — Blessings come solely from Allah as He legislates (53:19-20)',
      },
      reference: 'سورة النجم ١٩–٢٣',
    },
    hadithProof: {
      arabic: 'لما قال حديثو عهد بإسلام: يا رسول الله اجعل لنا ذات أنواط كما لهم ذات أنواط، قال ﷺ: «اللَّهُ أَكْبَرُ! إِنَّهَا السُّنَنُ، قُلْتُمْ وَالَّذِي نَفْسِي بِيَدِهِ كَمَا قَالَتْ بَنُو إِسْرَائِيلَ لِمُوسَى: اجْعَلْ لَنَا إِلَهًا كَمَا لَهُمْ آلِهَةٌ».',
      translation: {
        ar: 'سدّ النبي ﷺ ذرائع التبرك غير المشروع لأنه يجرّ إلى تعظيم الجمادات من دون الله.',
        fr: 'Le Prophète ﷺ a fermement interdit d’imiter les rituels de bénédiction liés aux arbres.',
        en: 'The Prophet ﷺ firmly barred seeking blessings through sacred trees, shutting the door to idolatry.',
      },
      source: 'رواه الترمذي وصححه',
    },
    explanation: {
      ar: 'البركة صفة خير وثبوت ونماء يضعها الله فيما يشاء كالقرآن وماء زمزم والمساجد الثلاثة؛ ولا يجوز للمسلم اختراع بركة في تربة أو قبر أو شجرة لم يأذن بها الشرع.',
      fr: 'La Barakah (bénédiction) appartient à Allah seul et ne s’obtient que par les voies qu’Il a instituées.',
      en: 'True Barakah comes only through means established by Revelation—never by venerating rocks, trees, or invented shrines.',
    },
    masail: {
      ar: [
        'البركة تُطلب من الله بالعمل الصالح والكتاب والسنة لا بالتعلق بالماديات.',
        'سد ذرائع الغلو والتشبه بأهل الجاهلية في تعظيم الأماكن والأشجار.',
      ],
      fr: [
        'La vraie Barakah découle de l’obéissance à Allah et de la lecture du Coran.',
      ],
      en: [
        'Barakah flows from righteous deeds, Quran, and gratitude—not superstition.',
      ],
    },
  },
  {
    id: 'kt-10',
    number: 10,
    title: {
      ar: 'باب لا يُذبح لله بمكان يُذبح فيه لغير الله',
      fr: 'Chapitre 10 : Le sacrifice est une adoration exclusive à Allah',
      en: 'Chapter 10: Sacrificing Solely for Allah & Avoiding Idolatrous Places',
    },
    quranProof: {
      arabic: '﴿قُلْ إِنَّ صَلَاتِي وَنُسُكِي وَمَحْيَايَ وَمَمَاتِي لِلَّهِ رَبِّ الْعَالَمِينَ ۝ لَا شَرِيكَ لَهُ﴾',
      translation: {
        ar: 'النسك هو الذبح تقرباً وتعظيماً؛ فهو كالصلاة لا يصح صرفه لغير الله بحال.',
        fr: '« Dis : En vérité, ma Salat, mon sacrifice, ma vie et ma mort appartiennent à Allah, Seigneur de l’univers. » (6:162)',
        en: '"Say: Indeed, my prayer, my sacrifice, my living and my dying are for Allah, Lord of the worlds." (6:162)',
      },
      reference: 'الأنعام ١٦٢–١٦٣ · الكوثر ٢ · التوبة ١٠٨',
    },
    hadithProof: {
      arabic: '«لَعَنَ اللَّهُ مَنْ ذَبَحَ لِغَيْرِ اللَّهِ» — وقال لرجل نذر أن ينحر بإبل ببوانة: «هل كان فيها وثن من أوثان الجاهلية؟» قالوا: لا. قال: «أوفِ بنذرك».',
      translation: {
        ar: 'صرف الذبح والنذر لغير الله شرك أكبر، والبعد عن مواضع المشركين واجب صيانةً للتوحيد.',
        fr: '« Maudit soit celui qui sacrifie pour un autre qu’Allah. » — Sahih Mouslim',
        en: '"Allah’s curse is upon whoever sacrifices for other than Allah." — Sahih Muslim',
      },
      source: 'صحيح مسلم · سنن أبي داود',
    },
    explanation: {
      ar: 'الذبح عبادة عظيمة جمعها الله مع الصلاة في قوله ﴿فَصَلِّ لِرَبِّكَ وَانْحَرْ﴾، ومن شروط التوحيد أن تكون ذبيحة المسلم وأضحيته وعقيقته وصدقته خالصة لله وبعيدة عن مواطن البدع والأوثان.',
      fr: 'Le sacrifice et le vœu (Nadhr) sont des actes d’adoration qui ne doivent jamais être dédiés à une créature ou accomplis dans un lieu de shirk.',
      en: 'Ritual sacrifice and religious vows are sacred worship acts coupled in the Quran directly with prayer and reserved solely for Allah.',
    },
    masail: {
      ar: [
        'الذبح لغير الله أو عند الأضرحة للتقرب لأهلها شرك منافٍ للإسلام.',
        'وجوب الوفاء بالنذر إذا كان طاعة لله خالصة في مكان مشروع.',
      ],
      fr: [
        'Le sacrifice est un culte au même titre que la prière.',
      ],
      en: [
        'Ritual sacrifice is pure worship alongside Salah.',
      ],
    },
  },
  {
    id: 'kt-11',
    number: 11,
    title: {
      ar: 'باب من الشرك الاستعاذة والاستغاثة بغير الله',
      fr: 'Chapitre 11 : Implorer secours (Istighatha) et protection uniquement auprès d’Allah',
      en: 'Chapter 11: Seeking Refuge & Rescue Exclusively from Allah',
    },
    quranProof: {
      arabic: '﴿وَأَنَّهُ كَانَ رِجَالٌ مِّنَ الْإِنسِ يَعُوذُونَ بِرِجَالٍ مِّنَ الْجِنِّ فَزَادُوهُمْ رَهَقًا﴾ · ﴿وَلَا تَدْعُ مِن دُونِ اللَّهِ مَا لَا يَنفَعُكَ وَلَا يَضُرُّكَ﴾',
      translation: {
        ar: 'لا يُستعاذ ولا يُستغاث في الكربات التي لا يقدر عليها إلا الله بغيره سبحانه؛ بل القلوب تفزع إليه وحده.',
        fr: '« N’invoque pas en dehors d’Allah ce qui ne peut ni te profiter ni te nuire. » (Coran 10:106)',
        en: '"And do not invoke besides Allah that which neither benefits you nor harms you." (Quran 10:106)',
      },
      reference: 'الجن ٦ · يونس ١٠٦–١٠٧ · الأنفال ٩',
    },
    hadithProof: {
      arabic: '«مَنْ نَزَلَ مَنْزِلًا ثُمَّ قَالَ: أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ، لَمْ يَضُرَّهُ شَيْءٌ حَتَّى يَرْتَحِلَ مِنْ مَنْزِلِهِ ذَلِكَ».',
      translation: {
        ar: 'علّمنا النبي ﷺ الاستعاذة بالله وكلماته التامات لا بمخلوق ولا بجن ولا بولي غائب.',
        fr: '« Je cherche protection auprès des paroles parfaites d’Allah contre le mal de ce qu’Il a créé. » — Sahih Mouslim',
        en: '"I seek refuge in the perfect words of Allah from the evil of what He created." — Sahih Muslim',
      },
      source: 'صحيح مسلم',
    },
    explanation: {
      ar: 'الدعاء هو مخ العبادة؛ والاستغاثة في الشدائد التي لا يملك كشفها إلا الخالق كالشفاء والرزق وكشف الكربات وتفريج الهموم عبادة خالصة لله القريب المجيب.',
      fr: 'L’invocation dans la détresse est le cœur même de l’adoration et ne doit s’adresser qu’à Allah qui entend et répond sans intermédiaire.',
      en: 'Supplication in times of distress is the essence of worship, directed straight to Allah who hears every call without intermediaries.',
    },
    masail: {
      ar: [
        'بطلان دعاء غير الله من الأموات والغائبين لأنهم لا يملكون مثقال ذرة.',
        'مشروعية الاستعانة بالحي الحاضر القادر في الأمور الدنيوية العادية، وحرمة دعاء غير الله في الغيبيات.',
      ],
      fr: [
        'L’appel direct à Allah est une source immédiate de paix et de force.',
      ],
      en: [
        'Calling upon Allah directly without intermediaries empowers the believer’s heart.',
      ],
    },
  },
  {
    id: 'kt-12',
    number: 12,
    title: {
      ar: 'باب الشفاعة كلها لله ولا تُطلب إلا منه',
      fr: 'Chapitre 12 : L’Intercession (Shafa’ah) appartient exclusivement à Allah',
      en: 'Chapter 12: Intercession Belongs Entirely to Allah Alone',
    },
    quranProof: {
      arabic: '﴿قُل لِّلَّهِ الشَّفَاعَةُ جَمِيعًا ۖ لَّهُ مُلْكُ السَّمَاوَاتِ وَالْأَرْضِ﴾ · ﴿مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ﴾',
      translation: {
        ar: 'لا يشفع نبي ولا ملك يوم القيامة إلا بعد أن يأذن الله للشافع ويرضى عن المشفوع له.',
        fr: '« Dis : L’intercession toute entière appartient à Allah. » (39:44)',
        en: '"Say: To Allah belongs all intercession." (Quran 39:44)',
      },
      reference: 'الزمر ٤٤ · البقرة ٢٥٥ · النجم ٢٦',
    },
    hadithProof: {
      arabic: 'قَالَ أَبُو هُرَيْرَةَ: يَا رَسُولَ اللَّهِ، مَنْ أَسْعَدُ النَّاسِ بِشَفَاعَتِكَ يَوْمَ الْقِيَامَةِ؟ قَالَ: «مَنْ قَالَ لَا إِلَهَ إِلَّا اللَّهُ خَالِصًا مِنْ قَلْبِهِ».',
      translation: {
        ar: 'تُنال شفاعة النبي ﷺ بإخلاص التوحيد لله وطلب الشفاعة من الله لا بدعاء غيره.',
        fr: '« Le plus heureux des gens par mon intercession sera celui qui dit La ilaha illa Allah sincèrement du fond du cœur. » — Boukhari',
        en: '"The happiest person with my intercession is the one who says La ilaha illa Allah sincerely from his heart." — Bukhari',
      },
      source: 'صحيح البخاري',
    },
    explanation: {
      ar: 'يثبت القرآن شفاعة النبي ﷺ والملائكة، ولكنه يقيدها بشرطين لا ينفكان: إذن الله للشافع، ورضاه عن التوحيد في قلب المشفوع له؛ لذلك يسأل المؤمن الله قائلاً: «اللهم شفع فينا نبيك ﷺ».',
      fr: 'L’intercession prophétique est une vérité soumise à deux conditions divines : la permission d’Allah et la sincérité du croyant.',
      en: 'Prophetic intercession is real and affirmed under two divine conditions: Allah’s permission and His pleasure with the believer’s pure Tawhid.',
    },
    masail: {
      ar: [
        'الفرق بين الشفاعة المثبتة لأهل التوحيد والشفاعة المنفية للمشركين.',
        'أن طلب الشفاعة يكون من مالكها سبحانه بالدعاء الخالص واتباع السنة.',
      ],
      fr: [
        'Demander à Allah de nous accorder l’intercession du Prophète ﷺ.',
      ],
      en: [
        'Ask Allah directly to grant us the Prophet’s intercession on Judgment Day.',
      ],
    },
  },
  {
    id: 'kt-13',
    number: 13,
    title: {
      ar: 'باب الهداية بيد الله وحده: ﴿إِنَّكَ لَا تَهْدِي مَنْ أَحْبَبْتَ﴾',
      fr: 'Chapitre 13 : La guidée des cœurs est entre les mains d’Allah seul',
      en: 'Chapter 13: True Guidance of Hearts Is Solely in Allah’s Hands',
    },
    quranProof: {
      arabic: '﴿إِنَّكَ لَا تَهْدِي مَنْ أَحْبَبْتَ وَلَٰكِنَّ اللَّهَ يَهْدِي مَن يَشَاءُ ۚ وَهُوَ أَعْلَمُ بِالْمُهْتَدِينَ﴾',
      translation: {
        ar: 'هداية الدلالة والبيان للرسل والدعاة، أما هداية التوفيق وشرح الصدر للإيمان فبيد الله وحده.',
        fr: '« Tu ne guides pas celui que tu aimes ; mais Allah guide qui Il veut. » (28:56)',
        en: '"Indeed, you do not guide whom you like, but Allah guides whom He wills." (Quran 28:56)',
      },
      reference: 'سورة القصص ٥٦',
    },
    hadithProof: {
      arabic: 'قصة حرص النبي ﷺ على هداية عمه أبي طالب وتوجيهه له: «يا عم قل لا إله إلا الله كلمة أحاج لك بها عند الله» — فاختار أبو طالب ملة قومه فأنزل الله الآية.',
      translation: {
        ar: 'لو كان أحد من الخلق يملك الهداية لهدى النبي ﷺ أقرب الناس إليه، فالأمر كله بيد الله.',
        fr: 'Le Prophète ﷺ désira ardemment guider son oncle Abou Talib, montrant que seule la volonté d’Allah ouvre les cœurs.',
        en: 'Even the Prophet ﷺ could not force faith upon his beloved uncle Abu Talib—guidance rests with Allah alone.',
      },
      source: 'متفق عليه',
    },
    explanation: {
      ar: 'يثمر هذا الباب التعلق الدائم بالله وسؤاله الثبات والهداية في كل ركعة ﴿اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ﴾، وعدم اليأس في الدعوة، وتذكر أن القرابة وحدها لا تنفع بدون إيمان وعمل صالح.',
      fr: 'Ce chapitre enseigne l’humilité du cœur : implorer sans cesse la guidée d’Allah dans chaque prière.',
      en: 'This chapter inspires constant humility: we ask Allah for guidance in every single Rakah and remember lineage alone never replaces faith.',
    },
    masail: {
      ar: [
        'الفرق بين هداية الإرشاد وهداية التوفيق والقبول.',
        'فضل الدعاء بالثبات: «يا مقلب القلوب ثبت قلبي على دينك».',
      ],
      fr: [
        'Distinguer la guidée par l’enseignement de la guidée du cœur par Allah.',
      ],
      en: [
        'Difference between guidance of instruction and guidance of opening the heart.',
      ],
    },
  },
  {
    id: 'kt-14',
    number: 14,
    title: {
      ar: 'باب ما جاء أن سبب كفر بني آدم هو الغلو في الصالحين',
      fr: 'Chapitre 14 : L’exagération envers les pieux est la source de la déviation',
      en: 'Chapter 14: Excess (Ghuluw) Toward the Righteous & Its Danger',
    },
    quranProof: {
      arabic: '﴿يَا أَهْلَ الْكِتَابِ لَا تَغْلُوا فِي دِينِكُمْ وَلَا تَقُولُوا عَلَى اللَّهِ إِلَّا الْحَقَّ﴾',
      translation: {
        ar: 'محبة الصالحين واتباع سيرتهم طاعة وقربة، أما الغلو فيهم وتأليههم أو صرف الدعاء لهم فمنهي عنه.',
        fr: '« Ô gens du Livre, n’exagérez pas dans votre religion ! » (Coran 4:171)',
        en: '"O People of the Scripture, do not commit excess in your religion!" (Quran 4:171)',
      },
      reference: 'النساء ١٧١ · نوح ٢٣',
    },
    hadithProof: {
      arabic: '«لَا تُطْرُونِي كَمَا أَطْرَتِ النَّصَارَى ابْنَ مَرْيَمَ، فَإِنَّمَا أَنَا عَبْدُهُ، فَقُولُوا: عَبْدُ اللَّهِ وَرَسُولُهُ».',
      translation: {
        ar: 'نهى سيد الخلق ﷺ عن المبالغة في مدحه بما يرفع العبد إلى مقام الربوبية، وبيّن أن أشرف أوصافه العبودية والرسالة.',
        fr: '« Ne faites pas mon éloge excessif comme les chrétiens l’ont fait pour le fils de Marie ; je ne suis qu’un serviteur, dites donc : Serviteur d’Allah et Son Messager. » — Boukhari',
        en: '"Do not over-praise me as the Christians praised the son of Mary; I am only His servant, so say: Servant of Allah and His Messenger." — Bukhari',
      },
      source: 'صحيح البخاري',
    },
    explanation: {
      ar: 'أول شرك وقع في الأرض كان في قوم نوح عندما صوّروا تماثيل لصالحين (ودّاً وسواعاً ويغوث ويعوق ونسراً) ثم عُبدت بعد جيلٍ على سبيل التقديس؛ فنهى الإسلام عن الغلو في القبور والصور مع حفظ كرامة الصالحين بالمحبة والدعاء لهم.',
      fr: 'L’idolâtrie apparut à l’origine par une vénération excessive des justes après leur mort ; l’Islam honore les pieux tout en préservant l’exclusivité d’Allah.',
      en: 'Historical idolatry began through excessive veneration of righteous elders; Islam loves the pious while safeguarding worship strictly for Allah.',
    },
    masail: {
      ar: [
        'الوسطية الإسلامية: محبة الأنبياء والصالحين بلا غلو ولا جفاء.',
        'النهي عن البناء على القبور واتخاذها مساجد صيانة للتوحيد.',
      ],
      fr: [
        'L’équilibre islamique : aimer et respecter les vertueux sans jamais leur vouer un culte.',
      ],
      en: [
        'Islamic balance: honoring righteous scholars without turning them into objects of worship.',
      ],
    },
  },
  {
    id: 'kt-15',
    number: 15,
    title: {
      ar: 'باب المحبة والخوف والرجاء والتوكل على الله',
      fr: 'Chapitre 15 : Amour, Crainte, Espérance & Confiance en Allah',
      en: 'Chapter 15: Love, Fear, Hope & Reliance (Worship of the Heart)',
    },
    quranProof: {
      arabic: '﴿وَمِنَ النَّاسِ مَن يَتَّخِذُ مِن دُونِ اللَّهِ أَندَادًا يُحِبُّونَهُمْ كَحُبِّ اللَّهِ ۖ وَالَّذِينَ آمَنُوا أَشَدُّ حُبًّا لِّلَّهِ﴾ · ﴿وَعَلَى اللَّهِ فَتَوَكَّلُوا إِن كُنتُم مُّؤْمِنِينَ﴾',
      translation: {
        ar: 'المؤمن يجمع في قلبه كمال المحبة لله وكمال الذل له مع الخوف والرجاء والتوكل المفوض للخالق.',
        fr: '« Et ceux qui croient sont les plus ardents en l’amour d’Allah. » (2:165)',
        en: '"And those who believe are stronger in love for Allah." (Quran 2:165 · 5:23)',
      },
      reference: 'البقرة ١٦٥ · المائدة ٢٣ · آل عمران ١٧٥',
    },
    hadithProof: {
      arabic: '«ثَلَاثٌ مَنْ كُنَّ فِيهِ وَجَدَ حَلَاوَةَ الْإِيمَانِ: أَنْ يَكُونَ اللَّهُ وَرَسُولُهُ أَحَبَّ إِلَيْهِ مِمَّا سِوَاهُمَا...»',
      translation: {
        ar: 'من قدّم محبة الله وطاعته على هوى نفسه وجد حلاوة الإيمان وطمأنينة الصدر.',
        fr: '« Quiconque possède trois qualités goûtera à la douceur de la foi : qu’Allah et Son Messager lui soient plus chers que tout... »',
        en: '"Whoever has three traits tastes the sweetness of faith: that Allah and His Messenger are dearer to him than all else..." — Bukhari & Muslim',
      },
      source: 'متفق عليه',
    },
    explanation: {
      ar: 'التوحيد ليس معلومات نظرية فحسب، بل هو حياة قلبٍ يحب الله فوق كل محبوب، ويخشاه في السر والعلن، ويرجو رحمته، ويتوكل عليه في كل عمل مع حسن الظن بالله.',
      fr: 'Le Tawhid est avant tout une vie spirituelle où le cœur aime Allah plus que tout et s’abandonne à Lui avec espérance.',
      en: 'Tawhid transforms the heart’s deepest emotions—anchoring supreme love, awe, hope, and serene reliance exclusively in Allah.',
    },
    masail: {
      ar: [
        'الفرق بين المحبة الطبيعية (للأهل والولد) ومحبة العبادة والتعظيم التي لا تكون إلا لله.',
        'وجوب التوكل على الله في كل صغيرة وكبيرة مع السعي النافع.',
      ],
      fr: [
        'Différencier l’affection naturelle envers ses proches de l’amour d’adoration réservé à Allah.',
      ],
      en: [
        'Distinguishing natural family affection from sacred worship-love due solely to Allah.',
      ],
    },
  },
  {
    id: 'kt-16',
    number: 16,
    title: {
      ar: 'باب الصبر على أقدار الله والرضا بها',
      fr: 'Chapitre 16 : La patience face aux décrets d’Allah',
      en: 'Chapter 16: Patience with Allah’s Decrees as a Perfection of Tawhid',
    },
    quranProof: {
      arabic: '﴿مَا أَصَابَ مِن مُّصِيبَةٍ إِلَّا بِإِذْنِ اللَّهِ ۗ وَمَن يُؤْمِن بِاللَّهِ يَهْدِ قَلْبَهُ﴾',
      translation: {
        ar: 'من أصابته مصيبة فعلم أنها بقضاء الله وحكمته فصبر واحتسب، هدى الله قلبه للسكينة والرضا.',
        fr: '« Nul malheur n’atteint sans la permission d’Allah ; et quiconque croit en Allah, Il guide son cœur. » (64:11)',
        en: '"No disaster strikes except by permission of Allah; and whoever believes in Allah — He will guide his heart." (64:11)',
      },
      reference: 'سورة التغابن ١١',
    },
    hadithProof: {
      arabic: '«إِنَّ عِظَمَ الْجَزَاءِ مَعَ عِظَمِ الْبَلَاءِ، وَإِنَّ اللَّهَ إِذَا أَحَبَّ قَوْمًا ابْتَلَاهُمْ، فَمَنْ رَضِيَ فَلَهُ الرِّضَا، وَمَنْ سَخِطَ فَلَهُ السَّخَطُ».',
      translation: {
        ar: 'الصبر على المصائب والبعد عن التسخط والنياحة دليل كمال الإيمان بربوبية الله وحكمته.',
        fr: '« La grandeur de la récompense va de pair avec la grandeur de l’épreuve... » — Tirmidhi',
        en: '"Greatness of reward accompanies greatness of trial... whoever is pleased earns Allah’s pleasure." — Tirmidhi',
      },
      source: 'سنن الترمذي وابن ماجه · صحيح مسلم',
    },
    explanation: {
      ar: 'من أركان الإيمان والتوحيد التسليم لحكم الله الكوني بالصبر والاحتساب عند الشدائد، مع اللجوء إلى الله بالدعاء وكشف الضر وحسن الظن برحمته.',
      fr: 'Accepter les épreuves avec patience tout en invoquant Allah pour le soulagement fait partie intégrante de la perfection du Tawhid.',
      en: 'Bearing hardship with patient trust while calling upon Allah for relief reflects deep faith in His wisdom and mercy.',
    },
    masail: {
      ar: [
        'الجمع بين الصبر والاحتساب وبين الدعاء والشكوى إلى الله دون سخط.',
        'قول المسلم عند المصيبة: «إنا لله وإنا إليه راجعون، اللهم أجرني في مصيبتي واخلف لي خيراً منها».',
      ],
      fr: [
        'Réciter Inna lillahi wa inna ilayhi raji’oun lors de toute épreuve.',
      ],
      en: [
        'Saying Inna lillahi wa inna ilayhi rajiun in times of hardship brings peace and replacement.',
      ],
    },
  },
  {
    id: 'kt-17',
    number: 17,
    title: {
      ar: 'باب حماية المصطفى ﷺ جناب التوحيد وسد طرق الشرك',
      fr: 'Chapitre 17 : Comment le Prophète ﷺ a protégé la pureté du Tawhid',
      en: 'Chapter 17: How the Prophet ﷺ Guarded Tawhid from Every Subtle Crack',
    },
    quranProof: {
      arabic: '﴿لَقَدْ جَاءَكُمْ رَسُولٌ مِّنْ أَنفُسِكُمْ عَزِيزٌ عَلَيْهِ مَا عَنِتُّمْ حَرِيصٌ عَلَيْكُم بِالْمُؤْمِنِينَ رَءُوفٌ رَّحِيمٌ﴾',
      translation: {
        ar: 'من تمام رأفته ورحمته بأمته أنه سد كل لفظ أو فعل يفضي إلى الغلو أو الشرك.',
        fr: '« Certes, un Messager pris parmi vous est venu à vous... plein de bonté et de miséricorde envers les croyants. » (9:128)',
        en: '"There has certainly come to you a Messenger from among yourselves... kind and merciful to the believers." (9:128)',
      },
      reference: 'التوبة ١٢٨',
    },
    hadithProof: {
      arabic: 'لما قال رجل: ما شاء الله وشئتَ، قال ﷺ: «أَجَعَلْتَنِي لِلَّهِ نِدًّا؟ بَلْ مَا شَاءَ اللَّهُ وَحْدَهُ».',
      translation: {
        ar: 'توجيه الألفاظ اليومية لتقول «ما شاء الله ثم شاء فلان» و«لا تحلفوا إلا بالله» حرصاً على أدب التوحيد.',
        fr: 'Quand un homme dit « Ce qu’Allah veut et ce que tu veux », le Prophète ﷺ corrigea : « Dis plutôt : Ce qu’Allah seul veut ! »',
        en: 'When someone said "Whatever Allah wills and you will," the Prophet ﷺ corrected him: "Say rather: Whatever Allah alone wills!"',
      },
      source: 'مسند أحمد وسنن النسائي · صحيح مسلم في الحلف',
    },
    explanation: {
      ar: 'حرص النبي ﷺ على تعليم أصحابه أدب الكلام والعقيدة: ألا يُحلف إلا بالله، وألا يُسوى بين مشيئة الخالق ومشيئة المخلوق بـ«الواو»، وألا يُتعبد عند القبور؛ لتبقى صلة العبد بربه صافية نقية.',
      fr: 'Le Prophète ﷺ a éduqué les croyants jusque dans leurs expressions quotidiennes afin de préserver la majesté exclusive d’Allah.',
      en: 'Out of deep care, the Prophet ﷺ taught believers proper speech etiquette—swearing only by Allah and never placing a creature’s will on par with His.',
    },
    masail: {
      ar: [
        'تحريم الحلف بغير الله كالأمانة والشرف والنبي والكعبة، ووجوب الحلف بالله وحده.',
        'قول: «ما شاء الله ثم شئت»، وتقدير «أعوذ بالله» وحده في المواطن العظمى.',
        'شكر الناس دون نسبة الفضل المطلق لغير الله: «لا يشكر الله من لا يشكر الناس».',
      ],
      fr: [
        'Ne jurer que par Allah et remercier les gens tout en reconnaissant que toute grâce vient d’Allah.',
      ],
      en: [
        'Swear only by Allah while still thanking people gratefully for their kindness.',
      ],
    },
  },
  {
    id: 'kt-18',
    number: 18,
    title: {
      ar: 'باب احترام أسماء الله الحسنى وتعظيم صفاته',
      fr: 'Chapitre 18 : Honorer les Noms parfaits d’Allah et Sa grandeur',
      en: 'Chapter 18: Revering Allah’s Most Beautiful Names & Sacred Attributes',
    },
    quranProof: {
      arabic: '﴿وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَىٰ فَادْعُوهُ بِهَا ۖ وَذَرُوا الَّذِينَ يُلْحِدُونَ فِي أَسْمَائِهِ﴾',
      translation: {
        ar: 'ندعو الله بأسمائه الحسنى كما أثبتها لنفسه، وننزه أسماءه عن التسمي بما يختص به سبحانه مثل «ملك الملوك».',
        fr: '« C’est à Allah qu’appartiennent les Noms les plus beaux. Invoquez-Le par ces noms. » (Coran 7:180)',
        en: '"And to Allah belong the best names, so invoke Him by them." (Quran 7:180)',
      },
      reference: 'الأعراف ١٨٠ · الزمر ٦٧',
    },
    hadithProof: {
      arabic: '«أَخْنَعُ اسْمٍ عِنْدَ اللَّهِ رَجُلٌ تَسَمَّى مَلِكَ الْأَمْلَاكِ، لَا مَالِكَ إِلَّا اللَّهُ عَزَّ وَجَلَّ» — وغيّر ﷺ كنية أبي الحكم إلى أبي شريح لأن الله هو الحَكَم.',
      translation: {
        ar: 'تأديب القلوب بتعظيم أسماء الرب جل جلاله وعدم نسبة الألقاب المطلقة لغير الله.',
        fr: '« Il n’est de Roi souverain absolu qu’Allah. » — Sahih al-Boukhari & Mouslim',
        en: '"There is no absolute Sovereign King except Allah." — Bukhari & Muslim',
      },
      source: 'متفق عليه · سنن أبي داود',
    },
    explanation: {
      ar: 'معرفة الله بأسمائه الحسنى وصفاته العلى هي روح التوحيد؛ ومن أدب المؤمن ألا يسب الدهر لأن الله هو مقلبه، وألا يضيع شكر النعم، وأن يعظم قدر الله في قلبه كما ختم الإمام كتابه بقوله ﴿وَمَا قَدَرُوا اللَّهَ حَقَّ قَدْرِهِ﴾.',
      fr: 'Connaître Allah par Ses Noms est le sommet de la science spirituelle ; cela remplit le cœur de révérence et de reconnaissance.',
      en: 'Knowing Allah through His Beautiful Names crowns Tawhid with awe, gratitude, and deep reverence for His majesty.',
    },
    masail: {
      ar: [
        'عدم سب الدهر أو الزمان أو الريح لأن الله هو المدبر المصرف لكل ذلك.',
        'أهمية تعليم الأبناء أسماء الله الحسنى والدعاء بها والعمل بمقتضاها.',
        'خاتمة الكتاب بعظمة الله وقدرته ﴿وَمَا قَدَرُوا اللَّهَ حَقَّ قَدْرِهِ وَالْأَرْضُ جَمِيعًا قَبْضَتُهُ يَوْمَ الْقِيَامَةِ﴾.',
      ],
      fr: [
        'Ne jamais maudire le temps ou le destin, car Allah en est le Maître sage.',
        'Méditer la grandeur d’Allah dans les cieux et sur la terre.',
      ],
      en: [
        'Never curse time or wind, since Allah wisely directs every moment.',
        'Reflect upon Allah’s majesty as the fitting seal of Kitab al-Tawhid.',
      ],
    },
  },
];
