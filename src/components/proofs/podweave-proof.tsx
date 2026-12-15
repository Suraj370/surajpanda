"use client";
import { useState } from "react";

type Status = "—" | "PENDING" | "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED" | "SKIPPED" | "REJECTED";
type Frame = { log: string; s: Record<"A" | "B" | "C" | "D", Status>; tone?: "pass" | "block" };

// Workflow from the Podweave README: A → {B, C} → D.
const scenarios: { id: string; label: string; frames: Frame[] }[] = [
  {
    id: "cycle",
    label: "Cycle validation",
    frames: [
      { log: "POST /workflow  A.dependsOn=[D]  (A → B → D → A)", s: { A: "—", B: "—", C: "—", D: "—" } },
      { log: "assertValidDag: duplicate ids? no · unknown deps? no · DFS for back-edges…", s: { A: "—", B: "—", C: "—", D: "—" } },
      { log: '✗ 400 workflow contains a cycle involving step "A"', s: { A: "REJECTED", B: "REJECTED", C: "REJECTED", D: "REJECTED" }, tone: "block" },
      { log: "nothing scheduled, no pod leased", s: { A: "REJECTED", B: "REJECTED", C: "REJECTED", D: "REJECTED" } },
    ],
  },
  {
    id: "heartbeat",
    label: "Heartbeat liveness",
    frames: [
      { log: "A completed on runner-0 · B, C dispatched in parallel to warm pods", s: { A: "COMPLETED", B: "RUNNING", C: "RUNNING", D: "PENDING" } },
      { log: "B on runner-3: HEARTBEAT every 10s (lastHeartbeatAt advances)", s: { A: "COMPLETED", B: "RUNNING", C: "COMPLETED", D: "PENDING" } },
      { log: "runner-3 dies · heartbeats stop · silence looks like a slow step…", s: { A: "COMPLETED", B: "RUNNING", C: "COMPLETED", D: "PENDING" } },
      { log: "✗ watchdog: no heartbeat for > 30s (10s × 3 grace) → B FAILED", s: { A: "COMPLETED", B: "FAILED", C: "COMPLETED", D: "SKIPPED" }, tone: "block" },
      { log: "✓ workflow reaches a terminal state: failed (no hang)", s: { A: "COMPLETED", B: "FAILED", C: "COMPLETED", D: "SKIPPED" }, tone: "pass" },
    ],
  },
  {
    id: "cascade",
    label: "Cascading failure",
    frames: [
      { log: "A dispatched to a leased warm pod", s: { A: "RUNNING", B: "PENDING", C: "PENDING", D: "PENDING" } },
      { log: "✗ A exits non-zero → FAILED", s: { A: "FAILED", B: "PENDING", C: "PENDING", D: "PENDING" }, tone: "block" },
      { log: "breadth-first walk over dependents: B, C, then D", s: { A: "FAILED", B: "SKIPPED", C: "SKIPPED", D: "SKIPPED" } },
      { log: "late HEARTBEAT for A arrives → ignored (terminal status is final)", s: { A: "FAILED", B: "SKIPPED", C: "SKIPPED", D: "SKIPPED" } },
      { log: "✓ every step terminal · pods released to the pool", s: { A: "FAILED", B: "SKIPPED", C: "SKIPPED", D: "SKIPPED" }, tone: "pass" },
    ],
  },
];

type Id = "A" | "B" | "C" | "D";

const ROSE = "#f43f5e";

/** Node and edge geometry for A → {B, C} → D (viewBox 320 × 176). */
const NODE = { w: 78, h: 38 };
const POS: Record<Id, { x: number; y: number }> = {
  A: { x: 46, y: 96 },
  B: { x: 160, y: 52 },
  C: { x: 160, y: 140 },
  D: { x: 274, y: 96 },
};
const EDGES: { from: Id; to: Id }[] = [
  { from: "A", to: "B" },
  { from: "A", to: "C" },
  { from: "B", to: "D" },
  { from: "C", to: "D" },
];
/** The cycle the first scenario submits: A → B → D → A. */
const CYCLE_NODES = new Set<Id>(["A", "B", "D"]);
const CYCLE_EDGES = new Set(["A-B", "B-D", "D-A"]);

/** Point where the segment from a's centre toward b leaves a's box (so arrows touch the border). */
function exit(a: Id, b: Id) {
  const p = POS[a];
  const q = POS[b];
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  const t = Math.min(NODE.w / 2 / Math.abs(dx || 1e-6), NODE.h / 2 / Math.abs(dy || 1e-6));
  return { x: p.x + dx * t, y: p.y + dy * t };
}

const toneClass = (s: Status) =>
  s === "COMPLETED"
    ? "text-pass"
    : s === "FAILED" || s === "REJECTED"
      ? "text-block"
      : s === "RUNNING"
        ? "text-ink"
        : "text-faint";

