import { AppTab, Language } from '../types';

export type Visual3DDepthMode = 'standard' | '3d_elevated' | '3d_metallic';

export type TabBgPresetId =
  | 'inherit'
  | '3d_azure_sky'
  | '3d_rawdah_emerald'
  | '3d_royal_gold'
  | '3d_sapphire_night'
  | '3d_warm_parchment'
  | '3d_aurora_indigo'
  | '3d_sunset_amber'
  | 'custom_color';

export type TabAccent3DPreset =
  | 'inherit'
  | 'sapphire'
  | 'emerald'
  | 'gold'
  | 'cyan'
  | 'violet'
  | 'crimson';

export type TabVisualEffectKey =
  | 'lattice_bg'
  | 'corner_arabesque'
  | 'rotating_khatam'
  | 'floating_noor'
  | 'twilight_stars'
  | 'soft_rain'
  | 'gentle_snow'
  | 'spring_petals'
  | 'aurora_waves'
  | 'fireflies_glow'
  | 'morning_mist'
  | 'stained_sunbeams'
  | 'pearl_bokeh'
  | 'crescent_sparkles';

export interface TabVisualOverride {
  bgPreset: TabBgPresetId;
  customBgColor?: string;
  accent3D: TabAccent3DPreset;
  geometryEnabled: 'inherit' | 'on' | 'off';
  effectsMode: 'inherit' | 'custom' | 'off';
  customEffects: TabVisualEffectKey[];
}

export interface AppVisual3DConfig {
  depth3DMode: Visual3DDepthMode;
  global3DVividColors: boolean;
  masterGeometryEnabled: boolean;
  tabOverrides: Partial<Record<AppTab, TabVisualOverride>>;
}

export const TAB_VISUALS_KEY = 'maalem_tab_visuals_3d_v1';
export const TAB_VISUALS_SYNC_EVENT = 'maalem-tab-visuals-3d-sync';

export const DEFAULT_TAB_OVERRIDE: TabVisualOverride = {
  bgPreset: 'inherit',
  customBgColor: '#0E2447',
  accent3D: 'inherit',
  geometryEnabled: 'inherit',
  effectsMode: 'inherit',
  customEffects: [],
};

export const DEFAULT_APP_VISUAL_3D_CONFIG: AppVisual3DConfig = {
  depth3DMode: '3d_elevated',
  global3DVividColors: true,
  masterGeometryEnabled: false,
  tabOverrides: {},
};

export const TAB_LABELS_3D: { id: AppTab; label: Record<Language, string> }[] = [
  { id: 'adhkar', label: { ar: 'الرئيسية والأذكار', fr: 'Accueil & Adhkar', en: 'Home & Adhkar' } },
  { id: 'quran', label: { ar: 'المصحف والتفاسير', fr: 'Coran & Tafsir', en: 'Quran & Tafsir' } },
  { id: 'prayers', label: { ar: 'الصلاة والأذان والقبلة', fr: 'Prières & Qibla', en: 'Prayers & Qibla' } },
  { id: 'tasbeeh', label: { ar: 'المسبحة والتسابق', fr: 'Tasbeeh & Course', en: 'Tasbeeh & Race' } },
  { id: 'library', label: { ar: 'المكتبة الشاملة', fr: 'Bibliothèque', en: 'Library' } },
  { id: 'corner', label: { ar: 'الأركان المستقلة', fr: 'Coins & Espaces', en: 'Corners' } },
  { id: 'tool', label: { ar: 'التطبيقات والأدوات', fr: 'Outils & Apps', en: 'Apps & Tools' } },
];

