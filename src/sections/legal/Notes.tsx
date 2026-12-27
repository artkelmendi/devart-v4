"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { onLang } from "@/lib/lang";
import type { Legal } from "@/content/legal";
import { Check } from "@/components/ui/icons";

const OURS = /^devart:/;
const stores = () => [localStorage, sessionStorage];

/** what this browser really holds for the site, read from it */
function read() {
  const found: Record<string, string> = {};
  try {
    stores().forEach((s) => Object.keys(s).filter((k) => OURS.test(k)).forEach((k) => (found[k] = s.getItem(k) ?? "")));
  } catch {}
  return found;
}

/**
 * The site's three notes in the visitor's browser: what each is for, how long it stays, and what it
 * says right now. The button deletes them for real; the values scramble away as they go.
 */
export function Notes({ words }: { words: Legal["notes"] }) {
  const root = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState<Record<string, string> | null>(null); // null: not read yet
  const [cleared, setCleared] = useState(false);
  // read again whenever it can have changed: the language switch writes one, and so do other tabs
  useEffect(() => {
    const look = () => setNow(read());
    look();
    const off = onLang(look);
    window.addEventListener("focus", look);
    window.addEventListener("storage", look);
    return () => {
      off();
      window.removeEventListener("focus", look);
      window.removeEventListener("storage", look);
    };
  }, []);

  const clear = () => {
    try {
      stores().forEach((s) => Object.keys(s).filter((k) => OURS.test(k)).forEach((k) => s.removeItem(k)));
    } catch {}
    const done = () => {
      setNow(read());
      setCleared(true);
    };
    const values = Array.from(root.current!.querySelectorAll<HTMLElement>("[data-value][data-has=true]"));
    if (prefersReducedMotion() || !values.length) return done();
    gsap
      .timeline({ onComplete: done })
      .to(values, { duration: 0.7, stagger: 0.12, ease: "none", scrambleText: { text: words.nothing, chars: "01", speed: 0.6 } })
      .to(values, { color: "var(--color-mute)", duration: 0.3 }, 0.4);
  };
  const some = !!now && Object.keys(now).length > 0;

  return (
    <div ref={root} className="mt-9">
      <table className="w-full border-collapse text-left text-note">
        <thead className="max-sm:sr-only">
          <tr className="text-caption text-mute">
            {words.head.map((h) => (
              <th key={h} scope="col" className="pb-3 pr-6 font-[inherit] last:pr-0 sm:last:text-right">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {words.rows.map((r) => {
            const value = now?.[r.key];
            return (
              <tr key={r.key} data-rise="" className="border-t border-ivory/15 align-top max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:gap-x-6 max-sm:py-4">
                <th scope="row" className="font-medium text-ivory sm:py-4 sm:pr-6">
                  {r.name}
                  <span className="block max-w-[34ch] font-[440] text-stone">{r.why}</span>
                </th>
                <td className="text-mute max-sm:order-last max-sm:col-span-2 max-sm:mt-1 sm:py-4 sm:pr-6 sm:text-stone">{r.until}</td>
                <td className="text-right sm:py-4">
                  <span key={value ?? ""} data-value="" data-has={value !== undefined} className={`type-mono ${value !== undefined ? "text-accent" : "text-mute"}`}>
                    {value !== undefined ? value : words.nothing}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <button
        type="button"
        onClick={clear}
        disabled={!some}
        aria-live="polite"
        className="mt-5 inline-flex h-11 items-center gap-2 rounded-full border border-ivory/25 px-5 text-label text-ivory transition-colors duration-300 enabled:hover:border-ivory disabled:border-ivory/10 disabled:text-mute"
      >
        {!some && now && <Check className={`size-4 ${cleared ? "text-accent" : ""}`} />}
        {some || !now ? words.clear : words.cleared}
      </button>
    </div>
  );
}
