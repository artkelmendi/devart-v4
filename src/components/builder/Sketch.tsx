"use client";

import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * The site builder's live sketch: a small but whole home page for a business name, a kind of
 * business and a mood. Each mood is its own art direction, not a recolour:
 *   Warm   a deep green hero panel on cream: a big serif name, the pattern in an arch window
 *          with a terracotta stamp, a menu with dotted leaders (replaced the plain "Calm"
 *          editorial page, which the user found too dry, 2026-12-10)
 *   Sharp  Swiss: a full-width wordmark, hairline columns, a table that inverts when picked
 *   Bold   a poster: condensed capitals, a turning badge, a ticker band, chunky chips
 * Every page carries a tile pattern made from the name (one tile per letter, so it fills in as
 * the name is typed) in the mood's palette: the brand graphic, in exact geometry, no pictures.
 * Two layouts: one screen for the laptop, a scrolling page for the phone (its menu opens).
 * Items can be picked (added to the order, a slot chosen), shared by both devices through
 * `picked`/`onPick`. Every size is in cqw of the web area, so the page scales with its frame.
 */

export type KindId = "cafe" | "clinic" | "shop" | "studio";
export type MoodId = "warm" | "sharp" | "bold";
type Item = [string, string];

type Kind = {
  label: string;
  nav: [string, string];
  btn: string;
  /** the nav button once something is picked */
  picked: (n: number, first: Item) => string;
  pick: "many" | "one";
  note: string;
  head: string;
  line: string;
  cta: string;
  second: string;
  list: { title: string; items: Item[] };
  facts: (handle: string, host: string) => Item[];
  words: string[];
};

export const KINDS: Record<KindId, Kind> = {
  cafe: {
    label: "Café",
    nav: ["Menu", "Visit"],
    btn: "Order",
    picked: (n) => `Order (${n})`,
    pick: "many",
    note: "Fresh bread out of the oven at 7:00, every day",
    head: "Espresso, sourdough and a seat by the window.",
    line: "We roast in small batches and bake before we open. Come early for the almond croissants.",
    cta: "See the menu",
    second: "Find us",
    list: {
      title: "Today",
      items: [["Espresso", "€1.20"], ["Macchiato", "€1.40"], ["Flat white", "€2.00"], ["Sourdough & butter", "€2.50"], ["Almond croissant", "€2.20"]],
    },
    facts: (h) => [["Open", "Every day, 7–19"], ["Find us", "Old Bazaar, Pejë"], ["Follow", `@${h}`]],
    words: ["Espresso", "Sourdough", "Flat white", "Croissants", "Open at seven"],
  },
  clinic: {
    label: "Clinic",
    nav: ["Treatments", "Our team"],
    btn: "Book",
    picked: (_, it) => `Book ${it[0]}`,
    pick: "one",
    note: "Taking new patients this month",
    head: "Check-ups and treatment, without the long wait.",
    line: "Same-week appointments, clear prices before we start and a team that explains every step.",
    cta: "Book a visit",
    second: "See prices",
    list: { title: "Free today", items: [["14:30", "Check-up"], ["15:15", "Cleaning"], ["16:00", "Consultation"], ["17:30", "Check-up"]] },
    facts: (h) => [["Hours", "Mon–Sat, 8–20"], ["Find us", "City centre, Pejë"], ["Follow", `@${h}`]],
    words: ["Check-ups", "Cleaning", "Whitening", "Implants", "Same-week visits"],
  },
  shop: {
    label: "Shop",
    nav: ["New in", "Collections"],
    btn: "Bag (0)",
    picked: (n) => `Bag (${n})`,
    pick: "many",
    note: "Free delivery across Kosovo on orders over €40",
    head: "Clothes cut to be worn for years, not seasons.",
    line: "Linen, wool and heavy cotton, made in small runs. New pieces every Friday.",
    cta: "Shop new in",
    second: "Our story",
    list: { title: "New this week", items: [["Linen shirt", "€49"], ["Wool overshirt", "€89"], ["Canvas tote", "€24"], ["Heavy cotton tee", "€22"]] },
    facts: (h) => [["Delivery", "Free over €40"], ["Returns", "Within 30 days"], ["Follow", `@${h}`]],
    words: ["Linen", "Wool", "Heavy cotton", "New on Fridays", "Free delivery"],
  },
  studio: {
    label: "Studio",
    nav: ["Work", "About"],
    btn: "Contact",
    picked: (_, it) => `Ask about ${it[0]}`,
    pick: "one",
    note: "Now booking projects for spring",
    head: "Branding and websites for shops, cafés and clinics.",
    line: "A small team of three. Most projects take six to ten weeks, from the first sketch to launch day.",
    cta: "Start a project",
    second: "See the work",
    list: { title: "Recent work", items: [["Northfield", "Identity"], ["Lume", "Website"], ["Okra", "Packaging"], ["Arba", "Signage"]] },
    facts: (h, host) => [["Based", "Pejë, working everywhere"], ["Email", `hello@${host}`], ["Follow", `@${h}`]],
    words: ["Identity", "Websites", "Packaging", "Signage", "Booking spring"],
  },
};

type ShapeId = "circle" | "dot" | "quarter" | "half" | "leaf" | "arch" | "triangle" | "bar" | "square" | "slab";

type Mood = {
  label: string;
  bg: string;
  ink: string;
  soft: string;
  line: string;
  accent: string;
  onAccent: string;
  /** quiet fill: empty tiles, panels */
  panel: string;
  /** the picker's swatch, when it isn't the page colours */
  swatch?: { bg: string; ink: string };
  tone: "light" | "dark";
  display: CSSProperties;
  /** tile colours */
  palette: string[];
  shapes: ShapeId[];
  /** average glyph width of the display face in em: the first guess before measuring */
  charW: number;
};

const SERIF = "var(--font-serif), Georgia, serif";
const SANS = "var(--font-archivo), ui-sans-serif, system-ui, sans-serif";

