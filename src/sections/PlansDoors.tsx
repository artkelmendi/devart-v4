"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { onActive } from "@/lib/active";
import { TextReveal } from "@/components/motion/TextReveal";
import { PillLink } from "@/components/ui/PillLink";
import { PLAN_NAME } from "@/components/plans/StepFace";
import { doors as bus } from "@/components/plans/doors";
import { asset } from "@/lib/asset";
import { useLang } from "@/components/Lang";
import { easeGradient } from "@/lib/ease";
import { slug } from "@/content/plans";

/**
 * "Pick a door.": the studio page's way into the plans. Solo, Duo and Trio are three doors in
 * their own colours, standing ajar on the dark. Behind each is a lit room with what that plan makes
 * (the example shop's website, then its Instagram, then its videos), and the light falls out over
 * the floor. A door swings wide when it is pointed at or focused; left alone, they take turns, so
 * phones see it too. Pressing one walks through it to that plan (PlansOutro).
 * One number per door, `o` (0 shut, 1 wide open), draws everything: see `draw`.
 */
const AJAR = 0.48;
const PEEK = 0.78;
const WIDE = 1;
const TURN = 82; // degrees at o = 1

// the light on the floor: an eased fade in the door's own colour
const LIGHT = easeGradient("linear", "to bottom", [["rgba(0,0,0,0.55)", "0%"], ["rgba(0,0,0,0)", "100%"]]).replace(
  /rgba\(0,0,0,([\d.]+)\)/g,
  (_, a) => `color-mix(in srgb, var(--fill) ${+(a * 100).toFixed(1)}%, transparent)`,
);
const pic = (n: string) => asset(`/plans/doors/${n}.webp`);

