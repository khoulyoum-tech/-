import React from 'react';

export interface RealisticCloudsLayerProps {
  variant?: 'sky' | 'night' | 'storm';
  density?: 'light' | 'normal' | 'rich';
  speedFactor?: number;
  className?: string;
}

interface CloudSpec {
  id: string;
  top: string;
  widthPx: number;
  opacity: number;
  durationSec: number;
  delaySec: number;
  scaleY: number;
  shape: 'cumulus_a' | 'cumulus_b' | 'cumulus_c';
  depth: 'far' | 'mid' | 'near';
}

const CLOUD_SPECS: CloudSpec[] = [
  { id: 'rc1', top: '4%', widthPx: 290, opacity: 0.92, durationSec: 34, delaySec: -4, scaleY: 1, shape: 'cumulus_a', depth: 'near' },
  { id: 'rc2', top: '16%', widthPx: 230, opacity: 0.84, durationSec: 46, delaySec: -18, scaleY: 0.94, shape: 'cumulus_b', depth: 'mid' },
  { id: 'rc3', top: '8%', widthPx: 340, opacity: 0.95, durationSec: 38, delaySec: -26, scaleY: 1.05, shape: 'cumulus_c', depth: 'near' },
  { id: 'rc4', top: '26%', widthPx: 195, opacity: 0.72, durationSec: 54, delaySec: -9, scaleY: 0.9, shape: 'cumulus_a', depth: 'far' },
  { id: 'rc5', top: '36%', widthPx: 270, opacity: 0.8, durationSec: 42, delaySec: -21, scaleY: 0.98, shape: 'cumulus_b', depth: 'mid' },
  { id: 'rc6', top: '19%', widthPx: 320, opacity: 0.88, durationSec: 49, delaySec: -33, scaleY: 1.02, shape: 'cumulus_c', depth: 'mid' },
];

const CloudSvg: React.FC<{
  shape: CloudSpec['shape'];
  variant: 'sky' | 'night' | 'storm';
  uid: string;
}> = ({ shape, variant, uid }) => {
  const palette =
    variant === 'storm'
      ? { top: '#94A3B8', mid: '#475569', base: '#1E293B', rim: '#CBD5E1', rimOp: 0.45 }
      : variant === 'night'
        ? { top: '#93C5FD', mid: '#3B5278', base: '#1E293B', rim: '#DBEAFE', rimOp: 0.35 }
        : { top: '#FFFFFF', mid: '#EEF4FA', base: '#CBD8E8', rim: '#FFFFFF', rimOp: 0.95 };

  const gradId = `cg-${uid}`;
  const shadowId = `cs-${uid}`;

  const paths: Record<CloudSpec['shape'], string> = {
    cumulus_a:
      'M44 92 C24 92 10 80 10 64 C10 50 20 39 34 37 C38 20 53 8 72 8 C87 8 100 16 106 28 C113 24 122 22 131 24 C147 26 160 39 162 55 C175 56 186 66 186 78 C186 86 177 92 164 92 Z',
    cumulus_b:
      'M36 92 C18 92 8 81 8 67 C8 55 17 45 29 43 C32 29 44 19 59 19 C69 19 78 23 84 30 C92 17 107 8 124 8 C147 8 166 25 169 47 C181 50 190 61 190 73 C190 84 180 92 166 92 Z',
    cumulus_c:
      'M40 94 C20 94 8 82 8 66 C8 52 19 41 33 39 C38 25 51 16 66 16 C75 16 83 19 89 24 C98 12 113 5 130 5 C154 5 174 22 178 44 C188 46 196 55 196 67 C196 82 184 94 166 94 Z',
  };

  const highlightPaths: Record<CloudSpec['shape'], string> = {
    cumulus_a:
      'M42 52 C43 32 56 18 74 18 C88 18 99 26 104 37 C113 31 124 30 133 33 C145 37 154 47 155 58 C134 62 110 60 85 57 C66 55 52 57 42 52 Z',
    cumulus_b:
      'M36 52 C39 36 50 26 63 26 C72 26 80 30 85 37 C94 23 109 16 125 16 C144 16 160 30 162 49 C140 54 114 53 89 51 C66 49 48 56 36 52 Z',
    cumulus_c:
      'M40 52 C45 34 57 23 71 23 C80 23 88 27 94 33 C103 20 116 13 132 13 C152 13 169 27 171 47 C146 53 118 52 92 49 C69 47 52 55 40 52 Z',
  };

  return (
    <svg
      viewBox="0 0 206 102"
      className="w-full h-auto block overflow-visible"
      style={{
        filter:
          variant === 'storm'
            ? 'drop-shadow(0 8px 14px rgba(15, 23, 42, 0.45))'
            : variant === 'night'
              ? 'drop-shadow(0 6px 14px rgba(2, 6, 23, 0.36))'
              : 'drop-shadow(0 8px 14px rgba(15, 42, 74, 0.14))',
      }}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.top} />
          <stop offset="62%" stopColor={palette.mid} />
          <stop offset="100%" stopColor={palette.base} />
        </linearGradient>
        <linearGradient id={shadowId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.rim} stopOpacity={palette.rimOp} />
          <stop offset="100%" stopColor={palette.rim} stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Crisp sculpted cumulus body */}
      <path d={paths[shape]} fill={`url(#${gradId})`} />
      {/* Sunlit crest lobes */}
      <path d={highlightPaths[shape]} fill={`url(#${shadowId})`} />
      {/* Flat atmospheric underside ridge for realistic cumulus volume */}
      <ellipse
        cx="102"
        cy="86"
        rx="68"
        ry="5.5"
        fill={palette.base}
        opacity={variant === 'sky' ? 0.38 : 0.45}
      />
    </svg>
  );
};

export const RealisticCloudsLayer: React.FC<RealisticCloudsLayerProps> = ({
  variant = 'sky',
  density = 'normal',
  speedFactor = 1,
  className = '',
}) => {
  const safeSpeed = Math.max(0.25, speedFactor);
  const count = density === 'light' ? 3 : density === 'rich' ? 6 : 4;
  const specs = CLOUD_SPECS.slice(0, count);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 overflow-hidden ${className}`}
    >
      <style>{`
        @keyframes zad-cloud-drift-ltr {
          0% { transform: translate3d(-38vw, 0px, 0); }
          100% { transform: translate3d(118vw, 0px, 0); }
        }
        @keyframes zad-cloud-bob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
      `}</style>
      {specs.map((c) => {
        const duration = Math.round((c.durationSec / safeSpeed) * 10) / 10;
        const zDepth = c.depth === 'near' ? 3 : c.depth === 'mid' ? 2 : 1;
        return (
          <div
            key={c.id}
            style={{
              position: 'absolute',
              top: c.top,
              left: 0,
              width: `${c.widthPx}px`,
              opacity: c.opacity,
              zIndex: zDepth,
              willChange: 'transform',
              animation: `zad-cloud-drift-ltr ${duration}s linear ${c.delaySec}s infinite`,
            }}
          >
            <div
              style={{
                transform: `scaleY(${c.scaleY})`,
                animation: `zad-cloud-bob ${c.depth === 'near' ? 7 : 9}s ease-in-out ${c.delaySec / 2}s infinite`,
              }}
            >
              <CloudSvg shape={c.shape} variant={variant} uid={`${variant}-${c.id}`} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