export const TAB_BG_PRESETS: {
  id: TabBgPresetId;
  label: Record<Language, string>;
  cssBg?: string;
  isDark?: boolean;
  swatch: string;
}[] = [
  {
    id: 'inherit',
    label: { ar: 'افتراضي ثيم التطبيق', fr: 'Thème global', en: 'Global Theme' },
    swatch: 'linear-gradient(135deg, #38BDF8, #0284C7)',
  },
  {
    id: '3d_azure_sky',
    label: { ar: 'أزرق سماوي 3D مشرق', fr: 'Azur 3D Lumineux', en: '3D Azure Sky' },
    cssBg:
      'radial-gradient(ellipse at 20% 0%, rgba(56,189,248,0.34), transparent 55%), radial-gradient(ellipse at 85% 90%, rgba(14,165,233,0.22), transparent 55%), linear-gradient(155deg, #F0F9FF 0%, #DFF1FD 50%, #CBE7FA 100%)',
    isDark: false,
    swatch: 'linear-gradient(135deg, #7DD3FC, #0284C7)',
  },
  {
    id: '3d_rawdah_emerald',
    label: { ar: 'زمردي روضوي 3D عميق', fr: 'Émeraude 3D Profond', en: '3D Rawdah Emerald' },
    cssBg:
      'radial-gradient(ellipse at 18% 10%, rgba(16,185,129,0.26), transparent 52%), radial-gradient(ellipse at 85% 85%, rgba(217,155,38,0.16), transparent 50%), linear-gradient(160deg, #ECFDF5 0%, #D9F7E9 55%, #C7EFE0 100%)',
    isDark: false,
    swatch: 'linear-gradient(135deg, #34D399, #065F46)',
  },
  {
    id: '3d_royal_gold',
    label: { ar: 'عاجي مذهّب 3D ملكي', fr: 'Ivoire & Or 3D Royal', en: '3D Royal Ivory Gold' },
    cssBg:
      'radial-gradient(ellipse at 22% 8%, rgba(245,158,11,0.24), transparent 52%), radial-gradient(ellipse at 88% 92%, rgba(180,83,9,0.14), transparent 48%), linear-gradient(155deg, #FFFDF7 0%, #FDF2D6 55%, #F9E6B8 100%)',
    isDark: false,
    swatch: 'linear-gradient(135deg, #FDE047, #B45309)',
  },
  {
    id: '3d_warm_parchment',
    label: { ar: 'رقّ أندلسي 3D معتّق', fr: 'Parchemin 3D Andalou', en: '3D Warm Parchment' },
    cssBg:
      'radial-gradient(ellipse at 15% 15%, rgba(194,120,48,0.22), transparent 55%), linear-gradient(160deg, #FBF6EC 0%, #F3E6D1 55%, #EAD6B6 100%)',
    isDark: false,
    swatch: 'linear-gradient(135deg, #F59E0B, #78350F)',
  },
  {
    id: '3d_sapphire_night',
    label: { ar: 'ياقوت ليلي 3D ثلاثي الأبعاد', fr: 'Saphir Nuit 3D', en: '3D Sapphire Night' },
    cssBg:
      'radial-gradient(ellipse at 20% 10%, rgba(56,189,248,0.28), transparent 50%), radial-gradient(ellipse at 82% 85%, rgba(245,158,11,0.18), transparent 52%), linear-gradient(155deg, #071426 0%, #0C2342 52%, #13335D 100%)',
    isDark: true,
    swatch: 'linear-gradient(135deg, #1E40AF, #040D1A)',
  },
  {
    id: '3d_aurora_indigo',
    label: { ar: 'شفق فضائي 3D نيلي', fr: 'Aurore Indigo 3D', en: '3D Aurora Indigo' },
    cssBg:
      'radial-gradient(ellipse at 15% 18%, rgba(99,102,241,0.34), transparent 52%), radial-gradient(ellipse at 85% 80%, rgba(16,185,129,0.22), transparent 52%), linear-gradient(155deg, #090D24 0%, #141B42 55%, #1E2558 100%)',
    isDark: true,
    swatch: 'linear-gradient(135deg, #6366F1, #0F172A)',
  },
  {
    id: '3d_sunset_amber',
    label: { ar: 'غسق عنبري 3D دافئ', fr: 'Crépuscule Ambre 3D', en: '3D Sunset Amber' },
    cssBg:
      'radial-gradient(ellipse at 25% 15%, rgba(251,146,60,0.28), transparent 52%), radial-gradient(ellipse at 80% 88%, rgba(225,29,72,0.18), transparent 50%), linear-gradient(155deg, #21100C 0%, #3A1D13 55%, #4A2416 100%)',
    isDark: true,
    swatch: 'linear-gradient(135deg, #F97316, #431407)',
  },
  {
    id: 'custom_color',
    label: { ar: 'لون مخصص 3D للتبويب', fr: 'Couleur 3D libre', en: 'Custom 3D Color' },
    swatch: 'conic-gradient(#0284C7, #10B981, #F59E0B, #7C3AED, #0284C7)',
  },
];

