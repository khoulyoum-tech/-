import React, { useEffect, useState } from 'react';
import { Bomb, CircleDot, Flag, RotateCcw, Sparkles, Trophy, Type, Users } from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { playTasbeehTap } from '../utils/sound';
import {
  playBoardStep as playRealBoardStep,
  playCardFlip as playRealCardFlip,
  playDiceRoll as playRealDiceRoll,
  playGoldBarLock as playRealGoldBar,
  playStudioApplause as playRealApplause,
} from '../utils/gameAudioEngine';

// ============================================================================
// 1. CONNECT FOUR (الأربعة على صف - 7x6 vs AI or Local 2P)
// ============================================================================
const C4_ROWS = 6;
const C4_COLS = 7;

function checkC4Winner(board: (0 | 1 | 2)[][]): 0 | 1 | 2 | 'draw' {
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let r = 0; r < C4_ROWS; r++) {
    for (let c = 0; c < C4_COLS; c++) {
      const p = board[r][c];
      if (!p) continue;
      for (const [dr, dc] of dirs) {
        let count = 1;
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k;
          const nc = c + dc * k;
          if (nr >= 0 && nr < C4_ROWS && nc >= 0 && nc < C4_COLS && board[nr][nc] === p) {
            count++;
          } else {
            break;
          }
        }
        if (count === 4) return p;
      }
    }
  }
  if (board[0].every((cell) => cell !== 0)) return 'draw';
  return 0;
}

function dropRowInCol(board: (0 | 1 | 2)[][], col: number): number {
  for (let r = C4_ROWS - 1; r >= 0; r--) {
    if (board[r][col] === 0) return r;
  }
  return -1;
}

