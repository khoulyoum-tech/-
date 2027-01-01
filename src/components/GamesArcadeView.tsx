import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Brain,
  Calculator,
  ChevronDown,
  ChevronUp,
  Copy,
  Crown,
  Eye,
  EyeOff,
  Gamepad2,
  Grid3X3,
  Hash,
  Layers,
  Maximize2,
  MessageSquare,
  Minimize2,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Settings2,
  Share2,
  Shield,
  Sparkles,
  Trophy,
  Users,
  Wifi,
  ZoomIn,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { GOLD_LADDER_QUESTIONS } from '../data/competitionsBank';
import { playTasbeehTap } from '../utils/sound';
import { WaznkDhahabGame } from './WaznkDhahabGame';
import { useHistoryBackStep } from '../utils/appHistory';
import { scrollToViewportTop } from '../utils/scrollTop';

import {
  ArrowCrosswordGame,
  Backgammon3DGame,
  ChalkboardTicTacToeGame,
  ChessPieceStyle,
  Die3DSvg,
  Domino3DGame,
  GAME_BOARD_THEMES,
  GameBoardThemeId,
  LudoDice3DGame,
  SecretWordArabicGame,
  StauntonPiece3D,
  TriviadorConquestGame,
  WaslaCrosswordGame,
  WordsCrushGame,
  WowWordWheelGame,
} from './GamesExtra3D';
import { IslamicChallenge2027Lab } from './IslamicChallenge2027Lab';
import {
  AkinatorGenieGame,
  BrainTest2Game,
  BrickBreakerGame,
  NeonSnakeGame,
  PuzzlesMagiquesGame,
  SudokuGame,
  TrouvezDifferencesGame,
} from './GamesExtra4New';
import {
  ArabicMancalaGame,
  ArabicWordleGame,
  ConnectFourGame,
  GoldSpeedCardsGame,
  MinesweeperLogicGame,
  SnakesAndLadders3DGame,
} from './GamesExtraNew2027';
import {
  ArabicHangmanGame,
  MathRushGame,
  OthelloReversiGame,
  SimonLightsGame,
} from './GamesExtraPack5';
import {
  isGlobalArcadeSoundEnabled,
  setGlobalArcadeSoundEnabled,
} from '../utils/gameAudioEngine';
import { Volume2, VolumeX } from 'lucide-react';

const CHESS_PIECE_STYLE_OPTIONS: { id: ChessPieceStyle; label: string }[] = [
  { id: 'classic_wood', label: 'خشب ستونتون' },
  { id: 'royal_gold', label: 'ذهب وأونيكس' },
  { id: 'jade_marble', label: 'يشم وزمرد' },
  { id: 'obsidian_crystal', label: 'كريستال أزرق' },
  { id: 'ivory_onyx', label: 'عاج وبازلت' },
];

interface GamesArcadeViewProps {
  language: Language;
  playerDisplayName?: string;
  initialRoomCode?: string | null;
  initialGameType?: string | null;
}

type ArcadeTab =
  | 'chess'
  | 'checkers'
  | 'domino'
  | 'backgammon'
  | 'ludo'
  | 'tictactoe'
  | 'wow'
  | 'secretword'
  | 'crossword'
  | 'wordscrush'
  | 'wasla'
  | 'triviador'
  | 'gold'
  | 'memory'
  | 'noor2048'
  | 'wordsearch'
  | 'puzzle'
  | 'sort'
  | 'online_arena'
  | 'braintest2'
  | 'akinator'
  | 'puzzles_magiques'
  | 'spot_differences'
  | 'sudoku'
  | 'snake'
  | 'brick_breaker'
  | 'connect4'
  | 'mancala'
  | 'wordle_ar'
  | 'minesweeper'
  | 'snakes_ladders'
  | 'gold_cards'
  | 'hangman_ar'
  | 'math_rush'
  | 'simon_lights'
  | 'reversi_othello';

interface ArcadeTabMeta {
  id: ArcadeTab;
  label: string;
  labelFr?: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ALL_ARCADE_TABS: ArcadeTabMeta[] = [
  { id: 'sudoku', label: 'السودوكو (Sudoku)', labelFr: 'Sudoku', icon: Grid3X3 },
  { id: 'snake', label: 'الثعبان (Snake)', labelFr: 'Serpent', icon: Gamepad2 },
  { id: 'brick_breaker', label: 'تكسير الطوب (Bricks)', labelFr: 'Casse-Briques', icon: Trophy },
  { id: 'braintest2', label: 'اختبار العقل ٢ (Brain Test 2)', labelFr: 'Brain Test 2', icon: Brain },
  { id: 'akinator', label: 'المارد أكيناتور (Akinator)', labelFr: 'Akinator', icon: Sparkles },
  { id: 'puzzles_magiques', label: 'ألغاز سحرية (Puzzles)', labelFr: 'Puzzles Magiques', icon: Grid3X3 },
  { id: 'spot_differences', label: 'أوجد الفروق (Différences)', labelFr: 'Trouvez les différences', icon: Search },
  { id: 'online_arena', label: 'ساحة الأصدقاء أونلاين', labelFr: 'Arène en ligne', icon: Wifi },
  { id: 'chess', label: 'الشطرنج 3D (أونلاين)', labelFr: 'Échecs 3D', icon: Crown },
  { id: 'checkers', label: 'الداما الخشبية 3D', labelFr: 'Dames 3D', icon: Shield },
  { id: 'ludo', label: 'اللودو والنرد 3D', labelFr: 'Ludo & Dés 3D', icon: Sparkles },
  { id: 'backgammon', label: 'الطاولة والزهر 3D', labelFr: 'Backgammon 3D', icon: Gamepad2 },
  { id: 'domino', label: 'دومينو 3D', labelFr: 'Dominos 3D', icon: Layers },
  { id: 'tictactoe', label: 'إكس أو السبورة', labelFr: 'Morpion', icon: Grid3X3 },
  { id: 'wow', label: 'عجلة الكلمات (WoW)', labelFr: 'Roue des mots', icon: Search },
  { id: 'secretword', label: 'الكلمة السرية العربية', labelFr: 'Mot secret arabe', icon: Sparkles },
  { id: 'crossword', label: 'كلمات متقاطعة سهمية', labelFr: 'Mots fléchés', icon: Grid3X3 },
  { id: 'wasla', label: 'لعبة وصلة التفاعلية', labelFr: 'Wasla Mots Croisés', icon: Grid3X3 },
  { id: 'wordscrush', label: 'تحطيم الكلمات (Crush)', labelFr: 'Mots mêlés', icon: Layers },
  { id: 'triviador', label: 'غزو القلاع والمعرفة', labelFr: 'Triviador Savoir', icon: Users },
  { id: 'gold', label: 'مسابقة وزنك ذهب', labelFr: 'Quiz Or & Culture', icon: Award },
  { id: 'snakes_ladders', label: 'السلم والثعبان 3D', labelFr: 'Serpents & Échelles', icon: Gamepad2 },
  { id: 'gold_cards', label: 'بطاقات الذهب السريعة', labelFr: 'Cartes d’Or', icon: Layers },
  { id: 'memory', label: 'الذاكرة الإسلامية', labelFr: 'Mémoire islamique', icon: Brain },
  { id: 'noor2048', label: 'أرقام ٢٠٤٨', labelFr: 'Nombres 2048', icon: Hash },
  { id: 'wordsearch', label: 'كلمات قرآنية', labelFr: 'Mots coraniques', icon: Search },
  { id: 'puzzle', label: 'لعبة البزل', labelFr: 'Taquin', icon: Grid3X3 },
  { id: 'sort', label: 'فرز الألوان', labelFr: 'Tri de couleurs', icon: Layers },
  { id: 'connect4', label: 'الأربعة على صف (Connect 4)', labelFr: 'Puissance 4', icon: Sparkles },
  { id: 'mancala', label: 'لعبة المنقلة التراثية', labelFr: 'Mancala', icon: Users },
  { id: 'wordle_ar', label: 'كلمة اليوم (٥ حروف)', labelFr: 'Wordle Arabe', icon: Brain },
  { id: 'minesweeper', label: 'كاسحة الألغام', labelFr: 'Démineur', icon: Shield },
  { id: 'hangman_ar', label: 'تحدي الكلمات المخفية', labelFr: 'Mot Secret', icon: Sparkles },
  { id: 'math_rush', label: 'سباق الحساب السريع', labelFr: 'Calcul Express', icon: Calculator },
  { id: 'simon_lights', label: 'ذاكرة الأضواء (Simon)', labelFr: 'Mémoire Simon', icon: Brain },
  { id: 'reversi_othello', label: 'العطيل (Othello 8×8)', labelFr: 'Othello Reversi', icon: Grid3X3 },
];

type OnlineArenaGameKind = 'dice_board' | 'tictactoe' | 'quiz_duel' | 'word_duel';

interface OnlineArenaState {
  code: string;
  gameType: OnlineArenaGameKind;
  status: 'waiting' | 'playing' | 'finished';
  turnSlot: 0 | 1;
  winnerSlot: 0 | 1 | 'draw' | null;
  yourSlot: 0 | 1;
  notice?: string | null;
  players: Array<{ name: string; slot: 0 | 1; score: number }>;
  tttBoard: (0 | 1 | null)[];
  diceLastRoll: number;
  dicePhase: 'roll' | 'move';
  diceTokens: [number[], number[]];
  quizIndex: number;
  quizAnswers: Record<number, number>;
  wordClue: string;
  wordLength: number;
  wordTarget?: string;
  wordGuesses: Array<{ slot: 0 | 1; word: string; match: string }>;
  chatMessages: Array<{ sender: string; text: string; ts: number }>;
}

interface StoredTabConfig {
  order: ArcadeTab[];
  hidden: ArcadeTab[];
}

function loadGamesTabsConfig(): StoredTabConfig {
  const defaultOrder = ALL_ARCADE_TABS.map((t) => t.id);
  try {
    const raw = localStorage.getItem('maalem_games_tabs_cfg_v1');
    if (!raw) return { order: defaultOrder, hidden: [] };
    const parsed = JSON.parse(raw) as Partial<StoredTabConfig>;
    const savedOrder = Array.isArray(parsed.order)
      ? parsed.order.filter((id): id is ArcadeTab => defaultOrder.includes(id as ArcadeTab))
      : [];
    const mergedOrder = [...savedOrder, ...defaultOrder.filter((id) => !savedOrder.includes(id))];
    const hidden = Array.isArray(parsed.hidden)
      ? parsed.hidden.filter((id): id is ArcadeTab => defaultOrder.includes(id as ArcadeTab))
      : [];
    return { order: mergedOrder, hidden };
  } catch {
    return { order: defaultOrder, hidden: [] };
  }
}

interface BoardThemesMap {
  global: GameBoardThemeId;
  chess?: GameBoardThemeId;
  checkers?: GameBoardThemeId;
  backgammon?: GameBoardThemeId;
  ludo?: GameBoardThemeId;
}

function loadBoardThemesMap(): BoardThemesMap {
  try {
    const raw = localStorage.getItem('maalem_games_board_themes_v1');
    if (!raw) return { global: 'walnut_maple' };
    const parsed = JSON.parse(raw) as Partial<BoardThemesMap>;
    const valid = (v: unknown): v is GameBoardThemeId =>
      typeof v === 'string' && v in GAME_BOARD_THEMES;
    return {
      global: valid(parsed.global) ? parsed.global : 'walnut_maple',
      chess: valid(parsed.chess) ? parsed.chess : undefined,
      checkers: valid(parsed.checkers) ? parsed.checkers : undefined,
      backgammon: valid(parsed.backgammon) ? parsed.backgammon : undefined,
      ludo: valid(parsed.ludo) ? parsed.ludo : undefined,
    };
  } catch {
    return { global: 'walnut_maple' };
  }
}

// ===========================================================================
// 1. COMPLETE LEGAL CHESS ENGINE (Castles, En Passant, Promotion, AI & Online)
// ===========================================================================
type PieceColor = 'w' | 'b';
type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
interface ChessPiece {
  color: PieceColor;
  type: PieceType;
}
interface ChessMove {
  fromRow: number;
  fromCol: number;
  toRow: number;
  toCol: number;
  promotion?: 'q' | 'r' | 'b' | 'n';
}
interface ChessState {
  board: (ChessPiece | null)[][];
  turn: PieceColor;
  castling: { wK: boolean; wQ: boolean; bK: boolean; bQ: boolean };
  enPassant: { row: number; col: number } | null;
  moveHistory: string[];
  status: 'waiting' | 'playing' | 'checkmate' | 'stalemate' | 'resigned' | 'draw';
  winner: PieceColor | 'draw' | null;
  inCheck: PieceColor | null;
}

const PIECE_GLYPH: Record<PieceColor, Record<PieceType, string>> = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
};

const PIECE_VALUE: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

function createInitialChessState(): ChessState {
  const back: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
  const board: (ChessPiece | null)[][] = Array.from({ length: 8 }, () => Array<ChessPiece | null>(8).fill(null));
  for (let c = 0; c < 8; c++) {
    board[0][c] = { color: 'b', type: back[c] };
    board[1][c] = { color: 'b', type: 'p' };
    board[6][c] = { color: 'w', type: 'p' };
    board[7][c] = { color: 'w', type: back[c] };
  }
  return {
    board,
    turn: 'w',
    castling: { wK: true, wQ: true, bK: true, bQ: true },
    enPassant: null,
    moveHistory: [],
    status: 'playing',
    winner: null,
    inCheck: null,
  };
}

function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function cloneBoard(board: (ChessPiece | null)[][]): (ChessPiece | null)[][] {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function isAttacked(board: (ChessPiece | null)[][], r: number, c: number, attacker: PieceColor): boolean {
  const pawnDir = attacker === 'w' ? 1 : -1;
  for (const dc of [-1, 1]) {
    if (inBounds(r + pawnDir, c + dc)) {
      const p = board[r + pawnDir][c + dc];
      if (p?.color === attacker && p.type === 'p') return true;
    }
  }
  for (const [dr, dc] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) {
    if (inBounds(r + dr, c + dc)) {
      const p = board[r + dr][c + dc];
      if (p?.color === attacker && p.type === 'n') return true;
    }
  }
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      if (inBounds(r + dr, c + dc)) {
        const p = board[r + dr][c + dc];
        if (p?.color === attacker && p.type === 'k') return true;
      }
    }
  }
  for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    let nr = r + dr;
    let nc = c + dc;
    while (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p.color === attacker && (p.type === 'r' || p.type === 'q')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }
  for (const [dr, dc] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    let nr = r + dr;
    let nc = c + dc;
    while (inBounds(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p.color === attacker && (p.type === 'b' || p.type === 'q')) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }
  return false;
}

function findKing(board: (ChessPiece | null)[][], color: PieceColor) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p?.color === color && p.type === 'k') return { row: r, col: c };
    }
  }
  return null;
}

