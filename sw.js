const CACHE_NAME = "icu-toolbox-v12";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./style.css",
    "./theme.js",
    "./drugs.js",
    "./calculator.js",
    "./script.js",
    "./manifest.json",
    "./icon.svg",
    "./icon-180.png",
    "./icon-192.png",
    "./icon-512.png"
];

// 安裝新版並建立完整快取
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(
                FILES_TO_CACHE.map(file =>
                    new Request(file, {
                        cache: "reload"
                    })
                )
            );
        })
    );
});

// 啟用新版並清除舊版快取
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (
                        cacheName.startsWith("icu-toolbox-") &&
                        cacheName !== CACHE_NAME
                    ) {
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// 接收使用者確認更新的指令
self.addEventListener("message", event => {
    if (event.data?.type === "SKIP_WAITING") {
        self.skipWaiting();
    }
});

// 優先讀取目前版本的快取
self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") return;

    const url = new URL(event.request.url);

    if (url.origin !== self.location.origin) return;

    event.respondWith(
        caches.open(CACHE_NAME).then(async cache => {
            if (event.request.mode === "navigate") {
                const page = await cache.match("./index.html");

                if (page) return page;
            }

            const cachedResponse = await cache.match(event.request);

            if (cachedResponse) return cachedResponse;

            const isCoreFile = FILES_TO_CACHE.some(file =>
                new URL(file, self.registration.scope).pathname
                === url.pathname
            );

            if (isCoreFile) {
                return Response.error();
            }

            return fetch(event.request);
        })
    );
});