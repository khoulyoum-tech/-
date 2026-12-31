import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Brain,
  Calculator,
  Check,
  Grid3X3,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Timer,
  Trophy,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import {
  playScaleTick as playClickSound,
  playGoldBarLock as playCorrectSound,
  playWrongGong as playWrongSound,
  playStudioApplause as playWinSound,
} from '../utils/gameAudioEngine';

/* ============================================================================
   GAME 33: ARABIC HANGMAN / الكلمة المخفية (تخمين الحروف)
============================================================================ */
interface HangmanWord {
  word: string;
  hint: string;
  category: string;
}

const HANGMAN_WORDS: HangmanWord[] = [
  { word: 'تبسة', hint: 'مدينة جزائرية عريقة تلقب بمدينة بوابة الشرق ومعلم إهداء التطبيق', category: 'جغرافيا الجزائر' },
  { word: 'الاندلس', hint: 'حضارة إسلامية عظيمة في شبه الجزيرة الإيبيرية دامت ثمانية قرون', category: 'التاريخ الإسلامي' },
  { word: 'القسطنطينية', hint: 'فتحها السلطان محمد الفاتح عام ١٤٥٣م', category: 'التاريخ الإسلامي' },
  { word: 'الخوارزمي', hint: 'عالم مسلم مؤسس علم الجبر وسميت الخوارزميات باسمه', category: 'علماء المسلمين' },
  { word: 'القدس', hint: 'أولى القبلتين ومسرى النبي صلى الله عليه وسلم', category: 'مقدسات إسلامية' },
  { word: 'الصحابة', hint: 'خير القرون الذين صحبوا رسول الله ونشروا الإسلام', category: 'السيرة النبوية' },
  { word: 'البخاري', hint: 'صاحب أصح كتاب بعد كتاب الله في الحديث النبوي الشريف', category: 'علوم الحديث' },
  { word: 'تيمقاد', hint: 'مدينة أثرية تاريخية تقع في الشرق الجزائري بولاية باتنة', category: 'معالم الجزائر' },
  { word: 'قرطبة', hint: 'عاصمة الخلافة الأموية في الأندلس ومنارة العلم الأوروبية', category: 'التاريخ الإسلامي' },
  { word: 'رمضان', hint: 'شهر القرآن والفتوحات والصيام والقيام', category: 'العبادات' },
  { word: 'الصدق', hint: 'خلق عظيم يهدي إلى البر ويحبه الله ورسوله', category: 'الأخلاق' },
  { word: 'السفينة', hint: 'صنعها نبي الله نوح عليه السلام بأمر الله', category: 'قصص الأنبياء' },
];

const ARABIC_ALPHABET = [
  'ا', 'أ', 'إ', 'آ', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز',
  'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن',
  'ه', 'ة', 'و', 'ي', 'ى', 'ئ',
];

