"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import { Backdrop } from "./backdrop";
import type { QualityPreference, QualityState } from "./adaptive-quality/quality";
import type { Renderer } from "./adaptive-quality/renderer";

const PREFS: readonly QualityPreference[] = ["auto", "high", "low"];
const REASON: Record<QualityState["reason"], string> = {
  initial: "default",
  forced: "forced",
  "gpu-tier": "GPU tier",
  battery: "battery",
  "frame-health": "FPS drops",
};

/** Section opener over vgpu's Adaptive Quality field, with its real tier state. */
export function SystemsBand({ children }: { children: ReactNode }) {
  const rendererRef = useRef<Renderer | null>(null);
  const [state, setState] = useState<QualityState | null>(null);

  const start = useCallback((canvas: HTMLCanvasElement) => {
    let renderer: Renderer | null = null;
    let disposed = false;
    let unsubscribe = () => {};
    const ready = import("./adaptive-quality/renderer").then(async ({ createRenderer }) => {
      if (disposed) return;
      renderer = createRenderer({ canvas, benchmarksUrl: "/detect-gpu" });
      rendererRef.current = renderer;
      unsubscribe = renderer.subscribe(setState);
      await renderer.ready;
      if (!disposed) setState(renderer.getState());
    });
    return {
      ready,
      dispose() {
        disposed = true;
        unsubscribe();
        rendererRef.current = null;
        renderer?.dispose();
        setState(null);
      },
    };
  }, []);

  return (
    // Colour: greyscale field tinted teal, then dimmed (brightness acts before the light-mode invert,
    // so dark mode gets a deep haze and light mode a pale one). The text-vignette pool clears the copy.
    <Backdrop start={start} tint="bg-[#0d9488]" tone="brightness-[.5] contrast-[1.1]" className="h-full w-full">
      <div aria-hidden className="text-vignette pointer-events-none absolute inset-0" />
      {state && (
        <div className="absolute right-3 top-3 z-10 flex items-center gap-2 font-mono text-[10px] text-faint sm:right-6 sm:top-6">
          <span aria-live="polite">
            field · <span className="text-ink">{state.effective}</span> · {REASON[state.reason]}
          </span>
          <span role="radiogroup" aria-label="Field quality" className="flex overflow-hidden rounded border border-line bg-bg/70 backdrop-blur">
            {PREFS.map((p) => (
              <button
                key={p}
                type="button"
                role="radio"
                aria-checked={state.preference === p}
                onClick={() => void rendererRef.current?.setPreference(p)}
                className={`px-1.5 py-0.5 uppercase tracking-wider transition-colors ${
                  state.preference === p ? "bg-ink text-bg" : "hover:text-ink"
                }`}
              >
                {p}
              </button>
            ))}
          </span>
        </div>
      )}
      <div className="relative">{children}</div>
    </Backdrop>
  );
}
