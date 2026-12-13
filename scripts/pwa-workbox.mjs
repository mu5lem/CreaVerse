// Single source of truth for the service worker (Workbox) options. Used by vite-plugin-pwa
// (vite.config.ts) and by scripts/generate-sw.mjs, which regenerates the worker from the final
// static folder on hosts (e.g. Vercel) where Vite's client output is not in the usual place.

// Hosts that serve the on-device AI model. The service worker must never touch these:
// the model is stored by Transformers.js in its own cache ("transformers-cache").
const MODEL_HOSTS = /^https:\/\/([a-z0-9-]+\.)*(huggingface\.co|hf\.co)\//i;

export const workboxOptions = {
  // App shell: JS, CSS, fonts, icons. The 21 MB ONNX wasm is cached on first use instead
  // of being forced on every visitor (see runtimeCaching below).
  globPatterns: ["**/*.{js,mjs,css,woff2,svg,png,ico,webmanifest}"],
  globIgnores: ["**/*.wasm", "**/assets/lab/**"],
  maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
  cleanupOutdatedCaches: true,
  // No static index.html exists (pages are server-rendered), so no navigation fallback.
  navigateFallback: null,
  clientsClaim: true,
  skipWaiting: true,
  // Extra install-time step: fetch the main pages into the "pages" cache for offline use.
  importScripts: ["sw-warm.js"],
  runtimeCaching: [
    // Never intercept the AI model downloads.
    { urlPattern: MODEL_HOSTS, handler: "NetworkOnly" },
    // Pages: fresh when online (fixes the old "stale page" problem), cached copy when
    // offline or on a very slow connection.
    {
      urlPattern: ({ request, url }) =>
        request.mode === "navigate" && url.origin === self.location.origin,
      handler: "NetworkFirst",
      options: {
        cacheName: "pages",
        networkTimeoutSeconds: 4,
        matchOptions: { ignoreSearch: true },
        plugins: [
          {
            cacheWillUpdate: async ({ response }) =>
              response && response.status === 200 && !response.redirected ? response : null,
          },
        ],
      },
    },
    // ONNX runtime used by the on-device AI (cached the first time the Mentor loads).
    {
      urlPattern: ({ url }) => url.pathname.endsWith(".wasm"),
      handler: "CacheFirst",
      options: {
        cacheName: "ort-runtime",
        cacheableResponse: { statuses: [200] },
        expiration: { maxEntries: 4 },
      },
    },
    // CreaLab simulations: fetched when first opened, then kept for offline use. File names
    // are content-hashed, so a cached copy never goes stale.
    {
      urlPattern: ({ url }) => url.pathname.includes("/assets/lab/"),
      handler: "CacheFirst",
      options: {
        cacheName: "crealab-sims",
        cacheableResponse: { statuses: [200] },
        expiration: { maxEntries: 400 },
      },
    },
    {
      urlPattern: /^https:\/\/fonts\.googleapis\.com\//,
      handler: "StaleWhileRevalidate",
      options: { cacheName: "google-fonts-css" },
    },
    {
      urlPattern: /^https:\/\/fonts\.gstatic\.com\//,
      handler: "CacheFirst",
      options: {
        cacheName: "google-fonts-files",
        cacheableResponse: { statuses: [0, 200] },
        expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
      },
    },
  ],
};
