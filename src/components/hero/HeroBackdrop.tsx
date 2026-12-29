"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, useGSAP, isFinePointer, prefersReducedMotion } from "@/lib/gsap";
import { asset } from "@/lib/asset";
import { quality, onQuality } from "@/lib/quality";
import { onActive } from "@/lib/active";
import { easeGradient } from "@/lib/ease";

// clearest in the band between the copy and the wordmark, gone toward the headline
const WALL_LG = easeGradient("radial", "ellipse 74% 60% at 60% 66%", [["#000", "18%"], ["rgba(0,0,0,0.42)", "54%"], ["rgba(0,0,0,0)", "86%"]]);
// on phones the copy lies over the wall, so it is clear only between the buttons and the wordmark
const WALL_SM = easeGradient("radial", "ellipse 96% 36% at 62% 69%", [["#000", "20%"], ["rgba(0,0,0,0.3)", "62%"], ["rgba(0,0,0,0.1)", "100%"]]);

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
// eight sites a column whatever the number of projects, so the wall costs the same to move as it
// grows. The fourth and fifth of each column are in the middle of the hero when the page opens;
// dark and light sites take turns, and no two neighbours show the same one there
const COLS: { kind: "d" | "m"; sites: string[]; dur: number; up: boolean }[] = [
  { kind: "d", sites: ["aureberries", "ziposhop", "ecoclean", "eurodent", "tuningshop", "gphotel", "autodekorgafuri", "wolfshop"], dur: 110, up: true },
  { kind: "m", sites: ["fatuning", "autodekorgold", "baulipa", "curri", "eurodent", "aureberries", "ziposhop", "autodekorgafuri"], dur: 90, up: false },
  { kind: "d", sites: ["gphotel", "curri", "wolfshop", "autodekorgold", "baulipa", "ecoclean", "eurodent", "aureberries"], dur: 125, up: true },
  { kind: "d", sites: ["tuningshop", "baulipa", "aureberries", "ziposhop", "autodekorgafuri", "gphotel", "curri", "wolfshop"], dur: 105, up: false },
  { kind: "m", sites: ["ecoclean", "eurodent", "autodekorgafuri", "gphotel", "autodekorgold", "baulipa", "tuningshop", "ziposhop"], dur: 95, up: true },
  { kind: "d", sites: ["eurodent", "autodekorgafuri", "gphotel", "ecoclean", "wolfshop", "autodekorgold", "baulipa", "fatuning"], dur: 120, up: false },
];

function WorkWall() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const plane = el.querySelector<HTMLElement>("[data-plane]")!;
      const cols = gsap.utils.toArray<HTMLElement>("[data-col]", el);
      const reduce = prefersReducedMotion();

      // each column holds its sites twice and moves by one set, half a set either side of the
      // plane's middle, so neither end ever comes into view
      const tweens = cols.map((c, i) =>
        gsap.fromTo(c, { yPercent: COLS[i].up ? 25 : -25 }, { yPercent: COLS[i].up ? -25 : 25, duration: COLS[i].dur, ease: "none", repeat: -1 }),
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
      const offActive = onActive(el, (on) => {
        seen = on;
        sync();
      });
      const offQuality = onQuality(sync);

      return () => {
        offActive();
        offQuality();
        window.removeEventListener("pointermove", move);
      };
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="absolute inset-0 [mask-image:var(--wall-sm)] [perspective:1800px] md:[mask-image:var(--wall-lg)]"
      style={{ opacity: 0.36, "--wall-sm": WALL_SM, "--wall-lg": WALL_LG } as CSSProperties}
    >
      <div data-plane="" className="absolute left-[58%] top-1/2">
        <div
          className="flex w-max items-center gap-[1.6svmax]"
          style={{ transform: "translate(-50%, -50%) rotateX(24deg) rotateZ(-13deg)", transformStyle: "preserve-3d" }}
        >
          {COLS.map((c, i) => (
            <div key={i} className="overflow-visible">
              <div data-col="" className="flex flex-col gap-[1.6svmax] pb-[1.6svmax]">
                {[...c.sites, ...c.sites].map((slug, k) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img fetchPriority="low"
                    key={k}
                    src={asset(`/work/thumb/${slug}${c.kind === "m" ? "-m" : ""}.jpg`)}
                    alt=""
                    decoding="async"
                    className={
                      c.kind === "m"
                        ? "block aspect-[360/734] w-[8.4svmax] max-w-none rounded-[1.1svmax] object-cover ring-1 ring-ivory/10"
                        : "block aspect-[16/10] w-[21svmax] max-w-none rounded-[0.5svmax] object-cover ring-1 ring-ivory/10"
                    }
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
