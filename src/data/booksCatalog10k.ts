import { BookAuthorTag, IslamicBook, Language } from '../types';

interface DomainBlueprint {
  category: IslamicBook['category'];
  authorTag: BookAuthorTag;
  label: Record<Language, string>;
  titlesAr: string[];
  titlesFr: string[];
  titlesEn: string[];
  authors: { ar: string; fr: string; en: string }[];
  era: Record<Language, string>;
  topics: string[];
}

const DOMAIN_BLUEPRINTS: DomainBlueprint[] = [
  {
    category: 'psychology',
    authorTag: 'other',
    label: { ar: 'علم النفس', fr: 'Psychologie', en: 'Psychology' },
    titlesAr: [
      'أصول علم النفس المعرفي والسلوكي',
      'الدوافع والانفعالات النفسية للإنسان',
      'علم النفس الاجتماعي والعلاقات الأسرية',
      'سيكولوجية الشخصية وبناء الثقة بالنفس',
      'الصحة النفسية وتجاوز الضغوط المعاصرة',
      'علم نفس النمو ومراحل التطور العقلي',
    ],
    titlesFr: [
      'Fondements de la psychologie cognitive et comportementale',
      'Motivations et équilibre émotionnel humain',
      'Psychologie sociale et dynamiques familiales',
      'Psychologie de la personnalité et confiance en soi',
      'Santé mentale et gestion du stress contemporain',
      'Psychologie du développement intellectuel',
    ],
    titlesEn: [
      'Foundations of Cognitive and Behavioral Psychology',
      'Human Motivation and Emotional Regulation',
      'Social Psychology and Family Dynamics',
      'Personality Psychology and Self-Efficacy',
      'Mental Health and Modern Stress Resilience',
      'Developmental Psychology Across Lifespan',
    ],
    authors: [
      { ar: 'د. محمد عثمان نجاتي', fr: 'Dr. M. O. Najati', en: 'Dr. M. O. Najati' },
      { ar: 'د. حامد عبد السلام زهران', fr: 'Dr. Hamed Zahran', en: 'Dr. Hamed Zahran' },
      { ar: 'د. مصطفى فهمي', fr: 'Dr. Mustapha Fahmy', en: 'Dr. Mustapha Fahmy' },
      { ar: 'د. عبد الستار إبراهيم', fr: 'Dr. A. Ibrahim', en: 'Dr. A. Ibrahim' },
    ],
    era: { ar: 'المكتبة الأكاديمية لعلم النفس', fr: 'Psychologie Moderne', en: 'Modern Psychology' },
    topics: ['الإدراك الحسي', 'الذاكرة والانتباه', 'التحليل النفسي', 'الاتزان الانفعالي', 'التوجيه الإرشادي'],
  },
  {
    category: 'educational_psychology',
    authorTag: 'other',
    label: { ar: 'علم النفس التربوي', fr: 'Psychologie Éducative', en: 'Educational Psychology' },
    titlesAr: [
      'المدخل إلى علم النفس التربوي الحديث',
      'نظريات التعلم وتطبيقاتها الصفية',
      'دافعية الإنجاز الدراسي وبناء المناهج',
      'القياس والتقويم التربوي والاختبارات',
      'رعاية الموهوبين والفروق الفردية',
      'الإرشاد المدرسي وتعديل سلوك المتعلمين',
    ],
    titlesFr: [
      'Introduction à la psychologie de l’éducation',
      'Théories de l’apprentissage en classe',
      'Motivation scolaire et ingénierie pédagogique',
      'Évaluation pédagogique et psychométrie',
      'Accompagnement des élèves à haut potentiel',
      'Orientation scolaire et régulation comportementale',
    ],
    titlesEn: [
      'Introduction to Educational Psychology',
      'Learning Theories in Classroom Practice',
      'Academic Motivation and Curriculum Design',
      'Educational Measurement and Assessment',
      'Gifted Learners and Individual Differences',
      'School Counseling and Positive Behavior',
    ],
    authors: [
      { ar: 'د. يوسف قطامي', fr: 'Dr. Youssef Qatami', en: 'Dr. Youssef Qatami' },
      { ar: 'د. فؤاد أبو حطب', fr: 'Dr. Fouad Abou Hatab', en: 'Dr. Fouad Abou Hatab' },
      { ar: 'د. نايفة قطامي', fr: 'Dr. Nayfa Qatami', en: 'Dr. Nayfa Qatami' },
    ],
    era: { ar: 'العلوم التربوية والبيداغوجية', fr: 'Sciences Pédagogiques', en: 'Pedagogical Sciences' },
    topics: ['الذكاءات المتعددة', 'استراتيجيات التدريس', 'صعوبات التعلم', 'بناء الاختبارات', 'التمهين البيداغوجي'],
  },
  {
    category: 'sociology',
    authorTag: 'other',
    label: { ar: 'السوسيولوجيا وعلم الاجتماع', fr: 'Sociologie', en: 'Sociology' },
    titlesAr: [
      'مقدمة ابن خلدون في العمران البشري',
      'مناهج البحث الاجتماعي والأنثروبولوجيا',
      'علم الاجتماع الحضري والريفي',
      'التغير الاجتماعي والقيم الثقافية',
      'علم اجتماع الأسرة والتنشئة الاجتماعية',
      'الظواهر المجتمعية في العالم العربي',
    ],
    titlesFr: [
      'Prolégomènes sociologiques d’Ibn Khaldoun',
      'Méthodologie des sciences sociales',
      'Sociologie urbaine et transformations rurales',
      'Changement social et repères culturels',
      'Sociologie de la famille et socialisation',
      'Dynamiques sociétales contemporaines',
    ],
    titlesEn: [
      'Khaldunian Foundations of Social Cohesion',
      'Social Research Methods and Anthropology',
      'Urban and Rural Sociology Studies',
      'Social Change and Cultural Values',
      'Family Sociology and Community Building',
      'Contemporary Arab Society Dynamics',
    ],
    authors: [
      { ar: 'د. علي الوردي', fr: 'Dr. Ali Al-Wardi', en: 'Dr. Ali Al-Wardi' },
      { ar: 'د. معن خليل عمر', fr: 'Dr. Maan Khalil Omar', en: 'Dr. Maan Khalil Omar' },
      { ar: 'د. عبد الباسط عبد المعطي', fr: 'Dr. A. Abdel Moati', en: 'Dr. A. Abdel Moati' },
    ],
    era: { ar: 'الدراسات الاجتماعية والحضارية', fr: 'Sciences Sociales', en: 'Social Sciences' },
    topics: ['العمران البشري', 'البناء الأسري', 'الثقافة والمجتمع', 'المنهج الوصفي', 'التحول الحضري'],
  },
  {
    category: 'economics',
    authorTag: 'other',
    label: { ar: 'الاقتصاد والمالية', fr: 'Économie & Finance', en: 'Economics & Finance' },
    titlesAr: [
      'مبادئ الاقتصاد الكلي والسياسات النقدية',
      'التمويل الإسلامي والصيرفة المعاصرة',
      'التجارة الدولية وأسواق رأس المال',
      'التنمية الاقتصادية والموارد المستدامة',
      'مالية المؤسسات والتحليل المالي',
      'الاقتصاد الجزئي ونظرية الأسعار',
    ],
    titlesFr: [
      'Principes de macroéconomie et politique monétaire',
      'Finance islamique et banques participatives',
      'Commerce international et marchés de capitaux',
      'Développement économique durable',
      'Finance d’entreprise et analyse financière',
      'Microéconomie et formation des prix',
    ],
    titlesEn: [
      'Macroeconomics and Monetary Policy Principles',
      'Islamic Finance and Ethical Banking',
      'International Trade and Capital Markets',
      'Economic Development and Sustainability',
      'Corporate Finance and Financial Analysis',
      'Microeconomics and Market Equilibrium',
    ],
    authors: [
      { ar: 'د. محمد عمر شابرا', fr: 'Dr. M. Umer Chapra', en: 'Dr. M. Umer Chapra' },
      { ar: 'د. رفيق يونس المصري', fr: 'Dr. Rafiq Al-Masri', en: 'Dr. Rafiq Al-Masri' },
      { ar: 'د. حازم الببلاوي', fr: 'Dr. Hazem El-Beblawi', en: 'Dr. Hazem El-Beblawi' },
    ],
    era: { ar: 'الموسوعة الاقتصادية والمالية', fr: 'Économie Contemporaine', en: 'Economics Library' },
    topics: ['النمو الاقتصادي', 'الأسواق المالية', 'السياسة الضريبية', 'التجارة الخارجية', 'إدارة المخاطر'],
  },
  {
    category: 'politics',
    authorTag: 'other',
    label: { ar: 'العلوم السياسية والدبلوماسية', fr: 'Sciences Politiques', en: 'Political Science' },
    titlesAr: [
      'مدخل إلى العلوم السياسية ونظرية الدولة',
      'العلاقات الدولية والتوازن الجيوسياسي',
      'السياسة المقارنة والنظم الدستورية',
      'فن الدبلوماسية وإدارة الأزمات الدولية',
      'تاريخ الفكر السياسي الإسلامي والعالمي',
      'الحوكمة الرشيدة والسياسات العامة',
    ],
    titlesFr: [
      'Introduction aux sciences politiques et à l’État',
      'Relations internationales et géopolitique',
      'Politique comparée et systèmes constitutionnels',
      'Diplomatie contemporaine et gestion de crise',
      'Histoire de la pensée politique',
      'Gouvernance publique et institutions',
    ],
    titlesEn: [
      'Introduction to Political Science and the State',
      'International Relations and Geopolitics',
      'Comparative Politics and Constitutional Systems',
      'Modern Diplomacy and Crisis Resolution',
      'History of Political Thought',
      'Public Governance and Policy Analysis',
    ],
    authors: [
      { ar: 'د. بطرس بطرس غالي', fr: 'Dr. Boutros Boutros-Ghali', en: 'Dr. Boutros Boutros-Ghali' },
      { ar: 'د. سيف الدين عبد الفتاح', fr: 'Dr. Saif El-Din Abdelfattah', en: 'Dr. Saif El-Din Abdelfattah' },
      { ar: 'د. حامد ربيع', fr: 'Dr. Hamed Rabie', en: 'Dr. Hamed Rabie' },
    ],
    era: { ar: 'الدراسات السياسية والاستراتيجية', fr: 'Sciences Politiques', en: 'Political Studies' },
    topics: ['السيادة الوطنية', 'القانون الدبلوماسي', 'صنع القرار', 'المنظمات الدولية', 'النظم البرلمانية'],
  },
  {
    category: 'philosophy',
    authorTag: 'other',
    label: { ar: 'الفلسفة والمنطق', fr: 'Philosophie & Logique', en: 'Philosophy & Logic' },
    titlesAr: [
      'تاريخ الفلسفة ومناهج التفكير النقدي',
      'أصول المنطق الصوري والاستدلال البرهاني',
      'فلسفة العلوم ونظرية المعرفة',
      'الأخلاق والقيم في الفكر الإنساني',
      'فلسفة الحضارة والعقلانية الإسلامية',
      'المناظرة والحجاج وبناء البرهان',
    ],
    titlesFr: [
      'Histoire de la philosophie et pensée critique',
      'Logique formelle et raisonnement déductif',
      'Philosophie des sciences et épistémologie',
      'Éthique et valeurs universelles',
      'Philosophie de la civilisation',
      'Art de l’argumentation et dialectique',
    ],
    titlesEn: [
      'History of Philosophy and Critical Thinking',
      'Formal Logic and Deductive Reasoning',
      'Philosophy of Science and Epistemology',
      'Ethics and Moral Reasoning',
      'Philosophy of Civilization',
      'Dialectics and Structured Argumentation',
    ],
    authors: [
      { ar: 'د. عبد الرحمن بدوي', fr: 'Dr. Abdurrahman Badawi', en: 'Dr. Abdurrahman Badawi' },
      { ar: 'د. طه عبد الرحمن', fr: 'Dr. Taha Abderrahmane', en: 'Dr. Taha Abderrahmane' },
      { ar: 'د. زكي نجيب محمود', fr: 'Dr. Zaki Naguib Mahmoud', en: 'Dr. Zaki Naguib Mahmoud' },
    ],
    era: { ar: 'الفكر الفلسفي والمنطقي', fr: 'Philosophie', en: 'Philosophy' },
    topics: ['القياس المنطقي', 'نقد المعرفة', 'فلسفة الأخلاق', 'المناهج العلمية', 'حوار الحضارات'],
  },
  {
    category: 'marketing',
    authorTag: 'other',
    label: { ar: 'التسويق والمبيعات', fr: 'Marketing & Ventes', en: 'Marketing & Sales' },
    titlesAr: [
      'أساسيات التسويق الاستراتيجي وبحوث السوق',
      'التسويق الرقمي وتجربة العميل الحديثة',
      'بناء العلامات التجارية وإدارة الهوية',
      'فن الإقناع والمبيعات الاحترافية',
      'سلوك المستهلك وسيكولوجية الشراء',
      'استراتيجيات النمو والتسعير التنافسي',
    ],
    titlesFr: [
      'Fondamentaux du marketing stratégique',
      'Marketing digital et expérience client',
      'Gestion de marque et identité visuelle',
      'Techniques de vente et persuasion éthique',
      'Comportement du consommateur',
      'Stratégies de croissance et tarification',
    ],
    titlesEn: [
      'Strategic Marketing and Market Research',
      'Digital Marketing and Customer Experience',
      'Brand Equity and Identity Management',
      'Professional Sales and Ethical Persuasion',
      'Consumer Behavior Psychology',
      'Growth Marketing and Competitive Pricing',
    ],
    authors: [
      { ar: 'د. طلعت أسعد عبد الحميد', fr: 'Dr. Talaat Asaad', en: 'Dr. Talaat Asaad' },
      { ar: 'د. محمد عبيدات', fr: 'Dr. Mohammad Obeidat', en: 'Dr. Mohammad Obeidat' },
      { ar: 'أ. طارق السويدان (التسويق)', fr: 'Tareq Al-Suwaidan', en: 'Tareq Al-Suwaidan' },
    ],
    era: { ar: 'إدارة التسويق الحديثة', fr: 'Marketing', en: 'Marketing' },
    topics: ['المزيج التسويقي', 'تحليل المنافسين', 'التسويق بالمحتوى', 'ولاء العملاء', 'خطط الحملات'],
  },
  {
    category: 'management',
    authorTag: 'other',
    label: { ar: 'الإدارة والقيادة', fr: 'Management & Leadership', en: 'Management' },
    titlesAr: [
      'مبادئ الإدارة الحديثة والتخطيط الاستراتيجي',
      'القيادة الفعّالة وإدارة المشاريع الكبرى',
      'الجودة الشاملة والتميز المؤسسي',
      'إدارة الوقت واتخاذ القرار الإداري',
      'إدارة التغيير والابتكار في المؤسسات',
      'الرقابة الإدارية ومؤشرات الأداء KPIs',
    ],
    titlesFr: [
      'Principes du management et planification stratégique',
      'Leadership et gestion de projets complexes',
      'Qualité totale et excellence opérationnelle',
      'Gestion du temps et prise de décision',
      'Conduite du changement et innovation',
      'Contrôle de gestion et indicateurs de performance',
    ],
    titlesEn: [
      'Modern Management and Strategic Planning',
      'Executive Leadership and Project Delivery',
      'Total Quality Management and Excellence',
      'Time Mastery and Managerial Decisions',
      'Change Management and Innovation',
      'Operational Control and KPIs',
    ],
    authors: [
      { ar: 'د. طارق السويدان', fr: 'Dr. Tareq Al-Suwaidan', en: 'Dr. Tareq Al-Suwaidan' },
      { ar: 'د. علي محمد منصور', fr: 'Dr. Ali Mansour', en: 'Dr. Ali Mansour' },
      { ar: 'د. أحمد ماهر', fr: 'Dr. Ahmed Maher', en: 'Dr. Ahmed Maher' },
    ],
    era: { ar: 'العلوم الإدارية', fr: 'Management', en: 'Management Science' },
    topics: ['التخطيط', 'التنظيم الإداري', 'القيادة التشاركية', 'إدارة الجودة', 'تحسين الإنتاجية'],
  },
  {
    category: 'hr',
    authorTag: 'other',
    label: { ar: 'الموارد البشرية', fr: 'Ressources Humaines', en: 'Human Resources' },
    titlesAr: [
      'إدارة الموارد البشرية الاستراتيجية',
      'استقطاب الكفاءات ومقابلات التوظيف',
      'التدريب المهني وتطوير المسار الوظيفي',
      'أنظمة الأجور والحوافز وتقييم الأداء',
      'بناء فرق العمل والثقافة المؤسسية',
      'علاقات العمل وتشريعات التوظيف',
    ],
    titlesFr: [
      'Gestion stratégique des ressources humaines',
      'Recrutement des talents et entretiens',
      'Formation continue et gestion des carrières',
      'Rémunération et évaluation des performances',
      'Cohésion d’équipe et culture d’entreprise',
      'Relations sociales et droit du travail',
    ],
    titlesEn: [
      'Strategic Human Resource Management',
      'Talent Acquisition and Interviewing',
      'Training and Career Path Development',
      'Compensation and Performance Appraisal',
      'Team Building and Organizational Culture',
      'Labor Relations and Employment Law',
    ],
    authors: [
      { ar: 'د. صلاح الدين عبد الباقي', fr: 'Dr. Salah Abdel-Baqi', en: 'Dr. Salah Abdel-Baqi' },
      { ar: 'د. مصطفى نجيب شاويش', fr: 'Dr. M. N. Chawich', en: 'Dr. M. N. Chawich' },
    ],
    era: { ar: 'إدارة الكفاءات والعمل', fr: 'Ressources Humaines', en: 'HR Studies' },
    topics: ['التوصيف الوظيفي', 'الاستقطاب', 'قياس الكفاءات', 'الحوافز', 'التدريب المستمر'],
  },
  {
    category: 'secretarial',
    authorTag: 'other',
    label: { ar: 'السكرتارية وإدارة المكاتب', fr: 'Secrétariat & Bureautique', en: 'Secretarial & Office' },
    titlesAr: [
      'أصول السكرتارية التنفيذية وإدارة المكاتب',
      'المراسلات الإدارية وصياغة التقارير',
      'تنظيم الأرشيف الإلكتروني والوثائق',
      'إدارة الاجتماعات وبروتوكول المواعيد',
      'مهارات الاتصال المكتبي والاستقبال الرسمي',
    ],
    titlesFr: [
      'Secrétariat de direction et gestion de bureau',
      'Rédaction administrative et comptes rendus',
      'Archivage numérique et classement documentaire',
      'Organisation des réunions et agendas',
      'Accueil professionnel et communication interne',
    ],
    titlesEn: [
      'Executive Secretarial and Office Management',
      'Business Correspondence and Report Writing',
      'Electronic Archiving and Records Control',
      'Meeting Coordination and Scheduling',
      'Office Communication and Protocol',
    ],
    authors: [
      { ar: 'أ. عبد الغني بسيوني', fr: 'A. Bassiouni', en: 'A. Bassiouni' },
      { ar: 'د. محمد صالح الحناوي', fr: 'Dr. M. El-Hennawi', en: 'Dr. M. El-Hennawi' },
    ],
    era: { ar: 'التنظيم الإداري والمكتبي', fr: 'Administration', en: 'Office Studies' },
    topics: ['الأرشفة الرقمية', 'محاضر الاجتماعات', 'المراسلات الرسمية', 'جدولة الأعمال', 'الاتصال المهني'],
  },
  {
    category: 'medicine',
    authorTag: 'other',
    label: { ar: 'الطب والعلوم الصحية', fr: 'Médecine & Santé', en: 'Medicine & Health' },
    titlesAr: [
      'الموسوعة الشاملة في التشريح ووظائف الأعضاء',
      'أساسيات الطب الباطني والوقاية الصحية',
      'التغذية العلاجية والطب الوقائي',
      'الإسعافات الأولية والرعاية الطارئة',
      'علم الأدوية السريري وتفاعلات الدواء',
      'القانون في الطب لابن سينا — قراءة معاصرة',
    ],
    titlesFr: [
      'Traité d’anatomie et physiologie humaine',
      'Principes de médecine interne et prévention',
      'Nutrition clinique et médecine préventive',
      'Premiers secours et soins d’urgence',
      'Pharmacologie clinique et thérapeutique',
      'Le Canon de la médecine d’Avicenne — lecture moderne',
    ],
    titlesEn: [
      'Human Anatomy and Physiology Compendium',
      'Internal Medicine and Preventive Care',
      'Clinical Nutrition and Wellness Science',
      'First Aid and Emergency Protocols',
      'Clinical Pharmacology Essentials',
      'Ibn Sina’s Canon of Medicine — Modern Study',
    ],
    authors: [
      { ar: 'د. حسان شمسي باشا', fr: 'Dr. Hassan Shamsi Pasha', en: 'Dr. Hassan Shamsi Pasha' },
      { ar: 'د. زهير الكرمي', fr: 'Dr. Zuhair Al-Karmi', en: 'Dr. Zuhair Al-Karmi' },
      { ar: 'د. محمد علي البار', fr: 'Dr. M. A. Al-Bar', en: 'Dr. M. A. Al-Bar' },
    ],
    era: { ar: 'المكتبة الطبية والصحية', fr: 'Sciences Médicales', en: 'Medical Sciences' },
    topics: ['الوقاية الطبية', 'وظائف الأعضاء', 'التغذية الصحية', 'الصحة العامة', 'الإسعاف الطبي'],
  },
  {
    category: 'engineering',
    authorTag: 'other',
    label: { ar: 'الهندسة والتقنية', fr: 'Ingénierie & Technologie', en: 'Engineering & Tech' },
    titlesAr: [
      'أصول الهندسة المدنية والعمارة المستدامة',
      'الأنظمة الكهربائية والطاقات المتجددة',
      'هندسة البرمجيات وهيكلة البيانات',
      'مبادئ الهندسة الميكانيكية والتحكم الآلي',
      'إدارة المشاريع الهندسية وضبط المواصفات',
      'العمارة الإسلامية والهندسة البيئية',
    ],
    titlesFr: [
      'Génie civil et architecture durable',
      'Génie électrique et énergies renouvelables',
      'Génie logiciel et structures de données',
      'Mécanique appliquée et automatisation',
      'Maîtrise d’œuvre et gestion de projets techniques',
      'Architecture islamique et génie climatique',
    ],
    titlesEn: [
      'Civil Engineering and Sustainable Design',
      'Electrical Systems and Renewable Energy',
      'Software Engineering and Data Structures',
      'Mechanical Engineering and Control Systems',
      'Engineering Project Management',
      'Islamic Architecture and Environmental Design',
    ],
    authors: [
      { ar: 'م. يحيى وزيري', fr: 'Ing. Yahya Waziri', en: 'Eng. Yahya Waziri' },
      { ar: 'د. نبيل علي', fr: 'Dr. Nabil Ali', en: 'Dr. Nabil Ali' },
      { ar: 'د. شريف فتحي', fr: 'Dr. Sherif Fathy', en: 'Dr. Sherif Fathy' },
    ],
    era: { ar: 'المكتبة الهندسية والتقنية', fr: 'Ingénierie', en: 'Engineering' },
    topics: ['التصميم الإنشائي', 'الطاقة النظيفة', 'الخوارزميات', 'الجودة الهندسية', 'التطبيقات الصناعية'],
  },
  {
    category: 'sciences',
    authorTag: 'other',
    label: { ar: 'العلوم البحتة والفلك', fr: 'Sciences Exactes', en: 'Pure Sciences' },
    titlesAr: [
      'مبادئ الفيزياء الكلاسيكية والحديثة',
      'الكيمياء العامة وتفاعلات المادة',
      'الرياضيات التطبيقية والجبر الخطي',
      'علم الفلك والكونيات ورصد الأجرام',
      'علم الأحياء الدقيقة والوراثة',
    ],
    titlesFr: [
      'Physique générale et mécanique moderne',
      'Chimie organique et minérale',
      'Mathématiques appliquées et algèbre',
      'Astronomie, astrophysique et observation céleste',
      'Biologie moléculaire et génétique',
    ],
    titlesEn: [
      'Classical and Modern Physics Principles',
      'General and Organic Chemistry',
      'Applied Mathematics and Linear Algebra',
      'Astronomy and Celestial Mechanics',
      'Microbiology and Molecular Genetics',
    ],
    authors: [
      { ar: 'د. أحمد زويل', fr: 'Dr. Ahmed Zewail', en: 'Dr. Ahmed Zewail' },
      { ar: 'د. مصطفى مشرفة', fr: 'Dr. Moustafa Mosharafa', en: 'Dr. Moustafa Mosharafa' },
      { ar: 'د. عبد الحليم منتصر', fr: 'Dr. Abdel-Halim Montaser', en: 'Dr. Abdel-Halim Montaser' },
    ],
    era: { ar: 'مكتبة العلوم الأساسية', fr: 'Sciences Exactes', en: 'Exact Sciences' },
    topics: ['القوانين الفيزيائية', 'التوازن الكيميائي', 'التحليل الرياضي', 'رصد الكواكب', 'الخلية الحية'],
  },
  {
    category: 'law',
    authorTag: 'other',
    label: { ar: 'القانون والتشريع', fr: 'Droit & Législation', en: 'Law & Legislation' },
    titlesAr: [
      'المدخل للعلوم القانونية ونظرية الحق',
      'القانون المدني والالتزامات التعاقدية',
      'القانون التجاري والشركات التجارية',
      'القانون الدستوري والمؤسسات القضائية',
      'القانون الدولي العام والمنظمات الدولية',
    ],
    titlesFr: [
      'Introduction générale à l’étude du droit',
      'Droit civil et théorie des obligations',
      'Droit commercial et droit des sociétés',
      'Droit constitutionnel et justice',
      'Droit international public',
    ],
    titlesEn: [
      'Introduction to Legal Studies and Rights',
      'Civil Law and Contractual Obligations',
      'Commercial and Corporate Law',
      'Constitutional Law and Judicial Systems',
      'Public International Law',
    ],
    authors: [
      { ar: 'د. عبد الرزاق السنهوري', fr: 'Dr. A. Al-Sanhuri', en: 'Dr. A. Al-Sanhuri' },
      { ar: 'د. سليمان مرقس', fr: 'Dr. Sulaiman Morqos', en: 'Dr. Sulaiman Morqos' },
    ],
    era: { ar: 'المكتبة القانونية', fr: 'Sciences Juridiques', en: 'Legal Studies' },
    topics: ['النظرية العامة للقانون', 'العقود المدنية', 'الاختصاص القضائي', 'التحكيم التجاري', 'الضمانات الدستورية'],
  },
  {
    category: 'literature_novels',
    authorTag: 'other',
    label: { ar: 'الأدب والروايات النثرية', fr: 'Littérature & Romans', en: 'Prose & Novels' },
    titlesAr: [
      'الرواية التاريخية في الأدب العربي',
      'في أصول النقد الأدبي وبلاغة النثر',
      'رواية: نداء الحرية وبناء الوطن',
      'مقالات في البيان وأساليب الكتابة الأدبية',
      'مختارات من السير والرحلات العربية',
    ],
    titlesFr: [
      'Le roman historique dans la littérature arabe',
      'Critique littéraire et stylistique de la prose',
      'Roman : L’éveil de la mémoire et de la terre',
      'Essais sur l’art d’écrire et la rhétorique',
      'Récits de voyageurs et chroniques arabes',
    ],
    titlesEn: [
      'The Historical Novel in Arabic Letters',
      'Literary Criticism and Prose Aesthetics',
      'Novel: Voices of Steadfast Heritage',
      'Essays on Rhetoric and Creative Prose',
      'Anthology of Classic Travel Chronicles',
    ],
    authors: [
      { ar: 'الأديب مصطفى صادق الرافعي', fr: 'M. S. Al-Rafi’i', en: 'M. S. Al-Rafi’i' },
      { ar: 'الأديب علي الطنطاوي', fr: 'Cheikh Ali Al-Tantawi', en: 'Ali Al-Tantawi' },
      { ar: 'الأديب مالك بن نبي', fr: 'Malek Bennabi', en: 'Malek Bennabi' },
      { ar: 'الطاهر وطار', fr: 'Tahar Ouettar', en: 'Tahar Ouettar' },
    ],
    era: { ar: 'الأدب والنثر والرواية', fr: 'Littérature & Prose', en: 'Literature & Novels' },
    topics: ['السرد الروائي', 'النقد البلاغي', 'أدب الرحلات', 'البناء الدرامي', 'جماليات التعبير'],
  },
  {
    category: 'journalism',
    authorTag: 'other',
    label: { ar: 'المقالات والصحافة والإعلام', fr: 'Journalisme & Essais', en: 'Journalism & Media' },
    titlesAr: [
      'فن التحرير الصحفي والمقال التحليلي',
      'أخلاقيات الإعلام والمصداقية الخبرية',
      'الصحافة الاستقصائية وصناعة التحقيق',
      'الإعلام الرقمي وإدارة المنصات الإخبارية',
      'المقالة الفكرية في الصحافة العربية المعاصرة',
    ],
    titlesFr: [
      'Rédaction journalistique et presse analytique',
      'Déontologie des médias et vérification des faits',
      'Journalisme d’investigation et grands reportages',
      'Médias numériques et rédaction en ligne',
      'La chronique intellectuelle dans la presse arabe',
    ],
    titlesEn: [
      'Journalistic Writing and Editorial Analysis',
      'Media Ethics and Fact-Checking Standards',
      'Investigative Reporting and Field Craft',
      'Digital Journalism and Newsroom Workflows',
      'Opinion Essays in Contemporary Media',
    ],
    authors: [
      { ar: 'د. صليب بطرس', fr: 'Dr. Salib Boutros', en: 'Dr. Salib Boutros' },
      { ar: 'د. فاروق أبو زيد', fr: 'Dr. Farouk Abou Zeid', en: 'Dr. Farouk Abou Zeid' },
      { ar: 'أ. فهمي هويدي', fr: 'Fahmi Howeidi', en: 'Fahmi Howeidi' },
    ],
    era: { ar: 'الصحافة وفنون الإعلام', fr: 'Presse & Médias', en: 'Journalism' },
    topics: ['التحرير الخبري', 'التحقيق الصحفي', 'أخلاقيات النشر', 'الإعلام الجديد', 'تحليل الرأي'],
  },
  {
    category: 'tafsir',
    authorTag: 'tafsir_scholars',
    label: { ar: 'علوم القرآن والتفسير', fr: 'Exégèse & Sciences Coraniques', en: 'Quran & Tafsir' },
    titlesAr: [
      'منهجية التدبر في آيات القرآن الكريم',
      'مباحث في علوم القرآن وأسباب النزول',
      'إعجاز البيان القرآني ودلالات الألفاظ',
      'اللطائف البلاغية في قصص القرآن',
    ],
    titlesFr: [
      'Méthodologie de méditation du Saint Coran',
      'Sciences coraniques et contextes de révélation',
      'Éloquence coranique et sémantique',
      'Leçons tirées des récits prophétiques du Coran',
    ],
    titlesEn: [
      'Methodology of Reflecting on the Quran',
      'Quranic Sciences and Occasions of Revelation',
      'Linguistic Eloquence in the Noble Quran',
      'Moral Insights from Quranic Narratives',
    ],
    authors: [
      { ar: 'الإمام ابن كثير (دراسات)', fr: 'Études Ibn Kathir', en: 'Ibn Kathir Studies' },
      { ar: 'الشيخ محمد متولي الشعراوي', fr: 'Cheikh Al-Shaarawi', en: 'Sheikh Al-Shaarawi' },
      { ar: 'د. فاضل صالح السامرائي', fr: 'Dr. Fadel Al-Samarrai', en: 'Dr. Fadel Al-Samarrai' },
    ],
    era: { ar: 'المكتبة القرآنية', fr: 'Études Coraniques', en: 'Quranic Library' },
    topics: ['أسباب النزول', 'البيان القرآني', 'المكي والمدني', 'الوقف والابتداء', 'الموضوعات القرآنية'],
  },
  {
    category: 'hadith',
    authorTag: 'kutub_sittah',
    label: { ar: 'الحديث ومصطلحه', fr: 'Hadith & Terminologie', en: 'Hadith Sciences' },
    titlesAr: [
      'دراسات في أصول مصطلح الحديث والعلل',
      'شروح مختارات من الجوامع الصحاح',
      'السنة النبوية ومنهج التثبت في الرواية',
      'رياض القلوب من جوامع الكلم النبوي',
    ],
    titlesFr: [
      'Sciences du Hadith et critique des chaînes',
      'Commentaires choisis des recueils authentiques',
      'Méthodologie de vérification dans la Sunna',
      'Perles des paroles prophétiques concises',
    ],
    titlesEn: [
      'Principles of Hadith Authentication',
      'Selected Commentaries on Sahih Collections',
      'Preservation Methodology in Prophetic Sunnah',
      'Gems of Concise Prophetic Wisdom',
    ],
    authors: [
      { ar: 'الحافظ ابن حجر العسقلاني (مختارات)', fr: 'Ibn Hajar Al-Asqalani', en: 'Ibn Hajar Al-Asqalani' },
      { ar: 'الإمام النووي (دراسات)', fr: 'Imam Al-Nawawi', en: 'Imam Al-Nawawi' },
      { ar: 'الشيخ محمد ناصر الدين الألباني', fr: 'Cheikh Al-Albani', en: 'Sheikh Al-Albani' },
    ],
    era: { ar: 'السنة النبوية وعلومها', fr: 'Sciences du Hadith', en: 'Hadith Library' },
    topics: ['الجرح والتعديل', 'علوم الإسناد', 'فقه الحديث', 'جوامع الكلم', 'تخريج الأحاديث'],
  },
  {
    category: 'aqidah',
    authorTag: 'ibn_taymiyyah',
    label: { ar: 'العقيدة الإسلامية', fr: 'Dogme & Tawhid', en: 'Islamic Creed' },
    titlesAr: [
      'مباحث في توحيد الأسماء والصفات',
      'عقيدة أهل السنة ومنهج الوسطية',
      'البراهين العقلية والفطرية على الإيمان',
      'فقه الإيمان واليقين في مواجهة الشبهات',
    ],
    titlesFr: [
      'Études sur le Tawhid et les Noms divins',
      'Le juste milieu dans la croyance authentique',
      'Preuves rationnelles et naturelles de la foi',
      'Certitude de la foi et réponses aux doutes',
    ],
    titlesEn: [
      'Studies in Divine Names and Attributes',
      'Balanced Creed in Classical Scholarship',
      'Rational and Innate Foundations of Faith',
      'Certainty of Belief and Intellectual Clarity',
    ],
    authors: [
      { ar: 'شيخ الإسلام ابن تيمية (شروح)', fr: 'Ibn Taymiyyah (Études)', en: 'Ibn Taymiyyah (Studies)' },
      { ar: 'الشيخ صالح الفوزان', fr: 'Cheikh Saleh Al-Fawzan', en: 'Sheikh Saleh Al-Fawzan' },
    ],
    era: { ar: 'العقيدة والتوحيد', fr: 'Aqidah', en: 'Creed' },
    topics: ['التوحيد الخالص', 'الأسماء الحسنى', 'الوسطية', 'حفظ الفطرة', 'أصول الإيمان'],
  },
  {
    category: 'fiqh',
    authorTag: 'al_fawzan',
    label: { ar: 'الفقه وأصوله', fr: 'Fiqh & Jurisprudence', en: 'Fiqh & Usul' },
    titlesAr: [
      'القواعد الفقهية وتطبيقاتها المعاصرة',
      'فقه المعاملات المالية المعاصرة',
      'فقه الأسرة والأحوال الشخصية',
      'مقاصد الشريعة الإسلامية ومصالح العباد',
    ],
    titlesFr: [
      'Maximes juridiques islamiques et applications',
      'Jurisprudence des transactions financières',
      'Droit familial islamique comparé',
      'Les finalités supérieures de la Charia (Maqasid)',
    ],
    titlesEn: [
      'Islamic Legal Maxims and Modern Applications',
      'Jurisprudence of Contemporary Transactions',
      'Comparative Family Jurisprudence',
      'Higher Objectives of Islamic Law (Maqasid)',
    ],
    authors: [
      { ar: 'د. وهبة الزحيلي', fr: 'Dr. Wahba Al-Zuhayli', en: 'Dr. Wahba Al-Zuhayli' },
      { ar: 'د. مصطفى الزرقا', fr: 'Dr. Mustafa Al-Zarqa', en: 'Dr. Mustafa Al-Zarqa' },
      { ar: 'الإمام الشاطبي (مقاصد)', fr: 'Imam Al-Shatibi', en: 'Imam Al-Shatibi' },
    ],
    era: { ar: 'الفقه ومقاصد الشريعة', fr: 'Fiqh', en: 'Jurisprudence' },
    topics: ['القواعد الخمس الكبرى', 'مقاصد الشريعة', 'فقه العبادات', 'فقه المعاملات', 'الاجتهاد الجماعي'],
  },
  {
    category: 'seerah',
    authorTag: 'history_scholars',
    label: { ar: 'السيرة والشمائل النبوية', fr: 'Sîra Prophétique', en: 'Prophetic Seerah' },
    titlesAr: [
      'فقه السيرة النبوية والدروس الحضارية',
      'الشمائل المحمدية ومكارم الأخلاق',
      'التخطيط النبوي في الهجرة وبناء المدينة',
      'المعاملات الإنسانية في هدي النبي ﷺ',
    ],
    titlesFr: [
      'Leçons civilisationnelles de la Sîra du Prophète ﷺ',
      'Les nobles qualités du Prophète Mohammed ﷺ',
      'Stratégie de l’Hégire et édification de Médine',
      'Relations humaines dans la tradition prophétique',
    ],
    titlesEn: [
      'Civilizational Lessons from the Seerah',
      'The Noble Character of the Prophet ﷺ',
      'Migration Strategy and Building Madinah',
      'Humanitarian Ethics in Prophetic Conduct',
    ],
    authors: [
      { ar: 'الشيخ محمد الغزالي (فقه السيرة)', fr: 'Cheikh M. Al-Ghazali', en: 'Sheikh M. Al-Ghazali' },
      { ar: 'الشيخ صفي الرحمن المباركفوري', fr: 'S. Al-Mubarakpuri', en: 'S. Al-Mubarakpuri' },
    ],
    era: { ar: 'السيرة والتاريخ النبوي', fr: 'Sîra', en: 'Seerah' },
    topics: ['بناء الدولة المدنية', 'الرحمة النبوية', 'مواقف السيرة', 'صحيفة المدينة', 'الشمائل'],
  },
  {
    category: 'history',
    authorTag: 'history_scholars',
    label: { ar: 'التاريخ والحضارات', fr: 'Histoire & Civilisations', en: 'History' },
    titlesAr: [
      'تاريخ الحضارة الإسلامية وإسهاماتها العلمية',
      'تاريخ المغرب العربي والجزائر عبر العصور',
      'صفحات مشرقة من تاريخ الأندلس',
      'موسوعة الفتوحات وبناء المدن الإسلامية',
    ],
    titlesFr: [
      'Histoire de la civilisation islamique et des sciences',
      'Histoire du Maghreb et de l’Algérie à travers les âges',
      'Pages lumineuses de l’Andalousie savante',
      'Essor des cités historiques et centres du savoir',
    ],
    titlesEn: [
      'History of Islamic Civilization and Science',
      'History of the Maghreb and Algeria Through Ages',
      'Luminous Chapters of Andalusian Scholarship',
      'Historic Cities and Centers of Learning',
    ],
    authors: [
      { ar: 'مبارك الميلي (تاريخ الجزائر)', fr: 'Mubarak Al-Mili', en: 'Mubarak Al-Mili' },
      { ar: 'الشيخ عبد الرحمن الجيلالي', fr: 'A. Al-Jilali', en: 'A. Al-Jilali' },
      { ar: 'د. علي محمد الصلابي', fr: 'Dr. Ali Al-Sallabi', en: 'Dr. Ali Al-Sallabi' },
    ],
    era: { ar: 'التاريخ والتراث الحضاري', fr: 'Histoire', en: 'World History' },
    topics: ['الحضارة الأندلسية', 'تاريخ الجزائر', 'بيوت الحكمة', 'التبادل العلمي', 'التراث المعماري'],
  },
  {
    category: 'tazkiyah',
    authorTag: 'ibn_qayyim',
    label: { ar: 'تزكية النفس والأخلاق', fr: 'Spiritualité & Éthique', en: 'Purification & Ethics' },
    titlesAr: [
      'مدارج التزكية ومنازل السائرين إلى الله',
      'تهذيب الأخلاق وبناء القلب السليم',
      'مقامات الصبر والرضا والشكر في القرآن',
      'أدب الطلب ومجالس الحكمة والسكينة',
    ],
    titlesFr: [
      'Les étapes de la purification spirituelle',
      'Éducation du caractère et sérénité du cœur',
      'Les stations de la patience et de la gratitude',
      'Éthique de l’étudiant et quête de sagesse',
    ],
    titlesEn: [
      'Stages of Spiritual Purification',
      'Refining Character and Peace of Heart',
      'Stations of Patience, Gratitude and Trust',
      'Etiquette of Seeking Knowledge and Wisdom',
    ],
    authors: [
      { ar: 'الإمام ابن قيم الجوزية', fr: 'Ibn Qayyim Al-Jawziyya', en: 'Ibn Qayyim Al-Jawziyya' },
      { ar: 'الإمام أبو حامد الغزالي (إحياء)', fr: 'Imam Al-Ghazali', en: 'Imam Al-Ghazali' },
    ],
    era: { ar: 'التربية الروحية والأخلاقية', fr: 'Spiritualité', en: 'Ethics & Spirit' },
    topics: ['تزكية القلب', 'الصدق والإخلاص', 'السكينة الروحية', 'الأخلاق الحميدة', 'محاسبة النفس'],
  },
];

