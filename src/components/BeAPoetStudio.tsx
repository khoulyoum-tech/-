import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Feather,
  Home,
  Info,
  Menu,
  Plus,
  Scale,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import {
  ARUD_ENCYCLOPEDIA,
  ARUD_INPUT_INSTRUCTIONS,
  ArudTopicEntry,
} from '../data/arudEncyclopediaData';

interface BahrSpec {
  id: string;
  name: string;
  tafaila: string;
  unit: string;
  pattern: string;
  keyVerse: string;
  style: 'vertical' | 'free' | 'both';
}

const ARABIC_BUHOOR: BahrSpec[] = [
  { id: 'tawil', name: 'الطويل', tafaila: 'فعولن مفاعيلن فعولن مفاعيلن', unit: 'فعولن', pattern: '10110 1010110 10110 1010110', keyVerse: 'طويلٌ له دون البحور فضائلُ • فعولن مفاعيلن فعولن مفاعلُ', style: 'vertical' },
  { id: 'kamil', name: 'الكامل', tafaila: 'متفاعلن متفاعلن متفاعلن', unit: 'متفاعلن', pattern: '110110 110110 110110', keyVerse: 'كَمُلَ الجمالُ من البحور الكاملُ • متفاعلن متفاعلن متفاعلُ', style: 'both' },
  { id: 'basit', name: 'البسيط', tafaila: 'مستفعلن فاعلن مستفعلن فاعلن', unit: 'مستفعلن', pattern: '1010110 10110 1010110 10110', keyVerse: 'إن البسيط لديه يُبسط الأملُ • مستفعلن فاعلن مستفعلن فَعِلُ', style: 'vertical' },
  { id: 'wafir', name: 'الوافر', tafaila: 'مفاعلتن مفاعلتن فعولن', unit: 'مفاعلتن', pattern: '1101110 1101110 10110', keyVerse: 'بحور الشعر وافرها جميلُ • مفاعلتن مفاعلتن فعولُ', style: 'vertical' },
  { id: 'rajaz', name: 'الرجز', tafaila: 'مستفعلن مستفعلن مستفعلن', unit: 'مستفعلن', pattern: '1010110 1010110 1010110', keyVerse: 'في أبحر الأرجاز بحرٌ يسهلُ • مستفعلن مستفعلن مستفعلُ', style: 'both' },
  { id: 'ramal', name: 'الرمل', tafaila: 'فاعلاتن فاعلاتن فاعلاتن', unit: 'فاعلاتن', pattern: '1011010 1011010 1011010', keyVerse: 'رملُ الأبحر يرويه الثقاتُ • فاعلاتن فاعلاتن فاعلاتُ', style: 'both' },
  { id: 'mutaqarib', name: 'المتقارب', tafaila: 'فعولن فعولن فعولن فعولن', unit: 'فعولن', pattern: '10110 10110 10110 10110', keyVerse: 'عن المتقارب قال الخليلُ • فعولن فعولن فعولن فعولُ', style: 'both' },
  { id: 'khafif', name: 'الخفيف', tafaila: 'فاعلاتن مستفعلن فاعلاتن', unit: 'فاعلاتن', pattern: '1011010 1010110 1011010', keyVerse: 'يا خفيفاً خفت به الحركاتُ • فاعلاتن مستفعلن فاعلاتُ', style: 'vertical' },
  { id: 'sari', name: 'السريع', tafaila: 'مستفعلن مستفعلن فاعلن', unit: 'مستفعلن', pattern: '1010110 1010110 10110', keyVerse: 'بحرٌ سريعٌ ما له ساحلُ • مستفعلن مستفعلن فاعلُ', style: 'vertical' },
  { id: 'hazaj', name: 'الهزج', tafaila: 'مفاعيلن مفاعيلن', unit: 'مفاعيلن', pattern: '1010110 1010110', keyVerse: 'على الأهزاج تسهيلُ • مفاعيلن مفاعيلُ', style: 'both' },
  { id: 'mutadarak', name: 'المتدارك (الخبب)', tafaila: 'فاعلن فاعلن فاعلن فاعلن', unit: 'فاعلن', pattern: '10110 10110 10110 10110', keyVerse: 'حركات المحدث تنتقلُ • فَعِلن فَعِلن فَعِلن فَعِلُ', style: 'both' },
];

/** Exact inline Arabic diacritic & hamza keys matching the reference Awzan toolbar */
const DIACRITIC_KEYS: { label: string; value: string; title: string }[] = [
  { label: 'أ', value: 'أ', title: 'ألف مهموزة مفتوحة' },
  { label: 'إ', value: 'إ', title: 'ألف مهموزة مكسورة' },
  { label: 'آ', value: 'آ', title: 'ألف مد' },
  { label: 'ْ', value: '\u0652', title: 'سكون' },
  { label: 'ّ', value: '\u0651', title: 'شدة' },
  { label: 'َ', value: '\u064E', title: 'فتحة' },
  { label: 'ِ', value: '\u0650', title: 'كسرة' },
  { label: 'ُ', value: '\u064F', title: 'ضمة' },
  { label: 'ً', value: '\u064B', title: 'تنوين فتح' },
  { label: 'ٍ', value: '\u064D', title: 'تنوين كسر' },
  { label: 'ٌ', value: '\u064C', title: 'تنوين ضم' },
  { label: 'ٰ', value: '\u0670', title: 'ألف خنجرية' },
];