export const ArabicHangmanGame: React.FC<{ language: Language }> = ({ language }) => {
  const [index, setIndex] = useState(0);
  const [guessed, setGuessed] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const maxWrong = 6;

  const current = HANGMAN_WORDS[index % HANGMAN_WORDS.length];
  const letters = useMemo(() => current.word.split(''), [current.word]);
  const wrongLetters = useMemo(
    () => guessed.filter((ch) => !letters.includes(ch)),
    [guessed, letters]
  );
  const isWon = letters.every((ch) => guessed.includes(ch));
  const isLost = wrongLetters.length >= maxWrong;

  const guessChar = (ch: string) => {
    if (isWon || isLost || guessed.includes(ch)) return;
    const next = [...guessed, ch];
    setGuessed(next);
    if (letters.includes(ch)) {
      if (letters.every((l) => next.includes(l))) {
        playWinSound();
        setScore((s) => s + 15);
      } else {
        playCorrectSound();
      }
    } else {
      playWrongSound();
    }
  };

  const nextWord = () => {
    playClickSound();
    setIndex((i) => (i + 1) % HANGMAN_WORDS.length);
    setGuessed([]);
  };

  return (
    <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-arabic-serif text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
            {language === 'fr' ? 'Mot Secret (Pendu Arabe)' : 'تحدي الكلمات المخفية (خَمّن الحروف)'}
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            التصنيف: {current.category} · الأخطاء المسموحة: {formatDigits(maxWrong - wrongLetters.length)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-700 text-xs font-extrabold">
            النقاط: {formatDigits(score)}
          </span>
          <button
            type="button"
            onClick={nextWord}
            className="min-h-[38px] px-3.5 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>كلمة جديدة</span>
          </button>
        </div>
      </div>

      {/* Progress / Hearts */}
      <div className="rounded-2xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] p-4 text-center space-y-3">
        <div className="flex items-center justify-center gap-1.5 text-sm">
          {Array.from({ length: maxWrong }).map((_, i) => (
            <span
              key={i}
              className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-black ${
                i < maxWrong - wrongLetters.length
                  ? 'bg-emerald-500 text-white'
                  : 'bg-rose-500/20 text-rose-500 line-through'
              }`}
            >
              {i < maxWrong - wrongLetters.length ? '★' : '✕'}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-2 py-2" dir="rtl">
          {letters.map((ch, idx) => {
            const revealed = guessed.includes(ch) || isLost;
            return (
              <div
                key={`${ch}-${idx}`}
                className="w-10 h-12 sm:w-12 sm:h-14 rounded-xl border-2 flex items-center justify-center text-xl font-extrabold font-arabic-serif"
                style={{
                  borderColor: revealed ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  backgroundColor: revealed ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  color: isLost && !guessed.includes(ch) ? '#E11D48' : 'var(--text-primary)',
                }}
              >
                {revealed ? ch : 'ـ'}
              </div>
            );
          })}
        </div>

        <div className="text-xs sm:text-sm font-semibold text-[var(--text-secondary)] flex items-center justify-center gap-1.5">
          <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
          <span>تلميح: {current.hint}</span>
        </div>

        {(isWon || isLost) && (
          <div
            className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-extrabold ${
              isWon ? 'bg-emerald-500/15 text-emerald-700' : 'bg-rose-500/15 text-rose-700'
            }`}
          >
            {isWon
              ? `أحسنت! الكلمة الصحيحة هي «${current.word}» (+١٥ نقطة) 🎉`
              : `انتهت المحاولات! الكلمة الصحيحة كانت «${current.word}»`}
          </div>
        )}
      </div>

      {/* Arabic Keyboard */}
      <div className="grid grid-cols-7 sm:grid-cols-9 md:grid-cols-12 gap-1.5" dir="rtl">
        {ARABIC_ALPHABET.map((ch) => {
          const isUsed = guessed.includes(ch);
          const isHit = isUsed && letters.includes(ch);
          return (
            <button
              key={ch}
              type="button"
              disabled={isUsed || isWon || isLost}
              onClick={() => guessChar(ch)}
              className={`min-h-[42px] rounded-xl font-bold text-sm border transition cursor-pointer disabled:opacity-45 ${
                isHit
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : isUsed
                    ? 'bg-rose-500/20 text-rose-700 border-rose-300'
                    : 'bg-[var(--bg-surface-alt)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]'
              }`}
            >
              {ch}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
   GAME 34: MATH RUSH / سباق الحساب السريع الذهني
============================================================================ */
interface MathQuestion {
  prompt: string;
  answer: number;
  choices: number[];
}

function generateMathQuestion(level: number): MathQuestion {
  const maxNum = Math.min(90, 12 + level * 4);
  const ops = level < 3 ? ['+', '-'] : ['+', '-', '×'];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a = Math.floor(Math.random() * maxNum) + 2;
  let b = Math.floor(Math.random() * (op === '×' ? 12 : maxNum)) + 2;
  if (op === '-' && b > a) [a, b] = [b, a];
  const answer = op === '+' ? a + b : op === '-' ? a - b : a * b;

  const set = new Set<number>([answer]);
  while (set.size < 4) {
    const delta = Math.floor(Math.random() * 14) - 7;
    if (delta !== 0 && answer + delta >= 0) set.add(answer + delta);
  }
  const choices = Array.from(set).sort(() => Math.random() - 0.5);
  return {
    prompt: `${formatDigits(a)} ${op} ${formatDigits(b)} = ؟`,
    answer,
    choices,
  };
}

export const MathRushGame: React.FC<{ language: Language }> = ({ language }) => {
  const [running, setRunning] = useState(false);
  const [roundDuration, setRoundDuration] = useState<45 | 60 | 90>(60);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('maalem_math_rush_best') || 0);
    } catch {
      return 0;
    }
  });
  const [question, setQuestion] = useState<MathQuestion>(() => generateMathQuestion(1));
  const [feedback, setFeedback] = useState<'ok' | 'bad' | null>(null);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setRunning(false);
          playWinSound();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score);
      try {
        localStorage.setItem('maalem_math_rush_best', String(score));
      } catch {
        // ignore
      }
    }
  }, [score, bestScore]);

  const startRound = () => {
    playClickSound();
    setScore(0);
    setStreak(0);
    setTimeLeft(roundDuration);
    setFeedback(null);
    setQuestion(generateMathQuestion(1));
    setRunning(true);
  };

  const pickAnswer = (val: number) => {
    if (!running) return;
    if (val === question.answer) {
      playCorrectSound();
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setScore((s) => s + 10 + Math.min(20, nextStreak * 2));
      setFeedback('ok');
      setQuestion(generateMathQuestion(Math.floor(nextStreak / 3) + 1));
    } else {
      playWrongSound();
      setStreak(0);
      setFeedback('bad');
      setQuestion(generateMathQuestion(1));
    }
  };

  return (
    <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-arabic-serif text-lg sm:text-xl font-extrabold text-[var(--text-primary)] flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[var(--accent-primary)]" />
            <span>{language === 'fr' ? 'Calcul Mental Express' : 'سباق الحساب السريع الذهني'}</span>
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            أجب بهدوء على أكبر عدد من المسائل خلال {formatDigits(roundDuration)} ثانية
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
          {!running && (
            <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-0.5 text-[11px] font-bold">
              {([90, 60, 45] as const).map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    setRoundDuration(sec);
                    setTimeLeft(sec);
                  }}
                  className={`min-h-[28px] px-2.5 rounded-lg whitespace-nowrap cursor-pointer transition ${
                    roundDuration === sec
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-sm'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {sec === 90 ? 'هادئ ٩٠ث' : sec === 60 ? 'متوسط ٦٠ث' : 'متقدم ٤٥ث'}
                </button>
              ))}
            </div>
          )}
          <span className="px-3 py-1.5 rounded-xl bg-sky-500/15 text-sky-700 inline-flex items-center gap-1">
            <Timer className="w-3.5 h-3.5" />
            <span>{formatDigits(timeLeft)} ث</span>
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-700">
            النقاط: {formatDigits(score)}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-700">
            القياسي: {formatDigits(bestScore)}
          </span>
        </div>
      </div>

      {!running ? (
        <div className="rounded-2xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] p-6 text-center space-y-3">
          <Trophy className="w-10 h-10 text-amber-500 mx-auto" />
          <div className="text-base font-extrabold text-[var(--text-primary)]">
            {timeLeft === 0 ? `انتهى الوقت! حققت ${formatDigits(score)} نقطة` : 'جاهز لتنشيط عقلك وسرعة بديهتك؟'}
          </div>
          <button
            type="button"
            onClick={startRound}
            className="min-h-[46px] px-6 rounded-2xl bg-[var(--accent-primary)] text-white text-sm font-extrabold cursor-pointer"
          >
            {timeLeft === 0 ? 'جولة جديدة الآن' : 'ابدأ التحدي السريع'}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div
            className={`rounded-2xl border p-6 text-center transition ${
              feedback === 'ok'
                ? 'border-emerald-500 bg-emerald-500/10'
                : feedback === 'bad'
                  ? 'border-rose-500 bg-rose-500/10'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]'
            }`}
          >
            <div className="text-xs font-bold text-amber-600 mb-1">
              سلسلة متتالية: {formatDigits(streak)} 🔥
            </div>
            <div dir="ltr" className="text-3xl sm:text-4xl font-black text-[var(--text-primary)] tabular-nums">
              {question.prompt}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {question.choices.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => pickAnswer(c)}
                className="min-h-[56px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)] text-xl font-extrabold text-[var(--text-primary)] tabular-nums cursor-pointer transition"
              >
                {formatDigits(c)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   GAME 35: SIMON LIGHTS / ذاكرة الأضواء والألوان (Simon Says)
============================================================================ */
const SIMON_PADS = [
  { id: 0, label: 'زمردي', bg: '#059669', glow: '#34D399' },
  { id: 1, label: 'ياقوتي', bg: '#DC2626', glow: '#FB7185' },
  { id: 2, label: 'سماوي', bg: '#0284C7', glow: '#38BDF8' },
  { id: 3, label: 'ذهبي', bg: '#D97706', glow: '#FBBF24' },
];

export const SimonLightsGame: React.FC<{ language: Language }> = ({ language }) => {
  const [sequence, setSequence] = useState<number[]>([]);
  const [userStep, setUserStep] = useState(0);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [phase, setPhase] = useState<'idle' | 'showing' | 'input' | 'lost'>('idle');
  const [bestLevel, setBestLevel] = useState(0);

  const playSequence = (seq: number[]) => {
    setPhase('showing');
    seq.forEach((pad, idx) => {
      window.setTimeout(() => {
        setActivePad(pad);
        playClickSound();
      }, idx * 820 + 280);
      window.setTimeout(() => {
        setActivePad(null);
        if (idx === seq.length - 1) {
          setPhase('input');
          setUserStep(0);
        }
      }, idx * 820 + 700);
    });
  };

  const startNewGame = () => {
    const first = Math.floor(Math.random() * 4);
    const nextSeq = [first];
    setSequence(nextSeq);
    playSequence(nextSeq);
  };

  const handlePadClick = (padId: number) => {
    if (phase !== 'input') return;
    setActivePad(padId);
    window.setTimeout(() => setActivePad(null), 220);

    if (sequence[userStep] === padId) {
      playCorrectSound();
      const nextStep = userStep + 1;
      if (nextStep === sequence.length) {
        const lvl = sequence.length;
        setBestLevel((b) => Math.max(b, lvl));
        const nextSeq = [...sequence, Math.floor(Math.random() * 4)];
        setSequence(nextSeq);
        window.setTimeout(() => playSequence(nextSeq), 450);
      } else {
        setUserStep(nextStep);
      }
    } else {
      playWrongSound();
      setPhase('lost');
    }
  };

  return (
    <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-arabic-serif text-lg sm:text-xl font-extrabold text-[var(--text-primary)] flex items-center gap-2">
            <Brain className="w-5 h-5 text-[var(--accent-primary)]" />
            <span>{language === 'fr' ? 'Mémoire des Lumières' : 'ذاكرة الأضواء المتسلسلة (Simon)'}</span>
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">راقب ترتيب إضاءة المربعات ثم أعد النقر بنفس الترتيب</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-extrabold">
          <span className="px-3 py-1.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
            المرحلة: {formatDigits(sequence.length)}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-700">
            أعلى رقم: {formatDigits(bestLevel)}
          </span>
        </div>
      </div>

      <div className="max-w-xs mx-auto grid grid-cols-2 gap-3.5">
        {SIMON_PADS.map((pad) => {
          const lit = activePad === pad.id;
          return (
            <button
              key={pad.id}
              type="button"
              onClick={() => handlePadClick(pad.id)}
              className="aspect-square rounded-3xl border-2 border-white/25 transition-all flex items-center justify-center text-white font-extrabold text-sm cursor-pointer active:scale-95"
              style={{
                backgroundColor: lit ? pad.glow : pad.bg,
                boxShadow: lit ? `0 0 28px ${pad.glow}` : 'inset 0 -4px 12px rgba(0,0,0,0.35)',
                transform: lit ? 'scale(1.04)' : 'scale(1)',
              }}
            >
              {pad.label}
            </button>
          );
        })}
      </div>

      <div className="text-center space-y-2">
        {phase === 'showing' && (
          <div className="text-xs font-bold text-amber-600 animate-pulse">راقب التسلسل المضيء جيداً...</div>
        )}
        {phase === 'input' && (
          <div className="text-xs font-bold text-emerald-600">
            دورك الآن! ({formatDigits(userStep)} من {formatDigits(sequence.length)})
          </div>
        )}
        {phase === 'lost' && (
          <div className="text-xs font-extrabold text-rose-600">
            أخطأت في الترتيب عند المرحلة {formatDigits(sequence.length)}! حاول مجدداً.
          </div>
        )}
        {(phase === 'idle' || phase === 'lost') && (
          <button
            type="button"
            onClick={startNewGame}
            className="min-h-[44px] px-6 rounded-2xl bg-[var(--accent-primary)] text-white text-sm font-extrabold cursor-pointer inline-flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>{phase === 'lost' ? 'إعادة التحدي من جديد' : 'بدء تحدي الأضواء'}</span>
          </button>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   GAME 36: OTHELLO REVERSI 8x8 / رقعة العطيل الاستراتيجية
============================================================================ */
type DiscColor = 1 | 2 | 0; // 1 = Black (Player), 2 = White (CPU/P2), 0 = Empty

const DIRS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];

function createInitialReversiBoard(): DiscColor[][] {
  const b: DiscColor[][] = Array.from({ length: 8 }, () => Array<DiscColor>(8).fill(0));
  b[3][3] = 2;
  b[3][4] = 1;
  b[4][3] = 1;
  b[4][4] = 2;
  return b;
}

function getFlips(board: DiscColor[][], r: number, c: number, player: 1 | 2): [number, number][] {
  if (board[r][c] !== 0) return [];
  const opp: 1 | 2 = player === 1 ? 2 : 1;
  const totalFlips: [number, number][] = [];
  for (const [dr, dc] of DIRS) {
    const line: [number, number][] = [];
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr][nc] === opp) {
      line.push([nr, nc]);
      nr += dr;
      nc += dc;
    }
    if (line.length > 0 && nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr][nc] === player) {
      totalFlips.push(...line);
    }
  }
  return totalFlips;
}

function getAllValidMoves(board: DiscColor[][], player: 1 | 2): Array<{ r: number; c: number; flips: [number, number][] }> {
  const res: Array<{ r: number; c: number; flips: [number, number][] }> = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const flips = getFlips(board, r, c, player);
      if (flips.length > 0) res.push({ r, c, flips });
    }
  }
  return res;
}

export const OthelloReversiGame: React.FC<{ language: Language }> = ({ language }) => {
  const [board, setBoard] = useState<DiscColor[][]>(createInitialReversiBoard);
  const [turn, setTurn] = useState<1 | 2>(1);
  const [vsCpu, setVsCpu] = useState(true);
  const [gameOver, setGameOver] = useState(false);

  const validMoves = useMemo(() => getAllValidMoves(board, turn), [board, turn]);
  const counts = useMemo(() => {
    let p1 = 0;
    let p2 = 0;
    for (const row of board) {
      for (const cell of row) {
        if (cell === 1) p1++;
        else if (cell === 2) p2++;
      }
    }
    return { p1, p2 };
  }, [board]);

  const applyMove = (r: number, c: number, player: 1 | 2, flips: [number, number][]) => {
    const next = board.map((row) => [...row]);
    next[r][c] = player;
    for (const [fr, fc] of flips) next[fr][fc] = player;
    setBoard(next);
    playClickSound();

    const other: 1 | 2 = player === 1 ? 2 : 1;
    const otherMoves = getAllValidMoves(next, other);
    if (otherMoves.length > 0) {
      setTurn(other);
    } else {
      const sameMoves = getAllValidMoves(next, player);
      if (sameMoves.length > 0) {
        setTurn(player);
      } else {
        setGameOver(true);
        playWinSound();
      }
    }
  };

  // Smart CPU turn (prioritize corners & edge stability)
  useEffect(() => {
    if (!vsCpu || turn !== 2 || gameOver) return;
    const moves = getAllValidMoves(board, 2);
    if (moves.length === 0) return;
    const id = window.setTimeout(() => {
      const scored = moves.map((m) => {
        const isCorner = (m.r === 0 || m.r === 7) && (m.c === 0 || m.c === 7);
        const isEdge = m.r === 0 || m.r === 7 || m.c === 0 || m.c === 7;
        return {
          move: m,
          weight: (isCorner ? 100 : isEdge ? 15 : 0) + m.flips.length,
        };
      });
      scored.sort((a, b) => b.weight - a.weight);
      const best = scored[0].move;
      applyMove(best.r, best.c, 2, best.flips);
    }, 520);
    return () => window.clearTimeout(id);
  });

  const resetBoard = () => {
    playClickSound();
    setBoard(createInitialReversiBoard());
    setTurn(1);
    setGameOver(false);
  };

  return (
    <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-arabic-serif text-lg sm:text-xl font-extrabold text-[var(--text-primary)] flex items-center gap-2">
            <Grid3X3 className="w-5 h-5 text-[var(--accent-primary)]" />
            <span>{language === 'fr' ? 'Othello / Reversi 8×8' : 'لعبة العطيل الاستراتيجية (Othello)'}</span>
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">حاصر أقراص الخصم بين قرصيك لتحويلها إلى لونك</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setVsCpu((v) => !v);
              resetBoard();
            }}
            className="min-h-[38px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold cursor-pointer"
          >
            {vsCpu ? 'ضد الذكاء الاصطناعي' : 'لاعبان على نفس الجهاز'}
          </button>
          <button
            type="button"
            onClick={resetBoard}
            className="min-h-[38px] px-3 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-extrabold">
        <div className={`px-3.5 py-2 rounded-xl border flex items-center gap-2 ${turn === 1 && !gameOver ? 'border-emerald-500 bg-emerald-500/15' : 'border-[var(--border-subtle)]'}`}>
          <span className="w-4 h-4 rounded-full bg-slate-900 border border-white/40" />
          <span>الأسود (أنت): {formatDigits(counts.p1)}</span>
        </div>
        <div className={`px-3.5 py-2 rounded-xl border flex items-center gap-2 ${turn === 2 && !gameOver ? 'border-amber-500 bg-amber-500/15' : 'border-[var(--border-subtle)]'}`}>
          <span className="w-4 h-4 rounded-full bg-white border border-slate-400" />
          <span>الأبيض ({vsCpu ? 'الحاسوب' : 'لاعب ٢'}): {formatDigits(counts.p2)}</span>
        </div>
      </div>

      {gameOver && (
        <div className="rounded-2xl bg-emerald-500/15 text-emerald-700 p-3 text-center text-sm font-extrabold flex items-center justify-center gap-2">
          <Award className="w-4 h-4" />
          <span>
            {counts.p1 > counts.p2
              ? 'انتهت المواجهة بفوز الأقراص السوداء! 🎉'
              : counts.p2 > counts.p1
                ? 'انتهت المواجهة بفوز الأقراص البيضاء!'
                : 'تعادل متكافئ بين الطرفين!'}
          </span>
        </div>
      )}

      <div className="max-w-sm mx-auto rounded-2xl p-2 bg-emerald-900 border-4 border-amber-800 shadow-lg">
        <div className="grid grid-cols-8 gap-1">
          {board.map((row, r) =>
            row.map((cell, c) => {
              const valid = validMoves.find((m) => m.r === r && m.c === c);
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  disabled={!valid || (vsCpu && turn === 2)}
                  onClick={() => valid && applyMove(r, c, turn, valid.flips)}
                  className="aspect-square rounded-md bg-emerald-700 hover:bg-emerald-600/90 flex items-center justify-center relative cursor-pointer disabled:cursor-default"
                >
                  {cell !== 0 && (
                    <span
                      className={`w-[78%] h-[78%] rounded-full shadow-md transition-all ${
                        cell === 1
                          ? 'bg-gradient-to-br from-slate-700 to-slate-950 border border-slate-600'
                          : 'bg-gradient-to-br from-white to-slate-200 border border-slate-300'
                      }`}
                    />
                  )}
                  {cell === 0 && valid && !(vsCpu && turn === 2) && (
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-300/80" />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
      <div className="text-center text-[11px] text-[var(--text-muted)] flex items-center justify-center gap-1">
        <Check className="w-3.5 h-3.5 text-emerald-500" />
        <span>النقاط الذهبية الصغيرة تشير إلى الحركات القانونية المتاحة لك</span>
      </div>
    </div>
  );
};
