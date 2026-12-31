import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Calculator,
  CheckCircle2,
  CircleDollarSign,
  FileCheck2,
  GraduationCap,
  HeartHandshake,
  PhoneCall,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Sprout,
  Stethoscope,
  Trash2,
  Zap,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';

interface PublicServicesHubViewProps {
  language: Language;
}

interface CommunityServiceDbItem {
  id: string;
  title: string;
  category: 'health' | 'civic' | 'family' | 'agriculture' | 'education';
  description: string;
  contactOrAction: string;
  wilayaScope: string;
  isActive: boolean;
  updatedAt: string;
}

type HubTab = 'community' | 'emergency' | 'documents' | 'budget' | 'agri' | 'school_gpa' | 'utilities_calc';

type SchoolExamTrack = 'bem' | 'bac_science' | 'bac_math' | 'bac_lit' | 'bac_eco';

interface SubjectWeightItem {
  id: string;
  name: string;
  coef: number;
}

const SCHOOL_TRACKS: Record<SchoolExamTrack, { label: string; subjects: SubjectWeightItem[] }> = {
  bem: {
    label: 'شهادة التعليم المتوسط (BEM)',
    subjects: [
      { id: 'ar', name: 'اللغة العربية', coef: 5 },
      { id: 'math', name: 'الرياضيات', coef: 4 },
      { id: 'fr', name: 'اللغة الفرنسية', coef: 3 },
      { id: 'en', name: 'اللغة الإنجليزية', coef: 2 },
      { id: 'hist', name: 'التاريخ والجغرافيا', coef: 3 },
      { id: 'sci', name: 'العلوم الطبيعية', coef: 2 },
      { id: 'phy', name: 'العلوم الفيزيائية', coef: 2 },
      { id: 'isl', name: 'التربية الإسلامية', coef: 2 },
      { id: 'civ', name: 'التربية المدنية', coef: 1 },
    ],
  },
  bac_science: {
    label: 'بكالوريا علوم تجريبية',
    subjects: [
      { id: 'sci', name: 'علوم الطبيعة والحياة', coef: 6 },
      { id: 'math', name: 'الرياضيات', coef: 5 },
      { id: 'phy', name: 'العلوم الفيزيائية', coef: 5 },
      { id: 'ar', name: 'اللغة العربية', coef: 3 },
      { id: 'fr', name: 'اللغة الفرنسية', coef: 2 },
      { id: 'en', name: 'اللغة الإنجليزية', coef: 2 },
      { id: 'hist', name: 'التاريخ والجغرافيا', coef: 2 },
      { id: 'isl', name: 'العلوم الإسلامية', coef: 2 },
      { id: 'phil', name: 'الفلسفة', coef: 2 },
    ],
  },
  bac_math: {
    label: 'بكالوريا رياضيات / تقني',
    subjects: [
      { id: 'math', name: 'الرياضيات', coef: 7 },
      { id: 'phy', name: 'العلوم الفيزيائية', coef: 6 },
      { id: 'ar', name: 'اللغة العربية', coef: 3 },
      { id: 'sci', name: 'علوم الطبيعة والحياة', coef: 2 },
      { id: 'fr', name: 'اللغة الفرنسية', coef: 2 },
      { id: 'en', name: 'اللغة الإنجليزية', coef: 2 },
      { id: 'hist', name: 'التاريخ والجغرافيا', coef: 2 },
      { id: 'isl', name: 'العلوم الإسلامية', coef: 2 },
      { id: 'phil', name: 'الفلسفة', coef: 2 },
    ],
  },
  bac_lit: {
    label: 'بكالوريا آداب وفلسفة',
    subjects: [
      { id: 'ar', name: 'اللغة العربية وآدابها', coef: 6 },
      { id: 'phil', name: 'الفلسفة', coef: 6 },
      { id: 'hist', name: 'التاريخ والجغرافيا', coef: 4 },
      { id: 'fr', name: 'اللغة الفرنسية', coef: 3 },
      { id: 'en', name: 'اللغة الإنجليزية', coef: 3 },
      { id: 'isl', name: 'العلوم الإسلامية', coef: 2 },
      { id: 'math', name: 'الرياضيات', coef: 2 },
    ],
  },
  bac_eco: {
    label: 'بكالوريا تسيير واقتصاد',
    subjects: [
      { id: 'acc', name: 'التسيير المحاسبي والمالي', coef: 6 },
      { id: 'eco', name: 'الاقتصاد والمناجمنت', coef: 5 },
      { id: 'math', name: 'الرياضيات', coef: 5 },
      { id: 'hist', name: 'التاريخ والجغرافيا', coef: 4 },
      { id: 'ar', name: 'اللغة العربية', coef: 3 },
      { id: 'law', name: 'القانون', coef: 2 },
      { id: 'fr', name: 'اللغة الفرنسية', coef: 2 },
      { id: 'en', name: 'اللغة الإنجليزية', coef: 2 },
      { id: 'isl', name: 'العلوم الإسلامية', coef: 2 },
      { id: 'phil', name: 'الفلسفة', coef: 2 },
    ],
  },
};

