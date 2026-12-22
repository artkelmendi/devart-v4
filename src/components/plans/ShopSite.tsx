"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { example, type Product } from "@/content/plans";
import { SHOP, shot } from "@/components/plans/example";

/**
 * The Website plan's example: the perfume shop's home page, as it would ship (promo bar, search,
 * categories, a campaign carousel, the trust line and the bestsellers), for a LaptopMock `content`
 * slot, sized in cqw of the screen. While `active` it gives itself a short tour the way a visitor
 * would: the campaign changes, the page scrolls to the bestsellers, a pointer adds one to the bag
 * (the count goes up and a note slides in), then back to the top. Visitors can do the same: hover a
 * product for its "Add to bag", heart it. From the keyboard, `held` stops the tour at the
 * bestsellers for as long as the focus is in here.
 */
const BAG = 2;
const CARD_X = (i: number) => 2.2 + i * (15.1 + 1.12) + 7.55; // a card's middle, cqw from the left
const PICK = 3; // the product the tour adds: right of middle, clear of the maintenance card over the left
const SHELF = "-17.4cqw"; // the page scrolled to the bestsellers
const LEAVE = 8.1; // seconds into the tour: still at the bestsellers, the pointer gone, about to go back up

export function ShopSite({ active, held, onHold }: { active: boolean; held: boolean; onHold: (on: boolean) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [bag, setBag] = useState(BAG);
  const [liked, setLiked] = useState<string[]>(["oud"]);
  const [toast, setToast] = useState<Product>(example.products[PICK]);

  const add = (p: Product) => {
    setToast(p);
    setBag((b) => b + 1);
    const q = gsap.utils.selector(root);
    gsap.fromTo(q("[data-bag]"), { scale: 1.6 }, { scale: 1, duration: 0.6, ease: "back.out(3)" });
    gsap.timeline()
      .fromTo(q("[data-toast]"), { autoAlpha: 0, y: "-1.2cqw" }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "expo.out" })
      .to(q("[data-toast]"), { autoAlpha: 0, y: "-0.6cqw", duration: 0.4, ease: "power2.in" }, "+=1.6");
  };
  const addRef = useRef(add);
  addRef.current = add;

  // the tour
  const tour = useRef<gsap.core.Timeline | null>(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const q = gsap.utils.selector(root);
    const page = q("[data-page]");
    const next = q("[data-slide='1']");
    const cursor = q("[data-pointer]");
    const card = () => q(`[data-card='${PICK}']`)[0];
    const t = gsap.timeline({ paused: true, repeat: -1, defaults: { ease: "expo.inOut" } });
    t.set(page, { y: 0 }, 0)
      .set(next, { clipPath: "inset(0% 0% 0% 100%)" }, 0)
      .set(cursor, { x: "30cqw", y: "62cqw", autoAlpha: 0 }, 0)
      .call(() => setBag(BAG), [], 0)
      // the campaign changes
      .to(next, { clipPath: "inset(0% 0% 0% 0%)", duration: 1 }, 1.3)
      .fromTo(q("[data-slide='1'] [data-rise]"), { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.8, stagger: 0.08, ease: "expo.out" }, 1.75)
      .to(q("[data-dot]"), { x: "1.6cqw", duration: 0.8 }, 1.3)
      // down to the bestsellers, and a pointer picks one
      .to(page, { y: SHELF, duration: 1.3 }, 3.3)
      .to(cursor, { autoAlpha: 1, duration: 0.3, ease: "none" }, 3.9)
      .to(cursor, { x: `${CARD_X(PICK) + 2}cqw`, y: "52.4cqw", duration: 1.1, ease: "power3.inOut" }, 3.9)
      .call(() => card()?.setAttribute("data-hover", "true"), [], 4.55)
      .to(cursor, { scale: 0.82, duration: 0.1, ease: "power2.in" }, 5.25)
      .call(() => addRef.current(example.products[PICK]), [], 5.35)
      .to(cursor, { scale: 1, duration: 0.25, ease: "back.out(3)" }, 5.35)
      .to(cursor, { x: "96cqw", y: "40cqw", autoAlpha: 0, duration: 1, ease: "power3.in" }, 7)
      .call(() => card()?.removeAttribute("data-hover"), [], 7.1)
      // back up, and the first campaign again
      .to(page, { y: 0, duration: 1.3 }, LEAVE)
      .to(next, { clipPath: "inset(0% 100% 0% 0%)", duration: 1 }, LEAVE + 1.4)
      .to(q("[data-dot]"), { x: 0, duration: 0.8 }, LEAVE + 1.4)
      .set({}, {}, LEAVE + 3);
    tour.current = t;
    return () => {
      t.kill();
      tour.current = null;
    };
  }, []);

  useEffect(() => {
    const t = tour.current;
    if (!t) {
      gsap.set(root.current!.querySelector("[data-page]"), { y: held ? SHELF : 0 }); // reduced motion: no tour
      return;
    }
    if (held) {
      t.pause(LEAVE);
      root.current!.querySelector("[data-hover]")?.removeAttribute("data-hover");
    } else if (active) t.play();
    else t.pause();
  }, [active, held]);

  const c = (n: number) => `${n}cqw`;
  return (
    <div
      ref={root}
      className="[--focus:var(--color-accent-deep)] [&_button]:outline-offset-[-2px] absolute inset-0 overflow-hidden bg-white"
      style={{ color: SHOP.ink, fontFamily: SHOP.sans }}
      onFocus={(e) => e.target.matches(":focus-visible") && onHold(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && onHold(false)}
      // the browser scrolls this box to reach a focused button, and would leave the shop shifted
      onScroll={(e) => e.target === e.currentTarget && e.currentTarget.scrollTo(0, 0)}
    >
      <div data-page="">
        {/* promo */}
        <div className="flex items-center justify-center text-white" style={{ height: c(2.3), background: SHOP.ink, fontSize: c(0.8), gap: c(3) }}>
          {example.promo.map((p, i) => (
            <span key={p} className="flex items-center" style={{ gap: c(3) }}>
              {i > 0 && <span className="opacity-40">·</span>}
              {p}
            </span>
          ))}
        </div>

        {/* header */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center" style={{ height: c(6.4), padding: `0 ${c(2.2)}` }}>
          <span className="flex items-center rounded-full" style={{ width: c(23), height: c(2.9), background: SHOP.soft, gap: c(0.8), padding: `0 ${c(1.1)}`, fontSize: c(0.86), color: SHOP.grey }}>
            <Icon d="M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15zM21 21l-5.2-5.2" size={1.15} />
            Search perfume, brands or notes
          </span>
          <span style={{ fontFamily: SHOP.serif, fontSize: c(3.5), lineHeight: 1, letterSpacing: "-0.01em" }}>Esenca</span>
          <span className="flex items-center justify-end" style={{ gap: c(1.9) }}>
            <Icon d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM4 21a8 8 0 0 1 16 0" size={1.35} />
            <Icon d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" size={1.35} />
            <span className="relative">
              <Icon d="M5 8h14l-1.2 12H6.2zM9 8V6.5a3 3 0 0 1 6 0V8" size={1.35} />
              <span data-bag="" className="absolute grid place-items-center rounded-full text-white" style={{ right: c(-0.7), top: c(-0.5), width: c(1.3), height: c(1.3), background: SHOP.plum, fontSize: c(0.68), fontWeight: 600 }}>
                {bag}
              </span>
            </span>
          </span>
        </div>

        {/* categories */}
        <div className="flex items-center justify-center" style={{ height: c(3.4), gap: c(2.6), fontSize: c(0.95), borderBottom: `1px solid ${SHOP.line}` }}>
          {example.nav.map((n) => (
            <span key={n}>{n}</span>
          ))}
          <span style={{ color: SHOP.sale, fontWeight: 600 }}>Sale</span>
        </div>

        {/* the campaign carousel */}
        <div style={{ padding: `${c(1.6)} ${c(2.2)} 0` }}>
          <div className="relative overflow-hidden" style={{ height: c(27), borderRadius: c(0.45) }}>
            {example.banners.map((b, i) => (
              <div key={b.id} data-slide={i} className="absolute inset-0" style={{ background: b.tone }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img loading="lazy" src={shot(`banner-${b.id}`)} alt="" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute" style={{ left: c(4.6), top: "50%", transform: "translateY(-50%)", width: c(36) }}>
                  <p data-rise="" className="uppercase" style={{ fontSize: c(0.8), letterSpacing: "0.16em", fontWeight: 600 }}>
                    {b.kicker}
                  </p>
                  <p data-rise="" style={{ fontFamily: SHOP.serif, fontSize: c(4.6), lineHeight: 1, marginTop: c(1), letterSpacing: "-0.01em" }}>
                    {b.title}
                  </p>
                  <p data-rise="" style={{ fontSize: c(1.15), marginTop: c(1.1), opacity: 0.8 }}>
                    {b.line}
                  </p>
                  <span data-rise="" className="inline-block rounded-full text-white" style={{ marginTop: c(2), background: SHOP.ink, fontSize: c(0.95), padding: `${c(0.95)} ${c(2)}` }}>
                    {b.cta}
                  </span>
                </div>
              </div>
            ))}
            <span className="absolute flex" style={{ left: c(4.6), bottom: c(1.6), gap: c(0.5) }}>
              {[0, 1].map((i) => (
                <span key={i} className="block rounded-full bg-black/20" style={{ width: c(1.1), height: c(0.22) }} />
              ))}
              <span data-dot="" className="absolute left-0 top-0 block rounded-full" style={{ width: c(1.1), height: c(0.22), background: SHOP.ink }} />
            </span>
          </div>
        </div>

        {/* trust */}
        <div className="flex items-center justify-between" style={{ height: c(4.6), padding: `0 ${c(4.6)}`, fontSize: c(0.88), color: SHOP.grey }}>
          {example.trust.map((t) => (
            <span key={t} className="flex items-center" style={{ gap: c(0.6) }}>
              <Icon d="m5 12.5 4.2 4.2L19 7" size={1.05} />
              {t}
            </span>
          ))}
        </div>

        {/* bestsellers */}
        <div className="flex items-baseline justify-between" style={{ padding: `${c(1.4)} ${c(2.2)} 0` }}>
          <span style={{ fontFamily: SHOP.serif, fontSize: c(2.3), lineHeight: 1 }}>Bestsellers</span>
          <span style={{ fontSize: c(0.88), textDecoration: "underline", textUnderlineOffset: "0.3em" }}>See all</span>
        </div>
        <div className="grid grid-cols-6" style={{ gap: c(1.12), padding: `${c(1.3)} ${c(2.2)} ${c(3)}` }}>
          {example.products.map((p, i) => (
            <Card key={p.id} p={p} i={i} liked={liked.includes(p.id)} onLike={() => setLiked((l) => (l.includes(p.id) ? l.filter((x) => x !== p.id) : [...l, p.id]))} onAdd={() => add(p)} />
          ))}
        </div>

        {/* brands */}
        <div className="flex items-center justify-between" style={{ margin: `0 ${c(2.2)}`, padding: `${c(2.4)} ${c(2.4)}`, background: SHOP.soft, borderRadius: c(0.45), fontFamily: SHOP.serif, fontSize: c(1.9) }}>
          {["Maison Arlé", "Velin", "Atelier Brume", "Côte Sel", "Noor Atelier"].map((b) => (
            <span key={b}>{b}</span>
          ))}
        </div>
      </div>

      {/* added to bag */}
      <div data-toast="" className="invisible absolute flex items-center bg-white" style={{ right: c(2.2), top: c(9.2), width: c(21), padding: c(0.9), gap: c(0.9), borderRadius: c(0.45), boxShadow: "0 0.6cqw 2.4cqw rgba(59,36,18,0.18)", fontSize: c(0.85) }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img loading="lazy" src={shot(`pack-${toast.id}`)} alt="" className="shrink-0 object-cover" style={{ width: c(3.2), height: c(4.2), borderRadius: c(0.25) }} />
        <span className="min-w-0">
          <span className="block font-semibold">Added to your bag</span>
          <span className="block truncate" style={{ color: SHOP.grey, marginTop: c(0.2) }}>
            {toast.brand} · {toast.name}
          </span>
        </span>
      </div>

      {/* the visitor's pointer, for the tour */}
      <svg data-pointer="" viewBox="0 0 14 21" className="pointer-events-none invisible absolute left-0 top-0 origin-top-left" style={{ width: c(1.5), filter: "drop-shadow(0 0.15cqw 0.3cqw rgba(59,36,18,0.35))" }} aria-hidden="true">
        <path d="M1 1v15.5l4-3.6 2.8 6.6 2.6-1.1-2.8-6.4H13z" fill="#fff" stroke="#111" strokeWidth="1.1" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function Card({ p, i, liked, onLike, onAdd }: { p: Product; i: number; liked: boolean; onLike: () => void; onAdd: () => void }) {
  const c = (n: number) => `${n}cqw`;
  const badge: Record<NonNullable<Product["badge"]>, CSSProperties> = {
    Sale: { background: SHOP.sale, color: "#fff" },
    New: { background: SHOP.plum, color: "#fff" },
    Bestseller: { background: "#fff", color: SHOP.ink },
  };
  return (
    <div data-card={i} className="group">
      <div className="relative overflow-hidden" style={{ aspectRatio: "3 / 4", background: "#f6eee5", borderRadius: c(0.35) }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img loading="lazy" src={shot(`pack-${p.id}`)} alt={`${p.brand} ${p.name}`} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.04] group-data-[hover=true]:scale-[1.04]" />
        {p.badge && (
          <span className="absolute rounded-full" style={{ left: c(0.6), top: c(0.6), padding: `${c(0.25)} ${c(0.6)}`, fontSize: c(0.66), fontWeight: 600, ...badge[p.badge] }}>
            {p.badge === "Sale" ? "−20%" : p.badge}
          </span>
        )}
        <button type="button" onClick={onLike} aria-label={liked ? `Remove ${p.name} from wishlist` : `Add ${p.name} to wishlist`} className="absolute grid place-items-center rounded-full bg-white/85" style={{ right: c(0.6), top: c(0.6), width: c(1.9), height: c(1.9) }}>
          <svg viewBox="0 0 24 24" style={{ width: c(1.05), height: c(1.05) }} fill={liked ? SHOP.sale : "none"} stroke={liked ? SHOP.sale : SHOP.ink} strokeWidth="1.8" aria-hidden="true">
            <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
          </svg>
        </button>
        <button
          type="button"
          onClick={onAdd}
          // a dark button: its ring is ice in both themes (deep ice, as on the white page, is 2.4:1 here)
          data-tone="dark"
          className="absolute [--focus:var(--color-accent)] translate-y-[120%] rounded-full text-white opacity-0 transition-[opacity,translate] duration-500 ease-[var(--ease-expo)] group-hover:translate-y-0 group-hover:opacity-100 group-data-[hover=true]:translate-y-0 group-data-[hover=true]:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100"
          style={{ left: c(0.6), right: c(0.6), bottom: c(0.6), height: c(2.3), background: SHOP.ink, fontSize: c(0.8) }}
        >
          Add to bag
        </button>
      </div>
      <p className="uppercase" style={{ marginTop: c(0.9), fontSize: c(0.68), letterSpacing: "0.1em", fontWeight: 600 }}>
        {p.brand}
      </p>
      <p style={{ marginTop: c(0.25), fontSize: c(0.98) }}>{p.name}</p>
      <p style={{ marginTop: c(0.2), fontSize: c(0.78), color: SHOP.grey }}>
        {p.kind} · {p.ml} ml
      </p>
      <p className="flex items-center" style={{ marginTop: c(0.45), gap: c(0.35), fontSize: c(0.72), color: SHOP.grey }}>
        <span className="flex" style={{ gap: c(0.08) }}>
          {[0, 1, 2, 3, 4].map((s) => (
            <svg key={s} viewBox="0 0 24 24" style={{ width: c(0.78), height: c(0.78) }} fill={s < Math.round(p.rating) ? SHOP.ink : "#d8d3cd"} aria-hidden="true">
              <path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z" />
            </svg>
          ))}
        </span>
        ({p.reviews})
      </p>
      <p className="flex items-baseline" style={{ marginTop: c(0.45), gap: c(0.5), fontSize: c(0.98), fontWeight: 600 }}>
        <span style={{ color: p.was ? SHOP.sale : SHOP.ink }}>{p.price}</span>
        {p.was && <span style={{ fontSize: c(0.8), fontWeight: 400, color: SHOP.grey, textDecoration: "line-through" }}>{p.was}</span>}
      </p>
    </div>
  );
}

function Icon({ d, size }: { d: string; size: number }) {
  return (
    <svg viewBox="0 0 24 24" style={{ width: `${size}cqw`, height: `${size}cqw` }} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
