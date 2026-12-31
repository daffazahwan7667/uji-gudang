// Menyimpan halaman di HP supaya tetap terbuka saat sinyal putus.
const NAMA = 'uji-gudang-3';
const BERKAS = ['./', './index.html'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(NAMA).then(c => c.addAll(BERKAS.map(b => new Request(b, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith('uji-gudang-') && n !== NAMA).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(NAMA).then(async c => {
    const lama = await c.match(e.request, { ignoreSearch: true });
    const baru = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (lama) { e.waitUntil(baru.catch(() => {})); return lama; }
    return baru;
  }));
});
