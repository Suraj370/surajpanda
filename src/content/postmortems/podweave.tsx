import { Code } from "@/components/code";
import { Diagram } from "@/components/diagram";
import { podweaveValidate } from "@/content/snippets";
import type { PostMortem } from "./types";

const submit = `curl -X POST http://localhost:3000/workflow \\
  -H "Content-Type: application/json" \\
  -d '{
    "workflowId": "wf-123",
    "steps": [
      { "id": "A", "command": "echo hello" },
      { "id": "B", "command": "ls /",   "dependsOn": ["A"] },
      { "id": "C", "command": "pwd",    "dependsOn": ["A"] },
      { "id": "D", "command": "date",   "dependsOn": ["B", "C"] }
    ]
  }'`;

export const podweave: PostMortem = {
  // TODO: real metric: cold-start vs warm-lease dispatch latency
  metric: undefined,
  links: [{ label: "GitHub Repo", href: "https://github.com/Suraj370/Podweave" }],
  sections: {
    spec: (
      <>
        <p>
          Podweave runs a DAG of shell commands across a pool of Kubernetes pods. A workflow arrives over HTTP, the engine resolves dependencies, dispatches each
          ready step to a free runner pod, streams lifecycle events back through Redis, and tracks every step to a terminal state.
        </p>
        <ul>
          <li><strong>Guarantee:</strong> every workflow ends <code>completed</code> or <code>failed</code>. It never hangs.</li>
          <li><strong>Stack:</strong> Bun, strict TypeScript, Express 5, Redis via ioredis (blocking <code>BRPOP</code>, no polling), Kubernetes via kind locally, runners as a 7-pod StatefulSet.</li>
          <li><strong>Out of scope:</strong> durable workflow state (the store is in memory) and resetting a pod’s filesystem between steps.</li>
        </ul>
        <Code code={submit} lang="bash" title="A → {B, C} → D" />
      </>
    ),
    failure: (
      <>
        <p>
          Scheduling a fresh pod per step puts Kubernetes scheduling and container start on the critical path of every step. Pre-warming a pool and leasing pods
          per step removes that, and introduces the real failure:
        </p>
        <ul>
          <li>
            <strong>Silence is ambiguous.</strong> <code>sleep 30</code>, a slow build, and a pod that crashed the moment it started all look identical from the
            outside: no output. Without a liveness signal, the orchestrator waits forever on a pod that no longer exists.
          </li>
          <li><strong>Failures strand the graph.</strong> If a step fails and its dependents are never resolved, the workflow sits in <code>running</code> indefinitely.</li>
          <li><strong>Bad graphs fail late.</strong> A cycle or a dangling dependency discovered mid-run leaves half a workflow executed.</li>
        </ul>
      </>
    ),
    architecture: (
      <>
        <Diagram
          title="Control plane decides, data plane reports"
          nodes={[
            { label: "Express API", sub: "validate DAG" },
            { label: "Orchestrator", sub: "only writer of state" },
            { label: "Redis queues", sub: "step · result" },
            { label: "Pod manager", sub: "lease + exec" },
            { label: "Runner pods", sub: "runner-0..6" },
          ]}
          edges={["202 / 400", "enqueue ready", "drain", "kubectl exec"]}
          boundary={{ from: 0, to: 1, label: "control plane" }}
        />
        <p>
          The key invariant: <strong>the pod manager only observes and reports; the orchestrator decides.</strong> State transitions happen in exactly one place,
          and the two halves talk only through Redis queues.
        </p>
        <ul>
          <li><strong>Validation first:</strong> duplicate ids, unknown dependencies and cycles are rejected with <code>400</code> before anything is scheduled.</li>
          <li><strong>Heartbeats:</strong> while a command runs, the pod manager probes the pod every 10 s and emits <code>HEARTBEAT</code>. A watchdog scans every 5 s and fails any step silent for longer than interval × grace (30 s by default).</li>
          <li><strong>Terminal is final:</strong> a late heartbeat that races a watchdog timeout is ignored, so a step can never flip back out of a terminal state.</li>
          <li><strong>Failure propagation:</strong> a failed step skips everything downstream via a breadth-first walk over dependency edges.</li>
        </ul>
        <Code code={podweaveValidate} lang="ts" title="Cycle detection before scheduling" />
      </>
    ),
    broke: (
      <>
        <ul>
          <li><strong>Pool saturation:</strong> with all 7 pods leased, dispatch raises <code>NO_POD_AVAILABLE</code>; the step is requeued and picked up when a pod frees.</li>
          <li><strong>Heartbeat vs watchdog race:</strong> a heartbeat can arrive just after the watchdog declared a step dead. Treating terminal status as final settles it.</li>
          <li>
            <strong>Dirty state on reused pods is not handled.</strong> A step that leaves files or background processes behind can affect the next step leased to
            that pod. This is the cost of warm pods, and the first thing v2 should fix.
          </li>
          <li><strong>The workflow store is in memory,</strong> so restarting the orchestrator loses in-flight workflows.</li>
        </ul>
        {/* TODO: Add a failure you actually debugged (e.g. a hang before the watchdog existed) with the log that showed it */}
      </>
    ),
    verification: (
      <>
        <ul>
          <li>Graph validation: duplicate ids, unknown dependencies and cycles all rejected before dispatch.</li>
          <li>Liveness: give a step <code>sleep 25</code> and <code>lastHeartbeatAt</code> advances every 10 s until it completes.</li>
          <li>Failure: a non-zero exit fails the step and marks every transitive dependent <code>SKIPPED</code>.</li>
        </ul>
        {/* TODO: paste exact benchmark: step dispatch latency, cold pod vs warm lease, and time-to-detect a dead pod */}
        {/* TODO: add automated tests for dag.ts and the watchdog (the repo has none yet) */}
      </>
    ),
    tradeoffs: (
      <>
        <ul>
          <li><strong>Warm pool over per-step pods:</strong> removes scheduling latency, at the price of shared state between steps.</li>
          <li><strong>Heartbeat grace over instant failure:</strong> 30 s of tolerance avoids killing slow steps on one missed probe, but delays detection of a truly dead pod by up to that long.</li>
          <li><strong>Redis queues between planes:</strong> keeps orchestrator bookkeeping isolated from cluster behaviour, but adds a dependency that must be up.</li>
        </ul>
        <h3>v2</h3>
        <ul>
          <li>Recycle or reset a pod after a failed step, so a dirty pod never serves the next lease.</li>
          <li>Persist workflow state so the orchestrator can restart mid-run.</li>
          <li>Per-step retries with backoff, distinct from failing dependents.</li>
        </ul>
      </>
    ),
  },
};