function Dag({ states, cycle }: { states: Record<Id, Status>; cycle: boolean }) {
  const edgeColor = (key: string) => (cycle && CYCLE_EDGES.has(key) ? ROSE : undefined);
  return (
    <svg
      viewBox="0 0 320 176"
      className="mx-auto w-full max-w-[22rem] font-mono"
      role="img"
      aria-label={
        cycle
          ? "Workflow graph A to B and C, B and C to D, with a back-edge D to A forming the cycle A, B, D"
          : "Workflow graph A to B and C, B and C to D"
      }
    >
      <defs>
        <marker id="pw-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 8 4 0 8z" className="fill-faint" />
        </marker>
        <marker id="pw-arrow-rose" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 8 4 0 8z" fill={ROSE} />
        </marker>
      </defs>

      {EDGES.map(({ from, to }) => {
        const key = `${from}-${to}`;
        const a = exit(from, to);
        const b = exit(to, from);
        const rose = edgeColor(key);
        return (
          <line
            key={key}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            strokeWidth={rose ? 1.6 : 1.2}
            className={rose ? undefined : "stroke-faint"}
            stroke={rose}
            markerEnd={`url(#${rose ? "pw-arrow-rose" : "pw-arrow"})`}
          />
        );
      })}

      {cycle && (
        // The back-edge the cycle scenario adds (A.dependsOn = [D]): over the top, dashed.
        <path
          d={`M ${POS.D.x} ${POS.D.y - NODE.h / 2} C ${POS.D.x} 4, ${POS.A.x} 4, ${POS.A.x} ${POS.A.y - NODE.h / 2}`}
          fill="none"
          stroke={ROSE}
          strokeWidth={1.6}
          strokeDasharray="5 4"
          markerEnd="url(#pw-arrow-rose)"
        />
      )}

      {(Object.keys(POS) as Id[]).map((id) => {
        const { x, y } = POS[id];
        const inCycle = cycle && CYCLE_NODES.has(id);
        const status = states[id];
        return (
          <g key={id}>
            <rect
              x={x - NODE.w / 2}
              y={y - NODE.h / 2}
              width={NODE.w}
              height={NODE.h}
              className={`fill-panel ${inCycle ? "" : status === "—" || status === "PENDING" ? "stroke-line" : "stroke-current"} ${toneClass(status)}`}
              stroke={inCycle ? ROSE : undefined}
              strokeWidth={inCycle ? 1.6 : 1}
            />
            <text x={x} y={y - 3} textAnchor="middle" className="fill-ink" fontSize="13">
              {id}
            </text>
            <text
              x={x}
              y={y + 11}
              textAnchor="middle"
              fontSize="8.5"
              className={inCycle ? undefined : `fill-current ${toneClass(status)}`}
              fill={inCycle ? ROSE : undefined}
            >
              {status}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function PodweaveProof() {
  const [sc, setSc] = useState(0);
  const [f, setF] = useState(0);
  const scenario = scenarios[sc];
  const frame = scenario.frames[f];

  return (
    <div>
      <div role="group" aria-label="Scenario" className="flex overflow-x-auto overflow-y-hidden border-b border-line [scrollbar-width:none]">
        {scenarios.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={sc === i}
            onClick={() => {
              setSc(i);
              setF(0);
            }}
            className="shrink-0 border-r border-line px-4 py-2.5 font-mono text-xs text-faint hover:text-ink aria-pressed:bg-panel aria-pressed:text-ink"
          >
            {i + 1}. {s.label}
          </button>
        ))}
      </div>
      <div className="grid gap-5 bg-panel p-4 sm:grid-cols-[minmax(0,20rem)_1fr] sm:items-center">
        <Dag states={frame.s} cycle={scenario.id === "cycle"} />
        <ol className="font-mono text-[12.5px] leading-relaxed" aria-live="polite">
          {scenario.frames.slice(0, f + 1).map((fr, i) => (
            <li key={i} className={fr.tone === "pass" ? "text-pass" : fr.tone === "block" ? "text-block" : i === f ? "text-ink" : "text-faint"}>
              {fr.log}
            </li>
          ))}
        </ol>
      </div>
      <div className="flex items-center justify-between border-t border-line px-4 py-2">
        <span className="meta">
          step {f + 1} / {scenario.frames.length} · state trace of the orchestrator’s rules
        </span>
        <div className="flex gap-2 font-mono text-[11px]">
          <button type="button" onClick={() => setF(0)} disabled={f === 0} className="border border-line px-2 py-1 text-dim hover:text-ink disabled:opacity-40">
            reset
          </button>
          <button
            type="button"
            onClick={() => setF((n) => Math.min(n + 1, scenario.frames.length - 1))}
            disabled={f === scenario.frames.length - 1}
            className="border border-line px-2 py-1 text-dim hover:text-ink disabled:opacity-40"
          >
            next step →
          </button>
        </div>
      </div>
    </div>
  );
}
