// The offline service worker is retired: stale cached pages broke the app on
// phones after each update. This removes any worker and cache left on a device.
export function registerServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  navigator.serviceWorker
    .getRegistrations?.()
    .then((regs) => regs.forEach((r) => r.unregister()))
    .catch(() => {});
  if ("caches" in window) {
    caches
      .keys()
      // Keep the downloaded offline AI model; delete every other (stale) cache.
      .then((keys) =>
        keys.filter((k) => k !== "transformers-cache").forEach((k) => caches.delete(k)),
      )
      .catch(() => {});
  }
}
