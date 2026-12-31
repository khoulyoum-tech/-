import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, CheckCircle2, Clock, ListOrdered, Play, RotateCcw, Trophy, Volume2, VolumeX, Zap } from 'lucide-react';
import { formatDigits } from '../data/adhkar';

type Difficulty = 'easy' | 'medium' | 'hard';
type Mode = 'hub' | 'blitz' | 'order';

interface BlitzQuestion {
  q: string;
  options: string[];
  answer: number;
  category: string;
  difficulty: Difficulty;
  note: string;
}

interface OrderSet {
  id: string;
  title: string;
  category: string;
  items: string[]; // in CORRECT chronological/verse order
}

const BLITZ_QUESTIONS: BlitzQuestion[] = [
  { q: 'ما هي أطول سورة في القرآن الكريم؟', options: ['سورة البقرة', 'سورة آل عمران', 'سورة النساء', 'سورة الأعراف'], answer: 0, category: 'القرآن الكريم', difficulty: 'easy', note: 'عدد آياتها 286 آية.' },
  { q: 'في أي عام هجري وقعت غزوة بدر الكبرى؟', options: ['1 هـ', '2 هـ', '3 هـ', '5 هـ'], answer: 1, category: 'السيرة النبوية', difficulty: 'easy', note: 'في السابع عشر من رمضان سنة 2 هـ.' },
  { q: 'عن أي إمام تُروى قراءة ورش المعتمدة في الجزائر والمغرب العربي؟', options: ['الإمام عاصم', 'الإمام نافع المدني', 'الإمام ابن كثير', 'الإمام أبو عمرو'], answer: 1, category: 'ثقافة الجزائر الإسلامية', difficulty: 'medium', note: 'ورش عثمان بن سعيد المصري روى عن الإمام نافع.' },
  { q: 'من هو مؤسس ورئيس جمعية العلماء المسلمين الجزائريين سنة 1931 م؟', options: ['عبد الحميد بن باديس', 'البشير الإبراهيمي', 'العربي التبسي', 'مفدي زكريا'], answer: 0, category: 'ثقافة الجزائر الإسلامية', difficulty: 'easy', note: 'تأسست في نادي الترقي بالجزائر العاصمة.' },
  { q: 'كم عدد أركان الإسلام؟', options: ['4', '5', '6', '7'], answer: 1, category: 'الفقه', difficulty: 'easy', note: 'الشهادتان والصلاة والزكاة والصوم والحج.' },
  { q: 'ما هي السورة التي تسمى قلب القرآن؟', options: ['سورة الفاتحة', 'سورة يس', 'سورة الملك', 'سورة الإخلاص'], answer: 1, category: 'القرآن الكريم', difficulty: 'easy', note: 'ورد في الأثر فضلها العظيم.' },
  { q: 'أين ألّف العلامة عبد الرحمن بن خلدون مقدمته الشهيرة؟', options: ['قاهرة مصر', 'قلعة بني سلامة بتيارت', 'قرطبة', 'دمشق'], answer: 1, category: 'ثقافة الجزائر الإسلامية', difficulty: 'medium', note: 'في ولاية تيارت بالجزائر.' },
  { q: 'ما هو حكم صلاة الوتر عند جمهور المالكية والشافعية؟', options: ['فرض عين', 'سنة مؤكدة', 'مباح', 'فرض كفاية'], answer: 1, category: 'الفقه', difficulty: 'medium', note: 'صلاة الوتر سنة مؤكدة واظب عليها النبي ﷺ.' },
  { q: 'أي معركة إسلامية عُرفت بفتح الفتوح؟', options: ['نهاوند', 'حطين', 'القادسية', 'اليرموك'], answer: 0, category: 'التاريخ الإسلامي', difficulty: 'hard', note: 'انتصر فيها المسلمون بقيادة النعمان بن مقرن.' },
  { q: 'من هو الصحابي الملقب بذي النورين؟', options: ['أبو بكر الصديق', 'عمر بن الخطاب', 'عثمان بن عفان', 'علي بن أبي طالب'], answer: 2, category: 'السيرة النبوية', difficulty: 'easy', note: 'تزوج ابنتي النبي ﷺ رقية وأم كلثوم.' },
  { q: 'ما هي السورة التي تخلو من البسملة في بدايتها؟', options: ['سورة الأنفال', 'سورة التوبة', 'سورة هود', 'سورة الحج'], answer: 1, category: 'القرآن الكريم', difficulty: 'easy', note: 'تبدأ مباشرة بقوله تعالى: براءة من الله ورسوله.' },
  { q: 'أي عالم جزائري اشتهر بكتاب «شروط النهضة» ومشكلات الحضارة؟', options: ['مالك بن نبي', 'محمد عبده', 'ابن تيمية', 'الطاهر بن عاشور'], answer: 0, category: 'ثقافة الجزائر الإسلامية', difficulty: 'medium', note: 'مفكر جزائري بارز من قسنطينة وتبسة.' },
  { q: 'كم تبلغ نسبة الزكاة الواجبة في النقود والذهب إذا بلغت النصاب وحال عليها الحول؟', options: ['1%', '2.5%', '5%', '10%'], answer: 1, category: 'الفقه', difficulty: 'easy', note: 'ربع العُشر أي 2.5 بالمئة.' },
  { q: 'في أي سنة ميلادية بُني الجامع الأعظم بالجزائر العاصمة وتأسست مدينة الجزائر؟', options: ['حوالي 960 م (عهد بلكين بن زيري)', '1492 م', '1830 م', '1962 م'], answer: 0, category: 'ثقافة الجزائر الإسلامية', difficulty: 'hard', note: 'أسسها بلكين بن زيري في القرن العاشر الميلادي.' },
  { q: 'ما اسم الغار الذي كان يتعبد فيه النبي ﷺ قبل البعثة؟', options: ['غار ثور', 'غار حراء', 'غار أحد', 'غار بدر'], answer: 1, category: 'السيرة النبوية', difficulty: 'easy', note: 'في جبل النور بمكة المكرمة.' },
  { q: 'كم عدد الخلفاء الراشدين؟', options: ['3', '4', '5', '6'], answer: 1, category: 'التاريخ الإسلامي', difficulty: 'easy', note: 'أبو بكر وعمر وعثمان وعلي رضي الله عنهم.' },
];

