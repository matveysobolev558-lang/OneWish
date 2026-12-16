const cacheName = "onewish-v4";
const fontCache = "onewish-fonts";
const shell = [
  "./", "index.html", "onewish.css", "onewish.js", "manifest.webmanifest",
  "icon-192.png", "icon-512.png", "icon-maskable-512.png",
];
const fontHosts = new Set(["fonts.googleapis.com", "fonts.gstatic.com"]);
const scope = new URL(self.registration.scope);

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(shell)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((name) => /^onewish-v\d+$/.test(name) && name !== cacheName)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const isFont = fontHosts.has(url.hostname);
  const isSameApp = url.origin === scope.origin && url.pathname.startsWith(scope.pathname);
  if (!isFont && !isSameApp) return;

  event.respondWith((async () => {
    const cache = await caches.open(isFont ? fontCache : cacheName);
    if (isFont) {
      const saved = await cache.match(request);
      if (saved) return saved;
    }
    try {
      const response = await fetch(request);
      if (response.ok || response.type === "opaque") await cache.put(request, response.clone()).catch(() => {});
      return response;
    } catch (error) {
      const saved = await cache.match(request);
      if (saved) return saved;
      if (request.mode === "navigate") {
        const page = await cache.match(new URL("index.html", scope));
        if (page) return page;
      }
      return Response.error();
    }
  })());
});
