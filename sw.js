const CACHE_NAME = "icu-toolbox-v2";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./drugs.js",
    "./manifest.json",
    "./icon.svg",
    "./icon-180.png",
    "./icon-192.png",
    "./icon-512.png"
];


// 安裝 Service Worker

self.addEventListener("install", (event) => {

    event.waitUntil(

        caches.open(CACHE_NAME).then((cache) => {

            return cache.addAll(FILES_TO_CACHE);

        })

    );

});


// 清除舊版本快取

self.addEventListener("activate", (event) => {

    event.waitUntil(

        caches.keys().then((cacheNames) => {

            return Promise.all(

                cacheNames.map((cacheName) => {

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


// 優先讀取網路，離線時使用快取

self.addEventListener("fetch", (event) => {

    if (event.request.method !== "GET") {
        return;
    }

    if (new URL(event.request.url).origin !== self.location.origin) {
        return;
    }

    event.respondWith(

        fetch(event.request).catch(async () => {

            const cache = await caches.open(CACHE_NAME);

            const cachedResponse = await cache.match(event.request);

            if (cachedResponse) {
                return cachedResponse;
            }

            if (event.request.mode === "navigate") {

                const fallback = await cache.match("./index.html");

                if (fallback) {
                    return fallback;
                }

            }

            return Response.error();

        })

    );

});