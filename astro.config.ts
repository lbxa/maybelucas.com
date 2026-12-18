import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import rehypeExternalLinks from "rehype-external-links";
import tailwindcss from "@tailwindcss/vite";
import solidJs from "@astrojs/solid-js";
import react from "@astrojs/react";
import svelte from "@astrojs/svelte";
import icon from "astro-icon";
import sitemap from "@astrojs/sitemap";
import linkPreviews from "./scripts/link-previews";
import rehypeDropCap from "./src/lib/rehypeDropCap";
import rehypeNoOrphanMathPunctuation from "./src/lib/rehypeNoOrphanMathPunctuation";

// https://astro.build/config
export default defineConfig({
  site: "https://maybelucas.com",

  redirects: {
    "/problems": "https://xyzmaths.org/pow/",
  },

  server: {
    host: "127.0.0.1",
    port: 4321,
  },

  prefetch: {
    prefetchAll: true,
    defaultStrategy: "viewport",
  },

  build: {
    inlineStylesheets: "auto",
    assets: "_astro",
  },

  vite: {
    // Astro's checks and builds prebundle fewer dependencies than the live dev server.
    cacheDir: process.env.NODE_ENV === "development" ? "node_modules/.vite-dev" : "node_modules/.vite",
    plugins: [tailwindcss()],
    server: {
      strictPort: true,
    },
    build: {
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks: {
            three: ["three"],
            solid: ["solid-js", "@nanostores/solid", "nanostores"],
          },
        },
      },
    },
    ssr: {
      noExternal: ["three"],
    },
  },

  integrations: [
    mdx({
      remarkPlugins: [remarkMath],
      rehypePlugins: [
        rehypeDropCap,
        rehypeKatex,
        rehypeNoOrphanMathPunctuation,
        [
          rehypeExternalLinks,
          {
            target: "_blank",
            rel: ["noopener", "noreferrer"],
          },
        ],
      ],
      syntaxHighlight: "shiki",
      shikiConfig: {
        themes: {
          light: "light-plus",
          dark: "dark-plus",
        },
      },
    }),
    solidJs({
      include: ["**/*.tsx", "**/*.solid.tsx"],
      exclude: ["**/*.react.tsx"],
    }),
    react({
      include: ["**/*.react.tsx"],
    }),
    svelte(),
    icon({ iconDir: "src/assets/icons" }),
    sitemap(),
    linkPreviews(),
  ],
});
