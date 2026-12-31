import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Atom,
  BookOpen,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eraser,
  Feather,
  Flame,
  Moon,
  Pause,
  Play,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { printOrSaveAsPdf } from '../utils/bookExporter';
import { playReminderSound, playTasbeehTap } from '../utils/sound';

// ============================================================================
// 1. PRO ENCYCLOPEDIA VIEW — موسوعة العلوم والمعارف الشاملة
// ============================================================================
type EncField =
  | 'all'
  | 'medicine'
  | 'psychology'
  | 'physics'
  | 'economy'
  | 'engineering'
  | 'history';

interface EncyclopediaEntry {
  id: string;
  field: Exclude<EncField, 'all'>;
  fieldLabel: string;
  title: string;
  subtitle: string;
  summary: string;
  keyFacts: string[];
  practicalRule: string;
}

const ENCYCLOPEDIA_ENTRIES: EncyclopediaEntry[] = [
  {
    id: 'enc-psy-cog',
    field: 'psychology',
    fieldLabel: 'علم النفس والتربية',
    title: 'علم النفس المعرفي وإدارة الانفعالات',
    subtitle: 'كيف تشكل الأفكار مشاعرنا وسلوكنا اليومي؟',
    summary:
      'يدرس علم النفس المعرفي العمليات الذهنية العليا كالانتباه والذاكرة والتفكير واتخاذ القرار، ويثبت أن تعديل التفسير المعرفي للمواقف الضاغطة يخفف القلق ويعيد الاتزان النفسي.',
    keyFacts: [
      'الذاكرة العاملة تحتفظ بنحو 4 إلى 7 وحدات معرفية في اللحظة الواحدة، لذا يُنصح بتجزئة المهام المعقدة.',
      'العادات تتكوّن عبر حلقة ثلاثية: (إشارة -> روتين -> مكافأة) ويمكن استبدال الروتين بسهولة عند تثبيت الإشارة.',
      'التعلم النشط والتكرار المتباعد يرفعان نسبة التذكر طويلة الأمد بأكثر من 60% مقارنة بالحفظ السريع.',
    ],
    practicalRule: 'قبل الاستجابة لأي انفعال مفاجئ، أعد تسمية الموقف بموضوعية وتنفس ببطء 4 ثوانٍ لتفعيل القشرة الجبهية.',
  },
  {
    id: 'enc-psy-edu',
    field: 'psychology',
    fieldLabel: 'علم النفس التربوي',
    title: 'الدافعية الذاتية ومنطقة النمو القريب في التعلم',
    subtitle: 'استراتيجيات بناء الطالب المبدع والواثق',
    summary:
      'يركز علم النفس التربوي على الفروق الفردية بين المتعلمين، ودور التوجيه المتدرج من المعلم أو المربي، والفرق بين الدافعية الخارجية المؤقتة والشغف الداخلي المستدام.',
    keyFacts: [
      'الدعم التدريجي (Scaffolding) يمكّن المتعلم من إنجاز مهام أعلى من مستواه ثم الاستقلال تدريجياً.',
      'المدح الموجَّه للجهد والاستراتيجية يبني «عقلية النمو» بخلاف المدح العام للذكاء الثابت.',
      'الربط بين المعلومة الجديدة ومعارف المتعلم السابقة يضاعف سرعة الفهم.',
    ],
    practicalRule: 'كافئ الاجتهاد والمنهجية في التعلم، وقسم أهدافك الكبرى إلى جلسات مركزة من 25 إلى 45 دقيقة.',
  },
  {
    id: 'enc-med-cardio',
    field: 'medicine',
    fieldLabel: 'الطب والصحة الوقائية',
    title: 'وظائف الجهاز القلبي الوعائي والمناعة الطبيعية',
    subtitle: 'أساسيات الفيزيولوجيا والوقاية السريرية',
    summary:
      'يضخ القلب البشري ما يقارب 7000 لتر من الدم يومياً لتغذية الأنسجة بالأكسجين والمغذيات، وترتبط كفاءة الأوعية الدموية مباشرة بجودة النوم والنشاط الحركي وتوازن التغذية.',
    keyFacts: [
      'المشي المعتدل لمدة 30 دقيقة يومياً يخفض ضغط الدم الانقباضي ويحسن حساسية الأنسولين.',
      'النوم العميق (7–8 ساعات) ينشط تصنيع الخلايا اللمفاوية التائية المسؤولة عن المناعة.',
      'شرب الماء الكافي يحافظ على لزوجة دم مثالية وتصفية كلوية سليمة.',
    ],
    practicalRule: 'حافظ على المشي اليومي وتجنب السهر المزمن والإفراط في السكريات المكررة لحماية الشرايين.',
  },
  {
    id: 'enc-phys-cosmos',
    field: 'physics',
    fieldLabel: 'الفيزياء وعلم الفلك',
    title: 'قوانين الديناميكا الحرارية والبصريات الموجية',
    subtitle: 'من حركة الجزيئات إلى ضوء النجوم البعيدة',
    summary:
      'تشرح الفيزياء التوازن المحكم للطاقة والمادة في الكون؛ بدءاً من قانون حفظ الطاقة الذي يحكم المحركات والكائنات الحية، وصولاً إلى انكسار الضوء الذي أسسه ابن الهيثم.',
    keyFacts: [
      'الطاقة لا تفنى ولا تستحدث من العدم في نظام معزول، بل تتحول من صورة إلى أخرى بدقة.',
      'سرعة الضوء في الفراغ تقارب 299,792 كم/ثانية، وهي الحد الأقصى لانتقال الإشارة الفيزيائية.',
      'الأقمار الصناعية تبقى في مداراتها بفضل التوازن الدقيق بين الجاذبية والسرعة المماسية.',
    ],
    practicalRule: 'تأمل سنن الكون المنضبطة يفتح باب الابتكار التطبيقي ويزيد خشوع القلب لعظمة الخالق.',
  },
  {
    id: 'enc-econ-mgmt',
    field: 'economy',
    fieldLabel: 'الاقتصاد والإدارة والتسويق',
    title: 'التدفق النقدي، الميزة التنافسية وإدارة الموارد البشرية',
    subtitle: 'ركائز نجاح المشاريع والمؤسسات الحديثة',
    summary:
      'يرتكز النجاح الاقتصادي والإداري على فهم حاجات السوق الحقيقية، ضبط التكاليف والمخاطر المالية، واستثمار رأس المال البشري بوصفه المحرك الأول للابتكار والجودة.',
    keyFacts: [
      'قاعدة 50/30/20 تساعد الأسر على تقسيم الدخل بين الضروريات والتطوير والادخار الاستثماري.',
      'التسويق المستدام يقوم على الصدق وبناء ثقة طويلة الأمد مع العميل لا على الترويج اللحظي.',
      'تفويض الصلاحيات مع وضوح مؤشرات الأداء يضاعف إنتاجية فرق العمل ويمنع الاحتراق الوظيفي.',
    ],
    practicalRule: 'لا تبدأ مشروعاً قبل تحديد القيمة الحقيقية التي يقدمها للناس ووضع احتياطي سيولة طوارئ.',
  },
  {
    id: 'enc-eng-ai',
    field: 'engineering',
    fieldLabel: 'الهندسة والتقنية والبيانات',
    title: 'مبادئ الهندسة الأنظمة والطاقة المتجددة والأمن السيبراني',
    subtitle: 'تصميم الأنظمة الموثوقة والمستدامة',
    summary:
      'تجمع الهندسة المعاصرة بين التحليل الرياضي والتجريب المخبري لتشييد شبكات الطاقة النظيفة، الأنظمة الذكية، والبنى التحتية الآمنة المقاومة للأعطال.',
    keyFacts: [
      'الألواح الشمسية الكهروضوئية تحول الفوتونات مباشرة إلى تيار كهربائي بكفاءة متزايدة باستمرار.',
      'التشفير القوي والمصادقة متعددة العوامل يحميان الأنظمة الرقمية من أكثر من 95% من الاختراقات.',
      'الصيانة التنبؤية عبر الحساسات تخفض أعطال المصانع والشبكات قبل وقوعها.',
    ],
    practicalRule: 'صمّم دائماً هامش أمان هندسياً واختبر الأنظمة تحت أقصى ظروف التشغيل المتوقعة.',
  },
  {
    id: 'enc-hist-andalus',
    field: 'history',
    fieldLabel: 'التاريخ والحضارة والسوسيولوجيا',
    title: 'مسار الحضارة الإسلامية والجامعات الأولى في التاريخ',
    subtitle: 'من القرويين وبغداد وقرطبة إلى النهضة الإنسانية',
    summary:
      'توثق الدراسات الحضارية أن الحواضر العربية الإسلامية أسست أقدم الجامعات المستمرة والمستشفيات العامة والأوقاف العلمية، وطوّرت مناهج البحث التجريبي والترجمة والتدوين التاريخي.',
    keyFacts: [
      'جامعة القرويين بفاس تأسست عام 859 م على يد فاطمة الفهرية كأقدم جامعة مستمرة في العالم.',
      'بيت الحكمة في بغداد ومكتبة قرطبة احتضنتا مئات الآلاف من المخطوطات في كل الفنون.',
      'الأوقاف الخيرية مولت الرعاية الصحية والتعليم وإيواء المسافرين مجاناً لقرون طويلة.',
    ],
    practicalRule: 'معرفة التاريخ الموضوعي تمنح الأمة بوصلة وعي وتحول الأمجاد الماضية إلى حافز عمل معاصر.',
  },
];

