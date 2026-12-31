import { AlarmSoundKind, Language, ReminderSoundProfile } from '../types';
import { AudioVolumeChannel, getEffectiveVolume } from './audioVolume';
import { playCustomPhoneAudio } from './customSoundStorage';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTasbeehTap(isTargetReached = false) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;

    osc.type = isTargetReached ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isTargetReached ? 660 : 440, now);
    if (isTargetReached) {
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
    } else {
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);
    }

    gain.gain.setValueAtTime(Math.max(0.0005, 0.08 * vol), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (isTargetReached ? 0.25 : 0.05));

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + (isTargetReached ? 0.26 : 0.055));
  } catch {
    // Audio playback is optional
  }
}

export function playBeadClack(material: 'wood' | 'amber' | 'crystal' | 'stone' = 'amber', isTargetReached = false) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;

    const now = ctx.currentTime;
    // Short filtered noise transient simulating bead hitting bead
    const bufSize = Math.floor(ctx.sampleRate * 0.022);
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.22));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const baseFreq =
      material === 'crystal' ? 3200 : material === 'stone' ? 1900 : material === 'wood' ? 980 : 1480;
    filter.frequency.setValueAtTime(baseFreq, now);
    filter.Q.setValueAtTime(material === 'crystal' ? 5.2 : 2.6, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(Math.max(0.001, 0.22 * vol), now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    // Subtle resonant body knock
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = material === 'crystal' ? 'sine' : 'triangle';
    const knockFreq =
      material === 'crystal' ? 1320 : material === 'stone' ? 620 : material === 'wood' ? 340 : 510;
    osc.frequency.setValueAtTime(knockFreq, now);
    osc.frequency.exponentialRampToValueAtTime(knockFreq * 0.52, now + 0.028);
    oGain.gain.setValueAtTime(Math.max(0.0005, 0.075 * vol), now);
    oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.035);

    if (isTargetReached) {
      const chime = ctx.createOscillator();
      const cGain = ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(784, now + 0.04);
      chime.frequency.exponentialRampToValueAtTime(1046.5, now + 0.24);
      cGain.gain.setValueAtTime(Math.max(0.0005, 0.08 * vol), now + 0.04);
      cGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      chime.connect(cGain);
      cGain.connect(ctx.destination);
      chime.start(now + 0.04);
      chime.stop(now + 0.36);
    }
  } catch {
    // Audio playback is optional
  }
}

export function playReminderChime() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;

    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.095 * vol), start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.46);
    });
  } catch {
    // Audio playback is optional
  }
}

export function playBirdsChirping() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;

    const now = ctx.currentTime;
    const chirps: [number, number, number, number, number, number][] = [
      [0.0, 2650, 4150, 3100, 0.11, 0.085 * vol],
      [0.14, 3000, 4600, 3350, 0.09, 0.08 * vol],
      [0.27, 2800, 4350, 3900, 0.12, 0.085 * vol],
      [0.52, 3400, 5100, 3600, 0.1, 0.075 * vol],
      [0.65, 3150, 4700, 4300, 0.085, 0.08 * vol],
      [0.78, 2900, 4450, 3200, 0.13, 0.08 * vol],
      [1.02, 3600, 5250, 4100, 0.11, 0.07 * vol],
      [1.16, 3250, 4800, 3550, 0.12, 0.075 * vol],
    ];

    chirps.forEach(([offset, f1, f2, f3, dur, peak]) => {
      const t0 = now + offset;
      const carrier = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      const masterGain = ctx.createGain();

      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(f1, t0);
      carrier.frequency.exponentialRampToValueAtTime(f2, t0 + dur * 0.45);
      carrier.frequency.exponentialRampToValueAtTime(f3, t0 + dur);

      mod.type = 'sine';
      mod.frequency.setValueAtTime(42, t0);
      modGain.gain.setValueAtTime(140, t0);

      masterGain.gain.setValueAtTime(0.0001, t0);
      masterGain.gain.linearRampToValueAtTime(Math.max(0.001, peak), t0 + 0.015);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(masterGain);
      masterGain.connect(ctx.destination);

      carrier.start(t0);
      mod.start(t0);
      carrier.stop(t0 + dur + 0.02);
      mod.stop(t0 + dur + 0.02);
    });
  } catch {
    // Audio playback is optional
  }
}