export const MOODS: Record<MoodId, Mood> = {
  warm: {
    label: "Warm",
    bg: "#f4ead8",
    ink: "#1d2b22",
    soft: "rgba(29,43,34,0.64)",
    line: "rgba(29,43,34,0.16)",
    accent: "#cf5b37",
    onAccent: "#fff6e8",
    // the hero panel, and the empty tiles in it (so the arch fills in as the name is typed)
    panel: "#21402f",
    tone: "light",
    display: { fontFamily: SERIF, fontWeight: 400, letterSpacing: "-0.02em", lineHeight: 0.95 },
    swatch: { bg: "#21402f", ink: "#f4ead8" },
    palette: ["#cf5b37", "#8fae8b", "#efc26a", "#f4ead8", "#2f5a43"],
    shapes: ["circle", "quarter", "half", "leaf", "arch", "dot"],
    charW: 0.46,
  },
  sharp: {
    label: "Sharp",
    bg: "#ffffff",
    ink: "#111111",
    soft: "rgba(17,17,17,0.6)",
    line: "rgba(17,17,17,0.14)",
    accent: "#2451a2",
    onAccent: "#ffffff",
    panel: "#f1f0ec",
    tone: "light",
    display: { fontFamily: SANS, fontWeight: 650, letterSpacing: "-0.04em", lineHeight: 0.9, fontVariationSettings: '"wdth" 112' },
    palette: ["#111111", "#2451a2", "#e9e7e1", "#ffffff", "#2451a2", "#e8412c"],
    shapes: ["quarter", "half", "triangle", "bar", "square", "circle"],
    charW: 0.62,
  },
  bold: {
    label: "Bold",
    bg: "#1f3dff",
    ink: "#ffffff",
    soft: "rgba(255,255,255,0.78)",
    line: "rgba(255,255,255,0.3)",
    accent: "#ffe14d",
    onAccent: "#10133a",
    panel: "rgba(255,255,255,0.1)",
    tone: "dark",
    display: {
      fontFamily: SANS,
      fontWeight: 800,
      letterSpacing: "-0.01em",
      lineHeight: 0.84,
      fontVariationSettings: '"wdth" 62',
      textTransform: "uppercase",
    },
    palette: ["#ffe14d", "#ffffff", "#ff8fb1", "#0d1f9e", "#ffe14d"],
    shapes: ["circle", "quarter", "half", "triangle", "leaf", "slab"],
    charW: 0.47,
  },
};

/** the name as a web address: "Kafe Lisë" → kafelise.com */
export function domainFor(name: string) {
  return `${handleFor(name)}.com`;
}
export const handleFor = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "") || "yourbusiness";

export const shownName = (name: string) => name.trim() || "Your business";

/* ------------------------------------------------------------------ */

type Props = {
  name: string;
  kind: KindId;
  mood: MoodId;
  layout: "desktop" | "phone";
  picked: number[];
  onPick?: (i: number) => void;
  delay?: number;
};

type View = {
  shown: string;
  initial: string;
  host: string;
  handle: string;
  kind: KindId;
  k: Kind;
  m: Mood;
  picked: number[];
  onPick: (i: number) => void;
  btn: string;
  still: boolean;
  rise: string;
};

export function Sketch(props: Props) {
  // remember the mood on screen, so a change can wipe the old page off the new one
  const [cur, setCur] = useState(props.mood);
  const [prev, setPrev] = useState<MoodId | null>(null);
  if (props.mood !== cur) {
    setPrev(cur);
    setCur(props.mood);
  }
  return (
    <div data-sketch="" className="absolute inset-0">
      <Page {...props} mood={cur} />
      {prev && (
        <div
          key={`${prev}-${cur}`}
          className="pointer-events-none absolute inset-0 animate-[sketch-wipe_0.95s_var(--ease-in-out-expo)_both] motion-reduce:hidden"
          style={{ animationDelay: `${props.delay ?? 0}s` }}
          onAnimationEnd={() => setPrev(null)}
        >
          <Page {...props} mood={prev} still />
        </div>
      )}
    </div>
  );
}

function Page({ name, kind, mood, layout, picked, onPick, still = false }: Props & { still?: boolean }) {
  const k = KINDS[kind];
  const m = MOODS[mood];
  const shown = shownName(name);
  const handle = handleFor(name);
  const v: View = {
    shown,
    initial: Array.from(shown)[0].toUpperCase(),
    host: `${handle}.com`,
    handle,
    kind,
    k,
    m,
    picked,
    onPick: (i) => !still && onPick?.(i),
    btn: picked.length ? k.picked(picked.length, k.list.items[picked[0]]) : k.btn,
    still,
    rise: still ? "" : "animate-[sketch-in_0.7s_var(--ease-expo)_both] motion-reduce:animate-none",
  };
  const P = layout === "desktop" ? { warm: WarmDesk, sharp: SharpDesk, bold: BoldDesk }[mood] : { warm: WarmPhone, sharp: SharpPhone, bold: BoldPhone }[mood];
  return (
    <div className="absolute inset-0 flex flex-col overflow-hidden" style={{ background: m.bg, color: m.ink, fontFamily: SANS }}>
      <P {...v} />
    </div>
  );
}

/* ------------------------------ Warm ------------------------------ */
// a cream page with a deep green hero panel: the name in a big serif, the name's pattern framed
// in an arch window with a terracotta stamp on it, and a menu with dotted leaders

function Stamp({ v, size, style }: { v: View; size: string; style?: CSSProperties }) {
  const { m, k } = v;
  const [label, value] = k.facts(v.handle, v.host)[0];
  return (
    <div
      className="absolute grid place-items-center rounded-full text-center"
      style={{ width: size, height: size, background: m.accent, color: m.onAccent, rotate: "-9deg", boxShadow: `0 0 0 0.35em ${m.bg}`, ...style }}
    >
      <span style={{ fontSize: `calc(${size} * 0.1)`, lineHeight: 1.2, padding: "0 13%", textWrap: "balance" }}>
        <span className="block" style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: "1.9em", lineHeight: 1, marginBottom: "0.2em" }}>
          {label}
        </span>
        <span className="block" style={{ opacity: 0.9 }}>
          {value}
        </span>
      </span>
    </div>
  );
}

