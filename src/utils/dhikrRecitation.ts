import { RecitationVoiceRole } from '../types';
import { getEffectiveVolume, subscribeAudioVolume } from './audioVolume';

export type RecitationStatus = 'idle' | 'loading' | 'playing' | 'error';

export interface RecitationSnapshot {
  activeDhikrId: string | null;
  status: RecitationStatus;
  errorMessage: string | null;
  voiceRole: RecitationVoiceRole;
}

const VOICE_STORAGE_KEY = 'maalem_dhikr_voice_role';
const AUDIO_CACHE_NAME = 'adhkar-real-mp3-v6';
const memoryAudioUrlCache = new Map<string, string>();

const HISN_AUDIO_BASE = 'https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/audio/';
const HISN_JSON_URL = 'https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/adhkar.json';
const EVERYAYAH_ALAFASY_BASE = 'https://everyayah.com/data/Alafasy_128kbps/';
const EVERYAYAH_HUSARY_MUALLIM_BASE = 'https://everyayah.com/data/Husary_Muallim_128kbps/';
const EVERYAYAH_HUSARY_BASE = 'https://everyayah.com/data/Husary_128kbps/';
const EVERYAYAH_MINSHAWY_BASE = 'https://everyayah.com/data/Minshawy_Murattal_128kbps/';

// Verified exact-text studio MP3 mappings (Sheikh Hamad Al-Durahim — Hisn al-Muslim)
// Only IDs whose spoken Arabic matches the written text verbatim are included.
const HISN_ID_AUDIO_MAP: Record<string, string> = {
  // Morning (m-1..m-12)
  'm-1': '75.mp3',
  'm-2': '76.mp3',
  'm-3': '79.mp3',
  'm-4': '77.mp3',
  'm-5': '86.mp3',
  'm-6': '87.mp3',
  'm-7': '88.mp3',
  'm-8': '83.mp3',
  'm-9': '91.mp3',
  'm-10': '90.mp3',
  'm-11': '84.mp3',
  'm-12': '94.mp3',
  // Evening — verified exact evening-wording matches only (e-1/e-3/e-6 speak "أصبحنا" in Hisn, so handled by exact-text voice)
  'e-2': '216.mp3',
  'e-4': '82.mp3',
  'e-5': '85.mp3',
  'e-7': '98.mp3',
  // After Prayer (p-1..p-8)
  'p-1': '66.mp3',
  'p-2': '67.mp3',
  'p-3': '240.mp3',
  'p-5': '241.mp3',
  'p-6': '72.mp3',
  'p-7': '59.mp3',
  'p-8': '100.mp3',
  // Sleep (s-1..s-5)
  's-1': '102.mp3',
  's-2': '101.mp3',
  's-3': '104.mp3',
  's-4': '111.mp3',
  // Daily (d-1..d-11)
  'd-1': '1.mp3',
  'd-2': '16.mp3',
  'd-3': '18.mp3',
  'd-4': '20.mp3',
  'd-5': '21.mp3',
  'd-7': '6.mp3',
  'd-8': '180.mp3',
  'd-9': '172.mp3',
  'd-10': '209.mp3',
  'd-11': '15.mp3',
  // Duas & Relief (du-1..du-6)
  'du-1': '122.mp3',
  'du-2': '124.mp3',
  'du-4': '136.mp3',
  'du-5': '123.mp3',
  // Mixed Adhkar (verified exact matches)
  'mx-1': '152.mp3',
  'mx-4': '53.mp3',
  'mx-7': '72.mp3',
  'mx-9': '121.mp3',
  'mx-10': '95.mp3',
  'mx-12': '154.mp3',
  // Tasbeeh & Walking Adhkar presets (verified exact wording)
  subhanallah: '240.mp3',
  allahuakbar: '241.mp3',
  tahlil: '92.mp3',
  salawat: '98.mp3',
  sayyid: '79.mp3',
  walk_sayyid: '79.mp3',
  morning_alert: '75.mp3',
  evening_alert: '216.mp3',
};

