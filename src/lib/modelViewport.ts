import type { WebGLRenderer } from "three";

/** Resize the drawing buffer only in the frame that will paint it. */
export class ModelViewport {
  private readonly observer: ResizeObserver;
  private needsResize = true;
  private width = 0;
  private height = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly requestRender: () => void,
  ) {
    this.observer = new ResizeObserver(() => {
      this.needsResize = true;
      this.requestRender();
    });
    this.observer.observe(canvas);
    // Static views (CAD and reduced motion) have no animation loop to repaint them.
    canvas.addEventListener("webglcontextrestored", requestRender);
  }

  update(renderer: WebGLRenderer, pixelRatioCap: number): number | undefined {
    if (!this.needsResize) return;
    this.needsResize = false;
    const { width, height } = this.canvas.getBoundingClientRect();
    if (width <= 0 || height <= 0) return;

    const ratio = Math.min(window.devicePixelRatio, pixelRatioCap);
    // The observer also reports the initial layout. Even assigning the same
    // dimensions again clears WebGL and needlessly resets the camera.
    if (width === this.width && height === this.height && renderer.getPixelRatio() === ratio) return;

    renderer.setDrawingBufferSize(width, height, ratio);
    this.width = width;
    this.height = height;
    return width / height;
  }

  disconnect(): void {
    this.observer.disconnect();
    this.canvas.removeEventListener("webglcontextrestored", this.requestRender);
  }
}
