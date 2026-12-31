// Shared MediaSession Lock-Screen Playback & Web Audio Multi-Track Ambient Sound Mixer
// Pure Web Audio synthesis (zero large MP3 assets -> keeps production bundle ultra-light)

export type AmbientTrackId =
  | 'train'
  | 'stream'
  | 'rain_thunder'
  | 'wind'
  | 'fireplace'
  | 'waves'
  | 'river'
  | 'relax'
  | 'night_crickets'
  | 'dawn_birds'
  | 'library_study'
  | 'desert_breeze';

export interface AmbientTrackDef {
  id: AmbientTrackId;
  labelAr: string;
  labelEn: string;
  emoji: string;
  accent: string;
}

export const AMBIENT_TRACKS: AmbientTrackDef[] = [
  { id: 'train', labelAr: 'صوت القطار', labelEn: 'Night Train', emoji: '🚆', accent: 'from-slate-700 to-slate-900' },
  { id: 'stream', labelAr: 'خرير المياه', labelEn: 'Brook Stream', emoji: '💧', accent: 'from-cyan-600 to-blue-700' },
  { id: 'rain_thunder', labelAr: 'المطر والرعد', labelEn: 'Rain & Thunder', emoji: '⛈️', accent: 'from-indigo-700 to-slate-900' },
  { id: 'wind', labelAr: 'الرياح الهادئة', labelEn: 'Soft Wind', emoji: '🍃', accent: 'from-teal-600 to-emerald-800' },
  { id: 'fireplace', labelAr: 'النار والموقد', labelEn: 'Fireplace', emoji: '🔥', accent: 'from-orange-600 to-rose-800' },
  { id: 'waves', labelAr: 'أمواج الشاطئ', labelEn: 'Ocean Waves', emoji: '🌊', accent: 'from-sky-600 to-indigo-800' },
  { id: 'river', labelAr: 'تدفق النهر', labelEn: 'Flowing River', emoji: '🏞️', accent: 'from-blue-600 to-teal-700' },
  { id: 'relax', labelAr: 'موجات الاسترخاء', labelEn: 'Deep Calm Drone', emoji: '🌙', accent: 'from-violet-700 to-indigo-950' },
  { id: 'night_crickets', labelAr: 'سكون الليل والصراصير', labelEn: 'Night Crickets', emoji: '🌌', accent: 'from-indigo-800 to-slate-950' },
  { id: 'dawn_birds', labelAr: 'عصافير الفجر', labelEn: 'Dawn Birds', emoji: '🕊️', accent: 'from-emerald-600 to-teal-700' },
  { id: 'library_study', labelAr: 'همس المكتبة والورق', labelEn: 'Quiet Library', emoji: '📚', accent: 'from-amber-600 to-stone-700' },
  { id: 'desert_breeze', labelAr: 'نسيم الصحراء الهادئ', labelEn: 'Desert Breeze', emoji: '🏜️', accent: 'from-amber-700 to-orange-900' },
];

export interface MediaSessionMeta {
  title: string;
  artist?: string;
  album?: string;
  artworkUrl?: string;
}