export function playFridayChime() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;

    const now = ctx.currentTime;
    const notes = [440, 554.37, 587.33, 739.99, 880];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.16;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.09 * vol), start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.65);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.68);
    });
  } catch {
    // Audio playback is optional
  }
}

export function playBellTone() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;

    const now = ctx.currentTime;
    [698.46, 1046.5].forEach((freq, idx) => {
      const start = now + idx * 0.18;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.1 * vol), start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.58);
    });
  } catch {
    // Audio playback is optional
  }
}

export function playFajrSoftTone() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;

    const now = ctx.currentTime;
    const notes = [392.0, 440.0, 493.88, 587.33, 493.88, 659.25];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.22;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.11 * vol), start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.72);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.75);
    });
  } catch {
    // Audio playback is optional
  }
}

export function playMakkahChimeTone() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const notes = [329.63, 440.0, 554.37, 659.25, 554.37, 440.0];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.19;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.095 * vol), start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.85);
    });
  } catch {
    // ignore
  }
}

export function playWaterBrookTone() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const droplets = [0.0, 0.16, 0.34, 0.56, 0.78, 0.96];
    const freqs = [920, 1140, 860, 1280, 990, 1180];
    droplets.forEach((offset, idx) => {
      const start = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqs[idx], start);
      osc.frequency.exponentialRampToValueAtTime(freqs[idx] * 1.45, start + 0.09);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.075 * vol), start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.2);
    });
  } catch {
    // ignore
  }
}

export function playSoftHarpTone() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const arpeggio = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0];
    arpeggio.forEach((freq, idx) => {
      const start = now + idx * 0.095;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.085 * vol), start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.75);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.78);
    });
  } catch {
    // ignore
  }
}

export function playAndalusiOudTone() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    // Hijaz tetrachord D4 - Eb4 - F#4 - G4
    const notes = [293.66, 311.13, 369.99, 392.0, 440.0, 392.0];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.17;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.095 * vol), start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  } catch {
    // ignore
  }
}

export function playFajrBreezeTone() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const notes = [440, 493.88, 554.37, 659.25];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.24;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.085 * vol), start + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.9);
    });
  } catch {
    // ignore
  }
}

export function playTasbeehCrystalTone() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    [1046.5, 1318.5, 1567.98].forEach((freq, idx) => {
      const start = now + idx * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.075 * vol), start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  } catch {
    // ignore
  }
}

export function playMakkahAdhanChimeTone() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const notes = [293.66, 369.99, 440.0, 587.33, 440.0];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.21;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.1 * vol), start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.88);
    });
  } catch {
    // ignore
  }
}

export function playMadinahFluteTone() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const notes = [523.25, 587.33, 659.25, 783.99, 659.25];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.18;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.085 * vol), start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.68);
    });
  } catch {
    // ignore
  }
}

export function playCrystalWaterTone() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    [987.77, 1174.66, 1479.98, 1760].forEach((freq, idx) => {
      const start = now + idx * 0.13;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.075 * vol), start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.48);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.5);
    });
  } catch {
    // ignore
  }
}

export function playNightSerenadeTone() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    [349.23, 440.0, 523.25, 659.25].forEach((freq, idx) => {
      const start = now + idx * 0.25;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.09 * vol), start + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.94);
    });
  } catch {
    // ignore
  }
}

const HD_AMBIENT_CLIP_URLS: Record<'thunder' | 'rain' | 'wind' | 'birds', string> = {
  thunder:
    'https://archive.org/download/matthew-c-wright-2123-see-through-trees-with-thunder-and-rain/See%20Through%20Trees%20(with%20Thunder%20and%20Rain).mp3',
  rain:
    'https://archive.org/download/soundica-fs-671883-small-running-water-forest-stream-1-wav/671883__kranhytt__small-running-water-forest-stream_1.mp3',
  wind:
    'https://archive.org/download/Wind/01.AngryWind.mp3',
  birds:
    'https://archive.org/download/AcornRadiobirdsong/birdsong.mp3',
};

