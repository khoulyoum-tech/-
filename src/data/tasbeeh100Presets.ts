export type TasbeehBeadShape = 'round' | 'oval' | 'barmili' | 'faceted' | 'flat';
export type TasbeehMaterialFamily = 'amber' | 'wood' | 'crystal' | 'stone';

export interface TasbeehPreset100 {
  id: string;
  ar: string;
  fr: string;
  en: string;
  subtitleAr: string;
  beadShape: TasbeehBeadShape;
  beadHighlight: string;
  beadMid: string;
  beadShadow: string;
  cordColor: string;
  metalColor: string;
  bgStart: string;
  bgEnd: string;
  skinTone: 'warm' | 'light' | 'olive';
  defaultMaterial: TasbeehMaterialFamily;
  category: 'gemstone' | 'amber' | 'wood' | 'pearl' | 'metal' | 'night';
  isCustom?: boolean;
}

export const TASBEEH_SHAPE_LABELS: Record<TasbeehBeadShape, string> = {
  round: 'دائري',
  oval: 'بيضاوي',
  barmili: 'برميلي',
  faceted: 'مضلع',
  flat: 'قرصي',
};

export const TASBEEH_CATEGORY_LABELS: Array<{ id: 'all' | TasbeehPreset100['category']; ar: string }> = [
  { id: 'all', ar: 'الكل (100+)' },
  { id: 'gemstone', ar: 'أحجار كريمة' },
  { id: 'amber', ar: 'كهرمان وفاتوران' },
  { id: 'wood', ar: 'أخشاب طبيعية' },
  { id: 'pearl', ar: 'لؤلؤ وكريستال' },
  { id: 'metal', ar: 'معادن ملكية' },
  { id: 'night', ar: 'مضيئة ليلية' },
];

type PaletteSeed = [
  string, // nameAr
  string, // nameEn
  string, // hi
  string, // mid
  string, // sh
  string, // cord
  string, // metal
  string, // bgStart
  string, // bgEnd
  TasbeehPreset100['category'],
  TasbeehMaterialFamily,
  'warm' | 'light' | 'olive'
];

