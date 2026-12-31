import { AdhanMaqam, MuezzinEntry } from '../types';
import { getEffectiveVolume, subscribeAudioVolume } from './audioVolume';

export const ADHAN_LINES_REGULAR = [
  'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ',
  'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ',
  'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ',
  'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ',
  'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
  'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
  'حَيَّ عَلَى الصَّلَاةِ · حَيَّ عَلَى الصَّلَاةِ',
  'حَيَّ عَلَى الْفَلَاحِ · حَيَّ عَلَى الْفَلَاحِ',
  'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ',
  'لَا إِلَٰهَ إِلَّا اللَّهُ',
];

export const ADHAN_LINES_FAJR = [
  ...ADHAN_LINES_REGULAR.slice(0, 8),
  'الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ · الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ',
  ...ADHAN_LINES_REGULAR.slice(8),
];

function getAdhanStreamUrlForMuezzin(muezzin: MuezzinEntry): string {
  const rawUrl = muezzin.audioUrl;
  if (rawUrl.startsWith('/api/') || rawUrl.startsWith('data:')) {
    return rawUrl;
  }
  return `/api/anasheed/stream?url=${encodeURIComponent(rawUrl)}`;
}

export interface AdhanPlaybackState {
  playingMuezzinId: string | null;
  status: 'idle' | 'loading' | 'playing';
  lineIndex: number;
  mode: 'voice' | 'maqam';
  errorMsg: string | null;
}

let state: AdhanPlaybackState = {
  playingMuezzinId: null,
  status: 'idle',
  lineIndex: 0,
  mode: 'voice',
  errorMsg: null,
};

const listeners = new Set<(s: AdhanPlaybackState) => void>();

// Exclusive single-voice registry: guarantees at most ONE muezzin or synth can ever sound at once
let activeAudioEl: HTMLAudioElement | null = null;
const trackedAudios = new Set<HTMLAudioElement>();
const activeSynthNodes: Array<{ osc: OscillatorNode; gain: GainNode }> = [];

let sharedAudioCtx: AudioContext | null = null;
let lineIntervalId: number | null = null;
let stopTimeoutId: number | null = null;
let playbackGeneration = 0;
let keepAliveOsc: OscillatorNode | null = null;
let keepAliveGain: GainNode | null = null;

function killAudioElement(audio: HTMLAudioElement | null | undefined): void {
  if (!audio) return;
  audio.oncanplay = null;
  audio.oncanplaythrough = null;
  audio.onloadeddata = null;
  audio.onloadedmetadata = null;
  audio.onplaying = null;
  audio.onended = null;
  audio.onerror = null;
  try {
    audio.pause();
  } catch {
    // ignore
  }
  try {
    audio.currentTime = 0;
  } catch {
    // ignore
  }
  try {
    audio.removeAttribute('src');
    audio.load();
  } catch {
    // ignore
  }
  trackedAudios.delete(audio);
  if (activeAudioEl === audio) {
    activeAudioEl = null;
  }
}

function killAllAudioElements(): void {
  Array.from(trackedAudios).forEach((el) => killAudioElement(el));
  if (activeAudioEl) {
    killAudioElement(activeAudioEl);
  }
  activeAudioEl = null;
}

function killAllSynthNodes(): void {
  while (activeSynthNodes.length > 0) {
    const node = activeSynthNodes.pop();
    if (!node) continue;
    try {
      node.osc.stop();
    } catch {
      // ignore if already stopped/unstarted
    }
    try {
      node.osc.disconnect();
    } catch {
      // ignore
    }
    try {
      node.gain.disconnect();
    } catch {
      // ignore
    }
  }
}

function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
  }
  if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => undefined);
  }
  return sharedAudioCtx;
}

export function unlockAdhanAudioContext(): void {
  const ctx = getSharedAudioContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined);
    }
    const buffer = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // ignore WebAudio unlock error
  }
}

