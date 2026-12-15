import { Code } from "@/components/code";
import { Diagram } from "@/components/diagram";
import type { PostMortem } from "./types";

const exemption = `// backend/internal/mf/tax.go
// realisedLTCG is long-term gain already booked this FY (it eats into the Rs1.25L exemption).
left := max(0, t.LTCGExemptionPaise-realisedLTCG)
...
if fy(later) != fy(now) { // a new financial year restores the full exemption
	laterLeft = t.LTCGExemptionPaise
}
...
c.ExemptionUsedPaise = min(max(lt, 0), exemptionLeft)
if taxable := lt - exemptionLeft; taxable > 0 {`;

const golden = `UPDATE_GOLDEN=1 go test ./internal/cards        # regenerate after an intentional change
go test ./internal/cards -run TestGoldenSolverParity
cd frontend && pnpm test                         # solver.test.ts reads the same JSON`;

export const leakproof: PostMortem = {
  metric: <span>24-card catalog solved exactly in ~12 ms (Go) / ~19 ms (browser)</span>,
  links: [{ label: "GitHub Repo", href: "https://github.com/Suraj370/Leakproof" }],
  sections: {
    spec: (
      <>
        <p>
          Leakproof frames personal finance as <strong>annual rupees left on the table</strong>: money lost to overlapping mutual funds, tax-blind switching, and
          credit cards that don’t match how you actually spend. It runs in guest mode. Uploaded statements are processed in memory and never stored.
        </p>
        <ul>
          <li><strong>In scope:</strong> CAMS/KFintech CAS PDFs, bank and card CSVs, a tax engine for switch-or-wait verdicts, an exact card-allocation solver, a merchant classifier for messy UPI strings, and anonymised score sharing.</li>
          <li><strong>Data:</strong> all money is integer paise and all rates are basis points, so no floating-point rupee ever reaches a verdict.</li>
          <li><strong>Out of scope (stated in the repo):</strong> debt-fund indexation beyond a slab-rate approximation, per-merchant card rules, and automatic fetching of holdings and card terms.</li>
        </ul>
      </>
    ),
    failure: (
      <>
        <p>
          The failure isn’t a crash. It’s a calculator that returns a confident number that is wrong, in ways that only show up at tax time:
        </p>
        <ul>
          <li><strong>The exemption is counted twice.</strong> India gives one ₹1.25L LTCG exemption per financial year, shared across every exit. A per-fund calculator gives each switch the full exemption and understates tax on all but the first.</li>
          <li><strong>Grandfathered cost is ignored.</strong> Units bought before Feb 2018 use the 31-Jan-2018 NAV as cost (Sec. 55(2)(ac)). Without it, gains, and therefore tax, are overstated.</li>
          <li><strong>Overlap hides one level down.</strong> A fund-of-funds holds the same stocks as your other funds. Without look-through, overlap reads as zero.</li>
          <li><strong>Greedy card allocation leaks.</strong> When two categories share a reward cap, picking the best rate per category can fill the cap with the wrong spend. The golden fixture “shared cap trap” is exactly this: best-rate-per-category earns ₹24,000/yr; the exact allocation earns ₹43,200/yr.</li>
        </ul>
        {/* TODO: Add a real (anonymised) portfolio where a naive switch calculator gave the wrong verdict, with the rupee difference */}
      </>
    ),
    architecture: (
      <>
        <Diagram
          title="Request path · statements never leave memory"
          nodes={[
            { label: "Upload", sub: "CAS PDF · CSV" },
            { label: "Parse", sub: "cas · statement" },
            { label: "Engines", sub: "mf tax · card LP" },
            { label: "Fiber API", sub: "Go" },
            { label: "React UI", sub: "TS solver mirror" },
          ]}
          edges={["in memory", "FIFO lots", "verdicts", "contracts.ts"]}
          boundary={{ from: 0, to: 2, label: "no persistence boundary" }}
        />
        <p>
          The backend is Go with Fiber, split into <code>internal/{"{"}mf, cards, cas, statement, catalog, reports, ingest, api, contract{"}"}</code>. The
          frontend is React 19 with strict TypeScript and carries its own copy of the card engine and solver, so the simulator sliders answer instantly without a
          round trip.
        </p>
        <ul>
          <li><strong>Boundary 1, privacy:</strong> parsers decrypt and read statements in memory, emit PII-free lots, and nothing uploaded is written to disk or Postgres. Only an anonymised, rate-limited score can be saved, behind a 90-day expiring <code>/r/:slug</code> link.</li>
          <li><strong>Boundary 2, two implementations:</strong> Go and TypeScript must agree. Shared golden fixtures pin the solver’s output, and <code>contract_fields.json</code> pins the API structs against <code>frontend/src/contracts.ts</code>.</li>
          <li><strong>Catalog:</strong> fund holdings and card rules live in PostgreSQL behind a Redis read-through cache with atomic refresh, loaded by an ingestion CLI with validation gates (ISIN checksum, weight sums, month-over-month carry-over), run as Kubernetes CronJobs.</li>
        </ul>
        <h3>Sharing one exemption across exits</h3>
        <Code code={exemption} lang="go" title="Exemption accounting, excerpt" />
        <p>Flagged exits are priced largest saving first, so the shared exemption goes where it saves the most.</p>
      </>
    ),
    broke: (
      <>
        <p>The repo’s own “Known gaps” section is the honest list of where this still breaks:</p>
        <ul>
          <li><strong>The CAS parser is validated on synthetic statements only.</strong> The PDFs in <code>backend/testdata/</code> are regenerated by a script. Real statements may differ.</li>
          <li><strong>AES-256 encrypted PDFs are rejected</strong> with a clear error, because the PDF library stops at AES-128. Rejecting is deliberate: a partial parse would produce a wrong verdict silently.</li>
          <li><strong>If the 31-Jan-2018 NAV isn’t loaded,</strong> grandfathering can’t be applied, and the verdict says tax may be overstated rather than pretending.</li>
          <li><strong>The unused-card subset search</strong> only runs for wallets of up to 3 cards; larger wallets use the full set.</li>
        </ul>
        {/* TODO: Describe one bug you actually hit while building it (e.g. a Go/TS parity mismatch the golden fixtures caught) and how you found it */}
      </>
    ),
    verification: (
      <>
        <ul>
          <li><strong>Exact, not heuristic:</strong> an LP per combination of milestone and fee-waiver levels, over every subset of cards (an unused card pays no fee), plus branch-and-bound over catalog combinations. Optimal up to per-category point flooring (under ₹1/month).</li>
          <li><strong>Never worse than greedy:</strong> the old greedy allocator is kept as a safety net and as the fallback when the state space is huge.</li>
          <li><strong>Parity:</strong> <code>golden_solver.json</code> holds 11 allocation cases and combo cases; the Go and TypeScript solvers must return identical allocations and totals.</li>
          <li><strong>Speed:</strong> 24-card catalog in ~12 ms in Go and ~19 ms in the browser (from the repo README).</li>
          <li><strong>Data:</strong> an integration test keeps the SQL demo seed identical to the Go seed, against real PostgreSQL.</li>
        </ul>
        <Code code={golden} lang="bash" title="How the fixtures are enforced" />
        {/* TODO: paste exact benchmark output (machine, catalog size, p50/p95 for Go and browser) */}
      </>
    ),
    tradeoffs: (
      <>
        <ul>
          <li><strong>Two solvers instead of one.</strong> Writing the engine twice costs maintenance, but it lets the browser simulate privately and instantly. The golden fixtures turn that cost into a cross-check: a bug has to be made twice, identically, to ship.</li>
          <li><strong>Exact over greedy.</strong> An LP is heavier than a greedy pass, but caps, milestones and fee waivers interact in ways greedy can’t see, and the difference is real money.</li>
          <li><strong>Refuse over guess.</strong> Unsupported encryption and missing NAV data produce explicit errors or notes instead of a best-effort number.</li>
        </ul>
        <h3>v2</h3>
        <ul>
          <li>Validate the CAS parser on real (consented, redacted) statements.</li>
          <li>Per-AMC converters so holdings refresh automatically instead of from dropped files.</li>
          <li>Per-merchant card rules and the subset search for wallets above 3 cards.</li>
        </ul>
      </>
    ),
  },
};
