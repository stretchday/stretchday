/* Stretch Day: keeps the app working offline. Uses the newest version when online. */
const C = "stretch-day", F = ["./", "index.html", "config.js", "manifest.webmanifest", "icon-180.png", "icon-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F.map(f => new Request(f, { cache: "reload" }))))); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  /* "no-cache" still uses the saved copy, but only after asking the server if it has changed */
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; })
    .catch(() => caches.open(C).then(c => c.match(e.request, { ignoreSearch: true }).then(m => m || c.match("index.html")))));
});
