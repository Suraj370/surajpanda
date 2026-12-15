"use client";

import { useCallback, useId, useRef, useState, type ReactNode } from "react";
import { Backdrop } from "./backdrop";
import type { OceanSurfaceParams } from "./ocean-surface/renderer";

type Knob = { key: keyof OceanSurfaceParams; label: string; min: number; max: number; step: number };

const KNOBS: readonly Knob[] = [
  { key: "windSpeed", label: "wind", min: 2, max: 60, step: 0.5 },
  { key: "choppyScale", label: "chop", min: 0, max: 40, step: 0.5 },
  { key: "foamScale", label: "foam", min: 0.05, max: 1.2, step: 0.01 },
  { key: "sunElevation", label: "sun", min: -2, max: 60, step: 0.5 },
];

const DEFAULTS: Pick<OceanSurfaceParams, "windSpeed" | "choppyScale" | "foamScale" | "sunElevation"> = {
  windSpeed: 24,
  choppyScale: 14,
  foamScale: 0.5,
  sunElevation: 6.5,
};

/** Closing section over vgpu's FFT ocean surface, tuned with the site's own controls. */
export function ClosingSea({ children }: { children: ReactNode }) {
  const apiRef = useRef<{ setParams(p: Partial<OceanSurfaceParams>): void } | null>(null);
  const [values, setValues] = useState(DEFAULTS);
  const valuesRef = useRef(values);
  const id = useId();

  const start = useCallback((canvas: HTMLCanvasElement) => {
    let disposed = false;
    let api: { dispose(): void; setParams(p: Partial<OceanSurfaceParams>): void; ready: Promise<void> } | null = null;
    const ready = import("./ocean-surface/renderer").then(async ({ createRenderer }) => {
      if (disposed) return;
      api = createRenderer({ canvas });
      api.setParams(valuesRef.current);
      apiRef.current = api;
      await api.ready;
    });
    return {
      ready,
      dispose() {
        disposed = true;
        apiRef.current = null;
        api?.dispose();
      },
    };
  }, []);

  const set = (key: Knob["key"], v: number) => {
    const next = { ...valuesRef.current, [key]: v };
    valuesRef.current = next;
    setValues(next);
    apiRef.current?.setParams({ [key]: v });
  };

  return (
    <Backdrop start={start} fade="top" interactive tone="brightness-[.62] contrast-[1.15]" className="min-h-[34rem]">
      {children}
      <details className="group absolute bottom-4 right-4 z-10 w-56 rounded-md border border-line bg-bg/70 font-mono text-[11px] backdrop-blur sm:bottom-6 sm:right-6">
        <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2 text-faint hover:text-ink">
          Tune the sea
          <span aria-hidden className="transition-transform group-open:rotate-45">+</span>
        </summary>
        <div className="space-y-2.5 border-t border-line px-3 py-3">
          {KNOBS.map((k) => (
            <label key={k.key} htmlFor={`${id}-${k.key}`} className="grid grid-cols-[3rem_1fr_2.5rem] items-center gap-2">
              <span className="text-faint">{k.label}</span>
              <input
                id={`${id}-${k.key}`}
                type="range"
                min={k.min}
                max={k.max}
                step={k.step}
                value={values[k.key as keyof typeof values]}
                onChange={(e) => set(k.key, Number(e.target.value))}
                className="h-px w-full cursor-pointer appearance-none bg-line accent-current [&::-webkit-slider-thumb]:size-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-ink"
              />
              <span className="text-right tabular-nums text-ink">{values[k.key as keyof typeof values]}</span>
            </label>
          ))}
          <p className="pt-1 text-faint">Drag the sea to orbit.</p>
        </div>
      </details>
    </Backdrop>
  );
}
