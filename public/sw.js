const CACHE_VERSION = "nihongopedia-v4";
const SHELL_CACHE = `${CACHE_VERSION}-shell`;
const RUNTIME_CACHE = `${CACHE_VERSION}-runtime`;

const PAGE_ROUTES = [
  "/",
  "/kana",
  "/write",
  "/dictionary",
  "/match",
  "/quiz",
  "/flashcards",
  "/listening",
  "/about",
];

const STATIC_PRECACHE_URLS = [
  "/manifest.webmanifest",
  "/favicon.ico",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-192.png",
  "/icons/icon-maskable-512.png",
  "/icons/apple-touch-icon.png",
  "/sounds/bgm.mp3",
  "/sounds/correct.wav",
  "/sounds/wrong.wav",
  "/sounds/win.wav",
  "/data/jlpt-n5.npd",
  "/data/jlpt-n4.npd",
  "/data/jlpt-n3.npd",
  "/data/jlpt-n2.npd",
  "/data/jlpt-n1.npd",
  "/data/chokai-n5.npd",
  "/data/chokai-n4.npd",
  "/data/chokai-n3.npd",
  "/data/media-index.json",
];

function extractStaticAssetsFromHtml(html) {
  const assets = new Set();
  const re = /(?:src|href)="(\/_next\/static\/[^"]+)"/g;
  let match;
  while ((match = re.exec(html)) !== null) {
    assets.add(match[1]);
  }
  return Array.from(assets);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const shellCache = await caches.open(SHELL_CACHE);
      const runtimeCache = await caches.open(RUNTIME_CACHE);
      const discoveredChunks = new Set();
      const listeningAudios = new Set();

      // 1. Precache HTML shells & discover their Next.js static chunks/CSS
      await Promise.allSettled(
        PAGE_ROUTES.map(async (route) => {
          try {
            const response = await fetch(new Request(route, { cache: "reload" }));
            if (response.ok) {
              const clone = response.clone();
              await shellCache.put(route, response);
              const html = await clone.text();
              for (const asset of extractStaticAssetsFromHtml(html)) {
                discoveredChunks.add(asset);
              }
            }
          } catch {
            // Skip failed route; runtime caching will catch it later
          }
        }),
      );

      // 2. Precache core static data, sounds, and icons (and discover listening MP3s)
      await Promise.allSettled(
        STATIC_PRECACHE_URLS.map(async (url) => {
          try {
            const response = await fetch(new Request(url, { cache: "reload" }));
            if (response.ok) {
              if (url === "/data/media-index.json") {
                const clone = response.clone();
                try {
                  const urls = await clone.json();
                  if (Array.isArray(urls)) {
                    for (const audioUrl of urls) {
                      if (typeof audioUrl === "string") listeningAudios.add(audioUrl);
                    }
                  }
                } catch {
                  // ignore JSON parse issues
                }
              }
              await shellCache.put(url, response);
            }
          } catch {
            // Skip optional asset on failure
          }
        }),
      );

      // 3. Precache discovered /_next/static/* chunks & CSS so unvisited routes work offline
      await Promise.allSettled(
        Array.from(discoveredChunks).map(async (assetUrl) => {
          try {
            const existing = await runtimeCache.match(assetUrl);
            if (existing) return;
            const response = await fetch(assetUrl);
            if (response.ok) {
              await runtimeCache.put(assetUrl, response);
            }
          } catch {
            // ignore
          }
        }),
      );

      // 4. Precache local listening MP3s in small batches so Listening works 100% offline
      const audioList = Array.from(listeningAudios);
      const BATCH_SIZE = 12;
      for (let i = 0; i < audioList.length; i += BATCH_SIZE) {
        const batch = audioList.slice(i, i + BATCH_SIZE);
        await Promise.allSettled(
          batch.map(async (audioUrl) => {
            try {
              const existing = await runtimeCache.match(audioUrl);
              if (existing) return;
              const response = await fetch(audioUrl);
              if (response.ok) {
                await runtimeCache.put(audioUrl, response);
              }
            } catch {
              // ignore
            }
          }),
        );
      }

      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== SHELL_CACHE && key !== RUNTIME_CACHE)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

function isCacheFirstPath(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/strokes/") ||
    pathname.startsWith("/audio/") ||
    pathname.startsWith("/sounds/") ||
    pathname.startsWith("/data/") ||
    pathname.startsWith("/icons/") ||
    pathname === "/favicon.ico" ||
    pathname === "/manifest.webmanifest" ||
    pathname === "/og-image.png"
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const networkResponse = await fetch(request);
          if (networkResponse.ok) {
            const cache = await caches.open(SHELL_CACHE);
            cache.put(url.pathname, networkResponse.clone());
          }
          return networkResponse;
        } catch {
          const exact = await caches.match(request, { ignoreSearch: true });
          if (exact) return exact;
          const byPath = await caches.match(url.pathname, { ignoreSearch: true });
          if (byPath) return byPath;
          const home = await caches.match("/");
          if (home) return home;
          return new Response("Nihongopedia sedang offline dan halaman belum tersimpan di cache.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        }
      })(),
    );
    return;
  }

  if (isCacheFirstPath(url.pathname)) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        try {
          const networkResponse = await fetch(request);
          if (networkResponse.ok) {
            const cache = await caches.open(RUNTIME_CACHE);
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch {
          return new Response("", { status: 504 });
        }
      })(),
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(RUNTIME_CACHE);
      const cached = await cache.match(request);
      const networkPromise = fetch(request)
        .then((response) => {
          if (response.ok) {
            cache.put(request, response.clone());
          }
          return response;
        })
        .catch(() => null);

      if (cached) return cached;
      const networkResponse = await networkPromise;
      return networkResponse || new Response("", { status: 504 });
    })(),
  );
});
