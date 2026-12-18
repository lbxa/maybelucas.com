import { productionHosts, track } from "./analytics";

const idleMs = 60_000;
const sampleMs = 1_000;
const shortReadMs = 30_000;
const longReadMs = 90_000;

/** Count time only with the article on screen and recent input. No input values leave the page. */
export function observeReading(article: HTMLElement) {
  if (!productionHosts.includes(location.hostname) || !window.gtag) return;

  const controller = new AbortController();
  const { signal } = controller;
  let activeMs = 0;
  let lastInput = -Infinity;
  let lastSample = performance.now();
  let reachedEnd = false;
  let sentDeep = false;

  function activity(event: Event) {
    if (event.isTrusted) lastInput = performance.now();
  }

  function pause() {
    lastInput = -Infinity;
  }

  function sample() {
    const now = performance.now();
    // A suspended tab or a stalled frame must not credit a long gap.
    const elapsed = Math.min(now - lastSample, sampleMs);
    lastSample = now;
    if (document.hidden || !document.hasFocus() || now - lastInput > idleMs) return;
    if (document.querySelector("dialog[open], .tetris-container, :is(:popover-open)")) return;

    const { top, bottom, height } = article.getBoundingClientRect();
    if (height === 0 || bottom <= 0 || top >= innerHeight) return;
    reachedEnd ||= top + height * 0.9 <= innerHeight;

    const before = activeMs;
    activeMs += elapsed;
    if (before < shortReadMs && activeMs >= shortReadMs) {
      track("article_read_30s");
      if (article.hasAttribute("data-reader-saved")) track("reader_saved_used");
    }
    if (before < longReadMs && activeMs >= longReadMs) track("article_read_90s");
    if (!sentDeep && reachedEnd && activeMs >= shortReadMs) {
      sentDeep = true;
      track("article_read_deep");
    }
    if (sentDeep && activeMs >= longReadMs) controller.abort();
  }

  for (const type of ["pointerdown", "keydown", "wheel", "touchstart"]) {
    window.addEventListener(type, activity, { passive: true, signal });
  }
  window.addEventListener("blur", pause, { signal });
  document.addEventListener("visibilitychange", pause, { signal });
  const timer = window.setInterval(sample, sampleMs);
  signal.addEventListener("abort", () => window.clearInterval(timer));
  document.addEventListener("astro:before-swap", () => controller.abort(), { once: true, signal });
}
