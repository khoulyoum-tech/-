import { AppUpdateConfigRecord } from '../firebase';

export const APP_BUILD_VERSION = '2.7.0';
export const INSTALLED_RELEASE_TOKEN_KEY = 'maalem_installed_app_version';

export interface ServerUpdateHistoryItem {
  version: string;
  headline: string;
  notes: string;
  downloadUrl: string;
  packageFileName: string;
  packageSizeLabel: string;
  storedName?: string;
  releaseId?: string;
  forceRefresh: boolean;
  isActive: boolean;
  updatedBy: string;
  updatedAt: string;
}

export function extractTimestampMs(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  if (typeof val === 'string') {
    const parsed = Date.parse(val);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  if (typeof val === 'object') {
    const rec = val as { toMillis?: () => number; seconds?: number };
    if (typeof rec.toMillis === 'function') {
      try {
        return rec.toMillis();
      } catch {
        return 0;
      }
    }
    if (typeof rec.seconds === 'number') {
      return rec.seconds * 1000;
    }
  }
  return 0;
}

export function mergeEffectiveAppUpdate(
  firestoreCfg: AppUpdateConfigRecord,
  serverCfg: AppUpdateConfigRecord | null
): AppUpdateConfigRecord {
  if (!serverCfg) return firestoreCfg;
  if (!serverCfg.isActive && firestoreCfg.isActive) return firestoreCfg;
  if (serverCfg.isActive && !firestoreCfg.isActive) return serverCfg;

  const fsTime = extractTimestampMs(firestoreCfg.updatedAt);
  const srvTime = extractTimestampMs(serverCfg.updatedAt);

  const newer = srvTime >= fsTime ? serverCfg : firestoreCfg;
  const older = srvTime >= fsTime ? firestoreCfg : serverCfg;

  return {
    ...newer,
    downloadUrl: (newer.downloadUrl || older.downloadUrl || '').trim(),
    packageFileName: (newer.packageFileName || older.packageFileName || '').trim(),
    packageSizeLabel: (newer.packageSizeLabel || older.packageSizeLabel || '').trim(),
    notes: (newer.notes || older.notes || '').trim(),
  };
}

export function getUpdateReleaseToken(cfg: Partial<AppUpdateConfigRecord> | null | undefined): string {
  if (!cfg || !cfg.isActive) return '';
  const ver = String(cfg.version || '').trim() || APP_BUILD_VERSION;
  const pkg = String(cfg.packageFileName || '').trim();
  const ms = extractTimestampMs(cfg.updatedAt);
  return `${ver}::${pkg || 'ota'}::${ms || '0'}`;
}

export function resolvePackageDownloadUrl(rawUrl: string): string {
  const url = (rawUrl || '').trim();
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  if (typeof window !== 'undefined' && url.startsWith('/')) {
    return `${window.location.origin}${url}`;
  }
  return url;
}

export function isBinaryPackageDownload(url: string, fileName?: string): boolean {
  const combined = `${url} ${fileName || ''}`.toLowerCase();
  return /\.(apk|aab|zip|ipa|exe|msi)(\?|$|\s)/.test(combined) || combined.includes('/api/app-update/download/');
}

export async function verifyPackageDownloadReachable(downloadUrl: string): Promise<{ ok: boolean; reason?: string }> {
  const resolved = resolvePackageDownloadUrl(downloadUrl);
  if (!resolved) return { ok: false, reason: 'EMPTY_URL' };

  // Only perform HEAD verification on same-origin API package URLs to avoid CORS false negatives on external hosts
  const isSameOriginApi =
    typeof window !== 'undefined' &&
    (resolved.startsWith(window.location.origin) || downloadUrl.startsWith('/api/'));
  if (!isSameOriginApi) {
    return { ok: true };
  }

  try {
    const res = await fetch(resolved, { method: 'HEAD', cache: 'no-store' });
    if (!res.ok) {
      return { ok: false, reason: `HTTP_${res.status}` };
    }
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (contentType.includes('text/html') && isBinaryPackageDownload(resolved)) {
      return { ok: false, reason: 'INVALID_HTML_RESPONSE' };
    }
    return { ok: true };
  } catch {
    return { ok: false, reason: 'NETWORK_ERROR' };
  }
}

export function triggerDirectPackageDownload(downloadUrl: string, fileName?: string): boolean {
  const resolved = resolvePackageDownloadUrl(downloadUrl);
  if (!resolved) return false;
  const a = document.createElement('a');
  a.href = resolved;
  if (fileName) {
    a.download = fileName;
  }
  // Safe external/download manager handoff for WebView wrappers without navigating away or using window.open
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => {
    try {
      document.body.removeChild(a);
    } catch {
      // ignore if already removed
    }
  }, 400);
  return true;
}