export const TAB_ACCENT_3D_PRESETS: Record<
  TabAccent3DPreset,
  { label: Record<Language, string>; primary?: string; gold?: string; soft?: string }
> = {
  inherit: { label: { ar: 'لون الثيم العام', fr: 'Global', en: 'Default' } },
  sapphire: {
    label: { ar: 'أزرق ياقوتي 3D', fr: 'Saphir 3D', en: 'Sapphire 3D' },
    primary: '#0284C7',
    gold: '#D99B26',
    soft: 'rgba(2, 132, 199, 0.14)',
  },
  emerald: {
    label: { ar: 'زمرد حي 3D', fr: 'Émeraude 3D', en: 'Emerald 3D' },
    primary: '#059669',
    gold: '#D97706',
    soft: 'rgba(5, 150, 105, 0.14)',
  },
  gold: {
    label: { ar: 'ذهب ملكي 3D', fr: 'Or Royal 3D', en: 'Royal Gold 3D' },
    primary: '#B45309',
    gold: '#F59E0B',
    soft: 'rgba(245, 158, 11, 0.16)',
  },
  cyan: {
    label: { ar: 'فيروزي مضيء 3D', fr: 'Cyan 3D', en: 'Vivid Cyan 3D' },
    primary: '#0891B2',
    gold: '#F59E0B',
    soft: 'rgba(8, 145, 178, 0.14)',
  },
  violet: {
    label: { ar: 'بنفسجي عميق 3D', fr: 'Violet 3D', en: 'Royal Violet 3D' },
    primary: '#6D28D9',
    gold: '#FBBF24',
    soft: 'rgba(109, 40, 217, 0.14)',
  },
  crimson: {
    label: { ar: 'عقيق قرمزي 3D', fr: 'Rubis 3D', en: 'Crimson 3D' },
    primary: '#BE123C',
    gold: '#D97706',
    soft: 'rgba(190, 18, 60, 0.14)',
  },
};

const CLEAN_VISUAL_3D_V2_KEY = 'maalem_clean_visual_3d_v2';

export function loadAppVisual3DConfig(): AppVisual3DConfig {
  try {
    const raw = localStorage.getItem(TAB_VISUALS_KEY);
    const cleaned = localStorage.getItem(CLEAN_VISUAL_3D_V2_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppVisual3DConfig>;
      const nextCfg: AppVisual3DConfig = {
        ...DEFAULT_APP_VISUAL_3D_CONFIG,
        ...parsed,
        tabOverrides: parsed.tabOverrides || {},
      };
      if (!cleaned) {
        localStorage.setItem(CLEAN_VISUAL_3D_V2_KEY, '1');
        nextCfg.masterGeometryEnabled = false;
        localStorage.setItem(TAB_VISUALS_KEY, JSON.stringify(nextCfg));
      }
      return nextCfg;
    }
    if (!cleaned) {
      localStorage.setItem(CLEAN_VISUAL_3D_V2_KEY, '1');
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_APP_VISUAL_3D_CONFIG;
}

export function saveAppVisual3DConfig(cfg: AppVisual3DConfig): void {
  try {
    localStorage.setItem(TAB_VISUALS_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(TAB_VISUALS_SYNC_EVENT));
  }
}

export function getTabOverride(cfg: AppVisual3DConfig, tab: AppTab): TabVisualOverride {
  return {
    ...DEFAULT_TAB_OVERRIDE,
    ...(cfg.tabOverrides?.[tab] || {}),
  };
}
