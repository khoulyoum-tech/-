import React, { useMemo, useState } from 'react';
import { Crown, HelpCircle, RefreshCw, RotateCcw, Shuffle, Sparkles, Trophy, Volume2, VolumeX } from 'lucide-react';
import { formatDigits } from '../data/adhkar';
import { Language } from '../types';
import { playTasbeehTap } from '../utils/sound';

// ============================================================================
// 0. SHARED 12-THEME LUXURY BOARD PALETTES (Global & Per-Game)
// ============================================================================
export type GameBoardThemeId =
  | 'walnut_maple'
  | 'emerald_marble'
  | 'obsidian_gold'
  | 'sapphire_crystal'
  | 'andalusi_mosaic'
  | 'white_marble'
  | 'imperial_ruby'
  | 'cordoba_lapis'
  | 'desert_amber'
  | 'neon_cyber'
  | 'damascus_jade'
  | 'platinum_rose';

export const GAME_BOARD_THEMES: Record<
  GameBoardThemeId,
  {
    name: string;
    frameBg: string;
    frameBorder: string;
    surfaceBg: string;
    lightSq: string;
    darkSq: string;
    accent: string;
    textOnFrame: string;
  }
> = {
  walnut_maple: {
    name: 'جوز وقيقب خشبي',
    frameBg: 'linear-gradient(145deg, #5d3a22 0%, #3b2313 55%, #24140a 100%)',
    frameBorder: '#7c4d2b',
    surfaceBg: '#C8A171',
    lightSq: 'linear-gradient(145deg, #f4e2c2 0%, #e4c99b 100%)',
    darkSq: 'linear-gradient(145deg, #5c361e 0%, #412312 100%)',
    accent: '#f59e0b',
    textOnFrame: '#fde68a',
  },
  emerald_marble: {
    name: 'رخام زمردي ملكي',
    frameBg: 'linear-gradient(145deg, #064e3b 0%, #022c22 100%)',
    frameBorder: '#10b981',
    surfaceBg: '#D1FAE5',
    lightSq: 'linear-gradient(145deg, #ecfdf5 0%, #d1fae5 100%)',
    darkSq: 'linear-gradient(145deg, #047857 0%, #065f46 100%)',
    accent: '#fbbf24',
    textOnFrame: '#a7f3d0',
  },
  obsidian_gold: {
    name: 'أوبسيديان وذهب',
    frameBg: 'linear-gradient(145deg, #1e293b 0%, #090d16 100%)',
    frameBorder: '#d97706',
    surfaceBg: '#1E293B',
    lightSq: 'linear-gradient(145deg, #e2e8f0 0%, #cbd5e1 100%)',
    darkSq: 'linear-gradient(145deg, #1e293b 0%, #0f172a 100%)',
    accent: '#f59e0b',
    textOnFrame: '#fde68a',
  },
  sapphire_crystal: {
    name: 'ياقوت أزرق عصري',
    frameBg: 'linear-gradient(145deg, #0c4a6e 0%, #082f49 100%)',
    frameBorder: '#38bdf8',
    surfaceBg: '#E0F2FE',
    lightSq: 'linear-gradient(145deg, #f0f9ff 0%, #e0f2fe 100%)',
    darkSq: 'linear-gradient(145deg, #0369a1 0%, #075985 100%)',
    accent: '#38bdf8',
    textOnFrame: '#bae6fd',
  },
  andalusi_mosaic: {
    name: 'فسيفساء أندلسية',
    frameBg: 'linear-gradient(145deg, #115e59 0%, #134e4a 60%, #042f2e 100%)',
    frameBorder: '#f59e0b',
    surfaceBg: '#FEF3C7',
    lightSq: 'linear-gradient(145deg, #fffbeb 0%, #fde68a 100%)',
    darkSq: 'linear-gradient(145deg, #0f766e 0%, #115e59 100%)',
    accent: '#d97706',
    textOnFrame: '#fef3c7',
  },
  white_marble: {
    name: 'رخام أبيض وفضة',
    frameBg: 'linear-gradient(145deg, #475569 0%, #334155 100%)',
    frameBorder: '#cbd5e1',
    surfaceBg: '#F8FAFC',
    lightSq: 'linear-gradient(145deg, #ffffff 0%, #f1f5f9 100%)',
    darkSq: 'linear-gradient(145deg, #64748b 0%, #475569 100%)',
    accent: '#0ea5e9',
    textOnFrame: '#f8fafc',
  },
  imperial_ruby: {
    name: 'ياقوت أحمر إمبراطوري',
    frameBg: 'linear-gradient(145deg, #7f1d1d 0%, #450a0a 100%)',
    frameBorder: '#f59e0b',
    surfaceBg: '#FEE2E2',
    lightSq: 'linear-gradient(145deg, #fef2f2 0%, #fecaca 100%)',
    darkSq: 'linear-gradient(145deg, #991b1b 0%, #7f1d1d 100%)',
    accent: '#fbbf24',
    textOnFrame: '#fef08a',
  },
  cordoba_lapis: {
    name: 'قرطبة اللازوردي المذهّب',
    frameBg: 'linear-gradient(145deg, #1e3a8a 0%, #172554 100%)',
    frameBorder: '#eab308',
    surfaceBg: '#DBEAFE',
    lightSq: 'linear-gradient(145deg, #f8fafc 0%, #dbeafe 100%)',
    darkSq: 'linear-gradient(145deg, #1d4ed8 0%, #1e3a8a 100%)',
    accent: '#facc15',
    textOnFrame: '#fde68a',
  },
  desert_amber: {
    name: 'كهرمان الصحراء البرونزي',
    frameBg: 'linear-gradient(145deg, #78350f 0%, #451a03 100%)',
    frameBorder: '#fbbf24',
    surfaceBg: '#FEF3C7',
    lightSq: 'linear-gradient(145deg, #fffbeb 0%, #fde68a 100%)',
    darkSq: 'linear-gradient(145deg, #b45309 0%, #92400e 100%)',
    accent: '#f59e0b',
    textOnFrame: '#fef3c7',
  },
  neon_cyber: {
    name: 'أركيد نيون مستقبلي',
    frameBg: 'linear-gradient(145deg, #2e1065 0%, #0f172a 100%)',
    frameBorder: '#22d3ee',
    surfaceBg: '#1E1B4B',
    lightSq: 'linear-gradient(145deg, #c4b5fd 0%, #818cf8 100%)',
    darkSq: 'linear-gradient(145deg, #312e81 0%, #1e1b4b 100%)',
    accent: '#22d3ee',
    textOnFrame: '#67e8f9',
  },
  damascus_jade: {
    name: 'يشم دمشقي عاجي',
    frameBg: 'linear-gradient(145deg, #134e4a 0%, #042f2e 100%)',
    frameBorder: '#2dd4bf',
    surfaceBg: '#CCFBF1',
    lightSq: 'linear-gradient(145deg, #f5f5f4 0%, #e7e5e4 100%)',
    darkSq: 'linear-gradient(145deg, #0f766e 0%, #115e59 100%)',
    accent: '#2dd4bf',
    textOnFrame: '#99f6e4',
  },
  platinum_rose: {
    name: 'بلاتين وورد عثماني',
    frameBg: 'linear-gradient(145deg, #831843 0%, #500724 100%)',
    frameBorder: '#f9a8d4',
    surfaceBg: '#FCE7F3',
    lightSq: 'linear-gradient(145deg, #fdf2f8 0%, #fbcfe8 100%)',
    darkSq: 'linear-gradient(145deg, #9d174d 0%, #831843 100%)',
    accent: '#f472b6',
    textOnFrame: '#fce7f3',
  },
};

export const Die3DSvg: React.FC<{ value: number; rolling?: boolean; size?: number; gold?: boolean }> = ({
  value,
  rolling = false,
  size = 44,
  gold = false,
}) => {
  const pips: Record<number, [number, number][]> = {
    1: [[24, 24]],
    2: [[14, 14], [34, 34]],
    3: [[14, 14], [24, 24], [34, 34]],
    4: [[14, 14], [34, 14], [14, 34], [34, 34]],
    5: [[14, 14], [34, 14], [24, 24], [14, 34], [34, 34]],
    6: [[14, 12], [34, 12], [14, 24], [34, 24], [14, 36], [34, 36]],
  };
  const coords = pips[Math.max(1, Math.min(6, value))] || pips[1];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={`drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)] transition-transform duration-300 ${
        rolling ? 'animate-spin scale-110' : 'hover:scale-105'
      }`}
    >
      <defs>
        <linearGradient id={gold ? 'dieGold' : 'dieIvory'} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={gold ? '#FEF08A' : '#FFFFFF'} />
          <stop offset="65%" stopColor={gold ? '#EAB308' : '#F1F5F9'} />
          <stop offset="100%" stopColor={gold ? '#A16207' : '#CBD5E1'} />
        </linearGradient>
      </defs>
      <rect
        x="3"
        y="3"
        width="42"
        height="42"
        rx="10"
        fill={`url(#${gold ? 'dieGold' : 'dieIvory'})`}
        stroke={gold ? '#92400E' : '#94A3B8'}
        strokeWidth="2"
      />
      <rect x="6" y="6" width="36" height="36" rx="8" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="1" />
      {coords.map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r="3.8"
          fill={value === 1 ? '#DC2626' : gold ? '#451A03' : '#0F172A'}
        />
      ))}
    </svg>
  );
};

// ============================================================================
// 1. SCULPTED 3D STAUNTON CHESS PIECES & 3D CHECKERS DISCS
// ============================================================================
export type ChessColor = 'w' | 'b';
export type ChessKind = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type ChessPieceStyle =
  | 'classic_wood'
  | 'royal_gold'
  | 'jade_marble'
  | 'obsidian_crystal'
  | 'ivory_onyx';

const PIECE_PALETTES: Record<
  ChessPieceStyle,
  {
    w: { hi: string; mid: string; dark: string; stroke: string; trim: string };
    b: { hi: string; mid: string; dark: string; stroke: string; trim: string };
  }
> = {
  classic_wood: {
    w: { hi: '#FDF0CC', mid: '#E0B879', dark: '#9E6E33', stroke: '#7A5121', trim: '#FFF8E7' },
    b: { hi: '#6F4830', mid: '#4A2B18', dark: '#1E0E06', stroke: '#0F0602', trim: '#8D5F42' },
  },
  royal_gold: {
    w: { hi: '#FEF9C3', mid: '#FACC15', dark: '#B45309', stroke: '#78350F', trim: '#FFFBEB' },
    b: { hi: '#475569', mid: '#1E293B', dark: '#090D16', stroke: '#020617', trim: '#FBBF24' },
  },
  jade_marble: {
    w: { hi: '#ECFDF5', mid: '#A7F3D0', dark: '#10B981', stroke: '#065F46', trim: '#FFFFFF' },
    b: { hi: '#115E59', mid: '#0F4C46', dark: '#042F2E', stroke: '#022C22', trim: '#5EEAD4' },
  },
  obsidian_crystal: {
    w: { hi: '#F8FAFC', mid: '#BAE6FD', dark: '#0284C7', stroke: '#0369A1', trim: '#FFFFFF' },
    b: { hi: '#6366F1', mid: '#312E81', dark: '#1E1B4B', stroke: '#0F172A', trim: '#C7D2FE' },
  },
  ivory_onyx: {
    w: { hi: '#FFFFFF', mid: '#E2E8F0', dark: '#94A3B8', stroke: '#475569', trim: '#FFFFFF' },
    b: { hi: '#52525B', mid: '#27272A', dark: '#09090B', stroke: '#000000', trim: '#E4E4E7' },
  },
};

export const StauntonPiece3D: React.FC<{
  color: ChessColor;
  type: ChessKind;
  pieceStyle?: ChessPieceStyle;
}> = ({ color, type, pieceStyle = 'classic_wood' }) => {
  const palette = PIECE_PALETTES[pieceStyle]?.[color] || PIECE_PALETTES.classic_wood[color];
  const gradId = `piece-${pieceStyle}-${color}-${type}`;
  const { hi, mid, dark, stroke, trim } = palette;

  return (
    <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_4px_rgba(0,0,0,0.48)] select-none">
      <defs>
        <linearGradient id={gradId} x1="15%" y1="10%" x2="88%" y2="95%">
          <stop offset="0%" stopColor={hi} />
          <stop offset="52%" stopColor={mid} />
          <stop offset="100%" stopColor={dark} />
        </linearGradient>
      </defs>

      {/* Turned wooden pedestal base (shared Staunton foundation) */}
      <ellipse cx="32" cy="56.5" rx="18" ry="4" fill={dark} opacity="0.55" />
      <path d="M15 54 C15 50 49 50 49 54 L51 57 C51 59 13 59 13 57 Z" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.3" />
      <path d="M18 49.5 C18 47 46 47 46 49.5 L48 52 C48 53 16 53 16 52 Z" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.2" />

      {type === 'p' && (
        <>
          <path d="M23 48 C25 40 27 32 28 25 L36 25 C37 32 39 40 41 48 Z" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.3" />
          <ellipse cx="32" cy="25" rx="7.5" ry="2.5" fill={trim} stroke={stroke} strokeWidth="1.1" />
          <circle cx="32" cy="17.5" r="7.5" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.3" />
          <ellipse cx="29.5" cy="14.5" rx="2.6" ry="1.6" fill="rgba(255,255,255,0.42)" />
        </>
      )}

      {type === 'r' && (
        <>
          <path d="M21 48 L23 23 L41 23 L43 48 Z" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.3" />
          <path d="M18 14 L23 14 L23 18 L27 18 L27 14 L31 14 L31 18 L33 18 L33 14 L37 14 L37 18 L41 18 L41 14 L46 14 L46 23 L18 23 Z" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.3" />
          <line x1="22" y1="25" x2="42" y2="25" stroke={trim} strokeWidth="1.5" opacity="0.6" />
        </>
      )}

      {type === 'n' && (
        <>
          <path
            d="M21 48 C21 38 25 32 23 25 C21 20 16 21 15 17 C14 14 20 10 25 9 L27 5 L31 9 C38 9 44 15 45 24 C46 33 43 41 43 48 Z"
            fill={`url(#${gradId})`}
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="14.5" r="1.7" fill={trim} />
          <path d="M31 13 C37 15 41 22 40 31" fill="none" stroke={trim} strokeWidth="1.6" opacity="0.55" strokeLinecap="round" />
        </>
      )}

      {type === 'b' && (
        <>
          <path d="M22 48 C24 39 26 31 26 27 L38 27 C38 31 40 39 42 48 Z" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.3" />
          <ellipse cx="32" cy="27" rx="8.5" ry="2.6" fill={trim} stroke={stroke} strokeWidth="1.1" />
          <path d="M24 26 C22 18 26 11 32 8 C38 11 42 18 40 26 Z" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.3" />
          <circle cx="32" cy="6.2" r="2.6" fill={trim} stroke={stroke} strokeWidth="1.1" />
          <path d="M29 14 L36 21" stroke={trim} strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
        </>
      )}

      {type === 'q' && (
        <>
          <path d="M21 48 C23 39 25 31 24 25 L40 25 C39 31 41 39 43 48 Z" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.3" />
          <ellipse cx="32" cy="25" rx="9.5" ry="2.8" fill={trim} stroke={stroke} strokeWidth="1.1" />
          <path d="M18 14 L25 22 L32 11 L39 22 L46 14 L41 25 L23 25 Z" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.3" strokeLinejoin="round" />
          {[18, 25, 32, 39, 46].map((cx, i) => (
            <circle key={i} cx={cx} cy={i === 2 ? 10 : i % 2 === 0 ? 13 : 19} r="2.1" fill={trim} stroke={stroke} strokeWidth="0.9" />
          ))}
        </>
      )}

      {type === 'k' && (
        <>
          <path d="M20 48 C22 39 24 31 23 24 L41 24 C40 31 42 39 44 48 Z" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.3" />
          <ellipse cx="32" cy="24" rx="10" ry="3" fill={trim} stroke={stroke} strokeWidth="1.1" />
          <path d="M22 24 C20 18 24 13 32 13 C40 13 44 18 42 24 Z" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="1.3" />
          <path d="M30.2 4 H33.8 V8 H37.5 V11.5 H33.8 V15 H30.2 V11.5 H26.5 V8 H30.2 Z" fill={trim} stroke={stroke} strokeWidth="1.1" />
        </>
      )}
    </svg>
  );
};

