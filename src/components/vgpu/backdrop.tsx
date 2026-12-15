"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";

type Support = "pending" | "webgpu" | "still";
const noop = () => () => {};
function readSupport(): Support {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "still";
  return "gpu" in navigator ? "webgpu" : "still";
}

export interface BackdropHandle {
  dispose(): void;
  readonly ready: Promise<void>;
}

/**
 * A WebGPU scene used as a section background, not a framed panel: it is
 * greyscale (inverted in light mode), its edges fade into the page, and it
 * only exists while the section is near the viewport.
 */
export function Backdrop({
  start,
  className = "",
  fade = "both",
  interactive = false,
  tone = "",
  tint,
  mono = true,
  children,
}: {
  /** Starts the renderer on the canvas. Must be a stable reference. */
  start: (canvas: HTMLCanvasElement) => BackdropHandle;
  className?: string;
  fade?: "both" | "top" | "bottom";
  interactive?: boolean;
  /** Extra filter classes for the canvas, e.g. to dim a bright scene under text. */
  tone?: string;
  /** Colour class (e.g. "bg-pass") laid over the greyscale render with mix-blend-color: keeps its light and shade, takes this hue. */
  tint?: string;
  /** Greyscale (default). With false the scene keeps its colours; light mode inverts and hue-rotates it back. */
  mono?: boolean;
  children?: ReactNode;
}) {
  const support = useSyncExternalStore(noop, readSupport, () => "pending" as const);
  const wrapRef = useRef<HTMLDivElement>(null);
  const near = useNear(wrapRef, support === "webgpu");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!near || !canvas) return;
    let live = true;
    const handle = start(canvas);
    handle.ready.then(
      () => live && setReady(true),
      (error: unknown) => console.error(error),
    );
    return () => {
      live = false;
      setReady(false);
      handle.dispose();
    };
  }, [near, start]);

  const mask =
    fade === "both"
      ? "[mask-image:linear-gradient(to_bottom,transparent,#000_22%,#000_78%,transparent)]"
      : fade === "top"
        ? "[mask-image:linear-gradient(to_bottom,transparent,#000_30%)]"
        : "[mask-image:linear-gradient(to_bottom,#000_70%,transparent)]";

  return (
    <div ref={wrapRef} data-backdrop className={`relative isolate overflow-hidden ${className}`}>
      <div aria-hidden className={`absolute inset-0 -z-10 overflow-hidden ${mask}`}>
        {near && (
          <canvas
            ref={canvasRef}
            className={`block h-full w-full invert transition-opacity duration-1000 dark:invert-0 ${mono ? "grayscale" : "hue-rotate-180 dark:hue-rotate-0"} ${tone} ${
              interactive ? "cursor-grab touch-pan-y active:cursor-grabbing" : "pointer-events-none"
            } ${ready ? "opacity-100" : "opacity-0"}`}
          />
        )}
        {near && tint && (
          <div
            className={`absolute inset-0 mix-blend-color transition-opacity duration-1000 ${tint} ${ready ? "opacity-100" : "opacity-0"}`}
          />
        )}
      </div>
      {children}
    </div>
  );
}

/** True while the element is within a screen of the viewport (mount/unmount the GPU work). */
function useNear(ref: RefObject<HTMLElement | null>, enabled: boolean): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    const io = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: "50% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, enabled]);
  return near;
}
