import { Language } from '../types';

export type DreamInterpreterId =
  | 'ibn_sirin'
  | 'nabulsi'
  | 'ibn_shahin'
  | 'jafar_sadiq'
  | 'ahsaee'
  | 'ibn_ghannam';

export type DreamCategoryId =
  | 'all'
  | 'quran_worship'
  | 'sky_nature'
  | 'animals_birds'
  | 'food_wealth'
  | 'travel_vehicles'
  | 'family_people'
  | 'buildings_places'
  | 'rare_signs';

export type DreamerStateId = 'general' | 'single_f' | 'married_f' | 'man' | 'student' | 'merchant';

export interface DreamScholarProfile {
  id: DreamInterpreterId;
  name: Record<Language, string>;
  era: Record<Language, string>;
  bookTitle: Record<Language, string>;
  methodology: Record<Language, string>;
  badgeColor: string;
}

export interface DreamSymbolEntry {
  id: string;
  category: Exclude<DreamCategoryId, 'all'>;
  symbol: Record<Language, string>;
  keywords: string[];
  summaryTone: 'good' | 'caution' | 'mixed';
  interpretations: Record<DreamInterpreterId, Record<Language, string>>;
  stateNuance: {
    single_f: string;
    married_f: string;
    man: string;
    merchant: string;
  };
}

export const DREAM_SCHOLARS: DreamScholarProfile[] = [
  {
    id: 'ibn_sirin',
    name: { ar: 'الإمام ابن سيرين', fr: 'Imam Ibn Sirin', en: 'Imam Ibn Sirin' },
    era: { ar: 'ت ١١٠ هـ — البصرة', fr: 'VIIIe siècle · Bassora', en: '8th Century · Basra' },
    bookTitle: { ar: 'تفسير الأحلام الكبير', fr: 'Grand Livre des Songes', en: 'Interpretation of Dreams' },
    methodology: {
      ar: 'يعتمد على دلالات القرآن الكريم والحديث واشتقاق الأسماء وحال الرائي ووقته.',
      fr: 'Fondé sur le Coran, la Sunna, l’étymologie et la situation du rêveur.',
      en: 'Grounded in Quranic allusions, Sunnah, Arabic etymology, and the dreamer’s moral state.',
    },
    badgeColor: '#047857',
  },
  {
    id: 'nabulsi',
    name: { ar: 'الشيخ عبد الغني النابلسي', fr: 'Cheikh An-Nabulsi', en: 'Sheikh Al-Nabulsi' },
    era: { ar: 'ت ١١٤٣ هـ — دمشق', fr: 'XVIIIe siècle · Damas', en: '18th Century · Damascus' },
    bookTitle: { ar: 'تعطير الأنام في تعبير المنام', fr: 'Parfum des Rêves (Ta‘tîr al-Anâm)', en: 'Perfuming Humankind in Dream Interpretation' },
    methodology: {
      ar: 'أوسع موسوعة مرتبة هجائياً تربط الرمز ببيئة الإنسان ومهنته وفصل السنة.',
      fr: 'Encyclopédie alphabétique reliant chaque symbole au métier et à la saison.',
      en: 'Alphabetical encyclopedia linking dream symbols to occupation, seasons, and daily life.',
    },
    badgeColor: '#0369a1',
  },
  {
    id: 'ibn_shahin',
    name: { ar: 'خليل بن شاهين الظاهري', fr: 'Ibn Chahine Adh-Dhahiri', en: 'Ibn Shahin al-Zahiri' },
    era: { ar: 'ت ٨٧٣ هـ — الشام ومصر', fr: 'XVe siècle · Levant & Égypte', en: '15th Century · Levant & Egypt' },
    bookTitle: { ar: 'الإشارات في علم العبارات', fr: 'Al-Ishârât fî ‘Ilm al-‘Ibârât', en: 'Signs in the Science of Expressions' },
    methodology: {
      ar: 'يميز بدقة بين الرؤيا الصالحة وأضغاث الأحلام ويدرس سياق الرمز الكامل.',
      fr: 'Distingue avec précision la vision véridique du songe confus selon le contexte.',
      en: 'Carefully distinguishes true visions from subconscious clutter by analyzing full narrative context.',
    },
    badgeColor: '#7c3aed',
  },
  {
    id: 'jafar_sadiq',
    name: { ar: 'الإمام جعفر الصادق', fr: 'Imam Ja‘far As-Sâdiq', en: 'Imam Ja‘far al-Sadiq' },
    era: { ar: 'ت ١٤٨ هـ — المدينة المنورة', fr: 'VIIIe siècle · Médine', en: '8th Century · Madinah' },
    bookTitle: { ar: 'تقاسيم الرؤيا المأثورة', fr: 'Classifications des Visions', en: 'Classical Classifications of Visions' },
    methodology: {
      ar: 'يُقسّم كل رمز إلى وجوه محددة (غالبها بين ٣ إلى ١٠ أوجه) بين الخير والإنذار.',
      fr: 'Classe chaque symbole selon des facettes précises entre bienfaits et mises en garde.',
      en: 'Categorizes each dream image into clear numbered facets ranging from blessing to caution.',
    },
    badgeColor: '#b45309',
  },
  {
    id: 'ahsaee',
    name: { ar: 'أبو بكر الإحسائي الحنفي', fr: 'Al-Ahsa’i', en: 'Al-Ahsa’i' },
    era: { ar: 'ت ١٢٧٠ هـ — الإحساء', fr: 'XIXe siècle', en: '19th Century' },
    bookTitle: { ar: 'جامع تفاسير الأحلام وتنبيه الأفهام', fr: 'Compendium des Songes', en: 'Compendium of Dream Interpretations' },
    methodology: {
      ar: 'يجمع أقوال المعبرين في صياغة ميسرة واضحة مع التنبيه على آداب الرؤيا.',
      fr: 'Synthèse claire et structurée des grands interprètes classiques.',
      en: 'Accessible synthesis of the primary schools of classical dream expression.',
    },
    badgeColor: '#0f766e',
  },
  {
    id: 'ibn_ghannam',
    name: { ar: 'ابن غنّام المقدسي', fr: 'Ibn Ghannam al-Maqdisi', en: 'Ibn Ghannam al-Maqdisi' },
    era: { ar: 'ت ٦٧٤ هـ — بيت المقدس', fr: 'XIIIe siècle · Jérusalem', en: '13th Century · Jerusalem' },
    bookTitle: { ar: 'تعبير الرؤيا (المعلم على حروف المعجم)', fr: 'L’Expression des Rêves', en: 'Al-Mu‘lim in Dream Expression' },
    methodology: {
      ar: 'يربط الرؤى بالأمثال العربية الفصيحة والقياس الصوتي واللفظي للمعاني.',
      fr: 'Relie les symboles aux proverbes arabes et aux correspondances linguistiques.',
      en: 'Connects dream imagery to classical Arabic proverbs and linguistic parallels.',
    },
    badgeColor: '#be185d',
  },
];

