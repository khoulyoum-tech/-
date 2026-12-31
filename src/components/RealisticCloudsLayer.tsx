import React from 'react';

export interface RealisticCloudsLayerProps {
  variant?: 'sky' | 'night' | 'storm';
  density?: 'light' | 'normal' | 'rich';
  speedFactor?: number;
  className?: string;
}

interface CloudBankSpec {
  id: string;
  top: string;
  left: string;
  width: string;
  height: string;
  opacity: number;
  delaySec: number;
  baseDurationSec: number;
}

const CLOUD_BANKS: CloudBankSpec[] = [
  {
    id: 'c1',
    top: '-10%',
    left: '-8%',
    width: '54%',
    height: '46%',
    opacity: 0.72,
    delaySec: 0,
    baseDurationSec: 22,
  },
  {
    id: 'c2',
    top: '8%',
    left: '28%',
    width: '48%',
    height: '40%',
    opacity: 0.58,
    delaySec: -7,
    baseDurationSec: 26,
  },
  {
    id: 'c3',
    top: '-6%',
    left: '58%',
    width: '52%',
    height: '44%',
    opacity: 0.65,
    delaySec: -13,
    baseDurationSec: 24,
  },
  {
    id: 'c4',
    top: '28%',
    left: '4%',
    width: '42%',
    height: '32%',
    opacity: 0.42,
    delaySec: -4,
    baseDurationSec: 29,
  },
  {
    id: 'c5',
    top: '24%',
    left: '48%',
    width: '44%',
    height: '34%',
    opacity: 0.48,
    delaySec: -11,
    baseDurationSec: 25,
  },
];

export const RealisticCloudsLayer: React.FC<RealisticCloudsLayerProps> = ({
  variant = 'sky',
  density = 'normal',
  speedFactor = 1,
  className = '',
}) => {
  const safeSpeed = Math.max(0.25, speedFactor);
  const count = density === 'light' ? 2 : density === 'rich' ? 5 : 3;
  const banks = CLOUD_BANKS.slice(0, count);

  const puffGradient =
    variant === 'storm'
      ? 'radial-gradient(ellipse at 50% 35%, rgba(203, 213, 225, 0.42) 0%, rgba(71, 85, 105, 0.58) 45%, rgba(15, 23, 42, 0.08) 78%, transparent 100%)'
      : variant === 'night'
      ? 'radial-gradient(ellipse at 50% 35%, rgba(191, 219, 254, 0.28) 0%, rgba(100, 116, 139, 0.34) 48%, rgba(30, 41, 59, 0.06) 78%, transparent 100%)'
      : 'radial-gradient(ellipse at 50% 35%, rgba(255, 255, 255, 0.72) 0%, rgba(226, 232, 240, 0.42) 48%, rgba(255, 255, 255, 0.06) 78%, transparent 100%)';

  const secondaryWispGradient =
    variant === 'storm'
      ? 'radial-gradient(circle at 42% 45%, rgba(148, 163, 184, 0.45), rgba(30, 41, 59, 0.35) 55%, transparent 78%)'
      : variant === 'night'
      ? 'radial-gradient(circle at 42% 45%, rgba(148, 163, 184, 0.24), rgba(51, 65, 85, 0.22) 55%, transparent 78%)'
      : 'radial-gradient(circle at 42% 45%, rgba(255, 255, 255, 0.55), rgba(241, 245, 249, 0.22) 58%, transparent 80%)';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 overflow-hidden ${className}`}
    >
      {banks.map((cloud, index) => {
        const durationSec = Math.round((cloud.baseDurationSec / safeSpeed) * 10) / 10;
        const animClass = variant === 'storm' ? 'animate-weather-storm-cloud' : 'animate-hero-cloud';
        return (
          <div
            key={cloud.id}
            className={`absolute ${animClass}`}
            style={{
              top: cloud.top,
              left: cloud.left,
              width: cloud.width,
              height: cloud.height,
              opacity: cloud.opacity,
              animationDuration: `${durationSec}s`,
              animationDelay: `${cloud.delaySec}s`,
            }}
          >
            {/* Primary soft volumetric cumulus base */}
            <div
              className="absolute inset-0 rounded-full blur-xl"
              style={{ background: puffGradient }}
            />
            {/* Secondary sunlit/shaded upper crest */}
            <div
              className="absolute -top-[18%] left-[18%] w-[58%] h-[78%] rounded-full blur-lg"
              style={{ background: secondaryWispGradient }}
            />
            {index % 2 === 0 && (
              <div
                className="absolute top-[12%] right-[12%] w-[46%] h-[64%] rounded-full blur-lg"
                style={{ background: secondaryWispGradient }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};
