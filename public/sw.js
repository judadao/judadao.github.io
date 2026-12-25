// Keep the former Vite PWA's worker URL available. Its cached homepage predates
// site-update.js, so only a worker update can reach those returning visitors.
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(retireWorker());
});

async function retireWorker() {
  const windows = await self.clients.matchAll({ type: 'window' });
  await self.registration.unregister();

  // Other projects can share this GitHub Pages origin. Only clear the old
  // Workbox precache for this scope and refresh the affected homepages.
  const homepages = windows.filter(({ url }) => {
    const { pathname } = new URL(url);
    return pathname === '/' || pathname === '/index.html';
  });
  await Promise.allSettled([
    caches.delete(`workbox-precache-v2-${self.registration.scope}`),
    ...homepages.map((client) => client.navigate(client.url)),
  ]);
}
