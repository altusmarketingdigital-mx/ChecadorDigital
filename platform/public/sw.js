// Service Worker para ALTUS Checador Digital PWA (Optimizado para iOS y Android)
const CACHE_NAME = 'altus-checador-v3';

self.addEventListener('install', (event) => {
  // Activar inmediatamente este nuevo Service Worker
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  // Limpiar cachés anteriores y notificar a las apps instaladas que hay nueva versión
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim()).then(() => {
      return self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    }).then((windowClients) => {
      windowClients.forEach((client) => {
        client.postMessage({ type: 'SW_UPDATED', cacheName: CACHE_NAME });
      });
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// IMPORTANTE: NO interceptar 'fetch' con respondWith() si no hay estrategia offline estricta.
// En iOS WebKit, devolver 'undefined' en catch() de respondWith provoca una pantalla blanca permanente.
self.addEventListener('fetch', (event) => {
  return;
});

// Manejo de Notificaciones Push nativas en iOS y Android
self.addEventListener('push', (event) => {
  let data = { title: 'ALTUS Checador', body: 'Nuevo registro de asistencia', type: 'ASISTENCIA' };
  try {
    if (event.data) {
      data = event.data.json();
    }
  } catch (e) {
    if (event.data) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: '/logo-altus.jpg',
    badge: '/logo-altus.jpg',
    image: data.image || undefined,
    tag: data.tag || undefined,
    renotify: Boolean(data.tag),
    vibrate: [200, 100, 200],
    data: {
      url: data.mapaUrl || data.url || '/dashboard',
      type: data.type || 'ASISTENCIA'
    }
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'ALTUS Checador', options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const notifData = event.notification.data || {};
  const urlToOpen = notifData.url || '/dashboard';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      if (notifData.type === 'APP_UPDATE') {
        if (windowClients.length > 0 && 'navigate' in windowClients[0]) {
          return windowClients[0].navigate(urlToOpen).then((c) => c && c.focus());
        }
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      }

      for (let client of windowClients) {
        if (client.url.includes('/dashboard') && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});
