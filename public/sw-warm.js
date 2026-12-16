// Imported by the generated service worker. On every install/update, fetch the main pages into
// the "pages" cache so they open offline even if the student never visited them before.
// (Runtime caching in the main worker keeps them fresh whenever there is a connection.)
const WARM_ROUTES = [
  "/",
  "/mentor",
  "/academy",
  "/lab",
  "/lab/discussion",
  "/classroom",
  "/mind-garden?tab=journal",
  "/outreach?tab=opportunities&q=",
  "/about",
  "/faq",
  "/contact",
  "/auth",
  "/settings",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open("pages");
      await Promise.all(
        WARM_ROUTES.map(async (url) => {
          try {
            const res = await fetch(url, { credentials: "same-origin", cache: "reload" });
            // Redirected or error responses must not be served as a page.
            if (res.status === 200 && !res.redirected) await cache.put(url, res);
          } catch {
            /* offline during install: that page just isn't pre-cached */
          }
        }),
      );
    })(),
  );
});