let activeClipAudio: HTMLAudioElement | null = null;
let activeClipTimer: number | null = null;

function playAmbientHdClip(kind: keyof typeof HD_AMBIENT_CLIP_URLS, durationMs: number, fallback: () => void): void {
  const vol = getEffectiveVolume('notifications');
  if (vol <= 0.001) return;
  try {
    if (activeClipAudio) {
      activeClipAudio.pause();
      activeClipAudio = null;
    }
    if (activeClipTimer !== null) {
      window.clearTimeout(activeClipTimer);
      activeClipTimer = null;
    }
    const audio = new Audio(HD_AMBIENT_CLIP_URLS[kind]);
    audio.volume = Math.max(0.05, Math.min(0.9, vol * 0.8));
    activeClipAudio = audio;
    let failed = false;
    const onFail = () => {
      if (failed) return;
      failed = true;
      fallback();
    };
    audio.addEventListener('error', onFail, { once: true });
    void audio.play().catch(onFail);
    activeClipTimer = window.setTimeout(() => {
      try {
        audio.pause();
      } catch {}
      if (activeClipAudio === audio) activeClipAudio = null;
    }, durationMs);
  } catch {
    fallback();
  }
}

function playSoftLowpassFallback(freqHz: number, dur: number, peakMult: number): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 2.8;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(freqHz, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(Math.max(0.005, peakMult * vol), now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.05);
  } catch {
    // ignore
  }
}

export function playThunderstormAudio() {
  playAmbientHdClip('thunder', 6500, () => playSoftLowpassFallback(165, 2.8, 0.28));
}

export function playHeavyRainAudio() {
  playAmbientHdClip('rain', 5500, () => playSoftLowpassFallback(680, 2.4, 0.16));
}

export function playNatureWindAudio() {
  playAmbientHdClip('wind', 5500, () => playSoftLowpassFallback(380, 2.4, 0.14));
}

export function playAdhanChimeEcho() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const notes = [293.66, 369.99, 440.0, 554.37, 440.0, 369.99];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.24;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.11 * vol), start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.08);
    });
  } catch {
    // ignore
  }
}

export function playSoftOudCalm() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const notes = [220.0, 261.63, 293.66, 349.23, 392.0, 349.23];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.2;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.1 * vol), start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.68);
    });
  } catch {
    // ignore
  }
}

export function playSaharQiyamBell() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    [528.0, 792.0, 1056.0].forEach((freq, idx) => {
      const start = now + idx * 0.28;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.09 * vol), start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.3);
    });
  } catch {
    // ignore
  }
}

export function playQudsDawnChime() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const notes = [392.0, 493.88, 587.33, 739.99, 783.99];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.2;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.1 * vol), start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.95);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.0);
    });
  } catch {
    // ignore
  }
}

export function playNightRainThunderTone() {
  playThunderstormAudio();
}

export function playHaramTakbirChime() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const notes = [349.23, 440.0, 523.25, 659.25, 523.25, 440.0];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.22;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.11 * vol), start + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.94);
    });
  } catch {
    // ignore
  }
}

export function playDesertBreezeOud() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const notes = [246.94, 293.66, 329.63, 392.0, 329.63, 293.66];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.18;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.095 * vol), start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.65);
    });
  } catch {
    // ignore
  }
}

export function playBirdFlockMorning() {
  playBirdsChirping();
  setTimeout(() => playBirdsChirping(), 520);
}

export function playCrystalTasbeehEcho() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    [1174.66, 1396.91, 1760.0, 2093.0].forEach((freq, idx) => {
      const start = now + idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.075 * vol), start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.58);
    });
  } catch {
    // ignore
  }
}

export function playRamadanLanternChime() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1318.5];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.11 * vol), start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.72);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.76);
    });
  } catch {
    // ignore
  }
}

