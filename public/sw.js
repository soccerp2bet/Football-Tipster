importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");

const CACHE_NAME = "football-tipster-v1";

// Firebase
firebase.initializeApp({
  apiKey: "AIzaSyB7FKWsGiLzjDLM9B-2qSW2f76MeS1e_DA",
  authDomain: "football-tipster-b8318.firebaseapp.com",
  projectId: "football-tipster-b8318",
  storageBucket: "football-tipster-b8318.firebasestorage.app",
  messagingSenderId: "411736042742",
  appId: "1:411736042742:web:993b7c50a9af50906650d7"
});

const messaging = firebase.messaging();

// Installazione PWA
self.addEventListener("install", (event) => {
  self.skipWaiting();
});

// Attivazione PWA
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim();
    })()
  );
});

// Notifiche ricevute quando l'app è in background o chiusa
messaging.onBackgroundMessage((payload) => {
  const title =
    payload.notification?.title || "⚽ FOOTBALL TIPSTER";

  const options = {
    body:
      payload.notification?.body ||
      "È stata pubblicata una nuova giocata!",
    icon: "/icons/icon-192.png",
    badge: "/icons/icon-192.png",
    data: { url: "/" }
  };

  self.registration.showNotification(title, options);
});

// Apertura app quando si tocca la notifica
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) {
          return client.focus();
        }
      }

      return clients.openWindow("/");
    })
  );
});

// Gestione modalità offline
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
          return (
            (await caches.match("/")) ||
            new Response(
              "Sei offline. Controlla la connessione.",
              {
                headers: {
                  "Content-Type": "text/plain; charset=utf-8"
                }
              }
            )
          );
        })
    );
  }
});
