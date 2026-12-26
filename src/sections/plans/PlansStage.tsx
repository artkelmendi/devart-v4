"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { scroll, scrollToTarget, scrollToY, scrollTop } from "@/lib/scroll";
import { onActive } from "@/lib/active";
import { LaptopMock } from "@/components/ui/LaptopMock";
import { PhoneMock } from "@/components/ui/PhoneMock";
import { PillLink } from "@/components/ui/PillLink";
import { CareLog } from "@/components/plans/CareLog";
import { Feed } from "@/components/plans/Feed";
import { ReelScreen } from "@/components/plans/Reel";
import { ShopSite } from "@/components/plans/ShopSite";
import { Strings } from "@/components/plans/Strings";
import { PlansHero, STEP, STEPS_BOX } from "@/components/plans/PlansHero";
import { PLAN_NAME, STRINGS_AT, StepFace } from "@/components/plans/StepFace";
import { placeSteps, STEPS_SCRIPT } from "@/components/plans/steps";
import { example, slug, type Size } from "@/content/plans";
import { fill, planMail } from "@/content/copy";
import { useLang } from "@/components/Lang";
import { onLang } from "@/lib/lang";

/**
 * Solo, Duo, Trio: the screen is one, two, then three panels, each in its plan's colour with the
 * thing it brings standing in it. One pinned screen inside a 460svh section, `t` in screens:
 *   0      the hero: the title, and the three panels as steps, with one, two and three strings
 *   → 1.1  Solo's step grows over everything and the shop's website rises into it
 *   → 2.2  a second panel pushes in with its Instagram: Duo
 *   → 3.3  a third with its videos: Trio
 * The plan's name lies across all of its panels, in front of them and behind the devices.
 * Every position is a plain function of `t` (`render`), so scrolling back, resizing and jumping
 * all land in the same place. On phones the panels stack and the last two share a row.
 * The devices show one example client, a made-up online perfume shop (labelled).
 */
const END = 3.6;
const REST = [1.1, 2.2, 3.3]; // where each plan stands still, and where its button scrolls to
const GROW = [0.06, 0.88];
const TO_DUO = [1.3, 1.98];
const TO_TRIO = [2.42, 3.08];

type R = { x: number; y: number; w: number; h: number };
type D = { x: number; y: number; w: number; r?: number };

const clamp = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
const span = (t: number, [a, b]: number[]) => clamp((t - a) / (b - a));
const inOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const out = (k: number) => 1 - (1 - k) ** 3;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixR = (a: R, b: R, k: number): R => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), w: mix(a.w, b.w, k), h: mix(a.h, b.h, k) });
const mixD = (a: D, b: D, k: number): D => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), w: mix(a.w, b.w, k), r: mix(a.r ?? 0, b.r ?? 0, k) });


