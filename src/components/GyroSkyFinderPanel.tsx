import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Compass, Crosshair, Navigation, RefreshCw, Sparkles } from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';

export interface GyroSkyBody {
  id: string;
  kind: 'star' | 'planet' | 'sun' | 'moon' | 'cluster';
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

/**
 * Live Gyroscope / Compass AR Sky Finder ("توجيه الهاتف نحو السماء").
 * Projects real-time astronomical Alt/Az coordinates of stars, Moon, Sun, planets,
 * and constellation lines into the user's live phone camera FOV using DeviceOrientation
 * (with true-north Android `deviceorientationabsolute` support + smooth touch aiming fallback).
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

  // Target pointing angles (az: 0=N, 90=E, 180=S, 270=W; alt: -15..90 deg)
  const [headingAz, setHeadingAz] = useState(180);
  const [pitchAlt, setPitchAlt] = useState(32);
  const [gyroActive, setGyroActive] = useState(false);
  const [gyroStatus, setGyroStatus] = useState<'idle' | 'active' | 'denied' | 'unsupported'>('idle');
  const [showLabels, setShowLabels] = useState(true);
  const [showLines, setShowLines] = useState(true);

  const smoothAzRef = useRef(180);
  const smoothAltRef = useRef(32);
  const targetAzRef = useRef(180);
  const targetAltRef = useRef(32);
  const dragRef = useRef<{ active: boolean; x: number; y: number; az: number; alt: number }>({
    active: false,
    x: 0,
    y: 0,
    az: 180,
    alt: 32,
  });

  const handleOrientation = useCallback((e: DeviceOrientationEvent) => {
    const evt = e as DeviceOrientationEvent & { webkitCompassHeading?: number };
    let az: number | null = null;
    if (typeof evt.webkitCompassHeading === 'number' && Number.isFinite(evt.webkitCompassHeading)) {
      az = evt.webkitCompassHeading;
    } else if (typeof e.alpha === 'number' && Number.isFinite(e.alpha)) {
      az = normalizeDeg360(360 - e.alpha);
    }

    // beta = 90° when phone stands vertically facing horizon; >90° tilts up toward zenith
    let alt = 28;
    if (typeof e.beta === 'number' && Number.isFinite(e.beta)) {
      alt = Math.max(-18, Math.min(89, e.beta - 90 + (e.beta > 90 ? 0 : 12)));
      // Clamp cleanly when user tilts phone overhead (pointing upward into the sky)
      alt = Math.max(-15, Math.min(89, (e.beta - 45)));
    }
    if (az !== null) {
      targetAzRef.current = az;
      targetAltRef.current = alt;
    }
  }, []);

  const enableGyroscope = useCallback(async () => {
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
      setGyroActive(true);
      setGyroStatus('active');
    } catch {
      setGyroStatus('denied');
    }
  }, []);

  useEffect(() => {
    if (!gyroActive) return;
    window.addEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [gyroActive, handleOrientation]);

  // Background deep starfield seeded deterministically
  const deepStars = useMemo(
    () =>
      Array.from({ length: 240 }, (_, i) => ({
        az: (i * 137.508) % 360,
        alt: -6 + ((i * 29.73) % 95),
        r: i % 11 === 0 ? 1.9 : i % 4 === 0 ? 1.25 : 0.75,
        phase: (i * 0.87) % (Math.PI * 2),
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
      if (dist < bestDist && dist <= 20) {
        bestDist = dist;
        best = b;
      }
    }
    return best;
  }, [bodies, headingAz, pitchAlt]);

  // Main high-FPS live perspective Canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let lastHudUpdate = 0;
    const byId = Object.fromEntries(bodies.map((b) => [b.id, b]));
    const FOV_X = 76; // degrees horizontal
    const FOV_Y = 62; // degrees vertical

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const project = (az: number, alt: number, w: number, h: number, cAz: number, cAlt: number) => {
      const dAz = shortestAngleDiff(az, cAz);
      const dAlt = alt - cAlt;
      if (Math.abs(dAz) > FOV_X * 0.72 || Math.abs(dAlt) > FOV_Y * 0.72) return null;
      return {
        x: w * 0.5 + (dAz / FOV_X) * w,
        y: h * 0.5 - (dAlt / FOV_Y) * h,
      };
    };

    const draw = (now: number) => {
      // Smooth low-pass angular interpolation so gyro never shakes
      const dAz = shortestAngleDiff(targetAzRef.current, smoothAzRef.current);
      smoothAzRef.current = normalizeDeg360(smoothAzRef.current + dAz * 0.14);
      smoothAltRef.current = smoothAltRef.current + (targetAltRef.current - smoothAltRef.current) * 0.14;

      if (now - lastHudUpdate > 140) {
        lastHudUpdate = now;
        setHeadingAz(Math.round(smoothAzRef.current));
        setPitchAlt(Math.round(smoothAltRef.current));
      }

      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const cAz = smoothAzRef.current;
      const cAlt = smoothAltRef.current;
      const t = now * 0.001;

      // Sky gradient shifts naturally with viewing altitude
      const zenithRatio = Math.max(0, Math.min(1, cAlt / 75));
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      if (nightVisionRed) {
        bg.addColorStop(0, '#0c0202');
        bg.addColorStop(1, '#2b0909');
      } else {
        bg.addColorStop(0, zenithRatio > 0.5 ? '#020617' : '#040b1d');
        bg.addColorStop(0.7, '#09152f');
        bg.addColorStop(1, '#12264a');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle atmospheric Milky Way diagonal dust glow
      if (!nightVisionRed) {
        const mw = ctx.createRadialGradient(w * 0.5, h * 0.35, 10, w * 0.5, h * 0.35, w * 0.72);
        mw.addColorStop(0, 'rgba(99, 102, 241, 0.12)');
        mw.addColorStop(0.5, 'rgba(56, 189, 248, 0.06)');
        mw.addColorStop(1, 'transparent');
        ctx.fillStyle = mw;
        ctx.fillRect(0, 0, w, h);
      }

      // Horizon ground silhouette line (Alt = 0°)
      const horizonY = h * 0.5 + (cAlt / FOV_Y) * h;
      if (horizonY < h) {
        ctx.fillStyle = nightVisionRed ? 'rgba(30, 6, 6, 0.85)' : 'rgba(6, 12, 24, 0.82)';
        ctx.fillRect(0, Math.max(0, horizonY), w, h - Math.max(0, horizonY));
        ctx.strokeStyle = nightVisionRed ? 'rgba(220, 38, 38, 0.55)' : 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, horizonY);
        ctx.lineTo(w, horizonY);
        ctx.stroke();

        // Cardinal compass labels along the horizon
        const cardinals = [
          { az: 0, label: isFr ? 'N · 0°' : 'شمال N' },
          { az: 45, label: 'NE' },
          { az: 90, label: isFr ? 'E · 90°' : 'شرق E' },
          { az: 135, label: 'SE' },
          { az: 180, label: isFr ? 'S · 180°' : 'جنوب S' },
          { az: 225, label: 'SW' },
          { az: 270, label: isFr ? 'W · 270°' : 'غرب W' },
          { az: 315, label: 'NW' },
        ];
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        for (const c of cardinals) {
          const p = project(c.az, 2, w, h, cAz, cAlt);
          if (!p) continue;
          ctx.fillStyle = c.az === 0 ? '#fbbf24' : '#7dd3fc';
          ctx.fillText(c.label, p.x, horizonY + 18);
          ctx.fillRect(p.x - 1, horizonY - 6, 2, 12);
        }
      }

      // Twinkling deep background stars
      for (const s of deepStars) {
        const p = project(s.az, s.alt, w, h, cAz, cAlt);
        if (!p || p.y > horizonY) continue;
        const tw = 0.5 + 0.5 * Math.sin(t * 2.1 + s.phase);
        ctx.fillStyle = nightVisionRed
          ? `rgba(252, 165, 165, ${0.28 + tw * 0.55})`
          : `rgba(241, 245, 249, ${0.25 + tw * 0.65})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Constellation lines
      if (showLines) {
        ctx.strokeStyle = nightVisionRed ? 'rgba(239, 68, 68, 0.48)' : 'rgba(125, 211, 252, 0.52)';
        ctx.lineWidth = 1.4;
        for (const con of constellationPairs) {
          for (const [aId, bId] of con.pairs) {
            const a = byId[aId];
            const b = byId[bId];
            if (!a || !b) continue;
            const pa = project(a.azDeg, a.altDeg, w, h, cAz, cAlt);
            const pb = project(b.azDeg, b.altDeg, w, h, cAz, cAlt);
            if (!pa || !pb) continue;
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.lineTo(pb.x, pb.y);
            ctx.stroke();
          }
        }
      }

      // Real named stars, Moon, Sun, planets
      for (const b of bodies) {
        const p = project(b.azDeg, b.altDeg, w, h, cAz, cAlt);
        if (!p) continue;
        const belowHorizon = b.altDeg < 0;
        const radius =
          b.kind === 'sun'
            ? 14
            : b.kind === 'moon'
              ? 12
              : b.kind === 'planet'
                ? 7.5
                : Math.max(3, 6.2 - b.mag * 1.15);

        ctx.save();
        ctx.globalAlpha = belowHorizon ? 0.35 : 1;

        const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, radius * 3.2);
        glow.addColorStop(0, nightVisionRed ? '#f87171' : b.color);
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius * 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = nightVisionRed ? '#fecaca' : b.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();

        if (showLabels) {
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = 'rgba(0,0,0,0.9)';
          ctx.shadowBlur = 5;
          ctx.fillText(isFr ? b.nameFr : b.nameAr, p.x, p.y - radius - 8);
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [bodies, constellationPairs, deepStars, isFr, nightVisionRed, showLabels, showLines]);

  return (
    <div className="p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isFr ? 'Retour' : 'العودة لخريطة السماء'}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void enableGyroscope()}
            className="min-h-[40px] px-3.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: gyroActive ? '#10b981' : '#0ea5e9',
              color: '#04121f',
            }}
          >
            <Navigation className="w-4 h-4" />
            <span>
              {gyroActive
                ? 'الجيرسكوب نشط · وجّه هاتفك للسماء'
                : 'تفعيل الجيرسكوب والتوجيه الحي'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setShowLines((v) => !v)}
            className="min-h-[40px] px-3 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 inline me-1" />
            {showLines ? 'الخطوط: مفعلة' : 'الخطوط: مخفية'}
          </button>
          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className="min-h-[40px] px-3 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15 cursor-pointer"
          >
            {showLabels ? 'الأسماء: ظاهرة' : 'الأسماء: مخفية'}
          </button>
        </div>
      </div>

      {/* Live AR Sky Viewport */}
      <div
        onPointerDown={(e) => {
          dragRef.current = {
            active: true,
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
          targetAzRef.current = normalizeDeg360(dragRef.current.az - dx * 0.28);
          targetAltRef.current = Math.max(-15, Math.min(89, dragRef.current.alt + dy * 0.24));
        }}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        onPointerLeave={() => {
          dragRef.current.active = false;
        }}
        className="relative w-full h-[380px] sm:h-[460px] rounded-3xl overflow-hidden border border-sky-400/40 shadow-2xl touch-none cursor-grab active:cursor-grabbing select-none"
      >
        <canvas ref={canvasRef} className="w-full h-full block" />

        {/* Center Target Crosshair Reticle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2"
        >
          <Crosshair
            className="w-10 h-10 opacity-80"
            style={{ color: lockedBody ? '#fbbf24' : '#7dd3fc' }}
          />
          {lockedBody && (
            <span className="px-3 py-1 rounded-full bg-black/70 border border-amber-400/60 text-amber-200 text-xs font-extrabold whitespace-nowrap">
              {isFr ? lockedBody.nameFr : lockedBody.nameAr}
            </span>
          )}
        </div>

        {/* Live Telemetry HUD */}
        <div className="pointer-events-none absolute top-3 inset-x-3 flex items-center justify-between text-[11px] font-bold text-white">
          <span className="px-3 py-1 rounded-full bg-black/55 border border-white/15 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-sky-300" />
            <span>
              {azToCardinalAr(headingAz)} · {formatDigits(headingAz)}°
            </span>
          </span>
          <span className="px-3 py-1 rounded-full bg-black/55 border border-white/15 tabular-nums">
            الارتفاع: {formatDigits(pitchAlt)}° · {cityLabel}
          </span>
        </div>

        {/* Status tip at bottom */}
        <div className="pointer-events-none absolute bottom-3 inset-x-3 flex items-center justify-between text-[11px] text-sky-100/90">
          <span className="px-3 py-1 rounded-full bg-black/55">
            {gyroStatus === 'active'
              ? 'وجّه هاتفك لأي جهة في السماء لرؤية النجوم الحقيقية مكانها'
              : gyroStatus === 'denied'
                ? 'تم رفض إذن الجيرسكوب — يمكنك السحب باللمس لتوجيه السماء'
                : gyroStatus === 'unsupported'
                  ? 'جهازك لا يدعم الجيرسكوب حالياً — استخدم السحب باللمس'
                  : 'اضغط «تفعيل الجيرسكوب» أو اسحب الشاشة بإصبعك للتوجيه'}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              targetAzRef.current = 180;
              targetAltRef.current = 32;
            }}
            className="pointer-events-auto p-1.5 rounded-full bg-black/55 border border-white/20 text-white cursor-pointer"
            title="إعادة التوجيه"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Locked Celestial Body Info Card */}
      <div className="rounded-2xl border border-sky-400/25 bg-slate-900/75 p-4 text-sm space-y-1.5">
        {lockedBody ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-extrabold text-amber-300 text-base">
                {isFr ? lockedBody.nameFr : lockedBody.nameAr}
              </h3>
              <span className="text-[11px] font-bold text-sky-300">
                السمت {formatDigits(Math.round(lockedBody.azDeg))}° · الارتفاع{' '}
                {formatDigits(Math.round(lockedBody.altDeg))}°
              </span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">
              {isFr ? lockedBody.arabicLoreFr : lockedBody.arabicLoreAr}
            </p>
          </>
        ) : (
          <p className="text-xs text-slate-300">
            وجّه المؤشر (علامة +) نحو أي نجم أو كوكب أو القمر لعرض اسمه ومعلوماته الفلكية الفورية.
            الإحداثيات الحالية: {formatDigits(lat.toFixed(2))}° شمال · {formatDigits(lng.toFixed(2))}° شرق.
          </p>
        )}
      </div>
    </div>
  );
};
