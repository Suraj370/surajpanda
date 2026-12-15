"use client";
import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { readThemePref, resolveTheme, setThemePref, type ThemePref } from "@/lib/theme";

const options: { value: ThemePref; label: string; Icon: typeof Sun }[] = [
  { value: "system", label: "System theme", Icon: Monitor },
  { value: "light", label: "Light theme", Icon: Sun },
  { value: "dark", label: "Dark theme", Icon: Moon },
];

/** system / light / dark segmented switch. */
export function ThemeToggle() {
  const [pref, setPref] = useState<ThemePref | null>(null);

  useEffect(() => {
    const sync = () => setPref(readThemePref());
    sync();
    // Follow OS changes while on "system".
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onOs = () => {
      if (readThemePref() === "system") document.documentElement.dataset.theme = resolveTheme("system");
    };
    mq.addEventListener("change", onOs);
    window.addEventListener("themepref", sync);
    return () => {
      mq.removeEventListener("change", onOs);
      window.removeEventListener("themepref", sync);
    };
  }, []);

  return (
    <div role="radiogroup" aria-label="Theme" className="flex border border-line">
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={pref === value}
          aria-label={label}
          title={label}
          onClick={() => setThemePref(value)}
          className="grid size-7 place-items-center text-faint transition-colors hover:text-ink aria-checked:bg-panel aria-checked:text-ink"
        >
          <Icon size={14} aria-hidden />
        </button>
      ))}
    </div>
  );
}
