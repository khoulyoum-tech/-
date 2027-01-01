import React from 'react';
import { AdhanWallpaperItem } from '../types';
import { RealisticCloudsLayer } from './RealisticCloudsLayer';
import { RealisticRainCanvas } from './RealisticRainCanvas';
import makkahNightImg from '../assets/images/adhan_makkah_night_1798617123528.jpg';
import madinahDawnImg from '../assets/images/adhan_madinah_dawn_1798617123712.jpg';
import maghribSunsetImg from '../assets/images/adhan_maghrib_sunset_1798617124607.jpg';
import rainCourtyardImg from '../assets/images/adhan_rain_courtyard_1798617125756.jpg';
import alAqsaDawnImg from '../assets/images/adhan_al_aqsa_dawn_1798761414331.jpg';
import blueMosqueEveningImg from '../assets/images/adhan_blue_mosque_evening_1798761414377.jpg';

export type LiveAdhanSceneId =
  | 'night_makkah'
  | 'dawn_madinah'
  | 'sunset_maghrib'
  | 'rain_courtyard'
  | 'al_aqsa_dawn'
  | 'blue_mosque_evening';

export const LIVE_ADHAN_SCENE_STORAGE_KEY = 'maalem_adhan_live_scene';

export interface LiveAdhanScene {
  id: LiveAdhanSceneId;
  labelAr: string;
  labelFr: string;
  labelEn: string;
  imageUrl: string;
  scrimTop: string;
  scrimBottom: string;
  glowColor: string;
  mode: 'night' | 'dawn' | 'sunset' | 'rain';
}

export const LIVE_ADHAN_SCENES: LiveAdhanScene[] = [
  {
    id: 'night_makkah',
    labelAr: 'الحرم المكي ليلاً',
    labelFr: 'La Mecque · Nuit',
    labelEn: 'Makkah Night',
    imageUrl: makkahNightImg,
    scrimTop: 'rgba(6, 12, 26, 0.44)',
    scrimBottom: 'rgba(6, 12, 24, 0.84)',
    glowColor: 'rgba(251, 191, 36, 0.3)',
    mode: 'night',
  },
  {
    id: 'dawn_madinah',
    labelAr: 'النبوي عند الفجر',
    labelFr: 'Médine · Fajr',
    labelEn: 'Madinah Fajr',
    imageUrl: madinahDawnImg,
    scrimTop: 'rgba(10, 22, 38, 0.36)',
    scrimBottom: 'rgba(9, 18, 30, 0.8)',
    glowColor: 'rgba(253, 186, 116, 0.34)',
    mode: 'dawn',
  },
  {
    id: 'al_aqsa_dawn',
    labelAr: 'المسجد الأقصى · الفجر الذهبي',
    labelFr: 'Al-Aqsa · Aube dorée',
    labelEn: 'Al-Aqsa Golden Dawn',
    imageUrl: alAqsaDawnImg,
    scrimTop: 'rgba(8, 18, 34, 0.32)',
    scrimBottom: 'rgba(8, 14, 24, 0.82)',
    glowColor: 'rgba(253, 210, 110, 0.36)',
    mode: 'dawn',
  },
  {
    id: 'blue_mosque_evening',
    labelAr: 'ساعة المساء العثماني',
    labelFr: 'Mosquée · Heure bleue',
    labelEn: 'Blue Hour Mosque',
    imageUrl: blueMosqueEveningImg,
    scrimTop: 'rgba(6, 12, 28, 0.38)',
    scrimBottom: 'rgba(6, 10, 22, 0.84)',
    glowColor: 'rgba(251, 178, 56, 0.32)',
    mode: 'night',
  },
  {
    id: 'sunset_maghrib',
    labelAr: 'المغرب والغروب',
    labelFr: 'Coucher · Maghrib',
    labelEn: 'Maghrib Sunset',
    imageUrl: maghribSunsetImg,
    scrimTop: 'rgba(18, 12, 16, 0.34)',
    scrimBottom: 'rgba(12, 10, 14, 0.82)',
    glowColor: 'rgba(245, 158, 11, 0.36)',
    mode: 'sunset',
  },
  {
    id: 'rain_courtyard',
    labelAr: 'المسجد تحت المطر',
    labelFr: 'Cour sous la pluie',
    labelEn: 'Courtyard Rain',
    imageUrl: rainCourtyardImg,
    scrimTop: 'rgba(8, 16, 28, 0.4)',
    scrimBottom: 'rgba(6, 12, 20, 0.86)',
    glowColor: 'rgba(147, 197, 253, 0.28)',
    mode: 'rain',
  },
];

