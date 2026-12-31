import { getEffectiveVolume, subscribeAudioVolume } from './audioVolume';

export type QuranAudioStatus = 'idle' | 'loading' | 'playing' | 'error';

export interface QuranAudioState {
  status: QuranAudioStatus;
  surahNumber: number | null;
  ayahNumber: number | null;
  reciterId: string;
  continuous: boolean;
  playbackRate: number;
  errorMsg: string | null;
}

const DEFAULT_RECITER_ID = 'alafasy';

let state: QuranAudioState = {
  status: 'idle',
  surahNumber: null,
  ayahNumber: null,
  reciterId: DEFAULT_RECITER_ID,
  continuous: true,
  playbackRate: 1,
  errorMsg: null,
};

let activeAudio: HTMLAudioElement | null = null;
const listeners = new Set<(s: QuranAudioState) => void>();

subscribeAudioVolume(() => {
  if (activeAudio) {
    const vol = getEffectiveVolume('quranAdhkar');
    activeAudio.volume = vol;
    activeAudio.muted = vol <= 0.001;
  }
});

function emit(patch: Partial<QuranAudioState>): void {
  state = { ...state, ...patch };
  listeners.forEach((cb) => cb(state));
}

export function getQuranAudioState(): QuranAudioState {
  return state;
}

export function subscribeQuranAudio(cb: (s: QuranAudioState) => void): () => void {
  listeners.add(cb);
  cb(state);
  return () => {
    listeners.delete(cb);
  };
}

export function buildEveryAyahUrl(
  folder: string,
  surahNumber: number,
  ayahNumber: number
): string {
  const sss = String(surahNumber).padStart(3, '0');
  const aaa = String(ayahNumber).padStart(3, '0');
  return `https://everyayah.com/data/${folder}/${sss}${aaa}.mp3`;
}

export function stopQuranAudio(): void {
  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  emit({
    status: 'idle',
    ayahNumber: null,
    errorMsg: null,
  });
}

export function setQuranAudioReciter(reciterId: string): void {
  emit({ reciterId });
}

export function setQuranPlaybackRate(rate: number): void {
  const safeRate = Math.min(1.5, Math.max(0.75, rate));
  if (activeAudio) {
    activeAudio.playbackRate = safeRate;
  }
  emit({ playbackRate: safeRate });
}

export async function playQuranAyah(params: {
  surahNumber: number;
  ayahNumber: number;
  totalAyahsInSurah: number;
  reciterId: string;
  everyAyahFolder: string;
  continuous: boolean;
  playbackRate?: number;
  onAyahAdvance?: (nextAyah: number) => void;
  fallbackErrorMsg: string;
}): Promise<void> {
  const {
    surahNumber,
    ayahNumber,
    totalAyahsInSurah,
    reciterId,
    everyAyahFolder,
    continuous,
    playbackRate,
    onAyahAdvance,
    fallbackErrorMsg,
  } = params;

  const isSamePlaying =
    state.status === 'playing' &&
    state.surahNumber === surahNumber &&
    state.ayahNumber === ayahNumber &&
    state.reciterId === reciterId;

  if (isSamePlaying) {
    stopQuranAudio();
    return;
  }

  stopQuranAudio();

  const rateToUse = playbackRate ?? state.playbackRate ?? 1;

  emit({
    status: 'loading',
    surahNumber,
    ayahNumber,
    reciterId,
    continuous,
    playbackRate: rateToUse,
    errorMsg: null,
  });

  const url = buildEveryAyahUrl(everyAyahFolder, surahNumber, ayahNumber);
  const audio = new Audio(url);
  audio.preload = 'auto';
  audio.playbackRate = rateToUse;
  const vol = getEffectiveVolume('quranAdhkar');
  audio.volume = vol;
  audio.muted = vol <= 0.001;
  activeAudio = audio;

  audio.onended = () => {
    if (activeAudio !== audio) return;
    if (continuous && ayahNumber < totalAyahsInSurah) {
      const nextAyah = ayahNumber + 1;
      onAyahAdvance?.(nextAyah);
      void playQuranAyah({
        surahNumber,
        ayahNumber: nextAyah,
        totalAyahsInSurah,
        reciterId,
        everyAyahFolder,
        continuous,
        playbackRate: state.playbackRate,
        onAyahAdvance,
        fallbackErrorMsg,
      });
    } else {
      stopQuranAudio();
    }
  };

  audio.onerror = () => {
    if (activeAudio !== audio) return;
    activeAudio = null;
    emit({
      status: 'error',
      errorMsg: fallbackErrorMsg,
    });
  };

  try {
    await audio.play();
    if (activeAudio === audio) {
      audio.playbackRate = state.playbackRate;
      emit({
        status: 'playing',
        surahNumber,
        ayahNumber,
        reciterId,
        continuous,
        errorMsg: null,
      });
    }
  } catch {
    if (activeAudio === audio) {
      activeAudio = null;
      emit({
        status: 'error',
        errorMsg: fallbackErrorMsg,
      });
    }
  }
}
