import experience from "@/data/experience.json";

export function Experience() {
  return (
    <section id="experience" aria-labelledby="exp-h" className="border-b border-line">
      <div className="flex items-baseline justify-between border-b border-line px-4 py-4 sm:px-6">
        <h2 id="exp-h" className="text-lg font-semibold">Experience & current status</h2>
        <span className="meta">{experience.length} rows</span>
      </div>
      <ol>
        {experience.map((e) => (
          <li key={e.title} className="grid gap-2 border-b border-line px-4 py-5 last:border-b-0 sm:grid-cols-[11rem_1fr] sm:gap-6 sm:px-6">
            <p className="meta pt-1">{e.period}</p>
            <div>
              <h3 className="font-medium">
                {e.org} <span className="text-faint">·</span> {e.title}
                {e.location && <span className="meta ml-2">{e.location}</span>}
              </h3>
              <p className="mt-1.5 text-[15px] text-dim">{e.summary}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
