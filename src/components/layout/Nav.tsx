"use client";

import { useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { RollText } from "@/components/motion/RollText";
import { PillLink } from "@/components/ui/PillLink";
import { LangSwitch } from "@/components/ui/LangSwitch";
import { ThemeSwitch } from "@/components/ui/ThemeSwitch";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { intro } from "@/lib/intro";
import { onScroll, scrollToTarget, scrollTop, lockScroll, scroller } from "@/lib/scroll";
import { useLang } from "@/components/Lang";

export type NavLink = { label: string; href: string; mark?: boolean };

/** the section of this page a link stands for: "#work" → work, "/plans/" → plans (the home page's
 *  own short plans section) */
const sectionOf = (href: string) => href.replace(/[#/]/g, "");

/** Solo, Duo, Trio: the three plan colours beside the link that leads there */
function PlanDots({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex gap-[0.2em] ${className}`} aria-hidden="true">
      {[1, 2, 3].map((n) => (
        <span key={n} className="size-[0.34em] rounded-full" style={{ background: `var(--plan-${n})` }} />
      ))}
    </span>
  );
}

/**
 * Fixed header. Transparent over the hero, gains a solid ink bar once scrolled,
 * hides while scrolling down and returns on scroll up. Mobile gets a full-screen menu.
 * An ice dot sits under the link of the section you are in and slides along as you move on.
 * Other pages pass their own links, where the wordmark goes (`home`) and the pill (`cta`).
 */
export function Nav({
  links: own,
  home = "#top",
  cta: ownCta,
}: {
  links?: readonly NavLink[];
  home?: string;
  cta?: NavLink;
} = {}) {
  const { lang, c, href } = useLang();
  const { site, ui } = c;
  const links = own ?? site.nav;
  const cta = ownCta ?? site.hero.primary;
  const bar = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useGSAP(() => {
    const el = bar.current!;
    if (!prefersReducedMotion() && !intro.has("done")) gsap.set(el, { yPercent: -110 });
    let hidden = false;
    const off = intro.on("done", () => {
      // arriving part-way down (a link to one plan): out of the way until it's scrolled for
      hidden = scrollTop() > window.innerHeight * 0.6;
      if (hidden) gsap.set(el, { yPercent: -110 });
      else gsap.to(el, { yPercent: 0, duration: 1.1, delay: 0.35, ease: "expo.out" });
    });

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

  // where you are: the section across the middle of the screen, if one of the links leads to it
  const [here, setHere] = useState<string | null>(null);
  const dot = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const byEl = new Map<Element, string>();
    links.forEach((l) => {
      const el = sectionOf(l.href) ? document.getElementById(sectionOf(l.href)) : null;
      if (el) byEl.set(el, l.href);
    });
    const inside = new Set<Element>();
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => (e.isIntersecting ? inside.add(e.target) : inside.delete(e.target)));
        const el = [...inside].pop();
        setHere(el ? byEl.get(el)! : null);
      },
      { root: scroller(), rootMargin: "-49% 0px -50% 0px" },
    );
    byEl.forEach((_, el) => io.observe(el));
    return () => io.disconnect();
  }, [links]);
  useEffect(() => {
    const d = dot.current!;
    const link = here ? d.parentElement!.querySelector<HTMLElement>(`[data-nav="${here}"]`) : null;
    if (!link) {
      gsap.to(d, { scale: 0, duration: 0.3, ease: "power2.in", overwrite: true });
      return;
    }
    const x = link.offsetLeft + link.offsetWidth / 2;
    if (gsap.getProperty(d, "scale") === 0) gsap.set(d, { x });
    gsap.to(d, { x, scale: 1, duration: prefersReducedMotion() ? 0 : 0.7, ease: "expo.out", overwrite: true });
  }, [here, lang]);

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
        data-open={open}
        className="group/nav fixed inset-x-0 top-0 z-50 transition-[background-color] duration-500 data-[solid=true]:bg-ink/[0.92] data-[open=true]:bg-transparent"
      >
        <div className="shell flex h-[var(--nav-h)] items-center justify-between gap-6">
          <a href={href(home)} onClick={go(home)} aria-label={home === "#top" ? ui.nav.toTop : ui.nav.toHome} className="block shrink-0 py-2">
            <Wordmark title="" className="h-[1.35rem] w-auto text-ivory" />
          </a>
          <nav aria-label={ui.nav.primary} className="relative hidden items-center gap-5 whitespace-nowrap md:flex lg:gap-9">
            {links.map((n) => (
              <a
                key={n.href}
                href={href(n.href)}
                data-nav={n.href}
                aria-current={here === n.href ? "location" : undefined}
                onClick={go(n.href)}
                className="roll-host text-note text-stone transition-colors hover:text-ivory aria-[current]:text-ivory"
              >
                <RollText text={n.label} />
                {n.mark && <PlanDots className="ml-1.5 align-[0.12em]" />}
              </a>
            ))}
            <span ref={dot} aria-hidden="true" className="absolute -bottom-2 left-0 -ml-[2.5px] size-[5px] rounded-full bg-accent" style={{ transform: "scale(0)" }} />
          </nav>
          <div className="flex shrink-0 items-center gap-3">
            <LangSwitch />
            <ThemeSwitch />
            {/* from 54rem: on a small tablet the links and both switches already fill the bar */}
            <div className="hidden min-[54rem]:block">
              <PillLink href={cta.href} label={cta.label} size="sm" />
            </div>
            <button
              type="button"
              className="roll-host relative -mr-2 h-11 px-2 text-note font-medium md:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
            >
              <RollText text={open ? ui.nav.close : ui.nav.menu} />
            </button>
          </div>
        </div>
      </header>

      {/* under the bar, so its switches and the Close button stay in reach */}
      <div
        ref={panel}
        id="mobile-menu"
        className="fixed inset-x-0 top-0 z-[49] hidden h-lvh flex-col justify-between bg-ink-2 px-[var(--gutter)] pb-[calc(100lvh-100svh+2.5rem)] pt-[calc(var(--nav-h)+2rem)] md:hidden"
        aria-hidden={!open}
      >
        <nav aria-label={ui.nav.mobile}>
          <ul className="space-y-1">
            {links.map((n) => (
              <li key={n.href} className="overflow-hidden">
                <a href={href(n.href)} onClick={go(n.href)} data-menu-item="" className="type-h2 block py-1 focus-visible:outline-offset-[-2px]">
                  {n.label}
                  {n.mark && <PlanDots className="ml-2.5 text-[0.7em] align-[0.3em]" />}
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
