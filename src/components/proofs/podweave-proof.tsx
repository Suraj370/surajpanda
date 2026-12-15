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

const tone = (s: Status) =>
  s === "COMPLETED" ? "text-pass border-pass" : s === "FAILED" || s === "REJECTED" ? "text-block border-block" : s === "RUNNING" ? "text-ink border-ink" : "text-faint border-line";

function Node({ id, s }: { id: string; s: Status }) {
  return (
    <div className={`flex w-24 flex-col items-center border px-2 py-1.5 font-mono ${tone(s)}`}>
      <span className="text-sm text-ink">{id}</span>
      <span className="text-[10px]">{s}</span>
    </div>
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
      <div className="grid gap-5 bg-panel p-4 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="mx-auto grid grid-cols-3 items-center gap-x-3 gap-y-2" aria-label="Workflow DAG state">
          <div className="row-span-2 flex justify-center"><Node id="A" s={frame.s.A} /></div>
          <Node id="B" s={frame.s.B} />
          <div className="row-span-2 flex justify-center"><Node id="D" s={frame.s.D} /></div>
          <Node id="C" s={frame.s.C} />
        </div>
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
