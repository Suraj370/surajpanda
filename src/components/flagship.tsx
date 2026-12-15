import Link from "next/link";
import type { ReactNode } from "react";
import type { System } from "@/data/systems";

/** One flagship proof block: failure first, then interactive proof, then two explicit links. */
export function Flagship({ system, proof }: { system: System; proof: ReactNode }) {
  return (
    <article aria-labelledby={`fs-${system.id}`} className="border-b border-line bg-bg">
      <header className="grid gap-4 px-4 pb-5 pt-8 sm:px-6 md:grid-cols-[1fr_1.4fr] md:gap-10">
        <div>
          <p className="meta">
            {system.id} · {system.kind}
          </p>
          <h3 id={`fs-${system.id}`} className="mt-2 text-2xl font-semibold tracking-tight">
            {system.name}
          </h3>
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Stack">
            {system.stack.map((t) => (
              <li key={t} className="border border-line px-1.5 py-0.5 font-mono text-[11px] text-faint">
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="meta mb-1.5 uppercase">The failure</p>
          <p className="text-[15px] leading-relaxed text-dim">{system.problem}</p>
        </div>
      </header>
      <div className="mx-4 border border-line sm:mx-6">{proof}</div>
      <footer className="flex flex-wrap gap-x-6 gap-y-2 px-4 py-5 text-sm sm:px-6">
        {system.slug && (
          <Link href={`/systems/${system.slug}`} className="font-medium underline decoration-faint underline-offset-4 hover:decoration-ink">
            Read Post-Mortem →
          </Link>
        )}
        <a href={system.source.href} target="_blank" rel="noreferrer" className="text-dim underline decoration-line underline-offset-4 hover:text-ink hover:decoration-ink">
          {system.source.label} ↗
        </a>
      </footer>
    </article>
  );
}
