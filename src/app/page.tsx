import { Instrument_Serif } from "next/font/google";
import Link from "next/link";
import { Code } from "@/components/code";
import { CopyEmail } from "@/components/copy-email";
import { Experience } from "@/components/experience";
import { Flagship } from "@/components/flagship";
import { OceanHero } from "@/components/ocean/ocean-hero";
import { InspectProof } from "@/components/proofs/inspect-proof";
import { LeakproofProof } from "@/components/proofs/leakproof-proof";
import { MuxledgerProof } from "@/components/proofs/muxledger-proof";
import { PodweaveProof } from "@/components/proofs/podweave-proof";
import { ClosingSea } from "@/components/vgpu/closing-sea";
import { FluidPage } from "@/components/vgpu/fluid-page";
import { SystemsBand } from "@/components/vgpu/systems-band";
import { inspectDiff, muxChecks, muxClaimSql } from "@/content/snippets";
import { flagships } from "@/data/systems";
import { site } from "@/lib/site";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

const flush = "border-0 [&_figcaption]:px-4";

const setup = [
  { k: "Focus", v: "Backend · distributed systems · AI safety" },
  { k: "Stack", v: "Go · TypeScript · Python · Postgres" },
  { k: "Open source", v: "inspect_ai #5927 · merged" },
] as const;

export default function Home() {
  const proofs: Record<string, React.ReactNode> = {
    leakproof: <LeakproofProof />,
    muxledger: (
      <MuxledgerProof
        claimSql={<Code code={muxClaimSql} lang="sql" className={flush} />}
        invariants={<Code code={muxChecks} lang="sql" className={flush} />}
      />
    ),
    "inspect-ai-bounds": <InspectProof diff={<Code code={inspectDiff} lang="diff" className={flush} />} />,
    podweave: <PodweaveProof />,
  };

  return (
    <>
      <FluidPage />
      <section aria-labelledby="hero-h" className="border-b border-line">
        <OceanHero>
          <div className="grid gap-10 px-4 pb-16 pt-[15rem] sm:px-8 sm:pt-[19rem] lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <div>
              <p className={`${serif.className} text-5xl leading-none tracking-tight sm:text-7xl`}>
                Suraj Panda<span className="text-faint">.</span>
              </p>
              <h1 id="hero-h" className="mt-6 max-w-[22ch] text-2xl font-medium leading-tight tracking-tight sm:text-3xl">
                I build systems that fail <em className={`${serif.className} text-[1.15em] font-normal`}>loudly</em>{" "}
                instead of silently.
              </h1>
              <p className="mt-4 max-w-[52ch] text-dim">
                Like the sea above: when the GPU can&apos;t keep up, it drops to a cheaper tier once and tells you
                why. Deterministic state, safe tool execution for LLMs, and low-overhead infrastructure in Go,
                TypeScript and Python.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3 text-sm">
                <Link
                  href="/systems"
                  className="rounded-md border border-ink bg-ink px-4 py-2 font-medium text-bg transition-opacity hover:opacity-85"
                >
                  Read post-mortems →
                </Link>
                <a
                  href={site.resume}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-md border border-line bg-bg/60 px-4 py-2 backdrop-blur transition-colors hover:border-ink"
                >
                  Resume ↗
                </a>
                <CopyEmail
                  label={site.email}
                  className="px-1 py-2 font-mono text-xs text-faint underline decoration-line underline-offset-4 transition-colors hover:text-ink"
                />
              </div>
            </div>

            <dl className="divide-y divide-line overflow-hidden rounded-md border border-line bg-bg/60 font-mono text-xs backdrop-blur">
              {setup.map((row) => (
                <div key={row.k} className="grid grid-cols-[7rem_1fr] gap-3 px-3 py-2.5">
                  <dt className="uppercase tracking-wider text-faint">{row.k}</dt>
                  <dd className="text-ink">{row.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </OceanHero>
      </section>

      <section id="systems" aria-labelledby="sys-h">
        <SystemsBand>
          <header className="px-4 pb-24 pt-32 text-center sm:px-8">
            <h2 id="sys-h" className="text-4xl font-medium tracking-tight sm:text-5xl">
              Four systems. One rule.
            </h2>
            <p className="mx-auto mt-4 max-w-[52ch] text-dim">
              Every one of them names its failure mode up front, then proves it with code you can read and run.
            </p>
            <Link href="/systems" className="meta mt-6 inline-block hover:text-ink">
              All post-mortems →
            </Link>
          </header>
        </SystemsBand>
        {flagships.map((s) => (
          <Flagship key={s.id} system={s} proof={proofs[s.slug ?? ""]} />
        ))}
      </section>

      <Experience />

      <section aria-labelledby="close-h" className="border-t border-line">
        <ClosingSea>
          <div className="pointer-events-none relative px-4 pb-48 pt-28 text-center sm:px-8">
            {/* Soft scrim so the copy stays readable over bright water. */}
            <div
              aria-hidden
              className="absolute inset-x-0 top-10 -z-10 mx-auto h-80 max-w-2xl bg-[radial-gradient(closest-side,var(--bg),transparent)] opacity-90"
            />
            <h2 id="close-h" className="text-4xl font-medium tracking-tight sm:text-5xl">
              Building something that has to hold?
            </h2>
            <p className="mx-auto mt-4 max-w-[46ch] text-dim">
              I&apos;m looking for backend, distributed-systems and AI-safety work. The fastest way to reach me is
              email.
            </p>
            <div className="pointer-events-auto mt-7 flex flex-wrap items-center justify-center gap-3 text-sm">
              <CopyEmail
                label="Copy email"
                className="rounded-md border border-ink bg-ink px-4 py-2 font-medium text-bg transition-opacity hover:opacity-85"
              />
              <a
                href={site.github}
                target="_blank"
                rel="noreferrer"
                className="rounded-md border border-line bg-bg/60 px-4 py-2 backdrop-blur transition-colors hover:border-ink"
              >
                GitHub ↗
              </a>
            </div>
          </div>
        </ClosingSea>
      </section>

      <p className="border-t border-line px-4 py-4 font-mono text-[11px] text-faint sm:px-8">
        Backdrops adapted from vgpu&apos;s{" "}
        <a
          href="https://github.com/vercel-labs/vgpu/tree/main/apps/docs/examples"
          target="_blank"
          rel="noreferrer"
          className="underline decoration-line underline-offset-4 hover:text-ink"
        >
          examples
        </a>{" "}
        (MIT): Particles ocean, Adaptive Quality, Interactive Fluid (in colour, across the whole page) and FFT ocean surface.
      </p>
    </>
  );
}