// Direct authentic Quran reciter ayah MP3 sequences for Quranic adhkar & walking dhikrs
const QURAN_AYAH_SEQUENCE_MAP: Record<string, string[]> = {
  'm-1': ['002255.mp3'],
  'p-8': ['002255.mp3'],
  'm-2': [
    '112001.mp3', '112002.mp3', '112003.mp3', '112004.mp3',
    '113001.mp3', '113002.mp3', '113003.mp3', '113004.mp3', '113005.mp3',
    '114001.mp3', '114002.mp3', '114003.mp3', '114004.mp3', '114005.mp3', '114006.mp3',
  ],
  's-2': ['002285.mp3', '002286.mp3'],
  kursi: ['002255.mp3'],
  yunus: ['021087.mp3'],
  hasbunallah: ['003173.mp3'],
  ikhlas: ['112001.mp3', '112002.mp3', '112003.mp3', '112004.mp3'],
  rabbana: ['002201.mp3'],
};

interface HisnJsonEntry {
  text?: string;
  filename?: string;
}

interface HisnJsonCategory {
  array?: HisnJsonEntry[];
}

let hisnNormalizedIndexPromise: Promise<{ norm: string; file: string }[]> | null = null;

function normalizeArabicForLookup(raw: string): string {
  return raw
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\u0600-\u06FF0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getHisnNormalizedIndex(): Promise<{ norm: string; file: string }[]> {
  if (!hisnNormalizedIndexPromise) {
    hisnNormalizedIndexPromise = (async () => {
      try {
        const res = await fetch(HISN_JSON_URL);
        if (!res.ok) return [];
        const data = (await res.json()) as HisnJsonCategory[];
        const items: { norm: string; file: string }[] = [];
        for (const cat of data) {
          if (!Array.isArray(cat.array)) continue;
          for (const entry of cat.array) {
            if (!entry.text || !entry.filename) continue;
            const norm = normalizeArabicForLookup(entry.text);
            if (norm.length >= 6) {
              items.push({ norm, file: `${entry.filename}.mp3` });
            }
          }
        }
        return items;
      } catch {
        return [];
      }
    })();
  }
  return hisnNormalizedIndexPromise;
}

export function stripDhikrIdPrefix(rawId: string): string {
  return rawId
    .replace(/^(home|tasbeeh|detail|walk)-/, '')
    .replace(/-(al_durahim|alafasy|husary|minshawi|man|woman|child)$/, '');
}

export function isQuranicDhikrId(dhikrId?: string | null): boolean {
  if (!dhikrId) return false;
  const baseId = stripDhikrIdPrefix(dhikrId);
  return Boolean(QURAN_AYAH_SEQUENCE_MAP[baseId]);
}

export function hasHisnStudioAudio(dhikrId?: string | null): boolean {
  if (!dhikrId) return false;
  const baseId = stripDhikrIdPrefix(dhikrId);
  return Boolean(HISN_ID_AUDIO_MAP[baseId]);
}

export function getAvailableRecitersForDhikr(dhikrId?: string | null): RecitationVoiceRole[] {
  if (!dhikrId) {
    return ['al_durahim'];
  }
  if (isQuranicDhikrId(dhikrId)) {
    const roles: RecitationVoiceRole[] = [];
    if (hasHisnStudioAudio(dhikrId)) roles.push('al_durahim');
    roles.push('alafasy', 'husary', 'minshawi');
    return roles;
  }
  return ['al_durahim'];
}

export function getAudioVoiceSummary(dhikrId: string, language: 'ar' | 'fr' | 'en'): string {
  const roles = getAvailableRecitersForDhikr(dhikrId);
  if (roles.includes('alafasy')) {
    const names = roles.includes('al_durahim')
      ? language === 'ar'
        ? 'الدريهم، العفاسي، الحصري، المنشاوي'
        : 'Al-Durahim, Alafasy, Husary, Minshawi'
      : language === 'ar'
        ? 'العفاسي، الحصري، المنشاوي'
        : 'Alafasy, Husary, Minshawi';
    return language === 'ar'
      ? `القراء المتاحون: ${names}`
      : language === 'fr'
        ? `Récitateurs disponibles : ${names}`
        : `Available reciters: ${names}`;
  }
  if (hasHisnStudioAudio(dhikrId)) {
    return language === 'ar'
      ? 'القارئ المتاح: الشيخ حمد الدريهم (حصن المسلم)'
      : language === 'fr'
        ? 'Récitateur disponible : Cheikh Hamad Al-Durahim'
        : 'Available reciter: Sheikh Hamad Al-Durahim';
  }
  return language === 'ar'
    ? 'قراءة صوتية عربية مطابقة تماماً للنص المكتوب'
    : language === 'fr'
      ? 'Lecture arabe exacte conforme au texte écrit'
      : 'Exact Arabic voice matching the written dhikr';
}

function getEveryAyahBasesForRole(role: RecitationVoiceRole): string[] {
  if (role === 'husary') return [EVERYAYAH_HUSARY_MUALLIM_BASE, EVERYAYAH_HUSARY_BASE, EVERYAYAH_ALAFASY_BASE];
  if (role === 'minshawi') return [EVERYAYAH_MINSHAWY_BASE, EVERYAYAH_ALAFASY_BASE];
  return [EVERYAYAH_ALAFASY_BASE];
}

function isStrictArabicTextMatch(queryRaw: string, candidateNorm: string): boolean {
  const qNorm = normalizeArabicForLookup(queryRaw);
  if (!qNorm || !candidateNorm) return false;
  if (qNorm.includes('امسينا') && candidateNorm.includes('اصبحنا')) return false;
  if (qNorm.includes('امسيت') && candidateNorm.includes('اصبحت')) return false;
  if (qNorm.includes('ما امسي') && candidateNorm.includes('ما اصبح')) return false;

  const qWords = qNorm.split(' ').filter((w) => w.length > 1);
  const cWords = candidateNorm.split(' ').filter((w) => w.length > 1);
  if (qWords.length < 2 || cWords.length < 2) return false;
  const cSet = new Set(cWords);
  const common = qWords.filter((w) => cSet.has(w)).length;
  const ratioQ = common / qWords.length;
  const ratioC = common / cWords.length;
  return ratioQ >= 0.78 && ratioC >= 0.68;
}

async function resolvePlaybackPlan(
  dhikrId: string,
  text: string,
  requestedRole: RecitationVoiceRole
): Promise<{
  effectiveRole: RecitationVoiceRole;
  sequences: string[][];
}> {
  const baseId = stripDhikrIdPrefix(dhikrId);
  const directHisnFile = HISN_ID_AUDIO_MAP[baseId];
  const quranCodes = QURAN_AYAH_SEQUENCE_MAP[baseId];

  // If Quranic dhikr, choose verified Qari sequence
  if (quranCodes && quranCodes.length > 0) {
    if (requestedRole === 'al_durahim' && directHisnFile) {
      return {
        effectiveRole: 'al_durahim',
        sequences: [[`${HISN_AUDIO_BASE}${directHisnFile}`]],
      };
    }
    const qariRole: RecitationVoiceRole =
      requestedRole === 'husary' || requestedRole === 'minshawi' ? requestedRole : 'alafasy';
    const bases = getEveryAyahBasesForRole(qariRole);
    return {
      effectiveRole: qariRole,
      sequences: bases.map((base) => quranCodes.map((code) => `${base}${code}`)),
    };
  }

  // Non-Quranic dhikr: ONLY use Al-Durahim MP3 if strictly verified to match the written text
  if (directHisnFile) {
    return {
      effectiveRole: 'al_durahim',
      sequences: [[`${HISN_AUDIO_BASE}${directHisnFile}`]],
    };
  }

  if (text.trim()) {
    const idx = await getHisnNormalizedIndex();
    const hit = idx.find((item) => isStrictArabicTextMatch(text, item.norm));
    if (hit) {
      return {
        effectiveRole: 'al_durahim',
        sequences: [[`${HISN_AUDIO_BASE}${hit.file}`]],
      };
    }
  }

  return {
    effectiveRole: 'al_durahim',
    sequences: [],
  };
}

function loadInitialVoiceRole(): RecitationVoiceRole {
  try {
    const saved = localStorage.getItem(VOICE_STORAGE_KEY);
    if (
      saved === 'al_durahim' ||
      saved === 'alafasy' ||
      saved === 'husary' ||
      saved === 'minshawi'
    ) {
      return saved;
    }
    if (saved === 'man') return 'alafasy';
    if (saved === 'woman') return 'al_durahim';
    if (saved === 'child') return 'husary';
  } catch {
    // ignore
  }
  return 'al_durahim';
}

let currentAudio: HTMLAudioElement | null = null;
let currentAbortController: AbortController | null = null;
let activeOnEndedCallback: (() => void) | null = null;
let activeSpeechCancel: (() => void) | null = null;
let sequenceCancelled = false;
let snapshot: RecitationSnapshot = {
  activeDhikrId: null,
  status: 'idle',
  errorMessage: null,
  voiceRole: loadInitialVoiceRole(),
};

const listeners = new Set<(next: RecitationSnapshot) => void>();

subscribeAudioVolume(() => {
  if (currentAudio) {
    const vol = getEffectiveVolume('quranAdhkar');
    currentAudio.volume = vol;
    currentAudio.muted = vol <= 0.001;
  }
});

function notify(next: RecitationSnapshot): void {
  snapshot = next;
  listeners.forEach((cb) => cb(snapshot));
}

export function getRecitationSnapshot(): RecitationSnapshot {
  return snapshot;
}

export function getDhikrVoiceRole(): RecitationVoiceRole {
  return snapshot.voiceRole;
}

export function setDhikrVoiceRole(role: RecitationVoiceRole): void {
  try {
    localStorage.setItem(VOICE_STORAGE_KEY, role);
  } catch {
    // ignore
  }
  if (snapshot.status === 'playing' || snapshot.status === 'loading') {
    stopDhikrRecitation();
  }
  notify({
    ...snapshot,
    voiceRole: role,
  });
}

export function subscribeRecitation(
  listener: (next: RecitationSnapshot) => void
): () => void {
  listeners.add(listener);
  listener(snapshot);
  return () => {
    listeners.delete(listener);
  };
}

async function getCachedAudioUrl(remoteUrl: string): Promise<string | null> {
  const mem = memoryAudioUrlCache.get(remoteUrl);
  if (mem) return mem;

  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cache = await window.caches.open(AUDIO_CACHE_NAME);
      const match = await cache.match(remoteUrl);
      if (match) {
        const blob = await match.blob();
        const url = URL.createObjectURL(blob);
        memoryAudioUrlCache.set(remoteUrl, url);
        return url;
      }
    } catch {
      // CacheStorage unavailable
    }
  }
  return null;
}

