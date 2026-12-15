import { codeToHtml, type BundledLanguage } from "shiki";

type Props = {
  code: string;
  lang: BundledLanguage | "text";
  /** Optional caption: file path, command, or source. */
  title?: string;
  className?: string;
};

/** Server-rendered, dual-theme syntax highlighting. No JS ships to the client. */
export async function Code({ code, lang, title, className = "" }: Props) {
  const html = await codeToHtml(code.trim(), {
    lang,
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: "light",
  });
  return (
    <figure className={`border border-line bg-panel ${className}`}>
      {title && <figcaption className="meta border-b border-line px-4 py-2">{title}</figcaption>}
      <div className="overflow-x-auto px-4 py-3 [&_pre]:font-mono" dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  );
}

/** Terminal output: plain mono, with ✓ / ✗ lines coloured by meaning. */
export function Terminal({ lines, title }: { lines: string[]; title?: string }) {
  return (
    <figure className="border border-line bg-panel">
      {title && <figcaption className="meta border-b border-line px-4 py-2">{title}</figcaption>}
      <pre className="overflow-x-auto px-4 py-3 font-mono text-[13px] leading-relaxed">
        {lines.map((l, i) => (
          <div key={i} className={lineTone(l)}>
            {l || " "}
          </div>
        ))}
      </pre>
    </figure>
  );
}

export function lineTone(l: string) {
  if (/^\s*(✓|PASS|ok\b)/.test(l) || l.includes("✓")) return "text-pass";
  if (/^\s*(✗|FAIL|error)/i.test(l) || l.includes("✗")) return "text-block";
  if (/^\s*(\$|#|>)/.test(l)) return "text-ink";
  return "text-dim";
}