// ============================================================================
// 2. DOMINO 3D GAME ENGINE
// ============================================================================
interface DominoTile {
  id: string;
  a: number;
  b: number;
}

function createDominoSet(): DominoTile[] {
  const tiles: DominoTile[] = [];
  for (let i = 0; i <= 6; i++) {
    for (let j = i; j <= 6; j++) {
      tiles.push({ id: `${i}-${j}`, a: i, b: j });
    }
  }
  for (let k = tiles.length - 1; k > 0; k--) {
    const r = Math.floor(Math.random() * (k + 1));
    [tiles[k], tiles[r]] = [tiles[r], tiles[k]];
  }
  return tiles;
}

const PIP_POSITIONS: Record<number, [number, number][]> = {
  0: [],
  1: [[50, 50]],
  2: [[26, 26], [74, 74]],
  3: [[24, 24], [50, 50], [76, 76]],
  4: [[26, 26], [74, 26], [26, 74], [74, 74]],
  5: [[24, 24], [76, 24], [50, 50], [24, 76], [76, 76]],
  6: [[26, 20], [74, 20], [26, 50], [74, 50], [26, 80], [74, 80]],
};

const PIP_COLORS: Record<number, string> = {
  1: '#DC2626',
  2: '#1D4ED8',
  3: '#059669',
  4: '#7C3AED',
  5: '#B45309',
  6: '#1E3A8A',
};

const DominoHalfFace: React.FC<{ val: number; size?: 'sm' | 'md' }> = ({ val, size = 'md' }) => {
  const pips = PIP_POSITIONS[val] || [];
  const color = PIP_COLORS[val] || '#0F172A';
  return (
    <div className={`relative ${size === 'sm' ? 'w-7 h-7' : 'w-9 h-9'} rounded-md`}>
      {pips.map(([x, y], idx) => (
        <span
          key={idx}
          className="absolute rounded-full -translate-x-1/2 -translate-y-1/2 shadow-inner"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: size === 'sm' ? '5px' : '6.5px',
            height: size === 'sm' ? '5px' : '6.5px',
            backgroundColor: color,
          }}
        />
      ))}
    </div>
  );
};

