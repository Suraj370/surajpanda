// Excerpts quoted from the project repos, trimmed for display. Each names its source file.

export const muxClaimSql = `-- internal/queue/queue.go · claim one chunk
WITH candidate AS (
  SELECT id
    FROM export_chunks
   WHERE (status = 'PENDING' OR (status = 'LEASED' AND lease_expires_at < now()))
     AND attempts < $3
   ORDER BY created_at, chunk_index
   LIMIT 1
   FOR UPDATE SKIP LOCKED
)
UPDATE export_chunks c
   SET status           = 'LEASED',
       lease_owner      = $1,
       lease_expires_at = now() + $2 * interval '1 millisecond',
       attempts         = c.attempts + 1  -- fencing token
  ...`;

export const muxChecks = `-- migrations/001_init.sql · the schema rejects what the code might miss
CONSTRAINT accounts_balance_nonneg  CHECK (balance_credits >= 0),
CONSTRAINT accounts_reserved_nonneg CHECK (reserved_credits >= 0),
CONSTRAINT accounts_no_overdraft    CHECK (reserved_credits <= balance_credits)

CONSTRAINT credit_holds_status_valid CHECK (status IN ('HELD', 'CAPTURED', 'VOIDED'))`;

export const inspectDiff = `# src/inspect_ai/tool/_tools/_computer/_resources/tool/_x11_client.py
-        if direction == "api_to_native":
-            if x > self.width or y > self.height:
-                raise X11ClientError(f"Coordinates {x}, {y} are out of bounds")
+        api_width, api_height, target_dimension = self._api_dimensions()
+        if direction == "api_to_native":
+            if region_end:
+                out_of_bounds = x < 0 or y < 0 or x > api_width or y > api_height
+            else:
+                out_of_bounds = x < 0 or y < 0 or x >= api_width or y >= api_height
+            if out_of_bounds:
+                raise X11CoordinateError(
+                    f"Coordinates {x}, {y} are out of bounds "
+                    f"for a {api_width}x{api_height} screen"
+                )

# computer_tool.py
+    except X11CoordinateError as e:
+        # exit 0 with an \`error\` so the host raises a ToolError the model can retry
+        print(json.dumps({"output": None, "error": str(e), "base64_image": None}))`;

export const mooncakeAbortDiff = `# mooncake-reshard/python/mooncake/reshard/weight/_store/writer.py
     def abort(self) -> None:
-        if self._closed:
+        if self._committed or self._aborted:
             return
         ...
         self._closed = True
-        if self._receipts:
+        if self._upload_started:
             self._weight_store.abort_upload(self._plan, self._receipts)
+        self._aborted = True

     def _flush_participant(self, participant_id):
         ...
+        # Set before upload() so a flush that fails after storing payloads is
+        # still cleaned up by abort().
+        self._upload_started = True
         receipts = self._weight_store.upload(...)`;

export const astrbotSystemDiff = `# astrbot/core/provider/sources/anthropic_source.py
-        system_prompt = ""
+        system_parts: list[str | list] = []
         for message in messages:
             if message["role"] == "system":
-                system_prompt = message["content"] or "<empty system prompt>"
+                system_parts.append(message["content"] or "<empty system prompt>")
         ...
+        if all(isinstance(part, str) for part in system_parts):
+            system_prompt = "\\n\\n".join(system_parts)
+        else:
+            system_prompt = []
+            for part in system_parts:
+                if isinstance(part, str):
+                    system_prompt.append({"type": "text", "text": part})
+                else:
+                    system_prompt.extend(part)`;

export const podweaveValidate = `// src/backend/dag.ts
function assertAcyclic(steps: WorkflowStep[]): void {
  const byId = new Map(steps.map((step) => [step.id, step]))
  const visited = new Set<string>()
  const onStack = new Set<string>()

  const visit = (stepId: string): void => {
    if (onStack.has(stepId)) {
      throw new Error(\`workflow contains a cycle involving step "\${stepId}"\`)
    }
    if (visited.has(stepId)) return
    onStack.add(stepId)
    for (const dependencyId of byId.get(stepId)?.dependsOn ?? []) visit(dependencyId)
    onStack.delete(stepId)
    visited.add(stepId)
  }
  ...`;