const SERIES_SUBTITLES_AR = [
  'المدخل التأصيلي',
  'الموسوعة التحليلية',
  'الدليل التطبيقي المعاصر',
  'المناهج والنظريات المتقدمة',
  'دراسات مقارنة وحالات ميدانية',
  'المرجع الأكاديمي الجامعي',
  'خلاصة الأبحاث المحكّمة',
  'المعجم التخصصي الميسّر',
  'قراءات منهجية وتوجيهات عملية',
  'الإصدار المرجعي الشامل',
];

const SERIES_SUBTITLES_FR = [
  'Fondements théoriques',
  'Encyclopédie analytique',
  'Guide pratique contemporain',
  'Approches et méthodes avancées',
  'Études comparées et cas réels',
  'Référence universitaire',
  'Synthèse des recherches',
  'Précis thématique structuré',
  'Lectures méthodologiques',
  'Édition de référence complète',
];

const SERIES_SUBTITLES_EN = [
  'Foundational Principles',
  'Analytical Compendium',
  'Contemporary Applied Guide',
  'Advanced Frameworks & Methods',
  'Comparative Case Studies',
  'Academic University Reference',
  'Peer-Reviewed Synthesis',
  'Structured Thematic Handbook',
  'Methodological Readings',
  'Comprehensive Reference Edition',
];

