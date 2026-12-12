// CreaVerse build config — plain Vite + TanStack Start + Nitro. No third-party hosting tooling.
// Hosting target: set NITRO_PRESET (e.g. "vercel", "cloudflare-module", "netlify", "node-server").
// On Vercel the preset is picked automatically; otherwise Nitro's default (node-server) is used.
import { defineConfig, loadEnv } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { VitePWA } from "vite-plugin-pwa";
import { workboxOptions } from "./scripts/pwa-workbox.mjs";

const isVercelBuild = Boolean(process.env["VERCEL"]);

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const define: Record<string, string> = {};
  for (const [k, v] of Object.entries(env)) define[`import.meta.env.${k}`] = JSON.stringify(v);

  return {
    define,
    css: { transformer: "lightningcss" },
    resolve: {
      alias: { "@": `${process.cwd()}/src` },
      dedupe: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "@tanstack/react-query",
        "@tanstack/query-core",
      ],
    },
    // The on-device AI runs in an ES-module Web Worker.
    worker: { format: "es" },
    plugins: [
      tailwindcss(),
      tsConfigPaths({ projects: ["./tsconfig.json"] }),
      // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
      tanstackStart({ server: { entry: "server" } }),
      ...(command === "build" ? [nitro(isVercelBuild ? { preset: "vercel" } : {})] : []),
      viteReact(),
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
  };
});
