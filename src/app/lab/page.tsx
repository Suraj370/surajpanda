import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lab",
  description: "Unlisted side projects: browser games and interaction experiments.",
  robots: { index: false, follow: false },
};

const lab = [
  {
    title: "Anime Café",
    kind: "Browser cooking game",
    description:
      "A drag-and-drop café game: customers order pancakes and smoothies before their patience runs out. Game rules live in a pure reducer, drag and drop uses custom pointer events for mouse and touch, and the food is layered SVG.",
    stack: ["Next.js", "React", "TypeScript", "SVG"],
    href: "https://animecafe.vercel.app/",
  },
  {
    title: "Seoye-chi",
    kind: "Calligraphy brush",
    description: "A calm, pressure-sensitive brush that brings Korean calligraphy and rice paper to the browser.",
    stack: [] as string[],
    href: "https://seoye-chi.vercel.app",
  },
];

export default function Lab() {
  return (
    <>
      <header className="border-b border-line px-4 py-10 sm:px-6">
        <p className="meta">/lab · unlisted</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Lab</h1>
        <p className="mt-3 max-w-[60ch] text-dim">Side projects that are about feel, not failure modes.</p>
      </header>
      <ul className="grid sm:grid-cols-2">
        {lab.map((p) => (
          <li key={p.title} className="flex flex-col border-b border-line px-4 py-6 sm:px-6 sm:odd:border-r">
            <p className="meta">{p.kind}</p>
            <h2 className="mt-1 text-lg font-semibold">{p.title}</h2>
            <p className="mt-2 flex-1 text-[15px] text-dim">{p.description}</p>
            {p.stack.length > 0 && <p className="meta mt-3">{p.stack.join(" · ")}</p>}
            <a href={p.href} target="_blank" rel="noreferrer" className="mt-4 text-sm underline decoration-faint underline-offset-4 hover:decoration-ink">
              Live Demo ↗
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
