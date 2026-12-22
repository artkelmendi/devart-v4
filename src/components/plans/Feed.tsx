"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { example, type Product } from "@/content/plans";
import { IG, SHOP, pt, shot } from "@/components/plans/example";
import { scrim } from "@/lib/ease";

const SCRIM = scrim("to top", "20,12,6", 0.5);

/**
 * The Social plan on a phone: the example shop's Instagram profile, its grid made of posts designed
 * for it (new arrivals, notes, a sale, a gift guide, quotes; all from its own product photos, type
 * and colours). While `active`, the profile slides up to the grid and a new post lands in the
 * top-left corner every couple of seconds, pushing the rest along, the way a feed fills over a month.
 * Sized in cqw of the phone's screen (it goes in a PhoneMock `content` slot).
 */
const FIRST = 9; // posts on the grid before any new one lands
const KEEP = 15;
const GAP = 0.45; // cqw between posts
const W = (100 - 2 * GAP) / 3;
const H = (W * 4) / 3; // Instagram's 3:4 grid

export function Feed({ active }: { active: boolean }) {
  const [posts, setPosts] = useState(() => Array.from({ length: FIRST }, (_, i) => FIRST - 1 - i));
  const [up, setUp] = useState(false);

  useEffect(() => {
    if (!active) return;
    const lift = window.setTimeout(() => setUp(true), 700);
    const add = window.setInterval(() => setPosts((p) => [p[0] + 1, ...p].slice(0, KEEP)), 2300);
    return () => {
      window.clearTimeout(lift);
      window.clearInterval(add);
    };
  }, [active]);

  const ease = "var(--ease-expo)";

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: IG.bg, color: IG.ink, fontFamily: IG.font }}>
      <div style={{ transform: `translateY(${up ? -46 : 0}cqw)`, transition: `transform 1.4s ${ease}` }}>
        {/* top bar: handle, new post, menu */}
        <div className="flex items-center" style={{ height: pt(44), padding: `0 ${pt(16)}`, gap: pt(6) }}>
          <span className="font-bold" style={{ fontSize: pt(21), letterSpacing: "-0.02em" }}>
            {example.handle}
          </span>
          <Chevron />
          <span className="ml-auto flex items-center" style={{ gap: pt(20) }}>
            <Icon d="M4 4h16v16H4zM12 8v8M8 12h8" />
            <Icon d="M4 7h16M4 12h16M4 17h16" />
          </span>
        </div>

        {/* who: the logo in a story ring, name, category */}
        <div className="flex items-center" style={{ padding: `${pt(10)} ${pt(16)}`, gap: pt(18) }}>
          <span className="grid shrink-0 place-items-center rounded-full" style={{ width: pt(86), height: pt(86), background: "conic-gradient(from 200deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5, #feda75)", padding: pt(3) }}>
            <span className="grid h-full w-full place-items-center rounded-full" style={{ background: IG.bg, padding: pt(3) }}>
              <span className="grid h-full w-full place-items-center rounded-full text-white" style={{ background: SHOP.ink }}>
                <span style={{ fontFamily: SHOP.serif, fontSize: pt(19), lineHeight: 1 }}>Esenca</span>
              </span>
            </span>
          </span>
          <span className="min-w-0">
            <span className="block font-semibold" style={{ fontSize: pt(16) }}>
              {example.name}
            </span>
            <span className="block" style={{ fontSize: pt(14), color: IG.grey }}>
              {example.category}
            </span>
          </span>
        </div>

        {/* bio and link */}
        <div style={{ padding: `0 ${pt(16)}`, fontSize: pt(14), lineHeight: 1.35 }}>
          {example.bio.map((l) => (
            <p key={l}>{l}</p>
          ))}
          <p className="font-semibold" style={{ color: IG.link }}>
            {example.host}
          </p>
        </div>

        {/* buttons */}
        <div className="flex" style={{ padding: `${pt(12)} ${pt(16)}`, gap: pt(6) }}>
          {["Following", "Message", "Shop"].map((b) => (
            <span key={b} className="grid flex-1 place-items-center font-semibold" style={{ height: pt(32), borderRadius: pt(8), background: IG.button, fontSize: pt(14) }}>
              {b}
            </span>
          ))}
        </div>

        {/* highlights */}
        <div className="flex" style={{ padding: `${pt(4)} ${pt(16)} ${pt(12)}`, gap: pt(18) }}>
          {[
            ["New in", "camp-neroli"],
            ["Gifts", "camp-fleur"],
            ["Notes", "camp-vetiver"],
            ["Reviews", "camp-iris"],
          ].map(([h, img]) => (
            <span key={h} className="flex flex-col items-center" style={{ gap: pt(6), width: pt(64) }}>
              <span className="block overflow-hidden rounded-full" style={{ width: pt(64), height: pt(64), boxShadow: `0 0 0 ${pt(1)} ${IG.line}`, padding: pt(3), background: IG.bg }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img loading="lazy" src={shot(img)} alt="" className="block h-full w-full rounded-full object-cover" style={{ objectPosition: "50% 45%" }} />
              </span>
              <span className="w-full truncate text-center" style={{ fontSize: pt(12) }}>
                {h}
              </span>
            </span>
          ))}
        </div>

        {/* tabs */}
        <div className="flex" style={{ height: pt(44), borderTop: `${pt(1)} solid ${IG.line}` }}>
          {["M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18", "M4 4h16v16H4zM4 9h16M9 4l3 5M14 4l3 5M10 12.5v5l4.5-2.5z", "M12 12.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5.5 20a6.5 6.5 0 0 1 13 0"].map((d, i) => (
            <span key={i} className="relative grid flex-1 place-items-center" style={{ color: i ? IG.grey : IG.ink }}>
              <Icon d={d} size={22} />
              {i === 0 && <span className="absolute inset-x-[22%] bottom-0" style={{ height: pt(1.5), background: IG.ink }} />}
            </span>
          ))}
        </div>

        {/* the grid */}
        <div className="relative" style={{ height: `${Math.ceil(KEEP / 3) * (H + GAP)}cqw` }}>
          {posts.map((n, i) => (
            <div
              key={n}
              className="absolute left-0 top-0"
              style={{
                width: `${W}cqw`,
                height: `${H}cqw`,
                translate: `${(i % 3) * (W + GAP)}cqw ${Math.floor(i / 3) * (H + GAP)}cqw`,
                transition: `translate 0.9s ${ease}`,
              }}
            >
              <div className={`h-full w-full ${n >= FIRST ? "animate-[plans-post-in_0.9s_var(--ease-expo)_both] motion-reduce:animate-none" : ""}`}>
                <Post n={n} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const QUOTES = ["Golden hour, bottled.", "Smell like a Sunday morning.", "Your new signature.", "Wear it like a secret."];

/** One post: eight designs in turn, each with one of the shop's products. */
function Post({ n }: { n: number }) {
  const ps = example.products;
  const p = ps[(n * 5) % ps.length];
  const ink = (q: Product) => (q.dark ? SHOP.ink : "#fff");
  const box = (bg: string, color: string, children: ReactNode, style?: CSSProperties) => (
    <div className="relative h-full w-full overflow-hidden [container-type:inline-size]" style={{ background: bg, color, fontFamily: SHOP.sans, ...style }}>
      {children}
    </div>
  );
  const serif = (size: number, extra?: CSSProperties): CSSProperties => ({ fontFamily: SHOP.serif, fontSize: `${size}cqw`, lineHeight: 0.98, letterSpacing: "-0.01em", ...extra });
  const caps = (size: number, extra?: CSSProperties): CSSProperties => ({ fontSize: `${size}cqw`, letterSpacing: "0.14em", fontWeight: 600, textTransform: "uppercase", ...extra });
  const img = (name: string, style?: CSSProperties) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img loading="lazy" src={shot(name)} alt="" className="absolute inset-0 h-full w-full object-cover" style={style} />
  );

  switch (n % 8) {
    case 0: // new in
      return box(
        p.tone,
        "#fff",
        <>
          {img(`camp-${p.id}`)}
          <span className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: SCRIM }} />
          <p className="absolute left-[8cqw] top-[8cqw]" style={caps(5.6)}>
            New in
          </p>
          <div className="absolute inset-x-[8cqw] bottom-[8cqw]">
            <p style={caps(4.6, { opacity: 0.85 })}>{p.brand}</p>
            <p className="mt-[2cqw]" style={serif(13)}>
              {p.name}
            </p>
          </div>
        </>,
      );
    case 1: // the notes
      return box(
        "#f5efe7",
        SHOP.ink,
        <>
          <span className="absolute left-1/2 top-[9cqw] block -translate-x-1/2 overflow-hidden" style={{ width: "58cqw", height: "60cqw", borderRadius: "29cqw 29cqw 0 0" }}>
            {img(`pack-${p.id}`, { objectPosition: "50% 40%" })}
          </span>
          <div className="absolute inset-x-[9cqw] top-[76cqw] space-y-[3.4cqw]">
            {(["Top", "Heart", "Base"] as const).map((l, i) => (
              <p key={l} className="flex items-baseline justify-between">
                <span style={caps(4, { color: SHOP.grey })}>{l}</span>
                <span style={serif(9)}>{p.notes[i]}</span>
              </p>
            ))}
          </div>
        </>,
      );
    case 2: // a line
      return box(
        p.tone,
        ink(p),
        <>
          <p className="absolute inset-x-[9cqw] top-1/2 -translate-y-1/2 text-center" style={serif(14, { fontStyle: "italic", lineHeight: 1.05 })}>
            {QUOTES[Math.floor(n / 8) % QUOTES.length]}
          </p>
          <p className="absolute inset-x-0 bottom-[9cqw] text-center" style={caps(3.8, { opacity: 0.75 })}>
            {p.name} · {p.brand}
          </p>
        </>,
      );
    case 3: // the sale
      return box(
        SHOP.ink,
        "#fff",
        <>
          <span className="absolute bottom-0 right-0 block overflow-hidden" style={{ width: "50cqw", height: "64cqw", borderTopLeftRadius: "4cqw" }}>
            {img(`pack-${p.id}`)}
          </span>
          <p className="absolute left-[8cqw] top-[8cqw]" style={caps(4.6, { color: "#ff6b6b" })}>
            Weekend sale
          </p>
          <p className="absolute left-[7cqw] top-[18cqw]" style={serif(36, { lineHeight: 0.9 })}>
            −20%
          </p>
          <p className="absolute left-[8cqw] bottom-[9cqw] w-[34cqw]" style={{ fontSize: "5cqw", lineHeight: 1.3, opacity: 0.8 }}>
            On selected perfume, until Sunday
          </p>
        </>,
      );
    case 4: // framed
      return box(
        "#fbf8f4",
        SHOP.ink,
        <>
          <span className="absolute inset-x-[7cqw] top-[7cqw] block overflow-hidden" style={{ height: "96cqw", borderRadius: "1.5cqw" }}>
            {img(`camp-${p.id}`)}
          </span>
          <p className="absolute left-[8cqw] bottom-[11cqw]" style={serif(10)}>
            {p.name}
          </p>
          <p className="absolute left-[8cqw] bottom-[5.5cqw]" style={caps(3.6, { color: SHOP.grey })}>
            {p.kind} · {p.ml} ml
          </p>
        </>,
      );
    case 5: // the gift edit
      return box(
        "#efe5da",
        SHOP.ink,
        <>
          <p className="absolute inset-x-[8cqw] top-[9cqw]" style={caps(4.2, { color: SHOP.plum })}>
            Gift guide
          </p>
          <p className="absolute inset-x-[8cqw] top-[18cqw]" style={serif(15)}>
            The gift edit
          </p>
          <div className="absolute inset-x-[6cqw] bottom-[8cqw] grid grid-cols-3 gap-[2cqw]">
            {[0, 2, 4].map((k) => {
              const q = ps[(n + k) % ps.length];
              return (
                <span key={k} className="relative block overflow-hidden" style={{ height: "40cqw", borderRadius: "1.5cqw" }}>
                  {img(`pack-${q.id}`)}
                </span>
              );
            })}
          </div>
        </>,
      );
    case 6: // scent of the week
      return box(
        p.tone,
        ink(p),
        <>
          {img(`camp-${p.id}`)}
          <p className="absolute inset-x-0 top-[9cqw] text-center" style={serif(9.5, { fontStyle: "italic" })}>
            Scent of the week
          </p>
          <p className="absolute inset-x-0 bottom-[9cqw] text-center" style={caps(4.4)}>
            {p.name}
          </p>
        </>,
      );
    default: // find your scent
      return box(
        "#fff",
        SHOP.ink,
        <>
          <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-[1cqw]">
            {[0, 1, 2, 3].map((k) => (
              <span key={k} className="relative block overflow-hidden">
                {img(`camp-${ps[(n + k * 2 + 1) % ps.length].id}`)}
              </span>
            ))}
          </div>
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-white" style={{ padding: "3cqw 6cqw", ...serif(8.5) }}>
            Find your scent
          </span>
        </>,
      );
  }
}

function Icon({ d, size = 24 }: { d: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" style={{ width: pt(size), height: pt(size) }} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" style={{ width: pt(14), height: pt(14) }} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
