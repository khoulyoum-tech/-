import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Loader2,
  Mic,
  MicOff,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Square,
  Undo2,
  Vibrate,
  Volume2,
} from 'lucide-react';
import { Language } from '../types';
import { TASBEEH_PRESETS, formatDigits } from '../data/adhkar';
import { BEAD_TASBEEH_THEMES, ELECTRONIC_TASBEEH_THEMES } from '../data/tasbeehThemes';
import { UI_TEXT } from '../i18n/translations';
import {
  RecitationSnapshot,
  getRecitationSnapshot,
  subscribeRecitation,
  toggleDhikrRecitation,
} from '../utils/dhikrRecitation';
import { VoiceRoleSelector } from './VoiceRoleSelector';
import { HandHeldTasbeeh } from './HandHeldTasbeeh';

interface TasbeehViewProps {
  language: Language;
  mode: 'electronic' | 'traditional';
  electronicThemeId: string;
  beadThemeId: string;
  count: number;
  target: number;
  selectedPresetId: string;
  customPhrase: string;
  totalLifetime: number;
  onChangeMode: (mode: 'electronic' | 'traditional') => void;
  onSelectElectronicTheme: (id: string) => void;
  onSelectBeadTheme: (id: string) => void;
  onTap: () => void;
  onDecrement?: () => void;
  onResetCurrent: () => void;
  onSelectPreset: (presetId: string, defaultTarget: number) => void;
  onChangeTarget: (target: number) => void;
  onChangeCustomPhrase: (phrase: string) => void;
  vibrationEnabled?: boolean;
  onToggleVibration?: () => void;
  isDeveloper?: boolean;
}

const TARGET_OPTIONS = [33, 99, 100, 500, 1000, 0];

type RingBeadShape =
  | 'circle_33'
  | 'oval_kahraba'
  | 'barrel_olive'
  | 'vertical_drop'
  | 'double_99'
  | 'mihrab_arch'
  | 'octagonal_royal';
type ElectronicCounterShape = 'classic_tally' | 'smart_ring' | 'brass_luxury' | 'mosque_led' | 'minimal_oled';

const RING_BEAD_SHAPES: Array<{ id: RingBeadShape; ar: string; en: string; fr: string }> = [
  { id: 'circle_33', ar: 'دائرية تقليدية 33', en: 'Classic Round 33', fr: 'Ronde Classique 33' },
  { id: 'oval_kahraba', ar: 'كهرمان بيضاوي', en: 'Oval Kahraba', fr: 'Ambre Ovale' },
  { id: 'barrel_olive', ar: 'زيتوني أسطواني', en: 'Olive Barrel', fr: 'Olive Cylindrique' },
  { id: 'vertical_drop', ar: 'مسبحة منسدلة', en: 'Draped Strand', fr: 'Chapelet Pendant' },
  { id: 'double_99', ar: 'ألفية 99 خرزة', en: 'Classic 99', fr: 'Classique 99' },
  { id: 'mihrab_arch', ar: 'قوس عربي طبيعي', en: 'Natural Arch', fr: 'Arche Naturelle' },
  { id: 'octagonal_royal', ar: 'مقطّع بلوري فاخر', en: 'Faceted Crystal', fr: 'Cristal Taillé' },
];

const VALID_RING_SHAPES: RingBeadShape[] = RING_BEAD_SHAPES.map((r) => r.id);

const ELECTRONIC_COUNTER_SHAPES: Array<{ id: ElectronicCounterShape; ar: string; en: string; fr: string }> = [
  { id: 'classic_tally', ar: 'خاتم عداد كلاسيكي', en: 'Classic Tally', fr: 'Tally Classique' },
  { id: 'smart_ring', ar: 'خاتم ذكي', en: 'Smart Ring', fr: 'Bague Intelligente' },
  { id: 'brass_luxury', ar: 'نحاسي فاخر', en: 'Brass Luxury', fr: 'Laiton Royal' },
  { id: 'mosque_led', ar: 'محراب LED', en: 'Mihrab LED', fr: 'Mihrab LED' },
  { id: 'minimal_oled', ar: 'شاشة OLED ناعمة', en: 'Minimal OLED', fr: 'OLED Minimal' },
];

const SVG_CX = 190;
const SVG_CY = 195;

function getGeoVertices(_shape: RingBeadShape, _radius = 140): Array<{ x: number; y: number }> | null {
  return null;
}

function sampleClosedPolygon(verts: Array<{ x: number; y: number }>, t01: number): { x: number; y: number; tangentDeg: number } {
  const n = verts.length;
  const wrapped = ((t01 % 1) + 1) % 1;
  const segLengths: number[] = [];
  let totalLen = 0;
  for (let i = 0; i < n; i += 1) {
    const a = verts[i];
    const b = verts[(i + 1) % n];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    segLengths.push(len);
    totalLen += len;
  }
  let targetDist = wrapped * totalLen;
  for (let i = 0; i < n; i += 1) {
    const len = segLengths[i];
    if (targetDist <= len || i === n - 1) {
      const a = verts[i];
      const b = verts[(i + 1) % n];
      const localT = len > 0 ? targetDist / len : 0;
      return {
        x: a.x + (b.x - a.x) * localT,
        y: a.y + (b.y - a.y) * localT,
        tangentDeg: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
      };
    }
    targetDist -= len;
  }
  return { x: verts[0].x, y: verts[0].y, tangentDeg: 0 };
}

function isOpenCurveShape(_shape: RingBeadShape): boolean {
  return false;
}

function isParametricShape(shape: RingBeadShape): boolean {
  return shape === 'mihrab_arch' || shape === 'vertical_drop';
}

function evalParametricRaw(shape: RingBeadShape, t01: number): { x: number; y: number } {
  const u = ((t01 % 1) + 1) % 1;
  const theta = -Math.PI / 2 + u * Math.PI * 2;
  const cx = SVG_CX;
  const cy = SVG_CY;

  if (shape === 'mihrab_arch') {
    const x = cx + 132 * Math.sin(u * Math.PI * 2) * (1 - 0.14 * Math.cos(u * Math.PI * 2));
    const y =
      u <= 0.5
        ? cy - 156 + u * 2 * 308 - 18 * Math.sin(u * Math.PI * 2)
        : cy + 152 - (u - 0.5) * 2 * 308;
    return { x, y };
  }

  if (shape === 'vertical_drop') {
    // Authentic draped teardrop hand-held Misbaha strand
    const t = u * Math.PI * 2;
    const rx = 122 * Math.sin(t) * (0.7 + 0.36 * (1 - Math.cos(t)) * 0.5);
    return {
      x: cx + rx,
      y: cy + 8 - 158 * Math.cos(t),
    };
  }

  return { x: cx + 142 * Math.cos(theta), y: cy + 142 * Math.sin(theta) };
}