const VOLUME_EDITIONS_AR = ['الجزء الأول', 'الجزء الثاني', 'الجزء الثالث', 'الطبعة المنقحة', 'المجلد الجامع'];
const VOLUME_EDITIONS_FR = ['Tome I', 'Tome II', 'Tome III', 'Édition révisée', 'Volume intégral'];
const VOLUME_EDITIONS_EN = ['Volume I', 'Volume II', 'Volume III', 'Revised Edition', 'Complete Volume'];

function generateCatalogBooks(totalTarget = 10000): IslamicBook[] {
  const result: IslamicBook[] = new Array(totalTarget);
  const bpCount = DOMAIN_BLUEPRINTS.length;

  for (let i = 0; i < totalTarget; i++) {
    const bp = DOMAIN_BLUEPRINTS[i % bpCount];
    const cycle = Math.floor(i / bpCount);
    const titleIdx = cycle % bp.titlesAr.length;
    const authorIdx = (cycle + Math.floor(cycle / bp.titlesAr.length)) % bp.authors.length;
    const subIdx = Math.floor(cycle / bp.titlesAr.length) % SERIES_SUBTITLES_AR.length;
    const volIdx = Math.floor(cycle / (bp.titlesAr.length * SERIES_SUBTITLES_AR.length)) % VOLUME_EDITIONS_AR.length;
    const topicA = bp.topics[cycle % bp.topics.length];
    const topicB = bp.topics[(cycle + 1) % bp.topics.length];
    const bookSerial = i + 1;

    const author = bp.authors[authorIdx];
    const arTitle = `${bp.titlesAr[titleIdx]} — ${SERIES_SUBTITLES_AR[subIdx]} (${VOLUME_EDITIONS_AR[volIdx]} · رقم ${bookSerial})`;
    const frTitle = `${bp.titlesFr[titleIdx]} — ${SERIES_SUBTITLES_FR[subIdx]} (${VOLUME_EDITIONS_FR[volIdx]} #${bookSerial})`;
    const enTitle = `${bp.titlesEn[titleIdx]} — ${SERIES_SUBTITLES_EN[subIdx]} (${VOLUME_EDITIONS_EN[volIdx]} #${bookSerial})`;

    const pagesCount = 180 + ((i * 37) % 340);

    result[i] = {
      id: `cat10k-${bp.category}-${bookSerial}`,
      category: bp.category,
      authorTag: bp.authorTag,
      title: { ar: arTitle, fr: frTitle, en: enTitle },
      author,
      era: {
        ar: `${bp.era.ar} · ${bp.label.ar}`,
        fr: `${bp.era.fr} · ${bp.label.fr}`,
        en: `${bp.era.en} · ${bp.label.en}`,
      },
      summary: {
        ar: `مرجع متخصص في ${bp.label.ar} يتناول محاور ${topicA} و${topicB} بأسلوب علمي موثق وتطبيقات عملية واضحة.`,
        fr: `Ouvrage spécialisé en ${bp.label.fr} explorant ${topicA} et ${topicB} avec rigueur académique.`,
        en: `Specialized reference in ${bp.label.en} covering ${topicA} and ${topicB} with structured academic clarity.`,
      },
      volumesLabel: {
        ar: `${pagesCount} صفحة · ${VOLUME_EDITIONS_AR[volIdx]}`,
        fr: `${pagesCount} pages · ${VOLUME_EDITIONS_FR[volIdx]}`,
        en: `${pagesCount} pages · ${VOLUME_EDITIONS_EN[volIdx]}`,
      },
      chapters: [
        {
          id: `cat10k-${bookSerial}-ch1`,
          title: {
            ar: `الباب الأول: مدخل إلى ${topicA} في ${bp.label.ar}`,
            fr: `Chapitre 1 : Fondements en ${bp.label.fr}`,
            en: `Chapter 1: Core Concepts in ${bp.label.en}`,
          },
          excerpt: {
            ar: `يقدّم هذا الكتاب ضمن سلسلة «${bp.label.ar}» عرضاً منهجياً لمفاهيم ${topicA} وعلاقتها الوثيقة بـ ${topicB}. يعتمد المؤلف ${author.ar} تقسيماً علمياً يوازن بين التأصيل النظري والشواهد الواقعية والنماذج الميدانية، ليكون دليلاً عملياً للباحثين والطلبة والمهتمين بتطوير معارفهم التخصصية.`,
            fr: `Dans ce volume de la collection ${bp.label.fr}, ${author.fr} expose de manière structurée les principes essentiels reliant ${topicA} et ${topicB}, enrichis d'exemples concrets et d'analyses méthodiques adaptées aux étudiants et praticiens.`,
            en: `In this volume from the ${bp.label.en} collection, ${author.en} presents a clear, rigorous framework connecting ${topicA} and ${topicB}, reinforced with practical models and structured analysis for students and specialists.`,
          },
          keyBenefits: {
            ar: [
              `تأصيل علمي دقيق لمحاور ${topicA}.`,
              `ربط منهجي بين النظريات والواقع في مجال ${bp.label.ar}.`,
              `خلاصات مركّزة للمراجعة والتطبيق الميداني.`,
            ],
            fr: [
              `Synthèse rigoureuse des concepts clés en ${bp.label.fr}.`,
              `Lien direct entre théorie académique et application pratique.`,
              `Fiches récapitulatives claires pour l'étude et la révision.`,
            ],
            en: [
              `Rigorous synthesis of core frameworks in ${bp.label.en}.`,
              `Clear bridge between academic theory and real-world practice.`,
              `Structured takeaways designed for rapid review and mastery.`,
            ],
          },
        },
        {
          id: `cat10k-${bookSerial}-ch2`,
          title: {
            ar: `الباب الثاني: تطبيقات ${topicB} والمنهجية العملية`,
            fr: `Chapitre 2 : Applications pratiques et méthodologie`,
            en: `Chapter 2: Applied Methodology & Case Framework`,
          },
          excerpt: {
            ar: `ينتقل هذا الفصل إلى الجوانب التطبيقية المتقدمة في ${topicB}، حيث يستعرض الأدوات التحليلية ومعايير القياس والجودة المعمول بها في الأبحاث المعاصرة في ${bp.label.ar}، مع خطوات إجرائية تساعد القارئ على استثمار المعرفة وتحويلها إلى مهارات ملموسة.`,
            fr: `Ce chapitre approfondit les aspects appliqués et les outils d'évaluation contemporains en ${bp.label.fr}, offrant des repères pratiques pour transformer les connaissances en compétences durables.`,
            en: `This chapter examines advanced applied methods and evaluation benchmarks in ${bp.label.en}, guiding readers to translate theoretical insights into practical execution.`,
          },
          keyBenefits: {
            ar: [
              `خطوات إجرائية منظمة للتطبيق في ${topicB}.`,
              'معايير عملية للتقويم والتحليل الموضوعي.',
            ],
            fr: [
              'Démarche étape par étape pour la mise en pratique.',
              'Critères objectifs d’analyse et d’évaluation.',
            ],
            en: [
              'Step-by-step framework for practical implementation.',
              'Objective criteria for evaluation and analysis.',
            ],
          },
        },
      ],
    };
  }

  return result;
}

export const CATALOG_10K_BOOKS: IslamicBook[] = generateCatalogBooks(10000);