const SEEDS: PaletteSeed[] = [
  ['كهرمان بلطيقي عسلي', 'Baltic Honey Amber', '#FDE68A', '#D97706', '#78350F', '#92400E', '#F59E0B', '#1C140C', '#3B2310', 'amber', 'amber', 'warm'],
  ['كهرمان دومينيكاني أزرق', 'Dominican Blue Amber', '#BAE6FD', '#0284C7', '#0C4A6E', '#075985', '#FBBF24', '#081826', '#10344F', 'amber', 'amber', 'olive'],
  ['كهرمان كرزي ملكي', 'Royal Cherry Amber', '#FDA4AF', '#BE123C', '#4C0519', '#881337', '#F59E0B', '#1F060D', '#3D0F1D', 'amber', 'amber', 'warm'],
  ['فاتوران مصري أصيل', 'Classic Egyptian Faturan', '#FDBA74', '#C2410C', '#431407', '#7C2D12', '#EAB308', '#1C0D06', '#3A1C0D', 'amber', 'amber', 'warm'],
  ['مسكي ألماني ذهبي', 'German Golden Miski', '#FEF08A', '#CA8A04', '#713F12', '#854D0E', '#FDE047', '#1C1606', '#3A2D0B', 'amber', 'amber', 'light'],
  ['فيروز سيناء طبيعي', 'Sinai Turquoise', '#A5F3FC', '#0891B2', '#164E63', '#334155', '#E2E8F0', '#071B24', '#0F3647', 'gemstone', 'stone', 'olive'],
  ['لازورد أفغاني ملكي', 'Afghan Lapis Lazuli', '#93C5FD', '#1D4ED8', '#1E1B4B', '#1E3A8A', '#FBBF24', '#070E24', '#12224E', 'gemstone', 'stone', 'light'],
  ['عقيق يماني كبدي', 'Yemeni Liver Agate', '#FCA5A5', '#991B1B', '#450A0A', '#7F1D1D', '#F59E0B', '#1A0707', '#360F0F', 'gemstone', 'stone', 'warm'],
  ['زمرد كولومبي فاخر', 'Colombian Emerald', '#6EE7B7', '#047857', '#064E3B', '#065F46', '#FBBF24', '#051A14', '#0B3328', 'gemstone', 'stone', 'olive'],
  ['جمشت بنفسجي سلطاني', 'Imperial Amethyst', '#DDD6FE', '#7C3AED', '#2E1065', '#4C1D95', '#E2E8F0', '#120826', '#28114F', 'gemstone', 'crystal', 'light'],
  ['ياقوت أزرق سماوي', 'Celestial Sapphire', '#BFDBFE', '#2563EB', '#172554', '#1E3A8A', '#E2E8F0', '#061126', '#10244D', 'gemstone', 'crystal', 'light'],
  ['مرجان أحمر متوسطي', 'Mediterranean Coral', '#FECACA', '#E11D48', '#881337', '#9F1239', '#FDE047', '#240811', '#451220', 'gemstone', 'stone', 'olive'],
  ['أونيكس أسود ملكي', 'Royal Black Onyx', '#94A3B8', '#1E293B', '#020617', '#0F172A', '#F59E0B', '#06080D', '#161C29', 'gemstone', 'stone', 'warm'],
  ['يشم أبيض نقي', 'Pure White Jade', '#FFFFFF', '#E2E8F0', '#94A3B8', '#475569', '#D4AF37', '#13171F', '#293242', 'gemstone', 'stone', 'light'],
  ['مالاكيت أخضر معرق', 'Banded Malachite', '#86EFAC', '#15803D', '#052E16', '#166534', '#FBBF24', '#051C0E', '#0E381E', 'gemstone', 'stone', 'olive'],
  ['عين النمر الذهبي', 'Golden Tiger Eye', '#FCD34D', '#92400E', '#451A03', '#78350F', '#F59E0B', '#1A1105', '#362109', 'gemstone', 'stone', 'warm'],
  ['كوارتز وردي ناعم', 'Soft Rose Quartz', '#FCE7F3', '#F472B6', '#9D174D', '#BE185D', '#FBBF24', '#240A19', '#451530', 'gemstone', 'crystal', 'light'],
  ['لؤلؤ بحر الجنوب', 'South Sea Pearl', '#FFFFFF', '#F1F5F9', '#64748B', '#B45309', '#FBBF24', '#131A26', '#2A2319', 'pearl', 'crystal', 'light'],
  ['لؤلؤ تاهيتي داكن', 'Tahitian Black Pearl', '#CBD5E1', '#334155', '#0F172A', '#475569', '#38BDF8', '#080E17', '#192638', 'pearl', 'crystal', 'olive'],
  ['عرق اللؤلؤ العاجي', 'Ivory Mother of Pearl', '#FFFBEB', '#E7E5E4', '#78716C', '#A16207', '#FACC15', '#1C1915', '#332E26', 'pearl', 'crystal', 'light'],
  ['كريستال بوهيمي شفاف', 'Bohemian Crystal', '#FFFFFF', '#BAE6FD', '#0369A1', '#0284C7', '#E2E8F0', '#091A26', '#123247', 'pearl', 'crystal', 'light'],
  ['زجاج مورانو فيروزي', 'Murano Aqua Glass', '#CFFAFE', '#06B6D4', '#155E75', '#0E7490', '#F8FAFC', '#061D24', '#0F3C47', 'pearl', 'crystal', 'light'],
  ['خشب زيتون مقدسي', 'Jerusalem Olivewood', '#D6B28E', '#8C5E3C', '#3D2514', '#451A03', '#D97706', '#141B14', '#272017', 'wood', 'wood', 'warm'],
  ['عود كمبودي فاخر', 'Cambodian Oud Wood', '#C2A388', '#5C3A21', '#26140A', '#3B1F0F', '#F59E0B', '#140C07', '#2B180D', 'wood', 'wood', 'olive'],
  ['صندل هندي عطري', 'Indian Sandalwood', '#E8C39E', '#B07D56', '#5E3A22', '#78350F', '#D97706', '#1C130C', '#382516', 'wood', 'wood', 'warm'],
  ['أبنوس إفريقي فاحم', 'African Ebony Wood', '#78716C', '#292524', '#0C0A09', '#1C1917', '#FBBF24', '#0A0908', '#1F1B18', 'wood', 'wood', 'warm'],
  ['خشب جوز ملكي', 'Royal Walnut Wood', '#B58B68', '#6B4226', '#2D1A0E', '#451A03', '#EAB308', '#170E09', '#2E1D12', 'wood', 'wood', 'olive'],
  ['كوكا برازيلي طبيعي', 'Brazilian Kuka Seed', '#C89D70', '#7C4F28', '#38210E', '#451A03', '#D97706', '#171009', '#2E1F10', 'wood', 'wood', 'warm'],
  ['ذهب عيار 24 مصقول', '24K Burnished Gold', '#FEF9C3', '#EAB308', '#713F12', '#92400E', '#FEF08A', '#1A1504', '#382D08', 'metal', 'crystal', 'warm'],
  ['فضة إسترلينية عتيقة', 'Antique Sterling Silver', '#F8FAFC', '#94A3B8', '#334155', '#475569', '#E2E8F0', '#0F141A', '#253140', 'metal', 'crystal', 'light'],
  ['ذهب وردي لامع', 'Polished Rose Gold', '#FFE4E6', '#FB7185', '#9F1239', '#BE123C', '#FDE68A', '#210B10', '#421822', 'metal', 'crystal', 'light'],
  ['برونز أندلسي معتق', 'Andalusian Aged Bronze', '#FED7AA', '#B45309', '#451A03', '#78350F', '#F59E0B', '#1A1006', '#33200B', 'metal', 'stone', 'olive'],
  ['فوسفور أخضر ليلي', 'Night Glow Emerald', '#ECFDF5', '#34D399', '#065F46', '#10B981', '#A7F3D0', '#02120E', '#062920', 'night', 'crystal', 'olive'],
  ['نيون سماوي مضيء', 'Luminous Cyan Glow', '#ECFEFF', '#22D3EE', '#0E7490', '#06B6D4', '#A5F3FC', '#021017', '#082636', 'night', 'crystal', 'light'],
];