export function PlansStage({ size }: { size: Size }) {
  const { c } = useLang();
  const plans = c.plans.list;
  const words = c.ui.plans;
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const flood = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const places = useRef<() => R[]>(() => []); // each plan's own panel, once its plan is on
  const [step, setStep] = useState(0);
  const [entered, setEntered] = useState(false);
  const [seen, setSeen] = useState(false);
  const [keys, setKeys] = useState(false); // someone is in the example shop with the keyboard

  useGSAP(
    () => {
      const sec = section.current!;
      const st = stage.current!;
      const box = area.current!;
      const q = gsap.utils.selector(st);
      const one = (s: string) => box.querySelector<HTMLElement>(s)!;
      const reduce = prefersReducedMotion();
      const panels = q<HTMLElement>("[data-panel]");
      const faces = q<HTMLElement>("[data-face]");
      const tags = q<HTMLElement>("[data-tag]");
      const gets = q<HTMLElement>("[data-gets]");
      const names = q<HTMLElement>("[data-name]");
      const letters = names.map((n) => [...n.querySelectorAll<HTMLElement>("[data-letter]")]);
      const parts = { laptop: one("[data-part=laptop]"), care: one("[data-part=care]"), feed: one("[data-part=feed]"), reel: one("[data-part=reel]") };
      const dock = one("[data-dock]");
      const hero0 = q<HTMLElement>("[data-hero]")[0];
      const shown = q<HTMLElement>("[data-step-name]")[0];

      /* ---------- where everything stands, for this screen ---------- */
      const measure = () => {
        // the hero's steps, just where the page already shows them
        const { W, H, wide, g, cw, face, pad, steps: hero } = placeSteps(st);

        const full: R = { x: 0, y: 0, w: W, h: H };
        const fs = Math.min(W * (wide ? 0.25 : 0.43), H * (wide ? 0.43 : 0.24));
        const b = H * 0.37; // phones: the seam between the first panel and the row under it
        const w1 = (W - g) * 0.6;
        const t1 = (W - 2 * g) * 0.38;
        const t2 = (W - 2 * g) * 0.31;
        const row = { y: b + g / 2, h: H - b - g / 2 };
        const half = (W - g) / 2;
        const duo: R[] = wide ? [{ x: 0, y: 0, w: w1, h: H }, { x: w1 + g, y: 0, w: W - g - w1, h: H }] : [{ x: 0, y: 0, w: W, h: b - g / 2 }, { x: 0, w: W, ...row }];
        const trio: R[] = wide
          ? [{ x: 0, y: 0, w: t1, h: H }, { x: t1 + g, y: 0, w: t2, h: H }, { x: t1 + t2 + 2 * g, y: 0, w: t2, h: H }]
          : [{ x: 0, y: 0, w: W, h: b - g / 2 }, { x: 0, w: half, ...row }, { x: half + g, w: half, ...row }];

        // names: centred across the plan's panels; on phones Duo and Trio lie over the seam
        const cap = fs * 0.35;
        const ny = wide ? [H * 0.29, H * 0.29, H * 0.29] : [H * 0.235, b, b];
        const under = ny.map((y) => y + cap);

        // devices
        const AL = parts.laptop.offsetHeight / Math.max(1, parts.laptop.offsetWidth) || 0.64;
        const AP = 2.074;
        const floor = H - dock.offsetHeight - (wide ? 14 : 10); // the dock's top edge
        const below = H + 40;
        const lap = (p: R, top: number, share: number, bottom: number): D => {
          const w = Math.min(p.w * share, (bottom - top) / AL);
          return { x: p.x + (p.w - w) / 2, y: top, w };
        };
        const laptop: D[] = wide
          ? [lap(full, under[0] - cap * 0.34, 0.52, floor + 12), lap(duo[0], under[1] - cap * 0.3, 0.76, floor + 12), lap(trio[0], under[2] - cap * 0.26, 0.84, floor + 12)]
          : [lap(full, under[0] - 14, 0.92, floor - 90), lap(duo[0], 58, 0.7, under[1] - 2 * cap + 8), lap(trio[0], 58, 0.7, under[2] - 2 * cap + 8)];
        const lapEnd = laptop[0].y + laptop[0].w * AL;
        const side = laptop[0].x + laptop[0].w;
        const care: D = wide
          ? { x: side + 24, y: mix(laptop[0].y, lapEnd, 0.36), w: Math.min(290, W - side - 48) }
          : { x: W - 14 - Math.min(230, W * 0.6), y: Math.min(lapEnd - 14, floor - parts.care.offsetHeight - 10), w: Math.min(230, W * 0.6) };
        const pw = (p: R, share: number, tall: number) => Math.min(p.w * share, (H * tall) / AP);
        const mid = (p: R, w: number) => p.x + (p.w - w) / 2;
        const f1 = wide ? pw(duo[1], 0.56, 0.72) : pw(duo[1], 0.46, 0.52);
        const f2 = wide ? pw(trio[1], 0.62, 0.6) : pw(trio[1], 0.66, 0.4);
        const r2 = wide ? pw(trio[2], 0.66, 0.66) : pw(trio[2], 0.7, 0.43);
        const feed: D[] = [
          wide ? { x: mid(duo[1], f1), y: H * 0.35, w: f1 } : { x: W - f1 - 18, y: under[1] - 30, w: f1 },
          wide ? { x: mid(trio[1], f2), y: H * 0.45, w: f2 } : { x: mid(trio[1], f2), y: under[2] + 42, w: f2 },
        ];
        const reel: D = wide ? { x: mid(trio[2], r2), y: H * 0.36, w: r2 } : { x: mid(trio[2], r2), y: under[2] + 42, w: r2 };

        box.style.setProperty("--fs", `${fs}px`);
        // phones: the lower panels' words start under the name that lies over the seam
        box.style.setProperty("--tag-top", `${wide ? pad : under[1] - row.y + 12}px`);
        // each device is laid out once, at its largest, then only moved and scaled
        const base = { laptop: Math.max(...laptop.map((d) => d.w)), care: care.w, feed: Math.max(f1, f2), reel: r2 };
        (Object.keys(base) as (keyof typeof base)[]).forEach((k) => (parts[k].style.width = `${base[k]}px`));
        const nameBox = names.map((n) => ({ w: n.offsetWidth, h: n.offsetHeight }));
        return { W, H, g, wide, cw, hero, full, duo, trio, ny, laptop, care, feed, reel, base, below, pad, nameBox, faceScale: face / fs };
      };

      /* ---------- draw one moment ---------- */
      const seenAs = new WeakMap<HTMLElement, boolean>();
      const show = (el: HTMLElement, on: boolean) => {
        if (seenAs.get(el) === on) return;
        seenAs.set(el, on);
        el.style.visibility = on ? "visible" : "hidden";
      };
      const setPanel = (i: number, r: R) => {
        const s = panels[i].style;
        s.left = `${r.x}px`;
        s.top = `${r.y}px`;
        s.width = `${r.w}px`;
        s.height = `${r.h}px`;
        show(panels[i], r.x < G.W && r.y < G.H);
      };
      // A device that isn't in yet waits just under the screen, visible: the browser draws it then,
      // while nothing moves, and not in the frame it comes up (that frame took a quarter second).
      const setPart = (k: keyof typeof parts, d: D, o = 1) => {
        show(parts[k], o > 0);
        parts[k].style.transform = `translate3d(${d.x}px,${d.y}px,0) rotate(${d.r ?? 0}deg) scale(${d.w / G.base[k]})`;
        if (k === "care") parts[k].style.opacity = String(o);
      };
      const fade = (el: HTMLElement, o: number) => {
        el.style.opacity = o.toFixed(3);
        show(el, o > 0.001);
      };
      const roll = (i: number, enter: number, leave: number) => {
        const on = enter > 0 && leave < 1;
        show(names[i], on);
        if (!on) return;
        letters[i].forEach((l, j) => {
          const a = out(clamp(enter * 1.5 - j * 0.14));
          const z = clamp(leave * 1.5 - j * 0.1) ** 2;
          l.style.transform = `translate3d(0,${((1 - a) * 108 - z * 108).toFixed(2)}%,0)`;
        });
      };

      let G = measure();
      const render = (t: number) => {
        const a = inOut(span(t, GROW));
        const kb = span(t, TO_DUO);
        const kc = span(t, TO_TRIO);
        const b = inOut(kb);
        const c = inOut(kc);
        const { W, H, g, wide, cw, hero, full, duo, trio, ny, laptop, care, feed, reel, below } = G;

        // panels: the first pushes the other two out as it grows; each later one pushes in
        const p1 = c > 0 ? mixR(duo[0], trio[0], c) : b > 0 ? mixR(full, duo[0], b) : mixR(hero[0], full, a);
        setPanel(0, p1);
        if (b > 0) setPanel(1, c > 0 ? mixR(duo[1], trio[1], c) : mixR(wide ? { ...duo[1], x: W + g } : { ...duo[1], y: H + g }, duo[1], b));
        else setPanel(1, { x: p1.x + p1.w + g, y: mix(hero[1].y, 0, a), w: cw, h: mix(hero[1].h, H, a) });
        if (c > 0) setPanel(2, mixR({ ...trio[2], x: W + g }, trio[2], c));
        else setPanel(2, { x: p1.x + p1.w + 2 * g + cw + (b > 0 ? W : 0), y: mix(hero[2].y, 0, a), w: cw, h: mix(hero[2].h, H, a) });

        show(hero0, a < 1); // covered by then, but it would show through the gaps
        faces.forEach((f) => fade(f, 1 - clamp(a * 6)));
        fade(tags[0], clamp((a - 0.6) * 2.5));
        [1, 2].forEach((i) => fade(tags[i], b > 0 ? 1 : 0));
        // phones: the lists make room as the panels get smaller
        gets.forEach((el, i) => fade(el, wide ? 1 : i === 0 ? 1 - clamp(b * 3) : i === 1 ? 1 - clamp(c * 3) : 0));

        // names: Solo's grows out of its step (the big one takes over from the step's own), then
        // they take turns
        show(shown, a === 0);
        const n0 = G.nameBox[0];
        const s = mix(G.faceScale, 1, a);
        names[0].parentElement!.style.transform = `translate3d(${mix(G.pad, (W - n0.w) / 2, a)}px,${mix(hero[0].y + G.pad, ny[0] - n0.h / 2, a)}px,0) scale(${s})`;
        [1, 2].forEach((i) => (names[i].parentElement!.style.transform = `translate3d(${(W - G.nameBox[i].w) / 2}px,${ny[i] - G.nameBox[i].h / 2}px,0)`));
        roll(0, a === 0 ? 0 : 1, clamp(kb * 1.5));
        roll(1, clamp((kb - 0.4) * 1.67), clamp(kc * 1.5));
        roll(2, clamp((kc - 0.4) * 1.67), 0);

        // devices
        const up = out(clamp((a - 0.25) / 0.75));
        setPart("laptop", c > 0 ? mixD(laptop[1], laptop[2], c) : b > 0 ? mixD(laptop[0], laptop[1], b) : mixD({ ...laptop[0], y: below }, laptop[0], up));
        setPart("care", { ...care, y: mix(below, care.y, out(clamp((a - 0.4) / 0.6))) + b * 80 }, 1 - clamp(b * 3));
        const inFeed = out(clamp((b - 0.15) / 0.85));
        setPart("feed", c > 0 ? mixD(feed[0], feed[1], c) : mixD({ ...feed[0], y: below, r: 9 }, feed[0], inFeed));
        setPart("reel", mixD({ ...reel, y: below, r: 9 }, reel, out(clamp((c - 0.15) / 0.85))));

        const d = out(clamp((a - 0.55) / 0.45));
        dock.style.transform = `translate3d(0,${(1 - d) * 140}px,0)`;
        show(dock, d > 0);
      };

      /* ---------- scroll ---------- */
      const at = { t: 0 };
      let cur = 0;
      let inside = false;
      const tell = (t: number) => {
        const s = t < (TO_DUO[0] + TO_DUO[1]) / 2 ? 0 : t < (TO_TRIO[0] + TO_TRIO[1]) / 2 ? 1 : 2;
        if (s !== cur) setStep((cur = s));
        const e = t > 0.5;
        if (e !== inside) setEntered((inside = e));
      };
      if (reduce) {
        // no scrub: the four scenes simply follow one another
        ScrollTrigger.create({
          trigger: sec,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            const t = self.progress * END;
            tell(t);
            at.t = t < 0.4 ? 0 : REST[cur];
            render(at.t);
          },
        });
      } else {
        gsap.to(at, {
          t: END,
          ease: "none",
          onUpdate: () => (render(at.t), tell(at.t)),
          scrollTrigger: { trigger: sec, start: "top top", end: "bottom bottom", scrub: 0.45, onRefresh: (self) => (trigger.current = self) },
        });
      }

      const again = () => {
        G = measure();
        render(at.t);
      };
      again();
      // a frame later: it resizes the devices, whose own observers would complain in the same one
      let soon = 0;
      const ro = new ResizeObserver(() => {
        cancelAnimationFrame(soon);
        soon = requestAnimationFrame(again);
      });
      ro.observe(box);
      document.fonts?.ready.then(again);
      const offLang = onLang(again); // the title and its line have other sizes now

      places.current = () => [G.full, G.duo[1], G.trio[2]];
      return () => {
        ro.disconnect();
        offLang();
        cancelAnimationFrame(soon);
      };
    },
    { scope: section },
  );

  // The way in is CSS, so it doesn't wait for this (globals.css, `data-enter`), except through a door
  // on the studio page: its colour covers the screen until the stage stands at that plan, then
  // shrinks into the plan's own panel.
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.enter !== "door") return;
    const i = Math.max(0, plans.findIndex((p) => `#${slug(p)}` === location.hash));
    const f = flood.current!;
    f.style.display = "block"; // ours now, whatever happens to the mark
    jump(i, true);
    ScrollTrigger.update();
    trigger.current?.getTween()?.progress(1); // be there, not on the way there
    const r = places.current()[i];
    const box = area.current!;
    const W = f.offsetWidth;
    const H = f.offsetHeight;
    const x = r.x + box.offsetLeft;
    const y = r.y + box.offsetTop;
    const end = `inset(${y}px ${W - x - r.w}px ${H - y - r.h}px ${x}px round ${parseFloat(getComputedStyle(box).borderRadius)}px)`;
    const tl = gsap
      .timeline({ delay: 0.12, onComplete: () => void (f.style.display = "none") })
      .fromTo(f, { clipPath: "inset(0px 0px 0px 0px round 0px)" }, { clipPath: end, duration: 0.8, ease: "expo.inOut" })
      .to(f, { opacity: 0, duration: 0.6, ease: "power2.inOut" }, 0.3);
    return () => void tl.kill();
    // once, on arrival
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // only run the demos while the stage can be seen
  useEffect(() => onActive(section.current!, setSeen), []);

  const jump = (i: number, now = false) => {
    const y = section.current!.getBoundingClientRect().top + scrollTop() + stage.current!.offsetHeight * REST[i];
    if (!now) scrollToTarget(y);
    else if (scroll.lenis) scroll.lenis.scrollTo(y, { immediate: true });
    else scrollToY(y);
  };

  // Tabbing into the shop: the browser scrolls to the far end of the pinned stage, where the laptop
  // is small. Go to the website plan instead, before that is painted.
  const hold = (on: boolean) => {
    setKeys(on);
    if (on && !keys) requestAnimationFrame(() => jump(0, true));
  };

  const live = seen && entered;
  return (
    <section ref={section} id="plans" aria-label={words.label} className="relative z-10 h-[460svh]">
      {/* where a link to one plan leads (/plans/#duo) */}
      {plans.map((p, i) => (
        <span key={p.id} id={slug(p)} className="absolute" style={{ top: `${REST[i] * 100}svh` }} />
      ))}
      {/* the signal starts where the stage ends */}
      <span data-signal-origin="" className="absolute bottom-0 [left:calc(var(--signal-x)*100%)] [--signal-x:0.955] lg:[--signal-x:0.5]" data-signal-spread="14" />

      <div ref={stage} className="sticky top-0 h-svh overflow-clip">
        <div className="shell absolute inset-0">
          <PlansHero />
        </div>

        {/* Clip, not hidden: tabbing to a device that waits under the screen would scroll a hidden box
            and leave everything in it shifted */}
        <div ref={area} data-steps="" data-tone="dark" className={STEPS_BOX}>
          {plans.map((p, i) => (
            <div
              key={p.id}
              data-panel={i}
              className={STEP}
              suppressHydrationWarning // STEPS_SCRIPT has placed it by then
              style={{ background: p.fill, left: `${i * 33.6}%`, width: "32.8%", top: `${64 - i * 12}%`, bottom: 0 } as CSSProperties}
            >
              {/* the step in the hero */}
              <button
                data-face=""
                type="button"
                onClick={() => jump(i)}
                aria-label={fill(words.show, { plan: `${p.name}: ${p.what}. ${p.title}` })}
                data-cursor={c.ui.cursor.open}
                className="absolute inset-0 text-left whitespace-normal outline-offset-[-8px]"
              >
                <StepFace p={p} i={i} strings={<Strings n={i + 1} phase={1.3 + i * 0.55} on={!entered} className={STRINGS_AT} />} />
              </button>
              {/* the panel's words once it is on the stage */}
              <div
                data-tag=""
                className="invisible absolute inset-x-[var(--pad)] flex items-start justify-between gap-x-4 gap-y-2 max-lg:data-[low=true]:flex-col"
                data-low={i > 0}
                style={{ top: i ? "var(--tag-top)" : "var(--pad)" }}
              >
                <p className="min-w-0 text-[1.125rem] font-[560] leading-tight tracking-[-0.02em] lg:text-[1.5rem]">
                  <span className="whitespace-nowrap">{i ? `+ ${p.word}` : p.word}</span>
                  {i === 0 && (
                    <span className="mt-1 block text-caption font-medium tracking-normal whitespace-nowrap opacity-75">
                      {words.example}
                      <span className="max-[379px]:hidden">{words.exampleWhat}</span>
                    </span>
                  )}
                </p>
                <ul data-gets="" className="shrink-0 text-label font-medium leading-[1.45] whitespace-nowrap lg:text-note">
                  {p.gets.map((x, n) => (
                    <li key={n}>{x}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}

          {/* the plan's name, across its panels */}
          {plans.map((p, i) => (
            <div key={p.id} data-still="" className="pointer-events-none absolute left-0 top-0" aria-hidden="true">
              <div className="origin-top-left">
                <div data-name={i} className={`${PLAN_NAME} flex w-max overflow-hidden pr-[0.06em] text-[length:var(--fs)] leading-[0.86] invisible`}>
                  {[...p.name].map((l, j) => (
                    <span key={j} data-letter="" className="block">
                      {l}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}

          {/* what each panel brings */}
          <Part name="laptop">
            <LaptopMock screens={[{ src: "plans-site", url: example.host, bar: "#ffffff", tone: "light", content: <ShopSite active={live && step === 0} held={keys} onHold={hold} /> }]} />
          </Part>
          <Part name="care">
            <CareLog active={live && step === 0} />
          </Part>
          <Part name="feed">
            <PhoneMock screens={[{ src: "plans-feed", url: "instagram.com", bar: "#ffffff", tone: "light", app: true, content: <Feed active={live && step >= 1} /> }]} className="rounded-[17.5%/8.44%]" />
          </Part>
          <Part name="reel">
            <PhoneMock screens={[{ src: "plans-reel", url: "instagram.com", bar: "#000000", tone: "dark", app: true, content: <ReelScreen active={live && step === 2} /> }]} className="rounded-[17.5%/8.44%]" />
          </Part>

          {/* the dock: which plan this is, in a line, and the way to ask for it */}
          <div className="pointer-events-none absolute inset-x-2 bottom-2 z-10 flex justify-center lg:bottom-3.5">
            <div
              data-dock=""
              className="pointer-events-auto invisible flex w-full max-w-[34rem] flex-col gap-2.5 rounded-[20px] bg-ink p-2 text-ivory [--focus:var(--color-accent)] lg:w-auto lg:max-w-none lg:flex-row lg:items-center lg:gap-7 lg:rounded-full lg:p-2.5"
            >
              <div className="grid px-2 pt-1 lg:order-2 lg:p-0">
                {plans.map((p, i) => (
                  <p
                    key={p.id}
                    aria-hidden={i !== step}
                    data-on={i === step}
                    className="text-note leading-tight whitespace-nowrap transition-[opacity,translate,visibility] duration-500 ease-[var(--ease-expo)] [grid-area:1/1] data-[on=false]:invisible data-[on=false]:translate-y-2 data-[on=false]:opacity-0 max-lg:flex max-lg:flex-wrap max-lg:gap-x-2"
                  >
                    <span className="block font-medium">{p.title}</span>
                    <span className="block text-caption text-stone lg:mt-0.5">{p.billing}</span>
                  </p>
                ))}
              </div>
              <div className="flex items-center justify-between lg:contents">
                <div role="group" aria-label={words.label} className="flex lg:order-1">
                  {plans.map((p, i) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => jump(i)}
                      aria-current={i === step ? "step" : undefined}
                      className="h-11 rounded-full px-3.5 text-note font-[560] transition-colors duration-500 lg:px-5"
                      style={i === step ? { background: p.fill, color: "var(--color-ink)" } : { color: "var(--color-stone)" }}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
                <div className="grid lg:order-3">
                  {plans.map((p, i) => (
                    <div key={p.id} data-on={i === step} className="transition-[opacity,visibility] duration-300 [grid-area:1/1] data-[on=false]:invisible data-[on=false]:opacity-0">
                      <PillLink
                        href={planMail(c, p, size)}
                        label={fill(words.askAbout, { name: p.name })}
                        variant="tint"
                        magnetic={false}
                        className="h-11! px-4! text-note! max-lg:hidden"
                        style={{ "--tint": p.fill } as CSSProperties}
                        data-cursor={c.ui.cursor.write}
                      />
                      <PillLink
                        href={planMail(c, p, size)}
                        label={words.askShort}
                        aria-label={fill(words.askAbout, { name: p.name })}
                        variant="tint"
                        magnetic={false}
                        className="h-11! px-4! text-note! lg:hidden"
                        style={{ "--tint": p.fill } as CSSProperties}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <script dangerouslySetInnerHTML={{ __html: STEPS_SCRIPT }} suppressHydrationWarning />
        <div ref={flood} data-flood="" className="absolute inset-0 z-40" aria-hidden="true" />
      </div>
    </section>
  );
}

/** Something standing on the stage, placed by `render`. Its own layer: without it the browser draws the whole device again at every angle and size. */
function Part({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div data-part={name} className="invisible absolute left-0 top-0 origin-top-left will-change-transform">
      {children}
    </div>
  );
}