function Arch({ v, cols, rows, style }: { v: View; cols: number; rows: number; style?: CSSProperties }) {
  return (
    // framed in cream like a window, so its outline reads even where a tile shares the panel's green
    <div style={{ padding: "0.32em", borderRadius: "999px 999px 0.7em 0.7em", background: v.m.bg, ...style }}>
      <div className="overflow-hidden" style={{ borderRadius: "999px 999px 0.4em 0.4em" }}>
        <Tiles shown={v.shown} m={v.m} cols={cols} rows={rows} />
      </div>
    </div>
  );
}

/** a menu line: name, dotted leader, price (or time), and the add / choose mark */
function Leader({ v, i, a, b, size, mark }: { v: View; i: number; a: string; b: string; size: string; mark: string }) {
  const { m } = v;
  return (
    <Pick v={v} i={i} className="flex w-full items-center text-left" style={{ gap: "0.6em", fontSize: size }}>
      <span className="shrink-0" style={{ fontFamily: SERIF, fontSize: "1.2em", lineHeight: 1.1 }}>
        {a}
      </span>
      <span className="min-w-[1em] flex-1 self-end" style={{ borderBottom: `0.14em dotted ${m.soft}`, marginBottom: "0.38em" }} />
      <span className="shrink-0" style={{ color: m.soft }}>
        {b}
      </span>
      <Mark v={v} on={v.picked.includes(i)} size={mark} />
    </Pick>
  );
}

function WarmDesk(v: View) {
  const { m, k } = v;
  const cream = m.bg;
  return (
    <>
      <div className="grid shrink-0 items-center" style={{ gridTemplateColumns: "1fr auto 1fr", height: "5.6cqw", paddingInline: "3.4cqw" }}>
        <Logo v={v} size="1.75cqw" max="30cqw" />
        <span className="flex" style={{ gap: "2.6cqw", fontSize: "1.1cqw", color: m.soft }}>
          <span>{k.nav[0]}</span>
          <span>{k.nav[1]}</span>
          <span>{k.list.title}</span>
        </span>
        <span className="flex justify-end">
          <NavBtn v={v} style={{ background: m.accent, color: m.onAccent, borderRadius: 999, padding: "0.75cqw 1.6cqw", fontSize: "1.05cqw" }} />
        </span>
      </div>

      <div key={v.kind} className={`flex min-h-0 flex-1 flex-col ${v.rise}`}>
        <div
          className="relative grid min-h-0 flex-1 items-center"
          style={{ margin: "0 2cqw", borderRadius: "2.2cqw", background: m.panel, color: cream, gridTemplateColumns: "1fr 21cqw", gap: "4cqw", padding: "2.6cqw 3.6cqw 2.6cqw 3.6cqw" }}
        >
          <div className="min-w-0">
            <p className="flex items-center" style={{ gap: "0.7cqw", fontSize: "1cqw", opacity: 0.8 }}>
              <span className="rounded-full" style={{ width: "0.6cqw", height: "0.6cqw", background: m.palette[2] }} />
              {k.note}
            </p>
            <div style={{ marginTop: "1.4cqw" }}>
              <Fit text={v.shown} max={8.6} width={48} m={m} />
            </div>
            <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: "2.25cqw", lineHeight: 1.15, marginTop: "1.4cqw", maxWidth: "36cqw", color: m.palette[2] }}>{k.head}</p>
            <p style={{ fontSize: "1.1cqw", lineHeight: 1.55, marginTop: "1.2cqw", opacity: 0.75, maxWidth: "34cqw" }}>{k.line}</p>
            <div className="flex items-center" style={{ gap: "2cqw", marginTop: "2.2cqw", fontSize: "1.1cqw" }}>
              <span style={{ background: cream, color: m.panel, borderRadius: 999, padding: "1cqw 2.1cqw", fontWeight: 560 }}>{k.cta}</span>
              <span style={{ textDecoration: "underline", textUnderlineOffset: "0.35em", textDecorationThickness: "1px" }}>{k.second}</span>
            </div>
          </div>
          <div className="relative self-end">
            <Arch v={v} cols={2} rows={3} style={{ fontSize: "1.6cqw" }} />
            <Stamp v={v} size="8.4cqw" style={{ left: "-4.6cqw", top: "8cqw" }} />
          </div>
        </div>

        <div className="grid shrink-0 items-center" style={{ gridTemplateColumns: "11cqw 1fr 1fr", columnGap: "3.4cqw", rowGap: "0.7cqw", padding: "1.7cqw 3.6cqw 2cqw" }}>
          <p className="row-span-2" style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: "2.3cqw", lineHeight: 1 }}>
            {k.list.title}
          </p>
          {k.list.items.slice(0, 4).map(([a, b], i) => (
            <Leader key={a} v={v} i={i} a={a} b={b} size="1.05cqw" mark="1.9cqw" />
          ))}
        </div>
      </div>
    </>
  );
}

