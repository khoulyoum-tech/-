import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, Plus, RotateCcw, Trash2, Undo2, Vibrate, Wrench, X } from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { playBeadClack } from '../utils/sound';
import {
  ONLINE_CONTENT_SYNC_EVENT,
  loadOnlineContentStore,
  toggleBuiltinElementHidden,
  resetSectionContentControls,
} from '../utils/onlineContentManager';
import {
  TASBEEH_102_PRESETS,
  TASBEEH_CATEGORY_LABELS,
  TASBEEH_SHAPE_LABELS,
  TasbeehBeadShape,
  TasbeehPreset100,
} from '../data/tasbeeh100Presets';

export type BeadMaterialSound = 'amber' | 'wood' | 'crystal' | 'stone';

interface HandTheme {
  id: string;
  beadFill: string;
  beadMid: string;
  beadHighlight: string;
  beadShadow: string;
  cordColor: string;
  metalColor: string;
  isGlass?: boolean;
}

export interface HandTasbeehPreset {
  id: string;
  ar: string;
  fr: string;
  en: string;
  subtitleAr: string;
  beadShape?: TasbeehBeadShape;
  category?: TasbeehPreset100['category'];
  beadHighlight: string;
  beadMid: string;
  beadShadow: string;
  cordColor: string;
  metalColor: string;
  bgStart: string;
  bgEnd: string;
  skinTone: 'warm' | 'light' | 'olive';
  defaultMaterial: BeadMaterialSound;
  isCustom?: boolean;
}

interface HandHeldTasbeehProps {
  language: Language;
  count: number;
  target: number;
  theme: HandTheme;
  beadSizeScale: number;
  vibrationEnabled: boolean;
  targetFlash: boolean;
  isDeveloper?: boolean;
  onStepForward: () => void;
  onStepBack: () => void;
}

const DEFAULT_HAND_PRESETS: HandTasbeehPreset[] = [
  {
    id: 'theme_sync',
    ar: 'حسب الثيم',
    fr: 'Thème actif',
    en: 'Match Theme',
    subtitleAr: 'خرز متزامن تلقائياً مع ثيم السبحة النشط',
    beadShape: 'round',
    category: 'gemstone',
    beadHighlight: '#FDE68A',
    beadMid: '#0F766E',
    beadShadow: '#134E4A',
    cordColor: '#0F766E',
    metalColor: '#F59E0B',
    bgStart: '#0B1320',
    bgEnd: '#1E293B',
    skinTone: 'warm',
    defaultMaterial: 'amber',
  },
  ...TASBEEH_102_PRESETS,
];

const CUSTOM_PRESETS_KEY = 'maalem_hand_tasbeeh_custom_presets_v1';

const MATERIAL_SOUNDS: { id: BeadMaterialSound; ar: string }[] = [
  { id: 'amber', ar: 'كهرمان' },
  { id: 'wood', ar: 'خشب' },
  { id: 'crystal', ar: 'لؤلؤ' },
  { id: 'stone', ar: 'حجر' },
];

const SKIN_PALETTES = {
  light: {
    base: '#EBBFA0',
    mid: '#D9A17E',
    shadow: '#AE7251',
    deep: '#824F35',
    nail: '#F7DFD2',
    crease: '#9A6347',
  },
  warm: {
    base: '#DFA882',
    mid: '#C78A62',
    shadow: '#9B6240',
    deep: '#734227',
    nail: '#F2D4C4',
    crease: '#854E31',
  },
  olive: {
    base: '#D3A17B',
    mid: '#B9815B',
    shadow: '#8E5939',
    deep: '#663B23',
    nail: '#EACCB9',
    crease: '#78472A',
  },
};

function loadCustomHandPresets(): HandTasbeehPreset[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCustomHandPresets(list: HandTasbeehPreset[]): void {
  try {
    localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(list));
  } catch {
    // ignore quota
  }
}

// Smooth spline point along the Misbaha loop passing directly between thumb & index finger
// Pinch point is precisely at (186, 178) where the thumb tip presses the active bead against the index tip.
function sampleStrandPoint(u: number): { x: number; y: number; scale: number; depth: number } {
  // u in [-3.5 .. +3.5], 0 = active bead right between thumb & index!
  // Upper beads come from the top-left curved over the index finger,
  // cross straight down through the pinch slot (186, 178),
  // and drop down into the palm / lower hanging loop!
  const x = 186 + u * 8 - u * u * 5.2 + Math.sin(u * 0.55) * 4;
  const y = 178 + u * 43;
  const dist = Math.abs(u);
  const scale = Math.max(0.72, 1.06 - dist * 0.085);
  const depth = dist;
  return { x, y, scale, depth };
}

const SNAP_PX = 28;
const PITCH_PX = 43;

