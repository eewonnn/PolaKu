// Service worker PolaKu: agar bisa dibuka tanpa internet.
// File aplikasi diambil dari internet lebih dulu (jadi pembaruan langsung terlihat);
// kalau offline, dipakai salinan terakhir. Permintaan ke Google Sheets tidak dicegat.
const CACHE = "polaku-v1";
const FILES = ["./", "./index.html", "./style.css", "./config.js", "./script.js",
               "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const simpan = (req, res) => {
  if (res && res.ok) { const salinan = res.clone(); caches.open(CACHE).then((c) => c.put(req, salinan)); }
  return res;
};

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const sama = url.origin === self.location.origin;
  const font = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (!sama && !font) return;
  if (font) {
    e.respondWith(caches.match(req).then((r) => r || fetch(req).then((res) => simpan(req, res))));
    return;
  }
  e.respondWith(
    fetch(req).then((res) => simpan(req, res))
      .catch(() => caches.match(req).then((r) => r || caches.match("./index.html")))
  );
});
