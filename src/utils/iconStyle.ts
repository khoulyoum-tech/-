import React from 'react';
import { AppIconStyle, Language } from '../types';

export interface AppIconStyleConfig {
  id: AppIconStyle;
  name: Record<Language, string>;
  subtitle: Record<Language, string>;
  radiusClass: string;
}

export const APP_ICON_STYLES: AppIconStyleConfig[] = [
  {
    id: 'circle',
    name: { ar: 'دائري كلاسيكي', fr: 'Cercle Classique', en: 'Classic Circle' },
    subtitle: { ar: 'أيقونات دائرية متناسقة', fr: 'Icônes rondes', en: 'Rounded circles' },
    radiusClass: 'rounded-full',
  },
  {
    id: 'squircle',
    name: { ar: 'مربع ناعم (iOS)', fr: 'Carré Arrondi', en: 'Soft Squircle' },
    subtitle: { ar: 'زوايا دائرية عصرية', fr: 'Coins doux modernes', en: 'Modern rounded tiles' },
    radiusClass: 'rounded-2xl',
  },
  {
    id: 'royal_framed',
    name: { ar: 'ملكي بإطار ذهبي', fr: 'Cadre Royal Or', en: 'Royal Gold Frame' },
    subtitle: { ar: 'إطار مذهب فاخر حول الأيقونة', fr: 'Bordure dorée élégante', en: 'Gold-rimmed badge' },
    radiusClass: 'rounded-2xl',
  },
  {
    id: 'outline_elegant',
    name: { ar: 'مفرّغ أنيق', fr: 'Contour Épuré', en: 'Minimal Outline' },
    subtitle: { ar: 'خلفية هادئة مع حدود ملونة', fr: 'Style léger et net', en: 'Tinted outline style' },
    radiusClass: 'rounded-xl',
  },
  {
    id: 'glass_badge',
    name: { ar: 'زجاجي ثلاثي الأبعاد', fr: 'Badge Verre 3D', en: '3D Glass Badge' },
    subtitle: { ar: 'ظلال عميقة وبريق ناعم', fr: 'Effet relief et éclat', en: 'Soft elevated gloss' },
    radiusClass: 'rounded-[22px]',
  },
  {
    id: 'hex_crest',
    name: { ar: 'سداسي إسلامي', fr: 'Hexagone Islamique', en: 'Islamic Hexagon' },
    subtitle: { ar: 'شكل هندسي سداسي أصيل', fr: 'Forme hexagonale', en: 'Six-sided emblem' },
    radiusClass: 'icon-shape-hex',
  },
  {
    id: 'octagon_seal',
    name: { ar: 'مثمّن أندلسي', fr: 'Octogone Andalou', en: 'Andalusi Octagon' },
    subtitle: { ar: 'ختم مثمّن الزوايا', fr: 'Sceau octogonal', en: 'Rub-el-Hizb style octagon' },
    radiusClass: 'icon-shape-octagon',
  },
  {
    id: 'neon_halo',
    name: { ar: 'هالة سماوية مضيئة', fr: 'Halo Lumineux', en: 'Luminous Halo' },
    subtitle: { ar: 'توهج أزرق سماوي ناعم', fr: 'Lueur azur douce', en: 'Soft azure ring glow' },
    radiusClass: 'rounded-2xl',
  },
  {
    id: 'double_ring',
    name: { ar: 'دائرة مزدوجة', fr: 'Double Anneau', en: 'Double Ring' },
    subtitle: { ar: 'حافة مزدوجة كلاسيكية', fr: 'Bordure double', en: 'Classic double bezel' },
    radiusClass: 'rounded-full',
  },
  {
    id: 'emerald_emblem',
    name: { ar: 'درع مزخرف', fr: 'Écusson Orné', en: 'Ornate Crest' },
    subtitle: { ar: 'تدرج ملكي مع خط ذهبي', fr: 'Dégradé royal', en: 'Royal gradient badge' },
    radiusClass: 'rounded-t-2xl rounded-b-3xl',
  },
  {
    id: 'soft_leaf',
    name: { ar: 'ورقة أندلسية', fr: 'Feuille Andalouse', en: 'Andalusi Leaf' },
    subtitle: { ar: 'انحناءة قطرية متناسقة', fr: 'Courbe diagonale', en: 'Diagonal curved leaf' },
    radiusClass: 'rounded-tl-3xl rounded-br-3xl rounded-tr-lg rounded-bl-lg',
  },
  {
    id: 'mihrab_arch',
    name: { ar: 'قوس المحراب', fr: 'Arche Mihrab', en: 'Mihrab Arch' },
    subtitle: { ar: 'قوس معماري إسلامي أنيق', fr: 'Arc architectural islamique', en: 'Islamic arched mihrab silhouette' },
    radiusClass: 'icon-shape-mihrab',
  },
  {
    id: 'diamond_jewel',
    name: { ar: 'معيّن جوهرة', fr: 'Losange Joyau', en: 'Diamond Jewel' },
    subtitle: { ar: 'شكل هندسي ماسي بارز', fr: 'Facette géométrique', en: 'Faceted diamond badge' },
    radiusClass: 'icon-shape-diamond',
  },
  {
    id: 'islamic_star8',
    name: { ar: 'نجمة ربع الحزب', fr: 'Étoile Octogonale', en: '8-Point Islamic Star' },
    subtitle: { ar: 'نجمة ثمانية إسلامية مذهبة', fr: 'Étoile islamique 8 branches', en: 'Classic 8-point Rub-el-Hizb star' },
    radiusClass: 'icon-shape-star8',
  },
  {
    id: 'pastel_frosted',
    name: { ar: 'كريستال ناعم', fr: 'Cristal Pastel', en: 'Pastel Frosted' },
    subtitle: { ar: 'زجاج فاتح بظل لوني مريح', fr: 'Givre pastel doux', en: 'Soft tinted frosted glass' },
    radiusClass: 'rounded-2xl',
  },
  {
    id: '3d_beveled_gem',
    name: { ar: 'جوهرة 3D مشطوفة', fr: 'Gemme 3D Biseautée', en: '3D Beveled Gem' },
    subtitle: { ar: 'مجسّم ثلاثي الأبعاد بلمعان عميق', fr: 'Relief 3D profond et éclat', en: 'Deep 3D faceted gloss' },
    radiusClass: 'rounded-2xl icon-3d-bevel',
  },
  {
    id: '3d_gold_coin',
    name: { ar: 'معدني مذهب 3D', fr: 'Médaille Or 3D', en: '3D Gold Medallion' },
    subtitle: { ar: 'حافة معدنية ثلاثية الأبعاد بظل بارز', fr: 'Bordure métal doré 3D', en: '3D extruded metallic gold rim' },
    radiusClass: 'rounded-full icon-3d-coin',
  },
  {
    id: '3d_glass_prism',
    name: { ar: 'منشور زجاجي 3D', fr: 'Prisme Verre 3D', en: '3D Glass Prism' },
    subtitle: { ar: 'طبقات بلورية مضيئة بعمق 4K', fr: 'Prisme cristal multicouche', en: 'Multi-layer luminous prism' },
    radiusClass: 'rounded-[20px] icon-3d-prism',
  },
  {
    id: '3d_ceramic_tile',
    name: { ar: 'بلاط أندلسي 3D', fr: 'Céramique 3D', en: '3D Zellige Tile' },
    subtitle: { ar: 'مربع خزفي بارز مع إضاءة علوية', fr: 'Carreau céramique en relief', en: 'Raised glossy ceramic badge' },
    radiusClass: 'rounded-2xl icon-3d-ceramic',
  },
  {
    id: 'glass_emerald_orb',
    name: { ar: 'كرة زجاجية زمردية', fr: 'Orbe Verre Émeraude', en: 'Glass Emerald Orb' },
    subtitle: { ar: 'أيقونة دائرية بلمعان الزجاج المصقول', fr: 'Orbe vitré émeraude lumineux', en: 'Circular specular frosted glass orb' },
    radiusClass: 'rounded-full icon-glass-specular',
  },
  {
    id: 'glass_aurora_tile',
    name: { ar: 'مربع شفق زجاجي', fr: 'Tuile Aurore Verre', en: 'Glass Aurora Tile' },
    subtitle: { ar: 'شفافية بلورية ناعمة مع توهج لوني عصري', fr: 'Verre dépoli à halo aurore', en: 'Translucent glass tile with aurora halo' },
    radiusClass: 'rounded-[22px] icon-glass-specular',
  },
  {
    id: 'glass_gold_frame',
    name: { ar: 'زجاج بإطار ذهبي', fr: 'Verre Cadre Or', en: 'Glass Gold Frame' },
    subtitle: { ar: 'لوح زجاجي فاخر محاط بخط ذهبي رفيع', fr: 'Verre cristallin cerclé d’or', en: 'Crystal glass badge framed in fine gold' },
    radiusClass: 'rounded-2xl icon-glass-specular',
  },
  {
    id: 'glass_frost_capsule',
    name: { ar: 'كبسولة ثلجية شفافة', fr: 'Capsule Givrée', en: 'Frost Glass Capsule' },
    subtitle: { ar: 'مظهر iOS 2027 الثلجي الفائق الصفاء', fr: 'Effet verre givré ultra clair', en: 'Minimal ultra-frosted liquid glass style' },
    radiusClass: 'rounded-[18px] icon-glass-specular',
  },
];