// Generate a valid 0.5-second silent PCM WAV data URL for reliable mobile background keep-alive
let cachedSilentWavUrl: string | null = null;
function getSilentKeepAliveWav(): string {
  if (cachedSilentWavUrl) return cachedSilentWavUrl;
  const sampleRate = 8000;
  const numSamples = 4000;
  const dataSize = numSamples;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i += 1) view.setUint8(offset + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);
  const bytes = new Uint8Array(buffer);
  bytes.fill(128, 44);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  cachedSilentWavUrl = `data:audio/wav;base64,${btoa(binary)}`;
  return cachedSilentWavUrl;
}
let keepAliveAudioEl: HTMLAudioElement | null = null;

export function startAdhanKeepAlive(): void {
  const ctx = getSharedAudioContext();
  if (ctx && !keepAliveOsc) {
    try {
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => undefined);
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1, ctx.currentTime);
      gain.gain.setValueAtTime(0.00001, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      keepAliveOsc = osc;
      keepAliveGain = gain;
    } catch {
      keepAliveOsc = null;
      keepAliveGain = null;
    }
  }
  if (typeof window !== 'undefined' && !keepAliveAudioEl) {
    try {
      const audio = new Audio(getSilentKeepAliveWav());
      audio.loop = true;
      audio.volume = 0.001;
      audio.preload = 'auto';
      audio.setAttribute('playsinline', 'true');
      void audio.play().catch(() => undefined);
      keepAliveAudioEl = audio;
    } catch {
      keepAliveAudioEl = null;
    }
  }
  if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: 'مراقبة مواقيت الصلاة والأذان',
        artist: 'أذكار المسلم',
        album: 'التشغيل في الخلفية مفعّل',
        artwork: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
      });
      navigator.mediaSession.playbackState = 'playing';
    } catch {
      // ignore MediaSession errors
    }
  }
}

export function stopAdhanKeepAlive(): void {
  try {
    keepAliveOsc?.stop();
    keepAliveOsc?.disconnect();
    keepAliveGain?.disconnect();
  } catch {
    // ignore
  }
  keepAliveOsc = null;
  keepAliveGain = null;
  if (keepAliveAudioEl) {
    try {
      keepAliveAudioEl.pause();
      keepAliveAudioEl.src = '';
    } catch {
      // ignore
    }
    keepAliveAudioEl = null;
  }
  if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
    try {
      navigator.mediaSession.playbackState = 'paused';
    } catch {
      // ignore
    }
  }
}

export function getAudioContextState(): 'running' | 'suspended' | 'closed' | 'unavailable' {
  const ctx = getSharedAudioContext();
  if (!ctx) return 'unavailable';
  if (ctx.state === 'running' || ctx.state === 'closed') return ctx.state;
  return 'suspended';
}

subscribeAudioVolume(() => {
  if (activeAudioEl) {
    const vol = getEffectiveVolume('adhan');
    activeAudioEl.volume = vol;
    activeAudioEl.muted = vol <= 0.001;
  }
});

function emit(patch: Partial<AdhanPlaybackState>) {
  state = { ...state, ...patch };
  listeners.forEach((cb) => cb(state));
}

export function subscribeAdhanAudio(cb: (s: AdhanPlaybackState) => void): () => void {
  listeners.add(cb);
  cb(state);
  return () => {
    listeners.delete(cb);
  };
}

export function stopAdhanPlayback(): void {
  playbackGeneration += 1;
  if (lineIntervalId !== null) {
    window.clearInterval(lineIntervalId);
    lineIntervalId = null;
  }
  if (stopTimeoutId !== null) {
    window.clearTimeout(stopTimeoutId);
    stopTimeoutId = null;
  }
  killAllAudioElements();
  killAllSynthNodes();
  emit({
    playingMuezzinId: null,
    status: 'idle',
    lineIndex: 0,
    errorMsg: null,
  });
}