export const DREAM_CATEGORIES: { id: DreamCategoryId; label: Record<Language, string> }[] = [
  { id: 'all', label: { ar: 'جميع الرموز', fr: 'Tous les symboles', en: 'All Symbols' } },
  { id: 'quran_worship', label: { ar: 'القرآن والعبادات والمساجد', fr: 'Coran & Mosquées', en: 'Quran & Worship' } },
  { id: 'sky_nature', label: { ar: 'السماء والبحر والمطر', fr: 'Ciel, Mer & Pluie', en: 'Sky, Sea & Rain' } },
  { id: 'animals_birds', label: { ar: 'الطيور والحيوانات', fr: 'Oiseaux & Animaux', en: 'Birds & Animals' } },
  { id: 'food_wealth', label: { ar: 'الطعام والذهب والمال', fr: 'Nourriture, Or & Argent', en: 'Food, Gold & Wealth' } },
  { id: 'travel_vehicles', label: { ar: 'السفر والسيارات والطائرات', fr: 'Voyage & Véhicules', en: 'Travel & Vehicles' } },
  { id: 'family_people', label: { ar: 'الأهل والزواج والناس', fr: 'Famille & Personnes', en: 'Family & People' } },
  { id: 'buildings_places', label: { ar: 'البيوت والأماكن والحدائق', fr: 'Maisons & Lieux', en: 'Buildings & Gardens' } },
  { id: 'rare_signs', label: { ar: 'رموز وبشائر مهمة', fr: 'Signes particuliers', en: 'Notable Signs' } },
];

