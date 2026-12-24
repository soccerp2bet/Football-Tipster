
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyB7FKWsGiLzjDLM9B-2qSW2f76MeS1e_DA",
  authDomain: "football-tipster-b8318.firebaseapp.com",
  projectId: "football-tipster-b8318",
  storageBucket: "football-tipster-b8318.firebasestorage.app",
  messagingSenderId: "411736042742",
  appId: "1:411736042742:web:993b7c50a9af50906650d7",
  measurementId: "G-XFF6BQ6F7J"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || "FOOTBALL TIPSTER";

  const options = {
    body: payload.notification?.body || "È stata pubblicata una nuova giocata!",
    icon: "/icons/icon-192.png",
    badge: "/icons/icon-192.png",
    data: {
      url: "/"
    }
  };

  self.registration.showNotification(title, options);
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  event.waitUntil(
    clients.openWindow(event.notification.data?.url || "/")
  );
});
