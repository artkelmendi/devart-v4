"use client";

import { useEffect, useRef, useState, type CSSProperties, type HTMLAttributes } from "react";
import { gsap, useGSAP, isFinePointer, prefersReducedMotion } from "@/lib/gsap";
import { quality, onQuality } from "@/lib/quality";
import { scroller } from "@/lib/scroll";
import { shot } from "@/components/plans/example";
import { easeGradient } from "@/lib/ease";

const MASK_LG = easeGradient("radial", "ellipse 70% 72% at 74% 78%", [["#000", "16%"], ["rgba(0,0,0,0.45)", "52%"], ["rgba(0,0,0,0)", "84%"]]);
const MASK_SM = easeGradient("radial", "ellipse 120% 40% at 72% 100%", [["#000", "26%"], ["rgba(0,0,0,0.5)", "58%"], ["rgba(0,0,0,0)", "88%"]]);

/**
 * The plans hero's background: the example client's work drifting in columns on a tilted plane,
 * the way the studio's hero shows the real client sites. It is what the three plans make for
 * Esenca: shop banners and pack shots (Website), Instagram posts (Social), the reel's cover
 * (Video). Faded into the ground, clearest behind the cards, gone toward the title. Columns run
 * only while it can be seen and hold still on a slow device or with reduced motion.
 */
type Tile = { src: string; kind: "post" | "pack" | "banner" | "reel" };
const POSTS = ["camp-ambre", "camp-fleur", "camp-vetiver", "camp-neroli", "camp-oud", "camp-iris"].map((n): Tile => ({ src: n, kind: "post" }));
const PACKS = ["pack-oud", "pack-iris", "pack-ambre", "pack-neroli", "pack-fleur", "pack-vetiver"].map((n): Tile => ({ src: n, kind: "pack" }));
const BANNERS: Tile[] = [{ src: "banner-spring", kind: "banner" }, { src: "banner-amber", kind: "banner" }];
const REEL: Tile = { src: "reel-intro", kind: "reel" };

const rot = <T,>(a: T[], n: number) => [...a.slice(n), ...a.slice(0, n)];
const COLS: { tiles: Tile[]; dur: number; up: boolean }[] = [
  { tiles: [...BANNERS, ...rot(BANNERS, 1)], dur: 120, up: true },
  { tiles: POSTS, dur: 95, up: false },
  { tiles: [PACKS[0], REEL, PACKS[1], PACKS[2], REEL, PACKS[3]], dur: 110, up: true },
  { tiles: rot(POSTS, 3), dur: 100, up: false },
  { tiles: rot(PACKS, 2), dur: 125, up: true },
];

const SIZE: Record<Tile["kind"], string> = {
  post: "aspect-[4/5] w-[13svmax] rounded-[0.6svmax]",
  pack: "aspect-[3/4] w-[11svmax] rounded-[0.6svmax]",
  banner: "aspect-[1440/408] w-[24svmax] rounded-[0.5svmax]",
  reel: "aspect-[9/16] w-[11svmax] rounded-[0.9svmax]",
};

/** mask: [phones, laptops] radial masks, to place the clear part somewhere else (the studio page) */
export function PlansWall({ className = "", mask, ...rest }: HTMLAttributes<HTMLDivElement> & { mask?: [string, string] }) {
  const root = useRef<HTMLDivElement>(null);
  // the pictures sit on a 3D-tilted plane, where the browser's own lazy loading never sees them
  // (they stayed blank on the studio page), so the wall loads them itself when it gets near
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { root: scroller(), rootMargin: "250% 0px" },
    );
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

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

      // depth: the plane leans away from the cursor a little
      const px = gsap.quickTo(plane, "x", { duration: 1.4, ease: "power3.out" });
      const py = gsap.quickTo(plane, "y", { duration: 1.4, ease: "power3.out" });
      const move = (e: PointerEvent) => {
        px((e.clientX / window.innerWidth - 0.5) * -28);
        py((e.clientY / window.innerHeight - 0.5) * -18);
      };
      if (isFinePointer() && !reduce) window.addEventListener("pointermove", move);

      let seen = false;
      const sync = () => tweens.forEach((tw) => (seen && !reduce && !quality.low && gsap.getProperty(el, "autoAlpha") !== 0 ? tw.resume() : tw.pause()));
      const io = new IntersectionObserver(([e]) => {
        seen = e.isIntersecting;
        sync();
      });
      io.observe(el);
      const offQuality = onQuality(sync);
      const tick = window.setInterval(sync, 1000); // the handover fades the wall out: stop it then
      return () => {
        io.disconnect();
        offQuality();
        window.clearInterval(tick);
        window.removeEventListener("pointermove", move);
      };
    },
    { scope: root },
  );

  // clearest behind the cards, gone toward the title and the copy. On phones the copy fills the
  // width, so the wall only shows low down, behind the row of cards
  const masks = {
    "--m-lg": mask?.[1] ?? MASK_LG,
    "--m-sm": mask?.[0] ?? MASK_SM,
  } as CSSProperties;

  return (
    <div ref={root} aria-hidden="true" className={`pointer-events-none overflow-hidden [perspective:1800px] ${className}`} {...rest}>
      <div
        className="absolute inset-0 opacity-[0.42] [--wall-mask:var(--m-sm)] [-webkit-mask-image:var(--wall-mask)] [mask-image:var(--wall-mask)] lg:[--wall-mask:var(--m-lg)]"
        style={masks}
      >
        <div data-plane="" className="absolute left-[66%] top-[58%]">
          <div className="flex w-max items-start gap-[1.4svmax]" style={{ transform: "translate(-50%, -50%) rotateX(24deg) rotateZ(-13deg)", transformStyle: "preserve-3d" }}>
            {COLS.map((c, i) => (
              <div key={i}>
                <div data-col="" className="flex flex-col items-center gap-[1.4svmax] pb-[1.4svmax]">
                  {[...c.tiles, ...c.tiles].map((t, k) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={k} src={near ? shot(t.src) : undefined} alt="" decoding="async" className={`block max-w-none object-cover ring-1 ring-ivory/10 ${SIZE[t.kind]}`} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
