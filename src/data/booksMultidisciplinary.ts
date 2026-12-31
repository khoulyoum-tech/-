import { IslamicBook } from '../types';

export const MULTIDISCIPLINARY_BOOKS: IslamicBook[] = [
  // 1. علم النفس (Psychology)
  {
    id: 'psy-foundations-modern',
    category: 'psychology',
    authorTag: 'other',
    title: {
      ar: 'مبادئ علم النفس المعاصر والصحة النفسية',
      fr: 'Principes de Psychologie Contemporaine',
      en: 'Foundations of Modern Psychology & Mental Health',
    },
    author: { ar: 'موسوعة العلوم النفسية والتربوية', fr: 'Collection Psychologie', en: 'Psychological Sciences Series' },
    era: { ar: 'علم النفس المعرفي والسلوكي', fr: 'Psychologie cognitive', en: 'Cognitive & Behavioral' },
    volumesLabel: { ar: 'مجلد أكاديمي شامل', fr: 'Volume complet', en: 'Comprehensive Volume' },
    summary: {
      ar: 'مدخل علمي شامل إلى دراسة السلوك الإنساني، العمليات المعرفية، الانفعالات، الدافعية، وآليات بناء التوازن النفسي.',
      fr: 'Introduction scientifique au comportement humain, à la cognition et à l’équilibre mental.',
      en: 'Scientific overview of human behavior, cognitive processes, emotion regulation, and resilience.',
    },
    chapters: [
      {
        id: 'psy-1-c1',
        title: { ar: 'الفصل الأول: ماهية علم النفس ومدارسه الكبرى', fr: 'Écoles de psychologie', en: 'Major Schools of Psychology' },
        excerpt: {
          ar: 'يعرّف علم النفس الحديث بأنه الدراسة العلمية المنضبطة للسلوك الظاهر والعمليات العقلية الباطنة مثل الإدراك والتذكر والتفكير واتخاذ القرار.\n\nتطورت مدارسه من البنيوية والوظيفية إلى السلوكية، ثم التحليل النفسي، وصولاً إلى المدرسة المعرفية وعلم النفس الإيجابي الذي يركز على نقاط القوة والمرونة النفسية والمعنى في حياة الإنسان.',
          fr: 'La psychologie étudie scientifiquement le comportement et les processus mentaux.',
          en: 'Modern psychology investigates observable behavior and internal cognitive processes scientifically.',
        },
        keyBenefits: {
          ar: ['فهم دوافع السلوك والانفعالات البشرية', 'التمييز بين المدرسة السلوكية والمعرفية والإنسانية'],
          fr: ['Comprendre les motivations humaines'],
          en: ['Understand behavioral and cognitive frameworks'],
        },
      },
      {
        id: 'psy-1-c2',
        title: { ar: 'الفصل الثاني: إدارة القلق وبناء الصلابة النفسية', fr: 'Résilience et gestion du stress', en: 'Stress Management & Resilience' },
        excerpt: {
          ar: 'تؤكد الأبحاث المعرفية أن طريقة تفسير الفرد للأحداث تلعب الدور الحاسم في شدتة الانفعالية.\n\nوتتضمن مهارات التنظيم الذاتي: إعادة التقييم المعرفي للأفكار التلقائية، التنفس العميق وتهدئة الجهاز العصبي، النوم المنتظم، وتقوية شبكة المساندة الأسرية والاجتماعية.',
          fr: 'La réévaluation cognitive et le soutien social renforcent la résilience mentale.',
          en: 'Cognitive reappraisal and structured social support build measurable emotional resilience.',
        },
        keyBenefits: {
          ar: ['تطبيق إعادة التقييم المعرفي في المواقف الضاغطة', 'تعزيز التوازن الوجداني والسكينة'],
          fr: ['Maîtriser la régulation émotionnelle'],
          en: ['Apply cognitive reappraisal skills daily'],
        },
      },
    ],
  },
  {
    id: 'psy-cbt-habits',
    category: 'psychology',
    authorTag: 'other',
    title: {
      ar: 'سيكولوجية العادات والوعي المعرفي والسلوكي',
      fr: 'Psychologie des Habitudes & Thérapie Cognitive',
      en: 'Psychology of Habits & Cognitive Awareness',
    },
    author: { ar: 'مختبر الدراسات السلوكية', fr: 'Labo Comportemental', en: 'Behavioral Studies Group' },
    era: { ar: 'العلاج المعرفي السلوكي', fr: 'TCC Moderne', en: 'Modern CBT' },
    volumesLabel: { ar: 'مرجع تطبيقي', fr: 'Guide pratique', en: 'Applied Guide' },
    summary: {
      ar: 'تحليل حلقة العادة (الإشارة - الروتين - المكافأة) وكيفية إعادة برمجة المسارات الذهنية لبناء انضباط مستدام.',
      fr: 'Comprendre la boucle d’habitude et reprogrammer ses routines quotidiennes.',
      en: 'How cue-routine-reward loops shape behavior and how to cultivate positive habits.',
    },
    chapters: [
      {
        id: 'psy-2-c1',
        title: { ar: 'تشريح العادة السلوكية وتغيير المسار', fr: 'Anatomie de l’habitude', en: 'Anatomy of Habits' },
        excerpt: {
          ar: 'تتكوّن كل عادة راسخة من مثير بيئي يطلق السلوك، ثم روتين تلقائي، فمكافأة يشعر بها الدماغ.\n\nلتعديل أي عادة غير مرغوبة يكفي تحديد المثير وتغيير الروتين الاستجابي مع الإبقاء على مكافأة صحية تغذي نفس الاحتياج النفسي.',
          fr: 'Identifier le déclencheur permet de transformer la routine tout en gardant une récompense saine.',
          en: 'Replacing the automatic routine while addressing the underlying cue leads to durable behavioral change.',
        },
        keyBenefits: {
          ar: ['بناء عادات إيجابية بأسلوب التراكم اليومي'],
          fr: ['Construire des habitudes durables'],
          en: ['Design effective daily habit loops'],
        },
      },
    ],
  },

  // 2. علم النفس التربوي (Educational Psychology)
  {
    id: 'edupsy-learning-theories',
    category: 'educational_psychology',
    authorTag: 'other',
    title: {
      ar: 'علم النفس التربوي ونظريات التعلم الفعّال',
      fr: 'Psychopédagogie & Théories de l’Apprentissage',
      en: 'Educational Psychology & Effective Learning',
    },
    author: { ar: 'مركز الأبحاث التربوية', fr: 'Centre Pédagogique', en: 'Educational Research Center' },
    era: { ar: 'التربية الحديثة', fr: 'Pédagogie contemporaine', en: 'Contemporary Pedagogy' },
    volumesLabel: { ar: 'مرجع جامعي متكامل', fr: 'Ouvrage universitaire', en: 'University Textbook' },
    summary: {
      ar: 'دراسة مراحل النمو المعرفي عند المتعلم، نظريات بياجيه وفيغوتسكي، استراتيجيات التذكر، والدافعية داخل الصف الدراسي.',
      fr: 'Développement cognitif de l’apprenant, motivation scolaire et pédagogie active.',
      en: 'Learner cognitive development, Piaget & Vygotsky frameworks, memory encoding, and classroom motivation.',
    },
    chapters: [
      {
        id: 'edu-1-c1',
        title: { ar: 'منطقة النمو القريب والتعلم بالبناء النشط', fr: 'Zone proximale de développement', en: 'Zone of Proximal Development' },
        excerpt: {
          ar: 'يميّز علم النفس التربوي بين ما يستطيع المتعلم إنجازه بمفرده وما ينجزه بتوجيه مُيسّر من المعلم أو الأقران.\n\nيسهم الدعم التدريجي (Scaffolding) في نقل المتعلم من الاعتماد إلى الاستقلالية الفكرية واكتساب مهارات حل المشكلات.',
          fr: 'L’étayage pédagogique accompagne l’élève vers l’autonomie intellectuelle.',
          en: 'Instructional scaffolding bridges what learners achieve with guidance to independent mastery.',
        },
        keyBenefits: {
          ar: ['مراعاة الفروق الفردية بين المتعلمين', 'تطبيق استراتيجية الاسترجاع النشط'],
          fr: ['Adapter l’enseignement aux profils'],
          en: ['Apply active retrieval & scaffolding techniques'],
        },
      },
    ],
  },
  {
    id: 'edupsy-motivation-child',
    category: 'educational_psychology',
    authorTag: 'other',
    title: {
      ar: 'سيكولوجية الطفولة والدافعية التربوية وبناء الشغف',
      fr: 'Psychologie de l’Enfant & Motivation Scolaire',
      en: 'Child Psychology & Academic Motivation',
    },
    author: { ar: 'أكاديمية التربية المتوازنة', fr: 'Académie Éducative', en: 'Balanced Education Academy' },
    era: { ar: 'الإرشاد التربوي', fr: 'Orientation éducative', en: 'Educational Guidance' },
    volumesLabel: { ar: 'دليل المعلم والمربي', fr: 'Guide du formateur', en: 'Educator Handbook' },
    summary: {
      ar: 'أدوات عملية لتعزيز الدافع الداخلي لدى الطلبة وعلاج صعوبات الانتباه وتشجيع التفكير النقدي والإبداعي.',
      fr: 'Cultiver la motivation intrinsèque et accompagner les troubles de l’attention.',
      en: 'Building intrinsic student motivation, supporting attention skills, and fostering critical thinking.',
    },
    chapters: [
      {
        id: 'edu-2-c1',
        title: { ar: 'الفرق بين الدافع الداخلي والمحفز الخارجي', fr: 'Motivation intrinsèque vs extrinsèque', en: 'Intrinsic vs Extrinsic Motivation' },
        excerpt: {
          ar: 'تثبت الدراسات التربوية أن الثناء الموجّه نحو الجهد والمنهجية يبني عقلية النمو، بخلاف التركيز الحصري على العلامات العددية.\n\nتوفير بيئة صفية آمنة يشجع على طرح الأسئلة والاكتشاف الذاتي دون خوف من الخطأ.',
          fr: 'Valoriser l’effort et la méthode développe un état d’esprit de croissance.',
          en: 'Praise focused on process and effort nurtures a resilient growth mindset.',
        },
        keyBenefits: {
          ar: ['ترسيخ عقلية النمو لدى النشء'],
          fr: ['Encourager l’état d’esprit de croissance'],
          en: ['Foster lifelong curiosity in learners'],
        },
      },
    ],
  },

  // 3. علم الاجتماع والسيكولوجيات (Sociology & Psychologies)
  {
    id: 'soc-urban-civilization',
    category: 'sociology',
    authorTag: 'other',
    title: {
      ar: 'السيكولوجيات الاجتماعية وبنية المجتمعات الحديثة',
      fr: 'Psychologie Sociale & Sociologie Moderne',
      en: 'Social Psychologies & Modern Society',
    },
    author: { ar: 'معهد الدراسات الاجتماعية', fr: 'Institut de Sociologie', en: 'Institute of Social Studies' },
    era: { ar: 'علم الاجتماع المقارن', fr: 'Sociologie comparative', en: 'Comparative Sociology' },
    volumesLabel: { ar: 'دراسة تحليلية شاملة', fr: 'Étude analytique', en: 'Analytical Volume' },
    summary: {
      ar: 'قراءة في التفاعل الاجتماعي، الهوية الجماعية، الرأي العام، التضامن الاجتماعي من ابن خلدون إلى دوركايم وعلم النفس الاجتماعي.',
      fr: 'Interactions sociales, identité collective, solidarité et dynamique de groupe.',
      en: 'How social interaction, collective identity, norms, and cohesion operate from Ibn Khaldun to modern social psychology.',
    },
    chapters: [
      {
        id: 'soc-1-c1',
        title: { ar: 'التنشئة الاجتماعية وتشكّل الاتجاهات والقيم', fr: 'Socialisation et valeurs collectives', en: 'Socialization & Value Formation' },
        excerpt: {
          ar: 'يبحث علم النفس الاجتماعي وعلم الاجتماع في الكيفية التي تتشكل بها مواقف الفرد وقيمه داخل الأسرة والمدرسة والإعلام والمجتمع.\n\nوتشير السيكولوجيا الاجتماعية إلى أثر الانتماء الجماعي الإيجابي في رفع الثقة المتبادلة وتعزيز التكافل والعمل المدني البنّاء.',
          fr: 'Les institutions familiales et éducatives façonnent les normes de coopération.',
          en: 'Socialization institutions shape cooperation, collective trust, and civic responsibility.',
        },
        keyBenefits: {
          ar: ['فهم ديناميات الجماعة والتأثير الاجتماعي'],
          fr: ['Analyser la dynamique des groupes'],
          en: ['Analyze group dynamics and social cohesion'],
        },
      },
    ],
  },
  {
    id: 'soc-khaldunian-imran',
    category: 'sociology',
    authorTag: 'history_scholars',
    title: {
      ar: 'مقدمة في علم العمران والسيكولوجيا الثقافية',
      fr: 'Sociologie Khaldounienne & Culture',
      en: 'Khaldunian Sociology & Cultural Psychology',
    },
    author: { ar: 'سلسلة الفكر الاجتماعي', fr: 'Pensée sociale', en: 'Social Thought Series' },
    era: { ar: 'منهج التأسيس الاجتماعي', fr: 'Fondements sociologiques', en: 'Sociological Foundations' },
    volumesLabel: { ar: 'كتاب منهجي', fr: 'Manuel méthodologique', en: 'Methodological Text' },
    summary: {
      ar: 'ربط العمران البشري والبيئة بالاقتصاد والسيكولوجية الجماعية للشعوب في فترات الازدهار والتحول.',
      fr: 'Liens entre écologie sociale, économie et psychologie des peuples.',
      en: 'Exploring the interplay between urban organization, solidarity, and cultural psychology.',
    },
    chapters: [
      {
        id: 'soc-2-c1',
        title: { ar: 'قوانين التماسك الاجتماعي وتحولات المدن', fr: 'Cohésion et transformation urbaine', en: 'Cohesion & Urban Shift' },
        excerpt: {
          ar: 'يمثل التضامن المعنوي (العصبية الإيجابية والتعاون) المحرك الأول لبناء العمران واستقرار العمر الاجتماعي.\n\nوحين تنفصل المصالح الخاصة عن الصالح العام يضعف النسيج المجتمعي، ولذا تبقى العدالة والمشاركة أساس كل نهضة.',
          fr: 'La solidarité et la justice garantissent la vitalité des cités.',
          en: 'Equitable institutions and mutual solidarity sustain long-term social stability.',
        },
        keyBenefits: {
          ar: ['قراءة سنن التحول الاجتماعي قراءة علمية'],
          fr: ['Lire les cycles sociaux'],
          en: ['Interpret structural social change'],
        },
      },
    ],
  },

  // 4. الاقتصاد والمالية (Economics)
  {
    id: 'eco-macro-micro',
    category: 'economics',
    authorTag: 'other',
    title: {
      ar: 'مبادئ الاقتصاد الكلي والجزئي والأسواق المالية',
      fr: 'Principes de Macro & Microéconomie',
      en: 'Principles of Microeconomics & Macroeconomics',
    },
    author: { ar: 'الأكاديمية العربية للاقتصاد', fr: 'Académie Économique', en: 'Academy of Economics' },
    era: { ar: 'العلوم الاقتصادية', fr: 'Sciences économiques', en: 'Economic Sciences' },
    volumesLabel: { ar: 'مرجع شامل', fr: 'Ouvrage de référence', en: 'Reference Text' },
    summary: {
      ar: 'شرح واضح لقانون العرض والطلب، مرونة الأسعار، الناتج المحلي الإجمالي، التضخم، والسياسات النقدية والمالية.',
      fr: 'Offre et demande, PIB, inflation et politiques monétaires expliquées clairement.',
      en: 'Clear analysis of supply and demand, GDP, inflation dynamics, and fiscal/monetary policy.',
    },
    chapters: [
      {
        id: 'eco-1-c1',
        title: { ar: 'توازن السوق، التضخم، والنمو المستدام', fr: 'Équilibre de marché & inflation', en: 'Market Equilibrium & Inflation' },
        excerpt: {
          ar: 'يدرس الاقتصاد الجزئي سلوك المستهلك والمنتج وتشكّل الأسعار في الأسواق، بينما يركز الاقتصاد الكلي على الدخل القومي ومعدلات البطالة والتضخم وميزان المدفوعات.\n\nالاستقرار النقدي والإنتاجي يتحقق بتوازن السياسة المالية مع تحفيز الاستثمار المنتج في الصناعة والتقنية.',
          fr: 'L’équilibre macroéconomique repose sur la productivité et la stabilité des prix.',
          en: 'Sustainable economic growth pairs price stability with productive capital formation.',
        },
        keyBenefits: {
          ar: ['فهم مؤشرات التضخم وأسعار الصرف والسياسة النقدية'],
          fr: ['Décrypter les indicateurs économiques'],
          en: ['Read macroeconomic indicators accurately'],
        },
      },
    ],
  },
  {
    id: 'eco-islamic-finance',
    category: 'economics',
    authorTag: 'other',
    title: {
      ar: 'الاقتصاد الإسلامي، المصرفية التشاركية، وإدارة الثروة',
      fr: 'Économie Islamique & Finance Participative',
      en: 'Islamic Economics & Participatory Finance',
    },
    author: { ar: 'هيئة المعاملات المالية المعاصرة', fr: 'Finance Éthique', en: 'Ethical Finance Forum' },
    era: { ar: 'المالية الأخلاقية', fr: 'Finance éthique', en: 'Ethical Finance' },
    volumesLabel: { ar: 'مجلد تطبيقي', fr: 'Volume appliqué', en: 'Applied Volume' },
    summary: {
      ar: 'صيغ التمويل الحقيقية: المرابحة، المضاربة، المشاركة، السلم، والاستصناع ودورها في ربط المال بالاقتصاد الحقيقي.',
      fr: 'Mourabaha, Moudaraba et investissement adossé à l’économie réelle.',
      en: 'Real-asset-backed contracts including Murabaha, Mudarabah, Musharakah, and ethical wealth stewardship.',
    },
    chapters: [
      {
        id: 'eco-2-c1',
        title: { ar: 'مبادئ التمويل التشاركي ومنع الغرر والربا', fr: 'Partage des risques et actifs réels', en: 'Asset-Backed Risk Sharing' },
        excerpt: {
          ar: 'يقوم الاقتصاد الإسلامي على مبدأ الغنم بالغرم وربط العائد بالنشاط الإنتاجي أو التجاري الحقيقي بعيداً عن الربا والمقامرة.\n\nتسهم الصناديق الوقفية والزكاة والمصرفية التشاركية في تعميق التكافل وتوجيه المدخرات نحو المشروعات ذات الأثر الاجتماعي.',
          fr: 'Le rendement légitime s’adosse à la production réelle et au partage équitable.',
          en: 'Linking financial returns to genuine economic activity prevents speculative bubbles.',
        },
        keyBenefits: {
          ar: ['التمييز بين التمويل الربوي والتمويل التشاركي الحلال'],
          fr: ['Maîtriser les contrats participatifs'],
          en: ['Apply ethical investment principles'],
        },
      },
    ],
  },

  // 5. التسويق (Marketing)
  {
    id: 'mkt-strategic-modern',
    category: 'marketing',
    authorTag: 'other',
    title: {
      ar: 'التسويق الاستراتيجي وبناء العلامات التجارية القوية',
      fr: 'Marketing Stratégique & Branding',
      en: 'Strategic Marketing & Brand Building',
    },
    author: { ar: 'مختبر ريادة الأعمال والتسويق', fr: 'Labo Marketing', en: 'Marketing Strategy Lab' },
    era: { ar: 'التسويق الحديث', fr: 'Marketing moderne', en: 'Modern Marketing' },
    volumesLabel: { ar: 'دليل عملي', fr: 'Guide pratique', en: 'Practical Guide' },
    summary: {
      ar: 'من تجزئة السوق (STP) والمزيج التسويقي (4Ps/7Ps) إلى صياغة عرض القيمة الفريد واكتساب ولاء العملاء.',
      fr: 'Segmentation, ciblage, positionnement et fidélisation client.',
      en: 'Segmentation, targeting, positioning, value proposition craft, and sustainable customer loyalty.',
    },
    chapters: [
      {
        id: 'mkt-1-c1',
        title: { ar: 'فهم القيمة وسلوك المستهلك والمزيج التسويقي', fr: 'Comportement du consommateur', en: 'Customer Value & Marketing Mix' },
        excerpt: {
          ar: 'لا يقتصر التسويق على الإعلان أو المبيعات؛ بل يبدأ بفهم الحاجة الحقيقية للجمهور وتصميم منتج أو خدمة تحل مشكلته بفعالية.\n\nيُعد التموضع الذهني (Positioning) وبناء الثقة الصادقة مع العميل أسرع طريق لتحقيق نمو طويل الأمد بالسمعة الطيبة.',
          fr: 'Le marketing crée d’abord une valeur authentique avant de promouvoir l’offre.',
          en: 'Authentic marketing begins with deep empathy for customer needs before promotion.',
        },
        keyBenefits: {
          ar: ['صياغة استراتيجية STP وبناء العلامة التجارية'],
          fr: ['Structurer une stratégie STP'],
          en: ['Build memorable ethical brands'],
        },
      },
    ],
  },
  {
    id: 'mkt-digital-growth',
    category: 'marketing',
    authorTag: 'other',
    title: {
      ar: 'التسويق الرقمي، صناعة المحتوى، وتحليل البيانات',
      fr: 'Marketing Digital & Stratégie de Contenu',
      en: 'Digital Marketing, Content & Analytics',
    },
    author: { ar: 'أكاديمية التجارة الرقمية', fr: 'Académie Digitale', en: 'Digital Commerce Academy' },
    era: { ar: 'العصر الرقمي', fr: 'Ère numérique', en: 'Digital Era' },
    volumesLabel: { ar: 'مرجع تطبيقي', fr: 'Manuel digital', en: 'Digital Playbook' },
    summary: {
      ar: 'أساسيات تحسين محركات البحث SEO، قمع المبيعات (Funnel)، كتابة المحتوى الإبداعي، وقياس العائد على الاستثمار.',
      fr: 'SEO, tunnel de conversion, copywriting et mesure du ROI.',
      en: 'SEO fundamentals, conversion funnels, ethical storytelling, and measuring marketing ROI.',
    },
    chapters: [
      {
        id: 'mkt-2-c1',
        title: { ar: 'قمع التحويل وصناعة المحتوى عالي الثقة', fr: 'Tunnel de conversion & contenu', en: 'Conversion Funnel & Trust Content' },
        excerpt: {
          ar: 'يمر المستفيد عبر ثلاث مراحل: الوعي بالعلامة، ثم التقييم والمقارنة، ثم قرار الشراء والولاء.\n\nيقدم التسويق بالمحتوى قيمة معرفية حقيقية مجاناً تجذب العميل طوعياً وتحوله إلى سفير مخلص للمشروع.',
          fr: 'Le contenu éducatif attire naturellement l’audience et bâtit l’autorité.',
          en: 'Educational content turns cold audiences into loyal advocates over time.',
        },
        keyBenefits: {
          ar: ['قياس مؤشرات الأداء ومعدل التحويل والاحتفاظ'],
          fr: ['Piloter les KPIs digitaux'],
          en: ['Optimize digital conversion funnels'],
        },
      },
    ],
  },

  // 6. الإدارة والقيادة (Management)
  {
    id: 'mgt-strategic-leadership',
    category: 'management',
    authorTag: 'other',
    title: {
      ar: 'الإدارة الاستراتيجية الحديثة والقيادة المؤسسية',
      fr: 'Management Stratégique & Leadership',
      en: 'Strategic Management & Leadership',
    },
    author: { ar: 'دار الإدارة والريادة', fr: 'Institut de Management', en: 'Leadership & Strategy Press' },
    era: { ar: 'علوم الإدارة الحديثة', fr: 'Management contemporain', en: 'Contemporary Management' },
    volumesLabel: { ar: 'كتاب قيادي', fr: 'Ouvrage de direction', en: 'Executive Handbook' },
    summary: {
      ar: 'تحليل SWOT، التخطيط الاستراتيجي، إدارة التغيير، الحوكمة، وصناعة القرار الفعال تحت الضغط.',
      fr: 'Analyse SWOT, planification stratégique, gouvernance et prise de décision.',
      en: 'SWOT framing, OKRs, change leadership, governance, and structured executive decision-making.',
    },
    chapters: [
      {
        id: 'mgt-1-c1',
        title: { ar: 'أركان العملية الإدارية ومصفوفة الأهداف (OKRs)', fr: 'Fonctions managériales et OKR', en: 'Core Management & OKRs' },
        excerpt: {
          ar: 'تتكامل العملية الإدارية عبر أربعة أركان: التخطيط الاستراتيجي، التنظيم وتوزيع الصلاحيات، التوجيه التحفيزي، والرقابة التصحيحية.\n\nوتساعد أهداف OKRs على ربط الرؤية العليا للمؤسسة بنتائج قابلة للقياس لدى كل فريق عمل.',
          fr: 'Planifier, organiser, diriger et évaluer avec des indicateurs mesurables.',
          en: 'Connecting strategic vision with transparent quarterly results empowers every team.',
        },
        keyBenefits: {
          ar: ['إتقان التفويض الإداري وإدارة الأولويات'],
          fr: ['Maîtriser la délégation efficace'],
          en: ['Align organizational teams via measurable goals'],
        },
      },
    ],
  },
  {
    id: 'mgt-project-agile',
    category: 'management',
    authorTag: 'other',
    title: {
      ar: 'إدارة المشاريع الاحترافية (PMP & Agile)',
      fr: 'Gestion de Projet Professionnelle',
      en: 'Professional Project Management (PMP & Agile)',
    },
    author: { ar: 'هيئة إدارة المشاريع والجودة', fr: 'Pôle Projets', en: 'PM Excellence Group' },
    era: { ar: 'الجودة والمشاريع', fr: 'Qualité & Agilité', en: 'Project Delivery' },
    volumesLabel: { ar: 'مرجع عملي', fr: 'Guide méthodologique', en: 'Methodology Guide' },
    summary: {
      ar: 'دورة حياة المشروع، هيكل تجزئة العمل (WBS)، إدارة المخاطر والوقت والتكلفة، ومبادئ المنهجية الرشيقة Agile/Scrum.',
      fr: 'Cycle de vie du projet, WBS, gestion des risques et méthodes Agiles.',
      en: 'Project lifecycle, work breakdown structures, risk mitigation, and Agile iterative delivery.',
    },
    chapters: [
      {
        id: 'mgt-2-c1',
        title: { ar: 'مثلث قيود المشروع وإدارة المخاطر الاستباقية', fr: 'Triangle des contraintes et risques', en: 'Scope-Time-Cost & Risk Control' },
        excerpt: {
          ar: 'ينجح مدير المشروع حين يوازن بين النطاق (Scope) والجدول الزمني والتكلفة مع الحفاظ على معايير الجودة.\n\nويبدأ ضبط المخاطر برصد التهديدات المحتملة مبكراً ووضع خطط استجابة بديلة قبل وقوع الأزمة.',
          fr: 'Anticiper les risques garantit le respect des délais et de la qualité.',
          en: 'Proactive risk registers protect schedules, budgets, and stakeholder confidence.',
        },
        keyBenefits: {
          ar: ['بناء خطط عمل واقعية ومتابعة الإنجاز'],
          fr: ['Structurer le WBS d’un projet'],
          en: ['Lead projects cleanly from initiation to closure'],
        },
      },
    ],
  },

  // 7. الموارد البشرية (Human Resources)
  {
    id: 'hr-talent-capital',
    category: 'hr',
    authorTag: 'other',
    title: {
      ar: 'إدارة الموارد البشرية واستقطاب وتطوير الكفاءات',
      fr: 'Gestion des Ressources Humaines & Talents',
      en: 'Human Resources & Talent Management',
    },
    author: { ar: 'أكاديمية الموارد البشرية', fr: 'Académie RH', en: 'HR Institute' },
    era: { ar: 'رأس المال البشري', fr: 'Capital humain', en: 'Human Capital' },
    volumesLabel: { ar: 'مرجع تخصصي', fr: 'Ouvrage spécialisé', en: 'Specialist Manual' },
    summary: {
      ar: 'التخطيط الوظيفي، تحليل الوظائف، المقابلات السلوكية، تقييم الأداء (360°)، خطط التدريب، وبناء ثقافة مؤسسية جاذبة.',
      fr: 'Recrutement, GPEC, évaluation des performances et culture d’entreprise.',
      en: 'Job design, structured interviewing, 360-degree appraisals, upskilling, and workplace retention.',
    },
    chapters: [
      {
        id: 'hr-1-c1',
        title: { ar: 'دورة حياة الموظف والعدالة التنظيمية', fr: 'Cycle collaborateur et équité', en: 'Employee Lifecycle & Fairness' },
        excerpt: {
          ar: 'تتحول إدارة الموارد البشرية من مجرد شؤون إدارية إلى شريك استراتيجي يضع الشخص المناسب في المكان المناسب.\n\nوتعتمد العدالة التنظيمية على وضوح الوصف الوظيفي، وشفافية التقييم الدوري، وتقدير المبادرة والإتقان.',
          fr: 'L’équité des évaluations et la formation continue fidélisent les talents.',
          en: 'Transparent role expectations and fair career development turn staff into committed partners.',
        },
        keyBenefits: {
          ar: ['إجراء المقابلات الاحترافية ووضع مؤشرات الأداء KPIs'],
          fr: ['Mener un recrutement structuré'],
          en: ['Conduct structured competency interviews'],
        },
      },
    ],
  },
  {
    id: 'hr-workplace-relations',
    category: 'hr',
    authorTag: 'other',
    title: {
      ar: 'العلاقات المهنية، التحفيز، وحل النزاعات في العمل',
      fr: 'Relations Professionnelles & Résolution de Conflits',
      en: 'Workplace Relations & Conflict Resolution',
    },
    author: { ar: 'معهد القيادة البشرية', fr: 'Institut Relations RH', en: 'Workplace Leadership Group' },
    era: { ar: 'البيئة المؤسسية', fr: 'Qualité de vie au travail', en: 'Organizational Behavior' },
    volumesLabel: { ar: 'دليل تطبيقي', fr: 'Manuel pratique', en: 'Practical Guide' },
    summary: {
      ar: 'مهارات التفاوض، التوجيه الفردي (Coaching)، الوقاية من الاحتراق الوظيفي، وترسيخ روح الفريق.',
      fr: 'Médiation professionnelle, prévention du burn-out et cohésion d’équipe.',
      en: 'Constructive mediation, burnout prevention, coaching conversations, and collaborative team norms.',
    },
    chapters: [
      {
        id: 'hr-2-c1',
        title: { ar: 'إدارة الخلاف المهني والذكاء العاطفي', fr: 'Intelligence émotionnelle au travail', en: 'Emotional Intelligence at Work' },
        excerpt: {
          ar: 'يبدأ احتواء التوتر المهني بالإنصات الفعّال وفصل السلوك المهني عن الأشخاص.\n\nيسهم الذكاء العاطفي لدى القادة في تحويل الخلافات الفكرية إلى فرص لتحسين جودة العمل.',
          fr: 'L’écoute active transforme les désaccords en leviers d’amélioration.',
          en: 'Active listening and psychological safety transform friction into collaborative innovation.',
        },
        keyBenefits: {
          ar: ['تقنيات حل النزاعات داخل فرق العمل'],
          fr: ['Prévenir le stress professionnel'],
          en: ['Resolve workplace disputes constructively'],
        },
      },
    ],
  },

  // 8. السكرتارية وإدارة المكاتب (Secretarial)
  {
    id: 'sec-executive-office',
    category: 'secretarial',
    authorTag: 'other',
    title: {
      ar: 'السكرتارية التنفيذية وإدارة المكاتب الحديثة',
      fr: 'Secrétariat de Direction & Gestion de Bureau',
      en: 'Executive Secretarial & Modern Office Administration',
    },
    author: { ar: 'مركز التأهيل الإداري والمكتبي', fr: 'Centre Bureautique', en: 'Office Administration Center' },
    era: { ar: 'الإدارة المكتبية', fr: 'Administration moderne', en: 'Office Management' },
    volumesLabel: { ar: 'دليل مهني شامل', fr: 'Guide métier complet', en: 'Complete Field Guide' },
    summary: {
      ar: 'أصول صياغة المراسلات الرسمية والتقارير، تنظيم أجندة المدير، إدارة الاجتماعات والمحاضر، والأرشفة الرقمية.',
      fr: 'Rédaction administrative, gestion d’agenda, comptes-rendus et archivage numérique.',
      en: 'Official correspondence drafting, executive scheduling, meeting minutes, and digital filing.',
    },
    chapters: [
      {
        id: 'sec-1-c1',
        title: { ar: 'صياغة المراسلات الرسمية ومحاضر الاجتماعات', fr: 'Correspondance et procès-verbaux', en: 'Business Letters & Meeting Minutes' },
        excerpt: {
          ar: 'يمثّل السكرتير التنفيذي العصب المنظّم لمكتب الإدارة العليا؛ إذ يتولى تنسيق المواعيد، فلترة الاتصالات، وتجهيز ملفات اتخاذ القرار.\n\nتتميز المراسلات الاحترافية بالوضوح والإيجاز، وصحة اللغة، وتوثيق التاريخ والمرجع والموضوع بدقة تامة، كما يختم محضر الاجتماع بجدول التكليفات والمواعيد.',
          fr: 'Un secrétariat structuré garantit la traçabilité des décisions et la fluidité des réunions.',
          en: 'Clear, concise official memos and action-oriented meeting minutes anchor institutional efficiency.',
        },
        keyBenefits: {
          ar: ['إعداد محاضر الاجتماعات وجداول الأعمال باحترافية', 'تطبيق نظام الأرشفة والتصنيف السريع'],
          fr: ['Rédiger des comptes-rendus clairs'],
          en: ['Organize executive workflows & archives cleanly'],
        },
      },
    ],
  },
  {
    id: 'sec-protocol-archives',
    category: 'secretarial',
    authorTag: 'other',
    title: {
      ar: 'بروتوكول الاستقبال، الأرشفة الإلكترونية، وأدوات الإنتاجية',
      fr: 'Protocole d’Accueil, Archivage & Productivité',
      en: 'Reception Protocol, E-Archiving & Productivity',
    },
    author: { ar: 'مؤسسة التنظيم المكتبي', fr: 'Organisation Bureautique', en: 'Office Systems Press' },
    era: { ar: 'السكرتارية الرقمية', fr: 'Secrétariat digital', en: 'Digital Office' },
    volumesLabel: { ar: 'دليل تطبيقي', fr: 'Manuel pratique', en: 'Practical Manual' },
    summary: {
      ar: 'مفاتيح الأرشفة السحابية الآمنة، بروتوكول استقبال الضيوف والوفود، وإدارة الوقت ومكافحة تشتت المهام.',
      fr: 'Classement électronique sécurisé, accueil protocolaire et gestion du temps.',
      en: 'Cloud indexing conventions, visitor etiquette, time-blocking, and confidential document handling.',
    },
    chapters: [
      {
        id: 'sec-2-c1',
        title: { ar: 'معايير الفهرسة الرقمية وحفظ سرية الوثائق', fr: 'Indexation et confidentialité', en: 'Digital Indexing & Confidentiality' },
        excerpt: {
          ar: 'يقوم الأرشيف الإلكتروني الناجح على قاعدة تسمية موحدة للملفات (السنة - الإدارة - الموضوع) ونسخ احتياطي منتظم.\n\nكما يظل الحفاظ على سرية المعاملات واللباقة في التواصل الهاتفي والكتابي علامة التميز الأولى في السكرتارية.',
          fr: 'Une convention de nommage claire permet de retrouver chaque document en secondes.',
          en: 'Standardized naming conventions and strict discretion form the backbone of office reliability.',
        },
        keyBenefits: {
          ar: ['إتقان قواعد البروتوكول وحفظ المستندات'],
          fr: ['Sécuriser l’archivage administratif'],
          en: ['Implement rapid digital file retrieval systems'],
        },
      },
    ],
  },

  // 9. الطب والصحة العامة (Medicine)
  {
    id: 'med-preventive-care',
    category: 'medicine',
    authorTag: 'other',
    title: {
      ar: 'أسس الطب الوقائي والصحة العامة والتغذية السريرية',
      fr: 'Médecine Préventive, Santé Publique & Nutrition',
      en: 'Preventive Medicine, Public Health & Nutrition',
    },
    author: { ar: 'الموسوعة الطبية الميسرة', fr: 'Encyclopédie Médicale', en: 'Medical Knowledge Group' },
    era: { ar: 'الطب الحديث والوقاية', fr: 'Médecine moderne', en: 'Modern Medicine' },
    volumesLabel: { ar: 'مرجع طبي تثقيفي', fr: 'Ouvrage médical', en: 'Medical Reference' },
    summary: {
      ar: 'مفاهيم المناعة الفطرية والمكتسبة، الفحوصات الوقائية الدورية، التغذية المتوازنة، وصحة القلب والأيض.',
      fr: 'Immunité, bilans préventifs, nutrition équilibrée et santé cardiovasculaire.',
      en: 'Immunity mechanisms, routine screenings, metabolic nutrition, and cardiovascular protection.',
    },
    chapters: [
      {
        id: 'med-1-c1',
        title: { ar: 'المناعة، الوقاية المبكرة، ونمط الحياة الصحي', fr: 'Prévention et hygiène de vie', en: 'Prevention & Healthy Lifestyle' },
        excerpt: {
          ar: 'الوقاية خير من العلاج قاعدة طبية ذهبية تؤكدها الإحصاءات العالمية؛ إذ يسهم النشاط البدني المنتظم والنوم الكافي والغذاء الغني بالألياف ومضادات الأكسدة في تقليل خطر الأمراض المزمنة بنسبة كبيرة.\n\nوتشمل الرعاية الوقائية متابعة ضغط الدم ومستوى السكر والكوليسترول بشكل دوري مع الطبيب المختص.',
          fr: 'L’activité physique, le sommeil et l’alimentation réduisent fortement les risques chroniques.',
          en: 'Regular exercise, restorative sleep, and routine clinical screenings prevent most chronic illness burdens.',
        },
        keyBenefits: {
          ar: ['تطبيق القواعد العملية للوقاية الصحية اليومية'],
          fr: ['Adopter les piliers préventifs'],
          en: ['Apply evidence-based preventive habits'],
        },
      },
    ],
  },
  {
    id: 'med-anatomy-physiology',
    category: 'medicine',
    authorTag: 'other',
    title: {
      ar: 'مقدمة في علم التشريح ووظائف الأعضاء والإسعافات الأولية',
      fr: 'Anatomie, Physiologie & Premiers Secours',
      en: 'Anatomy, Physiology & First Aid Basics',
    },
    author: { ar: 'الأكاديمية الطبية للتعليم الصحي', fr: 'Académie Santé', en: 'Health Sciences Academy' },
    era: { ar: 'العلوم الطبية الأساسية', fr: 'Sciences médicales', en: 'Medical Sciences' },
    volumesLabel: { ar: 'دليل طبي مبسط', fr: 'Manuel médical', en: 'Medical Primer' },
    summary: {
      ar: 'رحلة علمية في أجهزة الجسم الحيوية (الدوري، التنفسي، العصبي، الهضمي) ومبادئ الإسعاف الأولي المنقذ للحياة.',
      fr: 'Systèmes cardiovasculaire, respiratoire, nerveux et gestes qui sauvent.',
      en: 'How circulatory, respiratory, nervous, and digestive organs collaborate plus essential first-aid actions.',
    },
    chapters: [
      {
        id: 'med-2-c1',
        title: { ar: 'تناغم أجهزة الجسم ومبادئ الإسعاف الأساسي', fr: 'Homéostasie et premiers secours', en: 'Homeostasis & Basic First Aid' },
        excerpt: {
          ar: 'يعمل جسم الإنسان وفق نظام اتزان داخلي مدهش (Homeostasis) يربط نبض القلب بتبادل الغازات في الرئتين وتنظيم الأعصاب.\n\nوتتضمن أولويات الإسعاف الأولي تقييم أمان المكان، فحص الوعي والتنفس، وطلب الطوارئ الطبية فوراً مع التعامل السليم مع الجروح والحروق.',
          fr: 'L’homéostasie maintient l’équilibre vital des organes humains.',
          en: 'Homeostasis keeps vital physiology stable; first-aid readiness protects lives during emergencies.',
        },
        keyBenefits: {
          ar: ['فهم وظائف الأعضاء الأساسية واستجابة الطوارئ'],
          fr: ['Connaître les gestes d’urgence'],
          en: ['Understand vital organ physiology cleanly'],
        },
      },
    ],
  },

  // 10. الهندسة والتقنية (Engineering)
  {
    id: 'eng-civil-architecture',
    category: 'engineering',
    authorTag: 'other',
    title: {
      ar: 'مبادئ الهندسة المدنية، العمارة المستدامة، والميكانيك',
      fr: 'Génie Civil, Architecture Durable & Mécanique',
      en: 'Civil Engineering, Sustainable Architecture & Mechanics',
    },
    author: { ar: 'مجمع العلوم الهندسية', fr: 'Pôle Ingénierie', en: 'Engineering Knowledge Hub' },
    era: { ar: 'الهندسة والتصميم', fr: 'Ingénierie moderne', en: 'Modern Engineering' },
    volumesLabel: { ar: 'مرجع هندسي', fr: 'Ouvrage d’ingénierie', en: 'Engineering Text' },
    summary: {
      ar: 'أساسيات مقاومة المواد والأحمال الإنشائية، العمارة البيئية الإسلامية والمعاصرة، ومعايير السلامة في المشاريع.',
      fr: 'Résistance des matériaux, éco-architecture et normes structurelles.',
      en: 'Structural load paths, materials strength, passive cooling architecture, and site safety.',
    },
    chapters: [
      {
        id: 'eng-1-c1',
        title: { ar: 'توزيع الأحمال والعمارة المتكيفة مع المناخ', fr: 'Charges structurelles et bioclimatisme', en: 'Structural Loads & Passive Design' },
        excerpt: {
          ar: 'يهدف التصميم الهندسي الإنشائي إلى نقل الأحمال الحية والميتة والرياح والزلازل بأمان تام إلى التربة التأسيسية.\n\nوتستلهم العمارة المستدامة اليوم التهوية الطبيعية والأفنية الإسلامية للحد من استهلاك الطاقة الحرارية.',
          fr: 'L’architecture bioclimatique réduit la dépense énergétique grâce à la ventilation naturelle.',
          en: 'Good engineering pairs safe structural margins with climate-smart energy conservation.',
        },
        keyBenefits: {
          ar: ['إدراك مبادئ التصميم الإنشائي والمستدام'],
          fr: ['Comprendre la conception durable'],
          en: ['Apply sustainable design principles'],
        },
      },
    ],
  },
  {
    id: 'eng-software-systems',
    category: 'engineering',
    authorTag: 'other',
    title: {
      ar: 'هندسة البرمجيات، الخوارزميات، وبناء النظم الذكية',
      fr: 'Génie Logiciel, Algorithmes & Systèmes Intelligents',
      en: 'Software Engineering, Algorithms & Smart Systems',
    },
    author: { ar: 'أكاديمية الهندسة الرقمية', fr: 'Académie Logicielle', en: 'Systems Engineering Press' },
    era: { ar: 'الهندسة الحاسوبية', fr: 'Informatique moderne', en: 'Software Craft' },
    volumesLabel: { ar: 'كتاب تقني متكامل', fr: 'Manuel technique', en: 'Technical Handbook' },
    summary: {
      ar: 'هيكلة الكود النظيف، قواعد البيانات، البنية المعمارية للأنظمة الموزعة، والأمن السيبراني الأساسي.',
      fr: 'Architecture logicielle, bases de données et cybersécurité fondamentale.',
      en: 'Clean architecture, data structures, relational vs document persistence, and security-by-design.',
    },
    chapters: [
      {
        id: 'eng-2-c1',
        title: { ar: 'النمطية، الخوارزميات، والأمان الهندسي', fr: 'Modularité et sécurité logicielle', en: 'Modularity & Security by Design' },
        excerpt: {
          ar: 'تقوم هندسة البرمجيات الرصينة على فصل المسؤوليات (Modular Design)، التحقق من المدخلات، واستخدام خوارزميات فعّالة زمنياً.\n\nكما يُبنى الأمان السيبراني منذ السطر الأول عبر تشفير البيانات وحماية مفاتيح الوصول واختبار الأعطال مبكراً.',
          fr: 'La qualité logicielle repose sur la modularité, les tests et la sécurité dès la conception.',
          en: 'Maintainable software integrates clean module boundaries with defense-in-depth security.',
        },
        keyBenefits: {
          ar: ['تصميم نظم برمجية قابلة للتوسع والاختبار'],
          fr: ['Concevoir des architectures robustes'],
          en: ['Architect scalable and secure software'],
        },
      },
    ],
  },

  // 11. العلوم الطبيعية والرياضيات (Sciences)
  {
    id: 'sci-physics-cosmos',
    category: 'sciences',
    authorTag: 'other',
    title: {
      ar: 'الفيزياء الحديثة، الفلك الكوني، وقوانين الطاقة',
      fr: 'Physique Moderne, Astronomie & Énergie',
      en: 'Modern Physics, Cosmology & Energy Laws',
    },
    author: { ar: 'موسوعة العلوم الطبيعية', fr: 'Sciences Naturelles', en: 'Natural Sciences Series' },
    era: { ar: 'العلوم البحتة والتجريبية', fr: 'Sciences exactes', en: 'Exact Sciences' },
    volumesLabel: { ar: 'مرجع علمي', fr: 'Ouvrage scientifique', en: 'Science Reference' },
    summary: {
      ar: 'من قوانين نيوتن والديناميكا الحرارية إلى الكهرومغناطيسية، النسبية، وميكانيكا الكم وبنية المجرات.',
      fr: 'Mécanique, thermodynamique, électromagnétisme et astrophysique.',
      en: 'Classical mechanics, thermodynamics, electromagnetism, relativity, and observational cosmology.',
    },
    chapters: [
      {
        id: 'sci-1-c1',
        title: { ar: 'قوانين حفظ الطاقة وتوسع الكون', fr: 'Conservation de l’énergie et cosmos', en: 'Energy Conservation & Cosmic Order' },
        excerpt: {
          ar: 'تنص قوانين الديناميكا الحرارية على أن الطاقة لا تفنى ولا تستحدث من عدم، وإنما تتحول من صورة إلى أخرى بدقة كونية محكمة.\n\nومن حركة الإلكترون في الذرة إلى مدار المجرات، تتجلى دقة السنن الكونية المنضبطة بلغة الرياضيات.',
          fr: 'Les lois physiques unifient la mécanique terrestre et l’ordre astronomique.',
          en: 'Universal conservation laws govern every scale from subatomic interactions to galactic orbits.',
        },
        keyBenefits: {
          ar: ['استيعاب القوانين الفيزيائية الأساسية وتطبيقاتها'],
          fr: ['Comprendre la thermodynamique'],
          en: ['Connect fundamental physics laws cleanly'],
        },
      },
    ],
  },
  {
    id: 'sci-biology-chemistry',
    category: 'sciences',
    authorTag: 'other',
    title: {
      ar: 'الكيمياء الحيوية، الوراثة الجزيئية، وبيئة الأرض',
      fr: 'Biochimie, Génétique & Écologie',
      en: 'Biochemistry, Molecular Genetics & Ecology',
    },
    author: { ar: 'معهد العلوم الحيوية', fr: 'Institut Biologique', en: 'Life Sciences Institute' },
    era: { ar: 'علوم الحياة والطبيعة', fr: 'Sciences de la vie', en: 'Life Sciences' },
    volumesLabel: { ar: 'مرجع علمي', fr: 'Manuel scientifique', en: 'Science Textbook' },
    summary: {
      ar: 'تركيب الخلية الحية، الحمض النووي DNA، التمثيل الضوئي، والتوازن البيئي وحماية الموارد المائية.',
      fr: 'Structure cellulaire, ADN, photosynthèse et équilibre écologique.',
      en: 'Cellular machinery, DNA replication, photosynthesis, and sustainable planetary ecosystems.',
    },
    chapters: [
      {
        id: 'sci-2-c1',
        title: { ar: 'الخلية والشفرة الوراثية والتنوع الحيوي', fr: 'Cellule et code génétique', en: 'Cells, DNA & Biodiversity' },
        excerpt: {
          ar: 'تضم كل خلية حية منظومة مذهلة من التفاعلات الأنزيمية وسلاسل الحمض النووي التي تحمل التعليمات الوراثية بدقة متناهية.\n\nويحفظ التوازن البيئي استمرار سلاسل الغذاء ونقاء الهواء والمياه عبر تدوير العناصر الحيوية.',
          fr: 'La biologie moléculaire révèle la complexité remarquable du vivant.',
          en: 'Molecular biology illuminates the intricate information architecture within every living cell.',
        },
        keyBenefits: {
          ar: ['فهم آليات الحياة الخلوية والتوازن البيئي'],
          fr: ['Maîtriser la biologie cellulaire'],
          en: ['Understand genetics and ecological balance'],
        },
      },
    ],
  },

  // 12. القانون والأنظمة (Law)
  {
    id: 'law-intro-civil',
    category: 'law',
    authorTag: 'other',
    title: {
      ar: 'المدخل لدراسة القانون والأنظمة الإدارية والدستورية',
      fr: 'Introduction au Droit & Institutions Publiques',
      en: 'Introduction to Law & Administrative Systems',
    },
    author: { ar: 'مكتبة الدراسات القانونية', fr: 'Collection Juridique', en: 'Legal Studies Press' },
    era: { ar: 'العلوم القانونية', fr: 'Sciences juridiques', en: 'Jurisprudence & Law' },
    volumesLabel: { ar: 'مرجع جامعي', fr: 'Manuel universitaire', en: 'Law Textbook' },
    summary: {
      ar: 'مصادر القاعدة القانونية، التشريع والعرف، التدرج الدستوري، الحقوق المدنية والواجبات، وأركان القرار الإداري.',
      fr: 'Sources du droit, hiérarchie des normes et droit administratif.',
      en: 'Sources of law, hierarchy of norms, constitutional principles, and administrative obligations.',
    },
    chapters: [
      {
        id: 'law-1-c1',
        title: { ar: 'خصائص القاعدة القانونية وتدرج التشريعات', fr: 'Hiérarchie des normes juridiques', en: 'Hierarchy of Legal Norms' },
        excerpt: {
          ar: 'تتميز القاعدة القانونية بكونها قاعدة سلوك اجتماعية عامة ومجردة ومقترنة بجزاء تفرضه السلطة المختصة لحفظ العدالة والنظام العام.\n\nويخضع النظام القانوني لتدرج هرمي يعلو فيه الدستور، يليه القانون التشريعي، ثم اللوائح والمراسيم التنفيذية.',
          fr: 'La hiérarchie des normes assure la cohérence de l’État de droit.',
          en: 'Legal certainty depends on general rules arranged within a clear constitutional hierarchy.',
        },
        keyBenefits: {
          ar: ['التمييز بين القانون العام والقانون الخاص'],
          fr: ['Distinguer droit public et privé'],
          en: ['Understand statutory interpretation basics'],
        },
      },
    ],
  },
  {
    id: 'law-commercial-contracts',
    category: 'law',
    authorTag: 'other',
    title: {
      ar: 'القانون التجاري، صياغة العقود، وحماية الملكية الفكرية',
      fr: 'Droit Commercial, Contrats & Propriété Intellectuelle',
      en: 'Commercial Law, Contracts & Intellectual Property',
    },
    author: { ar: 'معهد القضاء والأعمال', fr: 'Institut Droit des Affaires', en: 'Business Law Institute' },
    era: { ar: 'قانون الأعمال', fr: 'Droit des affaires', en: 'Commercial Law' },
    volumesLabel: { ar: 'دليل قانوني', fr: 'Guide juridique', en: 'Legal Guide' },
    summary: {
      ar: 'أركان العقد الصحيح (التراضي - المحل - السبب)، أنواع الشركات التجارية، حقوق المؤلف والعلامات التجارية.',
      fr: 'Formation des contrats, sociétés commerciales et propriété intellectuelle.',
      en: 'Contract validity pillars, corporate governance forms, and protecting copyright & trademarks.',
    },
    chapters: [
      {
        id: 'law-2-c1',
        title: { ar: 'أركان العقد ومبادئ حفظ الحقوق التجارية', fr: 'Validité du contrat commercial', en: 'Contract Validity & IP Protection' },
        excerpt: {
          ar: 'يقوم العقد الصحيح على التراضي السليم الخالي من عيوب الإرادة، وتعيين المحل تعييناً نافياً للجهالة، ومشروعية السبب.\n\nتقلل الصياغة العقدية المحكمة التي توضح الالتزامات ومهل التسليم وشروط التحكيم من المنازعات التجارية.',
          fr: 'Des clauses claires préviennent les litiges commerciaux.',
          en: 'Unambiguous contract clauses and registered IP rights protect business ventures cleanly.',
        },
        keyBenefits: {
          ar: ['تجنب الثغرات القانونية عند توثيق الاتفاقات'],
          fr: ['Sécuriser ses accords professionnels'],
          en: ['Draft clear and enforceable contract terms'],
        },
      },
    ],
  },

  // 13. إضافات موسوعية جديدة في الفكر والعلوم والإدارة والتزكية
  {
    id: 'tazkiyah-ihya-muqaddimah',
    category: 'tazkiyah',
    authorTag: 'other',
    title: {
      ar: 'مختصر منهاج القاصدين وتهذيب النفوس',
      fr: 'Abrégé du Chemin des Aspirants (Minhaj al-Qasidin)',
      en: 'Abridged Minhaj al-Qasidin: Purification of the Heart',
    },
    author: { ar: 'الإمام ابن قدامة المقدسي', fr: 'Imam Ibn Qudama', en: 'Imam Ibn Qudamah al-Maqdisi' },
    era: { ar: 'التراث الإسلامي · التزكية', fr: 'Patrimoine · Spiritualité', en: 'Classic Islamic Spirituality' },
    volumesLabel: { ar: 'مجلد شامل', fr: 'Ouvrage complet', en: 'Complete Volume' },
    summary: {
      ar: 'أسرار العبادات، آفات اللسان والغضب والحسد، علاج أمراض القلوب، ومقامات الصبر والشكر والتوكل والمحبة.',
      fr: 'Secrets des adorations, maîtrise de la colère et stations du cœur sincère.',
      en: 'Inner dimensions of worship, healing diseases of the heart, gratitude, patience, and reliance on Allah.',
    },
    chapters: [
      {
        id: 'taz-mq-1',
        title: { ar: 'مراقبة القلب ومداواة الكبر والحسد', fr: 'Soigner le cœur de l’orgueil', en: 'Vigilance of the Heart & Humility' },
        excerpt: {
          ar: 'اعلم أن القلب ملك الأعضاء، فإذا صلح صلحت الجوارح كلها. وأول طريق الصفاء التواضع لله وترك الحسد وسلامة الصدر لإخوانك المسلمين.',
          fr: 'Le cœur est le roi des membres ; sa rectitude illumine toute l’existence.',
          en: 'Just as the heart governs the body, sincerity and humility purify every outer action.',
        },
        keyBenefits: {
          ar: ['صفاء الباطن وسلامة الصدر', 'ضبط اللسان عند الغضب'],
          fr: ['Pureté intérieure', 'Maîtrise de la parole'],
          en: ['Inner tranquility', 'Mindful speech'],
        },
      },
    ],
  },
  {
    id: 'seerah-raheeq-makhtum',
    category: 'seerah',
    authorTag: 'history_scholars',
    title: {
      ar: 'الرحيق المختوم في السيرة النبوية الشريفة',
      fr: 'Le Nectar Cacheté (Ar-Rahiq al-Makhtum)',
      en: 'The Sealed Nectar (Prophetic Biography)',
    },
    author: { ar: 'صفي الرحمن المباركفوري', fr: 'Safi-ur-Rahman al-Mubarakpuri', en: 'Safiur Rahman Mubarakpuri' },
    era: { ar: 'السيرة النبوية', fr: 'Biographie Prophétique', en: 'Seerah Classics' },
    volumesLabel: { ar: 'مجلد فائز بالجائزة العالمية', fr: 'Édition complète', en: 'Award-Winning Edition' },
    summary: {
      ar: 'سرد موثق ومحقق لمراحل السيرة النبوية من البعثة والهجرة وتأسيس دولة المدينة إلى الفتح وحجة الوداع.',
      fr: 'Récit authentique de la vie du Prophète ﷺ, de La Mecque à Médine.',
      en: 'Authoritative, chronological chronicle of the Prophetic mission from Makkah through Madinah.',
    },
    chapters: [
      {
        id: 'sr-rm-1',
        title: { ar: 'بناء مجتمع المدينة ووثيقة المؤاخاة', fr: 'Fraternisation à Médine', en: 'Brotherhood & Constitution of Madinah' },
        excerpt: {
          ar: 'كان أول عمل أسّسه رسول الله ﷺ في المدينة بناء المسجد، ثم المؤاخاة بين المهاجرين والأنصار، ثم وضع وثيقة التعايش والعدل.',
          fr: 'La mosquée, la fraternisation et la justice constituèrent les piliers de Médine.',
          en: 'Building the mosque, uniting Muhajirin and Ansar, and establishing civic justice laid the city’s foundations.',
        },
        keyBenefits: {
          ar: ['الاستفادة من التخطيط النبوي في بناء المجتمع'],
          fr: ['Sagesse du modèle médinois'],
          en: ['Strategic community building lessons'],
        },
      },
    ],
  },
  {
    id: 'hist-ibn-khaldun-muqaddimah',
    category: 'history',
    authorTag: 'history_scholars',
    title: {
      ar: 'مقدمة ابن خلدون في التاريخ والاجتماع والعمران',
      fr: 'Al-Muqaddima d’Ibn Khaldoun (Sociologie & Histoire)',
      en: 'The Muqaddimah: Philosophy of History & Civilization',
    },
    author: { ar: 'عبد الرحمن ابن خلدون', fr: 'Ibn Khaldoun', en: 'Ibn Khaldun' },
    era: { ar: 'علم الاجتماع والتاريخ', fr: 'Sociologie & Histoire', en: 'Social Philosophy' },
    volumesLabel: { ar: 'موسوعة فكرية', fr: 'Traité fondateur', en: 'Foundational Treatise' },
    summary: {
      ar: 'أشهر كتاب أسّس لعلم الاجتماع البشري وعلم العمران وقوانين نشوء الدول ونهضتها واقتصاد العمل والقيمة.',
      fr: 'Œuvre fondatrice de la sociologie, de l’économie politique et de l’histoire.',
      en: 'The pioneering work founding sociology, statecraft cycles, labor economics, and historical criticism.',
    },
    chapters: [
      {
        id: 'hk-1',
        title: { ar: 'الظلم مؤذن بخراب العمران', fr: 'L’injustice ruine la civilisation', en: 'Justice as the Pillar of Prosperity' },
        excerpt: {
          ar: 'يرى ابن خلدون أن العمل هو أساس كل كسب وقيمة، وأن التعدي على أموال الناس وحقوقهم يضعف الآمال في العمران والإنتاج فيتراجع الاقتصاد وتضعف الدول.',
          fr: 'Le travail fonde la valeur ; la justice préserve la prospérité des nations.',
          en: 'Productive labor creates wealth, while tyranny destroys incentive and leads to civilizational decline.',
        },
        keyBenefits: {
          ar: ['فهم سنن قيام الحضارات والاقتصاد'],
          fr: ['Comprendre les cycles sociaux'],
          en: ['Grasp macro-historical and economic cycles'],
        },
      },
    ],
  },
  {
    id: 'psy-resilience-emotion',
    category: 'psychology',
    authorTag: 'other',
    title: {
      ar: 'الذكاء العاطفي، المرونة النفسية، وتجاوز الضغوط',
      fr: 'Intelligence Émotionnelle & Résilience Psychologique',
      en: 'Emotional Intelligence, Resilience & Stress Mastery',
    },
    author: { ar: 'الجمعية المعاصرة لعلم النفس', fr: 'Collection Psychologie', en: 'Applied Psychology Guild' },
    era: { ar: 'علم النفس الحديث', fr: 'Psychologie appliquée', en: 'Applied Psychology' },
    volumesLabel: { ar: 'دليل تطبيقي', fr: 'Guide pratique', en: 'Practical Guide' },
    summary: {
      ar: 'إدارة الانفعالات، تحويل الضغوط إلى طاقة إيجابية، التعاطف الفعّال، وعادات الصلابة النفسية في العمل والأسرة.',
      fr: 'Gestion des émotions, empathie active et techniques de résilience au quotidien.',
      en: 'Regulating emotions, cognitive reframing, empathy in relationships, and sustainable mental resilience.',
    },
    chapters: [
      {
        id: 'psy-res-1',
        title: { ar: 'إعادة التقييم المعرفي وتهدئة الاستجابة العصبية', fr: 'Recadrage cognitif', en: 'Cognitive Reframing & Calm' },
        excerpt: {
          ar: 'الفارق بين الانهيار والاتزان لا يصنعه غياب الأزمات، بل طريقة تفسير العقل للحدث وإعطاء النفس مهلة للتنفس قبل الاستجابة.',
          fr: 'La pause consciente transforme une réaction impulsive en décision lucide.',
          en: 'Creating a deliberate pause between trigger and response restores rational clarity.',
        },
        keyBenefits: {
          ar: ['تقليل القلق اليومي', 'تحسين مهارات التواصل الأسري'],
          fr: ['Sérénité face aux crises'],
          en: ['Emotional self-regulation'],
        },
      },
    ],
  },
  {
    id: 'edu-psy-montessori-skills',
    category: 'educational_psychology',
    authorTag: 'other',
    title: {
      ar: 'سيكولوجية الذاكرة الفائقة واستراتيجيات التعلم النشط',
      fr: 'Psychologie de la Mémoire & Apprentissage Actif',
      en: 'Cognitive Memory Mastery & Active Learning',
    },
    author: { ar: 'أكاديمية علم النفس التربوي', fr: 'Académie Pédagogique', en: 'Educational Psychology Academy' },
    era: { ar: 'علم النفس التربوي', fr: 'Sciences de l’éducation', en: 'Pedagogy' },
    volumesLabel: { ar: 'مرجع تربوي', fr: 'Manuel pédagogique', en: 'Education Manual' },
    summary: {
      ar: 'التكرار المتباعد، الاسترجاع النشط، خرائط المفاهيم، ومراعاة الفروق الفردية بين المتعلمين البصريين والسمعيين.',
      fr: 'Répétition espacée, rappel actif et cartes mentales pour un apprentissage durable.',
      en: 'Spaced repetition, active recall, concept mapping, and tailored instruction across learning styles.',
    },
    chapters: [
      {
        id: 'edup-1',
        title: { ar: 'الاسترجاع النشط وبناء الذاكرة طويلة المدى', fr: 'Rappel actif et mémoire', en: 'Active Recall & Long-Term Retention' },
        excerpt: {
          ar: 'القراءة السلبية تمنح وهماً بالحفظ، بينما اختبار النفس واستدعاء المعلومة دون النظر للنص يضاعف الروابط العصبية ويُرسّخ الفهم.',
          fr: 'Se tester activement consolide durablement les connaissances.',
          en: 'Self-testing strengthens neural recall pathways far more effectively than passive rereading.',
        },
        keyBenefits: {
          ar: ['رفع تحصيل الطلاب والحفاظ في القرآن والعلوم'],
          fr: ['Mémorisation plus rapide'],
          en: ['Double study retention rates'],
        },
      },
    ],
  },
  {
    id: 'econ-islamic-finance',
    category: 'economics',
    authorTag: 'other',
    title: {
      ar: 'أسس الاقتصاد الإسلامي، المرابحة، وإدارة الثروات',
      fr: 'Économie Islamique, Finance Éthique & Patrimoine',
      en: 'Islamic Economics, Ethical Finance & Wealth Stewardship',
    },
    author: { ar: 'مجمع الدراسات الاقتصادية', fr: 'Cercle Économie Éthique', en: 'Ethical Finance Institute' },
    era: { ar: 'الاقتصاد والمالية', fr: 'Économie & Finance', en: 'Finance' },
    volumesLabel: { ar: 'كتاب تخصصي', fr: 'Ouvrage spécialisé', en: 'Specialist Volume' },
    summary: {
      ar: 'مقاصد المال، المرابحة والمضاربة والمشاركة، منع الاحتكار والربا، ودور الوقف والزكاة في التنمية المستدامة.',
      fr: 'Mourabaha, Moudaraba, économie réelle et impact social du Waqf et de la Zakat.',
      en: 'Real-asset backed trade, profit-loss sharing partnerships, Waqf endowments, and Zakat macro-equity.',
    },
    chapters: [
      {
        id: 'ec-isl-1',
        title: { ar: 'ربط التمويل بالاقتصاد الحقيقي وتقاسم المخاطر', fr: 'Finance adossée au réel', en: 'Asset-Backed Fair Partnerships' },
        excerpt: {
          ar: 'يقوم النموذج الاقتصادي العادل على ربط الربح بالجهد والمخاطرة الفعلية والإنتاج الحقيقي لا بتوليد الديون المركبة.',
          fr: 'La finance éthique relie le financement à l’économie productive réelle.',
          en: 'Sustainable markets anchor capital strictly to tangible production and equitable risk-sharing.',
        },
        keyBenefits: {
          ar: ['فهم صيغ الاستثمار الحلال وتخطيط الادخار'],
          fr: ['Comprendre la finance participative'],
          en: ['Build ethical wealth habits'],
        },
      },
    ],
  },
  {
    id: 'mkt-brand-storytelling',
    category: 'marketing',
    authorTag: 'other',
    title: {
      ar: 'صناعة العلامة التجارية، سيكولوجية المستهلك، والتسويق الرقمي',
      fr: 'Branding Stratégique & Psychologie du Consommateur',
      en: 'Strategic Brand Building, Consumer Psychology & Growth',
    },
    author: { ar: 'مرصد التسويق الحديث', fr: 'Observatoire Marketing', en: 'Modern Marketing Lab' },
    era: { ar: 'التسويق والإعلام', fr: 'Marketing digital', en: 'Brand Strategy' },
    volumesLabel: { ar: 'دليل عملي', fr: 'Manuel marketing', en: 'Growth Guide' },
    summary: {
      ar: 'بناء الثقة قبل البيع، صياغة القصة التسويقية، دراسة رحلة العميل، وتحليل معدلات التحويل والمحتوى القيّم.',
      fr: 'Narration de marque, parcours client et fidélisation durable par la valeur.',
      en: 'Building authentic brand trust, mapping customer journeys, and designing value-driven campaigns.',
    },
    chapters: [
      {
        id: 'mkt-bs-1',
        title: { ar: 'معادلة القيمة والثقة في الأسواق الحديثة', fr: 'Valeur perçue et confiance', en: 'Value Equation & Customer Trust' },
        excerpt: {
          ar: 'المستهلك الواعي لا يشتري المواصفات وحدها، بل يشتري الأمان والجودة والنتيجة التي تغيّر حياته نحو الأفضل.',
          fr: 'La transparence et la preuve sociale sont les premiers moteurs de recommandation.',
          en: 'Clear proof of outcome and honest communication outlast every short-term ad trick.',
        },
        keyBenefits: {
          ar: ['تصميم عروض مقنعة وصادقة للمشاريع'],
          fr: ['Fidéliser ses clients'],
          en: ['Craft resonant brand messaging'],
        },
      },
    ],
  },
  {
    id: 'mgmt-agile-leadership',
    category: 'management',
    authorTag: 'other',
    title: {
      ar: 'الإدارة الرشيقة (Agile)، القيادة بالنتائج، وبناء الفرق',
      fr: 'Management Agile, Leadership & Performance d’Équipe',
      en: 'Agile Leadership, OKRs & High-Trust Teams',
    },
    author: { ar: 'معهد القيادة الإدارية', fr: 'Institut Management', en: 'Executive Leadership Press' },
    era: { ar: 'القيادة وإدارة المشاريع', fr: 'Management moderne', en: 'Management' },
    volumesLabel: { ar: 'مرجع تنفيذي', fr: 'Guide exécutif', en: 'Executive Handbook' },
    summary: {
      ar: 'أهداف OKRs، إدارة المشاريع المرنة، تفويض الصلاحيات بوضوح، وعقد اجتماعات مثمرة ومختصرة.',
      fr: 'Méthodes OKR, délégation efficace et pilotage collaboratif de projets.',
      en: 'Clear OKR alignment, iterative sprint execution, structured delegation, and outcome-focused culture.',
    },
    chapters: [
      {
        id: 'mgt-ag-1',
        title: { ar: 'القيادة بالمثال وتمكين الفريق من المبادرة', fr: 'Responsabilisation d’équipe', en: 'Empowerment & Clear Ownership' },
        excerpt: {
          ar: 'المدير الفعّال يوضح الوجهة والمعايير ثم يزيل العقبات أمام فريقه بدلاً من التدخل في كل تفصيلة صغيرة.',
          fr: 'Un leader clarifie la vision puis lève les blocages pour ses équipes.',
          en: 'Great managers define the outcome clearly and clear obstacles instead of micromanaging.',
        },
        keyBenefits: {
          ar: ['مضاعفة إنتاجية الفريق وتقليل الهدر'],
          fr: ['Améliorer la coordination'],
          en: ['Lead projects smoothly'],
        },
      },
    ],
  },
  {
    id: 'hr-talent-culture',
    category: 'hr',
    authorTag: 'other',
    title: {
      ar: 'إدارة المواهب، استقطاب الكفاءات، وثقافة بيئة العمل الصحية',
      fr: 'Gestion des Talents, Recrutement & Culture d’Entreprise',
      en: 'Talent Acquisition, Retention & Healthy Workplace Culture',
    },
    author: { ar: 'مركز دراسات الموارد البشرية', fr: 'Centre RH Stratégique', en: 'Strategic HR Center' },
    era: { ar: 'الموارد البشرية', fr: 'Ressources Humaines', en: 'Human Resources' },
    volumesLabel: { ar: 'دليل الموارد البشرية', fr: 'Manuel RH', en: 'HR Playbook' },
    summary: {
      ar: 'تصميم المقابلات السلوكية، التهيئة الناجحة للموظف الجديد، نظام الحوافز العادل، ومنع الاحتراق الوظيفي.',
      fr: 'Entretiens structurés, intégration réussie et prévention du burn-out.',
      en: 'Structured behavioral interviews, structured onboarding, fair appraisal systems, and well-being.',
    },
    chapters: [
      {
        id: 'hr-tc-1',
        title: { ar: 'المواءمة بين المهارة والقيم في التوظيف', fr: 'Recrutement par compétences et valeurs', en: 'Competency & Values Alignment' },
        excerpt: {
          ar: 'تبدأ بيئة العمل السعيدة من وضع الشخص المناسب في الدور الملائم لقدراته مع مسار واضح للتدريب والتقدير.',
          fr: 'La reconnaissance et le développement continu retiennent les meilleurs talents.',
          en: 'Hiring for character alongside skill creates enduring team cohesion.',
        },
        keyBenefits: {
          ar: ['تحسين جودة التوظيف والرضا الوظيفي'],
          fr: ['Réduire le turnover'],
          en: ['Build fair appraisal rubrics'],
        },
      },
    ],
  },
  {
    id: 'sec-executive-excellence',
    category: 'secretarial',
    authorTag: 'other',
    title: {
      ar: 'السكرتارية التنفيذية الذكية، الأرشفة الرقمية، وإدارة المكاتب',
      fr: 'Secrétariat Exécutif, Archivage Numérique & Protocole',
      en: 'Executive Secretarial Mastery, Digital Filing & Office Workflow',
    },
    author: { ar: 'الأكاديمية الإدارية', fr: 'Académie Bureautique', en: 'Administrative Academy' },
    era: { ar: 'الإدارة المكتبية', fr: 'Secrétariat de direction', en: 'Office Operations' },
    volumesLabel: { ar: 'دليل تطبيقي', fr: 'Guide pratique', en: 'Field Guide' },
    summary: {
      ar: 'صياغة المراسلات الرسمية والمحاضر، الأرشفة السحابية المؤمنة، ترتيب أولويات المدير، وبروتوكول الضيافة.',
      fr: 'Rédaction de comptes-rendus, gestion d’agenda et archivage structuré.',
      en: 'Formal correspondence drafting, minute-taking, cloud indexing, calendar triaging, and etiquette.',
    },
    chapters: [
      {
        id: 'sec-ex-1',
        title: { ar: 'كتابة محاضر الاجتماعات وتحويل القرارات إلى مهام', fr: 'Comptes-rendus orientés action', en: 'Action-Driven Meeting Minutes' },
        excerpt: {
          ar: 'المحضر الناجح ليس سرداً حرفياً للنقاش، بل وثيقة مركزة تحدد القرارات والمسؤولين عنها ومواعيد التنفيذ النهائية.',
          fr: 'Un compte-rendu efficace attribue chaque action à un responsable et une échéance.',
          en: 'Concise minutes capture decisions, owners, and firm deadlines rather than raw transcripts.',
        },
        keyBenefits: {
          ar: ['تنظيم المكتب الإداري بدقة واحترافية'],
          fr: ['Gagner en rapidité administrative'],
          en: ['Streamline executive office tasks'],
        },
      },
    ],
  },
  {
    id: 'med-nutrition-preventive',
    category: 'medicine',
    authorTag: 'other',
    title: {
      ar: 'الطب الوقائي، التغذية العلاجية، وصحة المناعة والقلب',
      fr: 'Médecine Préventive, Nutrition & Immunité',
      en: 'Preventive Medicine, Clinical Nutrition & Heart Health',
    },
    author: { ar: 'الموسوعة الطبية الميسرة', fr: 'Encyclopédie Santé', en: 'Medical Reference Press' },
    era: { ar: 'الطب والعلوم الصحية', fr: 'Santé & Médecine', en: 'Preventive Medicine' },
    volumesLabel: { ar: 'مرجع صحي', fr: 'Guide médical', en: 'Health Reference' },
    summary: {
      ar: 'توازن الميكروبيوم، الوقاية من السكري والضغط، أهمية النوم العميق والرياضة، والإسعافات الأولية السليمة.',
      fr: 'Alimentation équilibrée, santé cardiovasculaire, sommeil réparateur et secourisme.',
      en: 'Metabolic prevention, gut microbiome support, cardiovascular fitness, restorative sleep, and first aid.',
    },
    chapters: [
      {
        id: 'med-np-1',
        title: { ar: 'الوقاية الغذائية وضبط الالتهابات المزمنة', fr: 'Nutrition anti-inflammatoire', en: 'Metabolic & Nutrition Foundations' },
        excerpt: {
          ar: 'تعتمد الوقاية الصحية الحديثة على تقليل السكريات المكررة والإكثار من الألياف وزيت الزيتون والحركة المنتظمة يومياً.',
          fr: 'Une assiette naturelle et l’activité quotidienne protègent le système vasculaire.',
          en: 'Whole foods, fiber, olive oil, and daily movement protect long-term cardiovascular vitality.',
        },
        keyBenefits: {
          ar: ['تعزيز المناعة والوقاية من أمراض العصر'],
          fr: ['Préserver son énergie vitale'],
          en: ['Apply everyday preventive habits'],
        },
      },
    ],
  },
  {
    id: 'eng-ai-software-systems',
    category: 'engineering',
    authorTag: 'other',
    title: {
      ar: 'هندسة البرمجيات الحديثة، الشبكات، والطاقة المتجددة',
      fr: 'Génie Logiciel, Réseaux & Énergies Renouvelables',
      en: 'Modern Software Architecture, Networks & Clean Energy',
    },
    author: { ar: 'نادي الهندسة والتقنية', fr: 'Pôle Ingénierie & Tech', en: 'Engineering & Tech Press' },
    era: { ar: 'الهندسة والتكنولوجيا', fr: 'Ingénierie moderne', en: 'Systems Engineering' },
    volumesLabel: { ar: 'مرجع هندسي', fr: 'Manuel d’ingénieur', en: 'Engineering Manual' },
    summary: {
      ar: 'مبادئ تصميم النظم الموزعة، الأمن السيبراني التطبيقي، منظومات الألواح الشمسية، وجودة الكود وقابليته للتوسع.',
      fr: 'Architecture logicielle, cybersécurité, systèmes solaires et fiabilité des réseaux.',
      en: 'Distributed system reliability, security fundamentals, solar microgrids, and clean maintainable architecture.',
    },
    chapters: [
      {
        id: 'eng-ai-1',
        title: { ar: 'تصميم الأنظمة الموثوقة والمستدامة طاقوياً', fr: 'Fiabilité et énergie propre', en: 'Resilient Systems & Solar Engineering' },
        excerpt: {
          ar: 'الهندسة المتقنة توازن دائماً بين الأداء والأمان وقابلية الصيانة واستدامة الموارد الكهربائية والبيئية.',
          fr: 'L’ingénieur concilie performance, sécurité informatique et sobriété énergétique.',
          en: 'Sound engineering balances throughput, resilience, security, and energy sustainability.',
        },
        keyBenefits: {
          ar: ['استيعاب هندسة النظم الحديثة والطاقة الشمسية'],
          fr: ['Concevoir des systèmes fiables'],
          en: ['Apply clean architectural principles'],
        },
      },
    ],
  },
  {
    id: 'soc-family-urban-cohesion',
    category: 'sociology',
    authorTag: 'other',
    title: {
      ar: 'علم الاجتماع الأسري، التماسك المجتمعي، والتحولات الرقمية',
      fr: 'Sociologie de la Famille, Lien Social & Ère Numérique',
      en: 'Family Sociology, Social Cohesion & the Digital Public Square',
    },
    author: { ar: 'معهد البحوث الاجتماعية', fr: 'Institut Sciences Sociales', en: 'Social Research Center' },
    era: { ar: 'السيوسيولوجيات وعلم الاجتماع', fr: 'Sociologie contemporaine', en: 'Sociology' },
    volumesLabel: { ar: 'دراسة معمقة', fr: 'Étude sociologique', en: 'Sociology Volume' },
    summary: {
      ar: 'تأثير الشبكات الاجتماعية على الأسرة، بناء الثقة في الأحياء، المبادرات التطوعية، وتربية الجيل على الوعي الاجتماعي.',
      fr: 'Impact du numérique sur le lien familial, bénévolat et cohésion de quartier.',
      en: 'Digital transformation of family communication, civic trust, volunteering, and neighborhood solidarity.',
    },
    chapters: [
      {
        id: 'soc-fm-1',
        title: { ar: 'إعادة إحياء القيم الاجتماعية في زمن الشاشات', fr: 'Préserver le lien réel', en: 'Real Community in a Screen Era' },
        excerpt: {
          ar: 'رغم تسارع التواصل الرقمي يبقى الحوار الأسري المباشر والتطوع المحلي الركيزة الأساسية لتقوية المناعة النفسية والاجتماعية.',
          fr: 'Les rencontres familiales et associatives renforcent le tissu social.',
          en: 'Face-to-face family meals and neighborhood service remain irreplaceable social anchors.',
        },
        keyBenefits: {
          ar: ['تحليل أثر التكنولوجيا وبناء أسرة متماسكة'],
          fr: ['Renforcer la cohésion familiale'],
          en: ['Nurture healthy social bonds'],
        },
      },
    ],
  },
  {
    id: 'sci-earth-astronomy-atlas',
    category: 'sciences',
    authorTag: 'other',
    title: {
      ar: 'أطلس علوم الأرض، الأرصاد الجوية، والمجموعات النجمية',
      fr: 'Atlas des Sciences de la Terre, Météo & Constellations',
      en: 'Atlas of Earth Sciences, Meteorology & Constellations',
    },
    author: { ar: 'المجمع العلمي الكوني', fr: 'Institut Géo-Astronomie', en: 'Earth & Sky Institute' },
    era: { ar: 'العلوم الطبيعية والفلك', fr: 'Géosciences & Astronomie', en: 'Earth & Sky Sciences' },
    volumesLabel: { ar: 'أطلس علمي', fr: 'Atlas scientifique', en: 'Science Atlas' },
    summary: {
      ar: 'دورة المياه والرياح العالمية، تشكل السحب والأمطار، الملاحة الفلكية العربية القديمة، ورصد الكواكب والأبراج.',
      fr: 'Météorologie, formations nuageuses, astrolabes et constellations célestes.',
      en: 'Atmospheric circulation, cloud physics, astrolabe navigation heritage, and deep-sky observation.',
    },
    chapters: [
      {
        id: 'sci-ea-1',
        title: { ar: 'فيزياء الغلاف الجوي والاهتداء بالنجوم', fr: 'Atmosphère et navigation stellaire', en: 'Atmosphere & Celestial Navigation' },
        excerpt: {
          ar: 'يتكامل رصد الضغط الجوي والرياح مع معرفة منازل الشمس والقمر في فهم سنن الكون ومواقيت المواسم والأسفار.',
          fr: 'Pression atmosphérique et observation céleste révèlent l’ordre de la nature.',
          en: 'Barometric physics and celestial geometry work together to explain climate patterns and timekeeping.',
        },
        keyBenefits: {
          ar: ['ربط علم الأرصاد بالفلك والتراث العربي'],
          fr: ['Lire les nuages et constellations'],
          en: ['Read weather and sky maps accurately'],
        },
      },
    ],
  },
  {
    id: 'hadith-riyad-salihin-selection',
    category: 'hadith',
    authorTag: 'kutub_sittah',
    title: {
      ar: 'رياض الصالحين — مختارات في الأخلاق والآداب',
      fr: 'Les Jardins des Vertueux (Riyad as-Salihin)',
      en: 'Gardens of the Righteous (Riyad as-Salihin)',
    },
    author: { ar: 'الإمام النووي', fr: 'Imam An-Nawawi', en: 'Imam Al-Nawawi' },
    era: { ar: 'كتب الحديث والآداب', fr: 'Hadith & Éthique', en: 'Hadith & Morals' },
    volumesLabel: { ar: 'مجلد مبارك', fr: 'Recueil complet', en: 'Classic Compendium' },
    summary: {
      ar: 'أبواب الإخلاص والتوبة والصدق وبر الوالدين وصلة الرحم وأخلاق المؤمن في المعاملات والعبادات اليومية.',
      fr: 'Chapitres sur la sincérité, la bienfaisance envers les parents et l’éthique quotidienne.',
      en: 'Essential prophetic traditions covering sincerity, kindness to parents, patience, honesty, and character.',
    },
    chapters: [
      {
        id: 'had-rs-1',
        title: { ar: 'باب الإخلاص وإحضار النية في كل عمل', fr: 'La sincérité de l’intention', en: 'Sincerity & Purity of Intention' },
        excerpt: {
          ar: 'عن عمر بن الخطاب رضي الله عنه قال: سمعت رسول الله ﷺ يقول: «إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى».',
          fr: '« Les actes ne valent que par les intentions » — Hadith fondateur.',
          en: '“Actions are judged only by intentions, and every person shall have what they intended.” (Bukhari & Muslim)',
        },
        keyBenefits: {
          ar: ['تحويل العادات اليومية إلى عبادات بالنية الصالحة'],
          fr: ['Purifier ses intentions'],
          en: ['Anchor every deed in sincerity'],
        },
      },
    ],
  },
  // 16+ Additional Classic Works & Specialized Books across All Disciplines
  {
    id: 'taz-madarij-qayyim',
    category: 'tazkiyah',
    authorTag: 'ibn_qayyim',
    title: {
      ar: 'مدارج السالكين بين منازل إياك نعبد وإياك نستعين (مختارات)',
      fr: 'Les Degrés des Cheminants (Madarij As-Salikin)',
      en: 'Ranks of the Divine Seekers (Madarij Al-Salikin)',
    },
    author: { ar: 'الإمام ابن قيم الجوزية', fr: 'Ibn Al-Qayyim', en: 'Imam Ibn Al-Qayyim' },
    era: { ar: 'القرن الثامن الهجري', fr: 'VIIIe siècle H', en: '8th Century AH' },
    volumesLabel: { ar: 'موسوعة التزكية', fr: 'Encyclopédie spirituelle', en: 'Spiritual Classic' },
    summary: {
      ar: 'شرح معمّق لمقامات القلب من التوبة واليقظة والمراقبة والتوكل والرضا والصبر والشكر والمحبة الصادقة.',
      fr: 'Exploration des stations spirituelles du cœur : repentir, confiance, gratitude et amour de Dieu.',
      en: 'Masterwork on spiritual psychology and heart purification anchored in Surat Al-Fatihah.',
    },
    chapters: [
      {
        id: 'madarij-1',
        title: { ar: 'منزلة اليقظة والتوبة الصادقة', fr: 'Éveil et repentir sincère', en: 'Awakening & Sincere Repentance' },
        excerpt: {
          ar: 'أول منازل السير إلى الله هي اليقظة التي تنبّه القلب من غفلة الاعتياد ليبصر قيمة الوقت والغاية من الوجود، ويعقد العزم على الإنابة والعمل الصالح المتوازن.',
          fr: 'Le cœur s’éveille à sa vocation spirituelle et renouvelle son engagement.',
          en: 'Spiritual awakening marks the moment the heart perceives the purpose of life and renews its commitment.',
        },
        keyBenefits: {
          ar: ['موازنة أعمال القلب مع العمل الظاهر', 'ترتيب أولويات الصبر والشكر في حياتك'],
          fr: ['Cultiver la sérénité intérieure'],
          en: ['Balance spiritual awareness with practical discipline'],
        },
      },
    ],
  },
  {
    id: 'hist-muqaddimah-khaldun',
    category: 'history',
    authorTag: 'history_scholars',
    title: {
      ar: 'المقدمة — قوانين العمران البشري والاجتماع والتاريخ',
      fr: 'Al-Muqaddima (Prolégomènes à l’Histoire Universelle)',
      en: 'The Muqaddimah: Science of Civilization & History',
    },
    author: { ar: 'العلامة عبد الرحمن بن خلدون', fr: 'Ibn Khaldoun', en: 'Ibn Khaldun' },
    era: { ar: 'القرن الثامن الهجري (أُلّفت بقلعة ابن سلامة بالجزائر)', fr: 'XIVe siècle', en: '14th Century' },
    volumesLabel: { ar: 'مرجع التأسيس الحضاري', fr: 'Œuvre fondatrice', en: 'Foundational Work' },
    summary: {
      ar: 'الكتاب المؤسس لعلم الاجتماع وفلسفة التاريخ، كتبه ابن خلدون في تيارت بالجزائر محللاً نشأة الدول والاقتصاد والعمران والعلوم.',
      fr: 'Analyse fondatrice de la dynamique des civilisations, de l’économie et du savoir.',
      en: 'Groundbreaking treatise on sociology, economics, education, and the rise and fall of states.',
    },
    chapters: [
      {
        id: 'khaldun-1',
        title: { ar: 'في العمران البشري والعصبية وبناء الدول', fr: 'Dynamique des sociétés', en: 'Social Cohesion & Statehood' },
        excerpt: {
          ar: 'الإنسان مدني بالطبع لا غنى له عن الاجتماع والتعاون في تحصيل القوت والعلم والأمن، وتُبنى الحضارات المزدهرة على العدل والضرائب الخفيفة واحترام العلماء والحرفيين.',
          fr: 'La coopération humaine et la justice fiscale sont les moteurs durables des civilisations.',
          en: 'Human beings naturally organize into cooperative societies where justice and fair commerce foster prosperity.',
        },
        keyBenefits: {
          ar: ['فهم سنن صعود الأمم وسقوطها', 'ربط العدل الاقتصادي باستقرار العمران'],
          fr: ['Comprendre la philosophie historique'],
          en: ['Recognize socio-economic cycles in history'],
        },
      },
    ],
  },
  {
    id: 'hist-algeria-cultural',
    category: 'history',
    authorTag: 'history_scholars',
    title: {
      ar: 'حواضر العلم في الجزائر والمغرب الإسلامي عبر العصور',
      fr: 'Foyers du Savoir en Algérie et au Maghreb Islamique',
      en: 'Centers of Learning in Algeria & Maghreb History',
    },
    author: { ar: 'مؤرخو الحضارة المغاربية', fr: 'Historiens du Maghreb', en: 'Maghrebi Historians' },
    era: { ar: 'التاريخ الوطني والمغاربي', fr: 'Histoire Maghrébine', en: 'Maghrebi Heritage' },
    volumesLabel: { ar: 'موسوعة تاريخية', fr: 'Synthèse historique', en: 'Historical Survey' },
    summary: {
      ar: 'رحلة توثيقية في مدارس بجاية الناصرية وتلمسان الزيانية وقسنطينة وتيهرت والأوراس وجمعية العلماء المسلمين الجزائريين.',
      fr: 'Voyage à travers Béjaïa, Tlemcen, Constantine et l’héritage scientifique algérien.',
      en: 'Chronicle of scholarly hubs in Béjaïa, Tlemcen, Constantine, and the 20th-century reform movement.',
    },
    chapters: [
      {
        id: 'alg-hist-1',
        title: { ar: 'بجاية وتلمسان وقسنطينة: منارات الفقه والرياضيات', fr: 'Béjaïa et Tlemcen médiévales', en: 'Medieval Béjaïa & Tlemcen' },
        excerpt: {
          ar: 'تعلّم العالم الأوروبي فيبوناتشي نظام الأرقام العربية في بجاية الناصرية، كما احتضنت تلمسان مدارس المحدثين والفلكيين أمثال الحباك وابن مرزوق والونشريسي.',
          fr: 'Béjaïa diffusa les chiffres arabes vers l’Europe méditerranéenne.',
          en: 'Scholars of Béjaïa transmitted arithmetic and algebraic methods across the Mediterranean world.',
        },
        keyBenefits: {
          ar: ['معرفة الإسهام العلمي للحواضر الجزائرية'],
          fr: ['Découvrir le rayonnement scientifique local'],
          en: ['Appreciate North African contributions to mathematics and law'],
        },
      },
    ],
  },
  {
    id: 'psy-emotional-iq',
    category: 'psychology',
    authorTag: 'other',
    title: {
      ar: 'الذكاء العاطفي والتوازن النفسي في الأسرة ومحيط العمل',
      fr: 'Intelligence Émotionnelle & Équilibre Relationnel',
      en: 'Emotional Intelligence & Relational Resilience',
    },
    author: { ar: 'معهد علم النفس التطبيقي', fr: 'Institut Psychologie Appliquée', en: 'Applied Psychology Group' },
    era: { ar: 'علم النفس الحديث', fr: 'Psychologie moderne', en: 'Modern Psychology' },
    volumesLabel: { ar: 'دليل مهاري متكامل', fr: 'Guide complet', en: 'Skill Guide' },
    summary: {
      ar: 'المهارات الخمس للذكاء العاطفي: الوعي بالذات، ضبط الانفعال، الدافعية الداخلية، التعاطف الفعّال، وإدارة العلاقات باحترافية.',
      fr: 'Maîtriser la conscience de soi, l’empathie active et la communication bienveillante.',
      en: 'Practical mastery of self-awareness, emotional regulation, empathy, and constructive communication.',
    },
    chapters: [
      {
        id: 'ei-1',
        title: { ar: 'مهارة الإصغاء العميق وقراءة الإشارات الانفعالية', fr: 'Écoute active et empathie', en: 'Active Listening & Empathy' },
        excerpt: {
          ar: 'الإصغاء ليس مجرد انتظار دورك في الحديث، بل هو استيعاب لمشاعر المتحدث ونبرة صوته واحتياجاته الأساسية قبل إصدار أي حكم.',
          fr: 'Écouter pour comprendre transforme la qualité des relations familiales et professionnelles.',
          en: 'Listening to understand rather than to reply resolves tension before conflicts escalate.',
        },
        keyBenefits: {
          ar: ['تقليل النزاعات اليومية بالوعي الانفعالي', 'اتخاذ قرارات هادئة تحت الضغط'],
          fr: ['Améliorer le dialogue'],
          en: ['De-escalate conflicts calmly'],
        },
      },
    ],
  },
  {
    id: 'edupsy-active-mastery',
    category: 'educational_psychology',
    authorTag: 'other',
    title: {
      ar: 'استراتيجيات التعلم النشط وعلاج صعوبات التعلم والتركيز',
      fr: 'Apprentissage Actif & Remédiation Pédagogique',
      en: 'Active Learning Strategies & Attention Mastery',
    },
    author: { ar: 'هيئة علم النفس التربوي', fr: 'Équipe Psychopédagogie', en: 'Educational Psychology Panel' },
    era: { ar: 'علم النفس التربوي', fr: 'Pédagogie contemporaine', en: 'Educational Psychology' },
    volumesLabel: { ar: 'دليل المعلم والطالب', fr: 'Manuel pédagogique', en: 'Educator Handbook' },
    summary: {
      ar: 'كيف توظّف الاستدعاء النشط والتكرار المتباعد والخرائط الذهنية لفهم الفروق الفردية وتنمية حب الاستطلاع.',
      fr: 'Techniques de mémorisation espacée, cartes mentales et motivation scolaire.',
      en: 'Evidence-based spaced repetition, retrieval practice, and differentiated support for learners.',
    },
    chapters: [
      {
        id: 'ep-act-1',
        title: { ar: 'التكرار المتباعد والاختبار الذاتي بدلاً من التلقين', fr: 'Répétition espacée et rappel actif', en: 'Spaced Repetition & Retrieval' },
        excerpt: {
          ar: 'تثبت تجارب الذاكرة التربوية أن استرجاع المعلومة من الذاكرة عبر أسئلة قصيرة يضاعف بقاءها بنسبة تفوق إعادة القراءة السلبية بأربع مرات.',
          fr: 'Le rappel actif consolide la mémoire à long terme bien plus que la relecture passive.',
          en: 'Testing yourself briefly at spaced intervals yields far stronger long-term retention than passive rereading.',
        },
        keyBenefits: {
          ar: ['مضاعفة سرعة الاستيعاب والمراجعة للامتحانات'],
          fr: ['Optimiser ses révisions'],
          en: ['Retain complex study material with less fatigue'],
        },
      },
    ],
  },
  {
    id: 'soc-bennabi-civilization',
    category: 'sociology',
    authorTag: 'other',
    title: {
      ar: 'الظاهرة الاجتماعية وشروط النهضة الحضارية عند مالك بن نبي',
      fr: 'Sociologie de la Renaissance chez Malek Bennabi',
      en: 'Sociology of Civilizational Renewal (Malek Bennabi)',
    },
    author: { ar: 'سلسلة الدراسات الاجتماعية والفكرية', fr: 'Études Sociologiques', en: 'Sociology Series' },
    era: { ar: 'السيوسيولوجيا الثقافية', fr: 'Sociologie contemporaine', en: 'Cultural Sociology' },
    volumesLabel: { ar: 'دراسة تحليلية', fr: 'Essai sociologique', en: 'Analytical Study' },
    summary: {
      ar: 'قراءة معمّقة لمعادلة الحضارة (الإنسان + التراب + الوقت) وأهمية شبكة العلاقات الاجتماعية وعالم الأفكار.',
      fr: 'Comprendre l’équation : Homme + Sol + Temps et la force des idées structurantes.',
      en: 'Analysis of human capital, time ethics, social networks, and cultural ideas in societal development.',
    },
    chapters: [
      {
        id: 'soc-mbn-1',
        title: { ar: 'معادلة الحضارة: الإنسان قبل التكديس المادي', fr: 'L’Homme au cœur du progrès', en: 'Human Primacy over Mere Accumulation' },
        excerpt: {
          ar: 'الحضارة لا تُشترى باستيراد المنتجات، بل تُصنع حين تتوافر إرادة الإنسان المتعلم المنظم واحترامه للوقت وشبكة الثقة الاجتماعية.',
          fr: 'Le progrès durable naît de la formation des esprits et de la cohésion sociale.',
          en: 'True renewal arises from ethical culture and organized collaboration, not imported consumer goods.',
        },
        keyBenefits: {
          ar: ['تحليل جذور النهضة من منظور اجتماعي أصيل'],
          fr: ['Penser le développement social'],
          en: ['Diagnose social challenges through human-centered frameworks'],
        },
      },
    ],
  },
  {
    id: 'econ-islamic-finance',
    category: 'economics',
    authorTag: 'other',
    title: {
      ar: 'الاقتصاد الإسلامي، التمويل الحقيقي، ودراسات الجدوى المالية',
      fr: 'Finance Islamique, Économie Réelle & Études de Faisabilité',
      en: 'Islamic Economics, Real Assets & Feasibility Studies',
    },
    author: { ar: 'مجمع الاقتصاد والمصارف', fr: 'Académie Économique', en: 'Economics & Finance Institute' },
    era: { ar: 'الاقتصاد الكلي والجزئي', fr: 'Économie contemporaine', en: 'Modern Economics' },
    volumesLabel: { ar: 'مرجع اقتصادي شامل', fr: 'Référence économique', en: 'Comprehensive Reference' },
    summary: {
      ar: 'مبادئ المرابحة والمشاركة والمضاربة، ضبط التضخم والربط بالاقتصاد المنتج، وإعداد خطة المشروع الناشئ.',
      fr: 'Principes de financement participatif, gestion des risques et économie productive.',
      en: 'Core frameworks of asset-backed financing, risk sharing, inflation control, and startup financial modeling.',
    },
    chapters: [
      {
        id: 'eco-if-1',
        title: { ar: 'ربط التمويل بالأصول الحقيقية وتقاسم المخاطر', fr: 'Finance adossée à l’économie réelle', en: 'Asset-Backed Risk Sharing' },
        excerpt: {
          ar: 'يرفض الاقتصاد الإسلامي التمويل الورقي الوهمي، ويربط كل عملية تمويلية بسلعة حقيقية أو منفعة قائمة أو شراكة إنتاجية تحمي الطرفين من الأزمات الفقاعية.',
          fr: 'Lier la finance aux actifs tangibles réduit la spéculation excessive.',
          en: 'Anchoring contracts to real production mitigates speculative bubbles and aligns incentives.',
        },
        keyBenefits: {
          ar: ['التمييز بين التمويل الإنتاجي والمضاربة الضارة', 'أساسيات حساب العائد والتدفق النقدي'],
          fr: ['Maîtriser la faisabilité économique'],
          en: ['Evaluate cash flow and ethical financing models'],
        },
      },
    ],
  },
  {
    id: 'mkt-digital-brand',
    category: 'marketing',
    authorTag: 'other',
    title: {
      ar: 'التسويق الاستراتيجي الرقمي وصناعة العلامة التجارية الموثوقة',
      fr: 'Marketing Stratégique Digital & Image de Marque',
      en: 'Digital Brand Marketing & Customer Psychology',
    },
    author: { ar: 'أكاديمية الأعمال والتسويق', fr: 'Académie Marketing', en: 'Marketing Academy' },
    era: { ar: 'التسويق الحديث', fr: 'Marketing contemporain', en: 'Modern Marketing' },
    volumesLabel: { ar: 'كتاب تطبيقي', fr: 'Manuel pratique', en: 'Practitioner Guide' },
    summary: {
      ar: 'بناء القيمة المضافة للعميل، قمع التحويل التسويقي، التسويق بالمحتوى، وأخلاقيات الصدق التجاري.',
      fr: 'Proposition de valeur, marketing de contenu et fidélisation éthique.',
      en: 'Value positioning, content funnels, retention loops, and ethical customer trust.',
    },
    chapters: [
      {
        id: 'mkt-1',
        title: { ar: 'العميل يبحث عن الحل والقيمة قبل المنتج', fr: 'La proposition de valeur avant tout', en: 'Value Proposition & Trust' },
        excerpt: {
          ar: 'النجاح التسويقي المستدام يقوم على الصدق التام في الوصف، وسرعة الخدمة، وحل مشكلة حقيقية لدى العميل مما يولّد تسويقاً طبيعياً بالكلمة الطيبة.',
          fr: 'La transparence et le service réel engendrent une recommandation durable.',
          en: 'Authentic value delivery and honest communication build the strongest organic word-of-mouth.',
        },
        keyBenefits: {
          ar: ['تصميم عرض تسويقي واضح وجذاب دون تضليل'],
          fr: ['Fidéliser ses clients'],
          en: ['Craft ethical and persuasive brand positioning'],
        },
      },
    ],
  },
  {
    id: 'mgmt-agile-strategy',
    category: 'management',
    authorTag: 'other',
    title: {
      ar: 'القيادة الإدارية المعاصرة وإدارة المشاريع الرشيقة (Agile)',
      fr: 'Leadership Stratégique & Gestion de Projet Agile',
      en: 'Strategic Leadership & Agile Project Management',
    },
    author: { ar: 'المعهد العالي للإدارة', fr: 'Institut de Management', en: 'Management Institute' },
    era: { ar: 'الإدارة الحديثة', fr: 'Management moderne', en: 'Modern Management' },
    volumesLabel: { ar: 'مرجع قيادي', fr: 'Guide de gestion', en: 'Executive Manual' },
    summary: {
      ar: 'التخطيط الاستراتيجي SWOT وOKRs، توزيع المهام، إدارة المخاطر والاجتماعات الفعالة، وبناء فرق العمل عالية الأداء.',
      fr: 'Objectifs OKR, conduite du changement et coordination d’équipes performantes.',
      en: 'Strategic planning, OKRs, agile sprints, risk mitigation, and high-trust team execution.',
    },
    chapters: [
      {
        id: 'mgmt-1',
        title: { ar: 'وضوح الأهداف ومؤشرات القياس (KPIs & OKRs)', fr: 'Clarté des objectifs et indicateurs', en: 'Goal Clarity & Metrics' },
        excerpt: {
          ar: 'ما لا يُقاس بوضوح يصعب تحسينه؛ لذا يجمع القائد الناجح بين الرؤية الكبيرة والأهداف الفصلية المحددة بمسؤوليات وزمن واضح.',
          fr: 'Aligner la vision stratégique avec des objectifs mesurables par trimestre.',
          en: 'Combining clear strategic vision with measurable quarterly milestones keeps teams focused.',
        },
        keyBenefits: {
          ar: ['قيادة المشاريع دون تشتيت الموارد والوقت'],
          fr: ['Structurer les priorités d’équipe'],
          en: ['Translate vision into measurable project deliverables'],
        },
      },
    ],
  },
  {
    id: 'hr-talent-development',
    category: 'hr',
    authorTag: 'other',
    title: {
      ar: 'إدارة الموارد البشرية: استقطاب الكفاءات، التقييم، والتحفيز المؤسسي',
      fr: 'Gestion des Ressources Humaines & Développement des Talents',
      en: 'Human Resources: Talent Acquisition & Performance Growth',
    },
    author: { ar: 'مركز تطوير الكفاءات الإدارية', fr: 'Centre RH Pro', en: 'HR Strategy Center' },
    era: { ar: 'الموارد البشرية الحديثة', fr: 'RH Contemporaines', en: 'Modern HR' },
    volumesLabel: { ar: 'دليل الموارد البشرية', fr: 'Manuel RH', en: 'HR Handbook' },
    summary: {
      ar: 'تحليل الوظائف، المقابلات السلوكية المنظمة، بناء خطط التدريب السنوية، وتحقيق الرضا الوظيفي العادل.',
      fr: 'Recrutement structuré, plans de formation et évaluation équitable.',
      en: 'Job design, structured interviews, fair KPI appraisals, training roadmaps, and workplace retention.',
    },
    chapters: [
      {
        id: 'hr-1',
        title: { ar: 'المقابلات السلوكية والعدل في الترقية والتحفيز', fr: 'Recrutement objectif et reconnaissance', en: 'Objective Hiring & Recognition' },
        excerpt: {
          ar: 'وضع الموظف المناسب في المكان المناسب يعتمد على مطابقة الكفاءات الفعلية والقيم السلوكية لا على الانطباع السريع، مع ربط المكافآت بالإنجاز الحقيقي.',
          fr: 'L’évaluation par compétences garantit l’équité et la motivation interne.',
          en: 'Structured competency interviews and transparent reward systems build loyal, high-output teams.',
        },
        keyBenefits: {
          ar: ['تصميم مصفوفة كفاءات وتقييم أداء مهني'],
          fr: ['Évaluer avec objectivité'],
          en: ['Run structured interviews and fair appraisals'],
        },
      },
    ],
  },
  {
    id: 'sec-executive-office',
    category: 'secretarial',
    authorTag: 'other',
    title: {
      ar: 'السكرتارية التنفيذية وإدارة المكاتب والأرشفة الإلكترونية',
      fr: 'Secrétariat de Direction, Rédaction Administrative & Archivage',
      en: 'Executive Secretarial Mastery & Office Administration',
    },
    author: { ar: 'وحدة التكوين الإداري والمكتبي', fr: 'Pôle Administration', en: 'Office Excellence Unit' },
    era: { ar: 'الإدارة التنفيذية', fr: 'Bureautique Moderne', en: 'Modern Administration' },
    volumesLabel: { ar: 'دليل تطبيقي متكامل', fr: 'Guide administratif', en: 'Admin Reference' },
    summary: {
      ar: 'صياغة المذكرات الرسمية ومحاضر الاجتماعات، جدولة مواعيد المدير، البروتوكول المؤسسي، والتنظيم الرقمي للملفات.',
      fr: 'Comptes-rendus, gestion d’agenda, protocole officiel et classement numérique.',
      en: 'Official correspondence drafting, meeting minutes, executive scheduling, protocol, and cloud filing.',
    },
    chapters: [
      {
        id: 'sec-1',
        title: { ar: 'أصول تحرير المراسلات الرسمية ومحاضر الجلسات', fr: 'Rédaction des procès-verbaux', en: 'Formal Correspondence & Minutes' },
        excerpt: {
          ar: 'تتميّز المذكرة الإدارية الناجحة بوحدة الموضوع، الإيجاز المنضبط، خلوها من الأخطاء اللغوية، ووضوح القرارات والتكليفات وتواريخ التنفيذ.',
          fr: 'Un procès-verbal efficace consigne chaque décision, responsable et échéance avec précision.',
          en: 'Crisp administrative writing captures action items, owners, and deadlines without ambiguity.',
        },
        keyBenefits: {
          ar: ['إعداد محاضر اجتماعات احترافية وتنظيم البريد الصادر والوارد'],
          fr: ['Organiser le secrétariat de direction'],
          en: ['Streamline executive calendars and records'],
        },
      },
    ],
  },
  {
    id: 'med-preventive-firstaid',
    category: 'medicine',
    authorTag: 'other',
    title: {
      ar: 'دليل الطب الوقائي والتغذية السريرية والإسعافات الأولية',
      fr: 'Médecine Préventive, Nutrition Clinique & Premiers Secours',
      en: 'Preventive Medicine, Clinical Nutrition & First Aid',
    },
    author: { ar: 'الموسوعة الطبية الميسرة', fr: 'Collectif Médical', en: 'Medical Education Panel' },
    era: { ar: 'العلوم الطبية والصحية', fr: 'Santé Publique', en: 'Public Health' },
    volumesLabel: { ar: 'مرجع طبي أسري', fr: 'Guide santé', en: 'Medical Guide' },
    summary: {
      ar: 'أساسيات التوازن الغذائي، قراءة الفحوص الدورية الشائعة، والتعامل السليم السريع مع الحروق والجروح والاختناق.',
      fr: 'Équilibre nutritionnel, bilans préventifs et gestes qui sauvent au quotidien.',
      en: 'Balanced nutrition principles, routine lab marker literacy, and essential emergency first aid.',
    },
    chapters: [
      {
        id: 'med-1',
        title: { ar: 'قواعد الوقاية الخمس في نمط الحياة الحديث', fr: 'Cinq piliers de la prévention', en: 'Five Pillars of Preventive Health' },
        excerpt: {
          ar: 'تعتمد الوقاية الصحية العالمية على النوم الكافي، الغذاء قليل السكريات المصنعة والغني بالألياف، النشاط البدني المنتظم، شرب الماء، والفحص المبكر.',
          fr: 'Sommeil, nutrition naturelle et activité physique réduisent drastiquement les risques métaboliques.',
          en: 'Sleep hygiene, fiber-rich natural foods, daily movement, hydration, and routine screenings prevent most chronic illness.',
        },
        keyBenefits: {
          ar: ['خطوات عملية لحماية القلب والمناعة في الحياة اليومية'],
          fr: ['Adopter les réflexes santé'],
          en: ['Apply everyday preventive medicine practices'],
        },
      },
    ],
  },
  {
    id: 'eng-renewable-cyber',
    category: 'engineering',
    authorTag: 'other',
    title: {
      ar: 'هندسة الطاقة الشمسية المتجددة، الإلكترونيات، وأساسيات الأمن الرقمي',
      fr: 'Ingénierie Solaire Renouvelable, Électronique & Cybersécurité',
      en: 'Renewable Solar Engineering, Electronics & Cybersecurity',
    },
    author: { ar: 'الجمعية الهندسية للتقنية', fr: 'Collège d’Ingénierie', en: 'Engineering Society' },
    era: { ar: 'الهندسة التطبيقية المعاصرة', fr: 'Ingénierie Moderne', en: 'Modern Engineering' },
    volumesLabel: { ar: 'مرجع هندسي وتقني', fr: 'Manuel technique', en: 'Technical Manual' },
    summary: {
      ar: 'حساب منظومات الألواح الشمسية والبطاريات للمنازل، أساسيات الدوائر الإلكترونية، وحماية الشبكات والبيانات.',
      fr: 'Dimensionnement photovoltaïque, logique électronique et hygiène numérique.',
      en: 'Photovoltaic system sizing, embedded electronics basics, and practical digital security defense.',
    },
    chapters: [
      {
        id: 'eng-1',
        title: { ar: 'حساب الأحمال الكهربائية وتصميم نظام شمسي منزلي', fr: 'Dimensionner une installation solaire', en: 'Sizing Residential Solar Systems' },
        excerpt: {
          ar: 'يبدأ التصميم بجمع استهلاك الأجهزة بالواط-ساعة يومياً، ثم تقسيمه على ساعات الذروة الشمسية الفعالة بالمنطقة لتحديد قدرة الألواح وسعة العاكس والبطاريات.',
          fr: 'Évaluer les besoins en Wh/jour avant de choisir onduleur, régulateur MPPT et batteries.',
          en: 'Accurate daily Watt-hour load profiling determines panel wattage, MPPT sizing, and battery reserve.',
        },
        keyBenefits: {
          ar: ['فهم معادلات الطاقة والجهد والتيار بأسلوب تطبيقي واضح'],
          fr: ['Concevoir des systèmes fiables'],
          en: ['Calculate power loads and solar arrays confidently'],
        },
      },
    ],
  },
  {
    id: 'sci-physics-cosmos',
    category: 'sciences',
    authorTag: 'other',
    title: {
      ar: 'روائع الفيزياء الكونية: من الذرة والنسبية إلى المجرات البعيدة',
      fr: 'Merveilles de la Physique : De l’Atome aux Galaxies',
      en: 'Wonders of Physics: From Atoms & Relativity to Galaxies',
    },
    author: { ar: 'أكاديمية العلوم الفيزيائية', fr: 'Académie de Physique', en: 'Physics Monograph Series' },
    era: { ar: 'العلوم الكونية والطبيعية', fr: 'Physique Moderne', en: 'Modern Physics' },
    volumesLabel: { ar: 'كتاب علمي مصوّر', fr: 'Ouvrage scientifique', en: 'Science Volume' },
    summary: {
      ar: 'تبسيط قوانين نيوتن للحركة والجاذبية، الطيف الكهرومغناطيسي للضوء، ونشأة النجوم والمجرات في الفضاء.',
      fr: 'Mécanique céleste, optique et origine lumineuse des étoiles.',
      en: 'Clear explanation of Newtonian mechanics, electromagnetic light spectra, and stellar evolution.',
    },
    chapters: [
      {
        id: 'phy-1',
        title: { ar: 'كيف نقرأ عمر النجوم وتركيبها من تحليل الضوء؟', fr: 'Spectroscopie et lumière des étoiles', en: 'Decoding Starlight via Spectroscopy' },
        excerpt: {
          ar: 'يمثل الضوء رسالة كونية دقيقة؛ فعندما يمر ضوء النجم عبر الموشور تظهر خطوط طيفية تكشف العناصر الكيميائية المكونة له مثل الهيدروجين والهيليوم ودرجة حرارته بدقة.',
          fr: 'Les raies spectrales révèlent la composition chimique et la température des astres lointains.',
          en: 'Spectral absorption lines reveal the chemical makeup, temperature, and motion of distant stars.',
        },
        keyBenefits: {
          ar: ['فهم أداة الفلكيين الأولى في دراسة الكون الفسيح'],
          fr: ['Comprendre la spectroscopie stellaire'],
          en: ['Grasp how astronomers study galaxies through light'],
        },
      },
    ],
  },
  {
    id: 'law-commercial-rights',
    category: 'law',
    authorTag: 'other',
    title: {
      ar: 'المبادئ العامة للقانون التجاري، العقود، وحماية الملكية الفكرية',
      fr: 'Principes de Droit Commercial, Contrats & Propriété Intellectuelle',
      en: 'Commercial Law, Contracts & Intellectual Property Essentials',
    },
    author: { ar: 'هيئة الدراسات القانونية', fr: 'Institut Juridique', en: 'Legal Studies Guild' },
    era: { ar: 'القانون والتشريع المعاصر', fr: 'Droit Moderne', en: 'Contemporary Law' },
    volumesLabel: { ar: 'مرجع قانوني مبسّط', fr: 'Précis juridique', en: 'Legal Primer' },
    summary: {
      ar: 'أركان العقد الصحيح، التزامات البائع والمشتري، حماية العلامات وبراءات الاختراع وحقوق المؤلف الرقمية.',
      fr: 'Validité des contrats, obligations commerciales et protection des œuvres.',
      en: 'Essential contract formation, commercial liability, trademark protection, and copyright governance.',
    },
    chapters: [
      {
        id: 'law-1',
        title: { ar: 'الأركان الجوهرية لصياغة عقد تجاري سليم', fr: 'Éléments essentiels d’un contrat', en: 'Core Pillars of Valid Contracts' },
        excerpt: {
          ar: 'يقوم العقد المُلزم قانوناً على التراضي الخالي من الإكراه والتدليس، والأهلية القانونية للأطراف، ووضوح المحل والسبب المشروع وتحديد آجال التسليم والجزاءات.',
          fr: 'Consentement libre, capacité, objet licite et clauses de règlement des litiges.',
          en: 'Enforceable agreements require mutual consent, legal capacity, clear deliverables, and lawful purpose.',
        },
        keyBenefits: {
          ar: ['تجنّب الثغرات القانونية الشائعة في المعاملات والصفقات'],
          fr: ['Sécuriser ses engagements'],
          en: ['Review commercial contracts with confidence'],
        },
      },
    ],
  },
];
