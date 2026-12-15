"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const noop = () => () => {};
const canRun = () =>
  "gpu" in navigator && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * vgpu's Interactive Fluid as a full-page layer, stirred by the cursor
 * anywhere on the page. It sits over the content but never takes input, and
 * blends instead of covering: `screen` in dark mode (the solver's black
 * background drops out, dye glows), and in light mode the render is inverted
 * and hue-rotated back to its own colours, then `multiply`-ed so white drops
 * out and dye reads as coloured ink. Text stays legible in both: screen leaves
 * white text white, multiply leaves black text black.
 */
export function FluidPage() {
  const enabled = useSyncExternalStore(noop, canRun, () => false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!enabled || !canvas) return;
    let disposed = false;
    let renderer: { dispose(): void } | null = null;
    void import("./fluid/renderer").then(async ({ createRenderer }) => {
      if (disposed) return;
      const r = createRenderer({ canvas, events: document.documentElement });
      renderer = r;
      await r.ready;
      if (!disposed) setReady(true);
    });
    return () => {
      disposed = true;
      renderer?.dispose();
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none fixed inset-0 z-30 block h-dvh w-screen mix-blend-multiply invert hue-rotate-180 transition-opacity duration-1000 dark:mix-blend-screen dark:invert-0 dark:hue-rotate-0 ${
        ready ? "opacity-80" : "opacity-0"
      }`}
    />
  );
}