const RHYME_WORD_BANK: Record<string, string[]> = {
  ر: ['الفجر', 'القدر', 'القمر', 'السفر', 'البصر', 'المطر', 'الشجر', 'الأثر', 'الزهر', 'الصبر', 'الخبر', 'العمر'],
  ل: ['الأمل', 'العمل', 'الجبل', 'الطَّلل', 'العسل', 'الخجل', 'الوصل', 'الفصل', 'الفضل', 'السبل', 'الأجل', 'الليل'],
  م: ['السلام', 'الكلام', 'الغمام', 'الظلام', 'المقام', 'التمام', 'العظام', 'الإمام', 'النسيم', 'الكريم', 'الرحيم', 'الهمم'],
  ن: ['الوطن', 'الزمن', 'الحسن', 'اليقين', 'الحنين', 'الأمين', 'الجبين', 'السنين', 'السكون', 'العيون', 'الغصون', 'الشجون'],
  د: ['المجد', 'الوعد', 'البعد', 'السعد', 'الرشد', 'الحمد', 'الود', 'الفرد', 'الغد', 'الخالد', 'الشاهد', 'العهد'],
  ب: ['القلب', 'الدرب', 'الحب', 'العذب', 'القرب', 'السحب', 'الكتب', 'الشهب', 'العرب', 'الأدب', 'الطلب', 'النسب'],
  س: ['الشمس', 'الهمس', 'الأمس', 'النفس', 'القدس', 'الحس', 'الأنس', 'الغرس', 'القبس', 'الدرس', 'الرأس', 'الغلس'],
  ع: ['الربيع', 'البديع', 'الرفيع', 'الجميع', 'الطلوع', 'الدموع', 'الشموع', 'الرجوع', 'الخشوع', 'المسموع', 'الينبوع', 'الوسيع'],
  ق: ['الأفق', 'الصدق', 'الحق', 'الشوق', 'البرق', 'الشرق', 'العبق', 'الودق', 'الخلق', 'الرفيق', 'الطريق', 'البريق'],
  ت: ['الحياة', 'الصلاة', 'النجاة', 'الصفات', 'الذكريات', 'الكلمات', 'الخطوات', 'النسمات', 'الأمنيات', 'الغدوات', 'السبات', 'النبات'],
  ه: ['نداه', 'مداه', 'سماه', 'هواه', 'صفاه', 'ضياه', 'علاه', 'وفاه', 'رضاه', 'شذاه', 'جناه', 'بهاه'],
};

const OFFLINE_COMPLETIONS: Record<string, string[]> = {
  ر: [
    'وتمضي الليالي بطولِ السَّهَرْ • ويُشرقُ فجرٌ جميلُ الأثَرْ',
    'فإنَّ معَ العُسرِ يُسراً قريباً • وبابُ النَّجاحِ مفتَّحُ الخَبَرْ',
  ],
  ل: [
    'ويسري في القلبِ نورُ الأملْ • ويُثمرُ صبرُكَ خيرَ العملْ',
    'فلا تيأسنَّ إذا ما دَجا • سيعقبُ ليلَكَ صبحٌ جللْ',
  ],
  م: [
    'ويصفو الزمانُ بظلِّ السَّلامْ • وتزهو القلوبُ بحلوِ الكلامْ',
    'فإنَّ الكريمَ يُنيرُ الدروبَ • كما يُشرقُ البدرُ وسطَ الظلامْ',
  ],
  ن: [
    'وتحيا النفوسُ بحبِّ الوطنْ • ويبقى الوفاءُ على مرِّ الزمنْ',
    'فكم من غريبٍ تذكَّرَ داراً • ففاضتْ عيونُهُ شوقَ الحنينْ',
  ],
};

const POEM_SAVED_KEY = 'zad_be_a_poet_saved_v1';

interface SavedPoem {
  id: string;
  title: string;
  mode: 'vertical' | 'free';
  text: string;
  bahrName: string;
  createdAt: string;
}

type StudioPage = 'hub' | 'weigh' | 'compose' | 'arud' | 'instructions' | 'saved' | 'rhyme' | 'about';

const HARAKAT_RE = /[\u064E\u064F\u0650\u064B\u064C\u064D]/;
const SUKUN = '\u0652';
const SHADDA = '\u0651';

