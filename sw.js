/* ClickLit offline helper. Saves the site on the device after the first visit.
   Change VERSION whenever you upload new files so devices pick up the update. */
const VERSION = "clicklit-v1";
const FILES = ["./", "index.html", "styles.css", "data.js", "builder.js", "app.js", "logo.png", "favicon.png", "manifest.webmanifest"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const same = new URL(req.url).origin === self.location.origin;
  if (same) {
    /* site files: try the network first (so updates show), fall back to the saved copy */
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match("index.html"))));
  } else {
    /* fonts: keep a copy when online, use it when offline */
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return r; }).catch(() => new Response("", { status: 504 }))));
  }
});
