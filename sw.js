/* Kaio Games: carregamento online prioritário, cache como fallback offline. */
const CACHE_NAME = "kaio-games-pages-2026.11.29.64";

self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith("kaio-games-pages-") && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || request.mode !== "navigate") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const cacheKey = new Request(url.origin + url.pathname);
  event.respondWith((async () => {
    try {
      const freshResponse = await fetch(request.url, {
        cache: "no-store",
        credentials: "same-origin"
      });

      if (freshResponse && freshResponse.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(cacheKey, freshResponse.clone());
      }
      return freshResponse;
    } catch (_) {
      const cachedResponse = await caches.match(cacheKey);
      if (cachedResponse) return cachedResponse;

      return new Response(
        "Você está sem conexão. Conecte-se à internet para abrir a versão atual do Kaio Games.",
        { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }
      );
    }
  })());
});
