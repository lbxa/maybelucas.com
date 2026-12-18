import { createSignal, onCleanup, onMount, Show } from "solid-js";
import { track } from "@/lib/analytics";
import closeIcon from "@hugeicons/static/icons/cancel-01.svg?raw";
import fitIcon from "@hugeicons/static/icons/fit-to-screen.svg?raw";
import minusIcon from "@hugeicons/static/icons/minus-sign.svg?raw";
import plusIcon from "@hugeicons/static/icons/plus-sign.svg?raw";
import "@/styles/image-viewer.css";

interface ViewerState {
  src: string;
  alt: string;
  caption?: string;
  captionSourceHref?: string;
  captionSourceLabel?: string;
}

const TRIGGER_SELECTOR = "img[data-image-viewer-trigger='true']";
const MIN_SCALE = 0.75;
const MAX_SCALE = 3;
const SCALE_STEP = 0.25;

function extractViewerState(image: HTMLImageElement): ViewerState | null {
  const src = image.currentSrc || image.src;
  if (!src) return null;
  return {
    src,
    alt: image.dataset.imageViewerAlt ?? image.alt,
    caption: image.dataset.imageViewerCaption?.trim(),
    captionSourceHref: image.dataset.imageViewerCaptionSourceHref?.trim(),
    captionSourceLabel: image.dataset.imageViewerCaptionSourceLabel?.trim() || "Source",
  };
}

export default function ImageViewer() {
  const [image, setImage] = createSignal<ViewerState>();
  const [zoom, setZoom] = createSignal(1);
  let dialog!: HTMLDialogElement;
  let stage!: HTMLDivElement;
  let photo: HTMLImageElement | undefined;
  let closeButton!: HTMLButtonElement;
  let opener: HTMLImageElement | undefined;

  function sizeFrameFrom(photo: HTMLImageElement) {
    if (!photo.naturalHeight) {
      dialog.style.removeProperty("--photo-width");
      dialog.style.removeProperty("--photo-ratio");
      return;
    }
    dialog.style.setProperty("--photo-width", photo.naturalWidth + "px");
    dialog.style.setProperty("--photo-ratio", String(photo.naturalWidth / photo.naturalHeight));
  }

  function openFromTrigger(event: Event) {
    if (dialog.open || !(event.target instanceof HTMLImageElement)
      || !event.target.matches(TRIGGER_SELECTOR)) return;

    const next = extractViewerState(event.target);
    if (!next) return;
    event.preventDefault();
    opener = event.target;
    sizeFrameFrom(opener);
    setZoom(1);
    setImage(next);
    dialog.showModal();
    track("image_open");
    closeButton.focus({ preventScroll: true });
  }

  function changeZoom(value: number) {
    const next = Math.max(MIN_SCALE, Math.min(MAX_SCALE, value));
    if (next === zoom() || !photo) return;

    // Keep the point under the centre of the viewport in place as the image grows.
    const before = photo.getBoundingClientRect();
    const bounds = stage.getBoundingClientRect();
    const cx = bounds.left + stage.clientWidth / 2;
    const cy = bounds.top + stage.clientHeight / 2;
    track("image_zoom", next === 1 ? "fit" : next > zoom() ? "in" : "out");
    setZoom(next);
    if (!before.width || !before.height) return;
    const after = photo.getBoundingClientRect();
    stage.scrollBy({
      left: after.left + (cx - before.left) * after.width / before.width - cx,
      top: after.top + (cy - before.top) * after.height / before.height - cy,
    });
  }

  function handleViewerKey(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    switch (event.key) {
      case "+": case "=": changeZoom(zoom() + SCALE_STEP); break;
      case "-": changeZoom(zoom() - SCALE_STEP); break;
      case "0": changeZoom(1); break;
      default: return;
    }
    event.preventDefault();
  }

  onMount(() => {
    const controller = new AbortController();
    const { signal } = controller;
    document.addEventListener("click", openFromTrigger, { signal });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") openFromTrigger(event);
    }, { signal });
    document.addEventListener("astro:before-swap", () => {
      opener = undefined;
      if (dialog.open) dialog.close();
    }, { signal });
    onCleanup(() => controller.abort());
  });

  return (
    <dialog
      ref={dialog}
      class="image-viewer"
      aria-label="Image viewer"
      onKeyDown={handleViewerKey}
      onClick={(event) => { if (event.target === dialog) dialog.close(); }}
      onClose={() => {
        if (dialog.open) return;
        setImage(undefined);
        opener?.focus({ preventScroll: true });
        opener = undefined;
      }}
    >
      <div class="viewer-frame">
        <div class="viewer-stage" ref={stage}>
          <Show when={image()}>{(current) => (
            <img
              ref={photo}
              src={current().src}
              alt={current().alt}
              aria-describedby={current().caption || current().captionSourceHref ? "image-viewer-caption" : undefined}
              class="viewer-photo"
              style={{ "--viewer-zoom": zoom() }}
              onLoad={({ currentTarget }) => sizeFrameFrom(currentTarget)}
              draggable={false}
            />
          )}</Show>
        </div>
        <footer class="viewer-footer">
          <Show when={image()?.caption || image()?.captionSourceHref}>
            <div id="image-viewer-caption" class="viewer-caption">
              <Show when={image()?.caption}><p>{image()?.caption}</p></Show>
              <Show when={image()?.captionSourceHref}>{(href) => (
                <a href={href()} target="_blank" rel="noopener noreferrer">{image()?.captionSourceLabel}</a>
              )}</Show>
            </div>
          </Show>
          <div class="viewer-controls" role="group" aria-label="Image controls">
            <div class="viewer-zoom">
              <button type="button" onClick={() => changeZoom(zoom() - SCALE_STEP)} disabled={zoom() <= MIN_SCALE}
                aria-label="Zoom out" title="Zoom out (−)" aria-keyshortcuts="-">
                <span class="viewer-icon" aria-hidden="true" innerHTML={minusIcon} />
              </button>
              <button type="button" class="viewer-fit" onClick={() => changeZoom(1)}
                aria-label={`Reset zoom to fit. Current zoom ${zoom() * 100}%`} title="Fit image to viewer (0)" aria-keyshortcuts="0">
                <span class="viewer-icon" aria-hidden="true" innerHTML={fitIcon} />
                <span>{zoom() * 100}%</span>
              </button>
              <button type="button" onClick={() => changeZoom(zoom() + SCALE_STEP)} disabled={zoom() >= MAX_SCALE}
                aria-label="Zoom in" title="Zoom in (+)" aria-keyshortcuts="Plus =">
                <span class="viewer-icon" aria-hidden="true" innerHTML={plusIcon} />
              </button>
            </div>
            <button type="button" class="viewer-close" ref={closeButton} onClick={() => dialog.close()}
              aria-label="Close image viewer" title="Close image viewer (Esc)">
              <span class="viewer-icon" aria-hidden="true" innerHTML={closeIcon} />
            </button>
          </div>
        </footer>
      </div>
    </dialog>
  );
}