export const HandHeldTasbeeh: React.FC<HandHeldTasbeehProps> = ({
  language,
  count,
  target,
  theme,
  beadSizeScale,
  vibrationEnabled,
  targetFlash,
  isDeveloper = false,
  onStepForward,
  onStepBack,
}) => {
  const [customPresets, setCustomPresets] = useState<HandTasbeehPreset[]>(loadCustomHandPresets);
  const [hiddenIds, setHiddenIds] = useState<string[]>(() => loadOnlineContentStore().hiddenBuiltinIds.tasbeeh || []);
  const [devPanelOpen, setDevPanelOpen] = useState(false);

  // Developer add-form state
  const [newNameAr, setNewNameAr] = useState('');
  const [newMidColor, setNewMidColor] = useState('#14B8A6');
  const [newHighlightColor, setNewHighlightColor] = useState('#99F6E4');
  const [newShadowColor, setNewShadowColor] = useState('#115E59');
  const [newMetalColor, setNewMetalColor] = useState('#FBBF24');
  const [newSkin, setNewSkin] = useState<'warm' | 'light' | 'olive'>('warm');

  useEffect(() => {
    const sync = () => {
      setHiddenIds(loadOnlineContentStore().hiddenBuiltinIds.tasbeeh || []);
      setCustomPresets(loadCustomHandPresets());
    };
    window.addEventListener(ONLINE_CONTENT_SYNC_EVENT, sync);
    return () => window.removeEventListener(ONLINE_CONTENT_SYNC_EVENT, sync);
  }, []);

  const allPresets = useMemo(() => {
    return [...DEFAULT_HAND_PRESETS, ...customPresets];
  }, [customPresets]);

  const visiblePresets = useMemo(() => {
    const hiddenSet = new Set(hiddenIds);
    const list = allPresets.filter((p) => !hiddenSet.has(p.id));
    return list.length > 0 ? list : [DEFAULT_HAND_PRESETS[0]];
  }, [allPresets, hiddenIds]);

  const [categoryFilter, setCategoryFilter] = useState<'all' | TasbeehPreset100['category']>('all');
  const [shapeFilter, setShapeFilter] = useState<'all' | TasbeehBeadShape>('all');
  const [galleryOpen, setGalleryOpen] = useState(false);

  const filteredGalleryPresets = useMemo(() => {
    return visiblePresets.filter((p) => {
      if (categoryFilter !== 'all' && p.category && p.category !== categoryFilter) return false;
      if (shapeFilter !== 'all' && (p.beadShape || 'round') !== shapeFilter) return false;
      return true;
    });
  }, [visiblePresets, categoryFilter, shapeFilter]);

  const [presetId, setPresetId] = useState<string>(() => {
    return localStorage.getItem('maalem_hand_tasbeeh_preset_v2') || 'tasbeeh_base_1';
  });

  const [material, setMaterial] = useState<BeadMaterialSound>(() => {
    return (localStorage.getItem('maalem_tasbeeh_material') as BeadMaterialSound) || 'amber';
  });

  const [localVibrateOn, setLocalVibrateOn] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('maalem_tasbeeh_hand_vibrate');
      if (saved === '0') return false;
      if (saved === '1') return true;
    } catch {
      // ignore
    }
    return vibrationEnabled;
  });

  const activePreset = useMemo(() => {
    const found = visiblePresets.find((p) => p.id === presetId) || visiblePresets[0];
    if (found.id === 'theme_sync') {
      return {
        ...found,
        beadHighlight: theme.beadHighlight,
        beadMid: theme.beadMid,
        beadShadow: theme.beadShadow,
        cordColor: theme.cordColor,
        metalColor: theme.metalColor,
      };
    }
    return found;
  }, [visiblePresets, presetId, theme]);

  const skin = SKIN_PALETTES[activePreset.skinTone];

  // Articulated finger & bead physics state
  // beadOffsetU: 0 at rest; animates smoothly to +1 as a single bead slides down past the pinch point, then resets seamlessly
  const [dragPx, setDragPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  // 0 = idle poised on bead; 1 = fully pressed down & sliding bead downward
  const [thumbPress, setThumbPress] = useState(0);
  const [indexFlex, setIndexFlex] = useState(0);
  const [beadSlide, setBeadSlide] = useState(0); // continuous fractional bead progress [-1..+1]
  const [isAnimatingStep, setIsAnimatingStep] = useState(false);
  const [stepCountRipple, setStepCountRipple] = useState(0);

  const timersRef = useRef<number[]>([]);
  const ptrRef = useRef<{ active: boolean; startY: number; moved: boolean; snapped: boolean }>({
    active: false,
    startY: 0,
    moved: false,
    snapped: false,
  });

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const cycleTotal = 33;
  const beadPos = count === 0 ? 0 : ((count - 1) % cycleTotal) + 1;
  const progressPct = Math.round((beadPos / cycleTotal) * 100);
  const baseRadius = Math.max(17, Math.min(24, Math.round(19.5 * (0.85 + beadSizeScale * 0.16))));

  const fireHaptic = (isTarget: boolean) => {
    if (!localVibrateOn || typeof navigator === 'undefined') return;
    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(isTarget ? [36, 28, 36, 28, 55] : [22]);
      } catch {
        // ignore vibrate errors
      }
    }
  };

  const triggerStep = (dir: 'next' | 'prev') => {
    if (dir === 'prev' && count === 0) return;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    const sign = dir === 'next' ? 1 : -1;
    const willHitTarget = dir === 'next' && target > 0 && (count + 1) % target === 0;
    playBeadClack(material, willHitTarget);
    fireHaptic(willHitTarget);

    // Phase 1: Thumb grips & pushes downward right across the pinch channel while index gently cushions
    setIsAnimatingStep(true);
    setThumbPress(sign);
    setIndexFlex(sign * 0.55);
    setBeadSlide(sign * 0.88);
    setStepCountRipple((k) => k + 1);

    // Advance count right as the bead clears the thumb pad
    const t1 = window.setTimeout(() => {
      if (dir === 'next') onStepForward();
      else onStepBack();
      // Snap bead phase cleanly onto the newly arrived bead without visual jump
      setIsAnimatingStep(false);
      setBeadSlide(0);
    }, 115);

    // Phase 2: Thumb lifts smoothly away from the passed bead & curls back up to catch the next bead
    const t2 = window.setTimeout(() => {
      setThumbPress(0);
      setIndexFlex(0);
    }, 165);

    timersRef.current.push(t1, t2);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    ptrRef.current = { active: true, startY: e.clientY, moved: false, snapped: false };
    setIsDragging(true);
    setThumbPress(0.28);
    setIndexFlex(0.15);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!ptrRef.current.active) return;
    const dy = e.clientY - ptrRef.current.startY;
    if (Math.abs(dy) > 5) ptrRef.current.moved = true;

    const clamped = Math.max(-PITCH_PX * 0.9, Math.min(PITCH_PX * 0.9, dy * 0.72));
    const ratio = clamped / SNAP_PX;
    setDragPx(ptrRef.current.snapped ? clamped * 0.15 : clamped);
    setThumbPress(Math.max(-0.8, Math.min(1.05, ratio)));
    setIndexFlex(Math.max(-0.4, Math.min(0.55, ratio * 0.5)));

    if (!ptrRef.current.snapped && dy >= SNAP_PX) {
      ptrRef.current.snapped = true;
      setDragPx(0);
      triggerStep('next');
    } else if (!ptrRef.current.snapped && dy <= -SNAP_PX && count > 0) {
      ptrRef.current.snapped = true;
      setDragPx(0);
      triggerStep('prev');
    }
  };

  const handlePointerEnd = () => {
    const { moved, snapped } = ptrRef.current;
    ptrRef.current.active = false;
    setIsDragging(false);
    setDragPx(0);
    if (!moved && !snapped) {
      triggerStep('next');
    } else if (!snapped) {
      setThumbPress(0);
      setIndexFlex(0);
    }
  };

  const pickPreset = (p: HandTasbeehPreset) => {
    setPresetId(p.id);
    setMaterial(p.defaultMaterial);
    playBeadClack(p.defaultMaterial, false);
    try {
      localStorage.setItem('maalem_hand_tasbeeh_preset_v2', p.id);
      localStorage.setItem('maalem_tasbeeh_material', p.defaultMaterial);
    } catch {
      // ignore
    }
  };

  const pickMaterial = (m: BeadMaterialSound) => {
    setMaterial(m);
    playBeadClack(m, false);
    try {
      localStorage.setItem('maalem_tasbeeh_material', m);
    } catch {
      // ignore
    }
  };

  const toggleVibration = () => {
    setLocalVibrateOn((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('maalem_tasbeeh_hand_vibrate', next ? '1' : '0');
      } catch {
        // ignore
      }
      if (next && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate([18, 12, 18]);
        } catch {
          // ignore
        }
      }
      return next;
    });
  };

  const handleAddCustomPreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNameAr.trim()) return;
    const item: HandTasbeehPreset = {
      id: `custom_hand_${Date.now().toString(36)}`,
      ar: newNameAr.trim(),
      fr: newNameAr.trim(),
      en: newNameAr.trim(),
      subtitleAr: `مسبحة مخصصة أضافها المطور — ${newNameAr.trim()}`,
      beadHighlight: newHighlightColor,
      beadMid: newMidColor,
      beadShadow: newShadowColor,
      cordColor: newShadowColor,
      metalColor: newMetalColor,
      bgStart: '#0B1320',
      bgEnd: '#1E293B',
      skinTone: newSkin,
      defaultMaterial: material,
      isCustom: true,
    };
    const next = [...customPresets, item];
    setCustomPresets(next);
    saveCustomHandPresets(next);
    setPresetId(item.id);
    setNewNameAr('');
  };

  const handleDeleteCustomPreset = (id: string) => {
    const next = customPresets.filter((p) => p.id !== id);
    setCustomPresets(next);
    saveCustomHandPresets(next);
    if (presetId === id) {
      setPresetId(DEFAULT_HAND_PRESETS[0].id);
    }
  };

  // Compute live bead shift fraction combining continuous drag + step animation
  const effectiveSlide = isDragging ? dragPx / PITCH_PX : beadSlide;

  // Articulated thumb kinematics — rotates around CMC base joint (268, 256)
  // At rest: thumb tip touches top edge of the active bead at ~(188, 166)
  // When pressing down (+1): thumb rotates & sweeps downward so pad presses the bead down to y=208!
  const thumbRotateDeg = thumbPress * 17.5;
  const thumbTipFlexDeg = thumbPress * 14.0;
  const thumbPushY = thumbPress * 11;
  const thumbPushX = -thumbPress * 6;

  // Subtle responsive flex of the index finger cradling the bead from behind/left
  const indexFlexDeg = indexFlex * -4.2;

  // Transition style: instant during drag, springy on release, linear-fast on bead reset
  const thumbTransition = isDragging
    ? 'none'
    : thumbPress !== 0
      ? 'transform 115ms cubic-bezier(0.2, 0.85, 0.35, 1)'
      : 'transform 210ms cubic-bezier(0.22, 1.35, 0.36, 1)';

  const beadIndices = [-3, -2, -1, 0, 1, 2, 3];

  return (
    <div className="w-full max-w-md mx-auto space-y-3 select-none">
      {/* Preset Selector Strip + Full 102-Model Gallery Toggle + Developer Manage Button */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar flex-1">
            {filteredGalleryPresets.slice(0, 24).map((p) => {
              const active = activePreset.id === p.id;
              const dotMid = p.id === 'theme_sync' ? theme.beadMid : p.beadMid;
              const dotHi = p.id === 'theme_sync' ? theme.beadHighlight : p.beadHighlight;
              const dotSh = p.id === 'theme_sync' ? theme.beadShadow : p.beadShadow;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => pickPreset(p)}
                  className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl border text-[11px] font-bold transition cursor-pointer active:scale-95"
                  style={{
                    borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                    color: active ? 'var(--accent-primary)' : 'var(--text-primary)',
                  }}
                >
                  <span
                    className="w-4 h-4 rounded-full shrink-0 border border-white/40 shadow-inner"
                    style={{
                      background: `radial-gradient(circle at 30% 28%, ${dotHi}, ${dotMid} 58%, ${dotSh})`,
                    }}
                  />
                  <span>{p[language]}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setGalleryOpen((v) => !v)}
            className="shrink-0 min-h-[34px] px-2.5 rounded-xl border text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
            style={{
              backgroundColor: galleryOpen ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
              color: galleryOpen ? 'var(--accent-contrast)' : 'var(--accent-primary)',
              borderColor: 'var(--accent-primary)',
            }}
          >
            <span>{galleryOpen ? 'إغلاق المعرض' : `معرض ${formatDigits(visiblePresets.length)} شكل`}</span>
          </button>

          {isDeveloper && (
            <button
              type="button"
              onClick={() => setDevPanelOpen((v) => !v)}
              className="shrink-0 min-h-[34px] px-2.5 rounded-xl border text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
              style={{
                backgroundColor: devPanelOpen ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color: devPanelOpen ? 'var(--accent-contrast)' : 'var(--accent-primary)',
                borderColor: 'var(--accent-primary)',
              }}
            >
              <Wrench className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Full 102-Model Filterable Tasbih Gallery Drawer */}
        {galleryOpen && (
          <div
            className="rounded-2xl p-3 border space-y-2.5"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
              {TASBEEH_CATEGORY_LABELS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className="shrink-0 px-2.5 py-1 rounded-xl text-[10.5px] font-bold border cursor-pointer"
                  style={{
                    backgroundColor: categoryFilter === cat.id ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                    color: categoryFilter === cat.id ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    borderColor: categoryFilter === cat.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  }}
                >
                  {cat.ar}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => setShapeFilter('all')}
                className="shrink-0 px-2.5 py-1 rounded-xl text-[10.5px] font-bold border cursor-pointer"
                style={{
                  backgroundColor: shapeFilter === 'all' ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                  color: shapeFilter === 'all' ? 'var(--accent-gold)' : 'var(--text-secondary)',
                  borderColor: shapeFilter === 'all' ? 'var(--accent-gold)' : 'var(--border-subtle)',
                }}
              >
                جميع القصّات
              </button>
              {(Object.keys(TASBEEH_SHAPE_LABELS) as TasbeehBeadShape[]).map((sh) => (
                <button
                  key={sh}
                  type="button"
                  onClick={() => setShapeFilter(sh)}
                  className="shrink-0 px-2.5 py-1 rounded-xl text-[10.5px] font-bold border cursor-pointer"
                  style={{
                    backgroundColor: shapeFilter === sh ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                    color: shapeFilter === sh ? 'var(--accent-gold)' : 'var(--text-secondary)',
                    borderColor: shapeFilter === sh ? 'var(--accent-gold)' : 'var(--border-subtle)',
                  }}
                >
                  {TASBEEH_SHAPE_LABELS[sh]}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-56 overflow-y-auto pr-1">
              {filteredGalleryPresets.map((p) => {
                const active = activePreset.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      pickPreset(p);
                      setGalleryOpen(false);
                    }}
                    className="flex items-center gap-2 p-2 rounded-xl border text-right cursor-pointer transition hover:brightness-95"
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    }}
                  >
                    <span
                      className="w-6 h-6 shrink-0 border border-white/40 shadow-sm"
                      style={{
                        borderRadius: p.beadShape === 'faceted' ? '30%' : p.beadShape === 'flat' ? '40% / 50%' : p.beadShape === 'barmili' ? '6px' : '9999px',
                        background: `radial-gradient(circle at 30% 28%, ${p.beadHighlight}, ${p.beadMid} 58%, ${p.beadShadow})`,
                      }}
                    />
                    <span className="text-[10.5px] font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                      {p.ar}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Developer Custom Control Panel for Hand-Held Tasbeeh */}
      {isDeveloper && devPanelOpen && (
        <div
          className="rounded-2xl p-3 space-y-3 border text-xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--accent-primary)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="font-extrabold" style={{ color: 'var(--accent-primary)' }}>
              لوحة المطور: إضافة وحذف وإخفاء أشكال السبحة باليد
            </span>
            <button
              type="button"
              onClick={() => setDevPanelOpen(false)}
              className="p-1 rounded-lg opacity-70 hover:opacity-100 cursor-pointer"
              aria-label="إغلاق"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleAddCustomPreset} className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={newNameAr}
              onChange={(e) => setNewNameAr(e.target.value)}
              placeholder="اسم شكل جديد (مثال: عقيق يماني)"
              className="col-span-2 min-h-[36px] px-3 rounded-xl border text-xs"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
            <label className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg border text-[11px]" style={{ borderColor: 'var(--border-subtle)' }}>
              <span>لون الخرزة</span>
              <input type="color" value={newMidColor} onChange={(e) => setNewMidColor(e.target.value)} />
            </label>
            <label className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg border text-[11px]" style={{ borderColor: 'var(--border-subtle)' }}>
              <span>اللمعة</span>
              <input type="color" value={newHighlightColor} onChange={(e) => setNewHighlightColor(e.target.value)} />
            </label>
            <label className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg border text-[11px]" style={{ borderColor: 'var(--border-subtle)' }}>
              <span>الظل</span>
              <input type="color" value={newShadowColor} onChange={(e) => setNewShadowColor(e.target.value)} />
            </label>
            <label className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg border text-[11px]" style={{ borderColor: 'var(--border-subtle)' }}>
              <span>لون البشرة</span>
              <select
                value={newSkin}
                onChange={(e) => setNewSkin(e.target.value as 'warm' | 'light' | 'olive')}
                className="bg-transparent text-[11px] font-bold"
              >
                <option value="warm">قمحية دافئة</option>
                <option value="light">فاتحة</option>
                <option value="olive">زيتونية</option>
              </select>
            </label>
            <button
              type="submit"
              className="col-span-2 min-h-[36px] rounded-xl font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              <Plus className="w-4 h-4" />
              <span>إضافة الشكل فوراً للسبحة</span>
            </button>
          </form>

          <div className="space-y-1.5 max-h-40 overflow-y-auto pt-1 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            {allPresets.map((p) => {
              const isHidden = hiddenIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                    opacity: isHidden ? 0.55 : 1,
                  }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: p.beadMid }}
                    />
                    <span className="truncate font-bold">{p.ar}</span>
                    {p.isCustom && <span className="text-[10px] opacity-70">(مضاف)</span>}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {!p.isCustom ? (
                      <button
                        type="button"
                        onClick={() => toggleBuiltinElementHidden('tasbeeh', p.id)}
                        className="px-2 py-1 rounded-lg border text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        {isHidden ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        <span>{isHidden ? 'إظهار' : 'إخفاء'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomPreset(p.id)}
                        className="px-2 py-1 rounded-lg border border-red-400/50 text-red-500 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>حذف</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => resetSectionContentControls('tasbeeh')}
            className="text-[10px] font-bold opacity-75 hover:opacity-100 inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>استعادة جميع الأشكال الافتراضية</span>
          </button>
        </div>
      )}

      {/* Main Articulated Hand-Held Misbaha Interactive Stage */}
      <div
        role="application"
        aria-label="مسبحة تفاعلية ممسوكة باليد — تتحرك الأصابع وتمر الخرزة واحدة بواحدة بين الإبهام والسبابة"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className={`relative w-full aspect-[4/5] max-h-[470px] rounded-3xl overflow-hidden touch-none cursor-grab active:cursor-grabbing border shadow-2xl ${
          targetFlash ? 'animate-tasbeeh-shake' : ''
        }`}
        style={{
          borderColor: thumbPress > 0.25 ? activePreset.metalColor : 'var(--border-subtle)',
          background: `radial-gradient(ellipse at 52% 38%, ${activePreset.bgEnd} 0%, ${activePreset.bgStart} 78%)`,
        }}
      >
        {/* Warm atmospheric studio rim light behind the fingers */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 52% 45%, ${activePreset.beadHighlight}22 0%, transparent 56%)`,
          }}
        />

        {/* Top Live Bead Counter Readout */}
        <div className="absolute top-3 inset-x-3 z-20 flex items-center justify-between pointer-events-none">
          <span className="px-3 py-1 rounded-full text-[11px] font-extrabold tabular-nums bg-black/50 text-white border border-white/15 backdrop-blur-md">
            {language === 'ar'
              ? `خرزة ${formatDigits(beadPos)} / ${formatDigits(cycleTotal)}`
              : `${formatDigits(beadPos)} / ${formatDigits(cycleTotal)}`}
          </span>
          <span
            className="px-3.5 py-1 rounded-full text-base font-black tabular-nums shadow-md backdrop-blur-md"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-contrast)',
            }}
          >
            {formatDigits(count)}
          </span>
        </div>

        {/* Anatomical Layered SVG Hand + Live Sliding Misbaha Chain Passing BETWEEN Thumb & Index */}
        <svg
          viewBox="0 0 360 440"
          className="w-full h-full block pointer-events-none select-none"
          aria-hidden="true"
        >
          <defs>
            {/* Photorealistic multi-stop skin subsurface gradients */}
            <linearGradient id="ht-palm" x1="12%" y1="4%" x2="96%" y2="96%">
              <stop offset="0%" stopColor={skin.base} />
              <stop offset="32%" stopColor={skin.mid} />
              <stop offset="72%" stopColor={skin.shadow} />
              <stop offset="100%" stopColor={skin.deep} />
            </linearGradient>
            <radialGradient id="ht-palm-subsurface" cx="46%" cy="42%" r="60%">
              <stop offset="0%" stopColor="#FFE8D6" stopOpacity="0.28" />
              <stop offset="48%" stopColor={skin.mid} stopOpacity="0.08" />
              <stop offset="100%" stopColor="#B44D36" stopOpacity="0.16" />
            </radialGradient>
            <linearGradient id="ht-finger" x1="8%" y1="0%" x2="92%" y2="100%">
              <stop offset="0%" stopColor="#FFF5EC" stopOpacity="0.24" />
              <stop offset="18%" stopColor={skin.base} />
              <stop offset="56%" stopColor={skin.mid} />
              <stop offset="88%" stopColor={skin.shadow} />
              <stop offset="100%" stopColor={skin.deep} />
            </linearGradient>
            <linearGradient id="ht-thumb" x1="18%" y1="0%" x2="88%" y2="100%">
              <stop offset="0%" stopColor={skin.base} />
              <stop offset="42%" stopColor={skin.mid} />
              <stop offset="78%" stopColor={skin.shadow} />
              <stop offset="100%" stopColor={skin.deep} />
            </linearGradient>
            <radialGradient id="ht-thumb-volume" cx="34%" cy="32%" r="66%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
              <stop offset="50%" stopColor={skin.base} stopOpacity="0.08" />
              <stop offset="100%" stopColor={skin.deep} stopOpacity="0.28" />
            </radialGradient>
            <linearGradient id="ht-nail" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF9F5" stopOpacity="0.96" />
              <stop offset="30%" stopColor="#F5D3C8" stopOpacity="0.92" />
              <stop offset="68%" stopColor={skin.nail} stopOpacity="0.92" />
              <stop offset="100%" stopColor={skin.mid} stopOpacity="0.72" />
            </linearGradient>
            {/* Subtle natural skin micro-grain filter for velvety lifelike shading */}
            <filter id="ht-skin-grain" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" seed="11" result="noise" />
              <feColorMatrix type="saturate" values="0" in="noise" result="mono" />
              <feComponentTransfer in="mono" result="softNoise">
                <feFuncA type="linear" slope="0.065" />
              </feComponentTransfer>
              <feBlend in="SourceGraphic" in2="softNoise" mode="overlay" />
            </filter>
            <radialGradient id="ht-bead" cx="33%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <stop offset="22%" stopColor={activePreset.beadHighlight} />
              <stop offset="60%" stopColor={activePreset.beadMid} />
              <stop offset="100%" stopColor={activePreset.beadShadow} />
            </radialGradient>
            <radialGradient id="ht-bead-active" cx="32%" cy="26%" r="74%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="24%" stopColor={activePreset.beadHighlight} />
              <stop offset="58%" stopColor={activePreset.beadMid} />
              <stop offset="100%" stopColor={activePreset.beadShadow} />
            </radialGradient>
            <filter id="ht-soft-shadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="7" stdDeviation="6.5" floodColor="#000000" floodOpacity="0.48" />
            </filter>
            <filter id="ht-bead-shadow" x="-40%" y="-40%" width="180%" height="180%">
              <feDropShadow dx="-2.5" dy="4.5" stdDeviation="3.4" floodColor="#000000" floodOpacity="0.56" />
            </filter>
            <filter id="ht-active-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="0" stdDeviation="6.5" floodColor={activePreset.metalColor} floodOpacity="0.68" />
            </filter>
          </defs>

          {/* Subtle ambient palm cast shadow */}
          <ellipse cx="222" cy="396" rx="98" ry="26" fill="rgba(0,0,0,0.42)" />

          {/* LAYER 1: Wrist, Palm & Curled Back Fingers (behind the Misbaha cord) */}
          <g filter="url(#ht-soft-shadow)">
            {/* Wrist / forearm entering from bottom-right */}
            <path
              d="M206 442 C202 396 206 346 218 308 L314 316 C322 356 320 404 314 442 Z"
              fill="url(#ht-palm)"
            />
            {/* Refined embroidered cuff sleeve edge for realistic elegance */}
            <path
              d="M202 414 C236 404 282 406 318 418 L316 444 L204 444 Z"
              fill="#F8FAFC"
              fillOpacity="0.92"
              stroke={activePreset.metalColor}
              strokeWidth="2"
            />
            <path
              d="M205 422 C238 412 280 414 315 426"
              fill="none"
              stroke={activePreset.metalColor}
              strokeWidth="1.2"
              strokeDasharray="4 4"
              opacity="0.7"
            />
            {/* Main cupped palm mass with subsurface warmth */}
            <path
              d="M174 282 C156 244 160 198 184 176 C214 152 268 158 292 184 C316 210 326 268 314 326 L214 326 C198 312 182 298 174 282 Z"
              fill="url(#ht-palm)"
            />
            <path
              d="M174 282 C156 244 160 198 184 176 C214 152 268 158 292 184 C316 210 326 268 314 326 L214 326 C198 312 182 298 174 282 Z"
              fill="url(#ht-palm-subsurface)"
              filter="url(#ht-skin-grain)"
            />
            {/* Soft dorsal/lateral rim highlight for realistic 3D hand volume */}
            <path
              d="M276 186 C300 212 312 262 302 314"
              fill="none"
              stroke="#FFF8F0"
              strokeWidth="6"
              strokeOpacity="0.22"
              strokeLinecap="round"
            />
            {/* Subtle warm inner wrist tendon contours */}
            <path d="M244 330 C240 356 238 384 242 408" fill="none" stroke={skin.crease} strokeWidth="2.4" strokeOpacity="0.22" strokeLinecap="round" />
            <path d="M270 330 C268 358 266 386 270 408" fill="none" stroke={skin.crease} strokeWidth="2.0" strokeOpacity="0.18" strokeLinecap="round" />
            {/* Realistic anatomical palm creases (life line, head line, heart line) */}
            <path
              d="M210 232 C236 248 258 272 264 304"
              fill="none"
              stroke={skin.crease}
              strokeWidth="2.4"
              strokeOpacity="0.48"
              strokeLinecap="round"
            />
            <path
              d="M212 232 C236 248 258 272 264 304"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1"
              strokeOpacity="0.16"
              strokeLinecap="round"
              transform="translate(1.5, -1.5)"
            />
            <path
              d="M230 206 C256 218 278 242 288 268"
              fill="none"
              stroke={skin.crease}
              strokeWidth="1.7"
              strokeOpacity="0.38"
              strokeLinecap="round"
            />
            <path
              d="M214 268 C230 278 242 292 246 310"
              fill="none"
              stroke={skin.crease}
              strokeWidth="1.2"
              strokeOpacity="0.26"
              strokeLinecap="round"
            />

            {/* Curled Pinky finger (resting in lower background) */}
            <path
              d="M176 286 C158 286 150 302 158 316 C166 328 192 332 214 322 C222 316 220 296 204 290 Z"
              fill={skin.shadow}
              stroke={skin.deep}
              strokeWidth="1"
              strokeOpacity="0.45"
            />
            {/* Ambient occlusion shadow between pinky and ring */}
            <path d="M168 292 C182 290 198 294 210 300" fill="none" stroke="#2D150C" strokeWidth="3.2" strokeOpacity="0.22" strokeLinecap="round" />
            {/* Curled Ring finger */}
            <path
              d="M164 252 C142 252 134 270 144 286 C154 300 184 304 210 292 C222 286 220 262 202 256 Z"
              fill="url(#ht-finger)"
              stroke={skin.deep}
              strokeWidth="1"
              strokeOpacity="0.38"
            />
            <ellipse cx="162" cy="264" rx="14" ry="4" fill="#FFF7EF" opacity="0.2" transform="rotate(-8 162 264)" />
            {/* Ambient occlusion shadow between ring and middle */}
            <path d="M158 256 C176 254 196 258 210 266" fill="none" stroke="#2D150C" strokeWidth="3.6" strokeOpacity="0.22" strokeLinecap="round" />
            {/* Curled Middle finger cradling the mid-beads */}
            <path
              d="M158 214 C132 212 122 232 134 250 C146 266 184 270 212 256 C226 248 224 222 202 216 Z"
              fill="url(#ht-finger)"
              stroke={skin.deep}
              strokeWidth="1"
              strokeOpacity="0.38"
            />
            <ellipse cx="158" cy="226" rx="18" ry="4.8" fill="#FFF7EF" opacity="0.22" transform="rotate(-6 158 226)" />
            {/* Knuckle joint creases on back fingers */}
            <path d="M168 232 C172 240 172 246 168 252" fill="none" stroke={skin.crease} strokeWidth="1.7" strokeOpacity="0.52" strokeLinecap="round" />
            <path d="M172 268 C176 274 176 280 172 286" fill="none" stroke={skin.crease} strokeWidth="1.7" strokeOpacity="0.52" strokeLinecap="round" />
            <path d="M192 228 C196 238 195 246 190 252" fill="none" stroke={skin.crease} strokeWidth="1.3" strokeOpacity="0.38" strokeLinecap="round" />
            <path d="M194 264 C198 272 197 280 192 286" fill="none" stroke={skin.crease} strokeWidth="1.3" strokeOpacity="0.38" strokeLinecap="round" />
          </g>

          {/* LAYER 2: Articulated Index Finger (cradling & backing the active bead from the left/rear) */}
          <g
            style={{
              transformOrigin: '240px 186px',
              transform: `rotate(${indexFlexDeg.toFixed(2)}deg)`,
              transition: thumbTransition,
            }}
            filter="url(#ht-soft-shadow)"
          >
            {/* Extended slightly arched index finger pointing across to hold the bead */}
            <path
              d="M248 164 C226 146 196 144 174 150 C150 156 138 172 142 188 C146 202 164 206 186 202 C206 198 228 194 250 198 Z"
              fill="url(#ht-finger)"
            />
            {/* Soft top cylindrical highlight along index phalanges */}
            <path d="M236 164 C214 151 190 149 168 155" fill="none" stroke="#FFF9F3" strokeWidth="4.5" strokeOpacity="0.28" strokeLinecap="round" />
            {/* Index tip cushion shadow where bead presses */}
            <ellipse cx="176" cy="178" rx="18" ry="15" fill={skin.deep} opacity="0.28" />
            {/* Realistic index fingernail with crescent lunula & specular sheen */}
            <path
              d="M147 163 C153 158.5 163 160 167 168 C165 177 156 180 148 175.5 C144 172 144 166.5 147 163 Z"
              fill="url(#ht-nail)"
              stroke={skin.deep}
              strokeWidth="0.6"
              strokeOpacity="0.32"
            />
            <path d="M158 164 C161 166 162 170 160 173" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeOpacity="0.48" strokeLinecap="round" />
            <path d="M149 166 C153 162 159 163 162 166" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity="0.82" strokeLinecap="round" />
            {/* Index middle knuckle lines */}
            <path d="M196 153 C200 162 200 172 197 180" fill="none" stroke={skin.crease} strokeWidth="1.6" strokeOpacity="0.48" strokeLinecap="round" />
            <path d="M201 154 C205 162 204 171 201 178" fill="none" stroke="#FFFFFF" strokeWidth="0.9" strokeOpacity="0.18" strokeLinecap="round" />
            <path d="M222 157 C225 168 225 178 221 187" fill="none" stroke={skin.crease} strokeWidth="1.5" strokeOpacity="0.42" strokeLinecap="round" />
          </g>

          {/* LAYER 3: Braided Silk Misbaha Cord curving over the index finger & hanging below the palm */}
          <path
            d="M114 28 C126 78 144 114 166 142 C180 160 190 192 186 232 C182 276 158 326 126 376 C106 408 92 426 84 446"
            fill="none"
            stroke="#000000"
            strokeWidth="5.4"
            strokeLinecap="round"
            opacity="0.25"
            transform="translate(1.5, 2)"
          />
          <path
            d="M114 28 C126 78 144 114 166 142 C180 160 190 192 186 232 C182 276 158 326 126 376 C106 408 92 426 84 446"
            fill="none"
            stroke={activePreset.cordColor}
            strokeWidth="4.4"
            strokeLinecap="round"
            opacity="0.95"
          />
          <path
            d="M114 28 C126 78 144 114 166 142 C180 160 190 192 186 232 C182 276 158 326 126 376 C106 408 92 426 84 446"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.1"
            strokeDasharray="3 5"
            strokeLinecap="round"
            opacity="0.32"
          />
          {/* Subtle upper return strand of the full loop */}
          <path
            d="M148 24 C158 68 172 104 186 138"
            fill="none"
            stroke={activePreset.cordColor}
            strokeWidth="2.8"
            strokeDasharray="4 3"
            strokeLinecap="round"
            opacity="0.54"
          />

          {/* Hanging metallic Imam/Tassel tip near bottom-left */}
          <g transform="translate(106, 396) rotate(28)">
            <ellipse cx="0" cy="0" rx="5.5" ry="9" fill={activePreset.metalColor} />
            <line x1="-2" y1="8" x2="-4" y2="26" stroke={activePreset.cordColor} strokeWidth="2.4" strokeLinecap="round" />
            <line x1="0" y1="8" x2="0" y2="29" stroke={activePreset.cordColor} strokeWidth="2.4" strokeLinecap="round" />
            <line x1="2" y1="8" x2="4" y2="25" stroke={activePreset.cordColor} strokeWidth="2.4" strokeLinecap="round" />
          </g>

          {/* LAYER 4: LIVE BEAD CHAIN PASSING DIRECTLY BETWEEN THE THUMB & INDEX FINGER */}
          {beadIndices.map((idx) => {
            const u = idx + effectiveSlide;
            const pt = sampleStrandPoint(u);
            const r = baseRadius * pt.scale;
            const isNearPinch = Math.abs(u) < 0.55;
            // Every 11th / 33rd bead shows a golden metallic divider bead!
            const virtualIndex = Math.max(0, count + idx);
            const isDivider = virtualIndex > 0 && virtualIndex % 11 === 0;
            const beadOpacity = Math.max(0.25, 1 - Math.abs(u) * 0.21);

            return (
              <g
                key={idx}
                transform={`translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`}
                style={{
                  transition: isDragging || !isAnimatingStep ? 'none' : 'transform 115ms cubic-bezier(0.22, 0.85, 0.35, 1)',
                  opacity: beadOpacity,
                }}
                filter={isNearPinch ? 'url(#ht-active-glow)' : 'url(#ht-bead-shadow)'}
              >
                {/* Cord hole / ring accent on divider beads */}
                {isDivider ? (
                  <>
                    <ellipse
                      cx="0"
                      cy="0"
                      rx={(r * 0.74).toFixed(1)}
                      ry={(r * 1.12).toFixed(1)}
                      fill={activePreset.metalColor}
                      stroke="#FFFFFF"
                      strokeWidth="0.9"
                      strokeOpacity="0.6"
                    />
                    <ellipse
                      cx={(-r * 0.22).toFixed(1)}
                      cy={(-r * 0.32).toFixed(1)}
                      rx={(r * 0.22).toFixed(1)}
                      ry={(r * 0.35).toFixed(1)}
                      fill="#FFFFFF"
                      opacity="0.7"
                    />
                  </>
                ) : (
                  <>
                    {/* Realistic Bead Shape Rendering (Round / Oval / Barmili / Faceted / Flat Disc) */}
                    {activePreset.beadShape === 'barmili' ? (
                      <rect
                        x={(-r * 0.85).toFixed(1)}
                        y={(-r * 1.12).toFixed(1)}
                        width={(r * 1.7).toFixed(1)}
                        height={(r * 2.24).toFixed(1)}
                        rx={(r * 0.42).toFixed(1)}
                        fill={isNearPinch ? 'url(#ht-bead-active)' : 'url(#ht-bead)'}
                        stroke={isNearPinch ? activePreset.metalColor : 'rgba(255,255,255,0.28)'}
                        strokeWidth={isNearPinch ? '1.8' : '0.85'}
                      />
                    ) : activePreset.beadShape === 'oval' ? (
                      <ellipse
                        cx="0"
                        cy="0"
                        rx={(r * 0.82).toFixed(1)}
                        ry={(r * 1.18).toFixed(1)}
                        fill={isNearPinch ? 'url(#ht-bead-active)' : 'url(#ht-bead)'}
                        stroke={isNearPinch ? activePreset.metalColor : 'rgba(255,255,255,0.25)'}
                        strokeWidth={isNearPinch ? '1.8' : '0.85'}
                      />
                    ) : activePreset.beadShape === 'flat' ? (
                      <ellipse
                        cx="0"
                        cy="0"
                        rx={(r * 1.15).toFixed(1)}
                        ry={(r * 0.68).toFixed(1)}
                        fill={isNearPinch ? 'url(#ht-bead-active)' : 'url(#ht-bead)'}
                        stroke={isNearPinch ? activePreset.metalColor : 'rgba(255,255,255,0.25)'}
                        strokeWidth={isNearPinch ? '1.8' : '0.85'}
                      />
                    ) : activePreset.beadShape === 'faceted' ? (
                      <polygon
                        points={`${0},${(-r * 1.08).toFixed(1)} ${(r * 0.92).toFixed(1)},${(-r * 0.45).toFixed(1)} ${(r * 0.92).toFixed(1)},${(r * 0.45).toFixed(1)} ${0},${(r * 1.08).toFixed(1)} ${(-r * 0.92).toFixed(1)},${(r * 0.45).toFixed(1)} ${(-r * 0.92).toFixed(1)},${(-r * 0.45).toFixed(1)}`}
                        fill={isNearPinch ? 'url(#ht-bead-active)' : 'url(#ht-bead)'}
                        stroke={isNearPinch ? activePreset.metalColor : 'rgba(255,255,255,0.34)'}
                        strokeWidth={isNearPinch ? '1.8' : '0.9'}
                      />
                    ) : (
                      <circle
                        cx="0"
                        cy="0"
                        r={r.toFixed(1)}
                        fill={isNearPinch ? 'url(#ht-bead-active)' : 'url(#ht-bead)'}
                        stroke={isNearPinch ? activePreset.metalColor : 'rgba(255,255,255,0.22)'}
                        strokeWidth={isNearPinch ? '1.8' : '0.8'}
                      />
                    )}
                    {/* Crisp window-reflection specular highlight */}
                    <ellipse
                      cx={(-r * 0.34).toFixed(1)}
                      cy={(-r * 0.36).toFixed(1)}
                      rx={(r * 0.28).toFixed(1)}
                      ry={(r * 0.17).toFixed(1)}
                      transform={`rotate(-32 ${(-r * 0.34).toFixed(1)} ${(-r * 0.36).toFixed(1)})`}
                      fill="#FFFFFF"
                      opacity="0.9"
                    />
                    {/* Subtle warm bounce light from finger below */}
                    <ellipse
                      cx={(r * 0.25).toFixed(1)}
                      cy={(r * 0.42).toFixed(1)}
                      rx={(r * 0.34).toFixed(1)}
                      ry={(r * 0.12).toFixed(1)}
                      fill={activePreset.beadHighlight}
                      opacity="0.32"
                    />
                  </>
                )}
              </g>
            );
          })}

          {/* LAYER 5: Crisp Tactile Ripple Ring at Pinch Slot */}
          {stepCountRipple > 0 && thumbPress > 0.4 && (
            <circle
              key={stepCountRipple}
              cx="186"
              cy="178"
              r="30"
              fill="none"
              stroke={activePreset.metalColor}
              strokeWidth="2.5"
              opacity="0.72"
            />
          )}

          {/* LAYER 6: ARTICULATED FOREGROUND THUMB (visibly bends & pushes the bead downward!) */}
          <g
            style={{
              transformOrigin: '266px 268px',
              transform: `translate(${thumbPushX.toFixed(1)}px, ${thumbPushY.toFixed(1)}px) rotate(${thumbRotateDeg.toFixed(2)}deg)`,
              transition: thumbTransition,
            }}
            filter="url(#ht-soft-shadow)"
          >
            {/* Thumb base (thenar muscle & proximal phalanx) with photorealistic radial volume */}
            <path
              d="M286 292 C264 300 236 286 220 264 C206 244 202 226 212 206 C224 196 248 202 266 220 C282 238 294 268 286 292 Z"
              fill="url(#ht-thumb)"
            />
            <path
              d="M286 292 C264 300 236 286 220 264 C206 244 202 226 212 206 C224 196 248 202 266 220 C282 238 294 268 286 292 Z"
              fill="url(#ht-thumb-volume)"
              filter="url(#ht-skin-grain)"
            />
            {/* Dorsal warm rim light along thumb shaft */}
            <path d="M262 224 C275 242 282 264 278 282" fill="none" stroke="#FFF9F3" strokeWidth="4.2" strokeOpacity="0.22" strokeLinecap="round" />
            {/* Articulated Distal Thumb Pad & Nail Segment (pivots further at IP joint!) */}
            <g
              style={{
                transformOrigin: '220px 212px',
                transform: `rotate(${thumbTipFlexDeg.toFixed(2)}deg)`,
                transition: thumbTransition,
              }}
            >
              <path
                d="M228 220 C208 214 192 202 184 188 C176 172 184 156 200 158 C218 160 234 176 242 198 C246 210 240 222 228 220 Z"
                fill="url(#ht-thumb)"
              />
              <path
                d="M228 220 C208 214 192 202 184 188 C176 172 184 156 200 158 C218 160 234 176 242 198 C246 210 240 222 228 220 Z"
                fill="url(#ht-thumb-volume)"
              />
              {/* Fine double skin creases at IP thumb joint */}
              <path
                d="M210 198 C218 189 230 189 237 195"
                fill="none"
                stroke={skin.crease}
                strokeWidth="1.9"
                strokeOpacity="0.54"
                strokeLinecap="round"
              />
              <path
                d="M214 203 C221 196 230 196 236 201"
                fill="none"
                stroke={skin.crease}
                strokeWidth="1.1"
                strokeOpacity="0.34"
                strokeLinecap="round"
              />
              {/* Photorealistic glossy curved thumbnail with lunula crescent & soft cuticle */}
              <path
                d="M188.5 166 C194.5 159.5 207.5 160.5 213 170 C210.5 181 199.5 185 190.5 178.5 C185.5 174 185.5 169 188.5 166 Z"
                fill="url(#ht-nail)"
                stroke={skin.deep}
                strokeWidth="0.65"
                strokeOpacity="0.36"
              />
              {/* Pale crescent lunula at nail base */}
              <path
                d="M203 166 C206.5 168 208 173 205.5 176.5"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.8"
                strokeOpacity="0.52"
                strokeLinecap="round"
              />
              {/* Crisp curved specular window reflection across nail */}
              <path
                d="M192.5 167 C196.5 163.5 204 164.5 207.5 169"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.6"
                strokeOpacity="0.88"
                strokeLinecap="round"
              />
              <circle cx="192" cy="173" r="1.2" fill="#FFFFFF" opacity="0.55" />
            </g>
          </g>
        </svg>

        {/* Bottom Progress Bar & Instruction */}
        <div className="absolute bottom-3 inset-x-3 z-20 space-y-2 pointer-events-none">
          <div className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${progressPct}%`,
                background: `linear-gradient(90deg, ${activePreset.metalColor}, ${activePreset.beadHighlight})`,
              }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-white/95">
            <span className="truncate">{activePreset.subtitleAr}</span>
            <span className="px-2.5 py-0.5 rounded-full bg-black/50 border border-white/20 shrink-0">
              {language === 'ar' ? 'انقر أو اسحب الإبهام (+1)' : 'Tap or slide (+1)'}
            </span>
          </div>
        </div>
      </div>

      {/* Tactile Single-Bead Controls */}
      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => triggerStep('prev')}
          disabled={count === 0}
          className="min-h-[42px] px-4 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border disabled:opacity-35 cursor-pointer active:scale-95 transition"
          style={{
            backgroundColor: 'var(--bg-surface-alt)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          <Undo2 className="w-4 h-4" />
          <span>إرجاع (−1)</span>
        </button>

        <button
          type="button"
          onClick={() => triggerStep('next')}
          className="min-h-[42px] px-6 rounded-full text-sm font-extrabold border cursor-pointer active:scale-95 transition shadow-sm"
          style={{
            backgroundColor: 'var(--accent-primary)',
            borderColor: 'transparent',
            color: 'var(--accent-contrast)',
          }}
        >
          سبّح (+1)
        </button>
      </div>

      {/* Acoustic Material & Vibration Bar */}
      <div
        className="rounded-2xl p-2.5 flex flex-wrap items-center justify-between gap-2 border"
        style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-1 flex-wrap">
          <span className="text-[11px] font-bold opacity-75">صوت الخرز:</span>
          {MATERIAL_SOUNDS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => pickMaterial(m.id)}
              className="px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer border"
              style={{
                backgroundColor: material === m.id ? 'var(--accent-primary)' : 'var(--bg-surface)',
                color: material === m.id ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {m.ar}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={toggleVibration}
          className="px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer border inline-flex items-center gap-1 transition"
          style={{
            backgroundColor: localVibrateOn ? 'var(--accent-primary)' : 'var(--bg-surface)',
            color: localVibrateOn ? 'var(--accent-contrast)' : 'var(--text-secondary)',
            borderColor: localVibrateOn ? 'var(--accent-primary)' : 'var(--border-subtle)',
          }}
        >
          <Vibrate className="w-3.5 h-3.5" />
          <span>{localVibrateOn ? 'الهزاز: مفعّل' : 'الهزاز: متوقف'}</span>
        </button>
      </div>
    </div>
  );
};