export function loadSavedLiveAdhanSceneId(): LiveAdhanSceneId {
  try {
    const saved = localStorage.getItem(LIVE_ADHAN_SCENE_STORAGE_KEY);
    if (
      saved === 'night_makkah' ||
      saved === 'dawn_madinah' ||
      saved === 'sunset_maghrib' ||
      saved === 'rain_courtyard' ||
      saved === 'al_aqsa_dawn' ||
      saved === 'blue_mosque_evening'
    ) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'night_makkah';
}

export function getLiveAdhanScene(id?: LiveAdhanSceneId | string | null): LiveAdhanScene {
  return LIVE_ADHAN_SCENES.find((s) => s.id === id) ?? LIVE_ADHAN_SCENES[0];
}

interface AdhanAnimatedBackdropProps {
  styleType?: AdhanWallpaperItem['animationStyle'];
  accentColor?: string;
  compact?: boolean;
  sceneId?: LiveAdhanSceneId;
  hidePhotoLayer?: boolean;
}

const LIVE_STARS = [
  { id: 's1', top: '9%', left: '14%', size: 2.5, delay: 0.2, dur: 2.8 },
  { id: 's2', top: '16%', left: '34%', size: 2, delay: 1.1, dur: 3.4 },
  { id: 's3', top: '7%', left: '58%', size: 3, delay: 0.6, dur: 2.4 },
  { id: 's4', top: '21%', left: '78%', size: 2, delay: 1.8, dur: 3.1 },
  { id: 's5', top: '12%', left: '88%', size: 2.5, delay: 0.9, dur: 2.9 },
  { id: 's6', top: '25%', left: '22%', size: 1.8, delay: 2.2, dur: 3.6 },
  { id: 's7', top: '5%', left: '44%', size: 2, delay: 1.5, dur: 2.7 },
  { id: 's8', top: '19%', left: '65%', size: 2.4, delay: 0.4, dur: 3.3 },
];

const LANTERN_MOTES = [
  { id: 'm1', left: '12%', bottom: '8%', size: 4, delay: 0, dur: 9 },
  { id: 'm2', left: '28%', bottom: '12%', size: 5, delay: 2.1, dur: 11 },
  { id: 'm3', left: '46%', bottom: '6%', size: 3.5, delay: 4.3, dur: 10 },
  { id: 'm4', left: '64%', bottom: '10%', size: 4.5, delay: 1.5, dur: 12 },
  { id: 'm5', left: '78%', bottom: '14%', size: 3.5, delay: 3.4, dur: 9.5 },
  { id: 'm6', left: '89%', bottom: '7%', size: 4, delay: 5.2, dur: 10.5 },
];

/**
 * Photorealistic living atmospheric cinema layer for the Adhan & mosque screens.
 * Combines slow Ken Burns camera motion, real photographic drifting white smoke-clouds,
 * twinkling night stars, volumetric sweeping sunbeams, rising lantern bokeh motes,
 * distant gliding birds at dawn/sunset, and crisp optical rain streaks.
 */
export const AdhanAnimatedBackdrop: React.FC<AdhanAnimatedBackdropProps> = ({
  styleType,
  compact = false,
  sceneId,
  hidePhotoLayer = false,
}) => {
  const resolvedScene = sceneId
    ? getLiveAdhanScene(sceneId)
    : styleType === 'rain'
      ? getLiveAdhanScene('rain_courtyard')
      : styleType === 'aurora' || styleType === 'motes'
        ? getLiveAdhanScene('al_aqsa_dawn')
        : styleType === 'petals' || styleType === 'clouds'
          ? getLiveAdhanScene('sunset_maghrib')
          : getLiveAdhanScene('night_makkah');

  const cloudVariant =
    resolvedScene.mode === 'rain'
      ? 'storm'
      : resolvedScene.mode === 'night'
        ? 'night'
        : 'sky';

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden select-none"
    >
      <style>{`
        @keyframes zad-star-twinkle {
          0%, 100% { opacity: 0.25; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.3); }
        }
        @keyframes zad-mote-rise {
          0% { opacity: 0; transform: translate3d(0, 0, 0) scale(0.7); }
          18% { opacity: 0.85; }
          82% { opacity: 0.45; }
          100% { opacity: 0; transform: translate3d(18px, -42vh, 0) scale(1.15); }
        }
        @keyframes zad-sunbeam-sweep {
          0%, 100% { opacity: 0.16; transform: rotate(-18deg) translate3d(-12%, 0, 0); }
          50% { opacity: 0.34; transform: rotate(-14deg) translate3d(10%, 0, 0); }
        }
        @keyframes zad-birds-glide {
          0% { transform: translate3d(-18vw, 4px, 0); }
          50% { transform: translate3d(48vw, -10px, 0); }
          100% { transform: translate3d(115vw, -2px, 0); }
        }
      `}</style>

      {!hidePhotoLayer && (
        <img
          src={resolvedScene.imageUrl}
          alt=""
          className="absolute inset-0 w-full h-full object-cover adhan-live-kb"
        />
      )}

      {/* Distant high-altitude clouds drifting calmly in the upper sky without obscuring minarets or domes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[28%] overflow-hidden"
        style={{
          maskImage:
            'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 100%)',
          WebkitMaskImage:
            'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0) 100%)',
        }}
      >
        <RealisticCloudsLayer
          variant={cloudVariant}
          density={compact ? 'light' : 'normal'}
          speedFactor={resolvedScene.mode === 'rain' ? 0.9 : 0.65}
          skyOnly
          distant
        />
      </div>

      {/* Night twinkling starfield */}
      {resolvedScene.mode === 'night' && (
        <div className="absolute inset-x-0 top-0 h-[42%]">
          {LIVE_STARS.map((s) => (
            <span
              key={s.id}
              className="absolute rounded-full bg-amber-100"
              style={{
                top: s.top,
                left: s.left,
                width: `${s.size}px`,
                height: `${s.size}px`,
                boxShadow: '0 0 8px rgba(254, 243, 199, 0.9)',
                animation: `zad-star-twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* Sweeping volumetric golden sunbeams for dawn & sunset mosques */}
      {(resolvedScene.mode === 'dawn' || resolvedScene.mode === 'sunset') && (
        <>
          <div
            className="absolute -top-[20%] left-[8%] w-[46%] h-[110%]"
            style={{
              background:
                'linear-gradient(180deg, rgba(254, 224, 150, 0.34) 0%, rgba(251, 191, 36, 0.1) 46%, transparent 78%)',
              mixBlendMode: 'screen',
              filter: 'blur(18px)',
              animation: 'zad-sunbeam-sweep 12s ease-in-out infinite',
            }}
          />
          {!compact && (
            <div
              className="absolute top-[18%] left-0 flex items-center gap-3 opacity-65"
              style={{ animation: 'zad-birds-glide 24s linear -4s infinite' }}
            >
              <svg width="24" height="10" viewBox="0 0 24 10" fill="none">
                <path d="M1 7 C5 1 9 2 12 6 C15 2 19 1 23 7" stroke="#1E1B18" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <svg width="16" height="8" viewBox="0 0 24 10" fill="none" className="-mt-3">
                <path d="M1 7 C5 1 9 2 12 6 C15 2 19 1 23 7" stroke="#1E1B18" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <svg width="19" height="9" viewBox="0 0 24 10" fill="none" className="mt-2">
                <path d="M1 7 C5 1 9 2 12 6 C15 2 19 1 23 7" stroke="#1E1B18" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
          )}
        </>
      )}

      {/* Volumetric breathing atmospheric light layer */}
      <div
        className="absolute -inset-[12%] adhan-live-light"
        style={{
          background: `radial-gradient(ellipse 64% 54% at 50% 34%, ${resolvedScene.glowColor} 0%, transparent 68%)`,
          mixBlendMode: 'screen',
        }}
      />

      {/* Rising warm courtyard lantern light motes */}
      {resolvedScene.mode !== 'rain' && (
        <div className="absolute inset-0 overflow-hidden">
          {LANTERN_MOTES.map((m) => (
            <span
              key={m.id}
              className="absolute rounded-full"
              style={{
                left: m.left,
                bottom: m.bottom,
                width: `${m.size}px`,
                height: `${m.size}px`,
                backgroundColor:
                  resolvedScene.mode === 'night' ? '#FDE68A' : '#FFFBEB',
                boxShadow: '0 0 10px rgba(251, 191, 36, 0.85)',
                animation: `zad-mote-rise ${m.dur}s ease-in-out ${m.delay}s infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* Physics-driven optical rainfall with courtyard splash ripples */}
      {resolvedScene.mode === 'rain' && (
        <RealisticRainCanvas
          intensity={compact ? 'light' : 'normal'}
          windDeg={13}
        />
      )}

      {/* Measured contrast scrim so white/gold typography stays >= 4.5:1 legible */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, ${resolvedScene.scrimTop} 0%, rgba(6, 12, 22, 0.22) 42%, ${resolvedScene.scrimBottom} 100%)`,
        }}
      />
    </div>
  );
};
