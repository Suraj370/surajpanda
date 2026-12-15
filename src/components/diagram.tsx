type Node = { label: string; sub?: string };

/**
 * A top-to-bottom architecture strip: boxes joined by labelled arrows, with an optional
 * dashed boundary around a span of nodes. Sized for the post-mortem prose column.
 */
export function Diagram({
  nodes,
  edges = [],
  boundary,
  title,
}: {
  nodes: Node[];
  edges?: string[];
  boundary?: { from: number; to: number; label: string };
  title: string;
}) {
  const bw = 230;
  const bh = 50;
  const gap = 40;
  const left = 24;
  const top = 18;
  const width = 480;
  const height = top * 2 + nodes.length * bh + (nodes.length - 1) * gap;
  const y = (i: number) => top + i * (bh + gap);
  const cx = left + bw / 2;
  const mono = "var(--font-geist-mono), monospace";

  return (
    <figure className="border border-line bg-panel">
      <figcaption className="meta border-b border-line px-4 py-2">{title}</figcaption>
      <div className="p-4">
        <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto h-auto w-full max-w-[30rem]" role="img" aria-label={`${title}: ${nodes.map((n) => n.label).join(" → ")}`}>
          {boundary && (
            <g>
              <rect x={left - 10} y={y(boundary.from) - 10} width={bw + 20} height={y(boundary.to) + bh + 10 - (y(boundary.from) - 10)} fill="none" stroke="var(--faint)" strokeDasharray="4 4" />
              <text x={left + bw + 20} y={y(boundary.from) + 4} fontSize="12" fill="var(--faint)" fontFamily={mono}>
                ┐ {boundary.label}
              </text>
            </g>
          )}
          {nodes.map((n, i) => (
            <g key={n.label}>
              <rect x={left} y={y(i)} width={bw} height={bh} fill="var(--bg)" stroke="var(--line)" strokeWidth="1.5" />
              <text x={cx} y={y(i) + (n.sub ? 21 : 30)} textAnchor="middle" fontSize="14" fontWeight="600" fill="var(--ink)" fontFamily="var(--font-sans), sans-serif">
                {n.label}
              </text>
              {n.sub && (
                <text x={cx} y={y(i) + 38} textAnchor="middle" fontSize="11.5" fill="var(--faint)" fontFamily={mono}>
                  {n.sub}
                </text>
              )}
              {i < nodes.length - 1 && (
                <g>
                  <line x1={cx} y1={y(i) + bh + 3} x2={cx} y2={y(i + 1) - 4} stroke="var(--faint)" />
                  <path d={`M ${cx - 4} ${y(i + 1) - 9} L ${cx} ${y(i + 1) - 3} L ${cx + 4} ${y(i + 1) - 9}`} fill="none" stroke="var(--faint)" />
                  {edges[i] && (
                    <text x={cx + 12} y={y(i) + bh + gap / 2 + 4} fontSize="12" fill="var(--dim)" fontFamily={mono}>
                      {edges[i]}
                    </text>
                  )}
                </g>
              )}
            </g>
          ))}
        </svg>
      </div>
    </figure>
  );
}
