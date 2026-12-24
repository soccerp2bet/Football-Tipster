importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyB7FKWsGiLzjDLM9B-2qSW2f76MeS1e_DA",
  authDomain: "football-tipster-b8318.firebaseapp.com",
  projectId: "football-tipster-b8318",
  storageBucket: "football-tipster-b8318.firebasestorage.app",
  messagingSenderId: "411736042742",
  appId: "1:411736042742:web:993b7c50a9af50906650d7"
});

const messaging = firebase.messaging();

// Firebase mostra automaticamente le notifiche
// ricevute in background: non duplicarle con showNotification.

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
