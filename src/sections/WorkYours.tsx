"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import { onActive } from "@/lib/active";
import { ArrowUpRight } from "@/components/ui/icons";
import { useLang } from "@/components/Lang";
import { plans } from "@/content/plans";

/**
 * The last screen: empty, and the visitor's. After the finished sites, a page of plain colour
 * with a caret typing "Your café", "Your clinic"…, taking the next plan's colour with each word;
 * it leads to the plans. It also closes the hole an odd number of sites leaves in two columns.
 */
const fill = (k: number) => plans[k % plans.length].fill;

export function WorkYours() {
  const { c, href } = useLang();
  const { work } = c.ui;
  const words = work.yours;
  const screen = useRef<HTMLDivElement>(null);
  const typed = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const out = typed.current!;
    out.textContent = words[0];
    screen.current!.style.background = fill(0);
    if (prefersReducedMotion()) return;
    let t = 0;
    let k = 0;
    let n = words[0].length;
    let step = -1; // it starts typed; the first thing it does is delete
    const tick = () => {
      n += step;
      out.textContent = words[k].slice(0, n);
      let wait = step > 0 ? 80 + Math.random() * 70 : 45;
      if (n === 0) {
        k = (k + 1) % words.length;
        screen.current!.style.background = fill(k);
        step = 1;
        wait = 260;
      } else if (n === words[k].length) {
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
  }, [words]);

  return (
    <li
      id="work-yours"
      data-slug="yours"
      className="transition-opacity duration-500 lg:group-hover/list:opacity-45 lg:group-data-pick/list:opacity-45 lg:hover:opacity-100! lg:data-picked:opacity-100! lg:even:translate-y-[38%]"
    >
      <a
        href={href("/plans/")}
        data-cursor={c.ui.cursor.plans}
        className="group block"
      >
        <div data-lid="">
          <div
            ref={screen}
            aria-hidden="true"
            data-tone="dark"
            style={{ background: fill(0) }}
            className="relative flex aspect-[16/10] items-end overflow-hidden rounded-[12px] p-[7%] transition-[box-shadow,translate,background-color] duration-700 [transition-timing-function:var(--ease-expo)] group-hover:-translate-y-1.5 group-hover:shadow-[0_34px_60px_-24px_var(--shadow-deep)]"
          >
            <p className="font-[560] leading-none tracking-[-0.035em] whitespace-nowrap text-ink" style={{ fontSize: "clamp(2.2rem, 0.6rem + 4.6vw, 5.25rem)", fontVariationSettings: '"wdth" 106' }}>
              {/* "Your / café", or "Kafeneja / juaj": the typed word stands where the language puts it */}
              <span className={work.yourFirst ? "block" : "block translate-y-full"}>{work.your}</span>
              <span className={work.yourFirst ? "block" : "block -translate-y-full"}>
                <span ref={typed}>{words[0]}</span>
                <span className="ml-[0.06em] inline-block h-[0.86em] w-[0.06em] translate-y-[0.12em] animate-[caret_1.1s_steps(1)_infinite] bg-ink motion-reduce:animate-none" />
              </span>
            </p>
          </div>
        </div>
        <h3 className="mt-6 font-[540] leading-[1] tracking-[-0.03em]" style={{ fontSize: "clamp(1.75rem, 1rem + 2vw, 3rem)", fontVariationSettings: '"wdth" 106' }}>
          {work.yoursTitle}
          <ArrowUpRight className="ml-2 inline size-[0.55em] opacity-40 transition duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:opacity-100" />
        </h3>
        <p className="mt-3 max-w-[48ch] text-note leading-snug text-stone">{work.yoursLine}</p>
      </a>
    </li>
  );
}