export const DREAM_SYMBOLS_CATALOG: DreamSymbolEntry[] = [
  {
    id: 'kaaba-makkah',
    category: 'quran_worship',
    symbol: { ar: 'الكعبة المشرفة والطواف', fr: 'La Kaaba & Tawaf', en: 'The Holy Kaaba & Tawaf' },
    keywords: ['كعبة', 'طواف', 'مكة', 'الحرم', 'الصلاة في الحرم'],
    summaryTone: 'good',
    interpretations: {
      ibn_sirin: {
        ar: 'الكعبة إمام أو أمان عظيم وخير وبشرى بصلاح الدين والزواج للأعزب أو قضاء الحج.',
        fr: 'Sécurité spirituelle, droiture, mariage béni ou pèlerinage proche.',
        en: 'Great spiritual security, pious leadership, marriage, or an invitation to Hajj/Umrah.',
      },
      nabulsi: {
        ar: 'رؤية الكعبة في المنام بشارة بالأمن من الخوف وزوال الهم ورفعة القدر عند الناس.',
        fr: 'Fin de l’angoisse, élévation morale et protection divine.',
        en: 'Freedom from fear, relief from hardship, and high honor.',
      },
      ibn_shahin: {
        ar: 'دخول الكعبة أو الصلاة فيها دليل نيل منصب رفيع وأمان للخائف وتوبة نصوح.',
        fr: 'Repentir sincère, sécurité et haute dignité.',
        en: 'Sincere repentance, refuge from danger, and dignified success.',
      },
      jafar_sadiq: {
        ar: 'تؤول على خمسة أوجه: الأمان، والهدى، والحج، والرفعة، واستجابة الدعاء.',
        fr: 'Cinq significations : sécurité, guidance, pèlerinage, élévation et prière exaucée.',
        en: 'Signifies five blessings: safety, guidance, pilgrimage, honor, and answered prayer.',
      },
      ahsaee: {
        ar: 'علامة ثبات على السنة ونوال مأمول طال انتظاره بإذن الله.',
        fr: 'Constance dans la foi et accomplissement d’un souhait cher.',
        en: 'Steadfastness in faith and realization of a long-awaited hope.',
      },
      ibn_ghannam: {
        ar: 'الطواف بالكعبة يدل على ولاية خير أو تيسير سفر مبارك إلى بيت الله.',
        fr: 'Accomplissement du bien ou voyage béni vers La Mecque.',
        en: 'Commitment to noble service or a blessed journey.',
      },
    },
    stateNuance: {
      single_f: 'بشارة بزواج صالح وستر وسكينة نفسية.',
      married_f: 'بركة في البيت وصلاح في الأبناء واستقرار أسري.',
      man: 'ترقية أو أمان في الرزق وتيسير للعمرة.',
      merchant: 'تجارة رابحة أمينة مباركة خالية من الغش.',
    },
  },
  {
    id: 'reading-quran',
    category: 'quran_worship',
    symbol: { ar: 'قراءة القرآن الكريم أو المصحف', fr: 'Lire le Coran / Moushaf', en: 'Reciting the Quran' },
    keywords: ['قرآن', 'مصحف', 'تلاوة', 'سورة', 'آيات'],
    summaryTone: 'good',
    interpretations: {
      ibn_sirin: {
        ar: 'تلاوة القرآن بعذوبة شفاء وعلم وحكمة وعلو شأن وحسن عاقبة.',
        fr: 'Guérison, science, sagesse et élévation spirituelle.',
        en: 'Healing, wisdom, noble standing, and a righteous outcome.',
      },
      nabulsi: {
        ar: 'من قرأ القرآن وهو يبكي نال فرحاً قريباً وزالت عنه الغموم وبارك الله في رزقه.',
        fr: 'Soulagement rapide, joie et bénédiction dans les biens.',
        en: 'Swift joy, relief from sorrow, and abundant sustenance.',
      },
      ibn_shahin: {
        ar: 'المصحف علم وحكمة وميراث خير، وفتحه بشارة بهداية وأمر حق.',
        fr: 'Sagesse acquise, héritage moral et clarté dans les choix.',
        en: 'Knowledge, righteous inheritance, and clarity in truth.',
      },
      jafar_sadiq: {
        ar: 'يرجع تأويلها لمعنى الآيات المقروءة: إن كانت رحمة فبشارة، وإن كانت وعيداً فتنبيه لطيف.',
        fr: 'S’interprète selon le sens du verset lu : miséricorde ou rappel bienveillant.',
        en: 'Follows the theme of the recited verse—either glad tidings or gentle reminder.',
      },
      ahsaee: {
        ar: 'دليل صدق اللسان وقرب الفرج وسلامة الفكر من الوساوس.',
        fr: 'Véracité et apaisement face aux inquiétudes.',
        en: 'Truthfulness and peace of mind.',
      },
      ibn_ghannam: {
        ar: 'سماع القرآن في المنام حسن حال ومجالسة أهل العلم والفضل.',
        fr: 'Fréquentation des sages et droiture.',
        en: 'Good company with scholars and moral elevation.',
      },
    },
    stateNuance: {
      single_f: 'رفعة علمية وسمعة طيبة وزواج من صاحب خلق.',
      married_f: 'طمأنينة في الأسرة وشفاء للمريض إن وُجد.',
      man: 'قضاء دين وصدق في القول وثبات في العمل.',
      merchant: 'صدق وأمانة وبركة في المكاسب.',
    },
  },
  {
    id: 'pure-rain',
    category: 'sky_nature',
    symbol: { ar: 'المطر الغزير الطيب والغيث', fr: 'Pluie douce et abondante', en: 'Gentle & Abundant Rain' },
    keywords: ['مطر', 'غيث', 'سحاب', 'سماء', 'ماء السماء'],
    summaryTone: 'good',
    interpretations: {
      ibn_sirin: {
        ar: 'المطر العام النافع رحمة من الله وخصب ورخاء وفرج بعد شدة وشفاء.',
        fr: 'Miséricorde divine, prospérité et soulagement après l’épreuve.',
        en: 'Divine mercy, prosperity, relief after hardship, and renewal.',
      },
      nabulsi: {
        ar: 'الغيث يحيي الأرض الميتة؛ في المنام يدل على حياة القلب وإحياء أمر يئس منه الرائي.',
        fr: 'Renouveau d’un projet ou espérance retrouvée.',
        en: 'Revival of the heart and restoration of a seemingly lost hope.',
      },
      ibn_shahin: {
        ar: 'إن نزل المطر بغير أذى فهو رزق حلال واسع وعلم نافع، وإن أضر ففتنة أو سفر شاق.',
        fr: 'Bienfaits immenses s’il est paisible, prudence s’il est destructeur.',
        en: 'Vast lawful sustenance when gentle; warning of turmoil only if destructive.',
      },
      jafar_sadiq: {
        ar: 'الماء النازل من السماء خير وعلم وغنيمة وإجابة دعوة.',
        fr: 'Science utile, provision et exaucement.',
        en: 'Useful knowledge, provision, and answered supplication.',
      },
      ahsaee: {
        ar: 'المشي تحت المطر الطيب طهارة من الهموم وتيسير للرزق.',
        fr: 'Purification des soucis et ouverture des voies.',
        en: 'Cleansing of worries and smooth financial openings.',
      },
      ibn_ghannam: {
        ar: 'الغيث هو الوعد الصادق وزوال القحط والجدب في العمل.',
        fr: 'Promesse tenue et fin de la stagnation.',
        en: 'Fulfilled promise and end of stagnation.',
      },
    },
    stateNuance: {
      single_f: 'فرح عارم وتيسير في الدراسة أو الخطبة.',
      married_f: 'زيادة مودة ومال حلال وبركة في البيت.',
      man: 'فرصة عمل جديدة أو فرج مالي قريب.',
      merchant: 'انتعاش الأسواق وزيادة الإقبال والربح.',
    },
  },
  {
    id: 'calm-sea',
    category: 'sky_nature',
    symbol: { ar: 'البحر الهادئ والسباحة فيه', fr: 'Mer calme & Nage', en: 'Calm Sea & Swimming' },
    keywords: ['بحر', 'سباحة', 'شاطئ', 'موج', 'نهر'],
    summaryTone: 'mixed',
    interpretations: {
      ibn_sirin: {
        ar: 'البحر دنيا واسعة أو سلطان قوي؛ من سبح فيه بمهارة نجا وأدرك مراده وعلمه.',
        fr: 'Symbole de vaste connaissance ou de pouvoir ; nager aisément présage la maîtrise.',
        en: 'Represents great authority or deep learning; skilled swimming indicates mastery and success.',
      },
      nabulsi: {
        ar: 'صفاء البحر وهدوؤه دليل على استقرار النفس وسفر آمن ومال وفير.',
        fr: 'Stabilité émotionnelle, voyage sûr et abondance.',
        en: 'Inner serenity, safe travel, and steady prosperity.',
      },
      ibn_shahin: {
        ar: 'الاغتسال من البحر تكفير هموم ونجاة، بينما الموج المضطرب يرمز لصعوبة مرحلية.',
        fr: 'Se laver dans la mer efface les peines ; les vagues agitées appellent à la patience.',
        en: 'Washing in the sea clears distress; rough waves signal temporary challenges.',
      },
      jafar_sadiq: {
        ar: 'البحر الهادئ ملك وسلطان وعالم، والخروج منه بسلام نصر وتوفيق.',
        fr: 'Souveraineté, science et victoire si l’on en sort en paix.',
        en: 'Sovereignty, scholarship, and victory upon reaching the shore safely.',
      },
      ahsaee: {
        ar: 'من رأى نفسه يعبر البحر بسلام عبر أزمة صعبة إلى بر الأمان.',
        fr: 'Traverser la mer annonce le dépassement d’une épreuve.',
        en: 'Crossing safely signifies overcoming a major trial.',
      },
      ibn_ghannam: {
        ar: 'الشرب من ماء بحرٍ عذب في المنام سعة في الأفق والعلم.',
        fr: 'Ouverture d’esprit et richesse intellectuelle.',
        en: 'Expansion of knowledge and horizons.',
      },
    },
    stateNuance: {
      single_f: 'طموح كبير ونجاح دراسي بعد جهد.',
      married_f: 'سعة في العيش وحكمة في تدبير الأمور.',
      man: 'خوض مشروع كبير يحتاج إلى حكمة وثبات.',
      merchant: 'توسع تجاري وتصدير أو شراكة كبرى.',
    },
  },
  {
    id: 'full-moon-stars',
    category: 'sky_nature',
    symbol: { ar: 'القمر المنير والنجوم والهلال', fr: 'Pleine Lune, Croissant & Étoiles', en: 'Full Moon, Crescent & Stars' },
    keywords: ['قمر', 'هلال', 'نجم', 'نجوم', 'بدر', 'شمس'],
    summaryTone: 'good',
    interpretations: {
      ibn_sirin: {
        ar: 'البدر هداية وعالم جليل أو ولد مبارك، والنجوم صحبة صالحة وعلماء يهتدي بهم.',
        fr: 'Guidance, savants respectés, enfant béni et compagnons sincères.',
        en: 'Guidance, righteous companions, noble offspring, and clarity.',
      },
      nabulsi: {
        ar: 'الهلال بشارة بولادة خبر سعيد أو بداية مرحلة ناجحة وموسم طاعة.',
        fr: 'Annonce d’une nouvelle étape lumineuse et joyeuse.',
        en: 'Marks the start of a blessed cycle and joyful news.',
      },
      ibn_shahin: {
        ar: 'طلوع القمر في الدار نور وبركة وشفاء، واجتماع الشمس والقمر علو شأن.',
        fr: 'Lumière au foyer, guérison et prestige familial.',
        en: 'Light inside the home, healing, and family honor.',
      },
      jafar_sadiq: {
        ar: 'القمر في الرؤيا يدل على الأب والأم والولد والعلم والرفعة.',
        fr: 'Représente les parents, la science et la noblesse.',
        en: 'Symbolizes parents, scholarship, and high status.',
      },
      ahsaee: {
        ar: 'سطوع النجوم في سماء صافية علامة زوال الحيرة ووضوح الرؤية.',
        fr: 'Fin des hésitations et discernement limpide.',
        en: 'End of confusion and crisp direction.',
      },
      ibn_ghannam: {
        ar: 'رؤية الهلال صدق وعدٍ واقتراب موعدٍ مفرح.',
        fr: 'Promesse fidèle et échéance heureuse.',
        en: 'Kept promise and joyful arrival.',
      },
    },
    stateNuance: {
      single_f: 'ارتباط بشخص ذي شأن وأخلاق عالية.',
      married_f: 'قدوم مولود مبارك أو نجاح باهر للأبناء.',
      man: 'اعتلاء منصب قيادي وثناء الناس بالخير.',
      merchant: 'سمعة طيبة ترفع شأن التجارة.',
    },
  },
  {
    id: 'white-doves-birds',
    category: 'animals_birds',
    symbol: { ar: 'الطيور البيضاء والحمام والنسر', fr: 'Colombes, Oiseaux & Aigle', en: 'White Doves, Birds & Eagle' },
    keywords: ['طير', 'حمام', 'طيور', 'عصفور', 'نسر', 'صقر'],
    summaryTone: 'good',
    interpretations: {
      ibn_sirin: {
        ar: 'الحمام خبر سار من غائب أو زوجة أمينة وسلام، والطيور الملونة أعمال صالحة وأسفار.',
        fr: 'Bonnes nouvelles, fidélité, paix et voyages fructueux.',
        en: 'Good tidings, loyalty, peace, and noble deeds.',
      },
      nabulsi: {
        ar: 'تحليق الطيور فوق الرأس ولاية وشرف ورفعة، وصوتها الجميل ثناء حسن.',
        fr: 'Élévation sociale et louanges sincères.',
        en: 'Social elevation and gracious praise.',
      },
      ibn_shahin: {
        ar: 'الصقر والنسر عز وهيبة ونصر في الخصومة بالحق، والعصافير رزق وفرح للأطفال.',
        fr: 'Dignité, victoire légitime et joie des enfants.',
        en: 'Honor, rightful victory, and family cheer.',
      },
      jafar_sadiq: {
        ar: 'تؤول الطيور إلى الرسائل السارة والرزق العاجل والسفر الآمن.',
        fr: 'Messages joyeux, subsistance rapide et voyage sûr.',
        en: 'Pleasant messages, swift sustenance, and safe journeys.',
      },
      ahsaee: {
        ar: 'هبوط الحمام في ساحة البيت سكينة وألفة بين أفراد العائلة.',
        fr: 'Sérénité et concorde familiale.',
        en: 'Harmony and affection at home.',
      },
      ibn_ghannam: {
        ar: 'أخذ الحمامة بشارة ببلوغ أمنية عزيزة بسهولة ويسر.',
        fr: 'Réalisation aisée d’un vœu cher.',
        en: 'Smooth attainment of a cherished goal.',
      },
    },
    stateNuance: {
      single_f: 'قدوم خطبة سعيدة وأخبار تفرح القلب.',
      married_f: 'أنس واستقرار عائلي وبشرى بالذرية.',
      man: 'ترقية أو عودة مسافر غائب بخير.',
      merchant: 'أخبار تجارية إيجابية وعقود رابحة.',
    },
  },
  {
    id: 'lions-horses',
    category: 'animals_birds',
    symbol: { ar: 'الخيل الأصيلة والأسد', fr: 'Cheval noble & Lion', en: 'Noble Horse & Lion' },
    keywords: ['خيل', 'حصان', 'فرس', 'أسد', 'شجاعة'],
    summaryTone: 'mixed',
    interpretations: {
      ibn_sirin: {
        ar: 'ركوب الخيل المطواع عز وجاه ونصر وسفر خير، والأسد سلطان قوي؛ فمن غلبه نجا.',
        fr: 'Le cheval dompté annonce prestige et victoire ; maîtriser le lion signifie le triomphe.',
        en: 'Riding a calm horse means prestige and travel; overcoming a lion predicts triumph.',
      },
      nabulsi: {
        ar: 'الفرس في المنام رزق واسع وسخاء وعلو منزلة، والأسد المسالم حماية وقوة.',
        fr: 'Générosité, haut rang et protection.',
        en: 'Generosity, noble status, and strength.',
      },
      ibn_shahin: {
        ar: 'الجري على الفرس سرعة في بلوغ المقاصد وتجاوز المنافسات بشرف.',
        fr: 'Rapidité pour atteindre ses objectifs nobles.',
        en: 'Swift accomplishment of lofty goals.',
      },
      jafar_sadiq: {
        ar: 'الخيل خمسة أوجه: عز، ورتبة، وزوجة، ومال، وسفر.',
        fr: 'Honneur, grade, union heureuse, prospérité et voyage.',
        en: 'Signifies honor, rank, marriage, wealth, and journey.',
      },
      ahsaee: {
        ar: 'إمساك لجام الفرس تحكّم في الأمور واستقرار في القيادة.',
        fr: 'Maîtrise de la situation et leadership lucide.',
        en: 'Firm control and sound leadership.',
      },
      ibn_ghannam: {
        ar: 'الأسد يدل على رجل ذي هيبة، والخروج من مواجهته أمان ونصر.',
        fr: 'Courage face aux figures d’autorité.',
        en: 'Courage and victory over intimidation.',
      },
    },
    stateNuance: {
      single_f: 'الزواج برجل شجاع كريم الأصل.',
      married_f: 'عز وسند قوي في البيت وحل الخلافات.',
      man: 'شجاعة وتولي مسؤولية ومكانة رفيعة.',
      merchant: 'تغلب على المنافسين بقوة الجودة والثقة.',
    },
  },
  {
    id: 'gold-jewelry',
    category: 'food_wealth',
    symbol: { ar: 'الذهب والسبائك والحلي', fr: 'Or, Lingots & Bijoux', en: 'Gold, Bullion & Jewelry' },
    keywords: ['ذهب', 'خاتم', 'سوار', 'سبيكة', 'مجوهرات', 'وزنك ذهب'],
    summaryTone: 'mixed',
    interpretations: {
      ibn_sirin: {
        ar: 'للنساء زينة وفرح وزواج وذرية؛ وللرجال الخاتم ولاية ومنصب، وكثرة السبائك دعوة للحذر من حمل أمانة ثقيلة.',
        fr: 'Joie et parure pour la femme ; responsabilité ou mise en garde si excessif pour l’homme.',
        en: 'Adornment and joy for women; a signet ring denotes leadership, while heavy bullion advises caution.',
      },
      nabulsi: {
        ar: 'صياغة الذهب والظفر بقلادة حسنة زواج أو أمانة شريفة أو حفظ للقرآن والعلم.',
        fr: 'Union heureuse, noble mission ou mémorisation du savoir.',
        en: 'Noble marriage, honored trust, or mastering knowledge.',
      },
      ibn_shahin: {
        ar: 'الذهب المسبوك المصنوع زينة خير وبركة، بينما التبر غير المصنوع يحتاج تحري الحلال في الكسب.',
        fr: 'L’or travaillé est bon augure ; l’or brut invite à vérifier la licéité du gain.',
        en: 'Crafted gold is auspicious; raw gold prompts carefulness in earnings.',
      },
      jafar_sadiq: {
        ar: 'الحلي الذهبي بشارة بالذرية والزينة وقضاء الديون عند المرأة.',
        fr: 'Descendance bénie et règlement des dettes.',
        en: 'Blessed offspring and debt relief.',
      },
      ahsaee: {
        ar: 'إهداء الذهب في المنام مودة وصفاء وعقد ميثاق مخلص.',
        fr: 'Affection sincère et engagement fidèle.',
        en: 'Sincere affection and loyal commitment.',
      },
      ibn_ghannam: {
        ar: 'سمي ذهباً لأنه قد يذهب في بعض السياقات؛ فإن كان خاتماً أو سواراً فثبات وأجر.',
        fr: 'Symbole double selon sa forme ; la bague indique la stabilité.',
        en: 'Contextual meaning; signet or bracelet indicates permanence.',
      },
    },
    stateNuance: {
      single_f: 'بشارة قوية بالخطوبة أو التفوق.',
      married_f: 'استقرار ومودة وقدوم خير للأبناء.',
      man: 'إشارة لمسؤولية مالية كبيرة أو ترقية بالعمل.',
      merchant: 'ضرورة تصفية العقود ومراجعة حسابات الزكاة.',
    },
  },
  {
    id: 'dates-honey-bread',
    category: 'food_wealth',
    symbol: { ar: 'التمر والعسل والخبز الأبيض', fr: 'Dattes, Miel & Pain frais', en: 'Dates, Honey & Fresh Bread' },
    keywords: ['تمر', 'عسل', 'خبز', 'طعام', 'بلح', 'حليب'],
    summaryTone: 'good',
    interpretations: {
      ibn_sirin: {
        ar: 'التمر رزق حلال وقرآن وبركة لا تنقطع، والعسل شفاء للناس وحلاوة إيمان، والخبز عيش رغيد.',
        fr: 'Subsisance licite, guérison, douceur de la foi et vie confortable.',
        en: 'Lawful wealth, healing, sweetness of faith, and comfortable living.',
      },
      nabulsi: {
        ar: 'أكل العسل الشهي مال بلا تعب أو علم نافع يناله الرائي ويفيد به غيره.',
        fr: 'Gain aisé et savoir bénéfique partagé.',
        en: 'Blessed earnings and beneficial knowledge.',
      },
      ibn_shahin: {
        ar: 'التمر واللبن الفطرة السليمة وصفاء القلب ورجوع المال المخزون بالخير.',
        fr: 'Pureté de nature et retour des économies investies.',
        en: 'Sound natural disposition and fruitful savings.',
      },
      jafar_sadiq: {
        ar: 'أربعة وجوه للتمر والعسل: غنى، وعلم، وشفاء، وولد صالح.',
        fr: 'Prospérité, savoir, guérison et progéniture pieuse.',
        en: 'Wealth, knowledge, healing, and righteous children.',
      },
      ahsaee: {
        ar: 'إطعام الخبز للناس صدقة مقبولة ورفعة بين الخلق.',
        fr: 'Charité acceptée et estime sociale.',
        en: 'Accepted charity and community respect.',
      },
      ibn_ghannam: {
        ar: 'الخبر الطازج الحار رزق سريع بلا تأخير.',
        fr: 'Provision immédiate sans retard.',
        en: 'Prompt sustenance without delay.',
      },
    },
    stateNuance: {
      single_f: 'رزق قريب وخبر يفرح الأسرة.',
      married_f: 'سعة في الإنفاق وشفاء من الأمراض.',
      man: 'أرباح حلال ونجاح في الوظيفة أو التجارة.',
      merchant: 'بركة في البضاعة وسرعة في دوران رأس المال.',
    },
  },
  {
    id: 'modern-travel-flight',
    category: 'travel_vehicles',
    symbol: { ar: 'ركوب السيارة والطائرة والسفر', fr: 'Voiture, Avion & Voyage', en: 'Car, Airplane & Travel' },
    keywords: ['سيارة', 'طائرة', 'سفر', 'طريق', 'مطار', 'قيادة'],
    summaryTone: 'good',
    interpretations: {
      ibn_sirin: {
        ar: 'قياساً على الدواب والرحلات عنده: المركوب يرمز لتيسير السعي والانتقال من حال لحال أفضل.',
        fr: 'Par analogie aux montures classiques : progression et élévation de situation.',
        en: 'Analogous to classical mounts: smooth progress and upward life transition.',
      },
      nabulsi: {
        ar: 'الطريق الواضح الممهد وقيادة المركبة باتزان تدل على حسن تدبير الرائي لحياته وأسرته.',
        fr: 'Route dégagée et conduite maîtrisée annoncent une gestion sage de sa vie.',
        en: 'Clear highway and calm driving reflect wise life stewardship.',
      },
      ibn_shahin: {
        ar: 'التحليق في السماء بطائرة آمنة علو في الدرجات وطموح رفيع وسفر مثمر.',
        fr: 'Vol calme en altitude : ambition élevée et réussite.',
        en: 'Smooth flight signifies lofty ambition and fruitful outcomes.',
      },
      jafar_sadiq: {
        ar: 'الانتقال من مكان لضدّه الأوسع يرمز لتبدّل الأحوال نحو الفرج والاستقرار.',
        fr: 'Changement positif de situation vers plus d’aisance.',
        en: 'Transition from constraint to comfort and stability.',
      },
      ahsaee: {
        ar: 'الوصول للمقصد بأمان في السفر المنامي علامة توفيق في مشروع أو عمل جديد.',
        fr: 'Arriver à destination annonce la réussite d’un nouveau projet.',
        en: 'Arriving safely signals success in a new venture.',
      },
      ibn_ghannam: {
        ar: 'القيادة السلسة ثقة بالنفس واتخاذ قرارات رشيدة.',
        fr: 'Confiance sereine et décisions équilibrées.',
        en: 'Self-assurance and sound decision-making.',
      },
    },
    stateNuance: {
      single_f: 'انتقال لمرحلة جامعية أو بيت زوجية جديد.',
      married_f: 'تحسن السكن أو السفر مع الأسرة في سرور.',
      man: 'ترقية مهنية أو بدء عمل مستقل.',
      merchant: 'فتح فروع جديدة أو سفر تعاقدي ناجح.',
    },
  },
  {
    id: 'wedding-family-reunion',
    category: 'family_people',
    symbol: { ar: 'اجتماع الأهل والزواج السعيد', fr: 'Réunion familiale & Mariage', en: 'Family Gathering & Marriage' },
    keywords: ['زواج', 'عرس', 'أهل', 'أم', 'أب', 'فرح', 'عائلة'],
    summaryTone: 'good',
    interpretations: {
      ibn_sirin: {
        ar: 'رؤية الوالدين مبتسمين رضا وبركة، والزواج في المنام عناية إلهية وشراكة نافعة.',
        fr: 'Sourire des parents : bénédiction ; mariage : alliance heureuse et protection.',
        en: 'Smiling parents signify blessing; marriage represents partnership and divine care.',
      },
      nabulsi: {
        ar: 'وليمة العرس الهادئة بدون صخب تجلب الرزق وتجمع الشمل بعد غياب.',
        fr: 'Festin paisible : abondance et retrouvailles chaleureuses.',
        en: 'Quiet celebration brings abundance and joyful reunions.',
      },
      ibn_shahin: {
        ar: 'تبسم الأم أو الأب للرائي من أعظم البشائر بتيسير الأمور المغلقة.',
        fr: 'Bienveillance des parents en songe dénoue les situations bloquées.',
        en: 'Warm parental smiles herald breakthroughs in difficult matters.',
      },
      jafar_sadiq: {
        ar: 'الاجتماع الأسري على مائدة واحدة مودة ووفاق وزوال خصومة.',
        fr: 'Concorde familiale et fin des différends.',
        en: 'Reconciliation, unity, and affection.',
      },
      ahsaee: {
        ar: 'لبس الثياب البيضاء الجديدة في الفرح صون وعفة ومكانة طيبة.',
        fr: 'Vêtements blancs neufs : droiture et dignité.',
        en: 'New white garments signify purity and dignity.',
      },
      ibn_ghannam: {
        ar: 'عقد القران في المنام يرمز إلى إتمام صفقة خير أو تولي منصب مرموق.',
        fr: 'Signature d’accord prospère ou nouvelle responsabilité.',
        en: 'Concluding a beneficial agreement or role.',
      },
    },
    stateNuance: {
      single_f: 'قرب زفاف ميمون أو نجاح يُسعد الوالدين.',
      married_f: 'تجديد المودة الزوجية وتماسك العائلة.',
      man: 'شراكة عمل ناجحة وصلة رحم مباركة.',
      merchant: 'عقد تجاري جديد أو صلح مع شريك.',
    },
  },
  {
    id: 'green-garden-house',
    category: 'buildings_places',
    symbol: { ar: 'البيت الواسع والحديقة الخضراء', fr: 'Maison spacieuse & Jardin vert', en: 'Spacious House & Green Garden' },
    keywords: ['بيت', 'منزل', 'حديقة', 'بستان', 'شجر', 'أخضر', 'جنة'],
    summaryTone: 'good',
    interpretations: {
      ibn_sirin: {
        ar: 'الدار الواسعة المضيئة سعة في الصدر والدين والرزق، والبستان الأخضر عمل صالح دائم الأجر.',
        fr: 'Maison lumineuse : sérénité et aisance ; jardin vert : bonnes œuvres durables.',
        en: 'Bright spacious home signifies peace and wealth; lush garden reflects enduring righteousness.',
      },
      nabulsi: {
        ar: 'دخول حديقة كثيرة الثمار والأنهار نيل الفرح والأمان والزواج أو الذرية الطيبة.',
        fr: 'Entrer dans un verger verdoyant présage joie, sécurité et foyer béni.',
        en: 'Entering a fruitful garden heralds joy, safety, and family blessings.',
      },
      ibn_shahin: {
        ar: 'شراء بيت جديد انتقال لمرحلة مالية مستقرة وشفاء للمريض إن سكنه.',
        fr: 'Nouvelle demeure : stabilité matérielle et rétablissement.',
        en: 'Buying a new house means financial stability and recovery.',
      },
      jafar_sadiq: {
        ar: 'الخضرة في المنام تدل على الإسلام والنعمة والخصب والعيش الهنيء.',
        fr: 'La verdure symbolise la foi sincère, la grâce et la prospérité.',
        en: 'Greenery symbolizes faith, grace, and serene living.',
      },
      ahsaee: {
        ar: 'تنظيف البيت وترتيبه التخلص من المتاعب القديمة وبدء صفحة مرتبة.',
        fr: 'Ranger sa maison annonce la résolution des anciens tracas.',
        en: 'Tidying the house signals clearing old burdens for a fresh start.',
      },
      ibn_ghannam: {
        ar: 'ظل الأشجار راحة بعد تعب وتعاون مع أهل الخير.',
        fr: 'L’ombre des arbres promet réconfort après l’effort.',
        en: 'Shade under trees promises rest after hard work.',
      },
    },
    stateNuance: {
      single_f: 'انتقال لبيت زوجية سعيد أو استقرار عائلي.',
      married_f: 'سعة في المعيشة وحياة هادئة مطمئنة.',
      man: 'امتلاك عقار أو توسع في مشاريع العمران.',
      merchant: 'تأسيس مقر جديد للشركة بنجاح.',
    },
  },
  {
    id: 'keys-open-doors',
    category: 'rare_signs',
    symbol: { ar: 'المفتاح الذهبي وفتح الأبواب المغلقة', fr: 'Clés & Portes ouvertes', en: 'Golden Keys & Open Doors' },
    keywords: ['مفتاح', 'باب', 'فتح', 'قفل', 'نجاح'],
    summaryTone: 'good',
    interpretations: {
      ibn_sirin: {
        ar: 'المفتاح استفتاح أبواب الرزق والعلم وإجابة الدعاء لقوله تعالى: ﴿نَصْرٌ مِنَ اللَّهِ وَفَتْحٌ قَرِيبٌ﴾.',
        fr: 'La clé ouvre les portes du savoir, de la subsistance et des prières exaucées.',
        en: 'The key unlocks sustenance, knowledge, and answered prayers.',
      },
      nabulsi: {
        ar: 'فتح الباب المغلق باليسر دليل على زوال عائق صعب ونوال مطلوب عزيز.',
        fr: 'Ouvrir une porte close dissout un obstacle majeur.',
        en: 'Unlocking a closed door resolves a difficult obstacle.',
      },
      ibn_shahin: {
        ar: 'حمل مفاتيح كثيرة سلطان وعلم وفهم لدقائق الأمور وحل لمشكلات الآخرين.',
        fr: 'Porter plusieurs clés annonce autorité bienveillante et perspicacité.',
        en: 'Carrying many keys denotes wise stewardship and solving problems.',
      },
      jafar_sadiq: {
        ar: 'أربعة وجوه: نصر على حاسد، وفتح عمل، وحج، وحصول علم.',
        fr: 'Victoire, ouverture professionnelle, pèlerinage et savoir.',
        en: 'Victory, career opening, pilgrimage, and learning.',
      },
      ahsaee: {
        ar: 'إيجاد مفتاح ضائع استرداد حق أو تجديد فرصة كانت غائبة.',
        fr: 'Retrouver une clé perdue : chance retrouvée.',
        en: 'Finding a lost key means recovering a missed opportunity.',
      },
      ibn_ghannam: {
        ar: 'كلمة «المفتاح» مشتقة من الفتح؛ وكل باب ينفتح هو فرج محقق.',
        fr: 'Étymologie du mot : toute porte ouverte annonce un dénouement heureux.',
        en: 'From Arabic Fath (opening): every opened door means assured relief.',
      },
    },
    stateNuance: {
      single_f: 'انفتاح فرصة عمل أو خطبة بعد طول انتظار.',
      married_f: 'تفاهم وحل مالي لموضوع أسري معلق.',
      man: 'تسهيل الإجراءات وتجاوز البيروقراطية بيسر.',
      merchant: 'صفقة جديدة تفتح أسواقاً إضافية.',
    },
  },
];

