import { JobCategory, JobWorkMode } from '../firebase';
import { Language } from '../types';

export interface CuratedJobItem {
  id: string;
  title: Record<Language, string>;
  company: Record<Language, string>;
  category: JobCategory;
  workMode: JobWorkMode;
  location: Record<Language, string>;
  salaryLabel: Record<Language, string>;
  description: Record<Language, string>;
  requirements: Record<Language, string[]>;
  contactInfo: string;
  postedLabel: Record<Language, string>;
}

export interface OfficialCareerPortal {
  id: string;
  name: Record<Language, string>;
  country: Record<Language, string>;
  summary: Record<Language, string>;
  url: string;
  tag: Record<Language, string>;
}

export interface HalalWorkGuideline {
  id: string;
  title: Record<Language, string>;
  body: Record<Language, string>;
  evidence: Record<Language, string>;
}

export const OFFICIAL_CAREER_PORTALS: OfficialCareerPortal[] = [
  {
    id: 'portal-anem',
    name: {
      ar: 'الوكالة الوطنية للتشغيل (ANEM - منحة وعروض العمل)',
      fr: 'ANEM Algérie (Agence Nationale de l’Emploi)',
      en: 'ANEM Algeria National Employment Portal',
    },
    country: { ar: 'الجزائر (الولايات الـ 69)', fr: 'Algérie', en: 'Algeria' },
    summary: {
      ar: 'البوابة الرسمية لعروض التشغيل الوطنية والتكوين المهني وتجديد التسجيل لطالبي العمل عبر كل الولايات.',
      fr: 'Portail officiel national des offres d’emploi et d’inscription en Algérie.',
      en: 'Official national employment agency listings and job seeker registration in Algeria.',
    },
    url: 'https://www.anem.dz',
    tag: { ar: 'رسمي ومجاني', fr: 'Officiel', en: 'Official' },
  },
  {
    id: 'portal-concours-dz',
    name: {
      ar: 'المديرية العامة للوظيفة العمومية (مسابقات التوظيف)',
      fr: 'Fonction Publique Algérie (Concours)',
      en: 'Algerian Civil Service Competitions',
    },
    country: { ar: 'الجزائر', fr: 'Algérie', en: 'Algeria' },
    summary: {
      ar: 'إعلانات مسابقات التوظيف الإدارية والتعليمية والصحية والشؤون الدينية في المؤسسات العمومية.',
      fr: 'Avis officiels de concours de recrutement dans le secteur public.',
      en: 'Public sector recruitment announcements for education, health, and civil roles.',
    },
    url: 'https://concours.dgfp.gov.dz',
    tag: { ar: 'الوظيف العمومي', fr: 'Secteur Public', en: 'Civil Service' },
  },
  {
    id: 'portal-mostaql',
    name: {
      ar: 'منصة مستقل وبعيد للعمل الحر عن بُعد',
      fr: 'Mostaql & Baaeed (Travail à distance)',
      en: 'Mostaql & Baaeed Arab Remote Careers',
    },
    country: { ar: 'العالم العربي / عن بُعد', fr: 'Monde Arabe / Remote', en: 'Arab World / Remote' },
    summary: {
      ar: 'فرص عمل عن بُعد ومشاريع حرة في البرمجة، التصميم، الترجمة، التعليم والتسويق الرقمي.',
      fr: 'Projets freelance et emplois à distance en arabe et international.',
      en: 'Verified remote jobs and freelance contracts across Arab and global teams.',
    },
    url: 'https://baaeed.com',
    tag: { ar: 'عمل عن بُعد', fr: 'Télétravail', en: 'Remote Work' },
  },
  {
    id: 'portal-bayt',
    name: {
      ar: 'بوابة بيت.كوم للتوظيف في الوطن العربي والخليج',
      fr: 'Bayt.com (Emplois Monde Arabe)',
      en: 'Bayt.com Middle East & North Africa Jobs',
    },
    country: { ar: 'شمال أفريقيا والخليج', fr: 'MENA', en: 'MENA Region' },
    summary: {
      ar: 'آلاف الوظائف في الهندسة، المحاسبة، التعليم، الصحة والإدارة مع بناء السيرة الذاتية.',
      fr: 'Milliers d’offres d’emploi dans la région MENA.',
      en: 'Thousands of openings in engineering, finance, healthcare, and education.',
    },
    url: 'https://www.bayt.com',
    tag: { ar: 'إقليمي ودولي', fr: 'Régional', en: 'Regional' },
  },
];