async function fetchAndCacheMp3(remoteUrl: string, signal: AbortSignal): Promise<string | null> {
  const cached = await getCachedAudioUrl(remoteUrl);
  if (cached) return cached;

  try {
    const res = await fetch(remoteUrl, { signal });
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!blob || blob.size < 256) return null;

    const url = URL.createObjectURL(blob);
    memoryAudioUrlCache.set(remoteUrl, url);

    if (typeof window !== 'undefined' && 'caches' in window) {
      try {
        const cache = await window.caches.open(AUDIO_CACHE_NAME);
        await cache.put(
          remoteUrl,
          new Response(blob, {
            headers: { 'Content-Type': blob.type || 'audio/mpeg' },
          })
        );
      } catch {
        // Ignore cache write errors
      }
    }
    return url;
  } catch {
    return null;
  }
}

export function stopDhikrRecitation(): void {
  sequenceCancelled = true;
  activeOnEndedCallback = null;
  if (activeSpeechCancel) {
    activeSpeechCancel();
    activeSpeechCancel = null;
  }
  if (currentAbortController) {
    currentAbortController.abort();
    currentAbortController = null;
  }
  if (currentAudio) {
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  notify({
    activeDhikrId: null,
    status: 'idle',
    errorMessage: null,
    voiceRole: snapshot.voiceRole,
  });
}

async function playAudioSource(
  src: string,
  dhikrId: string,
  voiceRole: RecitationVoiceRole,
  onEnded?: () => void,
  keepStateOnEnd = false
): Promise<boolean> {
  try {
    const audio = new Audio(src);
    const vol = getEffectiveVolume('quranAdhkar');
    audio.volume = vol;
    audio.muted = vol <= 0.001;
    currentAudio = audio;
    activeOnEndedCallback = onEnded || null;

    return await new Promise<boolean>((resolve) => {
      let settled = false;
      audio.onended = () => {
        if (currentAudio === audio) {
          const cb = activeOnEndedCallback;
          activeOnEndedCallback = null;
          currentAudio = null;
          if (!keepStateOnEnd) {
            notify({
              activeDhikrId: null,
              status: 'idle',
              errorMessage: null,
              voiceRole: snapshot.voiceRole,
            });
          }
          cb?.();
        }
        if (!settled) {
          settled = true;
          resolve(true);
        }
      };
      audio.onerror = () => {
        if (currentAudio === audio) {
          activeOnEndedCallback = null;
          currentAudio = null;
        }
        if (!settled) {
          settled = true;
          resolve(false);
        }
      };
      audio
        .play()
        .then(() => {
          notify({
            activeDhikrId: dhikrId,
            status: 'playing',
            errorMessage: null,
            voiceRole,
          });
          if (!onEnded && !settled) {
            settled = true;
            resolve(true);
          }
        })
        .catch(() => {
          if (currentAudio === audio) {
            activeOnEndedCallback = null;
            currentAudio = null;
          }
          if (!settled) {
            settled = true;
            resolve(false);
          }
        });
    });
  } catch {
    return false;
  }
}

async function playSingleClipBlocking(
  remoteUrl: string,
  dhikrId: string,
  voiceRole: RecitationVoiceRole,
  signal: AbortSignal,
  keepStateOnEnd: boolean
): Promise<boolean> {
  if (signal.aborted || sequenceCancelled) return false;
  const cachedUrl = await fetchAndCacheMp3(remoteUrl, signal);
  if (signal.aborted || sequenceCancelled) return false;
  const src = cachedUrl || remoteUrl;

  return new Promise<boolean>((resolve) => {
    try {
      const audio = new Audio(src);
      const vol = getEffectiveVolume('quranAdhkar');
      audio.volume = vol;
      audio.muted = vol <= 0.001;
      currentAudio = audio;

      audio.onended = () => {
        if (currentAudio === audio) currentAudio = null;
        if (!keepStateOnEnd && !sequenceCancelled) {
          notify({
            activeDhikrId: null,
            status: 'idle',
            errorMessage: null,
            voiceRole: snapshot.voiceRole,
          });
        }
        resolve(true);
      };
      audio.onerror = () => {
        if (currentAudio === audio) currentAudio = null;
        resolve(false);
      };
      audio
        .play()
        .then(() => {
          notify({
            activeDhikrId: dhikrId,
            status: 'playing',
            errorMessage: null,
            voiceRole,
          });
        })
        .catch(() => {
          if (currentAudio === audio) currentAudio = null;
          resolve(false);
        });
    } catch {
      resolve(false);
    }
  });
}

async function playExactWrittenTextSpeech(
  dhikrId: string,
  text: string,
  signal: AbortSignal,
  onEnded?: () => void
): Promise<boolean> {
  const cleanText = text.replace(/\(\d+\)/g, '').replace(/[()﴿﴾۞]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleanText) return false;

  // 1. Try server exact-text Arabic synthesis endpoint (/api/adhkar/recite) if available
  try {
    const res = await fetch('/api/adhkar/recite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dhikrId, text: cleanText, voiceRole: 'man' }),
      signal,
    });
    if (res.ok) {
      const data = (await res.json()) as { audioDataUrl?: string; audioBase64?: string; mimeType?: string };
      const dataUrl =
        data.audioDataUrl ||
        (data.audioBase64 ? `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}` : '');
      if (dataUrl && !signal.aborted && !sequenceCancelled) {
        const ok = await playSingleClipBlocking(dataUrl, dhikrId, 'al_durahim', signal, false);
        if (ok) {
          onEnded?.();
          return true;
        }
      }
    }
  } catch {
    // fallback to browser Arabic SpeechSynthesis below
  }

  // 2. Fallback to Web Speech API reading the exact written Arabic text word-for-word
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      return await new Promise<boolean>((resolve) => {
        const utter = new SpeechSynthesisUtterance(cleanText);
        utter.lang = 'ar-SA';
        utter.rate = 0.88;
        const voices = window.speechSynthesis.getVoices();
        const arVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
        if (arVoice) utter.voice = arVoice;
        const vol = getEffectiveVolume('quranAdhkar');
        utter.volume = Math.max(0, Math.min(1, vol));

        activeSpeechCancel = () => {
          window.speechSynthesis.cancel();
        };

        utter.onstart = () => {
          if (!sequenceCancelled) {
            notify({
              activeDhikrId: dhikrId,
              status: 'playing',
              errorMessage: null,
              voiceRole: 'al_durahim',
            });
          }
        };
        utter.onend = () => {
          activeSpeechCancel = null;
          if (!sequenceCancelled) {
            notify({
              activeDhikrId: null,
              status: 'idle',
              errorMessage: null,
              voiceRole: snapshot.voiceRole,
            });
            onEnded?.();
          }
          resolve(true);
        };
        utter.onerror = () => {
          activeSpeechCancel = null;
          resolve(false);
        };
        window.speechSynthesis.speak(utter);
      });
    } catch {
      return false;
    }
  }

  return false;
}