/**
 * Safely updates Service Worker & refreshes stale web caches ONLY when online,
 * without deleting offline data caches unnecessarily or aborting active downloads.
 */
export async function purgeCachesAndUpdateSw(clearAllCaches = false): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return;
  }
  try {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        regs.map(async (r) => {
          try {
            await r.update();
          } catch {
            // do not unregister active SW blindly so WebView offline fallback keeps working
          }
        })
      );
    }
  } catch {
    // ignore SW error
  }
  if (clearAllCaches) {
    try {
      if (typeof window !== 'undefined' && 'caches' in window) {
        const names = await caches.keys();
        await Promise.all(names.map((n) => caches.delete(n)));
      }
    } catch {
      // ignore cache clear error
    }
  }
}

export async function executeAppUpdateAction(
  target: Pick<AppUpdateConfigRecord, 'version' | 'downloadUrl' | 'packageFileName' | 'forceRefresh' | 'isActive' | 'updatedAt'>,
  onTokenSaved?: (token: string) => void
): Promise<{ downloaded: boolean; reloaded: boolean; token: string; error?: string }> {
  const token = getUpdateReleaseToken(target) || `${target.version || APP_BUILD_VERSION}::manual`;
  const dlUrl = (target.downloadUrl || '').trim();
  const isPkg = Boolean(dlUrl && isBinaryPackageDownload(dlUrl, target.packageFileName));

  if (dlUrl) {
    const check = await verifyPackageDownloadReachable(dlUrl);
    if (!check.ok) {
      return {
        downloaded: false,
        reloaded: false,
        token,
        error:
          check.reason === 'HTTP_404'
            ? 'ملف الحزمة لم يعد متوفراً على الخادم — يرجى مراجعة المطور لإعادة رفعه.'
            : 'تعذر التحقق من رابط الحزمة حالياً — تأكد من الاتصال بالإنترنت.',
      };
    }
  }

  try {
    localStorage.setItem(INSTALLED_RELEASE_TOKEN_KEY, token);
  } catch {
    // ignore storage errors
  }
  onTokenSaved?.(token);

  const downloaded = dlUrl ? triggerDirectPackageDownload(dlUrl, target.packageFileName || undefined) : false;

  if (isPkg && downloaded) {
    // CRITICAL: Never wipe caches or reload the WebView right after starting an APK/ZIP download,
    // otherwise Android WebView cancels the download or exits unexpectedly.
    return { downloaded: true, reloaded: false, token };
  }

  await purgeCachesAndUpdateSw(Boolean(target.forceRefresh));

  const shouldReload = !downloaded || Boolean(target.forceRefresh);
  if (shouldReload) {
    window.setTimeout(() => {
      window.location.reload();
    }, 350);
  }
  return { downloaded, reloaded: shouldReload, token };
}

export function exportUserAppBackupJson(): { count: number; jsonText: string; fileName: string } {
  const snapshot: Record<string, string> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      if (k.startsWith('maalem_') || k.startsWith('adhkar_') || k.startsWith('quran_')) {
        const val = localStorage.getItem(k);
        if (val !== null) snapshot[k] = val;
      }
    }
  } catch {
    // ignore storage errors
  }
  const payload = {
    app: 'أذكار المسلم | إهداء عائلة معلم تبسة',
    version: APP_BUILD_VERSION,
    exportedAt: new Date().toISOString(),
    data: snapshot,
  };
  const datePart = new Date().toISOString().slice(0, 10);
  return {
    count: Object.keys(snapshot).length,
    jsonText: JSON.stringify(payload, null, 2),
    fileName: `maalem-backup-${datePart}.json`,
  };
}

export function importUserAppBackupJson(rawText: string): { ok: boolean; restoredCount: number } {
  try {
    const parsed = JSON.parse(rawText) as { data?: Record<string, unknown> };
    const data = parsed?.data;
    if (!data || typeof data !== 'object') {
      return { ok: false, restoredCount: 0 };
    }
    let count = 0;
    for (const [k, v] of Object.entries(data)) {
      if (
        typeof v === 'string' &&
        (k.startsWith('maalem_') || k.startsWith('adhkar_') || k.startsWith('quran_'))
      ) {
        localStorage.setItem(k, v);
        count++;
      }
    }
    return { ok: count > 0, restoredCount: count };
  } catch {
    return { ok: false, restoredCount: 0 };
  }
}