function applyRawChessMove(state: ChessState, mv: ChessMove): ChessState {
  const board = cloneBoard(state.board);
  const piece = board[mv.fromRow][mv.fromCol];
  if (!piece) return state;
  const castling = { ...state.castling };
  let enPassant: { row: number; col: number } | null = null;

  if (piece.type === 'p' && state.enPassant && mv.toRow === state.enPassant.row && mv.toCol === state.enPassant.col && !board[mv.toRow][mv.toCol]) {
    board[piece.color === 'w' ? mv.toRow + 1 : mv.toRow - 1][mv.toCol] = null;
  }
  if (piece.type === 'p' && Math.abs(mv.toRow - mv.fromRow) === 2) {
    enPassant = { row: (mv.fromRow + mv.toRow) / 2, col: mv.fromCol };
  }
  if (piece.type === 'k' && Math.abs(mv.toCol - mv.fromCol) === 2) {
    if (mv.toCol === 6) {
      board[mv.fromRow][5] = board[mv.fromRow][7];
      board[mv.fromRow][7] = null;
    } else if (mv.toCol === 2) {
      board[mv.fromRow][3] = board[mv.fromRow][0];
      board[mv.fromRow][0] = null;
    }
  }
  if (piece.type === 'k') {
    if (piece.color === 'w') { castling.wK = false; castling.wQ = false; }
    else { castling.bK = false; castling.bQ = false; }
  }
  if (piece.type === 'r') {
    if (mv.fromRow === 7 && mv.fromCol === 0) castling.wQ = false;
    if (mv.fromRow === 7 && mv.fromCol === 7) castling.wK = false;
    if (mv.fromRow === 0 && mv.fromCol === 0) castling.bQ = false;
    if (mv.fromRow === 0 && mv.fromCol === 7) castling.bK = false;
  }
  const finalType: PieceType = piece.type === 'p' && (mv.toRow === 0 || mv.toRow === 7) ? (mv.promotion || 'q') : piece.type;
  board[mv.toRow][mv.toCol] = { color: piece.color, type: finalType };
  board[mv.fromRow][mv.fromCol] = null;
  const files = 'abcdefgh';
  const nota = `${files[mv.fromCol]}${8 - mv.fromRow}→${files[mv.toCol]}${8 - mv.toRow}`;
  return {
    ...state,
    board,
    turn: state.turn === 'w' ? 'b' : 'w',
    castling,
    enPassant,
    moveHistory: [...state.moveHistory, nota],
  };
}

function getLegalMoves(state: ChessState, r: number, c: number): ChessMove[] {
  const piece = state.board[r][c];
  if (!piece || piece.color !== state.turn) return [];
  const list: ChessMove[] = [];
  const opp: PieceColor = piece.color === 'w' ? 'b' : 'w';

  if (piece.type === 'p') {
    const dir = piece.color === 'w' ? -1 : 1;
    const start = piece.color === 'w' ? 6 : 1;
    if (inBounds(r + dir, c) && !state.board[r + dir][c]) {
      list.push({ fromRow: r, fromCol: c, toRow: r + dir, toCol: c });
      if (r === start && !state.board[r + 2 * dir][c]) {
        list.push({ fromRow: r, fromCol: c, toRow: r + 2 * dir, toCol: c });
      }
    }
    for (const dc of [-1, 1]) {
      const nr = r + dir;
      const nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      if (state.board[nr][nc]?.color === opp || (state.enPassant?.row === nr && state.enPassant?.col === nc)) {
        list.push({ fromRow: r, fromCol: c, toRow: nr, toCol: nc });
      }
    }
  } else if (piece.type === 'n') {
    for (const [dr, dc] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (inBounds(nr, nc) && state.board[nr][nc]?.color !== piece.color) {
        list.push({ fromRow: r, fromCol: c, toRow: nr, toCol: nc });
      }
    }
  } else if (piece.type === 'k') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(nr, nc) && state.board[nr][nc]?.color !== piece.color) {
          list.push({ fromRow: r, fromCol: c, toRow: nr, toCol: nc });
        }
      }
    }
    const kr = piece.color === 'w' ? 7 : 0;
    if (r === kr && c === 4 && !isAttacked(state.board, kr, 4, opp)) {
      const canK = piece.color === 'w' ? state.castling.wK : state.castling.bK;
      const canQ = piece.color === 'w' ? state.castling.wQ : state.castling.bQ;
      if (canK && !state.board[kr][5] && !state.board[kr][6] && state.board[kr][7]?.type === 'r' && !isAttacked(state.board, kr, 5, opp) && !isAttacked(state.board, kr, 6, opp)) {
        list.push({ fromRow: r, fromCol: c, toRow: kr, toCol: 6 });
      }
      if (canQ && !state.board[kr][3] && !state.board[kr][2] && !state.board[kr][1] && state.board[kr][0]?.type === 'r' && !isAttacked(state.board, kr, 3, opp) && !isAttacked(state.board, kr, 2, opp)) {
        list.push({ fromRow: r, fromCol: c, toRow: kr, toCol: 2 });
      }
    }
  } else {
    const dirs: [number, number][] = [];
    if (piece.type === 'r' || piece.type === 'q') dirs.push([1, 0], [-1, 0], [0, 1], [0, -1]);
    if (piece.type === 'b' || piece.type === 'q') dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(nr, nc)) {
        const t = state.board[nr][nc];
        if (!t) list.push({ fromRow: r, fromCol: c, toRow: nr, toCol: nc });
        else {
          if (t.color === opp) list.push({ fromRow: r, fromCol: c, toRow: nr, toCol: nc });
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  }

  return list.filter((mv) => {
    const next = applyRawChessMove(state, mv);
    const kp = findKing(next.board, piece.color);
    return kp ? !isAttacked(next.board, kp.row, kp.col, opp) : false;
  });
}

function finalizeChessMove(state: ChessState): ChessState {
  const side = state.turn;
  const opp: PieceColor = side === 'w' ? 'b' : 'w';
  const k = findKing(state.board, side);
  const checked = k ? isAttacked(state.board, k.row, k.col, opp) : false;
  let anyLegal = false;
  outer: for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (state.board[r][c]?.color === side && getLegalMoves(state, r, c).length > 0) {
        anyLegal = true;
        break outer;
      }
    }
  }
  if (!anyLegal) {
    return { ...state, inCheck: checked ? side : null, status: checked ? 'checkmate' : 'stalemate', winner: checked ? opp : 'draw' };
  }
  return { ...state, inCheck: checked ? side : null, status: 'playing', winner: null };
}

function evaluateBoardForBlack(state: ChessState): number {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = state.board[r][c];
      if (!p) continue;
      const centerBonus = (r >= 2 && r <= 5 && c >= 2 && c <= 5) ? 14 : 0;
      const val = PIECE_VALUE[p.type] + centerBonus;
      score += p.color === 'b' ? val : -val;
    }
  }
  return score;
}

function chooseBestAiMove(state: ChessState): ChessMove | null {
  const allMoves: ChessMove[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (state.board[r][c]?.color === 'b') {
        allMoves.push(...getLegalMoves(state, r, c));
      }
    }
  }
  if (allMoves.length === 0) return null;
  let bestScore = -Infinity;
  let bestMove = allMoves[0];

  for (const mv of allMoves) {
    const s1 = finalizeChessMove(applyRawChessMove(state, mv));
    if (s1.status === 'checkmate' && s1.winner === 'b') return mv;
    let worstWhiteReply = Infinity;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (s1.board[r][c]?.color === 'w') {
          for (const wmv of getLegalMoves(s1, r, c)) {
            const s2 = applyRawChessMove(s1, wmv);
            const ev = evaluateBoardForBlack(s2);
            if (ev < worstWhiteReply) worstWhiteReply = ev;
          }
        }
      }
    }
    const score = worstWhiteReply === Infinity ? evaluateBoardForBlack(s1) : worstWhiteReply;
    if (score > bestScore) {
      bestScore = score;
      bestMove = mv;
    }
  }
  return bestMove;
}

// ===========================================================================
// 2. SHAPE & COLOR SORT LEVELS
// ===========================================================================
const SORT_TOKENS: { symbol: string; bg: string; label: string }[] = [
  { symbol: '⬟', bg: '#0e6fb3', label: 'أزرق' },
  { symbol: '●', bg: '#059669', label: 'زمردي' },
  { symbol: '▲', bg: '#d97706', label: 'ذهبي' },
  { symbol: '★', bg: '#dc2626', label: 'ياقوتي' },
  { symbol: '■', bg: '#7c3aed', label: 'بنفسجي' },
  { symbol: '⬢', bg: '#db2777', label: 'وردي' },
  { symbol: '✦', bg: '#0891b2', label: 'فيروزي' },
  { symbol: '❈', bg: '#4f46e5', label: 'نيلي' },
];

function createDeterministicSortLevel(level: number): number[][] {
  const numColors = Math.min(8, 3 + Math.floor((level - 1) / 3));
  const emptyTubes = 2;
  const items: number[] = [];
  for (let c = 0; c < numColors; c++) {
    for (let k = 0; k < 4; k++) items.push(c);
  }
  // Deterministic seeded shuffle per level
  let seed = level * 9301 + 49297;
  for (let i = items.length - 1; i > 0; i--) {
    seed = (seed * 9301 + 49297) % 233280;
    const j = seed % (i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  const tubes: number[][] = [];
  for (let t = 0; t < numColors; t++) {
    tubes.push(items.slice(t * 4, t * 4 + 4));
  }
  for (let e = 0; e < emptyTubes; e++) tubes.push([]);
  return tubes;
}

// ===========================================================================
// 3. SLIDING PUZZLE GENERATOR
// ===========================================================================
function createSolvablePuzzle(size: 3 | 4): number[] {
  const total = size * size;
  const arr = Array.from({ length: total }, (_, i) => (i + 1) % total);
  // Perform 120 random legal blank slides to guarantee 100% solvability
  let blankIdx = total - 1;
  for (let step = 0; step < 120; step++) {
    const r = Math.floor(blankIdx / size);
    const c = blankIdx % size;
    const neighbors: number[] = [];
    if (r > 0) neighbors.push((r - 1) * size + c);
    if (r < size - 1) neighbors.push((r + 1) * size + c);
    if (c > 0) neighbors.push(r * size + (c - 1));
    if (c < size - 1) neighbors.push(r * size + (c + 1));
    const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
    [arr[blankIdx], arr[pick]] = [arr[pick], arr[blankIdx]];
    blankIdx = pick;
  }
  return arr;
}

// ===========================================================================
// 4. MEMORY PAIRS GAME DATA (أسماء الله الحسنى ومعانيها)
// ===========================================================================
const MEMORY_PAIRS_DATA: { id: string; front: string; match: string }[] = [
  { id: 'rahman', front: 'الرَّحْمٰن', match: 'ذو الرحمة الشاملة لخلقه' },
  { id: 'malik', front: 'المَلِك', match: 'المتصرف في ملكه كيف يشاء' },
  { id: 'quddus', front: 'القُدُّوس', match: 'المنزّه عن كل نقص وعيب' },
  { id: 'salam', front: 'السَّلَام', match: 'السالم من العيوب وواهب الأمان' },
  { id: 'muhaymin', front: 'المُهَيْمِن', match: 'الرقيب الحافظ لكل شيء' },
  { id: 'hakim', front: 'الحَكِيم', match: 'الذي يضع كل شيء في موضعه' },
  { id: 'razzaq', front: 'الرَّزَّاق', match: 'متكفّل بأرزاق المخلوقات جميعاً' },
  { id: 'latif', front: 'اللَّطِيف', match: 'الرفيق بعباده الخبير بدقائق الأمور' },
  { id: 'ghafur', front: 'الغَفُور', match: 'السّاتر للذنوب المتجاوز عنها' },
  { id: 'wadud', front: 'الوَدُود', match: 'المحبّ لأوليائه المتودّد إليهم' },
  { id: 'karim', front: 'الكَرِيم', match: 'كثير الخير والعطاء بلا حدود' },
  { id: 'basir', front: 'البَصِير', match: 'الذي يرى كل شيء مهما دقّ' },
];

interface MemoryCardItem {
  uid: string;
  pairId: string;
  label: string;
  kind: 'name' | 'meaning';
}

function createMemoryDeck(pairCount: 6 | 8 | 12): MemoryCardItem[] {
  const chosen = MEMORY_PAIRS_DATA.slice(0, pairCount);
  const deck: MemoryCardItem[] = [];
  for (const item of chosen) {
    deck.push({ uid: `${item.id}-n`, pairId: item.id, label: item.front, kind: 'name' });
    deck.push({ uid: `${item.id}-m`, pairId: item.id, label: item.match, kind: 'meaning' });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// ===========================================================================
// 5. 2048 GAME HELPERS
// ===========================================================================
function spawn2048Tile(board: number[][]): number[][] {
  const empty: [number, number][] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return board;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const next = board.map((row) => [...row]);
  next[r][c] = Math.random() < 0.88 ? 2 : 4;
  return next;
}

function createInitial2048Board(): number[][] {
  const empty = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
  return spawn2048Tile(spawn2048Tile(empty));
}

function slide2048RowLeft(row: number[]): { row: number[]; gained: number; moved: boolean } {
  const compact = row.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < compact.length; i++) {
    if (i + 1 < compact.length && compact[i] === compact[i + 1]) {
      const merged = compact[i] * 2;
      out.push(merged);
      gained += merged;
      i++;
    } else {
      out.push(compact[i]);
    }
  }
  while (out.length < 4) out.push(0);
  const moved = out.some((v, idx) => v !== row[idx]);
  return { row: out, gained, moved };
}

function move2048Board(
  board: number[][],
  dir: 'left' | 'right' | 'up' | 'down'
): { board: number[][]; gained: number; moved: boolean } {
  let work = board.map((r) => [...r]);
  const rotateCW = (m: number[][]) => m[0].map((_, c) => m.map((r) => r[c]).reverse());
  const rotateCCW = (m: number[][]) => m[0].map((_, c) => m.map((r) => r[3 - c]));

  if (dir === 'right') work = work.map((r) => [...r].reverse());
  else if (dir === 'up') work = rotateCCW(work);
  else if (dir === 'down') work = rotateCW(work);

  let totalGained = 0;
  let anyMoved = false;
  work = work.map((r) => {
    const res = slide2048RowLeft(r);
    totalGained += res.gained;
    if (res.moved) anyMoved = true;
    return res.row;
  });

  if (dir === 'right') work = work.map((r) => [...r].reverse());
  else if (dir === 'up') work = rotateCW(work);
  else if (dir === 'down') work = rotateCCW(work);

  return { board: anyMoved ? spawn2048Tile(work) : board, gained: totalGained, moved: anyMoved };
}

function has2048Moves(board: number[][]): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) return true;
      if (c + 1 < 4 && board[r][c] === board[r][c + 1]) return true;
      if (r + 1 < 4 && board[r][c] === board[r + 1][c]) return true;
    }
  }
  return false;
}

// ===========================================================================
// 6. ARABIC WORD SEARCH PUZZLE PACKS
// ===========================================================================
interface WordSearchLevel {
  id: string;
  title: string;
  words: string[];
  grid: string[][];
}

const WORD_SEARCH_LEVELS: WordSearchLevel[] = [
  {
    id: 'surahs',
    title: 'سور من القرآن الكريم',
    words: ['الفاتحة', 'الرحمن', 'الكهف', 'المزمل', 'القدر', 'الضحى'],
    grid: [
      ['ا', 'ل', 'ف', 'ا', 'ت', 'ح', 'ة', 'ر'],
      ['ب', 'ا', 'ل', 'ر', 'ح', 'م', 'ن', 'س'],
      ['م', 'ز', 'ا', 'ل', 'ك', 'ه', 'ف', 'و'],
      ['ل', 'ع', 'ا', 'ل', 'م', 'ز', 'م', 'ل'],
      ['ن', 'ا', 'ل', 'ق', 'د', 'ر', 'ي', 'ق'],
      ['ي', 'و', 'ا', 'ل', 'ض', 'ح', 'ى', 'م'],
      ['ت', 'ك', 'ب', 'ي', 'ر', 'ص', 'ب', 'ر'],
      ['س', 'ج', 'و', 'د', 'خ', 'ش', 'و', 'ع'],
    ],
  },
  {
    id: 'prophets',
    title: 'أسماء أنبياء الله',
    words: ['ابراهيم', 'اسماعيل', 'يوسف', 'موسى', 'عيسى', 'نوح'],
    grid: [
      ['ا', 'ب', 'ر', 'ا', 'ه', 'ي', 'م', 'ت'],
      ['ا', 'س', 'م', 'ا', 'ع', 'ي', 'ل', 'ق'],
      ['ي', 'و', 'س', 'ف', 'ب', 'ر', 'ك', 'ة'],
      ['م', 'و', 'س', 'ى', 'ص', 'د', 'ق', 'و'],
      ['ع', 'ي', 'س', 'ى', 'ح', 'ك', 'م', 'ة'],
      ['ن', 'و', 'ح', 'ا', 'ل', 'ه', 'د', 'ى'],
      ['د', 'ا', 'و', 'د', 'س', 'ل', 'ي', 'م'],
      ['ا', 'ل', 'ا', 'م', 'ا', 'ن', 'ة', 'ر'],
    ],
  },
  {
    id: 'ethics',
    title: 'الأخلاق والعبادات',
    words: ['الصدق', 'الامانة', 'الاحسان', 'التقوى', 'الرحمة', 'الصبر'],
    grid: [
      ['ا', 'ل', 'ص', 'د', 'ق', 'ن', 'و', 'ر'],
      ['ا', 'ل', 'ا', 'م', 'ا', 'ن', 'ة', 'ح'],
      ['ا', 'ل', 'ا', 'ح', 'س', 'ا', 'ن', 'ق'],
      ['ا', 'ل', 'ت', 'ق', 'و', 'ى', 'ع', 'ل'],
      ['ا', 'ل', 'ر', 'ح', 'م', 'ة', 'ف', 'ض'],
      ['ا', 'ل', 'ص', 'ب', 'ر', 'ذ', 'ك', 'ر'],
      ['ش', 'ك', 'ر', 'و', 'ف', 'ا', 'ء', 'ل'],
      ['ح', 'ل', 'م', 'ت', 'و', 'ا', 'ض', 'ع'],
    ],
  },
];

