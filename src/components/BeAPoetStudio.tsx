import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Feather,
  Plus,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';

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
  { id: 'ramal', name: 'الرمل', tafaila: 'فاعلاتن فاعلاتن فاعلاتن', unit: 'فاعلاتن', pattern: '1011010 1011010 1011010', keyVerse: 'رملُ الأبحر ترويه الثقاتُ • فاعلاتن فاعلاتن فاعلاتُ', style: 'both' },
  { id: 'mutaqarib', name: 'المتقارب', tafaila: 'فعولن فعولن فعولن فعولن', unit: 'فعولن', pattern: '10110 10110 10110 10110', keyVerse: 'عن المتقارب قال الخليلُ • فعولن فعولن فعولن فعولُ', style: 'both' },
  { id: 'khafif', name: 'الخفيف', tafaila: 'فاعلاتن مستفعلن فاعلاتن', unit: 'فاعلاتن', pattern: '1011010 1010110 1011010', keyVerse: 'يا خفيفاً خفت به الحركاتُ • فاعلاتن مستفعلن فاعلاتُ', style: 'vertical' },
  { id: 'sari', name: 'السريع', tafaila: 'مستفعلن مستفعلن فاعلن', unit: 'مستفعلن', pattern: '1010110 1010110 10110', keyVerse: 'بحرٌ سريعٌ ما له ساحلُ • مستفعلن مستفعلن فاعلُ', style: 'vertical' },
  { id: 'hazaj', name: 'الهزج', tafaila: 'مفاعيلن مفاعيلن', unit: 'مفاعيلن', pattern: '1010110 1010110', keyVerse: 'على الأهزاج تسهيلُ • مفاعيلن مفاعيلُ', style: 'both' },
  { id: 'mutadarak', name: 'المتدارك (الخبب)', tafaila: 'فاعلن فاعلن فاعلن فاعلن', unit: 'فاعلن', pattern: '10110 10110 10110 10110', keyVerse: 'حركات المحدث تنتقلُ • فَعِلن فَعِلن فَعِلن فَعِلُ', style: 'both' },
];

const RHYME_WORD_BANK: Record<string, string[]> = {
  ر: ['الفجر', 'القدر', 'القمر', 'السفر', 'البصر', 'المطر', 'الشجر', 'الأثر', 'الزهر', 'الصبر', 'الخبر', 'العمر'],
  ل: ['الأمل', 'العمل', 'الجبل', 'الطَّلل', 'العسل', 'الخجل', 'الوصل', 'الفصل', 'الفضل', 'السبل', 'الأجل', 'الليل'],
  م: ['السلام', 'الكلام', 'الغمام', 'الظلام', 'الحلام', 'المقام', 'التمام', 'العظام', 'الإمام', 'النسيم', 'الكريم', 'الرحيم'],
  ن: ['الوطن', 'الزمن', 'الحسن', 'اليقين', 'الحنين', 'الأمين', 'الجبين', 'السنين', 'السكون', 'العيون', 'الغصون', 'الشجون'],
  د: ['المجد', 'الوعد', 'البعد', 'السعد', 'الرشد', 'الحمد', 'الود', 'الفرد', 'الغد', 'الخالد', 'الشاهد', 'الراقد'],
  ب: ['القلب', 'الدرب', 'الحب', 'العذب', 'القرب', 'السحب', 'الكتب', 'الشهب', 'العرب', 'الأدب', 'الطلب', 'النسب'],
  س: ['الشمس', 'الهمس', 'الأمس', 'النفس', 'القدس', 'الحس', 'الأنس', 'الغرس', 'القبس', 'الدرس', 'الرأس', 'الكأس'],
  ع: ['الربيع', 'البديع', 'الرفيع', 'الجميع', 'الطلوع', 'الدموع', 'الشموع', 'الرجوع', 'الخشوع', 'اليسوع', 'المسموع', 'الينبوع'],
  ق: ['الأفق', 'الصدق', 'الحق', 'الشوق', 'البرق', 'الشرق', 'العبق', 'الودق', 'الخلق', 'الرفيق', 'الطريق', 'البريق'],
  ت: ['الحياة', 'الصلاة', 'النجاة', 'الصفات', 'الذكريات', 'الكلمات', 'الخطوات', 'النسمات', 'الأمنيات', 'الغدوات', 'السبات', 'النبات'],
  ه: ['نداه', 'مداه', 'سماه', 'هواه', 'صفاه', 'ضياه', 'علاه', 'وفاه', 'رضاه', 'شذاه', 'جناه', 'بهاه'],
};

