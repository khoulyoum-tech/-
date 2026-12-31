import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Copy,
  Download,
  Headphones,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Scissors,
  Sliders,
  Square,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';

interface AudioRecorderStudioViewProps {
  language: Language;
}

interface StudioClip {
  id: string;
  name: string;
  durationSec: number;
  url: string;
  createdAt: string;
}

function encodeAudioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const bytesPerSample = 2;
  const dataSize = length * numChannels * bytesPerSample;
  const wav = new ArrayBuffer(44 + dataSize);
  const view = new DataView(wav);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let ch = 0; ch < numChannels; ch++) {
    channels.push(buffer.getChannelData(ch));
  }

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, channels[ch][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([wav], { type: 'audio/wav' });
}

function createImpulseResponse(ctx: BaseAudioContext, durationSec = 2.0, decay = 2.8): AudioBuffer {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * durationSec);
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  return impulse;
}

interface EqPresetDef {
  id: string;
  labelAr: string;
  labelFr: string;
  bassDb: number;
  midDb: number;
  trebleDb: number;
}

const STUDIO_EQ_PRESETS: EqPresetDef[] = [
  { id: 'classic', labelAr: 'كلاسيكي', labelFr: 'Classique', bassDb: 2, midDb: 1, trebleDb: 2.5 },
  { id: 'blues', labelAr: 'البلوز', labelFr: 'Blues', bassDb: 3.5, midDb: -1, trebleDb: 2 },
  { id: 'pop', labelAr: 'البوب', labelFr: 'Pop', bassDb: 2.5, midDb: 2, trebleDb: 3.5 },
  { id: 'deep', labelAr: 'عميق', labelFr: 'Profond', bassDb: 6, midDb: 0.5, trebleDb: -2 },
  { id: 'thick', labelAr: 'سميك', labelFr: 'Épais', bassDb: 4.5, midDb: 3.5, trebleDb: -1.5 },
  { id: 'quran_warm', labelAr: 'قرآني دافئ', labelFr: 'Coran Chaud', bassDb: 3, midDb: 2.5, trebleDb: 1.5 },
  { id: 'crystal', labelAr: 'نقي كريستالي', labelFr: 'Cristal Pur', bassDb: -1, midDb: 2, trebleDb: 5 },
  { id: 'broadcast', labelAr: 'صوت إذاعي', labelFr: 'Radio FM', bassDb: 4, midDb: 3, trebleDb: 4 },
  { id: 'dome_soft', labelAr: 'قبة الحرم', labelFr: 'Dôme Sacré', bassDb: 3, midDb: 1.5, trebleDb: 2 },
  { id: 'nasheed', labelAr: 'إنشاد شجي', labelFr: 'Nashid Doux', bassDb: 2, midDb: 3, trebleDb: 3 },
  { id: 'bright', labelAr: 'مشرق وواضح', labelFr: 'Brillant', bassDb: -2, midDb: 1, trebleDb: 5.5 },
  { id: 'bass_boost', labelAr: 'جهير عريض', labelFr: 'Basses+', bassDb: 7, midDb: -1, trebleDb: 0 },
  { id: 'flat', labelAr: 'طبيعي متوازن', labelFr: 'Naturel', bassDb: 0, midDb: 0, trebleDb: 0 },
  { id: 'night', labelAr: 'ليلي هادئ', labelFr: 'Nuit Douce', bassDb: 1.5, midDb: 1.5, trebleDb: -2.5 },
  { id: 'stage_eq', labelAr: 'مسرحي حاد', labelFr: 'Scène', bassDb: 1, midDb: 4, trebleDb: 3.5 },
  { id: 'dewy', labelAr: 'تلاوة ندية', labelFr: 'Récitation', bassDb: 2.5, midDb: 2.5, trebleDb: 2.5 },
];

interface AcousticRoomDef {
  id: string;
  labelAr: string;
  labelFr: string;
  durationSec: number;
  decay: number;
  wetPct: number;
  toneColor: string;
}

const STUDIO_ACOUSTIC_EFFECTS: AcousticRoomDef[] = [
  { id: 'none', labelAr: 'لا يوجد', labelFr: 'Aucun', durationSec: 0, decay: 1, wetPct: 0, toneColor: '#475569' },
  { id: 'epic', labelAr: 'ملحمي', labelFr: 'Épique', durationSec: 2.9, decay: 2.0, wetPct: 55, toneColor: '#7c3aed' },
  { id: 'sunset', labelAr: 'غروب الشمس', labelFr: 'Coucher', durationSec: 1.8, decay: 2.5, wetPct: 35, toneColor: '#ea580c' },
  { id: 'neon', labelAr: 'نيون', labelFr: 'Néon', durationSec: 1.4, decay: 2.1, wetPct: 40, toneColor: '#06b6d4' },
  { id: 'closeup', labelAr: 'عن قرب', labelFr: 'Proche', durationSec: 0.6, decay: 3.5, wetPct: 16, toneColor: '#0284c7' },
  { id: 'opera', labelAr: 'دار الأوبرا', labelFr: 'Opéra', durationSec: 3.1, decay: 1.8, wetPct: 52, toneColor: '#b91c1c' },
  { id: 'theater', labelAr: 'مسرح', labelFr: 'Théâtre', durationSec: 2.2, decay: 2.2, wetPct: 42, toneColor: '#d97706' },
  { id: 'concert', labelAr: 'حفلة', labelFr: 'Concert', durationSec: 2.5, decay: 2.1, wetPct: 48, toneColor: '#be185d' },
  { id: 'echo', labelAr: 'صدى صوت', labelFr: 'Écho', durationSec: 2.4, decay: 1.6, wetPct: 58, toneColor: '#4f46e5' },
  { id: 'warm', labelAr: 'دافئ', labelFr: 'Chaud', durationSec: 1.2, decay: 2.9, wetPct: 26, toneColor: '#c2410c' },
  { id: 'pop_room', labelAr: 'البوب', labelFr: 'Pop Studio', durationSec: 1.3, decay: 2.7, wetPct: 28, toneColor: '#ec4899' },
  { id: 'open_field', labelAr: 'حقل مفتوح', labelFr: 'Plein Air', durationSec: 1.6, decay: 3.1, wetPct: 22, toneColor: '#16a34a' },
  { id: 'transparent', labelAr: 'شفاف', labelFr: 'Transparent', durationSec: 0.9, decay: 3.2, wetPct: 18, toneColor: '#0ea5e9' },
  { id: 'valley', labelAr: 'وادي', labelFr: 'Vallée', durationSec: 3.4, decay: 1.5, wetPct: 60, toneColor: '#15803d' },
  { id: 'hall', labelAr: 'قاعة', labelFr: 'Salle', durationSec: 2.3, decay: 2.3, wetPct: 44, toneColor: '#6d28d9' },
  { id: 'bathroom', labelAr: 'حمام', labelFr: 'Cabine Carrelée', durationSec: 1.0, decay: 1.7, wetPct: 46, toneColor: '#0891b2' },
  { id: 'practice', labelAr: 'غرفة التدريب', labelFr: 'Salle Répétition', durationSec: 0.75, decay: 3.0, wetPct: 20, toneColor: '#334155' },
  { id: 'enchanting', labelAr: 'ساحر', labelFr: 'Enchanteur', durationSec: 2.7, decay: 2.0, wetPct: 50, toneColor: '#9333ea' },
  { id: 'dreamy', labelAr: 'مثل الأحلام', labelFr: 'Onirique', durationSec: 3.2, decay: 1.7, wetPct: 56, toneColor: '#db2777' },
  { id: 'haram_dome', labelAr: 'قبة الحرم', labelFr: 'Grande Mosquée', durationSec: 2.8, decay: 2.0, wetPct: 48, toneColor: '#047857' },
  { id: 'andalusi', labelAr: 'رواق أندلسي', labelFr: 'Cour Andalouse', durationSec: 2.1, decay: 2.4, wetPct: 38, toneColor: '#b45309' },
  { id: 'karaoke_hall', labelAr: 'استوديو الإنشاد', labelFr: 'Studio Chant', durationSec: 1.9, decay: 2.4, wetPct: 36, toneColor: '#1d4ed8' },
];

