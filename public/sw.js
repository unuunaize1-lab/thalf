// THALF PWA Service Worker (Offline Support, Static Asset Caching & Push Notifications)

const CACHE_NAME = 'thalf-cache-v2';
const PRECACHE_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/favicon.png',
  '/icon-192.png',
  '/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS).catch((err) => {
        console.warn('[SW] Pre-caching partial error (ignored):', err);
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Cache-First strategy for static images and fonts; Network-First for API and HTML pages
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Do not cache API routes, admin mutations, or non-GET requests
  if (event.request.method !== 'GET' || url.pathname.startsWith('/api/')) {
    return;
  }

  // Static Assets: Images, Fonts, Icons
  if (
    url.pathname.match(/\.(png|jpg|jpeg|svg|webp|ico|woff|woff2|ttf|eot)$/) ||
    url.pathname.startsWith('/_next/static/')
  ) {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) return cachedResponse;

        return fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return networkResponse;
        }).catch(() => cachedResponse);
      })
    );
    return;
  }

  // Network-First with cache fallback for pages
  event.respondWith(
    fetch(event.request).catch(() => {
      return caches.match(event.request).then((cachedResponse) => {
        return cachedResponse || caches.match('/');
      });
    })
  );
});

// Push Notifications for Admin & Orders
self.addEventListener('push', (event) => {
  let data = {
    title: '🍫 THALF Chocolates',
    body: 'A new update was received.',
    data: { url: '/admin/orders' },
  };

  if (event.data) {
    try {
      const payload = event.data.json();
      data = {
        title: payload.title || data.title,
        body: payload.body || data.body,
        icon: payload.icon || '/logo.png',
        badge: payload.badge || '/icon-192.png',
        image: payload.image,
        data: payload.data || { url: payload.orderId ? `/admin/orders/${payload.orderId}` : '/admin/orders' },
      };
    } catch (err) {
      data.body = event.data.text() || data.body;
    }
  }

  const notificationUrl = data.data?.url || (data.data?.orderId ? `/admin/orders/${data.data.orderId}` : '/admin/orders');

  const origin = self.location.origin;
  const resolveAbsolute = (path) => {
    if (!path) return `${origin}/logo.png`;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return `${origin}${path.startsWith('/') ? '' : '/'}${path}`;
  };

  const options = {
    body: data.body,
    icon: resolveAbsolute(data.icon || '/logo.png'),
    badge: resolveAbsolute(data.badge || '/icon-192.png'),
    ...(data.image ? { image: resolveAbsolute(data.image) } : {}),
    data: { url: notificationUrl, ...data.data },
    tag: `notification-${data.data?.orderId || Date.now()}`,
    renotify: true,
    vibrate: [200, 100, 200],
    actions: [
      { action: 'open', title: 'View Details' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Handle Notification Clicks to open/focus Admin or Order page
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const targetUrl = event.notification.data?.url || '/admin/orders';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(targetUrl) && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
