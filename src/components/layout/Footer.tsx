"use client";

import type { ReactNode } from "react";
import { RollText } from "@/components/motion/RollText";
import { ArrowUp, ArrowUpRight } from "@/components/ui/icons";
import { scrollToTarget } from "@/lib/scroll";
import type { NavLink } from "@/components/layout/Nav";
import { useLang } from "@/components/Lang";

/**
 * Footer: a quiet index (the studio, the sections, contact) and a last line where the signal
 * path ends, in the small ice dot of the "taking on projects" status at the bottom right.
 * The line runs down the right margin (the empty last column on desktop) to reach it.
 */
export function Footer({ links: own }: { links?: readonly NavLink[] } = {}) {
  const { c, href } = useLang();
  const { site, ui } = c;
  const links = own ?? site.nav;
  return (
    <footer className="relative z-10 pt-[clamp(3.5rem,8vw,6.5rem)] pb-[clamp(1.25rem,2.5vw,2rem)]">
      <div className="shell">
        <div
          className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-12"
          data-signal="0.935"
          data-signal-spread="12"
        >
          <p className="col-span-2 max-w-[32ch] text-stone md:col-span-3 lg:col-span-5">{site.aboutFacts[1].v}</p>

          <Column title={ui.footer.index} className="lg:col-span-2 lg:col-start-7">
            {links.map((n) => (
              <li key={n.href}>
                <a
                  href={href(n.href)}
                  onClick={(e) => {
                    if (!n.href.startsWith("#")) return;
                    e.preventDefault();
                    scrollToTarget(n.href);
                  }}
                  className="roll-host inline-block hover:text-ivory"
                >
                  <RollText text={n.label} />
                </a>
              </li>
            ))}
          </Column>

          <Column title={ui.footer.contact} className="lg:col-span-3 lg:col-start-9">
            <li>
              <a href={`mailto:${site.email}`} className="hover:text-ivory">
                {site.email}
              </a>
            </li>
            {site.socials.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-1.5 hover:text-ivory">
                  {s.label}
                  <ArrowUpRight className="size-3.5 opacity-50 transition duration-500 group-hover:opacity-100" />
                </a>
              </li>
            ))}
          </Column>
        </div>

        <div className="mt-[clamp(3.5rem,9vw,7rem)] flex flex-wrap items-center justify-between gap-x-8 gap-y-4 text-label text-mute">
          <div className="flex items-center gap-6">
            <span>
              © {new Date().getFullYear()} devart.
            </span>
            <button type="button" onClick={() => scrollToTarget(0)} className="roll-host inline-flex shrink-0 items-center gap-1.5 hover:text-ivory">
              <RollText text={ui.footer.top} />
              <ArrowUp className="size-4" />
            </button>
          </div>
          <nav aria-label={ui.footer.legal} className="flex flex-wrap gap-x-6 gap-y-2">
            {([["privacy", "/privacy/"], ["cookies", "/privacy/#cookies"], ["terms", "/terms/"]] as const).map(([k, to]) => (
              <a key={k} href={href(to)} className="roll-host inline-flex hover:text-ivory">
                <RollText text={ui.footer[k]} />
              </a>
            ))}
          </nav>
          {/* the end of the signal path */}
          <p className="ml-auto inline-flex items-center gap-7 text-stone">
            <span>{site.hero.status}</span>
            <span className="relative inline-flex size-3">
              <span className="absolute inset-0 animate-ping rounded-full bg-accent opacity-50 motion-reduce:hidden" />
              <span data-signal-end="" className="relative inline-flex size-3 rounded-full bg-accent" />
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}

function Column({ title, className = "", children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <h2 className="text-caption text-mute">{title}</h2>
      <ul className="mt-4 space-y-2 text-note text-stone">{children}</ul>
    </div>
  );
}
