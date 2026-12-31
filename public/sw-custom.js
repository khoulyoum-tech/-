// Custom Service Worker handlers for Adhan & Reminder background notifications
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  if (event.action === 'dismiss') {
    return;
  }
  const prayerKey = data.prayerKey || '';
  const targetUrl = prayerKey
    ? `/?openAdhan=${encodeURIComponent(prayerKey)}`
    : data.url || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsArr) => {
      for (const client of clientsArr) {
        if ('focus' in client) {
          client.postMessage({
            type: 'ADHAN_NOTIFICATION_CLICKED',
            tag: event.notification.tag || '',
            prayerKey,
            action: event.action || 'open',
          });
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});

// Real W3C Web Push handler — wakes up OS notifications even when the app is completely closed
self.addEventListener('push', (event) => {
  let payload = {
    title: 'أذكار المسلم — حان وقت الصلاة',
    body: 'اضغط لفتح شاشة الأذان والاستماع للمؤذن فوراً',
    tag: 'adhkar-adhan-push',
    prayerKey: '',
    url: '/',
  };
  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch {
      payload.body = event.data.text() || payload.body;
    }
  }
  const openUrl = payload.prayerKey
    ? `/?openAdhan=${encodeURIComponent(payload.prayerKey)}`
    : payload.url || '/';

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: payload.tag || 'adhkar-adhan-push',
      renotify: true,
      requireInteraction: true,
      dir: 'rtl',
      lang: 'ar',
      vibrate: [300, 140, 300, 140, 420],
      actions: [
        { action: 'open_adhan', title: 'فتح شاشة الأذان' },
        { action: 'dismiss', title: 'إغلاق' },
      ],
      data: {
        url: openUrl,
        prayerKey: payload.prayerKey || '',
      },
    })
  );
});

// Handle notification requests posted from the open/backgrounded page
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'SHOW_MODERN_NOTIFICATION' && data.title) {
    const prayerKey = data.prayerKey || '';
    const openUrl = prayerKey
      ? `/?openAdhan=${encodeURIComponent(prayerKey)}`
      : data.url || '/';
    event.waitUntil(
      self.registration.showNotification(data.title, {
        body: data.body || '',
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: data.tag || 'maalem-alert',
        renotify: true,
        dir: data.dir || 'rtl',
        lang: data.lang || 'ar',
        vibrate: [240, 120, 240, 120, 360],
        requireInteraction: Boolean(data.requireInteraction),
        actions: prayerKey
          ? [
              { action: 'open_adhan', title: 'فتح شاشة الأذان' },
              { action: 'dismiss', title: 'إغلاق' },
            ]
          : undefined,
        data: { url: openUrl, prayerKey },
      })
    );
  }
});
