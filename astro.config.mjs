import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://www.hilbras.com",
  trailingSlash: "always",
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith("/404/"),
      serialize: (item) => ({
        ...item,
        lastmod: new Date("2026-12-06").toISOString(),
      }),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    // Keep the legal copy exactly as written; do not silently convert
    // straight apostrophes to typographic quotes.
    smartypants: false,
  },
  build: {
    inlineStylesheets: "never",
  },
});
