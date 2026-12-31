// Authentic Web Audio API Game Studio & Arcade Acoustic Engine (0 KB binary assets, ZERO AI/TTS voice)

let sharedCtx: AudioContext | null = null;
let ambienceTimer: number | null = null;
let ambienceActive = false;

const ARCADE_SOUND_KEY = 'maalem_arcade_real_sound_v1';

export function isGlobalArcadeSoundEnabled(): boolean {
  try {
    const raw = localStorage.getItem(ARCADE_SOUND_KEY);
    return raw === null ? true : raw === '1';
  } catch {
    return true;
  }
}

export function setGlobalArcadeSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(ARCADE_SOUND_KEY, enabled ? '1' : '0');
  } catch {
    // ignore
  }
  if (!enabled) stopStudioAmbience();
}

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

/** Mechanical digital balance-scale detent click */
export function playScaleTick(): void {
  if (!isGlobalArcadeSoundEnabled()) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1150, now);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.035);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.045);
}

/** Crisp tactile playing card snap/flip using filtered white noise */
export function playCardFlip(): void {
  if (!isGlobalArcadeSoundEnabled()) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const bufferSize = Math.floor(ctx.sampleRate * 0.075);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1900, now);
  filter.Q.setValueAtTime(1.8, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.18, now);
  gain.gain.exponentialRampToValueAtTime(0.005, now + 0.075);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
}

/** Metallic shimmering gold bullion lock chime */
export function playGoldBarLock(): void {
  if (!isGlobalArcadeSoundEnabled()) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const partials = [987.77, 1318.5, 1975.5];
  partials.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.045);
    gain.gain.setValueAtTime(0.0001, now + idx * 0.045);
    gain.gain.linearRampToValueAtTime(0.11 / (idx + 1), now + idx * 0.045 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.045 + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.045);
    osc.stop(now + idx * 0.045 + 0.48);
  });
}

/** Realistic TV quiz studio crowd applause swell + celebratory major chord */
export function playStudioApplause(): void {
  if (!isGlobalArcadeSoundEnabled()) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Textured applause bursts via bandpassed bursts
  const dur = 1.15;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const t = i / len;
    const env = Math.sin(Math.PI * t) * (0.55 + 0.45 * Math.sin(t * 75));
    ch[i] = (Math.random() * 2 - 1) * env;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buf;

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(1400, now);
  bp.Q.setValueAtTime(0.7, now);

  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0.12, now);
  ng.gain.exponentialRampToValueAtTime(0.005, now + dur);

  noise.connect(bp);
  bp.connect(ng);
  ng.connect(ctx.destination);
  noise.start(now);

  // Warm celebratory triad (C5-E5-G5)
  [523.25, 659.25, 783.99].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.06);
    gain.gain.setValueAtTime(0.07, now + i * 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.06);
    osc.stop(now + 0.7);
  });
}

/** Dramatic studio bronze gong on wrong answer or timeout */
export function playWrongGong(): void {
  if (!isGlobalArcadeSoundEnabled()) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [146.83, 219.0, 293.66].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = idx === 0 ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.88, now + 0.75);
    gain.gain.setValueAtTime(0.09 / (idx + 1), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(620, now);
    osc.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.82);
  });
}

/** Wooden board game step knock */
export function playBoardStep(): void {
  if (!isGlobalArcadeSoundEnabled()) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(210, now);
  osc.frequency.exponentialRampToValueAtTime(85, now + 0.065);
  gain.gain.setValueAtTime(0.14, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.075);
}

/** Triple rapid wooden dice shake/roll */
export function playDiceRoll(): void {
  if (!isGlobalArcadeSoundEnabled()) return;
  [0, 70, 145].forEach((delayMs) => {
    window.setTimeout(() => playBoardStep(), delayMs);
  });
}

/** Subtle TV studio tension bass-pulse ambience loop */
export function startStudioAmbience(): void {
  if (!isGlobalArcadeSoundEnabled() || ambienceActive) return;
  ambienceActive = true;
  const triggerPulse = () => {
    if (!ambienceActive || !isGlobalArcadeSoundEnabled()) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(65.41, now); // Low C2 heartbeat
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.75);
  };
  triggerPulse();
  ambienceTimer = window.setInterval(triggerPulse, 1400);
}

export function stopStudioAmbience(): void {
  ambienceActive = false;
  if (ambienceTimer !== null) {
    window.clearInterval(ambienceTimer);
    ambienceTimer = null;
  }
}