const QAFIAH_LETTERS = [
  { name: 'الروي', desc: 'الحرف الأساسي الذي تُبنى عليه القصيدة وتُنسب إليه (مثل: قصيدة ميمية أو رائية).' },
  { name: 'الوصل', desc: 'حرف مدّ (ا، و، ي) أو هاء تلحق حرف الروي مباشرة لإشباع حركته.' },
  { name: 'الخروج', desc: 'حرف مدّ يقع بعد هاء الوصل المتحركة (مثل: كتابُهُو).' },
  { name: 'الردف', desc: 'ألف أو واو أو ياء مدّ ساكنة تسبق حرف الروي مباشرة (مثل: سلام، نور، كريم).' },
  { name: 'التأسيس', desc: 'ألف ساكنة تسبق حرف الروي بحرف واحد فقط يُسمى الدخيل (مثل: عالم، كامل).' },
  { name: 'الدخيل', desc: 'الحرف المتحرك الواقع بين ألف التأسيس وحرف الروي.' },
];

const QAFIAH_DEFECTS = [
  { name: 'الإقواء', desc: 'اختلاف حركة حرف الروي بين الضم والكسر في القصيدة الواحدة.' },
  { name: 'الإكفاء', desc: 'اختلاف حرف الروي بحرف قريب منه في المخرج (مثل الميم والنون).' },
  { name: 'الإيطاء', desc: 'تكرار نفس لفظ القافية بمعنى واحد في أبيات متقاربة (أقل من 7 أبيات).' },
  { name: 'السناد', desc: 'اختلاف ما يُراعى قبل الروي من حركات أو حروف (كالردف والتأسيس).' },
];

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

const HARAKAT_RE = /[\u064E\u064F\u0650\u064B\u064C\u064D]/;
const SUKUN = '\u0652';
const SHADDA = '\u0651';

