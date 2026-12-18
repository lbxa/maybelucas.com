import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import type { AstroIntegration } from "astro";
import { load } from "cheerio/slim";
import ogs from "open-graph-scraper";
import {
  isWebPage,
  localPreview,
  previewKey,
  previewSelector,
  type LinkPreview,
} from "../src/lib/linkPreview";

async function publishedPreview(url: string): Promise<LinkPreview> {
  // Disable the scraper's fallback to arbitrary <img> elements in the page body.
  const { result, response } = await ogs({
    url,
    onlyGetOpenGraphInfo: ["image"],
    timeout: 6,
  });
  if (!response) throw new Error("No metadata response");
  const base = "url" in response && typeof response.url === "string" ? response.url : url;
  const source = result.ogImage?.[0]?.url || result.twitterImage?.[0]?.url;
  const image = source && URL.canParse(source, base) ? new URL(source, base) : undefined;
  return {
    title: (result.ogTitle || result.twitterTitle)?.trim().slice(0, 220),
    image: image?.protocol === "https:" && !image.username && !image.password ? image.href : undefined,
  };
}

type CacheEntry = { expires: number; preview: LinkPreview };

async function readCache(cacheDir: URL): Promise<Record<string, CacheEntry>> {
  try {
    return JSON.parse(await readFile(new URL("link-previews.json", cacheDir), "utf8"));
  } catch {
    return {};
  }
}

async function cachedPreview(url: string, entry?: CacheEntry): Promise<CacheEntry> {
  if (entry && entry.expires > Date.now()) return entry;
  const hour = 60 * 60 * 1000;
  try {
    return { preview: await publishedPreview(url), expires: Date.now() + 24 * hour };
  } catch {
    // Retain the last known preview when a publisher is temporarily unavailable.
    return { preview: entry?.preview ?? {}, expires: Date.now() + hour };
  }
}

async function externalPreviews(links: Set<string>, cacheDir: URL) {
  const cached = await readCache(cacheDir);
  const next: Record<string, CacheEntry> = {};
  const queue = [...links];
  async function worker() {
    for (let url = queue.pop(); url; url = queue.pop()) {
      next[url] = await cachedPreview(url, cached[url]);
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker));
  await mkdir(cacheDir, { recursive: true });
  await writeFile(new URL("link-previews.json", cacheDir), JSON.stringify(next));
  return Object.fromEntries([...links].map(url => [url, next[url].preview]));
}

export default function linkPreviews(): AstroIntegration {
  let cacheDir: URL;
  let site: URL;
  return {
    name: "link-previews",
    hooks: {
      "astro:config:done"({ config }) {
        cacheDir = config.cacheDir;
        site = new URL(config.site ?? "http://localhost");
      },
      async "astro:build:done"({ dir, logger }) {
        const pages: Record<string, LinkPreview> = {};
        const external = new Set<string>();
        for (const file of await readdir(dir, { recursive: true })) {
          if (!file.endsWith(".html")) continue;
          const page = new URL(file, site);
          const path = page.pathname.replace(/\/index\.html$/, "").replace(/\.html$/, "") || "/";
          const $ = load(await readFile(new URL(file, dir), "utf8"));
          const preview = localPreview(name => $(`head meta[property="${name}"]`).attr("content"));
          if (preview.title) pages[path] = preview;
          // The image viewer renders caption links only after it opens.
          const caption = "data-image-viewer-caption-source-href";
          $(`${previewSelector}, [${caption}]`).each((_, element) => {
            const href = $(element).attr("href") || $(element).attr(caption);
            if (!href || !URL.canParse(href, page)) return;
            const url = new URL(href, page);
            const key = previewKey(url, site.origin);
            if (key && !key.startsWith("/") && isWebPage(url.pathname)) external.add(key);
          });
        }
        const previews = await externalPreviews(external, cacheDir);
        await writeFile(new URL("link-previews.json", dir), JSON.stringify({ ...pages, ...previews }));
        const fetched = Object.values(previews).filter(p => p.title || p.image).length;
        logger.info(`Read ${Object.keys(pages).length} pages and retrieved metadata for ${fetched}/${external.size} external URLs`);
      },
      async "astro:server:setup"({ server }) {
        // In development, reuse fresh build results and fetch new links on demand.
        const cached = await readCache(cacheDir);
        server.middlewares.use("/link-previews.json", async (req, res) => {
          const key = new URL(req.url ?? "/", site).searchParams.get("url");
          const url = key && URL.canParse(key) ? new URL(key) : undefined;
          if (req.method !== "GET" || req.headers["sec-fetch-site"] !== "same-origin"
            || req.socket.remoteAddress !== "127.0.0.1" || !url || !key
            || previewKey(url, site.origin) !== key || !isWebPage(url.pathname)) {
            res.writeHead(400).end();
            return;
          }
          cached[key] = await cachedPreview(key, cached[key]);
          res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(cached[key].preview));
        });
      },
    },
  };
}
