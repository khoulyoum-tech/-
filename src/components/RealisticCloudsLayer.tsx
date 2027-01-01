import React from 'react';
import cloudOneImg from '../assets/images/real_white_cloud_one_1798761397991.jpg';
import cloudTwoImg from '../assets/images/real_white_cloud_two_1798761397878.jpg';
import cloudThreeImg from '../assets/images/real_white_cloud_three_1798761413315.jpg';

export interface RealisticCloudsLayerProps {
  variant?: 'sky' | 'night' | 'storm';
  density?: 'light' | 'normal' | 'rich';
  speedFactor?: number;
  skyOnly?: boolean;
  distant?: boolean;
  className?: string;
}

interface CloudPhotoSpec {
  id: string;
  src: string;
  top: string;
  widthPct: number;
  minWidthPx: number;
  opacity: number;
  durationSec: number;
  delaySec: number;
  morphSec: number;
  flipX?: boolean;
  rotateDeg?: number;
  depth: 'far' | 'mid' | 'near';
}

const CLOUD_PHOTO_SPECS: CloudPhotoSpec[] = [
  {
    id: 'pc1',
    src: cloudThreeImg,
    top: '-8%',
    widthPct: 72,
    minWidthPx: 280,
    opacity: 0.92,
    durationSec: 46,
    delaySec: -6,
    morphSec: 13,
    depth: 'near',
  },
  {
    id: 'pc2',
    src: cloudTwoImg,
    top: '4%',
    widthPct: 78,
    minWidthPx: 300,
    opacity: 0.72,
    durationSec: 58,
    delaySec: -22,
    morphSec: 16,
    rotateDeg: -4,
    depth: 'far',
  },
  {
    id: 'pc3',
    src: cloudOneImg,
    top: '14%',
    widthPct: 58,
    minWidthPx: 240,
    opacity: 0.88,
    durationSec: 38,
    delaySec: -14,
    morphSec: 11,
    flipX: true,
    depth: 'mid',
  },
  {
    id: 'pc4',
    src: cloudThreeImg,
    top: '28%',
    widthPct: 68,
    minWidthPx: 260,
    opacity: 0.65,
    durationSec: 52,
    delaySec: -34,
    morphSec: 15,
    flipX: true,
    depth: 'far',
  },
  {
    id: 'pc5',
    src: cloudOneImg,
    top: '2%',
    widthPct: 62,
    minWidthPx: 250,
    opacity: 0.84,
    durationSec: 41,
    delaySec: -29,
    morphSec: 12,
    depth: 'near',
  },
  {
    id: 'pc6',
    src: cloudTwoImg,
    top: '22%',
    widthPct: 84,
    minWidthPx: 320,
    opacity: 0.58,
    durationSec: 64,
    delaySec: -9,
    morphSec: 18,
    flipX: true,
    rotateDeg: 3,
    depth: 'far',
  },
];

/**
 * Photorealistic drifting white vapor clouds layer.
 * Uses real high-resolution cloud photography isolated on pure black and composited
 * via `mix-blend-mode: screen` + soft radial feather mask so zero box edge appears
 * and clouds billow naturally like real white smoke across any sky backdrop.
 */
export const RealisticCloudsLayer: React.FC<RealisticCloudsLayerProps> = ({
  variant = 'sky',
  density = 'normal',
  speedFactor = 1,
  skyOnly = false,
  distant = false,
  className = '',
}) => {
  const safeSpeed = Math.max(0.25, speedFactor);
  const count = density === 'light' ? 3 : density === 'rich' ? 6 : 4;
  const specs = CLOUD_PHOTO_SPECS.slice(0, count);

  const imageFilter =
    variant === 'storm'
      ? 'brightness(0.58) contrast(1.38) grayscale(1)'
      : variant === 'night'
        ? 'brightness(0.76) contrast(1.28) sepia(0.16) hue-rotate(188deg) saturate(0.9)'
        : 'brightness(1.06) contrast(1.26) saturate(0.22)';

  const opacityScale = distant
    ? variant === 'night'
      ? 0.28
      : variant === 'storm'
        ? 0.42
        : 0.38
    : variant === 'night'
      ? 0.58
      : variant === 'storm'
        ? 0.74
        : 0.88;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 overflow-hidden ${className}`}
    >
      <style>{`
        @keyframes zad-real-cloud-drift {
          0% { transform: translate3d(-78%, 0px, 0); }
          100% { transform: translate3d(142%, 0px, 0); }
        }
        @keyframes zad-real-cloud-billow {
          0%, 100% { transform: scale(1) translateY(0px); }
          50% { transform: scale(1.06, 1.035) translateY(-5px); }
        }
      `}</style>
      {/* Subtle natural aerial perspective sky scattering haze */}
      <div
        className="absolute inset-x-0 top-0 h-[48%] pointer-events-none"
        style={{
          background:
            variant === 'storm'
              ? 'linear-gradient(180deg, rgba(15, 23, 42, 0.28) 0%, transparent 100%)'
              : variant === 'night'
                ? 'linear-gradient(180deg, rgba(30, 58, 138, 0.16) 0%, transparent 100%)'
                : 'linear-gradient(180deg, rgba(186, 230, 253, 0.18) 0%, transparent 100%)',
        }}
      />
      {specs.map((c, idx) => {
        const paceMul = distant ? 1.55 : 1;
        const duration = Math.round(((c.durationSec * paceMul) / safeSpeed) * 10) / 10;
        const zDepth = c.depth === 'near' ? 3 : c.depth === 'mid' ? 2 : 1;
        // Authentic atmospheric perspective: distant sky clouds stay soft and recessed behind architecture
        const depthFilter = distant
          ? `${imageFilter} blur(0.85px)`
          : c.depth === 'far'
            ? `${imageFilter} blur(0.6px)`
            : imageFilter;
        const resolvedTop = skyOnly
          ? `${distant ? -8 + (idx % 3) * 16 : -14 + (idx % 3) * 14}%`
          : c.top;
        const resolvedWidthPct = skyOnly
          ? Math.round(c.widthPct * (distant ? 0.44 : 0.62))
          : c.widthPct;
        const resolvedMinW = skyOnly
          ? Math.round(c.minWidthPx * (distant ? 0.52 : 0.68))
          : c.minWidthPx;
        return (
          <div
            key={c.id}
            style={{
              position: 'absolute',
              top: resolvedTop,
              left: 0,
              width: `${resolvedWidthPct}%`,
              minWidth: `${resolvedMinW}px`,
              zIndex: zDepth,
              opacity: c.opacity * opacityScale,
              mixBlendMode: distant ? 'lighten' : 'screen',
              willChange: 'transform',
              animation: `zad-real-cloud-drift ${duration}s linear ${c.delaySec}s infinite`,
            }}
          >
            <div
              style={{
                willChange: 'transform',
                animation: `zad-real-cloud-billow ${c.morphSec}s ease-in-out ${c.delaySec / 2}s infinite`,
              }}
            >
              <img
                src={c.src}
                alt=""
                draggable={false}
                className="w-full h-auto block select-none"
                style={{
                  filter: depthFilter,
                  transform: `${c.flipX ? 'scaleX(-1) ' : ''}${c.rotateDeg ? `rotate(${c.rotateDeg}deg)` : ''}`,
                  maskImage:
                    'radial-gradient(ellipse 46% 42% at 50% 50%, rgba(0,0,0,1) 54%, rgba(0,0,0,0) 100%)',
                  WebkitMaskImage:
                    'radial-gradient(ellipse 46% 42% at 50% 50%, rgba(0,0,0,1) 54%, rgba(0,0,0,0) 100%)',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