export function getAppIconPresentation(
  styleId: AppIconStyle,
  bg: string,
  fg: string
): {
  className: string;
  style: React.CSSProperties;
} {
  const highContrastAccent =
    bg === '#FFFFFF' ||
    bg === '#FEF08A' ||
    bg === '#FDE68A' ||
    bg === '#E0F2FE' ||
    bg === '#DBEAFE' ||
    bg === '#BAE6FD'
      ? fg
      : bg;

  switch (styleId) {
    case 'squircle':
      return {
        className: 'rounded-2xl shadow-sm',
        style: { backgroundColor: bg, color: fg },
      };
    case 'royal_framed':
      return {
        className: 'rounded-2xl shadow-md',
        style: {
          backgroundColor: bg,
          color: fg,
          border: '2px solid var(--accent-gold)',
          boxShadow: '0 3px 10px rgba(180, 131, 50, 0.25)',
        },
      };
    case 'outline_elegant':
      return {
        className: 'rounded-xl shadow-xs',
        style: {
          backgroundColor: 'var(--bg-surface)',
          color: highContrastAccent,
          border: `2px solid ${highContrastAccent}`,
        },
      };
    case 'glass_badge':
      return {
        className: 'rounded-[22px] shadow-md',
        style: {
          background: `linear-gradient(145deg, ${bg} 0%, ${bg}dd 100%)`,
          color: fg,
          border: '1.5px solid rgba(255,255,255,0.45)',
          boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.35), 0 6px 14px rgba(15, 23, 42, 0.16)',
        },
      };
    case 'hex_crest':
      return {
        className: 'icon-shape-hex shadow-sm',
        style: {
          background: `linear-gradient(155deg, ${bg} 0%, ${bg}d8 100%)`,
          color: fg,
        },
      };
    case 'octagon_seal':
      return {
        className: 'icon-shape-octagon shadow-sm',
        style: {
          backgroundColor: bg,
          color: fg,
          boxShadow: 'inset 0 0 0 2px var(--accent-gold)',
        },
      };
    case 'neon_halo':
      return {
        className: 'rounded-2xl',
        style: {
          backgroundColor: bg,
          color: fg,
          border: '2px solid rgba(56, 189, 248, 0.72)',
          boxShadow: `0 0 14px rgba(56, 189, 248, 0.32), inset 0 1px 3px rgba(255,255,255,0.35)`,
        },
      };
    case 'double_ring':
      return {
        className: 'rounded-full',
        style: {
          backgroundColor: bg,
          color: fg,
          border: '2px solid var(--bg-surface)',
          boxShadow: `0 0 0 2px ${highContrastAccent}`,
        },
      };
    case 'emerald_emblem':
      return {
        className: 'rounded-t-2xl rounded-b-3xl shadow-md',
        style: {
          background: `linear-gradient(160deg, ${bg} 0%, #0F172A 150%)`,
          color: fg,
          borderBottom: '3px solid var(--accent-gold)',
        },
      };
    case 'soft_leaf':
      return {
        className: 'rounded-tl-3xl rounded-br-3xl rounded-tr-lg rounded-bl-lg shadow-sm',
        style: {
          backgroundColor: bg,
          color: fg,
          border: '1.5px solid rgba(255,255,255,0.35)',
        },
      };
    case 'mihrab_arch':
      return {
        className: 'icon-shape-mihrab shadow-md',
        style: {
          background: `linear-gradient(180deg, ${bg} 0%, ${bg}e2 100%)`,
          color: fg,
          border: '1.5px solid var(--accent-gold)',
          boxShadow: '0 4px 12px rgba(15, 23, 42, 0.14)',
        },
      };
    case 'diamond_jewel':
      return {
        className: 'icon-shape-diamond shadow-sm',
        style: {
          background: `linear-gradient(145deg, ${bg} 0%, ${bg}d6 100%)`,
          color: fg,
        },
      };
    case 'islamic_star8':
      return {
        className: 'icon-shape-star8 shadow-sm',
        style: {
          background: `linear-gradient(135deg, ${bg} 0%, ${bg}dc 100%)`,
          color: fg,
        },
      };
    case 'pastel_frosted':
      return {
        className: 'rounded-2xl backdrop-blur-xs',
        style: {
          backgroundColor: `color-mix(in srgb, ${highContrastAccent} 16%, var(--bg-surface))`,
          color: highContrastAccent,
          border: `1.5px solid color-mix(in srgb, ${highContrastAccent} 42%, transparent)`,
          boxShadow: `0 4px 12px color-mix(in srgb, ${highContrastAccent} 14%, transparent)`,
        },
      };
    case '3d_beveled_gem':
      return {
        className: 'rounded-2xl icon-3d-bevel',
        style: {
          background: `linear-gradient(145deg, color-mix(in srgb, ${bg} 82%, #ffffff) 0%, ${bg} 55%, color-mix(in srgb, ${bg} 68%, #020617) 100%)`,
          color: fg,
          border: '1.5px solid rgba(255,255,255,0.52)',
          boxShadow:
            'inset 0 2px 4px rgba(255,255,255,0.55), inset 0 -4px 6px rgba(0,0,0,0.28), 0 8px 18px rgba(15,23,42,0.28)',
        },
      };
    case '3d_gold_coin':
      return {
        className: 'rounded-full icon-3d-coin',
        style: {
          background: `radial-gradient(circle at 30% 25%, color-mix(in srgb, ${bg} 78%, #ffffff) 0%, ${bg} 65%, color-mix(in srgb, ${bg} 72%, #000000) 100%)`,
          color: fg,
          border: '2.5px solid #facc15',
          boxShadow:
            'inset 0 3px 5px rgba(255,255,255,0.55), inset 0 -4px 6px rgba(0,0,0,0.34), 0 5px 0 rgba(180,83,9,0.75), 0 10px 18px rgba(15,23,42,0.32)',
        },
      };
    case '3d_glass_prism':
      return {
        className: 'rounded-[20px] icon-3d-prism backdrop-blur-xs',
        style: {
          background: `linear-gradient(135deg, rgba(255,255,255,0.42) 0%, color-mix(in srgb, ${bg} 86%, transparent) 46%, color-mix(in srgb, ${bg} 70%, #0f172a) 100%)`,
          color: fg,
          border: '1.5px solid rgba(255,255,255,0.68)',
          boxShadow:
            'inset 2px 2px 6px rgba(255,255,255,0.65), inset -2px -3px 6px rgba(15,23,42,0.25), 0 10px 22px rgba(2,132,199,0.26)',
        },
      };
    case '3d_ceramic_tile':
      return {
        className: 'rounded-2xl icon-3d-ceramic',
        style: {
          background: `linear-gradient(165deg, color-mix(in srgb, ${bg} 88%, #ffffff) 0%, ${bg} 68%, color-mix(in srgb, ${bg} 74%, #020617) 100%)`,
          color: fg,
          borderTop: '2px solid rgba(255,255,255,0.72)',
          borderBottom: '4px solid rgba(15,23,42,0.35)',
          boxShadow: '0 8px 16px rgba(15,23,42,0.22), inset 0 1px 2px rgba(255,255,255,0.5)',
        },
      };
    case 'glass_emerald_orb':
      return {
        className: 'rounded-full icon-glass-specular backdrop-blur-md',
        style: {
          background: `radial-gradient(circle at 28% 22%, rgba(255,255,255,0.58) 0%, color-mix(in srgb, ${bg} 78%, transparent) 44%, color-mix(in srgb, ${bg} 92%, #042F2E) 100%)`,
          color: fg,
          border: '1.5px solid rgba(255,255,255,0.62)',
          boxShadow:
            'inset 0 2px 6px rgba(255,255,255,0.65), inset 0 -4px 8px rgba(4,47,46,0.28), 0 8px 20px rgba(5,150,105,0.28)',
        },
      };
    case 'glass_aurora_tile':
      return {
        className: 'rounded-[22px] icon-glass-specular backdrop-blur-md',
        style: {
          background: `linear-gradient(135deg, rgba(255,255,255,0.48) 0%, color-mix(in srgb, ${bg} 68%, transparent) 48%, color-mix(in srgb, ${bg} 82%, #1E3A8A) 100%)`,
          color: fg,
          border: '1.5px solid rgba(255,255,255,0.7)',
          boxShadow:
            'inset 1px 2px 8px rgba(255,255,255,0.7), inset -2px -3px 8px rgba(15,23,42,0.18), 0 10px 24px rgba(14,165,233,0.28)',
        },
      };
    case 'glass_gold_frame':
      return {
        className: 'rounded-2xl icon-glass-specular backdrop-blur-md',
        style: {
          background: `linear-gradient(145deg, rgba(255,255,255,0.36) 0%, color-mix(in srgb, ${bg} 76%, transparent) 60%, color-mix(in srgb, ${bg} 88%, #0F172A) 100%)`,
          color: fg,
          border: '1.75px solid rgba(251, 191, 36, 0.85)',
          boxShadow:
            'inset 0 2px 5px rgba(255,255,255,0.58), 0 8px 22px rgba(180,131,50,0.26)',
        },
      };
    case 'glass_frost_capsule':
      return {
        className: 'rounded-[18px] icon-glass-specular backdrop-blur-lg',
        style: {
          background: `color-mix(in srgb, ${highContrastAccent} 18%, rgba(255,255,255,0.32))`,
          color: highContrastAccent,
          border: '1.5px solid rgba(255,255,255,0.68)',
          boxShadow:
            'inset 0 1px 4px rgba(255,255,255,0.78), 0 6px 18px rgba(15,23,42,0.14)',
        },
      };
    case 'circle':
    default:
      return {
        className: 'rounded-full shadow-xs',
        style: { backgroundColor: bg, color: fg },
      };
  }
}

const SECTION_ICON_STYLES_KEY = 'maalem_custom_section_icon_styles_v1';

export function loadCustomSectionIconStyles(): Record<string, AppIconStyle> {
  try {
    const raw = localStorage.getItem(SECTION_ICON_STYLES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, AppIconStyle>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveCustomSectionIconStyles(map: Record<string, AppIconStyle>): void {
  try {
    localStorage.setItem(SECTION_ICON_STYLES_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}
