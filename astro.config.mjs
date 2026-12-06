// @ts-check
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

// ADR-0004: English at "/", Turkish at "/tr/". No automatic language redirect.
export default defineConfig({
  site: "https://ucankucuk.com",
  trailingSlash: "ignore",
  i18n: {
    defaultLocale: "en",
    locales: ["en", "tr"],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    react(),
    sitemap({
      i18n: { defaultLocale: "en", locales: { en: "en", tr: "tr" } },
    }),
  ],
});
