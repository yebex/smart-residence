// Nama versi cache — ubah angkanya setiap kali Anda melakukan update kode besar
const CACHE_NAME = 'smartresidence-v2';

// Daftar file inti yang disimpan di cache perangkat untuk akses cepat / offline
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/css/custom.css',
  './src/config/appMode.js',
  './src/config/permissions.js',
  './src/config/supabase.js',
  './src/core/storage.js'
];

// Tahap Install: Simpan aset inti ke cache
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

// Tahap Activate: Hapus cache versi lama agar browser selalu memakai versi terbaru
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    )
  );
  self.clients.claim();
});

// Tahap Fetch: Network-First untuk API/Supabase, Cache-First fallback untuk aset statis
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = event.request.url;
  // Jangan cache request langsung ke API Supabase agar data kas & tamu selalu real-time
  if (url.includes('supabase.co')) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