interface BudgetEntry {
  id: string;
  kind: 'income' | 'expense' | 'debt' | 'saving';
  label: string;
  amount: number;
  createdAt: string;
}

const BUDGET_STORAGE_KEY = 'maalem_public_budget_v1';
const DOC_CHECKLIST_STORAGE_KEY = 'maalem_public_docs_checklist_v1';
const CUSTOM_DOC_ITEMS_KEY = 'maalem_public_custom_docs_v1';

interface FirstAidGuide {
  id: string;
  title: string;
  urgency: string;
  steps: string[];
  warning: string;
}

const FIRST_AID_GUIDES: FirstAidGuide[] = [
  {
    id: 'aid-choking',
    title: 'الاختناق أو انسداد مجرى التنفس',
    urgency: 'تدخل فوري',
    steps: [
      'اطلب من المصاب السعال بقوة إن كان قادراً على التنفس والكلام.',
      'إذا عجز عن الكلام: وجّه 5 ضربات حازمة بين لوحي الكتف بكعب اليد.',
      'نفّذ 5 ضغطات بطنية أعلى السرة للداخل والأعلى (مناورة هيمليك).',
      'اتصل فوراً بالحماية المدنية (14) إذا استمر الانسداد أو فقد الوعي.',
    ],
    warning: 'يُمنع الضرب على البطن للرضع (تُستخدم ضغطات الصدر بإصبعين فقط).',
  },
  {
    id: 'aid-burns',
    title: 'الحروق الحرارية المنزلية',
    urgency: 'رعاية عاجلة',
    steps: [
      'ضع الجزء المصاب تحت ماء فاتر جارٍ لمدة 15 إلى 20 دقيقة متواصلة.',
      'انزع الخواتم والساعات برفق قبل حدوث التورم إن لم تكن ملتصقة بالجلد.',
      'غطِّ الحرق بضماد معقم غير لاصق أو غلاف نظيف فضفاض.',
      'راجع الاستعجالات الطبية إذا كان الحرق عميقاً أو واسع المساحة.',
    ],
    warning: 'تجنب تماماً وضع معجون الأسنان أو الزيوت أو الثلج المباشر أو الدقيق.',
  },
  {
    id: 'aid-bleeding',
    title: 'النزيف الخارجي الحاد',
    urgency: 'تدخل فوري',
    steps: [
      'اضغط مباشرة وبثبات على موضع الجرح بقطعة قماش نظيفة أو شاش معقم.',
      'ارفع العضو المصاب فوق مستوى القلب إن أمكن ولم يوجد كسر مشتبه.',
      'أضف طبقة شاش جديدة فوق الأولى دون نزع الضمادة المشبعة بالدم.',
      'هدّئ المصاب واطلب الإسعاف (14) مع مراقبة علامات الشحوب والدوار.',
    ],
    warning: 'لا تنزع أي جسم غريب مغروس داخل الجرح بل ثبّت حوله حتى وصول الطبيب.',
  },
  {
    id: 'aid-fainting',
    title: 'الإغماء وهبوط الضغط المفاجئ',
    urgency: 'متابعة دقيقة',
    steps: [
      'مدّد المصاب على ظهره في مكان جيد التهوية وارفع ساقيه بنحو 30 سم.',
      'فك الملابس الضيقة حول الرقبة والصدر.',
      'إذا كان يتنفس وتقيأ، ضعه برفق على جانبه في وضعية الإفاقة الآمنة.',
      'افحص نبضه وتنفسه، واتصل بالإسعاف إذا لم يستعد وعيه خلال دقيقتين.',
    ],
    warning: 'لا تُعطِ المغمى عليه ماءً أو عصيراً أو طعاماً قبل استعادة وعيه الكامل.',
  },
  {
    id: 'aid-scorpion',
    title: 'لدغات العقارب والأفاعي',
    urgency: 'استعجال طبي',
    steps: [
      'ثبّت العضو المصاب واجعل المصاب هادئاً دون جري أو حركة عنيفة.',
      'اغسل موضع اللدغة بالماء والصابون برفق وانزع الخواتم أو الأحذية.',
      'انقل المصاب فوراً لأقرب مصلحة استعجالات لتلقي المصل المناسب.',
    ],
    warning: 'ممنوع جرح مكان اللدغة أو مص السم بالفم أو شد عاصبة تقطع الدم.',
  },
];

interface CivicDocGroup {
  id: string;
  title: string;
  authority: string;
  items: string[];
}

