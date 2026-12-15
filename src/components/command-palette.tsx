"use client";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { postMortems } from "@/data/systems";
import { site } from "@/lib/site";
import { setThemePref } from "@/lib/theme";

type Command = {
  id: string;
  group: "Post-mortems" | "Navigate" | "Links" | "Actions";
  label: string;
  hint?: string;
  run: (ctx: { push: (href: string) => void; close: () => void; flash: (msg: string) => void }) => void;
};

const external = (href: string) => () => window.open(href, "_blank", "noopener,noreferrer");

const commands: Command[] = [
  ...postMortems.map<Command>((s) => ({
    id: `pm-${s.slug}`,
    group: "Post-mortems",
    label: s.name,
    hint: `/systems/${s.slug}`,
    run: ({ push }) => push(`/systems/${s.slug}`),
  })),
  { id: "nav-home", group: "Navigate", label: "Home", hint: "/", run: ({ push }) => push("/") },
  { id: "nav-systems", group: "Navigate", label: "Systems index", hint: "/systems", run: ({ push }) => push("/systems") },
  { id: "nav-craft", group: "Navigate", label: "Visual craft", hint: "/#craft", run: ({ push }) => push("/#craft") },
  { id: "nav-exp", group: "Navigate", label: "Experience", hint: "/#experience", run: ({ push }) => push("/#experience") },
  { id: "ln-gh", group: "Links", label: "Open GitHub", hint: "github.com/Suraj370 ↗", run: external(site.github) },
  { id: "ln-cv", group: "Links", label: "Open Resume", hint: "resume.pdf ↗", run: external(site.resume) },
  { id: "ln-li", group: "Links", label: "Open LinkedIn", hint: "↗", run: external(site.linkedin) },
  { id: "ln-x", group: "Links", label: "Open X", hint: "↗", run: external(site.x) },
  {
    id: "act-email",
    group: "Actions",
    label: "Copy email",
    hint: site.email,
    run: ({ flash }) => {
      navigator.clipboard.writeText(site.email).then(
        () => flash("Email copied ✓"),
        () => flash(site.email),
      );
    },
  },
  { id: "th-sys", group: "Actions", label: "Theme: system", run: ({ close }) => (setThemePref("system"), close()) },
  { id: "th-light", group: "Actions", label: "Theme: light", run: ({ close }) => (setThemePref("light"), close()) },
  { id: "th-dark", group: "Actions", label: "Theme: dark", run: ({ close }) => (setThemePref("dark"), close()) },
];

export const OPEN_PALETTE_EVENT = "open-command-palette";

/** Global ⌘K / Ctrl+K palette. Native <dialog> gives focus containment and Esc to close. */
export function CommandPalette() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState("");
  const listId = useId();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => `${c.label} ${c.hint ?? ""} ${c.group}`.toLowerCase().includes(q));
  }, [query]);

  const open = useCallback(() => {
    const d = dialogRef.current;
    if (!d || d.open) return;
    setQuery("");
    setActive(0);
    setStatus("");
    d.showModal();
    inputRef.current?.focus();
  }, []);
  const close = useCallback(() => dialogRef.current?.close(), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialogRef.current?.open) close();
        else open();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, open);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, open);
    };
  }, [open, close]);

  const run = (cmd: Command | undefined) => {
    if (!cmd) return;
    cmd.run({
      push: (href) => {
        close();
        router.push(href);
      },
      close,
      flash: setStatus,
    });
    if (cmd.group === "Links") close();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(results[active]);
    }
  };

  const activeId = results[active] ? `${listId}-${results[active].id}` : undefined;

  return (
    <dialog
      ref={dialogRef}
      aria-label="Command palette"
      onClick={(e) => e.target === dialogRef.current && close()}
      className="m-0 mx-auto mt-[12vh] w-[min(36rem,calc(100vw-2rem))] max-w-none border border-line bg-bg p-0 text-ink backdrop:bg-black/40"
    >
      <div className="flex items-center gap-3 border-b border-line px-4">
        <span className="meta" aria-hidden>
          ⌘K
        </span>
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={activeId}
          aria-autocomplete="list"
          placeholder="Jump to a post-mortem, open GitHub, copy email…"
          className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-faint"
        />
        <kbd className="meta border border-line px-1.5">Esc</kbd>
      </div>
      <ul id={listId} role="listbox" aria-label="Commands" className="max-h-[50vh] overflow-y-auto py-2">
        {results.length === 0 && <li className="px-4 py-6 text-sm text-faint">No matches.</li>}
        {results.map((c, i) => {
          const header = i === 0 || results[i - 1].group !== c.group ? c.group : null;
          return (
            <li key={c.id} role="presentation">
              {header && <div className="meta px-4 pb-1 pt-3 uppercase">{header}</div>}
              <div
                id={`${listId}-${c.id}`}
                role="option"
                aria-selected={i === active}
                onMouseMove={() => setActive(i)}
                onClick={() => run(c)}
                className="flex cursor-pointer items-center justify-between gap-4 px-4 py-2 text-sm aria-selected:bg-panel"
              >
                <span>{c.label}</span>
                {c.hint && <span className="meta truncate">{c.hint}</span>}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="meta flex justify-between border-t border-line px-4 py-2">
        <span>↑↓ navigate · ↵ select</span>
        <span role="status" className="text-pass">
          {status}
        </span>
      </div>
    </dialog>
  );
}
