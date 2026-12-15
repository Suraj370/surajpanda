"use client";
import { useEffect, useState } from "react";
import { site } from "@/lib/site";

/** Copies the email address; shows "Copied ✓" briefly and announces it to screen readers. */
export function CopyEmail({ className, label = "Copy Email" }: { className?: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1800);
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
    <button type="button" onClick={copy} className={className} title={site.email}>
      <span aria-live="polite">{copied ? "Copied ✓" : label}</span>
    </button>
  );
}
