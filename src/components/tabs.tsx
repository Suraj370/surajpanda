"use client";
import { useId, useRef, useState, type ReactNode } from "react";

export type Tab = { label: string; content: ReactNode };

/** Accessible tabs: arrow keys move between tabs, Home/End jump, only the active tab is in the tab order. */
export function Tabs({ tabs, label, className = "" }: { tabs: Tab[]; label: string; className?: string }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const focus = (i: number) => {
    const n = (i + tabs.length) % tabs.length;
    setActive(n);
    refs.current[n]?.focus();
  };

  return (
    <div className={className}>
      <div role="tablist" aria-label={label} className="flex overflow-x-auto overflow-y-hidden border-b border-line [scrollbar-width:none]">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={`${id}-tab-${i}`}
            role="tab"
            type="button"
            aria-selected={i === active}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") focus(active + 1);
              else if (e.key === "ArrowLeft") focus(active - 1);
              else if (e.key === "Home") focus(0);
              else if (e.key === "End") focus(tabs.length - 1);
              else return;
              e.preventDefault();
            }}
            className="-mb-px shrink-0 border-b border-transparent px-4 py-2.5 font-mono text-xs text-faint transition-colors hover:text-ink aria-selected:border-ink aria-selected:text-ink"
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div
          key={t.label}
          id={`${id}-panel-${i}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${i}`}
          hidden={i !== active}
          tabIndex={0}
          className="focus-visible:outline-offset-[-2px]"
        >
          {t.content}
        </div>
      ))}
    </div>
  );
}
