// Erst Netz, dann Zwischenspeicher: immer die neueste Version, offline geht „Allein fahren“ trotzdem.
const C = 'kk-v29', OK = u => u.origin === location.origin || u.hostname === 'cdn.jsdelivr.net';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('kk-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || !OK(u)) return;
  e.respondWith((async () => { const c = await caches.open(C); if (u.hostname === 'cdn.jsdelivr.net') { const h = await c.match(e.request); if (h) return h; }
    try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; } catch (x) { const h = await c.match(e.request) || await c.match(e.request, { ignoreSearch: true }); if (h) return h; throw x; } })()); });
// Benachrichtigungen: überholt, Tagespreis, Erinnerung
self.addEventListener('push', e => { let d = {}; try { d = e.data.json(); } catch {} e.waitUntil(self.registration.showNotification(d.titel || 'Kurvenkracher', { body: d.text || '', icon: 'img/app-192.png', badge: 'img/marke.png', tag: 'kk', renotify: true })); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(c => { const q = c.find(w => w.url.includes(self.registration.scope)); return q ? q.focus() : self.clients.openWindow('./'); })); });
