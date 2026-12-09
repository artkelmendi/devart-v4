"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { scrollToTarget, scrollTop } from "@/lib/scroll";
import { onActive } from "@/lib/active";
import { LaptopMock } from "@/components/ui/LaptopMock";
import { PhoneMock } from "@/components/ui/PhoneMock";
import { PillLink } from "@/components/ui/PillLink";
import { CareLog } from "@/components/plans/CareLog";
import { Feed } from "@/components/plans/Feed";
import { ReelScreen, EditStrip, type ReelBus } from "@/components/plans/Reel";
import { ShopSite } from "@/components/plans/ShopSite";
import { PlansTitle, PLANS_HERO_POS } from "@/components/plans/PlansTitle";
import { PlanMark } from "@/components/plans/PlanMark";
import { PlansWall } from "@/components/plans/PlansWall";
import { signal } from "@/lib/signal";
import { ArrowDown } from "@/components/ui/icons";
import { plans, sizes, example, planMail, type Size } from "@/content/plans";
import { site } from "@/content/site";

/**
 * The plans, built up as you scroll. One sticky screen inside a 460svh section:
 *   0 → 0.85 screens  the hero ("Website + Social + Video.") hands over to the stage (scrubbed)
 *   then three steps  Website → + Social → + Video, one plan at a time; each step adds a device
 *                     and the ones before it recede (scale + ink veil, the site's recede rule)
 * The devices show one example client, a made-up online perfume shop (labelled), done the way a
 * real client would get it: its shop on the laptop with a year of maintenance, its Instagram
 * filling on a phone, a reel of its bestseller and the edit. The size switch (small business /
 * larger company) changes what each plan means at that size.
 * The line at the top is the plan picker: the words light up to the current plan and the ice dot
 * (the wordmark's period) sits after its last word; each word jumps to its plan.
 */
const INTRO = 0.85; // screens of scroll for the hero → stage handover
const TO_SOCIAL = 1.7; // screens scrolled when the second plan takes over
const TO_VIDEO = 2.75;
const JUMP = [1.1, 2.2, 3.3]; // where a word in the picker scrolls to

type Box = { x: number; y: number; w: number; o: number; veil: number };
type PartId = "laptop" | "care" | "feed" | "reel" | "strip";