export function playTahajjudHarpEcho() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    [293.66, 369.99, 440.0, 587.33, 440.0, 739.99].forEach((freq, idx) => {
      const start = now + idx * 0.17;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.095 * vol), start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.95);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.0);
    });
  } catch {
    // ignore
  }
}

export function playFajrDawnChorus() {
  playFajrSoftTone();
  setTimeout(() => playBirdsChirping(), 340);
}

export function playAndalusFountain() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const notes = [392.0, 440.0, 523.25, 659.25, 783.99, 659.25];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.13;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.06, start + 0.2);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.09 * vol), start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.52);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.56);
    });
  } catch {
    // ignore
  }
}

export function playGentleMarimba() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    [440.0, 554.37, 659.25, 880.0].forEach((freq, idx) => {
      const start = now + idx * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.11 * vol), start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.38);
    });
  } catch {
    // ignore
  }
}

export function playSuhoorAwakening() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    [329.63, 392.0, 493.88, 659.25, 783.99, 659.25].forEach((freq, idx) => {
      const start = now + idx * 0.2;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.11 * vol), start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.84);
    });
  } catch {
    // ignore
  }
}

export function playModernGlassChime() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.085;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const overtoneGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.11 * vol), start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.72);
      overtoneGain.gain.setValueAtTime(0.0005, start);
      overtoneGain.gain.linearRampToValueAtTime(Math.max(0.001, 0.025 * vol), start + 0.01);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.35);
      osc.connect(gain);
      overtone.connect(overtoneGain);
      gain.connect(ctx.destination);
      overtoneGain.connect(ctx.destination);
      osc.start(start);
      overtone.start(start);
      osc.stop(start + 0.75);
      overtone.stop(start + 0.38);
    });
  } catch {
    // ignore
  }
}

export function playCrystalMarimba3d() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((freq, idx) => {
      const start = now + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.105 * vol), start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.52);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.55);
    });
  } catch {
    // ignore
  }
}

export function playHaramSerenePad() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications');
    if (vol <= 0.001) return;
    const now = ctx.currentTime;
    [329.63, 440.0, 554.37, 659.25].forEach((freq, idx) => {
      const start = now + idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.09 * vol), start + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.1);
    });
  } catch {
    // ignore
  }
}

