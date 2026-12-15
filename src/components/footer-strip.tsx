import Link from "next/link";
import { site } from "@/lib/site";
import { CopyEmail } from "./copy-email";

const cell = "flex h-20 items-center justify-between px-5 text-sm transition-colors hover:bg-panel";

/** Four equal bordered cells, spec-sheet style. */
export function FooterStrip() {
  return (
    <footer className="mx-auto max-w-5xl border-x border-b border-line">
      <div className="grid grid-cols-2 sm:grid-cols-4 [&>*]:border-line [&>*:nth-child(odd)]:border-r sm:[&>*]:border-r sm:[&>*:last-child]:border-r-0 [&>*:nth-child(-n+2)]:border-b sm:[&>*:nth-child(-n+2)]:border-b-0">
        <Link href="/systems" className={cell}>
          Post-Mortems <span aria-hidden>→</span>
        </Link>
        <a href={site.github} target="_blank" rel="noreferrer" className={cell}>
          GitHub <span aria-hidden>↗</span>
        </a>
        <a href={site.linkedin} target="_blank" rel="noreferrer" className={cell}>
          LinkedIn <span aria-hidden>↗</span>
        </a>
        <CopyEmail className={`${cell} w-full text-left`} />
      </div>
      <div className="meta flex flex-wrap justify-between gap-2 border-t border-line px-5 py-3">
        <span>© {new Date().getFullYear()} Suraj Panda</span>
        <a href={site.x} target="_blank" rel="noreferrer" className="hover:text-ink">
          X ↗
        </a>
      </div>
    </footer>
  );
}
