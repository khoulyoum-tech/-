import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Compass,
  Crosshair,
  Globe2,
  Home,
  Lock,
  Maximize2,
  Menu,
  Minimize2,
  Navigation,
  RefreshCw,
  Search,
  Sparkles,
  Telescope,
  Unlock,
  X,
  ZoomIn,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';
import { getCelestialScience, SkyScientificDetails } from '../data/skyCatalogData';

export interface GyroSkyBody {
  id: string;
  kind: 'star' | 'planet' | 'sun' | 'moon' | 'cluster' | 'nebula' | 'galaxy';
  nameAr: string;
  nameFr: string;
  arabicLoreAr: string;
  arabicLoreFr: string;
  altDeg: number;
  azDeg: number;
  mag: number;
  color: string;
  constellationId?: string;
}

type StabilityMode = 'ultra' | 'balanced' | 'fast';

interface GyroSkyFinderPanelProps {
  language: Language;
  lat: number;
  lng: number;
  cityLabel: string;
  bodies: GyroSkyBody[];
  constellationPairs: Array<{ id: string; nameAr: string; pairs: [string, string][] }>;
  nightVisionRed?: boolean;
  onBack: () => void;
}

function normalizeDeg360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function shortestAngleDiff(target: number, center: number): number {
  let d = ((target - center + 540) % 360) - 180;
  if (d < -180) d += 360;
  return d;
}

function azToCardinalAr(az: number): string {
  const dirs = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'];
  return dirs[Math.round(normalizeDeg360(az) / 45) % 8];
}

function computeLocalObserverNote(science: SkyScientificDetails, altDeg: number, lat: number, cityLabel: string): string {
  const earthRadiusKm = 6371;
  const horizOffsetKm = Math.round(earthRadiusKm * Math.cos((Math.max(0, altDeg) * Math.PI) / 180));
  if (science.distanceFromEarthAu && science.distanceFromEarthAu < 0.01) {
    // Moon live distance approximation considering altitude above observer
    const moonCenterKm = 384400;
    const obsKm = Math.round(moonCenterKm - earthRadiusKm * Math.sin((altDeg * Math.PI) / 180));
    return `${formatDigits(obsKm.toLocaleString('en-US'))} كم من ${cityLabel} (فرق ارتفاع ${formatDigits(Math.round(altDeg))}°)`;
  }
  if (science.distanceFromEarthAu && science.distanceFromEarthAu <= 1.05) {
    const sunKm = Math.round(149597870 - earthRadiusKm * Math.sin((altDeg * Math.PI) / 180));
    return `${formatDigits(sunKm.toLocaleString('en-US'))} كم تقريباً من موقعك (${cityLabel} · خط عرض ${formatDigits(lat.toFixed(2))}°)`;
  }
  return `يبعد عنا نحو ${science.distanceFromEarthAr} · فرق موقعك السطحي ${formatDigits(horizOffsetKm)} كم لا يغيّر زاويته`;
}

