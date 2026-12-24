import { Code } from "@/components/code";
import { Diagram } from "@/components/diagram";
import { astrbotSystemDiff } from "@/content/snippets";
import type { PostMortem } from "./types";

const PR = "https://github.com/AstrBotDevs/AstrBot/pull/12106";
const ISSUE = "https://github.com/AstrBotDevs/AstrBot/issues/12104";

const before = `# provider/sources/anthropic_source.py · before the fix
system_prompt = ""
for message in messages:
    if message["role"] == "system":
        # assigns, so each system message replaces the one before it
        system_prompt = message["content"] or "<empty system prompt>"`;

export const astrbotPersona: PostMortem = {
  metric: <span>Merged · 2 files · +54 −3 · regression test fails without the fix</span>,
  links: [
    { label: "Merged PR", href: PR },
    { label: "Issue", href: ISSUE },
  ],
  sections: {
    spec: (
      <>
        <p>
          AstrBot is an open-source framework for running AI agents inside chat apps, with adapters for different LLM providers. A bot’s character, instructions and
          restrictions live in a persona, which is sent to the model as a system message.
        </p>
        <ul>
          <li><strong>Scope of the fix:</strong> how the Anthropic adapter builds its request (<code>_prepare_payload</code> in <code>anthropic_source.py</code>), plus a test.</li>
          <li><strong>Issue:</strong> I filed the bug with a reproduction as <a href={ISSUE} target="_blank" rel="noreferrer">#12104 ↗</a>.</li>
          <li><strong>PR:</strong> <a href={PR} target="_blank" rel="noreferrer">merge all system messages for Anthropic instead of keeping the last ↗</a>, merged 2026-12-21.</li>
        </ul>
      </>
    ),
    failure: (
      <>
        <p>
          With file extraction on, AstrBot adds the text of an uploaded file to the conversation as a second system message. The Anthropic adapter kept only the last one.
        </p>
        <ul>
          <li>The persona goes in first: “You are Miko. Always answer in Chinese.”</li>
          <li>The user uploads a PDF, and its text is appended as another system message.</li>
          <li>Claude receives the PDF text as its entire system prompt. The persona and its restrictions are gone for that turn.</li>
        </ul>
        <p>
          Nothing is logged and the request succeeds; the bot just answers out of character. A plugin that adds a system message triggers the same thing.
        </p>
        <Code code={before} lang="python" title="The loop that overwrote the persona" />
      </>
    ),
    architecture: (
      <>
        <Diagram
          title="Where the persona was lost"
          nodes={[
            { label: "File extraction", sub: "adds a system message" },
            { label: "Agent runner", sub: "persona + history + file" },
            { label: "_prepare_payload", sub: "last system message wins" },
            { label: "Anthropic API", sub: "one system field" },
          ]}
          edges={["file text", "two system messages", "file text only"]}
          boundary={{ from: 2, to: 2, label: "persona dropped" }}
        />
        <p>
          OpenAI-compatible providers accept several system messages in the message list, so they were unaffected. Anthropic’s request, as the adapter builds it, has a single <code>system</code>{" "}
          field, so the adapter has to merge them. The fix collects every system message in order, then combines them once.
        </p>
        <Code code={astrbotSystemDiff} lang="diff" title="The core of the change" />
      </>
    ),
    broke: (
      <>
        <ul>
          <li><strong>An assignment where the code needed to accumulate.</strong> It works with one system message, and only fails once a second one appears.</li>
          <li>
            <strong>Both request paths were exposed.</strong> The regular and streaming calls share <code>_prepare_payload</code>, so one change fixes both.
          </li>
          <li>
            <strong>System content comes in two shapes.</strong> It can be a plain string or a list of blocks. Strings are joined with a blank line; if any message is a list, everything becomes
            blocks, so fields such as <code>cache_control</code> survive.
          </li>
        </ul>
      </>
    ),
    verification: (
      <>
        <ul>
          <li><strong>Regression test:</strong> sends a persona plus a file extract and asserts that both reach <code>payloads[&quot;system&quot;]</code>. It fails with the fix stashed and passes with it.</li>
          <li><strong>Affected test files:</strong> 277 passed, 1 skipped.</li>
          <li><strong>One-off checks, not committed:</strong> persona only, both messages arriving through the context, a string mixed with a block list, and no system message at all.</li>
          <li><strong>CI:</strong> unit tests passed on Linux, macOS and Windows.</li>
        </ul>
        <p>
          The tests capture the outgoing payload rather than calling Claude, so they prove what is sent, not how the model replies.
        </p>
      </>
    ),
    tradeoffs: (
      <>
        <ul>
          <li><strong>Merge in the adapter, not upstream.</strong> The single field is a constraint of this provider, so file extraction and plugins can keep adding system messages as they do now.</li>
          <li><strong>Position is lost.</strong> A system message added late in the conversation moves up into the shared field. Order between system messages is kept, with the persona first.</li>
          <li>
            <strong>What it doesn’t cover:</strong> the Gemini adapter has the reverse problem, keeping only the <em>first</em> system message. I noted it in the PR and left it for a separate fix.
          </li>
        </ul>
      </>
    ),
  },
};
