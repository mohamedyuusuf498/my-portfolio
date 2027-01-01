// Writes the rendered page into dist/index.html, so crawlers that don't run
// JavaScript can read it. In the browser, main.tsx replaces it with the live app.
import { readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";

const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "node_modules/.tmp/prerender");
const page = path.join(root, "dist/index.html");
const EMPTY_ROOT = '<div id="root"></div>';

await build({
  root,
  logLevel: "warn",
  ssr: { noExternal: ["gsap"] },
  build: {
    ssr: true,
    outDir,
    emptyOutDir: true,
    copyPublicDir: false,
    rollupOptions: {
      input: { "entry-server": path.join(root, "src/entry-server.tsx") },
      output: { entryFileNames: "[name].mjs" },
    },
  },
});

const { render } = await import(pathToFileURL(path.join(outDir, "entry-server.mjs")).href);
const html = await readFile(page, "utf8");
if (!html.includes(EMPTY_ROOT)) throw new Error(`prerender: ${EMPTY_ROOT} not found in dist/index.html`);

const app = render();
await writeFile(page, html.replace(EMPTY_ROOT, () => `<div id="root">${app}</div>`));
await rm(outDir, { recursive: true, force: true });
console.log(`prerendered dist/index.html (${Math.round(app.length / 1024)} kB of markup)`);
