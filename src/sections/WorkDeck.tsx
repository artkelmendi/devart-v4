"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import {
  scroll,
  scroller,
  scrollTop,
  scrollToY,
  scrollSource,
} from "@/lib/scroll";
import { screenScroll } from "@/lib/screenScroll";
import { PhoneMock } from "@/components/ui/PhoneMock";
import { ArrowUpRight } from "@/components/ui/icons";
import { ClientLogo } from "@/components/ui/ClientLogo";
import { projects, phoneStrip } from "@/content/projects";

/**
 * Selected work on phones: every site on a real iPhone, side by side in a row you swipe. The
 * phone in the middle faces you; its neighbours turn in toward it, shrink and dim as they slide
 * out (all from the row's own scroll position, so the turn follows the finger). Under the row:
 * the clients' logos as a dial that turns with it (tap one to jump) and a hint, then the middle site's name, client, tags and a line on what was
 * built, crossfading as the row moves.
 * Nothing moves on its own (the user chose still phones): press and hold the middle phone and
 * it lifts and its page scrolls, as if under a thumb; let go and it glides back to the top.
 * Tapping a side phone brings it to the middle; tapping the middle one opens the site.
 * So nobody scrolls straight past after one site, the row pins (a sticky full-screen stage) and
 * scrolling the page carries it sideways through the next STEPS sites before the page moves on;
 * if the scroll stops between two sites, it settles on the nearer one. Reduced motion: no pin.
 * Captures: /work/mstrip (four iPhone screens per site, loaded two ahead of the middle).
 */
const HOLD = 230; // ms before a press counts as a hold
const SLOP = 8; // px a finger may wander before the press counts as a swipe
const STEPS = 3; // sites the page scroll carries the row through while it is pinned
const STEP_SVH = 60; // page scroll per site, in svh
const DIAL_IN = 12; // px: the dial's middle logo sits this far in, past the fade at its left edge
const DIAL_FADE = `linear-gradient(90deg, transparent 0, #000 ${DIAL_IN}px, #000 55%, transparent)`;

