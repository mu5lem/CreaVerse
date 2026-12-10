// Retired service worker. Old cached copies of the app caused blank pages
// after updates, so this worker clears every cache and removes itself.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      // Keep the downloaded offline AI model; delete every other (stale) cache.
      await Promise.all(
        keys.filter((k) => k !== "transformers-cache").map((k) => caches.delete(k)),
      );
      await self.registration.unregister();
      const clients = await self.clients.matchAll({ type: "window" });
      clients.forEach((c) => c.navigate(c.url));
    })(),
  );
});