export const REMINDER_SOUND_OPTIONS: {
  id: ReminderSoundProfile;
  label: Record<Language, string>;
}[] = [
  { id: 'modern_glass_chime', label: { ar: 'رنين زجاجي حديث متطور (مقترح ✨)', fr: 'Carillon Verre Moderne 3D', en: 'Modern 3D Glass Chime' } },
  { id: 'crystal_marimba_3d', label: { ar: 'ماريمبا الكريستال ثلاثية الأبعاد ✨', fr: 'Marimba Cristal 3D', en: '3D Crystal Marimba' } },
  { id: 'haram_serene_pad', label: { ar: 'نسيم الحرم الهادئ الحديث ✨', fr: 'Sérénité du Haram Moderne', en: 'Modern Haram Serene Pad' } },
  { id: 'ramadan_lantern_chime', label: { ar: 'رنين فوانيس رمضان (جديد ✨)', fr: 'Carillon Lanternes Ramadan', en: 'Ramadan Lantern Chime' } },
  { id: 'tahajjud_harp_echo', label: { ar: 'سكينة التهجد والقيام (جديد ✨)', fr: 'Harpe du Tahajjud', en: 'Tahajjud Harp Echo' } },
  { id: 'fajr_dawn_chorus', label: { ar: 'نسيم الفجر وتغريد الطيور (جديد ✨)', fr: 'Aube & Oiseaux', en: 'Fajr Dawn Chorus' } },
  { id: 'andalus_fountain', label: { ar: 'نغمة النافورة الأندلسية (جديد ✨)', fr: 'Fontaine Andalouse', en: 'Andalus Fountain' } },
  { id: 'gentle_marimba', label: { ar: 'ماريمبا هادئة نقية (جديد ✨)', fr: 'Marimba Douce', en: 'Gentle Marimba' } },
  { id: 'suhoor_awakening', label: { ar: 'نداء السحور المبارك (جديد ✨)', fr: 'Réveil du Sahour', en: 'Suhoor Awakening' } },
  { id: 'birds', label: { ar: 'عصافير الفجر', fr: 'Oiseaux du matin', en: 'Morning Birds' } },
  { id: 'bird_flock_morning', label: { ar: 'سرب العصافير الصباحي', fr: 'Volée d’oiseaux du matin', en: 'Morning Bird Flock' } },
  { id: 'chime', label: { ar: 'رنين هادئ', fr: 'Carillon doux', en: 'Gentle Chime' } },
  { id: 'bell', label: { ar: 'جرس واضح', fr: 'Cloche claire', en: 'Clear Bell' } },
  { id: 'thunder_storm', label: { ar: 'صوت الرعد والعاصفة', fr: 'Tonnerre & Orage', en: 'Thunderstorm Rumble' } },
  { id: 'night_rain_thunder', label: { ar: 'مطر الليل والرعد', fr: 'Pluie Nocturne & Orage', en: 'Night Rain & Thunder' } },
  { id: 'rain_heavy', label: { ar: 'زخات المطر الغزير', fr: 'Pluie battante', en: 'Heavy Rainfall' } },
  { id: 'nature_wind', label: { ar: 'نسيم الرياح العليل', fr: 'Brise du vent', en: 'Wind Breeze' } },
  { id: 'makkah_chime', label: { ar: 'صدى الحرم', fr: 'Écho du Haram', en: 'Haram Echo' } },
  { id: 'haram_takbir_chime', label: { ar: 'رنين تكبير الحرم', fr: 'Carillon Takbir Haram', en: 'Haram Takbir Chime' } },
  { id: 'quds_dawn_chime', label: { ar: 'رنين فجر القدس', fr: 'Aube d’Al-Quds', en: 'Al-Quds Dawn Chime' } },
  { id: 'makkah_adhan_chime', label: { ar: 'نغمة قبة المقام', fr: 'Carillon Maqam Makkah', en: 'Makkah Dome Chime' } },
  { id: 'adhan_chime_echo', label: { ar: 'صدى الأذان الممتد', fr: 'Écho Adhan Résonnant', en: 'Resonant Adhan Chime' } },
  { id: 'madinah_flute', label: { ar: 'نفحات المدينة', fr: 'Souffle de Médine', en: 'Madinah Breeze Tone' } },
  { id: 'water_brook', label: { ar: 'خرير الغيث والماء', fr: 'Eau & Pluie', en: 'Water Droplets' } },
  { id: 'crystal_water', label: { ar: 'قطرات البلور الصافي', fr: 'Gouttes Cristal', en: 'Crystal Drops' } },
  { id: 'crystal_tasbeeh_echo', label: { ar: 'صدى بلور التسبيح', fr: 'Écho Cristal Tasbih', en: 'Crystal Tasbeeh Echo' } },
  { id: 'soft_harp', label: { ar: 'أوتار السكينة', fr: 'Harpe apaisante', en: 'Soft Harp' } },
  { id: 'soft_oud_calm', label: { ar: 'أوتار العود الهادئ', fr: 'Oud Doux', en: 'Calm Soft Oud' } },
  { id: 'desert_breeze_oud', label: { ar: 'نسيم الصحراء والعود', fr: 'Oud Brise Désert', en: 'Desert Breeze Oud' } },
  { id: 'andalusi_oud', label: { ar: 'مقام حجاز أندلسي', fr: 'Maqam Hijaz', en: 'Andalusi Hijaz' } },
  { id: 'fajr_breeze', label: { ar: 'نسيم السَّحَر', fr: 'Brise de l’aube', en: 'Sahar Breeze' } },
  { id: 'sahar_qiyam_bell', label: { ar: 'ناقوس السحر والقيام', fr: 'Cloche du Sahar', en: 'Sahar Qiyam Bell' } },
  { id: 'night_serenade', label: { ar: 'سكون قيام الليل', fr: 'Sérénité Nocturne', en: 'Night Qiyam Serenity' } },
  { id: 'tasbeeh_crystal', label: { ar: 'بلور التسبيح', fr: 'Cristal Tasbih', en: 'Crystal Tap' } },
  { id: 'alert_10s_makkah', label: { ar: 'تنبيه مكة المتواصل', fr: 'Alerte Makkah 10s', en: 'Makkah 10s Alert' } },
  { id: 'alert_10s_crystal', label: { ar: 'تنبيه بلوري 10 ثوانٍ', fr: 'Alerte Cristal 10s', en: 'Crystal 10s Alert' } },
  { id: 'alert_15s_serene', label: { ar: 'سكون 15 ثانية', fr: 'Sérénité 15s', en: 'Serene 15s Alert' } },
  { id: 'alert_15s_orchestral', label: { ar: 'نغمة احتفالية هادئة', fr: 'Harmonie Douce', en: 'Gentle Harmony' } },
  { id: 'custom_phone', label: { ar: 'نغمة من الهاتف', fr: 'Sonnerie du téléphone', en: 'Phone Audio File' } },
];

