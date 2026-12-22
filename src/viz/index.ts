// Visualizer manager: owns the render context + render loop and swaps the active
// concept viz. Concept "none" tears the scene down (handled by the caller hiding
// the canvas). A gentle idle rotation conveys the 3D depth unless reduced motion.
//
// It draws only while there is something to see: no frames without a concept, none
// while the canvas is hidden or out of the page (the catalogue), and with reduced
// motion only one per change instead of the same still picture 60 times a second.

import type { ConceptViz } from "../engine/content/types.js";
import type { VizSignals } from "../engine/viz-map.js";
import { createRenderContext } from "./renderer.js";
import { VIZ_REGISTRY, type ConceptViz3D } from "./concepts.js";

export interface Visualizer {
  setConcept(concept: ConceptViz): void;
  update(sig: VizSignals): void;
  resize(): void;
  dispose(): void;
}

export function createVisualizer(
  canvas: HTMLCanvasElement,
  reducedMotion: boolean,
): Visualizer {
  const ctx = createRenderContext(canvas, reducedMotion);
  let active: ConceptViz3D | null = null;
  let activeKey: ConceptViz | null = null;
  let last: VizSignals | null = null;
  let raf = 0;
  let t = 0;
  let hidden = false;

  /** Draw on the next frame; the idle rotation then keeps itself going. */
  function wake(): void {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }

  function frame(): void {
    if (!active || hidden) return;
    if (!reducedMotion) {
      t += 0.006;
      active.group.rotation.y = Math.sin(t) * 0.16;
      raf = requestAnimationFrame(frame);
    }
    ctx.render();
  }

  // Also reports the canvas being hidden or taken out of the page (an empty box)
  // and coming back. Resizing clears the canvas, so it needs a new frame.
  const ro = new ResizeObserver((entries) => {
    const box = entries.at(-1)?.contentRect;
    hidden = box !== undefined && (box.width === 0 || box.height === 0);
    ctx.resize();
    wake();
  });
  ro.observe(canvas);
  // Three.js rebuilds itself after the browser took the GPU away, but does not redraw.
  canvas.addEventListener("webglcontextrestored", wake);

  function setConcept(concept: ConceptViz): void {
    if (concept === activeKey) return;
    if (active) {
      ctx.scene.remove(active.group);
      active.dispose();
      active = null;
    }
    activeKey = concept;
    if (concept !== "none") {
      active = VIZ_REGISTRY[concept]();
      ctx.scene.add(active.group);
      if (last) active.update(last);
      wake();
    }
  }

  function update(sig: VizSignals): void {
    last = sig;
    if (!active) return;
    active.update(sig);
    wake();
  }

  function dispose(): void {
    cancelAnimationFrame(raf);
    ro.disconnect();
    canvas.removeEventListener("webglcontextrestored", wake);
    if (active) {
      ctx.scene.remove(active.group);
      active.dispose();
    }
    ctx.renderer.dispose();
  }

  return { setConcept, update, resize: ctx.resize, dispose };
}
