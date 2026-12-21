"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import { onActive } from "@/lib/active";
import { openBuilder } from "@/lib/builder";
import { ArrowDown } from "@/components/ui/icons";
import { KINDS, type KindId } from "@/components/builder/Sketch";

/**
 * The tenth screen: empty, and the visitor's. After nine finished sites, a blank page with a
 * caret typing "Your café", "Your clinic"… (the builder's kinds); clicking it goes down to the
 * site builder with that kind picked and the caret in the name. It also closes the hole nine
 * sites leave in two columns.
 */
const kinds = Object.keys(KINDS) as KindId[];
const word = (k: KindId) => KINDS[k].label.toLowerCase();

export function WorkYours() {
  const screen = useRef<HTMLDivElement>(null);
  const typed = useRef<HTMLSpanElement>(null);
  const kind = useRef<KindId>(kinds[0]);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const out = typed.current!;
    let t = 0;
    let k = 0;
    let n = word(kinds[0]).length;
    let step = -1; // it starts typed; the first thing it does is delete
    const tick = () => {
      n += step;
      out.textContent = word(kinds[k]).slice(0, n);
      let wait = step > 0 ? 80 + Math.random() * 70 : 45;
      if (n === 0) {
        k = (k + 1) % kinds.length;
        kind.current = kinds[k];
        step = 1;
        wait = 260;
      } else if (n === word(kinds[k]).length) {
        step = -1;
        wait = 1900;
      }
      t = window.setTimeout(tick, wait);
    };
    const off = onActive(screen.current!, (on) => {
      window.clearTimeout(t);
      if (on) t = window.setTimeout(tick, 1400);
    });
    return () => {
      off();
      window.clearTimeout(t);
    };
  }, []);

  return (
    <li className="transition-opacity duration-500 lg:group-hover/list:opacity-45 lg:group-data-pick/list:opacity-45 lg:hover:opacity-100! lg:even:translate-y-[38%]">
      <a
        href="#build"
        data-cursor="Try it"
        className="group block"
        onClick={(e) => {
          e.preventDefault();
          openBuilder(kind.current);
        }}
      >
        <div data-lid="">
          <div
            ref={screen}
            aria-hidden="true"
            className="relative flex aspect-[16/10] items-end overflow-hidden rounded-[12px] bg-ink-2 p-[7%] ring-1 ring-ivory/10 transition-[box-shadow,translate] duration-700 [transition-timing-function:var(--ease-expo)] group-hover:-translate-y-1.5 group-hover:shadow-[0_34px_60px_-24px_var(--shadow-deep)] group-hover:ring-ivory/25"
          >
            <p className="font-[560] leading-none tracking-[-0.035em] whitespace-nowrap text-ivory" style={{ fontSize: "clamp(2.2rem, 0.6rem + 4.6vw, 5.25rem)", fontVariationSettings: '"wdth" 106' }}>
              Your
              <br />
              <span ref={typed}>{word(kinds[0])}</span>
              <span className="ml-[0.06em] inline-block h-[0.86em] w-[0.06em] translate-y-[0.12em] animate-[caret_1.1s_steps(1)_infinite] bg-accent motion-reduce:animate-none" />
            </p>
          </div>
        </div>
        <h3 className="mt-6 font-[540] leading-[1] tracking-[-0.03em]" style={{ fontSize: "clamp(1.75rem, 1rem + 2vw, 3rem)", fontVariationSettings: '"wdth" 106' }}>
          This one’s yours
          <ArrowDown className="ml-2 inline size-[0.55em] opacity-40 transition duration-500 group-hover:translate-y-1 group-hover:opacity-100" />
        </h3>
        <p className="mt-3 max-w-[48ch] text-note leading-snug text-stone">Type your business’s name and watch a first sketch of its site build itself.</p>
      </a>
    </li>
  );
}