export const ALARM_SOUND_OPTIONS: {
  id: AlarmSoundKind;
  label: Record<Language, string>;
}[] = [
  { id: 'fajr_soft', label: { ar: 'نغمة الفجر الهادئة', fr: 'Mélodie Douce du Fajr', en: 'Gentle Fajr Melody' } },
  ...REMINDER_SOUND_OPTIONS,
];

export function playReminderSound(profile: ReminderSoundProfile = 'modern_glass_chime') {
  if (profile === 'custom_phone') {
    void playCustomPhoneAudio().then((ok) => {
      if (!ok) playModernGlassChime();
    });
    return;
  }
  switch (profile) {
    case 'modern_glass_chime':
      playModernGlassChime();
      return;
    case 'crystal_marimba_3d':
      playCrystalMarimba3d();
      return;
    case 'haram_serene_pad':
      playHaramSerenePad();
      return;
    case 'birds':
      playBirdsChirping();
      return;
    case 'bell':
      playBellTone();
      return;
    case 'thunder_storm':
      playThunderstormAudio();
      return;
    case 'rain_heavy':
      playHeavyRainAudio();
      return;
    case 'nature_wind':
      playNatureWindAudio();
      return;
    case 'adhan_chime_echo':
    case 'alert_10s_makkah':
      playAdhanChimeEcho();
      return;
    case 'soft_oud_calm':
      playSoftOudCalm();
      return;
    case 'sahar_qiyam_bell':
    case 'alert_15s_serene':
      playSaharQiyamBell();
      return;
    case 'makkah_chime':
    case 'alert_15s_orchestral':
      playMakkahChimeTone();
      return;
    case 'makkah_adhan_chime':
      playMakkahAdhanChimeTone();
      return;
    case 'madinah_flute':
      playMadinahFluteTone();
      return;
    case 'water_brook':
      playWaterBrookTone();
      return;
    case 'crystal_water':
    case 'alert_10s_crystal':
      playCrystalWaterTone();
      return;
    case 'soft_harp':
      playSoftHarpTone();
      return;
    case 'andalusi_oud':
      playAndalusiOudTone();
      return;
    case 'fajr_breeze':
      playFajrBreezeTone();
      return;
    case 'night_serenade':
      playNightSerenadeTone();
      return;
    case 'tasbeeh_crystal':
      playTasbeehCrystalTone();
      return;
    case 'quds_dawn_chime':
      playQudsDawnChime();
      return;
    case 'night_rain_thunder':
      playNightRainThunderTone();
      return;
    case 'haram_takbir_chime':
      playHaramTakbirChime();
      return;
    case 'desert_breeze_oud':
      playDesertBreezeOud();
      return;
    case 'bird_flock_morning':
      playBirdFlockMorning();
      return;
    case 'crystal_tasbeeh_echo':
      playCrystalTasbeehEcho();
      return;
    case 'ramadan_lantern_chime':
      playRamadanLanternChime();
      return;
    case 'tahajjud_harp_echo':
      playTahajjudHarpEcho();
      return;
    case 'fajr_dawn_chorus':
      playFajrDawnChorus();
      return;
    case 'andalus_fountain':
      playAndalusFountain();
      return;
    case 'gentle_marimba':
      playGentleMarimba();
      return;
    case 'suhoor_awakening':
      playSuhoorAwakening();
      return;
    case 'chime':
    default:
      playReminderChime();
  }
}

