export type Category = "AI Safety" | "Systems" | "Open Source";

export type ExternalLink = { label: string; href: string };

export type System = {
  id: string;
  slug: string | null; // null: no post-mortem yet, source link only
  name: string;
  kind: string;
  categories: Category[];
  /** The failure mode, in one line, for the index table. */
  failure: string;
  /** Opening problem framing on the landing page. */
  problem: string;
  /** One-line thesis on the post-mortem page. */
  thesis?: string;
  stack: string[];
  readTime?: string;
  /** Primary external proof: repo or merged PR. */
  source: ExternalLink;
  flagship: boolean;
};

export const systems: System[] = [
  {
    id: "01",
    slug: "leakproof",
    name: "Leakproof",
    kind: "Flagship product · tax-aware portfolio & card optimiser",
    categories: ["Systems"],
    failure: "Tax-blind switch advice and greedy card allocations that look right and cost money",
    problem:
      "Indian retail investors lose money to hidden mutual-fund overlap and tax-blind switching. Naive calculators break on LTCG grandfathering, the single ₹1.25L exemption shared across every exit in a year, and fund-of-funds that hide the same stocks one level down.",
    thesis:
      "Money is integer paise, verdicts are tax-aware, and two independent solvers (Go and TypeScript) must agree on shared golden fixtures before anything ships.",
    stack: ["Go", "TypeScript", "PostgreSQL", "Redis", "React"],
    readTime: "7 min",
    source: { label: "Source", href: "https://github.com/Suraj370/Leakproof" },
    flagship: true,
  },
  {
    id: "02",
    slug: "muxledger",
    name: "muxledger",
    kind: "Crash-safe parallel video exporter · idempotent credit ledger",
    categories: ["Systems"],
    failure: "A worker killed mid-render loses the export or charges the customer twice",
    problem:
      "Parallel render farms fail in the worst place: a worker dies mid-chunk after credits are reserved. Split the queue and the ledger across Redis and a database and there is always a window where work is enqueued without money held, or a job finishes without being charged, or is charged twice.",
    thesis:
      "Postgres is both the job queue and the ledger, so “reserve + enqueue” and “finish + charge” are each one transaction, and a dead worker’s chunk is reclaimed by lease expiry, not a reaper.",
    stack: ["Go", "PostgreSQL", "FFmpeg", "SSE", "Docker"],
    readTime: "8 min",
    source: { label: "Source", href: "https://github.com/Suraj370/muxledger" },
    flagship: true,
  },
  {
    id: "03",
    slug: "inspect-ai-bounds",
    name: "Inspect AI — UK AISI",
    kind: "Open-source incident fix · merged PR #5927",
    categories: ["AI Safety", "Open Source"],
    failure: "Out-of-range model clicks were silently clamped to the screen edge",
    problem:
      "In UK AISI’s evaluation framework, the computer-use tool checked a model’s click against the native screen size, not the downscaled size the model was shown. A click outside the model’s screen didn’t fail: it landed silently on the edge, so an eval recorded an action the model never meant to take.",
    thesis:
      "Validate coordinates in the space the model actually sees, and hand bad ones back as a retryable tool error instead of guessing.",
    stack: ["Python", "pytest", "asyncio", "X11"],
    readTime: "5 min",
    source: { label: "Merged PR", href: "https://github.com/UKGovernmentBEIS/inspect_ai/pull/5927" },
    flagship: true,
  },
  {
    id: "04",
    slug: "podweave",
    name: "Podweave",
    kind: "Kubernetes DAG orchestrator",
    categories: ["Systems"],
    failure: "A pod that dies silently looks exactly like a slow step, and the workflow hangs forever",
    problem:
      "Cold-starting a Kubernetes pod per workflow step puts seconds of scheduling on the critical path. Reuse warm pods instead, and a new failure appears: a pod that dies mid-step produces the same silence as a slow build, so the workflow waits forever.",
    thesis:
      "Warm pods are leased per step, a heartbeat separates “slow” from “dead”, and every workflow is guaranteed to reach a terminal state.",
    stack: ["TypeScript", "Bun", "Kubernetes", "Redis"],
    readTime: "6 min",
    source: { label: "Source", href: "https://github.com/Suraj370/Podweave" },
    flagship: true,
  },
  {
    id: "05",
    slug: null,
    name: "booking-contention-api",
    kind: "Locking strategies under stampede load",
    categories: ["Systems"],
    failure: "300 requests racing for one seat: double bookings, deadlocks, or a database melted by losers",
    problem:
      "Benchmarks optimistic versioning, PostgreSQL FOR UPDATE NOWAIT and a Redis Lua gate that rejects losing requests before they reach the database (5 queries instead of about 1,200), falling back to row locks when Redis is down.",
    stack: ["TypeScript", "PostgreSQL", "Redis", "Prometheus"],
    source: { label: "Source", href: "https://github.com/Suraj370/booking-contention-api" },
    flagship: false,
  },
  {
    id: "06",
    slug: "mooncake-abort",
    name: "Mooncake",
    kind: "Open-source fix in Kimi’s LLM serving platform · merged PR #5916",
    categories: ["Systems", "Open Source"],
    failure: "An aborted weight upload left model weights pinned in memory that eviction can’t reclaim",
    problem:
      "Mooncake’s snapshot writer cleaned up a failed upload only if it held receipts, and receipts arrive only once everything has succeeded. If the first flush failed after writing, the abort skipped cleanup and left hard-pinned weights behind that no manifest pointed to.",
    thesis:
      "Record that an upload has started before touching the store, clean up the whole plan on abort, and keep the abort retryable until cleanup has actually finished.",
    stack: ["Python", "pytest", "Mooncake Store"],
    readTime: "4 min",
    source: { label: "Merged PR", href: "https://github.com/kvcache-ai/Mooncake/pull/5916" },
    flagship: false,
  },
  {
    id: "07",
    slug: "astrbot-persona",
    name: "AstrBot",
    kind: "Open-source fix in an AI agent framework · merged PR #12106",
    categories: ["Open Source"],
    failure: "Uploading a file silently replaced the bot’s persona and restrictions with the file’s text",
    problem:
      "AstrBot’s Anthropic adapter kept only the last system message. File extraction adds the uploaded file’s text as a system message, so on those turns Claude got the file as its whole system prompt and never saw the persona. Nothing was logged.",
    thesis:
      "When a provider accepts only one system field, merge every system message into it in order; never let the last one win.",
    stack: ["Python", "pytest", "Anthropic API"],
    readTime: "3 min",
    source: { label: "Merged PR", href: "https://github.com/AstrBotDevs/AstrBot/pull/12106" },
    flagship: false,
  },
];

export const flagships = systems.filter((s) => s.flagship);
export const postMortems = systems.filter((s): s is System & { slug: string } => s.slug !== null);
export const categories: Category[] = ["AI Safety", "Systems", "Open Source"];

export function getSystem(slug: string) {
  return postMortems.find((s) => s.slug === slug);
}
