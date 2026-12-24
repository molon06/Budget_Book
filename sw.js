// 오프라인 실행용 서비스 워커
// 앱 파일을 고친 뒤 배포할 때 아래 버전 숫자를 올리면 폰에 새 버전이 확실히 반영돼요.
const CACHE = 'gagyebu-v16';
const FILES = ['./', './index.html', './tokens.css', './base.css', './manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 저장해 둔 파일을 먼저 보여 줌. 새 버전은 위 install에서 한꺼번에 받으므로 옛 파일과 새 파일이 섞이지 않음
// 새 버전을 받으면 앱(index.html의 watchUpdate)이 "새 버전이 있어요"를 띄움
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async cache => {
      const key = req.mode === 'navigate' ? './index.html' : req;
      const cached = await cache.match(key, { ignoreSearch: true });
      if (cached) return cached;
      const res = await fetch(req);
      if (res.ok) cache.put(key, res.clone());
      return res;
    })
  );
});