function WarmPhone(v: View) {
  const { m, k } = v;
  const cream = m.bg;
  return (
    <PhoneShell
      v={v}
      nav={(burger) => (
        <div className="flex items-center justify-between" style={{ height: "15cqw", paddingInline: "6cqw" }}>
          <Logo v={v} size="4.8cqw" max="62cqw" />
          {burger}
        </div>
      )}
    >
      <div key={v.kind} className={v.rise}>
        <div className="relative" style={{ margin: "1cqw 3.5cqw 0", borderRadius: "7cqw", background: m.panel, color: cream, padding: "8cqw 6cqw 6cqw" }}>
          <p className="flex items-center" style={{ gap: "2cqw", fontSize: "3cqw", opacity: 0.8 }}>
            <span className="shrink-0 rounded-full" style={{ width: "1.8cqw", height: "1.8cqw", background: m.palette[2] }} />
            {k.note}
          </p>
          <div style={{ marginTop: "4cqw" }}>
            <Fit text={v.shown} max={17} width={80} m={m} />
          </div>
          <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: "6.4cqw", lineHeight: 1.12, marginTop: "3.5cqw", color: m.palette[2] }}>{k.head}</p>
          <p style={{ fontSize: "3.6cqw", lineHeight: 1.5, marginTop: "3.5cqw", opacity: 0.75 }}>{k.line}</p>
          <div className="grid place-items-center" style={{ height: "12.5cqw", marginTop: "6cqw", background: cream, color: m.panel, borderRadius: 999, fontSize: "3.9cqw", fontWeight: 560 }}>
            {k.cta}
          </div>
          <div className="relative" style={{ margin: "9cqw 5cqw 0" }}>
            <Arch v={v} cols={3} rows={3} style={{ fontSize: "4cqw" }} />
            <Stamp v={v} size="25cqw" style={{ right: "-6cqw", top: "-5cqw" }} />
          </div>
        </div>
        <div style={{ padding: "11cqw 6cqw 0" }}>
          <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: "8.4cqw", marginBottom: "5cqw", lineHeight: 1 }}>{k.list.title}</p>
          <div className="flex flex-col" style={{ gap: "4.6cqw" }}>
            {k.list.items.map(([a, b], i) => (
              <Leader key={a} v={v} i={i} a={a} b={b} size="3.6cqw" mark="7cqw" />
            ))}
          </div>
        </div>
        <Facts v={v} label={{ fontSize: "3.1cqw", color: m.soft }} value={{ fontFamily: SERIF, fontSize: "5.4cqw", marginTop: "0.8cqw" }} pad="6cqw" />
        <Foot v={v} pad="6cqw" />
      </div>
    </PhoneShell>
  );
}

/* ------------------------------ Sharp ----------------------------- */

