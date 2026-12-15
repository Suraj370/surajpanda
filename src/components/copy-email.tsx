"use client";
import { useEffect, useState } from "react";
import { site } from "@/lib/site";

/** Copies the email address; shows "Copied ✓" briefly and announces it to screen readers. */
export function CopyEmail({
  className,
  label = "Copy Email",
  icon = false,
}: {
  className?: string;
  label?: string;
  /** Show a copy icon (and an emerald "Copied ✓"): the hero's email pill. */
  icon?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  return (
    <button type="button" onClick={copy} className={className} title={`Copy ${site.email}`}>
      {icon && !copied && (
        <svg aria-hidden viewBox="0 0 16 16" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.4">
          <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
          <path d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H3A1.5 1.5 0 0 0 1.5 3v6A1.5 1.5 0 0 0 3 10.5h.5" />
        </svg>
      )}
      <span aria-live="polite" className={icon && copied ? "text-pass" : undefined}>
        {copied ? "Copied ✓" : label}
      </span>
    </button>
  );
}
