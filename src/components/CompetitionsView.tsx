import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Clock, Crown, Play, RefreshCw, Trophy, XCircle } from 'lucide-react';
import { User } from 'firebase/auth';
import { Language } from '../types';
import {
  COMPETITION_PERIOD_META,
  COMPETITION_QUESTIONS_BANK,
  CompetitionPeriod,
  CompetitionQuestion,
} from '../data/competitionsBank';
import { formatDigits } from '../data/adhkar';
import {
  CompetitionScoreRecord,
  submitCompetitionScore,
  subscribeToCompetitionScores,
} from '../firebase';

interface CompetitionsViewProps {
  language: Language;
  firebaseUser: User | null;
  onRequestSignIn?: () => void;
}

function getSeasonKey(period: CompetitionPeriod): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  if (period === 'daily') return `D_${y}_${m}_${day}`;
  if (period === 'weekly') {
    const startOfYear = new Date(y, 0, 1);
    const week = Math.ceil(((d.getTime() - startOfYear.getTime()) / 86400000 + startOfYear.getDay() + 1) / 7);
    return `W_${y}_${String(week).padStart(2, '0')}`;
  }
  return `M_${y}_${m}`;
}

export const CompetitionsView: React.FC<CompetitionsViewProps> = ({
  language,
  firebaseUser,
  onRequestSignIn,
}) => {
  const [period, setPeriod] = useState<CompetitionPeriod>('monthly');
  const [phase, setPhase] = useState<'lobby' | 'playing' | 'summary'>('lobby');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [leaderboard, setLeaderboard] = useState<CompetitionScoreRecord[]>([]);
  const [savingScore, setSavingScore] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [bestRecord, setBestRecord] = useState<{ score: number; maxPossibleScore: number; correctCount: number } | null>(null);

  const seasonKey = useMemo(() => getSeasonKey(period), [period]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(`maalem_comp_best_${period}_${seasonKey}`);
      setBestRecord(raw ? (JSON.parse(raw) as { score: number; maxPossibleScore: number; correctCount: number }) : null);
    } catch {
      setBestRecord(null);
    }
  }, [period, seasonKey, phase]);
  const meta = COMPETITION_PERIOD_META[period];

  const questions: CompetitionQuestion[] = useMemo(() => {
    const byPeriod = COMPETITION_QUESTIONS_BANK.filter((q) => q.period === period);
    return byPeriod.slice(0, meta.questionCount);
  }, [period, meta.questionCount]);

  const maxPossibleScore = useMemo(
    () => questions.reduce((acc, q) => acc + q.points, 0),
    [questions]
  );

  // Subscribe to Firestore leaderboard when signed in
  useEffect(() => {
    if (!firebaseUser) {
      setLeaderboard([]);
      return;
    }
    const unsub = subscribeToCompetitionScores(period, (rows) => {
      setLeaderboard(rows.filter((r) => r.seasonKey === seasonKey || period === 'monthly').slice(0, 20));
    });
    return () => unsub();
  }, [firebaseUser, period, seasonKey]);

  // Countdown timer while playing
  useEffect(() => {
    if (phase !== 'playing' || selectedOption !== null) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setSelectedOption(-1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, selectedOption]);

  const startCompetition = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setElapsedSeconds(0);
    setTimeLeft(meta.secondsPerQuestion);
    setSavedNotice(null);
    setPhase('playing');
  };

  const handleChooseOption = (idx: number) => {
    if (selectedOption !== null) return;
    const q = questions[currentIdx];
    setSelectedOption(idx);
    if (idx === q.correctIndex) {
      setScore((prev) => prev + q.points);
      setCorrectCount((prev) => prev + 1);
      setStreak((prev) => prev + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNextQuestion = async () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
      setTimeLeft(meta.secondsPerQuestion);
    } else {
      setPhase('summary');
      try {
        localStorage.setItem(
          `maalem_comp_best_${period}_${seasonKey}`,
          JSON.stringify({ score, maxPossibleScore, correctCount, elapsedSeconds })
        );
      } catch {
        // ignore
      }
      if (firebaseUser && firebaseUser.emailVerified) {
        setSavingScore(true);
        try {
          await submitCompetitionScore(firebaseUser, {
            seasonKey,
            periodType: period,
            score,
            maxScore: maxPossibleScore,
            correctCount,
            timeSeconds: elapsedSeconds,
          });
          setSavedNotice(
            language === 'ar'
              ? 'تم تثبيت نتيجتك في لوحة الشرف المعتمدة للمشتركين.'
              : 'Your score has been recorded on the subscriber leaderboard.'
          );
        } catch {
          setSavedNotice(
            language === 'ar'
              ? 'تعذر مزامنة النتيجة سحابياً الآن، وتم حفظها محلياً.'
              : 'Saved locally (cloud sync skipped).'
          );
        } finally {
          setSavingScore(false);
        }
      }
    }
  };

  const activeQuestion = questions[currentIdx];

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'} className="w-full max-w-full min-w-0 overflow-x-clip space-y-6 pb-8">
      {/* Banner Header */}
      <section className="min-w-0 max-w-full rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-7 shadow-[var(--shadow-card)] space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 min-w-0">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent-gold)]">
              <Trophy className="w-4 h-4 shrink-0" />
              <span>{language === 'ar' ? 'قسم التحدي والمسابقات الدورية والشهرية' : 'Periodic & Monthly Subscriber Competitions'}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-serif-arabic text-[var(--text-primary)] break-words">
              {meta.title}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              {meta.subtitle}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-4 py-3 text-xs space-y-1 shrink-0">
            <div className="text-[var(--text-muted)]">{language === 'ar' ? 'رمز الموسم الحالي' : 'Season Code'}</div>
            <div className="font-bold text-[var(--accent-primary)] tabular-nums">{seasonKey}</div>
            {bestRecord && (
              <div className="text-[11px] font-bold text-[var(--accent-gold)] tabular-nums">
                أفضل نتيجة لك: {formatDigits(bestRecord.score)} / {formatDigits(bestRecord.maxPossibleScore)}
              </div>
            )}
          </div>
        </div>

        {/* Period Tabs */}
        <div className="grid grid-cols-3 gap-2.5">
          {(['daily', 'weekly', 'monthly'] as CompetitionPeriod[]).map((p) => {
            const active = period === p;
            const label =
              p === 'daily'
                ? 'يومية'
                : p === 'weekly'
                ? 'أسبوعية'
                : 'شهرية كبرى';
            return (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setPeriod(p);
                  setPhase('lobby');
                }}
                className="min-h-[44px] px-3 py-2 rounded-2xl text-xs sm:text-sm font-bold border transition"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Main Quiz Arena */}
        <div className="lg:col-span-7 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 shadow-[var(--shadow-card)]">
          {phase === 'lobby' && (
            <div className="space-y-6 text-center py-4">
              <div
                className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)' }}
              >
                <Crown className="w-8 h-8" />
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">{meta.title}</h3>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{meta.subtitle}</p>
              </div>
              <div className="grid grid-cols-3 gap-3 max-w-md mx-auto text-xs">
                <div className="rounded-2xl bg-[var(--bg-surface-alt)] p-3 border border-[var(--border-subtle)]">
                  <div className="text-[var(--text-muted)]">الأسئلة</div>
                  <div className="text-base font-bold text-[var(--text-primary)] mt-1 tabular-nums">
                    {formatDigits(questions.length)}
                  </div>
                </div>
                <div className="rounded-2xl bg-[var(--bg-surface-alt)] p-3 border border-[var(--border-subtle)]">
                  <div className="text-[var(--text-muted)]">مجموع النقاط</div>
                  <div className="text-base font-bold text-[var(--accent-gold)] mt-1 tabular-nums">
                    {formatDigits(maxPossibleScore)}
                  </div>
                </div>
                <div className="rounded-2xl bg-[var(--bg-surface-alt)] p-3 border border-[var(--border-subtle)]">
                  <div className="text-[var(--text-muted)]">مهلة السؤال</div>
                  <div className="text-base font-bold text-[var(--accent-primary)] mt-1 tabular-nums">
                    {formatDigits(meta.secondsPerQuestion)} ث
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={startCompetition}
                className="min-h-[48px] px-8 py-3 rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-bold text-sm inline-flex items-center gap-2 hover:opacity-95 transition"
              >
                <Play className="w-4 h-4" />
                <span>ابدأ الجولة الآن</span>
              </button>
            </div>
          )}

          {phase === 'playing' && activeQuestion && (
            <div className="space-y-5">
              {/* Progress + Streak + Timer */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-bold text-[var(--accent-primary)]">
                  {activeQuestion.categoryLabel} · السؤال {formatDigits(currentIdx + 1)} / {formatDigits(questions.length)}
                </span>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  {streak >= 2 && (
                    <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-600 text-[11px] font-extrabold">
                      🔥 سلسلة {formatDigits(streak)}
                    </span>
                  )}
                  <span className="text-xs font-bold text-[var(--accent-gold)] tabular-nums">
                    النقاط: {formatDigits(score)}
                  </span>
                  <span
                    className={`min-h-[32px] px-3 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1 tabular-nums ${
                      timeLeft <= 6 ? 'bg-red-500/15 text-red-600' : 'bg-[var(--bg-surface-alt)] text-[var(--text-primary)]'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    {formatDigits(timeLeft)} ث
                  </span>
                </div>
              </div>

              {/* Question Text */}
              <div className="rounded-2xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] p-5">
                <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] leading-relaxed font-serif-arabic">
                  {activeQuestion.question}
                </h3>
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {activeQuestion.options.map((opt, idx) => {
                  const answered = selectedOption !== null;
                  const isCorrect = idx === activeQuestion.correctIndex;
                  const isPicked = idx === selectedOption;
                  let styleBg = 'var(--bg-surface)';
                  let styleBorder = 'var(--border-subtle)';
                  let styleColor = 'var(--text-primary)';
                  if (answered) {
                    if (isCorrect) {
                      styleBg = 'rgba(16, 185, 129, 0.14)';
                      styleBorder = '#10b981';
                    } else if (isPicked) {
                      styleBg = 'rgba(239, 68, 68, 0.14)';
                      styleBorder = '#ef4444';
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => handleChooseOption(idx)}
                      className="w-full text-start min-h-[48px] px-4 py-3 rounded-2xl border text-sm font-semibold flex items-center justify-between gap-3 transition"
                      style={{
                        backgroundColor: styleBg,
                        borderColor: styleBorder,
                        color: styleColor,
                      }}
                    >
                      <span>{opt}</span>
                      {answered && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                      {answered && isPicked && !isCorrect && <XCircle className="w-5 h-5 text-red-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Explanation + Next */}
              {selectedOption !== null && (
                <div className="space-y-4 pt-2">
                  <div className="rounded-2xl bg-[var(--gold-soft)] border border-[var(--accent-gold)]/30 p-4 text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                    <span className="font-bold text-[var(--accent-gold)]">الفائدة العلمية: </span>
                    {activeQuestion.explanation}
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => void handleNextQuestion()}
                      className="min-h-[44px] px-6 py-2.5 rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-bold text-sm"
                    >
                      {currentIdx + 1 < questions.length ? 'السؤال التالي' : 'عرض النتيجة النهائية'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {phase === 'summary' && (
            <div className="space-y-5 text-center py-4">
              <div
                className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
              >
                <Award className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-[var(--text-primary)]">أتممت المسابقة بنجاح</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  النتيجة: <span className="font-bold text-[var(--accent-gold)]">{formatDigits(score)}</span> من{' '}
                  {formatDigits(maxPossibleScore)} نقطة · ({formatDigits(correctCount)} إجابة صحيحة من{' '}
                  {formatDigits(questions.length)})
                </p>
              </div>
              {savingScore && (
                <div className="text-xs text-[var(--accent-primary)]">جاري توثيق النتيجة في سجل المتصدرين...</div>
              )}
              {savedNotice && (
                <div className="rounded-2xl bg-[var(--accent-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-primary)]">
                  {savedNotice}
                </div>
              )}
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={startCompetition}
                  className="min-h-[44px] px-6 py-2.5 rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-sm font-bold inline-flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>إعادة المحاولة</span>
                </button>
                {!firebaseUser && onRequestSignIn && (
                  <button
                    type="button"
                    onClick={onRequestSignIn}
                    className="min-h-[44px] px-5 py-2.5 rounded-2xl border border-[var(--accent-primary)] bg-[var(--bg-surface-alt)] text-[var(--accent-primary)] text-sm font-bold"
                  >
                    تسجيل الدخول لتثبيت الترتيب الشهري
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Subscriber Leaderboard Sidebar */}
        <aside className="lg:col-span-5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-[var(--accent-gold)]" />
              <h3 className="text-base font-bold text-[var(--text-primary)]">لوحة شرف المتسابقين</h3>
            </div>
            <span className="text-xs font-semibold text-[var(--text-muted)]">{meta.badge}</span>
          </div>

          {!firebaseUser ? (
            <div className="rounded-2xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] p-5 text-center space-y-3">
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                سجل دخولك بحسابك لعرض ترتيب المتسابقين الشهري والدوري وحفظ نقاطك في المسابقات.
              </p>
              {onRequestSignIn && (
                <button
                  type="button"
                  onClick={onRequestSignIn}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold"
                >
                  دخول المشتركين
                </button>
              )}
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="rounded-2xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] p-5 text-center text-xs text-[var(--text-muted)]">
              كن أول المسجلين في هذا الموسم عبر إتمام الجولة!
            </div>
          ) : (
            <div className="space-y-2 max-h-[440px] overflow-y-auto pe-1">
              {leaderboard.map((row, idx) => {
                const isSelf = row.userId === firebaseUser.uid;
                return (
                  <div
                    key={row.id}
                    className={`rounded-2xl p-3.5 border flex items-center justify-between gap-3 ${
                      isSelf
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-surface-alt)] border-[var(--border-subtle)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center text-xs font-bold text-[var(--accent-gold)] shrink-0">
                        {formatDigits(idx + 1)}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[var(--text-primary)] truncate">
                          {row.displayName}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {formatDigits(row.correctCount)} إجابة صحيحة · {formatDigits(row.timeSeconds)} ث
                        </div>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-[var(--accent-primary)] tabular-nums shrink-0">
                      {formatDigits(row.score)} ن
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