// Semitone intervals from tonic per Maqam
const MAQAM_SCALES: Record<AdhanMaqam, number[]> = {
  Hijaz: [0, 1, 4, 5, 7, 8, 10, 12],
  Rast: [0, 2, 3.5, 5, 7, 9, 10.5, 12],
  Bayati: [0, 1.5, 3, 5, 7, 8, 10, 12],
  Saba: [0, 1.5, 3, 4, 7, 8, 10, 12],
  Nahawand: [0, 2, 3, 5, 7, 8, 11, 12],
  Maghrebi: [0, 2, 4, 5, 7, 9, 10, 12],
  Ajam: [0, 2, 4, 5, 7, 9, 11, 12],
};

const TIMBRE_BASE_HZ: Record<MuezzinEntry['timbre'], number> = {
  deep: 146.83,
  warm: 174.61,
  resonant: 196.0,
  bright: 220.0,
};

export function playPreAdhanChime(): void {
  const ctx = getSharedAudioContext();
  if (!ctx) return;
  const vol = getEffectiveVolume('adhan');
  if (vol <= 0.001) return;

  const notes = [392.0, 493.88, 587.33, 783.99];
  const now = ctx.currentTime;
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = now + idx * 0.16;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0005, start);
    gain.gain.linearRampToValueAtTime(Math.max(0.001, 0.14 * vol), start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.48);
  });
}

function playMaqamSynthesis(
  muezzin: MuezzinEntry,
  isFajr: boolean,
  remainingRepeats = 1,
  generationId = playbackGeneration
) {
  if (playbackGeneration !== generationId) return;
  killAllAudioElements();
  killAllSynthNodes();

  const ctx = getSharedAudioContext();
  if (!ctx) {
    emit({ playingMuezzinId: null, status: 'idle', errorMsg: 'محرك الصوت غير متاح.' });
    return;
  }

  const scale = MAQAM_SCALES[muezzin.maqam];
  const detuneRatio = 1 + ((muezzin.number % 11) - 5) * 0.018;
  const baseHz = TIMBRE_BASE_HZ[muezzin.timbre] * detuneRatio;

  const phraseVariants = [
    [0, 2, 3, 4, 3, 2, 1, 0, 4, 5, 4, 3, 2, 1, 0],
    [0, 1, 3, 4, 5, 4, 3, 2, 3, 4, 2, 1, 0],
    [0, 3, 4, 5, 6, 5, 4, 3, 2, 3, 1, 0],
    [0, 2, 4, 5, 4, 2, 3, 4, 3, 1, 2, 0],
  ];
  const phrasePattern = phraseVariants[muezzin.number % phraseVariants.length];
  const noteStepSec = 0.56 + (muezzin.number % 4) * 0.04;
  const lines = isFajr ? ADHAN_LINES_FAJR : ADHAN_LINES_REGULAR;
  const totalDurationMs = Math.min(lines.length * 1600, 14000);

  const vol = getEffectiveVolume('adhan');
  phrasePattern.forEach((degIdx, stepIdx) => {
    const semitones = scale[degIdx % scale.length];
    const freq = baseHz * Math.pow(2, semitones / 12);
    const start = ctx.currentTime + 0.08 + stepIdx * noteStepSec;
    const dur = noteStepSec * 0.92;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const harmonicGain = ctx.createGain();

    osc1.type = muezzin.timbre === 'deep' ? 'triangle' : 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, start);
    osc2.frequency.setValueAtTime(freq * 2, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(Math.max(0.0005, 0.14 * vol), start + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    harmonicGain.gain.setValueAtTime(0.25, start);

    osc1.connect(filter);
    osc2.connect(harmonicGain);
    harmonicGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + dur + 0.05);
    osc2.stop(start + dur + 0.05);

    activeSynthNodes.push({ osc: osc1, gain });
    activeSynthNodes.push({ osc: osc2, gain: harmonicGain });
  });

  emit({
    playingMuezzinId: muezzin.id,
    status: 'playing',
    lineIndex: 0,
    mode: 'maqam',
    errorMsg: vol <= 0.001 ? 'صوت الأذان مكتوم حالياً — ارفع مستوى صوت الأذان.' : null,
  });

  if (lineIntervalId !== null) window.clearInterval(lineIntervalId);
  lineIntervalId = window.setInterval(() => {
    if (playbackGeneration !== generationId) return;
    emit({
      lineIndex: (state.lineIndex + 1) % lines.length,
    });
  }, 1500);

  if (stopTimeoutId !== null) window.clearTimeout(stopTimeoutId);
  stopTimeoutId = window.setTimeout(() => {
    if (playbackGeneration !== generationId) return;
    if (remainingRepeats > 1) {
      if (lineIntervalId !== null) {
        window.clearInterval(lineIntervalId);
        lineIntervalId = null;
      }
      playMaqamSynthesis(muezzin, isFajr, remainingRepeats - 1, generationId);
    } else {
      stopAdhanPlayback();
    }
  }, totalDurationMs);
}

