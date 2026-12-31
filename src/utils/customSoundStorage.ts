// IndexedDB helper for saving and playing user-chosen audio files from their phone/device
import { getEffectiveVolume, subscribeAudioVolume } from './audioVolume';

const DB_NAME = 'maalem_custom_audio_db';
const STORE_NAME = 'custom_tones';
const TONE_KEY = 'user_phone_tone_v1';

export interface StoredCustomAudio {
  key: string;
  name: string;
  mimeType: string;
  blob: Blob;
  updatedAt: string;
}

function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('INDEXED_DB_UNSUPPORTED'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('DB_OPEN_FAILED'));
  });
}

export async function saveCustomPhoneAudio(file: File): Promise<{ name: string; mimeType: string }> {
  const db = await openAudioDb();
  const payload: StoredCustomAudio = {
    key: TONE_KEY,
    name: file.name || 'نغمة مخصصة',
    mimeType: file.type || 'audio/mpeg',
    blob: file,
    updatedAt: new Date().toISOString(),
  };
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(payload);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('DB_PUT_FAILED'));
  });
  db.close();
  try {
    localStorage.setItem('maalem_custom_phone_audio_name', payload.name);
  } catch {
    // ignore
  }
  return { name: payload.name, mimeType: payload.mimeType };
}

export async function getCustomPhoneAudioMeta(): Promise<{ name: string; mimeType: string } | null> {
  try {
    const db = await openAudioDb();
    const record = await new Promise<StoredCustomAudio | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(TONE_KEY);
      req.onsuccess = () => resolve(req.result as StoredCustomAudio | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (!record) return null;
    return { name: record.name, mimeType: record.mimeType };
  } catch {
    const fallbackName = localStorage.getItem('maalem_custom_phone_audio_name');
    return fallbackName ? { name: fallbackName, mimeType: 'audio/mpeg' } : null;
  }
}

export async function clearCustomPhoneAudio(): Promise<void> {
  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(TONE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
  try {
    localStorage.removeItem('maalem_custom_phone_audio_name');
  } catch {
    // ignore
  }
}

let activeCustomAudioEl: HTMLAudioElement | null = null;
let activeCustomObjectUrl: string | null = null;

subscribeAudioVolume(() => {
  if (activeCustomAudioEl) {
    const vol = getEffectiveVolume('notifications');
    activeCustomAudioEl.volume = vol;
    activeCustomAudioEl.muted = vol <= 0.001;
  }
});

export function stopCustomPhoneAudio(): void {
  if (activeCustomAudioEl) {
    try {
      activeCustomAudioEl.pause();
      activeCustomAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeCustomAudioEl = null;
  }
  if (activeCustomObjectUrl) {
    try {
      URL.revokeObjectURL(activeCustomObjectUrl);
    } catch {
      // ignore
    }
    activeCustomObjectUrl = null;
  }
}

export async function playCustomPhoneAudio(): Promise<boolean> {
  try {
    stopCustomPhoneAudio();
    const db = await openAudioDb();
    const record = await new Promise<StoredCustomAudio | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(TONE_KEY);
      req.onsuccess = () => resolve(req.result as StoredCustomAudio | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (!record || !record.blob) return false;

    const url = URL.createObjectURL(record.blob);
    activeCustomObjectUrl = url;
    const audio = new Audio(url);
    const vol = getEffectiveVolume('notifications');
    audio.volume = vol;
    audio.muted = vol <= 0.001;
    activeCustomAudioEl = audio;
    audio.onended = () => {
      stopCustomPhoneAudio();
    };
    await audio.play();
    return true;
  } catch {
    return false;
  }
}