const ORDER_SETS: OrderSet[] = [
  {
    id: 'fatiha-order',
    title: 'رتّب آيات من سورة الفاتحة',
    category: 'ترتيب الآيات',
    items: [
      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
      'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
      'الرَّحْمَٰنِ الرَّحِيمِ',
      'مَالِكِ يَوْمِ الدِّينِ',
    ],
  },
  {
    id: 'seerah-order',
    title: 'رتّب أحداث السيرة النبوية زمنياً',
    category: 'الأحداث التاريخية',
    items: [
      'نزول الوحي في غار حراء',
      'الهجرة النبوية إلى المدينة المنورة',
      'غزوة بدر الكبرى (2 هـ)',
      'فتح مكة المكرمة (8 هـ)',
    ],
  },
  {
    id: 'dz-history-order',
    title: 'رتّب محطات التاريخ الإسلامي والجزائري',
    category: 'تاريخ الجزائر',
    items: [
      'بناء قلعة بني حماد بالمسيلة (1007 م)',
      'تأسيس الجامع الكبير بتلمسان (1082 م)',
      'تأليف مقدمة ابن خلدون في تيارت (1377 م)',
      'تأسيس جمعية العلماء المسلمين الجزائريين (1931 م)',
    ],
  },
];

const STORAGE_PROGRESS = 'zad_games_2027_progress_v1';

interface SavedProgress {
  xp: number;
  bestBlitz: number;
  gamesWon: number;
  orderCompleted: number;
  leaderboard: Array<{ score: number; mode: string; date: string }>;
}

const DEFAULT_PROGRESS: SavedProgress = {
  xp: 0,
  bestBlitz: 0,
  gamesWon: 0,
  orderCompleted: 0,
  leaderboard: [],
};

