import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "portfolio",
    compatibilityDate: "2026-12-01",
    assets: { notFoundHandling: "404-page" },
    // Per visitor address, for src/pages/api/mcp.ts. A question makes only a few calls.
    env: { MCP_LIMIT: bindings.rateLimit({ namespace: "1001", simple: { limit: 60, period: 60 } }) },
    domains: ["davidgaldamez.dev"],
    // Kept so links to the old address still work. Base.astro sends them to the domain.
    workersDev: true,
  },
});