// ===========================================================================
// 7. CHECKERS (الداما) ENGINE
// ===========================================================================
type CheckerPiece = { color: 'w' | 'b'; king: boolean } | null;

function createInitialCheckersBoard(): CheckerPiece[][] {
  const board: CheckerPiece[][] = Array.from({ length: 8 }, () => Array<CheckerPiece>(8).fill(null));
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 === 1) {
        if (r < 3) board[r][c] = { color: 'b', king: false };
        else if (r > 4) board[r][c] = { color: 'w', king: false };
      }
    }
  }
  return board;
}

interface CheckerMove {
  fromRow: number;
  fromCol: number;
  toRow: number;
  toCol: number;
  capture?: { row: number; col: number };
}

function getCheckerMovesForPiece(board: CheckerPiece[][], r: number, c: number): CheckerMove[] {
  const p = board[r][c];
  if (!p) return [];
  const dirs = p.king
    ? [-1, 1]
    : p.color === 'w'
      ? [-1]
      : [1];
  const moves: CheckerMove[] = [];
  for (const dr of dirs) {
    for (const dc of [-1, 1]) {
      const nr = r + dr;
      const nc = c + dc;
      if (inBounds(nr, nc) && !board[nr][nc]) {
        moves.push({ fromRow: r, fromCol: c, toRow: nr, toCol: nc });
      }
      const jr = r + 2 * dr;
      const jc = c + 2 * dc;
      if (
        inBounds(jr, jc) &&
        !board[jr][jc] &&
        board[nr]?.[nc] &&
        board[nr][nc]!.color !== p.color
      ) {
        moves.push({
          fromRow: r,
          fromCol: c,
          toRow: jr,
          toCol: jc,
          capture: { row: nr, col: nc },
        });
      }
    }
  }
  return moves;
}

function getAllCheckerMoves(board: CheckerPiece[][], color: 'w' | 'b'): CheckerMove[] {
  const all: CheckerMove[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c]?.color === color) {
        all.push(...getCheckerMovesForPiece(board, r, c));
      }
    }
  }
  const captures = all.filter((m) => Boolean(m.capture));
  return captures.length > 0 ? captures : all;
}

function applyCheckerMove(board: CheckerPiece[][], mv: CheckerMove): CheckerPiece[][] {
  const next = board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
  const p = next[mv.fromRow][mv.fromCol];
  if (!p) return next;
  next[mv.fromRow][mv.fromCol] = null;
  if (mv.capture) next[mv.capture.row][mv.capture.col] = null;
  const crowned = p.king || (p.color === 'w' && mv.toRow === 0) || (p.color === 'b' && mv.toRow === 7);
  next[mv.toRow][mv.toCol] = { color: p.color, king: crowned };
  return next;
}