export const CURATED_HALAL_JOBS: CuratedJobItem[] = [
  {
    id: 'job-quran-teacher-online',
    title: {
      ar: 'معلم / معلمة تحفيظ القرآن الكريم والتجويد عن بُعد',
      fr: 'Enseignant(e) de Coran et Tajwid à distance',
      en: 'Remote Quran & Tajweed Instructor',
    },
    company: {
      ar: 'أكاديمية النور للقرآن والسنة',
      fr: 'Académie An-Nour',
      en: 'An-Nour Quran Academy',
    },
    category: 'education',
    workMode: 'remote',
    location: { ar: 'عن بُعد — جميع الدول والولايات', fr: 'À distance', en: 'Remote — Worldwide' },
    salaryLabel: { ar: 'مكافأة شهرية مجزية بالساعة', fr: 'Rémunération horaire attractive', en: 'Competitive hourly pay' },
    description: {
      ar: 'تدريس حلقات تحفيظ القرآن الكريم برواية ورش وحفص وتصحيح التلاوة للناشئة والكبار عبر الإنترنت وفق جدول مرن.',
      fr: 'Enseignement du Saint Coran (Warsh et Hafs) et correction du Tajwid en ligne.',
      en: 'Teach Quran memorization (Warsh & Hafs) and Tajweed recitation online with flexible hours.',
    },
    requirements: {
      ar: [
        'إتقان أحكام التجويد (ويُفضّل المجاز أو الحافظ لكتاب الله).',
        'اتصال إنترنت مستقر وميكروفون واضح.',
        'أسلوب تربوي لطيف وصبر في التعليم.',
      ],
      fr: [
        'Maîtrise des règles du Tajwid.',
        'Connexion Internet stable et bon sens pédagogique.',
      ],
      en: [
        'Strong command of Tajweed rules (Ijazah preferred).',
        'Stable internet connection and patient teaching style.',
      ],
    },
    contactInfo: 'careers@annour-quran.example · يُرجى إرسال السيرة الذاتية المختصرة',
    postedLabel: { ar: 'مُحدّث اليوم', fr: 'Mis à jour aujourd’hui', en: 'Updated today' },
  },
  {
    id: 'job-frontend-react-dz',
    title: {
      ar: 'مطور واجهات ويب وتطبيقات (React / TypeScript)',
      fr: 'Développeur Frontend React / TypeScript',
      en: 'Frontend React / TypeScript Developer',
    },
    company: {
      ar: 'مؤسسة المعالم للحلول الرقمية',
      fr: 'Maalem Digital Solutions',
      en: 'Maalem Digital Solutions',
    },
    category: 'tech',
    workMode: 'hybrid',
    location: { ar: 'الجزائر العاصمة / تبسة / عن بُعد', fr: 'Alger / Tébessa / Hybride', en: 'Algiers / Hybrid' },
    salaryLabel: { ar: '٩٠٬٠٠٠ – ١٦٠٬٠٠٠ دج / شهرياً', fr: '90 000 – 160 000 DA / mois', en: '90,000 – 160,000 DZD / mo' },
    description: {
      ar: 'تطوير واجهات مواقع وتطبيقات خدمية وتعليمية نظيفة عالية الأداء وسريعة الاستجابة باللغة العربية واللغات الأجنبية.',
      fr: 'Développement d’interfaces web modernes, accessibles et multilingues.',
      en: 'Build responsive multilingual web apps and educational platforms using React and TypeScript.',
    },
    requirements: {
      ar: [
        'خبرة عملية في React وTypeScript وTailwind CSS.',
        'إتقان دعم اللغة العربية RTL والهواتف الذكية.',
        'الالتزام بالمواعيد وجودة الشيفرة البرمجية.',
      ],
      fr: [
        'Expérience confirmée en React, TypeScript et Tailwind CSS.',
        'Maîtrise du design responsive et RTL.',
      ],
      en: [
        'Hands-on React, TypeScript, and Tailwind CSS experience.',
        'Strong RTL layout and mobile responsiveness discipline.',
      ],
    },
    contactInfo: 'dev-jobs@maalem-tech.example',
    postedLabel: { ar: 'متاح للتقديم', fr: 'Ouvert', en: 'Open now' },
  },
  {
    id: 'job-arabic-proofreader',
    title: {
      ar: 'مدقق لغوي ومحرر محتوى إسلامي وثقافي',
      fr: 'Correcteur linguistique arabe & rédacteur',
      en: 'Arabic Proofreader & Islamic Content Editor',
    },
    company: {
      ar: 'دار البيان للنشر والبحوث',
      fr: 'Dar Al-Bayan Éditions',
      en: 'Dar Al-Bayan Publishing',
    },
    category: 'education',
    workMode: 'freelance',
    location: { ar: 'عمل حر — عن بُعد بالكامل', fr: 'Freelance à distance', en: '100% Freelance Remote' },
    salaryLabel: { ar: 'حسب المقال أو الكتاب', fr: 'Par article ou ouvrage', en: 'Per article or manuscript' },
    description: {
      ar: 'مراجعة الكتيبات الإسلامية والمقالات التربوية وضبط النصوص بالشكل وتخريج الأحاديث من مصادرها الموثوقة.',
      fr: 'Révision orthographique, vocalisation arabe et vérification des sources.',
      en: 'Proofread Islamic booklets, check diacritics, and verify hadith/book citations.',
    },
    requirements: {
      ar: [
        'إلمام متين بالنحو والإملاء وعلامات الترقيم.',
        'القدرة على التحقق من صحة النصوص الشرعية والتراثية.',
      ],
      fr: [
        'Excellente maîtrise de la grammaire arabe.',
        'Rigueur scientifique et vérification des références.',
      ],
      en: [
        'Mastery of Arabic grammar and orthography.',
        'Careful verification of scholarly references.',
      ],
    },
    contactInfo: 'editorial@daralbayan.example',
    postedLabel: { ar: 'تقديم مفتوح', fr: 'Candidature ouverte', en: 'Open' },
  },
  {
    id: 'job-accountant-halal',
    title: {
      ar: 'محاسب مالي ومراقب مخزون (قطاع المؤسسات الصغيرة)',
      fr: 'Comptable Financier & Gestionnaire de Stock',
      en: 'Financial Accountant & Inventory Specialist',
    },
    company: {
      ar: 'شركة الوفاء للتجارة والخدمات',
      fr: 'SARL Al-Wafa Commerce',
      en: 'Al-Wafa Commercial Services',
    },
    category: 'admin',
    workMode: 'onsite',
    location: { ar: 'وهران / قسنطينة / سطيف', fr: 'Oran / Constantine / Sétif', en: 'Oran / Constantine / Setif' },
    salaryLabel: { ar: '٦٥٬٠٠٠ – ٩٥٬٠٠٠ دج / شهرياً', fr: '65 000 – 95 000 DA / mois', en: '65,000 – 95,000 DZD / mo' },
    description: {
      ar: 'إعداد الفواتير اليومية، متابعة الجرد الشهري، والتصريحات الضريبية وفق الأمانة المهنية والنزاهة المحاسبية.',
      fr: 'Suivi comptable, facturation, inventaires mensuels et déclarations fiscales.',
      en: 'Manage invoicing, monthly stock audits, and statutory financial reporting.',
    },
    requirements: {
      ar: [
        'شهادة ليسانس أو تقني سامٍ في المحاسبة والمالية.',
        'إتقان برنامج Excel وبرامج المحاسبة المعتمدة.',
      ],
      fr: [
        'Licence ou TS en Comptabilité et Finance.',
        'Maîtrise d’Excel et des logiciels comptables.',
      ],
      en: [
        'Degree or higher diploma in Accounting & Finance.',
        'Proficiency in Excel and accounting software.',
      ],
    },
    contactInfo: 'hr@alwafa-services.example',
    postedLabel: { ar: 'توظيف مباشر', fr: 'Recrutement direct', en: 'Direct hire' },
  },
  {
    id: 'job-nurse-clinic',
    title: {
      ar: 'ممرض / ممرضة صحة عمومية ورعاية منزلية',
      fr: 'Infirmier(ère) de santé publique',
      en: 'Registered Nurse & Home Care Specialist',
    },
    company: {
      ar: 'عيادة الرحمة الطبية',
      fr: 'Clinique Ar-Rahma',
      en: 'Ar-Rahma Medical Clinic',
    },
    category: 'health',
    workMode: 'onsite',
    location: { ar: 'الجزائر — البليدة وتيزي وزو والولايات المجاورة', fr: 'Blida & environs', en: 'Blida & Nearby Wilayas' },
    salaryLabel: { ar: '٥٥٬٠٠٠ – ٨٥٬٠٠٠ دج / شهرياً', fr: '55 000 – 85 000 DA / mois', en: '55,000 – 85,000 DZD / mo' },
    description: {
      ar: 'تقديم العلاجات الأولية ومتابعة المرضى وكبار السن في العيادة مع الحرص على الرحمة والرفق بالمريض.',
      fr: 'Soins infirmiers quotidiens et accompagnement des patients.',
      en: 'Provide daily clinical nursing care and compassionate patient follow-up.',
    },
    requirements: {
      ar: [
        'دبلوم دولة في التمريض أو شهادة شبه طبي معترف بها.',
        'روح التعاون واللباقة والأمانة في رعاية المرضى.',
      ],
      fr: [
        'Diplôme d’État d’infirmier(ère).',
        'Sens de l’écoute et bienveillance.',
      ],
      en: [
        'Certified nursing diploma.',
        'Compassion, trustworthiness, and clinical discipline.',
      ],
    },
    contactInfo: 'clinic@arrahma-care.example',
    postedLabel: { ar: 'أولوية التوظيف', fr: 'Prioritaire', en: 'Priority' },
  },
  {
    id: 'job-craft-solar-tech',
    title: {
      ar: 'تقني تركيب وصيانة أنظمة الطاقة الشمسية والكهرباء',
      fr: 'Technicien Installation Solaire & Électricité',
      en: 'Solar Energy & Electrical Installation Technician',
    },
    company: {
      ar: 'مؤسسة الضياء للطاقة المتجددة',
      fr: 'Ad-Diyaa Énergie Solaire',
      en: 'Ad-Diyaa Renewable Energy',
    },
    category: 'craft',
    workMode: 'onsite',
    location: { ar: 'ورقلة / بسكرة / غرداية / تمنراست', fr: 'Ouargla / Biskra / Sud Algérie', en: 'Southern Algeria' },
    salaryLabel: { ar: '٧٠٬٠٠٠ – ١١٠٬٠٠٠ دج + تنقلات', fr: '70 000 – 110 000 DA + primes', en: '70,000 – 110,000 DZD + allowance' },
    description: {
      ar: 'تركيب الألواح الشمسية للمنازل والمزارع والآبار الفلاحية مع فحص المحولات والبطاريات.',
      fr: 'Installation de panneaux solaires pour habitats et exploitations agricoles.',
      en: 'Install and maintain solar panels, inverters, and batteries for homes and farms.',
    },
    requirements: {
      ar: [
        'تكوين في الكهرباء المعمارية أو الطاقة الشمسية.',
        'الالتزام بقواعد السلامة المهنية والعمل الميداني.',
      ],
      fr: [
        'Formation en électricité ou énergie solaire.',
        'Respect des normes de sécurité.',
      ],
      en: [
        'Training in electrical systems or photovoltaics.',
        'Commitment to site safety and craftsmanship.',
      ],
    },
    contactInfo: 'solar@addiyaa-energy.example',
    postedLabel: { ar: 'مفتوح الآن', fr: 'Ouvert', en: 'Open' },
  },
];

