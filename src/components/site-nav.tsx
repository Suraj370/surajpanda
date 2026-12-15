import Link from "next/link";
import { site } from "@/lib/site";
import { PaletteTrigger } from "./palette-trigger";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/#systems", label: "Systems", className: "hidden sm:block" },
  { href: "/systems", label: "Post-Mortems" },
  { href: "/#experience", label: "Experience", className: "hidden sm:block" },
];

export function SiteNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex h-14 max-w-5xl items-center gap-4 border-x border-line px-4 sm:gap-6 sm:px-6">
        <Link href="/" className="font-mono text-sm font-semibold tracking-tight" aria-label="Suraj Panda, home">
          S/P
        </Link>
        <ul className="flex items-center gap-4 whitespace-nowrap text-sm text-dim sm:gap-5">
          {links.map((l) => (
            <li key={l.href} className={l.className}>
              <Link href={l.href} className="transition-colors hover:text-ink">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <PaletteTrigger />
          <a href={site.github} target="_blank" rel="noreferrer" className="hidden text-sm text-dim transition-colors hover:text-ink sm:block">
            GitHub ↗
          </a>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
