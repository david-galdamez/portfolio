import cloudflare from "@astrojs/cloudflare";
import { LOCAL_CONNECT_SOURCES } from "@tensorpass/aiconnect/local-connection";
import { defineConfig, envField, fontProviders } from "astro/config";

export default defineConfig({
  // Public address, used in canonical, language and sharing links.
  site: "https://davidgaldamez.dev",
  // Pages are static. The adapter is only for src/pages/api/mcp.ts; images are still made at build time.
  adapter: cloudflare({ imageService: "compile" }),
  session: false,
  env: {
    schema: {
      // Visitors' browsers need it, so it ends up in the published page. It only works on this domain and localhost.
      TENSORPASS_SITE_KEY: envField.string({ context: "client", access: "public", startsWith: "tpk_" }),
    },
  },
  // Browsers run only this site's own scripts and connect only to the services the chat uses. The other security
  // headers are in public/_headers.
  security: {
    csp: {
      // Cloudflare adds its Web Analytics script to the published pages.
      scriptDirective: { resources: ["'self'", "https://static.cloudflareinsights.com"] },
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        `connect-src 'self' https://plan.tensorpass.app https://openrouter.ai https://cloudflareinsights.com ${LOCAL_CONNECT_SOURCES.join(" ")}`,
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'self'",
      ],
    },
  },
  i18n: {
    locales: ["en", "es"],
    defaultLocale: "en",
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  fonts: [
    {
      provider: fontProviders.google(),
      name: "JetBrains Mono",
      cssVariable: "--font-mono",
      weights: [500, 700],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["ui-monospace", "monospace"],
    },
    {
      provider: fontProviders.google(),
      name: "Instrument Sans",
      cssVariable: "--font-sans",
      weights: [400, 500, 600],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["system-ui", "sans-serif"],
    },
  ],
});
