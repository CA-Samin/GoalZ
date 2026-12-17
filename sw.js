const C = "goalz-v2",
  L = [
    "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js",
    "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Orbitron:wght@600;800&family=Cinzel:wght@700&family=Bangers&family=Rajdhani:wght@600;700&family=Marcellus&display=swap",
  ],
  A = [
    "./",
    "index.html",
    "css/styles.css",
    "css/themes.css",
    "js/utils.js",
    "js/themes.js",
    "js/goals.js",
    "js/storage.js",
    "js/clock.js",
    "js/tools.js",
    "js/notebook.js",
    "js/dashboard.js",
    "js/calendar.js",
    "js/settings.js",
    "js/analysis.js",
    "js/backup.js",
    "js/app.js",
    "js/clock-study.js",
    "manifest.webmanifest",
    "icon-192.png",
    "icon-512.png",
    "assets/sounds/digital.mp3",
    "assets/sounds/classic.mp3",
    "assets/sounds/morning.mp3",
    "assets/sounds/tone.mp3",
    "assets/sounds/buzzer.mp3",
    "assets/sounds/beep.mp3",
    "assets/sounds/rooster.mp3",
  ];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(C)
      .then((c) =>
        Promise.all([
          c.addAll(A),
          ...L.map((u) =>
            c.add(new Request(u, { mode: "no-cors" })).catch(() => 0),
          ),
        ]),
      )
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((ks) =>
        Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k))),
      )
      .then(() => clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  const q = e.request;
  if (q.method != "GET") return;
  const same = new URL(q.url).origin == location.origin;
  e.respondWith(
    caches.open(C).then((c) =>
      c.match(q, { ignoreSearch: true }).then((m) => {
        const f = fetch(q)
          .then((r) => {
            if (r.ok || r.type == "opaque") c.put(q, r.clone());
            return r;
          })
          .catch(() => m);
        return same ? f : m || f;
      }),
    ),
  );
});
