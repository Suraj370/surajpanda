import { Code, Terminal } from "@/components/code";
import { Diagram } from "@/components/diagram";
import { muxChecks, muxClaimSql } from "@/content/snippets";
import type { PostMortem } from "./types";

export const muxledger: PostMortem = {
  metric: <span>SIGKILL mid-render → chunk reclaimed, every frame present, charged exactly once</span>,
  links: [{ label: "GitHub Repo", href: "https://github.com/Suraj370/muxledger" }],
  sections: {
    spec: (
      <>
        <p>
          muxledger is a parallel FFmpeg exporter with a credit ledger. <code>POST /export</code> probes the source, splits it into keyframe-aligned GOP chunks,
          reserves the job’s credits, and enqueues the chunks. Workers render chunks in parallel, one worker muxes them, and the job is charged when it completes.
        </p>
        <ul>
          <li><strong>The contract:</strong> a crashed worker can neither lose an export nor double-charge for it.</li>
          <li><strong>API:</strong> <code>POST /export</code> returns <code>201</code> when created, <code>200</code> on an idempotent replay, <code>402</code> on insufficient credits, and <code>422</code> when a key is reused with different parameters. <code>GET /export/{"{id}"}/events</code> streams consistent snapshots over SSE.</li>
          <li><strong>Out of scope:</strong> audio (exports are video only), and multi-machine throughput. See the benchmark below for why that matters.</li>
        </ul>
      </>
    ),
    failure: (
      <>
        <p>
          The classic design puts the queue in Redis and the money in a database. That leaves a dual-write window on both ends of every job:
        </p>
        <ul>
          <li><strong>Enqueue without a hold:</strong> work is queued, the credit reservation fails or is lost, and the render happens for free.</li>
          <li><strong>Finish without a charge, or with two:</strong> the job completes, the worker dies before charging, and a retry either never charges or charges again.</li>
          <li><strong>Zombie workers:</strong> a worker that stalls past its lease comes back and writes over the worker that took its chunk.</li>
          <li><strong>Orphaned encoders:</strong> <code>kill -9</code> the worker and FFmpeg keeps running, burning CPU on output nobody will read.</li>
        </ul>
      </>
    ),
    architecture: (
      <>
        <Diagram
          title="Postgres is the single ACID boundary"
          nodes={[
            { label: "Dashboard", sub: "SSE every 400ms" },
            { label: "cmd/api", sub: "net/http" },
            { label: "PostgreSQL", sub: "queue + ledger" },
            { label: "cmd/worker ×N", sub: "lease + heartbeat" },
            { label: "FFmpeg", sub: "own process group" },
          ]}
          edges={["Idempotency-Key", "1 tx: job+hold+chunks", "SKIP LOCKED", "Job Object / pgid"]}
          boundary={{ from: 2, to: 2, label: "one transaction" }}
        />
        <ul>
          <li><strong>One transaction to start:</strong> create the job, place a <code>HELD</code> credit hold, enqueue the chunks. Replaying the same <code>Idempotency-Key</code> returns the original job.</li>
          <li><strong>One transaction to finish:</strong> <code>COMPLETED</code> + capture the hold, or <code>FAILED</code> + void it. Never one without the other.</li>
          <li><strong>Leases, not a reaper:</strong> “claimable” means <code>PENDING</code>, or <code>LEASED</code> with an expired lease, so any idle worker heals the queue. The <code>attempts</code> counter doubles as a fencing token: a worker whose lease was taken gets <code>ErrLeaseLost</code> on every write.</li>
          <li><strong>OS-level containment:</strong> FFmpeg runs in its own process group so cancellation kills the whole group; <code>Pdeathsig</code> on Linux and a Job Object with <code>KILL_ON_JOB_CLOSE</code> on Windows take it down if the worker dies.</li>
        </ul>
        <Code code={muxClaimSql} lang="sql" title="Claiming a chunk" />
        <Code code={muxChecks} lang="sql" title="Balance invariants live in the schema" />
      </>
    ),
    broke: (
      <>
        <ul>
          <li>
            <strong>Adding workers on one machine barely helped.</strong> The benchmark below showed 4 workers finishing in 12.1 s against 13.0 s for one: x264 already uses
            every core, so four encoders fight over the same CPUs and each chunk renders about 3.6× slower. On one host, extra workers buy fault tolerance, not speed.
          </li>
          <li>
            <strong>macOS has no parent-death signal.</strong> If the worker is <code>kill -9</code>’d on macOS, FFmpeg finishes its chunk. The mitigation is
            that it writes to a per-attempt path nobody reads, so the stray output can’t corrupt the reclaimed attempt.
          </li>
          <li>
            <strong>A worker can die on its final attempt</strong>, leaving nothing to reclaim it. The one sweep in the system, <code>ReapExhausted</code>, runs inside every
            worker and fails such jobs, voiding the hold.
          </li>
        </ul>
        {/* TODO: Add the bug that made you add fencing (or the race test that first failed) in your own words */}
      </>
    ),
    verification: (
      <>
        <p>Every case runs against real Postgres, and real FFmpeg where relevant, under <code>go test -v -race ./...</code>, with no mocks.</p>
        <ul>
          <li>50 concurrent retries of one request → one job, one hold, one reservation.</li>
          <li>50 concurrent requests against too few credits never over-reserve.</li>
          <li>50 workers on 300 chunks: no chunk claimed twice, hold captured once.</li>
          <li>A zombie’s <code>Complete</code> races 20 reclaimers, and exactly one side wins.</li>
          <li>A real worker process is <code>SIGKILL</code>ed mid-render: the chunk is reclaimed after the lease expires, the output has every frame, and the hold is charged once.</li>
          <li>Cancelling a render kills FFmpeg’s process group immediately.</li>
        </ul>
        <Terminal
          title="./scripts/demo.sh --bench · 3,600 frames, 8 chunks · one Windows machine, 24 logical CPUs"
          lines={["workers   wall clock   total compute   speedup", "1         13.0s        12.6s           1.00×", "4         12.1s        45.1s           1.08×"]}
        />
        {/* TODO: paste exact `go test -v -race ./...` output from a clean run */}
      </>
    ),
    tradeoffs: (
      <>
        <ul>
          <li><strong>Postgres <code>SKIP LOCKED</code> over Redis.</strong> Lower ceiling on queue throughput, but the queue and the ledger share one transaction, which removes the dual-write window entirely.</li>
          <li><strong>Lease expiry over a recovery service.</strong> No extra component to deploy or fail; recovery latency is bounded by the lease length instead.</li>
          <li><strong>Constraints over code.</strong> <code>CHECK</code> constraints reject an overdraft or a half-settled hold even if a bug gets past <code>SELECT … FOR UPDATE</code>.</li>
        </ul>
        <h3>v2</h3>
        <ul>
          <li>Run workers on separate machines, where the benchmark says throughput actually scales.</li>
          <li>Audio support in the split and mux steps.</li>
        </ul>
      </>
    ),
  },
};
