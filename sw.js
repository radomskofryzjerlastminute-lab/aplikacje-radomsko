/* Praca offline. Po KAŻDEJ zmianie plików podbij numer CACHE (np. portal-v2). */
var CACHE = "portal-v36-2026-12-27";
var START = ["./", "index.html", "styl.css?v=8", "portal.js?v=17", "minutek.js?v=12", "minutek-stoi.webp", "minutek.webp", "dane-portalu.js?v=25", "qrcode.js", "licznik.js",
  "ikona-192.png", "ikona-lm.png", "ikona-smieci.png", "ikona-wydarzenia.png", "ikona-talerzyk.png", "ikona-rozklad.png", "ikona-czynne.png", "ikona-awaria.png", "ikona-spacer.png", "ikona-prad.png", "ikona-fachowcy.png", "ikona-zguby.png", "ikona-kilowatek.png", "ikona-terminy.png", "ikona-kocieoko.png",
  "zapas-dane.json", "zapas-events.json", "kawa-qr.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(START); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n !== CACHE; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); }));
});
/* Najpierw sieć, bez internetu kopia z pamięci. Filmów nie zapisujemy (są duże). */
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || /\.mp4$/.test(u.pathname)) return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, cp); }); }
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: false }).then(function (m) { return m || caches.match("index.html"); }); }));
});
