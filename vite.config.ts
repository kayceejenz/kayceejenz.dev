import { readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { siteLayout } from "./src/build/site-layout";

const repo = dirname(fileURLToPath(import.meta.url));
const root = join(repo, "site");

function pageEntries(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) return pageEntries(path);
      return entry.isFile() && entry.name === "index.html" ? [path] : [];
    });
}

export default defineConfig({
  root,
  appType: "mpa",
  publicDir: join(repo, "public"),
  plugins: [siteLayout()],
  build: {
    outDir: resolve(repo, "dist"),
    emptyOutDir: true,
    rollupOptions: { input: pageEntries(root) },
  },
});
