import { Code } from "@/components/code";
import { Diagram } from "@/components/diagram";
import { mooncakeAbortDiff } from "@/content/snippets";
import type { PostMortem } from "./types";

const PR = "https://github.com/kvcache-ai/Mooncake/pull/5916";
const ISSUE = "https://github.com/kvcache-ai/Mooncake/issues/5915";

const before = `# weight/_store/writer.py · before the fix
def abort(self) -> None:
    if self._closed:
        return                      # a second abort() stops here
    ...
    self._closed = True             # set before cleanup has succeeded
    if self._receipts:              # empty if the first flush failed
        self._weight_store.abort_upload(self._plan, self._receipts)`;

export const mooncakeAbort: PostMortem = {
  metric: <span>Merged · 2 files · +142 −9 · 4 regression tests · reproduced by a maintainer</span>,
  links: [
    { label: "Merged PR", href: PR },
    { label: "Issue", href: ISSUE },
  ],
  sections: {
    spec: (
      <>
        <p>
          Mooncake is the open-source serving platform behind Kimi, Moonshot AI’s LLM service. Its <code>mooncake-reshard</code> module saves a model’s weights into
          Mooncake Store as a snapshot: each participant uploads its tensor fragments, and a manifest is published once all of them are in.
        </p>
        <ul>
          <li><strong>Scope of the fix:</strong> how the snapshot writer, <code>WeightStoreWriter</code>, cleans up when an upload fails (<code>weight/_store/writer.py</code>), plus tests.</li>
          <li><strong>Issue:</strong> I found the bug while auditing the module and filed it with a reproduction as <a href={ISSUE} target="_blank" rel="noreferrer">#5915 ↗</a>.</li>
          <li><strong>PR:</strong> <a href={PR} target="_blank" rel="noreferrer">Clean up orphaned payloads when a snapshot writer aborts ↗</a>, merged 2026-12-02.</li>
        </ul>
      </>
    ),
    failure: (
      <>
        <p>
          A participant’s upload hands back receipts only after every write <strong>and</strong> the existence check that follows have succeeded. The writer treated
          “no receipts” as “nothing was uploaded”.
        </p>
        <ul>
          <li>The first participant’s weights are written to the Store.</li>
          <li>The existence check then hits an RPC error, so the upload raises and returns no receipts.</li>
          <li><code>abort()</code> runs, sees an empty list, and skips cleanup. The caller is told the snapshot was aborted.</li>
        </ul>
        <p>
          The weights are still there. They are written with a <strong>hard pin</strong>, which Mooncake’s eviction skips and which has no expiry, so memory pressure never
          reclaims them. No manifest points at them, and each new attempt writes under a fresh transaction ID, so a retry doesn’t overwrite them either.
        </p>
        <Code code={before} lang="python" title="Two bugs in one method" />
      </>
    ),
    architecture: (
      <>
        <Diagram
          title="Where the payload was stranded"
          nodes={[
            { label: "WeightStoreWriter", sub: "write_tensor()" },
            { label: "batch_put_from", sub: "payload stored, hard-pinned" },
            { label: "Existence check", sub: "RPC error" },
            { label: "abort()", sub: "receipts = []" },
          ]}
          edges={["first participant’s flush", "then verify", "raises, no receipts returned"]}
          boundary={{ from: 1, to: 2, label: "stored, no receipt" }}
        />
        <p>
          The fix stops using receipts as proof. The writer records that an upload has <strong>started</strong> before it calls the Store, and from then on an abort removes
          every payload key in the plan, whatever came back. Keys carry the upload’s own transaction ID, so cleanup can’t touch another snapshot.
        </p>
        <Code code={mooncakeAbortDiff} lang="diff" title="The core of the change" />
      </>
    ),
    broke: (
      <>
        <ul>
          <li><strong>Absence of a receipt was read as absence of data.</strong> Between the write and the check, a payload exists that nothing has acknowledged.</li>
          <li>
            <strong>A failed cleanup could not be retried.</strong> <code>_closed</code> was set before cleanup ran, so if removal failed, the next <code>abort()</code> returned
            early. A separate <code>_aborted</code> flag now marks finished cleanup, while <code>_closed</code> still blocks writes.
          </li>
          <li>
            <strong>A cleanup error could bury the cause.</strong> If cleanup fails too, the raised error now includes the original message and chains it.
          </li>
        </ul>
      </>
    ),
    verification: (
      <>
        <ul>
          <li><strong>The leak:</strong> the write succeeds and the check fails; no payload keys remain and an abort decision is recorded.</li>
          <li><strong>The retry:</strong> removal fails, the payload stays, writes are still rejected, and a later <code>abort()</code> finishes the job.</li>
          <li><strong>No extra work:</strong> two tests check that aborting before any upload makes zero Store calls.</li>
          <li>
            In review, a maintainer confirmed that the first two tests fail without the fix and pass with it, then ran the module’s suite on the final version: 1,389 passed, 17 skipped.
          </li>
        </ul>
        <p>
          These tests use an in-memory store with injected failures. I haven’t measured how often this happened, or how much memory it held, on a real cluster.
        </p>
      </>
    ),
    tradeoffs: (
      <>
        <ul>
          <li>
            <strong>Remove the whole plan, not just what was confirmed.</strong> Some keys may never have been written; the Store’s “not found” counts as success, so asking again is safe.
          </li>
          <li>
            <strong>Changed in review.</strong> My first version always ran cleanup, which added a small metadata write even when nothing had been uploaded. The <code>_upload_started</code> flag removed it.
          </li>
          <li><strong>What it doesn’t cover:</strong> if the writer’s process dies before <code>abort()</code> runs, nothing in this change cleans up after it.</li>
        </ul>
      </>
    ),
  },
};