export const ConnectFourGame: React.FC<{ language: Language }> = ({ language }) => {
  const isFr = language === 'fr';
  const [board, setBoard] = useState<(0 | 1 | 2)[][]>(() =>
    Array.from({ length: C4_ROWS }, () => Array<0 | 1 | 2>(C4_COLS).fill(0))
  );
  const [turn, setTurn] = useState<1 | 2>(1);
  const [mode, setMode] = useState<'ai' | 'local'>('ai');
  const [winner, setWinner] = useState<0 | 1 | 2 | 'draw'>(0);

  const reset = (nextMode = mode) => {
    setMode(nextMode);
    setBoard(Array.from({ length: C4_ROWS }, () => Array<0 | 1 | 2>(C4_COLS).fill(0)));
    setTurn(1);
    setWinner(0);
  };

  const applyDrop = (col: number, player: 1 | 2, curBoard: (0 | 1 | 2)[][]) => {
    const r = dropRowInCol(curBoard, col);
    if (r === -1) return null;
    const next = curBoard.map((row) => [...row]);
    next[r][col] = player;
    return next;
  };

  const pickBestAiCol = (curBoard: (0 | 1 | 2)[][]): number => {
    const validCols = Array.from({ length: C4_COLS }, (_, c) => c).filter(
      (c) => dropRowInCol(curBoard, c) !== -1
    );
    if (validCols.length === 0) return -1;
    // Winning move check
    for (const c of validCols) {
      const sim = applyDrop(c, 2, curBoard);
      if (sim && checkC4Winner(sim) === 2) return c;
    }
    // Block opponent immediate win
    for (const c of validCols) {
      const sim = applyDrop(c, 1, curBoard);
      if (sim && checkC4Winner(sim) === 1) return c;
    }
    // Prefer center columns
    const order = [3, 2, 4, 1, 5, 0, 6];
    return order.find((c) => validCols.includes(c)) ?? validCols[0];
  };

  useEffect(() => {
    if (mode !== 'ai' || turn !== 2 || winner !== 0) return;
    const timer = window.setTimeout(() => {
      const col = pickBestAiCol(board);
      if (col === -1) return;
      const next = applyDrop(col, 2, board);
      if (!next) return;
      playTasbeehTap(true);
      setBoard(next);
      const w = checkC4Winner(next);
      if (w !== 0) setWinner(w);
      else setTurn(1);
    }, 420);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, turn, winner, board]);

  const handleColClick = (col: number) => {
    if (winner !== 0) return;
    if (mode === 'ai' && turn === 2) return;
    const next = applyDrop(col, turn, board);
    if (!next) return;
    playTasbeehTap(true);
    setBoard(next);
    const w = checkC4Winner(next);
    if (w !== 0) setWinner(w);
    else setTurn(turn === 1 ? 2 : 1);
  };

  return (
    <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 shadow-[var(--shadow-card)] max-w-2xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center shadow">
            <CircleDot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
              {isFr ? 'Puissance 4 Stratégique' : 'لعبة الأربعة على صف (Connect 4)'}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              {winner === 'draw'
                ? 'تعادل مشوّق بين اللاعبين!'
                : winner === 1
                  ? 'فاز اللاعب الأحمر!'
                  : winner === 2
                    ? mode === 'ai'
                      ? 'فاز الحاسوب الذهبي!'
                      : 'فاز اللاعب الأصفر!'
                    : turn === 1
                      ? 'دورك الآن (القرص الأحمر)'
                      : mode === 'ai'
                        ? 'دور الحاسوب (الأصفر)...'
                        : 'دور اللاعب الثاني (الأصفر)'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['ai', 'local'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => reset(m)}
              className="min-h-[36px] px-3 rounded-xl text-xs font-bold border cursor-pointer"
              style={{
                backgroundColor: mode === m ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: mode === m ? 'var(--accent-contrast)' : 'var(--text-primary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {m === 'ai' ? 'ضد الذكاء' : 'لاعبان'}
            </button>
          ))}
          <button
            type="button"
            onClick={() => reset(mode)}
            className="min-h-[36px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة</span>
          </button>
        </div>
      </div>

      <div
        dir="ltr"
        className="max-w-[440px] mx-auto rounded-3xl p-3 bg-gradient-to-b from-blue-600 to-blue-800 border-4 border-blue-900 shadow-2xl"
      >
        <div className="grid grid-cols-7 gap-2">
          {board.map((row, r) =>
            row.map((cell, c) => (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleColClick(c)}
                className="aspect-square rounded-full border-2 border-blue-950/60 shadow-inner transition-transform active:scale-90 cursor-pointer"
                style={{
                  background:
                    cell === 1
                      ? 'radial-gradient(circle at 30% 30%, #fca5a5, #dc2626 70%, #7f1d1d)'
                      : cell === 2
                        ? 'radial-gradient(circle at 30% 30%, #fef08a, #eab308 70%, #854d0e)'
                        : '#0f172a',
                }}
              />
            ))
          )}
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// 2. ARABIC MANCALA (لعبة المنقلة التراثية)
// ============================================================================
// Pits 0..5 belong to Player 1 (bottom, left-to-right), Pit 6 = Player 1 Store
// Pits 7..12 belong to Player 2 / AI (top, right-to-left visually), Pit 13 = Player 2 Store
function createInitialMancalaPits(): number[] {
  return [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0];
}

export const ArabicMancalaGame: React.FC<{ language: Language }> = ({ language }) => {
  const isFr = language === 'fr';
  const [pits, setPits] = useState<number[]>(createInitialMancalaPits);
  const [turn, setTurn] = useState<1 | 2>(1);
  const [mode, setMode] = useState<'ai' | 'local'>('ai');
  const [notice, setNotice] = useState<string>('انقر على إحدى حُفرك الست لتوزيع الحصى!');
  const [gameOver, setGameOver] = useState(false);

  const reset = (nextMode = mode) => {
    setMode(nextMode);
    setPits(createInitialMancalaPits());
    setTurn(1);
    setGameOver(false);
    setNotice('جولة جديدة — ابدأ باختيار حفرة من صفك السفلي!');
  };

  const executeMove = (idx: number, currentTurn: 1 | 2, currentPits: number[]) => {
    const next = [...currentPits];
    let stones = next[idx];
    if (stones <= 0) return;
    next[idx] = 0;
    let pos = idx;
    const oppStore = currentTurn === 1 ? 13 : 6;
    const myStore = currentTurn === 1 ? 6 : 13;

    while (stones > 0) {
      pos = (pos + 1) % 14;
      if (pos === oppStore) continue;
      next[pos] += 1;
      stones -= 1;
    }

    // Capture opposite stones if landed in empty own pit
    const isMyPit = currentTurn === 1 ? pos >= 0 && pos <= 5 : pos >= 7 && pos <= 12;
    if (isMyPit && next[pos] === 1) {
      const opposite = 12 - pos;
      if (next[opposite] > 0) {
        next[myStore] += next[opposite] + 1;
        next[opposite] = 0;
        next[pos] = 0;
      }
    }

    // Check endgame (one side completely empty)
    const p1Sum = next.slice(0, 6).reduce((a, b) => a + b, 0);
    const p2Sum = next.slice(7, 13).reduce((a, b) => a + b, 0);
    if (p1Sum === 0 || p2Sum === 0) {
      next[6] += p1Sum;
      next[13] += p2Sum;
      for (let i = 0; i < 6; i++) next[i] = 0;
      for (let i = 7; i < 13; i++) next[i] = 0;
      setPits(next);
      setGameOver(true);
      setNotice(
        next[6] > next[13]
          ? `فاز اللاعب الأول (${formatDigits(next[6])} مقابل ${formatDigits(next[13])})!`
          : next[13] > next[6]
            ? `فاز ${mode === 'ai' ? 'الحاسوب' : 'اللاعب الثاني'} (${formatDigits(next[13])} مقابل ${formatDigits(next[6])})!`
            : 'انتهت المنقلة بالتعادل!'
      );
      return;
    }

    setPits(next);
    if (pos === myStore) {
      setNotice('حصلت على دور إضافي لوصول آخر حصاة إلى مخزنك!');
      setTurn(currentTurn);
    } else {
      const nextTurn = currentTurn === 1 ? 2 : 1;
      setTurn(nextTurn);
      setNotice(nextTurn === 1 ? 'دور اللاعب الأول الآن' : mode === 'ai' ? 'دور الحاسوب...' : 'دور اللاعب الثاني');
    }
  };

  useEffect(() => {
    if (mode !== 'ai' || turn !== 2 || gameOver) return;
    const valid = [7, 8, 9, 10, 11, 12].filter((i) => pits[i] > 0);
    if (valid.length === 0) return;
    const timer = window.setTimeout(() => {
      // Prefer exact store-ending move
      const bonus = valid.find((i) => (i + pits[i]) % 14 === 13);
      const chosen = bonus ?? valid[valid.length - 1];
      playTasbeehTap(true);
      executeMove(chosen, 2, pits);
    }, 520);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, turn, gameOver, pits]);

  const handlePitClick = (idx: number) => {
    if (gameOver) return;
    if (turn === 1 && (idx < 0 || idx > 5)) return;
    if (turn === 2 && (mode === 'ai' || idx < 7 || idx > 12)) return;
    if (pits[idx] <= 0) return;
    playTasbeehTap(true);
    executeMove(idx, turn, pits);
  };

  return (
    <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 shadow-[var(--shadow-card)] max-w-2xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-700 to-yellow-600 text-white flex items-center justify-center shadow">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
              {isFr ? 'Mancala Traditionnel (Al-Manqala)' : 'لعبة المنقلة التراثية'}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">{notice}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {(['ai', 'local'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => reset(m)}
              className="min-h-[36px] px-3 rounded-xl text-xs font-bold border cursor-pointer"
              style={{
                backgroundColor: mode === m ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: mode === m ? 'var(--accent-contrast)' : 'var(--text-primary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {m === 'ai' ? 'ضد الذكاء' : 'لاعبان'}
            </button>
          ))}
          <button
            type="button"
            onClick={() => reset(mode)}
            className="min-h-[36px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة</span>
          </button>
        </div>
      </div>

      {/* Wooden Mancala Board */}
      <div
        dir="ltr"
        className="rounded-3xl p-4 border-4 border-amber-950/70 shadow-2xl"
        style={{ background: 'linear-gradient(135deg, #6f3f1d 0%, #4b2810 100%)' }}
      >
        <div className="grid grid-cols-8 gap-2.5 items-stretch">
          {/* Player 2 / AI Store (Pit 13) */}
          <div className="row-span-2 rounded-2xl bg-amber-950/80 border border-amber-500/40 flex flex-col items-center justify-center p-2 text-amber-200">
            <span className="text-[10px] font-bold opacity-80">{mode === 'ai' ? 'AI' : 'P2'}</span>
            <span className="text-2xl font-extrabold tabular-nums">{formatDigits(pits[13])}</span>
          </div>

          {/* Top Row: Pits 12..7 */}
          {[12, 11, 10, 9, 8, 7].map((idx) => (
            <button
              key={idx}
              type="button"
              disabled={turn !== 2 || mode === 'ai' || pits[idx] === 0 || gameOver}
              onClick={() => handlePitClick(idx)}
              className="aspect-square rounded-full bg-amber-950/85 border-2 border-amber-600/50 flex flex-col items-center justify-center text-amber-100 font-extrabold shadow-inner disabled:opacity-75 cursor-pointer hover:border-amber-300"
            >
              <span className="text-lg tabular-nums">{formatDigits(pits[idx])}</span>
            </button>
          ))}

          {/* Player 1 Store (Pit 6) */}
          <div className="row-span-2 rounded-2xl bg-amber-950/80 border border-emerald-400/50 flex flex-col items-center justify-center p-2 text-emerald-200">
            <span className="text-[10px] font-bold opacity-80">أنت</span>
            <span className="text-2xl font-extrabold tabular-nums">{formatDigits(pits[6])}</span>
          </div>

          {/* Bottom Row: Pits 0..5 */}
          {[0, 1, 2, 3, 4, 5].map((idx) => (
            <button
              key={idx}
              type="button"
              disabled={turn !== 1 || pits[idx] === 0 || gameOver}
              onClick={() => handlePitClick(idx)}
              className="aspect-square rounded-full bg-amber-950/90 border-2 border-emerald-400/70 flex flex-col items-center justify-center text-white font-extrabold shadow-inner disabled:opacity-60 cursor-pointer hover:scale-105 transition"
            >
              <span className="text-lg tabular-nums">{formatDigits(pits[idx])}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// 3. ARABIC WORDLE (كلمة اليوم — 5 حروف)
// ============================================================================
const ARABIC_WORDLE_LIST = [
  'القران',
  'السلام',
  'الرحمة',
  'الايمان',
  'الصلاة',
  'الهدىن',
  'التقوى',
  'الحكمة',
].map((w) => w.replace(/^ال/, '').slice(0, 5));

const WORDLE_TARGETS = ['قرآنك', 'سلاما', 'ايمان', 'صلاةو', 'حكمةق', 'مساجد', 'مؤذنن', 'زيتون', 'رمضان', 'القدس', 'تراوي', 'تفسير', 'تسبيح', 'استغف', 'محراب', 'مصحفك'].map((w) =>
  w.slice(0, 5)
);
const CLEAN_5_LETTER_WORDS = [
  'مساجد',
  'رمضان',
  'القدس',
  'تفسير',
  'تسبيح',
  'محراب',
  'زيتون',
  'شريعة',
  'فضيلة',
  'عقيدة',
  'اخلاق',
  'عبادة',
  'تلاوة',
  'صدقات',
  'بشائر',
  'منائر',
];
const AR_KEY_ROWS = [
  ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج', 'د'],
  ['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك', 'ط'],
  ['ئ', 'ء', 'ؤ', 'ر', 'ى', 'ة', 'و', 'ز', 'ظ', 'ذ'],
];

export const ArabicWordleGame: React.FC<{ language: Language }> = ({ language }) => {
  const isFr = language === 'fr';
  const [wordIdx, setWordIdx] = useState(() => Math.floor(Math.random() * CLEAN_5_LETTER_WORDS.length));
  const target = CLEAN_5_LETTER_WORDS[wordIdx % CLEAN_5_LETTER_WORDS.length];
  const [guesses, setGuesses] = useState<string[]>([]);
  const [currentGuess, setCurrentGuess] = useState('');
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [toast, setToast] = useState<string | null>(null);

  const resetGame = () => {
    setWordIdx((i) => (i + 1 + Math.floor(Math.random() * 5)) % CLEAN_5_LETTER_WORDS.length);
    setGuesses([]);
    setCurrentGuess('');
    setStatus('playing');
    setToast(null);
  };

  const handleKeyPress = (ch: string) => {
    if (status !== 'playing') return;
    if (currentGuess.length < 5) {
      playTasbeehTap();
      setCurrentGuess((prev) => prev + ch);
    }
  };

  const handleBackspace = () => {
    if (status !== 'playing') return;
    setCurrentGuess((prev) => prev.slice(0, -1));
  };

  const handleSubmit = () => {
    if (status !== 'playing') return;
    if (currentGuess.length !== 5) {
      setToast('أكمل ٥ حروف أولاً!');
      window.setTimeout(() => setToast(null), 1600);
      return;
    }
    const nextGuesses = [...guesses, currentGuess];
    setGuesses(nextGuesses);
    setCurrentGuess('');
    if (currentGuess === target) {
      playTasbeehTap(true);
      setStatus('won');
    } else if (nextGuesses.length >= 6) {
      setStatus('lost');
    } else {
      playTasbeehTap();
    }
  };

  const letterStatusMap: Record<string, 'exact' | 'present' | 'absent'> = {};
  guesses.forEach((g) => {
    g.split('').forEach((ch, idx) => {
      if (target[idx] === ch) letterStatusMap[ch] = 'exact';
      else if (target.includes(ch) && letterStatusMap[ch] !== 'exact') letterStatusMap[ch] = 'present';
      else if (!letterStatusMap[ch]) letterStatusMap[ch] = 'absent';
    });
  });

  return (
    <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 shadow-[var(--shadow-card)] max-w-2xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center shadow">
            <Type className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
              {isFr ? 'Mot du Jour Arabe (Wordle)' : 'لعبة كلمة اليوم (٥ حروف)'}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              خمّن الكلمة العربية الخماسية خلال ٦ محاولات
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetGame}
          className="min-h-[36px] px-3.5 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>كلمة جديدة</span>
        </button>
      </div>

      {toast && (
        <div className="text-center text-xs font-bold text-amber-500">{toast}</div>
      )}

      {/* 6 Rows x 5 Cells */}
      <div dir="rtl" className="max-w-[290px] mx-auto grid grid-rows-6 gap-1.5">
        {Array.from({ length: 6 }, (_, rowIdx) => {
          const word =
            rowIdx < guesses.length
              ? guesses[rowIdx]
              : rowIdx === guesses.length
                ? currentGuess
                : '';
          const evaluated = rowIdx < guesses.length;
          return (
            <div key={rowIdx} className="grid grid-cols-5 gap-1.5">
              {Array.from({ length: 5 }, (_, colIdx) => {
                const ch = word[colIdx] || '';
                let bg = 'var(--bg-surface-alt)';
                let border = 'var(--border-subtle)';
                let color = 'var(--text-primary)';
                if (evaluated) {
                  if (target[colIdx] === ch) {
                    bg = '#10b981';
                    border = '#059669';
                    color = '#ffffff';
                  } else if (target.includes(ch)) {
                    bg = '#f59e0b';
                    border = '#d97706';
                    color = '#ffffff';
                  } else {
                    bg = '#475569';
                    border = '#334155';
                    color = '#ffffff';
                  }
                }
                return (
                  <div
                    key={colIdx}
                    className="aspect-square rounded-xl border-2 flex items-center justify-center font-arabic-serif font-extrabold text-xl"
                    style={{ backgroundColor: bg, borderColor: border, color }}
                  >
                    {ch}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {status !== 'playing' && (
        <div
          className={`rounded-2xl p-3 text-center text-sm font-extrabold ${
            status === 'won' ? 'bg-emerald-500/20 text-emerald-600' : 'bg-rose-500/20 text-rose-500'
          }`}
        >
          {status === 'won'
            ? `أحسنت! الكلمة الصحيحة هي «${target}»!`
            : `انتهت المحاولات — الكلمة هي: «${target}»`}
        </div>
      )}

      {/* Full Arabic Virtual Keyboard */}
      <div dir="rtl" className="space-y-1.5 max-w-lg mx-auto">
        {AR_KEY_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="flex flex-wrap justify-center gap-1">
            {row.map((key) => {
              const st = letterStatusMap[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleKeyPress(key)}
                  className="min-w-[28px] sm:min-w-[34px] h-10 px-1.5 rounded-lg font-bold text-sm border border-[var(--border-subtle)] cursor-pointer active:scale-95"
                  style={{
                    backgroundColor:
                      st === 'exact'
                        ? '#10b981'
                        : st === 'present'
                          ? '#f59e0b'
                          : st === 'absent'
                            ? '#475569'
                            : 'var(--bg-surface-alt)',
                    color: st ? '#ffffff' : 'var(--text-primary)',
                  }}
                >
                  {key}
                </button>
              );
            })}
          </div>
        ))}
        <div className="flex justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleSubmit}
            className="min-h-[40px] px-6 rounded-xl bg-emerald-600 text-white font-extrabold text-xs cursor-pointer"
          >
            تأكيد الكلمة ↵
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            className="min-h-[40px] px-4 rounded-xl bg-rose-500/15 text-rose-600 font-bold text-xs cursor-pointer"
          >
            مسح حرف ⌫
          </button>
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// 4. MINESWEEPER LOGIC (كاسحة الألغام المنطقية 9x9)
// ============================================================================
interface MineCell {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adj: number;
}

const MS_SIZE = 9;
const MS_MINES = 10;

function createMineBoard(): MineCell[][] {
  const grid: MineCell[][] = Array.from({ length: MS_SIZE }, () =>
    Array.from({ length: MS_SIZE }, () => ({ mine: false, revealed: false, flagged: false, adj: 0 }))
  );
  let placed = 0;
  while (placed < MS_MINES) {
    const r = Math.floor(Math.random() * MS_SIZE);
    const c = Math.floor(Math.random() * MS_SIZE);
    if (!grid[r][c].mine) {
      grid[r][c].mine = true;
      placed++;
    }
  }
  for (let r = 0; r < MS_SIZE; r++) {
    for (let c = 0; c < MS_SIZE; c++) {
      if (grid[r][c].mine) continue;
      let adj = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < MS_SIZE && nc >= 0 && nc < MS_SIZE && grid[nr][nc].mine) adj++;
        }
      }
      grid[r][c].adj = adj;
    }
  }
  return grid;
}

export const MinesweeperLogicGame: React.FC<{ language: Language }> = ({ language }) => {
  const isFr = language === 'fr';
  const [board, setBoard] = useState<MineCell[][]>(createMineBoard);
  const [flagMode, setFlagMode] = useState(false);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const reset = () => {
    setBoard(createMineBoard());
    setStatus('playing');
  };

  const revealCell = (r: number, c: number) => {
    if (status !== 'playing') return;
    const next = board.map((row) => row.map((cell) => ({ ...cell })));
    const target = next[r][c];
    if (flagMode) {
      if (!target.revealed) target.flagged = !target.flagged;
      setBoard(next);
      return;
    }
    if (target.flagged || target.revealed) return;

    if (target.mine) {
      for (let i = 0; i < MS_SIZE; i++) {
        for (let j = 0; j < MS_SIZE; j++) {
          if (next[i][j].mine) next[i][j].revealed = true;
        }
      }
      playTasbeehTap(false);
      setBoard(next);
      setStatus('lost');
      return;
    }

    const queue: Array<[number, number]> = [[r, c]];
    while (queue.length > 0) {
      const [cr, cc] = queue.shift()!;
      if (next[cr][cc].revealed) continue;
      next[cr][cc].revealed = true;
      if (next[cr][cc].adj === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr >= 0 && nr < MS_SIZE && nc >= 0 && nc < MS_SIZE && !next[nr][nc].revealed && !next[nr][nc].mine) {
              queue.push([nr, nc]);
            }
          }
        }
      }
    }

    playTasbeehTap(true);
    const unrevealedSafe = next.flat().filter((cell) => !cell.mine && !cell.revealed).length;
    setBoard(next);
    if (unrevealedSafe === 0) {
      setStatus('won');
    }
  };

  const flagsCount = board.flat().filter((c) => c.flagged).length;

  return (
    <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 shadow-[var(--shadow-card)] max-w-xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-slate-700 to-rose-600 text-white flex items-center justify-center shadow">
            <Bomb className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
              {isFr ? 'Démineur Logique 9×9' : 'كاسحة الألغام المنطقية ٩×٩'}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              الألغام: {formatDigits(MS_MINES)} · الأعلام الموضوعة: {formatDigits(flagsCount)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFlagMode((f) => !f)}
            className="min-h-[36px] px-3 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: flagMode ? '#f59e0b' : 'var(--bg-surface-alt)',
              color: flagMode ? '#0f172a' : 'var(--text-primary)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <Flag className="w-3.5 h-3.5" />
            <span>{flagMode ? 'وضع العلم' : 'وضع الكشف'}</span>
          </button>
          <button
            type="button"
            onClick={reset}
            className="min-h-[36px] px-3 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة</span>
          </button>
        </div>
      </div>

      <div dir="ltr" className="grid grid-cols-9 gap-1 max-w-[360px] mx-auto p-2 rounded-2xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)]">
        {board.map((row, r) =>
          row.map((cell, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              onClick={() => revealCell(r, c)}
              onContextMenu={(e) => {
                e.preventDefault();
                if (!cell.revealed && status === 'playing') {
                  const next = board.map((rw) => rw.map((cl) => ({ ...cl })));
                  next[r][c].flagged = !next[r][c].flagged;
                  setBoard(next);
                }
              }}
              className="aspect-square rounded-lg font-extrabold text-sm flex items-center justify-center border border-[var(--border-subtle)] cursor-pointer transition active:scale-95"
              style={{
                backgroundColor: cell.revealed
                  ? cell.mine
                    ? '#dc2626'
                    : 'var(--bg-surface)'
                  : cell.flagged
                    ? '#fef08a'
                    : 'var(--accent-soft)',
                color: cell.revealed && cell.mine ? '#ffffff' : 'var(--text-primary)',
              }}
            >
              {cell.revealed
                ? cell.mine
                  ? '💣'
                  : cell.adj > 0
                    ? formatDigits(cell.adj)
                    : ''
                : cell.flagged
                  ? '🚩'
                  : ''}
            </button>
          ))
        )}
      </div>

      {status !== 'playing' && (
        <div
          className={`rounded-2xl p-3 text-center text-sm font-extrabold flex items-center justify-center gap-2 ${
            status === 'won' ? 'bg-emerald-500/20 text-emerald-600' : 'bg-rose-500/20 text-rose-500'
          }`}
        >
          {status === 'won' ? <Trophy className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
          <span>
            {status === 'won'
              ? 'ممتاز! أزلت جميع الألغام بذكاء!'
              : 'انفجر لغم — اضغط إعادة للمحاولة من جديد!'}
          </span>
        </div>
      )}
    </section>
  );
};

// ============================================================================
// 5. CULTURAL SNAKES & LADDERS 3D (السلم والثعبان الثقافي ثلاثي الأبعاد)
// ============================================================================

const SL_LADDERS: Record<number, number> = { 4: 14, 9: 21, 17: 28, 22: 33 };
const SL_SNAKES: Record<number, number> = { 16: 6, 25: 12, 31: 19, 34: 24 };

export const SnakesAndLadders3DGame: React.FC<{ language: Language }> = ({ language }) => {
  const isFr = language === 'fr';
  const [mode, setMode] = useState<'ai' | 'local'>('ai');
  const [pos1, setPos1] = useState(1);
  const [pos2, setPos2] = useState(1);
  const [turn, setTurn] = useState<1 | 2>(1);
  const [lastRoll, setLastRoll] = useState(6);
  const [statusLog, setStatusLog] = useState('ارمِ النرد ثلاثي الأبعاد للانطلاق نحو الخانة ٣٦!');
  const [winner, setWinner] = useState<0 | 1 | 2>(0);

  const reset = (nextMode = mode) => {
    setMode(nextMode);
    setPos1(1);
    setPos2(1);
    setTurn(1);
    setLastRoll(6);
    setWinner(0);
    setStatusLog('بداية جديدة — الأول إلى الخانة ٣٦ يفوز بالذهب!');
  };

  const applyRollForPlayer = (player: 1 | 2, roll: number) => {
    const cur = player === 1 ? pos1 : pos2;
    let next = Math.min(36, cur + roll);
    let eventTxt = `تقدّم ${player === 1 ? 'اللاعب ١' : mode === 'ai' ? 'الحاسوب' : 'اللاعب ٢'} إلى ${formatDigits(next)}`;

    if (SL_LADDERS[next]) {
      next = SL_LADDERS[next];
      eventTxt = `🪜 سلّم ثقافي! صعد سريعاً إلى الخانة ${formatDigits(next)}!`;
      playRealGoldBar();
    } else if (SL_SNAKES[next]) {
      next = SL_SNAKES[next];
      eventTxt = `🐍 ثعبان التراجع! نزل إلى الخانة ${formatDigits(next)}`;
    } else {
      playRealBoardStep();
    }

    if (player === 1) setPos1(next);
    else setPos2(next);

    if (next >= 36) {
      setWinner(player);
      setStatusLog(`🏆 فاز ${player === 1 ? 'اللاعب الأول' : mode === 'ai' ? 'الحاسوب' : 'اللاعب الثاني'}!`)
      playRealApplause();
      return;
    }

    setStatusLog(eventTxt);
    setTurn(player === 1 ? 2 : 1);
  };

  const handleRoll = () => {
    if (winner !== 0) return;
    if (mode === 'ai' && turn === 2) return;
    playRealDiceRoll();
    const roll = 1 + Math.floor(Math.random() * 6);
    setLastRoll(roll);
    applyRollForPlayer(turn, roll);
  };

  useEffect(() => {
    if (mode !== 'ai' || turn !== 2 || winner !== 0) return;
    const t = window.setTimeout(() => {
      playRealDiceRoll();
      const roll = 1 + Math.floor(Math.random() * 6);
      setLastRoll(roll);
      applyRollForPlayer(2, roll);
    }, 650);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, turn, winner, pos1, pos2]);

  // Build 6x6 serpentine numbers (row 5 bottom=1..6, top row=31..36)
  const cells: number[] = [];
  for (let row = 5; row >= 0; row--) {
    const base = row * 6;
    const rowArr = Array.from({ length: 6 }, (_, c) => base + c + 1);
    if (row % 2 === 1) rowArr.reverse();
    cells.push(...rowArr);
  }

  return (
    <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 shadow-[var(--shadow-card)] max-w-2xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
            {isFr ? 'Serpents & Échelles 3D' : 'لعبة السلم والثعبان الثقافي 3D'}
          </h3>
          <p className="text-xs font-bold text-[var(--accent-primary)]">{statusLog}</p>
        </div>

        <div className="flex items-center gap-1.5">
          {(['ai', 'local'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => reset(m)}
              className="min-h-[36px] px-3 rounded-xl text-xs font-bold border cursor-pointer"
              style={{
                backgroundColor: mode === m ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: mode === m ? 'var(--accent-contrast)' : 'var(--text-primary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {m === 'ai' ? 'ضد الذكاء' : 'لاعبان'}
            </button>
          ))}
          <button
            type="button"
            onClick={() => reset(mode)}
            className="min-h-[36px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة</span>
          </button>
        </div>
      </div>

      {/* 3D Serpentine Board */}
      <div
        dir="ltr"
        className="grid grid-cols-6 gap-1.5 p-3 rounded-2xl border-4 border-amber-800/70 shadow-2xl"
        style={{ background: 'linear-gradient(145deg, #422006 0%, #1c1917 100%)' }}
      >
        {cells.map((num) => {
          const ladderTo = SL_LADDERS[num];
          const snakeTo = SL_SNAKES[num];
          const hasP1 = pos1 === num;
          const hasP2 = pos2 === num;
          return (
            <div
              key={num}
              className="aspect-square rounded-xl p-1 flex flex-col justify-between border border-amber-500/30 relative shadow-inner"
              style={{
                background:
                  num === 36
                    ? 'linear-gradient(135deg, #fbbf24, #d97706)'
                    : ladderTo
                      ? 'linear-gradient(135deg, #065f46, #047857)'
                      : snakeTo
                        ? 'linear-gradient(135deg, #7f1d1d, #991b1b)'
                        : num % 2 === 0
                          ? '#1e293b'
                          : '#0f172a',
              }}
            >
              <span className="text-[10px] font-black text-amber-200 tabular-nums">
                {formatDigits(num)}
              </span>
              {ladderTo && (
                <span className="text-[9px] font-bold text-emerald-200">🪜↑{formatDigits(ladderTo)}</span>
              )}
              {snakeTo && (
                <span className="text-[9px] font-bold text-rose-200">🐍↓{formatDigits(snakeTo)}</span>
              )}
              <div className="flex items-center gap-1 justify-end">
                {hasP1 && (
                  <span
                    className="w-4 h-4 rounded-full border-2 border-white shadow"
                    style={{ background: 'radial-gradient(circle, #38bdf8, #0284c7)' }}
                    title="أنت"
                  />
                )}
                {hasP2 && (
                  <span
                    className="w-4 h-4 rounded-full border-2 border-white shadow"
                    style={{ background: 'radial-gradient(circle, #fde047, #ca8a04)' }}
                    title="الخصم"
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Dice & Player Status Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--bg-surface-alt)] p-3.5 rounded-2xl border border-[var(--border-subtle)]">
        <div className="flex items-center gap-4 text-xs font-bold">
          <span className="text-sky-600">اللاعب ١: خانة {formatDigits(pos1)}</span>
          <span className="text-amber-600">{mode === 'ai' ? 'الحاسوب' : 'اللاعب ٢'}: خانة {formatDigits(pos2)}</span>
        </div>

        <button
          type="button"
          disabled={winner !== 0 || (mode === 'ai' && turn === 2)}
          onClick={handleRoll}
          className="min-h-[46px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-sm shadow-lg cursor-pointer disabled:opacity-50 active:scale-95"
        >
          🎲 رمي النرد (النتيجة: {formatDigits(lastRoll)})
        </button>
      </div>
    </section>
  );
};

// ============================================================================
// 6. GOLDEN FLASH CARDS DUEL (تحدي بطاقات الذهب والأمثال)
// ============================================================================
const GOLD_FLASH_PAIRS = [
  { id: 'c1', a: 'الوقت كالسيف', b: 'إن لم تقطعه قطعك' },
  { id: 'c2', a: 'خيرُ الناس', b: 'أنفعهم للناس' },
  { id: 'c3', a: 'العلمُ في الصغر', b: 'كالنقش على الحجر' },
  { id: 'c4', a: 'من جدَّ وجد', b: 'ومن زرع حصد' },
  { id: 'c5', a: 'الصبر مفتاح', b: 'الفرج واليسر' },
  { id: 'c6', a: 'اتقِ الله حيثما', b: 'كنت وأتبع السيئة الحسنة' },
];

export const GoldSpeedCardsGame: React.FC<{ language: Language }> = ({ language }) => {
  const isFr = language === 'fr';
  const buildDeck = () => {
    const items = GOLD_FLASH_PAIRS.flatMap((p) => [
      { uid: `${p.id}-a`, pairId: p.id, text: p.a, kind: 'شطر ١' },
      { uid: `${p.id}-b`, pairId: p.id, text: p.b, kind: 'تكملة الحكمة' },
    ]);
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  };

  const [deck, setDeck] = useState(buildDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);

  const reset = () => {
    setDeck(buildDeck());
    setFlipped([]);
    setMatchedIds([]);
    setScore(0);
    setCombo(0);
    playRealCardFlip();
  };

  const handleCardTap = (idx: number) => {
    const card = deck[idx];
    if (flipped.includes(idx) || matchedIds.includes(card.pairId) || flipped.length >= 2) return;
    playRealCardFlip();
    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const first = deck[nextFlipped[0]];
      const second = deck[nextFlipped[1]];
      if (first.pairId === second.pairId) {
        const nextMatched = [...matchedIds, first.pairId];
        setMatchedIds(nextMatched);
        setFlipped([]);
        setCombo((c) => c + 1);
        setScore((s) => s + 100 + combo * 40);
        playRealGoldBar();
        if (nextMatched.length === GOLD_FLASH_PAIRS.length) {
          playRealApplause();
        }
      } else {
        setCombo(0);
        window.setTimeout(() => setFlipped([]), 750);
      }
    }
  };

  return (
    <section className="rounded-3xl border border-amber-400/50 bg-[radial-gradient(circle_at_top,#1e293b,#090d16)] text-white p-5 sm:p-6 space-y-4 shadow-2xl max-w-2xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-amber-300">
            {isFr ? 'Cartes d’Or & Proverbes' : 'تحدي بطاقات الذهب والحكم السريعة 3D'}
          </h3>
          <p className="text-xs text-slate-300">
            طابق كل حكمة مع تكملتها لرفع مضاعف الذهب ({formatDigits(score)} نقطة · مضاعف ×{formatDigits(combo + 1)})
          </p>
        </div>

        <button
          type="button"
          onClick={reset}
          className="min-h-[38px] px-3.5 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>خلط البطاقات</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {deck.map((card, idx) => {
          const isOpen = flipped.includes(idx) || matchedIds.includes(card.pairId);
          const isDone = matchedIds.includes(card.pairId);
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleCardTap(idx)}
              className="min-h-[86px] p-3 rounded-2xl border-2 flex flex-col items-center justify-center text-center transition-transform active:scale-95 cursor-pointer shadow-lg"
              style={{
                background: isDone
                  ? 'linear-gradient(145deg, #065f46, #047857)'
                  : isOpen
                    ? 'linear-gradient(145deg, #1e3a8a, #0f172a)'
                    : 'linear-gradient(145deg, #b45309, #78350f)',
                borderColor: isDone ? '#34d399' : isOpen ? '#38bdf8' : '#fbbf24',
              }}
            >
              {isOpen ? (
                <>
                  <span className="text-[10px] font-bold text-amber-300 mb-1">{card.kind}</span>
                  <span className="text-xs sm:text-sm font-extrabold leading-snug">{card.text}</span>
                </>
              ) : (
                <span className="text-xl font-black text-amber-200">✦ بطاقة ذهب ✦</span>
              )}
            </button>
          );
        })}
      </div>

      {matchedIds.length === GOLD_FLASH_PAIRS.length && (
        <div className="rounded-2xl bg-emerald-500/20 border border-emerald-400 p-4 text-center text-sm font-extrabold text-emerald-200">
          🎉 أحسنت! أتممت جميع بطاقات الذهب بمجموع {formatDigits(score)} نقطة!
        </div>
      )}
    </section>
  );
};

