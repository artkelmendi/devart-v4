"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { screenScroll } from "@/lib/screenScroll";
import { TextReveal } from "@/components/motion/TextReveal";
import { ArrowUpRight } from "@/components/ui/icons";
import { PhoneMock } from "@/components/ui/PhoneMock";
import { ClientLogo } from "@/components/ui/ClientLogo";
import { scrollToTarget, scroller } from "@/lib/scroll";
import { asset } from "@/lib/asset";
import { phoneStrip, type Project } from "@/content/projects";
import { fill, withCount } from "@/content/copy";
import { useLang } from "@/components/Lang";
import { WorkDeck } from "./WorkDeck";
import { WorkYours } from "./WorkYours";

/**
 * Work: every site in full. Each one is its whole 16:10 screen, resting on its hero; hover
 * one (or tab to it) and its page starts scrolling inside the screen (a four-screen capture
 * moved by a transform, not a video), while an iPhone showing the same site rises at the
 * screen's corner and scrolls with it; on leave both glide back up and the phone sinks away.
 * Few people hover (and touch screens can't), so as you scroll one screen at a time, picked at
 * random from those in view, reads itself (its page scrolls, the phone stays down); when it
 * leaves the view another one in view takes over. Hovering a screen plays that one instead
 * (user, 2026-12-12: "make one of these scroll randomly while scrolling").
 * Each screen stands up as it comes in from below, like a lid being opened (scrubbed).
 * The last screen is empty: it is the visitor's, and leads to the plans (WorkYours).
 * Below each screen: the name in wide type, the client and tags, and a line on what was built.
 * Two staggered columns on desktop, two even columns on tablets. Hovering a site brings it
 * forward and steps the rest back. Phones get their own swipeable row of iPhones (WorkDeck).
 * Under the intro, the clients' logos as an index (tablet and desktop): hover one to pick its
 * site out of the grid (the rest step back), click it to go there; the last place is the
 * visitor's here too. On phones the logos are the row's dial instead (WorkDeck).
 * Captures: /work/scroll (desktop), /work/mstrip (phone, loaded on the first hover).
 */

const INDEX_LINK =
  "inline-grid h-14 items-center text-ivory/45 transition-colors duration-300 hover:text-ivory focus-visible:text-ivory";

