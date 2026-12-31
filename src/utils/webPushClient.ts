import { PrayerNameKey } from '../types';

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export interface WebPushSyncPayload {
  timings: Record<PrayerNameKey, string> | null;
  enabledPrayers?: Partial<Record<Exclude<PrayerNameKey, 'Sunrise'>, boolean>>;
  cityLabel?: string;
  timezoneOffsetMinutes?: number;
  muezzinName?: string;
}

export function isWebPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

async function getReadyServiceWorker(timeoutMs = 5500): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    const existing = await navigator.serviceWorker.getRegistration();
    if (existing?.active) return existing;
    const readyPromise = navigator.serviceWorker.ready;
    const timeoutPromise = new Promise<null>((resolve) =>
      window.setTimeout(() => resolve(null), timeoutMs)
    );
    const res = await Promise.race([readyPromise, timeoutPromise]);
    return res ?? existing ?? null;
  } catch {
    return null;
  }
}

export async function getWebPushStatus(): Promise<{
  supported: boolean;
  permission: NotificationPermission | 'unsupported';
  subscribed: boolean;
}> {
  if (!isWebPushSupported()) {
    return { supported: false, permission: 'unsupported', subscribed: false };
  }
  try {
    const reg = await getReadyServiceWorker(3500);
    if (!reg) {
      return {
        supported: true,
        permission: Notification.permission,
        subscribed: false,
      };
    }
    const sub = await reg.pushManager.getSubscription();
    return {
      supported: true,
      permission: Notification.permission,
      subscribed: Boolean(sub),
    };
  } catch {
    return {
      supported: true,
      permission: Notification.permission,
      subscribed: false,
    };
  }
}

export async function enableAdhanWebPush(
  payload: WebPushSyncPayload
): Promise<{ ok: boolean; error?: string }> {
  if (!isWebPushSupported()) {
    return { ok: false, error: 'متصفحك لا يدعم إشعارات الخلفية Web Push — يمكنك استخدام ملف منبّه الهاتف (.ics) بدلاً منها.' };
  }
  try {
    let permission = Notification.permission;
    if (permission !== 'granted') {
      permission = await Notification.requestPermission();
    }
    if (permission !== 'granted') {
      return { ok: false, error: 'يرجى السماح بالإشعارات أولاً من نافذة المتصفح أو إعدادات الهاتف.' };
    }

    const keyResp = await fetch('/api/push/vapid-public-key');
    if (!keyResp.ok) {
      return { ok: false, error: 'تعذر الوصول إلى خادم الإشعارات.' };
    }
    const { publicKey } = (await keyResp.json()) as { publicKey?: string };
    if (!publicKey) {
      return { ok: false, error: 'مفتاح الإشعارات غير متاح حالياً.' };
    }

    const reg = await getReadyServiceWorker(6000);
    if (!reg) {
      return {
        ok: false,
        error: 'خدمة الخلفية (Service Worker) لم تُفعّل بعد — أعد تحميل الصفحة ثم أعد المحاولة أو استخدم منبّه الهاتف (.ics).',
      };
    }
    let subscription = await reg.pushManager.getSubscription();
    if (!subscription) {
      subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });
    }

    const saveResp = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subscription: subscription.toJSON(),
        timings: payload.timings,
        enabledPrayers: payload.enabledPrayers,
        cityLabel: payload.cityLabel || 'الجزائر',
        timezoneOffsetMinutes:
          payload.timezoneOffsetMinutes ?? -new Date().getTimezoneOffset(),
        muezzinName: payload.muezzinName || 'المؤذن الافتراضي',
      }),
    });

    if (!saveResp.ok) {
      return { ok: false, error: 'تعذر حفظ اشتراك الإشعارات على الخادم.' };
    }
    try {
      localStorage.setItem('maalem_webpush_enabled', '1');
    } catch {
      // ignore
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'تعذر تفعيل إشعارات الخلفية.',
    };
  }
}

export async function syncAdhanWebPushSchedule(payload: WebPushSyncPayload): Promise<void> {
  if (!isWebPushSupported()) return;
  try {
    if (localStorage.getItem('maalem_webpush_enabled') !== '1') return;
    if (Notification.permission !== 'granted') return;
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (!sub) return;
    await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subscription: sub.toJSON(),
        timings: payload.timings,
        enabledPrayers: payload.enabledPrayers,
        cityLabel: payload.cityLabel || 'الجزائر',
        timezoneOffsetMinutes:
          payload.timezoneOffsetMinutes ?? -new Date().getTimezoneOffset(),
        muezzinName: payload.muezzinName || 'المؤذن الافتراضي',
      }),
    });
  } catch {
    // ignore silent sync error
  }
}

export async function sendTestAdhanWebPush(): Promise<boolean> {
  if (!isWebPushSupported()) return false;
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (!sub) return false;
    const resp = await fetch('/api/push/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ endpoint: sub.endpoint }),
    });
    return resp.ok;
  } catch {
    return false;
  }
}

export async function disableAdhanWebPush(): Promise<void> {
  if (!isWebPushSupported()) return;
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      await fetch('/api/push/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint: sub.endpoint }),
      }).catch(() => undefined);
      await sub.unsubscribe().catch(() => undefined);
    }
    localStorage.setItem('maalem_webpush_enabled', '0');
  } catch {
    // ignore
  }
}
