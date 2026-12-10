// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// On Vercel, build with Nitro's `vercel` preset so SSR runs as a Vercel
// function (Build Output API v3 in `.vercel/output`). Lovable's own builds
// keep their forced Cloudflare target — this override applies outside Lovable.
const isVercelBuild = Boolean(process.env["VERCEL"]);

export default defineConfig({
  // The on-device AI runs in an ES-module Web Worker.
  vite: { worker: { format: "es" } },
  ...(isVercelBuild ? { nitro: { preset: "vercel" } } : {}),
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
