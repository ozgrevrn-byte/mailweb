/* Eti Bakır Görevlendirme - çevrimdışı çalışma için önbellek.
   Yeni sürüm yayınlarken SURUM değerini artırın. */
const SURUM = 'gorevlendirme-v1.0.0';
const DOSYALAR = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/logo-yatay.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((adlar) => Promise.all(adlar.filter((a) => a !== SURUM).map((a) => caches.delete(a))))
      .then(() => self.clients.claim())
  );
});

// Önce önbellekten aç (hızlı ve çevrimdışı), arkada güncel dosyayı indir.
self.addEventListener('fetch', (e) => {
  const istek = e.request;
  if (istek.method !== 'GET' || new URL(istek.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.open(SURUM).then((c) =>
      c.match(istek, { ignoreSearch: true }).then((onbellek) => {
        const ag = fetch(istek)
          .then((yanit) => {
            if (yanit && yanit.ok) c.put(istek, yanit.clone());
            return yanit;
          })
          .catch(() => onbellek);
        return onbellek || ag;
      })
    )
  );
});