/** Close-up animated telescopic modal for any selected star, planet, moon, sun, nebula or galaxy */
const CelestialCloseUpModal: React.FC<{
  body: GyroSkyBody;
  lat: number;
  cityLabel: string;
  onClose: () => void;
}> = ({ body, lat, cityLabel, onClose }) => {
  const [zoomScale, setZoomScale] = useState(1.25);
  const science = useMemo(
    () => getCelestialScience(body.id, body.kind, body.arabicLoreAr),
    [body.id, body.kind, body.arabicLoreAr]
  );

  const visualStyle = useMemo(() => {
    switch (body.id) {
      case 'sun':
        return {
          gradient: 'radial-gradient(circle at 35% 32%, #fffbeb 0%, #fde047 34%, #f97316 74%, #9a3412 100%)',
          shadow: '0 0 80px rgba(251, 146, 60, 0.85), inset -18px -20px 36px rgba(124, 45, 18, 0.65)',
          hasRing: false,
        };
      case 'moon':
        return {
          gradient: 'radial-gradient(circle at 32% 30%, #f8fafc 0%, #cbd5e1 44%, #64748b 78%, #1e293b 100%)',
          shadow: '0 0 55px rgba(226, 232, 240, 0.45), inset -22px -18px 42px rgba(15, 23, 42, 0.82)',
          hasRing: false,
        };
      case 'saturn':
        return {
          gradient: 'radial-gradient(circle at 32% 28%, #fef9c3 0%, #eab308 50%, #713f12 96%)',
          shadow: '0 0 55px rgba(250, 204, 21, 0.55), inset -16px -14px 32px rgba(66, 32, 6, 0.72)',
          hasRing: true,
        };
      case 'jupiter':
        return {
          gradient: 'linear-gradient(172deg, #fef3c7 0%, #fdba74 18%, #9a3412 34%, #fde68a 48%, #c2410c 64%, #fed7aa 78%, #431407 100%)',
          shadow: '0 0 58px rgba(251, 191, 36, 0.45), inset -22px -12px 34px rgba(15, 10, 8, 0.76)',
          hasRing: false,
        };
      case 'mars':
        return {
          gradient: 'radial-gradient(circle at 30% 28%, #fdba74 0%, #ea580c 52%, #7c2d12 94%)',
          shadow: '0 0 50px rgba(234, 88, 12, 0.52), inset -18px -14px 36px rgba(67, 20, 7, 0.75)',
          hasRing: false,
        };
      case 'venus':
        return {
          gradient: 'radial-gradient(circle at 30% 28%, #fefce8 0%, #facc15 48%, #a16207 95%)',
          shadow: '0 0 55px rgba(250, 204, 21, 0.55), inset -16px -12px 34px rgba(113, 63, 18, 0.65)',
          hasRing: false,
        };
      case 'uranus':
        return {
          gradient: 'radial-gradient(circle at 32% 28%, #ecfeff 0%, #67e8f9 48%, #0e7490 95%)',
          shadow: '0 0 52px rgba(103, 232, 249, 0.55), inset -16px -14px 34px rgba(8, 51, 68, 0.7)',
          hasRing: false,
        };
      case 'neptune':
        return {
          gradient: 'radial-gradient(circle at 32% 28%, #dbeafe 0%, #3b82f6 52%, #1e3a8a 96%)',
          shadow: '0 0 52px rgba(59, 130, 246, 0.6), inset -18px -14px 34px rgba(15, 23, 42, 0.78)',
          hasRing: false,
        };
      default:
        return {
          gradient: `radial-gradient(circle at 46% 46%, #ffffff 0%, ${body.color} 38%, ${body.color}88 68%, transparent 100%)`,
          shadow: `0 0 70px ${body.color}, 0 0 130px ${body.color}66`,
          hasRing: body.kind === 'galaxy',
        };
    }
  }, [body.id, body.color, body.kind]);

  const kindLabel =
    body.kind === 'sun'
      ? 'نجم مركزي'
      : body.kind === 'moon'
        ? 'تابع قمري'
        : body.kind === 'planet'
          ? 'كوكب'
          : body.kind === 'galaxy'
            ? 'مجرة حلزونية'
            : body.kind === 'nebula'
              ? 'سديم نجمي'
              : body.kind === 'cluster'
                ? 'عنقود نجمي'
                : 'نجم';

  return (
    <div
      className="fixed inset-0 z-[99998] bg-slate-950/92 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
      dir="rtl"
    >
      <div
        className="relative w-full max-w-lg rounded-3xl border border-sky-400/35 bg-[#060f24] text-white shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-slate-950/70">
          <div className="flex items-center gap-2 min-w-0">
            <Telescope className="w-5 h-5 text-amber-300 shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold truncate text-amber-200">{body.nameAr}</h3>
              <p className="text-[11px] text-sky-300">
                {kindLabel} · القدر الظاهري {formatDigits(body.mag.toFixed(2))} · {science.constellationAr}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Close-Up Telescopic Viewport */}
        <div className="relative h-56 sm:h-64 flex items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_center,_#0f2147_0%,_#030816_75%)]">
          {/* Background micro-stars */}
          <div className="absolute inset-0 pointer-events-none opacity-65">
            {Array.from({ length: 42 }, (_, i) => (
              <span
                key={i}
                className="absolute rounded-full bg-white animate-pulse"
                style={{
                  left: `${(i * 37 + 11) % 100}%`,
                  top: `${(i * 53 + 7) % 100}%`,
                  width: i % 5 === 0 ? 2.2 : 1.3,
                  height: i % 5 === 0 ? 2.2 : 1.3,
                  animationDelay: `${(i % 7) * 0.35}s`,
                }}
              />
            ))}
          </div>

          {/* Close-Up Celestial Sphere / Star Diffraction Spikes */}
          <div
            className="relative flex items-center justify-center transition-transform duration-300 ease-out"
            style={{ transform: `scale(${zoomScale})` }}
          >
            {/* Star/Nebula diffraction rays */}
            {(body.kind === 'star' || body.kind === 'cluster' || body.kind === 'nebula') && (
              <>
                <div
                  className="absolute w-48 h-0.5 rounded-full opacity-75 blur-[0.5px]"
                  style={{ background: `linear-gradient(90deg, transparent, ${body.color}, transparent)` }}
                />
                <div
                  className="absolute w-0.5 h-48 rounded-full opacity-75 blur-[0.5px]"
                  style={{ background: `linear-gradient(180deg, transparent, ${body.color}, transparent)` }}
                />
              </>
            )}

            {/* Saturn / Galaxy Ring */}
            {visualStyle.hasRing && (
              <div
                className="absolute w-56 h-16 rounded-[50%] pointer-events-none"
                style={{
                  border:
                    body.kind === 'galaxy'
                      ? `6px solid ${body.color}88`
                      : '10px solid rgba(253, 224, 71, 0.55)',
                  transform: body.kind === 'galaxy' ? 'rotate(-24deg)' : 'rotate(-16deg)',
                  boxShadow:
                    body.kind === 'galaxy'
                      ? `0 0 28px ${body.color}55`
                      : '0 0 22px rgba(253, 224, 71, 0.35)',
                }}
              />
            )}

            {/* Main Animated Body */}
            <div
              className={`rounded-full relative ${body.kind === 'sun' ? 'animate-pulse' : ''}`}
              style={{
                width: body.kind === 'star' ? 68 : 112,
                height: body.kind === 'star' ? 68 : 112,
                background: visualStyle.gradient,
                boxShadow: visualStyle.shadow,
              }}
            >
              {body.id === 'moon' && (
                <>
                  <span className="absolute top-6 left-7 w-5 h-5 rounded-full bg-slate-500/35" />
                  <span className="absolute bottom-7 right-6 w-7 h-7 rounded-full bg-slate-600/30" />
                  <span className="absolute top-12 right-9 w-3.5 h-3.5 rounded-full bg-slate-500/30" />
                </>
              )}
              {body.id === 'jupiter' && (
                <span className="absolute bottom-7 left-7 w-7 h-4 rounded-full bg-red-700/70 blur-[1px]" />
              )}
            </div>
          </div>

          {/* Interactive Zoom Controls */}
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-black/60 border border-white/15 rounded-full px-2.5 py-1 text-[11px] font-bold">
            <ZoomIn className="w-3.5 h-3.5 text-sky-300" />
            <input
              type="range"
              min={0.75}
              max={2.1}
              step={0.05}
              value={zoomScale}
              onChange={(e) => setZoomScale(Number(e.target.value))}
              className="w-20 accent-sky-400 cursor-pointer"
              aria-label="تكبير الجرم السماوي"
            />
            <span className="tabular-nums text-sky-200">{formatDigits(Math.round(zoomScale * 100))}%</span>
          </div>

          {/* Live Az/Alt Badge */}
          <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/60 border border-white/15 text-[10.5px] font-bold tabular-nums text-amber-200">
            السمت {formatDigits(Math.round(body.azDeg))}° · الارتفاع {formatDigits(Math.round(body.altDeg))}°
          </span>
        </div>

        {/* Rich Scientific Telemetry Cards */}
        <div className="p-4 space-y-3 text-xs max-h-[52vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-2.5">
              <div className="text-[10px] text-sky-300 font-bold mb-0.5">البعد عن الأرض</div>
              <div className="font-extrabold text-white">{science.distanceFromEarthAr}</div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-2.5">
              <div className="text-[10px] text-emerald-300 font-bold mb-0.5">بالنسبة لموقعك الآن</div>
              <div className="font-bold text-slate-100 leading-snug">
                {computeLocalObserverNote(science, body.altDeg, lat, cityLabel)}
              </div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-2.5">
              <div className="text-[10px] text-amber-300 font-bold mb-0.5">سرعة الدوران الذاتي</div>
              <div className="font-bold text-white">{science.rotationSpeedAr}</div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-2.5">
              <div className="text-[10px] text-violet-300 font-bold mb-0.5">السرعة المدارية / الحركة</div>
              <div className="font-bold text-white">{science.orbitalSpeedAr}</div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-2.5">
              <div className="text-[10px] text-rose-300 font-bold mb-0.5">القطر / الحجم</div>
              <div className="font-bold text-white">{science.diameterAr}</div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-2.5">
              <div className="text-[10px] text-cyan-300 font-bold mb-0.5">درجة الحرارة والفئة</div>
              <div className="font-bold text-white">
                {science.temperatureAr} · {science.spectralClass}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-amber-500/10 border border-amber-400/30 p-3 space-y-1">
            <div className="text-[10.5px] text-amber-300 font-extrabold">الاكتشاف والتوثيق التاريخي</div>
            <p className="text-slate-100 leading-relaxed">{science.discoveryAr}</p>
          </div>

          <div className="rounded-2xl bg-sky-500/10 border border-sky-400/30 p-3 space-y-1">
            <div className="text-[10.5px] text-sky-300 font-extrabold">حقيقة علمية وتراثية</div>
            <p className="text-slate-100 leading-relaxed">{science.factAr}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Live Gyroscope / Compass AR Sky Finder ("توجيه الهاتف نحو السماء").
 * Upgraded with:
 * - Multi-stage low-pass circular smoothing + dead-zone jitter suppression ("فائق الثبات")
 * - One-tap View Freeze / Lock button
 * - Live shooting stars/meteors & twinkling multi-color starfield
 * - Tap ANY star/planet/nebula/galaxy to open Close-Up Telescopic Zoom & full science card
 * - True fullscreen viewport mode
 */
export const GyroSkyFinderPanel: React.FC<GyroSkyFinderPanelProps> = ({
  language,
  lat,
  lng,
  cityLabel,
  bodies,
  constellationPairs,
  nightVisionRed = false,
  onBack,
}) => {
  const isFr = language === 'fr';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [headingAz, setHeadingAz] = useState(180);
  const [pitchAlt, setPitchAlt] = useState(32);
  const [gyroActive, setGyroActive] = useState(false);
  const [gyroStatus, setGyroStatus] = useState<'idle' | 'active' | 'denied' | 'unsupported'>('idle');
  const [viewLocked, setViewLocked] = useState(false);
  const [stabilityMode, setStabilityMode] = useState<StabilityMode>('ultra');
  const [showLabels, setShowLabels] = useState(true);
  const [showLines, setShowLines] = useState(true);
  const [showEcliptic, setShowEcliptic] = useState(true);
  const [localNightRed, setLocalNightRed] = useState(Boolean(nightVisionRed));
  const [isFullscreenMode, setIsFullscreenMode] = useState(true);
  const [zoomedBody, setZoomedBody] = useState<GyroSkyBody | null>(null);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [catalogTab, setCatalogTab] = useState<'solar' | 'stars' | 'constellations' | 'messier' | 'meteors'>('solar');
  const [catalogQuery, setCatalogQuery] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [liveClock, setLiveClock] = useState(() =>
    new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setLiveClock(new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }));
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  const viewLockedRef = useRef(viewLocked);
  viewLockedRef.current = viewLocked;
  const stabilityRef = useRef<StabilityMode>(stabilityMode);
  stabilityRef.current = stabilityMode;

  const smoothAzRef = useRef(180);
  const smoothAltRef = useRef(32);
  const targetAzRef = useRef(180);
  const targetAltRef = useRef(32);
  const filteredSensorAzRef = useRef<number | null>(null);
  const filteredSensorAltRef = useRef<number | null>(null);
  const dragRef = useRef<{ active: boolean; moved: boolean; x: number; y: number; az: number; alt: number }>({
    active: false,
    moved: false,
    x: 0,
    y: 0,
    az: 180,
    alt: 32,
  });

  const zoomFovScaleRef = useRef(1);
  const targetFovScaleRef = useRef(1);

  // Sync native Android fullscreen & lock body scroll when entering / leaving AR Sky Finder fullscreen
  useEffect(() => {
    const win = window as unknown as {
      ZadDisplayBridge?: { setFullscreen?: (fs: boolean) => void };
    };
    win.ZadDisplayBridge?.setFullscreen?.(isFullscreenMode);
    if (!isFullscreenMode) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      win.ZadDisplayBridge?.setFullscreen?.(false);
    };
  }, [isFullscreenMode]);

  const handleOrientation = useCallback((e: DeviceOrientationEvent) => {
    if (viewLockedRef.current || dragRef.current.active) return;

    const evt = e as DeviceOrientationEvent & { webkitCompassHeading?: number };
    let rawAz: number | null = null;
    if (typeof evt.webkitCompassHeading === 'number' && Number.isFinite(evt.webkitCompassHeading)) {
      rawAz = normalizeDeg360(evt.webkitCompassHeading);
    } else if (typeof e.alpha === 'number' && Number.isFinite(e.alpha)) {
      rawAz = normalizeDeg360(360 - e.alpha);
    }

    // Properly map phone vertical pitch (beta ≈ 90° facing horizon, >90° tilted up toward zenith)
    let rawAlt: number | null = null;
    if (typeof e.beta === 'number' && Number.isFinite(e.beta)) {
      // Smooth mapping that handles phone held upright (beta ~ 75..180) AND flat overhead
      const clampedBeta = Math.max(0, Math.min(180, e.beta));
      rawAlt = Math.max(-15, Math.min(89, clampedBeta - 65));
    }

    const mode = stabilityRef.current;
    const sensorAlpha = mode === 'ultra' ? 0.08 : mode === 'balanced' ? 0.16 : 0.3;
    const deadZone = mode === 'ultra' ? 1.35 : mode === 'balanced' ? 0.75 : 0.3;

    if (rawAz !== null) {
      if (filteredSensorAzRef.current === null) {
        filteredSensorAzRef.current = rawAz;
      } else {
        const diff = shortestAngleDiff(rawAz, filteredSensorAzRef.current);
        if (Math.abs(diff) > deadZone) {
          filteredSensorAzRef.current = normalizeDeg360(filteredSensorAzRef.current + diff * sensorAlpha);
        }
      }
      targetAzRef.current = filteredSensorAzRef.current;
    }

    if (rawAlt !== null) {
      if (filteredSensorAltRef.current === null) {
        filteredSensorAltRef.current = rawAlt;
      } else {
        const diffAlt = rawAlt - filteredSensorAltRef.current;
        if (Math.abs(diffAlt) > deadZone * 0.85) {
          filteredSensorAltRef.current = filteredSensorAltRef.current + diffAlt * sensorAlpha;
        }
      }
      targetAltRef.current = filteredSensorAltRef.current;
    }
  }, []);

  const enableGyroscope = useCallback(async () => {
    if (gyroActive) {
      setGyroActive(false);
      setGyroStatus('idle');
      return;
    }
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setGyroStatus('unsupported');
      return;
    }
    const DO = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    try {
      if (typeof DO.requestPermission === 'function') {
        const perm = await DO.requestPermission();
        if (perm !== 'granted') {
          setGyroStatus('denied');
          return;
        }
      }
      filteredSensorAzRef.current = null;
      filteredSensorAltRef.current = null;
      setViewLocked(false);
      setGyroActive(true);
      setGyroStatus('active');
    } catch {
      setGyroStatus('denied');
    }
  }, [gyroActive]);

  useEffect(() => {
    if (!gyroActive) return;
    const handler = handleOrientation as EventListener;
    // Prefer absolute true-north orientation on Android Chrome/WebView
    const supportsAbs = 'ondeviceorientationabsolute' in window;
    if (supportsAbs) {
      window.addEventListener('deviceorientationabsolute', handler, true);
    } else {
      window.addEventListener('deviceorientation', handler, true);
    }
    return () => {
      window.removeEventListener('deviceorientationabsolute', handler, true);
      window.removeEventListener('deviceorientation', handler, true);
    };
  }, [gyroActive, handleOrientation]);

  // Background deep starfield seeded deterministically with spectral tints
  const deepStars = useMemo(
    () =>
      Array.from({ length: 280 }, (_, i) => ({
        az: (i * 137.508) % 360,
        alt: -6 + ((i * 29.73) % 95),
        r: i % 15 === 0 ? 2.0 : i % 5 === 0 ? 1.3 : 0.72,
        phase: (i * 0.87) % (Math.PI * 2),
        color: i % 9 === 0 ? '#bae6fd' : i % 13 === 0 ? '#fde68a' : i % 17 === 0 ? '#fbcfe8' : '#f8fafc',
      })),
    []
  );

  // Closest body to center reticle
  const lockedBody = useMemo(() => {
    let best: GyroSkyBody | null = null;
    let bestDist = Infinity;
    for (const b of bodies) {
      const dAz = shortestAngleDiff(b.azDeg, headingAz);
      const dAlt = b.altDeg - pitchAlt;
      const dist = Math.hypot(dAz, dAlt);
      if (dist < bestDist && dist <= 18) {
        bestDist = dist;
        best = b;
      }
    }
    return best;
  }, [bodies, headingAz, pitchAlt]);

  // Store projected screen coords for accurate tap-to-zoom hit-testing
  const projectedScreenRef = useRef<Array<{ body: GyroSkyBody; x: number; y: number; r: number }>>([]);

  // Main high-FPS live perspective Canvas loop with shooting stars & Milky Way
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let lastHudUpdate = 0;
    const byId = Object.fromEntries(bodies.map((b) => [b.id, b]));
    const BASE_FOV_X = 76;
    const BASE_FOV_Y = 62;

    // Periodic realistic shooting stars
    const meteors: Array<{ x: number; y: number; vx: number; vy: number; life: number; maxLife: number }> = [];
    let nextMeteorTime = performance.now() + 2600;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const project = (az: number, alt: number, w: number, h: number, cAz: number, cAlt: number, fx: number, fy: number) => {
      const dAz = shortestAngleDiff(az, cAz);
      const dAlt = alt - cAlt;
      if (Math.abs(dAz) > fx * 0.72 || Math.abs(dAlt) > fy * 0.72) return null;
      return {
        x: w * 0.5 + (dAz / fx) * w,
        y: h * 0.5 - (dAlt / fy) * h,
      };
    };

    const draw = (now: number) => {
      const mode = stabilityRef.current;
      const lerpK = viewLockedRef.current
        ? 0
        : dragRef.current.active
          ? 0.28
          : mode === 'ultra'
            ? 0.055
            : mode === 'balanced'
              ? 0.1
              : 0.18;

      if (lerpK > 0) {
        const dAz = shortestAngleDiff(targetAzRef.current, smoothAzRef.current);
        smoothAzRef.current = normalizeDeg360(smoothAzRef.current + dAz * lerpK);
        smoothAltRef.current = smoothAltRef.current + (targetAltRef.current - smoothAltRef.current) * lerpK;
      }
      zoomFovScaleRef.current += (targetFovScaleRef.current - zoomFovScaleRef.current) * 0.08;
      const FOV_X = BASE_FOV_X * zoomFovScaleRef.current;
      const FOV_Y = BASE_FOV_Y * zoomFovScaleRef.current;

      if (now - lastHudUpdate > 160) {
        lastHudUpdate = now;
        setHeadingAz(Math.round(smoothAzRef.current));
        setPitchAlt(Math.round(smoothAltRef.current));
      }

      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const cAz = smoothAzRef.current;
      const cAlt = smoothAltRef.current;
      const t = now * 0.001;

      // Sky gradient shifts naturally with altitude
      const zenithRatio = Math.max(0, Math.min(1, cAlt / 75));
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      if (localNightRed || nightVisionRed) {
        bg.addColorStop(0, '#0c0202');
        bg.addColorStop(1, '#2b0909');
      } else {
        bg.addColorStop(0, zenithRatio > 0.5 ? '#020512' : '#03091a');
        bg.addColorStop(0.65, '#08142e');
        bg.addColorStop(1, '#102447');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle animated Milky Way nebula ribbon
      if (!nightVisionRed) {
        const mw = ctx.createRadialGradient(
          w * (0.45 + Math.sin(t * 0.08) * 0.05),
          h * 0.34,
          12,
          w * 0.5,
          h * 0.35,
          w * 0.78
        );
        mw.addColorStop(0, 'rgba(129, 140, 248, 0.14)');
        mw.addColorStop(0.45, 'rgba(56, 189, 248, 0.07)');
        mw.addColorStop(1, 'transparent');
        ctx.fillStyle = mw;
        ctx.fillRect(0, 0, w, h);
      }

      // Live Shooting Stars (Meteors)
      if (now > nextMeteorTime && meteors.length < 2) {
        meteors.push({
          x: Math.random() * w * 0.7 + w * 0.15,
          y: Math.random() * h * 0.35,
          vx: (Math.random() > 0.5 ? 1 : -1) * (160 + Math.random() * 140),
          vy: 75 + Math.random() * 90,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.45,
        });
        nextMeteorTime = now + 4500 + Math.random() * 5500;
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.life += 0.016;
        if (m.life >= m.maxLife) {
          meteors.splice(i, 1);
          continue;
        }
        const progress = m.life / m.maxLife;
        const alpha = Math.sin(progress * Math.PI) * 0.85;
        const mx = m.x + m.vx * m.life;
        const my = m.y + m.vy * m.life;
        const grad = ctx.createLinearGradient(mx, my, mx - m.vx * 0.18, my - m.vy * 0.18);
        grad.addColorStop(0, nightVisionRed ? `rgba(252,165,165,${alpha})` : `rgba(255,255,255,${alpha})`);
        grad.addColorStop(1, 'transparent');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx - m.vx * 0.18, my - m.vy * 0.18);
        ctx.stroke();
      }

      // Horizon ground silhouette line (Alt = 0°)
      const horizonY = h * 0.5 + (cAlt / FOV_Y) * h;
      if (horizonY < h) {
        ctx.fillStyle = localNightRed || nightVisionRed ? 'rgba(30, 6, 6, 0.9)' : 'rgba(4, 10, 22, 0.88)';
        ctx.fillRect(0, Math.max(0, horizonY), w, h - Math.max(0, horizonY));
        ctx.strokeStyle = localNightRed || nightVisionRed ? 'rgba(220, 38, 38, 0.6)' : 'rgba(56, 189, 248, 0.5)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, horizonY);
        ctx.lineTo(w, horizonY);
        ctx.stroke();

        const cardinals = [
          { az: 0, label: 'N' },
          { az: 45, label: 'NE' },
          { az: 90, label: 'E' },
          { az: 135, label: 'SE' },
          { az: 180, label: 'S' },
          { az: 225, label: 'SW' },
          { az: 270, label: 'W' },
          { az: 315, label: 'NW' },
        ];
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        for (const c of cardinals) {
          const p = project(c.az, 2, w, h, cAz, cAlt, FOV_X, FOV_Y);
          if (!p) continue;
          ctx.fillStyle = c.az === 0 ? '#fbbf24' : '#7dd3fc';
          ctx.fillText(c.label, p.x, horizonY + 18);
          ctx.fillRect(p.x - 1, horizonY - 5, 2, 10);
        }
      }

      // Dotted golden Ecliptic line (Star Chart style)
      if (showEcliptic) {
        ctx.save();
        ctx.strokeStyle = localNightRed || nightVisionRed ? 'rgba(248,113,113,0.55)' : 'rgba(245, 185, 66, 0.78)';
        ctx.lineWidth = 1.7;
        ctx.setLineDash([12, 7]);
        ctx.beginPath();
        let started = false;
        for (let az = 0; az <= 360; az += 4) {
          const eclAlt = 34 + 23.4 * Math.sin(((az - 110) * Math.PI) / 180);
          const p = project(az, eclAlt, w, h, cAz, cAlt, FOV_X, FOV_Y);
          if (!p) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }
        ctx.stroke();
        ctx.restore();
      }

      // Twinkling deep background stars
      for (const s of deepStars) {
        const p = project(s.az, s.alt, w, h, cAz, cAlt, FOV_X, FOV_Y);
        if (!p || p.y > horizonY) continue;
        const tw = 0.42 + 0.58 * Math.sin(t * 2.1 + s.phase);
        ctx.globalAlpha = 0.28 + tw * 0.68;
        ctx.fillStyle = localNightRed || nightVisionRed ? '#fca5a5' : s.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Constellation Lines + Faint Blue Artwork Glow (Star Chart Infinite style)
      if (showLines) {
        for (const con of constellationPairs) {
          let sumX = 0;
          let sumY = 0;
          let cnt = 0;
          const segs: Array<[{ x: number; y: number }, { x: number; y: number }]> = [];
          for (const [aId, bId] of con.pairs) {
            const a = byId[aId];
            const b = byId[bId];
            if (!a || !b) continue;
            const pa = project(a.azDeg, a.altDeg, w, h, cAz, cAlt, FOV_X, FOV_Y);
            const pb = project(b.azDeg, b.altDeg, w, h, cAz, cAlt, FOV_X, FOV_Y);
            if (!pa || !pb) continue;
            segs.push([pa, pb]);
            sumX += pa.x + pb.x;
            sumY += pa.y + pb.y;
            cnt += 2;
          }
          if (cnt > 0 && !localNightRed && !nightVisionRed) {
            const cx = sumX / cnt;
            const cy = sumY / cnt;
            const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, 85);
            aura.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
            aura.addColorStop(1, 'transparent');
            ctx.fillStyle = aura;
            ctx.beginPath();
            ctx.arc(cx, cy, 85, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.strokeStyle = localNightRed || nightVisionRed ? 'rgba(239, 68, 68, 0.5)' : 'rgba(125, 211, 252, 0.62)';
          ctx.lineWidth = 1.45;
          for (const [pa, pb] of segs) {
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.lineTo(pb.x, pb.y);
            ctx.stroke();
          }
          if (cnt > 0 && showLabels) {
            ctx.font = '600 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = localNightRed || nightVisionRed ? 'rgba(252,165,165,0.75)' : 'rgba(125,211,252,0.72)';
            ctx.fillText(con.nameAr, sumX / cnt, sumY / cnt - 14);
          }
        }
      }

      // Real named stars, Moon, Sun, planets, nebulae & galaxies
      const hitList: Array<{ body: GyroSkyBody; x: number; y: number; r: number }> = [];
      for (const b of bodies) {
        const p = project(b.azDeg, b.altDeg, w, h, cAz, cAlt, FOV_X, FOV_Y);
        if (!p) continue;
        const belowHorizon = b.altDeg < 0;
        const radius =
          b.kind === 'sun'
            ? 14
            : b.kind === 'moon'
              ? 12
              : b.kind === 'galaxy' || b.kind === 'nebula'
                ? 9
                : b.kind === 'planet'
                  ? 7.5
                  : Math.max(3.2, 6.4 - b.mag * 1.1);

        hitList.push({ body: b, x: p.x, y: p.y, r: Math.max(22, radius * 2.5) });

        ctx.save();
        ctx.globalAlpha = belowHorizon ? 0.34 : 1;

        const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, radius * 3.4);
        glow.addColorStop(0, nightVisionRed ? '#f87171' : b.color);
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius * 3.4, 0, Math.PI * 2);
        ctx.fill();

        if (b.kind === 'galaxy') {
          ctx.translate(p.x, p.y);
          ctx.rotate(-0.45);
          ctx.fillStyle = nightVisionRed ? '#fca5a5' : b.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, radius * 1.5, radius * 0.65, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        } else {
          ctx.fillStyle = nightVisionRed ? '#fecaca' : b.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.fill();
        }

        if (showLabels) {
          ctx.font = 'bold 11.5px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = 'rgba(0,0,0,0.92)';
          ctx.shadowBlur = 5;
          ctx.fillText(isFr ? b.nameFr : b.nameAr, p.x, p.y - radius - 8);
        }
        ctx.restore();
      }
      projectedScreenRef.current = hitList;

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [bodies, constellationPairs, deepStars, isFr, localNightRed, nightVisionRed, showEcliptic, showLabels, showLines]);

  const handleCanvasTap = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    let best: GyroSkyBody | null = null;
    let bestDist = Infinity;
    for (const item of projectedScreenRef.current) {
      const d = Math.hypot(item.x - x, item.y - y);
      if (d <= item.r && d < bestDist) {
        bestDist = d;
        best = item.body;
      }
    }
    if (best) {
      setZoomedBody(best);
    }
  };

  const content = (
    <div
      className={
        isFullscreenMode
          ? 'fixed inset-0 z-[99990] w-screen h-[100dvh] bg-[#020512] flex flex-col overflow-hidden select-none text-white'
          : 'p-3 sm:p-5 space-y-3 text-white'
      }
      dir="rtl"
    >
      {/* Inline Compact Controls (hidden in Fullscreen so sky fills 100% edge-to-edge!) */}
      {!isFullscreenMode && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[38px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isFr ? 'Retour' : 'رجوع'}</span>
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => void enableGyroscope()}
              className="min-h-[38px] px-3 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: gyroActive ? '#10b981' : '#0ea5e9',
                color: '#04121f',
              }}
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>{gyroActive ? 'الجيرسكوب نشط' : 'تشغيل الجيرسكوب'}</span>
            </button>

            <button
              type="button"
              onClick={() => setViewLocked((v) => !v)}
              className="min-h-[38px] px-2.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer border"
              style={{
                backgroundColor: viewLocked ? '#f59e0b' : 'rgba(255,255,255,0.1)',
                color: viewLocked ? '#111827' : '#ffffff',
                borderColor: viewLocked ? '#fbbf24' : 'rgba(255,255,255,0.15)',
              }}
            >
              {viewLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              <span>{viewLocked ? 'مثبّت' : 'تثبيت'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFullscreenMode(true)}
              className="min-h-[38px] px-3 rounded-xl bg-sky-500 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
              <span>ملء الشاشة</span>
            </button>
          </div>
        </div>
      )}

      {/* Live AR Sky Viewport — Edge-to-Edge in Fullscreen (Star Chart Infinite style) */}
      <div
        onPointerDown={(e) => {
          dragRef.current = {
            active: true,
            moved: false,
            x: e.clientX,
            y: e.clientY,
            az: targetAzRef.current,
            alt: targetAltRef.current,
          };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.x;
          const dy = e.clientY - dragRef.current.y;
          if (Math.hypot(dx, dy) > 6) dragRef.current.moved = true;
          if (dragRef.current.moved && !viewLocked) {
            targetAzRef.current = normalizeDeg360(dragRef.current.az - dx * 0.24 * zoomFovScaleRef.current);
            targetAltRef.current = Math.max(-15, Math.min(89, dragRef.current.alt + dy * 0.2 * zoomFovScaleRef.current));
          }
        }}
        onPointerUp={(e) => {
          const wasTap = !dragRef.current.moved;
          dragRef.current.active = false;
          if (wasTap) handleCanvasTap(e);
        }}
        onPointerLeave={() => {
          dragRef.current.active = false;
        }}
        className={
          isFullscreenMode
            ? 'relative w-screen h-[100dvh] flex-1 overflow-hidden touch-none cursor-grab active:cursor-grabbing select-none'
            : 'relative w-full h-[380px] sm:h-[460px] rounded-3xl overflow-hidden border border-sky-400/40 shadow-2xl touch-none cursor-grab active:cursor-grabbing select-none'
        }
      >
        <canvas ref={canvasRef} className="w-full h-full block" />

        {/* Center Target Crosshair Reticle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5"
        >
          <Crosshair
            className="w-9 h-9 opacity-75"
            style={{ color: lockedBody ? '#fbbf24' : '#7dd3fc' }}
          />
          {lockedBody && (
            <span className="px-2.5 py-0.5 rounded-full bg-black/70 border border-amber-400/60 text-amber-200 text-[11px] font-extrabold whitespace-nowrap">
              {isFr ? lockedBody.nameFr : lockedBody.nameAr}
            </span>
          )}
        </div>

        {/* Minimal Floating Top Overlay (Matches Star Chart Infinite: Clock Top-Right, Controls Top-Left) */}
        <div className="pointer-events-none absolute top-3 inset-x-3 flex items-start justify-between gap-2 text-[11px] font-bold text-white" dir="ltr">
          <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap max-w-[65%]">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onBack();
              }}
              aria-label="رجوع"
              className="w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 border border-white/25 flex items-center justify-center backdrop-blur-sm cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                void enableGyroscope();
              }}
              className="h-9 px-3 rounded-full text-[11px] font-extrabold flex items-center gap-1 border backdrop-blur-sm cursor-pointer"
              style={{
                backgroundColor: gyroActive ? 'rgba(16,185,129,0.88)' : 'rgba(0,0,0,0.6)',
                color: gyroActive ? '#022c22' : '#ffffff',
                borderColor: gyroActive ? '#34d399' : 'rgba(255,255,255,0.22)',
              }}
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>{gyroActive ? 'AR' : 'Gyro'}</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setViewLocked((v) => !v);
              }}
              aria-label="تثبيت السماء"
              className="w-9 h-9 rounded-full flex items-center justify-center border backdrop-blur-sm cursor-pointer"
              style={{
                backgroundColor: viewLocked ? 'rgba(245,158,11,0.9)' : 'rgba(0,0,0,0.6)',
                color: viewLocked ? '#111827' : '#ffffff',
                borderColor: viewLocked ? '#fbbf24' : 'rgba(255,255,255,0.22)',
              }}
            >
              {viewLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
            </button>
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 h-9 rounded-full bg-black/55 border border-white/15 backdrop-blur-sm text-[11px]">
              <Compass className="w-3.5 h-3.5 text-sky-300" />
              <span>{azToCardinalAr(headingAz)} {formatDigits(headingAz)}° · {formatDigits(pitchAlt)}°</span>
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <span className="px-3 h-9 rounded-full bg-black/60 border border-white/20 tabular-nums font-mono text-sm tracking-wider backdrop-blur-sm inline-flex items-center">
              {liveClock}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsFullscreenMode((v) => !v);
              }}
              aria-label="تبديل ملء الشاشة"
              className="w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 border border-white/25 flex items-center justify-center backdrop-blur-sm cursor-pointer"
            >
              {isFullscreenMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Bottom-left Selected Celestial Body Caption (Star Chart style) */}
        <div className="absolute bottom-4 left-3 max-w-[58%] bg-black/60 backdrop-blur-sm border border-white/15 rounded-2xl px-3.5 py-2 text-white" dir="rtl">
          <div className="text-sm font-extrabold truncate text-amber-200">
            {lockedBody ? (isFr ? lockedBody.nameFr : lockedBody.nameAr) : cityLabel}
          </div>
          <div className="text-[10.5px] text-sky-200/90 truncate">
            {lockedBody
              ? `${lockedBody.kind === 'planet' ? 'كوكب' : lockedBody.kind === 'moon' ? 'قمر طبيعي' : lockedBody.kind === 'sun' ? 'نجم مركزي' : lockedBody.kind === 'galaxy' ? 'مجرة' : lockedBody.kind === 'nebula' ? 'سديم' : lockedBody.kind === 'cluster' ? 'عنقود نجمي' : 'نجم'} · انقر للتقريب`
              : `${formatDigits(lat.toFixed(2))}°N · ${formatDigits(lng.toFixed(2))}°E`}
          </div>
          {lockedBody && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                targetFovScaleRef.current = 0.62;
                setZoomedBody(lockedBody);
              }}
              className="mt-1.5 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[10.5px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
            >
              <Telescope className="w-3 h-3" />
              <span>تقريب عن كثب</span>
            </button>
          )}
        </div>

        {/* Iconic 3 Floating Circular Action Buttons Bottom-Right (Home / Search / Menu) */}
        <div className="absolute bottom-4 right-3 flex items-center gap-2" dir="ltr">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setViewLocked(false);
              targetAzRef.current = 180;
              targetAltRef.current = 32;
              targetFovScaleRef.current = 1;
            }}
            aria-label="إعادة التوجيه"
            className="w-11 h-11 rounded-full bg-black/70 hover:bg-sky-500/40 border-2 border-white/80 text-white flex items-center justify-center shadow-lg cursor-pointer backdrop-blur-sm"
          >
            <Home className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setCatalogOpen(true);
            }}
            aria-label="البحث الفلكي"
            className="w-11 h-11 rounded-full bg-black/70 hover:bg-sky-500/40 border-2 border-white/80 text-white flex items-center justify-center shadow-lg cursor-pointer backdrop-blur-sm"
          >
            <Search className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSettingsOpen(true);
            }}
            aria-label="إعدادات السماء"
            className="w-11 h-11 rounded-full bg-black/70 hover:bg-sky-500/40 border-2 border-white/80 text-white flex items-center justify-center shadow-lg cursor-pointer backdrop-blur-sm"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Star Chart Style Celestial Search & Catalog Modal (with Bottom Icon Tab Bar!) */}
      {catalogOpen && (
        <div
          className="fixed inset-0 z-[99995] bg-black/90 backdrop-blur-md flex flex-col text-white"
          dir="rtl"
        >
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/15 bg-[#040916]">
            <h3 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
              <Search className="w-5 h-5 text-sky-300" />
              <span>البحث الفلكي والموسوعة السماوية</span>
            </h3>
            <button
              type="button"
              onClick={() => setCatalogOpen(false)}
              className="w-9 h-9 rounded-full border border-white/60 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="px-4 py-2.5 bg-[#040916]">
            <input
              type="text"
              value={catalogQuery}
              onChange={(e) => setCatalogQuery(e.target.value)}
              placeholder="ابحث عن كوكب، نجم، مجرة، سديم أو زخة شهب..."
              className="w-full min-w-0 px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm outline-none"
            />
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-white/10 px-4">
            {catalogTab === 'meteors' ? (
              [
                { name: 'زخة الرباعيات (Quadrantids)', date: '1 - 5 يناير', rate: '120 شهاباً/ساعة' },
                { name: 'زخة القيثاريات (Lyrids)', date: '16 - 25 أبريل', rate: '18 شهاباً/ساعة' },
                { name: 'زخة إيتا الدلويات (Eta Aquariids)', date: '19 أبريل - 28 مايو', rate: '50 شهاباً/ساعة' },
                { name: 'زخة البرشاويات (Perseids)', date: '17 يوليو - 24 أغسطس', rate: '100 شهاباً/ساعة' },
                { name: 'زخة التنينيات (Draconids)', date: '6 - 10 أكتوبر', rate: '10 شهب/ساعة' },
                { name: 'زخة الجباريات (Orionids)', date: '2 أكتوبر - 7 نوفمبر', rate: '20 شهاباً/ساعة' },
                { name: 'زخة الأسديات (Leonids)', date: '6 - 30 نوفمبر', rate: '15 شهاباً/ساعة' },
                { name: 'زخة التوأميات (Geminids)', date: '4 - 17 ديسمبر', rate: '150 شهاباً/ساعة' },
              ]
                .filter((m) => !catalogQuery.trim() || m.name.includes(catalogQuery))
                .map((m) => (
                  <div key={m.name} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-extrabold text-amber-200">{m.name}</div>
                      <div className="text-xs text-sky-300">{m.date} · {m.rate}</div>
                    </div>
                    <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
                  </div>
                ))
            ) : catalogTab === 'constellations' ? (
              constellationPairs
                .filter((c) => !catalogQuery.trim() || c.nameAr.includes(catalogQuery))
                .map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      const star = bodies.find((b) => b.constellationId === c.id);
                      if (star) {
                        targetAzRef.current = star.azDeg;
                        targetAltRef.current = Math.max(0, Math.min(82, star.altDeg));
                        targetFovScaleRef.current = 0.85;
                        setViewLocked(false);
                      }
                      setCatalogOpen(false);
                    }}
                    className="w-full text-right py-3 px-1 hover:bg-white/10 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div>
                      <div className="text-sm font-extrabold text-white">{c.nameAr}</div>
                      <div className="text-[11px] text-sky-300">{formatDigits(c.pairs.length)} وصلة نجمية</div>
                    </div>
                    <Compass className="w-4 h-4 text-sky-300 shrink-0" />
                  </button>
                ))
            ) : (
              bodies
                .filter((b) => {
                  const q = catalogQuery.trim().toLowerCase();
                  if (q && !b.nameAr.toLowerCase().includes(q) && !b.nameFr.toLowerCase().includes(q)) return false;
                  if (catalogTab === 'solar') return b.kind === 'sun' || b.kind === 'moon' || b.kind === 'planet';
                  if (catalogTab === 'messier') return b.kind === 'cluster' || b.kind === 'nebula' || b.kind === 'galaxy';
                  return b.kind === 'star';
                })
                .map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      targetAzRef.current = b.azDeg;
                      targetAltRef.current = Math.max(-10, Math.min(85, b.altDeg));
                      targetFovScaleRef.current = 0.62;
                      setViewLocked(false);
                      setCatalogOpen(false);
                      setZoomedBody(b);
                    }}
                    className="w-full text-right py-3 px-1 hover:bg-white/10 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-8 h-8 rounded-full shrink-0 border border-white/30"
                        style={{
                          background: `radial-gradient(circle at 35% 35%, #fff 0%, ${b.color} 55%, #0f172a 100%)`,
                          boxShadow: `0 0 12px ${b.color}66`,
                        }}
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-extrabold text-white truncate">{b.nameAr}</div>
                        <div className="text-[11px] text-sky-300 truncate">
                          القدر {formatDigits(b.mag.toFixed(1))} · ارتفاع {formatDigits(Math.round(b.altDeg))}° · سمت {formatDigits(Math.round(b.azDeg))}°
                        </div>
                      </div>
                    </div>
                    <Telescope className="w-4 h-4 text-amber-300 shrink-0" />
                  </button>
                ))
            )}
          </div>

          {/* Bottom Icon Category Bar matching Star Chart Infinite video */}
          <div className="grid grid-cols-5 border-t border-white/15 bg-[#050b18] px-1 py-2 shrink-0">
            {(
              [
                { id: 'solar', label: 'الشمسية', Icon: Globe2 },
                { id: 'stars', label: 'النجوم', Icon: Sparkles },
                { id: 'constellations', label: 'الأبراج', Icon: Compass },
                { id: 'messier', label: 'عميقة', Icon: Telescope },
                { id: 'meteors', label: 'الشهب', Icon: ZoomIn },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = catalogTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCatalogTab(id)}
                  className="flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[10.5px] font-bold cursor-pointer"
                  style={{
                    color: active ? '#38bdf8' : 'rgba(255,255,255,0.68)',
                    backgroundColor: active ? 'rgba(56,189,248,0.14)' : 'transparent',
                  }}
                >
                  <Icon className="w-5 h-5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Star Chart Style Full-Height Dark Settings Screen */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-[99995] bg-[#04070f]/95 backdrop-blur-md flex flex-col text-white"
          dir="rtl"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/15 bg-black">
            <h3 className="font-extrabold text-lg">الإعدادات</h3>
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="w-9 h-9 rounded-full border-2 border-white/80 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-white/10">
            <div className="px-4 py-2 text-xs font-bold text-slate-400 bg-white/[0.04]">الوضع</div>
            <label className="flex items-center justify-between px-4 py-3.5 cursor-pointer hover:bg-white/5">
              <span className="text-sm font-bold">وضع الرؤية الليلية (أحمر)</span>
              <input type="checkbox" checked={localNightRed} onChange={(e) => setLocalNightRed(e.target.checked)} className="w-5 h-5 accent-rose-500" />
            </label>
            <div className="flex items-center justify-between px-4 py-3.5">
              <span className="text-sm font-bold">حساسية وثبات الجيرسكوب</span>
              <div className="inline-flex items-center gap-1 bg-white/10 p-1 rounded-lg text-[11px]">
                {(
                  [
                    { id: 'ultra', label: 'فائق' },
                    { id: 'balanced', label: 'متوازن' },
                    { id: 'fast', label: 'سريع' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setStabilityMode(m.id)}
                    className="px-2.5 py-1 rounded font-bold cursor-pointer"
                    style={{
                      backgroundColor: stabilityMode === m.id ? '#ffffff' : 'transparent',
                      color: stabilityMode === m.id ? '#000000' : '#ffffff',
                    }}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="px-4 py-2 text-xs font-bold text-slate-400 bg-white/[0.04]">العرض</div>
            <label className="flex items-center justify-between px-4 py-3.5 cursor-pointer hover:bg-white/5">
              <span className="text-sm font-bold">خط دائرة البروج الذهبي</span>
              <input type="checkbox" checked={showEcliptic} onChange={(e) => setShowEcliptic(e.target.checked)} className="w-5 h-5 accent-amber-400" />
            </label>
            <label className="flex items-center justify-between px-4 py-3.5 cursor-pointer hover:bg-white/5">
              <span className="text-sm font-bold">خطوط ورسومات الأبراج</span>
              <input type="checkbox" checked={showLines} onChange={(e) => setShowLines(e.target.checked)} className="w-5 h-5 accent-sky-400" />
            </label>
            <label className="flex items-center justify-between px-4 py-3.5 cursor-pointer hover:bg-white/5">
              <span className="text-sm font-bold">أسماء النجوم والكواكب</span>
              <input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} className="w-5 h-5 accent-sky-400" />
            </label>

            <div className="px-4 py-2 text-xs font-bold text-slate-400 bg-white/[0.04]">الموقع</div>
            <div className="flex items-center justify-between px-4 py-3.5 text-sm">
              <span className="font-bold">{cityLabel}</span>
              <span className="text-xs text-sky-300 font-mono">
                {formatDigits(lat.toFixed(2))}°N · {formatDigits(lng.toFixed(2))}°E
              </span>
            </div>

            <div className="p-4">
              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  onBack();
                }}
                className="w-full py-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 font-bold cursor-pointer"
              >
                الخروج من خريطة السماء
              </button>
            </div>
          </div>
        </div>
      )}

      {zoomedBody && (
        <CelestialCloseUpModal
          body={zoomedBody}
          lat={lat}
          cityLabel={cityLabel}
          onClose={() => {
            targetFovScaleRef.current = 1;
            setZoomedBody(null);
          }}
        />
      )}
    </div>
  );

  if (isFullscreenMode && typeof document !== 'undefined') {
    return createPortal(content, document.body);
  }
  return content;
};