function scanArabicLine(line: string): { symbols: string; binary: string; length: number } {
  const clean = line.replace(/[،؛:.!؟«»"'()[\]{}ـ*•]/g, ' ').trim();
  if (!clean) return { symbols: '', binary: '', length: 0 };

  let binary = '';
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (ch === ' ') continue;
    if (HARAKAT_RE.test(ch) || ch === SUKUN || ch === SHADDA) continue;
    const next = clean[i + 1] || '';
    if (next === SHADDA) {
      binary += '01';
      continue;
    }
    if (next === SUKUN) {
      binary += '0';
      continue;
    }
    if (HARAKAT_RE.test(next)) {
      binary += '1';
      continue;
    }
    if (ch === 'ا' || ch === 'و' || ch === 'ي' || ch === 'ى') {
      binary += '0';
    } else {
      binary += '1';
    }
  }
  const symbols = binary
    .split('')
    .map((b) => (b === '1' ? '/' : '°'))
    .join('');
  return { symbols, binary, length: binary.length };
}

function getRhymeLetter(line: string): string {
  const cleaned = line
    .replace(/[\u064B-\u065F\u0670ـ،؛:.!؟«»"'()[\]{}\s*•]/g, '')
    .trim();
  if (!cleaned) return '';
  const last = cleaned.charAt(cleaned.length - 1);
  if ((last === 'ا' || last === 'ه' || last === 'ى') && cleaned.length >= 2) {
    return cleaned.charAt(cleaned.length - 2);
  }
  return last;
}

function similarityScore(a: string, b: string): number {
  if (!a || !b) return 0;
  const maxLen = Math.max(a.length, b.length);
  const minLen = Math.min(a.length, b.length);
  let matches = 0;
  for (let i = 0; i < minLen; i++) {
    if (a[i] === b[i]) matches++;
  }
  return Math.round((matches / maxLen) * 100);
}

export const BeAPoetStudio: React.FC<{ language: Language; initialQuery?: string }> = ({
  language,
  initialQuery,
}) => {
  const [page, setPage] = useState<StudioPage>(initialQuery ? 'weigh' : 'hub');
  const [weighMode, setWeighMode] = useState<'verse' | 'poem'>('verse');
  const [sadr, setSadr] = useState('سَائِلِ العَلْيَاءَ عَنَّا وَالزَّمَانَا');
  const [ajuz, setAjuz] = useState('هَلْ خَفَرْنَا ذِمَّةً مُذْ عَرَفَانَا');
  const [fullPoemInput, setFullPoemInput] = useState(
    initialQuery ||
      'إِذَا الشَّعْبُ يَوْماً أَرَادَ الحَيَاةْ ** فَلَا بُدَّ أَنْ يَسْتَجِيبَ القَدَرْ\nوَلَا بُدَّ لِلَّيْلِ أَنْ يَنْجَلِي ** وَلَا بُدَّ لِلْقَيْدِ أَنْ يَنْكَسِرْ'
  );
  const [activeInputTarget, setActiveInputTarget] = useState<'sadr' | 'ajuz' | 'poem' | 'compose'>('sadr');
  const [weighResultVisible, setWeighResultVisible] = useState<boolean>(false);
  const [tashkeelLoading, setTashkeelLoading] = useState<boolean>(false);
  const [tashkeelNotice, setTashkeelNotice] = useState<string | null>(null);

  const [selectedArudTopic, setSelectedArudTopic] = useState<ArudTopicEntry | null>(null);
  const [arudSearch, setArudSearch] = useState('');

  const [poetryMode, setPoetryMode] = useState<'vertical' | 'free'>('vertical');
  const [title, setTitle] = useState('');
  const [poemText, setPoemText] = useState(
    'إذا الشعب يوما أراد الحياة\nفلا بد أن يستجيب القدر'
  );
  const [selectedBahrId, setSelectedBahrId] = useState<string>('ramal');
  const [selectedRawi, setSelectedRawi] = useState<string>('ر');
  const [completing, setCompleting] = useState(false);
  const [completionResult, setCompletionResult] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [savedPoems, setSavedPoems] = useState<SavedPoem[]>(() => {
    try {
      const raw = localStorage.getItem(POEM_SAVED_KEY);
      return raw ? (JSON.parse(raw) as SavedPoem[]) : [];
    } catch {
      return [];
    }
  });

  const sadrRef = useRef<HTMLInputElement | null>(null);
  const ajuzRef = useRef<HTMLInputElement | null>(null);

  const activeBahr = useMemo(
    () => ARABIC_BUHOOR.find((b) => b.id === selectedBahrId) || ARABIC_BUHOOR[0],
    [selectedBahrId]
  );

  // Combined text used for prosody detection in "زِن" screen
  const weighLines = useMemo(() => {
    if (weighMode === 'verse') {
      return [sadr.trim(), ajuz.trim()].filter(Boolean);
    }
    return fullPoemInput
      .split(/\n+/)
      .flatMap((line) => line.split(/\*\*|•/))
      .map((s) => s.trim())
      .filter(Boolean);
  }, [weighMode, sadr, ajuz, fullPoemInput]);

  const poemLineCount = useMemo(() => {
    if (weighMode === 'verse') return sadr.trim() || ajuz.trim() ? 1 : 0;
    return fullPoemInput
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean).length;
  }, [weighMode, sadr, ajuz, fullPoemInput]);

  const weighAnalysis = useMemo(() => {
    const scanned = weighLines.map((line) => ({
      text: line,
      ...scanArabicLine(line),
      rhyme: getRhymeLetter(line),
    }));
    const bestMatch = ARABIC_BUHOOR.map((b) => {
      const cleanPat = b.pattern.replace(/\s+/g, '');
      const avgScore =
        scanned.length > 0
          ? Math.round(
              scanned.reduce((acc, s) => acc + similarityScore(s.binary, cleanPat), 0) /
                scanned.length
            )
          : 0;
      return { bahr: b, score: avgScore };
    }).sort((a, b) => b.score - a.score)[0];

    const rhymes = scanned.map((s) => s.rhyme).filter(Boolean);
    const unifiedRhyme = rhymes.length >= 2 ? rhymes.every((r) => r === rhymes[0]) : true;

    return { scanned, bestMatch, rhymes, unifiedRhyme };
  }, [weighLines]);

  const composeAnalysis = useMemo(() => {
    const rawLines = poemText
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean);
    const scanned = rawLines.map((line) => ({
      text: line,
      ...scanArabicLine(line),
      rhyme: getRhymeLetter(line),
    }));
    const bestMatch = ARABIC_BUHOOR.filter((b) =>
      poetryMode === 'free' ? b.style !== 'vertical' : true
    )
      .map((b) => {
        const cleanPat = b.pattern.replace(/\s+/g, '');
        const avgScore =
          scanned.length > 0
            ? Math.round(
                scanned.reduce((acc, s) => acc + similarityScore(s.binary, cleanPat), 0) /
                  scanned.length
              )
            : 0;
        return { bahr: b, score: avgScore };
      })
      .sort((a, b) => b.score - a.score)[0];

    return { scanned, bestMatch };
  }, [poemText, poetryMode]);

  const insertDiacritic = (char: string) => {
    if (page === 'weigh') {
      if (weighMode === 'verse') {
        if (activeInputTarget === 'ajuz') {
          setAjuz((prev) => prev + char);
          ajuzRef.current?.focus();
        } else {
          setSadr((prev) => prev + char);
          sadrRef.current?.focus();
        }
      } else {
        setFullPoemInput((prev) => prev + char);
      }
    } else if (page === 'compose') {
      setPoemText((prev) => prev + char);
    }
  };

  const handleAutoTashkeel = async () => {
    const sourceText =
      weighMode === 'verse'
        ? `${sadr.trim()}${ajuz.trim() ? ` ** ${ajuz.trim()}` : ''}`
        : fullPoemInput.trim();
    if (!sourceText || tashkeelLoading) return;
    setTashkeelLoading(true);
    setTashkeelNotice(null);
    try {
      const res = await fetch('/api/ai/hub', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'general',
          language: 'ar',
          prompt: `شكّل الأبيات التالية تشكيلاً عربياً صحيحاً دقيقاً فقط دون أي شرح إضافي، وحافظ على الفاصل ** بين الشطرين:\n${sourceText}`,
        }),
      });
      const data = (await res.json()) as { reply?: string };
      if (res.ok && data.reply?.trim()) {
        const cleanReply = data.reply.trim();
        if (weighMode === 'verse') {
          const parts = cleanReply.split(/\*\*|\n/).map((s) => s.trim()).filter(Boolean);
          if (parts[0]) setSadr(parts[0]);
          if (parts[1]) setAjuz(parts[1]);
        } else {
          setFullPoemInput(cleanReply);
        }
        setTashkeelNotice('تم التشكيل التلقائي بنجاح — يمكنك مراجعة الحركات أو الضغط على «أوجد الوزن».');
      } else {
        setTashkeelNotice('تعذر الاتصال بخدمة التشكيل حالياً؛ يمكنك التشكيل يدوياً من شريط الحركات أعلاه.');
      }
    } catch {
      setTashkeelNotice('أنت دون اتصال بالإنترنت؛ استخدم شريط الحركات أعلاه للتشكيل الدقيق السريع.');
    } finally {
      setTashkeelLoading(false);
    }
  };

  const handleAutoComplete = async () => {
    if (completing) return;
    const lastLine =
      poemText
        .split(/\n+/)
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(-1)[0] || '';
    const rhyme = getRhymeLetter(lastLine) || selectedRawi;
    const bahrName = composeAnalysis.bestMatch?.bahr.name || activeBahr.name;

    setCompleting(true);
    setCompletionResult(null);
    try {
      const res = await fetch('/api/ai/hub', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'general',
          language: 'ar',
          prompt: `أكمل هذه الأبيات الشعرية بـ ${
            poetryMode === 'free' ? 'سطرين من الشعر الحر (التفعيلة)' : 'بيت أو بيتين من الشعر العمودي'
          } على بحر ${bahrName} وحرف الروي (${rhyme}):\n${poemText}`,
        }),
      });
      const data = (await res.json()) as { reply?: string };
      if (res.ok && data.reply) {
        setCompletionResult(data.reply);
      } else {
        const list = OFFLINE_COMPLETIONS[rhyme] || OFFLINE_COMPLETIONS['ر'];
        setCompletionResult(`اقتراحات موزونة سريعة (حرف الروي: ${rhyme}):\n${list.join('\n')}`);
      }
    } catch {
      const list = OFFLINE_COMPLETIONS[rhyme] || OFFLINE_COMPLETIONS['ر'];
      setCompletionResult(`اقتراحات موزونة سريعة (حرف الروي: ${rhyme}):\n${list.join('\n')}`);
    } finally {
      setCompleting(false);
    }
  };

  const savePoemRecord = (textToSave: string, bahrLabel: string, customTitle?: string) => {
    const clean = textToSave.trim();
    if (!clean) return;
    const item: SavedPoem = {
      id: `poem-${Date.now()}`,
      title: (customTitle || title).trim() || (poetryMode === 'vertical' ? 'قصيدة موزونة' : 'نص شعر حر'),
      mode: poetryMode,
      text: clean,
      bahrName: bahrLabel,
      createdAt: new Date().toLocaleDateString('ar-DZ'),
    };
    const next = [item, ...savedPoems].slice(0, 40);
    setSavedPoems(next);
    try {
      localStorage.setItem(POEM_SAVED_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setTitle('');
  };

  const handleDelete = (id: string) => {
    const next = savedPoems.filter((p) => p.id !== id);
    setSavedPoems(next);
    try {
      localStorage.setItem(POEM_SAVED_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleCopy = (text: string) => {
    void navigator.clipboard?.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const filteredArudTopics = useMemo(() => {
    const q = arudSearch.trim();
    if (!q) return ARUD_ENCYCLOPEDIA;
    return ARUD_ENCYCLOPEDIA.filter((t) => t.title.includes(q));
  }, [arudSearch]);

  const openWriteOnSameMeter = (topic: ArudTopicEntry) => {
    if (topic.bahrId) {
      setSelectedBahrId(topic.bahrId);
    }
    if (topic.keyVerse) {
      setPoemText(topic.keyVerse.replace('**', '\n').replace('•', '\n'));
    }
    setSelectedArudTopic(null);
    setPage('compose');
  };

  return (
    <section dir={language === 'ar' ? 'rtl' : 'ltr'} className="space-y-4 pb-6">
      {/* Classic Awzan-inspired Top 3-Tab + Quick Bar (matching screenshots) */}
      <div
        className="rounded-2xl overflow-hidden shadow-lg"
        style={{
          backgroundColor: '#0F1115',
          border: '1px solid rgba(212, 160, 62, 0.35)',
        }}
      >
        <div className="grid grid-cols-5">
          {(
            [
              { id: 'hub', label: 'العروضي', icon: Home },
              { id: 'instructions', label: 'التعليمات', icon: Info },
              { id: 'weigh', label: 'وزن البيت', icon: Scale },
              { id: 'compose', label: 'أكتب', icon: Feather },
              { id: 'arud', label: 'علم العروض', icon: Menu },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = page === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSelectedArudTopic(null);
                  setPage(tab.id);
                }}
                className="py-2.5 px-1 flex flex-col items-center justify-center gap-1 text-[10.5px] sm:text-xs font-bold cursor-pointer transition-colors relative"
                style={{
                  color: active ? '#F5B041' : '#D1D5DB',
                  backgroundColor: active ? 'rgba(245, 176, 65, 0.1)' : 'transparent',
                }}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="truncate max-w-full">{tab.label}</span>
                {active && (
                  <span
                    className="absolute bottom-0 inset-x-0 h-[3px]"
                    style={{ backgroundColor: '#F59E0B' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ===================== 1. AL-ARUDI DESERT HUB (Matching Screenshot) ===================== */}
      {page === 'hub' && (
        <div
          className="rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center gap-4 shadow-xl"
          style={{
            background:
              'radial-gradient(circle at 50% 15%, #374151 0%, #1F242B 45%, #2D1F12 85%, #111216 100%)',
            border: '1px solid rgba(212, 160, 62, 0.45)',
          }}
        >
          <div className="space-y-1">
            <h2
              className="font-arabic-ornate text-4xl sm:text-5xl font-bold tracking-wide"
              style={{ color: '#FFFFFF', textShadow: '0 4px 18px rgba(0,0,0,0.45)' }}
            >
              العروضــي
            </h2>
            <p className="text-xs text-amber-200/90 font-semibold">
              أوزان الشعر · علم العروض · القافية والروي · مجاني بالكامل بدون إعلانات
            </p>
          </div>

          <div className="w-full max-w-sm space-y-3 mt-1">
            <button
              type="button"
              onClick={() => {
                setSelectedArudTopic(ARUD_ENCYCLOPEDIA[0]);
                setPage('arud');
              }}
              className="w-full min-h-[48px] rounded-2xl bg-white text-[#C88A2E] text-base font-extrabold shadow cursor-pointer active:scale-[0.99] transition"
            >
              عن العروض
            </button>
            <button
              type="button"
              onClick={() => setPage('instructions')}
              className="w-full min-h-[48px] rounded-2xl bg-white text-[#C88A2E] text-base font-extrabold shadow cursor-pointer active:scale-[0.99] transition"
            >
              تعليمات الإدخال
            </button>

            {/* Primary Dual Action Squares: زِن & أكتب */}
            <div className="grid grid-cols-2 gap-3.5 py-1">
              <button
                type="button"
                onClick={() => setPage('weigh')}
                className="aspect-square rounded-2xl bg-white text-[#C88A2E] shadow-lg flex flex-col items-center justify-center gap-2.5 cursor-pointer hover:brightness-95 active:scale-[0.98] transition"
              >
                <Scale className="w-14 h-14 stroke-[2.2]" />
                <span className="text-xl font-extrabold">زِن</span>
              </button>
              <button
                type="button"
                onClick={() => setPage('compose')}
                className="aspect-square rounded-2xl bg-white text-[#C88A2E] shadow-lg flex flex-col items-center justify-center gap-2.5 cursor-pointer hover:brightness-95 active:scale-[0.98] transition"
              >
                <Feather className="w-14 h-14 stroke-[2.2]" />
                <span className="text-xl font-extrabold">أكتب</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPage('saved')}
              className="w-full min-h-[48px] rounded-2xl bg-white text-[#C88A2E] text-base font-extrabold shadow cursor-pointer active:scale-[0.99] transition"
            >
              المحفوظات ({formatDigits(savedPoems.length)})
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPage('rhyme')}
                className="min-h-[46px] rounded-2xl bg-amber-500/20 border border-amber-400/50 text-amber-200 text-sm font-bold cursor-pointer"
              >
                موسوعة القافية
              </button>
              <button
                type="button"
                onClick={() => setPage('about')}
                className="min-h-[46px] rounded-2xl bg-white text-[#C88A2E] text-sm font-extrabold shadow cursor-pointer"
              >
                عن التطبيق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== 2. WEIGH SCREEN (أوزن / وزن البيت - Dual Reference UX) ===================== */}
      {page === 'weigh' && (
        <div
          className="rounded-3xl p-4 sm:p-6 space-y-4 shadow-xl"
          style={{
            backgroundColor: '#121316',
            color: '#F9FAFB',
            border: '1px solid rgba(212, 160, 62, 0.35)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xl font-extrabold text-white">أوزن</h3>
            <button
              type="button"
              onClick={() => setPage('instructions')}
              className="text-xs text-amber-300 underline cursor-pointer"
            >
              تعليمات الإدخال
            </button>
          </div>

          {/* Toggle Switch: بيت / قصيدة (Matching Reference Screenshot) */}
          <div className="max-w-xs mx-auto grid grid-cols-2 rounded-xl overflow-hidden border border-[#C88A2E]">
            <button
              type="button"
              onClick={() => setWeighMode('verse')}
              className="py-2.5 text-sm font-extrabold cursor-pointer transition"
              style={{
                backgroundColor: weighMode === 'verse' ? '#C88A2E' : '#18191D',
                color: '#FFFFFF',
              }}
            >
              بيت
            </button>
            <button
              type="button"
              onClick={() => setWeighMode('poem')}
              className="py-2.5 text-sm font-extrabold cursor-pointer transition"
              style={{
                backgroundColor: weighMode === 'poem' ? '#C88A2E' : '#18191D',
                color: '#FFFFFF',
              }}
            >
              قصيدة
            </button>
          </div>

          {/* Inline Arabic Diacritic Toolbar (Matching Awzan Al-Sh3er screenshot) */}
          <div className="bg-white rounded-2xl p-2 flex flex-wrap items-center justify-center gap-1 shadow-inner border border-neutral-300">
            {DIACRITIC_KEYS.map((dk) => (
              <button
                key={dk.title}
                type="button"
                title={dk.title}
                onClick={() => insertDiacritic(dk.value)}
                className="min-w-[30px] h-9 px-1.5 rounded-lg text-lg font-bold text-neutral-900 hover:bg-amber-100 active:bg-amber-200 cursor-pointer flex items-center justify-center"
              >
                {dk.label === '\u0652' ||
                dk.label === '\u0651' ||
                dk.label === '\u064E' ||
                dk.label === '\u0650' ||
                dk.label === '\u064F' ||
                dk.label === '\u064B' ||
                dk.label === '\u064D' ||
                dk.label === '\u064C' ||
                dk.label === '\u0670'
                  ? `ـ${dk.value}`
                  : dk.label}
              </button>
            ))}
          </div>

          {/* Hint + Auto-Tashkeel + Verse Counter */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => void handleAutoTashkeel()}
              disabled={tashkeelLoading}
              className="min-h-[38px] px-4 rounded-full bg-[#C88A2E] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Wand2 className={`w-3.5 h-3.5 ${tashkeelLoading ? 'animate-spin' : ''}`} />
              <span>{tashkeelLoading ? 'جارٍ التشكيل...' : 'تشكيل تلقائي'}</span>
            </button>
            <div className="text-sm font-bold text-[#F5B041]">
              عدد الأبيات : {formatDigits(poemLineCount)}
            </div>
          </div>
          {tashkeelNotice && (
            <div className="text-[11px] text-amber-200 bg-amber-500/15 border border-amber-400/35 rounded-xl px-3 py-2">
              {tashkeelNotice}
            </div>
          )}

          {/* Inputs */}
          {weighMode === 'verse' ? (
            <div className="space-y-3 w-full min-w-0 overflow-hidden">
              <div className="flex items-center gap-2 w-full min-w-0">
                <input
                  ref={sadrRef}
                  type="text"
                  value={sadr}
                  onFocus={() => setActiveInputTarget('sadr')}
                  onChange={(e) => setSadr(e.target.value)}
                  placeholder="أدخل الصدر (الشطر الأول)"
                  className="flex-1 min-w-0 w-full box-border min-h-[48px] px-3 sm:px-4 rounded-xl bg-white text-neutral-900 font-arabic-serif text-base sm:text-lg outline-none border-2 border-[#C88A2E]/60 focus:border-[#C88A2E]"
                />
                <button
                  type="button"
                  onClick={() => setSadr('')}
                  className="min-h-[48px] px-3 rounded-xl bg-neutral-200 text-neutral-800 text-xs font-extrabold cursor-pointer shrink-0"
                >
                  مسح
                </button>
              </div>
              <div className="flex items-center gap-2 w-full min-w-0">
                <input
                  ref={ajuzRef}
                  type="text"
                  value={ajuz}
                  onFocus={() => setActiveInputTarget('ajuz')}
                  onChange={(e) => setAjuz(e.target.value)}
                  placeholder="أدخل العجز (الشطر الثاني)"
                  className="flex-1 min-w-0 w-full box-border min-h-[48px] px-3 sm:px-4 rounded-xl bg-white text-neutral-900 font-arabic-serif text-base sm:text-lg outline-none border-2 border-[#C88A2E]/60 focus:border-[#C88A2E]"
                />
                <button
                  type="button"
                  onClick={() => setAjuz('')}
                  className="min-h-[48px] px-3 rounded-xl bg-neutral-200 text-neutral-800 text-xs font-extrabold cursor-pointer shrink-0"
                >
                  مسح
                </button>
              </div>
            </div>
          ) : (
            <textarea
              value={fullPoemInput}
              onFocus={() => setActiveInputTarget('poem')}
              onChange={(e) => setFullPoemInput(e.target.value)}
              rows={5}
              placeholder="أدخل القصيدة (كل بيت في سطر أو افصل الشطرين بـ **)"
              className="w-full min-w-0 box-border p-3 sm:p-4 rounded-2xl bg-white text-neutral-900 font-arabic-serif text-base sm:text-lg leading-loose outline-none border-2 border-[#C88A2E]"
            />
          )}

          {/* Primary Action Button: أوجد الوزن */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setWeighResultVisible(true)}
              className="min-h-[50px] px-10 rounded-full bg-white text-[#C88A2E] text-lg font-extrabold shadow-lg cursor-pointer hover:brightness-95 active:scale-[0.98] transition"
            >
              أوجد الوزن
            </button>
            <button
              type="button"
              onClick={() => {
                const txt = weighMode === 'verse' ? `${sadr} ** ${ajuz}` : fullPoemInput;
                savePoemRecord(
                  txt,
                  weighAnalysis.bestMatch?.bahr.name || 'غير محدد',
                  weighMode === 'verse' ? 'بيت موزون' : 'قصيدة موزونة'
                );
              }}
              className="min-h-[46px] px-5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs font-bold cursor-pointer"
            >
              حفظ في المحفوظات
            </button>
          </div>

          {/* Scansion Results */}
          {(weighResultVisible || weighLines.length > 0) && weighAnalysis.bestMatch && (
            <div className="rounded-2xl bg-[#1B1D22] border border-amber-500/40 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] text-amber-300">أقرب بحر شعري مطابق:</div>
                  <div className="text-xl font-extrabold text-white">
                    بحر {weighAnalysis.bestMatch.bahr.name}{' '}
                    <span className="text-xs font-bold text-emerald-400">
                      (تطابق {formatDigits(weighAnalysis.bestMatch.score)}%)
                    </span>
                  </div>
                  <div className="text-xs text-neutral-300 mt-0.5">
                    {weighAnalysis.bestMatch.bahr.tafaila}
                  </div>
                </div>
                <div className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white/10 text-amber-200">
                  القافية: {weighAnalysis.unifiedRhyme ? 'موحدة ✓' : 'متنوعة'}
                </div>
              </div>

              <div className="space-y-2">
                {weighAnalysis.scanned.map((s, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl p-3 bg-black/35 border border-white/10 space-y-1.5"
                  >
                    <div className="font-arabic-serif text-base text-white">{s.text}</div>
                    <div dir="ltr" className="flex flex-wrap gap-1">
                      {s.binary.split('').map((b, bi) => (
                        <span
                          key={bi}
                          className="w-5 h-5 rounded text-[11px] font-bold flex items-center justify-center"
                          style={{
                            backgroundColor: b === '1' ? 'rgba(245,158,11,0.28)' : 'rgba(56,189,248,0.22)',
                            color: b === '1' ? '#FCD34D' : '#7DD3FC',
                          }}
                        >
                          {b === '1' ? '/' : '°'}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================== 3. COMPOSE (أكتب / كن شاعراً) ===================== */}
      {page === 'compose' && (
        <div
          className="rounded-3xl p-4 sm:p-6 space-y-4 shadow-[var(--shadow-card)]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
                أكتب قصيدتك — على بحر {activeBahr.name}
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                التفعيلة: {activeBahr.tafaila}
              </p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setPoetryMode('vertical')}
                className="min-h-[34px] px-3 rounded-xl text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: poetryMode === 'vertical' ? '#C88A2E' : 'var(--bg-surface-alt)',
                  color: poetryMode === 'vertical' ? '#FFFFFF' : 'var(--text-primary)',
                }}
              >
                عمودي
              </button>
              <button
                type="button"
                onClick={() => setPoetryMode('free')}
                className="min-h-[34px] px-3 rounded-xl text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: poetryMode === 'free' ? '#C88A2E' : 'var(--bg-surface-alt)',
                  color: poetryMode === 'free' ? '#FFFFFF' : 'var(--text-primary)',
                }}
              >
                شعر حر (تفعيلة)
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ARABIC_BUHOOR.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBahrId(b.id)}
                className="px-3 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer border"
                style={{
                  backgroundColor: selectedBahrId === b.id ? '#C88A2E' : 'var(--bg-surface-alt)',
                  color: selectedBahrId === b.id ? '#FFFFFF' : 'var(--text-primary)',
                  borderColor: selectedBahrId === b.id ? '#C88A2E' : 'var(--border-subtle)',
                }}
              >
                {b.name}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="عنوان القصيدة (اختياري)"
            className="w-full min-h-[42px] px-4 rounded-xl text-sm outline-none bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
          />

          <textarea
            value={poemText}
            onChange={(e) => setPoemText(e.target.value)}
            rows={5}
            placeholder="اكتب أبياتك هنا..."
            className="w-full p-4 rounded-2xl font-arabic-serif text-lg leading-loose outline-none bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleAutoComplete()}
              disabled={completing}
              className="min-h-[42px] px-4 rounded-xl bg-gradient-to-l from-indigo-600 to-amber-600 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Sparkles className={`w-4 h-4 ${completing ? 'animate-spin' : ''}`} />
              <span>{completing ? 'جارٍ الإكمال...' : 'إكمال البيت تلقائياً'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                savePoemRecord(poemText, composeAnalysis.bestMatch?.bahr.name || activeBahr.name)
              }
              className="min-h-[42px] px-4 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>حفظ القصيدة</span>
            </button>
            <button
              type="button"
              onClick={() => handleCopy(poemText)}
              className="min-h-[42px] px-3.5 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'نُسخت' : 'نسخ'}</span>
            </button>
          </div>

          {completionResult && (
            <div className="rounded-2xl p-4 bg-[var(--gold-soft)] border border-[var(--accent-gold)]/50 space-y-2">
              <div className="text-xs font-extrabold text-[var(--text-primary)]">اقتراح الإكمال:</div>
              <pre className="whitespace-pre-wrap font-arabic-serif text-base leading-relaxed text-[var(--text-primary)]">
                {completionResult}
              </pre>
              <button
                type="button"
                onClick={() => setPoemText((prev) => `${prev.trimEnd()}\n${completionResult}`)}
                className="px-3 py-1.5 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-bold cursor-pointer"
              >
                إدراج في القصيدة
              </button>
            </div>
          )}
        </div>
      )}

      {/* ===================== 4. FULL ARUD ENCYCLOPEDIA (Matching Screenshots) ===================== */}
      {page === 'arud' && !selectedArudTopic && (
        <div
          className="rounded-3xl overflow-hidden shadow-lg"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="p-3 border-b border-[var(--border-subtle)] flex items-center gap-2">
            <input
              type="text"
              value={arudSearch}
              onChange={(e) => setArudSearch(e.target.value)}
              placeholder="ابحث في بحور الشعر وعلم العروض والقافية..."
              className="flex-1 min-h-[40px] px-3.5 rounded-xl bg-[var(--bg-surface-alt)] text-sm outline-none text-[var(--text-primary)]"
            />
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {filteredArudTopics.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => setSelectedArudTopic(topic)}
                className="w-full px-5 py-3.5 text-start text-base font-arabic-serif font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)] flex items-center justify-between gap-2 cursor-pointer transition"
              >
                <span>{topic.title}</span>
                <span className="text-[11px] font-sans font-semibold px-2.5 py-0.5 rounded-full bg-[var(--bg-surface-alt)] text-[var(--text-muted)]">
                  {topic.group === 'meters'
                    ? 'بحر شعري'
                    : topic.group === 'qafiyah'
                      ? 'القافية'
                      : topic.group === 'zihaf'
                        ? 'الزحاف والعلل'
                        : 'مدخل'}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Detailed Meter / Topic Reader (Matching الرمل التام screenshot + Write on Same Meter button) */}
      {page === 'arud' && selectedArudTopic && (
        <div
          className="rounded-3xl p-5 sm:p-6 space-y-4 shadow-lg"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setSelectedArudTopic(null)}
              className="min-h-[38px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              <span>القائمة</span>
            </button>
            <h3 className="font-arabic-serif text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
              {selectedArudTopic.title}
            </h3>
          </div>

          {selectedArudTopic.weight && (
            <div className="rounded-2xl p-4 bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] space-y-2 text-center">
              <div className="text-xs font-bold text-[var(--accent-primary)]">وزن بحر {selectedArudTopic.title}:</div>
              <div className="font-arabic-serif text-lg font-bold text-[var(--text-primary)]">
                {selectedArudTopic.weight}
              </div>
              {selectedArudTopic.keyVerse && (
                <>
                  <div className="text-xs font-bold text-[var(--accent-gold)] pt-1">ضابط البحر:</div>
                  <div className="font-arabic-serif text-base text-[var(--text-primary)]">
                    {selectedArudTopic.keyVerse}
                  </div>
                </>
              )}
            </div>
          )}

          {selectedArudTopic.namingReason && (
            <div className="space-y-1">
              <h4 className="text-sm font-extrabold text-[var(--accent-primary)]">سبب التسمية:</h4>
              <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                {selectedArudTopic.namingReason}
              </p>
            </div>
          )}

          {selectedArudTopic.arudAndDarbIntro && (
            <div className="space-y-2">
              <h4 className="text-sm font-extrabold text-[var(--accent-primary)]">أعاريض البحر وأضربه مع التمثيل:</h4>
              <p className="text-sm text-[var(--text-primary)]">{selectedArudTopic.arudAndDarbIntro}</p>
            </div>
          )}

          {selectedArudTopic.variants && selectedArudTopic.variants.length > 0 && (
            <div className="space-y-2.5">
              {selectedArudTopic.variants.map((v, i) => (
                <div key={i} className="rounded-2xl p-3.5 bg-[var(--bg-surface-alt)] space-y-1">
                  <div className="text-xs font-bold text-[var(--text-secondary)]">{v.label}</div>
                  <div className="font-arabic-serif text-base sm:text-lg font-bold text-[var(--text-primary)] text-center">
                    {v.exampleVerse}
                  </div>
                </div>
              ))}
            </div>
          )}

          {selectedArudTopic.zihafSummary && (
            <div className="rounded-2xl p-4 bg-[var(--gold-soft)] border border-[var(--accent-gold)]/40 space-y-1">
              <h4 className="text-xs font-extrabold text-[var(--text-primary)]">ملخص الزحافات والعلل:</h4>
              <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                {selectedArudTopic.zihafSummary}
              </p>
            </div>
          )}

          {selectedArudTopic.examples && selectedArudTopic.examples.length > 0 && (
            <div className="space-y-2 text-center">
              {selectedArudTopic.examples.map((ex, i) => (
                <div
                  key={i}
                  className="rounded-xl py-2.5 px-3 bg-[var(--bg-surface-alt)] font-arabic-serif text-base text-[var(--text-primary)]"
                >
                  {ex}
                </div>
              ))}
            </div>
          )}

          {selectedArudTopic.paragraphs?.map((p, i) => (
            <p key={i} className="text-sm leading-loose text-[var(--text-primary)]">
              {p}
            </p>
          ))}

          {selectedArudTopic.bulletItems && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {selectedArudTopic.bulletItems.map((b, i) => (
                <div
                  key={i}
                  className="rounded-2xl p-3.5 bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] space-y-1"
                >
                  <div className="text-xs font-extrabold text-[var(--accent-primary)]">{b.title}</div>
                  <div className="text-xs leading-relaxed text-[var(--text-primary)]">{b.detail}</div>
                </div>
              ))}
            </div>
          )}

          {selectedArudTopic.group === 'meters' && (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => openWriteOnSameMeter(selectedArudTopic)}
                className="min-h-[44px] px-5 rounded-xl bg-neutral-200 text-neutral-900 border border-neutral-400 text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer hover:bg-neutral-300"
              >
                <Feather className="w-4 h-4" />
                <span>الكتابة على نفس البحر</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* ===================== 5. INSTRUCTIONS ===================== */}
      {page === 'instructions' && (
        <div
          className="rounded-3xl p-5 sm:p-6 space-y-3 shadow-lg"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <h3 className="text-lg font-extrabold text-[var(--text-primary)]">
            تعليمات الإدخال للحصول على أدق وزن عروضي
          </h3>
          <ul className="space-y-2 text-sm text-[var(--text-primary)]">
            {ARUD_INPUT_INSTRUCTIONS.map((line, i) => (
              <li
                key={i}
                className="rounded-xl p-3 bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] flex items-start gap-2.5"
              >
                <span className="w-6 h-6 rounded-full bg-[#C88A2E] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {formatDigits(i + 1)}
                </span>
                <span className="leading-relaxed">{line}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setPage('weigh')}
            className="min-h-[44px] px-5 rounded-xl bg-[#C88A2E] text-white text-sm font-extrabold cursor-pointer"
          >
            ابدأ وزن بيتك الآن
          </button>
        </div>
      )}

      {/* ===================== 6. RHYME WORD BANK ===================== */}
      {page === 'rhyme' && (
        <div
          className="rounded-3xl p-5 sm:p-6 space-y-4 shadow-lg"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <h3 className="text-lg font-extrabold text-[var(--text-primary)] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#C88A2E]" />
            <span>معجم القافية وحروف الروي</span>
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {Object.keys(RHYME_WORD_BANK).map((letter) => (
              <button
                key={letter}
                type="button"
                onClick={() => setSelectedRawi(letter)}
                className="w-10 h-10 rounded-xl text-base font-extrabold cursor-pointer border"
                style={{
                  backgroundColor: selectedRawi === letter ? '#C88A2E' : 'var(--bg-surface-alt)',
                  color: selectedRawi === letter ? '#FFFFFF' : 'var(--text-primary)',
                  borderColor: selectedRawi === letter ? '#C88A2E' : 'var(--border-subtle)',
                }}
              >
                {letter}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {(RHYME_WORD_BANK[selectedRawi] || []).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => {
                  setPoemText((prev) => `${prev.trimEnd()} ${w}`);
                  setPage('compose');
                }}
                className="px-3.5 py-2 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-sm font-arabic-serif font-bold text-[var(--text-primary)] hover:border-[#C88A2E] cursor-pointer"
              >
                {w}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ===================== 7. SAVED POEMS ===================== */}
      {page === 'saved' && (
        <div
          className="rounded-3xl p-5 sm:p-6 space-y-3 shadow-lg"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <h3 className="text-lg font-extrabold text-[var(--text-primary)]">
            المحفوظات ({formatDigits(savedPoems.length)})
          </h3>
          {savedPoems.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--text-muted)]">
              لا توجد قصائد محفوظة بعد. اكتب أو زن بيتاً واضغط «حفظ».
            </div>
          ) : (
            <div className="space-y-3">
              {savedPoems.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl p-4 bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-extrabold text-[var(--text-primary)]">{p.title}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        بحر {p.bahrName} · {p.createdAt}
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopy(p.text)}
                        className="p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] cursor-pointer"
                        aria-label="نسخ"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="p-2 rounded-xl bg-rose-500/10 text-rose-600 cursor-pointer"
                        aria-label="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <pre className="whitespace-pre-wrap font-arabic-serif text-base leading-relaxed text-[var(--text-primary)]">
                    {p.text}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===================== 8. ABOUT ===================== */}
      {page === 'about' && (
        <div
          className="rounded-3xl p-6 space-y-3 text-center shadow-lg"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <h3 className="font-arabic-ornate text-3xl font-bold text-[#C88A2E]">العروضي وأوزان الشعر</h3>
          <p className="text-sm leading-loose text-[var(--text-primary)] max-w-lg mx-auto">
            استوديو عربي متكامل يجمع بين ميزان الشعر («زِن»)، وكتابة القصيدة العمودية والحرّة («أكتب»)، وموسوعة علم العروض الكاملة للبحور الـ 16 بفروعها التامة والمجزوءة والمشطورة والمنهوكة، وعلم القافية والروي والزحافات والعلل — مجاني بالكامل وبدون أي إعلانات.
          </p>
        </div>
      )}
    </section>
  );
};
