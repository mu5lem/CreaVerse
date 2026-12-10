// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";
import { workboxOptions } from "./scripts/pwa-workbox.mjs";

// On Vercel, build with Nitro's `vercel` preset so SSR runs as a Vercel
// function (Build Output API v3 in `.vercel/output`). Lovable's own builds
// keep their forced Cloudflare target — this override applies outside Lovable.
const isVercelBuild = Boolean(process.env["VERCEL"]);

export default defineConfig({
  ...(isVercelBuild ? { nitro: { preset: "vercel" } } : {}),
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    // The on-device AI runs in an ES-module Web Worker.
    worker: { format: "es" },
    plugins: [
      VitePWA({
        registerType: "autoUpdate",
        // Pages are served from the Nitro client output, not Vite's default "dist".
        outDir: ".output/public",
        // Pages are server-rendered (there is no index.html), so registration is done in code
        // (src/lib/pwa.ts) and the manifest is the hand-written public/manifest.webmanifest.
        injectRegister: false,
        manifest: false,
        workbox: workboxOptions,
      }),
    ],
  },
});