function SharpDesk(v: View) {
  const { m, k } = v;
  return (
    <>
      <div className="flex shrink-0 items-center justify-between" style={{ height: "5cqw", paddingInline: "3cqw", borderBottom: `1px solid ${m.line}` }}>
        <Logo v={v} size="1.25cqw" max="40cqw" />
        <span className="flex items-center" style={{ gap: "2.6cqw", fontSize: "1.05cqw" }}>
          <span style={{ color: m.soft }}>{k.nav[0]}</span>
          <span style={{ color: m.soft }}>{k.nav[1]}</span>
          <NavBtn v={v} style={{ background: m.accent, color: m.onAccent, padding: "0.75cqw 1.4cqw", fontWeight: 600 }} />
        </span>
      </div>
      <div key={v.kind} className={`flex min-h-0 flex-1 flex-col ${v.rise}`}>
        <div style={{ padding: "2.3cqw 3cqw 2.1cqw", borderBottom: `1px solid ${m.line}` }}>
          <Fit text={v.shown} max={11.5} width={94} m={m} />
        </div>
        <div className="grid min-h-0 flex-1" style={{ gridTemplateColumns: "1.05fr 0.95fr 1.2fr" }}>
          <div className="flex flex-col justify-between" style={{ padding: "2.2cqw 2.4cqw 2.2cqw 3cqw" }}>
            <div>
              <p style={{ fontSize: "2.05cqw", fontWeight: 560, lineHeight: 1.12, letterSpacing: "-0.02em" }}>{k.head}</p>
              <p style={{ fontSize: "1.08cqw", lineHeight: 1.5, marginTop: "1.3cqw", color: m.soft }}>{k.line}</p>
            </div>
            <div className="flex items-center" style={{ gap: "1.8cqw", fontSize: "1.05cqw" }}>
              <span className="flex items-center" style={{ background: m.accent, color: m.onAccent, padding: "0.95cqw 1.5cqw", gap: "1.6cqw", fontWeight: 600 }}>
                {k.cta}
                <Arrow size="1cqw" />
              </span>
              <span style={{ borderBottom: `1px solid ${m.ink}` }}>{k.second}</span>
            </div>
          </div>
          <div style={{ padding: "2.2cqw 2.4cqw", borderLeft: `1px solid ${m.line}` }}>
            <Tiles shown={v.shown} m={m} cols={2} rows={2} />
          </div>
          <div style={{ padding: "2.2cqw 3cqw 2.2cqw 2.4cqw", borderLeft: `1px solid ${m.line}` }}>
            <p style={{ fontSize: "0.88cqw", letterSpacing: "0.08em", textTransform: "uppercase", color: m.soft, marginBottom: "1cqw" }}>{k.list.title}</p>
            {k.list.items.slice(0, 4).map(([a, b], i) => {
              const on = v.picked.includes(i);
              return (
                <Pick
                  key={a}
                  v={v}
                  i={i}
                  className="flex w-full items-baseline justify-between text-left transition-colors duration-300"
                  style={{ borderTop: `1px solid ${on ? m.ink : m.line}`, padding: "0.95cqw 0.7cqw", fontSize: "1.1cqw", background: on ? m.ink : "transparent", color: on ? m.bg : m.ink }}
                >
                  <span>{a}</span>
                  <span className="tabular-nums" style={{ color: on ? m.bg : m.soft }}>
                    {b}
                  </span>
                </Pick>
              );
            })}
          </div>
        </div>
        <div className="grid shrink-0" style={{ gridTemplateColumns: "repeat(3, 1fr)", borderTop: `1px solid ${m.line}`, padding: "1.2cqw 3cqw", fontSize: "0.95cqw", gap: "2.4cqw" }}>
          {k.facts(v.handle, v.host).map(([a, b]) => (
            <span key={a} className="flex" style={{ gap: "1cqw" }}>
              <span style={{ color: m.soft }}>{a}</span>
              <span>{b}</span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}

function SharpPhone(v: View) {
  const { m, k } = v;
  return (
    <PhoneShell
      v={v}
      nav={(burger) => (
        <div className="flex items-center justify-between" style={{ height: "14cqw", paddingInline: "5cqw", borderBottom: `1px solid ${m.line}` }}>
          <Logo v={v} size="4.3cqw" max="54cqw" />
          <span className="flex items-center" style={{ gap: "4cqw" }}>
            <NavBtn v={v} style={{ background: m.accent, color: m.onAccent, padding: "1.8cqw 2.8cqw", fontSize: "3.1cqw", fontWeight: 600 }} />
            {burger}
          </span>
        </div>
      )}
    >
      <div key={v.kind} className={v.rise}>
        <div style={{ padding: "6cqw 5cqw 5cqw", borderBottom: `1px solid ${m.line}` }}>
          <Fit text={v.shown} max={24} width={90} m={m} />
        </div>
        <div style={{ padding: "6cqw 5cqw 8cqw" }}>
          <p style={{ fontSize: "6.4cqw", fontWeight: 560, lineHeight: 1.12, letterSpacing: "-0.02em" }}>{k.head}</p>
          <p style={{ fontSize: "3.7cqw", lineHeight: 1.5, marginTop: "3.5cqw", color: m.soft }}>{k.line}</p>
          <div className="flex items-center justify-between" style={{ height: "12.5cqw", marginTop: "6cqw", paddingInline: "4.5cqw", background: m.accent, color: m.onAccent, fontSize: "3.9cqw", fontWeight: 600 }}>
            {k.cta}
            <Arrow size="3.6cqw" />
          </div>
        </div>
        <Tiles shown={v.shown} m={m} cols={4} rows={2} style={{ borderBlock: `1px solid ${m.line}` }} />
        <div style={{ padding: "8cqw 5cqw 0" }}>
          <p style={{ fontSize: "2.9cqw", letterSpacing: "0.08em", textTransform: "uppercase", color: m.soft, marginBottom: "2.5cqw" }}>{k.list.title}</p>
          {k.list.items.map(([a, b], i) => {
            const on = v.picked.includes(i);
            return (
              <Pick
                key={a}
                v={v}
                i={i}
                className="flex w-full items-baseline justify-between text-left transition-colors duration-300"
                style={{ borderTop: `1px solid ${on ? m.ink : m.line}`, padding: "3.6cqw 2.4cqw", fontSize: "4.2cqw", background: on ? m.ink : "transparent", color: on ? m.bg : m.ink }}
              >
                <span>{a}</span>
                <span className="tabular-nums" style={{ color: on ? m.bg : m.soft }}>
                  {b}
                </span>
              </Pick>
            );
          })}
        </div>
        <Facts v={v} label={{ fontSize: "3cqw", color: m.soft }} value={{ fontSize: "4.2cqw", marginTop: "0.8cqw", fontWeight: 500 }} pad="5cqw" />
        <Foot v={v} pad="5cqw" />
      </div>
    </PhoneShell>
  );
}

/* ------------------------------ Bold ------------------------------ */

const caps: CSSProperties = { textTransform: "uppercase", fontVariationSettings: '"wdth" 80', fontWeight: 700, letterSpacing: "0.02em" };

function BoldDesk(v: View) {
  const { m, k } = v;
  return (
    <>
      <div className="flex shrink-0 items-center justify-between" style={{ height: "5.2cqw", paddingInline: "3cqw" }}>
        <Logo v={v} size="1.75cqw" max="36cqw" />
        <span className="flex items-center" style={{ gap: "2.4cqw", fontSize: "1cqw", ...caps }}>
          <span>{k.nav[0]}</span>
          <span>{k.nav[1]}</span>
          <NavBtn v={v} style={{ background: m.accent, color: m.onAccent, borderRadius: 999, padding: "0.75cqw 1.5cqw" }} />
        </span>
      </div>
      <div key={v.kind} className={`relative flex min-h-0 flex-1 flex-col ${v.rise}`}>
        <div style={{ padding: "1.2cqw 3cqw 0" }}>
          <Fit text={v.shown} max={14.5} width={94} m={m} />
        </div>
        <div className="grid min-h-0 flex-1 items-start" style={{ gridTemplateColumns: "1fr 22cqw", gap: "5cqw", padding: "2.6cqw 3cqw 0" }}>
          <div>
            <p style={{ ...m.display, fontSize: "3.4cqw", lineHeight: 0.95, maxWidth: "44cqw" }}>{k.head}</p>
            <p style={{ fontSize: "1.12cqw", lineHeight: 1.5, marginTop: "1.4cqw", color: m.soft, maxWidth: "36cqw" }}>{k.line}</p>
            <div className="flex" style={{ gap: "1cqw", marginTop: "2.2cqw", fontSize: "1.05cqw", ...caps }}>
              <span style={{ background: m.accent, color: m.onAccent, borderRadius: 999, padding: "1cqw 2cqw" }}>{k.cta}</span>
              <span style={{ border: `0.14cqw solid ${m.ink}`, borderRadius: 999, padding: "0.86cqw 1.86cqw" }}>{k.second}</span>
            </div>
          </div>
          <div className="relative">
            <Tiles shown={v.shown} m={m} cols={2} rows={2} radius="1.2cqw" gap="0.6cqw" />
            <Badge v={v} className="absolute" style={{ width: "10.5cqw", left: "-5.5cqw", top: "-4cqw" }} />
          </div>
        </div>
        <Ticker v={v} size="1.5cqw" style={{ margin: "2.4cqw -2cqw 0", rotate: "-1.4deg" }} />
        <div className="flex flex-wrap" style={{ gap: "0.8cqw", padding: "2cqw 3cqw 2.4cqw" }}>
          {k.list.items.slice(0, 4).map(([a, b], i) => (
            <Chip key={a} v={v} i={i} style={{ fontSize: "1cqw", padding: "0.7cqw 1.3cqw", borderWidth: "0.14cqw" }}>
              {a} <span style={{ opacity: 0.7 }}>{b}</span>
            </Chip>
          ))}
        </div>
      </div>
    </>
  );
}

function BoldPhone(v: View) {
  const { m, k } = v;
  // a poster: one word per line, as big as the longest allows
  const lines = v.shown.split(/\s+/).filter(Boolean).join("\n");
  return (
    <PhoneShell
      v={v}
      nav={(burger) => (
        <div className="flex items-center justify-between" style={{ height: "14cqw", paddingInline: "5cqw" }}>
          <Logo v={v} size="5.6cqw" max="46cqw" />
          <span className="flex items-center" style={{ gap: "4cqw" }}>
            <NavBtn v={v} style={{ background: m.accent, color: m.onAccent, borderRadius: 999, padding: "1.8cqw 3cqw", fontSize: "3cqw", ...caps }} />
            {burger}
          </span>
        </div>
      )}
    >
      <div key={v.kind} className={v.rise}>
        <div style={{ padding: "3cqw 5cqw 0" }}>
          <Fit text={lines} max={30} width={90} m={m} lh={0.94} />
        </div>
        <div className="grid items-start" style={{ gridTemplateColumns: "1fr 27cqw", gap: "4cqw", padding: "5cqw 5cqw 0" }}>
          <p style={{ ...m.display, fontSize: "7.6cqw", lineHeight: 0.95 }}>{k.head}</p>
          <Badge v={v} style={{ width: "27cqw", marginTop: "-9cqw" }} />
        </div>
        <div style={{ padding: "0 5cqw" }}>
          <p style={{ fontSize: "3.8cqw", lineHeight: 1.5, marginTop: "4cqw", color: m.soft }}>{k.line}</p>
          <div className="grid place-items-center" style={{ height: "13cqw", marginTop: "6cqw", background: m.accent, color: m.onAccent, borderRadius: 999, fontSize: "3.8cqw", ...caps }}>
            {k.cta}
          </div>
          <div className="grid place-items-center" style={{ height: "13cqw", marginTop: "2.5cqw", border: `0.6cqw solid ${m.ink}`, borderRadius: 999, fontSize: "3.8cqw", ...caps }}>
            {k.second}
          </div>
        </div>
        <Ticker v={v} size="5cqw" style={{ margin: "11cqw -3cqw 0", rotate: "-2deg" }} />
        <Tiles shown={v.shown} m={m} cols={2} rows={2} radius="3cqw" gap="2cqw" style={{ margin: "11cqw 5cqw 0" }} />
        <div style={{ padding: "9cqw 5cqw 0" }}>
          <p style={{ ...m.display, fontSize: "9cqw", marginBottom: "4cqw" }}>{k.list.title}</p>
          <div className="flex flex-wrap" style={{ gap: "2.2cqw" }}>
            {k.list.items.map(([a, b], i) => (
              <Chip key={a} v={v} i={i} style={{ fontSize: "3.5cqw", padding: "2.6cqw 4cqw", borderWidth: "0.5cqw" }}>
                {a} <span style={{ opacity: 0.7 }}>{b}</span>
              </Chip>
            ))}
          </div>
        </div>
        <Facts v={v} label={{ fontSize: "2.9cqw", color: m.soft, ...caps }} value={{ ...m.display, fontSize: "6.4cqw", marginTop: "1.2cqw", lineHeight: 1 }} pad="5cqw" />
        <Foot v={v} pad="5cqw" />
      </div>
    </PhoneShell>
  );
}

/* ----------------------------- pieces ----------------------------- */

/** the phone page: scrolls inside the phone (nav sticks), and its menu button opens a menu */
function PhoneShell({ v, top, nav, children }: { v: View; top?: ReactNode; nav: (burger: ReactNode) => ReactNode; children: ReactNode }) {
  const { m, k } = v;
  const [open, setOpen] = useState(false);
  const burger = (
    <button type="button" tabIndex={-1} onClick={() => !v.still && setOpen((o) => !o)} className="relative shrink-0" style={{ width: "7cqw", height: "7cqw" }}>
      {[-1, 1].map((s) => (
        <span
          key={s}
          className="absolute left-[8%] right-[8%] top-1/2 transition-[translate,rotate] duration-500 ease-[var(--ease-expo)]"
          style={{ height: "0.6cqw", marginTop: "-0.3cqw", background: m.ink, borderRadius: "1cqw", translate: open ? "0 0" : `0 ${s * 0.9}cqw`, rotate: open ? `${s * 45}deg` : "0deg" }}
        />
      ))}
    </button>
  );
  return (
    <div className="absolute inset-0">
      <div data-lenis-prevent="" className="absolute inset-0 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ touchAction: "pan-y" }}>
        {top}
        <div className="sticky top-0 z-10" style={{ background: m.bg }}>
          {nav(burger)}
        </div>
        {children}
        {/* room under Safari's floating bar */}
        <div style={{ height: "26cqw" }} />
      </div>
      {open && (
        <div className="absolute inset-0 z-20 flex flex-col" style={{ background: m.bg }}>
          {nav(burger)}
          <div className="flex flex-1 flex-col animate-[sketch-in_0.5s_var(--ease-expo)_both]" style={{ padding: "5cqw 6cqw 30cqw" }} onClick={() => setOpen(false)}>
            {[k.nav[0], k.nav[1], k.list.title, "Contact"].map((l) => (
              <span key={l} style={{ ...m.display, fontSize: "9.5cqw", lineHeight: 1.1, padding: "3.4cqw 0", borderBottom: `1px solid ${m.line}` }}>
                {l}
              </span>
            ))}
            <span className="mt-auto" style={{ fontSize: "3.4cqw", color: m.soft }}>
              {k.facts(v.handle, v.host)[0].join(" · ")}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function Logo({ v, size, max }: { v: View; size: string; max: string }) {
  const { m } = v;
  const name = (
    <span className="truncate" style={{ ...m.display, lineHeight: 1.15, maxWidth: max }}>
      {v.shown}
    </span>
  );
  if (m === MOODS.warm)
    return (
      <span className="flex min-w-0 items-center" style={{ fontSize: size, gap: "0.45em" }}>
        <span className="grid shrink-0 place-items-center" style={{ width: "1.3em", height: "1.55em", borderRadius: "999px 999px 0.15em 0.15em", background: m.panel, color: m.bg, fontFamily: SERIF, fontStyle: "italic", fontSize: "0.95em", paddingTop: "0.15em" }}>
          {v.initial}
        </span>
        <span className="truncate" style={{ ...m.display, fontStyle: "italic", lineHeight: 1.15, maxWidth: max }}>
          {v.shown}
        </span>
      </span>
    );
  if (m === MOODS.sharp)
    return (
      <span className="flex min-w-0 items-center" style={{ fontSize: size, gap: "0.55em" }}>
        <span className="grid shrink-0 place-items-center" style={{ width: "1.5em", height: "1.5em", background: m.ink, color: m.bg, fontWeight: 700, fontSize: "1em", fontVariationSettings: '"wdth" 112' }}>
          {v.initial}
        </span>
        <span className="truncate" style={{ fontWeight: 650, letterSpacing: "-0.02em", fontVariationSettings: '"wdth" 112', maxWidth: max }}>
          {v.shown}
        </span>
      </span>
    );
  return (
    <span className="flex min-w-0 items-center" style={{ fontSize: size, gap: "0.3em" }}>
      {name}
      <span className="shrink-0 rounded-full" style={{ width: "0.4em", height: "0.4em", background: m.accent }} />
    </span>
  );
}

function NavBtn({ v, style }: { v: View; style: CSSProperties }) {
  return (
    <span className="inline-block whitespace-nowrap" style={style}>
      <span key={v.btn} className={`inline-block ${v.still ? "" : "animate-[sketch-pop_0.45s_var(--ease-expo)] motion-reduce:animate-none"}`}>
        {v.btn}
      </span>
    </span>
  );
}

/** something the visitor can pick: adds to the order, chooses a slot or a project */
function Pick({ v, i, className, style, children }: { v: View; i: number; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <button type="button" tabIndex={-1} onClick={() => v.onPick(i)} className={`cursor-pointer whitespace-normal ${className ?? ""}`} style={style}>
      {children}
    </button>
  );
}

/** Warm's round add / choose mark: a plus (or an empty ring for one-of) that becomes a tick */
function Mark({ v, on, size }: { v: View; on: boolean; size: string }) {
  const { m } = v;
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full transition-colors duration-300"
      style={{ width: size, height: size, border: `1px solid ${on ? m.accent : m.line}`, background: on ? m.accent : "transparent", color: on ? m.onAccent : m.ink }}
    >
      <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" style={{ width: "46%", height: "46%" }}>
        {on ? <path d="M2.6 6.3 5 8.6l4.4-5" /> : v.k.pick === "many" ? <path d="M6 2.2v7.6M2.2 6h7.6" /> : null}
      </svg>
    </span>
  );
}

/** Bold's chunky chip: outlined, filled yellow once picked */
function Chip({ v, i, style, children }: { v: View; i: number; style: CSSProperties; children: ReactNode }) {
  const { m } = v;
  const on = v.picked.includes(i);
  return (
    <Pick
      v={v}
      i={i}
      className="inline-flex items-center gap-[0.5em] rounded-full border-solid transition-colors duration-300"
      style={{ ...caps, ...style, borderColor: on ? m.accent : m.ink, background: on ? m.accent : "transparent", color: on ? m.onAccent : m.ink }}
    >
      {children}
    </Pick>
  );
}

function Arrow({ size }: { size: string }) {
  return (
    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="square" style={{ width: size, height: size }}>
      <path d="M1.5 6h9M6.5 2l4 4-4 4" />
    </svg>
  );
}

function Facts({ v, label, value, pad }: { v: View; label: CSSProperties; value: CSSProperties; pad: string }) {
  const { m, k } = v;
  return (
    <div style={{ padding: `10cqw ${pad} 0` }}>
      {k.facts(v.handle, v.host).map(([a, b]) => (
        <div key={a} style={{ borderTop: `1px solid ${m.line}`, padding: "3.6cqw 0" }}>
          <p style={label}>{a}</p>
          <p className="break-all" style={value}>
            {b}
          </p>
        </div>
      ))}
    </div>
  );
}

function Foot({ v, pad }: { v: View; pad: string }) {
  const { m } = v;
  return (
    <div className="flex items-center justify-between" style={{ margin: `8cqw ${pad} 0`, paddingTop: "4cqw", borderTop: `1px solid ${m.line}`, fontSize: "3cqw", color: m.soft }}>
      <span className="truncate">© 2026 {v.shown}</span>
      <span>{v.host}</span>
    </div>
  );
}

/* ------------------------- name, tiles, badge ------------------------- */

/**
 * The name as big as `width` cqw allows (up to `max`), measured in its real face once fonts
 * are in. Lines split on "\n"; the longest one sets the size.
 */
function Fit({ text, max, width, m, lh }: { text: string; max: number; width: number; m: Mood; lh?: number }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const lines = text.split("\n");
  const longest = Math.max(5, ...lines.map((l) => Array.from(l).length));
  const [size, setSize] = useState(() => Math.min(max, width / (longest * m.charW)));
  useLayoutEffect(() => {
    const el = ref.current;
    const host = el?.closest<HTMLElement>("[data-sketch]");
    if (!el || !host) return;
    let gone = false;
    const run = () => {
      if (gone) return;
      const W = host.clientWidth;
      if (!W) return;
      const was = el.style.fontSize;
      el.style.fontSize = "10cqw";
      const w = el.offsetWidth;
      el.style.fontSize = was;
      if (w) setSize(Math.min(max, (10 * (width / 100) * W) / w));
    };
    run();
    document.fonts?.ready.then(run);
    const ro = new ResizeObserver(run);
    ro.observe(host);
    return () => {
      gone = true;
      ro.disconnect();
    };
  }, [text, max, width, m]);
  return (
    <p ref={ref} className="w-max max-w-none whitespace-pre" style={{ ...m.display, fontSize: `${size}cqw`, ...(lh ? { lineHeight: lh } : {}) }}>
      {text}
    </p>
  );
}

const SQ = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";
const TRI = "polygon(0% 0%, 100% 0%, 0% 100%, 0% 100%)";
const SHAPE: Record<ShapeId | "none", { inset: string; radius: string; clip?: string }> = {
  none: { inset: "50%", radius: "50%" },
  circle: { inset: "9%", radius: "50%" },
  dot: { inset: "31%", radius: "50%" },
  quarter: { inset: "0%", radius: "100% 0 0 0" },
  half: { inset: "50% 0% 0% 0%", radius: "50% 50% 0 0 / 100% 100% 0 0" },
  leaf: { inset: "0%", radius: "0 100% 0 100%" },
  arch: { inset: "10% 18% 0% 18%", radius: "50% 50% 0 0 / 36% 36% 0 0" },
  triangle: { inset: "0%", radius: "0", clip: TRI },
  bar: { inset: "0% 36%", radius: "0" },
  square: { inset: "24%", radius: "0" },
  slab: { inset: "0% 0% 50% 0%", radius: "0" },
};

function mix(n: number) {
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return (n ^ (n >>> 16)) >>> 0;
}

/** tile t of `count` from the letters that land on it (t, t + count, …); spaces leave it empty */
function tileFor(chars: string[], t: number, count: number, m: Mood) {
  let seed = 0;
  let any = false;
  for (let k = t; k < chars.length; k += count) {
    const c = chars[k].toLowerCase();
    if (!c.trim()) continue;
    seed = (seed * 31 + c.codePointAt(0)! * (k + 1)) | 0;
    any = true;
  }
  if (!any) return null;
  const h = mix(seed + t * 7919);
  const P = m.palette.length;
  const bg = h % P;
  let fill = (bg + 1 + ((h >>> 8) % (P - 1))) % P;
  if (m.palette[fill] === m.palette[bg]) fill = (fill + 1) % P;
  return { shape: m.shapes[(h >>> 4) % m.shapes.length], rot: ((h >>> 12) % 4) * 90, bg: m.palette[bg], fill: m.palette[fill] };
}

export function Tiles({ shown, m, cols, rows, radius = "0", gap = "0", style }: { shown: string; m: Mood; cols: number; rows: number; radius?: string; gap?: string; style?: CSSProperties }) {
  const chars = Array.from(shown);
  const count = cols * rows;
  const ease = "ease-[cubic-bezier(0.16,1,0.3,1)]";
  return (
    <div className="grid overflow-hidden" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap, borderRadius: radius, ...style }}>
      {Array.from({ length: count }, (_, t) => {
        const d = tileFor(chars, t, count, m);
        const s = SHAPE[d?.shape ?? "none"];
        return (
          <div key={t} className={`relative aspect-square overflow-hidden transition-[background-color] duration-700 ${ease}`} style={{ background: d?.bg ?? m.panel, borderRadius: gap === "0" ? 0 : radius }}>
            {/* a pixel past the tile on every side, so shapes that fill it leave no seam */}
            <div className={`absolute -inset-px transition-[rotate] duration-700 ${ease}`} style={{ rotate: `${d?.rot ?? 0}deg` }}>
              <div
                className={`absolute transition-[inset,border-radius,clip-path,background-color] duration-700 ${ease}`}
                style={{ inset: s.inset, borderRadius: s.radius, clipPath: s.clip ?? SQ, background: d?.fill ?? m.panel }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Bold's round sticker: the kind's words around the edge, turning slowly; the initial inside */
function Badge({ v, className = "", style }: { v: View; className?: string; style?: CSSProperties }) {
  const { m, k } = v;
  const id = `badge-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const text = `${k.words.slice(0, 3).join(" · ")} · `;
  return (
    <div className={`aspect-square ${className}`} style={style}>
      <div className="relative h-full w-full">
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full animate-[spin_30s_linear_infinite] motion-reduce:animate-none">
          <defs>
            <path id={id} d="M50 50m-37.5 0a37.5 37.5 0 1 1 75 0a37.5 37.5 0 1 1 -75 0" />
          </defs>
          <circle cx="50" cy="50" r="50" fill={m.accent} />
          <text fill={m.onAccent} style={{ fontFamily: SANS, fontSize: 9.2, ...caps, fontWeight: 760 }}>
            <textPath href={`#${id}`} textLength="233" lengthAdjust="spacing">
              {text}
            </textPath>
          </text>
        </svg>
        <span className="absolute inset-0 grid place-items-center">
          <svg viewBox="0 0 100 100" className="h-[38%] w-[38%]">
            <text x="50" y="50" textAnchor="middle" dominantBaseline="central" fill={m.onAccent} style={{ ...m.display, fontSize: 92 }}>
              {v.initial}
            </text>
          </svg>
        </span>
      </div>
    </div>
  );
}

/** a band of the kind's words running sideways (a real site's ticker), dots between */
function Ticker({ v, size, style }: { v: View; size: string; style?: CSSProperties }) {
  const { m, k } = v;
  const run = (
    <span className="flex shrink-0 items-center" style={{ gap: "0.8em", paddingRight: "0.8em" }}>
      {k.words.map((w) => (
        <span key={w} className="flex items-center" style={{ gap: "0.8em" }}>
          {w}
          <span className="rounded-full" style={{ width: "0.32em", height: "0.32em", background: m.bg }} />
        </span>
      ))}
    </span>
  );
  return (
    <div className="overflow-hidden" style={{ background: m.ink, color: m.bg, ...style }}>
      <div className="flex w-max animate-[sketch-marquee_16s_linear_infinite] motion-reduce:animate-none" style={{ ...m.display, fontSize: size, lineHeight: 1, padding: "0.45em 0" }}>
        {run}
        {run}
        {run}
        {run}
      </div>
    </div>
  );
}
