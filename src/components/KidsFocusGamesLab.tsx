import React, { useEffect, useMemo, useState } from 'react';
import {
  Brain,
  CheckCircle2,
  Eye,
  Grid2x2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Star,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';

interface KidsFocusGamesLabProps {
  language: Language;
  onEarnStars: (stars: number) => void;
  earnedGameStars: number;
}

type MiniGameId = 'memory' | 'stroop' | 'pattern' | 'math' | 'spot';

interface MemoryCard {
  uid: number;
  pairId: string;
  emoji: string;
  label: string;
  flipped: boolean;
  matched: boolean;
}

const MEMORY_TOKENS = [
  { pairId: 'mosque', emoji: '🕌', label: 'المسجد' },
  { pairId: 'quran', emoji: '📖', label: 'القرآن' },
  { pairId: 'crescent', emoji: '🌙', label: 'الهلال' },
  { pairId: 'prayer', emoji: '🤲', label: 'الدعاء' },
  { pairId: 'honesty', emoji: '⭐', label: 'الصدق' },
  { pairId: 'nature', emoji: '🌿', label: 'الأمانة' },
  { pairId: 'kindness', emoji: '❤️', label: 'بر الوالدين' },
  { pairId: 'charity', emoji: '🤝', label: 'التعاون' },
];

const STROOP_COLORS = [
  { id: 'emerald', nameAr: 'أخضر', nameFr: 'Vert', nameEn: 'Green', hex: '#10B981' },
  { id: 'blue', nameAr: 'أزرق', nameFr: 'Bleu', nameEn: 'Blue', hex: '#2563EB' },
  { id: 'rose', nameAr: 'أحمر', nameFr: 'Rouge', nameEn: 'Red', hex: '#E11D48' },
  { id: 'amber', nameAr: 'برتقالي', nameFr: 'Orange', nameEn: 'Orange', hex: '#D97706' },
  { id: 'violet', nameAr: 'بنفسجي', nameFr: 'Violet', nameEn: 'Purple', hex: '#7C3AED' },
];

const PATTERN_QUESTIONS = [
  {
    seq: ['أ', 'ب', 'ت', 'ث', '؟'],
    options: ['ج', 'ح', 'خ', 'د'],
    answer: 'ج',
    hint: 'الحروف الهجائية بالترتيب',
  },
  {
    seq: ['٢', '٤', '٦', '٨', '؟'],
    options: ['٩', '١٠', '١٢', '٧'],
    answer: '١٠',
    hint: 'نضيف +٢ في كل مرة',
  },
  {
    seq: ['🌙', '⭐', '🌙', '⭐', '؟'],
    options: ['☀️', '🌙', '🌟', '☁️'],
    answer: '🌙',
    hint: 'نمط متناوب: هلال ثم نجمة',
  },
  {
    seq: ['٥', '١٠', '١٥', '٢٠', '؟'],
    options: ['٢٢', '٢٥', '٣٠', '٢٤'],
    answer: '٢٥',
    hint: 'العد القفزي بالخمسات (+٥)',
  },
  {
    seq: ['س', 'ش', 'ص', 'ض', '؟'],
    options: ['ط', 'ظ', 'ع', 'غ'],
    answer: 'ط',
    hint: 'أخوات الحروف العربية المتتالية',
  },
  {
    seq: ['🕌', '📖', '📿', '🕌', '؟'],
    options: ['📖', '📿', '🌙', '🕌'],
    answer: '📖',
    hint: 'يتكرر الثلاثي بالترتيب نفسه',
  },
  {
    seq: ['١', '٣', '٥', '٧', '؟'],
    options: ['٨', '٩', '١١', '٦'],
    answer: '٩',
    hint: 'أعداد فردية متتالية (+٢)',
  },
  {
    seq: ['د', 'ذ', 'ر', 'ز', '؟'],
    options: ['س', 'ش', 'ج', 'ح'],
    answer: 'س',
    hint: 'بعد حرف الزاي يأتي حرف السين',
  },
  {
    seq: ['١٠٠', '٩٠', '٨٠', '٧٠', '؟'],
    options: ['٦٥', '٦٠', '٥٠', '٧٥'],
    answer: '٦٠',
    hint: 'ننقص -١٠ في كل خطوة',
  },
  {
    seq: ['🌿', '🌸', '🌸', '🌿', '🌸', '؟'],
    options: ['🌿', '🌸', '🌴', '⭐'],
    answer: '🌸',
    hint: 'ورقة واحدة ثم زهرتان',
  },
];

const ODD_PAIRS = [
  { main: 'ب', odd: 'ت', title: 'حرف النقطة الواحدة مقابل نقطتين' },
  { main: 'ج', odd: 'ح', title: 'ابحث عن الحرف الخالي من النقطة' },
  { main: '🌙', odd: '☀️', title: 'مراقبة الأشكال السماوية بسرعة' },
  { main: 'س', odd: 'ش', title: 'فرّق بين السين والشين وسط الزحام' },
  { main: '🕌', odd: '🕋', title: 'اعثر على الكعبة المشرفة بين المساجد' },
  { main: 'ع', odd: 'غ', title: 'انتبه للنقطة فوق الحرف!' },
  { main: '⭐', odd: '🌟', title: 'أين النجمة المتوهجة المختلفة؟' },
  { main: 'ف', odd: 'ق', title: 'تمييز النقطة الواحدة من النقطتين' },
];

function buildMemoryDeck(pairsCount: number): MemoryCard[] {
  const chosen = MEMORY_TOKENS.slice(0, pairsCount);
  const doubled = [...chosen, ...chosen].map((item, idx) => ({
    uid: idx,
    pairId: item.pairId,
    emoji: item.emoji,
    label: item.label,
    flipped: false,
    matched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export const KidsFocusGamesLab: React.FC<KidsFocusGamesLabProps> = ({
  language,
  onEarnStars,
  earnedGameStars,
}) => {
  const [activeGame, setActiveGame] = useState<MiniGameId>('memory');

  // 1. Memory Match State
  const [pairsCount, setPairsCount] = useState<number>(6);
  const [deck, setDeck] = useState<MemoryCard[]>(() => buildMemoryDeck(6));
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [memoryMoves, setMemoryMoves] = useState<number>(0);
  const [memoryLocked, setMemoryLocked] = useState<boolean>(false);
  const [memoryWon, setMemoryWon] = useState<boolean>(false);

  const resetMemory = (nextPairs = pairsCount) => {
    setPairsCount(nextPairs);
    setDeck(buildMemoryDeck(nextPairs));
    setSelectedIds([]);
    setMemoryMoves(0);
    setMemoryLocked(false);
    setMemoryWon(false);
  };

  const handleCardFlip = (uid: number) => {
    if (memoryLocked || memoryWon) return;
    const card = deck.find((c) => c.uid === uid);
    if (!card || card.flipped || card.matched) return;

    const flippedNow = deck.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    setDeck(flippedNow);
    const nextSel = [...selectedIds, uid];
    setSelectedIds(nextSel);

    if (nextSel.length === 2) {
      setMemoryLocked(true);
      setMemoryMoves((m) => m + 1);
      const [firstId, secondId] = nextSel;
      const c1 = flippedNow.find((c) => c.uid === firstId);
      const c2 = flippedNow.find((c) => c.uid === secondId);
      if (c1 && c2 && c1.pairId === c2.pairId) {
        window.setTimeout(() => {
          setDeck((prev) => {
            const next = prev.map((c) =>
              c.uid === firstId || c.uid === secondId ? { ...c, matched: true } : c
            );
            if (next.every((c) => c.matched)) {
              setMemoryWon(true);
              onEarnStars(2);
            }
            return next;
          });
          setSelectedIds([]);
          setMemoryLocked(false);
        }, 300);
      } else {
        window.setTimeout(() => {
          setDeck((prev) =>
            prev.map((c) =>
              c.uid === firstId || c.uid === secondId ? { ...c, flipped: false } : c
            )
          );
          setSelectedIds([]);
          setMemoryLocked(false);
        }, 720);
      }
    }
  };

  // 2. Stroop Selective Focus Challenge
  const [stroopSeed, setStroopSeed] = useState<number>(0);
  const [stroopScore, setStroopScore] = useState<number>(0);
  const [stroopStreak, setStroopStreak] = useState<number>(0);
  const [stroopFeedback, setStroopFeedback] = useState<string>('');
  const [stroopMode, setStroopMode] = useState<'ink' | 'word'>('ink');

  const stroopChallenge = useMemo(() => {
    const wordIdx = (stroopSeed * 3 + 1) % STROOP_COLORS.length;
    let inkIdx = (stroopSeed * 2 + 2) % STROOP_COLORS.length;
    if (inkIdx === wordIdx) inkIdx = (inkIdx + 1) % STROOP_COLORS.length;
    return {
      word: STROOP_COLORS[wordIdx],
      ink: STROOP_COLORS[inkIdx],
    };
  }, [stroopSeed]);

  const handleStroopPick = (pickedId: string) => {
    const targetId = stroopMode === 'ink' ? stroopChallenge.ink.id : stroopChallenge.word.id;
    if (pickedId === targetId) {
      const nextStreak = stroopStreak + 1;
      setStroopStreak(nextStreak);
      setStroopScore((s) => s + 1);
      if (nextStreak % 4 === 0) {
        onEarnStars(1);
        setStroopFeedback('رائع! +١ نجمة لتركيزك القوي ⭐');
      } else {
        setStroopFeedback('أحسنت! استجابة مركّزة وذكية ✓');
      }
    } else {
      setStroopStreak(0);
      setStroopFeedback(
        stroopMode === 'ink'
          ? 'انتبه! المطلوب هو لون الحبر المكتوب به وليس معنى الكلمة 💡'
          : 'انتبه! المطلوب في هذا الوضع هو قراءة الكلمة 💡'
      );
    }
    setStroopSeed((n) => n + 1);
  };

  // 3. Pattern Sequence Puzzle
  const [patternIdx, setPatternIdx] = useState<number>(0);
  const [patternFeedback, setPatternFeedback] = useState<string>('');
  const [patternCorrectCount, setPatternCorrectCount] = useState<number>(0);
  const activePattern = PATTERN_QUESTIONS[patternIdx % PATTERN_QUESTIONS.length];

  const handlePatternPick = (opt: string) => {
    if (opt === activePattern.answer) {
      setPatternFeedback('عبقري! أكملت النمط الذكي بنجاح ⭐');
      const nextCount = patternCorrectCount + 1;
      setPatternCorrectCount(nextCount);
      if (nextCount % 2 === 0) onEarnStars(1);
      window.setTimeout(() => {
        setPatternIdx((i) => (i + 1) % PATTERN_QUESTIONS.length);
        setPatternFeedback('');
      }, 800);
    } else {
      setPatternFeedback(`تلميح: ${activePattern.hint}`);
    }
  };

  // 4. Mental Math Flash Stars
  const [mathLevel, setMathLevel] = useState<'easy' | 'medium'>('easy');
  const [mathSeed, setMathSeed] = useState<number>(1);
  const [mathFeedback, setMathFeedback] = useState<string>('');
  const [mathScore, setMathScore] = useState<number>(0);

  const mathProblem = useMemo(() => {
    const maxN = mathLevel === 'easy' ? 10 : 18;
    const a = ((mathSeed * 7 + 3) % maxN) + 2;
    const b = ((mathSeed * 5 + 1) % (mathLevel === 'easy' ? 9 : 12)) + 1;
    const useSub = mathSeed % 3 === 1 && a >= b;
    const useMul = mathLevel === 'medium' && mathSeed % 4 === 2 && a <= 10 && b <= 9;
    const answer = useMul ? a * b : useSub ? a - b : a + b;
    const op = useMul ? '×' : useSub ? '−' : '+';
    const rawOpts = new Set<number>([answer, answer + 2, Math.max(0, answer - 1), answer + 3]);
    const opts = Array.from(rawOpts).slice(0, 4).sort((x, y) => ((x * 13) % 7) - ((y * 13) % 7));
    return { a, b, op, answer, opts };
  }, [mathLevel, mathSeed]);

  const handleMathPick = (val: number) => {
    if (val === mathProblem.answer) {
      const next = mathScore + 1;
      setMathScore(next);
      if (next % 3 === 0) {
        onEarnStars(1);
        setMathFeedback('ممتاز! +١ نجمة جديدة في الحساب الذهني ⭐');
      } else {
        setMathFeedback('إجابة صحيحة وسريعة! 🎯');
      }
      setMathSeed((s) => s + 1);
    } else {
      setMathFeedback('أعد الحساب بهدوء واختر الرقم الصحيح 💡');
    }
  };

  // 5. Spot Odd-One-Out Matrix
  const [spotIdx, setSpotIdx] = useState<number>(0);
  const [spotTimer, setSpotTimer] = useState<number>(0);
  const [spotSolvedCount, setSpotSolvedCount] = useState<number>(0);
  const [spotFeedback, setSpotFeedback] = useState<string>('');

  useEffect(() => {
    if (activeGame !== 'spot') return;
    const timer = window.setInterval(() => setSpotTimer((t) => t + 1), 1000);
    return () => window.clearInterval(timer);
  }, [activeGame]);

  const spotChallenge = useMemo(() => {
    const pair = ODD_PAIRS[spotIdx % ODD_PAIRS.length];
    const totalCells = 16;
    const oddPos = (spotIdx * 5 + 3) % totalCells;
    return { pair, totalCells, oddPos };
  }, [spotIdx]);

  const handleSpotClick = (cellIdx: number) => {
    if (cellIdx === spotChallenge.oddPos) {
      const next = spotSolvedCount + 1;
      setSpotSolvedCount(next);
      if (next % 3 === 0) {
        onEarnStars(1);
        setSpotFeedback('عيون الصقر! +١ نجمة لقوة الملاحظة ⭐');
      } else {
        setSpotFeedback('ممتاز! التقطت العنصر المختلف فوراً ✓');
      }
      setSpotIdx((i) => i + 1);
    } else {
      setSpotFeedback('ركّز أكثر وتفحّص جميع الخانات بهدوء 👀');
    }
  };

  const gamesNav: { id: MiniGameId; titleAr: string; titleFr: string; badge: string; icon: React.ReactNode }[] = [
    { id: 'memory', titleAr: 'ذاكرة الحروف والقيم', titleFr: 'Mémoire', badge: 'تقوية الذاكرة', icon: <Grid2x2 className="w-4 h-4" /> },
    { id: 'stroop', titleAr: 'تحدي الألوان (التركيز)', titleFr: 'Couleurs Focus', badge: 'الانتباه الانتقائي', icon: <Zap className="w-4 h-4" /> },
    { id: 'pattern', titleAr: 'إكمال السلسلة الذكية', titleFr: 'Logique & Suites', badge: 'الذكاء المنطقي', icon: <Brain className="w-4 h-4" /> },
    { id: 'math', titleAr: 'حسابات الصغار البرقية', titleFr: 'Calcul Rapide', badge: 'السرعة الذهنية', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'spot', titleAr: 'أين المختلف؟ (الملاحظة)', titleFr: 'Observation', badge: 'حدة البصر', icon: <Eye className="w-4 h-4" /> },
  ];

  return (
    <div
      className="rounded-3xl p-4 sm:p-6 space-y-5 w-full max-w-full min-w-0"
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1.5px solid var(--accent-primary)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg sm:text-xl font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Brain className="w-5 h-5 text-[var(--accent-primary)]" />
            <span>{language === 'fr' ? 'Laboratoire de Concentration & Logique' : 'معمل ألعاب التركيز والذكاء للأطفال'}</span>
          </h3>
          <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            ٥ ألعاب تربوية لتقوية الذاكرة وسرعة البديهة والمنطق — كل فوز يمنحك نجوماً جديدة!
          </p>
        </div>
        <div
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-extrabold"
          style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
        >
          <Trophy className="w-4 h-4" />
          <span>نجوم الألعاب: {formatDigits(earnedGameStars)}</span>
        </div>
      </div>

      {/* Sub-game Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {gamesNav.map((g) => {
          const active = activeGame === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveGame(g.id)}
              className="min-h-[54px] px-3 py-2 rounded-2xl text-start border transition cursor-pointer flex flex-col justify-between gap-1"
              style={{
                backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
              }}
            >
              <div className="flex items-center gap-1.5 text-xs font-extrabold">
                {g.icon}
                <span className="truncate">{language === 'fr' ? g.titleFr : g.titleAr}</span>
              </div>
              <span className="text-[10px] opacity-85 font-semibold">{g.badge}</span>
            </button>
          );
        })}
      </div>

      {/* 1. MEMORY GAME */}
      {activeGame === 'memory' && (
        <div className="rounded-2xl p-4 sm:p-5 space-y-4" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
              <span>المحاولات: {formatDigits(memoryMoves)}</span>
              <span>·</span>
              <span>المطابقات: {formatDigits(deck.filter((c) => c.matched).length / 2)} / {formatDigits(pairsCount)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              {[6, 8].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => resetMemory(sz)}
                  className="min-h-[36px] px-3 rounded-xl text-xs font-bold border cursor-pointer"
                  style={{
                    backgroundColor: pairsCount === sz ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: pairsCount === sz ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  {formatDigits(sz)} أزواج
                </button>
              ))}
              <button
                type="button"
                onClick={() => resetMemory(pairsCount)}
                className="min-h-[36px] px-3 rounded-xl text-xs font-bold flex items-center gap-1 border cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>جولة جديدة</span>
              </button>
            </div>
          </div>

          {memoryWon && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500 text-emerald-700 text-xs sm:text-sm font-extrabold flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                أحسنت يا بطل! أنهيت الذاكرة في {formatDigits(memoryMoves)} محاولة وحصلت على +٢ نجمة ⭐
              </span>
              <button
                type="button"
                onClick={() => resetMemory(pairsCount)}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
              >
                العب مجدداً
              </button>
            </div>
          )}

          <div className={`grid gap-2.5 ${pairsCount === 8 ? 'grid-cols-4' : 'grid-cols-3 sm:grid-cols-4'}`}>
            {deck.map((card) => {
              const revealed = card.flipped || card.matched;
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleCardFlip(card.uid)}
                  className="min-h-[82px] sm:min-h-[96px] rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: card.matched
                      ? 'rgba(16, 185, 129, 0.16)'
                      : revealed
                      ? 'var(--bg-surface)'
                      : 'var(--accent-primary)',
                    borderColor: card.matched ? '#10B981' : revealed ? 'var(--accent-gold)' : 'transparent',
                    color: revealed ? 'var(--text-primary)' : 'var(--accent-contrast)',
                  }}
                >
                  {revealed ? (
                    <>
                      <span className="text-2xl sm:text-3xl">{card.emoji}</span>
                      <span className="text-[11px] font-bold">{card.label}</span>
                    </>
                  ) : (
                    <HelpCircle className="w-6 h-6 opacity-80" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. STROOP FOCUS */}
      {activeGame === 'stroop' && (
        <div className="rounded-2xl p-5 space-y-4 text-center" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span>النقاط: {formatDigits(stroopScore)} · السلسلة: {formatDigits(stroopStreak)} 🔥</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setStroopMode('ink')}
                className="min-h-[34px] px-3 rounded-xl border cursor-pointer"
                style={{
                  backgroundColor: stroopMode === 'ink' ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: stroopMode === 'ink' ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                اختر لون الحبر 🎨
              </button>
              <button
                type="button"
                onClick={() => setStroopMode('word')}
                className="min-h-[34px] px-3 rounded-xl border cursor-pointer"
                style={{
                  backgroundColor: stroopMode === 'word' ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: stroopMode === 'word' ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                اقرأ الكلمة 📖
              </button>
            </div>
          </div>

          <p className="text-xs sm:text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
            {stroopMode === 'ink'
              ? 'ركّز جيداً: اضغط على اسم (لون الحبر) المكتوب به النص وليس الكلمة نفسها!'
              : 'اقرأ معنى الكلمة المكتوبة واضغط على اسمها الصحيح:'}
          </p>

          <div
            className="mx-auto max-w-xs py-6 px-4 rounded-3xl shadow-inner border"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="text-4xl sm:text-5xl font-black tracking-wide" style={{ color: stroopChallenge.ink.hex }}>
              {language === 'fr' ? stroopChallenge.word.nameFr : stroopChallenge.word.nameAr}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {STROOP_COLORS.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => handleStroopPick(col.id)}
                className="min-h-[48px] px-3 py-2.5 rounded-2xl text-sm font-extrabold text-white shadow transition active:scale-95 cursor-pointer"
                style={{ backgroundColor: col.hex }}
              >
                {language === 'fr' ? col.nameFr : col.nameAr}
              </button>
            ))}
          </div>

          {stroopFeedback && (
            <div className="text-xs sm:text-sm font-bold text-[var(--accent-primary)]">{stroopFeedback}</div>
          )}
        </div>
      )}

      {/* 3. PATTERN SEQUENCE */}
      {activeGame === 'pattern' && (
        <div className="rounded-2xl p-5 space-y-4 text-center" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
          <div className="flex items-center justify-between text-xs font-bold">
            <span>التحدي رقم {formatDigits((patternIdx % PATTERN_QUESTIONS.length) + 1)} / {formatDigits(PATTERN_QUESTIONS.length)}</span>
            <span className="text-emerald-600">الإجابات الصحيحة: {formatDigits(patternCorrectCount)}</span>
          </div>

          <p className="text-xs sm:text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
            ما الرمز أو الرقم الناقص مكان علامة (؟) لإكمال النمط؟
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5 py-2" dir="rtl">
            {activePattern.seq.map((item, i) => (
              <div
                key={i}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center text-2xl font-black border-2"
                style={{
                  backgroundColor: item === '؟' ? 'var(--gold-soft)' : 'var(--bg-surface)',
                  borderColor: item === '؟' ? 'var(--accent-gold)' : 'var(--border-subtle)',
                  color: item === '؟' ? 'var(--accent-gold)' : 'var(--text-primary)',
                }}
              >
                {item}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-lg mx-auto">
            {activePattern.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handlePatternPick(opt)}
                className="min-h-[52px] rounded-2xl text-xl font-black border-2 hover:border-[var(--accent-primary)] transition active:scale-95 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                {opt}
              </button>
            ))}
          </div>

          {patternFeedback && (
            <div className="text-xs sm:text-sm font-bold text-[var(--accent-primary)]">{patternFeedback}</div>
          )}
        </div>
      )}

      {/* 4. MENTAL MATH STARS */}
      {activeGame === 'math' && (
        <div className="rounded-2xl p-5 space-y-4 text-center" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span>حسابات منجزة: {formatDigits(mathScore)}</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMathLevel('easy')}
                className="min-h-[34px] px-3 rounded-xl border cursor-pointer"
                style={{
                  backgroundColor: mathLevel === 'easy' ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: mathLevel === 'easy' ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                مستوى الصغار (+ / −)
              </button>
              <button
                type="button"
                onClick={() => setMathLevel('medium')}
                className="min-h-[34px] px-3 rounded-xl border cursor-pointer"
                style={{
                  backgroundColor: mathLevel === 'medium' ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: mathLevel === 'medium' ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                مستوى الأبطال (+ / − / ×)
              </button>
            </div>
          </div>

          <div
            dir="ltr"
            className="mx-auto max-w-xs py-6 rounded-3xl border text-3xl sm:text-4xl font-black tracking-wider"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          >
            {formatDigits(mathProblem.a)} {mathProblem.op} {formatDigits(mathProblem.b)} = ?
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-lg mx-auto">
            {mathProblem.opts.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => handleMathPick(val)}
                className="min-h-[52px] rounded-2xl text-xl font-black border-2 hover:border-[var(--accent-primary)] transition active:scale-95 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                {formatDigits(val)}
              </button>
            ))}
          </div>

          {mathFeedback && (
            <div className="text-xs sm:text-sm font-bold text-[var(--accent-primary)]">{mathFeedback}</div>
          )}
        </div>
      )}

      {/* 5. SPOT ODD ONE OUT */}
      {activeGame === 'spot' && (
        <div className="rounded-2xl p-5 space-y-4 text-center" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span className="flex items-center gap-1">
              <Timer className="w-4 h-4 text-[var(--accent-primary)]" />
              الوقت: {formatDigits(spotTimer)} ث
            </span>
            <span>{spotChallenge.pair.title}</span>
            <span className="text-emerald-600 flex items-center gap-1">
              <Star className="w-4 h-4 fill-current" />
              المكتشفة: {formatDigits(spotSolvedCount)}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 max-w-sm mx-auto">
            {Array.from({ length: spotChallenge.totalCells }).map((_, idx) => {
              const glyph = idx === spotChallenge.oddPos ? spotChallenge.pair.odd : spotChallenge.pair.main;
              return (
                <button
                  key={`${spotIdx}-${idx}`}
                  type="button"
                  onClick={() => handleSpotClick(idx)}
                  className="min-h-[60px] rounded-2xl text-2xl font-black border hover:border-[var(--accent-primary)] transition active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {glyph}
                </button>
              );
            })}
          </div>

          {spotFeedback && (
            <div className="text-xs sm:text-sm font-bold text-[var(--accent-primary)]">{spotFeedback}</div>
          )}
        </div>
      )}
    </div>
  );
};
