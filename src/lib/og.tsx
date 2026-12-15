import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";

/** Shared pieces for the generated share images (home and post-mortems). */

export const ogSize = { width: 1200, height: 630 };

export const og = {
  bg: "#0a0a0a",
  ink: "#fafafa",
  dim: "#a3a3a3",
  faint: "#737373",
  line: "#262626",
  pass: "#10b981",
};

/** Static TTFs (Satori cannot read woff2 or variable fonts). Licences: assets/fonts/OFL-*.txt. */
export async function ogFonts() {
  const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));
  const [serif, sans, sansMedium, mono] = await Promise.all([
    font("InstrumentSerif-Regular.ttf"),
    font("Geist-Regular.ttf"),
    font("Geist-Medium.ttf"),
    font("GeistMono-Regular.ttf"),
  ]);
  return [
    { name: "Geist", data: sans, style: "normal" as const, weight: 400 as const },
    { name: "Geist", data: sansMedium, style: "normal" as const, weight: 500 as const },
    { name: "Geist Mono", data: mono, style: "normal" as const, weight: 400 as const },
    { name: "Instrument Serif", data: serif, style: "normal" as const, weight: 400 as const },
  ];
}

/**
 * The hero's particle sea as a static dot grid: rows bunch toward the horizon,
 * dots grow and spread toward the viewer, and a gentle swell bends each row.
 */
function seaDots(width: number, height: number, horizon: number): ReactNode {
  const rows = 30;
  const dots: ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    const t = r / (rows - 1);
    const depth = Math.pow(t, 1.9);
    const baseY = horizon + (height - horizon) * depth;
    const gap = 7 + 46 * depth;
    const radius = 0.7 + 2.3 * depth;
    const opacity = 0.18 + 0.6 * Math.min(1, t * 1.6);
    for (let x = (r % 2) * (gap / 2); x < width; x += gap) {
      const swell = Math.sin(x * 0.006 + r * 0.55) * (4 + 26 * depth);
      dots.push(<circle key={`${r}-${x}`} cx={x} cy={baseY + swell} r={radius} fill="#fff" fillOpacity={opacity} />);
    }
  }
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", top: 0, left: 0 }}>
      {dots}
    </svg>
  );
}

/** Dark canvas with the site's purple / navy / green glow and the dot sea along the bottom. */
export function OgFrame({ children }: { children: ReactNode }) {
  const { width, height } = ogSize;
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: og.bg,
        color: og.ink,
        fontFamily: "Geist",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width,
          height,
          display: "flex",
          backgroundImage: [
            "radial-gradient(circle at 78% 18%, rgba(124, 58, 237, 0.38), transparent 32%)",
            "radial-gradient(circle at 96% 62%, rgba(30, 58, 138, 0.55), transparent 34%)",
            "radial-gradient(circle at 60% 78%, rgba(16, 185, 129, 0.26), transparent 30%)",
          ].join(", "),
        }}
      />
      {seaDots(width, height, 455)}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width,
          height,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 80px",
        }}
      >
        {children}
      </div>
    </div>
  );
}

export function OgHost({ path }: { path?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, color: og.dim, fontFamily: "Geist Mono" }}>
      <div style={{ width: 14, height: 14, borderRadius: 7, background: og.pass }} />
      surajpanda.vercel.app
      {path ? <span style={{ color: og.faint }}>{path}</span> : null}
    </div>
  );
}

export function OgChips({ items }: { items: readonly string[] }) {
  return (
    <div style={{ display: "flex", gap: 12, fontSize: 22, fontFamily: "Geist Mono" }}>
      {items.map((t) => (
        <div
          key={t}
          style={{
            display: "flex",
            padding: "8px 18px",
            border: `2px solid ${og.line}`,
            borderRadius: 8,
            background: og.bg,
            color: og.dim,
          }}
        >
          {t}
        </div>
      ))}
    </div>
  );
}