const SHAPE_CYCLE: TasbeehBeadShape[] = ['round', 'oval', 'barmili', 'faceted', 'flat'];

const SHAPE_PREFIX_AR: Record<TasbeehBeadShape, string> = {
  round: '',
  oval: 'بيضاوي · ',
  barmili: 'برميلي · ',
  faceted: 'مضلع · ',
  flat: 'قرصي · ',
};

/**
 * Generates 102 distinct handcrafted Tasbeeh presets across all shapes,
 * natural materials, gemstones, woods, pearls, metals, and night-glow finishes.
 */
export const TASBEEH_102_PRESETS: TasbeehPreset100[] = [
  // First 34 canonical round designs (classic favorites)
  ...SEEDS.map((s, idx) => ({
    id: `tasbeeh_base_${idx + 1}`,
    ar: s[0],
    fr: s[1],
    en: s[1],
    subtitleAr: `${s[0]} — خرز دائري فاخر بملمس ناعم`,
    beadShape: 'round' as TasbeehBeadShape,
    beadHighlight: s[2],
    beadMid: s[3],
    beadShadow: s[4],
    cordColor: s[5],
    metalColor: s[6],
    bgStart: s[7],
    bgEnd: s[8],
    category: s[9],
    defaultMaterial: s[10],
    skinTone: s[11],
  })),
  // Next 34 handcrafted Oval & Barmili variations
  ...SEEDS.map((s, idx) => {
    const shape: TasbeehBeadShape = idx % 2 === 0 ? 'oval' : 'barmili';
    return {
      id: `tasbeeh_shaped_${idx + 1}`,
      ar: `${SHAPE_PREFIX_AR[shape]}${s[0]}`,
      fr: `${s[1]} (${shape})`,
      en: `${s[1]} (${shape})`,
      subtitleAr: `${s[0]} بقصّة ${TASBEEH_SHAPE_LABELS[shape]} تقليدية مريحة للإبهام`,
      beadShape: shape,
      beadHighlight: s[2],
      beadMid: s[3],
      beadShadow: s[4],
      cordColor: s[6],
      metalColor: s[5],
      bgStart: s[7],
      bgEnd: s[8],
      category: s[9],
      defaultMaterial: s[10],
      skinTone: s[11],
    };
  }),
  // Final 34 Faceted & Flat Disc ("طرابزوني / قرصي") luxury variations
  ...SEEDS.map((s, idx) => {
    const shape: TasbeehBeadShape = idx % 2 === 0 ? 'faceted' : 'flat';
    return {
      id: `tasbeeh_lux_${idx + 1}`,
      ar: `${SHAPE_PREFIX_AR[shape]}${s[0]}`,
      fr: `${s[1]} (${shape})`,
      en: `${s[1]} (${shape})`,
      subtitleAr: `${s[0]} بقصّة ${TASBEEH_SHAPE_LABELS[shape]} عاكسة للضوء`,
      beadShape: shape,
      beadHighlight: '#FFFFFF',
      beadMid: s[3],
      beadShadow: s[4],
      cordColor: s[5],
      metalColor: s[6],
      bgStart: s[7],
      bgEnd: s[8],
      category: s[9],
      defaultMaterial: s[10],
      skinTone: s[11],
    };
  }),
];

export { SHAPE_CYCLE };
