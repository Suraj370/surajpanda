"use client";
import { Search } from "lucide-react";
import { OPEN_PALETTE_EVENT } from "./command-palette";

export function PaletteTrigger() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}
      aria-label="Open command palette (Ctrl+K or ⌘K)"
      aria-keyshortcuts="Control+K Meta+K"
      className="flex h-7 items-center gap-2 border border-line px-2 text-faint transition-colors hover:text-ink"
    >
      <Search size={13} aria-hidden />
      <kbd className="font-mono text-[11px]">⌘K</kbd>
    </button>
  );
}
