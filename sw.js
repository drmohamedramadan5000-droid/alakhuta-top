const CACHE_KEY = 'khuta-static-134';
const PRECACHE_URLS = [
  '/',
  '/offline.html',
  '/assets/bundle-kh9b4d1f.css',
  '/v8/logo.svg',
  '/assets/js/site3-v18.js',
  '/favourites-unify.js?v=1',
  '/assets/js/essentials-quiz-v4.js',
  '/assets/js/academy-ui-v1.js',
  '/assets/js/academy-v8.js',
  '/assets/js/visitor-counter-v9.js',
  '/assets/js/share-card-v1.js',
  '/assets/js/sections-drilldown-v13.js'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_KEY);
    await Promise.allSettled(
      PRECACHE_URLS.map(url =>
        fetch(url, { cache: 'no-cache' }).then(res => {
          if (res.ok && res.type === 'basic') return cache.put(url, res);
        })
      )
    );
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if (/^((assets|pages)-v391|khuta-static-\d+)$/.test(k) && k !== CACHE_KEY) {
        await caches.delete(k);
      }
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== location.origin) return;
  if (u.pathname.startsWith('/api/')) return;
  const isLesson = u.pathname.startsWith('/lesson-');

  if (req.mode === 'navigate' || isLesson) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_KEY);
      try {
        const res = await fetch(req, { cache: 'no-cache' });
        if (res.ok && res.type === 'basic' && !(Number(res.headers.get('content-length') || 0) > 2097152) && !/private|no-store/i.test(res.headers.get('cache-control') || '')) {
          cache.put(req, res.clone());
        }
        return res;
      } catch {
        return (await cache.match(req)) || (await cache.match('/offline.html')) || Response.error();
      }
    })());
    return;
  }

  if (/^\/(?:search-index|search7-text|idx)\.json$/i.test(u.pathname)) return;
  const isCacheableAsset = /\.(?:css|js|webp|woff2|svg|png|jpg|json)$/i.test(u.pathname);

  if (!isCacheableAsset) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_KEY);
    const cached = await cache.match(req);
    const networkFetch = fetch(req).then(res => {
      if (res.ok && res.type === 'basic' && !(Number(res.headers.get('content-length') || 0) > 2097152) && !/private|no-store/i.test(res.headers.get('cache-control') || '')) {
        cache.put(req, res.clone());
      }
      return res;
    }).catch(() => null);

    if (cached) {
      event.waitUntil(networkFetch);
      return cached;
    }
    return (await networkFetch) || Response.error();
  })());
});