function sampleParametricCurve(shape: RingBeadShape, t01: number): { x: number; y: number; tangentDeg: number } {
  const p = evalParametricRaw(shape, t01);
  const eps = 0.004;
  const p2 = evalParametricRaw(shape, isOpenCurveShape(shape) ? Math.min(1, t01 + eps) : t01 + eps);
  const p1 = evalParametricRaw(shape, isOpenCurveShape(shape) ? Math.max(0, t01 - eps) : t01 - eps);
  return {
    x: p.x,
    y: p.y,
    tangentDeg: (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI,
  };
}

function buildParametricCordPath(shape: RingBeadShape): string {
  const steps = 110;
  const pts: string[] = [];
  const open = isOpenCurveShape(shape);
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const p = evalParametricRaw(shape, open ? u : u % 1);
    pts.push(`${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
  }
  return open ? pts.join(' ') : `${pts.join(' ')} Z`;
}

function getCircularBeadPoint(angleDeg: number, radius = 142): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: SVG_CX + radius * Math.cos(rad),
    y: SVG_CY + radius * Math.sin(rad),
  };
}

export const TasbeehView: React.FC<TasbeehViewProps> = ({
  language,
  mode,
  electronicThemeId,
  beadThemeId,
  count,
  target,
  selectedPresetId,
  customPhrase,
  totalLifetime,
  onChangeMode,
  onSelectElectronicTheme,
  onSelectBeadTheme,
  onTap,
  onDecrement,
  onResetCurrent,
  onSelectPreset,
  onChangeTarget,
  onChangeCustomPhrase,
  vibrationEnabled = true,
  onToggleVibration,
  isDeveloper = false,
}) => {
  const [showCustomInput, setShowCustomInput] = useState(selectedPresetId === 'custom');
  const [targetShakeKey, setTargetShakeKey] = useState(0);
  const [targetFlash, setTargetFlash] = useState(false);
  const [virtueExpanded, setVirtueExpanded] = useState(true);
  const [colorPaletteOpen, setColorPaletteOpen] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceHeardText, setVoiceHeardText] = useState('');
  const [recitationState, setRecitationState] = useState<RecitationSnapshot>(getRecitationSnapshot);
  const [localVibFallback, setLocalVibFallback] = useState(vibrationEnabled);
  const isVibActive = onToggleVibration ? vibrationEnabled : localVibFallback;
  const handleToggleVib = () => {
    if (onToggleVibration) {
      onToggleVibration();
    } else {
      setLocalVibFallback((v) => !v);
    }
  };
  const [ringShape, setRingShape] = useState<RingBeadShape>(() => {
    try {
      const saved = localStorage.getItem('maalem_tasbeeh_ring_shape') as RingBeadShape | null;
      if (saved && VALID_RING_SHAPES.includes(saved)) {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'circle_33';
  });
  const [traditionalStyle, setTraditionalStyle] = useState<'hand' | 'ring'>(() => {
    try {
      return localStorage.getItem('maalem_tasbeeh_trad_style') === 'ring' ? 'ring' : 'hand';
    } catch {
      return 'hand';
    }
  });
  const [electronicShape, setElectronicShape] = useState<ElectronicCounterShape>(() => {
    try {
      const saved = localStorage.getItem('maalem_tasbeeh_elec_shape');
      if (saved === 'classic_tally' || saved === 'smart_ring' || saved === 'brass_luxury' || saved === 'mosque_led' || saved === 'minimal_oled') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'classic_tally';
  });
  const [beadSizeScale, setBeadSizeScale] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('maalem_tasbeeh_bead_scale'));
      if (Number.isFinite(saved) && saved >= 0.75 && saved <= 1.4) return saved;
    } catch {
      // ignore
    }
    return 1.08;
  });
  const [manualAngleOffset, setManualAngleOffset] = useState(0);
  const [activeClickedSlot, setActiveClickedSlot] = useState<number | null>(null);
  const prevCountRef = useRef(count);
  const speechRef = useRef<{ stop: () => void } | null>(null);
  const dragStateRef = useRef<{ active: boolean; lastAngle: number; lastX: number; accumDeg: number; moved: boolean }>({
    active: false,
    lastAngle: 0,
    lastX: 0,
    accumDeg: 0,
    moved: false,
  });
  const t = UI_TEXT[language];

  useEffect(() => {
    try {
      localStorage.setItem('maalem_tasbeeh_ring_shape', ringShape);
      localStorage.setItem('maalem_tasbeeh_elec_shape', electronicShape);
      localStorage.setItem('maalem_tasbeeh_bead_scale', String(beadSizeScale));
      localStorage.setItem('maalem_tasbeeh_trad_style', traditionalStyle);
    } catch {
      // ignore
    }
  }, [ringShape, electronicShape, beadSizeScale, traditionalStyle]);

  const handleTap = () => {
    if (isVibActive && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      const next = count + 1;
      const reachedTarget = target > 0 && next % target === 0;
      try {
        navigator.vibrate(reachedTarget ? [35, 30, 55] : 16);
      } catch {
        // ignore vibration errors
      }
    }
    onTap();
  };

  const handleDecrement = () => {
    if (count <= 0) return;
    if (isVibActive && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(10);
      } catch {
        // ignore vibration errors
      }
    }
    setManualAngleOffset((prev) => prev - 10);
    onDecrement?.();
  };

  useEffect(() => subscribeRecitation(setRecitationState), []);

  useEffect(() => {
    return () => {
      try {
        speechRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  // Toggle Speech Recognition Dhikr voice counting (where supported by browser)
  const handleToggleVoiceCount = () => {
    if (voiceListening) {
      try {
        speechRef.current?.stop();
      } catch {
        // ignore
      }
      setVoiceListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
    };

    const RecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!RecognitionCtor) {
      // Fall back to tapping and playing gentle vocal guidance
      handleTap();
      setVoiceHeardText(language === 'ar' ? 'تم الاحتساب صوتياً' : 'Counted');
      window.setTimeout(() => setVoiceHeardText(''), 1400);
      return;
    }

    try {
      const rec = new RecognitionCtor();
      rec.lang = language === 'ar' ? 'ar-SA' : language === 'fr' ? 'fr-FR' : 'en-US';
      rec.continuous = true;
      rec.interimResults = false;
      rec.onresult = (ev) => {
        const idx = ev.resultIndex;
        const item = ev.results[idx];
        const transcript = item?.[0]?.transcript?.trim() || '';
        if (transcript) {
          setVoiceHeardText(transcript);
          handleTap();
        }
      };
      rec.onerror = () => {
        setVoiceListening(false);
      };
      rec.onend = () => {
        setVoiceListening(false);
      };
      rec.start();
      speechRef.current = rec;
      setVoiceListening(true);
    } catch {
      setVoiceListening(false);
      handleTap();
    }
  };

  // Trigger a gentle visual shake & halo pulse whenever count increments to a multiple of target
  useEffect(() => {
    const prev = prevCountRef.current;
    prevCountRef.current = count;
    if (count > prev && target > 0 && count % target === 0) {
      setTargetShakeKey((k) => k + 1);
      setTargetFlash(true);
      const timer = window.setTimeout(() => setTargetFlash(false), 850);
      return () => window.clearTimeout(timer);
    }
  }, [count, target]);

  const activePreset = TASBEEH_PRESETS.find((p) => p.id === selectedPresetId);
  const displayPhrase =
    selectedPresetId === 'custom' && customPhrase.trim()
      ? customPhrase.trim()
      : activePreset?.text ?? TASBEEH_PRESETS[0].text;
  const displayVirtue =
    selectedPresetId === 'custom'
      ? t.tasbeeh.customVirtue
      : activePreset?.virtue[language] ?? '';

  const eTheme =
    ELECTRONIC_TASBEEH_THEMES.find((x) => x.id === electronicThemeId) ??
    ELECTRONIC_TASBEEH_THEMES[0];
  const bTheme =
    BEAD_TASBEEH_THEMES.find((x) => x.id === beadThemeId) ??
    BEAD_TASBEEH_THEMES[0];

  const completedCycles = target > 0 ? Math.floor(count / target) : 0;
  const cycleCount =
    target > 0
      ? count > 0 && count % target === 0
        ? target
        : count % target
      : count;
  const circularProgress =
    target > 0
      ? count === 0
        ? 0
        : cycleCount / target
      : count === 0
        ? 0
        : (count % 33 === 0 ? 33 : count % 33) / 33;
  // Geometry: evenly spaced beads (+1 Imamah cradle gap)
  const beadCycleTotal = ringShape === 'double_99' ? 99 : 33;
  const beadPosition = count % beadCycleTotal;
  const isGlassTheme = !bTheme.id.includes('wood') && !bTheme.id.includes('agate');

  const totalSlots = ringShape === 'double_99' ? 100 : 35;
  const stepDeg = 360 / totalSlots;
  const ringRotationDeg = count * stepDeg + manualAngleOffset;
  const geoVertices = getGeoVertices(ringShape, 140);
  const isParametric = isParametricShape(ringShape);
  const isOpenStrand = isOpenCurveShape(ringShape);
  const parametricCordD = isParametric ? buildParametricCordPath(ringShape) : '';

  const getPointerAngleDeg = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Main Interactive Tasbeeh Panel */}
      <div
        className="lg:col-span-7 rounded-3xl p-5 sm:p-7 flex flex-col justify-between text-center"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {/* Top Bar with Bead Swatch | Traditional/Electronic Toggle | Vibration Toggle + Settings */}
        <div className="w-full flex items-center justify-between gap-2 pb-3 flex-wrap sm:flex-nowrap">
          <button
            type="button"
            onClick={() => setColorPaletteOpen((v) => !v)}
            title={t.tasbeeh.beadThemeLabel}
            aria-label={t.tasbeeh.beadThemeLabel}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 shadow-md"
            style={{
              background: `radial-gradient(circle at 32% 28%, ${bTheme.beadHighlight}, ${bTheme.beadMid} 42%, ${bTheme.beadFill} 76%, ${bTheme.beadShadow})`,
              border: '2.5px solid var(--bg-surface-alt)',
              boxShadow: `0 4px 12px ${bTheme.beadShadow}55, inset 0 -2px 5px rgba(0,0,0,0.35)`,
            }}
          >
            <span className="w-2.5 h-1.5 rounded-full bg-white/70 -translate-x-1.5 -translate-y-2 rotate-[-30deg]" />
          </button>

          {/* Segmented Pill Switcher */}
          <div
            className="grid grid-cols-2 p-1 rounded-full shadow-inner"
            style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
          >
            <button
              type="button"
              onClick={() => onChangeMode('traditional')}
              className="min-h-[36px] px-3.5 sm:px-5 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center justify-center gap-1.5"
              style={{
                background:
                  mode === 'traditional'
                    ? 'linear-gradient(135deg, #D49B1A 0%, #EAB308 100%)'
                    : 'transparent',
                color: mode === 'traditional' ? '#FFFFFF' : 'var(--text-secondary)',
                boxShadow: mode === 'traditional' ? '0 3px 10px rgba(212,155,26,0.35)' : 'none',
              }}
            >
              <span>{language === 'ar' ? 'السبحة' : language === 'fr' ? 'Chapelet' : t.tasbeeh.traditionalMode}</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('electronic')}
              className="min-h-[36px] px-3.5 sm:px-5 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all"
              style={{
                background:
                  mode === 'electronic'
                    ? 'linear-gradient(135deg, var(--accent-primary) 0%, #0284C7 100%)'
                    : 'transparent',
                color: mode === 'electronic' ? '#FFFFFF' : 'var(--text-secondary)',
                boxShadow: mode === 'electronic' ? '0 3px 10px rgba(2,132,199,0.28)' : 'none',
              }}
            >
              <span>{language === 'ar' ? 'العداد' : language === 'fr' ? 'Compteur' : t.tasbeeh.electronicMode}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Direct Vibration Enable/Disable Button */}
            <button
              type="button"
              onClick={handleToggleVib}
              aria-pressed={isVibActive}
              title={
                language === 'ar'
                  ? 'تمكين أو إيقاف الهزاز عند التسبيح'
                  : language === 'fr'
                    ? 'Activer ou désactiver le vibreur'
                    : 'Toggle Vibration'
              }
              className="h-10 px-2.5 rounded-xl flex items-center gap-1 text-[11px] font-bold transition-colors whitespace-nowrap"
              style={{
                backgroundColor: isVibActive ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                color: isVibActive ? 'var(--accent-primary)' : 'var(--text-muted)',
                border: `1px solid ${isVibActive ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
              }}
            >
              {isVibActive ? <Vibrate className="w-4 h-4" /> : <Smartphone className="w-4 h-4 opacity-60" />}
              <span className="hidden sm:inline">
                {language === 'ar'
                  ? isVibActive
                    ? 'الهزاز: مفعّل'
                    : 'الهزاز: متوقف'
                  : language === 'fr'
                    ? isVibActive
                      ? 'Vibreur ON'
                      : 'Vibreur OFF'
                    : isVibActive
                      ? 'Haptic ON'
                      : 'Haptic OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setColorPaletteOpen((v) => !v)}
              aria-label={language === 'ar' ? 'خيارات وألوان الخرز' : language === 'fr' ? 'Couleurs & formes' : 'Bead colors & options'}
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: colorPaletteOpen ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                color: 'var(--accent-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Collapsible Glassy Bead Colors & Geometric Shapes Drawer */}
        {colorPaletteOpen && mode === 'traditional' && (
          <div
            className="mb-3 rounded-2xl p-3.5 text-start space-y-2.5 animate-page-pop"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="flex items-center justify-between text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
              <span>{language === 'ar' ? 'ألوان الخرز الزجاجية والملكية' : t.tasbeeh.beadThemeLabel}</span>
              <span style={{ color: 'var(--accent-gold)' }}>{bTheme.name[language]}</span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {BEAD_TASBEEH_THEMES.map((bt) => {
                const active = bt.id === bTheme.id;
                return (
                  <button
                    key={bt.id}
                    type="button"
                    onClick={() => {
                      onSelectBeadTheme(bt.id);
                      setColorPaletteOpen(false);
                    }}
                    className="min-h-[40px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-2 transition"
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      color: active ? 'var(--accent-primary)' : 'var(--text-primary)',
                      border: `1.5px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <span
                      className="w-4 h-4 rounded-full shrink-0 shadow-xs"
                      style={{
                        background: `radial-gradient(circle at 32% 28%, ${bt.beadHighlight}, ${bt.beadMid} 45%, ${bt.beadFill} 80%, ${bt.beadShadow})`,
                      }}
                    />
                    <span className="truncate">{bt.name[language]}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <span className="w-full text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                {language === 'ar'
                  ? 'الأشكال الهندسية للمسبحة (اسحب أو انقر على أي حبة):'
                  : language === 'fr'
                  ? 'Formes géométriques du chapelet (glisser ou cliquer) :'
                  : 'Geometric Tasbeeh Shapes:'}
              </span>
              {RING_BEAD_SHAPES.map((rs) => {
                const active = ringShape === rs.id;
                return (
                  <button
                    key={rs.id}
                    type="button"
                    onClick={() => setRingShape(rs.id)}
                    className="px-2.5 py-1 rounded-xl text-[11px] font-bold transition"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                      color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                      border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    {rs[language]}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Active Dhikr Phrase + Collapsible Virtue */}
        <div className="my-2 max-w-xl mx-auto w-full space-y-2.5">
          <p
            dir="rtl"
            className="font-arabic-serif text-xl sm:text-2xl font-bold leading-[1.75]"
            style={{ color: 'var(--text-primary)' }}
          >
            {displayPhrase}
          </p>

          {language !== 'ar' && selectedPresetId !== 'custom' && activePreset && (
            <p className="text-xs sm:text-sm italic" style={{ color: 'var(--text-secondary)' }}>
              {activePreset.translation[language]}
            </p>
          )}

          {/* Dashed Divider + Virtue Toggle */}
          <div className="flex items-center gap-3 pt-1">
            <div className="flex-1 border-t-2 border-dashed" style={{ borderColor: 'var(--accent-primary)', opacity: 0.45 }} />
            <button
              type="button"
              onClick={() => setVirtueExpanded((v) => !v)}
              className="px-3.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 transition-colors"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
              }}
            >
              <span>{language === 'ar' ? 'فضل الذكر' : language === 'fr' ? 'Mérite' : 'Virtue'}</span>
              {virtueExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            <div className="flex-1 border-t-2 border-dashed" style={{ borderColor: 'var(--accent-primary)', opacity: 0.45 }} />
          </div>

          {virtueExpanded && (
            <div className="px-2 space-y-1.5">
              <p
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                className="font-arabic-serif text-sm sm:text-base font-medium leading-relaxed"
                style={{ color: 'var(--accent-primary)' }}
              >
                {displayVirtue}
              </p>
              <div className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                {t.tasbeeh.totalLifetime}:{' '}
                <span className="tabular-nums font-bold">{formatDigits(totalLifetime)}</span>
                {target > 0 && (
                  <>
                    {' · '}
                    {t.tasbeeh.targetLabel}:{' '}
                    <span className="tabular-nums font-bold">
                      {formatDigits(cycleCount)} / {formatDigits(target)}
                    </span>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* MODE 1: INTERACTIVE HAND-HELD SINGLE-BEAD MISBAHA OR CIRCULAR RING */}
        {mode === 'traditional' ? (
          <div className="w-full flex flex-col justify-between gap-3 pt-1">
            {/* Switch between Hand-Held Single-Bead Grip & Classic Circular Ring */}
            <div
              className="mx-auto inline-flex items-center p-1 rounded-2xl border gap-1"
              style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
            >
              <button
                type="button"
                onClick={() => setTraditionalStyle('hand')}
                className="px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer"
                style={{
                  backgroundColor: traditionalStyle === 'hand' ? 'var(--accent-primary)' : 'transparent',
                  color: traditionalStyle === 'hand' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                }}
              >
                {language === 'ar' ? 'مسبحة باليد (واحدة بواحدة)' : language === 'fr' ? 'Chapelet en main' : 'Hand-Held (1-by-1)'}
              </button>
              <button
                type="button"
                onClick={() => setTraditionalStyle('ring')}
                className="px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer"
                style={{
                  backgroundColor: traditionalStyle === 'ring' ? 'var(--accent-primary)' : 'transparent',
                  color: traditionalStyle === 'ring' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                }}
              >
                {language === 'ar' ? 'الأشكال الدائرية' : language === 'fr' ? 'Formes rondes' : 'Ring Shapes'}
              </button>
            </div>

            {traditionalStyle === 'hand' ? (
              <HandHeldTasbeeh
                language={language}
                count={count}
                target={target}
                theme={{ ...bTheme, isGlass: isGlassTheme }}
                beadSizeScale={beadSizeScale}
                vibrationEnabled={isVibActive}
                targetFlash={targetFlash}
                isDeveloper={isDeveloper}
                onStepForward={handleTap}
                onStepBack={handleDecrement}
              />
            ) : (
            <>
            <div
              role="application"
              aria-label={t.tasbeeh.tapToSlide}
              onPointerDown={(e) => {
                dragStateRef.current = {
                  active: true,
                  lastAngle: getPointerAngleDeg(e),
                  lastX: e.clientX,
                  accumDeg: 0,
                  moved: false,
                };
              }}
              onPointerMove={(e) => {
                if (!dragStateRef.current.active) return;
                let delta = 0;
                if (isOpenStrand) {
                  delta = (e.clientX - dragStateRef.current.lastX) * 0.45;
                  dragStateRef.current.lastX = e.clientX;
                } else {
                  const ang = getPointerAngleDeg(e);
                  delta = ang - dragStateRef.current.lastAngle;
                  if (delta > 180) delta -= 360;
                  if (delta < -180) delta += 360;
                  dragStateRef.current.lastAngle = ang;
                }
                if (Math.abs(delta) > 0.6) dragStateRef.current.moved = true;
                dragStateRef.current.accumDeg += delta;
                setManualAngleOffset((prev) => prev + delta * 0.45);
                if (dragStateRef.current.accumDeg >= 13) {
                  dragStateRef.current.accumDeg -= 13;
                  handleTap();
                } else if (dragStateRef.current.accumDeg <= -13) {
                  dragStateRef.current.accumDeg += 13;
                  handleDecrement();
                }
              }}
              onPointerUp={() => {
                dragStateRef.current.active = false;
              }}
              onPointerLeave={() => {
                dragStateRef.current.active = false;
              }}
              className={`relative w-full max-w-[380px] mx-auto overflow-visible rounded-3xl py-1 cursor-grab active:cursor-grabbing select-none touch-none ${
                targetFlash ? 'animate-tasbeeh-shake' : ''
              }`}
            >
              <svg viewBox="0 0 380 410" className="w-full h-auto block select-none overflow-visible">
                <defs>
                  <radialGradient id={`glass-bead-${bTheme.id}`} cx="34%" cy="28%" r="68%">
                    <stop offset="0%" stopColor={bTheme.beadHighlight} stopOpacity={isGlassTheme ? 0.96 : 1} />
                    <stop offset="28%" stopColor={bTheme.beadMid} stopOpacity={isGlassTheme ? 0.9 : 1} />
                    <stop offset="72%" stopColor={bTheme.beadFill} stopOpacity={isGlassTheme ? 0.94 : 1} />
                    <stop offset="100%" stopColor={bTheme.beadShadow} stopOpacity="0.99" />
                  </radialGradient>

                  <radialGradient id={`caustic-${bTheme.id}`} cx="68%" cy="76%" r="48%">
                    <stop offset="0%" stopColor={bTheme.beadHighlight} stopOpacity={isGlassTheme ? 0.72 : 0.25} />
                    <stop offset="100%" stopColor={bTheme.beadMid} stopOpacity="0" />
                  </radialGradient>

                  <linearGradient id={`metal-${bTheme.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFF7D6" />
                    <stop offset="45%" stopColor={bTheme.metalColor} />
                    <stop offset="100%" stopColor={bTheme.beadShadow} />
                  </linearGradient>

                  <filter id="strand-bead-shadow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow dx="0" dy="3.5" stdDeviation="2.6" floodColor="#000000" floodOpacity="0.34" />
                  </filter>
                </defs>

                {/* Top active bead cradle marker for circular shapes */}
                {!isParametric && (
                  <circle
                    cx={SVG_CX}
                    cy={SVG_CY - 142}
                    r="15"
                    fill={bTheme.beadHighlight}
                    fillOpacity="0.16"
                    stroke={bTheme.metalColor}
                    strokeWidth="1.8"
                    strokeDasharray="3 2.5"
                  />
                )}

                {/* Cord + Spaced Interactive Clickable & Bidirectional Draggable Beads */}
                <g
                  filter="url(#strand-bead-shadow)"
                  style={
                    geoVertices || isParametric
                      ? undefined
                      : {
                          transform: `rotate(${ringRotationDeg}deg)`,
                          transformOrigin: `${SVG_CX}px ${SVG_CY}px`,
                          transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                        }
                  }
                >
                  {geoVertices ? (
                    <polygon
                      points={geoVertices.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(' ')}
                      fill="none"
                      stroke={bTheme.cordColor}
                      strokeWidth="3.5"
                      strokeLinejoin="round"
                    />
                  ) : isParametric ? (
                    <>
                      <path
                        d={parametricCordD}
                        fill="none"
                        stroke={bTheme.cordColor}
                        strokeWidth="3.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={parametricCordD}
                        fill="none"
                        stroke="rgba(255,255,255,0.22)"
                        strokeWidth="1"
                        strokeLinecap="round"
                      />
                    </>
                  ) : (
                    <>
                      <circle cx={SVG_CX} cy={SVG_CY} r="142" fill="none" stroke={bTheme.cordColor} strokeWidth="3.6" />
                      <circle cx={SVG_CX} cy={SVG_CY} r="142" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.9" />
                    </>
                  )}

                  {Array.from({ length: beadCycleTotal }, (_, idx) => {
                    const slotIdx = idx + 1;
                    const progressOffset = (count + manualAngleOffset / 12) / beadCycleTotal;
                    let pt: { x: number; y: number };
                    let tangentDeg = 0;

                    if (geoVertices) {
                      const sample = sampleClosedPolygon(geoVertices, slotIdx / totalSlots + progressOffset);
                      pt = { x: sample.x, y: sample.y };
                      tangentDeg = sample.tangentDeg;
                    } else if (isParametric) {
                      const sampleT = isOpenStrand
                        ? ((slotIdx / (totalSlots + 1) + progressOffset * 0.35) % 1 + 1) % 1
                        : slotIdx / totalSlots + progressOffset;
                      const sample = sampleParametricCurve(ringShape, sampleT);
                      pt = { x: sample.x, y: sample.y };
                      tangentDeg = sample.tangentDeg;
                    } else {
                      const angleDeg = -90 + slotIdx * stepDeg;
                      const radius = ringShape === 'double_99' ? (idx % 2 === 0 ? 136 : 149) : 142;
                      pt = getCircularBeadPoint(angleDeg, radius);
                      tangentDeg = angleDeg + 90;
                    }

                    const isFasilah =
                      ringShape === 'double_99'
                        ? slotIdx === 33 || slotIdx === 66
                        : slotIdx === 11 || slotIdx === 22;
                    const isFocused = activeClickedSlot === slotIdx;
                    // Realistic bead sizing controlled directly by user slider
                    const r =
                      (ringShape === 'double_99'
                        ? isFasilah
                          ? 6.6
                          : 4.5
                        : isFasilah
                          ? 9.8
                          : 8.2) *
                      beadSizeScale *
                      (isFocused ? 1.18 : 1);

                    return (
                      <g
                        key={`circle-bead-${slotIdx}`}
                        transform={`translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)})`}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          if (dragStateRef.current.moved) return;
                          setActiveClickedSlot(slotIdx);
                          setManualAngleOffset((prev) => prev + 11);
                          handleTap();
                        }}
                        className="cursor-pointer"
                      >
                        <circle cx={0} cy={0} r={r + 8} fill="transparent" />
                        {/* Grounded soft ambient shadow for tactile realism */}
                        <ellipse
                          cx={1.2}
                          cy={2.4}
                          rx={r * (ringShape === 'oval_kahraba' ? 1.24 : ringShape === 'barrel_olive' ? 1.16 : 0.98)}
                          ry={r * (ringShape === 'oval_kahraba' ? 0.72 : 0.92)}
                          fill="rgba(0,0,0,0.28)"
                          transform={ringShape === 'oval_kahraba' || ringShape === 'barrel_olive' ? `rotate(${tangentDeg.toFixed(1)})` : undefined}
                        />
                        {(isFasilah || isFocused) && (
                          <circle
                            cx={0}
                            cy={0}
                            r={r + 2.5}
                            fill={`url(#metal-${bTheme.id})`}
                            opacity={isFocused ? 1 : 0.92}
                          />
                        )}
                        {ringShape === 'oval_kahraba' ? (
                          <g transform={`rotate(${tangentDeg.toFixed(1)})`}>
                            <ellipse
                              cx={0}
                              cy={0}
                              rx={r * 1.26}
                              ry={r * 0.76}
                              fill={`url(#glass-bead-${bTheme.id})`}
                              stroke="rgba(0,0,0,0.34)"
                              strokeWidth="0.7"
                            />
                            <ellipse
                              cx={0}
                              cy={0}
                              rx={r * 1.12}
                              ry={r * 0.6}
                              fill={`url(#caustic-${bTheme.id})`}
                              opacity="0.7"
                            />
                            <ellipse
                              cx={-r * 0.34}
                              cy={-r * 0.28}
                              rx={r * 0.5}
                              ry={r * 0.16}
                              fill="rgba(255,255,255,0.82)"
                            />
                            <circle cx={-r * 0.5} cy={-r * 0.26} r={Math.max(1, r * 0.1)} fill="#FFFFFF" />
                          </g>
                        ) : ringShape === 'barrel_olive' ? (
                          <g transform={`rotate(${tangentDeg.toFixed(1)})`}>
                            <rect
                              x={-r * 1.14}
                              y={-r * 0.7}
                              width={r * 2.28}
                              height={r * 1.4}
                              rx={r * 0.45}
                              fill={`url(#glass-bead-${bTheme.id})`}
                              stroke="rgba(0,0,0,0.36)"
                              strokeWidth="0.75"
                            />
                            <line
                              x1={-r * 0.65}
                              y1={-r * 0.36}
                              x2={r * 0.65}
                              y2={-r * 0.36}
                              stroke="rgba(255,255,255,0.72)"
                              strokeWidth={Math.max(1.2, r * 0.18)}
                              strokeLinecap="round"
                            />
                            <line
                              x1={-r * 0.5}
                              y1={r * 0.4}
                              x2={r * 0.5}
                              y2={r * 0.4}
                              stroke="rgba(255,255,255,0.22)"
                              strokeWidth="0.9"
                              strokeLinecap="round"
                            />
                          </g>
                        ) : ringShape === 'octagonal_royal' ? (
                          <g transform={`rotate(${tangentDeg.toFixed(1)})`}>
                            <polygon
                              points={`0,${-r} ${(r * 0.72).toFixed(1)},${(-r * 0.72).toFixed(1)} ${r},0 ${(r * 0.72).toFixed(1)},${(r * 0.72).toFixed(1)} 0,${r} ${(-r * 0.72).toFixed(1)},${(r * 0.72).toFixed(1)} ${-r},0 ${(-r * 0.72).toFixed(1)},${(-r * 0.72).toFixed(1)}`}
                              fill={`url(#glass-bead-${bTheme.id})`}
                              stroke={bTheme.metalColor}
                              strokeWidth="0.95"
                            />
                            <polygon
                              points={`0,${-r * 0.55} ${(r * 0.4).toFixed(1)},${(-r * 0.4).toFixed(1)} ${r * 0.55},0 0,${r * 0.55}`}
                              fill="rgba(255,255,255,0.24)"
                            />
                            <circle cx={-r * 0.28} cy={-r * 0.28} r={Math.max(1.2, r * 0.22)} fill="rgba(255,255,255,0.78)" />
                          </g>
                        ) : (
                          <>
                            <circle
                              cx={0}
                              cy={0}
                              r={r}
                              fill={`url(#glass-bead-${bTheme.id})`}
                              stroke={isGlassTheme ? 'rgba(255,255,255,0.58)' : 'rgba(0,0,0,0.38)'}
                              strokeWidth="0.85"
                            />
                            <circle cx={0} cy={0} r={Math.max(2, r - 1)} fill={`url(#caustic-${bTheme.id})`} />
                            {/* Photorealistic Dual-Layer Specular Highlight + Subsurface Rim */}
                            <ellipse
                              cx={-r * 0.3}
                              cy={-r * 0.32}
                              rx={r * 0.38}
                              ry={r * 0.21}
                              transform={`rotate(-30 ${-r * 0.3} ${-r * 0.32})`}
                              fill="rgba(255,255,255,0.88)"
                            />
                            <circle cx={-r * 0.42} cy={-r * 0.42} r={Math.max(1.2, r * 0.14)} fill="#FFFFFF" />
                            <path
                              d={`M ${(-r * 0.5).toFixed(1)} ${(r * 0.55).toFixed(1)} A ${(r * 0.78).toFixed(1)} ${(r * 0.78).toFixed(1)} 0 0 0 ${(r * 0.55).toFixed(1)} ${(-r * 0.4).toFixed(1)}`}
                              fill="none"
                              stroke="rgba(255,255,255,0.38)"
                              strokeWidth="0.9"
                              strokeLinecap="round"
                            />
                          </>
                        )}
                      </g>
                    );
                  })}

                  {/* Photorealistic Sculpted Ottoman Imame / Shahid & Braided Silk Tassel (Sharraba) */}
                  {(() => {
                    const imamPt = geoVertices
                      ? sampleClosedPolygon(geoVertices, (count + manualAngleOffset / 12) / beadCycleTotal)
                      : isParametric
                        ? sampleParametricCurve(
                            ringShape,
                            isOpenStrand ? 0 : (count + manualAngleOffset / 12) / beadCycleTotal
                          )
                        : { x: SVG_CX, y: SVG_CY - 142 };
                    return (
                      <g
                        transform={`translate(${imamPt.x.toFixed(1)}, ${imamPt.y.toFixed(1)})`}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          handleTap();
                        }}
                        className="cursor-pointer"
                      >
                        <ellipse cx="0" cy="4" rx="10" ry="4" fill="rgba(0,0,0,0.3)" />
                        <path
                          d="M -8 7 C -9 -2 -6 -10 -4 -17 C -2 -23 2 -23 4 -17 C 6 -10 9 -2 8 7 Z"
                          fill={`url(#glass-bead-${bTheme.id})`}
                          stroke={bTheme.metalColor}
                          strokeWidth="1.1"
                        />
                        <rect x="-5.5" y="-12" width="11" height="2.6" rx="1.2" fill={`url(#metal-${bTheme.id})`} />
                        <rect x="-7" y="4" width="14" height="3" rx="1.4" fill={`url(#metal-${bTheme.id})`} />
                        <circle cx="0" cy="-22" r="5" fill={`url(#glass-bead-${bTheme.id})`} stroke={bTheme.metalColor} strokeWidth="1" />
                        <circle cx="-1.5" cy="-23.5" r="1.4" fill="rgba(255,255,255,0.85)" />
                        {/* Layered braided silk tassel */}
                        <path
                          d="M -2.5 -26 L -7 -41 M -1 -26 L -3 -43 M 0 -26 L 0 -44 M 1 -26 L 3 -43 M 2.5 -26 L 7 -41"
                          stroke={bTheme.cordColor}
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                        <path
                          d="M -4 -31 L -5.5 -40 M 4 -31 L 5.5 -40"
                          stroke={bTheme.metalColor}
                          strokeWidth="0.9"
                          strokeLinecap="round"
                          opacity="0.8"
                        />
                      </g>
                    );
                  })()}
                </g>

                {/* Center Tap & Bidirectional Indicator Readout */}
                <g
                  onClick={(ev) => {
                    ev.stopPropagation();
                    handleTap();
                  }}
                  className="cursor-pointer"
                >
                  <circle
                    cx={SVG_CX}
                    cy={SVG_CY}
                    r="66"
                    fill="var(--bg-surface-alt)"
                    fillOpacity="0.92"
                    stroke="var(--border-subtle)"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={SVG_CX}
                    cy={SVG_CY}
                    r="59"
                    fill="none"
                    stroke={bTheme.metalColor}
                    strokeOpacity="0.45"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                  <text
                    x={SVG_CX}
                    y={SVG_CY - 22}
                    textAnchor="middle"
                    fill="var(--text-muted)"
                    fontSize="10.5"
                    fontWeight="700"
                  >
                    {language === 'ar'
                      ? `الخرزة ${formatDigits(beadPosition)} / ${formatDigits(beadCycleTotal)}`
                      : language === 'fr'
                      ? `Perle ${beadPosition} / ${beadCycleTotal}`
                      : `Bead ${beadPosition} / ${beadCycleTotal}`}
                  </text>
                  <text
                    x={SVG_CX}
                    y={SVG_CY + 14}
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize="36"
                    fontWeight="800"
                  >
                    {formatDigits(count)}
                  </text>
                  <text
                    x={SVG_CX}
                    y={SVG_CY + 36}
                    textAnchor="middle"
                    fill="var(--accent-primary)"
                    fontSize="9.5"
                    fontWeight="700"
                  >
                    {language === 'ar'
                      ? 'اسحب للتقديم أو الإرجاع'
                      : language === 'fr'
                      ? 'Glissez avant / arrière'
                      : 'Slide forward or back'}
                  </text>
                </g>
              </svg>

              {/* Quick Pull-Back (−1) & Advance (+1) Stone Controls */}
              <div className="flex items-center justify-center gap-2 mt-1">
                <button
                  type="button"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    handleDecrement();
                  }}
                  disabled={count === 0}
                  className="min-h-[34px] px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 disabled:opacity-35 transition active:scale-95"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'إرجاع خرزة (−1)' : language === 'fr' ? 'Reculer (−1)' : 'Back (−1)'}</span>
                </button>
                <span className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                  <ArrowLeft className="w-3 h-3 inline mx-0.5" />
                  {formatDigits(beadPosition)} / {formatDigits(beadCycleTotal)}
                  <ArrowRight className="w-3 h-3 inline mx-0.5" />
                </span>
                <button
                  type="button"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    setManualAngleOffset((prev) => prev + 11);
                    handleTap();
                  }}
                  className="min-h-[34px] px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 transition active:scale-95"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-primary)',
                    border: '1px solid var(--accent-primary)',
                  }}
                >
                  <span>{language === 'ar' ? 'تسبيح (+1)' : language === 'fr' ? 'Avancer (+1)' : 'Next (+1)'}</span>
                </button>
              </div>
            </div>

            {/* Authentic Misbaha Shapes & Live Bead Size Control */}
            <div
              className="rounded-2xl p-3 space-y-2.5 max-w-md mx-auto w-full"
              style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
            >
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {RING_BEAD_SHAPES.map((rs) => {
                  const active = ringShape === rs.id;
                  return (
                    <button
                      key={`quick-ring-${rs.id}`}
                      type="button"
                      onClick={() => setRingShape(rs.id)}
                      className="min-h-[34px] px-3 py-1 rounded-xl text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                        border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      {rs[language]}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-3 px-1 text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                <span className="shrink-0">
                  {language === 'ar' ? 'حجم الخرزات:' : language === 'fr' ? 'Taille des perles :' : 'Bead Size:'}
                </span>
                <input
                  type="range"
                  min={0.75}
                  max={1.4}
                  step={0.05}
                  value={beadSizeScale}
                  onChange={(e) => setBeadSizeScale(Number(e.target.value))}
                  aria-label={language === 'ar' ? 'التحكم في حجم خرزات المسبحة' : 'Bead size'}
                  className="flex-1 accent-[var(--accent-primary)]"
                />
                <span dir="ltr" className="tabular-nums font-extrabold shrink-0" style={{ color: 'var(--accent-primary)' }}>
                  {Math.round(beadSizeScale * 100)}%
                </span>
              </div>
            </div>
            </>
            )}

            {/* Quick Glassy Color Swatches Strip */}
            <div className="flex items-center justify-center gap-2 flex-wrap py-1">
              {BEAD_TASBEEH_THEMES.slice(0, 9).map((bt) => {
                const active = bt.id === bTheme.id;
                return (
                  <button
                    key={bt.id}
                    type="button"
                    onClick={() => onSelectBeadTheme(bt.id)}
                    title={bt.name[language]}
                    aria-label={bt.name[language]}
                    className="w-7 h-7 rounded-full transition-transform hover:scale-110"
                    style={{
                      background: `radial-gradient(circle at 32% 28%, ${bt.beadHighlight}, ${bt.beadMid} 45%, ${bt.beadFill} 80%, ${bt.beadShadow})`,
                      border: active ? '2.5px solid var(--accent-gold)' : '1.5px solid rgba(255,255,255,0.6)',
                      boxShadow: active ? '0 0 0 2px var(--accent-soft)' : '0 2px 5px rgba(0,0,0,0.2)',
                    }}
                  />
                );
              })}
            </div>

            {/* Bottom Controls Bar: Counter + Reset + Undo + Center Mic Voice + Audio Recitation */}
            <div className="flex items-center justify-between gap-3 pt-2 px-2">
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={handleTap}
                  className="text-4xl sm:text-5xl font-bold tabular-nums leading-none hover:opacity-85 transition"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {formatDigits(count)}
                </button>
                <div className="mt-1.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onResetCurrent}
                    disabled={count === 0}
                    className="text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <span>{language === 'ar' ? 'إعادة' : t.actions.reset}</span>
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleVib}
                    className="text-[11px] font-bold inline-flex items-center gap-1 px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: isVibActive ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      color: isVibActive ? 'var(--accent-primary)' : 'var(--text-muted)',
                    }}
                  >
                    <Vibrate className="w-3 h-3" />
                    <span>{language === 'ar' ? (isVibActive ? 'هزاز' : 'صامت') : isVibActive ? 'Vib' : 'Off'}</span>
                  </button>
                </div>
              </div>

              {/* Center Circular Blue Microphone Button (Voice Dhikr Counter) */}
              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  onClick={handleToggleVoiceCount}
                  aria-label={language === 'ar' ? 'التسبيح بالصوت' : 'Voice Dhikr Count'}
                  className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg transition-transform active:scale-95 ${
                    voiceListening ? 'ring-4 ring-sky-400/50 animate-pulse' : ''
                  }`}
                  style={{
                    background: voiceListening
                      ? 'linear-gradient(135deg, #DC2626 0%, #EA580C 100%)'
                      : 'linear-gradient(135deg, #0D5C8E 0%, #0284C7 100%)',
                  }}
                >
                  {voiceListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                </button>
                {voiceHeardText && (
                  <span className="text-[10px] font-bold text-[var(--accent-primary)]">{voiceHeardText}</span>
                )}
              </div>

              {/* Audio Recitation Button */}
              {(() => {
                const tasbeehAudioId = `tasbeeh-${selectedPresetId}-${recitationState.voiceRole}`;
                const isThisAudio = recitationState.activeDhikrId === tasbeehAudioId;
                const audioStatus = isThisAudio ? recitationState.status : 'idle';
                return (
                  <div className="flex flex-col items-end gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        void toggleDhikrRecitation(
                          tasbeehAudioId,
                          displayPhrase,
                          t.adhkar.recitationError
                        )
                      }
                      className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                      style={{
                        backgroundColor:
                          audioStatus === 'playing' ? 'var(--accent-primary)' : 'var(--accent-soft)',
                        color:
                          audioStatus === 'playing' ? 'var(--accent-contrast)' : 'var(--accent-primary)',
                      }}
                    >
                      {audioStatus === 'loading' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : audioStatus === 'playing' ? (
                        <Square className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {audioStatus === 'playing'
                          ? t.adhkar.stopRecitation
                          : language === 'ar'
                            ? 'استماع'
                            : 'Listen'}
                      </span>
                    </button>
                    {target > 0 && completedCycles > 0 && (
                      <span className="text-[11px] font-bold tabular-nums" style={{ color: 'var(--accent-gold)' }}>
                        {t.tasbeeh.cyclesCompleted}: {formatDigits(completedCycles)}
                      </span>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        ) : (
          /* MODE 2: INTERACTIVE MULTI-SHAPE ELECTRONIC TASBEEH COUNTER */
          <div className="w-full flex flex-col items-center gap-5 pt-2">
            {/* Electronic Counter Physical Shape Selector */}
            <div className="flex items-center justify-center gap-1.5 flex-wrap">
              {ELECTRONIC_COUNTER_SHAPES.map((es) => {
                const active = electronicShape === es.id;
                return (
                  <button
                    key={es.id}
                    type="button"
                    onClick={() => setElectronicShape(es.id)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-bold transition"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                      color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                      border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    {es[language]}
                  </button>
                );
              })}
            </div>

            {(() => {
              const containerShapeCls =
                electronicShape === 'classic_tally'
                  ? 'w-64 h-80 rounded-[3.2rem]'
                  : electronicShape === 'brass_luxury'
                    ? 'w-72 h-72 sm:w-80 sm:h-80 rounded-[2.6rem] ring-4 ring-amber-400/50'
                    : electronicShape === 'mosque_led'
                      ? 'w-68 h-80 rounded-t-[8rem] rounded-b-3xl'
                      : electronicShape === 'minimal_oled'
                        ? 'w-72 h-72 rounded-3xl'
                        : 'w-72 h-72 sm:w-80 sm:h-80 rounded-full';

              return (
                <div
                  className={`relative flex items-center justify-center ${
                    targetFlash ? 'animate-tasbeeh-shake' : ''
                  }`}
                >
                  {targetFlash && (
                    <span
                      key={targetShakeKey}
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 ${electronicShape === 'minimal_oled' ? 'rounded-3xl' : 'rounded-full'} animate-tasbeeh-ring`}
                      style={{
                        border: `3px solid ${eTheme.buttonBg}`,
                        boxShadow: `0 0 28px ${eTheme.buttonRing}`,
                      }}
                    />
                  )}

                  {/* Top finger ring loop for Classic Handheld Tally */}
                  {electronicShape === 'classic_tally' && (
                    <div
                      aria-hidden="true"
                      className="absolute -top-6 w-16 h-8 rounded-t-full border-4 border-b-0 pointer-events-none"
                      style={{ borderColor: eTheme.bodyBorder, backgroundColor: 'transparent' }}
                    />
                  )}

                  <button
                    type="button"
                    onClick={handleTap}
                    aria-label={t.actions.countBtn}
                    className={`relative ${containerShapeCls} flex items-center justify-center transition-all duration-150 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-4 select-none cursor-pointer group`}
                    style={{
                      backgroundColor: eTheme.bodyBg,
                      backgroundImage: 'linear-gradient(145deg, rgba(255,255,255,0.16) 0%, transparent 46%, rgba(0,0,0,0.28) 100%)',
                      border: `2.5px solid ${targetFlash ? eTheme.buttonBg : electronicShape === 'brass_luxury' ? '#D97706' : eTheme.bodyBorder}`,
                      boxShadow: targetFlash
                        ? `inset 0 2px 3px rgba(255,255,255,0.34), inset 0 -4px 8px rgba(0,0,0,0.4), 0 0 38px ${eTheme.buttonRing}, 0 22px 48px rgba(0, 0, 0, 0.34)`
                        : 'inset 0 2px 3px rgba(255,255,255,0.28), inset 0 -4px 8px rgba(0,0,0,0.38), 0 22px 48px rgba(0, 0, 0, 0.32)',
                    }}
                  >
                    {electronicShape === 'smart_ring' && (
                      <svg
                        viewBox="0 0 280 280"
                        className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
                        aria-hidden="true"
                      >
                        {Array.from({ length: 36 }, (_, i) => {
                          const angle = (i / 36) * Math.PI * 2;
                          const isMajor = i % 3 === 0;
                          const rOuter = 131;
                          const rInner = isMajor ? 124 : 127;
                          return (
                            <line
                              key={i}
                              x1={140 + rInner * Math.cos(angle)}
                              y1={140 + rInner * Math.sin(angle)}
                              x2={140 + rOuter * Math.cos(angle)}
                              y2={140 + rOuter * Math.sin(angle)}
                              stroke={eTheme.bodyBorder}
                              strokeWidth={isMajor ? 1.8 : 1}
                              strokeOpacity={isMajor ? 0.85 : 0.45}
                              strokeLinecap="round"
                            />
                          );
                        })}

                        <circle
                          cx="140"
                          cy="140"
                          r="114"
                          fill="none"
                          stroke={eTheme.buttonRing}
                          strokeOpacity="0.45"
                          strokeWidth="9"
                        />

                        <circle
                          cx="140"
                          cy="140"
                          r="114"
                          fill="none"
                          stroke={eTheme.buttonBg}
                          strokeWidth="9"
                          strokeLinecap="round"
                          strokeDasharray={2 * Math.PI * 114}
                          strokeDashoffset={2 * Math.PI * 114 * (1 - circularProgress)}
                          style={{
                            transition: 'stroke-dashoffset 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                          }}
                        />
                      </svg>
                    )}

                    {/* 3D Recessed LCD Display & Tactile Beveled Tap Button Layout */}
                    <div
                      className={`relative z-10 overflow-hidden ${
                        electronicShape === 'classic_tally'
                          ? 'w-52 h-64 rounded-[2.2rem]'
                          : electronicShape === 'mosque_led'
                            ? 'w-52 h-64 rounded-t-[6rem] rounded-b-2xl'
                            : electronicShape === 'minimal_oled'
                              ? 'w-60 h-60 rounded-2xl'
                              : 'w-52 h-52 sm:w-56 sm:h-56 rounded-full'
                      } px-5 py-5 flex flex-col items-center justify-between transition-transform duration-100 group-active:scale-[0.98]`}
                      style={{
                        backgroundColor: eTheme.screenBg,
                        backgroundImage: 'linear-gradient(155deg, rgba(255,255,255,0.12) 0%, transparent 45%, rgba(0,0,0,0.08) 100%)',
                        border: `1.5px solid ${eTheme.buttonRing}`,
                        boxShadow: 'inset 0 6px 18px rgba(0, 0, 0, 0.22), inset 0 -2px 6px rgba(255,255,255,0.08)',
                      }}
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-6 -left-6 w-32 h-20 rounded-full opacity-20"
                        style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.9), transparent)' }}
                      />
                      <div
                        className="flex flex-col items-center gap-0.5 text-[11px] font-semibold tabular-nums"
                        style={{ color: eTheme.screenSubtext }}
                      >
                        <span>
                          {target > 0
                            ? `${t.tasbeeh.targetLabel}: ${formatDigits(cycleCount)} / ${formatDigits(target)}`
                            : t.tasbeeh.openTarget}
                        </span>
                        {target > 0 && completedCycles > 0 && (
                          <span style={{ color: eTheme.buttonBg }}>
                            {t.tasbeeh.cyclesCompleted}: {formatDigits(completedCycles)}
                          </span>
                        )}
                      </div>

                      <div
                        className="text-5xl sm:text-[54px] font-bold tabular-nums tracking-tight leading-none font-mono"
                        style={{ color: eTheme.screenText }}
                      >
                        {formatDigits(count)}
                      </div>

                      <span
                        className={`${
                          electronicShape === 'classic_tally'
                            ? 'w-16 h-16 rounded-full justify-center'
                            : 'px-5 py-1.5 rounded-full'
                        } text-xs font-bold tracking-wide flex items-center gap-1.5 shadow-xs transition-transform duration-150`}
                        style={{
                          backgroundColor: eTheme.buttonBg,
                          color: '#FFFFFF',
                          boxShadow: `0 0 0 4px ${eTheme.buttonRing}`,
                        }}
                      >
                        {targetFlash ? (
                          <Check className="w-5 h-5" />
                        ) : electronicShape === 'classic_tally' ? (
                          <span className="text-[11px] font-bold">{language === 'ar' ? 'سبّح' : 'Tap'}</span>
                        ) : (
                          <span>{t.actions.countBtn}</span>
                        )}
                      </span>
                    </div>
                  </button>
                </div>
              );
            })()}

            <div className="flex items-center justify-center flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDecrement}
                disabled={count === 0}
                className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 disabled:opacity-40"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>−1</span>
              </button>
              <button
                type="button"
                onClick={onResetCurrent}
                disabled={count === 0}
                className="min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 disabled:opacity-40"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.actions.reset}</span>
              </button>
              <VoiceRoleSelector language={language} compact />
            </div>

            <div className="w-full max-w-md">
              <div className="text-xs mb-2 font-medium" style={{ color: 'var(--text-muted)' }}>
                {t.tasbeeh.electronicThemeLabel}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {ELECTRONIC_TASBEEH_THEMES.map((et) => {
                  const active = et.id === eTheme.id;
                  return (
                    <button
                      key={et.id}
                      type="button"
                      onClick={() => onSelectElectronicTheme(et.id)}
                      className="min-h-[42px] px-2.5 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-all"
                      style={{
                        backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                        color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                        border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: et.bodyBg,
                          border: `2px solid ${et.buttonBg}`,
                        }}
                      />
                      <span className="truncate">{et.name[language]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Target Progress & Switcher */}
        <div className="mt-5 w-full max-w-md mx-auto space-y-2.5">
          {target > 0 && (() => {
            const completedRounds = Math.floor(count / target);
            const currentInRound = count % target;
            const displayInRound = currentInRound === 0 && count > 0 ? target : currentInRound;
            const pct = Math.min(100, Math.round((displayInRound / target) * 100));
            return (
              <div
                className="rounded-xl p-2.5 space-y-1.5 border"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {language === 'ar'
                      ? `تقدّم الدورة: ${formatDigits(displayInRound)} / ${formatDigits(target)}`
                      : language === 'fr'
                        ? `Tour: ${formatDigits(displayInRound)} / ${formatDigits(target)}`
                        : `Round: ${formatDigits(displayInRound)} / ${formatDigits(target)}`}
                  </span>
                  <span
                    className="tabular-nums font-extrabold"
                    style={{ color: completedRounds > 0 ? 'var(--accent-gold)' : 'var(--accent-primary)' }}
                  >
                    {language === 'ar'
                      ? `${formatDigits(completedRounds)} دورات مكتملة`
                      : `${formatDigits(completedRounds)}× · ${formatDigits(pct)}%`}
                  </span>
                </div>
                <div
                  className="h-2 w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: displayInRound === target ? 'var(--accent-gold)' : 'var(--accent-primary)',
                    }}
                  />
                </div>
              </div>
            );
          })()}

          <div>
            <div className="text-xs mb-1.5 font-medium" style={{ color: 'var(--text-muted)' }}>
              {t.tasbeeh.targetLabel}
            </div>
            <div
              className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 p-1.5 rounded-xl"
              style={{ backgroundColor: 'var(--bg-surface-alt)' }}
            >
              {TARGET_OPTIONS.map((val) => {
                const active = target === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => onChangeTarget(val)}
                    className="min-h-[36px] px-2 py-1 rounded-lg text-xs font-semibold tabular-nums whitespace-nowrap transition-all duration-150 cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
                      color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    }}
                  >
                    {val === 0 ? t.tasbeeh.openTarget : formatDigits(val)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Presets & Custom Dhikr Selector */}
      <div
        className="lg:col-span-5 rounded-3xl p-6 sm:p-7 flex flex-col justify-between"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div>
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              {t.tasbeeh.presetsTitle}
            </h3>
            <button
              type="button"
              onClick={() => {
                setShowCustomInput((prev) => !prev);
                if (!showCustomInput) {
                  onSelectPreset('custom', target || 33);
                }
              }}
              className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              style={{
                backgroundColor:
                  selectedPresetId === 'custom' ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                color:
                  selectedPresetId === 'custom' ? 'var(--accent-contrast)' : 'var(--text-secondary)',
              }}
            >
              <Plus className="w-4 h-4" />
              <span>{t.tasbeeh.customBtn}</span>
            </button>
          </div>

          {showCustomInput && (
            <div className="mb-4">
              <label
                htmlFor="custom-tasbeeh-input"
                className="block text-xs font-medium mb-1.5"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.tasbeeh.customInputLabel}
              </label>
              <input
                id="custom-tasbeeh-input"
                type="text"
                value={customPhrase}
                onChange={(e) => {
                  onSelectPreset('custom', target);
                  onChangeCustomPhrase(e.target.value);
                }}
                placeholder={t.tasbeeh.customInputPlaceholder}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm outline-none transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
            </div>
          )}

          <div className="space-y-2.5">
            {TASBEEH_PRESETS.map((preset) => {
              const active = selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setShowCustomInput(false);
                    onSelectPreset(preset.id, preset.defaultTarget);
                  }}
                  className="w-full text-start p-4 rounded-2xl transition-all duration-150 flex items-center justify-between gap-3"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                    border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  }}
                >
                  <div className="min-w-0">
                    <div
                      dir="rtl"
                      className="font-arabic-serif text-lg leading-relaxed truncate text-right"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {preset.text}
                    </div>
                    <div className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                      {language !== 'ar' ? `${preset.translation[language]} · ` : ''}
                      {preset.virtue[language]}
                    </div>
                  </div>
                  <span
                    className="text-xs font-semibold tabular-nums shrink-0"
                    style={{ color: active ? 'var(--accent-primary)' : 'var(--text-muted)' }}
                  >
                    {formatDigits(preset.defaultTarget)}×
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <p
          className="mt-6 pt-4 text-xs leading-relaxed"
          style={{
            color: 'var(--text-muted)',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          {t.tasbeeh.autoSaveNote}
        </p>
      </div>
    </section>
  );
};
