/* Revival Harvest Ministry – service worker (notification र app install का लागि) */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

/* notification थिच्दा एप खुल्छ */
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) if ("focus" in list[i]) return list[i].focus();
    return self.clients.openWindow(url);
  }));
});

/* भविष्यमा Firebase Cloud Messaging (FCM) push जोड्दा एप बन्द हुँदा पनि सूचना देखाउँछ */
self.addEventListener("push", function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: "नयाँ सूचना", body: e.data ? e.data.text() : "" }; }
  var n = d.notification || d;
  e.waitUntil(self.registration.showNotification(n.title || "📢 नयाँ सूचना", {
    body: n.body || "Revival Harvest Ministry", icon: "icon-192.png", badge: "icon-192.png",
    vibrate: [250, 120, 250], data: { url: "./" }
  }));
});
