"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Tabs } from "../tabs";

// The recorded demo in the repo README (docs/demo.gif), event by event.
const events: { line: string; tone?: "pass" | "block" | "cmd" }[] = [
  { line: "POST /export  Idempotency-Key: <uuid>  → 201 Created", tone: "cmd" },
  { line: "job split into 8 GOP chunks · 3,602 frames · hold HELD 21 cr" },
  { line: "worker-1..4 lease chunks #01–#04 (FOR UPDATE SKIP LOCKED)" },
  { line: "worker-2 rendering chunk #04 · 139 / 476 frames" },
  { line: "$ Stop-Process -Force -Id 5332        # kill -9 worker-2", tone: "cmd" },
  { line: "✗ worker-2 and its FFmpeg (Job Object) die together", tone: "block" },
  { line: "chunk #04 frozen · lease counting down · other chunks finish" },
  { line: "HANDOFF chunk #04 reclaimed · worker-2 → worker-4 · attempt 2" },
  { line: "(fencing) a late write from worker-2 would now get ErrLeaseLost" },
  { line: "job RUNNING → MUXING → COMPLETED" },
  { line: "✓ hold CAPTURED · 21 credits · charged exactly once · 30.6 s wall clock", tone: "pass" },
  { line: "Replay key → 200 OK, same job, no second charge", tone: "pass" },
];

function Replay() {
  const [shown, setShown] = useState(events.length);
  const [playing, setPlaying] = useState(false);

  const active = playing && shown < events.length;

  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => setShown((n) => n + 1), 550);
    return () => clearTimeout(t);
  }, [active, shown]);

  const play = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(events.length);
      return;
    }
    setShown(0);
    setPlaying(true);
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
        <span className="meta">Replay of the recorded demo in the README (docs/demo.gif)</span>
        <button type="button" onClick={play} disabled={active} className="shrink-0 whitespace-nowrap border border-line px-2 py-1 font-mono text-[11px] text-dim hover:text-ink disabled:opacity-50">
          {active ? "playing…" : "▶ replay"}
        </button>
      </div>
      <ol className="min-h-[14.5rem] bg-panel px-4 py-3 font-mono text-[12.5px] leading-relaxed" aria-live="polite">
        {events.slice(0, shown).map((e, i) => (
          <li key={i} className="flex gap-3">
            <span className="w-6 shrink-0 text-faint">{String(i + 1).padStart(2, "0")}</span>
            <span className={e.tone === "pass" ? "text-pass" : e.tone === "block" ? "text-block" : e.tone === "cmd" ? "text-ink" : "text-dim"}>{e.line}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function MuxledgerProof({ claimSql, invariants }: { claimSql: ReactNode; invariants: ReactNode }) {
  return (
    <Tabs
      label="muxledger proof"
      tabs={[
        { label: "1. Kill a worker mid-render", content: <Replay /> },
        { label: "2. Lease claim (one statement)", content: claimSql },
        { label: "3. Invariants as CHECKs", content: invariants },
      ]}
    />
  );
}
