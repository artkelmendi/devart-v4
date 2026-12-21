"use client";

import { useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { RollText } from "@/components/motion/RollText";
import { PillLink } from "@/components/ui/PillLink";
import { ThemeSwitch } from "@/components/ui/ThemeSwitch";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { intro } from "@/lib/intro";
import { onScroll, scrollToTarget, lockScroll } from "@/lib/scroll";
import { asset } from "@/lib/asset";
import { site } from "@/content/site";

export type NavLink = { label: string; href: string };

/** "#…" stays on the page; "/…" is a page of the site, so it gets the deploy base path */
export const navHref = (href: string) => (href.startsWith("#") ? href : asset(href));

/**
 * Fixed header. Transparent over the hero, gains a solid ink bar once scrolled,
 * hides while scrolling down and returns on scroll up. Mobile gets a full-screen menu.
 * Other pages pass their own links, where the wordmark goes (`home`) and the pill (`cta`).
 */
export function Nav({
  links = site.nav,
  home = "#top",
  cta = site.hero.primary,
}: {
  links?: readonly NavLink[];
  home?: string;
  cta?: NavLink;
} = {}) {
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
      lockScroll(true);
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
      lockScroll(false);
    }
  }, [open]);

  const go = (href: string) => (e: React.MouseEvent) => {
    setOpen(false);
    if (!href.startsWith("#")) return; // another page: let the browser go there
    e.preventDefault();
    scrollToTarget(href, href === "#top" ? 0 : -8);
  };

  return (
    <>
      <header
        ref={bar}
        data-solid="false"
        className="group/nav fixed inset-x-0 top-0 z-50 transition-[background-color] duration-500 data-[solid=true]:bg-ink/[0.92]"
      >
        <div className="shell flex h-[var(--nav-h)] items-center justify-between gap-6">
          <a href={navHref(home)} onClick={go(home)} aria-label={home === "#top" ? "devart. — back to top" : "devart. — home"} className="block shrink-0 py-2">
            <Wordmark title="" className="h-[1.35rem] w-auto text-ivory" />
          </a>
          <nav aria-label="Primary" className="hidden items-center gap-5 whitespace-nowrap md:flex lg:gap-9">
            {links.map((n) => (
              <a key={n.href} href={navHref(n.href)} onClick={go(n.href)} className="roll-host text-note text-stone transition-colors hover:text-ivory">
                <RollText text={n.label} />
              </a>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-3">
            <ThemeSwitch />
            <div className="hidden md:block">
              <PillLink href={cta.href} label={cta.label} size="sm" />
            </div>
            <button
              type="button"
              className="roll-host relative z-[60] -mr-2 h-11 px-2 text-note font-medium md:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
            >
              <RollText text={open ? "Close" : "Menu"} />
            </button>
          </div>
        </div>
      </header>

      <div
        ref={panel}
        id="mobile-menu"
        className="fixed inset-x-0 top-0 z-[55] hidden h-lvh flex-col justify-between bg-ink-2 px-[var(--gutter)] pb-[calc(100lvh-100svh+2.5rem)] pt-[calc(var(--nav-h)+2rem)] md:hidden"
        aria-hidden={!open}
      >
        <nav aria-label="Mobile">
          <ul className="space-y-1">
            {links.map((n) => (
              <li key={n.href} className="overflow-hidden">
                <a href={navHref(n.href)} onClick={go(n.href)} data-menu-item="" className="type-h2 block py-1 focus-visible:outline-offset-[-2px]">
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
