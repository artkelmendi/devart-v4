"use client";

import { useState, type CSSProperties } from "react";

/**
 * The site builder's live sketch: a small but whole home page (nav, hero, one working block, a
 * footer line) for a business name, a kind of business and a mood. Two layouts, one for the
 * laptop's web area and one for the phone's; every size is in cqw of that area, so the page
 * scales with its frame. Changing the mood wipes the old page away to the right; changing the
 * kind lets the new content rise in. Type and colour only: no stock pictures.
 */

export type KindId = "cafe" | "clinic" | "shop" | "studio";
export type MoodId = "calm" | "sharp" | "bold";

type Kind = {
  label: string;
  nav: [string, string, string]; // the last one is the nav's button
  line: string;
  cta: string;
  second: string;
  list: { title: string; items: [string, string][] };
  footer: string;
};

export const KINDS: Record<KindId, Kind> = {
  cafe: {
    label: "Café",
    nav: ["Menu", "Visit us", "Order"],
    line: "Coffee, fresh bread and long mornings.",
    cta: "See the menu",
    second: "Find us",
    list: { title: "Today", items: [["Espresso", "€1.20"], ["Flat white", "€2.00"], ["Sourdough & butter", "€2.50"]] },
    footer: "Pejë · Open daily 7–19",
  },
  clinic: {
    label: "Clinic",
    nav: ["Treatments", "Our team", "Book"],
    line: "Unhurried care, close to home.",
    cta: "Book a visit",
    second: "Call us",
    list: { title: "Free today", items: [["Check-up", "14:30"], ["Cleaning", "15:15"], ["Consultation", "16:00"]] },
    footer: "Mon–Sat · 8–20",
  },
  shop: {
    label: "Shop",
    nav: ["New in", "Collections", "Bag (0)"],
    line: "Good things, made to last.",
    cta: "Shop new in",
    second: "Our story",
    list: { title: "New this week", items: [["Linen shirt", "€49"], ["Wool overshirt", "€89"], ["Canvas tote", "€24"]] },
    footer: "Free delivery across Kosovo",
  },
  studio: {
    label: "Studio",
    nav: ["Work", "About", "Contact"],
    line: "Design for brands with something to say.",
    cta: "Start a project",
    second: "See the work",
    list: { title: "Recent work", items: [["Northfield", "Identity"], ["Lume", "Website"], ["Okra", "Packaging"]] },
    footer: "Based in Pejë, working everywhere",
  },
};

type Mood = {
  label: string;
  bg: string;
  ink: string;
  soft: string;
  line: string;
  accent: string;
  onAccent: string;
  block: string;
  radius: string;
  blockRadius: string;
  tone: "light" | "dark";
  display: CSSProperties;
  lineStyle: CSSProperties;
  /** average glyph width of the display face in em, to fit the name on one line */
  charW: number;
};

const SERIF = "var(--font-serif), Georgia, serif";
const SANS = "var(--font-sans)";

export const MOODS: Record<MoodId, Mood> = {
  calm: {
    label: "Calm",
    bg: "#efe9df",
    ink: "#1f2620",
    soft: "rgba(31,38,32,0.68)",
    line: "rgba(31,38,32,0.14)",
    accent: "#43594a",
    onAccent: "#efe9df",
    block: "#e5ddcf",
    radius: "999px",
    blockRadius: "1.2cqw",
    tone: "light",
    display: { fontFamily: SERIF, fontWeight: 400, letterSpacing: "-0.015em", lineHeight: 0.95 },
    lineStyle: { fontFamily: SERIF, fontStyle: "italic" },
    charW: 0.46,
  },
  sharp: {
    label: "Sharp",
    bg: "#ffffff",
    ink: "#111111",
    soft: "rgba(17,17,17,0.62)",
    line: "rgba(17,17,17,0.12)",
    accent: "#2451a2",
    onAccent: "#ffffff",
    block: "#f3f2ef",
    radius: "0",
    blockRadius: "0",
    tone: "light",
    display: { fontFamily: SANS, fontWeight: 640, letterSpacing: "-0.04em", lineHeight: 0.92, fontVariationSettings: '"wdth" 112' },
    lineStyle: {},
    charW: 0.6,
  },
  bold: {
    label: "Bold",
    bg: "#1f3dff",
    ink: "#ffffff",
    soft: "rgba(255,255,255,0.76)",
    line: "rgba(255,255,255,0.24)",
    accent: "#ffffff",
    onAccent: "#1f3dff",
    block: "rgba(255,255,255,0.1)",
    radius: "0.5cqw",
    blockRadius: "0.5cqw",
    tone: "dark",
    display: {
      fontFamily: SANS,
      fontWeight: 800,
      letterSpacing: "-0.01em",
      lineHeight: 0.86,
      fontVariationSettings: '"wdth" 62',
      textTransform: "uppercase",
    },
    lineStyle: { fontWeight: 500 },
    charW: 0.44,
  },
};

/** the name as a web address: "Kafe Lisë" → kafelise.com */
export function domainFor(name: string) {
  const host = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
  return `${host || "yourbusiness"}.com`;
}

export const shownName = (name: string) => name.trim() || "Your business";

type Props = { name: string; kind: KindId; mood: MoodId; layout: "desktop" | "phone"; delay?: number };

export function Sketch(props: Props) {
  // remember the mood on screen, so a change can wipe the old page off the new one
  const [cur, setCur] = useState(props.mood);
  const [prev, setPrev] = useState<MoodId | null>(null);
  if (props.mood !== cur) {
    setPrev(cur);
    setCur(props.mood);
  }
  return (
    <div className="absolute inset-0">
      <Page {...props} mood={cur} />
      {prev && (
        <div
          key={`${prev}-${cur}`}
          className="absolute inset-0 animate-[sketch-wipe_0.95s_var(--ease-in-out-expo)_both] motion-reduce:hidden"
          style={{ animationDelay: `${props.delay ?? 0}s` }}
          onAnimationEnd={() => setPrev(null)}
        >
          <Page {...props} mood={prev} still />
        </div>
      )}
    </div>
  );
}

