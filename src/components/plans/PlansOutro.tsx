"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useLang } from "@/components/Lang";
import { slug } from "@/content/plans";
import { ARRIVING } from "@/components/plans/arrive";
import { PlansHero, STEP, STEPS_BOX } from "@/components/plans/PlansHero";
import { StepFace } from "@/components/plans/StepFace";
import { placeSteps } from "@/components/plans/steps";
import { doors } from "@/components/plans/doors";

/**
 * The studio page's ways into the plans (mounted on the index only). The browser keeps showing the
 * last picture of this page until the plans page paints, and that page opens on the same picture
 * (see ENTER_SCRIPT), so the two read as one move and nothing is ever seen loading:
 *   any link to /plans/ (nav, menu, the visitor's work screen, button): an ice ring opens from where you clicked
 *     with ink right behind it, and on the ink the plans page's whole top builds itself: its title,
 *     its line and the three steps, placed by the same code (placeSteps);
 *   a door (PlansDoors): it swings open, you walk through, and its colour fills the screen.
 * The plans page is fetched (its HTML, scripts and pictures) once the doors are near, or as soon as
 * a link to it is pointed at or pressed.
 * Modified clicks (new tab, etc.) are left alone; coming back with the browser's back button
 * puts the studio page back as it was.
 */
export function PlansOutro() {
  const { c, href: to } = useLang();
  const plans = c.plans.list;
  const there = to("/plans/");
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const flood = q<HTMLElement>("[data-through]")[0];
    const page = q("[data-ring], [data-ink]");
    const target = new URL(there, location.href).pathname;
    let busy = false;
    let warmed = false;
    let tl: gsap.core.Timeline | null = null;
    let undo = () => {};

    // fetch the plans page and ask for what it will need, so arriving there is quick
    const warm = () => {
      if (warmed) return;
      warmed = true;
      fetch(target, { credentials: "same-origin" })
        .then((r) => r.text())
        .then((html) => {
          const have = new Set(Array.from(document.querySelectorAll("script[src], link[href]"), (n) => n.getAttribute("src") ?? n.getAttribute("href")));
          for (const [, url] of html.matchAll(/(?:src|href)="([^"]+\.(?:js|css|woff2|webp))"/g)) {
            if (have.has(url)) continue;
            have.add(url);
            const l = document.createElement("link");
            l.rel = "prefetch";
            l.href = url;
            document.head.appendChild(l);
          }
        })
        .catch(() => {});
    };
    // the doors are coming up: get it now, before anyone presses
    const row = document.querySelector("[data-doors]");
    const near = new IntersectionObserver(([e]) => e.isIntersecting && (warm(), near.disconnect()), { root: null, rootMargin: "100% 0px" });
    if (row) near.observe(row);

    const reset = () => {
      tl?.kill();
      undo();
      undo = () => {};
      busy = false;
      gsap.set(el, { autoAlpha: 0 });
      gsap.set([...page, flood], { clearProps: "clipPath,opacity,visibility" });
    };

    const leave = (href: string, as: string) => {
      busy = true;
      try {
        sessionStorage.setItem(ARRIVING, as);
      } catch {}
      return () => location.assign(href);
    };

    const ring = (href: string, x: number, y: number) => {
      const go = leave(href, "1");
      gsap.set(el, { autoAlpha: 1 });
      gsap.set(flood, { autoAlpha: 0 });
      placeSteps(el);
      if (prefersReducedMotion()) {
        gsap.set(q("[data-ring]"), { autoAlpha: 0 });
        gsap.set(q("[data-ink]"), { clipPath: "none" });
        tl = gsap.timeline({ onComplete: go }).fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 });
        return;
      }
      const at = (r: string) => `circle(${r} at ${x}px ${y}px)`;
      tl = gsap
        .timeline()
        .fromTo(q("[data-ring]"), { clipPath: at("0%") }, { clipPath: at("150%"), duration: 0.7, ease: "expo.inOut" }, 0)
        .fromTo(q("[data-ink]"), { clipPath: at("0%") }, { clipPath: at("150%"), duration: 0.7, ease: "expo.inOut" }, 0.07)
        .fromTo(q("[data-line]"), { yPercent: 115 }, { yPercent: 0, duration: 0.75, stagger: 0.05, ease: "expo.out" }, 0.32)
        .fromTo(q("[data-title-dot]"), { scale: 0 }, { scale: 1, duration: 0.4, ease: "back.out(3)" }, 0.66)
        .fromTo(q("[data-hero-copy] > *"), { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: "expo.out" }, 0.44)
        .fromTo(q("[data-panel]"), { yPercent: 108 }, { yPercent: 0, duration: 0.8, stagger: 0.07, ease: "expo.out" }, 0.36)
        .call(go, [], 1.06);
    };

    // through a door: the row of doors comes at you around this one's doorway, and the colour in the
    // doorway grows with it until there is nothing else
    const through = (href: string, i: number, a: HTMLElement) => {
      const go = leave(href, slug(plans[i]));
      const row = a.closest<HTMLElement>("[data-doors]")!;
      const copy = document.querySelector("[data-doors-copy]");
      const f = a.querySelector("[data-doorway]")!.getBoundingClientRect();
      const r = row.getBoundingClientRect();
      const radius = parseFloat(getComputedStyle(a.querySelector("[data-doorway]")!).borderTopLeftRadius);
      const cx = f.left + f.width / 2;
      const cy = f.top + f.height / 2;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const most = Math.max(vw / f.width, vh / f.height) * 1.2;
      gsap.set(el, { autoAlpha: 1 });
      gsap.set(page, { autoAlpha: 0 });
      flood.style.background = plans[i].fill;
      row.style.transformOrigin = `${cx - r.left}px ${cy - r.top}px`;
      row.style.zIndex = "40";
      const walk = { p: 0 };
      const draw = () => {
        const s = most ** walk.p;
        const k = (s - 1) / (most - 1); // how far the doorway has moved to the middle of the screen
        const x = cx + (vw / 2 - cx) * k;
        const y = cy + (vh / 2 - cy) * k;
        row.style.transform = `translate(${x - cx}px,${y - cy}px) scale(${s})`;
        const [w, h] = [(f.width / 2) * s, (f.height / 2) * s];
        const c = radius * s * (1 - k);
        flood.style.clipPath = `inset(${Math.max(0, y - h)}px ${Math.max(0, vw - x - w)}px ${Math.max(0, vh - y - h)}px ${Math.max(0, x - w)}px round ${c}px ${c}px 0px 0px)`;
        flood.style.opacity = String(Math.min(1, Math.max(0, (walk.p - 0.18) / 0.42)));
      };
      draw();
      doors.enter(i);
      tl = gsap
        .timeline()
        .to(copy, { autoAlpha: 0, x: -60, duration: 0.45, ease: "power2.in" }, 0)
        .to(walk, { p: 1, duration: 0.95, ease: "power2.inOut", onUpdate: draw }, 0.08)
        .call(go, [], 0.88);
      undo = () => {
        gsap.set(copy, { clearProps: "all" });
        row.style.transform = row.style.transformOrigin = row.style.zIndex = "";
        doors.enter(null);
      };
    };

    const toPlans = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      return !!a && new URL(a.href, location.href).pathname === target;
    };
    const onIntent = (e: Event) => toPlans(e) && warm();

    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== target) return;
      e.preventDefault();
      if (busy) return; // already on the way
      warm();
      const i = plans.findIndex((p) => slug(p) === a.dataset.door);
      if (i >= 0 && !prefersReducedMotion()) through(url.href, i, a);
      else ring(url.href, e.clientX || innerWidth / 2, e.clientY || innerHeight / 2);
    };
    const onShow = (e: PageTransitionEvent) => e.persisted && reset();

    document.addEventListener("click", onClick, true);
    document.addEventListener("pointerover", onIntent, { passive: true });
    document.addEventListener("pointerdown", onIntent, { passive: true });
    document.addEventListener("focusin", onIntent);
    window.addEventListener("pageshow", onShow);
    return () => {
      near.disconnect();
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerover", onIntent);
      document.removeEventListener("pointerdown", onIntent);
      document.removeEventListener("focusin", onIntent);
      window.removeEventListener("pageshow", onShow);
      tl?.kill();
    };
    // the plans are the same three in either language; only the address changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [there]);

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[200]">
      <div data-ring="" className="absolute inset-0 bg-accent [clip-path:circle(0%)]" />
      <div data-ink="" className="absolute inset-0 bg-ink [clip-path:circle(0%)]">
        {/* the same boxes as the plans page's stage, so everything stands in the same place */}
        <div className="relative h-svh overflow-clip">
          <div className="shell absolute inset-0">
            <PlansHero heading={false} />
          </div>
          <div data-steps="" data-tone="dark" className={STEPS_BOX}>
            {plans.map((p, i) => (
              <div key={p.id} data-panel={i} className={STEP} style={{ background: p.fill } as CSSProperties}>
                <StepFace p={p} i={i} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div data-through="" className="absolute inset-0 opacity-0" />
    </div>
  );
}