export const DREAM_SUNNAH_ADAB: Array<{ title: Record<Language, string>; body: Record<Language, string> }> = [
  {
    title: {
      ar: '١) التمييز بين الرؤيا الصالحة والحلم وحديث النفس',
      fr: '1) Distinguer la vraie vision du simple songe',
      en: '1) Three Types of Dreams in the Sunnah',
    },
    body: {
      ar: 'قال رسول الله ﷺ: «الرؤيا ثلاثة: فرؤيا حق، ورؤيا يحدث بها الرجل نفسه، ورؤيا تحزين من الشيطان» (متفق عليه).',
      fr: 'Le Prophète ﷺ enseigna que les rêves sont de trois ordres : vision véridique de Dieu, reflet des pensées du jour, ou songe troublant.',
      en: 'Prophet Muhammad ﷺ taught dreams are three types: a true vision from Allah, inner self-talk, or a distressing dream.',
    },
  },
  {
    title: {
      ar: '٢) أدب الرؤيا الطيبة السارة',
      fr: '2) Attitude après un bon rêve',
      en: '2) Etiquette for Good Visions',
    },
    body: {
      ar: 'إذا رأى ما يحب فليحمد الله، ولا يُحدّث بها إلا من يحب (العلماء وأهل الفضل الناصحين) ولا يروها لحاسد.',
      fr: 'Remercier Allah et ne la partager qu’avec les proches bienveillants ou les savants sincères.',
      en: 'Praise Allah and share it only with trustworthy loved ones or sincere scholars.',
    },
  },
  {
    title: {
      ar: '٣) أدب الحلم المزعج أو المخيف',
      fr: '3) Attitude face à un cauchemar',
      en: '3) Etiquette for Disturbing Dreams',
    },
    body: {
      ar: 'يستعيذ بالله من الشيطان ومن شرها ثلاثاً، ويتفل عن يساره ثلاثاً، ويتحوّل عن جنبه، ولا يُحدّث بها أحداً فإنها لا تضره.',
      fr: 'Chercher refuge auprès d’Allah 3 fois, souffler doucement à gauche 3 fois, changer de côté et ne la raconter à personne.',
      en: 'Seek refuge in Allah thrice, lightly blow to the left thrice, turn over, and mention it to nobody—it will cause zero harm.',
    },
  },
];
