/* Panel: najpierw sieć, bez internetu sam wygląd aplikacji. Danych z baz nie zapisujemy. Po zmianie plików podbij numer. */
const CACHE = "panel-v4";
const PLIKI = ["./", "style.css?v=4", "app.js?v=4", "asystent.js?v=4", "minutek.webp", "supabase.js", "manifest.webmanifest", "ikona-192.png", "geist-latin-400-normal.woff2", "geist-latin-600-normal.woff2", "geist-latin-ext-400-normal.woff2", "geist-latin-ext-600-normal.woff2"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(PLIKI.map(u => c.add(new Request(u, { cache: "reload" })).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("panel-") && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => { const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return; e.respondWith(fetch(e.request).catch(() => caches.open(CACHE).then(c => c.match(e.request)).then(r => r || (e.request.mode === "navigate" ? caches.open(CACHE).then(c => c.match("./")) : Response.error())))); });