const CIVIC_DOCUMENT_GROUPS: CivicDocGroup[] = [
  {
    id: 'doc-cni',
    title: 'بطاقة التعريف الوطنية البيومترية (CNIBE)',
    authority: 'البلدية / الدائرة',
    items: [
      'شهادة الميلاد الأصلية رقم 12س (أو استخراجه آلياً)',
      'شهادة الإقامة سارية المفعول',
      'بطاقة فصيلة الدم وشهادة الجنسية (في الطلب الأول)',
      'صورة شمسية بيومترية حديثة بخلفية بيضاء',
    ],
  },
  {
    id: 'doc-passport',
    title: 'جواز السفر البيومتري',
    authority: 'البلدية / البوابة الرقمية',
    items: [
      'وصل حقوق الطابع الجبائي (6000 دج لـ 28 صفحة / 9000 دج لـ 48 صفحة)',
      'استمارة طلب جواز السفر ممضاة',
      'شهادة العمل أو شهادة مدرسية أو السجل التجاري',
      'شهادة الإقامة + نسخة من بطاقة التعريف البيومترية',
    ],
  },
  {
    id: 'doc-cnas',
    title: 'ملف الضمان الاجتماعي وبطاقة الشفاء (CNAS / CASNOS)',
    authority: 'صندوق الضمان الاجتماعي',
    items: [
      'صورة شمسية حديثة + شهادة عائلية للمتزوجين',
      'كشف الانتساب أو شهادة العمل أو شهادة البطالة المسجلة',
      'نسخة من بطاقة التعريف الوطنية وصك بريدي مشطوب (RIP)',
    ],
  },
  {
    id: 'doc-marriage',
    title: 'ملف عقد الزواج والدفتر العائلي',
    authority: 'الحالة المدنية بالبلدية',
    items: [
      'شهادة ميلاد الزوجين + بطاقتا التعريف الوطنيتان',
      'الشهادة الطبية ما قبل الزواج (أقل من 3 أشهر)',
      'شهادة الإقامة لأحد الزوجين + حضور الولي والشاهدين',
    ],
  },
];

const AGRI_SEASONS = [
  {
    season: 'الشتاء (ديسمبر – فبراير)',
    color: '#0284C7',
    tasks: [
      'تقليم أشجار الزيتون والتين والرمان في فترة السكون النباتي.',
      'تنظيف مصارف مياه الأمطار ومراقبة رطوبة حقول القمح والشعير.',
      'غرس الشجيرات عارية الجذور مثل اللوز والمشمش والتفاح.',
    ],
  },
  {
    season: 'الربيع (مارس – مايو)',
    color: '#059669',
    tasks: [
      'زراعة الخضروات الصيفية (الطماطم، الفلفل، القرعيات، البطيخ).',
      'مكافحة الأعشاب الضارة مبكراً وتفحص خلايا النحل وتوسيعها.',
      'فحص شبكات الري بالتقطير وتسميد الأشجار المثمرة بالسماد المتوازن.',
    ],
  },
  {
    season: 'الصيف (يونيو – أغسطس)',
    color: '#D97706',
    tasks: [
      'السقي ليلاً أو عند الفجر لتقليل التبخر والحفاظ على المياه الجوفية.',
      'حصاد الحبوب وتجفيف الأعشاب الطبية والنباتات العطرية في الظل.',
      'تظليل الشتلات الحديثة ومراقبة حشرات الصيف بالمصائد الطبيعية.',
    ],
  },
  {
    season: 'الخريف (سبتمبر – نوفمبر)',
    color: '#B45309',
    tasks: [
      'جني الزيتون في موعد النضج الأمثل وعصره سريعاً للحفاظ على الجودة.',
      'حرث الأرض وتهيئتها لبذر القمح والشعير والفول والحمص.',
      'جمع الأوراق المتساقطة لتحويلها إلى سماد عضوي غني (الكومبوست).',
    ],
  },
];