export const HALAL_WORK_ETHICS: HalalWorkGuideline[] = [
  {
    id: 'ethics-handwork',
    title: {
      ar: 'شرف الكسب الحلال والعمل باليد',
      fr: 'La noblesse du travail licite',
      en: 'Honor of Lawful Earnings',
    },
    body: {
      ar: 'الإسلام يرفع من شأن العامل الساعي على رزق أهله بالحلال، ويجعل الكدّ والتعب في طلب الرزق عبادةً إذا صلحت النية.',
      fr: 'L’Islam honore celui qui gagne sa vie honnêtement et fait de l’effort quotidien une adoration lorsque l’intention est pure.',
      en: 'Islam elevates anyone striving honestly to provide for their family, turning daily labor into worship with sincere intention.',
    },
    evidence: {
      ar: 'قال رسول الله ﷺ: «مَا أَكَلَ أَحَدٌ طَعَامًا قَطُّ خَيْرًا مِنْ أَنْ يَأْكُلَ مِنْ عَمَلِ يَدِهِ» (رواه البخاري).',
      fr: '« Nul n’a jamais mangé de nourriture meilleure que celle issue du travail de ses propres mains » (Al-Bukhari).',
      en: '“No one has ever eaten better food than what they eat from the work of their own hands.” (Sahih al-Bukhari)',
    },
  },
  {
    id: 'ethics-itqan',
    title: {
      ar: 'الإتقان والأمانة في الوظيفة والعقد',
      fr: 'Perfectionnement (Itqan) & loyauté',
      en: 'Excellence (Itqan) & Trustworthiness',
    },
    body: {
      ar: 'أداء العمل على أكمل وجه في وقته المحدد، وحفظ أسرار الجهة الموظِّفة، وعدم الغش أو التقصير في حقوق الناس والزملاء.',
      fr: 'Accomplir ses tâches avec rigueur et ponctualité, et respecter les engagements contractuels.',
      en: 'Deliver tasks thoroughly on schedule, guard employer confidentiality, and honor every agreement.',
    },
    evidence: {
      ar: 'قال رسول الله ﷺ: «إِنَّ اللهَ يُحِبُّ إِذَا عَمِلَ أَحَدُكُمْ عَمَلًا أَنْ يُتْقِنَهُ» (حسّنه الألباني في صحيح الجامع).',
      fr: '« Allah aime que lorsque l’un de vous accomplit une œuvre, il la perfectionne ».',
      en: '“Indeed, Allah loves that when one of you performs a task, they do it with excellence.”',
    },
  },
  {
    id: 'ethics-fair-wages',
    title: {
      ar: 'إعطاء الأجير حقه والوضوح في الشروط',
      fr: 'Justice envers le travailleur et clarté',
      en: 'Fair Wages & Clear Terms',
    },
    body: {
      ar: 'يجب على صاحب العمل الاتفاق الواضح على الأجر وساعات العمل قبل البدء، وعدم المماطلة في صرف مستحقات الموظف بعد إنجاز عمله.',
      fr: 'L’employeur doit convenir clairement du salaire dès le départ et verser la rémunération sans retard.',
      en: 'Employers must agree clearly on pay and hours upfront and settle wages promptly without delay.',
    },
    evidence: {
      ar: 'قال رسول الله ﷺ: «أَعْطُوا الْأَجِيرَ أَجْرَهُ قَبْلَ أَنْ يَجِفَّ عَرَقُهُ» (صحّحه الألباني).',
      fr: '« Donnez au travailleur son salaire avant que sa sueur ne sèche ».',
      en: '“Pay the worker their wages before their sweat dries.”',
    },
  },
];
