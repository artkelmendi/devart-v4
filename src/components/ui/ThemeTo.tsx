"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/components/Lang";
import { onTheme, switchTheme, theme, type Theme } from "@/lib/theme";

/**
 * A sun or a moon that puts the site in daylight or back in the dark, opening from where it is
 * pressed (lib/theme.ts). The About section sets them beside "By day" and "By night".
 */
export function ThemeTo({ to }: { to: Theme }) {
  const [current, setCurrent] = useState<Theme>("dark");
  useEffect(() => {
    setCurrent(theme());
    return onTheme(setCurrent);
  }, []);
  const on = current === to;
  const { nav } = useLang().c.ui;

  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={to === "light" ? nav.byDay : nav.byNight}
      onClick={(e) => {
        if (theme() === to) return;
        const b = e.currentTarget.getBoundingClientRect();
        switchTheme(b.left + b.width / 2, b.top + b.height / 2);
      }}
      className={`group/sky -my-2 grid size-10 place-items-center rounded-full transition-colors duration-300 ${on ? "text-accent" : "text-mute hover:text-ivory"}`}
    >
      <svg viewBox="0 0 24 24" className="size-[18px] transition-transform duration-700 ease-[var(--ease-expo)] group-hover/sky:rotate-45" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {to === "light" ? (
          <>
            <circle cx="12" cy="12" r="4.2" fill={on ? "currentColor" : "none"} />
            <path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4" />
          </>
        ) : (
          <path d="M20 14.2A8.3 8.3 0 0 1 9.8 4a8.3 8.3 0 1 0 10.2 10.2z" fill={on ? "currentColor" : "none"} />
        )}
      </svg>
    </button>
  );
}
