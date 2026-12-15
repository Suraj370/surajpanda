import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";

type CraftProject = {
  slug: string;
  title: string;
  kind: string;
  description: string;
  tags: string[];
  demo: string;
  source: string;
};

const projects: CraftProject[] = [
  {
    slug: "seoye-chi",
    title: "Seoye-chi",
    kind: "Art Direction · Custom Brush Physics",
    description:
      "Korean calligraphy and rice-paper brush simulation with pressure-sensitive stroke dynamics.",
    tags: ["art direction", "brush physics", "calligraphy"],
    demo: "https://seoye-chi.vercel.app",
    source: "https://github.com/Suraj370/seoye",
  },
  {
    slug: "anime-cafe",
    title: "Anime Café",
    kind: "Visual Design · Photoshop & Layered SVG",
    description:
      "Pure-reducer browser game with custom-illustrated layered artwork and pointer-event drag-and-drop.",
    tags: ["visual design", "photoshop", "layered svg", "drag & drop"],
    demo: "https://animecafe.vercel.app/",
    source: "https://github.com/Suraj370/animecafe",
  },
];

/** Cover art lives at public/images/cards/<slug>.webp; until it exists, a drawn studio placeholder stands in. */
function hasCover(slug: string) {
  return existsSync(join(process.cwd(), "public/images/cards", `${slug}.webp`));
}

/** Dark studio backdrop: soft key light, floor shadow, and a motif per project. */
function StudioArt({ slug }: { slug: string }) {
  return (
    <svg viewBox="0 0 640 400" className="absolute inset-0 h-full w-full" aria-hidden preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`key-${slug}`} cx="50%" cy="38%" r="70%">
          <stop offset="0" stopColor="#2a2a2e" />
          <stop offset="0.55" stopColor="#141416" />
          <stop offset="1" stopColor="#09090b" />
        </radialGradient>
        <radialGradient id={`floor-${slug}`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="400" fill={`url(#key-${slug})`} />
      <ellipse cx="320" cy="318" rx="200" ry="26" fill={`url(#floor-${slug})`} />
      {slug === "seoye-chi" ? (
        <g>
          {/* Rice-paper sheet with a single brush stroke. */}
          <rect x="196" y="78" width="248" height="236" rx="3" fill="#ece6d8" opacity="0.92" />
          <path
            d="M236 200 C 262 150, 300 132, 336 148 S 398 196, 410 162 C 418 140, 404 132, 396 150 C 380 196, 330 250, 262 262 C 248 264, 240 256, 252 248"
            fill="none"
            stroke="#141414"
            strokeWidth="13"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.88"
          />
          <circle cx="414" cy="282" r="9" fill="#b91c1c" opacity="0.85" />
        </g>
      ) : (
        <g>
          {/* Layered plate, pancakes and a drink: the game's layered-art idea in flat shapes. */}
          <ellipse cx="290" cy="286" rx="116" ry="20" fill="#e5e5e5" opacity="0.9" />
          <ellipse cx="290" cy="270" rx="84" ry="18" fill="#c08a4a" />
          <ellipse cx="290" cy="254" rx="84" ry="18" fill="#d39a55" />
          <ellipse cx="290" cy="238" rx="84" ry="18" fill="#e0ab66" />
          <path d="M250 232 q40 -26 80 0 q-10 22 -40 18 q-30 4 -40 -18z" fill="#f4efe6" />
          <circle cx="306" cy="222" r="9" fill="#e11d48" />
          <rect x="418" y="174" width="56" height="112" rx="8" fill="#a78bfa" opacity="0.85" />
          <rect x="418" y="174" width="56" height="26" rx="8" fill="#f5f3ff" opacity="0.9" />
          <rect x="452" y="140" width="5" height="52" rx="2" fill="#f5f5f5" opacity="0.8" />
        </g>
      )}
      <text x="24" y="380" fill="#71717a" fontFamily="ui-monospace, monospace" fontSize="12">
        cover art · coming soon
      </text>
    </svg>
  );
}

/** vgpu.sh/examples-style cards for the visual and interface work. */
export function Craft() {
  return (
    <section id="craft" aria-labelledby="craft-h" className="bg-bg px-4 pb-14 pt-20 sm:px-8">
      <header className="mb-10 text-center">
        <h2 id="craft-h" className="text-3xl font-medium tracking-tight sm:text-4xl">
          Visual &amp; interface craft
        </h2>
        <p className="mx-auto mt-3 max-w-[52ch] text-dim">Art direction, illustration and interaction work.</p>
      </header>
      <ul className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {projects.map((p) => (
          <li key={p.slug} className="group flex flex-col overflow-hidden rounded-xl border border-line bg-bg">
            <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-[#09090b]">
              {hasCover(p.slug) ? (
                <Image
                  src={`/images/cards/${p.slug}.webp`}
                  alt={`${p.title} cover art`}
                  fill
                  sizes="(min-width: 768px) 30rem, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              ) : (
                <StudioArt slug={p.slug} />
              )}
            </div>
            <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
              <p className="meta">{p.kind}</p>
              <h3 className="mt-1.5 text-lg font-medium transition-colors group-hover:text-blue-500">{p.title}</h3>
              <p className="mt-1.5 line-clamp-2 text-[15px] text-dim">{p.description}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Tags">
                {p.tags.map((t) => (
                  <li key={t} className="rounded-full bg-panel px-2.5 py-0.5 font-mono text-[11px] text-dim">
                    {t}
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex gap-4 text-sm">
                <a href={p.demo} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-4 hover:decoration-ink">
                  Live Demo ↗
                </a>
                <a href={p.source} target="_blank" rel="noreferrer" className="text-dim underline decoration-line underline-offset-4 hover:text-ink hover:decoration-ink">
                  Source ↗
                </a>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
