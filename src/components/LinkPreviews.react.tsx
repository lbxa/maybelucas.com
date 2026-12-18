/** @jsxImportSource react */
import { useEffect, useRef, useState } from "react";
import { HoverCard, HoverCardContent } from "@/components/ui/hover-card.react";
import { isWebPage, localPreview, previewKey, previewSelector, type LinkPreview } from "@/lib/linkPreview";

type Index = Partial<Record<string, LinkPreview>>;
let index: Promise<Index> | undefined;

function loadIndex(): Promise<Index> {
  return index ??= fetch("/link-previews.json")
    .then(response => {
      if (!response.ok) throw new Error(response.statusText);
      return response.json();
    })
    .catch(() => {
      index = undefined;
      return {};
    });
}

const devPreviews = new Map<string, Promise<LinkPreview>>();

async function devPreview(key: string): Promise<LinkPreview> {
  if (!key.startsWith("/")) {
    const response = await fetch("/link-previews.json?url=" + encodeURIComponent(key));
    return response.ok ? response.json() : {};
  }
  const response = await fetch(new URL(location.origin + key), { mode: "same-origin" });
  if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) return {};
  const head = (await response.text()).split("</head>", 1)[0];
  const page = new DOMParser().parseFromString(head, "text/html");
  return localPreview(name => page.querySelector<HTMLMetaElement>(`meta[property="${name}"]`)?.content);
}

async function previewFor(link: HTMLAnchorElement): Promise<LinkPreview> {
  const key = previewKey(new URL(link.href), location.origin);
  if (!key || !isWebPage(link.pathname)) return {};
  if (!import.meta.env.DEV) return (await loadIndex())[key] ?? {};
  if (!devPreviews.has(key)) devPreviews.set(key, devPreview(key).catch(() => ({})));
  return devPreviews.get(key) ?? {};
}

function contentLink(event: PointerEvent | FocusEvent) {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest(previewSelector);
  if (!(link instanceof HTMLAnchorElement)) return;
  if (event.relatedTarget instanceof Node && link.contains(event.relatedTarget)) return;
  if (link.closest("[data-no-preview]")) return;
  if (!/^https?:$/.test(link.protocol)) return;
  if (link.origin === location.origin && link.pathname === location.pathname && link.search === location.search) return;
  return link;
}

export default function LinkPreviews() {
  const [active, setActive] = useState<{ link: HTMLAnchorElement; preview: LinkPreview }>();
  const timer = useRef<number>(0);

  function cancel() {
    window.clearTimeout(timer.current);
    timer.current = 0;
  }

  function dismiss() {
    cancel();
    setActive(undefined);
  }

  function leave() {
    cancel();
    timer.current = window.setTimeout(dismiss, 160);
  }

  useEffect(() => {
    // A second, native tooltip would cover the card on truncated article titles.
    const link = active?.link;
    if (!link?.title || link.title !== link.textContent?.trim()) return;
    const title = link.title;
    link.removeAttribute("title");
    return () => { link.title = title; };
  }, [active]);

  useEffect(() => {
    // Delegate to the current page so Astro swaps never require replacing an anchor.
    function enter(event: PointerEvent | FocusEvent) {
      const link = contentLink(event);
      if (!link) return;
      // A preview below the navbar would cover the attached section button.
      if (link.closest(".site-nav") && document.getElementById("current-section")?.offsetWidth) return;
      if (event instanceof PointerEvent && (event.pointerType !== "mouse" || event.buttons)) return;
      if (event.type === "focusin" && !link.matches(":focus-visible")) return;
      cancel();
      setActive(current => current?.link === link ? current : undefined);
      if (import.meta.env.PROD) void loadIndex();
      const pending = window.setTimeout(async () => {
        const preview = await previewFor(link);
        if (timer.current !== pending || !link.isConnected) return;
        setActive({ link, preview });
      }, event.type === "focusin" ? 100 : 300);
      timer.current = pending;
    }

    function exit(event: PointerEvent | FocusEvent) {
      if (contentLink(event)) leave();
    }

    const events = new AbortController();
    const { signal } = events;
    document.addEventListener("pointerover", enter, { signal });
    document.addEventListener("pointerout", exit, { signal });
    document.addEventListener("focusin", enter, { signal });
    document.addEventListener("focusout", exit, { signal });
    document.addEventListener("click", dismiss, { signal });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") dismiss();
    }, { signal });
    document.addEventListener("astro:before-swap", dismiss, { signal });
    window.addEventListener("blur", dismiss, { signal });
    return () => {
      events.abort();
      cancel();
    };
  }, []);

  if (!active) return null;
  const { link, preview } = active;
  // Keep the source typeface without inheriting large heading or reader sizes.
  const { fontFamily } = getComputedStyle(link);
  const title = preview.title || link.innerText.trim() || link.getAttribute("aria-label")
    || link.title || link.querySelector("img")?.alt || link.hostname;
  const site = (link.origin === location.origin && preview.site) || link.hostname.replace(/^www\./, "");
  return (
    <HoverCard open onOpenChange={open => { if (!open) dismiss(); }}>
      <HoverCardContent
        anchor={link}
        container={link.closest("dialog") ?? undefined}
        style={{ fontFamily }}
        className="flex w-fit max-w-[min(17.5rem,var(--available-width))] items-center gap-2.5 rounded-xl p-2.5 text-[0.8125rem] shadow-md"
        onPointerEnter={cancel}
        onPointerLeave={leave}
        aria-hidden="true"
      >
        <div className="min-w-0">
          <span className="line-clamp-2 font-semibold leading-snug wrap-anywhere">{title}</span>
          {site !== title && (
            <span className="mt-0.5 block truncate text-xs text-popover-foreground/65">{site}</span>
          )}
        </div>
        {preview.image && (
          <img
            key={preview.image}
            src={preview.image}
            referrerPolicy="no-referrer"
            alt=""
            width={48}
            height={48}
            className="size-12 shrink-0 rounded-md bg-popover-foreground/5 object-cover"
            onError={event => { event.currentTarget.style.display = "none"; }}
          />
        )}
      </HoverCardContent>
    </HoverCard>
  );
}