export function PlansDoors() {
  const root = useRef<HTMLElement>(null);
  const { c, href: to } = useLang();
  const { list: plans, intro } = c.plans;
  const href = to("/plans/");

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const els = q<HTMLElement>("[data-door]");
      const row = q<HTMLElement>("[data-doors]")[0];
      const reduce = prefersReducedMotion();

      const set = els.map((el) => ({
        o: 0,
        leaf: el.querySelector<HTMLElement>("[data-leaf]")!,
        shade: el.querySelector<HTMLElement>("[data-shade]")!,
        spill: el.querySelector<HTMLElement>("[data-spill]")!,
      }));
      const draw = (i: number) => {
        const d = set[i];
        const edge = Math.cos((d.o * TURN * Math.PI) / 180); // how much of the doorway the leaf still covers
        d.leaf.style.transform = `rotateY(${(d.o * TURN).toFixed(2)}deg)`;
        d.shade.style.opacity = (d.o * 0.42).toFixed(3);
        // the light starts where the leaf ends and widens as it runs over the floor
        const x = edge * 100;
        d.spill.style.clipPath = `polygon(${x}% 0, 100% 0, ${100 + d.o * 34}% 100%, ${x - 4 - d.o * 26}% 100%)`;
        d.spill.style.opacity = Math.min(1, d.o * 1.6).toFixed(3);
      };
      const turn = (i: number, o: number, duration = 1.1, ease = "expo.out") => gsap.to(set[i], { o, duration, ease, overwrite: true, onUpdate: () => draw(i) });

      if (reduce) {
        set.forEach((d, i) => ((d.o = 0.7), draw(i)));
        return;
      }
      set.forEach((_, i) => draw(i));

      let held: number | null = null; // pointed at or focused
      let gone: number | null = null; // being walked through
      let up = false;
      let next = 0;
      let peek: gsap.core.Tween | null = null;
      const rest = () => gone === null && up && els.forEach((_, i) => turn(i, i === held ? WIDE : AJAR, i === held ? 1 : 1.3));

      // left alone, one after the other opens and thinks better of it
      const look = () => {
        if (held === null && gone === null) {
          const i = next;
          turn(i, PEEK, 1.4, "power3.inOut");
          gsap.delayedCall(1.9, () => held !== i && gone === null && turn(i, AJAR, 1.5, "power3.inOut"));
          next = (next + 1) % els.length;
        }
        peek = gsap.delayedCall(2.5, look);
      };
      const offActive = onActive(row, (on) => {
        peek?.kill();
        if (on && up) peek = gsap.delayedCall(1.2, look);
      });

      // they come up out of the floor, shut, then open a little
      gsap.set(q("[data-doorway]"), { yPercent: 101 });
      gsap.to(q("[data-doorway]"), {
        yPercent: 0,
        duration: 1.3,
        stagger: 0.12,
        ease: "expo.out",
        scrollTrigger: { trigger: row, start: "top 82%", once: true },
        onStart: () => {
          up = true;
          els.forEach((_, i) => gsap.delayedCall(0.75 + i * 0.16, () => gone === null && turn(i, i === held ? WIDE : AJAR, 1.6, "elastic.out(1,0.75)")));
          peek?.kill();
          peek = gsap.delayedCall(3.2, look);
        },
      });

      const hold = (i: number | null) => () => {
        if (held === i) return;
        held = i;
        rest();
      };
      const offs = els.map((el, i) => {
        const inn = (e: PointerEvent) => e.pointerType === "mouse" && hold(i)();
        const focus = () => el.matches(":focus-visible") && hold(i)();
        const out = hold(null);
        el.addEventListener("pointerenter", inn);
        el.addEventListener("pointerleave", out);
        el.addEventListener("focus", focus);
        el.addEventListener("blur", out);
        return () => {
          el.removeEventListener("pointerenter", inn);
          el.removeEventListener("pointerleave", out);
          el.removeEventListener("focus", focus);
          el.removeEventListener("blur", out);
        };
      });
      const offBus = bus.on((i) => {
        gone = i;
        if (i === null) rest();
        else turn(i, 1.12, 0.7, "power3.out");
      });

      return () => {
        offs.forEach((off) => off());
        offActive();
        offBus();
        peek?.kill();
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} id="plans" className="relative z-10 overflow-x-clip pt-[var(--section-y)]">
      <div data-signal="0.5" data-signal-spread="10" className="shell grid min-h-[calc(100svh-2rem)] [--signal-x:0.955] lg:[--signal-x:0.385] content-between gap-y-10 lg:grid-cols-12 lg:content-end lg:gap-x-6">
        <div data-doors-copy="" className="self-end lg:col-span-4 lg:pb-[13svh]">
          <TextReveal as="h2" className="text-[clamp(3rem,16.4vw,5.6rem)] max-lg:whitespace-nowrap font-[560] leading-[0.92] tracking-[-0.04em] [font-variation-settings:'wdth'_106] lg:text-[clamp(5rem,9.2vw,11rem)]">
            {intro.title}
          </TextReveal>
          <TextReveal as="p" className="mt-6 max-w-[24ch] text-[clamp(1.1rem,0.95rem+0.6vw,1.45rem)] leading-[1.35] text-stone" delay={0.1}>
            {intro.body}
          </TextReveal>
          <div className="mt-8 max-lg:hidden">
            <PillLink href={href} label={intro.cta} />
          </div>
        </div>

        <ul data-doors="" className="relative flex gap-2.5 will-change-transform max-lg:-mx-2 sm:gap-4 lg:col-span-7 lg:col-start-6 lg:gap-[clamp(1rem,1.8vw,2rem)]">
          {plans.map((p, i) => (
            <li key={p.id} className="flex-1">
              <a
                href={`${href}#${slug(p)}`}
                data-door={slug(p)}
                data-cursor={c.ui.cursor.enter}
                aria-label={`${p.name}: ${p.what}. ${p.title}`}
                className="relative block rounded-t-[14px] outline-offset-4 [container-type:inline-size] lg:rounded-t-[22px]"
                style={{ "--fill": p.fill } as CSSProperties}
              >
                <span className="block overflow-hidden rounded-t-[inherit]">
                  <span data-doorway="" data-tone="dark" className="relative isolate block text-ink h-[clamp(17rem,50svh,30rem)] overflow-hidden rounded-t-[14px] [perspective:330cqw] lg:h-[clamp(20rem,66svh,46rem)] lg:rounded-t-[22px]" style={{ background: "var(--fill)" }}>
                    <span className="absolute inset-0">
                      <Room />
                      <Things n={i} />
                    </span>
                    <span data-leaf="" className="absolute inset-0 origin-left will-change-transform [backface-visibility:hidden]" style={{ background: "var(--fill)" }}>
                      <span className={`${PLAN_NAME} absolute left-[9cqw] top-[9cqw] block text-[33cqw] leading-[0.86]`}>{p.name}</span>
                      <span className="absolute bottom-[8cqw] left-[9cqw] block text-label font-medium lg:text-[1.25rem] lg:tracking-[-0.02em]">{i ? `+ ${p.word}` : p.word}</span>
                      {/* one, two or three knobs */}
                      <span className="absolute right-[7cqw] top-[52%] flex flex-col gap-[4cqw]">
                        {Array.from({ length: i + 1 }, (_, k) => (
                          <span key={k} className="block size-[7cqw] rounded-full bg-ink" />
                        ))}
                      </span>
                      <span data-shade="" className="absolute inset-0 bg-ink opacity-0 will-change-[opacity]" />
                    </span>
                  </span>
                </span>
                <span data-spill="" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-full block h-[clamp(4rem,13svh,8rem)] opacity-0" style={{ background: LIGHT }} />
              </a>
            </li>
          ))}
        </ul>

        <div className="pt-[calc(clamp(4rem,13svh,8rem)-2.5rem)] lg:col-span-12 lg:pt-[calc(clamp(4rem,13svh,8rem)-2.5rem)]">
          <PillLink href={href} label={intro.cta} className="lg:hidden" />
        </div>
      </div>
    </section>
  );
}

/** the room behind a door, straight on: back wall, sides, ceiling and floor, lighter than the door */
function Room() {
  const tone = (lit: number, base = "#f5f1ea") => ({ fill: `color-mix(in oklab, var(--fill) ${lit}%, ${base})` });
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" shapeRendering="geometricPrecision" aria-hidden="true">
      <path d="M0 0H100L88 9H12Z" style={tone(82, "#0d0c0a")} />
      <path d="M0 0 12 9V84L0 100Z" style={tone(92, "#0d0c0a")} />
      <path d="M100 0 88 9V84L100 100Z" style={tone(80)} />
      <path d="M12 9H88V84H12Z" style={tone(58)} />
      <path d="M12 84H88L100 100H0Z" style={tone(38)} />
    </svg>
  );
}

/** what the plan makes, standing in its room: each plan has the one before it, plus one more */
function Things({ n }: { n: number }) {
  const at = [
    [["laptop", 82, 13, 8]],
    [["laptop", 74, 20, 26], ["feed", 38, 50, 7]],
    [["laptop", 74, 20, 32], ["feed", 34, 22, 12], ["reel", 38, 54, 6]],
  ][n] as [string, number, number, number][];
  return at.map(([name, w, x, y]) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img key={name} src={pic(name)} alt="" loading="lazy" decoding="async" className="absolute h-auto max-w-none" style={{ width: `${w}%`, left: `${x}%`, bottom: `${y}%` }} />
  ));
}
