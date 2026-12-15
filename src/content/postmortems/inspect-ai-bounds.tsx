import { Code } from "@/components/code";
import { Diagram } from "@/components/diagram";
import { inspectDiff } from "@/content/snippets";
import type { PostMortem } from "./types";

const PR = "https://github.com/UKGovernmentBEIS/inspect_ai/pull/5927";

const targets = `# _x11_client.py · the screen sizes a model can be shown
MAX_SCALING_TARGETS: dict[str, Resolution] = {
    "XGA": Resolution(width=1024, height=768),    # 4:3
    "WXGA": Resolution(width=1280, height=800),   # 16:10
    "FWXGA": Resolution(width=1366, height=768),  # ~16:9
}`;

export const inspectAiBounds: PostMortem = {
  metric: <span>Merged · 3 files · +385 −23 · 30+ regression tests across six resolutions</span>,
  links: [
    { label: "Merged PR", href: PR },
    { label: "Inspect AI", href: "https://github.com/UKGovernmentBEIS/inspect_ai" },
  ],
  sections: {
    spec: (
      <>
        <p>
          Inspect AI is the UK AI Security Institute’s framework for evaluating LLMs. Its computer-use tool lets a model drive a desktop in a sandbox: take
          screenshots, move the mouse, click, type, zoom.
        </p>
        <ul>
          <li><strong>Scope of the fix:</strong> coordinate validation in the sandboxed X11 client (<code>_x11_client.py</code>) and how its errors reach the model (<code>computer_tool.py</code>), plus tests.</li>
          <li><strong>PR:</strong> <a href={PR} target="_blank" rel="noreferrer">fix(computer): reject out-of-bounds click coordinates instead of clicking at the screen edge ↗</a>, merged 2026-10-23.</li>
        </ul>
      </>
    ),
    failure: (
      <>
        <p>
          Large displays are scaled down before the model sees them. A 1920×1080 screen is shown to the model as 1366×768, and the model’s coordinates are scaled
          back up before the click. The bounds check ran in the wrong space: it compared the model’s coordinate against the <strong>native</strong> width.
        </p>
        <ul>
          <li>The model, looking at a 1366-wide screen, sends <code>left_click [1800, 100]</code>.</li>
          <li>The check asks “is 1800 &gt; 1920?” No, so it passes.</li>
          <li>Scaled up, 1800 becomes about 2530, off a 1920-pixel display, and the click lands clamped on the right edge.</li>
        </ul>
        <p>
          Nothing errors. The eval records a click the model never aimed at, and whatever is on the screen edge gets clicked. For a framework whose job is measuring
          what a model does, that is the worst kind of failure: silent, and attributed to the model.
        </p>
        <Code code={targets} lang="python" title="Where the second coordinate space comes from" />
      </>
    ),
    architecture: (
      <>
        <Diagram
          title="Two coordinate spaces, one check"
          nodes={[
            { label: "Model", sub: "sees 1366×768" },
            { label: "Inspect host", sub: "computer tool" },
            { label: "computer_tool.py", sub: "in sandbox" },
            { label: "X11Client", sub: "api → native" },
            { label: "X display", sub: "1920×1080" },
          ]}
          edges={["tool call", "exec", "bounds check in API space", "scale ×1.406, then click"]}
          boundary={{ from: 0, to: 0, label: "API space" }}
        />
        <p>
          The fix moves validation to the boundary where the model’s numbers enter: check against the dimensions <strong>advertised to the model</strong>, before scaling.
          A new <code>_api_dimensions()</code> computes that size once, and both the bounds check and the scaling use it, so the two can’t drift apart again.
        </p>
        <Code code={inspectDiff} lang="diff" title="The core of the change" />
      </>
    ),
    broke: (
      <>
        <ul>
          <li><strong>The wrong space:</strong> bounds compared against native dimensions instead of the scaled ones the model sees.</li>
          <li><strong>Only the upper bound was checked.</strong> The fix rejects negative coordinates too, and the tests drive every pointer action through it.</li>
          <li>
            <strong>An off-by-one for regions:</strong> a zoom region’s far corner is exclusive, so <code>x == width</code> is valid there but not for a click. The fix adds a{" "}
            <code>region_end</code> flag instead of loosening the check for everyone.
          </li>
          <li>
            <strong>The error was a dead end:</strong> a generic <code>X11ClientError</code> came back as an opaque failure, not something the model could act on. The new <code>X11CoordinateError</code> exits 0 with an{" "}
            <code>error</code> field, so the host raises a <code>ToolError</code> the model can read and retry.
          </li>
        </ul>
        {/* TODO: Add how you found the bug (eval run, log line, or code reading) and any discussion with maintainers during review */}
      </>
    ),
    verification: (
      <>
        <ul>
          <li>30+ regression tests in <code>tests/tools/test_computer_tool.py</code>, across six screen resolutions, scaled and unscaled.</li>
          <li>Each pointer action is checked at the edges: last valid pixel, first invalid pixel, negatives, and region far corners.</li>
          <li>End to end: an out-of-bounds coordinate comes back to the model as a tool error rather than an exception.</li>
        </ul>
        {/* TODO: paste exact pytest output for the new tests */}
      </>
    ),
    tradeoffs: (
      <>
        <ul>
          <li><strong>Reject, don’t clamp.</strong> Clamping is friendlier to a human with a shaky mouse. For a model under evaluation it fabricates an action, so the fix fails loudly instead.</li>
          <li><strong>Retryable over fatal.</strong> A bad coordinate is the model’s mistake to fix, so it gets a tool error it can act on, not a crashed sample.</li>
          <li><strong>Narrow change.</strong> Three files; the scaling logic is refactored only as far as sharing one source of truth for the advertised size.</li>
        </ul>
        {/* TODO: Add what you’d change next in the computer tool, if anything came up in review */}
      </>
    ),
  },
};
