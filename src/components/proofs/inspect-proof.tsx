"use client";
import type { ReactNode } from "react";
import { Tabs } from "../tabs";

const SCREEN = { native: [1920, 1080], api: [1366, 768] } as const;
const scale = SCREEN.api[0] / SCREEN.native[0];

/** A to-scale sketch of the model's screen and where the click actually lands. */
function ScreenSketch({ fixed }: { fixed: boolean }) {
  const w = 180;
  const h = (w * SCREEN.api[1]) / SCREEN.api[0];
  const click = { x: 1800, y: 100 };
  const intended = (click.x / SCREEN.api[0]) * w; // off the right edge
  return (
    <svg viewBox={`0 0 ${w + 100} ${h + 24}`} className="h-auto w-full" role="img"
      aria-label={fixed ? "Click at 1800,100 is rejected as outside the 1366 by 768 screen" : "Click at 1800,100 lands on the right edge of the screen"}>
      <rect x="1" y="12" width={w} height={h} fill="none" stroke="var(--line)" strokeWidth="1.5" />
      <text x="6" y="28" fontSize="10" fill="var(--faint)" fontFamily="var(--font-geist-mono)">model screen 1366×768</text>
      <line x1={w} y1={12 + (click.y / SCREEN.api[1]) * h} x2={Math.min(intended, w + 90)} y2={12 + (click.y / SCREEN.api[1]) * h}
        stroke="var(--faint)" strokeDasharray="3 3" />
      <circle cx={Math.min(intended, w + 90)} cy={12 + (click.y / SCREEN.api[1]) * h} r="4" fill="none" stroke="var(--faint)" />
      <text x={w + 8} y={12 + (click.y / SCREEN.api[1]) * h - 8} fontSize="10" fill="var(--faint)" fontFamily="var(--font-geist-mono)">(1800,100)</text>
      {fixed ? (
        <text x={w + 8} y={12 + (click.y / SCREEN.api[1]) * h + 18} fontSize="11" fill="var(--block)" fontFamily="var(--font-geist-mono)">✗ rejected</text>
      ) : (
        <circle cx={w - 2} cy={12 + (click.y / SCREEN.api[1]) * h} r="5" fill="var(--block)" />
      )}
    </svg>
  );
}

function Panel({ fixed }: { fixed: boolean }) {
  const lines = fixed
    ? [
        "model → computer(action=\"left_click\", coordinate=[1800, 100])",
        "check 1800 ≥ 1366 (the width the model was shown)",
        "✗ X11CoordinateError: Coordinates 1800, 100 are out of bounds for a 1366x768 screen",
        "tool error returned to the model (exit 0, error field set)",
        "✓ model sees the error and retries inside the screen",
      ]
    : [
        "model → computer(action=\"left_click\", coordinate=[1800, 100])",
        "check 1800 > 1920 ? no  (compared against the NATIVE width)",
        `scale up: 1800 / ${scale.toFixed(4)} ≈ 2530 px → off a 1920 px display`,
        "✗ click lands clamped on the right edge, no error",
        "eval log records a click the model never aimed at",
      ];
  return (
    <div className="grid gap-4 bg-panel p-4 md:grid-cols-[1.25fr_1fr] md:items-center">
      <p className="meta md:col-span-2">Example: a 1920×1080 display, scaled down and shown to the model as 1366×768.</p>
      <pre className="overflow-x-auto font-mono text-[12.5px] leading-relaxed">
        {lines.map((l, i) => (
          <div key={i} className={l.startsWith("✓") ? "text-pass" : l.startsWith("✗") ? "text-block" : "text-dim"}>
            {l}
          </div>
        ))}
      </pre>
      <ScreenSketch fixed={fixed} />
    </div>
  );
}

export function InspectProof({ diff }: { diff: ReactNode }) {
  return (
    <Tabs
      label="Inspect AI proof"
      tabs={[
        { label: "1. Before: silent clamp", content: <Panel fixed={false} /> },
        { label: "2. After: retryable tool error", content: <Panel fixed /> },
        { label: "3. The diff", content: diff },
      ]}
    />
  );
}