export async function startMuezzinAdhan(
  muezzin: MuezzinEntry,
  options: { isFajr: boolean; preferAuthenticVoice: boolean; repeatCount?: number; previewDurationMs?: number }
): Promise<void> {
  // Synchronously kill EVERY prior audio element & synth oscillator before starting the new voice
  stopAdhanPlayback();
  unlockAdhanAudioContext();
  const genId = playbackGeneration;
  const repeatsLeft = Math.max(1, Math.min(3, options.repeatCount ?? 1));
  const lines = options.isFajr ? ADHAN_LINES_FAJR : ADHAN_LINES_REGULAR;
  const previewMs =
    options.previewDurationMs && options.previewDurationMs > 0
      ? options.previewDurationMs
      : undefined;

  const initialVol = getEffectiveVolume('adhan');
  const mutedNotice =
    initialVol <= 0.001
      ? 'صوت الأذان مكتوم حالياً (0%) — اضغط «رفع صوت الأذان» أو ارفعه من الإعدادات.'
      : null;

  if (!options.preferAuthenticVoice) {
    playMaqamSynthesis(muezzin, options.isFajr, repeatsLeft, genId);
    if (mutedNotice) emit({ errorMsg: mutedNotice });
    if (previewMs) {
      if (stopTimeoutId !== null) window.clearTimeout(stopTimeoutId);
      stopTimeoutId = window.setTimeout(() => {
        if (playbackGeneration === genId) stopAdhanPlayback();
      }, previewMs);
    }
    return;
  }

  emit({
    playingMuezzinId: muezzin.id,
    status: 'loading',
    lineIndex: 0,
    mode: 'voice',
    errorMsg: mutedNotice,
  });

  const proxyUrl = getAdhanStreamUrlForMuezzin(muezzin);
  const directUrl = muezzin.audioUrl;
  const verifiedProxyFallback =
    '/api/anasheed/stream?url=' +
    encodeURIComponent('https://archive.org/download/athan2_202301/athan2.mp3');

  const candidateUrls = Array.from(
    new Set([proxyUrl, directUrl, verifiedProxyFallback])
  );

  let blockedByAutoplay = false;

  for (const url of candidateUrls) {
    if (playbackGeneration !== genId) {
      return;
    }

    // Ensure no stale element survives from a previous iteration
    killAllAudioElements();
    killAllSynthNodes();

    const audio = new Audio();
    audio.preload = 'auto';
    audio.setAttribute('playsinline', 'true');
    audio.src = url;
    audio.playbackRate = 1.0;
    const adhanVol = getEffectiveVolume('adhan');
    audio.volume = adhanVol;
    audio.muted = adhanVol <= 0.001;
    trackedAudios.add(audio);
    activeAudioEl = audio;

    try {
      await new Promise<void>((resolve, reject) => {
        let settled = false;
        const timer = window.setTimeout(() => {
          if (settled) return;
          settled = true;
          audio.oncanplay = null;
          audio.onplaying = null;
          audio.onerror = null;
          reject(new Error('STREAM_TIMEOUT'));
        }, 6500);

        const cleanupAttemptListeners = () => {
          window.clearTimeout(timer);
          audio.oncanplay = null;
          audio.onplaying = null;
          audio.onerror = null;
        };

        const finishOk = () => {
          if (settled) return;
          if (playbackGeneration !== genId) {
            settled = true;
            cleanupAttemptListeners();
            killAudioElement(audio);
            reject(new Error('SUPERSEDED'));
            return;
          }
          settled = true;
          cleanupAttemptListeners();
          resolve();
        };

        const finishErr = (err?: unknown) => {
          if (settled) return;
          settled = true;
          cleanupAttemptListeners();
          reject(err instanceof Error ? err : new Error('STREAM_ERROR'));
        };

        audio.onerror = () => finishErr();
        audio.onplaying = finishOk;

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              finishOk();
            })
            .catch((err) => {
              if (playbackGeneration !== genId) {
                finishErr(err);
                return;
              }
              if (err && (err as DOMException).name === 'NotAllowedError') {
                blockedByAutoplay = true;
                finishErr(err);
                return;
              }
              // Wait cleanly for buffered playback within the same attempt timer
              audio.oncanplay = () => {
                if (settled || playbackGeneration !== genId) return;
                audio.play().then(finishOk).catch(finishErr);
              };
            });
        }
      });

      if (playbackGeneration !== genId) {
        killAudioElement(audio);
        return;
      }

      // Lock strictly to this single winning audio element
      let playedCount = 1;
      audio.onended = () => {
        if (playbackGeneration !== genId) {
          killAudioElement(audio);
          return;
        }
        if (playedCount < repeatsLeft) {
          playedCount += 1;
          audio.currentTime = 0;
          audio.play().catch(() => {
            if (playbackGeneration === genId) {
              stopAdhanPlayback();
            }
          });
        } else {
          stopAdhanPlayback();
        }
      };
      audio.onerror = () => {
        if (playbackGeneration !== genId) {
          killAudioElement(audio);
          return;
        }
        stopAdhanPlayback();
      };

      emit({
        playingMuezzinId: muezzin.id,
        status: 'playing',
        lineIndex: 0,
        mode: 'voice',
        errorMsg: mutedNotice,
      });

      if (lineIntervalId !== null) window.clearInterval(lineIntervalId);
      lineIntervalId = window.setInterval(() => {
        if (playbackGeneration !== genId) return;
        emit({
          lineIndex: (state.lineIndex + 1) % lines.length,
        });
      }, 3600);

      if (previewMs) {
        if (stopTimeoutId !== null) window.clearTimeout(stopTimeoutId);
        stopTimeoutId = window.setTimeout(() => {
          if (playbackGeneration === genId) {
            stopAdhanPlayback();
          }
        }, previewMs);
      }
      return;
    } catch {
      killAudioElement(audio);
      if (playbackGeneration !== genId) return;
      if (blockedByAutoplay) break;
    }
  }

  if (playbackGeneration === genId) {
    if (blockedByAutoplay) {
      emit({
        playingMuezzinId: null,
        status: 'idle',
        lineIndex: 0,
        errorMsg: 'منع المتصفح التشغيل التلقائي للصوت — اضغط زر «تشغيل الأذان» لبدء الصوت فوراً.',
      });
      return;
    }
    playMaqamSynthesis(muezzin, options.isFajr, repeatsLeft, genId);
    if (previewMs) {
      if (stopTimeoutId !== null) window.clearTimeout(stopTimeoutId);
      stopTimeoutId = window.setTimeout(() => {
        if (playbackGeneration === genId) stopAdhanPlayback();
      }, previewMs);
    }
  }
}

export async function toggleMuezzinAdhan(
  muezzin: MuezzinEntry,
  options: { isFajr: boolean; preferAuthenticVoice: boolean; repeatCount?: number; previewDurationMs?: number }
): Promise<void> {
  if (state.playingMuezzinId === muezzin.id && state.status !== 'idle') {
    stopAdhanPlayback();
    return;
  }
  await startMuezzinAdhan(muezzin, options);
}
