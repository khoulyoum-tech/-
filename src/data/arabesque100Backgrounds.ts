export type ArabesquePatternFamily =
  | 'star8'
  | 'zellij'
  | 'lattice'
  | 'arch'
  | 'rosette'
  | 'diamond'
  | 'crescent'
  | 'arabesque_vine'
  | 'hex_tile'
  | 'calligraphy_waves';

export interface ArabesqueBackgroundPreset {
  id: string;
  labelAr: string;
  family: ArabesquePatternFamily;
  bgGradient: string;
  borderColor: string;
  patternColor: string;
  patternOpacity: number;
  textColor: string;
  subTextColor: string;
  badgeBg: string;
  badgeText: string;
  isDark: boolean;
}

type ThemeSeed = [string, string, string, string, string, string, boolean];
// [labelAr, bg1, bg2, bg3, border, patternColor, isDark]
const THEME_SEEDS: ThemeSeed[] = [
  ['ذهب ملكي أندلسي', '#FFFDF5', '#FEF3C7', '#FDE68A', '#B45309', '#92400E', false],
  ['زمرد قرطبة', '#ECFDF5', '#D1FAE5', '#A7F3D0', '#047857', '#065F46', false],
  ['ياقوت سماوي', '#EFF6FF', '#DBEAFE', '#BFDBFE', '#1D4ED8', '#1E3A8A', false],
  ['كسوة الكعبة المشرفة', '#141414', '#1F1B16', '#0A0A0A', '#D4AF37', '#F5D061', true],
  ['ليل الحرم المكي', '#071226', '#0D2142', '#050B16', '#F59E0B', '#FDE68A', true],
  ['فسيفساء فاس الزرقاء', '#0C1E35', '#15345B', '#091628', '#38BDF8', '#BAE6FD', true],
  ['رخام أيا صوفيا', '#F8F7F4', '#ECE8DF', '#DFD8C8', '#8B6F47', '#6B5230', false],
  ['ورد غرناطة الدمشقي', '#FFF1F2', '#FFE4E6', '#FECDD3', '#BE123C', '#9F1239', false],
  ['عقيق يماني داكن', '#26080B', '#450E15', '#1A0407', '#F59E0B', '#FDBA74', true],
  ['لؤلؤ الخليج العاجي', '#FFFEFA', '#F5F0E6', '#EAE0CE', '#A16207', '#854D0E', false],
];

const FAMILIES: Array<{ id: ArabesquePatternFamily; ar: string }> = [
  { id: 'star8', ar: 'نجمة ثمانية' },
  { id: 'zellij', ar: 'زليج مغربي' },
  { id: 'lattice', ar: 'مشربية أندلسية' },
  { id: 'arch', ar: 'أقواس محراب' },
  { id: 'rosette', ar: 'رُزيتة عثمانية' },
  { id: 'diamond', ar: 'معينات إسلامية' },
  { id: 'crescent', ar: 'هلال ومنازل' },
  { id: 'arabesque_vine', ar: 'توريق نباتي' },
  { id: 'hex_tile', ar: 'خلايا هندسية' },
  { id: 'calligraphy_waves', ar: 'أمواج خطية' },
];

export const ARABESQUE_100_BACKGROUNDS: ArabesqueBackgroundPreset[] = THEME_SEEDS.flatMap((seed, si) =>
  FAMILIES.map((fam, fi) => {
    const [baseName, bg1, bg2, bg3, border, pat, isDark] = seed;
    const idx = si * 10 + fi + 1;
    return {
      id: `arabesque_${String(idx).padStart(3, '0')}`,
      labelAr: `${fam.ar} · ${baseName}`,
      family: fam.id,
      bgGradient: `linear-gradient(135deg, ${bg1} 0%, ${bg2} 52%, ${bg3} 100%)`,
      borderColor: border,
      patternColor: pat,
      patternOpacity: isDark ? 0.17 : 0.12,
      textColor: isDark ? '#FFFBEB' : '#1F1810',
      subTextColor: isDark ? '#FDE68A' : '#57452F',
      badgeBg: isDark ? 'rgba(212,175,55,0.2)' : 'rgba(255,255,255,0.78)',
      badgeText: isDark ? '#FDE68A' : border,
      isDark,
    };
  })
);

function encodeSvgDataUrl(svg: string): string {
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
}

