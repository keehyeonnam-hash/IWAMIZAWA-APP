/* 이와미자와 선교 2026 — Service Worker (오프라인 우선 / 데이터 최소)
   * 한 번 설치된 뒤에는 네트워크를 거의 사용하지 않습니다.
   * 캐시에 있으면 캐시만 사용(=데이터 0), 없을 때만 네트워크에서 가져옵니다. */
const CACHE = 'iwm2026-v31';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // 캐시 우선: 있으면 네트워크를 전혀 쓰지 않음. 없을 때만 받아와 캐시에 저장.
  e.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;            // 데이터 소모 0
      return fetch(req).then(res => {
        if (res && res.status === 200 && new URL(req.url).origin === location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
    })
  );
});
