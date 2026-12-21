"use client";

import { useRef } from "react";
import { gsap, useGSAP, isFinePointer, prefersReducedMotion } from "@/lib/gsap";
import { asset } from "@/lib/asset";
import { projects } from "@/content/projects";
import { quality, onQuality } from "@/lib/quality";
import { easeGradient } from "@/lib/ease";

// clearest in the band between the copy and the wordmark, gone toward the headline
const MASK = easeGradient("radial", "ellipse 74% 60% at 60% 66%", [["#000", "18%"], ["rgba(0,0,0,0.42)", "54%"], ["rgba(0,0,0,0)", "86%"]]);

/**
 * Behind the hero: the real client sites drifting in columns on a tilted plane, dimmed into
 * the ink and clearest in the band between the copy and the wordmark, plus a fine grain.
 * It sits under the signal lines (same z-index, earlier in the DOM), shifts slightly with the
 * cursor and sinks away as the hero scrolls off. Images are the /work/thumb captures.
 */
export function HeroBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[100svh] min-h-[34rem] overflow-hidden">
      <WorkWall />
      <Grain />
    </div>
  );
}

/* ------------------------------------------------------------------ grain */
const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1.4 0 0 0 -0.45'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

function Grain() {
  return <div className="absolute inset-0 opacity-[0.075]" style={{ backgroundImage: NOISE, backgroundSize: "180px 180px" }} />;
}

/* ------------------------------------------------------------------ work wall */
const COLS: { kind: "d" | "m"; order: number[]; dur: number; up: boolean }[] = [
  { kind: "d", order: [0, 1, 2, 3, 4, 5, 6, 7], dur: 110, up: true },
  { kind: "m", order: [3, 7, 6, 5, 1, 4, 0, 2], dur: 90, up: false },
  { kind: "d", order: [2, 4, 7, 0, 6, 5, 1, 3], dur: 125, up: true },
  { kind: "d", order: [5, 3, 1, 6, 7, 0, 2, 4], dur: 105, up: false },
  { kind: "m", order: [1, 0, 4, 2, 6, 7, 5, 3], dur: 95, up: true },
  { kind: "d", order: [7, 6, 4, 2, 5, 1, 3, 0], dur: 120, up: false },
];

function WorkWall() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const plane = el.querySelector<HTMLElement>("[data-plane]")!;
      const cols = gsap.utils.toArray<HTMLElement>("[data-col]", el);
      const reduce = prefersReducedMotion();

      const tweens = cols.map((c, i) =>
        gsap.fromTo(c, { yPercent: COLS[i].up ? 0 : -50 }, { yPercent: COLS[i].up ? -50 : 0, duration: COLS[i].dur, ease: "none", repeat: -1 }),
      );
      if (reduce) tweens.forEach((t) => t.pause(0.3 * t.duration()));

      // the wall sinks and fades as the hero scrolls away
      gsap.to(el, { yPercent: 18, autoAlpha: 0, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });

      // depth: the plane leans away from the cursor a little
      const fine = isFinePointer();
      const px = gsap.quickTo(plane, "x", { duration: 1.4, ease: "power3.out" });
      const py = gsap.quickTo(plane, "y", { duration: 1.4, ease: "power3.out" });
      const move = (e: PointerEvent) => {
        px((e.clientX / window.innerWidth - 0.5) * -28);
        py((e.clientY / window.innerHeight - 0.5) * -18);
      };
      if (fine && !reduce) window.addEventListener("pointermove", move);

      // columns only run while the hero is on screen, and hold still on a device that can't keep
      // up (lib/quality.ts): the wall is the busiest thing to composite on the page
      let seen = false;
      const sync = () => tweens.forEach((tw) => (seen && !reduce && !quality.low ? tw.resume() : tw.pause()));
      const io = new IntersectionObserver(([e]) => {
        seen = e.isIntersecting;
        sync();
      });
      io.observe(el);
      const offQuality = onQuality(sync);

      return () => {
        io.disconnect();
        offQuality();
        window.removeEventListener("pointermove", move);
      };
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="absolute inset-0 [perspective:1800px]"
      style={{ opacity: 0.36, WebkitMaskImage: MASK, maskImage: MASK }}
    >
      <div data-plane="" className="absolute left-[58%] top-1/2">
        <div
          className="flex w-max items-start gap-[1.6svmax]"
          style={{ transform: "translate(-50%, -50%) rotateX(24deg) rotateZ(-13deg)", transformStyle: "preserve-3d" }}
        >
          {COLS.map((c, i) => (
            <div key={i} className="overflow-visible">
              <div data-col="" className="flex flex-col gap-[1.6svmax] pb-[1.6svmax]">
                {[...c.order, ...c.order].map((n, k) => {
                  const p = projects[n % projects.length];
                  return (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={k}
                      src={asset(`/work/thumb/${p.slug}${c.kind === "m" ? "-m" : ""}.jpg`)}
                      alt=""
                      decoding="async"
                      className={
                        c.kind === "m"
                          ? "block aspect-[360/734] w-[8.4svmax] max-w-none rounded-[1.1svmax] object-cover ring-1 ring-ivory/10"
                          : "block aspect-[16/10] w-[21svmax] max-w-none rounded-[0.5svmax] object-cover ring-1 ring-ivory/10"
                      }
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
