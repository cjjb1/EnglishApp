// Increment the version whenever a cached file changes.
const CACHE_PREFIX = 'connect-english-';
const CACHE_NAME = CACHE_PREFIX + 'v1';
const APP_FILES = [
    './',
    './index.html',
    './manual-data.js',
    './usage-timer.js',
    './pwa.js',
    './manifest.webmanifest',
    './assets/app.css',
    './assets/icon-192.png',
    './assets/icon-512.png',
    './assets/apple-touch-icon.png',
    './assets/vendor/fontawesome/css/all.min.css',
    './assets/vendor/fontawesome/webfonts/fa-solid-900.woff2',
    './assets/vendor/fontawesome/webfonts/fa-regular-400.woff2',
];

self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);
        await cache.addAll(APP_FILES.map(path => new Request(path, { cache: 'reload' })));
    })());
});

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys
            .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map(key => caches.delete(key)));
        await self.clients.claim();
    })());
});

self.addEventListener('message', event => {
    if (event.data?.type === 'ACTIVATE_UPDATE') self.skipWaiting();
});

self.addEventListener('fetch', event => {
    const request = event.request;
    const url = new URL(request.url);
    if (request.method !== 'GET' || url.origin !== self.location.origin) return;

    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        // Serve one complete app version until the user accepts an update.
        const appNavigation = request.mode === 'navigate'
            && (url.pathname === new URL('./', self.registration.scope).pathname
                || url.pathname === new URL('./index.html', self.registration.scope).pathname);
        const cached = appNavigation
            ? await cache.match(new URL('./index.html', self.registration.scope))
            : await cache.match(request, { ignoreSearch: true });
        return cached ?? fetch(request);
    })());
});