function isNotificationOrAlertId(dhikrId: string): boolean {
  return (
    dhikrId.startsWith('morning_alert') ||
    dhikrId.startsWith('evening_alert') ||
    dhikrId.startsWith('sleep') ||
    dhikrId.startsWith('notif') ||
    dhikrId.startsWith('alert') ||
    dhikrId.startsWith('reminder')
  );
}

export async function toggleDhikrRecitation(
  dhikrId: string,
  text: string,
  fallbackErrorText: string,
  overrideRole?: RecitationVoiceRole,
  onEnded?: () => void,
  options?: { allowAiTts?: boolean }
): Promise<void> {
  const voiceRole = overrideRole ?? snapshot.voiceRole;
  const allowAiTts = options?.allowAiTts ?? false;

  if (
    snapshot.activeDhikrId === dhikrId &&
    (snapshot.status === 'playing' || snapshot.status === 'loading') &&
    !overrideRole
  ) {
    stopDhikrRecitation();
    return;
  }

  stopDhikrRecitation();
  sequenceCancelled = false;

  const controller = new AbortController();
  currentAbortController = controller;

  notify({
    activeDhikrId: dhikrId,
    status: 'loading',
    errorMessage: null,
    voiceRole,
  });

  try {
    const plan = await resolvePlaybackPlan(dhikrId, text, voiceRole);
    if (controller.signal.aborted || sequenceCancelled) return;

    for (const sequence of plan.sequences) {
      if (controller.signal.aborted || sequenceCancelled) return;
      let sequenceSucceeded = true;
      for (let i = 0; i < sequence.length; i++) {
        if (controller.signal.aborted || sequenceCancelled) return;
        const isLast = i === sequence.length - 1;
        const ok = await playSingleClipBlocking(
          sequence[i],
          dhikrId,
          plan.effectiveRole,
          controller.signal,
          !isLast
        );
        if (!ok) {
          sequenceSucceeded = false;
          break;
        }
      }
      if (sequenceSucceeded) {
        if (!sequenceCancelled) onEnded?.();
        return;
      }
    }

    // Never use AI TTS or synthetic voice for notifications, period alerts, or unless explicitly allowed
    if (
      allowAiTts &&
      !isNotificationOrAlertId(dhikrId) &&
      !controller.signal.aborted &&
      !sequenceCancelled &&
      text.trim()
    ) {
      const spokenOk = await playExactWrittenTextSpeech(dhikrId, text, controller.signal, onEnded);
      if (spokenOk) return;
    }

    if (!controller.signal.aborted && !sequenceCancelled) {
      notify({
        activeDhikrId: dhikrId,
        status: 'error',
        errorMessage: fallbackErrorText,
        voiceRole: plan.effectiveRole,
      });
    }
  } catch {
    if (!controller.signal.aborted && !sequenceCancelled) {
      notify({
        activeDhikrId: dhikrId,
        status: 'error',
        errorMessage: fallbackErrorText,
        voiceRole,
      });
    }
  } finally {
    if (currentAbortController === controller) {
      currentAbortController = null;
    }
  }
}

