const CACHE_NAME = 'redsea-v2-cache-v44';
const CORE_ASSETS = [
    './',
    './index.html',
    './garmin_img.py',
    './color.js',
    './manifest.json',
    './icon-192.png',
    './icon-512.png'
];
const EXTERNAL_ASSETS = [
    'https://cdn.tailwindcss.com',
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
    'https://unpkg.com/leaflet-rotate@0.6.2/dist/leaflet-rotate.js',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css',
    'https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800;900&family=Roboto+Condensed:wght@700;800&display=swap'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(async (cache) => {
                await cache.addAll(CORE_ASSETS);
                await Promise.allSettled(EXTERNAL_ASSETS.map(async (asset) => {
                    const controller = new AbortController();
                    const timer = setTimeout(() => controller.abort(), 8000);
                    try {
                        const request = new Request(asset, { signal: controller.signal });
                        const response = await fetch(request);
                        if (response && (response.status === 200 || response.type === 'opaque')) await cache.put(request, response);
                    } finally { clearTimeout(timer); }
                }));
            })
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys
                    .filter((key) => key !== CACHE_NAME)
                    .map((key) => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    const url = new URL(event.request.url);
    const isSameOrigin = url.origin === self.location.origin;

    if (isSameOrigin) {
        event.respondWith(
            caches.match(event.request).then((cached) => {
                if (cached) return cached;
                return fetch(event.request).then(async (response) => {
                    if (response && response.status === 200) {
                        const copy = response.clone();
                        await caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
                    }
                    return response;
                }).catch(() => caches.match('./index.html'));
            })
        );
        return;
    }

    // للموارد الخارجية (CDN / خرائط / طقس): الشبكة أولاً وتُستخدم النسخة المحفوظة عند الانقطاع.
    event.respondWith(
        fetch(event.request)
            .then(async (response) => {
                if (response && (response.status === 200 || response.type === 'opaque')) {
                    const copy = response.clone();
                    await caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
                }
                return response;
            })
            .catch(() => caches.match(event.request))
    );
});





























