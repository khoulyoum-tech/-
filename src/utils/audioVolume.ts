export type AudioVolumeChannel = 'notifications' | 'adhan' | 'quranAdhkar' | 'media';

export interface AudioVolumeSettings {
  masterVolume: number; // 0..100
  notificationsVolume: number; // 0..100 (Alerts, Alarms, Tasbeeh, Phone Tones)
  adhanVolume: number; // 0..100 (Muezzin recordings & Adhan synthesis)
  quranAdhkarVolume: number; // 0..100 (Mushaf Qaris & Dhikr recitations)
  mediaVolume: number; // 0..100 (Live TV & Radio Stations)
  isMuted: boolean;
}

const STORAGE_KEY = 'maalem_audio_volume_v1';

export const DEFAULT_AUDIO_VOLUME_SETTINGS: AudioVolumeSettings = {
  masterVolume: 90,
  notificationsVolume: 85,
  adhanVolume: 90,
  quranAdhkarVolume: 90,
  mediaVolume: 85,
  isMuted: false,
};

function clampPct(val: unknown, fallback: number): number {
  const num = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(100, Math.max(0, Math.round(num)));
}

function loadSettings(): AudioVolumeSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_AUDIO_VOLUME_SETTINGS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AUDIO_VOLUME_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AudioVolumeSettings>;
    return {
      masterVolume: clampPct(parsed.masterVolume, DEFAULT_AUDIO_VOLUME_SETTINGS.masterVolume),
      notificationsVolume: clampPct(
        parsed.notificationsVolume,
        DEFAULT_AUDIO_VOLUME_SETTINGS.notificationsVolume
      ),
      adhanVolume: clampPct(parsed.adhanVolume, DEFAULT_AUDIO_VOLUME_SETTINGS.adhanVolume),
      quranAdhkarVolume: clampPct(
        parsed.quranAdhkarVolume,
        DEFAULT_AUDIO_VOLUME_SETTINGS.quranAdhkarVolume
      ),
      mediaVolume: clampPct(parsed.mediaVolume, DEFAULT_AUDIO_VOLUME_SETTINGS.mediaVolume),
      isMuted: Boolean(parsed.isMuted),
    };
  } catch {
    return { ...DEFAULT_AUDIO_VOLUME_SETTINGS };
  }
}

let currentSettings: AudioVolumeSettings = loadSettings();
const listeners = new Set<(settings: AudioVolumeSettings) => void>();

function persistAndEmit(): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentSettings));
    }
  } catch {
    // ignore storage errors
  }
  listeners.forEach((cb) => cb(currentSettings));
}

export function getAudioVolumeSettings(): AudioVolumeSettings {
  return currentSettings;
}

export function updateAudioVolumeSettings(patch: Partial<AudioVolumeSettings>): AudioVolumeSettings {
  currentSettings = {
    masterVolume:
      patch.masterVolume !== undefined
        ? clampPct(patch.masterVolume, currentSettings.masterVolume)
        : currentSettings.masterVolume,
    notificationsVolume:
      patch.notificationsVolume !== undefined
        ? clampPct(patch.notificationsVolume, currentSettings.notificationsVolume)
        : currentSettings.notificationsVolume,
    adhanVolume:
      patch.adhanVolume !== undefined
        ? clampPct(patch.adhanVolume, currentSettings.adhanVolume)
        : currentSettings.adhanVolume,
    quranAdhkarVolume:
      patch.quranAdhkarVolume !== undefined
        ? clampPct(patch.quranAdhkarVolume, currentSettings.quranAdhkarVolume)
        : currentSettings.quranAdhkarVolume,
    mediaVolume:
      patch.mediaVolume !== undefined
        ? clampPct(patch.mediaVolume, currentSettings.mediaVolume)
        : currentSettings.mediaVolume,
    isMuted: patch.isMuted !== undefined ? Boolean(patch.isMuted) : currentSettings.isMuted,
  };
  persistAndEmit();
  return currentSettings;
}

export function resetAudioVolumeSettings(): AudioVolumeSettings {
  currentSettings = { ...DEFAULT_AUDIO_VOLUME_SETTINGS };
  persistAndEmit();
  return currentSettings;
}

export function subscribeAudioVolume(cb: (settings: AudioVolumeSettings) => void): () => void {
  listeners.add(cb);
  cb(currentSettings);
  return () => {
    listeners.delete(cb);
  };
}

export function getEffectiveVolume(channel: AudioVolumeChannel): number {
  if (currentSettings.isMuted) return 0;
  const master = currentSettings.masterVolume / 100;
  let channelPct = 100;
  switch (channel) {
    case 'notifications':
      channelPct = currentSettings.notificationsVolume;
      break;
    case 'adhan':
      channelPct = currentSettings.adhanVolume;
      break;
    case 'quranAdhkar':
      channelPct = currentSettings.quranAdhkarVolume;
      break;
    case 'media':
      channelPct = currentSettings.mediaVolume;
      break;
  }
  return Math.max(0, Math.min(1, master * (channelPct / 100)));
}