/**
 * Play authentic human morning or evening Adhkar audio recording matching the exact period.
 * Strictly human voice recordings (Hisn al-Muslim / authentic Qari fallback); never AI TTS.
 */
export async function playMorningEveningAudio(period: 'morning' | 'evening'): Promise<void> {
  const id = period === 'morning' ? 'morning_alert' : 'evening_alert';
  const fallbackText =
    period === 'morning'
      ? 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ.'
      : 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ.';
  await toggleDhikrRecitation(
    id,
    fallbackText,
    'تعذّر تشغيل التلاوة الصوتية.',
    'al_durahim',
    undefined,
    { allowAiTts: false }
  );
  // If studio audio failed/errored (e.g. offline), reset quietly without robotic speech
  if (snapshot.activeDhikrId === id && snapshot.status === 'error') {
    const qariUrl = `${EVERYAYAH_ALAFASY_BASE}002255.mp3`;
    const started = await playAudioSource(qariUrl, id, 'alafasy');
    if (!started) {
      stopDhikrRecitation();
    }
  }
}

const SLEEP_REMINDER_AYAH_CODES = [
  '002255.mp3',
  '112001.mp3', '112002.mp3', '112003.mp3', '112004.mp3',
  '113001.mp3', '113002.mp3', '113003.mp3', '113004.mp3', '113005.mp3',
  '114001.mp3', '114002.mp3', '114003.mp3', '114004.mp3', '114005.mp3', '114006.mp3',
];

