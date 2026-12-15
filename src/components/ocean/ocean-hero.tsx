"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Ocean } from "./renderer";
import {
  batteryIsLow,
  createFrameHealth,
  REASON_LABELS,
  type Preference,
  type QualityState,
  type Reason,
  type Tier,
} from "./quality";

const PREFERENCES: readonly Preference[] = ["auto", "high", "low"];

type Support = "pending" | "webgpu" | "none" | "reduced-motion";

const noop = () => () => {};
function readSupport(): Support {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "reduced-motion";
  return "gpu" in navigator ? "webgpu" : "none";
}

/**
 * Full-bleed particle ocean with a visible quality tier. When the GPU cannot
 * keep up, the hero downgrades once and says why, instead of stuttering.
 */
export function OceanHero({ className = "", children }: { className?: string; children?: React.ReactNode }) {
  const support = useSyncExternalStore(noop, readSupport, () => "pending" as const);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const oceanRef = useRef<Ocean | null>(null);
  // Auto's own verdict, latched: once downgraded it stays down for the visit.
  const autoRef = useRef<{ tier: Tier; reason: Reason }>({ tier: "high", reason: "default" });
  const prefRef = useRef<Preference>("auto");
  const [state, setState] = useState<QualityState>({
    preference: "auto",
    effective: "high",
    reason: "default",
    fps: null,
  });
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (support !== "webgpu") return;
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    let cancelled = false;
    let ocean: Ocean | null = null;

    const apply = (pref: Preference) => {
      const auto = autoRef.current;
      const effective: Tier = pref === "auto" ? auto.tier : pref;
      const reason: Reason = pref === "auto" ? auto.reason : "forced";
      setState((s) => ({ ...s, preference: pref, effective, reason }));
      void ocean?.setTier(effective).catch(() => setFailed(true));
    };

    const health = createFrameHealth((fps) => setState((s) => ({ ...s, fps })));
    const onFrame = (now: number) => {
      if (!health.sample(now)) return;
      // Only Auto at High reacts, and only once.
      if (autoRef.current.tier === "low") return;
      autoRef.current = { tier: "low", reason: "fps" };
      if (prefRef.current === "auto") apply("auto");
    };

    void (async () => {
      if (await batteryIsLow()) autoRef.current = { tier: "low", reason: "battery" };
      if (cancelled) return;
      const { createOcean } = await import("./renderer");
      if (cancelled) return;
      ocean = createOcean({ canvas, tier: autoRef.current.tier, onFrame });
      oceanRef.current = ocean;
      apply(prefRef.current);
      try {
        await ocean.ready;
        if (!cancelled) setReady(true);
      } catch (error) {
        console.error(error);
        if (!cancelled) setFailed(true);
      }
    })();

    // Pause when the hero is off-screen or the tab is hidden.
    let visible = true;
    const sync = () => {
      ocean?.setRunning(visible && document.visibilityState === "visible");
      health.reset();
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(wrap);
    document.addEventListener("visibilitychange", sync);

    return () => {
      cancelled = true;
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      oceanRef.current = null;
      ocean?.dispose();
    };
  }, [support]);

  const choose = (pref: Preference) => {
    prefRef.current = pref;
    const auto = autoRef.current;
    const effective: Tier = pref === "auto" ? auto.tier : pref;
    setState((s) => ({ ...s, preference: pref, effective, reason: pref === "auto" ? auto.reason : "forced" }));
    void oceanRef.current?.setTier(effective).catch(() => setFailed(true));
  };

  const live = support === "webgpu" && !failed;
  const badge =
    support === "pending"
      ? null
      : support === "reduced-motion"
        ? { tier: "still", why: "reduced motion" }
        : !live
          ? { tier: "still", why: REASON_LABELS.unsupported }
          : { tier: state.effective, why: REASON_LABELS[state.reason] };

  return (
    <div ref={wrapRef} className={`relative isolate overflow-hidden ${className}`}>
      {/* The sea is the hero's background: it fades into the page instead of sitting in a frame.
          In light mode the white-on-black render is inverted to ink-on-paper. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 overflow-hidden [mask-image:linear-gradient(to_bottom,#000_45%,transparent_92%)]"
      >
        {/* Static stand-in: no WebGPU, reduced motion, or while the GPU warms up. */}
        <div
          className={`ocean-still absolute inset-0 invert transition-opacity duration-700 dark:invert-0 ${live && ready ? "opacity-0" : "opacity-100"}`}
        />
        {live && (
          <canvas
            ref={canvasRef}
            className={`absolute inset-0 block h-full w-full invert transition-opacity duration-700 dark:invert-0 ${ready ? "opacity-100" : "opacity-0"}`}
          />
        )}
      </div>

      {badge && (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3 font-mono text-[11px] text-faint sm:p-6">
          <p className="rounded-md border border-line bg-bg/70 px-2.5 py-1.5 backdrop-blur" aria-live="polite">
            <span className="uppercase tracking-wider">tier</span>{" "}
            <span className="font-semibold text-ink">{badge.tier}</span>
            <span> · {badge.why}</span>
            {live && state.fps !== null && (
              <span className="hidden sm:inline"> · {Math.round(state.fps)} fps</span>
            )}
          </p>
          {live && (
            <div
              role="radiogroup"
              aria-label="Ocean quality"
              className="pointer-events-auto flex overflow-hidden rounded-md border border-line bg-bg/70 backdrop-blur"
            >
              {PREFERENCES.map((p) => (
                <button
                  key={p}
                  type="button"
                  role="radio"
                  aria-checked={state.preference === p}
                  onClick={() => choose(p)}
                  className={`px-2.5 py-1.5 uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-ink ${
                    state.preference === p ? "bg-ink text-bg" : "hover:text-ink"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
