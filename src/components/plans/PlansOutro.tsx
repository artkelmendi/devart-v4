"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { asset } from "@/lib/asset";
import { PlansTitle, PLANS_HERO_POS, ARRIVING } from "@/components/plans/PlansTitle";

/**
 * The studio page's way out to the plans (mounted on the index only). Any link to /plans/ (the
 * nav, the menu, the footer) plays it before the page changes: an ice ring opens from where you
 * clicked with ink right behind it, and on the ink the plans page's own title rises line by line,
 * set exactly where that page shows it, then its dot lands. The plans page loads during the last
 * beat and opens on an identical first frame (see ENTER_SCRIPT), so the two read as one move. It
 * starts fetching the plans page (its HTML, scripts and pictures) as soon as a link to it is
 * pointed at or pressed, so the load is quick.
 * Modified clicks (new tab, etc.) are left alone; coming back with the browser's back button
 * puts the studio page back as it was.
 */
export function PlansOutro() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const target = new URL(asset("/plans/"), location.href).pathname;
    let busy = false;
    let warmed = false;
    let tl: gsap.core.Timeline | null = null;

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

    const reset = () => {
      tl?.kill();
      busy = false;
      gsap.set(el, { autoAlpha: 0 });
      gsap.set(q("[data-ring], [data-ink]"), { clearProps: "clipPath" });
    };

    const play = (href: string, x: number, y: number) => {
      busy = true;
      try {
        sessionStorage.setItem(ARRIVING, "1");
      } catch {}
      const go = () => location.assign(href);
      gsap.set(el, { autoAlpha: 1 });
      if (prefersReducedMotion()) {
        gsap.set(q("[data-ring]"), { autoAlpha: 0 });
        tl = gsap.timeline({ onComplete: go }).fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 });
        return;
      }
      const at = (r: string) => `circle(${r} at ${x}px ${y}px)`;
      // the page is asked for while the dot lands: the browser keeps showing this last frame until
      // the plans page paints the same one
      tl = gsap
        .timeline()
        .fromTo(q("[data-ring]"), { clipPath: at("0%") }, { clipPath: at("150%"), duration: 0.75, ease: "expo.inOut" }, 0)
        .fromTo(q("[data-ink]"), { clipPath: at("0%") }, { clipPath: at("150%"), duration: 0.75, ease: "expo.inOut" }, 0.08)
        .fromTo(q("[data-line]"), { yPercent: 115 }, { yPercent: 0, duration: 0.8, stagger: 0.06, ease: "expo.out" }, 0.38)
        .fromTo(q("[data-title-dot]"), { scale: 0 }, { scale: 1, duration: 0.4, ease: "back.out(3)" }, 0.78)
        .call(go, [], 1.08);
    };

    const toPlans = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      return !!a && new URL(a.href, location.href).pathname === target;
    };
    const onIntent = (e: Event) => toPlans(e) && warm();

    const onClick = (e: MouseEvent) => {
      if (busy || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== target) return;
      e.preventDefault();
      warm();
      play(url.href, e.clientX || innerWidth / 2, e.clientY || innerHeight / 2);
    };
    const onShow = (e: PageTransitionEvent) => e.persisted && reset();

    document.addEventListener("click", onClick, true);
    document.addEventListener("pointerover", onIntent, { passive: true });
    document.addEventListener("pointerdown", onIntent, { passive: true });
    document.addEventListener("focusin", onIntent);
    window.addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerover", onIntent);
      document.removeEventListener("pointerdown", onIntent);
      document.removeEventListener("focusin", onIntent);
      window.removeEventListener("pageshow", onShow);
      tl?.kill();
    };
  }, []);

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[200]">
      <div data-ring="" className="absolute inset-0 bg-accent [clip-path:circle(0%)]" />
      <div data-ink="" className="absolute inset-0 bg-ink [clip-path:circle(0%)]">
        <div className="shell relative h-full">
          <div className={PLANS_HERO_POS}>
            <PlansTitle heading={false} />
          </div>
        </div>
      </div>
    </div>
  );
}