export function getArabesquePatternCss(preset: ArabesqueBackgroundPreset): string {
  const c = preset.patternColor;
  const o = preset.patternOpacity;
  switch (preset.family) {
    case 'star8':
      return encodeSvgDataUrl(
        `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'>
          <g fill='none' stroke='${c}' stroke-opacity='${o}' stroke-width='1.1'>
            <rect x='18' y='18' width='28' height='28'/>
            <rect x='18' y='18' width='28' height='28' transform='rotate(45 32 32)'/>
            <circle cx='32' cy='32' r='6'/>
            <circle cx='0' cy='0' r='10'/><circle cx='64' cy='0' r='10'/><circle cx='0' cy='64' r='10'/><circle cx='64' cy='64' r='10'/>
          </g>
        </svg>`
      );
    case 'zellij':
      return encodeSvgDataUrl(
        `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'>
          <g fill='none' stroke='${c}' stroke-opacity='${o}' stroke-width='1.15'>
            <path d='M24 2 L30 18 L46 24 L30 30 L24 46 L18 30 L2 24 L18 18 Z'/>
            <path d='M0 0 L12 12 M48 0 L36 12 M0 48 L12 36 M48 48 L36 36'/>
          </g>
        </svg>`
      );
    case 'lattice':
      return encodeSvgDataUrl(
        `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'>
          <g fill='none' stroke='${c}' stroke-opacity='${o}' stroke-width='1'>
            <path d='M0 20 L20 0 L40 20 L20 40 Z'/>
            <path d='M10 10 L30 30 M30 10 L10 30'/>
          </g>
        </svg>`
      );
    case 'arch':
      return encodeSvgDataUrl(
        `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'>
          <g fill='none' stroke='${c}' stroke-opacity='${o}' stroke-width='1.2'>
            <path d='M4 56 V28 C4 14 28 4 28 4 C28 4 52 14 52 28 V56'/>
            <path d='M14 56 V32 C14 22 28 14 28 14 C28 14 42 22 42 32 V56'/>
          </g>
        </svg>`
      );
    case 'rosette':
      return encodeSvgDataUrl(
        `<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60'>
          <g fill='none' stroke='${c}' stroke-opacity='${o}' stroke-width='1.1'>
            <circle cx='30' cy='30' r='16'/>
            <ellipse cx='30' cy='30' rx='18' ry='7'/>
            <ellipse cx='30' cy='30' rx='18' ry='7' transform='rotate(60 30 30)'/>
            <ellipse cx='30' cy='30' rx='18' ry='7' transform='rotate(120 30 30)'/>
          </g>
        </svg>`
      );
    case 'diamond':
      return encodeSvgDataUrl(
        `<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44' viewBox='0 0 44 44'>
          <g fill='none' stroke='${c}' stroke-opacity='${o}' stroke-width='1'>
            <polygon points='22,3 41,22 22,41 3,22'/>
            <polygon points='22,12 32,22 22,32 12,22'/>
          </g>
        </svg>`
      );
    case 'crescent':
      return encodeSvgDataUrl(
        `<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60'>
          <g fill='${c}' fill-opacity='${o * 0.8}'>
            <path d='M32 14 A14 14 0 1 0 32 46 A10.5 10.5 0 1 1 32 14 Z'/>
            <polygon points='40,26 42,30 46,31 43,34 44,38 40,36 36,38 37,34 34,31 38,30'/>
          </g>
        </svg>`
      );
    case 'arabesque_vine':
      return encodeSvgDataUrl(
        `<svg xmlns='http://www.w3.org/2000/svg' width='72' height='72' viewBox='0 0 72 72'>
          <g fill='none' stroke='${c}' stroke-opacity='${o}' stroke-width='1.15' stroke-linecap='round'>
            <path d='M0 36 C18 8 54 64 72 36'/>
            <path d='M36 0 C8 18 64 54 36 72'/>
            <circle cx='36' cy='36' r='5'/>
          </g>
        </svg>`
      );
    case 'hex_tile':
      return encodeSvgDataUrl(
        `<svg xmlns='http://www.w3.org/2000/svg' width='52' height='46' viewBox='0 0 52 46'>
          <g fill='none' stroke='${c}' stroke-opacity='${o}' stroke-width='1'>
            <polygon points='13,2 39,2 50,23 39,44 13,44 2,23'/>
            <circle cx='26' cy='23' r='7'/>
          </g>
        </svg>`
      );
    case 'calligraphy_waves':
    default:
      return encodeSvgDataUrl(
        `<svg xmlns='http://www.w3.org/2000/svg' width='80' height='40' viewBox='0 0 80 40'>
          <g fill='none' stroke='${c}' stroke-opacity='${o}' stroke-width='1.2'>
            <path d='M0 20 Q20 2 40 20 T80 20'/>
            <path d='M0 32 Q20 14 40 32 T80 32'/>
          </g>
        </svg>`
      );
  }
}

export const ARABESQUE_BG_STORAGE_KEY = 'zad_dedication_arabesque_id_v1';

export function loadSavedArabesqueBg(): ArabesqueBackgroundPreset | null {
  try {
    const id = localStorage.getItem(ARABESQUE_BG_STORAGE_KEY);
    if (!id) return null;
    return ARABESQUE_100_BACKGROUNDS.find((p) => p.id === id) || null;
  } catch {
    return null;
  }
}