export const AudioRecorderStudioView: React.FC<AudioRecorderStudioViewProps> = ({ language }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState(
    language === 'fr'
      ? 'Prêt pour enregistrer ou importer un fichier audio'
      : 'جاهز للتسجيل بصوت نقي أو استيراد ملف صوتي للتحرير'
  );

  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [undoStack, setUndoStack] = useState<AudioBuffer[]>([]);
  const [clipName, setClipName] = useState('تسجيل تلاوة / خاطرة');
  const [trimStartPct, setTrimStartPct] = useState(0);
  const [trimEndPct, setTrimEndPct] = useState(100);

  // WavePad Ribbon Tab + StarMaker Mixer Drawer
  const [ribbonTab, setRibbonTab] = useState<'home' | 'edit' | 'levels' | 'effects' | 'tools'>('home');
  const [studioDrawerTab, setStudioDrawerTab] = useState<'mixer' | 'eq' | 'effects' | 'lyrics'>('effects');

  // DSP Studio Effects & StarMaker Params
  const [reverbPct, setReverbPct] = useState(32); // 0..75
  const [selectedEqId, setSelectedEqId] = useState<string>('quran_warm');
  const [selectedRoomId, setSelectedRoomId] = useState<string>('haram_dome');
  const [pitchSemitones, setPitchSemitones] = useState<number>(0); // -6..+6
  const [voiceGainPct, setVoiceGainPct] = useState<number>(100); // 40..150
  const [clarityEq, setClarityEq] = useState(true);
  const [noiseFilter, setNoiseFilter] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<0.75 | 1 | 1.25>(1);

  // Teleprompter Lyrics Overlay
  const [showTeleprompter, setShowTeleprompter] = useState(false);
  const [teleprompterText, setTeleprompterText] = useState(
    'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nالْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ\nالرَّحْمَٰنِ الرَّحِيمِ\nمَالِكِ يَوْمِ الدِّينِ\nإِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ'
  );
  const [lyricsFontSize, setLyricsFontSize] = useState(20);

  const [isPlaying, setIsPlaying] = useState(false);
  const [savedClips, setSavedClips] = useState<StudioClip[]>([]);
  const [liveMonitorEnabled, setLiveMonitorEnabled] = useState(true);
  const [isMonitorPreviewing, setIsMonitorPreviewing] = useState(false);
  const [liveInputPct, setLiveInputPct] = useState(0);
  const [headphoneMode, setHeadphoneMode] = useState(true);
  const [monitorGainPct, setMonitorGainPct] = useState(80);
  const [showFxPopup, setShowFxPopup] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const liveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const editorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const recordTimerRef = useRef<number | null>(null);
  const recordCtxRef = useRef<AudioContext | null>(null);
  const monitorGainNodeRef = useRef<GainNode | null>(null);
  const liveInputGainRef = useRef<GainNode | null>(null);
  const liveBassRef = useRef<BiquadFilterNode | null>(null);
  const liveMidRef = useRef<BiquadFilterNode | null>(null);
  const liveTrebleRef = useRef<BiquadFilterNode | null>(null);
  const liveDryGainRef = useRef<GainNode | null>(null);
  const liveWetGainRef = useRef<GainNode | null>(null);
  const liveConvolverRef = useRef<ConvolverNode | null>(null);
  const playCtxRef = useRef<AudioContext | null>(null);
  const playSrcRef = useRef<AudioBufferSourceNode | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastVuUpdateMsRef = useRef<number>(0);

  const getAudioCtx = (interactive = false) => {
    const Ctx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    return interactive ? new Ctx({ latencyHint: 'interactive' }) : new Ctx();
  };

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
      if (monitorGainNodeRef.current) {
        monitorGainNodeRef.current.gain.value = 0;
        monitorGainNodeRef.current = null;
      }
      void recordCtxRef.current?.close().catch(() => undefined);
      playSrcRef.current?.stop();
      void playCtxRef.current?.close().catch(() => undefined);
    };
  }, []);

  useEffect(() => {
    const actx = recordCtxRef.current;
    if (!actx) return;
    if (monitorGainNodeRef.current) {
      monitorGainNodeRef.current.gain.setTargetAtTime(
        liveMonitorEnabled ? (monitorGainPct / 100) * 1.15 : 0,
        actx.currentTime,
        0.02
      );
    }
    if (liveInputGainRef.current) {
      liveInputGainRef.current.gain.setTargetAtTime(
        Math.max(0.3, Math.min(1.75, voiceGainPct / 100)),
        actx.currentTime,
        0.02
      );
    }
    const eq = STUDIO_EQ_PRESETS.find((e) => e.id === selectedEqId) || STUDIO_EQ_PRESETS[0];
    if (liveBassRef.current) liveBassRef.current.gain.setTargetAtTime(eq.bassDb, actx.currentTime, 0.03);
    if (liveMidRef.current) liveMidRef.current.gain.setTargetAtTime(eq.midDb + (clarityEq ? 2.5 : 0), actx.currentTime, 0.03);
    if (liveTrebleRef.current) liveTrebleRef.current.gain.setTargetAtTime(eq.trebleDb, actx.currentTime, 0.03);

    const room = STUDIO_ACOUSTIC_EFFECTS.find((r) => r.id === selectedRoomId) || STUDIO_ACOUSTIC_EFFECTS[0];
    const effectiveWet = room.id === 'none' ? 0 : Math.max(reverbPct, room.wetPct);
    if (liveDryGainRef.current) {
      liveDryGainRef.current.gain.setTargetAtTime(1 - (effectiveWet / 100) * 0.35, actx.currentTime, 0.03);
    }
    if (liveWetGainRef.current) {
      liveWetGainRef.current.gain.setTargetAtTime(effectiveWet > 0 ? (effectiveWet / 100) * 0.82 : 0, actx.currentTime, 0.03);
    }
    if (liveConvolverRef.current && room.durationSec > 0) {
      try {
        liveConvolverRef.current.buffer = createImpulseResponse(actx, Math.min(2.6, room.durationSec), room.decay);
      } catch {
        // Keep existing impulse if busy
      }
    }
  }, [liveMonitorEnabled, monitorGainPct, voiceGainPct, selectedEqId, selectedRoomId, reverbPct, clarityEq]);

  // Draw static edited waveform canvas whenever buffer or trim markers change
  useEffect(() => {
    const canvas = editorCanvasRef.current;
    if (!canvas || !audioBuffer) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    // Draw selected region background
    const sx = (trimStartPct / 100) * w;
    const ex = (trimEndPct / 100) * w;
    ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
    ctx.fillRect(sx, 0, Math.max(0, ex - sx), h);

    // Draw waveform bars
    const data = audioBuffer.getChannelData(0);
    const step = Math.max(1, Math.floor(data.length / w));
    ctx.fillStyle = '#38bdf8';
    for (let x = 0; x < w; x++) {
      let peak = 0;
      const start = x * step;
      for (let j = 0; j < step && start + j < data.length; j++) {
        const val = Math.abs(data[start + j]);
        if (val > peak) peak = val;
      }
      const barH = Math.max(2, peak * (h * 0.85));
      const inRegion = x >= sx && x <= ex;
      ctx.fillStyle = inRegion ? '#34d399' : '#475569';
      ctx.fillRect(x, (h - barH) / 2, 1.5, barH);
    }

    // Trim marker lines
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(sx, 0, 2.5, h);
    ctx.fillRect(Math.max(0, ex - 2.5), 0, 2.5, h);
  }, [audioBuffer, trimStartPct, trimEndPct]);

  const drawLiveWaveform = () => {
    const analyser = analyserRef.current;
    const canvas = liveCanvasRef.current;
    if (!analyser || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufLen = analyser.frequencyBinCount;
    const dataArr = new Uint8Array(bufLen);

    const tick = () => {
      analyser.getByteTimeDomainData(dataArr);
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, w, h);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#34d399';
      ctx.beginPath();
      const sliceW = w / bufLen;
      let x = 0;
      let sumSq = 0;
      for (let i = 0; i < bufLen; i++) {
        const centered = (dataArr[i] - 128) / 128.0;
        sumSq += centered * centered;
        const v = dataArr[i] / 128.0;
        const y = (v * h) / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceW;
      }
      ctx.lineTo(w, h / 2);
      ctx.stroke();
      const now = performance.now();
      if (now - lastVuUpdateMsRef.current >= 70) {
        lastVuUpdateMsRef.current = now;
        const rms = Math.sqrt(sumSq / bufLen);
        setLiveInputPct(Math.min(100, Math.round(rms * 320)));
      }
      animFrameRef.current = requestAnimationFrame(tick);
    };
    tick();
  };

  const cleanupLiveAudioGraph = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (monitorGainNodeRef.current) {
      monitorGainNodeRef.current.gain.value = 0;
      monitorGainNodeRef.current = null;
    }
    liveInputGainRef.current = null;
    liveBassRef.current = null;
    liveMidRef.current = null;
    liveTrebleRef.current = null;
    liveDryGainRef.current = null;
    liveWetGainRef.current = null;
    liveConvolverRef.current = null;
    analyserRef.current = null;
    void recordCtxRef.current?.close().catch(() => undefined);
    recordCtxRef.current = null;
    mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    mediaStreamRef.current = null;
    setLiveInputPct(0);
  };

  const setupLiveAudioGraph = async (stream: MediaStream, monitorOn: boolean) => {
    const actx = getAudioCtx(true);
    if (actx.state === 'suspended') {
      await actx.resume();
    }
    recordCtxRef.current = actx;
    const src = actx.createMediaStreamSource(stream);
    const analyser = actx.createAnalyser();
    analyser.fftSize = 512;
    src.connect(analyser);
    analyserRef.current = analyser;

    // Live DSP monitoring graph (Input -> Filter -> EQ -> Dry/Convolver -> Safety Limiter -> MonitorGain -> Headphones/Speakers)
    const inputGain = actx.createGain();
    inputGain.gain.value = Math.max(0.3, Math.min(1.75, voiceGainPct / 100));
    liveInputGainRef.current = inputGain;
    src.connect(inputGain);

    let head: AudioNode = inputGain;
    if (noiseFilter) {
      const hp = actx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 95;
      const lp = actx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 8500;
      head.connect(hp);
      hp.connect(lp);
      head = lp;
    }

    const eq = STUDIO_EQ_PRESETS.find((e) => e.id === selectedEqId) || STUDIO_EQ_PRESETS[0];
    const bass = actx.createBiquadFilter();
    bass.type = 'lowshelf';
    bass.frequency.value = 180;
    bass.gain.value = eq.bassDb;
    liveBassRef.current = bass;

    const mid = actx.createBiquadFilter();
    mid.type = 'peaking';
    mid.frequency.value = 1600;
    mid.Q.value = 1.0;
    mid.gain.value = eq.midDb + (clarityEq ? 2.5 : 0);
    liveMidRef.current = mid;

    const treble = actx.createBiquadFilter();
    treble.type = 'highshelf';
    treble.frequency.value = 5500;
    treble.gain.value = eq.trebleDb;
    liveTrebleRef.current = treble;

    head.connect(bass);
    bass.connect(mid);
    mid.connect(treble);

    const safetyLimiter = actx.createDynamicsCompressor();
    safetyLimiter.threshold.value = -8;
    safetyLimiter.knee.value = 6;
    safetyLimiter.ratio.value = 12;
    safetyLimiter.attack.value = 0.002;
    safetyLimiter.release.value = 0.08;

    const monitorGain = actx.createGain();
    monitorGain.gain.value = monitorOn ? (monitorGainPct / 100) * 1.15 : 0;
    monitorGainNodeRef.current = monitorGain;
    safetyLimiter.connect(monitorGain);
    monitorGain.connect(actx.destination);

    const room = STUDIO_ACOUSTIC_EFFECTS.find((r) => r.id === selectedRoomId) || STUDIO_ACOUSTIC_EFFECTS[0];
    const effectiveWet = room.id === 'none' ? 0 : Math.max(reverbPct, room.wetPct);

    const dryGain = actx.createGain();
    dryGain.gain.value = 1 - (effectiveWet / 100) * 0.35;
    liveDryGainRef.current = dryGain;
    treble.connect(dryGain);
    dryGain.connect(safetyLimiter);

    const convolver = actx.createConvolver();
    convolver.buffer = createImpulseResponse(actx, Math.max(0.6, Math.min(2.6, room.durationSec || 1.6)), room.decay || 2.2);
    liveConvolverRef.current = convolver;
    const wetGain = actx.createGain();
    wetGain.gain.value = effectiveWet > 0 ? (effectiveWet / 100) * 0.82 : 0;
    liveWetGainRef.current = wetGain;
    treble.connect(convolver);
    convolver.connect(wetGain);
    wetGain.connect(safetyLimiter);

    drawLiveWaveform();
  };

  const togglePreRecordMonitor = async () => {
    if (isRecording) return;
    setMicError(null);
    if (isMonitorPreviewing) {
      cleanupLiveAudioGraph();
      setIsMonitorPreviewing(false);
      setStatusMsg('تم إيقاف فحص السماع المباشر — يمكنك بدء التسجيل في أي وقت.');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError('متصفحك لا يدعم الوصول المباشر للميكروفون.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: !headphoneMode,
          noiseSuppression: noiseFilter,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;
      setLiveMonitorEnabled(true);
      await setupLiveAudioGraph(stream, true);
      setIsMonitorPreviewing(true);
      setStatusMsg('فحص السماع والميكروفون نشط الآن — تكلم وجرّب المؤثرات والصدى قبل بدء التسجيل!');
    } catch {
      setMicError('يرجى السماح بإذن الميكروفون لتفعيل السماع المباشر.');
    }
  };

  const startRecording = async () => {
    setMicError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError('متصفحك لا يدعم التسجيل المباشر من الميكروفون.');
      return;
    }
    if (isMonitorPreviewing) {
      cleanupLiveAudioGraph();
      setIsMonitorPreviewing(false);
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: !headphoneMode,
          noiseSuppression: noiseFilter,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;
      await setupLiveAudioGraph(stream, liveMonitorEnabled);

      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const chosenType = preferredTypes.find((t) => typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(t));
      const mr = chosenType ? new MediaRecorder(stream, { mimeType: chosenType }) : new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      const startedAtMs = Date.now();
      mr.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || chosenType || 'audio/webm' });
        const approxDur = Math.max(1, Math.round((Date.now() - startedAtMs) / 1000));
        const rawUrl = URL.createObjectURL(blob);
        try {
          const arrBuf = await blob.arrayBuffer();
          const decodeCtx = getAudioCtx();
          const decoded = await decodeCtx.decodeAudioData(arrBuf);
          setAudioBuffer(decoded);
          setTrimStartPct(0);
          setTrimEndPct(100);
          setUndoStack([]);
          setSavedClips((prev) => [
            {
              id: `clip-raw-${Date.now()}`,
              name: `${clipName || 'تسجيل'} (${new Date().toLocaleTimeString('ar-DZ')})`,
              durationSec: decoded.duration,
              url: rawUrl,
              createdAt: new Date().toLocaleTimeString('ar-DZ'),
            },
            ...prev,
          ]);
          setStatusMsg(`تم التقاط التسجيل وحفظه (${decoded.duration.toFixed(1)} ثانية) — جاهز للمونتاج والتصدير`);
          void decodeCtx.close().catch(() => undefined);
        } catch {
          setSavedClips((prev) => [
            {
              id: `clip-blob-${Date.now()}`,
              name: `${clipName || 'تسجيل'} (${new Date().toLocaleTimeString('ar-DZ')})`,
              durationSec: approxDur,
              url: rawUrl,
              createdAt: new Date().toLocaleTimeString('ar-DZ'),
            },
            ...prev,
          ]);
          setStatusMsg(`تم حفظ التسجيل في مكتبة الاستوديو بالأسفل (${approxDur} ثانية) ويمكنك تشغيله وتنزيله.`);
        }
      };

      mediaRecorderRef.current = mr;
      mr.start(150);
      setIsRecording(true);
      setIsPaused(false);
      setRecordSeconds(0);
      setStatusMsg(
        liveMonitorEnabled
          ? 'جاري التسجيل الحي — المراقبة الصوتية المباشرة مع المؤثرات تعمل الآن!'
          : 'جاري التسجيل الصوتي الحي...'
      );
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setMicError('يرجى السماح بإذن الميكروفون للتسجيل أو استخدام زر استيراد ملف صوتي.');
    }
  };

  const pauseOrResume = () => {
    const mr = mediaRecorderRef.current;
    if (!mr) return;
    if (isPaused) {
      mr.resume();
      setIsPaused(false);
      setStatusMsg('استئناف التسجيل...');
    } else {
      mr.pause();
      setIsPaused(true);
      setStatusMsg('تم إيقاف التسجيل مؤقتاً');
    }
  };

  const stopRecording = () => {
    if (recordTimerRef.current) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    cleanupLiveAudioGraph();
    setIsMonitorPreviewing(false);
    setIsRecording(false);
    setIsPaused(false);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const arr = await file.arrayBuffer();
      const actx = getAudioCtx();
      const decoded = await actx.decodeAudioData(arr);
      setAudioBuffer(decoded);
      setClipName(file.name.replace(/\.[^.]+$/, ''));
      setTrimStartPct(0);
      setTrimEndPct(100);
      setUndoStack([]);
      setStatusMsg(`تم استيراد "${file.name}" (${decoded.duration.toFixed(1)} ثانية)`);
      void actx.close().catch(() => undefined);
    } catch {
      setStatusMsg('تنسيق الملف الصوتي غير مدعوم في المتصفح.');
    }
    e.target.value = '';
  };

  // Render audioBuffer through Studio DSP chain (3-Band EQ + Acoustic Room Convolver + Pitch/Speed)
  const buildDspGraph = (ctx: BaseAudioContext, srcNode: AudioBufferSourceNode) => {
    const pitchRatio = Math.pow(2, pitchSemitones / 12);
    srcNode.playbackRate.value = playbackSpeed * pitchRatio;

    const eq = STUDIO_EQ_PRESETS.find((e) => e.id === selectedEqId) || STUDIO_EQ_PRESETS[0];
    const room = STUDIO_ACOUSTIC_EFFECTS.find((r) => r.id === selectedRoomId) || STUDIO_ACOUSTIC_EFFECTS[0];

    let head: AudioNode = srcNode;

    const inputGain = ctx.createGain();
    inputGain.gain.value = Math.max(0.25, Math.min(1.6, voiceGainPct / 100));
    head.connect(inputGain);
    head = inputGain;

    if (noiseFilter) {
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 105;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 8200;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -20;
      comp.ratio.value = 3;
      head.connect(hp);
      hp.connect(lp);
      lp.connect(comp);
      head = comp;
    }

    // 3-band EQ
    const bassFilter = ctx.createBiquadFilter();
    bassFilter.type = 'lowshelf';
    bassFilter.frequency.value = 180;
    bassFilter.gain.value = eq.bassDb;

    const midFilter = ctx.createBiquadFilter();
    midFilter.type = 'peaking';
    midFilter.frequency.value = 1600;
    midFilter.Q.value = 1.0;
    midFilter.gain.value = eq.midDb + (clarityEq ? 2.5 : 0);

    const trebleFilter = ctx.createBiquadFilter();
    trebleFilter.type = 'highshelf';
    trebleFilter.frequency.value = 5500;
    trebleFilter.gain.value = eq.trebleDb;

    head.connect(bassFilter);
    bassFilter.connect(midFilter);
    midFilter.connect(trebleFilter);
    head = trebleFilter;

    const effectiveWet = room.id === 'none' ? 0 : Math.max(reverbPct, room.wetPct);
    const dryGain = ctx.createGain();
    dryGain.gain.value = 1 - (effectiveWet / 100) * 0.35;
    head.connect(dryGain);
    dryGain.connect(ctx.destination);

    if (effectiveWet > 0 && room.durationSec > 0) {
      const convolver = ctx.createConvolver();
      convolver.buffer = createImpulseResponse(ctx, room.durationSec, room.decay);
      const wetGain = ctx.createGain();
      wetGain.gain.value = (effectiveWet / 100) * 0.78;
      head.connect(convolver);
      convolver.connect(wetGain);
      wetGain.connect(ctx.destination);
    }
  };

  const renderProcessedBuffer = async (srcBuffer: AudioBuffer): Promise<AudioBuffer> => {
    const pitchRatio = Math.pow(2, pitchSemitones / 12);
    const rate = playbackSpeed * pitchRatio;
    const room = STUDIO_ACOUSTIC_EFFECTS.find((r) => r.id === selectedRoomId) || STUDIO_ACOUSTIC_EFFECTS[0];
    const tailSec = room.durationSec > 0 && reverbPct > 0 ? Math.min(2.5, room.durationSec * 0.7) : 0;
    const outLength = Math.max(1, Math.floor(srcBuffer.length / rate) + Math.floor(srcBuffer.sampleRate * tailSec));
    const offline = new OfflineAudioContext(srcBuffer.numberOfChannels, outLength, srcBuffer.sampleRate);
    const src = offline.createBufferSource();
    src.buffer = srcBuffer;
    buildDspGraph(offline, src);
    src.start(0);
    return offline.startRendering();
  };

  const playProcessedPreview = () => {
    if (!audioBuffer) return;
    if (isPlaying) {
      playSrcRef.current?.stop();
      setIsPlaying(false);
      return;
    }
    const actx = getAudioCtx();
    playCtxRef.current = actx;
    const src = actx.createBufferSource();
    src.buffer = audioBuffer;
    buildDspGraph(actx, src);

    const startOffset = (trimStartPct / 100) * audioBuffer.duration;
    const dur = Math.max(0.1, ((trimEndPct - trimStartPct) / 100) * audioBuffer.duration);
    src.onended = () => setIsPlaying(false);
    src.start(0, startOffset, dur);
    playSrcRef.current = src;
    setIsPlaying(true);
  };

  const handleTrimClip = () => {
    if (!audioBuffer) return;
    const startSample = Math.floor((trimStartPct / 100) * audioBuffer.length);
    const endSample = Math.floor((trimEndPct / 100) * audioBuffer.length);
    const len = endSample - startSample;
    if (len <= 100) return;

    const actx = getAudioCtx();
    const out = actx.createBuffer(audioBuffer.numberOfChannels, len, audioBuffer.sampleRate);
    for (let ch = 0; ch < audioBuffer.numberOfChannels; ch++) {
      out.copyToChannel(audioBuffer.getChannelData(ch).slice(startSample, endSample), ch);
    }
    void actx.close().catch(() => undefined);

    setUndoStack((prev) => [...prev.slice(-8), audioBuffer]);
    setAudioBuffer(out);
    setTrimStartPct(0);
    setTrimEndPct(100);
    setStatusMsg(`تم قص المقطع بنجاح — المدة الجديدة: ${out.duration.toFixed(1)} ثانية`);
  };

  const handleDuplicateSelection = () => {
    if (!audioBuffer) return;
    const startSample = Math.floor((trimStartPct / 100) * audioBuffer.length);
    const endSample = Math.floor((trimEndPct / 100) * audioBuffer.length);
    const sliceLen = endSample - startSample;
    if (sliceLen <= 100) return;

    const actx = getAudioCtx();
    const out = actx.createBuffer(
      audioBuffer.numberOfChannels,
      audioBuffer.length + sliceLen,
      audioBuffer.sampleRate
    );
    for (let ch = 0; ch < audioBuffer.numberOfChannels; ch++) {
      const orig = audioBuffer.getChannelData(ch);
      const dest = out.getChannelData(ch);
      dest.set(orig, 0);
      dest.set(orig.slice(startSample, endSample), audioBuffer.length);
    }
    void actx.close().catch(() => undefined);

    setUndoStack((prev) => [...prev.slice(-8), audioBuffer]);
    setAudioBuffer(out);
    setStatusMsg(`تم نسخ وتكرار الجزء المحدد وإلحاقه (${out.duration.toFixed(1)} ثانية)`);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setAudioBuffer(prev);
    setTrimStartPct(0);
    setTrimEndPct(100);
    setStatusMsg('تم التراجع عن آخر تعديل صوتي.');
  };

  const handleExportAndSave = async (downloadImmediate: boolean) => {
    if (!audioBuffer) return;
    setStatusMsg('جاري معالجة المؤثرات وتصدير ملف WAV النقي...');
    const processed = await renderProcessedBuffer(audioBuffer);
    const wavBlob = encodeAudioBufferToWavBlob(processed);
    const url = URL.createObjectURL(wavBlob);

    if (downloadImmediate) {
      const a = document.createElement('a');
      a.href = url;
      a.download = `${clipName || 'recording'}.wav`;
      a.click();
    }

    setSavedClips((prev) => [
      {
        id: `clip-${Date.now()}`,
        name: clipName || 'تسجيل صوتي',
        durationSec: processed.duration,
        url,
        createdAt: new Date().toLocaleTimeString('ar-DZ'),
      },
      ...prev,
    ]);
    setStatusMsg('تم حفظ المقطع بالصوت المعالج في مكتبة الاستوديو بنجاح.');
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'} className="w-full max-w-full min-w-0 overflow-x-clip space-y-5 pb-10">
      {/* Studio Header */}
      <section
        className="w-full max-w-full min-w-0 rounded-3xl p-4 sm:p-7 border shadow-[var(--shadow-card)] text-white"
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #0c4a6e 100%)',
          borderColor: 'rgba(56, 189, 248, 0.4)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-sky-400/20 border border-sky-300/40 flex items-center justify-center shrink-0">
              <Mic className="w-6 h-6 text-sky-300" />
            </div>
            <div>
              <h1 className="font-arabic-display text-xl sm:text-2xl font-bold">
                {language === 'ar' ? 'استوديو التسجيل الصوتي والمونتاج الاحترافي' : 'Pro Audio Recording & Editing Studio'}
              </h1>
              <p className="text-xs sm:text-sm text-sky-100/85 mt-1">
                {statusMsg}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[42px] px-4 py-2 rounded-2xl text-xs font-bold bg-white/15 hover:bg-white/25 border border-white/25 inline-flex items-center gap-1.5"
            >
              <Upload className="w-4 h-4" />
              <span>استيراد صوت للتحرير</span>
            </button>
          </div>
        </div>

        {/* PocketWavePad Ribbon Bar */}
        <div className="mt-4 flex flex-wrap gap-1.5 border-b border-white/15 pb-3">
          {(
            [
              { id: 'home', ar: 'الرئيسية', fr: 'Accueil' },
              { id: 'edit', ar: 'تحرير', fr: 'Modifier' },
              { id: 'levels', ar: 'المستويات', fr: 'Niveaux' },
              { id: 'effects', ar: 'المؤثرات', fr: 'Effets' },
              { id: 'tools', ar: 'الأدوات', fr: 'Outils' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setRibbonTab(tab.id);
                if (tab.id === 'effects') setStudioDrawerTab('effects');
                if (tab.id === 'levels') setStudioDrawerTab('mixer');
              }}
              className={`min-h-[34px] px-3.5 py-1 rounded-xl text-xs font-bold transition cursor-pointer ${
                ribbonTab === tab.id
                  ? 'bg-sky-400 text-slate-950 shadow'
                  : 'bg-white/10 text-sky-100 hover:bg-white/20'
              }`}
            >
              {language === 'fr' ? tab.fr : tab.ar}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowTeleprompter((v) => !v)}
            className={`min-h-[34px] px-3.5 py-1 rounded-xl text-xs font-bold ms-auto border cursor-pointer ${
              showTeleprompter
                ? 'bg-amber-400 text-slate-950 border-amber-300'
                : 'bg-white/10 text-amber-200 border-white/20'
            }`}
          >
            📜 {language === 'fr' ? 'Paroles / Prompteur' : 'النص والقراءة التلقائية'}
          </button>
        </div>

        {/* Teleprompter Lyrics Overlay */}
        {showTeleprompter && (
          <div className="mt-3 rounded-2xl bg-slate-950/75 border border-amber-300/35 p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-amber-300">
                {language === 'fr' ? 'Texte de récitation / Chant' : 'لوحة النص أثناء التسجيل'}
              </span>
              <label className="flex items-center gap-2 text-white/80">
                <span>{language === 'fr' ? 'Taille' : 'حجم الخط'}:</span>
                <input
                  type="range"
                  min={14}
                  max={30}
                  value={lyricsFontSize}
                  onChange={(e) => setLyricsFontSize(Number(e.target.value))}
                  className="w-24 accent-amber-400"
                />
              </label>
            </div>
            <textarea
              value={teleprompterText}
              onChange={(e) => setTeleprompterText(e.target.value)}
              rows={4}
              className="w-full rounded-xl bg-black/50 border border-white/15 p-3 font-arabic-serif text-white text-center leading-loose outline-none"
              style={{ fontSize: `${lyricsFontSize}px` }}
            />
          </div>
        )}

        {/* Live Microphone Waveform & WavePad Transport Bar */}
        <div className="mt-4 rounded-2xl bg-black/45 border border-white/15 p-4 space-y-4">
          {/* Animated Real-time VU Meter */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-cyan-200">
                {isRecording
                  ? 'مؤشر الصوت الحي أثناء التسجيل'
                  : isMonitorPreviewing
                  ? 'فحص الميكروفون والسماع الحي نشط'
                  : 'مؤشر استجابة الميكروفون (VU Meter)'}
              </span>
              <span dir="ltr" className="text-emerald-300 font-mono">
                {formatDigits(liveInputPct)}%
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-900 overflow-hidden border border-white/10">
              <div
                className={`h-full transition-all duration-75 ${
                  liveInputPct > 82 ? 'bg-rose-500' : liveInputPct > 45 ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
                style={{ width: `${liveInputPct}%` }}
              />
            </div>
          </div>

          <canvas
            ref={liveCanvasRef}
            width={720}
            height={90}
            className="w-full h-20 rounded-xl border border-white/10"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div dir="ltr" className="font-mono text-2xl font-bold tabular-nums text-emerald-300">
              {formatDigits(formatTimer(recordSeconds))}.00
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!isRecording ? (
                <>
                  <button
                    type="button"
                    onClick={() => void togglePreRecordMonitor()}
                    className={`min-h-[46px] px-4 py-2.5 rounded-2xl text-xs font-bold inline-flex items-center gap-2 border cursor-pointer transition ${
                      isMonitorPreviewing
                        ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-lg'
                        : 'bg-white/10 hover:bg-white/20 text-cyan-100 border-cyan-300/35'
                    }`}
                  >
                    <Headphones className="w-4 h-4" />
                    <span>{isMonitorPreviewing ? 'إيقاف اختبار السماع' : 'اختبار الميكروفون والسماع'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void startRecording()}
                    className="min-h-[46px] px-6 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold inline-flex items-center gap-2 shadow-lg cursor-pointer"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                    <span>{language === 'fr' ? 'Enregistrer' : 'بدء التسجيل الحي'}</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={pauseOrResume}
                    className="min-h-[44px] px-4 py-2 rounded-2xl bg-amber-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                    <span>{isPaused ? 'استئناف' : 'إيقاف مؤقت'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="min-h-[44px] px-5 py-2 rounded-2xl bg-white text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Square className="w-4 h-4 fill-current" />
                    <span>إنهاء وتحرير</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Real-time Mic Feedback / Live Ear Monitor + Headphone Mode + Quick FX Row */}
          <div className="space-y-2.5 pt-2 border-t border-white/10 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (recordCtxRef.current && recordCtxRef.current.state === 'suspended') {
                      void recordCtxRef.current.resume();
                    }
                    const nextVal = !liveMonitorEnabled;
                    setLiveMonitorEnabled(nextVal);
                    setStatusMsg(
                      nextVal
                        ? 'تم تفعيل سماع صوتك الحي أثناء التسجيل ✓ (يُفضّل سماعات الرأس)'
                        : 'تم كتم السماع المباشر — التسجيل مستمر بنقاء تام'
                    );
                  }}
                  className={`min-h-[42px] px-3.5 py-1.5 rounded-xl font-bold inline-flex items-center gap-2 border cursor-pointer transition ${
                    liveMonitorEnabled
                      ? 'bg-emerald-500/30 border-emerald-400 text-emerald-100'
                      : 'bg-rose-500/20 border-rose-300/40 text-rose-100'
                  }`}
                >
                  {liveMonitorEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  <span>
                    {liveMonitorEnabled
                      ? 'سماع صوتي أثناء التسجيل: مفعّل ✓'
                      : 'سماع صوتي أثناء التسجيل: متوقف (اضغط للتمكين)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setHeadphoneMode((v) => !v)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl font-bold border cursor-pointer transition ${
                    headphoneMode
                      ? 'bg-cyan-500/25 border-cyan-300 text-cyan-100'
                      : 'bg-white/10 border-white/20 text-white/80'
                  }`}
                >
                  {headphoneMode ? '🎧 وضع السماعات (استوديو نقي)' : '🔊 مكبر الصوت (منع الصدى المرتد)'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowFxPopup(true)}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl font-bold bg-amber-400 text-slate-950 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sliders className="w-4 h-4" />
                  <span>نافذة المؤثرات الفورية ({STUDIO_ACOUSTIC_EFFECTS.find((r) => r.id === selectedRoomId)?.labelAr})</span>
                </button>
              </div>

              <label className="flex items-center gap-2 text-sky-100/85 font-bold">
                <span>مستوى السماع ({formatDigits(monitorGainPct)}%)</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={monitorGainPct}
                  onChange={(e) => setMonitorGainPct(Number(e.target.value))}
                  className="w-24 sm:w-28 accent-emerald-400"
                />
              </label>
            </div>

            {/* Pinned Zero-Scroll Quick FX Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-cyan-200">مؤثر صوتي فوري:</span>
              {['haram_dome', 'andalusi', 'echo', 'concert', 'opera', 'valley', 'closeup', 'none'].map((id) => {
                const eff = STUDIO_ACOUSTIC_EFFECTS.find((r) => r.id === id);
                if (!eff) return null;
                const active = selectedRoomId === eff.id;
                return (
                  <button
                    key={eff.id}
                    type="button"
                    onClick={() => {
                      setSelectedRoomId(eff.id);
                      setReverbPct(eff.wetPct);
                    }}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border cursor-pointer transition ${
                      active
                        ? 'bg-cyan-400 text-slate-950 border-cyan-200'
                        : 'bg-white/10 text-white/85 border-white/15 hover:bg-white/20'
                    }`}
                  >
                    {eff.labelAr}
                  </button>
                );
              })}
            </div>
          </div>

          {micError && (
            <div className="text-xs font-bold text-amber-300">{micError}</div>
          )}
        </div>
      </section>

      {/* Zero-Scroll Quick FX & EQ Popup Modal via Portal (Fits all phone screens cleanly) */}
      {showFxPopup &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            dir={language === 'ar' ? 'rtl' : 'ltr'}
            className="fixed inset-0 z-[130] flex items-center justify-center p-2.5 sm:p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
            onClick={() => setShowFxPopup(false)}
          >
            <div
              className="w-full max-w-[min(100vw-20px,36rem)] max-h-[88dvh] overflow-y-auto rounded-3xl p-4 sm:p-5 bg-slate-900 border border-cyan-400/35 text-white shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-2.5">
                <h3 className="text-sm sm:text-base font-extrabold text-cyan-300 flex items-center gap-2">
                  <Sliders className="w-4 h-4" />
                  <span>مؤثرات الاستوديو الفورية أثناء التسجيل والمعاينة</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowFxPopup(false)}
                  className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
                >
                  إغلاق
                </button>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {STUDIO_ACOUSTIC_EFFECTS.map((room) => {
                  const active = selectedRoomId === room.id;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => {
                        setSelectedRoomId(room.id);
                        setReverbPct(room.wetPct);
                      }}
                      className={`rounded-xl p-2 text-center border text-xs font-bold cursor-pointer ${
                        active ? 'bg-cyan-400 text-slate-950 border-cyan-200' : 'bg-white/10 text-white border-white/15'
                      }`}
                    >
                      {room.labelAr}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-2 pt-2 border-t border-white/15">
                <p className="text-xs font-bold text-amber-300">المعادل الصوتي (EQ):</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {STUDIO_EQ_PRESETS.slice(0, 8).map((eq) => (
                    <button
                      key={eq.id}
                      type="button"
                      onClick={() => setSelectedEqId(eq.id)}
                      className={`rounded-xl p-2 text-xs font-bold border cursor-pointer ${
                        selectedEqId === eq.id
                          ? 'bg-amber-400 text-slate-950 border-amber-200'
                          : 'bg-white/10 text-white border-white/15'
                      }`}
                    >
                      {eq.labelAr}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* StarMaker-Style Studio Mixer, 16 EQ Presets & 22 Room Effects Rack */}
      <section className="rounded-3xl p-5 sm:p-6 border border-white/15 bg-gradient-to-br from-slate-900 via-[#151829] to-slate-950 text-white shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <h2 className="text-sm sm:text-base font-extrabold">
              {language === 'fr' ? 'Console Audio, Égaliseur 16 courbes & 22 Effets' : 'الميكسر الاحترافي، المعادل الصوتي (16) والمؤثرات الصوتية (22)'}
            </h2>
          </div>
          <div className="flex gap-1.5">
            {(
              [
                { id: 'effects', ar: 'المؤثرات (22)', fr: 'Effets (22)' },
                { id: 'eq', ar: 'المعادل EQ (16)', fr: 'Égaliseur (16)' },
                { id: 'mixer', ar: 'الصوت والطبقة', fr: 'Mixeur / Pitch' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setStudioDrawerTab(t.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
                  studioDrawerTab === t.id
                    ? 'bg-cyan-400 text-slate-950'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {language === 'fr' ? t.fr : t.ar}
              </button>
            ))}
          </div>
        </div>

        {studioDrawerTab === 'effects' && (
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {STUDIO_ACOUSTIC_EFFECTS.map((room) => {
              const active = selectedRoomId === room.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => {
                    setSelectedRoomId(room.id);
                    if (room.wetPct > 0) setReverbPct(room.wetPct);
                    else setReverbPct(0);
                  }}
                  className={`rounded-2xl p-2 text-center transition cursor-pointer border ${
                    active
                      ? 'border-cyan-400 ring-2 ring-cyan-400/50 bg-cyan-500/15'
                      : 'border-white/10 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <div
                    className="w-full h-9 rounded-xl mb-1.5 flex items-center justify-center text-white text-xs font-bold"
                    style={{ background: `linear-gradient(135deg, ${room.toneColor}, #0f172a)` }}
                  >
                    {room.id === 'none' ? '∅' : '🎙'}
                  </div>
                  <div className="text-[11px] font-bold truncate">
                    {language === 'fr' ? room.labelFr : room.labelAr}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {studioDrawerTab === 'eq' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {STUDIO_EQ_PRESETS.map((eq) => {
              const active = selectedEqId === eq.id;
              const bars = [
                Math.max(15, 50 + eq.bassDb * 5),
                Math.max(15, 50 + eq.midDb * 6),
                Math.max(15, 50 + eq.trebleDb * 5),
              ];
              return (
                <button
                  key={eq.id}
                  type="button"
                  onClick={() => setSelectedEqId(eq.id)}
                  className={`rounded-2xl p-2.5 border text-center transition cursor-pointer ${
                    active
                      ? 'border-amber-400 bg-amber-400/15 ring-2 ring-amber-400/40'
                      : 'border-white/10 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-end justify-center gap-1.5 h-8 mb-1.5">
                    {bars.map((h, i) => (
                      <span
                        key={i}
                        className="w-2 rounded-t bg-gradient-to-t from-cyan-400 to-amber-300"
                        style={{ height: `${Math.min(100, h)}%` }}
                      />
                    ))}
                  </div>
                  <div className="text-xs font-bold truncate">
                    {language === 'fr' ? eq.labelFr : eq.labelAr}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {studioDrawerTab === 'mixer' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-bold">
            <label className="rounded-2xl bg-white/5 border border-white/10 p-3 space-y-2">
              <div className="flex justify-between">
                <span>{language === 'fr' ? 'Gain Voix' : 'تضخيم الصوت'}</span>
                <span className="text-cyan-300 tabular-nums">{formatDigits(voiceGainPct)}%</span>
              </div>
              <input
                type="range"
                min={40}
                max={150}
                value={voiceGainPct}
                onChange={(e) => setVoiceGainPct(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </label>

            <label className="rounded-2xl bg-white/5 border border-white/10 p-3 space-y-2">
              <div className="flex justify-between">
                <span>{language === 'fr' ? 'Tonalité (Pitch)' : 'درجة النبرة (Pitch)'}</span>
                <span className="text-amber-300 tabular-nums" dir="ltr">
                  {pitchSemitones > 0 ? `+${pitchSemitones}` : pitchSemitones} st
                </span>
              </div>
              <input
                type="range"
                min={-6}
                max={6}
                step={1}
                value={pitchSemitones}
                onChange={(e) => setPitchSemitones(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>

            <label className="rounded-2xl bg-white/5 border border-white/10 p-3 space-y-2">
              <div className="flex justify-between">
                <span>{language === 'fr' ? 'Intensité Réverb' : 'قوة الصدى'}</span>
                <span className="text-emerald-300 tabular-nums">{formatDigits(reverbPct)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={75}
                value={reverbPct}
                onChange={(e) => setReverbPct(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>
          </div>
        )}
      </section>

      {/* Non-Destructive Editor & DSP Effects Workbench */}
      {audioBuffer && (
        <section
          className="rounded-3xl p-5 sm:p-6 border space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
              <Waves className="w-5 h-5 shrink-0" style={{ color: 'var(--accent-primary)' }} />
              <input
                type="text"
                value={clipName}
                onChange={(e) => setClipName(e.target.value)}
                aria-label="اسم المقطع"
                className="flex-1 min-h-[40px] px-3 rounded-xl text-sm font-bold border outline-none"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--accent-gold)' }}>
              المدة: {formatDigits(audioBuffer.duration.toFixed(2))} ثانية
            </span>
          </div>

          <canvas
            ref={editorCanvasRef}
            width={760}
            height={110}
            className="w-full h-28 rounded-2xl border border-slate-700"
          />

          {/* Trim Range Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-bold">
            <label className="space-y-1">
              <span style={{ color: 'var(--text-secondary)' }}>
                بداية التحديد ({formatDigits(trimStartPct)}%)
              </span>
              <input
                type="range"
                min={0}
                max={Math.max(1, trimEndPct - 5)}
                value={trimStartPct}
                onChange={(e) => setTrimStartPct(Number(e.target.value))}
                className="w-full accent-[var(--accent-primary)]"
              />
            </label>
            <label className="space-y-1">
              <span style={{ color: 'var(--text-secondary)' }}>
                نهاية التحديد ({formatDigits(trimEndPct)}%)
              </span>
              <input
                type="range"
                min={Math.min(99, trimStartPct + 5)}
                max={100}
                value={trimEndPct}
                onChange={(e) => setTrimEndPct(Number(e.target.value))}
                className="w-full accent-[var(--accent-gold)]"
              />
            </label>
          </div>

          {/* Cut / Duplicate / Preview / Export Buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={playProcessedPreview}
              className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              {isPlaying ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isPlaying ? 'إيقاف المعاينة' : 'استماع مع المؤثرات'}</span>
            </button>

            <button
              type="button"
              onClick={handleTrimClip}
              className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <Scissors className="w-4 h-4 text-amber-500" />
              <span>قص الجزء المحدد</span>
            </button>

            <button
              type="button"
              onClick={handleDuplicateSelection}
              className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <Copy className="w-4 h-4 text-sky-500" />
              <span>نسخ وتكرار المقطع</span>
            </button>

            <button
              type="button"
              disabled={undoStack.length === 0}
              onClick={handleUndo}
              className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border disabled:opacity-40"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-secondary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <RotateCcw className="w-4 h-4" />
              <span>تراجع</span>
            </button>

            <button
              type="button"
              onClick={() => void handleExportAndSave(true)}
              className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ms-auto"
              style={{ backgroundColor: 'var(--accent-gold)', color: '#FFFFFF' }}
            >
              <Download className="w-4 h-4" />
              <span>تنزيل WAV وحفظ</span>
            </button>
          </div>

          {/* DSP Studio Effects Panel */}
          <div
            className="rounded-2xl p-4 border space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
              <Sliders className="w-4 h-4" />
              <span>المؤثرات الصوتية الهندسية (تُطبَّق في المعاينة والتصدير):</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
              <label className="text-xs font-bold space-y-1">
                <span style={{ color: 'var(--text-primary)' }}>
                  صدى المسجد والرحاب ({formatDigits(reverbPct)}%)
                </span>
                <input
                  type="range"
                  min={0}
                  max={70}
                  value={reverbPct}
                  onChange={(e) => setReverbPct(Number(e.target.value))}
                  className="w-full accent-[var(--accent-primary)]"
                />
              </label>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setClarityEq((v) => !v)}
                  className="min-h-[38px] px-3 rounded-xl text-xs font-bold border"
                  style={{
                    backgroundColor: clarityEq ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: clarityEq ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  تحسين وضوح الصوت {clarityEq ? '✓' : ''}
                </button>
                <button
                  type="button"
                  onClick={() => setNoiseFilter((v) => !v)}
                  className="min-h-[38px] px-3 rounded-xl text-xs font-bold border"
                  style={{
                    backgroundColor: noiseFilter ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: noiseFilter ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  تصفية الضوضاء {noiseFilter ? '✓' : ''}
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
                  السرعة:
                </span>
                {([0.75, 1, 1.25] as const).map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setPlaybackSpeed(sp)}
                    className="min-h-[34px] px-2.5 rounded-lg text-xs font-bold border"
                    style={{
                      backgroundColor: playbackSpeed === sp ? 'var(--accent-gold)' : 'var(--bg-surface)',
                      color: playbackSpeed === sp ? '#FFFFFF' : 'var(--text-secondary)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    {sp}×
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Saved Recordings Library */}
      {savedClips.length > 0 && (
        <section
          className="rounded-3xl p-5 border space-y-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            التسجيلات المحفوظة ({formatDigits(savedClips.length)})
          </h2>
          <div className="space-y-2.5">
            {savedClips.map((clip) => (
              <div
                key={clip.id}
                className="rounded-2xl p-3.5 border flex flex-wrap items-center justify-between gap-3"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                    {clip.name}
                  </div>
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {formatDigits(clip.durationSec.toFixed(1))} ثانية · {clip.createdAt}
                  </div>
                </div>
                <audio controls src={clip.url} className="h-9 w-full sm:w-auto sm:max-w-[260px]" />
                <div className="flex items-center gap-2">
                  <a
                    href={clip.url}
                    download={`${clip.name}.wav`}
                    className="min-h-[36px] px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>تنزيل</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSavedClips((prev) => prev.filter((c) => c.id !== clip.id))}
                    className="p-2 rounded-xl text-red-500 hover:bg-red-500/15"
                    aria-label="حذف"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
