import React from 'react';
import { AdhanWallpaperItem } from '../types';
import makkahNightImg from '../assets/images/adhan_makkah_night_1798617123528.jpg';
import madinahDawnImg from '../assets/images/adhan_madinah_dawn_1798617123712.jpg';
import maghribSunsetImg from '../assets/images/adhan_maghrib_sunset_1798617124607.jpg';
import rainCourtyardImg from '../assets/images/adhan_rain_courtyard_1798617125756.jpg';

export type LiveAdhanSceneId =
  | 'night_makkah'
  | 'dawn_madinah'
  | 'sunset_maghrib'
  | 'rain_courtyard';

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
    scrimTop: 'rgba(6, 12, 26, 0.52)',
    scrimBottom: 'rgba(6, 12, 24, 0.88)',
    glowColor: 'rgba(251, 191, 36, 0.24)',
    mode: 'night',
  },
  {
    id: 'dawn_madinah',
    labelAr: 'النبوي عند الفجر',
    labelFr: 'Médine · Fajr',
    labelEn: 'Madinah Fajr',
    imageUrl: madinahDawnImg,
    scrimTop: 'rgba(10, 22, 38, 0.46)',
    scrimBottom: 'rgba(9, 18, 30, 0.84)',
    glowColor: 'rgba(253, 186, 116, 0.28)',
    mode: 'dawn',
  },
  {
    id: 'sunset_maghrib',
    labelAr: 'المغرب والغروب',
    labelFr: 'Coucher · Maghrib',
    labelEn: 'Maghrib Sunset',
    imageUrl: maghribSunsetImg,
    scrimTop: 'rgba(18, 12, 16, 0.42)',
    scrimBottom: 'rgba(12, 10, 14, 0.86)',
    glowColor: 'rgba(245, 158, 11, 0.30)',
    mode: 'sunset',
  },
  {
    id: 'rain_courtyard',
    labelAr: 'المسجد تحت المطر',
    labelFr: 'Cour sous la pluie',
    labelEn: 'Courtyard Rain',
    imageUrl: rainCourtyardImg,
    scrimTop: 'rgba(8, 16, 28, 0.48)',
    scrimBottom: 'rgba(6, 12, 20, 0.88)',
    glowColor: 'rgba(147, 197, 253, 0.22)',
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
      saved === 'rain_courtyard'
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

/**
 * Photorealistic live atmospheric cinema layer for the Adhan screen.
 * Replaces synthetic flat canvas shapes with slow Ken Burns mosque photography,
 * volumetric horizon breathing light, drifting atmospheric haze, and fine rain shimmer.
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
        ? getLiveAdhanScene('dawn_madinah')
        : styleType === 'petals' || styleType === 'clouds'
          ? getLiveAdhanScene('sunset_maghrib')
          : getLiveAdhanScene('night_makkah');

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden select-none"
    >
      {!hidePhotoLayer && (
        <img
          src={resolvedScene.imageUrl}
          alt=""
          className="absolute inset-0 w-full h-full object-cover adhan-live-kb"
        />
      )}

      {/* Volumetric breathing atmospheric light layer */}
      <div
        className="absolute -inset-[12%] adhan-live-light"
        style={{
          background: `radial-gradient(ellipse 62% 52% at 50% 34%, ${resolvedScene.glowColor} 0%, transparent 68%)`,
          mixBlendMode: 'screen',
        }}
      />

      {/* Soft drifting morning/evening horizon mist */}
      <div
        className="absolute inset-x-[-10%] bottom-[-8%] h-[58%] adhan-live-mist"
        style={{
          background:
            resolvedScene.mode === 'sunset'
              ? 'radial-gradient(ellipse 75% 45% at 50% 80%, rgba(251, 191, 36, 0.16) 0%, transparent 72%)'
              : resolvedScene.mode === 'dawn'
                ? 'radial-gradient(ellipse 75% 48% at 50% 78%, rgba(224, 242, 254, 0.18) 0%, transparent 72%)'
                : resolvedScene.mode === 'rain'
                  ? 'radial-gradient(ellipse 80% 50% at 50% 85%, rgba(148, 163, 184, 0.22) 0%, transparent 75%)'
                  : 'radial-gradient(ellipse 75% 45% at 50% 82%, rgba(251, 191, 36, 0.12) 0%, transparent 72%)',
        }}
      />

      {/* Subtle optical rainfall streaks only for the live rain scene */}
      {resolvedScene.mode === 'rain' && (
        <>
          <div
            className="absolute -inset-y-[25%] -inset-x-[15%] adhan-live-rain"
            style={{
              opacity: compact ? 0.22 : 0.34,
              backgroundImage:
                'repeating-linear-gradient(104deg, transparent 0px, transparent 22px, rgba(226, 238, 255, 0.42) 22.5px, transparent 23.5px, transparent 58px)',
              maskImage: 'linear-gradient(180deg, transparent 0%, black 18%, black 85%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(180deg, transparent 0%, black 18%, black 85%, transparent 100%)',
            }}
          />
          <div
            className="absolute -inset-y-[25%] -inset-x-[15%] adhan-live-rain-slow"
            style={{
              opacity: compact ? 0.14 : 0.22,
              backgroundImage:
                'repeating-linear-gradient(106deg, transparent 0px, transparent 39px, rgba(255, 255, 255, 0.36) 39.5px, transparent 40.5px, transparent 84px)',
              maskImage: 'linear-gradient(180deg, transparent 0%, black 22%, black 80%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(180deg, transparent 0%, black 22%, black 80%, transparent 100%)',
            }}
          />
        </>
      )}

      {/* Measured contrast scrim so white/gold typography stays >= 4.5:1 legible */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, ${resolvedScene.scrimTop} 0%, rgba(6, 12, 22, 0.28) 44%, ${resolvedScene.scrimBottom} 100%)`,
        }}
      />
    </div>
  );
};