export const ProEncyclopediaView: React.FC<{ language: Language }> = ({ language }) => {
  const [field, setField] = useState<EncField>('all');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ENCYCLOPEDIA_ENTRIES.filter((item) => {
      if (field !== 'all' && item.field !== field) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.fieldLabel.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.keyFacts.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [field, query]);

  const handleCopy = async (item: EncyclopediaEntry) => {
    const txt = `${item.title}\n${item.fieldLabel}\n\n${item.summary}\n\nالحقائق الرئيسية:\n- ${item.keyFacts.join('\n- ')}\n\nالقاعدة العملية: ${item.practicalRule}`;
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <div
        className="rounded-3xl p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: '#1E3A8A', color: '#FDE047' }}
            >
              <Atom className="w-6 h-6" />
            </span>
            <div>
              <h2 className="font-arabic-serif text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {language === 'ar' ? 'الموسوعة العلمية والمعرفية الشاملة' : 'Pro Science & Knowledge Encyclopedia'}
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                ملخصات أكاديمية مركزة في علم النفس، الطب، الفيزياء، الاقتصاد والإدارة، الهندسة، والتاريخ.
              </p>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--accent-soft)] text-[var(--accent-primary)]">
            {formatDigits(filtered.length)} مقالاً علمياً
          </span>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 right-3 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في الموسوعة (مثال: الذاكرة، القلب، التسويق، القرويين)..."
            className="w-full min-h-[42px] rounded-xl pr-9 pl-3 text-sm outline-none border"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(
            [
              { id: 'all', label: 'جميع التخصصات' },
              { id: 'psychology', label: 'علم النفس والتربية' },
              { id: 'medicine', label: 'الطب والصحة' },
              { id: 'economy', label: 'الاقتصاد والإدارة' },
              { id: 'engineering', label: 'الهندسة والتقنية' },
              { id: 'physics', label: 'الفيزياء والفلك' },
              { id: 'history', label: 'التاريخ والحضارة' },
            ] as { id: EncField; label: string }[]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setField(f.id)}
              className="min-h-[38px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition"
              style={{
                backgroundColor: field === f.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: field === f.id ? '#FFFFFF' : 'var(--text-secondary)',
                border: `1px solid ${field === f.id ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((entry) => (
          <article
            key={entry.id}
            className="rounded-3xl p-5 space-y-3.5 flex flex-col justify-between"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[var(--gold-soft)] text-[var(--accent-gold)]">
                  {entry.fieldLabel}
                </span>
              </div>
              <h3 className="font-arabic-serif text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {entry.title}
              </h3>
              <p className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                {entry.subtitle}
              </p>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {entry.summary}
              </p>
              <ul className="space-y-1.5 pt-1">
                {entry.keyFacts.map((fact, idx) => (
                  <li key={idx} className="text-xs flex items-start gap-2" style={{ color: 'var(--text-primary)' }}>
                    <span className="font-bold text-[var(--accent-primary)]">•</span>
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
              <div
                className="rounded-2xl p-3 text-xs font-semibold"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                <span style={{ color: 'var(--accent-gold)' }}>الخلاصة العملية: </span>
                {entry.practicalRule}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => void handleCopy(entry)}
                className="min-h-[38px] px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
              >
                {copiedId === entry.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === entry.id ? 'تم النسخ' : 'نسخ الملخص'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  printOrSaveAsPdf(
                    entry.title,
                    entry.fieldLabel,
                    [
                      { title: entry.subtitle, body: entry.summary, notes: entry.keyFacts },
                      { title: 'القاعدة التطبيقية', body: entry.practicalRule },
                    ],
                    language
                  )
                }
                className="min-h-[38px] px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
              >
                <Printer className="w-3.5 h-3.5" />
                <span>PDF</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 2. CALLIGRAPHY STUDIO VIEW — مرسم الخط العربي التفاعلي
// ============================================================================
const TRACE_TEMPLATES = [
  { id: 'none', label: 'لوحة حرة', text: '' },
  { id: 'bismillah', label: 'بسم الله', text: 'بِسْمِ اللَّهِ' },
  { id: 'subhan', label: 'سبحان الله', text: 'سُبْحَانَ اللَّهِ' },
  { id: 'alhamd', label: 'الحمد لله', text: 'الْحَمْدُ لِلَّهِ' },
  { id: 'muhammad', label: 'محمد ﷺ', text: 'مُحَمَّدٌ ﷺ' },
] as const;

const INK_PALETTE = [
  { id: 'obsidian', label: 'حبر أسود ملكي', color: '#0F172A' },
  { id: 'gold', label: 'ذهب أندلسي', color: '#B45309' },
  { id: 'emerald', label: 'زمرد المسجد', color: '#065F46' },
  { id: 'crimson', label: 'قرمزي دمشقي', color: '#9F1239' },
  { id: 'cobalt', label: 'لازوردي أندلسي', color: '#1D4ED8' },
];

export const CalligraphyStudioView: React.FC<{ language: Language }> = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<ImageData[]>([]);

  const [inkColor, setInkColor] = useState(INK_PALETTE[0].color);
  const [nibSize, setNibSize] = useState(14);
  const [nibMode, setNibMode] = useState<'qalam_45' | 'qalam_30' | 'round'>('qalam_45');
  const [paperMode, setPaperMode] = useState<'parchment' | 'white' | 'night'>('parchment');
  const [showGrid, setShowGrid] = useState(true);
  const [templateId, setTemplateId] = useState<string>('bismillah');

  const paperBg =
    paperMode === 'parchment' ? '#FBF3DF' : paperMode === 'night' ? '#0F172A' : '#FFFFFF';

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const pushSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    historyRef.current = [...historyRef.current.slice(-14), ctx.getImageData(0, 0, canvas.width, canvas.height)];
  };

  const drawCalligraphyStamp = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    ctx.fillStyle = nibMode === 'round' ? inkColor : inkColor;
    if (nibMode === 'round') {
      ctx.beginPath();
      ctx.arc(x, y, nibSize / 2.2, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    const angle = nibMode === 'qalam_45' ? -Math.PI / 4 : -Math.PI / 6;
    const dx = Math.cos(angle) * (nibSize * 0.58);
    const dy = Math.sin(angle) * (nibSize * 0.58);
    ctx.lineWidth = Math.max(2.2, nibSize * 0.22);
    ctx.lineCap = 'round';
    ctx.strokeStyle = inkColor;
    ctx.beginPath();
    ctx.moveTo(x - dx, y - dy);
    ctx.lineTo(x + dx, y + dy);
    ctx.stroke();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pushSnapshot();
    const pt = getCoords(e);
    drawingRef.current = true;
    lastPtRef.current = pt;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) drawCalligraphyStamp(ctx, pt.x, pt.y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPtRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pt = getCoords(e);
    const prev = lastPtRef.current;
    const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
    const steps = Math.max(1, Math.ceil(dist / 1.8));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      drawCalligraphyStamp(ctx, prev.x + (pt.x - prev.x) * t, prev.y + (pt.y - prev.y) * t);
    }
    lastPtRef.current = pt;
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || historyRef.current.length === 0) return;
    const prev = historyRef.current[historyRef.current.length - 1];
    historyRef.current = historyRef.current.slice(0, -1);
    ctx.putImageData(prev, 0, 0);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    pushSnapshot();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleExportPng = () => {
    const srcCanvas = canvasRef.current;
    if (!srcCanvas) return;
    const out = document.createElement('canvas');
    out.width = srcCanvas.width;
    out.height = srcCanvas.height;
    const ctx = out.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = paperBg;
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(srcCanvas, 0, 0);
    const link = document.createElement('a');
    link.download = `arabic-calligraphy-${Date.now()}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
  };

  const activeTemplate = TRACE_TEMPLATES.find((t) => t.id === templateId);

  return (
    <div className="space-y-4 pb-8">
      <div
        className="rounded-3xl p-5 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: '#78350F', color: '#FDE68A' }}
            >
              <Feather className="w-6 h-6" />
            </span>
            <div>
              <h2 className="font-arabic-serif text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                مرسم الخط العربي التفاعلي (قلم القصبة)
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                تدرّب على كتابة الخط العربي بقلم مشطوف حقيقي (45° و30°) مع قوالب تتبع وحفظ اللوحة كصورة PNG.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleUndo}
              className="min-h-[38px] px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer bg-[var(--bg-surface-alt)]"
              style={{ color: 'var(--text-primary)' }}
            >
              <Undo2 className="w-4 h-4" />
              <span>تراجع</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="min-h-[38px] px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer bg-rose-500/15 text-rose-600"
            >
              <Eraser className="w-4 h-4" />
              <span>مسح اللوحة</span>
            </button>
            <button
              type="button"
              onClick={handleExportPng}
              className="min-h-[38px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer bg-[var(--accent-primary)] text-white"
            >
              <Download className="w-4 h-4" />
              <span>حفظ PNG</span>
            </button>
          </div>
        </div>

        {/* Tools & Paper controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="rounded-2xl p-3 space-y-2 bg-[var(--bg-surface-alt)]">
            <div className="font-bold" style={{ color: 'var(--text-primary)' }}>لون الحبر</div>
            <div className="flex flex-wrap items-center gap-2">
              {INK_PALETTE.map((ink) => (
                <button
                  key={ink.id}
                  type="button"
                  onClick={() => setInkColor(ink.color)}
                  title={ink.label}
                  className="w-8 h-8 rounded-full border-2 cursor-pointer transition-transform"
                  style={{
                    backgroundColor: ink.color,
                    borderColor: inkColor === ink.color ? '#F59E0B' : 'transparent',
                    transform: inkColor === ink.color ? 'scale(1.15)' : undefined,
                  }}
                />
              ))}
            </div>
          </div>

          <div className="rounded-2xl p-3 space-y-2 bg-[var(--bg-surface-alt)]">
            <div className="flex items-center justify-between font-bold" style={{ color: 'var(--text-primary)' }}>
              <span>عرض سن القلم</span>
              <span className="font-mono">{formatDigits(nibSize)} px</span>
            </div>
            <input
              type="range"
              min={6}
              max={28}
              value={nibSize}
              onChange={(e) => setNibSize(Number(e.target.value))}
              className="w-full accent-[var(--accent-primary)]"
            />
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'qalam_45', label: 'قصبة 45°' },
                  { id: 'qalam_30', label: 'قصبة 30°' },
                  { id: 'round', label: 'ريشة دائرية' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setNibMode(m.id)}
                  className="flex-1 py-1 rounded-lg font-bold cursor-pointer"
                  style={{
                    backgroundColor: nibMode === m.id ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: nibMode === m.id ? '#FFFFFF' : 'var(--text-secondary)',
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl p-3 space-y-2 bg-[var(--bg-surface-alt)]">
            <div className="font-bold" style={{ color: 'var(--text-primary)' }}>الورق ونموذج التتبع</div>
            <div className="flex flex-wrap gap-1.5">
              {TRACE_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setTemplateId(tpl.id)}
                  className="px-2 py-1 rounded-lg font-bold cursor-pointer"
                  style={{
                    backgroundColor: templateId === tpl.id ? 'var(--accent-gold)' : 'var(--bg-surface)',
                    color: templateId === tpl.id ? '#0F172A' : 'var(--text-secondary)',
                  }}
                >
                  {tpl.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-1">
              {(['parchment', 'white', 'night'] as const).map((pm) => (
                <button
                  key={pm}
                  type="button"
                  onClick={() => setPaperMode(pm)}
                  className="px-2 py-1 rounded-lg font-bold cursor-pointer"
                  style={{
                    backgroundColor: paperMode === pm ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: paperMode === pm ? '#FFFFFF' : 'var(--text-secondary)',
                  }}
                >
                  {pm === 'parchment' ? 'رق معتق' : pm === 'white' ? 'أبيض' : 'ليلي'}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowGrid((g) => !g)}
                className="px-2 py-1 rounded-lg font-bold cursor-pointer ms-auto"
                style={{
                  backgroundColor: showGrid ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  color: 'var(--accent-primary)',
                }}
              >
                {showGrid ? 'إخفاء السطور' : 'إظهار السطور'}
              </button>
            </div>
          </div>
        </div>

        {/* Drawing Canvas Frame */}
        <div
          className="relative w-full h-[360px] sm:h-[420px] rounded-2xl overflow-hidden border-2 select-none"
          style={{
            backgroundColor: paperBg,
            borderColor: 'var(--accent-gold)',
          }}
        >
          {showGrid && (
            <div
              className="absolute inset-0 pointer-events-none opacity-25"
              style={{
                backgroundImage:
                  'linear-gradient(to bottom, transparent 49%, rgba(180,83,9,0.5) 50%, transparent 51%)',
                backgroundSize: '100% 72px',
              }}
            />
          )}

          {activeTemplate?.text && (
            <div
              className="absolute inset-0 pointer-events-none flex items-center justify-center font-arabic-serif select-none"
              style={{
                fontSize: 'clamp(44px, 9vw, 92px)',
                color: paperMode === 'night' ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.1)',
              }}
            >
              {activeTemplate.text}
            </div>
          )}

          <canvas
            ref={canvasRef}
            width={1000}
            height={420}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative z-10 w-full h-full touch-none cursor-crosshair"
          />
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. FASTING TRACKER VIEW — متتبع الصيام والنوافل
// ============================================================================
type FastKind = 'mon_thu' | 'white_days' | 'qada' | 'voluntary' | 'arafah_ashura';

interface FastingLogEntry {
  id: string;
  dateIso: string;
  kind: FastKind;
  note: string;
}

const FASTING_STORAGE_KEY = 'maalem_fasting_tracker_v1';

const FAST_KIND_META: Record<FastKind, { label: string; reward: string }> = {
  mon_thu: { label: 'صيام الاثنين والخميس', reward: 'تُعرض الأعمال على الله في هذين اليومين' },
  white_days: { label: 'الأيام البيض (١٣-١٤-١٥)', reward: 'كصيام الدهر كله في الأجر' },
  qada: { label: 'قضاء أيام من رمضان', reward: 'أداء الفرض وتبرئة الذمة' },
  arafah_ashura: { label: 'عرفة / عاشوراء / شوال', reward: 'تكفير ذنوب سنتين أو سنة أو ست من شوال' },
  voluntary: { label: 'صيام تطوع عام', reward: 'من صام يوماً في سبيل الله باعد الله وجهه عن النار' },
};

export const FastingTrackerView: React.FC<{ language: Language }> = () => {
  const [logs, setLogs] = useState<FastingLogEntry[]>(() => {
    try {
      const raw = localStorage.getItem(FASTING_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as FastingLogEntry[]) : [];
    } catch {
      return [];
    }
  });
  const [qadaGoal, setQadaGoal] = useState<number>(() => {
    const raw = localStorage.getItem('maalem_fasting_qada_goal');
    return raw ? Math.max(0, Number(raw) || 0) : 0;
  });
  const [kind, setKind] = useState<FastKind>('mon_thu');
  const [dateIso, setDateIso] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(FASTING_STORAGE_KEY, JSON.stringify(logs));
    } catch {
      // ignore
    }
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('maalem_fasting_qada_goal', String(qadaGoal));
  }, [qadaGoal]);

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: FastingLogEntry = {
      id: `fast-${Date.now()}`,
      dateIso: dateIso || new Date().toISOString().slice(0, 10),
      kind,
      note: note.trim() || FAST_KIND_META[kind].label,
    };
    setLogs((prev) => [entry, ...prev]);
    setNote('');
    playTasbeehTap();
  };

  const qadaDoneCount = logs.filter((l) => l.kind === 'qada').length;
  const sunnahCount = logs.filter((l) => l.kind !== 'qada').length;

  return (
    <div className="space-y-5 pb-8">
      <div
        className="rounded-3xl p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: '#065F46', color: '#FDE047' }}
            >
              <Moon className="w-6 h-6" />
            </span>
            <div>
              <h2 className="font-arabic-serif text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                متتبع الصيام والنوافل وقضاء رمضان
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                سجّل صيامك اليومي (الاثنين والخميس، الأيام البيض، ست من شوال، والقضاء) وتابع رصيدك المبارك.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="px-3.5 py-2 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-primary)] text-xs font-bold">
              إجمالي الأيام: {formatDigits(logs.length)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl p-4 bg-[var(--bg-surface-alt)] space-y-1">
            <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>أيام صيام النوافل</div>
            <div className="text-2xl font-bold font-mono" style={{ color: 'var(--accent-primary)' }}>
              {formatDigits(sunnahCount)} يوماً
            </div>
          </div>
          <div className="rounded-2xl p-4 bg-[var(--bg-surface-alt)] space-y-1">
            <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>أيام القضاء المنجزة</div>
            <div className="text-2xl font-bold font-mono" style={{ color: 'var(--accent-gold)' }}>
              {formatDigits(qadaDoneCount)} / {formatDigits(qadaGoal)}
            </div>
          </div>
          <div className="rounded-2xl p-4 bg-[var(--bg-surface-alt)] space-y-1.5">
            <label className="block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              هدف أيام القضاء المطلوبة:
            </label>
            <input
              type="number"
              min={0}
              max={60}
              value={qadaGoal}
              onChange={(e) => setQadaGoal(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3 py-1.5 rounded-xl text-sm font-bold border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
        </div>

        <form onSubmit={handleAddLog} className="grid grid-cols-1 md:grid-cols-4 gap-2.5 pt-2">
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as FastKind)}
            className="min-h-[42px] px-3 rounded-xl text-xs font-bold border"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            {(Object.keys(FAST_KIND_META) as FastKind[]).map((k) => (
              <option key={k} value={k}>
                {FAST_KIND_META[k].label}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dateIso}
            onChange={(e) => setDateIso(e.target.value)}
            className="min-h-[42px] px-3 rounded-xl text-xs font-bold border"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />

          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="ملاحظة اختيارية (نية، دعاء الإفطار...)"
            className="min-h-[42px] px-3 rounded-xl text-xs border"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />

          <button
            type="submit"
            className="min-h-[42px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer bg-[var(--accent-primary)] text-white"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>تسجيل يوم صيام</span>
          </button>
        </form>
      </div>

      <div className="space-y-2.5">
        {logs.length === 0 ? (
          <div
            className="rounded-2xl p-6 text-center text-sm"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            لم تُسجل أيام صيام بعد — اضغط «تسجيل يوم صيام» لتوثيق صيامك وتحصيل الثبات على النوافل.
          </div>
        ) : (
          logs.map((entry) => (
            <div
              key={entry.id}
              className="rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="space-y-0.5">
                <div className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{FAST_KIND_META[entry.kind].label}</span>
                  <span className="text-xs font-mono text-[var(--accent-primary)]">({entry.dateIso})</span>
                </div>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {entry.note} — {FAST_KIND_META[entry.kind].reward}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLogs((prev) => prev.filter((x) => x.id !== entry.id))}
                className="p-2 rounded-xl text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                aria-label="حذف السجل"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 4. STUDY FOCUS VIEW — مؤقت التركيز وطلب العلم (Pomodoro)
// ============================================================================
interface StudyTask {
  id: string;
  title: string;
  done: boolean;
}

const STUDY_STORAGE_KEY = 'maalem_study_focus_v1';

export const StudyFocusView: React.FC<{ language: Language }> = () => {
  const [presetMinutes, setPresetMinutes] = useState<25 | 45 | 50 | 5>(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(STUDY_STORAGE_KEY);
      if (!raw) return 0;
      const parsed = JSON.parse(raw) as { sessions?: number };
      return parsed.sessions || 0;
    } catch {
      return 0;
    }
  });
  const [tasks, setTasks] = useState<StudyTask[]>(() => {
    try {
      const raw = localStorage.getItem(STUDY_STORAGE_KEY);
      if (!raw) {
        return [
          { id: 't1', title: 'مراجعة ورد القرآن والتدبر اليومي', done: false },
          { id: 't2', title: 'جلسة دراسة ومطالعة كتاب نافع', done: false },
        ];
      }
      const parsed = JSON.parse(raw) as { tasks?: StudyTask[] };
      return Array.isArray(parsed.tasks) ? parsed.tasks : [];
    } catch {
      return [];
    }
  });
  const [newTaskTitle, setNewTaskTitle] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify({ sessions: sessionsCompleted, tasks }));
    } catch {
      // ignore
    }
  }, [sessionsCompleted, tasks]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playReminderSound('chime');
          if (presetMinutes >= 15) {
            setSessionsCompleted((s) => s + 1);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, presetMinutes]);

  const selectPreset = (mins: 25 | 45 | 50 | 5) => {
    setRunning(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const pct = Math.max(0, Math.min(100, (secondsLeft / (presetMinutes * 60)) * 100));

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newTaskTitle.trim();
    if (!clean) return;
    setTasks((prev) => [{ id: `st-${Date.now()}`, title: clean, done: false }, ...prev]);
    setNewTaskTitle('');
  };

  return (
    <div className="space-y-5 pb-8">
      <div
        className="rounded-3xl p-5 sm:p-6 space-y-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: '#1E40AF', color: '#FEF08A' }}
            >
              <Clock className="w-6 h-6" />
            </span>
            <div>
              <h2 className="font-arabic-serif text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                مؤقت التركيز وطلب العلم العميق
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                نظم وقت الحفظ والمطالعة والعمل بنظام بومودورو الهادئ مع تنبيه نغمة لطيفة بدون أي صوت آلي.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[var(--gold-soft)] text-[var(--accent-gold)] text-xs font-bold">
            <Flame className="w-4 h-4" />
            <span>جلسات مكتملة: {formatDigits(sessionsCompleted)}</span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {(
            [
              { m: 25, label: '٢٥ دقيقة (تركيز)' },
              { m: 45, label: '٤٥ دقيقة (حفظ/دراسة)' },
              { m: 50, label: '٥٠ دقيقة (عميق)' },
              { m: 5, label: '٥ دقائق (استراحة)' },
            ] as const
          ).map((p) => (
            <button
              key={p.m}
              type="button"
              onClick={() => selectPreset(p.m)}
              className="min-h-[38px] px-3.5 rounded-xl text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: presetMinutes === p.m ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: presetMinutes === p.m ? '#FFFFFF' : 'var(--text-secondary)',
              }}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col items-center gap-4 py-2">
          <div
            className="w-52 h-52 rounded-full flex flex-col items-center justify-center border-8 transition-all"
            style={{
              borderColor: running ? 'var(--accent-primary)' : 'var(--border-subtle)',
              background: `radial-gradient(circle, var(--bg-surface-alt) ${Math.round(pct * 0.6)}%, var(--bg-surface) 100%)`,
            }}
          >
            <div className="font-mono text-4xl sm:text-5xl font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </div>
            <div className="text-xs font-semibold mt-1" style={{ color: 'var(--text-secondary)' }}>
              {presetMinutes === 5 ? 'استراحة تجديد النشاط' : 'جلسة تحصيل علمي'}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="min-h-[44px] px-6 rounded-2xl text-sm font-bold flex items-center gap-2 cursor-pointer bg-[var(--accent-primary)] text-white"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{running ? 'إيقاف مؤقت' : 'ابدأ الجلسة'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(presetMinutes * 60);
              }}
              className="min-h-[44px] px-4 rounded-2xl text-sm font-bold flex items-center gap-1.5 cursor-pointer bg-[var(--bg-surface-alt)]"
              style={{ color: 'var(--text-primary)' }}
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة</span>
            </button>
          </div>
        </div>

        <div
          className="rounded-2xl p-3.5 text-center font-arabic-serif text-sm"
          style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--text-primary)' }}
        >
          <Sparkles className="w-4 h-4 inline mx-1 text-[var(--accent-gold)]" />
          «رَبِّ زِدْنِي عِلْمًا · اللَّهُمَّ انْفَعْنِي بِمَا عَلَّمْتَنِي وَعَلِّمْنِي مَا يَنْفَعُنِي وَزِدْنِي عِلْمًا»
        </div>
      </div>

      {/* Focus Tasks Checklist */}
      <div
        className="rounded-3xl p-5 space-y-3"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <BookOpen className="w-4 h-4 text-[var(--accent-primary)]" />
          <span>قائمة مهام المذاكرة والقراءة</span>
        </h3>
        <form onSubmit={addTask} className="flex gap-2">
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="أضف هدفاً تعليمياً (مثل: قراءة 20 صفحة من مقدمة ابن خلدون)..."
            className="flex-1 min-h-[40px] px-3 rounded-xl text-xs border"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
          <button
            type="submit"
            className="min-h-[40px] px-4 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer bg-[var(--accent-primary)] text-white"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة</span>
          </button>
        </form>
        <div className="space-y-2">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 bg-[var(--bg-surface-alt)]"
            >
              <button
                type="button"
                onClick={() =>
                  setTasks((prev) =>
                    prev.map((x) => (x.id === task.id ? { ...x, done: !x.done } : x))
                  )
                }
                className="flex items-center gap-2.5 text-start flex-1 cursor-pointer"
              >
                <span
                  className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                    task.done
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-[var(--border-subtle)]'
                  }`}
                >
                  {task.done && <Check className="w-3.5 h-3.5" />}
                </span>
                <span
                  className={`text-xs sm:text-sm font-medium ${task.done ? 'line-through opacity-60' : ''}`}
                  style={{ color: 'var(--text-primary)' }}
                >
                  {task.title}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setTasks((prev) => prev.filter((x) => x.id !== task.id))}
                className="p-1.5 text-rose-600 cursor-pointer"
                aria-label="حذف"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