export function Work() {
  const { c } = useLang();
  const { projects } = c;
  const { work } = c.ui;
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);

  // a logo in the index picks its site out of the grid, as hovering the site itself would
  const pick = (slug: string | null) => {
    const ol = list.current;
    if (!ol) return;
    ol.toggleAttribute("data-pick", slug !== null);
    ol.querySelectorAll<HTMLElement>(":scope > li").forEach((li) => li.toggleAttribute("data-picked", li.dataset.slug === slug));
  };
  const goTo = (slug: string) => {
    const li = list.current?.querySelector<HTMLElement>(`[data-slug="${slug}"]`);
    if (li) scrollToTarget(li, -Math.max(96, (window.innerHeight - li.offsetHeight) / 2));
  };

  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      if (reduce) return;
      const hover = !window.matchMedia("(hover: none)").matches;
      const offs: (() => void)[] = [];

      /* ---- the screens stand up as they come in ---- */
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        gsap.utils.toArray<HTMLElement>("[data-lid]", root.current).forEach((lid) => {
          gsap.fromTo(
            lid,
            { rotateX: 24, scale: 0.9, transformPerspective: 1300, transformOrigin: "50% 100%" },
            { rotateX: 0, scale: 1, ease: "power1.out", scrollTrigger: { trigger: lid.closest("li"), start: "top bottom", end: "top 52%", scrub: true } },
          );
        });
      });

      /* ---- the tour: one screen in view at a time plays on its own ---- */
      type Tour = { li: Element; play: () => void; stop: () => void };
      const tours: Tour[] = [];
      const seen = new Set<Element>();
      let on: Tour | null = null; // the one playing on its own
      let held: Tour | null = null; // the one under the pointer
      let lastLi: Element | null = null;
      const pickNext = () => {
        if (held) return;
        if (on && seen.has(on.li)) return;
        on?.stop();
        on = null;
        const pool = tours.filter((t) => seen.has(t.li));
        const fresh = pool.filter((t) => t.li !== lastLi);
        const from = fresh.length ? fresh : pool;
        if (!from.length) return;
        on = from[Math.floor(Math.random() * from.length)];
        lastLi = on.li;
        on.play();
      };
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
          pickNext();
        },
        // "in view": its screen well inside the middle of the window
        { root: scroller(), rootMargin: "-18% 0px -18% 0px", threshold: 0.6 },
      );
      offs.push(() => io.disconnect());

      gsap.utils.toArray<HTMLElement>("[data-screen]", root.current).forEach((screen) => {
        const link = screen.closest("a")!;
        const phone = link.querySelector<HTMLImageElement>("[data-phone-strip]");
        // the phone's capture loads on the first hover, not with the page
        const wake = () => {
          if (phone?.dataset.src && !phone.src) phone.src = phone.dataset.src;
        };
        const p = screenScroll(phone ? [screen.querySelector("img")!, phone] : [screen.querySelector("img")!]);
        const tour: Tour = { li: screen, play: p.play, stop: p.stop };
        tours.push(tour);
        io.observe(screen);
        // hovering (or tabbing to) a screen plays that one; the tour picks up again after
        const play = () => {
          wake();
          if (on && on !== tour) on.stop();
          on = null;
          held = tour;
          p.play();
        };
        const leave = () => {
          if (held !== tour) return;
          held = null;
          p.stop();
          pickNext();
        };
        const enter = (e: PointerEvent) => e.pointerType === "mouse" && play();
        const focus = () => link.matches(":focus-visible") && play();
        if (hover) {
          link.addEventListener("pointerenter", enter);
          link.addEventListener("pointerleave", leave);
        }
        link.addEventListener("focus", focus);
        link.addEventListener("blur", leave);
        offs.push(() => {
          p.stop();
          link.removeEventListener("pointerenter", enter);
          link.removeEventListener("pointerleave", leave);
          link.removeEventListener("focus", focus);
          link.removeEventListener("blur", leave);
        });
      });
      return () => offs.forEach((off) => off());
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="work"
      className="relative z-10 pb-[var(--section-y)]"
    >
      {/* the signal runs straight down the middle: between the heading and the intro, then the
          gap between the two columns; on phones, down the right margin */}
      <div
        className="shell pt-[var(--section-y)] [--signal-x:0.955] md:[--signal-x:0.5]"
        data-signal="0.5"
        data-signal-at="0"
        data-signal-spread="12"
      >
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <TextReveal as="h2" className="type-h2 md:col-span-6">
            {work.title}
          </TextReveal>
          <TextReveal
            as="p"
            className="max-w-[38ch] text-stone md:col-span-5 md:col-start-8 md:justify-self-end"
            delay={0.1}
          >
            {withCount(c, work.lead)}
          </TextReveal>
        </div>

        {/* the clients as an index, in two halves either side of the signal line, in even columns:
            two a side on tablets, three on desktop */}
        <div className="mt-[clamp(2.5rem,5vw,4.5rem)] hidden grid-cols-2 gap-x-6 md:grid lg:gap-x-[clamp(3rem,6vw,6rem)]">
          {[projects.slice(0, Math.ceil(projects.length / 2)), projects.slice(Math.ceil(projects.length / 2))].map((half, k) => (
            <ul key={k} className="grid grid-cols-2 items-center gap-x-4 gap-y-1 lg:grid-cols-3">
              {half.map((p) => (
                <li key={p.slug}>
                  <a
                    href={`#work-${p.slug}`}
                    aria-label={fill(work.inList, { name: p.name })}
                    data-cursor={c.ui.cursor.view}
                    onPointerEnter={(e) => e.pointerType === "mouse" && pick(p.slug)}
                    onPointerLeave={() => pick(null)}
                    onFocus={() => pick(p.slug)}
                    onBlur={() => pick(null)}
                    onClick={(e) => {
                      e.preventDefault();
                      goTo(p.slug);
                    }}
                    className={INDEX_LINK}
                  >
                    <ClientLogo p={p} size="clamp(1.05rem, 0.7rem + 0.7vw, 1.4rem)" />
                  </a>
                </li>
              ))}
              {k === 1 && (
                <li>
                  <a
                    href="#work-yours"
                    aria-label={work.yourLogoLabel}
                    data-cursor={c.ui.cursor.view}
                    onPointerEnter={(e) => e.pointerType === "mouse" && pick("yours")}
                    onPointerLeave={() => pick(null)}
                    onFocus={() => pick("yours")}
                    onBlur={() => pick(null)}
                    onClick={(e) => {
                      e.preventDefault();
                      goTo("yours");
                    }}
                    className={`${INDEX_LINK} font-[560] leading-none tracking-[-0.03em] whitespace-nowrap`}
                    style={{ fontSize: "clamp(1.05rem, 0.7rem + 0.7vw, 1.4rem)", fontVariationSettings: '"wdth" 106' }}
                  >
                    <span>
                      {work.yourLogo}
                      <span className="ml-[0.08em] inline-block h-[0.9em] w-[0.07em] translate-y-[0.12em] animate-[caret_1.1s_steps(1)_infinite] bg-current motion-reduce:animate-none" />
                    </span>
                  </a>
                </li>
              )}
            </ul>
          ))}
        </div>

        <WorkDeck />

        <ol
          ref={list}
          className="group/list mt-[clamp(2.5rem,5vw,4.5rem)] hidden gap-x-6 gap-y-16 md:grid md:grid-cols-2 lg:gap-x-[clamp(3rem,6vw,6rem)] lg:gap-y-24 lg:pb-[14vw]"
          data-signal="0.5"
          data-signal-at="1"
          data-signal-spread="12"
        >
          {projects.map((p) => (
            <Item key={p.slug} p={p} />
          ))}
          <WorkYours />
        </ol>
      </div>
    </section>
  );
}