export async function playSleepAyatReminder(overrideRole?: RecitationVoiceRole): Promise<void> {
  stopDhikrRecitation();
  sequenceCancelled = false;

  const role = overrideRole ?? snapshot.voiceRole;
  const qariBase = role === 'al_durahim' ? EVERYAYAH_ALAFASY_BASE : getEveryAyahBasesForRole(role)[0];
  const controller = new AbortController();
  currentAbortController = controller;

  for (const ayahCode of SLEEP_REMINDER_AYAH_CODES) {
    if (sequenceCancelled || controller.signal.aborted) break;
    const remoteUrl = `${qariBase}${ayahCode}`;
    const src = (await fetchAndCacheMp3(remoteUrl, controller.signal)) || remoteUrl;
    if (sequenceCancelled || controller.signal.aborted) break;

    await new Promise<void>((resolve) => {
      playAudioSource(src, `sleep-ayat-${ayahCode}`, role, () => resolve(), false).then((started) => {
        if (!started) resolve();
      });
    });
  }

  if (currentAbortController === controller) {
    currentAbortController = null;
  }
}

export interface PeriodReminderAlertContent {
  headline: string;
  verseText: string;
  verseRef: string;
  hadithText: string;
  hadithRef: string;
  fullBody: string;
  source: string;
}

