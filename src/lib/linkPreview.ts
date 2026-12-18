export interface LinkPreview {
  title?: string;
  site?: string;
  image?: string;
}

export const previewSelector = "a[href]:not([download], [role=button], [data-no-preview])";
const localHosts = new Set(["maybelucas.com", "lbxa.net", "lucasbarbosa.net"]);

// The same static pages are served on all three domains. Fragments refer to
// sections of one page, while query strings can identify distinct external pages.
export function previewKey(url: URL, origin: string) {
  if (!/^https?:$/.test(url.protocol) || url.username || url.password) return;
  if (url.origin === origin || localHosts.has(url.hostname)) {
    return url.pathname.replace(/\/$/, "") || "/";
  }
  return url.origin + url.pathname + url.search;
}

export function isWebPage(path: string) {
  return !/\.(?:pdf|xlsx?|csv|zip|xml|json|png|jpe?g|gif|svg|webp|mp[34]|webm|mov|glb)$/i.test(path);
}

export function localPreview(meta: (name: string) => string | undefined): LinkPreview {
  const source = meta("og:image");
  const image = source && URL.canParse(source) ? new URL(source) : undefined;
  return {
    title: meta("og:title"),
    site: meta("og:site_name"),
    // Serve our own assets from the current domain, including local previews.
    image: image && localHosts.has(image.hostname) ? image.pathname + image.search : source,
  };
}