export function PlansStage({ size, setSize }: { size: Size; setSize: (s: Size) => void }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const words = useRef<(HTMLButtonElement | null)[]>([]);
  const dot = useRef<HTMLSpanElement>(null);
  const [step, setStep] = useState(0);
  const [entered, setEntered] = useState(false);
  const [seen, setSeen] = useState(false);
  const [bus] = useState<ReelBus>(() => new Set());
  const placeRef = useRef<(s: number, instant?: boolean) => void>(() => {});
  const stepRef = useRef(0);
  const shown = useRef<Record<PartId, boolean>>({ laptop: true, care: false, feed: false, reel: false, strip: false });

  /* ---------------- scroll: the handover (scrubbed) and the steps ---------------- */
  useGSAP(
    () => {
      const sec = section.current!;
      const st = stage.current!;
      const q = gsap.utils.selector(st);
      const reduce = prefersReducedMotion();
      const V = () => st.offsetHeight;
      const wide = window.matchMedia("(min-width: 1024px)").matches;

      let cur = 0;
      let inside = false;
      ScrollTrigger.create({
        trigger: sec,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const px = self.scroll() - self.start;
          const s = px < TO_SOCIAL * V() ? 0 : px < TO_VIDEO * V() ? 1 : 2;
          if (s !== cur) {
            cur = s;
            setStep(s);
            if (inside) signal.emit("focus", { i: s, burst: true });
          }
          const e = px > INTRO * V() * 0.7;
          if (e !== inside) {
            inside = e;
            setEntered(e);
            signal.emit("focus", { i: e ? cur : null, burst: e });
          }
        },
        // past the stage, every colour shines again
        onLeave: () => signal.emit("focus", { i: null }),
        onEnterBack: () => inside && signal.emit("focus", { i: cur }),
      });

      const hero = q("[data-hero]");
      const handover = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: reduce
          ? undefined
          : { trigger: sec, start: "top top", end: () => `+=${V() * INTRO}`, scrub: 0.6, invalidateOnRefresh: true },
      });
      handover
        // the hero is fully gone before the plan's words arrive, so the two never overlap
        .to(q("[data-hero-copy]"), { y: -70, autoAlpha: 0, ease: "power2.in", duration: 0.3 }, 0)
        .to(q("[data-hero-cards] > *"), { y: -90, autoAlpha: 0, ease: "power2.in", duration: 0.3, stagger: 0.035 }, 0)
        .to(q("[data-hero-wall]"), { yPercent: -12, autoAlpha: 0, ease: "power2.in", duration: 0.45 }, 0)
        .to(q("[data-hero-title]"), { scale: 0.62, yPercent: -40, autoAlpha: 0, ease: "power2.in", transformOrigin: "0% 0%", duration: 0.45 }, 0.05)
        // the shop (Esenca) waits below the screen while the hero shows the plans; it rises in once
        // the cards have gone, a little way into the scroll
        .fromTo(area.current, { yPercent: wide ? 60 : 70, scale: wide ? 0.94 : 1, autoAlpha: 0 }, { yPercent: 0, scale: 1, autoAlpha: 1, ease: "power2.out", duration: wide ? 0.7 : 0.65 }, wide ? 0.22 : 0.32)
        .fromTo(q("[data-panel], [data-caption]"), { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, ease: "power2.out", duration: 0.45 }, 0.55)
        .fromTo(bar.current, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, ease: "power2.out", duration: 0.45 }, 0.55)
        .set([...hero, ...q("[data-hero-cards]")], { pointerEvents: "none" }, 0.3);
      // the way in: the title rises line by line, then the words under it and the devices. Coming
      // from the studio page, its way out left the title in place, so that part is skipped. The
      // page's first paint already hid these (ENTER_SCRIPT); they are hidden here the same way,
      // then the mark comes off, all before the next paint.
      const html = document.documentElement;
      const mode = html.dataset.enter;
      if (mode && !reduce) {
        const lines = q("[data-hero-title] [data-line]");
        const copy = q("[data-hero-copy] > *");
        const cards = q("[data-hero-cards] > *");
        const wall = q("[data-hero-wall]");
        const devices = q("[data-devices]");
        const fresh = mode === "fresh";
        gsap.set([...copy, ...cards, ...wall, ...devices], { autoAlpha: 0 });
        if (fresh) gsap.set(lines, { yPercent: 115 });
        delete html.dataset.enter;
        const enter = gsap.timeline({ delay: 0.05 });
        if (fresh) {
          enter
            .to(lines, { yPercent: 0, duration: 1.1, stagger: 0.08, ease: "expo.out" }, 0)
            .fromTo(q("[data-hero-title] [data-title-dot]"), { scale: 0 }, { scale: 1, duration: 0.55, ease: "back.out(3)" }, 0.6);
        }
        enter
          .fromTo(copy, { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.09, ease: "expo.out" }, fresh ? 0.45 : 0)
          .fromTo(wall, { yPercent: 6, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 2, ease: "expo.out" }, fresh ? 0.4 : 0)
          .fromTo(cards, { y: 70, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.2, stagger: 0.1, ease: "expo.out" }, fresh ? 0.65 : 0.15)
          .set(devices, { autoAlpha: 1 });
      } else {
        delete html.dataset.enter;
      }

      if (reduce) {
        // no scrub: the hero simply gives way to the stage once you scroll
        handover.progress(0);
        ScrollTrigger.create({ trigger: sec, start: () => `top+=${V() * 0.3} top`, onToggle: (self) => handover.progress(self.isActive ? 1 : 0) });
      }
    },
    { scope: section },
  );

  // only run the demos while the stage can be seen
  useEffect(() => onActive(section.current!, setSeen), []);

  /* ---------------- the devices: where each one sits at each step ---------------- */
  useLayoutEffect(() => {
    const box = area.current!;
    const el = (p: PartId) => box.querySelector<HTMLElement>(`[data-part="${p}"]`)!;
    const parts: PartId[] = ["laptop", "care", "feed", "reel", "strip"];
    const reduce = prefersReducedMotion();

    const layout = (s: number): Record<PartId, Box> => {
      const cw = box.clientWidth;
      const ch = box.clientHeight;
      const wide = window.matchMedia("(min-width: 1024px)").matches;
      const lap = el("laptop");
      const AL = lap.offsetHeight / Math.max(1, lap.offsetWidth) || 0.64; // laptop height ÷ width
      const AP = 2.074; // phone
      const strip = el("strip");
      const AS = strip.offsetHeight / Math.max(1, strip.offsetWidth) || 0.3;
      const w0 = Math.min(cw * (wide ? 0.9 : 0.96), (ch * 0.8) / AL);
      const pw = Math.min(cw * (wide ? 0.27 : 0.36), (ch * (wide ? 0.86 : 0.98)) / AP);
      const hidden = (b: Partial<Box>): Box => ({ x: 0, y: 0, w: 1, o: 0, veil: 0, ...b });
      const L: Record<PartId, Box>[] = [
        {
          laptop: { x: (cw - w0) / 2, y: (ch - w0 * AL) / 2 - ch * 0.03, w: w0, o: 1, veil: 0 },
          care: { x: Math.max(0, (cw - w0) / 2 - cw * 0.03), y: (ch - w0 * AL) / 2 + w0 * AL * 0.46, w: w0 * (wide ? 0.42 : 0.5), o: 1, veil: 0 },
          feed: hidden({ x: cw - pw, y: ch * 0.3, w: pw }),
          reel: hidden({ x: cw - pw, y: ch * 0.3, w: pw }),
          strip: hidden({ x: 0, y: ch * 0.7, w: cw * 0.62 }),
        },
        {
          laptop: { x: 0, y: (ch - w0 * 0.8 * AL) / 2 - ch * 0.08, w: w0 * 0.8, o: 1, veil: 0.32 },
          care: hidden({ x: 0, y: ch * 0.6, w: w0 * 0.42 }),
          feed: { x: cw - pw - cw * (wide ? 0.05 : 0.01), y: (ch - pw * AP) / 2 + ch * 0.02, w: pw, o: 1, veil: 0 },
          reel: hidden({ x: cw - pw, y: ch * 0.3, w: pw }),
          strip: hidden({ x: 0, y: ch * 0.7, w: cw * 0.62 }),
        },
        {
          laptop: { x: 0, y: ch * 0.01, w: w0 * 0.68, o: 1, veil: 0.55 },
          care: hidden({ x: 0, y: ch * 0.6, w: w0 * 0.42 }),
          feed: { x: cw - pw * 1.86 - cw * (wide ? 0.04 : 0.01), y: (ch - pw * 0.9 * AP) / 2 - ch * 0.05, w: pw * 0.9, o: 1, veil: 0.4 },
          reel: { x: cw - pw, y: (ch - pw * AP) / 2 + ch * 0.01, w: pw, o: 1, veil: 0 },
          strip: { x: 0, y: ch - cw * (wide ? 0.6 : 0.64) * AS - ch * 0.01, w: cw * (wide ? 0.6 : 0.64), o: 1, veil: 0 },
        },
      ];
      return L[s];
    };

    // each part is laid out at its largest size once (width in px), then scaled per step
    const base: Record<PartId, number> = { laptop: 1, care: 1, feed: 1, reel: 1, strip: 1 };
    const size = () => {
      const all = [0, 1, 2].map(layout);
      parts.forEach((p) => {
        base[p] = Math.max(...all.map((l) => l[p].w));
        el(p).style.width = `${base[p]}px`;
      });
    };

    const place = (s: number, instant = false) => {
      const L = layout(s);
      parts.forEach((p) => {
        const b = L[p];
        const node = el(p);
        const veil = node.querySelector<HTMLElement>("[data-veil]");
        const to = { x: b.x, y: b.y, scale: b.w / base[p], transformOrigin: "0% 0%" };
        const was = shown.current[p];
        shown.current[p] = b.o > 0;
        if (instant || reduce) {
          gsap.set(node, { ...to, autoAlpha: b.o, rotate: 0 });
        } else if (b.o > 0 && !was) {
          // arrives: rises in from below with a small turn that settles
          gsap.fromTo(node, { ...to, y: b.y + box.clientHeight * 0.28, rotate: 5, autoAlpha: 0 }, { ...to, rotate: 0, autoAlpha: 1, duration: 1.15, delay: 0.12, ease: "expo.out", overwrite: true });
        } else if (b.o === 0 && was) {
          gsap.to(node, { y: `+=${box.clientHeight * 0.16}`, rotate: 3, autoAlpha: 0, duration: 0.55, ease: "power3.in", overwrite: true });
        } else if (b.o > 0) {
          gsap.to(node, { ...to, rotate: 0, autoAlpha: 1, duration: 1.2, ease: "expo.inOut", overwrite: true });
        }
        if (veil) gsap.to(veil, { opacity: b.veil, duration: instant || reduce ? 0 : 0.9, ease: "power2.out", overwrite: true });
      });
    };
    placeRef.current = place;

    let last = -1;
    const relayout = () => {
      size();
      size(); // again, now that the laptop and strip have widths to measure their heights from
      place(stepRef.current, true);
      last = box.clientWidth;
    };
    relayout();
    const ro = new ResizeObserver(() => {
      if (box.clientWidth !== last) relayout();
      else place(stepRef.current, true);
    });
    ro.observe(box);
    document.fonts?.ready.then(relayout);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    stepRef.current = step;
    placeRef.current(step);
  }, [step]);

  /* ---------------- the picker's dot sits after the current plan's last word ---------------- */
  useLayoutEffect(() => {
    const w = words.current[step];
    const d = dot.current;
    if (!w || !d) return;
    const put = () => gsap.to(d, { x: w.offsetLeft + w.offsetWidth, duration: prefersReducedMotion() ? 0 : 0.9, ease: "expo.inOut", overwrite: true });
    put();
    document.fonts?.ready.then(put);
    window.addEventListener("resize", put);
    return () => window.removeEventListener("resize", put);
  }, [step]);

  const jump = (i: number) => {
    const top = section.current!.getBoundingClientRect().top + scrollTop();
    scrollToTarget(top + stage.current!.offsetHeight * JUMP[i]);
  };

  return (
    <section ref={section} id="plans" aria-label="Plans" className="relative z-10 h-[460svh]">
      {/* where the signal starts and the gap it runs down (outside the sticky screen, so its marks hold still) */}
      <span data-signal-origin="" className="absolute top-[44svh] [left:calc(var(--signal-x)*100%)] [--signal-x:0.955] lg:[--signal-x:0.415]" data-signal-spread="14" />
      {[110, 230, 350, 440].map((t) => (
        <span key={t} aria-hidden="true" className="absolute h-px w-full [--signal-x:0.955] lg:[--signal-x:0.415]" style={{ top: `${t}svh` }} data-signal="0.5" data-signal-spread="12" />
      ))}

      <div ref={stage} className="sticky top-0 h-svh overflow-hidden">
        <div className="shell relative h-full">
          {/* ---------- the hero: what this page is ---------- */}
          <div data-hero="" className={PLANS_HERO_POS}>
            <PlansTitle data-hero-title="" />
            <div data-hero-copy="" className="mt-[clamp(1.5rem,4svh,3rem)] max-w-[34ch] lg:max-w-[38ch]">
              <p className="text-[clamp(1.1rem,0.95rem+0.6vw,1.45rem)] leading-[1.4] text-stone">
                {plans.map((p, i) => (
                  <span key={p.id}>
                    <span className="font-medium" style={{ color: p.color }}>
                      {p.name}
                    </span>
                    {i === 0 ? ", " : i === 1 ? " and " : ": "}
                  </span>
                ))}
                three plans for looking after your business online, from a website kept running all year to your Instagram and videos made every month. Each one is the one before it, plus one more thing.
              </p>
              <p className="mt-5 flex items-center gap-3 text-[0.9375rem] text-mute">
                <span className="relative block h-8 w-px overflow-hidden bg-ivory/15">
                  <span className="absolute inset-x-0 top-0 h-1/2 animate-[plans-cue_2.2s_var(--ease-in-out-expo)_infinite] bg-ivory motion-reduce:animate-none" />
                </span>
                No price list. Scroll to see what each plan does.
              </p>
            </div>
          </div>

          {/* ---------- the plans at a glance: Esenca's work drifting behind, three cards stepping up ---------- */}
          <PlansWall data-hero-wall="" className="absolute inset-0 -mx-[var(--gutter)]" />
          <div
            data-hero-cards=""
            className="absolute inset-x-[var(--gutter)] bottom-[clamp(1rem,3svh,2rem)] z-20 grid grid-cols-3 items-end gap-2 lg:bottom-[clamp(2rem,9svh,6rem)] lg:left-auto lg:w-[min(46rem,52%)] lg:gap-3"
          >
            {plans.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => jump(i)}
                onPointerEnter={() => signal.emit("focus", { i, burst: true })}
                onPointerLeave={() => signal.emit("focus", { i: null })}
                onFocus={() => signal.emit("focus", { i })}
                onBlur={() => signal.emit("focus", { i: null })}
                aria-label={`${p.name}: ${p.what}. ${p.title} Show this plan`}
                className="group flex flex-col gap-1.5 rounded-[14px] border border-ivory/12 bg-ink-2/85 p-3 text-left backdrop-blur-[6px] transition-[border-color,translate] duration-500 ease-[var(--ease-expo)] hover:-translate-y-1.5 hover:border-[var(--tint)] lg:gap-3 lg:p-5"
                style={{ "--tint": p.color, marginBottom: `calc(${i} * clamp(0.6rem, 2.2svh, 1.75rem))` } as CSSProperties}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-[clamp(1.05rem,0.8rem+1vw,1.6rem)] font-[560] leading-none tracking-[-0.03em] [font-variation-settings:'wdth'_106]" style={{ color: p.color }}>
                    {p.name}
                  </span>
                  <PlanMark n={i + 1} color={p.color} className="text-[0.75rem] lg:text-[0.95rem]" />
                </span>
                <span className="text-[0.75rem] leading-snug text-stone lg:text-[0.875rem]">{i === 0 ? p.what : `+ ${p.word}`}</span>
                <span className="hidden text-[0.9375rem] leading-[1.35] text-ivory lg:block">{p.title}</span>
                <span className="mt-1 hidden items-center gap-1.5 text-[0.8125rem] text-mute transition-colors duration-300 group-hover:text-ivory lg:flex">
                  See {p.name}
                  <ArrowDown aria-hidden="true" className="size-[1em] transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-y-0.5" />
                </span>
              </button>
            ))}
          </div>

          {/* ---------- the picker: Website + Social + Video, lit up to the current plan ---------- */}
          <div
            ref={bar}
            className="invisible absolute inset-x-[var(--gutter)] top-[0.9rem] z-20 flex items-center justify-between gap-4 lg:top-[calc(var(--nav-h)+1rem)]"
          >
            <div className="relative flex flex-wrap items-baseline gap-x-[0.3em] text-[clamp(1.35rem,0.9rem+1.9vw,2.6rem)] font-[540] leading-none tracking-[-0.03em] [font-variation-settings:'wdth'_106]" role="group" aria-label="Plans">
              {plans.map((p, i) => (
                <span key={p.id} className="flex items-baseline gap-[0.3em]">
                  {i > 0 && <span className={`text-mute transition-opacity duration-700 ${i <= step ? "opacity-100" : "opacity-30"}`}>+</span>}
                  <button
                    ref={(n) => {
                      words.current[i] = n;
                    }}
                    type="button"
                    aria-current={i === step ? "step" : undefined}
                    onClick={() => jump(i)}
                    className={`transition-[opacity,color] duration-700 hover:opacity-100 ${i <= step ? "opacity-100" : "opacity-30"} ${i === step ? "text-ivory" : "text-stone"}`}
                  >
                    {p.word}
                  </button>
                </span>
              ))}
              <span
                ref={dot}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[0.08em] left-[0.04em] size-[0.17em] rounded-full transition-[background-color] duration-700"
                style={{ background: plans[step].color }}
              />
            </div>
          </div>

          {/* ---------- the plan: words left (or under), devices right (or above) ---------- */}
          <div className="absolute inset-x-[var(--gutter)] bottom-0 top-[4.2rem] grid grid-rows-[minmax(0,1fr)_auto] gap-5 pb-5 lg:top-[calc(var(--nav-h)+5.5rem)] lg:grid-cols-[minmax(0,37%)_minmax(0,1fr)] lg:grid-rows-1 lg:gap-[8%] lg:pb-[4svh]">
            {/* devices */}
            <div data-devices="" className="relative min-h-0 lg:order-2">
              <div ref={area} className="absolute inset-0" style={{ willChange: "transform" }}>
                <Part name="laptop" z={1}>
                  <LaptopMock screens={[{ src: "plans-site", url: example.host, bar: "#ffffff", tone: "light", content: <ShopSite active={seen && entered && step === 0} /> }]} />
                </Part>
                <Part name="care" z={2} veil={false}>
                  <CareLog active={seen && entered && step === 0} />
                </Part>
                <Part name="feed" z={3}>
                  <PhoneMock
                    screens={[{ src: "plans-feed", url: "instagram.com", bar: "#ffffff", tone: "light", app: true, content: <Feed active={seen && step >= 1} /> }]}
                    className="drop-shadow-[0_30px_40px_var(--device-shadow)]"
                  />
                </Part>
                <Part name="strip" z={4} veil={false}>
                  <EditStrip bus={bus} />
                </Part>
                <Part name="reel" z={5}>
                  <PhoneMock
                    screens={[{ src: "plans-reel", url: "instagram.com", bar: "#000000", tone: "dark", app: true, content: <ReelScreen active={seen && step === 2} bus={bus} /> }]}
                    className="drop-shadow-[0_30px_40px_var(--device-shadow)]"
                  />
                </Part>
              </div>
              <p data-caption="" className="pointer-events-none invisible absolute right-0 top-0 z-10 hidden text-[0.8125rem] text-mute lg:block">
                Example: {example.name}, {example.what}
              </p>
            </div>

            {/* words */}
            <div data-panel="" className="invisible relative flex flex-col justify-center lg:order-1">
              <div role="radiogroup" aria-label="Your business" className="flex w-max rounded-full border border-ivory/20 p-1 text-[0.8125rem] lg:text-[0.875rem]">
                {(Object.keys(sizes) as Size[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={size === s}
                    onClick={() => setSize(s)}
                    className={`h-8 rounded-full px-3.5 transition-colors duration-300 lg:h-9 lg:px-4 ${size === s ? "bg-ivory text-ink" : "text-stone hover:text-ivory"}`}
                  >
                    {sizes[s].label}
                  </button>
                ))}
              </div>

              <div className="mt-[clamp(1rem,3svh,2.25rem)] grid">
                {plans.map((p, i) => (
                  <article
                    key={p.id}
                    data-on={i === step}
                    aria-hidden={i !== step}
                    className="group [grid-area:1/1] transition-[visibility] duration-700 data-[on=false]:invisible"
                  >
                    {[
                      <h2
                        key="n"
                        className="flex items-center gap-[0.32em] text-[clamp(2.5rem,1.5rem+3.2vw,4.1rem)] font-[560] leading-[0.9] tracking-[-0.04em] [font-variation-settings:'wdth'_106]"
                        style={{ color: p.color }}
                      >
                        {p.name}
                        <PlanMark n={i + 1} color={p.color} className="text-[0.42em]" />
                        <span className="sr-only">: {p.what}</span>
                      </h2>,
                      <p key="t" className="mt-3 text-[clamp(1.2rem,0.95rem+0.85vw,1.65rem)] font-[520] leading-[1.15] tracking-[-0.02em] [text-wrap:balance] lg:mt-4">
                        {p.title}
                      </p>,
                      <p key="b" className="mt-2 text-[0.875rem] text-mute lg:mt-3">
                        {p.what} · {p.billing}
                      </p>,
                      <p key="f" className="mt-3 max-w-[44ch] text-[0.975rem] leading-[1.5] text-stone lg:mt-5 lg:text-[1.0625rem]">
                        {p.fit[size]}
                      </p>,
                      <ul key="a" className="mt-6 hidden space-y-2.5 text-[0.9375rem] text-stone lg:[@media(min-height:700px)]:block">
                        {p.adds.map((a, j) => (
                          <li key={a} className={`flex items-start gap-3 ${j === 0 && i > 0 ? "text-mute" : ""}`}>
                            <Tick color={p.color} />
                            {a}
                          </li>
                        ))}
                      </ul>,
                      <div key="c" className="mt-5 lg:mt-8">
                        <PillLink
                          href={planMail(site.email, p, size)}
                          label={`Ask about ${p.name}`}
                          variant="tint"
                          style={{ "--tint": p.color } as CSSProperties}
                          data-cursor="Write"
                          tabIndex={i === step ? 0 : -1}
                        />
                      </div>,
                    ].map((child, k) => (
                      <div
                        key={k}
                        className="transition-[opacity,translate] duration-700 ease-[var(--ease-expo)] group-data-[on=false]:-translate-y-2 group-data-[on=false]:opacity-0 group-data-[on=false]:duration-300"
                        style={{ transitionDelay: i === step ? `${120 + k * 55}ms` : "0ms" }}
                      >
                        {child}
                      </div>
                    ))}
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** a device on the stage: positioned and scaled by the stage, with an ink veil for receding */
function Part({ name, z, veil = true, children }: { name: PartId; z: number; veil?: boolean; children: ReactNode }) {
  return (
    <div data-part={name} className="invisible absolute left-0 top-0" style={{ zIndex: z }}>
      {children}
      {veil && <div data-veil="" className="pointer-events-none absolute inset-0 bg-ink opacity-0" />}
    </div>
  );
}

function Tick({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 20 20" className="mt-[0.2em] size-[1.05em] shrink-0" fill="none" aria-hidden="true" style={{ color }}>
      <circle cx="10" cy="10" r="9" stroke="currentColor" strokeOpacity="0.35" />
      <path d="m6 10.2 2.6 2.6L14 7.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
