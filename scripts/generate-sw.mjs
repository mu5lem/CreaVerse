// Post-build step: (re)generate the service worker from the final static folder.
// Needed on Vercel, where the client files are not in .output/public when the Vite plugin runs.
import { existsSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { generateSW } from "workbox-build";
import { workboxOptions } from "./pwa-workbox.mjs";

const dir = existsSync(".vercel/output/static") ? ".vercel/output/static" : null;
if (!dir) {
  console.log(
    "generate-sw: no .vercel/output/static — keeping the service worker made by vite-plugin-pwa.",
  );
  process.exit(0);
}
for (const f of readdirSync(dir))
  if (/^workbox-.*\.js$/.test(f) || f === "sw.js") rmSync(join(dir, f));
const { count, size, warnings } = await generateSW({
  ...workboxOptions,
  globDirectory: dir,
  swDest: join(dir, "sw.js"),
});
warnings.forEach((w) => console.warn("generate-sw:", w));
console.log(`generate-sw: precached ${count} files (${(size / 1024).toFixed(0)} KiB) in ${dir}`);
