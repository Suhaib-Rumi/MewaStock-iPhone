const prefix = "mewastock-" + self.registration.scope + "-";
const version = prefix + "2.0.1";
const files = [
  "access.js",
  "account.js",
  "app.js",
  "icons.js",
  "index.html",
  "inventory.js",
  "languages.js",
  "manifest.webmanifest",
  "navigation.js",
  "pictures.js",
  "reports.js",
  "settings.js",
  "stock.js",
  "style.css",
  "transactions.js",
  "ui.js",
  "install.js",
  "web-auth.js",
  "assets/icon192.png",
  "assets/icon512.png",
  "assets/0.webp",
  "assets/1.webp",
  "assets/10.webp",
  "assets/2.webp",
  "assets/3.webp",
  "assets/4.webp",
  "assets/5.webp",
  "assets/6.webp",
  "assets/7.webp",
  "assets/8.webp",
  "assets/9.webp",
  "assets/arabic.woff2",
  "assets/inter.woff2",
  "assets/logo.webp",
  "assets/mark.png",
  "assets/poppins.woff2",
];
self.addEventListener("install", (event) =>
  event.waitUntil(caches.open(version).then((cache) =>
    cache.addAll(files.map(file => new Request(new URL(file, self.registration.scope), {cache:"reload"}))))
    .then(() => self.skipWaiting())),
);
self.addEventListener("activate", event => event.waitUntil((async () => {
  for (const name of await caches.keys())
    if (name.startsWith(prefix) && name !== version) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (event) => {
  if (
    event.request.method === "GET" &&
    event.request.url.startsWith(self.registration.scope)
  ) {
    event.respondWith(
      caches
        .open(version)
        .then(
          async (cache) =>
            (await cache.match(event.request)) ||
            (event.request.mode === "navigate"
              ? cache.match("index.html")
              : fetch(event.request)),
        ),
    );
  }
});
