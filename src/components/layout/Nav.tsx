"use client";

import { useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { RollText } from "@/components/motion/RollText";
import { PillLink } from "@/components/ui/PillLink";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { intro } from "@/lib/intro";
import { onScroll, scroll, scrollToTarget } from "@/lib/scroll";
import { site } from "@/content/site";

/**
 * Fixed header. Transparent over the hero, gains a solid ink bar once scrolled,
 * hides while scrolling down and returns on scroll up. Mobile gets a full-screen menu.
 */
export function Nav() {
  const bar = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useGSAP(() => {
    const el = bar.current!;
    if (!prefersReducedMotion() && !intro.has("done")) gsap.set(el, { yPercent: -110 });
    const off = intro.on("done", () => gsap.to(el, { yPercent: 0, duration: 1.1, delay: 0.35, ease: "expo.out" }));

    let hidden = false;
    let solid = false;
    const unsub = onScroll((s) => {
      if (!intro.has("done")) return;
      const wantSolid = s.y > 40;
      if (wantSolid !== solid) {
        solid = wantSolid;
        el.dataset.solid = solid ? "true" : "false";
      }
      const wantHidden = s.y > window.innerHeight * 0.6 && s.direction === 1 && Math.abs(s.velocity) > 0.5;
      const wantShown = s.direction === -1 || s.y < window.innerHeight * 0.6;
      if (wantHidden && !hidden) {
        hidden = true;
        gsap.to(el, { yPercent: -110, duration: 0.6, ease: "power3.inOut", overwrite: true });
      } else if (wantShown && hidden) {
        hidden = false;
        gsap.to(el, { yPercent: 0, duration: 0.7, ease: "expo.out", overwrite: true });
      }
    });
    return () => {
      off();
      unsub();
    };
  });

  // mobile menu open/close
  useEffect(() => {
    const p = panel.current;
    if (!p) return;
    const links = p.querySelectorAll<HTMLElement>("[data-menu-item]");
    if (open) {
      scroll.lenis?.stop();
      gsap.set(p, { display: "flex" });
      gsap.fromTo(p, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "expo.inOut" });
      gsap.fromTo(links, { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: 0.06, delay: 0.3, ease: "expo.out" });
      p.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
      const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
      window.addEventListener("keydown", esc);
      return () => window.removeEventListener("keydown", esc);
    } else if (p.style.display === "flex") {
      gsap.to(p, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.6,
        ease: "expo.inOut",
        onComplete: () => {
          gsap.set(p, { display: "none" });
        },
      });
      scroll.lenis?.start();
    }
  }, [open]);

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scrollToTarget(href, href === "#top" ? 0 : -8);
  };

  return (
    <>
      <header
        ref={bar}
        data-solid="false"
        className="group/nav fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-500 data-[solid=true]:border-b data-[solid=true]:border-ivory/[0.07] data-[solid=true]:bg-ink/[0.92]"
      >
        <div className="shell flex h-[var(--nav-h)] items-center justify-between gap-6">
          <a href="#top" onClick={go("#top")} aria-label="devart. — back to top" className="block py-2">
            <Wordmark title="" className="h-[1.35rem] w-auto text-ivory" />
          </a>
          <nav aria-label="Primary" className="hidden items-center gap-9 md:flex">
            {site.nav.map((n) => (
              <a key={n.href} href={n.href} onClick={go(n.href)} className="roll-host text-[0.95rem] text-stone transition-colors hover:text-ivory">
                <RollText text={n.label} />
              </a>
            ))}
          </nav>
          <div className="hidden md:block">
            <PillLink href={site.hero.primary.href} label={site.hero.primary.label} size="sm" />
          </div>
          <button
            type="button"
            className="roll-host relative z-[60] -mr-2 h-11 px-2 text-[0.95rem] font-medium md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <RollText text={open ? "Close" : "Menu"} />
          </button>
        </div>
      </header>

      <div
        ref={panel}
        id="mobile-menu"
        className="fixed inset-0 z-[55] hidden flex-col justify-between bg-ink-2 px-[var(--gutter)] pb-10 pt-[calc(var(--nav-h)+2rem)] md:hidden"
        aria-hidden={!open}
      >
        <nav aria-label="Mobile">
          <ul className="space-y-1">
            {site.nav.map((n) => (
              <li key={n.href} className="overflow-hidden">
                <a href={n.href} onClick={go(n.href)} data-menu-item="" className="type-h2 block py-1">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-2 text-stone">
          <a href={`mailto:${site.email}`} className="block text-lg text-ivory underline">
            {site.email}
          </a>
          {site.socials.map((s) => (
            <a key={s.href} href={s.href} target="_blank" rel="noreferrer" className="block">
              {s.label}
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