export const ADHKAR_PERIOD_ALERTS: Record<
  'morning' | 'evening' | 'sleep',
  {
    titleAr: string;
    sourceAr: string;
    ayat: { text: string; ref: string }[];
    hadiths: { text: string; ref: string }[];
  }
> = {
  morning: {
    titleAr: 'وقت أذكار الصباح — نور وبركة وحفظ ليومك',
    sourceAr: 'أذكار الصباح · آية وحديث نبوي',
    ayat: [
      {
        text: '﴿فَسُبْحَانَ اللَّهِ حِينَ تُمْسُونَ وَحِينَ تُصْبِحُونَ ۝ وَلَهُ الْحَمْدُ فِي السَّمَاوَاتِ وَالْأَرْضِ وَعَشِيًّا وَحِينَ تُظْهِرُونَ﴾',
        ref: 'سورة الروم: ١٧-١٨',
      },
      {
        text: '﴿وَسَبِّحْ بِحَمْدِ رَبِّكَ قَبْلَ طُلُوعِ الشَّمْسِ وَقَبْلَ غُرُوبِهَا﴾',
        ref: 'سورة طه: ١٣٠',
      },
      {
        text: '﴿وَاذْكُر رَّبَّكَ فِي نَفْسِكَ تَضَرُّعًا وَخِيفَةً وَدُونَ الْجَهْرِ مِنَ الْقَوْلِ بِالْغُدُوِّ وَالْآصَالِ وَلَا تَكُن مِّنَ الْغَافِلِينَ﴾',
        ref: 'سورة الأعراف: ٢٠٥',
      },
    ],
    hadiths: [
      {
        text: 'كان النبي ﷺ إذا أصبح قال: «أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ»',
        ref: 'رواه مسلم (٢٧٢٣)',
      },
      {
        text: 'قال رسول الله ﷺ: «مَنْ قَالَ حِينَ يُصْبِحُ وَحِينَ يُمْسِي: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ مِائَةَ مَرَّةٍ، لَمْ يَأْتِ أَحَدٌ يَوْمَ الْقِيَامَةِ بِأَفْضَلَ مِمَّا جَاءَ بِهِ إِلَّا أَحَدٌ قَالَ مِثْلَ مَا قَالَ أَوْ زَادَ عَلَيْهِ»',
        ref: 'رواه مسلم (٢٦٩٢)',
      },
    ],
  },
  evening: {
    titleAr: 'وقت أذكار المساء — طمأنينة القلب وحصن الليل',
    sourceAr: 'أذكار المساء · آية وحديث نبوي',
    ayat: [
      {
        text: '﴿فَاصْبِرْ إِنَّ وَعْدَ اللَّهِ حَقٌّ وَاسْتَغْفِرْ لِذَنبِكَ وَسَبِّحْ بِحَمْدِ رَبِّكَ بِالْعَشِيِّ وَالْإِبْكَارِ﴾',
        ref: 'سورة غافر: ٥٥',
      },
      {
        text: '﴿الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾',
        ref: 'سورة الرعد: ٢٨',
      },
    ],
    hadiths: [
      {
        text: 'كان النبي ﷺ إذا أمسى قال: «أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ»',
        ref: 'رواه مسلم (٢٧٢٣)',
      },
      {
        text: 'قال رسول الله ﷺ: «مَنْ قَالَ: بسمِ اللهِ الذي لا يَضُرُّ مع اسمِهِ شيءٌ في الأرضِ ولا في السماءِ وهو السميعُ العليمُ، ثلاثَ مراتٍ لم يَضُرَّهُ شيءٌ»',
        ref: 'رواه أبو داود والترمذي وصححه',
      },
    ],
  },
  sleep: {
    titleAr: 'وقت أذكار النوم — آية الكرسي والمعوذات وحفظ الملائكة',
    sourceAr: 'أذكار النوم · آية وحديث صحيح',
    ayat: [
      {
        text: '﴿اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ﴾',
        ref: 'آية الكرسي — سورة البقرة: ٢٥٥',
      },
      {
        text: '﴿آمَنَ الرَّسُولُ بِمَا أُنزِلَ إِلَيْهِ مِن رَّبِّهِ وَالْمُؤْمِنُونَ ۚ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ﴾',
        ref: 'خواتيم سورة البقرة: ٢٨٥-٢٨٦',
      },
    ],
    hadiths: [
      {
        text: 'قال النبي ﷺ: «إِذَا أَوَيْتَ إِلَى فِرَاشِكَ فَاقْرَأْ آيَةَ الْكُرْسِيِّ، لَنْ يَزَالَ عَلَيْكَ مِنَ اللَّهِ حَافِظٌ وَلَا يَقْرَبَكَ شَيْطَانٌ حَتَّى تُصْبِحَ»',
        ref: 'رواه البخاري (٢٣١١)',
      },
      {
        text: 'قال رسول الله ﷺ: «مَنْ قَرَأَ بِالْآيَتَيْنِ مِنْ آخِرِ سُورَةِ الْبَقَرَةِ فِي لَيْلَةٍ كَفَتَاهُ»',
        ref: 'متفق عليه (البخاري ومسلم)',
      },
    ],
  },
};

export function getPeriodReminderCard(
  period: 'morning' | 'evening' | 'sleep',
  mode: 'both' | 'ayat' | 'hadith' = 'both'
): PeriodReminderAlertContent {
  const cfg = ADHKAR_PERIOD_ALERTS[period];
  const daySeed = new Date().getDate();
  const ayah = cfg.ayat[daySeed % cfg.ayat.length];
  const hadith = cfg.hadiths[daySeed % cfg.hadiths.length];

  let fullBody = '';
  if (mode === 'ayat') {
    fullBody = `${ayah.text} (${ayah.ref})`;
  } else if (mode === 'hadith') {
    fullBody = `${hadith.text} [${hadith.ref}]`;
  } else {
    fullBody = `${hadith.text} [${hadith.ref}]`;
  }

  return {
    headline: cfg.titleAr,
    verseText: mode === 'hadith' ? '' : ayah.text,
    verseRef: mode === 'hadith' ? '' : ayah.ref,
    hadithText: mode === 'ayat' ? '' : hadith.text,
    hadithRef: mode === 'ayat' ? '' : hadith.ref,
    fullBody,
    source: cfg.sourceAr,
  };
}
