import { useEffect, useState } from 'react';

export type CustomMediaKey = 'mosque_bg_v1' | 'adhan_bg_v1';
export type CustomMediaKind = 'image' | 'video';

export interface CustomMediaMeta {
  key: CustomMediaKey;
  name: string;
  mimeType: string;
  kind: CustomMediaKind;
  sizeBytes: number;
  updatedAt: string;
  objectUrl: string;
}

interface StoredMediaRecord {
  key: CustomMediaKey;
  name: string;
  mimeType: string;
  kind: CustomMediaKind;
  sizeBytes: number;
  blob: Blob;
  updatedAt: string;
}

const DB_NAME = 'maalem_custom_media_db';
const STORE_NAME = 'custom_media';
const DB_VERSION = 1;
export const MAX_CUSTOM_MEDIA_BYTES = 45 * 1024 * 1024; // 45 MB limit for IndexedDB safety
export const CUSTOM_MEDIA_SYNC_EVENT = 'maalem-custom-media-sync';

const objectUrlCache = new Map<CustomMediaKey, string>();

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('INDEXED_DB_UNSUPPORTED'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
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

function emitMediaSync(key: CustomMediaKey, meta: CustomMediaMeta | null): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(CUSTOM_MEDIA_SYNC_EVENT, {
        detail: { key, meta },
      })
    );
  }
}

export function detectMediaKind(file: File): CustomMediaKind | null {
  const mime = (file.type || '').toLowerCase();
  const name = (file.name || '').toLowerCase();
  if (mime.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(name)) {
    return 'video';
  }
  if (mime.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif|avif|bmp)$/i.test(name)) {
    return 'image';
  }
  return null;
}

export async function saveCustomMediaFile(
  key: CustomMediaKey,
  file: File
): Promise<CustomMediaMeta> {
  const kind = detectMediaKind(file);
  if (!kind) {
    throw new Error('UNSUPPORTED_MEDIA_TYPE');
  }
  if (file.size > MAX_CUSTOM_MEDIA_BYTES) {
    throw new Error('FILE_TOO_LARGE');
  }

  const db = await openMediaDb();
  const mimeType =
    file.type ||
    (kind === 'video' ? 'video/mp4' : 'image/jpeg');

  const record: StoredMediaRecord = {
    key,
    name: file.name || (kind === 'video' ? 'خلفية فيديو مخصصة' : 'خلفية صورة مخصصة'),
    mimeType,
    kind,
    sizeBytes: file.size,
    blob: file,
    updatedAt: new Date().toISOString(),
  };

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('DB_PUT_FAILED'));
  });
  db.close();

  const prevUrl = objectUrlCache.get(key);
  if (prevUrl) {
    try {
      URL.revokeObjectURL(prevUrl);
    } catch {
      // ignore
    }
  }
  const objectUrl = URL.createObjectURL(file);
  objectUrlCache.set(key, objectUrl);

  const meta: CustomMediaMeta = {
    key,
    name: record.name,
    mimeType: record.mimeType,
    kind: record.kind,
    sizeBytes: record.sizeBytes,
    updatedAt: record.updatedAt,
    objectUrl,
  };

  try {
    localStorage.setItem(
      `maalem_custom_media_meta_${key}`,
      JSON.stringify({
        name: meta.name,
        mimeType: meta.mimeType,
        kind: meta.kind,
        sizeBytes: meta.sizeBytes,
        updatedAt: meta.updatedAt,
      })
    );
  } catch {
    // ignore metadata cache error
  }

  emitMediaSync(key, meta);
  return meta;
}

