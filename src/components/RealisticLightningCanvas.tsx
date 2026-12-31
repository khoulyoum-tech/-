import React, { useEffect, useRef } from 'react';

interface RealisticLightningCanvasProps {
  className?: string;
  intervalMs?: number;
  intensity?: 'subtle' | 'normal' | 'dramatic';
}

interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  alpha: number;
}

function generateBoltSegments(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  width: number,
  alpha: number,
  depth: number,
  out: Segment[]
): void {
  const dx = endX - startX;
  const dy = endY - startY;
  const dist = Math.hypot(dx, dy);
  if (depth <= 0 || dist < 12) {
    out.push({ x1: startX, y1: startY, x2: endX, y2: endY, width, alpha });
    return;
  }

  const steps = Math.max(4, Math.min(9, Math.floor(dist / 22)));
  let px = startX;
  let py = startY;
  const jitterScale = dist * (depth === 2 ? 0.14 : 0.18);

  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const isEnd = i === steps;
    const nx = isEnd ? endX : startX + dx * t + (Math.random() - 0.5) * jitterScale * Math.sin(t * Math.PI);
    const ny = isEnd ? endY : startY + dy * t + (Math.random() - 0.5) * jitterScale * 0.35;
    out.push({
      x1: px,
      y1: py,
      x2: nx,
      y2: ny,
      width: Math.max(0.28, width * (1 - t * 0.36)),
      alpha,
    });

    // Organic side forks sprouting from stepped leaders
    if (!isEnd && i >= 1 && i <= steps - 1 && Math.random() < (depth === 2 ? 0.38 : 0.24)) {
      const branchLen = dist * (0.28 + Math.random() * 0.26) * (1 - t * 0.35);
      const angle = Math.atan2(dy, dx) + (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.55);
      generateBoltSegments(
        nx,
        ny,
        nx + Math.cos(angle) * branchLen,
        ny + Math.sin(angle) * branchLen,
        Math.max(0.22, width * 0.48),
        alpha * 0.65,
        depth - 1,
        out
      );
    }

    px = nx;
    py = ny;
  }
}

/**
 * Procedural atmospheric branching fork-lightning canvas with cloud-sheet
 * illumination and irregular natural double-strike bursts.
 */
export const RealisticLightningCanvas: React.FC<RealisticLightningCanvasProps> = ({
  className = '',
  intervalMs = 5400,
  intensity = 'normal',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let disposed = false;
    let width = 320;
    let height = 220;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    let activeSegments: Segment[] = [];
    let cloudFlashX = width * 0.5;
    let cloudFlashY = height * 0.12;
    let strikeAge = 999;
    let strikeDuration = 0.6;
    let doubleStrikePending = false;
    let nextStrikeAt = performance.now() + 900 + Math.random() * 1400;
    let lastTs = performance.now();

    const triggerStrike = (reuseCloud = false) => {
      activeSegments = [];
      const baseX = reuseCloud ? cloudFlashX : width * (0.18 + Math.random() * 0.64);
      const baseY = -4;
      const endX = Math.max(width * 0.08, Math.min(width * 0.92, baseX + (Math.random() - 0.5) * width * 0.36));
      const endY = height * (0.58 + Math.random() * 0.36);
      cloudFlashX = baseX;
      cloudFlashY = height * (0.06 + Math.random() * 0.14);

      const coreW = intensity === 'dramatic' ? 0.95 : intensity === 'subtle' ? 0.55 : 0.72;
      generateBoltSegments(baseX, baseY, endX, endY, coreW, 1, 2, activeSegments);
      strikeAge = 0;
      strikeDuration = 0.38 + Math.random() * 0.22;
      doubleStrikePending = !reuseCloud && Math.random() < 0.45;
    };

    const maxFlash = intensity === 'dramatic' ? 0.28 : intensity === 'subtle' ? 0.13 : 0.19;

    const frame = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.08, (now - lastTs) / 1000);
      lastTs = now;

      ctx.clearRect(0, 0, width, height);

      if (now >= nextStrikeAt) {
        triggerStrike(false);
        nextStrikeAt = now + intervalMs * (0.65 + Math.random() * 0.85);
      }

      if (strikeAge < strikeDuration) {
        strikeAge += dt;
        const p = strikeAge / strikeDuration;

        // Flickering natural ionization envelope
        const flicker =
          p < 0.12
            ? Math.sin((p / 0.12) * Math.PI * 0.5)
            : p < 0.22
              ? 0.42
              : p < 0.35
                ? 0.92
                : Math.pow(Math.max(0, 1 - (p - 0.35) / 0.65), 2.1);

        // Cloud sheet volumetric ambient illumination
        const cloudGrad = ctx.createRadialGradient(
          cloudFlashX,
          cloudFlashY,
          8,
          cloudFlashX,
          cloudFlashY,
          Math.max(width, height) * 0.72
        );
        cloudGrad.addColorStop(0, `rgba(224, 242, 254, ${(maxFlash * flicker * 0.88).toFixed(3)})`);
        cloudGrad.addColorStop(0.32, `rgba(147, 197, 253, ${(maxFlash * flicker * 0.4).toFixed(3)})`);
        cloudGrad.addColorStop(1, 'rgba(30, 58, 138, 0)');
        ctx.fillStyle = cloudGrad;
        ctx.fillRect(0, 0, width, height);

        // Subtle screen glow haze
        ctx.fillStyle = `rgba(219, 234, 254, ${(maxFlash * flicker * 0.14).toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);

        // Pass 1: delicate diffused indigo-blue atmospheric corona
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const s of activeSegments) {
          ctx.strokeStyle = `rgba(96, 165, 250, ${(s.alpha * flicker * 0.24).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.9, s.width * 2.8);
          ctx.beginPath();
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(s.x2, s.y2);
          ctx.stroke();
        }

        // Pass 2: inner electric cyan plasma glow
        for (const s of activeSegments) {
          ctx.strokeStyle = `rgba(186, 230, 253, ${(s.alpha * flicker * 0.58).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.5, s.width * 1.35);
          ctx.beginPath();
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(s.x2, s.y2);
          ctx.stroke();
        }

        // Pass 3: crisp ultra-thin hot-white filament core
        for (const s of activeSegments) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${(s.alpha * Math.min(1, flicker * 1.05)).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.32, s.width * 0.65);
          ctx.beginPath();
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(s.x2, s.y2);
          ctx.stroke();
        }

        if (doubleStrikePending && strikeAge >= strikeDuration * 0.72) {
          doubleStrikePending = false;
          triggerStrike(true);
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [intervalMs, intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
};