function Page({ name, kind, mood, layout, still = false }: Props & { still?: boolean }) {
  const k = KINDS[kind];
  const m = MOODS[mood];
  const shown = shownName(name);
  const desk = layout === "desktop";
  // the name as big as the column allows on one line, up to a cap
  const len = Math.max(5, Array.from(shown).length);
  const size = Math.min(desk ? 8.6 : 19, (desk ? 54 : 86) / (len * m.charW));
  const rise = still ? "" : "animate-[sketch-in_0.7s_var(--ease-expo)_both] motion-reduce:animate-none";
  const pill: CSSProperties = { background: m.accent, color: m.onAccent, borderRadius: m.radius, fontWeight: 600 };
  const rows = (
    <ul>
      {k.list.items.map(([a, b]) => (
        <li
          key={a}
          className="flex items-baseline justify-between"
          style={{ borderTop: `1px solid ${m.line}`, padding: desk ? "1.05cqw 0" : "3.2cqw 0" }}
        >
          <span>{a}</span>
          <span className="tabular-nums" style={{ color: m.soft }}>
            {b}
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <div
      className="absolute inset-0 flex flex-col overflow-hidden"
      style={{ background: m.bg, color: m.ink, fontFamily: SANS, overflowWrap: "anywhere" }}
    >
      {desk ? (
        <>
          <div
            className="flex shrink-0 items-center justify-between"
            style={{ height: "5.2cqw", paddingInline: "4cqw", borderBottom: `1px solid ${m.line}` }}
          >
            <span className="truncate" style={{ ...m.display, fontSize: "1.7cqw", lineHeight: 1.1, maxWidth: "34cqw" }}>
              {shown}
            </span>
            <span className="flex items-center" style={{ gap: "2.4cqw", fontSize: "1.05cqw" }}>
              <span style={{ color: m.soft }}>{k.nav[0]}</span>
              <span style={{ color: m.soft }}>{k.nav[1]}</span>
              <span style={{ ...pill, padding: "0.7cqw 1.35cqw" }}>{k.nav[2]}</span>
            </span>
          </div>

          <div key={kind} className={`grid min-h-0 flex-1 ${rise}`} style={{ gridTemplateColumns: "1fr 27cqw", gap: "5cqw", padding: "4.4cqw 4cqw 3.2cqw" }}>
            <div className="flex min-w-0 flex-col justify-between">
              <div>
                <p style={{ ...m.display, fontSize: `${size}cqw` }}>{shown}</p>
                <p style={{ ...m.lineStyle, fontSize: "2cqw", lineHeight: 1.25, marginTop: "2.2cqw", color: m.soft, maxWidth: "34cqw" }}>{k.line}</p>
              </div>
              <div className="flex items-center" style={{ gap: "2.2cqw", fontSize: "1.2cqw" }}>
                <span style={{ ...pill, padding: "1.1cqw 2cqw" }}>{k.cta}</span>
                <span style={{ borderBottom: `1px solid ${m.soft}`, paddingBottom: "0.2cqw" }}>{k.second}</span>
              </div>
            </div>
            <div className="flex flex-col" style={{ background: m.block, borderRadius: m.blockRadius, padding: "2.2cqw", fontSize: "1.3cqw" }}>
              <p style={{ fontSize: "1cqw", color: m.soft, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "1.4cqw" }}>{k.list.title}</p>
              {rows}
            </div>
          </div>

          <div
            className="flex shrink-0 justify-between"
            style={{ padding: "1.3cqw 4cqw", borderTop: `1px solid ${m.line}`, fontSize: "0.95cqw", color: m.soft }}
          >
            <span>{k.footer}</span>
            <span>© 2026 {shown}</span>
          </div>
        </>
      ) : (
        <>
          <div className="flex shrink-0 items-center justify-between" style={{ height: "15cqw", paddingInline: "6cqw", borderBottom: `1px solid ${m.line}` }}>
            <span className="truncate" style={{ ...m.display, fontSize: "5.4cqw", lineHeight: 1.1, maxWidth: "70cqw" }}>
              {shown}
            </span>
            <span className="flex flex-col" style={{ gap: "1.5cqw" }}>
              <span style={{ width: "6cqw", height: "0.6cqw", background: m.ink, borderRadius: "1cqw" }} />
              <span style={{ width: "6cqw", height: "0.6cqw", background: m.ink, borderRadius: "1cqw" }} />
            </span>
          </div>

          <div key={kind} className={rise} style={{ padding: "9cqw 6cqw 0" }}>
            <p style={{ ...m.display, fontSize: `${size}cqw` }}>{shown}</p>
            <p style={{ ...m.lineStyle, fontSize: "5.2cqw", lineHeight: 1.3, marginTop: "4.5cqw", color: m.soft }}>{k.line}</p>
            <div
              className="grid place-items-center"
              style={{ ...pill, height: "13cqw", marginTop: "8cqw", fontSize: "4.2cqw", borderRadius: m.radius === "999px" ? "999px" : m.radius === "0" ? "0" : "1.6cqw" }}
            >
              {k.cta}
            </div>
            <div style={{ marginTop: "10cqw", fontSize: "4.3cqw" }}>
              <p style={{ fontSize: "3cqw", color: m.soft, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "3cqw" }}>{k.list.title}</p>
              {rows}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