export function WorkDeck() {
  const root = useRef<HTMLDivElement>(null);
  const goTo = useRef<(i: number) => void>(() => {});

  useEffect(() => {
    const deck = root.current!;
    const track = deck.querySelector<HTMLElement>("[data-track]")!;
    const slides = Array.from(
      track.querySelectorAll<HTMLAnchorElement>("[data-slide]"),
    );
    const phones = slides.map((s) =>
      s.querySelector<HTMLElement>("[data-phone]")!,
    );
    const shades = slides.map((s) =>
      s.querySelector<HTMLElement>("[data-shade]")!,
    );
    const strips = slides.map((s) =>
      s.querySelector<HTMLImageElement>("[data-phone-strip]")!,
    );
    const infos = Array.from(deck.querySelectorAll<HTMLElement>("[data-info]"));
    const dots = Array.from(deck.querySelectorAll<HTMLElement>("[data-dot]"));
    const dial = deck.querySelector<HTMLElement>("[data-dial]")!;
    let dialX: number[] = [];
    const reduce = prefersReducedMotion();
    const players = strips.map((img) => screenScroll([img], { down: 6 }));
    const last = slides.length - 1;

    let c0 = 0; // the scrollLeft that centres the first phone
    let step = 1; // px from one phone to the next
    let cur = -1;
    let raf = 0;
    let near = false;

    // the middle phone and the two either side of it load first, then the rest as you swipe
    const load = () => {
      if (!near) return;
      for (let i = Math.max(0, cur - 2); i <= Math.min(last, cur + 2); i++)
        strips[i].loading = "eager";
    };

    const paint = () => {
      raf = 0;
      const pos = (track.scrollLeft - c0) / step;
      phones.forEach((ph, i) => {
        const d = i - pos;
        const far = Math.abs(d) > 2.2;
        ph.style.visibility = far ? "hidden" : "";
        if (far) return;
        const a = Math.min(Math.abs(d), 1);
        // dimmed under ink rather than faded, so the signal line behind never shows through
        shades[i].style.opacity = (0.7 * a).toFixed(3);
        if (reduce) return;
        // turned in toward the middle (inner edge away), a little lower and smaller
        const turn = Math.max(-34, Math.min(34, -d * 30));
        ph.style.transform = `perspective(1100px) translateY(${(a * 4).toFixed(2)}%) rotateY(${turn.toFixed(2)}deg) scale(${(1 - 0.15 * a).toFixed(4)})`;
      });
      // the dial turns with the row, so the logo of the phone in the middle stays at its left
      const p = Math.max(0, Math.min(last, pos));
      const lo = Math.floor(p);
      const x = dialX.length ? dialX[lo] + ((dialX[Math.min(last, lo + 1)] ?? 0) - dialX[lo]) * (p - lo) : 0;
      dial.style.transform = `translate3d(${(DIAL_IN - x).toFixed(1)}px,0,0)`;
      const n = Math.max(0, Math.min(last, Math.round(pos)));
      if (n === cur) return;
      cur = n;
      infos.forEach((el, i) => el.toggleAttribute("data-on", i === n));
      dots.forEach((el, i) => {
        el.toggleAttribute("data-on", i === n);
        if (i === n) el.setAttribute("aria-current", "true");
        else el.removeAttribute("aria-current");
      });
      load();
    };

    const measure = () => {
      dialX = dots.map((d) => d.offsetLeft);
      step = slides[1].offsetLeft - slides[0].offsetLeft || 1;
      c0 =
        slides[0].offsetLeft +
        slides[0].offsetWidth / 2 -
        track.clientWidth / 2;
      paint();
    };
    const at = () => (track.scrollLeft - c0) / step;
    const go = (i: number) =>
      track.scrollTo({
        left: c0 + i * step,
        behavior: reduce ? "auto" : "smooth",
      });
    goTo.current = go;

    const onScroll = () => {
      raf ||= requestAnimationFrame(paint);
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    measure();

    /* ------------ pinned: scrolling the page carries the row through the first sites ------------ */
    const pin = deck.querySelector<HTMLElement>("[data-pin]")!;
    const stage = deck.querySelector<HTMLElement>("[data-stage]")!;
    let pinTop = 0; // page scroll at which the stage sticks
    let stepLen = 1; // px of page scroll per site
    let driven = 0; // how far the page has carried the row, in sites (0..STEPS)
    let settle = 0;
    let fingers = 0;
    let rest = 0; // the site the page last came to rest on
    const drive = () =>
      Math.max(0, Math.min(STEPS, (scrollTop() - pinTop) / stepLen));
    const between = (d: number) =>
      d > 0 && d < STEPS && Math.abs(d - Math.round(d)) > 0.002;
    const measurePin = () => {
      pinTop = pin.getBoundingClientRect().top + scrollTop();
      stepLen = Math.max(1, (pin.offsetHeight - stage.offsetHeight) / STEPS);
    };

    // move the row with the page: the sites the visitor swiped to themselves stay added on top
    const onPage = () => {
      const d = drive();
      if (d !== driven) {
        const base = Math.round(at() - driven);
        driven = d;
        // the row's own snapping would fight a row that is moving with the page
        track.style.scrollSnapType = between(d) ? "none" : "";
        track.scrollLeft = c0 + Math.max(0, Math.min(last, base + d)) * step;
      }
      clearTimeout(settle);
      if (between(d)) settle = window.setTimeout(land, 160);
      else rest = Math.round(d);
    };
    // the scroll stopped between two sites: glide on to the next one if it moved a fifth of the
    // way there, otherwise back
    const land = () => {
      if (fingers) return; // touchend tries again
      const d = drive();
      if (!between(d)) return;
      const lo = Math.floor(d);
      const to = d > rest ? lo + (d - lo > 0.2 ? 1 : 0) : lo + (d - lo > 0.8 ? 1 : 0);
      const y = pinTop + to * stepLen;
      if (scroll.lenis) scroll.lenis.scrollTo(y, { duration: 0.7 });
      else scrollToY(y, true);
    };
    const touchDown = (e: TouchEvent) => {
      fingers = e.touches.length;
      clearTimeout(settle);
    };
    const touchUp = (e: TouchEvent) => {
      fingers = e.touches.length;
      clearTimeout(settle);
      if (!fingers && between(drive())) settle = window.setTimeout(land, 160);
    };

    const page = scrollSource();
    const pageRo = new ResizeObserver(measurePin);
    if (!reduce) {
      pageRo.observe(pin);
      pageRo.observe(document.querySelector("main") ?? document.body);
      measurePin();
      driven = drive();
      track.scrollLeft = c0 + Math.min(last, Math.round(driven)) * step;
      page.addEventListener("scroll", onPage, { passive: true });
      page.addEventListener("touchstart", touchDown as EventListener, {
        passive: true,
      });
      page.addEventListener("touchend", touchUp as EventListener, {
        passive: true,
      });
      page.addEventListener("touchcancel", touchUp as EventListener, {
        passive: true,
      });
    }

    // on phones the page scrolls inside #scroller, so watch against it for the margin to work
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near = true;
        load();
        io.disconnect();
      },
      { root: scroller(), rootMargin: "120% 0px" },
    );
    io.observe(deck);

    /* ---------------------- hold the middle phone to scroll it ---------------------- */
    let timer = 0;
    let held = -1;
    let sx = 0;
    let sy = 0;
    let swallow = false; // the click that ends a hold must not open the site
    let touchy = false; // last press was a finger or pen, not a mouse

    const release = () => {
      clearTimeout(timer);
      timer = 0;
      if (held < 0) return;
      slides[held].removeAttribute("data-held");
      players[held].stop();
      held = -1;
    };

    const offs: (() => void)[] = [];
    const on = <K extends keyof HTMLElementEventMap>(
      el: HTMLElement,
      type: K,
      fn: (e: HTMLElementEventMap[K]) => void,
      opts?: AddEventListenerOptions,
    ) => {
      el.addEventListener(type, fn, opts);
      offs.push(() => el.removeEventListener(type, fn, opts));
    };

    slides.forEach((slide, i) => {
      on(slide, "pointerdown", (e) => {
        swallow = false;
        touchy = e.pointerType !== "mouse";
        if (reduce || i !== cur || e.button !== 0) return;
        sx = e.clientX;
        sy = e.clientY;
        clearTimeout(timer);
        timer = window.setTimeout(() => {
          timer = 0;
          held = i;
          swallow = true;
          slide.setAttribute("data-held", "");
          players[i].play();
        }, HOLD);
      });
      on(slide, "pointermove", (e) => {
        if (timer && Math.hypot(e.clientX - sx, e.clientY - sy) > SLOP) {
          clearTimeout(timer);
          timer = 0;
        }
      });
      on(slide, "pointerup", release);
      on(slide, "pointercancel", release);
      on(slide, "pointerleave", (e) => e.pointerType === "mouse" && release());
      // while held, the finger rests on the phone: neither the page nor the row moves under it
      on(
        slide,
        "touchmove",
        (e) => held === i && e.cancelable && e.preventDefault(),
        { passive: false },
      );
      // a long press opens no link preview or image menu
      on(slide, "contextmenu", (e) => touchy && e.preventDefault());
      on(slide, "click", (e) => {
        if (swallow) {
          e.preventDefault();
          swallow = false;
        } else if (i !== cur) {
          e.preventDefault();
          go(i);
        }
      });
    });

    return () => {
      release();
      cancelAnimationFrame(raf);
      track.removeEventListener("scroll", onScroll);
      ro.disconnect();
      clearTimeout(settle);
      pageRo.disconnect();
      page.removeEventListener("scroll", onPage);
      page.removeEventListener("touchstart", touchDown as EventListener);
      page.removeEventListener("touchend", touchUp as EventListener);
      page.removeEventListener("touchcancel", touchUp as EventListener);
      io.disconnect();
      offs.forEach((off) => off());
    };
  }, []);

  return (
    <div
      ref={root}
      className="mt-[clamp(1.5rem,6vw,2.5rem)] md:hidden"
      data-signal="0.955"
      data-signal-at="1"
      data-signal-spread="12"
    >
      {/* tall enough for the stage to stay pinned while the page scroll walks the row STEPS sites */}
      <div
        data-pin=""
        className="relative h-[var(--pin-h)] motion-reduce:h-auto"
        style={{ "--pin-h": `${100 + STEPS * STEP_SVH}svh` } as CSSProperties}
      >
        {/* the stage: one screen tall, so the phone, the dots and the caption all fit while pinned */}
        <div
          data-stage=""
          className="sticky top-0 flex h-svh flex-col justify-center [--phone-w:min(54vw,max(7.5rem,calc((100svh_-_18.5rem)/2.074)))] motion-reduce:static motion-reduce:h-auto motion-reduce:[--phone-w:min(54vw,34svh)]"
        >
          {/* the row: full-bleed, the first and last phones can still reach the middle */}
          <div
            data-track=""
            aria-hidden="true"
            className="relative -mx-[var(--gutter)] flex snap-x snap-mandatory gap-[var(--deck-gap)] overflow-x-auto overscroll-x-contain py-7 [--deck-gap:0.75rem] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <span
              className="shrink-0"
              style={{
                width: "calc(50vw - var(--phone-w) / 2 - var(--deck-gap))",
              }}
            />
            {projects.map((p) => (
              <a
                key={p.slug}
                data-slide=""
                href={p.url}
                target="_blank"
                rel="noreferrer"
                tabIndex={-1}
                draggable={false}
                className="group/slide block w-[var(--phone-w)] shrink-0 snap-center select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]"
              >
                <div data-phone="">
                  <div className="relative transition-transform duration-700 [transition-timing-function:var(--ease-expo)] group-data-held/slide:scale-[1.045]">
                    <PhoneMock
                      screens={[phoneStrip(p)]}
                      className="rounded-[17.5%/8.44%] shadow-[0_30px_50px_-24px_rgba(0,0,0,0.95)]"
                    />
                    <span
                      data-shade=""
                      className="pointer-events-none absolute inset-y-0 -inset-x-[1.5%] rounded-[17.5%/8.44%] bg-ink opacity-0"
                    />
                  </div>
                </div>
              </a>
            ))}
            <span
              className="shrink-0"
              style={{
                width: "calc(50vw - var(--phone-w) / 2 - var(--deck-gap))",
              }}
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            {/* the clients' logos are the row's dial: it turns with the phones, the middle site's
                logo bright at the left; tap one to jump there */}
            <div
              className="relative -ml-3 h-10 min-w-0 flex-1 overflow-hidden"
              style={{ maskImage: DIAL_FADE, WebkitMaskImage: DIAL_FADE }}
            >
              <div data-dial="" className="absolute inset-y-0 left-0 flex items-center gap-7">
                {projects.map((p, i) => (
                  <button
                    key={p.slug}
                    type="button"
                    data-dot=""
                    data-on={i === 0 ? "" : undefined}
                    aria-current={i === 0 ? "true" : undefined}
                    aria-label={`Show ${p.name}`}
                    onClick={() => goTo.current(i)}
                    className="grid h-10 shrink-0 place-items-center text-ivory/35 transition-colors duration-500 data-on:text-ivory"
                  >
                    <ClientLogo p={p} size="1.1rem" />
                  </button>
                ))}
              </div>
            </div>
            <p className="shrink-0 text-[0.8125rem] text-mute">Hold to scroll</p>
          </div>

          {/* the middle site's details: all stacked in one cell so the height never jumps */}
          <div className="mt-4 grid">
            {projects.map((p, i) => (
              <div
                key={p.slug}
                data-info=""
                data-on={i === 0 ? "" : undefined}
                className="invisible translate-y-2 opacity-0 transition-[opacity,translate,visibility] duration-300 [grid-area:1/1] [transition-timing-function:var(--ease-expo)] data-on:visible data-on:translate-y-0 data-on:opacity-100 data-on:duration-700"
              >
                <a
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-block"
                >
                  <h3
                    className="font-[540] leading-[1] tracking-[-0.03em]"
                    style={{
                      fontSize: "clamp(1.75rem, 1rem + 2vw, 3rem)",
                      fontVariationSettings: '"wdth" 106',
                    }}
                  >
                    {p.name}
                    <ArrowUpRight className="ml-2 inline size-[0.55em] -translate-y-[0.1em] opacity-60" />
                  </h3>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
                <p className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[0.875rem]">
                  <span className="text-ivory/85">{p.client}</span>
                  <span className="font-mono text-[0.72rem] uppercase tracking-[0.06em] text-mute">
                    {p.tags.join(" · ")}
                  </span>
                </p>
                <p className="mt-3 max-w-[48ch] text-[0.95rem] leading-snug text-stone">
                  {p.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