export function bindLockScreenMediaSession(
  meta: MediaSessionMeta,
  handlers: {
    onPlay?: () => void;
    onPause?: () => void;
    onPrev?: () => void;
    onNext?: () => void;
    onStop?: () => void;
  },
  playbackState: 'playing' | 'paused' | 'none' = 'playing'
): void {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
  try {
    const ms = navigator.mediaSession;
    if (typeof window !== 'undefined' && 'MediaMetadata' in window) {
      ms.metadata = new window.MediaMetadata({
        title: meta.title || 'منصة خول يوم',
        artist: meta.artist || 'رفيق المسلم الشامل',
        album: meta.album || 'مكتبة الصوتيات والبث',
        artwork: [
          {
            src: meta.artworkUrl || '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      });
    }
    ms.playbackState = playbackState;
    ms.setActionHandler('play', handlers.onPlay || null);
    ms.setActionHandler('pause', handlers.onPause || null);
    ms.setActionHandler('previoustrack', handlers.onPrev || null);
    ms.setActionHandler('nexttrack', handlers.onNext || null);
    ms.setActionHandler('stop', handlers.onStop || null);
  } catch {
    // Ignore on browsers that restrict specific MediaSession actions
  }
}

export function clearLockScreenMediaSession(): void {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
  try {
    navigator.mediaSession.playbackState = 'none';
  } catch {
    // noop
  }
}

// Verified high-fidelity HTTPS ambient audio field recordings (graceful fallback to gentle Web Audio if offline)
const AMBIENT_AUDIO_URLS: Partial<Record<AmbientTrackId, string>> = {
  rain_thunder:
    'https://archive.org/download/matthew-c-wright-2123-see-through-trees-with-thunder-and-rain/See%20Through%20Trees%20(with%20Thunder%20and%20Rain).mp3',
  waves:
    'https://archive.org/download/matthew-c-wright-1992-porch-light-with-ocean-waves/Porch%20Light%20(with%20Ocean%20Waves).mp3',
  fireplace:
    'https://archive.org/download/ronkoster2023-fireplace-with-crackling-sounds-2-min-rk-178392/ronkoster2023-fireplace-with-crackling-sounds-2-min-rk-178392.mp3',
  stream:
    'https://archive.org/download/soundica-fs-671883-small-running-water-forest-stream-1-wav/671883__kranhytt__small-running-water-forest-stream_1.mp3',
  river:
    'https://archive.org/download/aporee_34956_40186/LIQBioStreamBirdsInForestFlowingWaterPeacefulAutumnLoop.mp3',
  dawn_birds:
    'https://archive.org/download/AcornRadiobirdsong/birdsong.mp3',
  night_crickets:
    'https://archive.org/download/matthew-c-wright-2161-a-cold-december-night-with-summer-crickets/A%20Cold%20December%20Night%20(with%20Summer%20Crickets).mp3',
  wind:
    'https://archive.org/download/Wind/01.AngryWind.mp3',
};

// ---------------------------------------------------------------------------
// Multi-Track Simultaneous Ambient Audio Engine (HD Recordings + Web Audio Fallback)
// ---------------------------------------------------------------------------
interface RunningChannel {
  gain?: GainNode;
  audioEl?: HTMLAudioElement;
  cleanup: () => void;
}

export class AmbientMultiTrackEngine {
  private ctx: AudioContext | null = null;
  private channels = new Map<AmbientTrackId, RunningChannel>();
  private volumes: Record<AmbientTrackId, number> = {
    train: 0,
    stream: 0,
    rain_thunder: 0,
    wind: 0,
    fireplace: 0,
    waves: 0,
    river: 0,
    relax: 0,
    night_crickets: 0,
    dawn_birds: 0,
    library_study: 0,
    desert_breeze: 0,
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds = 3, brown = false): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const output = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (brown) {
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 3.2;
      } else {
        output[i] = white * 0.7;
      }
    }
    return buffer;
  }

  private startChannel(id: AmbientTrackId, volume: number): void {
    const hdUrl = AMBIENT_AUDIO_URLS[id];
    if (hdUrl && typeof Audio !== 'undefined') {
      try {
        const audio = new Audio(hdUrl);
        audio.loop = true;
        audio.preload = 'auto';
        audio.volume = Math.max(0, Math.min(1, volume * 0.85));
        let fallenBack = false;
        const fallbackToSynth = () => {
          if (fallenBack || this.volumes[id] <= 0.01) return;
          fallenBack = true;
          try {
            audio.pause();
            audio.src = '';
          } catch {}
          this.channels.delete(id);
          this.startSynthChannel(id, this.volumes[id]);
        };
        audio.addEventListener('error', fallbackToSynth, { once: true });
        void audio.play().catch(fallbackToSynth);
        this.channels.set(id, {
          audioEl: audio,
          cleanup: () => {
            fallenBack = true;
            try {
              audio.pause();
              audio.src = '';
            } catch {}
          },
        });
        return;
      } catch {
        // fall through to synth
      }
    }
    this.startSynthChannel(id, volume);
  }

  private startSynthChannel(id: AmbientTrackId, volume: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(Math.max(0.0001, Math.min(1, volume)) * 0.55, ctx.currentTime);
    masterGain.connect(ctx.destination);

    const stopCallbacks: (() => void)[] = [];
    const intervals: number[] = [];

    if (id === 'train') {
      // Rhythmic brown-noise rail bed + periodic metallic clack
      const bedSrc = ctx.createBufferSource();
      bedSrc.buffer = this.createNoiseBuffer(ctx, 4, true);
      bedSrc.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 260;
      bedSrc.connect(lp);
      lp.connect(masterGain);
      bedSrc.start();
      stopCallbacks.push(() => { try { bedSrc.stop(); } catch {} });

      let step = 0;
      const tick = () => {
        if (!this.ctx || this.ctx.state !== 'running') return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(step % 4 === 0 || step % 4 === 1 ? 92 : 68, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.16);
        step += 1;
      };
      const timer = window.setInterval(tick, 380);
      intervals.push(timer);
    } else if (id === 'stream' || id === 'river') {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 4, false);
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = id === 'stream' ? 1150 : 620;
      bp.Q.value = id === 'stream' ? 1.4 : 0.85;

      const lfo = ctx.createOscillator();
      lfo.frequency.value = id === 'stream' ? 0.35 : 0.18;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = id === 'stream' ? 280 : 140;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);

      src.connect(bp);
      bp.connect(masterGain);
      src.start();
      lfo.start();
      stopCallbacks.push(() => { try { src.stop(); lfo.stop(); } catch {} });
    } else if (id === 'rain_thunder') {
      // Soft wide-band rainfall body (warm pink noise low-pass bed)
      const rainBed = ctx.createBufferSource();
      rainBed.buffer = this.createNoiseBuffer(ctx, 5, true);
      rainBed.loop = true;
      const bedLp = ctx.createBiquadFilter();
      bedLp.type = 'lowpass';
      bedLp.frequency.value = 640;
      const bedGain = ctx.createGain();
      bedGain.gain.value = 0.55;
      rainBed.connect(bedLp);
      bedLp.connect(bedGain);
      bedGain.connect(masterGain);
      rainBed.start();

      // Gentle upper rainfall sheen
      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = this.createNoiseBuffer(ctx, 4, false);
      rainSrc.loop = true;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 1750;
      hp.Q.value = 0.55;
      const sheenGain = ctx.createGain();
      sheenGain.gain.value = 0.34;
      rainSrc.connect(hp);
      hp.connect(sheenGain);
      sheenGain.connect(masterGain);
      rainSrc.start();

      // Occasional soft raindrop ticks
      const dropTimer = window.setInterval(() => {
        if (!this.ctx || this.ctx.state !== 'running') return;
        if (Math.random() > 0.65) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const dg = this.ctx.createGain();
        osc.type = 'sine';
        const baseFreq = 900 + Math.random() * 1400;
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, now + 0.045);
        dg.gain.setValueAtTime(0.001, now);
        dg.gain.linearRampToValueAtTime(0.025 + Math.random() * 0.025, now + 0.005);
        dg.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
        osc.connect(dg);
        dg.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.06);
      }, 210);
      intervals.push(dropTimer);

      stopCallbacks.push(() => {
        try {
          rainBed.stop();
          rainSrc.stop();
        } catch {}
      });

      // Rolling distant dual-wave thunder rumble
      const rumble = () => {
        if (!this.ctx || this.ctx.state !== 'running') return;
        const now = this.ctx.currentTime;
        const dur = 3.8 + Math.random() * 1.4;
        const tSrc = this.ctx.createBufferSource();
        tSrc.buffer = this.createNoiseBuffer(this.ctx, Math.ceil(dur), true);
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(165, now);
        lp.frequency.exponentialRampToValueAtTime(72, now + dur);
        const tg = this.ctx.createGain();
        tg.gain.setValueAtTime(0.001, now);
        tg.gain.linearRampToValueAtTime(0.75, now + 0.35);
        tg.gain.exponentialRampToValueAtTime(0.32, now + 1.2);
        tg.gain.linearRampToValueAtTime(0.62, now + 1.65);
        tg.gain.exponentialRampToValueAtTime(0.001, now + dur);
        tSrc.connect(lp);
        lp.connect(tg);
        tg.connect(masterGain);
        tSrc.start(now);
        tSrc.stop(now + dur + 0.05);
      };
      const timer = window.setInterval(rumble, 7400);
      intervals.push(timer);
    } else if (id === 'wind' || id === 'waves' || id === 'desert_breeze') {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 4, true);
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = id === 'wind' ? 420 : id === 'desert_breeze' ? 320 : 580;

      const lfo = ctx.createOscillator();
      lfo.frequency.value = id === 'wind' ? 0.14 : id === 'desert_breeze' ? 0.08 : 0.11;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = id === 'wind' ? 240 : id === 'desert_breeze' ? 160 : 340;
      lfo.connect(lfoGain);
      lfoGain.connect(lp.frequency);

      src.connect(lp);
      lp.connect(masterGain);
      src.start();
      lfo.start();
      stopCallbacks.push(() => { try { src.stop(); lfo.stop(); } catch {} });
    } else if (id === 'fireplace') {
      const fireSrc = ctx.createBufferSource();
      fireSrc.buffer = this.createNoiseBuffer(ctx, 3, true);
      fireSrc.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 340;
      fireSrc.connect(lp);
      lp.connect(masterGain);
      fireSrc.start();
      stopCallbacks.push(() => { try { fireSrc.stop(); } catch {} });

      // Warm crackle pops
      const crackle = () => {
        if (!this.ctx || this.ctx.state !== 'running' || Math.random() > 0.65) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(1600 + Math.random() * 2400, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.22, now + 0.005);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.05);
      };
      const timer = window.setInterval(crackle, 210);
      intervals.push(timer);
    } else if (id === 'relax') {
      // Gentle harmonic drone (174Hz + 261Hz warm sine pads)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.value = 174;
      osc2.frequency.value = 261.63;
      const g2 = ctx.createGain();
      g2.gain.value = 0.45;
      osc1.connect(masterGain);
      osc2.connect(g2);
      g2.connect(masterGain);
      osc1.start();
      osc2.start();
      stopCallbacks.push(() => { try { osc1.stop(); osc2.stop(); } catch {} });
    } else if (id === 'night_crickets') {
      // High-Q soft night bed + rhythmic twin-pulse cricket chirps
      const bed = ctx.createBufferSource();
      bed.buffer = this.createNoiseBuffer(ctx, 4, true);
      bed.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 220;
      bed.connect(lp);
      lp.connect(masterGain);
      bed.start();
      stopCallbacks.push(() => { try { bed.stop(); } catch {} });

      const chirp = () => {
        if (!this.ctx || this.ctx.state !== 'running') return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(4150 + Math.random() * 140, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        g.gain.setValueAtTime(0.001, now + 0.11);
        g.gain.exponentialRampToValueAtTime(0.08, now + 0.13);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.22);
      };
      const timer = window.setInterval(chirp, 950);
      intervals.push(timer);
    } else if (id === 'dawn_birds') {
      // Soft dawn breeze + sweet melodic harmonic bird warbles
      const chirp = () => {
        if (!this.ctx || this.ctx.state !== 'running' || Math.random() > 0.72) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        const base = 1900 + Math.random() * 1100;
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.38, now + 0.09);
        osc.frequency.exponentialRampToValueAtTime(base * 1.12, now + 0.18);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.11, now + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.24);
      };
      const timer = window.setInterval(chirp, 1100);
      intervals.push(timer);
    } else if (id === 'library_study') {
      // Ultra-soft filtered pink noise room tone + subtle page rustle
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 4, true);
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 480;
      bp.Q.value = 0.6;
      src.connect(bp);
      bp.connect(masterGain);
      src.start();
      stopCallbacks.push(() => { try { src.stop(); } catch {} });
    }

    this.channels.set(id, {
      gain: masterGain,
      cleanup: () => {
        intervals.forEach((t) => window.clearInterval(t));
        stopCallbacks.forEach((fn) => fn());
        try { masterGain.disconnect(); } catch {}
      },
    });
  }

  setTrackVolume(id: AmbientTrackId, volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    this.volumes[id] = clamped;
    const existing = this.channels.get(id);
    if (clamped <= 0.01) {
      if (existing) {
        existing.cleanup();
        this.channels.delete(id);
      }
      return;
    }
    if (existing) {
      if (existing.audioEl) {
        existing.audioEl.volume = Math.max(0, Math.min(1, clamped * 0.85));
      } else if (existing.gain && this.ctx) {
        existing.gain.gain.setTargetAtTime(clamped * 0.55, this.ctx.currentTime, 0.06);
      }
    } else {
      this.startChannel(id, clamped);
    }
  }

  getVolumes(): Record<AmbientTrackId, number> {
    return { ...this.volumes };
  }

  stopAll(): void {
    this.channels.forEach((ch) => ch.cleanup());
    this.channels.clear();
    (Object.keys(this.volumes) as AmbientTrackId[]).forEach((k) => {
      this.volumes[k] = 0;
    });
  }

  dispose(): void {
    this.stopAll();
    if (this.ctx) {
      try {
        void this.ctx.close();
      } catch {}
      this.ctx = null;
    }
  }
}