export const Domino3DGame: React.FC = () => {
  const initDeal = () => {
    const deck = createDominoSet();
    return {
      playerHand: deck.slice(0, 7),
      aiHand: deck.slice(7, 14),
      boneyard: deck.slice(14),
    };
  };

  const [state, setState] = useState(() => {
    const deal = initDeal();
    return {
      ...deal,
      board: [] as { a: number; b: number; id: string }[],
      turn: 'player' as 'player' | 'ai',
      message: 'اختر قطعة من يدك لبدء السلسلة الثلاثية الأبعاد',
      winner: null as 'player' | 'ai' | 'draw' | null,
    };
  });

  const leftEnd = state.board.length > 0 ? state.board[0].a : null;
  const rightEnd = state.board.length > 0 ? state.board[state.board.length - 1].b : null;

  const canPlayTile = (t: DominoTile): ('left' | 'right')[] => {
    if (state.board.length === 0) return ['right'];
    const ends: ('left' | 'right')[] = [];
    if (t.a === leftEnd || t.b === leftEnd) ends.push('left');
    if (t.a === rightEnd || t.b === rightEnd) ends.push('right');
    return ends;
  };

  const runAiStep = (cur: typeof state): typeof state => {
    if (cur.winner) return cur;
    let aiHand = [...cur.aiHand];
    let boneyard = [...cur.boneyard];
    const board = [...cur.board];

    const findMatch = () => {
      if (board.length === 0) return { idx: 0, side: 'right' as const };
      const l = board[0].a;
      const r = board[board.length - 1].b;
      for (let i = 0; i < aiHand.length; i++) {
        const t = aiHand[i];
        if (t.a === l || t.b === l) return { idx: i, side: 'left' as const };
        if (t.a === r || t.b === r) return { idx: i, side: 'right' as const };
      }
      return null;
    };

    let pick = findMatch();
    while (!pick && boneyard.length > 0) {
      const drawn = boneyard.shift()!;
      aiHand.push(drawn);
      pick = findMatch();
    }

    if (!pick) {
      const pCanPlay = cur.playerHand.some((t) => {
        if (board.length === 0) return true;
        return t.a === board[0].a || t.b === board[0].a || t.a === board[board.length - 1].b || t.b === board[board.length - 1].b;
      });
      if (!pCanPlay && boneyard.length === 0) {
        const pSum = cur.playerHand.reduce((s, x) => s + x.a + x.b, 0);
        const aSum = aiHand.reduce((s, x) => s + x.a + x.b, 0);
        return {
          ...cur,
          aiHand,
          boneyard,
          turn: 'player',
          winner: pSum < aSum ? 'player' : pSum > aSum ? 'ai' : 'draw',
          message: pSum < aSum ? 'أُغلقت الجولة وفزت بأقل نقاط!' : 'أُغلقت الجولة وفاز المنافس بأقل نقاط!',
        };
      }
      return {
        ...cur,
        aiHand,
        boneyard,
        turn: 'player',
        message: 'لم يجد الذكاء قطعة مناسبة — دورك الآن!',
      };
    }

    const chosen = aiHand.splice(pick.idx, 1)[0];
    if (board.length === 0) {
      board.push(chosen);
    } else if (pick.side === 'left') {
      const l = board[0].a;
      board.unshift(chosen.b === l ? chosen : { id: chosen.id, a: chosen.b, b: chosen.a });
    } else {
      const r = board[board.length - 1].b;
      board.push(chosen.a === r ? chosen : { id: chosen.id, a: chosen.b, b: chosen.a });
    }

    const aiWon = aiHand.length === 0;
    return {
      ...cur,
      aiHand,
      boneyard,
      board,
      turn: 'player',
      winner: aiWon ? 'ai' : null,
      message: aiWon ? 'فاز المنافس الذكي بإفراغ يده أولاً!' : `لعب الذكاء [${chosen.a}|${chosen.b}] — دورك!`,
    };
  };

  const playPlayerTile = (tile: DominoTile, preferredSide?: 'left' | 'right') => {
    if (state.winner || state.turn !== 'player') return;
    const sides = canPlayTile(tile);
    if (sides.length === 0) return;
    const side = preferredSide && sides.includes(preferredSide) ? preferredSide : sides[0];
    const nextBoard = [...state.board];
    if (nextBoard.length === 0) {
      nextBoard.push(tile);
    } else if (side === 'left') {
      nextBoard.unshift(tile.b === leftEnd ? tile : { id: tile.id, a: tile.b, b: tile.a });
    } else {
      nextBoard.push(tile.a === rightEnd ? tile : { id: tile.id, b: tile.a, a: tile.b });
    }
    const nextHand = state.playerHand.filter((x) => x.id !== tile.id);
    playTasbeehTap(false);
    if (nextHand.length === 0) {
      setState({
        ...state,
        playerHand: nextHand,
        board: nextBoard,
        winner: 'player',
        message: 'أحسنت! أفرغت جميع قطع الدومينو وفزت بالجولة!',
      });
      return;
    }
    const afterPlayer = {
      ...state,
      playerHand: nextHand,
      board: nextBoard,
      turn: 'ai' as const,
      message: 'يفكر المنافس...',
    };
    setState(afterPlayer);
    window.setTimeout(() => {
      setState((prev) => runAiStep(prev));
    }, 450);
  };

  const drawFromBoneyard = () => {
    if (state.winner || state.turn !== 'player' || state.boneyard.length === 0) return;
    const nextYard = [...state.boneyard];
    const drawn = nextYard.shift()!;
    setState((prev) => ({
      ...prev,
      playerHand: [...prev.playerHand, drawn],
      boneyard: nextYard,
      message: `سحبت القطعة [${drawn.a}|${drawn.b}] من البنك`,
    }));
  };

  const passTurn = () => {
    if (state.winner || state.turn !== 'player') return;
    const afterPass = { ...state, turn: 'ai' as const, message: 'مررت الدور — دور المنافس...' };
    setState(afterPass);
    window.setTimeout(() => {
      setState((prev) => runAiStep(prev));
    }, 420);
  };

  const resetDomino = () => {
    const deal = initDeal();
    setState({
      ...deal,
      board: [],
      turn: 'player',
      message: 'جولة جديدة — اختر أي قطعة للبدء',
      winner: null,
    });
  };

  return (
    <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-[var(--text-primary)]">دومينو ثلاثي الأبعاد (Domino 3D)</h3>
          <p className="text-xs font-semibold text-[var(--accent-primary)]">{state.message}</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface-alt)]">
            قطع المنافس: {formatDigits(state.aiHand.length)}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface-alt)]">
            البنك: {formatDigits(state.boneyard.length)}
          </span>
          <button
            type="button"
            onClick={resetDomino}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] inline-flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>جديد</span>
          </button>
        </div>
      </div>

      {/* Felt 3D Domino Table */}
      <div
        dir="ltr"
        className="rounded-2xl p-5 min-h-[160px] flex items-center gap-2 overflow-x-auto shadow-inner"
        style={{
          background: 'radial-gradient(circle at 50% 45%, #3D160F 0%, #240A06 80%)',
          border: '6px solid #5D2E18',
        }}
      >
        {state.board.length === 0 ? (
          <div className="w-full text-center text-amber-100/80 text-xs font-bold py-8">
            اضغط على إحدى قطع الدومينو في الأسفل لوضعها على الطاولة الخشبية ثلاثية الأبعاد
          </div>
        ) : (
          <div className="flex items-center gap-1.5 mx-auto">
            {state.board.map((tile, idx) => (
              <div
                key={`${tile.id}-${idx}`}
                className="flex items-center rounded-xl p-1 shrink-0"
                style={{
                  background: 'linear-gradient(145deg, #FFFFFF 0%, #F1EDE4 70%, #D6CEC0 100%)',
                  boxShadow: '0 6px 12px rgba(0,0,0,0.48), inset 0 1px 0 rgba(255,255,255,0.9)',
                  borderBottom: '4px solid #B8AE9D',
                }}
              >
                <DominoHalfFace val={tile.a} size="sm" />
                <div className="w-[1.5px] h-6 bg-slate-400/70 mx-0.5" />
                <DominoHalfFace val={tile.b} size="sm" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Player Hand */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[var(--text-secondary)]">
            قطعك المتاحة ({formatDigits(state.playerHand.length)}):
            {leftEnd !== null && ` · الأطراف المفتوحة: [${formatDigits(leftEnd)}] و [${formatDigits(rightEnd!)}]`}
          </span>
          <div className="flex items-center gap-2">
            {state.boneyard.length > 0 && !state.winner && (
              <button
                type="button"
                onClick={drawFromBoneyard}
                className="min-h-[34px] px-3 rounded-xl bg-[var(--gold-soft)] text-[var(--accent-gold)] text-xs font-bold"
              >
                سحب قطعة (+1)
              </button>
            )}
            {!state.winner && state.boneyard.length === 0 && (
              <button
                type="button"
                onClick={passTurn}
                className="min-h-[34px] px-3 rounded-xl bg-[var(--bg-surface-alt)] text-xs font-bold"
              >
                تمرير الدور
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-2.5">
          {state.playerHand.map((tile) => {
            const playable = canPlayTile(tile);
            const active = playable.length > 0 && state.turn === 'player' && !state.winner;
            return (
              <div key={tile.id} className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  disabled={!active}
                  onClick={() => playPlayerTile(tile)}
                  className={`flex flex-col items-center rounded-xl p-1.5 transition-all ${
                    active ? 'hover:-translate-y-1.5 cursor-pointer ring-2 ring-amber-400' : 'opacity-45'
                  }`}
                  style={{
                    background: 'linear-gradient(145deg, #FFFFFF 0%, #F5F0E6 75%, #DDD5C7 100%)',
                    boxShadow: '0 6px 14px rgba(0,0,0,0.22)',
                    borderBottom: '4px solid #C2B8A6',
                  }}
                >
                  <DominoHalfFace val={tile.a} />
                  <div className="w-7 h-[1.5px] bg-slate-400/75 my-0.5" />
                  <DominoHalfFace val={tile.b} />
                </button>
                {active && playable.length === 2 && (
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => playPlayerTile(tile, 'left')}
                      className="px-1.5 py-0.5 rounded bg-[var(--accent-primary)] text-white text-[10px] font-bold"
                    >
                      يسار
                    </button>
                    <button
                      type="button"
                      onClick={() => playPlayerTile(tile, 'right')}
                      className="px-1.5 py-0.5 rounded bg-[var(--accent-gold)] text-white text-[10px] font-bold"
                    >
                      يمين
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. BACKGAMMON & FRIENDS 3D (الطاولة ثلاثية الأبعاد)
// ============================================================================
export const Backgammon3DGame: React.FC<{ boardThemeId?: GameBoardThemeId }> = ({
  boardThemeId = 'walnut_maple',
}) => {
  const theme = GAME_BOARD_THEMES[boardThemeId] || GAME_BOARD_THEMES.walnut_maple;
  // Points 0..23: positive = white count (moves 23 -> 0), negative = black count (moves 0 -> 23)
  const makeInitialPoints = () => {
    const pts = Array<number>(24).fill(0);
    pts[23] = 2;
    pts[12] = 5;
    pts[7] = 3;
    pts[5] = 5;
    pts[0] = -2;
    pts[11] = -5;
    pts[16] = -3;
    pts[18] = -5;
    return pts;
  };

  const [points, setPoints] = useState<number[]>(makeInitialPoints);
  const [dice, setDice] = useState<[number, number]>([4, 2]);
  const [diceRolling, setDiceRolling] = useState(false);
  const [movesLeft, setMovesLeft] = useState<number[]>([4, 2]);
  const [turn, setTurn] = useState<'w' | 'b'>('w');
  const [selectedPt, setSelectedPt] = useState<number | null>(null);
  const [borneOff, setBorneOff] = useState<{ w: number; b: number }>({ w: 0, b: 0 });
  const [mode, setMode] = useState<'friends' | 'ai'>('ai');
  const [notice, setNotice] = useState('اضغط النرد في وسط اللوحة للرمي أو اختر حجراً لتحريكه');

  const rollDice = (nextTurn?: 'w' | 'b') => {
    setDiceRolling(true);
    window.setTimeout(() => setDiceRolling(false), 380);
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    const mvs = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];
    setDice([d1, d2]);
    setMovesLeft(mvs);
    setSelectedPt(null);
    if (nextTurn) setTurn(nextTurn);
    playTasbeehTap(false);
    setNotice(`النرد الذهبي: [${formatDigits(d1)}] و [${formatDigits(d2)}]`);
  };

  const tryMove = (fromIdx: number, die: number, side: 'w' | 'b', curPts: number[]) => {
    const dest = side === 'w' ? fromIdx - die : fromIdx + die;
    if (side === 'w' && dest < 0) return { ok: true, bearOff: true, dest: -1 };
    if (side === 'b' && dest > 23) return { ok: true, bearOff: true, dest: 24 };
    const targetVal = curPts[dest];
    if (side === 'w' && targetVal <= -2) return { ok: false };
    if (side === 'b' && targetVal >= 2) return { ok: false };
    return { ok: true, bearOff: false, dest };
  };

  const applyPointClick = (idx: number) => {
    if (turn === 'b' && mode === 'ai') return;
    if (movesLeft.length === 0) {
      rollDice();
      return;
    }

    const pieceSign = turn === 'w' ? 1 : -1;
    if (selectedPt === null) {
      if ((turn === 'w' && points[idx] > 0) || (turn === 'b' && points[idx] < 0)) {
        setSelectedPt(idx);
      }
      return;
    }

    if (selectedPt === idx) {
      setSelectedPt(null);
      return;
    }

    const dist = turn === 'w' ? selectedPt - idx : idx - selectedPt;
    const dieIdx = movesLeft.indexOf(dist);
    if (dieIdx === -1) {
      if ((turn === 'w' && points[idx] > 0) || (turn === 'b' && points[idx] < 0)) {
        setSelectedPt(idx);
      }
      return;
    }

    const res = tryMove(selectedPt, dist, turn, points);
    if (!res.ok) return;

    const nextPts = [...points];
    nextPts[selectedPt] -= pieceSign;
    if (!res.bearOff) {
      if (turn === 'w' && nextPts[idx] === -1) {
        nextPts[idx] = 1;
        nextPts[0] -= 1; // Send single opponent checker back to start
      } else if (turn === 'b' && nextPts[idx] === 1) {
        nextPts[idx] = -1;
        nextPts[23] += 1;
      } else {
        nextPts[idx] += pieceSign;
      }
    } else {
      setBorneOff((b) => ({ ...b, [turn]: b[turn] + 1 }));
    }

    const nextMoves = [...movesLeft];
    nextMoves.splice(dieIdx, 1);
    setPoints(nextPts);
    setSelectedPt(null);
    playTasbeehTap(true);

    if (nextMoves.length === 0) {
      const nextSide = turn === 'w' ? 'b' : 'w';
      setTurn(nextSide);
      if (mode === 'ai' && nextSide === 'b') {
        setNotice('يلعب المنافس الذكي الآن...');
        window.setTimeout(() => {
          const d1 = Math.floor(Math.random() * 6) + 1;
          const d2 = Math.floor(Math.random() * 6) + 1;
          setDice([d1, d2]);
          const aiPts = [...nextPts];
          let movedAny = false;
          for (const d of [d1, d2]) {
            for (let p = 0; p < 24; p++) {
              if (aiPts[p] < 0) {
                const check = tryMove(p, d, 'b', aiPts);
                if (check.ok && !check.bearOff && check.dest !== undefined) {
                  aiPts[p] += 1;
                  aiPts[check.dest] = aiPts[check.dest] === 1 ? -1 : aiPts[check.dest] - 1;
                  movedAny = true;
                  break;
                }
              }
            }
          }
          setPoints(aiPts);
          rollDice('w');
          setNotice(movedAny ? `لعب الذكاء [${formatDigits(d1)}, ${formatDigits(d2)}] — دورك!` : 'دورك الآن — العب بنردك الذهبي');
        }, 500);
      } else {
        rollDice(nextSide);
      }
    } else {
      setMovesLeft(nextMoves);
    }
  };

  const renderHalfRow = (indices: number[], isTop: boolean) => (
    <div className="grid grid-cols-6 gap-1 flex-1">
      {indices.map((ptIdx) => {
        const val = points[ptIdx];
        const count = Math.abs(val);
        const isWhite = val > 0;
        const isSel = selectedPt === ptIdx;
        const isEven = ptIdx % 2 === 0;
        return (
          <button
            key={ptIdx}
            type="button"
            onClick={() => applyPointClick(ptIdx)}
            className={`relative h-32 sm:h-36 flex ${isTop ? 'flex-col items-center pt-1' : 'flex-col-reverse items-center pb-1'} rounded-md transition ${
              isSel ? 'ring-2 ring-amber-400 bg-amber-400/20' : ''
            }`}
          >
            {/* Pointed Triangle Backgammon Wedge */}
            <svg viewBox="0 0 40 120" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
              <polygon
                points={isTop ? '2,0 38,0 20,108' : '2,120 38,120 20,12'}
                fill={isEven ? '#7C2D12' : '#E7D5B8'}
                stroke="rgba(0,0,0,0.22)"
                strokeWidth="1"
              />
            </svg>
            {/* Stacked 3D Wood Checkers */}
            {Array.from({ length: Math.min(5, count) }, (_, k) => (
              <span
                key={k}
                className="relative z-10 w-6 h-6 sm:w-7 sm:h-7 rounded-full -my-0.5 flex items-center justify-center text-[10px] font-bold shadow-md border"
                style={{
                  background: isWhite
                    ? 'radial-gradient(circle at 30% 28%, #FFF9EC 0%, #DFBD87 65%, #9B713B 100%)'
                    : 'radial-gradient(circle at 30% 28%, #63402B 0%, #2C170B 72%, #110804 100%)',
                  borderColor: isWhite ? '#A47843' : '#0E0603',
                  color: isWhite ? '#4A2B11' : '#FDE68A',
                }}
              >
                {k === 4 && count > 5 ? formatDigits(count) : ''}
              </span>
            ))}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            لعبة الطاولة 3D (Backgammon & Friends)
          </h3>
          <p className="text-xs font-semibold text-[var(--accent-primary)]">{notice}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(['ai', 'friends'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className="min-h-[34px] px-3 rounded-xl text-xs font-bold border"
              style={{
                backgroundColor: mode === m ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: mode === m ? 'var(--accent-contrast)' : 'var(--text-primary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {m === 'ai' ? 'ضد الذكاء' : 'مع الأصدقاء'}
            </button>
          ))}
          <button
            type="button"
            onClick={() => rollDice()}
            className="min-h-[34px] px-3 rounded-xl bg-[var(--accent-gold)] text-white text-xs font-bold"
          >
            رمي النرد ({formatDigits(dice[0])} · {formatDigits(dice[1])})
          </button>
          <button
            type="button"
            onClick={() => {
              setPoints(makeInitialPoints());
              setBorneOff({ w: 0, b: 0 });
              rollDice('w');
            }}
            className="min-h-[34px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold inline-flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>جديد</span>
          </button>
        </div>
      </div>

      {/* Twin 3D Golden Dice + Score */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-[var(--bg-surface-alt)] text-xs font-bold">
        <span>
          الدور: <strong style={{ color: 'var(--accent-primary)' }}>{turn === 'w' ? 'الخشب الفاتح' : 'الجوزي الداكن'}</strong> · الحركات المتبقية:{' '}
          {movesLeft.length > 0 ? movesLeft.map((d) => formatDigits(d)).join(' , ') : 'ارمِ النرد'}
        </span>
        <div className="flex items-center gap-2">
          {dice.map((d, idx) => (
            <span
              key={idx}
              className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm text-amber-950 shadow-md"
              style={{
                background: 'linear-gradient(145deg, #FEF08A 0%, #EAB308 65%, #A16207 100%)',
                border: '1px solid #CA8A04',
              }}
            >
              {formatDigits(d)}
            </span>
          ))}
          <span className="ms-2">الخارج: أبيض {formatDigits(borneOff.w)} / أسود {formatDigits(borneOff.b)}</span>
        </div>
      </div>

      {/* 3D Wooden Backgammon Case with Central 3D Rolling Dice */}
      <div
        dir="ltr"
        className="rounded-2xl p-3 sm:p-4 space-y-2 shadow-xl relative"
        style={{
          background: theme.frameBg,
          border: `6px solid ${theme.frameBorder}`,
        }}
      >
        <div
          className="rounded-xl p-2 shadow-inner space-y-3 relative"
          style={{ backgroundColor: theme.surfaceBg }}
        >
          {/* Top Row (12..17 | Bar | 18..23) */}
          <div className="flex gap-2">
            {renderHalfRow([12, 13, 14, 15, 16, 17], true)}
            <div className="w-4 rounded shadow-inner" style={{ background: theme.frameBg }} />
            {renderHalfRow([18, 19, 20, 21, 22, 23], true)}
          </div>
          {/* Bottom Row (11..6 | Bar | 5..0) */}
          <div className="flex gap-2">
            {renderHalfRow([11, 10, 9, 8, 7, 6], false)}
            <div className="w-4 rounded shadow-inner" style={{ background: theme.frameBg }} />
            {renderHalfRow([5, 4, 3, 2, 1, 0], false)}
          </div>

          {/* Interactive Central 3D Rolling Dice Button in Middle of Board */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
            <button
              type="button"
              onClick={() => rollDice()}
              title="انقر لرمي النرد ثلاثي الأبعاد"
              className="pointer-events-auto flex items-center gap-2 px-3 py-2 rounded-2xl bg-black/55 backdrop-blur-md border border-amber-300/60 shadow-2xl transition-transform active:scale-95"
            >
              <Die3DSvg value={dice[0]} rolling={diceRolling} size={42} gold />
              <Die3DSvg value={dice[1]} rolling={diceRolling} size={42} gold />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. TIC-TAC-TOE UNIVERSE (3x3 & 5x5 CHALKBOARD + SOUND TOGGLE — Screenshot 09-19-20)
// ============================================================================
export const ChalkboardTicTacToeGame: React.FC = () => {
  const [gridSize, setGridSize] = useState<3 | 5>(3);
  const [board, setBoard] = useState<('X' | 'O' | null)[]>(() => Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [mode, setMode] = useState<'ai' | 'local'>('ai');
  const [soundOn, setSoundOn] = useState(true);
  const [score, setScore] = useState({ x: 0, o: 0 });

  const checkWinner = (b: ('X' | 'O' | null)[], size: 3 | 5): 'X' | 'O' | 'draw' | null => {
    const winLen = size === 3 ? 3 : 4;
    const dirs = [
      [0, 1],
      [1, 0],
      [1, 1],
      [1, -1],
    ];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const cell = b[r * size + c];
        if (!cell) continue;
        for (const [dr, dc] of dirs) {
          let streak = 1;
          for (let step = 1; step < winLen; step++) {
            const nr = r + dr * step;
            const nc = c + dc * step;
            if (nr >= 0 && nr < size && nc >= 0 && nc < size && b[nr * size + nc] === cell) {
              streak++;
            } else break;
          }
          if (streak >= winLen) return cell;
        }
      }
    }
    return b.every(Boolean) ? 'draw' : null;
  };

  const winner = useMemo(() => checkWinner(board, gridSize), [board, gridSize]);

  const resetBoard = (nextSize: 3 | 5 = gridSize) => {
    setGridSize(nextSize);
    setBoard(Array(nextSize * nextSize).fill(null));
    setTurn('X');
  };

  const handleCell = (idx: number) => {
    if (board[idx] || winner) return;
    const next = [...board];
    next[idx] = turn;
    if (soundOn) playTasbeehTap(false);
    setBoard(next);

    const wAfter = checkWinner(next, gridSize);
    if (wAfter === 'X') {
      setScore((s) => ({ ...s, x: s.x + 1 }));
      return;
    }
    if (wAfter === 'draw') return;

    if (mode === 'local') {
      setTurn(turn === 'X' ? 'O' : 'X');
      return;
    }

    setTurn('O');
    window.setTimeout(() => {
      const empties = next.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
      if (empties.length === 0) return;
      // Pick winning move, block move, center, or random
      let pick: number | undefined;
      for (const candidate of empties) {
        const t = [...next];
        t[candidate] = 'O';
        if (checkWinner(t, gridSize) === 'O') { pick = candidate; break; }
      }
      if (pick === undefined) {
        for (const candidate of empties) {
          const t = [...next];
          t[candidate] = 'X';
          if (checkWinner(t, gridSize) === 'X') { pick = candidate; break; }
        }
      }
      if (pick === undefined) {
        const center = Math.floor((gridSize * gridSize) / 2);
        pick = next[center] === null ? center : empties[Math.floor(Math.random() * empties.length)];
      }
      next[pick] = 'O';
      if (soundOn) playTasbeehTap(true);
      setBoard([...next]);
      const aiW = checkWinner(next, gridSize);
      if (aiW === 'O') setScore((s) => ({ ...s, o: s.o + 1 }));
      setTurn('X');
    }, 320);
  };

  return (
    <div
      className="rounded-3xl p-5 sm:p-7 max-w-xl mx-auto space-y-5 shadow-2xl text-white"
      style={{
        background: 'radial-gradient(circle at 50% 30%, #275C34 0%, #193D22 65%, #112A17 100%)',
        border: '8px solid #5C3A1E',
      }}
    >
      {/* Chalkboard Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xl sm:text-2xl font-extrabold tracking-wide text-amber-300 drop-shadow">
            Tic-Tac-Toe Universe ({formatDigits(gridSize)}×{formatDigits(gridSize)})
          </h3>
          <p className="text-xs text-emerald-100/85">
            {gridSize === 5 ? 'صل ٤ رموز متتالية على السبورة الخضراء' : 'النسخة الكلاسيكية ٣×٣ بالطبشور الأبيض'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSoundOn((v) => !v)}
          className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold inline-flex items-center gap-1.5 border border-white/25"
        >
          {soundOn ? <Volume2 className="w-4 h-4 text-amber-300" /> : <VolumeX className="w-4 h-4 text-slate-300" />}
          <span>{soundOn ? 'الصوت مفعل' : 'صامت'}</span>
        </button>
      </div>

      {/* Controls: Grid 3x3 vs 5x5 + AI / Local */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          {([3, 5] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => resetBoard(sz)}
              className="min-h-[36px] px-3.5 rounded-xl text-xs font-bold border transition"
              style={{
                backgroundColor: gridSize === sz ? '#F59E0B' : 'rgba(255,255,255,0.1)',
                color: gridSize === sz ? '#0F172A' : '#FFFFFF',
                borderColor: 'rgba(255,255,255,0.28)',
              }}
            >
              {formatDigits(sz)} × {formatDigits(sz)}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {(['ai', 'local'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => { setMode(m); resetBoard(gridSize); }}
              className="min-h-[36px] px-3.5 rounded-xl text-xs font-bold border"
              style={{
                backgroundColor: mode === m ? '#10B981' : 'rgba(255,255,255,0.1)',
                color: '#FFFFFF',
                borderColor: 'rgba(255,255,255,0.28)',
              }}
            >
              {m === 'ai' ? 'ضد الذكاء' : 'لاعبان'}
            </button>
          ))}
        </div>
      </div>

      {/* Chalkboard Grid */}
      <div
        dir="ltr"
        className="grid mx-auto max-w-[360px] aspect-square p-2"
        style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
      >
        {board.map((cell, idx) => {
          const r = Math.floor(idx / gridSize);
          const c = idx % gridSize;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleCell(idx)}
              className="flex items-center justify-center font-extrabold select-none transition active:scale-95"
              style={{
                borderRight: c < gridSize - 1 ? '3px dashed rgba(255,255,255,0.72)' : 'none',
                borderBottom: r < gridSize - 1 ? '3px dashed rgba(255,255,255,0.72)' : 'none',
                fontSize: gridSize === 3 ? '2.8rem' : '1.9rem',
                color: cell === 'X' ? '#FCA5A5' : '#86EFAC',
                textShadow: '0 0 8px rgba(255,255,255,0.35)',
              }}
            >
              {cell || ''}
            </button>
          );
        })}
      </div>

      {/* Scoreboard & Wooden Gold Play Again Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="text-xs font-bold space-x-3 space-x-reverse">
          <span className="text-rose-200">X: {formatDigits(score.x)}</span>
          <span className="text-emerald-200">O: {formatDigits(score.o)}</span>
          <span className="text-amber-200">
            {winner === 'draw'
              ? 'تعادل!'
              : winner
                ? `فاز ${winner}!`
                : `الدور: ${turn}`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => resetBoard(gridSize)}
          className="min-h-[42px] px-6 py-2 rounded-xl font-extrabold text-sm text-amber-950 shadow-lg active:scale-95"
          style={{
            background: 'linear-gradient(180deg, #FCD34D 0%, #D97706 100%)',
            border: '2px solid #FEF3C7',
          }}
        >
          لعب جديد!
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// 5. WOW WORD WHEEL (عجلة الكلمات التراثية)
// ============================================================================
const WOW_LEVELS = [
  { letters: ['ن', 'و', 'ر', 'ا', 'ل'], words: ['نور', 'نار', 'لون', 'ولن', 'نال', 'ران', 'اول'] },
  { letters: ['ص', 'ب', 'ر', 'ح', 'م'], words: ['صبر', 'رحم', 'بحر', 'صحب', 'حرب', 'رمح', 'صبح'] },
  { letters: ['ع', 'ل', 'م', 'ح', 'ك'], words: ['علم', 'حكم', 'ملك', 'حلم', 'عمل', 'كمل', 'لحم'] },
  { letters: ['ف', 'ج', 'ر', 'س', 'ل'], words: ['فجر', 'سفر', 'جلس', 'رجل', 'سجل', 'فرج', 'جرس'] },
  { letters: ['ق', 'ل', 'م', 'ب', 'د'], words: ['قلم', 'قلب', 'بلد', 'بدل', 'لقب', 'مدق', 'قدم'] },
  { letters: ['ش', 'م', 'س', 'ق', 'ر'], words: ['شمس', 'قمر', 'شرق', 'مرق', 'سمر', 'رقم', 'قسم'] },
  { letters: ['ك', 'ت', 'ا', 'ب', 'ن'], words: ['كتاب', 'كتب', 'نبت', 'بنك', 'تاب', 'بات', 'ناب'] },
  { letters: ['ز', 'ه', 'ر', 'ا', 'ن'], words: ['زهر', 'نهر', 'هنا', 'نار', 'زان', 'نزه', 'رهن'] },
  { letters: ['ح', 'ب', 'ل', 'ا', 'س'], words: ['حبل', 'سحب', 'حساب', 'سبح', 'لبس', 'ساح', 'سلح'] },
  { letters: ['غ', 'ي', 'م', 'ث', 'ر'], words: ['غيث', 'غيم', 'ثمر', 'غرم', 'ثغر', 'غير', 'رمي'] },
  { letters: ['ط', 'ي', 'ر', 'ا', 'ن'], words: ['طير', 'طيران', 'طار', 'نار', 'ناي', 'راي', 'اين'] },
  { letters: ['س', 'م', 'ا', 'ء', 'ع'], words: ['سماء', 'ماء', 'سماع', 'سمع', 'عام', 'معا', 'ساع'] },
  { letters: ['د', 'ر', 'س', 'و', 'ق'], words: ['درس', 'دور', 'سوق', 'قدر', 'ورق', 'سود', 'قوس'] },
  { letters: ['خ', 'ي', 'ر', 'ن', 'ا'], words: ['خير', 'خيار', 'نار', 'نير', 'راي', 'اخي', 'خان'] },
  { letters: ['م', 'د', 'ي', 'ن', 'ة'], words: ['مدينة', 'دين', 'ندم', 'نية', 'ديم', 'مني', 'يدة'] },
  { letters: ['ف', 'و', 'ز', 'ع', 'م'], words: ['فوز', 'عزم', 'زعم', 'موز', 'عوف', 'وزع', 'فزع'] },
];

export const WowWordWheelGame: React.FC = () => {
  const [lvlIdx, setLvlIdx] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [wheelOrder, setWheelOrder] = useState<number[]>([0, 1, 2, 3, 4]);
  const level = WOW_LEVELS[lvlIdx];

  const currentGuess = pickedIndices.map((i) => level.letters[i]).join('');

  const submitGuess = (indices: number[]) => {
    const word = indices.map((i) => level.letters[i]).join('');
    if (level.words.includes(word) && !foundWords.includes(word)) {
      playTasbeehTap(true);
      setFoundWords((f) => [...f, word]);
      setPickedIndices([]);
    }
  };

  const toggleLetter = (origIdx: number) => {
    if (pickedIndices.includes(origIdx)) return;
    const next = [...pickedIndices, origIdx];
    setPickedIndices(next);
    submitGuess(next);
  };

  return (
    <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] max-w-2xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            عجلة الكلمات العربية (WoW Word Wheel) — المستوى {formatDigits(lvlIdx + 1)}
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            اضغط الحروف في العجلة لتكوين {formatDigits(level.words.length)} كلمات فصيحة
          </p>
        </div>
        <div className="flex gap-1.5">
          {WOW_LEVELS.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => { setLvlIdx(i); setFoundWords([]); setPickedIndices([]); }}
              className="w-8 h-8 rounded-xl text-xs font-bold border"
              style={{
                backgroundColor: lvlIdx === i ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: lvlIdx === i ? 'var(--accent-contrast)' : 'var(--text-primary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {formatDigits(i + 1)}
            </button>
          ))}
        </div>
      </div>

      {/* Found & Hidden Crossword Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {level.words.map((w) => {
          const found = foundWords.includes(w);
          return (
            <div
              key={w}
              className="rounded-xl p-2.5 text-center font-arabic-serif font-bold text-base border"
              style={{
                backgroundColor: found ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                borderColor: found ? 'var(--accent-primary)' : 'var(--border-subtle)',
                color: found ? 'var(--accent-primary)' : 'var(--text-muted)',
              }}
            >
              {found ? w : w.split('').map(() => '□').join(' ')}
            </div>
          );
        })}
      </div>

      {/* Active Guess Bar */}
      <div className="flex items-center justify-center gap-2 min-h-[46px]">
        <span className="px-5 py-2 rounded-2xl bg-[var(--gold-soft)] text-[var(--accent-gold)] font-arabic-serif font-bold text-xl min-w-[140px] text-center">
          {currentGuess || '...'}
        </span>
        {pickedIndices.length > 0 && (
          <button
            type="button"
            onClick={() => setPickedIndices([])}
            className="p-2.5 rounded-xl bg-[var(--bg-surface-alt)] text-xs font-bold"
            aria-label="Clear"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Circular Interactive Letter Wheel */}
      <div className="relative w-56 h-56 mx-auto rounded-full bg-[var(--bg-surface-alt)] border-4 border-[var(--accent-primary)]/40 shadow-inner flex items-center justify-center">
        <button
          type="button"
          onClick={() => setWheelOrder((o) => [...o].sort(() => Math.random() - 0.5))}
          aria-label="Shuffle letters"
          className="w-11 h-11 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center shadow-sm hover:scale-105"
        >
          <Shuffle className="w-4 h-4 text-[var(--accent-primary)]" />
        </button>

        {wheelOrder.map((origIdx, posIdx) => {
          const angle = (posIdx / 5) * Math.PI * 2 - Math.PI / 2;
          const rx = 74 * Math.cos(angle);
          const ry = 74 * Math.sin(angle);
          const selected = pickedIndices.includes(origIdx);
          return (
            <button
              key={origIdx}
              type="button"
              onClick={() => toggleLetter(origIdx)}
              className="absolute w-14 h-14 rounded-full font-arabic-serif text-xl font-bold shadow-md transition-transform active:scale-95"
              style={{
                transform: `translate(${rx.toFixed(1)}px, ${ry.toFixed(1)}px)`,
                backgroundColor: selected ? 'var(--accent-gold)' : 'var(--bg-surface)',
                color: selected ? '#FFFFFF' : 'var(--text-primary)',
                border: '2px solid var(--accent-primary)',
              }}
            >
              {level.letters[origIdx]}
            </button>
          );
        })}
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => {
            const nextMissing = level.words.find((w) => !foundWords.includes(w));
            if (nextMissing) setFoundWords((f) => [...f, nextMissing]);
          }}
          className="min-h-[38px] px-4 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
          <span>كشف كلمة مساعدة</span>
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// 6. TRIVIADOR (غزو القلاع والأقاليم الثقافي)
// ============================================================================
interface TriviadorRegion {
  id: number;
  name: string;
  owner: 'player' | 'ai' | 'neutral';
  power: number;
}

const TRIVIADOR_QUESTIONS = [
  { q: 'ما هي أطول سورة في القرآن الكريم؟', options: ['البقرة', 'آل عمران', 'النساء'], correct: 0 },
  { q: 'في أي عام هجري فُتحت مكة المكرمة؟', options: ['6 هـ', '8 هـ', '10 هـ'], correct: 1 },
  { q: 'من هو مؤسس علم الجبر وصاحب كتاب الجبر والمقابلة؟', options: ['الخوارزمي', 'ابن سينا', 'الرازي'], correct: 0 },
  { q: 'كم عدد ولايات الجزائر حالياً؟', options: ['48 ولاية', '58 ولاية', '69 ولاية'], correct: 2 },
  { q: 'ما هي السورة التي تسمى عروس القرآن في الآثار؟', options: ['الرحمن', 'يس', 'الملك'], correct: 0 },
  { q: 'من القائد المسلم الذي فتح الأندلس عام 92 هـ؟', options: ['طارق بن زياد', 'عقبة بن نافع', 'صلاح الدين'], correct: 0 },
  { q: 'أين تقع مدينة بجاية العلمية التاريخية؟', options: ['تونس', 'الجزائر', 'المغرب'], correct: 1 },
  { q: 'كم عدد أركان الإيمان؟', options: ['خمسة', 'ستة', 'سبعة'], correct: 1 },
  { q: 'ما أكبر محيط في الكرة الأرضية؟', options: ['المحيط الأطلسي', 'المحيط الهادئ', 'المحيط الهندي'], correct: 1 },
  { q: 'من هو الصحابي الذي لُقّب بأمين هذه الأمة؟', options: ['أبو عبيدة بن الجراح', 'سعد بن معاذ', 'معاذ بن جبل'], correct: 0 },
  { q: 'أين تقع جامعة القرويين الأقدم في العالم؟', options: ['القاهرة', 'فاس', 'بغداد'], correct: 1 },
  { q: 'من شاعر الثورة الجزائرية مؤلف نشيد قسماً؟', options: ['مفدي زكريا', 'محمد العيد آل خليفة', 'نزار قباني'], correct: 0 },
  { q: 'ما الكوكب الملقب بالكوكب الأحمر؟', options: ['الزهرة', 'المريخ', 'زحل'], correct: 1 },
  { q: 'من العالم الذي اكتشف البنسلين عام 1928؟', options: ['لويس باستور', 'ألكسندر فليمنغ', 'روبرت كوخ'], correct: 1 },
  { q: 'كم عدد أجزاء القرآن الكريم؟', options: ['24 جزءاً', '30 جزءاً', '60 جزءاً'], correct: 1 },
  { q: 'من مؤلف كتاب المقدمة ومؤسس علم الاجتماع؟', options: ['ابن خلدون', 'الفارابي', 'الطبري'], correct: 0 },
  { q: 'ما هي عاصمة المملكة الأردنية الهاشمية؟', options: ['عمّان', 'دمشق', 'إربد'], correct: 0 },
  { q: 'كم عدد حلقات الشعار الأولمبي؟', options: ['4 حلقات', '5 حلقات', '6 حلقات'], correct: 1 },
  { q: 'من الطبيب العربي الذي اكتشف الدورة الدموية الصغرى؟', options: ['ابن النفيس', 'ابن سينا', 'الزهراوي'], correct: 0 },
  { q: 'أي دولة فازت بكأس العالم لكرة القدم عام 2022؟', options: ['فرنسا', 'الأرجنتين', 'البرازيل'], correct: 1 },
  { q: 'ما المعدن السائل الوحيد في درجة حرارة الغرفة؟', options: ['الحديد', 'الزئبق', 'الألمنيوم'], correct: 1 },
  { q: 'في أي سنة ميلادية فُتحت القسطنطينية؟', options: ['1453 م', '1492 م', '1517 م'], correct: 0 },
  { q: 'ما أسرع حيوان بري على وجه الأرض؟', options: ['الأسد', 'الفهد الصياد', 'النمر'], correct: 1 },
  { q: 'من القائد الجزائري الذي أسس الدولة الحديثة سنة 1832؟', options: ['الأمير عبد القادر', 'الحاج أحمد باي', 'المقراني'], correct: 0 },
  { q: 'ما المضيق الذي يفصل إفريقيا عن أوروبا؟', options: ['مضيق هرمز', 'مضيق جبل طارق', 'مضيق باب المندب'], correct: 1 },
  { q: 'ما اسم الغاز الأكثر وفرة في الغلاف الجوي؟', options: ['الأكسجين', 'النيتروجين', 'الهيدروجين'], correct: 1 },
  { q: 'من مؤلف موسوعة القانون في الطب؟', options: ['ابن سينا', 'ابن الهيثم', 'الرازي'], correct: 0 },
  { q: 'في أي عام توجت الجزائر بكأس أمم إفريقيا في القاهرة؟', options: ['1990', '2019', '2021'], correct: 1 },
  { q: 'كم عدد السجدات في القرآن الكريم على المشهور؟', options: ['10 سجدات', '14 أو 15 سجدة', '20 سجدة'], correct: 1 },
  { q: 'من الأديب العربي الحائز على جائزة نوبل 1988؟', options: ['نجيب محفوظ', 'طه حسين', 'العقاد'], correct: 0 },
  { q: 'ما اسم السورة التي تعدل ثلث القرآن الكريم؟', options: ['الإخلاص', 'الفلق', 'القدر'], correct: 0 },
  { q: 'أين توجد مدينة البتراء الأثرية المنحوتة في الصخر؟', options: ['لبنان', 'الأردن', 'عُمان'], correct: 1 },
  { q: 'ما اسم النجم الثابت الدال على جهة الشمال؟', options: ['سهيل', 'النجم القطبي', 'الشعرى'], correct: 1 },
  { q: 'من مؤسس علم العَروض وواضع معجم العين؟', options: ['سيبويه', 'الخليل بن أحمد الفراهيدي', 'الأصمعي'], correct: 1 },
  { q: 'ما اسم ناقة النبي صلى الله عليه وسلم؟', options: ['القصواء', 'البراق', 'العنقاء'], correct: 0 },
  { q: 'من العالم الجزائري صاحب أكثر من ألف براءة اختراع؟', options: ['بلقاسم حبة', 'نضال قسوم', 'إلياس زرهوني'], correct: 0 },
];

export const TriviadorConquestGame: React.FC = () => {
  const makeRegions = (): TriviadorRegion[] => [
    { id: 0, name: 'قلعة الأندلس', owner: 'player', power: 400 },
    { id: 1, name: 'تلمسان العلمية', owner: 'neutral', power: 200 },
    { id: 2, name: 'رباط القيروان', owner: 'neutral', power: 250 },
    { id: 3, name: 'بغداد الحكمة', owner: 'neutral', power: 300 },
    { id: 4, name: 'حاضرة دمشق', owner: 'neutral', power: 250 },
    { id: 5, name: 'قلعة الخصم', owner: 'ai', power: 400 },
  ];

  const [regions, setRegions] = useState<TriviadorRegion[]>(makeRegions);
  const [targetRegionId, setTargetRegionId] = useState<number | null>(null);
  const [qIdx, setQIdx] = useState(0);
  const [statusMsg, setStatusMsg] = useState('اختر إقليماً محايداً أو تابعاً للخصم لغزوه بالإجابة الصحيحة');

  const activeQuestion = TRIVIADOR_QUESTIONS[qIdx % TRIVIADOR_QUESTIONS.length];

  const answerConquest = (choiceIdx: number) => {
    if (targetRegionId === null) return;
    const isCorrect = choiceIdx === activeQuestion.correct;
    const nextRegions = regions.map((reg) => ({ ...reg }));
    const target = nextRegions.find((r) => r.id === targetRegionId);

    if (isCorrect && target) {
      playTasbeehTap(true);
      target.owner = 'player';
      target.power += 200;
      setStatusMsg(`إجابة صحيحة! فتحت "${target.name}" (+200 نقطة)!`);
    } else {
      // AI claims a neutral region if available
      const neutral = nextRegions.find((r) => r.owner === 'neutral');
      if (neutral) {
        neutral.owner = 'ai';
        setStatusMsg(`إجابة غير موفقة — استولى المنافس على "${neutral.name}"`);
      } else {
        setStatusMsg('إجابة غير موفقة — حاول مرة أخرى!');
      }
    }
    setRegions(nextRegions);
    setTargetRegionId(null);
    setQIdx((i) => i + 1);
  };

  const playerScore = regions.filter((r) => r.owner === 'player').reduce((s, r) => s + r.power, 0);
  const aiScore = regions.filter((r) => r.owner === 'ai').reduce((s, r) => s + r.power, 0);

  return (
    <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            غزو القلاع الثقافي (Triviador 3D)
          </h3>
          <p className="text-xs font-semibold text-[var(--accent-primary)]">{statusMsg}</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="px-3 py-1 rounded-xl bg-emerald-500/15 text-emerald-700">أنت: {formatDigits(playerScore)}</span>
          <span className="px-3 py-1 rounded-xl bg-red-500/15 text-red-700">الخصم: {formatDigits(aiScore)}</span>
          <button
            type="button"
            onClick={() => { setRegions(makeRegions()); setTargetRegionId(null); setQIdx(0); }}
            className="min-h-[34px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] inline-flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>جديد</span>
          </button>
        </div>
      </div>

      {/* Territory Map Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {regions.map((reg) => {
          const isTarget = targetRegionId === reg.id;
          const colors =
            reg.owner === 'player'
              ? { bg: 'linear-gradient(145deg, #065F46, #047857)', border: '#34D399' }
              : reg.owner === 'ai'
                ? { bg: 'linear-gradient(145deg, #991B1B, #DC2626)', border: '#F87171' }
                : { bg: 'linear-gradient(145deg, #334155, #475569)', border: '#94A3B8' };
          return (
            <button
              key={reg.id}
              type="button"
              onClick={() => setTargetRegionId(reg.id)}
              className={`rounded-2xl p-4 text-white text-start space-y-2 shadow-lg transition-transform hover:scale-[1.02] ${
                isTarget ? 'ring-4 ring-amber-400' : ''
              }`}
              style={{ background: colors.bg, border: `2px solid ${colors.border}` }}
            >
              <div className="flex items-center justify-between">
                <Crown className="w-4 h-4 text-amber-300" />
                <span className="text-xs font-bold tabular-nums">{formatDigits(reg.power)}</span>
              </div>
              <div className="font-bold text-sm">{reg.name}</div>
              <div className="text-[11px] opacity-85">
                {reg.owner === 'player' ? 'تحت رايتك' : reg.owner === 'ai' ? 'بيد المنافس' : 'إقليم محايد — اضغط للفتح'}
              </div>
            </button>
          );
        })}
      </div>

      {targetRegionId !== null && (
        <div className="rounded-2xl bg-[var(--gold-soft)] border border-[var(--accent-gold)] p-4 space-y-3 animate-page-pop">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent-gold)]">
            <HelpCircle className="w-4 h-4" />
            <span>سؤال فتح الإقليم:</span>
          </div>
          <p className="text-base font-bold text-[var(--text-primary)]">{activeQuestion.q}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {activeQuestion.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => answerConquest(idx)}
                className="min-h-[42px] px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] text-xs font-bold"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 7. LUDO / DICE BOARD 3D GAME (لوحة الزهر الكلاسيكية مع النرد في الوسط)
// ============================================================================
type LudoColor = 'emerald' | 'amber' | 'sky' | 'rose';

const LUDO_COLORS: Record<LudoColor, { label: string; hex: string; light: string }> = {
  emerald: { label: 'الأخضر (أنت)', hex: '#059669', light: '#D1FAE5' },
  amber: { label: 'الذهبي', hex: '#D97706', light: '#FEF3C7' },
  sky: { label: 'الأزرق', hex: '#0284C7', light: '#E0F2FE' },
  rose: { label: 'الأحمر', hex: '#E11D48', light: '#FFE4E6' },
};

// 28-step perimeter track mapped onto 9x9 board grid coordinates [row, col]
const LUDO_TRACK_COORDS: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7],
  [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [6, 8], [7, 8],
  [8, 7], [8, 6], [8, 5], [8, 4], [8, 3], [8, 2], [8, 1],
  [7, 0], [6, 0], [5, 0], [4, 0], [3, 0], [2, 0], [1, 0],
];

export const LudoDice3DGame: React.FC<{ boardThemeId?: GameBoardThemeId }> = ({
  boardThemeId = 'walnut_maple',
}) => {
  const theme = GAME_BOARD_THEMES[boardThemeId] || GAME_BOARD_THEMES.walnut_maple;
  const [playerCount, setPlayerCount] = useState<2 | 4>(2);
  const [mode, setMode] = useState<'ai' | 'local'>('ai');
  const [tokens, setTokens] = useState<Record<LudoColor, number[]>>({
    emerald: [-1, -1, -1, -1],
    amber: [-1, -1, -1, -1],
    sky: [-1, -1, -1, -1],
    rose: [-1, -1, -1, -1],
  });
  const activeColors: LudoColor[] = playerCount === 2 ? ['emerald', 'sky'] : ['emerald', 'amber', 'sky', 'rose'];
  const [turnIdx, setTurnIdx] = useState(0);
  const [dieVal, setDieVal] = useState(6);
  const [rolling, setRolling] = useState(false);
  const [phase, setPhase] = useState<'roll' | 'move'>('roll');
  const [winner, setWinner] = useState<LudoColor | null>(null);
  const [statusMsg, setStatusMsg] = useState('اضغط النرد في وسط اللوحة للانطلاق!');

  const currentColor = activeColors[turnIdx % activeColors.length];
  const colorStartOffset: Record<LudoColor, number> = { emerald: 0, amber: 7, sky: 14, rose: 21 };

  const canTokenMove = (pos: number, roll: number) => {
    if (pos === -1) return roll === 6;
    return pos + roll <= 28;
  };

  const nextPlayerTurn = (fromIdx: number, rolledSix: boolean, nextTokens?: Record<LudoColor, number[]>) => {
    const nextIdx = rolledSix ? fromIdx : (fromIdx + 1) % activeColors.length;
    setTurnIdx(nextIdx);
    setPhase('roll');
    const nextCol = activeColors[nextIdx];
    if (mode === 'ai' && nextCol !== 'emerald' && !winner) {
      window.setTimeout(() => runAiTurn(nextIdx, nextTokens || tokens), 520);
    }
  };

  const executeTokenMove = (color: LudoColor, tokIdx: number, roll: number, curTokens: Record<LudoColor, number[]>, activeIdx: number) => {
    const next = { ...curTokens, [color]: [...curTokens[color]] };
    const curPos = next[color][tokIdx];
    const dest = curPos === -1 ? 0 : curPos + roll;
    next[color][tokIdx] = dest;

    // Knock opponent token if landing on same global track square (except safe homes)
    if (dest < 28) {
      const globalSq = (colorStartOffset[color] + dest) % 28;
      for (const other of activeColors) {
        if (other === color) continue;
        next[other] = next[other].map((opPos) => {
          if (opPos >= 0 && opPos < 28 && (colorStartOffset[other] + opPos) % 28 === globalSq) {
            return -1;
          }
          return opPos;
        });
      }
    }

    setTokens(next);
    playTasbeehTap(dest === 28);

    if (next[color].every((p) => p === 28)) {
      setWinner(color);
      setStatusMsg(`مبارك! فاز ${LUDO_COLORS[color].label} بوصول جميع القطع للقلعة المركزية!`);
      return;
    }

    setStatusMsg(`${LUDO_COLORS[color].label} حرّك قطعة (${roll === 6 ? 'فرصة إضافية!' : 'انتهى الدور'})`);
    nextPlayerTurn(activeIdx, roll === 6, next);
  };

  const runAiTurn = (aiIdx: number, latestTokens: Record<LudoColor, number[]>) => {
    const aiColor = activeColors[aiIdx];
    const r = Math.floor(Math.random() * 6) + 1;
    setDieVal(r);
    setRolling(true);
    window.setTimeout(() => setRolling(false), 320);

    const movable = latestTokens[aiColor]
      .map((p, idx) => (canTokenMove(p, r) ? idx : -1))
      .filter((i) => i !== -1);

    if (movable.length === 0) {
      setStatusMsg(`${LUDO_COLORS[aiColor].label} رمى ${formatDigits(r)} — لا توجد نقلة`);
      nextPlayerTurn(aiIdx, false, latestTokens);
      return;
    }
    const chosenTok = movable.find((i) => latestTokens[aiColor][i] >= 0) ?? movable[0];
    window.setTimeout(() => {
      executeTokenMove(aiColor, chosenTok, r, latestTokens, aiIdx);
    }, 420);
  };

  const handleCentralDieClick = () => {
    if (winner || phase !== 'roll') return;
    if (mode === 'ai' && currentColor !== 'emerald') return;

    setRolling(true);
    window.setTimeout(() => setRolling(false), 360);
    const r = Math.floor(Math.random() * 6) + 1;
    setDieVal(r);
    playTasbeehTap(false);

    const movable = tokens[currentColor].some((p) => canTokenMove(p, r));
    if (!movable) {
      setStatusMsg(`النرد ${formatDigits(r)} — يلزم ٦ لإخراج قطعة جديدة`);
      nextPlayerTurn(turnIdx, false);
    } else {
      setPhase('move');
      setStatusMsg(`ظهر ${formatDigits(r)}! اختر إحدى قطع ${LUDO_COLORS[currentColor].label} المتوهجة`);
    }
  };

  const handleReset = (count: 2 | 4 = playerCount) => {
    setPlayerCount(count);
    setTokens({
      emerald: [-1, -1, -1, -1],
      amber: [-1, -1, -1, -1],
      sky: [-1, -1, -1, -1],
      rose: [-1, -1, -1, -1],
    });
    setTurnIdx(0);
    setPhase('roll');
    setWinner(null);
    setDieVal(6);
    setStatusMsg('جولة جديدة — اضغط النرد في وسط اللوحة!');
  };

  return (
    <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            لوحة الزهر التفاعلية (Ludo 3D)
          </h3>
          <p className="text-xs font-semibold text-[var(--accent-primary)]">{statusMsg}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {([2, 4] as const).map((cnt) => (
            <button
              key={cnt}
              type="button"
              onClick={() => handleReset(cnt)}
              className="min-h-[34px] px-3 rounded-xl text-xs font-bold border"
              style={{
                backgroundColor: playerCount === cnt ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: playerCount === cnt ? 'var(--accent-contrast)' : 'var(--text-primary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {formatDigits(cnt)} لاعبين
            </button>
          ))}
          {(['ai', 'local'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => { setMode(m); handleReset(playerCount); }}
              className="min-h-[34px] px-3 rounded-xl text-xs font-bold border"
              style={{
                backgroundColor: mode === m ? 'var(--accent-gold)' : 'var(--bg-surface-alt)',
                color: mode === m ? '#FFFFFF' : 'var(--text-primary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {m === 'ai' ? 'ضد الذكاء' : 'أصدقاء محلي'}
            </button>
          ))}
        </div>
      </div>

      {/* Player Status Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {activeColors.map((col, idx) => {
          const isTurn = turnIdx % activeColors.length === idx && !winner;
          const homeCount = tokens[col].filter((p) => p === 28).length;
          return (
            <div
              key={col}
              className={`rounded-2xl p-2.5 border text-xs flex items-center justify-between ${
                isTurn ? 'ring-2 ring-amber-400' : ''
              }`}
              style={{ backgroundColor: LUDO_COLORS[col].light, borderColor: LUDO_COLORS[col].hex }}
            >
              <span className="font-bold text-slate-900">{LUDO_COLORS[col].label}</span>
              <span className="font-extrabold text-slate-800">{formatDigits(homeCount)}/٤</span>
            </div>
          );
        })}
      </div>

      {/* 9x9 Ludo Board with Central Interactive Rolling Die */}
      <div
        dir="ltr"
        className="max-w-[440px] mx-auto rounded-2xl p-3 shadow-2xl relative"
        style={{
          background: theme.frameBg,
          border: `4px solid ${theme.frameBorder}`,
        }}
      >
        <div
          className="aspect-square grid grid-cols-9 grid-rows-9 gap-1 rounded-xl p-1.5 relative"
          style={{ backgroundColor: theme.surfaceBg }}
        >
          {Array.from({ length: 81 }, (_, cellIdx) => {
            const r = Math.floor(cellIdx / 9);
            const c = cellIdx % 9;
            const trackIdx = LUDO_TRACK_COORDS.findIndex(([tr, tc]) => tr === r && tc === c);
            const isCenterHome = r >= 3 && r <= 5 && c >= 3 && c <= 5;
            const cornerColor: LudoColor | null =
              r >= 1 && r <= 2 && c >= 1 && c <= 2
                ? 'emerald'
                : r >= 1 && r <= 2 && c >= 6 && c <= 7
                  ? 'amber'
                  : r >= 6 && r <= 7 && c >= 6 && c <= 7
                    ? 'sky'
                    : r >= 6 && r <= 7 && c >= 1 && c <= 2
                      ? 'rose'
                      : null;

            if (isCenterHome) {
              return <div key={cellIdx} className="rounded-sm bg-amber-200/35" />;
            }

            // Collect tokens standing on this perimeter track square
            const standing: { color: LudoColor; tokIdx: number }[] = [];
            if (trackIdx !== -1) {
              for (const col of activeColors) {
                tokens[col].forEach((pos, tIdx) => {
                  if (pos >= 0 && pos < 28 && (colorStartOffset[col] + pos) % 28 === trackIdx) {
                    standing.push({ color: col, tokIdx: tIdx });
                  }
                });
              }
            }

            // Or base slot tokens if inside corner 2x2 yards
            let yardTok: { color: LudoColor; tokIdx: number } | null = null;
            if (cornerColor && activeColors.includes(cornerColor)) {
              const slotR = cornerColor === 'emerald' || cornerColor === 'amber' ? r - 1 : r - 6;
              const slotC = cornerColor === 'emerald' || cornerColor === 'rose' ? c - 1 : c - 6;
              const tokIdx = slotR * 2 + slotC;
              if (tokens[cornerColor][tokIdx] === -1) {
                yardTok = { color: cornerColor, tokIdx };
              }
            }

            return (
              <div
                key={cellIdx}
                className="rounded-md flex items-center justify-center relative"
                style={{
                  backgroundColor: cornerColor
                    ? LUDO_COLORS[cornerColor].light
                    : trackIdx !== -1
                      ? trackIdx % 7 === 0
                        ? '#FEF3C7'
                        : '#FFFFFF'
                      : 'rgba(0,0,0,0.08)',
                  border: trackIdx !== -1 ? '1px solid rgba(0,0,0,0.16)' : 'none',
                }}
              >
                {yardTok && (
                  <button
                    type="button"
                    disabled={phase !== 'move' || yardTok.color !== currentColor || !canTokenMove(-1, dieVal)}
                    onClick={() => executeTokenMove(yardTok!.color, yardTok!.tokIdx, dieVal, tokens, turnIdx)}
                    className={`w-[78%] h-[78%] rounded-full shadow-md border-2 border-white transition ${
                      phase === 'move' && yardTok.color === currentColor && canTokenMove(-1, dieVal)
                        ? 'animate-bounce ring-2 ring-amber-400 cursor-pointer'
                        : 'opacity-90'
                    }`}
                    style={{ backgroundColor: LUDO_COLORS[yardTok.color].hex }}
                  />
                )}
                {standing.map((st, sIdx) => {
                  const movable =
                    phase === 'move' &&
                    st.color === currentColor &&
                    canTokenMove(tokens[st.color][st.tokIdx], dieVal);
                  return (
                    <button
                      key={`${st.color}-${st.tokIdx}-${sIdx}`}
                      type="button"
                      disabled={!movable}
                      onClick={() => executeTokenMove(st.color, st.tokIdx, dieVal, tokens, turnIdx)}
                      className={`w-[76%] h-[76%] rounded-full shadow-lg border-2 border-white text-[9px] font-bold text-white flex items-center justify-center ${
                        movable ? 'animate-pulse ring-2 ring-amber-400 scale-110 cursor-pointer z-10' : ''
                      }`}
                      style={{ backgroundColor: LUDO_COLORS[st.color].hex }}
                    >
                      {formatDigits(st.tokIdx + 1)}
                    </button>
                  );
                })}
              </div>
            );
          })}

          {/* Central 3D Interactive Die in the Heart of the Ludo Board */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
            <button
              type="button"
              onClick={handleCentralDieClick}
              title="اضغط النرد في الوسط للرمي"
              className="pointer-events-auto w-[31%] h-[31%] rounded-2xl bg-slate-950/85 border-2 border-amber-400 shadow-2xl flex flex-col items-center justify-center gap-1 transition-transform active:scale-95"
            >
              <Die3DSvg value={dieVal} rolling={rolling} size={46} gold={currentColor === 'amber'} />
              <span className="text-[10px] font-bold text-amber-200">
                {phase === 'roll' ? 'ارمِ النرد' : `اختر (${formatDigits(dieVal)})`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 8. SECRET WORD ARABIC (الكلمات السرية — تحدي تخمين الكلمة العربية)
// ============================================================================
const SECRET_WORD_BANK = [
  { word: 'توبة', clue: 'الرجوع إلى الله بقلب صادق' },
  { word: 'قران', clue: 'كتاب الله المنزل للناس هدى' },
  { word: 'فلاح', clue: 'الفوز والنجاح في الدارين' },
  { word: 'رحمة', clue: 'وسعت كل شيء من صفات الله' },
  { word: 'صلاة', clue: 'عماد الدين وصلة العبد بربه' },
  { word: 'صدقة', clue: 'تطفئ الخطيئة وتبارك المال' },
  { word: 'حكمة', clue: 'وضع الشيء في موضعه الصحيح' },
  { word: 'مكة', clue: 'أحب بلاد الله إلى الله' },
  { word: 'ايمان', clue: 'تصديق القلب وعمل الجوارح' },
  { word: 'تقوى', clue: 'خير زاد ليوم المعاد' },
  { word: 'اخلاص', clue: 'تصفية العمل لله وحده' },
  { word: 'خشوع', clue: 'سكون القلب والجوارح في الصلاة' },
];

const ARABIC_KB_ROWS = [
  ['ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر'],
  ['ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف'],
  ['ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي', 'ة', 'ى'],
];

export const SecretWordArabicGame: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [streak, setStreak] = useState(0);

  const item = SECRET_WORD_BANK[idx % SECRET_WORD_BANK.length];
  const wordLen = item.word.length;
  const won = guesses.includes(item.word);
  const lost = !won && guesses.length >= 6;

  const submitGuess = () => {
    if (won || lost || currentInput.length !== wordLen) return;
    const next = [...guesses, currentInput];
    setGuesses(next);
    if (currentInput === item.word) {
      playTasbeehTap(true);
      setStreak((s) => s + 1);
    } else {
      playTasbeehTap(false);
    }
    setCurrentInput('');
  };

  const nextPuzzle = () => {
    setIdx((i) => i + 1);
    setGuesses([]);
    setCurrentInput('');
  };

  const getCellState = (guess: string, pos: number): 'correct' | 'present' | 'absent' => {
    const ch = guess[pos];
    if (item.word[pos] === ch) return 'correct';
    if (item.word.includes(ch)) return 'present';
    return 'absent';
  };

  return (
    <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] max-w-xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            لعبة الكلمات السرية ({formatDigits(wordLen)} أحرف)
          </h3>
          <p className="text-xs font-semibold text-[var(--accent-gold)]">التلميح: {item.clue}</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="px-3 py-1.5 rounded-xl bg-[var(--gold-soft)] text-[var(--accent-gold)]">
            سلسلة الفوز: {formatDigits(streak)}
          </span>
          <button
            type="button"
            onClick={nextPuzzle}
            className="min-h-[36px] px-3 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] inline-flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>كلمة أخرى</span>
          </button>
        </div>
      </div>

      {/* 6 Rows Grid */}
      <div className="space-y-2 max-w-[320px] mx-auto">
        {Array.from({ length: 6 }, (_, rowIdx) => {
          const committed = guesses[rowIdx];
          const activeRow = rowIdx === guesses.length && !won && !lost;
          return (
            <div
              key={rowIdx}
              className="grid gap-2"
              style={{ gridTemplateColumns: `repeat(${wordLen}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: wordLen }, (_, colIdx) => {
                const ch = committed
                  ? committed[colIdx]
                  : activeRow
                    ? currentInput[colIdx] || ''
                    : '';
                const state = committed ? getCellState(committed, colIdx) : null;
                const bg =
                  state === 'correct'
                    ? '#059669'
                    : state === 'present'
                      ? '#D97706'
                      : state === 'absent'
                        ? '#475569'
                        : 'var(--bg-surface-alt)';
                return (
                  <div
                    key={colIdx}
                    className="aspect-square rounded-xl border-2 flex items-center justify-center font-arabic-serif text-xl font-bold"
                    style={{
                      backgroundColor: bg,
                      color: state ? '#FFFFFF' : 'var(--text-primary)',
                      borderColor: activeRow && ch ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    }}
                  >
                    {ch}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {(won || lost) && (
        <div
          className={`rounded-2xl p-3 text-center text-xs font-bold ${
            won ? 'bg-emerald-500/15 text-emerald-700' : 'bg-amber-500/15 text-amber-800'
          }`}
        >
          {won ? `أحسنت! الكلمة السرية هي «${item.word}»` : `انتهت المحاولات — الكلمة السرية كانت «${item.word}»`}
        </div>
      )}

      {/* Arabic On-Screen Keyboard */}
      <div className="space-y-1.5 pt-1">
        {ARABIC_KB_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="flex justify-center gap-1 flex-wrap">
            {row.map((letter) => (
              <button
                key={letter}
                type="button"
                onClick={() => {
                  if (!won && !lost && currentInput.length < wordLen) {
                    setCurrentInput((s) => s + letter);
                  }
                }}
                className="min-w-[30px] h-10 px-2 rounded-lg bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] font-arabic-serif font-bold text-sm hover:border-[var(--accent-primary)]"
              >
                {letter}
              </button>
            ))}
          </div>
        ))}
        <div className="flex justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setCurrentInput((s) => s.slice(0, -1))}
            className="min-h-[40px] px-4 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold"
          >
            حذف حرف
          </button>
          <button
            type="button"
            disabled={currentInput.length !== wordLen || won || lost}
            onClick={submitGuess}
            className="min-h-[40px] px-6 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-contrast)] text-xs font-bold disabled:opacity-40"
          >
            تحقق من الكلمة
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 9. ARROW CROSSWORD & CLASSIC 10x10 B/W CROSSWORD (السهمية والمتقاطعة الكلاسيكية)
// ============================================================================
type ArrowDir = 'left' | 'down' | 'right' | 'down-left' | 'left-down';

interface ArrowGridCell {
  kind: 'clue' | 'letter' | 'block';
  letter?: string;
  clues?: { text: string; dir: ArrowDir; targetRow: number; targetCol: number }[];
}

interface ArrowGridPack {
  id: string;
  title: string;
  cols: number;
  rows: number;
  cells: ArrowGridCell[][];
}

const ARROW_GRID_PACKS: ArrowGridPack[] = [
  {
    id: 'heritage_grid_1',
    title: 'الشبكة السهمية الإسلامية (١)',
    cols: 7,
    rows: 7,
    cells: [
      [
        { kind: 'clue', clues: [{ text: 'أول صلاة مفروضة', dir: 'down', targetRow: 1, targetCol: 0 }] },
        { kind: 'clue', clues: [{ text: 'نقيض الكذب', dir: 'down', targetRow: 1, targetCol: 1 }, { text: 'كتاب الله', dir: 'left', targetRow: 0, targetCol: 2 }] },
        { kind: 'letter', letter: 'ق' },
        { kind: 'letter', letter: 'ر' },
        { kind: 'letter', letter: 'ا' },
        { kind: 'letter', letter: 'ن' },
        { kind: 'clue', clues: [{ text: 'نور الهداية', dir: 'down', targetRow: 1, targetCol: 6 }] },
      ],
      [
        { kind: 'letter', letter: 'ف' },
        { kind: 'letter', letter: 'ص' },
        { kind: 'clue', clues: [{ text: 'ركن الصيام', dir: 'left', targetRow: 1, targetCol: 3 }] },
        { kind: 'letter', letter: 'ر' },
        { kind: 'letter', letter: 'م' },
        { kind: 'letter', letter: 'ض' },
        { kind: 'letter', letter: 'ن' },
      ],
      [
        { kind: 'letter', letter: 'ج' },
        { kind: 'letter', letter: 'د' },
        { kind: 'clue', clues: [{ text: 'أحب بلاد الله', dir: 'left', targetRow: 2, targetCol: 3 }] },
        { kind: 'letter', letter: 'م' },
        { kind: 'letter', letter: 'ك' },
        { kind: 'letter', letter: 'ة' },
        { kind: 'letter', letter: 'و' },
      ],
      [
        { kind: 'letter', letter: 'ر' },
        { kind: 'letter', letter: 'ق' },
        { kind: 'clue', clues: [{ text: 'بيت العبادة', dir: 'left', targetRow: 3, targetCol: 3 }] },
        { kind: 'letter', letter: 'م' },
        { kind: 'letter', letter: 'س' },
        { kind: 'letter', letter: 'ج' },
        { kind: 'letter', letter: 'د' },
      ],
      [
        { kind: 'clue', clues: [{ text: 'شقيق الصفا', dir: 'left', targetRow: 4, targetCol: 1 }] },
        { kind: 'letter', letter: 'م' },
        { kind: 'letter', letter: 'ر' },
        { kind: 'letter', letter: 'و' },
        { kind: 'letter', letter: 'ة' },
        { kind: 'clue', clues: [{ text: 'عكس الجهر', dir: 'left', targetRow: 4, targetCol: 6 }] },
        { kind: 'letter', letter: 'س' },
      ],
      [
        { kind: 'clue', clues: [{ text: 'نبي سفينة النجاة', dir: 'left', targetRow: 5, targetCol: 1 }] },
        { kind: 'letter', letter: 'ن' },
        { kind: 'letter', letter: 'و' },
        { kind: 'letter', letter: 'ح' },
        { kind: 'clue', clues: [{ text: 'حبس النفس', dir: 'left', targetRow: 5, targetCol: 5 }] },
        { kind: 'letter', letter: 'ص' },
        { kind: 'letter', letter: 'ب' },
      ],
      [
        { kind: 'clue', clues: [{ text: 'ضد الحرب', dir: 'left', targetRow: 6, targetCol: 1 }] },
        { kind: 'letter', letter: 'س' },
        { kind: 'letter', letter: 'ل' },
        { kind: 'letter', letter: 'م' },
        { kind: 'clue', clues: [{ text: 'خاتم الرسل', dir: 'left', targetRow: 6, targetCol: 5 }] },
        { kind: 'letter', letter: 'ا' },
        { kind: 'letter', letter: 'ح' },
      ],
    ],
  },
];

// Classic 10x10 B/W Crossword (matching __0ab8ed05.png)
interface ClassicBWPack {
  title: string;
  // 10 rows x 10 cols: '#' for black blocker, Arabic char for target letter
  grid: string[][];
  across: { num: number; clue: string }[];
  down: { num: number; clue: string }[];
}

const CLASSIC_BW_10X10: ClassicBWPack = {
  title: 'الكلمات المتقاطعة الكلاسيكية ١٠ × ١٠',
  grid: [
    ['ر', 'و', 'س', 'ي', 'ا', '#', 'ح', 'ي', 'ف', 'ا'],
    ['ي', 'م', 'ي', 'س', '#', 'ح', 'س', 'ن', 'ا', 'ء'],
    ['س', 'ا', 'ل', 'م', '#', 'ب', 'ا', 'ب', '#', 'و'],
    ['#', 'ج', 'د', 'ا', 'ر', '#', 'ل', 'ي', 'ل', '#'],
    ['م', 'د', 'ي', 'ن', 'ة', '#', 'ع', 'ل', 'م', 'ا'],
    ['س', 'ي', 'ر', '#', 'د', 'ع', 'ا', 'ء', '#', 'م'],
    ['ج', 'د', '#', 'ن', 'و', 'ر', '#', 'س', 'م', 'ا'],
    ['د', 'ي', 'ن', '#', 'م', 'ح', 'ر', 'ا', 'ب', 'ن'],
    ['#', 'س', 'ج', 'د', '#', 'ق', 'ل', 'م', '#', 'ة'],
    ['ع', 'م', 'ا', 'ن', '#', 'ص', 'د', 'ق', '#', '#'],
  ],
  across: [
    { num: 1, clue: 'أكبر دولة من حيث المساحة · مدينة فلسطينية ساحلية' },
    { num: 2, clue: 'يتمايل (معكوسة) · صفة الجمال' },
    { num: 3, clue: 'معافى وسليم · مدخل الدار' },
    { num: 4, clue: 'حائط · نقيض النهار' },
    { num: 5, clue: 'حاضرة كبرى · جمع عالِم (معكوسة)' },
    { num: 6, clue: 'قَصَص وتراجم · مخ العبادة والتوسل إلى الله' },
    { num: 7, clue: 'اجتهاد · ضياء · ارتفع وعلا' },
    { num: 8, clue: 'منهج وتشريع · قِبلة الإمام في المسجد' },
    { num: 9, clue: 'خشع لله على جبهته · أداة الكتابة' },
    { num: 10, clue: 'عاصمة الأردن · نقيض الكذب' },
  ],
  down: [
    { num: 1, clue: 'ربّان وقائد (معكوسة) · بيت الصلاة' },
    { num: 2, clue: 'مضطرب (م) · ثبات وجديّة' },
    { num: 3, clue: 'سيل جارٍ · طريق ومسلك' },
    { num: 4, clue: 'فرح وسرور · موثوق' },
    { num: 5, clue: 'حرف عطف · ضياء' },
    { num: 6, clue: 'حب ومودة · سورة الحشر مختصرة' },
    { num: 7, clue: 'حال ومآل · سُمو وعلو' },
    { num: 8, clue: 'نقيض الميت · نافذة' },
    { num: 9, clue: 'عاصمة المغرب العربي · خط ورسالة' },
    { num: 10, clue: 'إيمان وثقة · عكس الخيانة' },
  ],
};

const renderArrowSvg = (dir: ArrowDir) => {
  if (dir === 'down') {
    return (
      <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-slate-900 shrink-0">
        <path d="M8 2v10M4 9l4 4 4-4" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (dir === 'left') {
    return (
      <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-slate-900 shrink-0">
        <path d="M14 8H3M7 4L3 8l4 4" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (dir === 'right') {
    return (
      <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-slate-900 shrink-0">
        <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-slate-900 shrink-0">
      <path d="M12 3v6H4M7 6L4 9l3 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
};

export const ArrowCrosswordGame: React.FC = () => {
  const [subMode, setSubMode] = useState<'arrow' | 'classic_bw'>('arrow');
  const pack = ARROW_GRID_PACKS[0];

  const [arrowEntries, setArrowEntries] = useState<Record<string, string>>({});
  const [bwEntries, setBwEntries] = useState<Record<string, string>>({});
  const [activeBwRow, setActiveBwRow] = useState<number | null>(null);
  const [activeBwCol, setActiveBwCol] = useState<number | null>(null);
  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number } | null>(null);

  const arrowSolvedCount = useMemo(() => {
    let ok = 0;
    let total = 0;
    pack.cells.forEach((row, r) =>
      row.forEach((cell, c) => {
        if (cell.kind === 'letter') {
          total++;
          if ((arrowEntries[`${r},${c}`] || '').trim() === cell.letter) ok++;
        }
      })
    );
    return { ok, total };
  }, [arrowEntries, pack]);

  const bwSolvedCount = useMemo(() => {
    let ok = 0;
    let total = 0;
    CLASSIC_BW_10X10.grid.forEach((row, r) =>
      row.forEach((ch, c) => {
        if (ch !== '#') {
          total++;
          if ((bwEntries[`${r},${c}`] || '').trim() === ch) ok++;
        }
      })
    );
    return { ok, total };
  }, [bwEntries]);

  const typeArabicChar = (ch: string) => {
    if (!selectedCell) return;
    const key = `${selectedCell.r},${selectedCell.c}`;
    if (subMode === 'arrow') {
      setArrowEntries((p) => ({ ...p, [key]: ch }));
    } else {
      setBwEntries((p) => ({ ...p, [key]: ch }));
    }
    playTasbeehTap(false);
  };

  return (
    <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6 shadow-[var(--shadow-card)] space-y-4">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            {subMode === 'arrow' ? 'الكلمات السهمية التفاعلية' : CLASSIC_BW_10X10.title}
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            {subMode === 'arrow'
              ? `انقر أي مربع فارغ واتبع السهم — أتممت ${formatDigits(arrowSolvedCount.ok)} من ${formatDigits(arrowSolvedCount.total)} حرفاً`
              : `انقر رقماً أفقياً أو عمودياً لإضاءته — أتممت ${formatDigits(bwSolvedCount.ok)} من ${formatDigits(bwSolvedCount.total)} حرفاً`}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSubMode('arrow');
              setSelectedCell(null);
            }}
            className="min-h-[36px] px-3.5 rounded-xl text-xs font-bold border cursor-pointer"
            style={{
              backgroundColor: subMode === 'arrow' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
              color: subMode === 'arrow' ? 'var(--accent-contrast)' : 'var(--text-primary)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            الكلمات السهمية (بالأسهم)
          </button>
          <button
            type="button"
            onClick={() => {
              setSubMode('classic_bw');
              setSelectedCell(null);
            }}
            className="min-h-[36px] px-3.5 rounded-xl text-xs font-bold border cursor-pointer"
            style={{
              backgroundColor: subMode === 'classic_bw' ? '#0f172a' : 'var(--bg-surface-alt)',
              color: subMode === 'classic_bw' ? '#ffffff' : 'var(--text-primary)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            المتقاطعة الكلاسيكية ١٠×١٠
          </button>
        </div>
      </div>

      {/* MODE 1: IN-GRID ARROW CROSSWORD (Matching images_d2772a15.jpeg) */}
      {subMode === 'arrow' && (
        <div className="space-y-4">
          <div className="overflow-x-auto pb-2">
            <div className="min-w-[540px] max-w-[680px] mx-auto border-2 border-slate-900 bg-white text-slate-900 grid grid-cols-7">
              {pack.cells.map((row, r) =>
                row.map((cell, c) => {
                  const key = `${r},${c}`;
                  if (cell.kind === 'block') {
                    return <div key={key} className="aspect-square bg-slate-900 border border-slate-700" />;
                  }
                  if (cell.kind === 'clue') {
                    const clues = cell.clues || [];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          if (clues[0]) setSelectedCell({ r: clues[0].targetRow, c: clues[0].targetCol });
                        }}
                        className="aspect-square bg-slate-100 border border-slate-800 p-0.5 flex flex-col justify-center divide-y divide-slate-400 text-center relative hover:bg-amber-50 cursor-pointer"
                      >
                        {clues.map((cl, ci) => (
                          <div key={ci} className="flex-1 flex items-center justify-center gap-0.5 px-0.5 leading-[1.08] text-[8.5px] sm:text-[9.5px] font-bold">
                            <span>{cl.text}</span>
                            {renderArrowSvg(cl.dir)}
                          </div>
                        ))}
                      </button>
                    );
                  }
                  const val = arrowEntries[key] || '';
                  const isSel = selectedCell?.r === r && selectedCell?.c === c;
                  const isOk = val && val === cell.letter;
                  return (
                    <div
                      key={key}
                      onClick={() => setSelectedCell({ r, c })}
                      className={`aspect-square border border-slate-800 relative flex items-center justify-center cursor-pointer ${
                        isSel ? 'ring-2 ring-inset ring-amber-500 bg-amber-50' : isOk ? 'bg-emerald-50' : 'bg-white'
                      }`}
                    >
                      <input
                        type="text"
                        maxLength={1}
                        value={val}
                        onFocus={() => setSelectedCell({ r, c })}
                        onChange={(e) => setArrowEntries((p) => ({ ...p, [key]: e.target.value.slice(-1) }))}
                        className="w-full h-full bg-transparent text-center font-arabic-serif font-extrabold text-lg sm:text-xl text-slate-900 outline-none"
                      />
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (!selectedCell) return;
                const cell = pack.cells[selectedCell.r]?.[selectedCell.c];
                if (cell?.kind === 'letter' && cell.letter) {
                  setArrowEntries((p) => ({ ...p, [`${selectedCell.r},${selectedCell.c}`]: cell.letter! }));
                }
              }}
              className="px-4 py-2 rounded-xl bg-[var(--gold-soft)] text-[var(--accent-gold)] text-xs font-bold cursor-pointer"
            >
              كشف الحرف المحدد
            </button>
            <button
              type="button"
              onClick={() => setArrowEntries({})}
              className="px-4 py-2 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold cursor-pointer"
            >
              مسح الشبكة
            </button>
          </div>
        </div>
      )}

      {/* MODE 2: CLASSIC B/W 10x10 CROSSWORD WITH ROW/COL HEADERS & SPLIT CLUES (Matching __0ab8ed05.png) */}
      {subMode === 'classic_bw' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Right Clues Columns: أفقيا & عموديا */}
          <div className="lg:col-span-5 space-y-4 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 text-slate-900 dark:text-slate-100">
            <div>
              <h4 className="font-extrabold text-sm border-b-2 border-slate-900 dark:border-slate-500 pb-1 mb-2">
                أفقيا:
              </h4>
              <div className="space-y-1 text-xs leading-relaxed">
                {CLASSIC_BW_10X10.across.map((item) => (
                  <button
                    key={item.num}
                    type="button"
                    onClick={() => {
                      setActiveBwRow(item.num - 1);
                      setActiveBwCol(null);
                    }}
                    className={`w-full text-start px-2 py-1 rounded transition cursor-pointer ${
                      activeBwRow === item.num - 1 ? 'bg-amber-100 dark:bg-amber-900/40 font-bold' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <strong className="me-1">{item.num}.</strong>
                    {item.clue}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-extrabold text-sm border-b-2 border-slate-900 dark:border-slate-500 pb-1 mb-2">
                عموديا:
              </h4>
              <div className="space-y-1 text-xs leading-relaxed">
                {CLASSIC_BW_10X10.down.map((item) => (
                  <button
                    key={item.num}
                    type="button"
                    onClick={() => {
                      setActiveBwCol(item.num - 1);
                      setActiveBwRow(null);
                    }}
                    className={`w-full text-start px-2 py-1 rounded transition cursor-pointer ${
                      activeBwCol === item.num - 1 ? 'bg-sky-100 dark:bg-sky-900/40 font-bold' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <strong className="me-1">{item.num}.</strong>
                    {item.clue}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Left 10x10 Classic B/W Grid with Row (1..10) & Column (1..10) Number Headers */}
          <div className="lg:col-span-7 space-y-3">
            <div className="overflow-x-auto">
              <div
                className="min-w-[340px] max-w-[480px] mx-auto border-2 border-slate-950 bg-white text-slate-950 grid grid-cols-11"
                dir="rtl"
              >
                {/* Top-Right Blank Corner + Column Numbers 1..10 */}
                <div className="aspect-square bg-slate-200 border border-slate-900" />
                {Array.from({ length: 10 }, (_, c) => (
                  <div
                    key={`hdr-c-${c}`}
                    className={`aspect-square border border-slate-900 flex items-center justify-center font-extrabold text-xs sm:text-sm ${
                      activeBwCol === c ? 'bg-sky-200' : 'bg-slate-100'
                    }`}
                  >
                    {c + 1}
                  </div>
                ))}

                {/* 10 Rows: Right Row Header 1..10 + 10 Cells */}
                {CLASSIC_BW_10X10.grid.map((row, r) => (
                  <React.Fragment key={`row-${r}`}>
                    <div
                      className={`aspect-square border border-slate-900 flex items-center justify-center font-extrabold text-xs sm:text-sm ${
                        activeBwRow === r ? 'bg-amber-200' : 'bg-slate-100'
                      }`}
                    >
                      {r + 1}
                    </div>
                    {row.map((targetCh, c) => {
                      const key = `${r},${c}`;
                      if (targetCh === '#') {
                        return <div key={key} className="aspect-square bg-slate-950 border border-slate-900" />;
                      }
                      const val = bwEntries[key] || '';
                      const isSel = selectedCell?.r === r && selectedCell?.c === c;
                      const isHighlighted = activeBwRow === r || activeBwCol === c;
                      const isOk = val && val === targetCh;
                      return (
                        <div
                          key={key}
                          onClick={() => setSelectedCell({ r, c })}
                          className={`aspect-square border border-slate-900 flex items-center justify-center cursor-pointer ${
                            isSel
                              ? 'ring-2 ring-inset ring-amber-500 bg-amber-100'
                              : isOk
                                ? 'bg-emerald-50'
                                : isHighlighted
                                  ? 'bg-sky-50'
                                  : 'bg-white'
                          }`}
                        >
                          <input
                            type="text"
                            maxLength={1}
                            value={val}
                            onFocus={() => setSelectedCell({ r, c })}
                            onChange={(e) => setBwEntries((p) => ({ ...p, [key]: e.target.value.slice(-1) }))}
                            className="w-full h-full bg-transparent text-center font-arabic-serif font-extrabold text-sm sm:text-base text-slate-950 outline-none"
                          />
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!selectedCell) return;
                  const ch = CLASSIC_BW_10X10.grid[selectedCell.r]?.[selectedCell.c];
                  if (ch && ch !== '#') {
                    setBwEntries((p) => ({ ...p, [`${selectedCell.r},${selectedCell.c}`]: ch }));
                  }
                }}
                className="px-4 py-2 rounded-xl bg-[var(--gold-soft)] text-[var(--accent-gold)] text-xs font-bold cursor-pointer"
              >
                كشف الحرف المحدد
              </button>
              <button
                type="button"
                onClick={() => setBwEntries({})}
                className="px-4 py-2 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-bold cursor-pointer"
              >
                شبكة فارغة جديدة
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Optional Compact Arabic Quick-Tap Keyboard when a cell is selected */}
      {selectedCell && (
        <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap justify-center gap-1">
          {ARABIC_KB_ROWS.flat().map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => typeArabicChar(ch)}
              className="w-8 h-8 rounded-lg bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] font-arabic-serif font-bold text-sm cursor-pointer"
            >
              {ch}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 9B. WASLA ARABIC INTERLOCKING CROSSWORD (لعبة وصلة — matching 21-02-27-367 & 21-02-34-386)
// ============================================================================
interface WaslaWordDef {
  id: string;
  word: string;
  clue: string;
  cells: [number, number][]; // [row, col]
}

interface WaslaPuzzle {
  puzzleNum: number;
  rows: number;
  cols: number;
  words: WaslaWordDef[];
}

const WASLA_PUZZLES: WaslaPuzzle[] = [
  {
    puzzleNum: 1,
    rows: 6,
    cols: 6,
    words: [
      {
        id: 'w1',
        word: 'جوال',
        clue: 'هاتف متنقل نحمله في الجيب',
        cells: [[0, 1], [0, 2], [0, 3], [0, 4]],
      },
      {
        id: 'w2',
        word: 'اودي',
        clue: 'سيارة ألمانية شهيرة بأربع حلقات',
        cells: [[0, 3], [1, 3], [2, 3], [3, 3]],
      },
      {
        id: 'w3',
        word: 'فلسطين',
        clue: 'أرض الإسراء والقدس المباركة',
        cells: [[3, 0], [3, 1], [3, 2], [3, 3], [3, 4], [3, 5]],
      },
      {
        id: 'w4',
        word: 'جليس',
        clue: 'مؤنس وصديق في المجلس',
        cells: [[2, 1], [3, 1], [4, 1], [5, 1]],
      },
    ],
  },
  {
    puzzleNum: 2,
    rows: 6,
    cols: 6,
    words: [
      {
        id: 'p2w1',
        word: 'مسجد',
        clue: 'بيت الله تقام فيه الصلوات الخمس',
        cells: [[0, 1], [0, 2], [0, 3], [0, 4]],
      },
      {
        id: 'p2w2',
        word: 'سجود',
        clue: 'أقرب ما يكون العبد من ربه فيه',
        cells: [[0, 2], [1, 2], [2, 2], [3, 2]],
      },
      {
        id: 'p2w3',
        word: 'مكة',
        clue: 'أم القرى وقبلة المسلمين',
        cells: [[3, 1], [3, 2], [3, 3]],
      },
      {
        id: 'p2w4',
        word: 'دعاء',
        clue: 'مخ العبادة وطلب الخير من الله',
        cells: [[0, 4], [1, 4], [2, 4], [3, 4]],
      },
    ],
  },
  {
    puzzleNum: 3,
    rows: 6,
    cols: 6,
    words: [
      {
        id: 'p3w1',
        word: 'كتاب',
        clue: 'مصدر العلم والمعرفة في المكتبات',
        cells: [[1, 1], [1, 2], [1, 3], [1, 4]],
      },
      {
        id: 'p3w2',
        word: 'تاريخ',
        clue: 'علم يدرس أحداث الأمم الماضية',
        cells: [[1, 2], [2, 2], [3, 2], [4, 2], [5, 2]],
      },
      {
        id: 'p3w3',
        word: 'رحمة',
        clue: 'صفة شاملة للأنبياء والمؤمنين',
        cells: [[3, 2], [3, 3], [3, 4], [3, 5]],
      },
    ],
  },
  {
    puzzleNum: 4,
    rows: 6,
    cols: 6,
    words: [
      {
        id: 'p4w1',
        word: 'جزائر',
        clue: 'أكبر بلد عربي وإفريقي مساحة',
        cells: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
      },
      {
        id: 'p4w2',
        word: 'زيتون',
        clue: 'شجرة مباركة ذكرت في القرآن',
        cells: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1]],
      },
      {
        id: 'p4w3',
        word: 'طويل',
        clue: 'ضد قصير',
        cells: [[3, 0], [3, 1], [3, 2], [3, 3]],
      },
      {
        id: 'p4w4',
        word: 'رياض',
        clue: 'عاصمة المملكة العربية السعودية',
        cells: [[0, 4], [1, 4], [2, 4], [3, 4]],
      },
    ],
  },
  {
    puzzleNum: 5,
    rows: 6,
    cols: 6,
    words: [
      {
        id: 'p5w1',
        word: 'شمس',
        clue: 'النجم المضيء لنهار الأرض',
        cells: [[0, 1], [0, 2], [0, 3]],
      },
      {
        id: 'p5w2',
        word: 'مطر',
        clue: 'غيث نافع ينزل من السحاب',
        cells: [[0, 2], [1, 2], [2, 2]],
      },
      {
        id: 'p5w3',
        word: 'فجر',
        clue: 'أول أوقات الصلاة عند الصباح',
        cells: [[2, 0], [2, 1], [2, 2]],
      },
      {
        id: 'p5w4',
        word: 'فلك',
        clue: 'مدار الكواكب وعلم النجوم',
        cells: [[2, 0], [3, 0], [4, 0]],
      },
      {
        id: 'p5w5',
        word: 'كون',
        clue: 'الفضاء الفسيح وما يحويه من مجرات',
        cells: [[4, 0], [4, 1], [4, 2]],
      },
    ],
  },
  {
    puzzleNum: 6,
    rows: 6,
    cols: 6,
    words: [
      {
        id: 'p6w1',
        word: 'علم',
        clue: 'نور يرفع الله به درجات المؤمنين',
        cells: [[0, 1], [0, 2], [0, 3]],
      },
      {
        id: 'p6w2',
        word: 'ليل',
        clue: 'عكس النهار ووقت السكينة والقيام',
        cells: [[0, 2], [1, 2], [2, 2]],
      },
      {
        id: 'p6w3',
        word: 'ثلج',
        clue: 'ندف أبيض متجمد يتساقط شتاءً',
        cells: [[2, 1], [2, 2], [2, 3]],
      },
      {
        id: 'p6w4',
        word: 'مسجد',
        clue: 'دار العبادة والسكينة وطلب العلم',
        cells: [[0, 3], [1, 3], [2, 3], [3, 3]],
      },
    ],
  },
];

export const WaslaCrosswordGame: React.FC<{ language: Language }> = ({ language }) => {
  const [started, setStarted] = useState(false);
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [filledMap, setFilledMap] = useState<Record<string, string>>({});
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [soundOn, setSoundOn] = useState(true);

  const puzzle = WASLA_PUZZLES[puzzleIdx % WASLA_PUZZLES.length];

  // Map every [r,c] to its expected char and belonging word clues
  const cellMetaMap = useMemo(() => {
    const map = new Map<string, { char: string; words: WaslaWordDef[] }>();
    for (const w of puzzle.words) {
      w.cells.forEach(([r, c], idx) => {
        const key = `${r},${c}`;
        const prev = map.get(key);
        if (prev) {
          prev.words.push(w);
        } else {
          map.set(key, { char: w.word[idx], words: [w] });
        }
      });
    }
    return map;
  }, [puzzle]);

  const activeWord = useMemo(() => {
    if (!selectedCell) return puzzle.words[0];
    const meta = cellMetaMap.get(`${selectedCell[0]},${selectedCell[1]}`);
    return meta?.words[0] || puzzle.words[0];
  }, [selectedCell, cellMetaMap, puzzle]);

  const totalUniqueCells = cellMetaMap.size;
  const correctUniqueCells = Array.from(cellMetaMap.entries()).filter(
    ([key, meta]) => (filledMap[key] || '') === meta.char
  ).length;
  const isSolved = totalUniqueCells > 0 && correctUniqueCells === totalUniqueCells;

  const bankLetters = useMemo(() => {
    const chars = Array.from(new Set(Array.from(cellMetaMap.values()).map((v) => v.char)));
    return chars.sort();
  }, [cellMetaMap]);

  const handleSelectTileLetter = (ch: string) => {
    if (!selectedCell) {
      const firstEmpty = Array.from(cellMetaMap.keys()).find((k) => !filledMap[k]);
      if (!firstEmpty) return;
      const [r, c] = firstEmpty.split(',').map(Number);
      setFilledMap((p) => ({ ...p, [firstEmpty]: ch }));
      setSelectedCell([r, c]);
      if (soundOn) playTasbeehTap(true);
      return;
    }
    const curKey = `${selectedCell[0]},${selectedCell[1]}`;
    const nextMap = { ...filledMap, [curKey]: ch };
    setFilledMap(nextMap);
    if (soundOn) playTasbeehTap(cellMetaMap.get(curKey)?.char === ch);
    // Advance cursor to next unfilled cell in activeWord if any
    const nextCell = activeWord.cells.find(([wr, wc]) => `${wr},${wc}` !== curKey && !nextMap[`${wr},${wc}`]);
    if (nextCell) setSelectedCell(nextCell);
  };

  const mintPolyBg: React.CSSProperties = {
    backgroundColor: '#e2f2ee',
    backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'>
        <polygon points='0,0 60,30 0,70' fill='#d7ece7'/>
        <polygon points='60,30 120,0 120,65' fill='#e8f5f1'/>
        <polygon points='0,70 60,30 75,95' fill='#cfe7e1'/>
        <polygon points='60,30 120,65 75,95' fill='#dff1ec'/>
        <polygon points='0,70 75,95 0,120' fill='#e6f4f0'/>
      </svg>`
    )}")`,
    backgroundSize: '120px 120px',
  };

  // ==================== START SCREEN (Matching 21-02-34-386) ====================
  if (!started) {
    return (
      <div
        dir="rtl"
        className="rounded-3xl overflow-hidden border border-teal-500/35 shadow-xl max-w-xl mx-auto p-6 sm:p-10 text-center space-y-8"
        style={mintPolyBg}
      >
        {/* Interlocking 4 Teal Tiles Logo "و / ص / ل / ة" */}
        <div className="inline-grid grid-cols-2 gap-1.5 mx-auto drop-shadow-md">
          <div className="col-start-2 w-16 h-16 rounded-lg bg-[#0fa3a3] flex items-center justify-center font-arabic-display text-3xl font-extrabold text-[#43497a] shadow">
            و
          </div>
          <div className="w-16 h-16 rounded-lg bg-[#0fa3a3] flex items-center justify-center font-arabic-display text-3xl font-extrabold text-[#43497a] shadow">
            ل
          </div>
          <div className="w-16 h-16 rounded-lg bg-[#0fa3a3] flex items-center justify-center font-arabic-display text-3xl font-extrabold text-[#43497a] shadow">
            ص
          </div>
          <div className="col-start-1 w-16 h-16 rounded-lg bg-[#0fa3a3] flex items-center justify-center font-arabic-display text-3xl font-extrabold text-[#43497a] shadow">
            ة
          </div>
        </div>

        <div className="max-w-xs mx-auto space-y-3">
          <button
            type="button"
            onClick={() => setStarted(true)}
            className="w-full min-h-[50px] rounded-xl overflow-hidden flex items-stretch shadow-lg hover:brightness-105 active:scale-95 transition cursor-pointer"
          >
            <span className="flex-1 bg-[#0fa3a3] text-white font-extrabold text-xl flex items-center justify-center px-4">
              {language === 'fr' ? 'Commencer' : 'إبـــــــــــدأ'}
            </span>
            <span className="w-14 bg-[#43497a] text-amber-300 flex items-center justify-center">
              ▶
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSoundOn((v) => !v)}
            className="w-12 h-12 mx-auto rounded-xl bg-[#43497a] text-amber-300 flex items-center justify-center shadow-md cursor-pointer"
            aria-label="Sound"
          >
            {soundOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </div>
      </div>
    );
  }

  // ==================== ACTIVE GAMEPLAY SCREEN (Matching 21-02-27-367) ====================
  return (
    <div
      dir="rtl"
      className="rounded-3xl overflow-hidden border border-teal-500/35 shadow-xl max-w-xl mx-auto"
      style={mintPolyBg}
    >
      {/* Top Teal Bar: رجوع | لغز رقم N | 3 Stars */}
      <div className="bg-[#0fa3a3] text-white px-4 py-3 flex items-center justify-between gap-2 shadow">
        <button
          type="button"
          onClick={() => setStarted(false)}
          className="px-3 py-1 rounded-lg bg-black/15 hover:bg-black/25 text-xs sm:text-sm font-bold cursor-pointer"
        >
          رجوع ‹
        </button>
        <div className="text-base sm:text-lg font-extrabold tracking-wide">
          لغز رقم {formatDigits(puzzle.puzzleNum)}
        </div>
        <div className="flex items-center gap-0.5 text-amber-300 text-lg">
          <span>{correctUniqueCells >= 4 ? '★' : '☆'}</span>
          <span>{correctUniqueCells >= Math.floor(totalUniqueCells / 2) ? '★' : '☆'}</span>
          <span>{isSolved ? '★' : '☆'}</span>
        </div>
      </div>

      {/* Interlocking Floating Dark Slate Rounded Square Tiles */}
      <div className="p-5 sm:p-7 space-y-5">
        <div
          dir="rtl"
          className="grid gap-1.5 max-w-[320px] mx-auto"
          style={{ gridTemplateColumns: `repeat(${puzzle.cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: puzzle.rows * puzzle.cols }, (_, idx) => {
            const r = Math.floor(idx / puzzle.cols);
            const c = idx % puzzle.cols;
            const key = `${r},${c}`;
            const meta = cellMetaMap.get(key);
            if (!meta) return <div key={key} className="aspect-square" />;

            const val = filledMap[key] || '';
            const isSel = selectedCell?.[0] === r && selectedCell?.[1] === c;
            const inActiveWord = activeWord.cells.some(([wr, wc]) => wr === r && wc === c);
            const isCorrect = val === meta.char;

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedCell([r, c])}
                className={`aspect-square rounded-lg font-arabic-serif font-extrabold text-xl sm:text-2xl flex items-center justify-center shadow-md transition active:scale-95 cursor-pointer ${
                  isSel
                    ? 'ring-3 ring-amber-300 scale-105'
                    : inActiveWord
                      ? 'ring-2 ring-teal-300/80'
                      : ''
                }`}
                style={{
                  backgroundColor: isCorrect ? '#0fa3a3' : '#43497a',
                  color: '#ffffff',
                }}
              >
                {val}
              </button>
            );
          })}
        </div>

        {/* Active Clue Prompt */}
        <div className="rounded-2xl bg-white/85 backdrop-blur-sm border border-[#0fa3a3]/40 px-4 py-3 text-center shadow-sm space-y-1">
          <div className="text-[11px] font-bold text-[#0fa3a3]">تلميح الكلمة ({formatDigits(activeWord.word.length)} أحرف):</div>
          <div className="text-sm sm:text-base font-extrabold text-[#2f355c]">{activeWord.clue}</div>
        </div>

        {/* Interactive Letter Bank */}
        <div className="flex flex-wrap justify-center gap-1.5">
          {bankLetters.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => handleSelectTileLetter(ch)}
              className="w-10 h-10 rounded-xl bg-[#43497a] hover:bg-[#0fa3a3] text-white font-arabic-serif font-bold text-lg shadow transition active:scale-95 cursor-pointer"
            >
              {ch}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              const targetKey = selectedCell
                ? `${selectedCell[0]},${selectedCell[1]}`
                : Array.from(cellMetaMap.keys()).find((k) => !filledMap[k]);
              if (!targetKey) return;
              const targetChar = cellMetaMap.get(targetKey)?.char;
              if (targetChar) setFilledMap((p) => ({ ...p, [targetKey]: targetChar }));
            }}
            className="px-3 h-10 rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold shadow cursor-pointer"
          >
            كشف حرف
          </button>
          {selectedCell && (
            <button
              type="button"
              onClick={() => setFilledMap((p) => ({ ...p, [`${selectedCell[0]},${selectedCell[1]}`]: '' }))}
              className="px-3 h-10 rounded-xl bg-white/80 text-slate-700 text-xs font-bold border border-slate-300 cursor-pointer"
            >
              مسح
            </button>
          )}
        </div>

        {/* Puzzle Switcher & Victory */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex gap-1.5">
            {WASLA_PUZZLES.map((pz, idx) => (
              <button
                key={pz.puzzleNum}
                type="button"
                onClick={() => {
                  setPuzzleIdx(idx);
                  setFilledMap({});
                  setSelectedCell(null);
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer"
                style={{
                  backgroundColor: puzzleIdx === idx ? '#0fa3a3' : '#ffffff',
                  color: puzzleIdx === idx ? '#ffffff' : '#43497a',
                  borderColor: '#0fa3a3',
                }}
              >
                لغز {formatDigits(pz.puzzleNum)}
              </button>
            ))}
          </div>

          {isSolved && (
            <button
              type="button"
              onClick={() => {
                setPuzzleIdx((i) => (i + 1) % WASLA_PUZZLES.length);
                setFilledMap({});
                setSelectedCell(null);
              }}
              className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold shadow cursor-pointer"
            >
              أحسنت! اللغز التالي ←
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 10. WORDS CRUSH ARABIC (كلمات كراش — مطابقة وسحق الكلمات)
// ============================================================================
const CRUSH_LEVELS = [
  { title: 'رحاب المسجد', targetWords: ['مسجد', 'منارة', 'محراب', 'اذان'], letters: ['م', 'س', 'ج', 'د', 'م', 'ن', 'ا', 'ر', 'ة', 'م', 'ح', 'ر', 'ا', 'ب', 'ا', 'ذ', 'ا', 'ن'] },
  { title: 'قيم الإسلام', targetWords: ['تعاون', 'كرم', 'وفاء', 'حياء'], letters: ['ت', 'ع', 'ا', 'و', 'ن', 'ك', 'ر', 'م', 'و', 'ف', 'ا', 'ء', 'ح', 'ي', 'ا', 'ء'] },
  { title: 'كنوز المعرفة', targetWords: ['كتاب', 'قلم', 'مكتبة', 'حكم', 'نور'], letters: ['ك', 'ت', 'ا', 'ب', 'ق', 'ل', 'م', 'م', 'ك', 'ت', 'ب', 'ة', 'ح', 'ك', 'م', 'ن', 'و', 'ر'] },
  { title: 'الفضاء والكون', targetWords: ['شمس', 'قمر', 'سحاب', 'مريخ', 'كوكب'], letters: ['ش', 'م', 'س', 'ق', 'م', 'ر', 'س', 'ح', 'ا', 'ب', 'م', 'ر', 'ي', 'خ', 'ك', 'و', 'ك', 'ب'] },
  { title: 'الجزائر الحبيبة', targetWords: ['وهران', 'بجاية', 'سطيف', 'جيجل'], letters: ['و', 'ه', 'ر', 'ا', 'ن', 'ب', 'ج', 'ا', 'ي', 'ة', 'س', 'ط', 'ي', 'ف', 'ج', 'ي', 'ج', 'ل'] },
  { title: 'الملاعب والبطولة', targetWords: ['مباراة', 'بطل', 'ملعب', 'جمهور'], letters: ['م', 'ب', 'ا', 'ر', 'ا', 'ة', 'ب', 'ط', 'ل', 'م', 'ل', 'ع', 'ب', 'ج', 'م', 'ه', 'و', 'ر'] },
  { title: 'عالم البحار', targetWords: ['محيط', 'مرجان', 'شاطئ', 'سفينة'], letters: ['م', 'ح', 'ي', 'ط', 'م', 'ر', 'ج', 'ا', 'ن', 'ش', 'ا', 'ط', 'ئ', 'س', 'ف', 'ي', 'ن', 'ة'] },
  { title: 'السيرة والأخلاق', targetWords: ['صدق', 'امانة', 'رحمة', 'صبر', 'عفو'], letters: ['ص', 'د', 'ق', 'ا', 'م', 'ا', 'ن', 'ة', 'ر', 'ح', 'م', 'ة', 'ص', 'ب', 'ر', 'ع', 'ف', 'و'] },
  { title: 'العلماء والاختراع', targetWords: ['جبر', 'طب', 'منظار', 'فلك', 'بوصلة'], letters: ['ج', 'ب', 'ر', 'ط', 'ب', 'م', 'ن', 'ظ', 'ا', 'ر', 'ف', 'ل', 'ك', 'ب', 'و', 'ص', 'ل', 'ة'] },
  { title: 'الطبيعة والحدائق', targetWords: ['زهرة', 'غابة', 'نهر', 'شلال', 'ندى'], letters: ['ز', 'ه', 'ر', 'ة', 'غ', 'ا', 'ب', 'ة', 'ن', 'ه', 'ر', 'ش', 'ل', 'ا', 'ل', 'ن', 'د', 'ى'] },
];

export const WordsCrushGame: React.FC = () => {
  const [lvlIdx, setLvlIdx] = useState(0);
  const level = CRUSH_LEVELS[lvlIdx % CRUSH_LEVELS.length];
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [crushedIndices, setCrushedIndices] = useState<number[]>([]);
  const [foundWords, setFoundWords] = useState<string[]>([]);

  const activeText = pickedIndices.map((i) => level.letters[i]).join('');

  const handleTileTap = (i: number) => {
    if (crushedIndices.includes(i) || pickedIndices.includes(i)) return;
    const nextPicked = [...pickedIndices, i];
    const formed = nextPicked.map((idx) => level.letters[idx]).join('');
    if (level.targetWords.includes(formed) && !foundWords.includes(formed)) {
      playTasbeehTap(true);
      setFoundWords((w) => [...w, formed]);
      setCrushedIndices((c) => [...c, ...nextPicked]);
      setPickedIndices([]);
    } else {
      playTasbeehTap(false);
      setPickedIndices(nextPicked);
    }
  };

  const resetCrush = (nextLvl: number) => {
    setLvlIdx(nextLvl);
    setPickedIndices([]);
    setCrushedIndices([]);
    setFoundWords([]);
  };

  return (
    <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-card)] max-w-xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-[var(--text-primary)]">كلمات كراش — {level.title}</h3>
          <p className="text-xs text-[var(--text-secondary)]">اضغط الحروف بالترتيب لتكوين الكلمات وسحق المكعبات</p>
        </div>
        <div className="flex gap-1.5">
          {CRUSH_LEVELS.map((lv, i) => (
            <button
              key={lv.title}
              type="button"
              onClick={() => resetCrush(i)}
              className="min-h-[34px] px-3 rounded-xl text-xs font-bold border"
              style={{
                backgroundColor: lvlIdx === i ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: lvlIdx === i ? 'var(--accent-contrast)' : 'var(--text-primary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {lv.title}
            </button>
          ))}
        </div>
      </div>

      {/* Target Words */}
      <div className="flex flex-wrap gap-2">
        {level.targetWords.map((w) => {
          const done = foundWords.includes(w);
          return (
            <span
              key={w}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                done
                  ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 line-through'
                  : 'bg-[var(--bg-surface-alt)] border-[var(--border-subtle)] text-[var(--text-primary)]'
              }`}
            >
              {w}
            </span>
          );
        })}
      </div>

      {/* Current Formed Word & Clear */}
      <div className="flex items-center justify-center gap-2 min-h-[40px]">
        <span className="px-4 py-1.5 rounded-xl bg-[var(--gold-soft)] text-[var(--accent-gold)] font-arabic-serif font-bold text-lg">
          {activeText || 'اختر الحروف...'}
        </span>
        {pickedIndices.length > 0 && (
          <button
            type="button"
            onClick={() => setPickedIndices([])}
            className="p-2 rounded-xl bg-[var(--bg-surface-alt)] text-xs font-bold"
            aria-label="مسح"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Crush Grid */}
      <div className="grid grid-cols-6 gap-2 max-w-[360px] mx-auto">
        {level.letters.map((ch, i) => {
          const crushed = crushedIndices.includes(i);
          const picked = pickedIndices.includes(i);
          return (
            <button
              key={i}
              type="button"
              disabled={crushed}
              onClick={() => handleTileTap(i)}
              className={`aspect-square rounded-2xl font-arabic-serif font-bold text-lg flex items-center justify-center transition ${
                crushed
                  ? 'opacity-15 scale-75'
                  : picked
                    ? 'bg-[var(--accent-gold)] text-white scale-95 shadow-lg'
                    : 'bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] shadow-sm'
              }`}
            >
              {ch}
            </button>
          );
        })}
      </div>

      {foundWords.length === level.targetWords.length && (
        <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/40 p-3 text-center text-sm font-bold text-emerald-700 inline-flex items-center justify-center gap-2 w-full">
          <Trophy className="w-4 h-4" />
          <span>رائع! سحقت جميع الكلمات بنجاح!</span>
        </div>
      )}
    </div>
  );
};

