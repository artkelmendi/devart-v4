"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/components/Lang";
import { onTheme, switchTheme, syncThemeColor, theme, type Theme } from "@/lib/theme";

/**
 * Dark / light. A round button in the nav; the half-filled disc turns over with the theme (CSS,
 * from <html data-theme>, so it's right from the first paint) and the new theme opens from it
 * (lib/theme.ts). The state is read after mount because the server only renders dark.
 */
export function ThemeSwitch({ className = "" }: { className?: string }) {
  const [current, setCurrent] = useState<Theme>("dark");
  useEffect(() => {
    setCurrent(theme());
    syncThemeColor();
    return onTheme(setCurrent);
  }, []);
  const light = current === "light";
  const { nav } = useLang().c.ui;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={light}
      aria-label={nav.lightTheme}
      title={light ? nav.toDark : nav.toLight}
      onClick={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        switchTheme(b.left + b.width / 2, b.top + b.height / 2);
      }}
      className={`grid size-10 shrink-0 place-items-center rounded-full border border-ivory/20 text-ivory transition-colors duration-300 hover:border-ivory/60 ${className}`}
    >
      <svg viewBox="0 0 20 20" className="theme-disc size-[18px]" aria-hidden="true">
        <circle cx="10" cy="10" r="8.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 1.75a8.25 8.25 0 0 1 0 16.5z" fill="currentColor" />
      </svg>
    </button>
  );
}
