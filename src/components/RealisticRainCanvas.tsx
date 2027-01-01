import React, { useEffect, useRef } from 'react';

interface RealisticRainCanvasProps {
  intensity?: 'light' | 'normal' | 'heavy';
  windDeg?: number;
  className?: string;
}

interface Drop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
  width: number;
  depth: number;
}

interface Splash {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

/**
 * Physics-driven Canvas2D optical rainfall simulation.
 * Renders 3 depth planes (distant mist streaks, mid-plane clear rain, close fast bright drops)
 * with realistic slant angle, gravity fall speed, and delicate horizon impact ripples.
 */
export const RealisticRainCanvas: React.FC<RealisticRainCanvasProps> = ({
  intensity = 'normal',
  windDeg = 12,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const dropCount = intensity === 'heavy' ? 170 : intensity === 'light' ? 68 : 118;
    const windRad = (windDeg * Math.PI) / 180;
    const sinW = Math.sin(windRad);
    const cosW = Math.cos(windRad);

    const makeDrop = (randomY = false): Drop => {
      const depth = Math.random(); // 0 = far, 1 = close
      const speed = 420 + depth * 660;
      return {
        x: Math.random() * (width + 180) - 90,
        y: randomY ? Math.random() * height : -40 - Math.random() * height * 0.35,
        len: 12 + depth * 28,
        speed,
        alpha: 0.14 + depth * 0.42,
        width: 0.65 + depth * 1.15,
        depth,
      };
    };

    const drops: Drop[] = Array.from({ length: dropCount }, () => makeDrop(true));
    const splashes: Splash[] = [];
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // Subtle atmospheric cool rain mist veil near lower horizon
      const mist = ctx.createLinearGradient(0, height * 0.62, 0, height);
      mist.addColorStop(0, 'rgba(203, 213, 225, 0)');
      mist.addColorStop(1, intensity === 'heavy' ? 'rgba(203, 213, 225, 0.18)' : 'rgba(203, 213, 225, 0.1)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, height * 0.62, width, height * 0.38);

      ctx.lineCap = 'round';
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        d.x -= d.speed * sinW * dt;
        d.y += d.speed * cosW * dt;

        const x2 = d.x - d.len * sinW;
        const y2 = d.y + d.len * cosW;

        const grad = ctx.createLinearGradient(d.x, d.y, x2, y2);
        grad.addColorStop(0, `rgba(226, 238, 255, 0)`);
        grad.addColorStop(0.55, `rgba(226, 238, 255, ${d.alpha * 0.65})`);
        grad.addColorStop(1, `rgba(255, 255, 255, ${d.alpha})`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = d.width;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        if (d.y > height * (0.86 + d.depth * 0.14)) {
          if (d.depth > 0.52 && splashes.length < 40 && Math.random() < 0.45) {
            splashes.push({
              x: d.x,
              y: height * (0.88 + Math.random() * 0.1),
              r: 1,
              maxR: 5 + d.depth * 8,
              alpha: 0.35 + d.depth * 0.25,
            });
          }
          drops[i] = makeDrop(false);
        } else if (d.x < -120) {
          d.x = width + 60;
        }
      }

      // Delicate courtyard / horizon splash ripples
      for (let i = splashes.length - 1; i >= 0; i--) {
        const s = splashes[i];
        s.r += 26 * dt;
        s.alpha -= 1.25 * dt;
        if (s.alpha <= 0 || s.r >= s.maxR) {
          splashes.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(226, 240, 255, ${s.alpha})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, s.r, s.r * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [intensity, windDeg]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 w-full h-full ${className}`}
    />
  );
};
