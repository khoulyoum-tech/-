import { Language } from '../types';

export interface IconColorPair {
  bg: string;
  fg: string;
}

export interface CustomIconColorsConfig {
  globalBg?: string;
  globalFg?: string;
  perSection: Record<string, IconColorPair>;
}

export type BottomNavStyleId =
  | 'ornate_pill'
  | 'framed_medallion'
  | 'royal_gold_bar'
  | 'minimal_dock'
  | 'floating_glass_dock'
  | 'mihrab_center_dock';

export interface IconColorPreset {
  id: string;
  label: Record<Language, string>;
  bg: string;
  fg: string;
}

export const ICON_COLOR_PRESETS: IconColorPreset[] = [
  { id: 'azure', label: { ar: 'أزرق سماوي', fr: 'Bleu Azur', en: 'Sky Azure' }, bg: '#0284C7', fg: '#FFFFFF' },
  { id: 'royal_navy', label: { ar: 'كحلي ملكي', fr: 'Bleu Royal', en: 'Royal Navy' }, bg: '#0E2447', fg: '#FDE047' },
  { id: 'emerald', label: { ar: 'زمردي', fr: 'Émeraude', en: 'Emerald' }, bg: '#047857', fg: '#FFFFFF' },
  { id: 'gold', label: { ar: 'ذهبي مكي', fr: 'Or Royal', en: 'Makkah Gold' }, bg: '#D97706', fg: '#FFFFFF' },
  { id: 'teal', label: { ar: 'فيروزي', fr: 'Turquoise', en: 'Turquoise' }, bg: '#0F766E', fg: '#FEF9C3' },
  { id: 'indigo', label: { ar: 'نيلي أندلسي', fr: 'Indigo', en: 'Indigo' }, bg: '#4338CA', fg: '#FFFFFF' },
  { id: 'burgundy', label: { ar: 'عنابي عثماني', fr: 'Bordeaux', en: 'Burgundy' }, bg: '#881337', fg: '#FDE68A' },
  { id: 'obsidian', label: { ar: 'ليلي فخم', fr: 'Obsidienne', en: 'Obsidian' }, bg: '#0F172A', fg: '#38BDF8' },
  { id: 'bronze', label: { ar: 'برونزي عتيق', fr: 'Bronze', en: 'Bronze' }, bg: '#7C2D12', fg: '#FDE68A' },
  { id: 'violet', label: { ar: 'بنفسجي', fr: 'Violet', en: 'Violet' }, bg: '#6D28D9', fg: '#FFFFFF' },
  { id: 'pearl', label: { ar: 'لؤلؤي هادئ', fr: 'Perle Claire', en: 'Soft Pearl' }, bg: '#E0F2FE', fg: '#0369A1' },
  { id: 'olive', label: { ar: 'زيتوني', fr: 'Olive', en: 'Olive' }, bg: '#4D7C0F', fg: '#FEF9C3' },
];