function scanArabicLine(line: string): { symbols: string; binary: string; length: number } {
  const clean = line.replace(/[،؛:.!؟«»"'()[\]{}ـ]/g, ' ').trim();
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
    .replace(/[\u064B-\u065F\u0670ـ،؛:.!؟«»"'()[\]{}\s]/g, '')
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

export const BeAPoetStudio: React.FC<{ language: Language }> = ({ language }) => {
  const [poetryMode, setPoetryMode] = useState<'vertical' | 'free'>('vertical');
  const [subTab, setSubTab] = useState<'compose' | 'scansion' | 'rhyme' | 'buhoor'>('compose');
  const [title, setTitle] = useState('');
  const [poemText, setPoemText] = useState(
    'إذا الشعب يوما أراد الحياة\nفلا بد أن يستجيب القدر'
  );
  const [selectedBahrId, setSelectedBahrId] = useState<string>('mutaqarib');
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

  const activeBahr = useMemo(
    () => ARABIC_BUHOOR.find((b) => b.id === selectedBahrId) || ARABIC_BUHOOR[0],
    [selectedBahrId]
  );

  const analysis = useMemo(() => {
    const rawLines = poemText
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean);
    const scannedLines = rawLines.map((line) => ({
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
          scannedLines.length > 0
            ? Math.round(
                scannedLines.reduce((acc, s) => acc + similarityScore(s.binary, cleanPat), 0) /
                  scannedLines.length
              )
            : 0;
        return { bahr: b, score: avgScore };
      })
      .sort((a, b) => b.score - a.score)[0];

    const rhymes = scannedLines.map((s) => s.rhyme).filter(Boolean);
    const unifiedRhyme =
      rhymes.length >= 2 ? rhymes.every((r) => r === rhymes[0]) : true;

    const avgLen =
      scannedLines.length > 0
        ? Math.round(scannedLines.reduce((a, s) => a + s.length, 0) / scannedLines.length)
        : 0;
    const balanceVariance =
      scannedLines.length >= 2
        ? Math.max(...scannedLines.map((s) => Math.abs(s.length - avgLen)))
        : 0;

    return { scannedLines, bestMatch, rhymes, unifiedRhyme, balanceVariance };
  }, [poemText, poetryMode]);

  const handleAutoComplete = async () => {
    if (completing) return;
    const lastLine = poemText
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(-1)[0] || '';
    const rhyme = getRhymeLetter(lastLine) || selectedRawi;
    const bahrName = analysis.bestMatch?.bahr.name || activeBahr.name;

    setCompleting(true);
    setCompletionResult(null);

    try {
      const res = await fetch('/api/ai/hub', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'poet',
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

  const handleSave = () => {
    if (!poemText.trim()) return;
    const item: SavedPoem = {
      id: `poem-${Date.now()}`,
      title: title.trim() || (poetryMode === 'vertical' ? 'قصيدة عمودية' : 'نص شعر حر'),
      mode: poetryMode,
      text: poemText.trim(),
      bahrName: analysis.bestMatch?.bahr.name || activeBahr.name,
      createdAt: new Date().toLocaleDateString('ar-DZ'),
    };
    const next = [item, ...savedPoems].slice(0, 30);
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

  const handleCopy = () => {
    void navigator.clipboard?.writeText(poemText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const insertWord = (word: string) => {
    setPoemText((prev) => `${prev.trimEnd()} ${word}`);
    setSubTab('compose');
  };

  return (
    <section dir={language === 'ar' ? 'rtl' : 'ltr'} className="space-y-5">
      {/* Header */}
      <div
        className="rounded-3xl p-5 sm:p-6 text-white space-y-4"
        style={{
          background: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 48%, #9A6E24 100%)',
          boxShadow: '0 14px 36px rgba(30, 27, 75, 0.28)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
              <Feather className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h2 className="font-arabic-ornate text-2xl sm:text-3xl font-bold text-amber-200">
                كن شاعراً — ميزان الشعر وموسوعة القافية
              </h2>
              <p className="text-xs text-white/85">
                إكمال البيت تلقائياً · الشعر العمودي والحر · التقطيع العروضي · موسوعة القافية والروي
              </p>
            </div>
          </div>

          <div className="flex gap-1.5 bg-black/25 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setPoetryMode('vertical')}
              className="px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: poetryMode === 'vertical' ? '#FBBF24' : 'transparent',
                color: poetryMode === 'vertical' ? '#0F172A' : '#FFFFFF',
              }}
            >
              الشعر العمودي
            </button>
            <button
              type="button"
              onClick={() => setPoetryMode('free')}
              className="px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: poetryMode === 'free' ? '#FBBF24' : 'transparent',
                color: poetryMode === 'free' ? '#0F172A' : '#FFFFFF',
              }}
            >
              الشعر الحر (التفعيلة)
            </button>
          </div>
        </div>

        {/* Studio Section Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { id: 'compose' as const, label: 'التأليف وإكمال البيت' },
            { id: 'scansion' as const, label: 'التقطيع العروضي' },
            { id: 'rhyme' as const, label: 'موسوعة القافية والروي' },
            { id: 'buhoor' as const, label: 'موسوعة البحور' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className="min-h-[38px] px-3 rounded-xl text-xs font-bold cursor-pointer transition"
              style={{
                backgroundColor: subTab === tab.id ? '#FFFFFF' : 'rgba(255,255,255,0.12)',
                color: subTab === tab.id ? '#1E1B4B' : '#FFFFFF',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ===== TAB 1: Compose & Auto-Complete ===== */}
      {subTab === 'compose' && (
        <div
          className="rounded-3xl p-4 sm:p-6 space-y-4"
          style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
        >
          {poetryMode === 'free' && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                قوالب تفعيلة الشعر الحر:
              </span>
              {ARABIC_BUHOOR.filter((b) => b.style !== 'vertical').map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedBahrId(b.id)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
                  style={{
                    backgroundColor: selectedBahrId === b.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: selectedBahrId === b.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  }}
                >
                  {b.unit} ({b.name})
                </button>
              ))}
            </div>
          )}

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="عنوان القصيدة (اختياري)..."
            className="w-full min-h-[42px] px-4 rounded-xl text-sm font-bold outline-none"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          />
          <textarea
            rows={5}
            value={poemText}
            onChange={(e) => setPoemText(e.target.value)}
            placeholder={
              poetryMode === 'vertical'
                ? 'اكتب كل شطر في سطر مستقل (يفضل إضافة التشكيل لأدق تقطيع عروضي)...'
                : 'اكتب أسطر الشعر الحر (تفعيلة واحدة أو أكثر في كل سطر)...'
            }
            className="w-full p-4 rounded-2xl text-base font-arabic-serif leading-loose outline-none resize-y"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-subtle)',
            }}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={completing}
              onClick={() => void handleAutoComplete()}
              className="min-h-[42px] px-4 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer bg-amber-500 text-slate-950 shadow disabled:opacity-60"
            >
              <Wand2 className={`w-4 h-4 ${completing ? 'animate-spin' : ''}`} />
              <span>{completing ? 'جارٍ إكمال البيت...' : 'إكمال البيت الشعري تلقائياً'}</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="min-h-[42px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              <Plus className="w-4 h-4" />
              <span>حفظ في ديواني</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[42px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-primary)' }}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'تم النسخ ✓' : 'نسخ القصيدة'}</span>
            </button>
          </div>

          {completionResult && (
            <div
              className="rounded-2xl p-4 space-y-2 border"
              style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--accent-gold)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold" style={{ color: 'var(--accent-gold)' }}>
                  اقتراح إكمال البيت الشعري:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPoemText((prev) => `${prev.trimEnd()}\n${completionResult}`);
                    setCompletionResult(null);
                  }}
                  className="px-3 py-1 rounded-lg text-[11px] font-bold bg-amber-500 text-slate-950 cursor-pointer"
                >
                  إدراج داخل القصيدة
                </button>
              </div>
              <p className="text-sm font-arabic-serif whitespace-pre-wrap leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                {completionResult}
              </p>
            </div>
          )}

          {/* Live Meter KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-2xl p-4 space-y-1" style={{ backgroundColor: 'var(--accent-soft)', border: '1px solid var(--border-subtle)' }}>
              <div className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>أقرب بحر شعري</div>
              <div className="text-lg font-extrabold font-arabic-serif" style={{ color: 'var(--accent-primary)' }}>
                بحر {analysis.bestMatch?.bahr.name || 'المتقارب'}
              </div>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                نسبة التوافق العروضي: {formatDigits(analysis.bestMatch?.score || 0)}%
              </div>
            </div>

            <div className="rounded-2xl p-4 space-y-1" style={{ backgroundColor: 'var(--gold-soft)', border: '1px solid var(--border-subtle)' }}>
              <div className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>فحص القافية والروي</div>
              <div className="text-lg font-extrabold" style={{ color: 'var(--accent-gold)' }}>
                {analysis.rhymes.length > 0 ? `الروي: (${analysis.rhymes[analysis.rhymes.length - 1]})` : '—'}
              </div>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                {poetryMode === 'free'
                  ? 'الشعر الحر يسمح بتنويع القافية بحرية'
                  : analysis.unifiedRhyme
                    ? 'القافية موحّدة ومتسقة ✓'
                    : 'تنبيه: يوجد اختلاف في حرف الروي بين الأسطر'}
              </div>
            </div>

            <div className="rounded-2xl p-4 space-y-1" style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}>
              <div className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>توازن الأبيات</div>
              <div className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {analysis.balanceVariance <= 3
                  ? 'موزون ومتناسق ✓'
                  : analysis.balanceVariance <= 6
                    ? 'تقارب جيد'
                    : 'يحتاج ضبطاً'}
              </div>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                الفرق الأقصى بالحركات: {formatDigits(analysis.balanceVariance)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== TAB 2: Detailed Prosody Scansion ===== */}
      {subTab === 'scansion' && (
        <div
          className="rounded-3xl p-4 sm:p-6 space-y-4"
          style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
            <h3 className="font-arabic-serif text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              التقطيع العروضي المرئي المفصّل
            </h3>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            المربعات الذهبية ترمز للحرف المتحرك ( / ) والمربعات الزرقاء ترمز للحرف الساكن ( ° ).
          </p>
          <div className="space-y-3">
            {analysis.scannedLines.map((ln, idx) => (
              <div
                key={`${idx}-${ln.text.slice(0, 8)}`}
                className="rounded-2xl p-4 space-y-2.5"
                style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-base font-arabic-serif font-bold" style={{ color: 'var(--text-primary)' }}>
                    {ln.text}
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}>
                    {formatDigits(ln.length)} حرف عروضي · الروي: {ln.rhyme || '—'}
                  </span>
                </div>
                <div dir="ltr" className="flex flex-wrap gap-1">
                  {ln.binary.split('').map((b, bi) => (
                    <span
                      key={bi}
                      className="w-6 h-7 rounded-md text-xs font-extrabold inline-flex items-center justify-center"
                      style={{
                        backgroundColor: b === '1' ? 'rgba(245, 158, 11, 0.25)' : 'rgba(14, 165, 233, 0.22)',
                        color: b === '1' ? '#B45309' : '#0369A1',
                        border: `1px solid ${b === '1' ? 'rgba(245, 158, 11, 0.45)' : 'rgba(14, 165, 233, 0.42)'}`,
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

      {/* ===== TAB 3: Rhyme & Rawi Encyclopedia ===== */}
      {subTab === 'rhyme' && (
        <div className="space-y-4">
          <div
            className="rounded-3xl p-4 sm:p-6 space-y-3"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
          >
            <h3 className="font-arabic-serif text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              بنك القوافي والكلمات المقفّاة (اختر حرف الروي لإدراج الكلمة فوراً)
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {Object.keys(RHYME_WORD_BANK).map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => setSelectedRawi(letter)}
                  className="w-10 h-10 rounded-xl text-sm font-extrabold cursor-pointer transition"
                  style={{
                    backgroundColor: selectedRawi === letter ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: selectedRawi === letter ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  }}
                >
                  {letter}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {(RHYME_WORD_BANK[selectedRawi] || []).map((word) => (
                <button
                  key={word}
                  type="button"
                  onClick={() => insertWord(word)}
                  className="px-3.5 py-2 rounded-xl text-sm font-arabic-serif font-bold cursor-pointer border hover:scale-105 transition"
                  style={{
                    backgroundColor: 'var(--gold-soft)',
                    borderColor: 'var(--accent-gold)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {word}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              className="rounded-3xl p-4 sm:p-5 space-y-2.5"
              style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
            >
              <h4 className="font-arabic-serif text-base font-bold" style={{ color: 'var(--accent-primary)' }}>
                حروف القافية الستة
              </h4>
              {QAFIAH_LETTERS.map((item) => (
                <div key={item.name} className="rounded-xl p-3 text-xs space-y-0.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                  <div className="font-extrabold" style={{ color: 'var(--text-primary)' }}>{item.name}</div>
                  <div style={{ color: 'var(--text-secondary)' }}>{item.desc}</div>
                </div>
              ))}
            </div>

            <div
              className="rounded-3xl p-4 sm:p-5 space-y-2.5"
              style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
            >
              <h4 className="font-arabic-serif text-base font-bold text-rose-500">
                عيوب القافية التي يتجنبها الشاعر
              </h4>
              {QAFIAH_DEFECTS.map((item) => (
                <div key={item.name} className="rounded-xl p-3 text-xs space-y-0.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
                  <div className="font-extrabold" style={{ color: 'var(--text-primary)' }}>{item.name}</div>
                  <div style={{ color: 'var(--text-secondary)' }}>{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===== TAB 4: Buhoor Encyclopedia ===== */}
      {subTab === 'buhoor' && (
        <div
          className="rounded-3xl p-4 sm:p-6 space-y-3"
          style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
        >
          <h3 className="font-arabic-serif text-lg font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <BookOpen className="w-5 h-5" style={{ color: 'var(--accent-gold)' }} />
            <span>موسوعة البحور الشعرية (مفاتيح صفيّ الدين الحلي)</span>
          </h3>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {ARABIC_BUHOOR.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBahrId(b.id)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer"
                style={{
                  backgroundColor: selectedBahrId === b.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: selectedBahrId === b.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                }}
              >
                بحر {b.name}
              </button>
            ))}
          </div>
          <div className="rounded-2xl p-4 space-y-1.5" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
            <div className="text-sm font-bold" style={{ color: 'var(--accent-primary)' }}>
              التفعيلة: {activeBahr.tafaila}
            </div>
            <div className="text-sm font-arabic-serif" style={{ color: 'var(--text-primary)' }}>
              المفتاح: {activeBahr.keyVerse}
            </div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              الاستعمال: {activeBahr.style === 'both' ? 'يصلح للشعر العمودي والشعر الحر' : 'مخصص للشعر العمودي الكلاسيكي'}
            </div>
          </div>
        </div>
      )}

      {/* Saved Poems */}
      {savedPoems.length > 0 && (
        <div
          className="rounded-3xl p-4 sm:p-6 space-y-3"
          style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
        >
          <h3 className="font-arabic-serif text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            ديواني المحفوظ ({formatDigits(savedPoems.length)})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {savedPoems.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl p-4 space-y-2"
                style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{p.title}</div>
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
                    aria-label="حذف"
                    className="p-1.5 rounded-lg text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs font-arabic-serif whitespace-pre-line leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {p.text}
                </p>
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  {p.mode === 'vertical' ? 'عمودي' : 'شعر حر'} · بحر {p.bahrName} · {p.createdAt}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