export async function copyCustomMedia(
  fromKey: CustomMediaKey,
  toKey: CustomMediaKey
): Promise<CustomMediaMeta | null> {
  const db = await openMediaDb();
  const record = await new Promise<StoredMediaRecord | undefined>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(fromKey);
    req.onsuccess = () => resolve(req.result as StoredMediaRecord | undefined);
    req.onerror = () => reject(req.error);
  });
  if (!record || !record.blob) {
    db.close();
    return null;
  }

  const nextRecord: StoredMediaRecord = {
    ...record,
    key: toKey,
    updatedAt: new Date().toISOString(),
  };

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(nextRecord);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('DB_COPY_FAILED'));
  });
  db.close();

  const prevUrl = objectUrlCache.get(toKey);
  if (prevUrl) {
    try {
      URL.revokeObjectURL(prevUrl);
    } catch {
      // ignore
    }
  }
  const objectUrl = URL.createObjectURL(nextRecord.blob);
  objectUrlCache.set(toKey, objectUrl);

  const meta: CustomMediaMeta = {
    key: toKey,
    name: nextRecord.name,
    mimeType: nextRecord.mimeType,
    kind: nextRecord.kind,
    sizeBytes: nextRecord.sizeBytes,
    updatedAt: nextRecord.updatedAt,
    objectUrl,
  };
  emitMediaSync(toKey, meta);
  return meta;
}

export async function loadCustomMedia(key: CustomMediaKey): Promise<CustomMediaMeta | null> {
  try {
    const db = await openMediaDb();
    const record = await new Promise<StoredMediaRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result as StoredMediaRecord | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();

    if (!record || !record.blob) {
      return null;
    }

    let objectUrl = objectUrlCache.get(key);
    if (!objectUrl) {
      objectUrl = URL.createObjectURL(record.blob);
      objectUrlCache.set(key, objectUrl);
    }

    return {
      key: record.key,
      name: record.name,
      mimeType: record.mimeType,
      kind: record.kind,
      sizeBytes: record.sizeBytes,
      updatedAt: record.updatedAt,
      objectUrl,
    };
  } catch {
    return null;
  }
}

export async function clearCustomMedia(key: CustomMediaKey): Promise<void> {
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('DB_DELETE_FAILED'));
    });
    db.close();
  } catch {
    // ignore
  }
  const prevUrl = objectUrlCache.get(key);
  if (prevUrl) {
    try {
      URL.revokeObjectURL(prevUrl);
    } catch {
      // ignore
    }
    objectUrlCache.delete(key);
  }
  try {
    localStorage.removeItem(`maalem_custom_media_meta_${key}`);
  } catch {
    // ignore
  }
  emitMediaSync(key, null);
}

export function getCustomMediaErrorAr(err: unknown): string {
  const msg = err instanceof Error ? err.message : '';
  if (msg === 'UNSUPPORTED_MEDIA_TYPE') {
    return 'صيغة الملف غير مدعومة. اختر صورة (JPG/PNG/WebP) أو فيديو (MP4/WebM).';
  }
  if (msg === 'FILE_TOO_LARGE') {
    return 'حجم الملف كبير جداً (الحد الأقصى 45 ميجابايت). اختر ملفاً أصغر أو مضغوطاً.';
  }
  if (msg === 'INDEXED_DB_UNSUPPORTED') {
    return 'متصفحك لا يدعم حفظ الوسائط الكبيرة محلياً.';
  }
  return 'تعذر حفظ الخلفية الحية على الجهاز. جرّب ملفاً آخر.';
}

export function useCustomMedia(key: CustomMediaKey): CustomMediaMeta | null {
  const [media, setMedia] = useState<CustomMediaMeta | null>(null);

  useEffect(() => {
    let active = true;
    void loadCustomMedia(key).then((m) => {
      if (active) setMedia(m);
    });

    const onSync = (e: Event) => {
      const detail = (e as CustomEvent<{ key: CustomMediaKey; meta: CustomMediaMeta | null }>).detail;
      if (detail?.key === key) {
        setMedia(detail.meta);
      }
    };

    window.addEventListener(CUSTOM_MEDIA_SYNC_EVENT, onSync);
    return () => {
      active = false;
      window.removeEventListener(CUSTOM_MEDIA_SYNC_EVENT, onSync);
    };
  }, [key]);

  return media;
}
