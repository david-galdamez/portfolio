import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "portfolio",
    compatibilityDate: "2026-12-01",
    assets: { notFoundHandling: "404-page" },
    domains: ["davidgaldamez.dev"],
    // Kept so links to the old address still work. Base.astro sends them to the domain.
    workersDev: true,
  },
});