export const GamesArcadeView: React.FC<GamesArcadeViewProps> = ({
  language,
  playerDisplayName,
  initialRoomCode,
  initialGameType,
}) => {
  const [tabsConfig, setTabsConfig] = useState<StoredTabConfig>(loadGamesTabsConfig);
  const [showTabCustomizer, setShowTabCustomizer] = useState(false);
  const [boardThemesMap, setBoardThemesMap] = useState<BoardThemesMap>(loadBoardThemesMap);
  const [showThemePanel, setShowThemePanel] = useState(false);
  const [arcadeSoundOn, setArcadeSoundOn] = useState<boolean>(isGlobalArcadeSoundEnabled);

  const visibleTabs = useMemo(() => {
    const metaMap = new Map(ALL_ARCADE_TABS.map((t) => [t.id, t]));
    return tabsConfig.order
      .filter((id) => !tabsConfig.hidden.includes(id))
      .map((id) => metaMap.get(id))
      .filter((item): item is ArcadeTabMeta => Boolean(item));
  }, [tabsConfig]);

  const [activeTab, setActiveTab] = useState<ArcadeTab>(() => {
    if (initialRoomCode) {
      return initialGameType === 'chess' ? 'chess' : 'online_arena';
    }
    return 'chess';
  });
  const [showGamesMenu, setShowGamesMenu] = useState<boolean>(() => !initialRoomCode);
  const [arcadeQuery, setArcadeQuery] = useState<string>('');
  const [lastPlayedId, setLastPlayedId] = useState<ArcadeTab | null>(() => {
    try {
      return (localStorage.getItem('maalem_arcade_last_played') as ArcadeTab) || null;
    } catch {
      return null;
    }
  });

  const filteredArcadeTabs = useMemo(() => {
    const q = arcadeQuery.trim().toLowerCase();
    if (!q) return visibleTabs;
    return visibleTabs.filter((tab) =>
      `${tab.label} ${tab.labelFr || ''}`.toLowerCase().includes(q)
    );
  }, [visibleTabs, arcadeQuery]);

  const launchArcadeGame = (id: ArcadeTab) => {
    setActiveTab(id);
    setLastPlayedId(id);
    try {
      localStorage.setItem('maalem_arcade_last_played', id);
    } catch {
      // ignore
    }
    setShowGamesMenu(false);
    scrollToViewportTop();
  };

  useHistoryBackStep(!showGamesMenu, () => {
    setShowGamesMenu(true);
    scrollToViewportTop();
  });

  useEffect(() => {
    try {
      localStorage.setItem('maalem_games_tabs_cfg_v1', JSON.stringify(tabsConfig));
    } catch {
      // ignore quota error
    }
  }, [tabsConfig]);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_games_board_themes_v1', JSON.stringify(boardThemesMap));
    } catch {
      // ignore quota error
    }
  }, [boardThemesMap]);

  const toggleTabVisibility = (id: ArcadeTab) => {
    setTabsConfig((prev) => {
      const isHidden = prev.hidden.includes(id);
      if (!isHidden && visibleTabs.length <= 1) return prev;
      const nextHidden = isHidden
        ? prev.hidden.filter((x) => x !== id)
        : [...prev.hidden, id];
      if (!isHidden && activeTab === id) {
        const nextFirst = prev.order.find((tid) => !nextHidden.includes(tid));
        if (nextFirst) setActiveTab(nextFirst);
      }
      return { ...prev, hidden: nextHidden };
    });
  };

  const moveTabOrder = (id: ArcadeTab, dir: -1 | 1) => {
    setTabsConfig((prev) => {
      const idx = prev.order.indexOf(id);
      const nextIdx = idx + dir;
      if (idx < 0 || nextIdx < 0 || nextIdx >= prev.order.length) return prev;
      const nextOrder = [...prev.order];
      [nextOrder[idx], nextOrder[nextIdx]] = [nextOrder[nextIdx], nextOrder[idx]];
      return { ...prev, order: nextOrder };
    });
  };

  // --- ONLINE ARENA (/ws/games) MULTIPLAYER STATE ---
  const arcadeWsRef = useRef<WebSocket | null>(null);
  const [arcadeWsConnected, setArcadeWsConnected] = useState(false);
  const [arcadeGameKind, setArcadeGameKind] = useState<OnlineArenaGameKind>(() => {
    if (
      initialGameType === 'tictactoe' ||
      initialGameType === 'quiz_duel' ||
      initialGameType === 'word_duel'
    ) {
      return initialGameType;
    }
    return 'dice_board';
  });
  const [arcadeRoom, setArcadeRoom] = useState<OnlineArenaState | null>(null);
  const [arcadeJoinCode, setArcadeJoinCode] = useState('');
  const [arcadeNotice, setArcadeNotice] = useState('');
  const [arcadeChatText, setArcadeChatText] = useState('');
  const [arcadeWordGuess, setArcadeWordGuess] = useState('');
  const [copiedInvite, setCopiedInvite] = useState(false);

  const ensureArcadeWs = (onOpenSend?: () => void) => {
    if (arcadeWsRef.current && arcadeWsRef.current.readyState === WebSocket.OPEN) {
      onOpenSend?.();
      return;
    }
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${window.location.host}/ws/games`);
    arcadeWsRef.current = ws;
    ws.onopen = () => {
      setArcadeWsConnected(true);
      onOpenSend?.();
    };
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data) as Partial<OnlineArenaState> & {
          type?: string;
          message?: string;
        };
        if (msg.type === 'arcade_state' && msg.code) {
          setArcadeRoom(msg as OnlineArenaState);
          if (msg.gameType) setArcadeGameKind(msg.gameType);
          if (msg.notice) setArcadeNotice(msg.notice);
          playTasbeehTap(false);
        } else if (msg.type === 'error' && msg.message) {
          setArcadeNotice(msg.message);
        }
      } catch {
        // ignore invalid json
      }
    };
    ws.onclose = () => setArcadeWsConnected(false);
  };

  const getArcadeShareUrl = (code: string, gType: string) =>
    `${window.location.origin}/?gameRoom=${encodeURIComponent(code)}&gameType=${encodeURIComponent(gType)}`;

  const handleCopyInviteLink = async (code: string, gType: string) => {
    const link = getArcadeShareUrl(code, gType);
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'دعوة لعب مباشر — أذكار المسلم',
          text: `انضم إليّ في غرفة اللعب المباشر برمز: ${code}`,
          url: link,
        });
        return;
      }
      await navigator.clipboard?.writeText(link);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 2400);
    } catch {
      try {
        await navigator.clipboard?.writeText(link);
        setCopiedInvite(true);
        window.setTimeout(() => setCopiedInvite(false), 2400);
      } catch {
        // ignore
      }
    }
  };

  // --- CHESS STATE ---
  const [chessMode, setChessMode] = useState<'ai' | 'local' | 'online'>(() =>
    initialRoomCode && initialGameType === 'chess' ? 'online' : 'ai'
  );
  const [chessState, setChessState] = useState<ChessState>(createInitialChessState);
  const [selectedSquare, setSelectedSquare] = useState<{ row: number; col: number } | null>(null);
  const [promotionPending, setPromotionPending] = useState<ChessMove | null>(null);

  // Online Chess WebSocket state
  const wsRef = useRef<WebSocket | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [roomCode, setRoomCode] = useState('');
  const [joinInput, setJoinInput] = useState('');
  const [myColor, setMyColor] = useState<PieceColor>('w');
  const [onlineNotice, setOnlineNotice] = useState<string>('');
  const [whiteName, setWhiteName] = useState<string>('الأبيض');
  const [blackName, setBlackName] = useState<string>('الأسود');

  const legalTargets = useMemo(() => {
    if (!selectedSquare || chessState.status !== 'playing') return new Map<string, ChessMove>();
    if (chessMode === 'online' && chessState.turn !== myColor) return new Map<string, ChessMove>();
    if (chessMode === 'ai' && chessState.turn === 'b') return new Map<string, ChessMove>();
    const map = new Map<string, ChessMove>();
    for (const mv of getLegalMoves(chessState, selectedSquare.row, selectedSquare.col)) {
      map.set(`${mv.toRow},${mv.toCol}`, mv);
    }
    return map;
  }, [selectedSquare, chessState, chessMode, myColor]);

  // AI Response
  useEffect(() => {
    if (chessMode !== 'ai' || chessState.status !== 'playing' || chessState.turn !== 'b') return;
    const timer = window.setTimeout(() => {
      const mv = chooseBestAiMove(chessState);
      if (mv) {
        setChessState((prev) => finalizeChessMove(applyRawChessMove(prev, mv)));
      }
    }, 360);
    return () => window.clearTimeout(timer);
  }, [chessMode, chessState]);

  // Connect WebSocket for Online Chess
  const ensureChessWs = (onOpenSend?: () => void) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      onOpenSend?.();
      return;
    }
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${window.location.host}/ws/chess`);
    wsRef.current = ws;
    ws.onopen = () => {
      setWsConnected(true);
      onOpenSend?.();
    };
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data) as {
          type?: string;
          code?: string;
          yourColor?: PieceColor;
          whiteName?: string | null;
          blackName?: string | null;
          state?: ChessState;
          notice?: string;
          message?: string;
        };
        if (msg.type === 'room_state' && msg.state) {
          setRoomCode(msg.code || '');
          if (msg.yourColor) setMyColor(msg.yourColor);
          if (msg.whiteName) setWhiteName(msg.whiteName);
          if (msg.blackName) setBlackName(msg.blackName);
          setChessState(msg.state);
          if (msg.notice) setOnlineNotice(msg.notice);
        } else if (msg.type === 'error' && msg.message) {
          setOnlineNotice(msg.message);
        }
      } catch {
        // ignore
      }
    };
    ws.onclose = () => setWsConnected(false);
  };

  useEffect(() => {
    if (initialRoomCode) {
      const cleanCode = initialRoomCode.trim().toUpperCase();
      if (initialGameType === 'chess') {
        setActiveTab('chess');
        setChessMode('online');
        setJoinInput(cleanCode);
        ensureChessWs(() => {
          wsRef.current?.send(
            JSON.stringify({
              type: 'join_room',
              code: cleanCode,
              playerName: playerDisplayName || 'لاعب',
            })
          );
        });
      } else {
        setActiveTab('online_arena');
        setArcadeJoinCode(cleanCode);
        ensureArcadeWs(() => {
          arcadeWsRef.current?.send(
            JSON.stringify({
              type: 'join_room',
              code: cleanCode,
              playerName: playerDisplayName || 'لاعب',
            })
          );
        });
      }
    }
    return () => {
      wsRef.current?.close();
      arcadeWsRef.current?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialRoomCode, initialGameType]);

  const executeChessMove = (mv: ChessMove) => {
    const piece = chessState.board[mv.fromRow][mv.fromCol];
    if (piece?.type === 'p' && (mv.toRow === 0 || mv.toRow === 7) && !mv.promotion) {
      setPromotionPending(mv);
      return;
    }
    setSelectedSquare(null);
    setPromotionPending(null);
    if (chessMode === 'online') {
      wsRef.current?.send(JSON.stringify({ type: 'make_move', move: mv }));
    } else {
      setChessState((prev) => finalizeChessMove(applyRawChessMove(prev, mv)));
    }
  };

  const handleSquareClick = (r: number, c: number) => {
    if (chessState.status !== 'playing') return;
    if (chessMode === 'online' && chessState.turn !== myColor) return;
    if (chessMode === 'ai' && chessState.turn === 'b') return;

    const mv = legalTargets.get(`${r},${c}`);
    if (mv) {
      executeChessMove(mv);
      return;
    }
    const piece = chessState.board[r][c];
    if (piece && piece.color === chessState.turn) {
      setSelectedSquare({ row: r, col: c });
    } else {
      setSelectedSquare(null);
    }
  };


  // --- PUZZLE STATE ---
  const [puzzleSize, setPuzzleSize] = useState<3 | 4>(3);
  const [puzzleTiles, setPuzzleTiles] = useState<number[]>(() => createSolvablePuzzle(3));
  const [puzzleMoves, setPuzzleMoves] = useState(0);
  const [puzzleSeconds, setPuzzleSeconds] = useState(0);
  const isPuzzleSolved = useMemo(() => {
    for (let i = 0; i < puzzleTiles.length - 1; i++) {
      if (puzzleTiles[i] !== i + 1) return false;
    }
    return puzzleTiles[puzzleTiles.length - 1] === 0;
  }, [puzzleTiles]);

  useEffect(() => {
    if (activeTab !== 'puzzle' || isPuzzleSolved) return;
    const t = window.setInterval(() => setPuzzleSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [activeTab, isPuzzleSolved]);

  const handlePuzzleTileClick = (idx: number) => {
    if (isPuzzleSolved) return;
    const blank = puzzleTiles.indexOf(0);
    const r1 = Math.floor(idx / puzzleSize);
    const c1 = idx % puzzleSize;
    const r2 = Math.floor(blank / puzzleSize);
    const c2 = blank % puzzleSize;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1) {
      const next = [...puzzleTiles];
      [next[idx], next[blank]] = [next[blank], next[idx]];
      setPuzzleTiles(next);
      setPuzzleMoves((m) => m + 1);
    }
  };

  // --- SHAPE & COLOR SORT STATE ---
  const [sortLevel, setSortLevel] = useState(1);
  const [sortTubes, setSortTubes] = useState<number[][]>(() => createDeterministicSortLevel(1));
  const [sortHistory, setSortHistory] = useState<number[][][]>([]);
  const [selectedTube, setSelectedTube] = useState<number | null>(null);
  const [extraTubeUsed, setExtraTubeUsed] = useState(false);

  const isSortSolved = useMemo(() => {
    return sortTubes.every((t) => t.length === 0 || (t.length === 4 && t.every((v) => v === t[0])));
  }, [sortTubes]);

  const loadSortLevel = (lvl: number) => {
    setSortLevel(lvl);
    setSortTubes(createDeterministicSortLevel(lvl));
    setSortHistory([]);
    setSelectedTube(null);
    setExtraTubeUsed(false);
  };

  const handleTubeClick = (idx: number) => {
    if (isSortSolved) return;
    if (selectedTube === null) {
      if (sortTubes[idx].length > 0) setSelectedTube(idx);
      return;
    }
    if (selectedTube === idx) {
      setSelectedTube(null);
      return;
    }
    const src = sortTubes[selectedTube];
    const dst = sortTubes[idx];
    if (src.length === 0 || dst.length >= 4) {
      setSelectedTube(null);
      return;
    }
    const topColor = src[src.length - 1];
    if (dst.length > 0 && dst[dst.length - 1] !== topColor) {
      setSelectedTube(idx);
      return;
    }
    // Pour matching top run cleanly
    const nextTubes = sortTubes.map((t) => [...t]);
    setSortHistory((prev) => [...prev.slice(-20), sortTubes.map((t) => [...t])]);
    while (
      nextTubes[selectedTube].length > 0 &&
      nextTubes[selectedTube][nextTubes[selectedTube].length - 1] === topColor &&
      nextTubes[idx].length < 4
    ) {
      const moved = nextTubes[selectedTube].pop()!;
      nextTubes[idx].push(moved);
    }
    setSortTubes(nextTubes);
    setSelectedTube(null);
  };

  // --- MEMORY GAME STATE ---
  const [memPairCount, setMemPairCount] = useState<6 | 8 | 12>(8);
  const [memDeck, setMemDeck] = useState<MemoryCardItem[]>(() => createMemoryDeck(8));
  const [memFlipped, setMemFlipped] = useState<number[]>([]);
  const [memMatched, setMemMatched] = useState<string[]>([]);
  const [memMoves, setMemMoves] = useState(0);
  const [memSeconds, setMemSeconds] = useState(0);

  const isMemWon = memMatched.length === memPairCount;
  useEffect(() => {
    if (activeTab !== 'memory' || isMemWon) return;
    const t = window.setInterval(() => setMemSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [activeTab, isMemWon]);

  const resetMemoryGame = (count: 6 | 8 | 12 = memPairCount) => {
    setMemPairCount(count);
    setMemDeck(createMemoryDeck(count));
    setMemFlipped([]);
    setMemMatched([]);
    setMemMoves(0);
    setMemSeconds(0);
  };

  const handleMemCardClick = (idx: number) => {
    if (isMemWon || memFlipped.length >= 2) return;
    if (memFlipped.includes(idx) || memMatched.includes(memDeck[idx].pairId)) return;
    const nextFlipped = [...memFlipped, idx];
    setMemFlipped(nextFlipped);
    if (nextFlipped.length === 2) {
      setMemMoves((m) => m + 1);
      const [i1, i2] = nextFlipped;
      if (memDeck[i1].pairId === memDeck[i2].pairId) {
        window.setTimeout(() => {
          setMemMatched((prev) => [...prev, memDeck[i1].pairId]);
          setMemFlipped([]);
        }, 320);
      } else {
        window.setTimeout(() => {
          setMemFlipped([]);
        }, 850);
      }
    }
  };

  // --- 2048 GAME STATE ---
  const [g2048Board, setG2048Board] = useState<number[][]>(() => createInitial2048Board());
  const [g2048Score, setG2048Score] = useState(0);
  const [g2048Best, setG2048Best] = useState<number>(() => {
    const raw = localStorage.getItem('maalem_2048_best');
    return raw ? Number(raw) || 0 : 0;
  });
  const [g2048Undo, setG2048Undo] = useState<{ board: number[][]; score: number } | null>(null);
  const touchStart2048Ref = useRef<{ x: number; y: number } | null>(null);

  const perform2048Move = (dir: 'left' | 'right' | 'up' | 'down') => {
    const res = move2048Board(g2048Board, dir);
    if (!res.moved) return;
    setG2048Undo({ board: g2048Board.map((r) => [...r]), score: g2048Score });
    setG2048Board(res.board);
    const nextScore = g2048Score + res.gained;
    setG2048Score(nextScore);
    if (nextScore > g2048Best) {
      setG2048Best(nextScore);
      try {
        localStorage.setItem('maalem_2048_best', String(nextScore));
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    if (activeTab !== 'noor2048') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        perform2048Move('left');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        perform2048Move('right');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        perform2048Move('up');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        perform2048Move('down');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const g2048Has2048 = useMemo(() => g2048Board.some((r) => r.some((v) => v >= 2048)), [g2048Board]);
  const g2048GameOver = useMemo(() => !has2048Moves(g2048Board), [g2048Board]);

  // --- WORD SEARCH STATE (with Pastel Capsule Highlights) ---
  const WORD_SEARCH_PASTEL_COLORS = ['#fecdd3', '#bbf7d0', '#bfdbfe', '#fde68a', '#ddd6fe', '#fed7aa'];
  const [wsLevelIdx, setWsLevelIdx] = useState(0);
  const [wsSelectedCells, setWsSelectedCells] = useState<string[]>([]);
  const [wsFoundWords, setWsFoundWords] = useState<string[]>([]);
  const [wsFoundHighlights, setWsFoundHighlights] = useState<Record<string, string>>({});
  const currentWsLevel = WORD_SEARCH_LEVELS[wsLevelIdx];

  const handleWsCellClick = (r: number, c: number) => {
    const key = `${r},${c}`;
    const nextSel = wsSelectedCells.includes(key)
      ? wsSelectedCells.filter((x) => x !== key)
      : [...wsSelectedCells, key];
    const formed = nextSel
      .map((cell) => {
        const [cr, cc] = cell.split(',').map(Number);
        return currentWsLevel.grid[cr][cc];
      })
      .join('');
    const reversedFormed = formed.split('').reverse().join('');
    const matched = currentWsLevel.words.find(
      (w) => (w === formed || w === reversedFormed) && !wsFoundWords.includes(w)
    );
    if (matched) {
      const color = WORD_SEARCH_PASTEL_COLORS[wsFoundWords.length % WORD_SEARCH_PASTEL_COLORS.length];
      setWsFoundWords((prev) => [...prev, matched]);
      setWsFoundHighlights((prev) => {
        const next = { ...prev };
        nextSel.forEach((cellKey) => {
          next[cellKey] = color;
        });
        return next;
      });
      setWsSelectedCells([]);
      playTasbeehTap();
    } else {
      setWsSelectedCells(nextSel);
    }
  };

  const handleWsHintReveal = () => {
    const nextTarget = currentWsLevel.words.find((w) => !wsFoundWords.includes(w));
    if (!nextTarget) return;
    const g = currentWsLevel.grid;
    const rows = g.length;
    const cols = g[0].length;
    for (let r = 0; r < rows; r++) {
      const rowStr = g[r].join('');
      const idx = rowStr.indexOf(nextTarget);
      if (idx !== -1) {
        const cells = Array.from({ length: nextTarget.length }, (_, k) => `${r},${idx + k}`);
        const color = WORD_SEARCH_PASTEL_COLORS[wsFoundWords.length % WORD_SEARCH_PASTEL_COLORS.length];
        setWsFoundWords((prev) => [...prev, nextTarget]);
        setWsFoundHighlights((prev) => {
          const next = { ...prev };
          cells.forEach((ck) => {
            next[ck] = color;
          });
          return next;
        });
        setWsSelectedCells([]);
        return;
      }
    }
    for (let c = 0; c < cols; c++) {
      const colStr = g.map((row) => row[c]).join('');
      const idx = colStr.indexOf(nextTarget);
      if (idx !== -1) {
        const cells = Array.from({ length: nextTarget.length }, (_, k) => `${idx + k},${c}`);
        const color = WORD_SEARCH_PASTEL_COLORS[wsFoundWords.length % WORD_SEARCH_PASTEL_COLORS.length];
        setWsFoundWords((prev) => [...prev, nextTarget]);
        setWsFoundHighlights((prev) => {
          const next = { ...prev };
          cells.forEach((ck) => {
            next[ck] = color;
          });
          return next;
        });
        setWsSelectedCells([]);
        return;
      }
    }
  };

  // --- CHECKERS STATE ---
  const [checkersBoard, setCheckersBoard] = useState<CheckerPiece[][]>(createInitialCheckersBoard);
  const [checkersTurn, setCheckersTurn] = useState<'w' | 'b'>('w');
  const [checkersMode, setCheckersMode] = useState<'ai' | 'local'>('ai');
  const [checkersSel, setCheckersSel] = useState<{ row: number; col: number } | null>(null);

  const validCheckerMoves = useMemo(() => getAllCheckerMoves(checkersBoard, checkersTurn), [checkersBoard, checkersTurn]);
  const checkersWinner = useMemo<'w' | 'b' | null>(() => {
    if (validCheckerMoves.length === 0) return checkersTurn === 'w' ? 'b' : 'w';
    let hasW = false;
    let hasB = false;
    for (const row of checkersBoard) {
      for (const cell of row) {
        if (cell?.color === 'w') hasW = true;
        if (cell?.color === 'b') hasB = true;
      }
    }
    if (!hasW) return 'b';
    if (!hasB) return 'w';
    return null;
  }, [checkersBoard, checkersTurn, validCheckerMoves]);

  useEffect(() => {
    if (activeTab !== 'checkers' || checkersMode !== 'ai' || checkersTurn !== 'b' || checkersWinner) return;
    const timer = window.setTimeout(() => {
      const moves = getAllCheckerMoves(checkersBoard, 'b');
      if (moves.length === 0) return;
      const cap = moves.find((m) => Boolean(m.capture));
      const chosen = cap || moves[Math.floor(Math.random() * moves.length)];
      setCheckersBoard((prev) => applyCheckerMove(prev, chosen));
      setCheckersTurn('w');
      setCheckersSel(null);
    }, 420);
    return () => window.clearTimeout(timer);
  }, [activeTab, checkersMode, checkersTurn, checkersBoard, checkersWinner]);

  const handleCheckerSquareClick = (r: number, c: number) => {
    if (checkersWinner) return;
    if (checkersMode === 'ai' && checkersTurn === 'b') return;
    const move = validCheckerMoves.find(
      (m) => checkersSel && m.fromRow === checkersSel.row && m.fromCol === checkersSel.col && m.toRow === r && m.toCol === c
    );
    if (move) {
      setCheckersBoard((prev) => applyCheckerMove(prev, move));
      setCheckersTurn((t) => (t === 'w' ? 'b' : 'w'));
      setCheckersSel(null);
      return;
    }
    const piece = checkersBoard[r][c];
    if (piece && piece.color === checkersTurn) {
      setCheckersSel({ row: r, col: c });
    } else {
      setCheckersSel(null);
    }
  };

  // --- UNIFIED BOARD THEME RESOLUTION (6 Themes Global + Per-Game) & CHESS SIZE ---
  const [chessPieceStyle, setChessPieceStyle] = useState<ChessPieceStyle>(() => {
    const saved = localStorage.getItem('maalem_chess_piece_style');
    return (saved || 'classic_wood') as ChessPieceStyle;
  });
  const [chessBoardSizePx, setChessBoardSizePx] = useState<number>(() => {
    const saved = Number(localStorage.getItem('maalem_chess_board_size') || '480');
    return Number.isFinite(saved) && saved >= 280 && saved <= 680 ? saved : 480;
  });
  const [chessBoardFullWidth, setChessBoardFullWidth] = useState<boolean>(() => {
    return localStorage.getItem('maalem_chess_board_full') === 'true';
  });

  const [gameZoomScale, setGameZoomScale] = useState<1 | 1.15 | 1.3>(() => {
    const saved = Number(localStorage.getItem('maalem_games_zoom') || '1');
    return saved === 1.15 || saved === 1.3 ? saved : 1;
  });
  const [gameTheaterMode, setGameTheaterMode] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('maalem_chess_piece_style', chessPieceStyle);
      localStorage.setItem('maalem_chess_board_size', String(chessBoardSizePx));
      localStorage.setItem('maalem_chess_board_full', String(chessBoardFullWidth));
      localStorage.setItem('maalem_games_zoom', String(gameZoomScale));
    } catch {
      // ignore storage errors
    }
  }, [chessPieceStyle, chessBoardSizePx, chessBoardFullWidth, gameZoomScale]);

  const effectiveChessThemeId: GameBoardThemeId = boardThemesMap.chess || boardThemesMap.global;
  const effectiveCheckersThemeId: GameBoardThemeId = boardThemesMap.checkers || boardThemesMap.global;
  const effectiveBackgammonThemeId: GameBoardThemeId = boardThemesMap.backgammon || boardThemesMap.global;
  const effectiveLudoThemeId: GameBoardThemeId = boardThemesMap.ludo || boardThemesMap.global;

  const activeChessTheme = GAME_BOARD_THEMES[effectiveChessThemeId] || GAME_BOARD_THEMES.walnut_maple;
  const activeCheckersTheme = GAME_BOARD_THEMES[effectiveCheckersThemeId] || GAME_BOARD_THEMES.walnut_maple;

  return (
    <div className="space-y-6 pb-8">
      <IslamicChallenge2027Lab />
      {/* Header + Customizable Game Tabs + 6-Theme Control */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 shadow-[var(--shadow-card)] space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center shrink-0">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-serif-arabic text-[var(--text-primary)]">
                {language === 'ar' ? 'صالة الألعاب ثلاثية الأبعاد والذكاء' : '3D Board & Intelligence Games Arcade'}
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                {language === 'ar'
                  ? '١٨ لعبة وساحة أونلاين مع الأصدقاء: الشطرنج، الداما، اللودو والنرد، الطاولة، الكلمة السرية، الكلمات المتقاطعة، وتحطيم الكلمات.'
                  : '18 complete 3D & strategy games + live friend rooms over WebSocket.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Compact Zoom & Theater Fullscreen Toolbar next to Sound FX */}
            <div className="inline-flex items-center gap-1 px-1.5 py-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]">
              <ZoomIn className="w-3.5 h-3.5 text-[var(--accent-primary)] mx-1" />
              {([1, 1.15, 1.3] as const).map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setGameZoomScale(z)}
                  className="min-h-[34px] px-2 rounded-lg text-[11px] font-bold transition cursor-pointer"
                  style={{
                    backgroundColor: gameZoomScale === z ? 'var(--accent-primary)' : 'transparent',
                    color: gameZoomScale === z ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  }}
                >
                  {Math.round(z * 100)}%
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setGameTheaterMode((v) => {
                    const next = !v;
                    try {
                      (window as unknown as { ZadDisplayBridge?: { setFullscreen?: (e: boolean) => void } })
                        .ZadDisplayBridge?.setFullscreen?.(next);
                    } catch {
                      // ignore webview bridge errors
                    }
                    return next;
                  });
                }}
                className="min-h-[34px] px-2 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer"
                style={{
                  backgroundColor: gameTheaterMode ? 'var(--accent-gold)' : 'transparent',
                  color: gameTheaterMode ? '#FFFFFF' : 'var(--text-primary)',
                }}
                title={language === 'ar' ? 'توسيع ساحة اللعب' : 'Toggle Arcade Theater'}
              >
                {gameTheaterMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{gameTheaterMode ? 'تصغير' : 'ملء الشاشة'}</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !arcadeSoundOn;
                setArcadeSoundOn(next);
                setGlobalArcadeSoundEnabled(next);
              }}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
              style={{
                backgroundColor: arcadeSoundOn ? 'rgba(16,185,129,0.16)' : 'var(--bg-surface-alt)',
                color: arcadeSoundOn ? '#059669' : 'var(--text-secondary)',
                borderColor: arcadeSoundOn ? '#10b981' : 'var(--border-subtle)',
              }}
            >
              {arcadeSoundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{arcadeSoundOn ? 'الأصوات الحقيقية: مفعلة' : 'الأصوات: صامت'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowThemePanel((v) => !v);
                setShowTabCustomizer(false);
              }}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition"
              style={{
                backgroundColor: showThemePanel ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: showThemePanel ? 'var(--accent-contrast)' : 'var(--text-primary)',
                borderColor: showThemePanel ? 'var(--accent-primary)' : 'var(--border-subtle)',
              }}
            >
              <Palette className="w-4 h-4" />
              <span>ألوان اللوحات (٦ ثيمات)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowTabCustomizer((v) => !v);
                setShowThemePanel(false);
              }}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition"
              style={{
                backgroundColor: showTabCustomizer ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: showTabCustomizer ? 'var(--accent-contrast)' : 'var(--text-primary)',
                borderColor: showTabCustomizer ? 'var(--accent-primary)' : 'var(--border-subtle)',
              }}
            >
              <Settings2 className="w-4 h-4" />
              <span>تخصيص وتنظيم الألعاب</span>
            </button>
          </div>
        </div>

        {/* Unified 6-Theme Selector (Global & Per-Game Override) */}
        {showThemePanel && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--text-primary)]">
                اختر الثيم العام لكل اللوحات أو خصّص لعبة محددة:
              </span>
              <button
                type="button"
                onClick={() => setBoardThemesMap({ global: 'walnut_maple' })}
                className="text-xs font-bold text-[var(--accent-primary)] underline"
              >
                إعادة الافتراضي
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(GAME_BOARD_THEMES) as GameBoardThemeId[]).map((tid) => {
                const th = GAME_BOARD_THEMES[tid];
                const active = boardThemesMap.global === tid;
                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => setBoardThemesMap((prev) => ({ ...prev, global: tid }))}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-2 transition"
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      color: active ? 'var(--accent-primary)' : 'var(--text-primary)',
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    }}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-sm border border-black/25 shrink-0"
                      style={{ background: th.darkSq }}
                    />
                    <span>{th.name}</span>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-[var(--border-subtle)]">
              {(
                [
                  { key: 'chess', label: 'الشطرنج' },
                  { key: 'checkers', label: 'الداما' },
                  { key: 'backgammon', label: 'الطاولة' },
                  { key: 'ludo', label: 'اللودو' },
                ] as const
              ).map((g) => (
                <div key={g.key} className="space-y-1">
                  <label className="text-[11px] font-bold text-[var(--text-muted)] block">
                    تخصيص {g.label}:
                  </label>
                  <select
                    value={boardThemesMap[g.key] || 'follow_global'}
                    onChange={(e) => {
                      const val = e.target.value;
                      setBoardThemesMap((prev) => ({
                        ...prev,
                        [g.key]: val === 'follow_global' ? undefined : (val as GameBoardThemeId),
                      }));
                    }}
                    className="w-full min-h-[38px] px-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold"
                  >
                    <option value="follow_global">اتباع الثيم العام ({GAME_BOARD_THEMES[boardThemesMap.global].name})</option>
                    {(Object.keys(GAME_BOARD_THEMES) as GameBoardThemeId[]).map((tid) => (
                      <option key={tid} value={tid}>
                        {GAME_BOARD_THEMES[tid].name}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Customizable Tabs Manager (Hide / Show / Reorder) */}
        {showTabCustomizer && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--text-primary)]">
                إخفاء أو إظهار الألعاب وإعادة ترتيبها في الشريط ({formatDigits(visibleTabs.length)} ظاهرة):
              </span>
              <button
                type="button"
                onClick={() =>
                  setTabsConfig({ order: ALL_ARCADE_TABS.map((t) => t.id), hidden: [] })
                }
                className="min-h-[36px] px-3 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)] text-xs font-bold"
              >
                استعادة الكل
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-64 overflow-y-auto">
              {tabsConfig.order.map((id, idx) => {
                const meta = ALL_ARCADE_TABS.find((t) => t.id === id);
                if (!meta) return null;
                const isHidden = tabsConfig.hidden.includes(id);
                return (
                  <div
                    key={id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className={`font-bold truncate ${isHidden ? 'opacity-45 line-through' : ''}`}>
                      {meta.label}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveTabOrder(id, -1)}
                        className="p-1.5 rounded-lg bg-[var(--bg-surface-alt)] disabled:opacity-30"
                        title="تقديم"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === tabsConfig.order.length - 1}
                        onClick={() => moveTabOrder(id, 1)}
                        className="p-1.5 rounded-lg bg-[var(--bg-surface-alt)] disabled:opacity-30"
                        title="تأخير"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleTabVisibility(id)}
                        className="p-1.5 rounded-lg bg-[var(--bg-surface-alt)]"
                        title={isHidden ? 'إظهار' : 'إخفاء'}
                      >
                        {isHidden ? (
                          <EyeOff className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        ) : (
                          <Eye className="w-3.5 h-3.5 text-emerald-600" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {showGamesMenu ? (
          <div className="space-y-3">
            {/* Search & Quick Resume Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <div
                className="relative flex-1 flex items-center rounded-2xl border px-3"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <Search className="w-4 h-4 shrink-0 opacity-60" />
                <input
                  type="search"
                  value={arcadeQuery}
                  onChange={(e) => setArcadeQuery(e.target.value)}
                  placeholder={`ابحث بين ${formatDigits(visibleTabs.length)} لعبة (شطرنج، كلمات، دومينو، سودوكو...)`}
                  className="w-full min-h-[40px] bg-transparent px-2 text-xs font-bold outline-none"
                  style={{ color: 'var(--text-primary)' }}
                />
              </div>
              {lastPlayedId && (() => {
                const lastMeta = visibleTabs.find((t) => t.id === lastPlayedId);
                if (!lastMeta) return null;
                return (
                  <button
                    type="button"
                    onClick={() => launchArcadeGame(lastMeta.id)}
                    className="shrink-0 min-h-[40px] px-3.5 rounded-2xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 border cursor-pointer active:scale-95 transition"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent-primary)',
                      borderColor: 'var(--accent-primary)',
                    }}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>تابع: {language === 'fr' && lastMeta.labelFr ? lastMeta.labelFr : lastMeta.label}</span>
                  </button>
                );
              })()}
            </div>

            {/* Upgraded Game Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {filteredArcadeTabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => launchArcadeGame(tab.id)}
                    className="min-h-[60px] px-3 py-3 rounded-2xl text-xs sm:text-sm font-bold border inline-flex flex-col items-center justify-center gap-1.5 transition hover:scale-[1.02] hover:shadow-md cursor-pointer active:scale-95"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                      color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    }}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span className="truncate max-w-full">{language === 'fr' && tab.labelFr ? tab.labelFr : tab.label}</span>
                  </button>
                );
              })}
            </div>
            {filteredArcadeTabs.length === 0 && (
              <div className="text-center text-xs py-6 opacity-75">
                لا توجد لعبة مطابقة للبحث «{arcadeQuery}».
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setShowGamesMenu(true);
                scrollToViewportTop();
              }}
              className="min-h-[42px] px-4 py-1.5 rounded-2xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-xs"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-contrast)',
              }}
            >
              <ArrowRight className="w-4 h-4" />
              <span>{language === 'fr' ? 'Tous les jeux (32)' : 'العودة لجميع الألعاب (٣٢)'}</span>
            </button>

            <span
              className="px-3.5 py-1.5 rounded-xl text-xs font-extrabold border"
              style={{
                backgroundColor: 'var(--gold-soft)',
                color: 'var(--accent-gold)',
                borderColor: 'var(--accent-gold)',
              }}
            >
              {(() => {
                const cur = ALL_ARCADE_TABS.find((t) => t.id === activeTab);
                return cur ? (language === 'fr' && cur.labelFr ? cur.labelFr : cur.label) : '';
              })()}
            </span>
          </div>
        )}
      </section>

      <div
        className={
          gameTheaterMode
            ? 'fixed inset-0 z-50 overflow-y-auto p-3 sm:p-6 bg-[var(--bg-page)] space-y-5'
            : 'space-y-6'
        }
        style={gameZoomScale !== 1 ? { zoom: gameZoomScale } : undefined}
      >
      {gameTheaterMode && (
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
          <span className="text-xs font-bold text-[var(--accent-primary)]">وضع توسيع صالة الألعاب</span>
          <button
            type="button"
            onClick={() => setGameTheaterMode(false)}
            className="min-h-[34px] px-3 rounded-xl bg-rose-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span>خروج من التوسيع</span>
          </button>
        </div>
      )}
      {!showGamesMenu && activeTab === 'online_arena' && (
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Wifi className="w-5 h-5 text-[var(--accent-primary)]" />
                <span>الغرف الجماعية المباشرة مع الأصدقاء (اللعب عبر الشبكة)</span>
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                أنشئ غرفة خاصة برمز فوري وأرسل رابط الدعوة لصديقك للعب المباشر، أو ادخل في مواجهة سريعة.
              </p>
            </div>
            <span className={`text-xs font-bold ${arcadeWsConnected ? 'text-emerald-600' : 'text-[var(--text-muted)]'}`}>
              {arcadeWsConnected ? 'متصل بخادم الألعاب' : 'جاهز للاتصال'}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Lobby & Invite Controls */}
            <div className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-4 space-y-3">
              <div className="text-xs font-bold text-[var(--text-muted)]">نوع المواجهة المباشرة:</div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'dice_board', label: 'سباق النرد واللودو' },
                    { id: 'tictactoe', label: 'إكس أو المباشرة' },
                    { id: 'quiz_duel', label: 'تحدي الأسئلة الدينية' },
                    { id: 'word_duel', label: 'تخمين الكلمة السرية' },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setArcadeGameKind(g.id)}
                    className="min-h-[40px] px-2.5 py-1.5 rounded-xl text-xs font-bold border transition"
                    style={{
                      backgroundColor: arcadeGameKind === g.id ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: arcadeGameKind === g.id ? 'var(--accent-contrast)' : 'var(--text-primary)',
                      borderColor: arcadeGameKind === g.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    }}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    ensureArcadeWs(() =>
                      arcadeWsRef.current?.send(
                        JSON.stringify({
                          type: 'create_room',
                          gameType: arcadeGameKind,
                          playerName: playerDisplayName || 'لاعب',
                        })
                      )
                    )
                  }
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <Share2 className="w-4 h-4" />
                  <span>إنشاء غرفة لدعوة صديق</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    ensureArcadeWs(() =>
                      arcadeWsRef.current?.send(
                        JSON.stringify({
                          type: 'quick_match',
                          gameType: arcadeGameKind,
                          playerName: playerDisplayName || 'لاعب',
                        })
                      )
                    )
                  }
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-[var(--accent-primary)] bg-[var(--bg-surface)] text-[var(--accent-primary)] text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <Users className="w-4 h-4" />
                  <span>منافسة عشوائية</span>
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={arcadeJoinCode}
                  onChange={(e) => setArcadeJoinCode(e.target.value.toUpperCase())}
                  placeholder="أدخل رمز الغرفة (6 أحرف)..."
                  maxLength={8}
                  className="flex-1 min-h-[42px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold uppercase"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!arcadeJoinCode.trim()) return;
                    ensureArcadeWs(() =>
                      arcadeWsRef.current?.send(
                        JSON.stringify({
                          type: 'join_room',
                          code: arcadeJoinCode.trim(),
                          playerName: playerDisplayName || 'لاعب',
                        })
                      )
                    );
                  }}
                  className="min-h-[42px] px-4 rounded-xl bg-[var(--accent-gold)] text-white text-xs font-bold"
                >
                  انضمام
                </button>
              </div>

              {arcadeRoom && (
                <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      رمز الغرفة:{' '}
                      <strong className="text-[var(--accent-gold)] tracking-widest text-sm">{arcadeRoom.code}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyInviteLink(arcadeRoom.code, arcadeRoom.gameType)}
                      className="min-h-[34px] px-3 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)] font-bold inline-flex items-center gap-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedInvite ? 'تم نسخ رابط الدعوة!' : 'نسخ ومشاركة رابط الدعوة'}</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-3 text-[11px] font-bold">
                    {arcadeRoom.players.map((pl) => (
                      <span key={pl.slot} className="text-[var(--text-primary)]">
                        {pl.slot === arcadeRoom.yourSlot ? `${pl.name} (أنت)` : pl.name}: {formatDigits(pl.score)} نقطة
                      </span>
                    ))}
                    {arcadeRoom.players.length < 2 && (
                      <span className="text-[var(--text-muted)]">في انتظار انضمام الصديق...</span>
                    )}
                  </div>
                  {arcadeRoom.status === 'finished' && (
                    <button
                      type="button"
                      onClick={() => arcadeWsRef.current?.send(JSON.stringify({ type: 'rematch' }))}
                      className="w-full min-h-[38px] rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-bold"
                    >
                      جولة جديدة (Rematch)
                    </button>
                  )}
                </div>
              )}

              {arcadeNotice && (
                <div className="text-xs font-bold text-[var(--accent-primary)]">{arcadeNotice}</div>
              )}

              {/* In-Room Live Chat */}
              {arcadeRoom && (
                <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3 space-y-2">
                  <div className="text-xs font-bold text-[var(--text-muted)] flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>دردشة الغرفة</span>
                  </div>
                  <div className="max-h-32 overflow-y-auto space-y-1 text-xs">
                    {arcadeRoom.chatMessages.length === 0 ? (
                      <p className="text-[var(--text-muted)]">ألقِ التحية على منافسك...</p>
                    ) : (
                      arcadeRoom.chatMessages.map((cm, i) => (
                        <div key={i} className="bg-[var(--bg-surface-alt)] rounded-lg px-2.5 py-1">
                          <strong className="text-[var(--accent-primary)]">{cm.sender}: </strong>
                          <span>{cm.text}</span>
                        </div>
                      ))
                    )}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!arcadeChatText.trim()) return;
                      arcadeWsRef.current?.send(
                        JSON.stringify({ type: 'room_chat', chatText: arcadeChatText.trim() })
                      );
                      setArcadeChatText('');
                    }}
                    className="flex gap-1.5"
                  >
                    <input
                      type="text"
                      value={arcadeChatText}
                      onChange={(e) => setArcadeChatText(e.target.value)}
                      placeholder="رسالة سريعة..."
                      className="flex-1 min-h-[36px] px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs"
                    />
                    <button
                      type="submit"
                      className="min-h-[36px] px-3 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                      aria-label="إرسال"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* Live Authoritative Game Board Area */}
            <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-4 sm:p-5 space-y-4">
              {!arcadeRoom ? (
                <div className="py-12 text-center space-y-3">
                  <Trophy className="w-12 h-12 mx-auto text-[var(--accent-gold)] opacity-80" />
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    أنشئ غرفة أو ادخل رمز غرفة للبدء باللعب المباشر مع صديقك
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    جميع الحركات والنرد والنتائج تتم مزامنتها فورياً عبر خادم اللعب.
                  </p>
                </div>
              ) : arcadeRoom.gameType === 'tictactoe' ? (
                <div className="space-y-4 text-center">
                  <div className="text-xs font-bold text-[var(--accent-primary)]">
                    {arcadeRoom.status === 'waiting'
                      ? 'في انتظار انضمام اللاعب الثاني...'
                      : arcadeRoom.status === 'finished'
                      ? arcadeRoom.winnerSlot === 'draw'
                        ? 'انتهت الجولة بالتعادل!'
                        : arcadeRoom.winnerSlot === arcadeRoom.yourSlot
                        ? 'مبارك! فزت بالجولة!'
                        : 'انتهت الجولة لصالح منافسك!'
                      : arcadeRoom.turnSlot === arcadeRoom.yourSlot
                      ? `دورك الآن (${arcadeRoom.yourSlot === 0 ? 'X' : 'O'})`
                      : 'دور المنافس...'}
                  </div>
                  <div className="grid grid-cols-3 gap-2.5 max-w-[270px] mx-auto" dir="ltr">
                    {arcadeRoom.tttBoard.map((cell, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={
                          arcadeRoom.status !== 'playing' ||
                          arcadeRoom.turnSlot !== arcadeRoom.yourSlot ||
                          cell !== null
                        }
                        onClick={() =>
                          arcadeWsRef.current?.send(
                            JSON.stringify({ type: 'ttt_move', cellIndex: idx })
                          )
                        }
                        className="aspect-square rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-3xl font-bold flex items-center justify-center shadow-sm"
                        style={{
                          color: cell === 0 ? 'var(--accent-primary)' : 'var(--accent-gold)',
                        }}
                      >
                        {cell === 0 ? '✕' : cell === 1 ? '◯' : ''}
                      </button>
                    ))}
                  </div>
                </div>
              ) : arcadeRoom.gameType === 'dice_board' ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                    <span className="text-[var(--accent-primary)]">
                      {arcadeRoom.status === 'waiting'
                        ? 'في انتظار انضمام اللاعب الثاني...'
                        : arcadeRoom.status === 'finished'
                        ? arcadeRoom.winnerSlot === arcadeRoom.yourSlot
                          ? 'فزت بسباق النرد!'
                          : 'أنهى منافسك السباق قبلك!'
                        : arcadeRoom.turnSlot === arcadeRoom.yourSlot
                        ? arcadeRoom.dicePhase === 'roll'
                          ? 'دورك: ارمِ النرد الذهبي!'
                          : `نتيجة النرد ${formatDigits(arcadeRoom.diceLastRoll)} — اختر قطعة لتحريكها`
                        : 'دور المنافس...'}
                    </span>
                    <span className="text-[var(--text-muted)]">الهدف: وصول ٣ قطع للخانة ٢٨</span>
                  </div>

                  {/* Interactive 3D Center Die */}
                  <div className="flex items-center justify-center py-2">
                    <button
                      type="button"
                      disabled={
                        arcadeRoom.status !== 'playing' ||
                        arcadeRoom.turnSlot !== arcadeRoom.yourSlot ||
                        arcadeRoom.dicePhase !== 'roll'
                      }
                      onClick={() =>
                        arcadeWsRef.current?.send(JSON.stringify({ type: 'roll_dice' }))
                      }
                      className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-md disabled:opacity-60 flex flex-col items-center gap-1.5"
                    >
                      <Die3DSvg value={arcadeRoom.diceLastRoll || 1} size={56} gold />
                      <span className="text-[11px] font-bold">رمي النرد</span>
                    </button>
                  </div>

                  {/* Players 3-Token Track Visualization */}
                  <div className="space-y-3">
                    {([0, 1] as const).map((slotIdx) => {
                      const tokens = arcadeRoom.diceTokens[slotIdx] || [0, 0, 0];
                      const isMine = slotIdx === arcadeRoom.yourSlot;
                      const pName =
                        arcadeRoom.players.find((p) => p.slot === slotIdx)?.name ||
                        `اللاعب ${slotIdx + 1}`;
                      return (
                        <div
                          key={slotIdx}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2"
                        >
                          <div className="text-xs font-bold flex items-center justify-between">
                            <span>
                              {pName} {isMine ? '(أنت)' : ''}
                            </span>
                            <span className="text-[var(--text-muted)]">
                              وصلت للبيت: {formatDigits(tokens.filter((t) => t === 28).length)} / ٣
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            {tokens.map((pos, tIdx) => {
                              const movable =
                                isMine &&
                                arcadeRoom.status === 'playing' &&
                                arcadeRoom.turnSlot === arcadeRoom.yourSlot &&
                                arcadeRoom.dicePhase === 'move' &&
                                pos + arcadeRoom.diceLastRoll <= 28;
                              return (
                                <button
                                  key={tIdx}
                                  type="button"
                                  disabled={!movable}
                                  onClick={() =>
                                    arcadeWsRef.current?.send(
                                      JSON.stringify({ type: 'move_token', tokenIndex: tIdx })
                                    )
                                  }
                                  className="min-h-[44px] px-2 py-2 rounded-xl border text-xs font-bold transition"
                                  style={{
                                    backgroundColor:
                                      pos === 28
                                        ? 'rgba(16,185,129,0.16)'
                                        : movable
                                        ? 'var(--accent-soft)'
                                        : 'var(--bg-surface-alt)',
                                    borderColor: movable ? 'var(--accent-primary)' : 'var(--border-subtle)',
                                  }}
                                >
                                  <div>قطعة {formatDigits(tIdx + 1)}</div>
                                  <div className="text-[11px] tabular-nums">
                                    {pos === 28 ? 'وصلت 🏁' : `${formatDigits(pos)} / ٢٨`}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : arcadeRoom.gameType === 'quiz_duel' ? (
                (() => {
                  const q = GOLD_LADDER_QUESTIONS[arcadeRoom.quizIndex % GOLD_LADDER_QUESTIONS.length];
                  const answered = arcadeRoom.quizAnswers[arcadeRoom.yourSlot] !== undefined;
                  return (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-[var(--accent-gold)]">
                          سؤال {formatDigits(arcadeRoom.quizIndex + 1)} من ٨ · {q.topic}
                        </span>
                        <span>
                          {arcadeRoom.status === 'finished'
                            ? arcadeRoom.winnerSlot === 'draw'
                              ? 'تعادل!'
                              : arcadeRoom.winnerSlot === arcadeRoom.yourSlot
                              ? 'فزت بالتحدي!'
                              : 'فاز المنافس!'
                            : answered
                            ? 'في انتظار إجابة المنافس...'
                            : 'اختر الإجابة الصحيحة'}
                        </span>
                      </div>
                      <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 text-sm font-bold leading-relaxed">
                        {q.question}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {q.options.map((opt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            disabled={arcadeRoom.status !== 'playing' || answered}
                            onClick={() =>
                              arcadeWsRef.current?.send(
                                JSON.stringify({
                                  type: 'quiz_answer',
                                  answerIndex: idx,
                                  isCorrect: idx === q.correctIndex,
                                })
                              )
                            }
                            className="min-h-[46px] px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-start text-xs font-bold disabled:opacity-50"
                          >
                            {formatDigits(idx + 1)}. {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[var(--accent-primary)]">
                      التلميح: {arcadeRoom.wordClue} ({formatDigits(arcadeRoom.wordLength)} أحرف)
                    </span>
                    <span>
                      {arcadeRoom.status === 'finished'
                        ? `الكلمة هي: ${arcadeRoom.wordTarget || ''}`
                        : arcadeRoom.turnSlot === arcadeRoom.yourSlot
                        ? 'دورك في التخمين'
                        : 'دور المنافس...'}
                    </span>
                  </div>
                  <div className="max-h-40 overflow-y-auto space-y-1.5">
                    {arcadeRoom.wordGuesses.map((g, i) => (
                      <div
                        key={i}
                        className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-2 text-xs flex items-center justify-between"
                      >
                        <strong>
                          {g.slot === arcadeRoom.yourSlot ? 'أنت' : 'المنافس'}: {g.word}
                        </strong>
                        <span className="text-[var(--accent-gold)] font-bold">{g.match}</span>
                      </div>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!arcadeWordGuess.trim()) return;
                      arcadeWsRef.current?.send(
                        JSON.stringify({ type: 'word_guess', guessWord: arcadeWordGuess.trim() })
                      );
                      setArcadeWordGuess('');
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={arcadeWordGuess}
                      onChange={(e) => setArcadeWordGuess(e.target.value)}
                      disabled={arcadeRoom.status !== 'playing'}
                      placeholder="اكتب الكلمة المتوقعة..."
                      className="flex-1 min-h-[44px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-bold"
                    />
                    <button
                      type="submit"
                      disabled={arcadeRoom.status !== 'playing'}
                      className="min-h-[44px] px-4 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold disabled:opacity-40"
                    >
                      إرسال
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {!showGamesMenu && (
      <>
      {/* ==================== GAME 1: CHESS ==================== */}
      {activeTab === 'chess' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Board */}
          <div className="lg:col-span-7 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6 shadow-[var(--shadow-card)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                {chessState.status === 'checkmate'
                  ? `كش ملك! الفائز: ${chessState.winner === 'w' ? 'الأبيض' : 'الأسود'}`
                  : chessState.status === 'stalemate' || chessState.status === 'draw'
                  ? 'انتهت المباراة بالتعادل'
                  : chessState.status === 'resigned'
                  ? `فوز ${chessState.winner === 'w' ? 'الأبيض' : 'الأسود'} بالانسحاب`
                  : chessState.status === 'waiting'
                  ? 'في انتظار انضمام الخصم إلى الغرفة...'
                  : `الدور الآن: ${chessState.turn === 'w' ? 'الأبيض (♔)' : 'الأسود (♚)'}${chessState.inCheck ? ' — كش ملك!' : ''}`}
              </div>
              {chessMode !== 'online' && (
                <button
                  type="button"
                  onClick={() => {
                    setChessState(createInitialChessState());
                    setSelectedSquare(null);
                  }}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>مباراة جديدة</span>
                </button>
              )}
            </div>

            {/* Chessboard Size, Board Theme & Piece Style Controls */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/75 p-3 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[var(--text-primary)]">
                  حجم ومقاس اللوحة ({chessBoardFullWidth ? 'ملء العرض' : `${formatDigits(chessBoardSizePx)} px`})
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { label: 'صغير', px: 320, full: false },
                    { label: 'متوسط', px: 460, full: false },
                    { label: 'كبير', px: 580, full: false },
                    { label: 'كامل', px: 640, full: true },
                  ].map((preset) => {
                    const active = preset.full
                      ? chessBoardFullWidth
                      : !chessBoardFullWidth && Math.abs(chessBoardSizePx - preset.px) <= 15;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setChessBoardFullWidth(preset.full);
                          setChessBoardSizePx(preset.px);
                        }}
                        className={`px-2.5 py-1 rounded-lg font-bold border transition ${
                          active
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-[var(--accent-primary)]'
                            : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <input
                type="range"
                min={280}
                max={660}
                step={10}
                value={chessBoardSizePx}
                onChange={(e) => {
                  setChessBoardFullWidth(false);
                  setChessBoardSizePx(Number(e.target.value));
                }}
                aria-label="مقاس لوحة الشطرنج"
                className="w-full accent-[var(--accent-primary)] cursor-pointer"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-[var(--text-muted)]">ثيم اللوحة (٦ ثيمات):</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.keys(GAME_BOARD_THEMES) as GameBoardThemeId[]).map((tid) => {
                      const th = GAME_BOARD_THEMES[tid];
                      const active = effectiveChessThemeId === tid;
                      return (
                        <button
                          key={tid}
                          type="button"
                          onClick={() => setBoardThemesMap((prev) => ({ ...prev, chess: tid }))}
                          className={`px-2 py-1 rounded-lg text-[11px] font-bold border inline-flex items-center gap-1.5 transition ${
                            active
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-sm shrink-0 border border-black/20"
                            style={{ background: th.darkSq }}
                          />
                          <span>{th.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-[var(--text-muted)]">نوع الأحجار:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {CHESS_PIECE_STYLE_OPTIONS.map((ps) => {
                      const active = chessPieceStyle === ps.id;
                      return (
                        <button
                          key={ps.id}
                          type="button"
                          onClick={() => setChessPieceStyle(ps.id)}
                          className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition ${
                            active
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {ps.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Rigid Equal-Squares 3D Staunton Chessboard */}
            <div
              className="mx-auto w-full rounded-2xl p-2.5 sm:p-3.5 shadow-2xl transition-all duration-200"
              dir="ltr"
              style={{
                maxWidth: chessBoardFullWidth ? '100%' : `${chessBoardSizePx}px`,
                background: activeChessTheme.frameBg,
                border: `2px solid ${activeChessTheme.frameBorder}`,
                boxShadow: '0 22px 42px -12px rgba(24,14,6,0.55), inset 0 2px 4px rgba(255,255,255,0.16)',
              }}
            >
              {/* Top file coordinates (a-h) */}
              <div
                className="grid grid-cols-8 px-4 pb-1 text-[10px] font-bold opacity-80 text-center select-none"
                style={{ color: activeChessTheme.textOnFrame }}
              >
                {(chessMode === 'online' && myColor === 'b'
                  ? ['h', 'g', 'f', 'e', 'd', 'c', 'b', 'a']
                  : ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
                ).map((col) => (
                  <span key={`top-${col}`}>{col}</span>
                ))}
              </div>

              <div className="flex items-stretch">
                {/* Left rank coordinates (8-1) */}
                <div
                  className="w-4 grid grid-rows-8 items-center text-[10px] font-bold opacity-85 text-center select-none pr-1"
                  style={{ color: activeChessTheme.textOnFrame }}
                >
                  {(chessMode === 'online' && myColor === 'b'
                    ? [1, 2, 3, 4, 5, 6, 7, 8]
                    : [8, 7, 6, 5, 4, 3, 2, 1]
                  ).map((rk) => (
                    <span key={`left-${rk}`}>{formatDigits(rk)}</span>
                  ))}
                </div>

                {/* Inner 8x8 Rigid Equal-Square Board */}
                <div
                  className="flex-1 w-full aspect-square grid grid-cols-8 grid-rows-8 rounded-md overflow-hidden"
                  style={{
                    gridTemplateColumns: 'repeat(8, minmax(0, 1fr))',
                    gridTemplateRows: 'repeat(8, minmax(0, 1fr))',
                    border: `2px solid ${activeChessTheme.frameBorder}`,
                    boxShadow: 'inset 0 0 14px rgba(0,0,0,0.45)',
                  }}
                >
                  {(chessMode === 'online' && myColor === 'b' ? [...chessState.board.keys()].reverse() : [...chessState.board.keys()]).map((r) =>
                    (chessMode === 'online' && myColor === 'b' ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7]).map((c) => {
                      const piece = chessState.board[r][c];
                      const isDark = (r + c) % 2 === 1;
                      const isSelected = selectedSquare?.row === r && selectedSquare?.col === c;
                      const isTarget = legalTargets.has(`${r},${c}`);
                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          onClick={() => handleSquareClick(r, c)}
                          className="relative aspect-square w-full h-full min-w-0 min-h-0 overflow-hidden p-0 flex items-center justify-center select-none transition-opacity active:opacity-90"
                          style={{
                            background: isSelected
                              ? 'linear-gradient(145deg, #f59e0b 0%, #d97706 100%)'
                              : isDark
                              ? activeChessTheme.darkSq
                              : activeChessTheme.lightSq,
                            boxShadow: isDark
                              ? 'inset 0 1px 2px rgba(255,255,255,0.08)'
                              : 'inset 0 1px 2px rgba(255,255,255,0.45)',
                          }}
                        >
                          {piece && (
                            <div className="absolute inset-[8%] pointer-events-none flex items-center justify-center">
                              <StauntonPiece3D
                                color={piece.color}
                                type={piece.type}
                                pieceStyle={chessPieceStyle}
                              />
                            </div>
                          )}
                          {isTarget && (
                            <span
                              className={`absolute rounded-full pointer-events-none ${
                                piece
                                  ? 'inset-1 border-2 border-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.75)]'
                                  : 'w-[30%] h-[30%] bg-amber-400/90 ring-2 ring-amber-100/70 shadow'
                              }`}
                            />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Right rank coordinates (8-1) */}
                <div
                  className="w-4 grid grid-rows-8 items-center text-[10px] font-bold opacity-85 text-center select-none pl-1"
                  style={{ color: activeChessTheme.textOnFrame }}
                >
                  {(chessMode === 'online' && myColor === 'b'
                    ? [1, 2, 3, 4, 5, 6, 7, 8]
                    : [8, 7, 6, 5, 4, 3, 2, 1]
                  ).map((rk) => (
                    <span key={`right-${rk}`}>{formatDigits(rk)}</span>
                  ))}
                </div>
              </div>

              {/* Bottom file coordinates (a-h) */}
              <div
                className="grid grid-cols-8 px-4 pt-1 text-[10px] font-bold opacity-90 text-center select-none"
                style={{ color: activeChessTheme.textOnFrame }}
              >
                {(chessMode === 'online' && myColor === 'b'
                  ? ['h', 'g', 'f', 'e', 'd', 'c', 'b', 'a']
                  : ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
                ).map((col) => (
                  <span key={`bot-${col}`}>{col}</span>
                ))}
              </div>
            </div>

            {promotionPending && (
              <div className="rounded-2xl border border-[var(--accent-gold)] bg-[var(--gold-soft)] p-3 flex items-center justify-center gap-3">
                <span className="text-xs font-bold">ترقية البيدق إلى:</span>
                {(['q', 'r', 'b', 'n'] as const).map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => executeChessMove({ ...promotionPending, promotion: pt })}
                    className="w-11 h-11 p-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:scale-105 transition"
                  >
                    <StauntonPiece3D color={chessState.turn} type={pt} pieceStyle={chessPieceStyle} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mode & Online Multiplayer Controls */}
          <aside className="lg:col-span-5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] space-y-4">
            <h3 className="text-base font-bold text-[var(--text-primary)]">نمط اللعب في الشطرنج</h3>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'ai', label: 'ضد الذكاء' },
                { id: 'local', label: 'لاعبان محلي' },
                { id: 'online', label: 'أونلاين مباشر' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setChessMode(m.id as typeof chessMode);
                    setChessState(createInitialChessState());
                    setSelectedSquare(null);
                  }}
                  className="min-h-[40px] px-2 py-1.5 rounded-xl text-xs font-bold border transition"
                  style={{
                    backgroundColor: chessMode === m.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: chessMode === m.id ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    borderColor: chessMode === m.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {chessMode === 'online' && (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[var(--accent-primary)] inline-flex items-center gap-1.5">
                    <Wifi className="w-4 h-4" />
                    غرف اللعب عبر الإنترنت
                  </span>
                  <span className={wsConnected ? 'text-emerald-600 font-bold' : 'text-[var(--text-muted)]'}>
                    {wsConnected ? 'متصل بالخادم' : 'جاهز للاتصال'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      ensureChessWs(() =>
                        wsRef.current?.send(
                          JSON.stringify({ type: 'quick_match', playerName: playerDisplayName || 'لاعب' })
                        )
                      )
                    }
                    className="min-h-[40px] px-3 py-2 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>منافس عشوائي</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      ensureChessWs(() =>
                        wsRef.current?.send(
                          JSON.stringify({ type: 'create_room', playerName: playerDisplayName || 'لاعب' })
                        )
                      )
                    }
                    className="min-h-[40px] px-3 py-2 rounded-xl border border-[var(--accent-primary)] bg-[var(--bg-surface)] text-[var(--accent-primary)] text-xs font-bold"
                  >
                    إنشاء غرفة خاصة
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={joinInput}
                    onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
                    placeholder="أدخل رمز الغرفة..."
                    maxLength={8}
                    className="flex-1 min-h-[40px] px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold uppercase"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!joinInput.trim()) return;
                      ensureChessWs(() =>
                        wsRef.current?.send(
                          JSON.stringify({
                            type: 'join_room',
                            code: joinInput.trim(),
                            playerName: playerDisplayName || 'لاعب',
                          })
                        )
                      );
                    }}
                    className="min-h-[40px] px-4 rounded-xl bg-[var(--accent-gold)] text-white text-xs font-bold"
                  >
                    انضمام
                  </button>
                </div>

                {roomCode && (
                  <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3 text-xs space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        رمز الغرفة: <span className="font-bold text-[var(--accent-gold)] tracking-widest">{roomCode}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleCopyInviteLink(roomCode, 'chess')}
                        className="px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)] font-bold inline-flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copiedInvite ? 'تم النسخ!' : 'نسخ رابط الدعوة'}</span>
                      </button>
                    </div>
                    <div>
                      الأبيض: <span className="font-bold">{whiteName}</span> · الأسود:{' '}
                      <span className="font-bold">{blackName || 'في الانتظار...'}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => wsRef.current?.send(JSON.stringify({ type: 'offer_draw' }))}
                        className="px-3 py-1 rounded-lg bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] font-semibold"
                      >
                        عرض تعادل
                      </button>
                      <button
                        type="button"
                        onClick={() => wsRef.current?.send(JSON.stringify({ type: 'resign' }))}
                        className="px-3 py-1 rounded-lg bg-red-500/10 text-red-600 font-semibold"
                      >
                        استسلام
                      </button>
                      <button
                        type="button"
                        onClick={() => wsRef.current?.send(JSON.stringify({ type: 'rematch' }))}
                        className="px-3 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold"
                      >
                        إعادة الجولة
                      </button>
                    </div>
                  </div>
                )}
                {onlineNotice && <div className="text-xs font-semibold text-[var(--accent-primary)]">{onlineNotice}</div>}
              </div>
            )}

            {/* Move Log */}
            <div className="rounded-2xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] p-4 space-y-2">
              <div className="text-xs font-bold text-[var(--text-muted)]">
                سجل النقلات ({formatDigits(chessState.moveHistory.length)})
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto text-xs tabular-nums" dir="ltr">
                {chessState.moveHistory.length === 0 ? (
                  <span className="text-[var(--text-muted)]">تبدأ المباراة بنقلة الأبيض</span>
                ) : (
                  chessState.moveHistory.map((m, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                    >
                      {idx + 1}. {m}
                    </span>
                  ))
                )}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* ==================== GAME 2: WUZNAK DHAHAB ==================== */}
      {activeTab === 'gold' && <WaznkDhahabGame language={language} />}

      {/* ==================== GAME 2B: WASLA CROSSWORD ==================== */}
      {activeTab === 'wasla' && <WaslaCrosswordGame language={language} />}

      {/* ==================== GAME 3: SLIDING PUZZLE ==================== */}
      {activeTab === 'puzzle' && (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] max-w-xl mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              {([3, 4] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => {
                    setPuzzleSize(sz);
                    setPuzzleTiles(createSolvablePuzzle(sz));
                    setPuzzleMoves(0);
                    setPuzzleSeconds(0);
                  }}
                  className="min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold border"
                  style={{
                    backgroundColor: puzzleSize === sz ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: puzzleSize === sz ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  {sz} × {sz}
                </button>
              ))}
            </div>
            <div className="text-xs font-bold text-[var(--text-primary)] tabular-nums">
              الحركات: {formatDigits(puzzleMoves)} · الوقت: {formatDigits(puzzleSeconds)} ث
            </div>
            <button
              type="button"
              onClick={() => {
                setPuzzleTiles(createSolvablePuzzle(puzzleSize));
                setPuzzleMoves(0);
                setPuzzleSeconds(0);
              }}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>خلط جديد</span>
            </button>
          </div>

          <div
            className="grid gap-2.5 max-w-[360px] mx-auto aspect-square p-3 rounded-2xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)]"
            style={{ gridTemplateColumns: `repeat(${puzzleSize}, minmax(0, 1fr))` }}
            dir="ltr"
          >
            {puzzleTiles.map((val, idx) => {
              const isBlank = val === 0;
              const isInPlace = val === idx + 1;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isBlank}
                  onClick={() => handlePuzzleTileClick(idx)}
                  className={`rounded-xl font-bold text-xl sm:text-2xl flex items-center justify-center transition shadow-sm ${
                    isBlank
                      ? 'bg-transparent shadow-none'
                      : isInPlace
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                  }`}
                >
                  {isBlank ? '' : formatDigits(val)}
                </button>
              );
            })}
          </div>

          {isPuzzleSolved && (
            <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/40 p-4 text-center text-sm font-bold text-emerald-700">
              أحسنت! أتممت لوحة البزل في {formatDigits(puzzleMoves)} حركة خلال {formatDigits(puzzleSeconds)} ثانية!
            </div>
          )}
        </div>
      )}

      {/* ==================== GAME 4: SHAPE & COLOR SORT ==================== */}
      {activeTab === 'sort' && (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-[var(--accent-primary)]">
                المستوى {formatDigits(sortLevel)} من ٢٠
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                انقر على أنبوب لالتقاط الشكل العلوي، ثم انقر على أنبوب آخر ليطابق لونه أو في أنبوب فارغ.
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={sortHistory.length === 0}
                onClick={() => {
                  const prev = sortHistory[sortHistory.length - 1];
                  if (prev) {
                    setSortTubes(prev);
                    setSortHistory((h) => h.slice(0, -1));
                    setSelectedTube(null);
                  }
                }}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>تراجع</span>
              </button>
              <button
                type="button"
                disabled={extraTubeUsed}
                onClick={() => {
                  setSortTubes((t) => [...t, []]);
                  setExtraTubeUsed(true);
                }}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--gold-soft)] text-[var(--accent-gold)] text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>أنبوب إضافي</span>
              </button>
              <button
                type="button"
                onClick={() => loadSortLevel(sortLevel)}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-bold inline-flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>إعادة</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4 py-4">
            {sortTubes.map((tube, idx) => {
              const isSelected = selectedTube === idx;
              const isCompleted = tube.length === 4 && tube.every((v) => v === tube[0]);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleTubeClick(idx)}
                  className={`w-16 h-48 rounded-b-3xl rounded-t-xl border-2 p-2 flex flex-col-reverse gap-1.5 items-center transition ${
                    isSelected
                      ? 'border-[var(--accent-gold)] -translate-y-2 shadow-lg bg-[var(--gold-soft)]'
                      : isCompleted
                      ? 'border-emerald-500 bg-emerald-500/5'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]'
                  }`}
                >
                  {tube.map((colorIdx, pos) => {
                    const tok = SORT_TOKENS[colorIdx % SORT_TOKENS.length];
                    return (
                      <div
                        key={pos}
                        className="w-full h-9 rounded-lg flex items-center justify-center text-white font-bold text-base shadow-sm"
                        style={{ backgroundColor: tok.bg }}
                      >
                        {tok.symbol}
                      </div>
                    );
                  })}
                </button>
              );
            })}
          </div>

          {isSortSolved && (
            <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/40 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-bold text-emerald-700">
                رائع! أتممت فرز الأشكال والألوان للمستوى {formatDigits(sortLevel)} بنجاح!
              </div>
              <button
                type="button"
                onClick={() => loadSortLevel(sortLevel < 20 ? sortLevel + 1 : 1)}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold"
              >
                {sortLevel < 20 ? 'المستوى التالي' : 'إعادة من المستوى 1'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================== GAME 5: MEMORY MATCH ==================== */}
      {activeTab === 'memory' && (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">
                مطابقة الذاكرة الإيمانية — أسماء الله الحسنى ومعانيها
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                طابق بين الاسم الجليل ومعناه لحفظه وتدبّره بأسلوب ممتع
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {([6, 8, 12] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => resetMemoryGame(cnt)}
                  className="min-h-[36px] px-3 rounded-xl text-xs font-bold border"
                  style={{
                    backgroundColor: memPairCount === cnt ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: memPairCount === cnt ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  {formatDigits(cnt)} أزواج
                </button>
              ))}
              <button
                type="button"
                onClick={() => resetMemoryGame(memPairCount)}
                className="min-h-[36px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold inline-flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>إعادة</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-[var(--bg-surface-alt)] text-xs font-bold tabular-nums">
            <span>المحاولات: {formatDigits(memMoves)}</span>
            <span>المطابقات: {formatDigits(memMatched.length)} / {formatDigits(memPairCount)}</span>
            <span>الزمن: {formatDigits(memSeconds)} ث</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {memDeck.map((card, idx) => {
              const revealed = memFlipped.includes(idx) || memMatched.includes(card.pairId);
              const matched = memMatched.includes(card.pairId);
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleMemCardClick(idx)}
                  className="min-h-[88px] p-3 rounded-2xl border text-center flex flex-col items-center justify-center transition-transform active:scale-95"
                  style={{
                    backgroundColor: matched
                      ? 'var(--gold-soft)'
                      : revealed
                        ? 'var(--accent-soft)'
                        : 'var(--accent-primary)',
                    color: revealed || matched ? 'var(--text-primary)' : 'var(--accent-contrast)',
                    borderColor: matched
                      ? 'var(--accent-gold)'
                      : revealed
                        ? 'var(--accent-primary)'
                        : 'transparent',
                  }}
                >
                  {revealed ? (
                    <>
                      <span className="text-[10px] font-bold mb-1" style={{ color: card.kind === 'name' ? 'var(--accent-gold)' : 'var(--accent-primary)' }}>
                        {card.kind === 'name' ? 'اسم الله' : 'المعنى'}
                      </span>
                      <span className="font-arabic-serif text-xs sm:text-sm font-bold leading-snug">
                        {card.label}
                      </span>
                    </>
                  ) : (
                    <Brain className="w-6 h-6 opacity-80" />
                  )}
                </button>
              );
            })}
          </div>

          {isMemWon && (
            <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/40 p-4 text-center text-sm font-bold text-emerald-700">
              مبارك! طابقت جميع الأسماء في {formatDigits(memMoves)} محاولة خلال {formatDigits(memSeconds)} ثانية!
            </div>
          )}
        </div>
      )}

      {/* ==================== GAME 6: NOOR 2048 ==================== */}
      {activeTab === 'noor2048' && (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] max-w-lg mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">لعبة الأرقام ٢٠٤٨</h3>
              <p className="text-xs text-[var(--text-secondary)]">ادمج الأرقام المتشابهة بالأسهم أو اللمس للوصول إلى ٢٠٢٨ / ٢٠٤٨</p>
            </div>
            <div className="flex items-center gap-2">
              {g2048Undo && (
                <button
                  type="button"
                  onClick={() => {
                    setG2048Board(g2048Undo.board);
                    setG2048Score(g2048Undo.score);
                    setG2048Undo(null);
                  }}
                  className="min-h-[36px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold"
                >
                  تراجع
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setG2048Board(createInitial2048Board());
                  setG2048Score(0);
                  setG2048Undo(null);
                }}
                className="min-h-[36px] px-3 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold"
              >
                جولة جديدة
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl bg-[var(--bg-surface-alt)] p-3">
              <div className="text-[11px] text-[var(--text-muted)]">النقاط الحالية</div>
              <div className="text-lg font-bold text-[var(--accent-primary)] tabular-nums">{formatDigits(g2048Score)}</div>
            </div>
            <div className="rounded-2xl bg-[var(--gold-soft)] p-3">
              <div className="text-[11px] text-[var(--accent-gold)]">أعلى نتيجة</div>
              <div className="text-lg font-bold text-[var(--accent-gold)] tabular-nums">{formatDigits(g2048Best)}</div>
            </div>
          </div>

          <div
            dir="ltr"
            onTouchStart={(e) => {
              const t = e.touches[0];
              touchStart2048Ref.current = { x: t.clientX, y: t.clientY };
            }}
            onTouchEnd={(e) => {
              const start = touchStart2048Ref.current;
              touchStart2048Ref.current = null;
              if (!start) return;
              const t = e.changedTouches[0];
              const dx = t.clientX - start.x;
              const dy = t.clientY - start.y;
              if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
              if (Math.abs(dx) > Math.abs(dy)) perform2048Move(dx > 0 ? 'right' : 'left');
              else perform2048Move(dy > 0 ? 'down' : 'up');
            }}
            className="grid grid-cols-4 gap-2.5 p-3 rounded-2xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] aspect-square max-w-[340px] mx-auto touch-none"
          >
            {g2048Board.flat().map((val, idx) => {
              const bg =
                val === 0
                  ? 'var(--bg-surface)'
                  : val >= 2048
                    ? '#d97706'
                    : val >= 512
                      ? '#0369a1'
                      : val >= 128
                        ? '#0d9488'
                        : val >= 32
                          ? '#2563eb'
                          : val >= 8
                            ? '#0284c7'
                            : 'var(--accent-soft)';
              const fg = val >= 8 ? '#ffffff' : 'var(--text-primary)';
              return (
                <div
                  key={idx}
                  className="rounded-xl flex items-center justify-center font-bold text-lg sm:text-xl tabular-nums border border-[var(--border-subtle)]"
                  style={{ backgroundColor: bg, color: fg }}
                >
                  {val === 0 ? '' : formatDigits(val)}
                </div>
              );
            })}
          </div>

          {/* Touch Controls Pad */}
          <div className="grid grid-cols-3 gap-2 max-w-[210px] mx-auto" dir="ltr">
            <div />
            <button type="button" onClick={() => perform2048Move('up')} className="min-h-[42px] rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] font-bold">↑</button>
            <div />
            <button type="button" onClick={() => perform2048Move('left')} className="min-h-[42px] rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] font-bold">←</button>
            <button type="button" onClick={() => perform2048Move('down')} className="min-h-[42px] rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] font-bold">↓</button>
            <button type="button" onClick={() => perform2048Move('right')} className="min-h-[42px] rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] font-bold">→</button>
          </div>

          {g2048Has2048 && (
            <div className="rounded-2xl bg-[var(--gold-soft)] border border-[var(--accent-gold)] p-3 text-center text-xs font-bold text-[var(--accent-gold)]">
              إنجاز رائع! وصلت إلى الرقم ٢٠٢٨/٢٠٤٨ ويمكنك المواصلة لرقم أكبر!
            </div>
          )}
          {g2048GameOver && (
            <div className="rounded-2xl bg-red-500/10 border border-red-500/30 p-3 text-center text-xs font-bold text-red-600">
              انتهت الحركات المتاحة — اضغط جولة جديدة للمحاولة مرة أخرى.
            </div>
          )}
        </div>
      )}

      {/* ==================== GAME 7: ARABIC WORD SEARCH (Pastel Capsule Style) ==================== */}
      {activeTab === 'wordsearch' && (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[#f8fafc] text-slate-900 p-4 sm:p-6 shadow-[var(--shadow-card)] max-w-2xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-800">
                {language === 'fr' ? 'Mots mêlés arabes' : 'البحث عن الكلمات'} — {currentWsLevel.title}
              </h3>
              <p className="text-[11px] text-slate-500">
                {language === 'fr'
                  ? 'Sélectionnez les lettres dans l’ordre pour surligner chaque mot en couleur pastel'
                  : 'انقر على الحروف بالترتيب لتظليل كل كلمة بشريط ملون'}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {WORD_SEARCH_LEVELS.map((lvl, i) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => {
                    setWsLevelIdx(i);
                    setWsSelectedCells([]);
                    setWsFoundWords([]);
                    setWsFoundHighlights({});
                  }}
                  className={`min-h-[32px] px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    wsLevelIdx === i
                      ? 'bg-slate-800 text-white border-slate-800'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {lvl.title}
                </button>
              ))}
              <button
                type="button"
                onClick={handleWsHintReveal}
                className="min-h-[32px] px-3 rounded-xl text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 cursor-pointer"
              >
                💡 {language === 'fr' ? 'Indice' : 'كشف كلمة'}
              </button>
            </div>
          </div>

          {/* Unboxed Clean Paper Letter Matrix with Pastel Capsule Highlights */}
          <div className="rounded-2xl bg-white border border-slate-200 shadow-inner p-3 sm:p-4 max-w-[420px] mx-auto">
            <div className="grid grid-cols-8 gap-0.5">
              {currentWsLevel.grid.map((row, r) =>
                row.map((letter, c) => {
                  const key = `${r},${c}`;
                  const isSel = wsSelectedCells.includes(key);
                  const foundColor = wsFoundHighlights[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleWsCellClick(r, c)}
                      className="aspect-square rounded-full font-arabic-serif font-extrabold text-lg sm:text-xl flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
                      style={{
                        backgroundColor: isSel ? '#bae6fd' : foundColor || 'transparent',
                        color: '#0f172a',
                        boxShadow: isSel ? 'inset 0 0 0 2px #0284c7' : undefined,
                      }}
                    >
                      {letter}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {wsSelectedCells.length > 0 && (
            <div className="flex items-center justify-center gap-2 text-xs">
              <span className="px-3.5 py-1 rounded-full bg-sky-100 border border-sky-300 font-bold text-sky-900">
                {wsSelectedCells
                  .map((cell) => {
                    const [cr, cc] = cell.split(',').map(Number);
                    return currentWsLevel.grid[cr][cc];
                  })
                  .join('')}
              </span>
              <button
                type="button"
                onClick={() => setWsSelectedCells([])}
                className="px-3 py-1 rounded-full bg-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                {language === 'fr' ? 'Effacer' : 'مسح'}
              </button>
            </div>
          )}

          {/* Classic Grey Header Bar "الكلمات" + 4-Column Arabic Word List */}
          <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white">
            <div className="bg-slate-200/90 px-4 py-2 flex items-center justify-between text-xs font-extrabold text-slate-700">
              <span>{language === 'fr' ? 'Les Mots' : 'الكلمات'}</span>
              <span className="tabular-nums">
                {formatDigits(wsFoundWords.length)} / {formatDigits(currentWsLevel.words.length)}
              </span>
            </div>
            <div className="p-3 grid grid-cols-3 sm:grid-cols-4 gap-2 text-center">
              {currentWsLevel.words.map((w, idx) => {
                const found = wsFoundWords.includes(w);
                const chipColor = WORD_SEARCH_PASTEL_COLORS[idx % WORD_SEARCH_PASTEL_COLORS.length];
                return (
                  <div
                    key={w}
                    className={`py-2 px-2 rounded-xl text-sm font-bold transition ${
                      found ? 'line-through text-slate-500' : 'text-slate-800'
                    }`}
                    style={{
                      backgroundColor: found ? `${chipColor}99` : '#f8fafc',
                      border: `1px solid ${found ? chipColor : '#e2e8f0'}`,
                    }}
                  >
                    {w}
                  </div>
                );
              })}
            </div>
          </div>

          {wsFoundWords.length === currentWsLevel.words.length && (
            <div className="rounded-2xl bg-emerald-100 border border-emerald-400 p-4 text-center text-xs font-bold text-emerald-800">
              {language === 'fr'
                ? 'Bravo ! Vous avez trouvé tous les mots de cette grille.'
                : 'أحسنت! استخرجت جميع الكلمات المطلوبة بنجاح!'}
            </div>
          )}
        </div>
      )}

      {/* ==================== GAME 8: CHECKERS (الداما) ==================== */}
      {activeTab === 'checkers' && (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] max-w-2xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">لعبة الداما الاستراتيجية</h3>
              <p className="text-xs text-[var(--text-secondary)]">
                {checkersWinner
                  ? `فاز اللاعب ${checkersWinner === 'w' ? 'الأبيض' : 'الأسود'}!`
                  : `الدور الآن: ${checkersTurn === 'w' ? 'الأبيض (دائرتك)' : 'الأسود'}`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(['ai', 'local'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setCheckersMode(m);
                    setCheckersBoard(createInitialCheckersBoard());
                    setCheckersTurn('w');
                    setCheckersSel(null);
                  }}
                  className="min-h-[36px] px-3 rounded-xl text-xs font-bold border"
                  style={{
                    backgroundColor: checkersMode === m ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: checkersMode === m ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  {m === 'ai' ? 'ضد الذكاء' : 'لاعبان محلي'}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setCheckersBoard(createInitialCheckersBoard());
                  setCheckersTurn('w');
                  setCheckersSel(null);
                }}
                className="min-h-[36px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold inline-flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>إعادة</span>
              </button>
            </div>
          </div>

          {/* Themed 3D Ridged Wood Checkers (Dames) Board */}
          <div
            className="max-w-[460px] mx-auto rounded-2xl p-2.5 sm:p-3.5 shadow-2xl"
            dir="ltr"
            style={{
              background: activeCheckersTheme.frameBg,
              border: `2px solid ${activeCheckersTheme.frameBorder}`,
              boxShadow: '0 20px 38px -12px rgba(20,10,4,0.65), inset 0 2px 4px rgba(255,220,170,0.16)',
            }}
          >
            <div
              className="aspect-square grid grid-cols-8 rounded-md overflow-hidden"
              style={{
                border: `2px solid ${activeCheckersTheme.frameBorder}`,
                boxShadow: 'inset 0 0 12px rgba(0,0,0,0.45)',
              }}
            >
              {checkersBoard.map((row, r) =>
                row.map((piece, c) => {
                  const isDark = (r + c) % 2 === 1;
                  const isSel = checkersSel?.row === r && checkersSel?.col === c;
                  const isTarget = Boolean(
                    checkersSel &&
                      validCheckerMoves.some(
                        (m) => m.fromRow === checkersSel.row && m.fromCol === checkersSel.col && m.toRow === r && m.toCol === c
                      )
                  );
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      onClick={() => handleCheckerSquareClick(r, c)}
                      className="relative flex items-center justify-center p-1"
                      style={{
                        background: isSel
                          ? 'linear-gradient(145deg, #f59e0b 0%, #d97706 100%)'
                          : isDark
                          ? activeCheckersTheme.darkSq
                          : activeCheckersTheme.lightSq,
                      }}
                    >
                      {piece && (
                        <span
                          className="w-[82%] h-[82%] rounded-full flex items-center justify-center relative transition-transform active:scale-95"
                          style={{
                            background:
                              piece.color === 'w'
                                ? 'radial-gradient(circle at 32% 28%, #fff8eb 0%, #ead1a6 58%, #b9935b 100%)'
                                : 'radial-gradient(circle at 32% 28%, #6d472c 0%, #3c2211 58%, #1e0f06 100%)',
                            boxShadow:
                              '0 5px 8px rgba(0,0,0,0.48), inset 0 2px 3px rgba(255,255,255,0.38), inset 0 -3px 5px rgba(0,0,0,0.45)',
                            border: `2px solid ${piece.king ? '#fbbf24' : piece.color === 'w' ? '#c5a066' : '#5b3920'}`,
                          }}
                        >
                          <span
                            className="w-[64%] h-[64%] rounded-full flex items-center justify-center text-xs font-bold"
                            style={{
                              border: `1.5px solid ${piece.color === 'w' ? 'rgba(130,90,40,0.45)' : 'rgba(255,220,175,0.22)'}`,
                              boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.28)',
                              color: piece.king ? '#fbbf24' : piece.color === 'w' ? '#5c3b1b' : '#f4e2c2',
                            }}
                          >
                            {piece.king ? '♛' : ''}
                          </span>
                        </span>
                      )}
                      {isTarget && (
                        <span className="w-3.5 h-3.5 rounded-full bg-amber-400/95 ring-2 ring-amber-100 shadow pointer-events-none" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== GAME 9: DOMINO 3D ==================== */}
      {activeTab === 'domino' && <Domino3DGame />}

      {/* ==================== GAME 10: BACKGAMMON & FRIENDS 3D ==================== */}
      {activeTab === 'backgammon' && <Backgammon3DGame boardThemeId={effectiveBackgammonThemeId} />}

      {/* ==================== GAME 11: LUDO & 3D DICE ==================== */}
      {activeTab === 'ludo' && <LudoDice3DGame boardThemeId={effectiveLudoThemeId} />}

      {/* ==================== GAME 12: CHALKBOARD TIC-TAC-TOE ==================== */}
      {activeTab === 'tictactoe' && <ChalkboardTicTacToeGame />}

      {/* ==================== GAME 13: WOW WORD WHEEL ==================== */}
      {activeTab === 'wow' && <WowWordWheelGame />}

      {/* ==================== GAME 14: SECRET WORD ARABIC ==================== */}
      {activeTab === 'secretword' && <SecretWordArabicGame />}

      {/* ==================== GAME 15: ARROW CROSSWORD ARABIC ==================== */}
      {activeTab === 'crossword' && <ArrowCrosswordGame />}

      {/* ==================== GAME 16: WORDS CRUSH ARABIC ==================== */}
      {activeTab === 'wordscrush' && <WordsCrushGame />}

      {/* ==================== GAME 17: TRIVIADOR CONQUEST ==================== */}
      {activeTab === 'triviador' && <TriviadorConquestGame />}

      {/* ==================== GAME 18: BRAIN TEST 2 ==================== */}
      {activeTab === 'braintest2' && <BrainTest2Game language={language} />}

      {/* ==================== GAME 19: AKINATOR GENIE ==================== */}
      {activeTab === 'akinator' && <AkinatorGenieGame language={language} />}

      {/* ==================== GAME 20: PUZZLES MAGIQUES ==================== */}
      {activeTab === 'puzzles_magiques' && <PuzzlesMagiquesGame language={language} />}

      {/* ==================== GAME 21: TROUVEZ LES DIFFÉRENCES ==================== */}
      {activeTab === 'spot_differences' && <TrouvezDifferencesGame language={language} />}

      {/* ==================== GAME 22: SUDOKU ==================== */}
      {activeTab === 'sudoku' && <SudokuGame language={language} />}

      {/* ==================== GAME 23: NEON SNAKE ==================== */}
      {activeTab === 'snake' && <NeonSnakeGame language={language} />}

      {/* ==================== GAME 24: BRICK BREAKER ==================== */}
      {activeTab === 'brick_breaker' && <BrickBreakerGame language={language} />}

      {/* ==================== GAME 25: CONNECT FOUR ==================== */}
      {activeTab === 'connect4' && <ConnectFourGame language={language} />}

      {/* ==================== GAME 26: ARABIC MANCALA ==================== */}
      {activeTab === 'mancala' && <ArabicMancalaGame language={language} />}

      {/* ==================== GAME 27: ARABIC WORDLE ==================== */}
      {activeTab === 'wordle_ar' && <ArabicWordleGame language={language} />}

      {/* ==================== GAME 28: MINESWEEPER LOGIC ==================== */}
      {activeTab === 'minesweeper' && <MinesweeperLogicGame language={language} />}

      {/* ==================== GAME 29: SNAKES & LADDERS 3D ==================== */}
      {activeTab === 'snakes_ladders' && <SnakesAndLadders3DGame language={language} />}

      {/* ==================== GAME 30: GOLD SPEED CARDS ==================== */}
      {activeTab === 'gold_cards' && <GoldSpeedCardsGame language={language} />}

      {/* ==================== GAME 33: ARABIC HANGMAN ==================== */}
      {activeTab === 'hangman_ar' && <ArabicHangmanGame language={language} />}

      {/* ==================== GAME 34: MATH RUSH ==================== */}
      {activeTab === 'math_rush' && <MathRushGame language={language} />}

      {/* ==================== GAME 35: SIMON LIGHTS ==================== */}
      {activeTab === 'simon_lights' && <SimonLightsGame language={language} />}

      {/* ==================== GAME 36: OTHELLO REVERSI ==================== */}
      {activeTab === 'reversi_othello' && <OthelloReversiGame language={language} />}
      </>
      )}
      </div>
    </div>
  );
};
