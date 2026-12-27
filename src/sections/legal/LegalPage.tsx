"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { SignalLines } from "@/components/motion/SignalLines";
import { TextReveal } from "@/components/motion/TextReveal";
import { Nav, type NavLink } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { useLang } from "@/components/Lang";
import { legal, provider, type Doc } from "@/content/legal";
import { intro } from "@/lib/intro";
import { scroller, scrollToTarget } from "@/lib/scroll";
import { Rich } from "./Rich";
import { Notes } from "./Notes";
import { Steps } from "./Steps";

const HOME = ["#services", "#work", "/plans/", "#contact"];

/**
 * /privacy/ and /terms/. Every section says it in one plain line first and in full under it. The
 * title's letters rise and its full stop drops in and bounces (CSS, `legal-*` in globals.css, so it
 * starts with the first paint); the signal line runs on from that dot to the footer.
 */
export function LegalPage({ doc }: { doc: Doc }) {
  // no logo reveal here: the menu is simply there
  if (typeof window !== "undefined") intro.emit("done");
  const { lang, c, href } = useLang();
  const words = legal[lang];
  const page = words[doc];
  const root = useRef<HTMLElement>(null);
  const [entering, setEntering] = useState(true); // the title moves once, not again with every change of language
  useEffect(() => {
    const t = window.setTimeout(() => setEntering(false), 2600);
    return () => window.clearTimeout(t);
  }, []);

  const nav = useMemo<NavLink[]>(() => c.site.nav.filter((n) => HOME.includes(n.href)).map((n) => ({ ...n, href: n.href.startsWith("#") ? `/${n.href}` : n.href })), [c]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      q<HTMLElement>("[data-rule]").forEach((el) => gsap.from(el, { scaleX: 0, duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 92%", once: true } }));
      q<HTMLElement>("[data-rise]").forEach((el) => gsap.from(el, { y: 26, autoAlpha: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } }));
    },
    { scope: root },
  );

  const other: Doc = doc === "privacy" ? "terms" : "privacy";
  const known = (Object.keys(provider) as (keyof typeof provider)[]).filter((k) => provider[k]);

  return (
    <>
      <SignalLines />
      <Nav links={nav} home="/" cta={{ label: c.site.hero.primary.label, href: "/#contact" }} />
      <main ref={root} className="relative">
        <header data-entering={entering} data-signal="0.965" data-signal-at="1" data-signal-spread="8" className="shell legal-hero relative max-md:[--signal-spread:4] max-md:[--signal-x:0.972] z-10 flex min-h-[88svh] flex-col justify-end pt-[calc(var(--nav-h)+3rem)] pb-[clamp(2.5rem,7svh,5rem)]">
          <h1
            className="whitespace-nowrap font-[560] leading-[0.95] tracking-[-0.045em] [font-variation-settings:'wdth'_106]"
            style={{ fontSize: `clamp(2.75rem, calc((100vw - 2 * var(--gutter)) / ${(page.title.length * 0.56 + 0.4).toFixed(2)}), 16rem)` }}
          >
            <span className="sr-only">{page.title}</span>
            <span aria-hidden="true">
              {Array.from(page.title).map((ch, i) => (
                <span key={i} className="-my-[0.14em] inline-block overflow-clip py-[0.14em]">
                  <span data-letter="" className="inline-block" style={{ "--i": i } as CSSProperties}>
                    {ch}
                  </span>
                </span>
              ))}
              {/* the signal line starts where the full stop comes to rest, not where it falls from */}
              <span className="relative ml-[0.05em] inline-block size-[0.17em]">
                <span data-signal-origin="" data-signal-spread="3" className="absolute left-1/2 top-1/2 size-px" />
                <span data-stop-dot="" className="absolute inset-0 rounded-full bg-accent" />
              </span>
            </span>
          </h1>
          <div data-lead="" className="mt-[clamp(1.5rem,4svh,3rem)] space-y-6 max-md:pr-14">
            <p className="type-lead max-w-[24em] text-ivory">{page.lead}</p>
            <p className="text-label text-mute">{words.updated}</p>
          </div>
        </header>

        {doc === "terms" && (
          <div className="shell relative z-10 pb-[clamp(3rem,8vw,6rem)] max-md:[--signal-spread:4] max-md:[--signal-x:0.972]" data-signal="0.965" data-signal-spread="10">
            {/* .shell sets its own padding, so the room for the signal line goes inside */}
            <div className="pr-5 lg:pr-[6vw]">
              <Steps words={words.steps} />
            </div>
          </div>
        )}

        <div className="shell relative z-10 grid gap-x-6 pb-[var(--section-y)] max-md:[--signal-spread:4] max-md:[--signal-x:0.972] lg:grid-cols-12" data-signal="0.965" data-signal-at="0.25" data-signal-spread="10">
          <Index key={doc} title={words.index} list={page.sections} />
          <div className="min-w-0 lg:col-span-8 lg:col-start-4 max-lg:pr-5 lg:pr-[4vw]">
            {page.sections.map((s) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-24 pt-[clamp(1.5rem,2.6vw,2.25rem)] pb-[clamp(3.25rem,7vw,6rem)] last:pb-0">
                <span data-rule="" aria-hidden="true" className="mb-[clamp(1.5rem,2.6vw,2.25rem)] block h-px origin-left bg-ivory/15" />
                <h2 id={`${s.id}-title`} className="type-h3 max-w-[22em]">
                  <TextReveal as="span" className="block text-ivory">
                    {s.title}
                  </TextReveal>
                  <TextReveal as="span" delay={0.08} className="block text-mute">
                    {s.short}
                  </TextReveal>
                </h2>
                <div className="mt-6 max-w-[62ch] space-y-4 text-stone">
                  {s.id === "rights" && doc === "privacy" && (
                    <ul className="mb-8">
                      {words.rights.map(([name, line]) => (
                        <li key={name} data-rise="" className="grid gap-x-6 border-t border-ivory/15 py-3.5 sm:grid-cols-[12rem_1fr]">
                          <span className="font-medium text-ivory">{name}</span>
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {s.body.map((p, i) => (
                    <p key={i} data-rise="">
                      <Rich text={p} words={words} />
                    </p>
                  ))}
                  {s.id === "who" && known.length > 0 && (
                    <dl data-rise="" className="grid gap-x-6 gap-y-1 pt-2 sm:grid-cols-[12rem_1fr]">
                      {known.map((k) => (
                        <div key={k} className="contents">
                          <dt className="text-mute">{words.provider[k]}</dt>
                          <dd className="text-ivory">{provider[k]}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
                {s.id === "cookies" && <Notes words={words.notes} />}
              </section>
            ))}
            <p data-rise="" className="mt-[clamp(3rem,6vw,5rem)]">
              <a href={href(`/${other}/`)} className="group type-h3 inline-flex items-baseline gap-3 text-ivory">
                {words.other[other]}
                <span aria-hidden="true" className="text-accent transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-2">
                  →
                </span>
              </a>
            </p>
          </div>
        </div>
      </main>
      <Footer links={[{ label: words.other[other], href: `/${other}/` }, ...nav]} />
    </>
  );
}

/** the page's sections; on wide screens it stays in view and the dot moves to the one being read */
function Index({ title, list }: { title: string; list: { id: string; title: string }[] }) {
  const root = useRef<HTMLElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const [here, setHere] = useState<string | null>(null);
  useEffect(() => {
    const inside = new Set<string>();
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => (e.isIntersecting ? inside.add(e.target.id) : inside.delete(e.target.id)));
        const id = list.find((s) => inside.has(s.id))?.id;
        if (id) setHere(id);
      },
      { root: scroller(), rootMargin: "-34% 0px -65% 0px" },
    );
    list.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
    // the ids are the same in both languages
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const link = here ? root.current!.querySelector<HTMLElement>(`[href="#${here}"]`) : null;
    if (!link) return;
    const y = link.offsetTop + link.offsetHeight / 2;
    const d = dot.current!;
    if (gsap.getProperty(d, "scale") === 0) gsap.set(d, { y });
    gsap.to(d, { y, scale: 1, duration: prefersReducedMotion() ? 0 : 0.8, ease: "expo.out", overwrite: true });
  }, [here, list]);

  return (
    <nav ref={root} aria-label={title} className="relative self-start max-lg:mb-14 lg:sticky lg:top-[calc(var(--nav-h)+2.5rem)] lg:col-span-3 lg:pt-2">
      <span ref={dot} aria-hidden="true" className="absolute left-0 top-0 -mt-[3px] hidden size-1.5 rounded-full bg-accent lg:block" style={{ transform: "scale(0)" }} />
      <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-note lg:grid-cols-1 lg:pl-5">
        {list.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              aria-current={here === s.id ? "location" : undefined}
              onClick={(e) => {
                e.preventDefault();
                history.replaceState(null, "", `#${s.id}`);
                scrollToTarget(`#${s.id}`, -72);
              }}
              className="inline-block py-0.5 text-mute transition-colors duration-300 hover:text-ivory aria-[current]:lg:text-ivory"
            >
              {s.title.replace(/\.$/, "")}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
