import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { postMortemContent, sectionTitles, type SectionId } from "@/content/postmortems";
import { getSystem, postMortems } from "@/data/systems";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return postMortems.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const system = getSystem(slug);
  if (!system) return {};
  const title = `${system.name} — post-mortem`;
  const description = system.thesis ?? system.failure;
  // Page-level openGraph replaces the layout's, so share previews name this system, not the home page.
  // The image itself comes from ./opengraph-image.tsx.
  return {
    title,
    description,
    alternates: { canonical: `/systems/${slug}` },
    openGraph: { title, description, url: `/systems/${slug}`, siteName: "Suraj Panda", type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

const order = Object.keys(sectionTitles) as SectionId[];

export default async function PostMortemPage({ params }: Props) {
  const { slug } = await params;
  const system = getSystem(slug);
  const pm = postMortemContent[slug];
  if (!system || !pm) notFound();

  const i = postMortems.findIndex((s) => s.slug === slug);
  const next = postMortems[(i + 1) % postMortems.length];

  return (
    <article>
      <header className="border-b border-line">
        <nav aria-label="Breadcrumb" className="meta border-b border-line px-4 py-2.5 sm:px-6">
          <Link href="/systems" className="hover:text-ink">
            ← /systems
          </Link>
          <span className="mx-2">/</span>
          <span aria-current="page">{slug}</span>
        </nav>
        <div className="px-4 py-8 sm:px-6">
          <p className="meta">
            {system.id} · {system.kind} · {system.readTime} read
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{system.name}</h1>
          <p className="mt-3 max-w-[65ch] text-dim">{system.thesis}</p>
        </div>
        <dl className={`grid border-t border-line text-sm ${pm.metric ? "md:grid-cols-[1fr_1.3fr_auto]" : "md:grid-cols-[1fr_auto]"}`}>
          <div className="border-b border-line px-4 py-3 sm:px-6 md:border-b-0 md:border-r">
            <dt className="meta mb-1.5">Stack</dt>
            <dd className="flex flex-wrap gap-1.5">
              {system.stack.map((t) => (
                <span key={t} className="border border-line px-1.5 py-0.5 font-mono text-[11px] text-faint">
                  {t}
                </span>
              ))}
            </dd>
          </div>
          {pm.metric && (
            <div className="border-b border-line px-4 py-3 sm:px-6 md:border-b-0 md:border-r">
              <dt className="meta mb-1.5">Result</dt>
              <dd className="font-mono text-xs">{pm.metric}</dd>
            </div>
          )}
          <div className="flex items-center gap-2 px-4 py-3 sm:px-6">
            {pm.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="whitespace-nowrap border border-line px-3 py-1.5 text-xs transition-colors hover:border-ink">
                {l.label} ↗
              </a>
            ))}
          </div>
        </dl>
      </header>

      <div className="grid md:grid-cols-[13rem_1fr]">
        <nav aria-label="On this page" className="border-b border-line md:border-b-0 md:border-r">
          <ol className="px-4 py-4 sm:px-6 md:sticky md:top-14 md:px-4 md:py-6">
            {order.map((id, n) => (
              <li key={id}>
                <a href={`#${id}`} className="flex gap-2 py-1 text-sm text-dim transition-colors hover:text-ink">
                  <span className="meta pt-px">{String(n + 1).padStart(2, "0")}</span>
                  {sectionTitles[id]}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="min-w-0">
          {order.map((id, n) => (
            <section key={id} id={id} aria-labelledby={`${id}-h`} className="border-b border-line px-4 py-8 last:border-b-0 sm:px-8">
              <h2 id={`${id}-h`} className="mb-4 flex items-baseline gap-3 text-xl font-semibold">
                <span className="meta">{String(n + 1).padStart(2, "0")}</span>
                {sectionTitles[id]}
              </h2>
              <div className="prose-pm max-w-[68ch] text-[15px] leading-relaxed">{pm.sections[id]}</div>
            </section>
          ))}
        </div>
      </div>

      <footer className="flex justify-between gap-4 border-t border-line px-4 py-5 text-sm sm:px-6">
        <Link href="/systems" className="text-dim hover:text-ink">
          ← All post-mortems
        </Link>
        <Link href={`/systems/${next.slug}`} className="font-medium underline decoration-faint underline-offset-4 hover:decoration-ink">
          Next: {next.name} →
        </Link>
      </footer>
    </article>
  );
}
