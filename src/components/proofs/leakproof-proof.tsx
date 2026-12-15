"use client";
import { useState } from "react";

const steps = [
  {
    n: "01",
    title: "CAS PDF / Bank CSV",
    detail:
      "CAMS/KFintech CAS PDFs are decrypted in memory (RC4, AES-128) into FIFO lots with PII stripped. Bank and card CSVs get header detection, debits only. Nothing uploaded is stored.",
  },
  {
    n: "02",
    title: "In-memory parse + dual Go/TS LP solver",
    detail:
      "The tax engine prices every exit (STCG / LTCG / exit load, Sec. 55(2)(ac) grandfathered cost, one ₹1.25L exemption shared across exits, largest saving first). The card solver is exact: an LP per milestone/waiver level over every card subset, implemented twice, in Go and TypeScript.",
  },
  {
    n: "03",
    title: "Tax-aware verdict",
    detail:
      "Switch-or-wait per overlapping fund and the best one or two cards, framed as annual rupees left on the table. 24-card catalog solves in ~12 ms in Go and ~19 ms in the browser.",
  },
];

// From backend/testdata/golden_solver.json, case "shared cap trap" (amounts in paise).
const fixture = `{
  "name": "shared cap trap",
  "cards": {
    "A": { "DINING": "4%", "ONLINE_SHOPPING": "5%", "sharedCap": "2,000 pts/mo" },
    "B": { "DINING": "1%", "ONLINE_SHOPPING": "5%", "sharedCap": null }
  },
  "monthlySpendPaise": { "DINING": 4000000, "ONLINE_SHOPPING": 4000000 },
  "expectedAllocation": {
    "A": { "DINING": 4000000 },
    "B": { "ONLINE_SHOPPING": 4000000 }
  },
  "expectedNetPaise": 4320000
}`;

// What the parity tests assert for this case, plus the naive pick worked out on the same numbers.
const solver = `# asserted by TestGoldenSolverParity (Go) and solver.test.ts (TypeScript)
allocation   A ← DINING            ₹40,000/mo
             B ← ONLINE_SHOPPING   ₹40,000/mo
net          ₹43,200/yr   (expectedNetPaise 4320000)
✓ both solvers must return exactly this allocation and total

# same inputs, naive best-rate pick: both categories → card A
✗ A's shared 2,000-pt cap binds → ₹24,000/yr`;

export function LeakproofProof() {
  const [step, setStep] = useState(1);
  const [view, setView] = useState<"solver" | "fixture">("solver");

  return (
    <div>
      <ol className="grid border-b border-line sm:grid-cols-3" aria-label="Leakproof pipeline">
        {steps.map((s, i) => (
          <li key={s.n} className="border-line max-sm:border-b max-sm:last:border-b-0 sm:border-r sm:last:border-r-0">
            <button
              type="button"
              aria-pressed={step === i}
              onClick={() => setStep(i)}
              className="flex h-full w-full flex-col gap-1 px-4 py-3 text-left transition-colors hover:bg-panel aria-pressed:bg-panel"
            >
              <span className="meta">
                {s.n} {i < steps.length - 1 && <span aria-hidden>→</span>}
              </span>
              <span className="text-sm font-medium">{s.title}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="border-b border-line px-4 py-3 text-sm text-dim" aria-live="polite">
        {steps[step].detail}
      </p>

      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
        <span className="meta">Sample output · golden fixture “shared cap trap”</span>
        <div role="group" aria-label="Output view" className="flex border border-line font-mono text-[11px]">
          {(["solver", "fixture"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className="px-2 py-1 text-faint aria-pressed:bg-panel aria-pressed:text-ink"
            >
              {v === "solver" ? "verified result" : "golden JSON"}
            </button>
          ))}
        </div>
      </div>
      <pre className="overflow-x-auto bg-panel px-4 py-3 font-mono text-[12.5px] leading-relaxed">
        {(view === "solver" ? solver : fixture).split("\n").map((l, i) => (
          <div key={i} className={l.startsWith("✓") ? "text-pass" : l.startsWith("✗") ? "text-block" : l.startsWith("#") ? "text-faint" : "text-ink"}>
            {l || " "}
          </div>
        ))}
      </pre>
    </div>
  );
}
