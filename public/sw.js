
const CACHE_NAME = "football-tipster-v1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  if (url.origin !== self.location.origin) return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) =>
              cache.put("/", copy)
            );
          }
          return response;
        })
        .catch(async () => {
          return (await caches.match("/")) ||
            new Response("Sei offline. Controlla la connessione.", {
              headers: { "Content-Type": "text/plain; charset=utf-8" }
            });
        })
    );
  }
});