export const BOTTOM_NAV_STYLES: {
  id: BottomNavStyleId;
  name: Record<Language, string>;
  subtitle: Record<Language, string>;
}[] = [
  {
    id: 'floating_glass_dock',
    name: { ar: 'شريط زجاجي عائم متطور', fr: 'Dock Flottant Verre', en: 'Floating Glass Dock' },
    subtitle: { ar: 'شريط عائم مستدير الحواف مع هالة للأيقونة النشطة', fr: 'Barre flottante moderne avec halo', en: 'Modern floating capsule with active glow' },
  },
  {
    id: 'mihrab_center_dock',
    name: { ar: 'محراب مركزي بارز', fr: 'Arche Centrale Mihrab', en: 'Mihrab Spotlight Dock' },
    subtitle: { ar: 'بروز قوس المحراب وتوهج للأقسام النشطة', fr: 'Mise en relief centrale dorée', en: 'Arched glowing active emblem' },
  },
  {
    id: 'framed_medallion',
    name: { ar: 'ميداليات بإطار مذهب', fr: 'Médaillons Dorés', en: 'Framed Medallions' },
    subtitle: { ar: 'أيقونات داخل إطار متناسق مع الثيم واللون', fr: 'Icônes encadrées', en: 'Framed circular/squircle badges' },
  },
  {
    id: 'ornate_pill',
    name: { ar: 'كبسولة سماوية عائمة', fr: 'Pilule Azur Flottante', en: 'Elevated Azure Pill' },
    subtitle: { ar: 'إضاءة علوية وإطار نشط بارز للأيقونة', fr: 'Badge actif mis en avant', en: 'Elevated active icon capsule' },
  },
  {
    id: 'royal_gold_bar',
    name: { ar: 'شريط التذهيب الملكي', fr: 'Barre Royale Dorée', en: 'Royal Gold Dock' },
    subtitle: { ar: 'توهج ذهبي وإطار مزدوج للزر النشط', fr: 'Reflet doré royal', en: 'Golden bezel & warm contrast' },
  },
  {
    id: 'minimal_dock',
    name: { ar: 'كلاسيكي ناعم', fr: 'Classique Épuré', en: 'Clean Minimal' },
    subtitle: { ar: 'أيقونات واضحة بدون خلفية ثقيلة', fr: 'Style léger et net', en: 'Lightweight crisp icons' },
  },
];

const ICON_COLORS_STORAGE_KEY = 'maalem_custom_icon_colors_v1';
const BOTTOM_NAV_STYLE_STORAGE_KEY = 'maalem_bottom_nav_style_v1';
export const ICON_COLORS_SYNC_EVENT = 'maalem-icon-colors-sync';

export function loadCustomIconColors(): CustomIconColorsConfig {
  try {
    const raw = localStorage.getItem(ICON_COLORS_STORAGE_KEY);
    if (!raw) return { perSection: {} };
    const parsed = JSON.parse(raw) as Partial<CustomIconColorsConfig>;
    return {
      globalBg: typeof parsed.globalBg === 'string' ? parsed.globalBg : undefined,
      globalFg: typeof parsed.globalFg === 'string' ? parsed.globalFg : undefined,
      perSection: parsed.perSection && typeof parsed.perSection === 'object' ? parsed.perSection : {},
    };
  } catch {
    return { perSection: {} };
  }
}

export function saveCustomIconColors(cfg: CustomIconColorsConfig): void {
  try {
    localStorage.setItem(ICON_COLORS_STORAGE_KEY, JSON.stringify(cfg));
    window.dispatchEvent(new Event(ICON_COLORS_SYNC_EVENT));
  } catch {
    // ignore quota error
  }
}

export function loadBottomNavStyle(): BottomNavStyleId {
  try {
    const raw = localStorage.getItem(BOTTOM_NAV_STYLE_STORAGE_KEY) as BottomNavStyleId | null;
    if (
      raw === 'floating_glass_dock' ||
      raw === 'mihrab_center_dock' ||
      raw === 'framed_medallion' ||
      raw === 'ornate_pill' ||
      raw === 'royal_gold_bar' ||
      raw === 'minimal_dock'
    ) {
      return raw;
    }
    return 'floating_glass_dock';
  } catch {
    return 'floating_glass_dock';
  }
}

export function saveBottomNavStyle(style: BottomNavStyleId): void {
  try {
    localStorage.setItem(BOTTOM_NAV_STYLE_STORAGE_KEY, style);
    window.dispatchEvent(new Event(ICON_COLORS_SYNC_EVENT));
  } catch {
    // ignore quota error
  }
}

export function resolveSectionIconColors(
  sectionId: string,
  defaultBg: string,
  defaultFg: string,
  cfg?: CustomIconColorsConfig
): IconColorPair {
  const sec = cfg?.perSection?.[sectionId];
  return {
    bg: sec?.bg || cfg?.globalBg || defaultBg,
    fg: sec?.fg || cfg?.globalFg || defaultFg,
  };
}
