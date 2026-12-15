"use client";
import Link from "next/link";
import { useState } from "react";
import { categories, type Category, type System } from "@/data/systems";

const filters: ("All" | Category)[] = ["All", ...categories];

export function SystemsTable({ systems }: { systems: System[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const rows = filter === "All" ? systems : systems.filter((s) => s.categories.includes(filter));

  return (
    <div>
      <div role="group" aria-label="Filter by category" className="flex overflow-x-auto overflow-y-hidden border-b border-line [scrollbar-width:none]">
        {filters.map((f) => {
          const count = f === "All" ? systems.length : systems.filter((s) => s.categories.includes(f)).length;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className="shrink-0 border-r border-line px-4 py-2.5 font-mono text-xs text-faint hover:text-ink aria-pressed:bg-panel aria-pressed:text-ink"
            >
              {f} <span className="text-faint">{count}</span>
            </button>
          );
        })}
      </div>
      <ul className="md:hidden">
        {rows.map((s) => (
          <li key={s.id} className="border-b border-line px-4 py-5 last:border-b-0">
            <p className="meta">
              {s.id} · {s.categories.join(" · ")}
              {s.readTime && ` · ${s.readTime}`}
            </p>
            <h2 className="mt-1 font-medium">{s.name}</h2>
            <p className="mt-1.5 text-sm text-dim">{s.failure}</p>
            <p className="meta mt-2">{s.stack.slice(0, 3).join(" · ")}</p>
            <div className="mt-3 flex gap-5 text-sm">
              {s.slug && (
                <Link href={`/systems/${s.slug}`} className="underline decoration-faint underline-offset-4">
                  Post-Mortem →
                </Link>
              )}
              <a href={s.source.href} target="_blank" rel="noreferrer" className="text-dim">
                {s.source.label === "Merged PR" ? "Merged PR ↗" : "Code ↗"}
              </a>
            </div>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[52rem] text-left text-sm">
          <caption className="sr-only">Systems and post-mortems, filtered by {filter}</caption>
          <thead className="meta">
            <tr className="border-b border-line">
              {["ID", "System", "Core failure solved", "Stack", "Read", "Links"].map((h) => (
                <th key={h} scope="col" className="px-4 py-2 font-normal first:pl-6">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id} className="border-b border-line align-top last:border-b-0 hover:bg-panel">
                <td className="px-4 py-4 pl-6 font-mono text-xs text-faint">{s.id}</td>
                <th scope="row" className="px-4 py-4 font-medium">
                  {s.name}
                  <div className="meta mt-1 font-normal">{s.categories.join(" · ")}</div>
                </th>
                <td className="max-w-[22rem] px-4 py-4 text-dim">{s.failure}</td>
                <td className="px-4 py-4 font-mono text-xs text-faint">{s.stack.slice(0, 3).join(" · ")}</td>
                <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-faint">{s.readTime ?? "—"}</td>
                <td className="whitespace-nowrap px-4 py-4">
                  <div className="flex flex-col gap-1">
                    {s.slug ? (
                      <Link href={`/systems/${s.slug}`} className="underline decoration-faint underline-offset-4 hover:decoration-ink">
                        Post-Mortem →
                      </Link>
                    ) : (
                      <span className="meta">no post-mortem yet</span>
                    )}
                    <a href={s.source.href} target="_blank" rel="noreferrer" className="text-dim hover:text-ink">
                      {s.source.label === "Merged PR" ? "Merged PR ↗" : "Code ↗"}
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