export const PublicServicesHubView: React.FC<PublicServicesHubViewProps> = ({ language }) => {
  const [activeTab, setActiveTab] = useState<HubTab>('community');
  const [services, setServices] = useState<CommunityServiceDbItem[]>([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [serviceQuery, setServiceQuery] = useState('');
  const [serviceCatFilter, setServiceCatFilter] = useState<'all' | CommunityServiceDbItem['category']>('all');

  const [aidQuery, setAidQuery] = useState('');

  // Checklist state persisted in localStorage
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(DOC_CHECKLIST_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [customDocTasks, setCustomDocTasks] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_DOC_ITEMS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [newDocTask, setNewDocTask] = useState('');

  // Budget & Debt tracker persisted in localStorage
  const [budgetEntries, setBudgetEntries] = useState<BudgetEntry[]>(() => {
    try {
      const raw = localStorage.getItem(BUDGET_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as BudgetEntry[]) : [];
    } catch {
      return [];
    }
  });
  const [budgetKind, setBudgetKind] = useState<BudgetEntry['kind']>('expense');
  const [budgetLabel, setBudgetLabel] = useState('');
  const [budgetAmount, setBudgetAmount] = useState('');

  // School GPA calculator state
  const [gpaTrack, setGpaTrack] = useState<SchoolExamTrack>('bac_science');
  const [subjectMarks, setSubjectMarks] = useState<Record<string, number>>({
    sci: 15.5,
    math: 14,
    phy: 14.5,
    ar: 13.5,
    fr: 12.5,
    en: 13,
    hist: 14,
    isl: 16,
    phil: 12,
    civ: 15,
    acc: 15,
    eco: 14,
    law: 15,
  });

  // Utilities (Sonelgaz Electricity + Gas + ADE Water) estimator
  const [elecKwh, setElecKwh] = useState<number>(420);
  const [gasTherms, setGasTherms] = useState<number>(1600);
  const [waterM3, setWaterM3] = useState<number>(38);

  const gpaStats = useMemo(() => {
    const track = SCHOOL_TRACKS[gpaTrack];
    let totalPoints = 0;
    let totalCoef = 0;
    for (const s of track.subjects) {
      const m = Math.max(0, Math.min(20, subjectMarks[s.id] ?? 12));
      totalPoints += m * s.coef;
      totalCoef += s.coef;
    }
    const avg = totalCoef > 0 ? totalPoints / totalCoef : 0;
    const mention =
      avg >= 16
        ? 'امتياز'
        : avg >= 14
          ? 'جيد جداً'
          : avg >= 12
            ? 'جيد'
            : avg >= 10
              ? 'قريب من الجيد / ناجح'
              : 'دون المعدل (بالتوفيق)';
    return { totalPoints, totalCoef, avg, mention };
  }, [gpaTrack, subjectMarks]);

  const utilityBill = useMemo(() => {
    const calcElec = (kwh: number) => {
      let rem = Math.max(0, kwh);
      let cost = 195;
      const t1 = Math.min(rem, 125);
      cost += t1 * 1.7787;
      rem -= t1;
      const t2 = Math.min(rem, 125);
      cost += t2 * 4.1789;
      rem -= t2;
      const t3 = Math.min(rem, 750);
      cost += t3 * 4.812;
      rem -= t3;
      if (rem > 0) cost += rem * 5.4796;
      return cost * 1.09;
    };
    const calcGas = (th: number) => {
      let rem = Math.max(0, th);
      let cost = 125;
      const t1 = Math.min(rem, 1125);
      cost += t1 * 0.1682;
      rem -= t1;
      const t2 = Math.min(rem, 1375);
      cost += t2 * 0.3245;
      rem -= t2;
      const t3 = Math.min(rem, 5000);
      cost += t3 * 0.4025;
      rem -= t3;
      if (rem > 0) cost += rem * 0.4599;
      return cost * 1.09;
    };
    const calcWater = (m3: number) => {
      let rem = Math.max(0, m3);
      let cost = 140;
      const t1 = Math.min(rem, 25);
      cost += t1 * 6.3;
      rem -= t1;
      const t2 = Math.min(rem, 30);
      cost += t2 * 20.48;
      rem -= t2;
      const t3 = Math.min(rem, 27);
      cost += t3 * 34.65;
      rem -= t3;
      if (rem > 0) cost += rem * 40.95;
      return cost * 1.09;
    };
    const elecDzd = Math.round(calcElec(elecKwh));
    const gasDzd = Math.round(calcGas(gasTherms));
    const waterDzd = Math.round(calcWater(waterM3));
    return { elecDzd, gasDzd, waterDzd, totalDzd: elecDzd + gasDzd + waterDzd };
  }, [elecKwh, gasTherms, waterM3]);

  const fetchCommunityServices = useCallback(async () => {
    setLoadingServices(true);
    try {
      const res = await fetch('/api/db/custom-services');
      if (res.ok) {
        const data = (await res.json()) as { services?: CommunityServiceDbItem[] };
        if (Array.isArray(data.services)) {
          setServices(data.services);
        }
      }
    } catch {
      // ignore transient network failure
    } finally {
      setLoadingServices(false);
    }
  }, []);

  useEffect(() => {
    void fetchCommunityServices();
  }, [fetchCommunityServices]);

  useEffect(() => {
    try {
      localStorage.setItem(DOC_CHECKLIST_STORAGE_KEY, JSON.stringify(checkedDocs));
    } catch {
      // ignore storage quota errors
    }
  }, [checkedDocs]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_DOC_ITEMS_KEY, JSON.stringify(customDocTasks));
    } catch {
      // ignore storage quota errors
    }
  }, [customDocTasks]);

  useEffect(() => {
    try {
      localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgetEntries));
    } catch {
      // ignore storage quota errors
    }
  }, [budgetEntries]);

  const filteredServices = useMemo(() => {
    const q = serviceQuery.trim().toLowerCase();
    return services.filter((s) => {
      if (serviceCatFilter !== 'all' && s.category !== serviceCatFilter) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.wilayaScope.toLowerCase().includes(q)
      );
    });
  }, [services, serviceQuery, serviceCatFilter]);

  const filteredAid = useMemo(() => {
    const q = aidQuery.trim().toLowerCase();
    if (!q) return FIRST_AID_GUIDES;
    return FIRST_AID_GUIDES.filter(
      (g) => g.title.toLowerCase().includes(q) || g.steps.some((st) => st.toLowerCase().includes(q))
    );
  }, [aidQuery]);

  const budgetSummary = useMemo(() => {
    let income = 0;
    let expense = 0;
    let debt = 0;
    let saving = 0;
    for (const item of budgetEntries) {
      if (item.kind === 'income') income += item.amount;
      else if (item.kind === 'expense') expense += item.amount;
      else if (item.kind === 'debt') debt += item.amount;
      else if (item.kind === 'saving') saving += item.amount;
    }
    return { income, expense, debt, saving, net: income - expense };
  }, [budgetEntries]);

  const addBudgetEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(budgetAmount);
    if (!budgetLabel.trim() || !Number.isFinite(num) || num <= 0) return;
    const entry: BudgetEntry = {
      id: `b-${Date.now()}`,
      kind: budgetKind,
      label: budgetLabel.trim(),
      amount: Math.round(num),
      createdAt: new Date().toLocaleDateString('ar-DZ'),
    };
    setBudgetEntries((prev) => [entry, ...prev]);
    setBudgetLabel('');
    setBudgetAmount('');
  };

  const toggleDocCheck = (key: string) => {
    setCheckedDocs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const addCustomDocTask = (e: React.FormEvent) => {
    e.preventDefault();
    const t = newDocTask.trim();
    if (!t) return;
    setCustomDocTasks((prev) => [t, ...prev]);
    setNewDocTask('');
  };

  const categoryLabel = (cat: CommunityServiceDbItem['category']) => {
    switch (cat) {
      case 'health':
        return 'صحة وتبرع';
      case 'civic':
        return 'خدمات إدارية';
      case 'family':
        return 'تكافل أسري';
      case 'agriculture':
        return 'فلاحة وبيئة';
      case 'education':
        return 'تعليم ومهارات';
    }
  };

  return (
    <div className="space-y-6 pb-8 animate-page-pop" dir="rtl">
      {/* Hero Banner */}
      <section className="rounded-3xl p-5 sm:p-7 bg-gradient-to-br from-emerald-950 via-teal-900 to-cyan-950 text-white border border-emerald-400/25 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-300">
              <HeartHandshake className="w-4 h-4" />
              <span>بوابة تطبيقات نفع الناس وخدمة المجتمع</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-arabic-serif">
              {language === 'fr' ? 'Services Utiles & Vie Pratique' : 'تطبيقات خدمة الناس والمجتمع'}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/85 max-w-2xl leading-relaxed">
              منصة متكاملة تضم خدمات التكافل والمبادرات المضافة من الإدارة، إلى جانب أدوات عملية يومية للطوارئ والإسعاف،
              والملفات الإدارية، وميزانية الأسرة والديون، والمفكرة الفلاحية.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void fetchCommunityServices()}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start"
          >
            <RefreshCw className={`w-4 h-4 ${loadingServices ? 'animate-spin' : ''}`} />
            <span>تحديث الخدمات المباشرة</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
          {(
            [
              { id: 'community', label: 'خدمات التكافل والمجتمع', icon: Building2 },
              { id: 'emergency', label: 'الإسعافات والطوارئ', icon: Stethoscope },
              { id: 'documents', label: 'الوثائق والملفات الإدارية', icon: FileCheck2 },
              { id: 'budget', label: 'ميزانية الأسرة والديون', icon: CircleDollarSign },
              { id: 'school_gpa', label: 'حاسبة معدل BEM / BAC', icon: GraduationCap },
              { id: 'utilities_calc', label: 'فواتير سونلغاز والماء', icon: Zap },
              { id: 'agri', label: 'المفكرة الفلاحية والمواسم', icon: Sprout },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border cursor-pointer transition ${
                  active
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow'
                    : 'bg-white/10 text-emerald-50 border-white/15 hover:bg-white/20'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: Live Community Benefit Services synced with /api/db/custom-services */}
      {activeTab === 'community' && (
        <section className="space-y-4">
          <div className="rounded-2xl p-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={serviceQuery}
                onChange={(e) => setServiceQuery(e.target.value)}
                placeholder="ابحث في المبادرات والخدمات المجتمعية أو الولاية..."
                className="w-full min-h-[40px] pr-9 pl-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'الكل' },
                  { id: 'health', label: 'صحة' },
                  { id: 'civic', label: 'إداري' },
                  { id: 'family', label: 'تكافل' },
                  { id: 'education', label: 'تعليم' },
                  { id: 'agriculture', label: 'فلاحة' },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setServiceCatFilter(c.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer ${
                    serviceCatFilter === c.id
                      ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                      : 'bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredServices.map((svc) => (
              <div
                key={svc.id}
                className="rounded-3xl p-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                      {categoryLabel(svc.category)}
                    </span>
                    <span className="text-[var(--text-muted)]">{svc.wilayaScope}</span>
                  </div>
                  <h3 className="text-base font-bold text-[var(--text-primary)] font-arabic-serif">
                    {svc.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{svc.description}</p>
                </div>
                <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-bold text-emerald-700">
                  <span>{svc.contactOrAction}</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
              </div>
            ))}
          </div>

          {filteredServices.length === 0 && (
            <div className="rounded-2xl p-6 text-center bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
              لا توجد خدمات مطابقة للبحث الحالي.
            </div>
          )}
        </section>
      )}

      {/* TAB 2: Emergency Numbers & Step-by-step First Aid */}
      {activeTab === 'emergency' && (
        <section className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'الحماية المدنية والإسعاف', number: '14', bg: 'bg-rose-600 text-white' },
              { label: 'الأمن الوطني (الشرطة)', number: '17', bg: 'bg-blue-700 text-white' },
              { label: 'الدرك الوطني', number: '1055', bg: 'bg-emerald-700 text-white' },
              { label: 'حماية الطفولة والأسرة', number: '1548', bg: 'bg-amber-600 text-white' },
            ].map((em) => (
              <a
                key={em.number}
                href={`tel:${em.number}`}
                className={`rounded-2xl p-4 ${em.bg} shadow-md flex flex-col justify-between gap-2 hover:opacity-95 transition`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold opacity-90">{em.label}</span>
                  <PhoneCall className="w-4 h-4" />
                </div>
                <div dir="ltr" className="text-2xl font-black tracking-wide">
                  {formatDigits(em.number)}
                </div>
              </a>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={aidQuery}
              onChange={(e) => setAidQuery(e.target.value)}
              placeholder="ابحث عن حالة إسعافية (الحروق، الاختناق، النزيف، الإغماء، العقرب)..."
              className="w-full min-h-[42px] pr-9 pl-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAid.map((g) => (
              <div
                key={g.id}
                className="rounded-3xl p-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[var(--text-primary)] font-arabic-serif">{g.title}</h3>
                  <span className="px-2.5 py-0.5 rounded-lg bg-rose-500/15 text-rose-700 text-[11px] font-bold">
                    {g.urgency}
                  </span>
                </div>
                <ol className="space-y-1.5 text-xs text-[var(--text-secondary)] list-decimal pr-4">
                  {g.steps.map((st, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {st}
                    </li>
                  ))}
                </ol>
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px] font-bold text-amber-800 flex items-start gap-1.5">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{g.warning}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: Administrative Documents Checklist */}
      {activeTab === 'documents' && (
        <section className="space-y-4">
          <form
            onSubmit={addCustomDocTask}
            className="rounded-2xl p-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              value={newDocTask}
              onChange={(e) => setNewDocTask(e.target.value)}
              placeholder="أضف وثيقة أو موعداً إدارياً خاصاً بك لمتابعته..."
              className="flex-1 min-h-[40px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] outline-none"
            />
            <button
              type="submit"
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة للمتابعة</span>
            </button>
          </form>

          {customDocTasks.length > 0 && (
            <div className="rounded-3xl p-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">وثائقك الشخصية المضافة</h3>
              <div className="space-y-1.5">
                {customDocTasks.map((task, idx) => {
                  const key = `custom-${idx}-${task}`;
                  const done = Boolean(checkedDocs[key]);
                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)]"
                    >
                      <label className="flex items-center gap-2 text-xs text-[var(--text-primary)] cursor-pointer flex-1">
                        <input
                          type="checkbox"
                          checked={done}
                          onChange={() => toggleDocCheck(key)}
                          className="w-4 h-4 accent-emerald-600"
                        />
                        <span className={done ? 'line-through opacity-60' : 'font-semibold'}>{task}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setCustomDocTasks((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CIVIC_DOCUMENT_GROUPS.map((grp) => {
              const doneCount = grp.items.filter((_, idx) => checkedDocs[`${grp.id}-${idx}`]).length;
              return (
                <div
                  key={grp.id}
                  className="rounded-3xl p-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-bold text-[var(--accent-primary)]">{grp.authority}</div>
                      <h3 className="text-base font-bold text-[var(--text-primary)] font-arabic-serif">
                        {grp.title}
                      </h3>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-700 text-[11px] font-bold">
                      {formatDigits(doneCount)} / {formatDigits(grp.items.length)}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {grp.items.map((item, idx) => {
                      const key = `${grp.id}-${idx}`;
                      const checked = Boolean(checkedDocs[key]);
                      return (
                        <label
                          key={key}
                          className="flex items-start gap-2.5 p-2 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleDocCheck(key)}
                            className="w-4 h-4 mt-0.5 accent-emerald-600"
                          />
                          <span className={checked ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}>
                            {item}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 4: Family Budget, Debts & Savings Ledger */}
      {activeTab === 'budget' && (
        <section className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl p-4 bg-emerald-500/10 border border-emerald-500/25">
              <div className="text-[11px] font-bold text-emerald-700">مجموع المداخيل</div>
              <div className="text-lg font-black text-emerald-800">{formatDigits(budgetSummary.income)} دج</div>
            </div>
            <div className="rounded-2xl p-4 bg-rose-500/10 border border-rose-500/25">
              <div className="text-[11px] font-bold text-rose-700">المصاريف المسجلة</div>
              <div className="text-lg font-black text-rose-800">{formatDigits(budgetSummary.expense)} دج</div>
            </div>
            <div className="rounded-2xl p-4 bg-amber-500/10 border border-amber-500/25">
              <div className="text-[11px] font-bold text-amber-700">الديون للمتابعة</div>
              <div className="text-lg font-black text-amber-800">{formatDigits(budgetSummary.debt)} دج</div>
            </div>
            <div className="rounded-2xl p-4 bg-sky-500/10 border border-sky-500/25">
              <div className="text-[11px] font-bold text-sky-700">الادخار والصدقات</div>
              <div className="text-lg font-black text-sky-800">{formatDigits(budgetSummary.saving)} دج</div>
            </div>
          </div>

          <form
            onSubmit={addBudgetEntry}
            className="rounded-3xl p-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-4 gap-2.5"
          >
            <select
              value={budgetKind}
              onChange={(e) => setBudgetKind(e.target.value as BudgetEntry['kind'])}
              className="min-h-[40px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] outline-none"
            >
              <option value="expense">مصروف أسري</option>
              <option value="income">دخل / راتب</option>
              <option value="debt">دَين للمتابعة</option>
              <option value="saving">ادخار / صدقة</option>
            </select>
            <input
              type="text"
              value={budgetLabel}
              onChange={(e) => setBudgetLabel(e.target.value)}
              placeholder="البيان (مثلاً: مؤونة، فاتورة كهرباء، قرض)..."
              className="sm:col-span-2 min-h-[40px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] outline-none"
            />
            <div className="flex gap-2">
              <input
                type="number"
                min={1}
                value={budgetAmount}
                onChange={(e) => setBudgetAmount(e.target.value)}
                placeholder="المبلغ دج"
                className="w-full min-h-[40px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] outline-none"
              />
              <button
                type="submit"
                className="min-h-[40px] px-4 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-bold shrink-0 cursor-pointer inline-flex items-center gap-1"
              >
                <Calculator className="w-4 h-4" />
                <span>تسجيل</span>
              </button>
            </div>
          </form>

          <div className="rounded-3xl p-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[var(--text-primary)]">سجل العمليات المحفوظ على جهازك</span>
              <span className={budgetSummary.net >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                الصافي (المداخيل - المصاريف): {formatDigits(budgetSummary.net)} دج
              </span>
            </div>
            {budgetEntries.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-4 text-center">
                سجّل مداخيلك ومصاريفك والديون هنا لتنظيم ميزانية الأسرة بسهولة وخصوصية كاملة على جهازك.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-72 overflow-y-auto">
                {budgetEntries.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs"
                  >
                    <div>
                      <div className="font-bold text-[var(--text-primary)]">{item.label}</div>
                      <div className="text-[10px] text-[var(--text-muted)]">{item.createdAt}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-[var(--accent-primary)]">{formatDigits(item.amount)} دج</span>
                      <button
                        type="button"
                        onClick={() => setBudgetEntries((prev) => prev.filter((x) => x.id !== item.id))}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 6: Official Algerian School GPA Calculator (BEM & BAC) */}
      {activeTab === 'school_gpa' && (
        <section className="space-y-4">
          <div className="rounded-3xl p-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-[var(--text-primary)] font-arabic-serif">
                  حاسبة المعدل الدراسي بالمعاملات الرسمية (BEM & BAC)
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  اختر الشعبة وأدخل نقاط المواد لحساب المجموع والمعدل العام الفوري
                </p>
              </div>
              <div className="rounded-2xl px-4 py-2.5 bg-emerald-500/15 border border-emerald-500/35 text-center">
                <div className="text-[11px] font-bold text-emerald-700">المعدل المحسوب</div>
                <div className="text-2xl font-black text-emerald-800 tabular-nums">
                  {formatDigits(gpaStats.avg.toFixed(2))} / {formatDigits(20)}
                </div>
                <div className="text-[11px] font-extrabold text-emerald-700">{gpaStats.mention}</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {(Object.keys(SCHOOL_TRACKS) as SchoolExamTrack[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setGpaTrack(k)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    gpaTrack === k
                      ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                      : 'bg-[var(--bg-surface-alt)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {SCHOOL_TRACKS[k].label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {SCHOOL_TRACKS[gpaTrack].subjects.map((subj) => {
                const val = subjectMarks[subj.id] ?? 12;
                return (
                  <label
                    key={subj.id}
                    className="rounded-2xl p-3 bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[var(--text-primary)] truncate">{subj.name}</div>
                      <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                        المعامل: {formatDigits(subj.coef)} · المجموع: {formatDigits((val * subj.coef).toFixed(1))}
                      </div>
                    </div>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      step={0.25}
                      value={val}
                      onChange={(e) => {
                        const n = Math.max(0, Math.min(20, Number(e.target.value) || 0));
                        setSubjectMarks((prev) => ({ ...prev, [subj.id]: n }));
                      }}
                      className="w-20 min-h-[38px] px-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center text-sm font-black text-[var(--accent-primary)] tabular-nums outline-none"
                    />
                  </label>
                );
              })}
            </div>

            <div className="rounded-2xl p-3.5 bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[var(--text-primary)]">
              <span>مجموع النقاط: {formatDigits(gpaStats.totalPoints.toFixed(2))}</span>
              <span>مجموع المعاملات: {formatDigits(gpaStats.totalCoef)}</span>
            </div>
          </div>
        </section>
      )}

      {/* TAB 7: Sonelgaz Electricity & Gas + ADE Water Estimator */}
      {activeTab === 'utilities_calc' && (
        <section className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl p-4 bg-amber-500/10 border border-amber-500/25">
              <div className="text-[11px] font-bold text-amber-800">الكهرباء (سونلغاز)</div>
              <div className="text-lg font-black text-amber-900 tabular-nums">{formatDigits(utilityBill.elecDzd)} دج</div>
            </div>
            <div className="rounded-2xl p-4 bg-orange-500/10 border border-orange-500/25">
              <div className="text-[11px] font-bold text-orange-800">الغاز الطبيعي</div>
              <div className="text-lg font-black text-orange-900 tabular-nums">{formatDigits(utilityBill.gasDzd)} دج</div>
            </div>
            <div className="rounded-2xl p-4 bg-sky-500/10 border border-sky-500/25">
              <div className="text-[11px] font-bold text-sky-800">المياه (ADE)</div>
              <div className="text-lg font-black text-sky-900 tabular-nums">{formatDigits(utilityBill.waterDzd)} دج</div>
            </div>
            <div className="rounded-2xl p-4 bg-emerald-500/15 border border-emerald-500/35">
              <div className="text-[11px] font-bold text-emerald-800">الإجمالي التقديري للثلاثي</div>
              <div className="text-lg font-black text-emerald-900 tabular-nums">{formatDigits(utilityBill.totalDzd)} دج</div>
            </div>
          </div>

          <div className="rounded-3xl p-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="space-y-1.5">
              <span className="text-xs font-extrabold text-[var(--text-primary)]">
                استهلاك الكهرباء (كيلوواط/ساعة - kWh)
              </span>
              <input
                type="number"
                min={0}
                value={elecKwh}
                onChange={(e) => setElecKwh(Math.max(0, Number(e.target.value) || 0))}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-sm font-bold text-[var(--text-primary)] tabular-nums outline-none"
              />
              <span className="block text-[11px] text-[var(--text-muted)]">
                حساب الشرائح الأربع التصاعدية مع الرسم الثابت
              </span>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-extrabold text-[var(--text-primary)]">
                استهلاك الغاز الطبيعي (ترمي - Thermie)
              </span>
              <input
                type="number"
                min={0}
                value={gasTherms}
                onChange={(e) => setGasTherms(Math.max(0, Number(e.target.value) || 0))}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-sm font-bold text-[var(--text-primary)] tabular-nums outline-none"
              />
              <span className="block text-[11px] text-[var(--text-muted)]">
                تسعيرة الشرائح المنزلية المعتمدة (١ م³ ≈ ١٠ ترمي تقريباً)
              </span>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-extrabold text-[var(--text-primary)]">
                استهلاك المياه (متر مكعب - m³)
              </span>
              <input
                type="number"
                min={0}
                value={waterM3}
                onChange={(e) => setWaterM3(Math.max(0, Number(e.target.value) || 0))}
                className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-sm font-bold text-[var(--text-primary)] tabular-nums outline-none"
              />
              <span className="block text-[11px] text-[var(--text-muted)]">
                احتساب الشرائح المنزلية للجزائرية للمياه
              </span>
            </label>
          </div>
        </section>
      )}

      {/* TAB 5: Agricultural Seasonal Calendar */}
      {activeTab === 'agri' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {AGRI_SEASONS.map((s) => (
            <div
              key={s.season}
              className="rounded-3xl p-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] space-y-3"
            >
              <div className="flex items-center gap-2">
                <span
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: s.color }}
                >
                  <Sprout className="w-4 h-4" />
                </span>
                <h3 className="text-base font-bold text-[var(--text-primary)] font-arabic-serif">{s.season}</h3>
              </div>
              <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
                {s.tasks.map((t, i) => (
                  <li key={i} className="flex items-start gap-2 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: s.color }} />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
    </div>
  );
};