export function playAlarmRingtone(kind: AlarmSoundKind = 'fajr_soft') {
  if (kind === 'fajr_soft') {
    playFajrSoftTone();
    return;
  }
  if (kind === 'chime') {
    playFridayChime();
    return;
  }
  playReminderSound(kind);
}

export function playChannelVolumeTest(channel: AudioVolumeChannel) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const vol = getEffectiveVolume(channel);
    if (vol <= 0.001) return;

    const now = ctx.currentTime;
    const notes =
      channel === 'quranAdhkar'
        ? [528, 660, 792]
        : channel === 'media'
        ? [392, 493.88, 587.33]
        : [523.25, 659.25];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = channel === 'media' ? 'triangle' : 'sine';
      const t = now + idx * 0.14;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(Math.max(0.001, 0.12 * vol), t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  } catch {
    // Audio playback is optional
  }
}

let activeAlertLoopTimer: number | null = null;
let activeAlertStopTimer: number | null = null;

export function stopActiveAlertTone(): void {
  if (activeAlertLoopTimer !== null) {
    window.clearInterval(activeAlertLoopTimer);
    activeAlertLoopTimer = null;
  }
  if (activeAlertStopTimer !== null) {
    window.clearTimeout(activeAlertStopTimer);
    activeAlertStopTimer = null;
  }
}

export function playSustainedAlertTone(
  kind: AlarmSoundKind | ReminderSoundProfile = 'fajr_soft',
  durationSeconds = 45,
  onComplete?: () => void
): void {
  stopActiveAlertTone();
  const clampedSec = Math.min(180, Math.max(10, Math.round(durationSeconds || 45)));
  const fire = () => {
    if (kind === 'fajr_soft') {
      playAlarmRingtone('fajr_soft');
    } else {
      playAlarmRingtone(kind as AlarmSoundKind);
    }
  };
  fire();
  const pulseIntervalMs = kind === 'custom_phone' ? 12000 : 3800;
  activeAlertLoopTimer = window.setInterval(fire, pulseIntervalMs);
  activeAlertStopTimer = window.setTimeout(() => {
    stopActiveAlertTone();
    onComplete?.();
  }, clampedSec * 1000);
}

export function playGiftCelebrationFx(
  giftKey: string,
  tier: 'standard' | 'royal' | 'legendary' = 'standard'
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const vol = getEffectiveVolume('notifications') || 0.7;
    if (vol <= 0.001) return;

    const now = ctx.currentTime;
    const notesByTier: Record<'standard' | 'royal' | 'legendary', number[]> = {
      standard: [523.25, 659.25, 783.99, 1046.5],
      royal: [440, 554.37, 659.25, 880, 1108.73, 1318.5],
      legendary: [392, 493.88, 587.33, 783.99, 987.77, 1174.66, 1567.98],
    };
    const resolvedTier =
      giftKey === 'kaaba' || giftKey === 'palace' || giftKey === 'diamond'
        ? 'legendary'
        : giftKey === 'crown' || giftKey === 'mushaf' || giftKey === 'qalam'
        ? 'royal'
        : tier;
    const sequence = notesByTier[resolvedTier];

    sequence.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      const t = now + idx * (resolvedTier === 'legendary' ? 0.085 : 0.1);
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.14 * vol), t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.58);
    });

    // Shimmer finale chord
    const finaleStart = now + sequence.length * 0.09;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, finaleStart);
      gain.gain.setValueAtTime(0.001, finaleStart);
      gain.gain.linearRampToValueAtTime(Math.max(0.002, 0.07 * vol), finaleStart + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, finaleStart + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(finaleStart);
      osc.stop(finaleStart + 0.95);
    });
  } catch {
    // Optional celebratory audio
  }
}