export const IslamicChallenge2027Lab: React.FC = () => {
  const [mode, setMode] = useState<Mode>('hub');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState<SavedProgress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS);
      if (raw) return { ...DEFAULT_PROGRESS, ...(JSON.parse(raw) as Partial<SavedProgress>) };
    } catch {
      // ignore
    }
    return DEFAULT_PROGRESS;
  });

  // Blitz state
  const [timeLeft, setTimeLeft] = useState(60);
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [blitzDone, setBlitzDone] = useState(false);

  // Order state
  const [orderSetIdx, setOrderSetIdx] = useState(0);
  const [pickedItems, setPickedItems] = useState<string[]>([]);
  const [orderResult, setOrderResult] = useState<'ok' | 'wrong' | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const playTone = (freq: number, dur = 0.12) => {
    if (muted || typeof window === 'undefined') return;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AC();
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch {
      // ignore audio errors
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROGRESS, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress]);

  const pool = useMemo(() => {
    const filtered = BLITZ_QUESTIONS.filter(
      (q) => difficulty === 'hard' || q.difficulty === difficulty || q.difficulty === 'easy'
    );
    return filtered.length >= 6 ? filtered : BLITZ_QUESTIONS;
  }, [difficulty]);

  useEffect(() => {
    if (mode !== 'blitz' || blitzDone) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(id);
          setBlitzDone(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, blitzDone]);

  useEffect(() => {
    if (blitzDone) {
      setProgress((prev) => {
        const entry = { score, mode: `تحدي الوقت (${difficulty})`, date: new Date().toLocaleDateString('ar-DZ') };
        const lb = [...prev.leaderboard, entry].sort((a, b) => b.score - a.score).slice(0, 5);
        return {
          ...prev,
          xp: prev.xp + score,
          bestBlitz: Math.max(prev.bestBlitz, score),
          gamesWon: score >= 30 ? prev.gamesWon + 1 : prev.gamesWon,
          leaderboard: lb,
        };
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blitzDone]);

  const level = Math.floor(progress.xp / 100) + 1;
  const levelPct = progress.xp % 100;
  const badges = [
    { label: 'بداية مباركة', unlocked: progress.xp >= 10 },
    { label: 'متسابق سريع', unlocked: progress.bestBlitz >= 40 },
    { label: 'حافظ الترتيب', unlocked: progress.orderCompleted >= 1 },
    { label: 'نجم زاد المسلم', unlocked: progress.xp >= 200 },
  ];

  const startBlitz = () => {
    setMode('blitz');
    setTimeLeft(60);
    setQIndex(0);
    setScore(0);
    setStreak(0);
    setFeedback(null);
    setBlitzDone(false);
    playTone(520, 0.14);
  };

  const handleBlitzAnswer = (idx: number) => {
    const cur = pool[qIndex % pool.length];
    if (!cur || blitzDone) return;
    if (idx === cur.answer) {
      const gain = 10 + streak * 2;
      setScore((s) => s + gain);
      setStreak((st) => st + 1);
      setFeedback(`إجابة صحيحة! (+${gain} نقطة) — ${cur.note}`);
      playTone(660, 0.12);
    } else {
      setStreak(0);
      setFeedback(`غير صحيحة. الصواب: ${cur.options[cur.answer]}`);
      playTone(220, 0.18);
    }
    window.setTimeout(() => {
      setFeedback(null);
      setQIndex((i) => i + 1);
    }, 650);
  };

  const currentOrderSet = ORDER_SETS[orderSetIdx % ORDER_SETS.length];
  const shuffledOrderItems = useMemo(() => {
    return [...currentOrderSet.items].sort((a, b) => a.localeCompare(b, 'ar'));
  }, [currentOrderSet]);

  const handlePickOrder = (item: string) => {
    if (pickedItems.includes(item) || orderResult === 'ok') return;
    const next = [...pickedItems, item];
    setPickedItems(next);
    playTone(480, 0.08);
    if (next.length === currentOrderSet.items.length) {
      const ok = next.every((val, i) => val === currentOrderSet.items[i]);
      setOrderResult(ok ? 'ok' : 'wrong');
      if (ok) {
        playTone(784, 0.22);
        setProgress((prev) => ({
          ...prev,
          xp: prev.xp + 25,
          orderCompleted: prev.orderCompleted + 1,
          leaderboard: [...prev.leaderboard, { score: 25, mode: 'ترتيب الآيات والأحداث', date: new Date().toLocaleDateString('ar-DZ') }]
            .sort((a, b) => b.score - a.score)
            .slice(0, 5),
        }));
      } else {
        playTone(220, 0.2);
      }
    }
  };

  return (
    <section className="card-2027-gold rounded-3xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
          >
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-black text-[var(--text-primary)]">
              أوضاع التحدي الجديدة 2027 · المستويات والأوسمة
            </h3>
            <p className="text-[11px] text-[var(--text-secondary)]">
              تحدي الوقت السريع · ترتيب الآيات والأحداث · ثقافة الجزائر الإسلامية
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-[var(--accent-soft)] text-[var(--accent-primary)] tabular-nums">
            المستوى {formatDigits(level)} · {formatDigits(progress.xp)} XP
          </span>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label="كتم الصوت"
            className="w-8 h-8 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] flex items-center justify-center cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-[var(--text-muted)]" /> : <Volume2 className="w-4 h-4 text-[var(--accent-primary)]" />}
          </button>
        </div>
      </div>

      {/* Level XP progress */}
      <div className="h-2 w-full rounded-full bg-[var(--bg-surface-alt)] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${levelPct}%`, background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-gold))' }}
        />
      </div>

      {mode === 'hub' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5 items-center text-[11px] font-bold">
            <span className="text-[var(--text-muted)]">الصعوبة:</span>
            {([
              { id: 'easy', label: 'سهل' },
              { id: 'medium', label: 'متوسط' },
              { id: 'hard', label: 'متقدم' },
            ] as const).map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDifficulty(d.id)}
                className="px-2.5 py-1 rounded-lg border cursor-pointer"
                style={{
                  backgroundColor: difficulty === d.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  borderColor: difficulty === d.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  color: difficulty === d.id ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                }}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={startBlitz}
              className="min-h-[54px] px-4 py-3 rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Clock className="w-4 h-4" />
              <span>ابدأ تحدي الوقت السريع (60 ثانية)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('order');
                setPickedItems([]);
                setOrderResult(null);
              }}
              className="min-h-[54px] px-4 py-3 rounded-2xl border border-[var(--accent-gold)] bg-[var(--bg-surface-alt)] text-[var(--text-primary)] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <ListOrdered className="w-4 h-4 text-[var(--accent-gold)]" />
              <span>لعبة ترتيب الآيات والأحداث</span>
            </button>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-1.5">
            {badges.map((b) => (
              <span
                key={b.label}
                className="px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 border"
                style={{
                  backgroundColor: b.unlocked ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                  borderColor: b.unlocked ? 'var(--accent-gold)' : 'var(--border-subtle)',
                  color: b.unlocked ? 'var(--accent-gold)' : 'var(--text-muted)',
                }}
              >
                <Award className="w-3 h-3" />
                <span>{b.label}</span>
              </span>
            ))}
          </div>

          {/* Top Scores Leaderboard */}
          {progress.leaderboard.length > 0 && (
            <div className="rounded-2xl p-3 bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] space-y-1.5">
              <div className="text-[11px] font-extrabold text-[var(--text-primary)] flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
                <span>لوحة أفضل النتائج</span>
              </div>
              {progress.leaderboard.slice(0, 3).map((row, i) => (
                <div key={`${row.date}-${i}`} className="flex items-center justify-between text-[11px]">
                  <span className="text-[var(--text-secondary)]">
                    #{formatDigits(i + 1)} · {row.mode}
                  </span>
                  <span className="font-black text-[var(--accent-primary)] tabular-nums">
                    {formatDigits(row.score)} نقطة
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {mode === 'blitz' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="text-[var(--accent-gold)] tabular-nums">⏱ {formatDigits(timeLeft)} ثانية</span>
            <span className="text-[var(--accent-primary)] tabular-nums">النقاط: {formatDigits(score)}</span>
            <button type="button" onClick={() => setMode('hub')} className="text-[var(--text-muted)] underline cursor-pointer">
              خروج
            </button>
          </div>
          {blitzDone ? (
            <div className="text-center space-y-2 py-3">
              <Trophy className="w-9 h-9 mx-auto text-[var(--accent-gold)]" />
              <div className="text-base font-black text-[var(--text-primary)]">
                انتهى التحدي! نتيجتك: {formatDigits(score)} نقطة
              </div>
              <button
                type="button"
                onClick={startBlitz}
                className="min-h-[40px] px-5 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>جولة جديدة</span>
              </button>
            </div>
          ) : (
            (() => {
              const cur = pool[qIndex % pool.length];
              return (
                <div className="space-y-2.5">
                  <div className="text-[10px] font-bold text-[var(--accent-primary)]">{cur.category}</div>
                  <div className="text-sm font-black text-[var(--text-primary)]">{cur.q}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {cur.options.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleBlitzAnswer(idx)}
                        className="min-h-[42px] px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] hover:border-[var(--accent-primary)] text-xs font-bold text-start cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {feedback && <div className="text-[11px] font-bold text-[var(--accent-primary)]">{feedback}</div>}
                </div>
              );
            })()
          )}
        </div>
      )}

      {mode === 'order' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="text-[var(--accent-primary)]">{currentOrderSet.title}</span>
            <button type="button" onClick={() => setMode('hub')} className="text-[var(--text-muted)] underline cursor-pointer">
              عودة
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {shuffledOrderItems.map((item) => {
              const pickIdx = pickedItems.indexOf(item);
              const picked = pickIdx >= 0;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => handlePickOrder(item)}
                  className="px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition"
                  style={{
                    backgroundColor: picked ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                    borderColor: picked ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {picked ? `${formatDigits(pickIdx + 1)}. ` : ''}
                  {item}
                </button>
              );
            })}
          </div>
          {orderResult === 'ok' && (
            <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
              <span>ممتاز! الترتيب صحيح (+25 XP)</span>
            </div>
          )}
          {orderResult === 'wrong' && (
            <div className="text-xs font-bold text-amber-600">
              الترتيب غير صحيح — اضغط «إعادة» وحاول مجدداً!
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setPickedItems([]);
                setOrderResult(null);
              }}
              className="min-h-[36px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setOrderSetIdx((i) => i + 1);
                setPickedItems([]);
                setOrderResult(null);
              }}
              className="min-h-[36px] px-3 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-bold cursor-pointer"
            >
              تحدي ترتيب التالي
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