function Item({ p }: { p: Project }) {
  const { ui } = useLang().c;
  return (
    // the right column sits lower, so the two columns read as a staggered spread, not a card grid
    <li
      id={`work-${p.slug}`}
      data-slug={p.slug}
      className="transition-opacity duration-500 lg:group-hover/list:opacity-45 lg:group-data-pick/list:opacity-45 lg:hover:opacity-100! lg:data-picked:opacity-100! lg:even:translate-y-[38%]"
    >
      <a
        href={p.url}
        target="_blank"
        rel="noreferrer"
        data-cursor={ui.cursor.visit}
        className="group block"
      >
        <div data-lid="" className="relative">
          <div
            data-screen=""
            className="relative aspect-[16/10] overflow-hidden rounded-[12px] bg-ink-2 ring-1 ring-ivory/10 transition-[box-shadow,translate] duration-700 [transition-timing-function:var(--ease-expo)] group-hover:-translate-y-1.5 group-hover:shadow-[0_34px_60px_-24px_var(--shadow-deep)] group-hover:ring-ivory/25"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset(`/work/scroll/${p.slug}.webp`)}
              alt={fill(ui.work.page, { name: p.name })}
              loading="lazy"
              decoding="async"
              className="absolute inset-x-0 top-0 block h-auto w-full max-w-none"
              style={{ aspectRatio: `1440 / ${900 * (p.tall?.[0] ?? 4)}` }}
            />
          </div>

          {/* the same site on a phone: rises at the corner on hover and scrolls with the screen */}
          <div
            aria-hidden="true"
            className="pointer-events-none invisible absolute -right-[3.5%] -bottom-[7%] z-10 w-[21%] origin-bottom translate-y-[14%] rotate-[5deg] opacity-0 transition-[opacity,translate,rotate,visibility] duration-300 ease-out group-hover:visible group-hover:-translate-y-1.5 group-hover:rotate-0 group-hover:opacity-100 group-hover:delay-100 group-hover:duration-[900ms] group-hover:[transition-timing-function:var(--ease-expo)] group-focus-visible:visible group-focus-visible:-translate-y-1.5 group-focus-visible:rotate-0 group-focus-visible:opacity-100 motion-reduce:translate-y-0 motion-reduce:rotate-0"
          >
            <PhoneMock
              screens={[{ ...phoneStrip(p), defer: true }]}
              className="rounded-[17.5%/8.44%] shadow-[0_28px_44px_-18px_var(--shadow-deep)]"
            />
          </div>
        </div>

        <h3
          className="mt-6 font-[540] leading-[1] tracking-[-0.03em]"
          style={{
            fontSize: "clamp(1.75rem, 1rem + 2vw, 3rem)",
            fontVariationSettings: '"wdth" 106',
          }}
        >
          {p.name}
          <ArrowUpRight className="ml-2 inline size-[0.55em] -translate-y-[0.1em] opacity-40 transition duration-500 group-hover:-translate-y-[0.25em] group-hover:translate-x-1 group-hover:opacity-100" />
        </h3>
        <p className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-label">
          <span className="text-ivory/85">{p.client}</span>
          <span className="font-mono text-micro uppercase tracking-[0.06em] text-mute">
            {p.tags.join(" · ")}
          </span>
        </p>
        <p className="mt-3 max-w-[48ch] text-note leading-snug text-stone">
          {p.summary}
        </p>
        <span className="sr-only">{ui.newTab}</span>
      </a>
    </li>
  );
}
