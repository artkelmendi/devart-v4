"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { example } from "@/content/plans";
import { IG, SHOP, pt, product, shot } from "@/components/plans/example";
import { scrim } from "@/lib/ease";

const TOP_SCRIM = scrim("to bottom", "20,12,6", 0.38);
const LOW_SCRIM = scrim("to top", "20,12,6", 0.6);
const CLIP_SCRIM = scrim("to top", "20,12,6", 0.55);

/**
 * The Video plan: a short reel for the example shop's bestseller, playing on a phone (`ReelScreen`,
 * for a PhoneMock `content` slot), and its edit (`EditStrip`): the clips on a track, the music under
 * them and an ice playhead that runs in step with the reel. One GSAP timeline plays the reel; it
 * tells the strip where it is through a small bus, since the two sit apart on the stage.
 * Four clips, cut with quick wipes: a slow push in on the bottle, its notes, a full turn on the
 * plinth (24 rendered frames, public/plans/esenca/spin.webp) and where to order.
 */
export const CLIPS = [
  { label: "Intro", dur: 1.8, thumb: "reel-intro" },
  { label: "Notes", dur: 1.7, thumb: "" },
  { label: "Turn", dur: 1.7, thumb: "camp-ambre" },
  { label: "Order", dur: 1.6, thumb: "" },
];
const TOTAL = CLIPS.reduce((s, c) => s + c.dur, 0);
const STARTS = CLIPS.map((_, i) => CLIPS.slice(0, i).reduce((s, c) => s + c.dur, 0));
const FRAMES = 24; // the turn: 6 × 4 frames in one sheet

export type ReelBus = Set<(t: number) => void>;

const p = product(example.reel.product as "ambre");

export function ReelScreen({ active, bus }: { active: boolean; bus: ReelBus }) {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const clips = q("[data-clip]");
    const spin = q("[data-spin]")[0];
    const frame = { f: 0 };
    const show = () => {
      const f = Math.min(FRAMES - 1, Math.floor(frame.f));
      spin.style.backgroundPosition = `${(f % 6) * 20}% ${Math.floor(f / 6) * (100 / 3)}%`;
    };
    const t = gsap.timeline({ paused: true, repeat: -1, onUpdate: () => bus.forEach((fn) => fn(t.time())) });
    gsap.set(clips, { clipPath: "inset(0% 0% 0% 100%)" });
    gsap.set(clips[0], { clipPath: "inset(0% 0% 0% 0%)" });

    // 1 · a slow push in on the bottle while the title rises
    t.fromTo(q("[data-c1-img]"), { scale: 1.22 }, { scale: 1.02, duration: CLIPS[0].dur, ease: "power2.out" }, 0)
      .fromTo(q("[data-c1-char]"), { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.03, ease: "expo.out" }, 0.2)
      .fromTo(q("[data-c1-brand]"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "expo.out" }, 0.55);
    // 2 · the notes, one by one from alternate sides
    t.to(clips[1], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.32, ease: "expo.inOut" }, STARTS[1] - 0.16)
      .fromTo(q("[data-c2-word]"), { xPercent: (i) => (i % 2 ? 120 : -120) }, { xPercent: 0, duration: 0.8, stagger: 0.18, ease: "expo.out" }, STARTS[1]);
    // 3 · a full turn on the plinth
    t.to(clips[2], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.32, ease: "expo.inOut" }, STARTS[2] - 0.16)
      .fromTo(frame, { f: 0 }, { f: FRAMES, duration: CLIPS[2].dur + 0.1, ease: "power1.inOut", onUpdate: show }, STARTS[2] - 0.1)
      .fromTo(q("[data-c3-text]"), { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.7, stagger: 0.1, ease: "expo.out" }, STARTS[2] + 0.1);
    // 4 · where to order
    t.to(clips[3], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.32, ease: "expo.inOut" }, STARTS[3] - 0.16)
      .fromTo(q("[data-c4-card]"), { yPercent: 30, autoAlpha: 0, scale: 0.9 }, { yPercent: 0, autoAlpha: 1, scale: 1, duration: 0.9, ease: "expo.out" }, STARTS[3])
      .fromTo(q("[data-c4-text]"), { yPercent: 110 }, { yPercent: 0, duration: 0.8, stagger: 0.08, ease: "expo.out" }, STARTS[3] + 0.15)
      .fromTo(q("[data-c4-arrow]"), { xPercent: -60, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.6, ease: "expo.out" }, STARTS[3] + 0.45);
    // the loop starts over on the intro: lay the other clips back off screen at the very end
    t.set(clips.slice(1), { clipPath: "inset(0% 0% 0% 100%)" }, TOTAL);
    t.fromTo(q("[data-progress]"), { scaleX: 0 }, { scaleX: 1, duration: TOTAL, ease: "none" }, 0);
    tl.current = t;
    if (prefersReducedMotion()) t.progress(0.1);
    return () => {
      t.kill();
      tl.current = null;
    };
  }, [bus]);

  useEffect(() => {
    const t = tl.current;
    if (!t || prefersReducedMotion()) return;
    if (active) t.restart();
    else t.pause();
  }, [active]);

  const clip = "absolute inset-0 overflow-hidden";
  const serif: CSSProperties = { fontFamily: SHOP.serif, letterSpacing: "-0.01em", lineHeight: 1 };
  const caps: CSSProperties = { letterSpacing: "0.16em", fontWeight: 600, textTransform: "uppercase" };
  return (
    <div ref={root} className="absolute inset-0 overflow-hidden bg-black" style={{ fontFamily: SHOP.sans }}>
      {/* 1 */}
      <div data-clip="" className={clip} style={{ background: "#c98448", color: "#2b1406" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img data-c1-img="" src={shot("reel-intro")} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-x-[8cqw] top-[24cqw] text-center">
          <p data-c1-brand="" style={{ ...caps, fontSize: "3.4cqw" }}>
            {p.brand}
          </p>
          <p className="mt-[3cqw] flex flex-wrap justify-center overflow-hidden" style={{ ...serif, fontSize: "13.5cqw" }}>
            {Array.from(example.reel.title).map((ch, i) => (
              <span key={i} data-c1-char="" className="inline-block whitespace-pre">
                {ch}
              </span>
            ))}
          </p>
        </div>
      </div>
      {/* 2 */}
      <div data-clip="" className={`${clip} flex flex-col justify-center gap-[7cqw] px-[9cqw]`} style={{ background: p.tone, color: "#2b1406" }}>
        {(["Top", "Heart", "Base"] as const).map((l, i) => (
          <div key={l} className="overflow-hidden">
            <div data-c2-word="" className={i % 2 ? "text-right" : ""}>
              <p style={{ ...caps, fontSize: "3.2cqw", opacity: 0.7 }}>{l} note</p>
              <p className="mt-[1.5cqw]" style={{ ...serif, fontSize: "15cqw", fontStyle: i === 1 ? "italic" : undefined }}>
                {p.notes[i]}
              </p>
            </div>
          </div>
        ))}
      </div>
      {/* 3 */}
      <div data-clip="" className={clip} style={{ background: "#d99a63", color: "#2b1406" }}>
        <div
          data-spin=""
          className="absolute left-1/2 top-0 h-full -translate-x-1/2"
          style={{ aspectRatio: "9 / 16", backgroundImage: `url(${shot("spin")})`, backgroundSize: "600% 400%", backgroundPosition: "0% 0%" }}
        />
        <div className="absolute inset-x-[8cqw] top-[16cqw] text-center">
          <p data-c3-text="" style={{ ...serif, fontSize: "11cqw" }}>
            {p.name}
          </p>
          <p data-c3-text="" className="mt-[2.5cqw]" style={{ ...caps, fontSize: "3.2cqw" }}>
            {p.kind} · {p.ml} ml
          </p>
        </div>
      </div>
      {/* 4 */}
      <div data-clip="" className={`${clip} flex flex-col items-center justify-center px-[8cqw] text-center`} style={{ background: SHOP.ink, color: "#fff" }}>
        <span data-c4-card="" className="relative block overflow-hidden" style={{ width: "52cqw", height: "66cqw", borderRadius: "3cqw" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shot("camp-ambre")} alt="" className="absolute inset-0 h-full w-full object-cover" />
        </span>
        <p className="mt-[7cqw] overflow-hidden">
          <span data-c4-text="" className="block" style={{ ...serif, fontSize: "11cqw" }}>
            Order tonight
          </span>
        </p>
        <p className="mt-[3cqw] flex items-center gap-[2.5cqw] overflow-hidden">
          <span data-c4-text="" className="block font-semibold" style={{ fontSize: "5.4cqw", color: "#f0c48e" }}>
            {example.host}
          </span>
          <svg data-c4-arrow="" viewBox="0 0 24 24" style={{ width: "5.4cqw", height: "5.4cqw", color: "#f0c48e" }} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </p>
        <p className="mt-[2cqw] overflow-hidden">
          <span data-c4-text="" className="block" style={{ fontSize: "3.8cqw", opacity: 0.7 }}>
            Delivered in 24 hours
          </span>
        </p>
      </div>

      {/* Instagram's reel interface over it */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[24cqw]" style={{ background: TOP_SCRIM }} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[70cqw]" style={{ background: LOW_SCRIM }} />
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-[4.5cqw] pt-[3cqw] text-white" style={{ fontFamily: IG.font, textShadow: "0 0.3cqw 1.5cqw rgba(24,14,6,0.4)" }}>
        <span className="font-bold" style={{ fontSize: pt(22) }}>
          Reels
        </span>
        <Glyph d="M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" />
      </div>
      <div className="absolute right-[4cqw] flex flex-col items-center gap-[5cqw] text-white" style={{ bottom: pt(96) }}>
        <Glyph d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
        <Glyph d="M20 11.5a8 8 0 0 1-11.6 7.2L4 20l1.3-4.2A8 8 0 1 1 20 11.5z" />
        <Glyph d="M21 4 3 11l7 2.5L13 21z" />
        <Glyph d="M6 12h.01M12 12h.01M18 12h.01" />
      </div>
      <div className="absolute left-[4cqw] right-[18cqw] text-white" style={{ bottom: pt(40), fontSize: pt(14), fontFamily: IG.font, textShadow: "0 0.3cqw 1.5cqw rgba(24,14,6,0.4)" }}>
        <div className="flex items-center" style={{ gap: pt(8) }}>
          <span className="grid shrink-0 place-items-center rounded-full border border-white/60" style={{ width: pt(32), height: pt(32), background: SHOP.ink }}>
            <span style={{ fontFamily: SHOP.serif, fontSize: pt(8.5), lineHeight: 1 }}>Esenca</span>
          </span>
          <span className="font-semibold">{example.handle}</span>
          <span className="rounded-[1.6cqw] border border-white/80 font-semibold" style={{ padding: `${pt(2)} ${pt(8)}`, fontSize: pt(13) }}>
            Follow
          </span>
        </div>
        <p className="mt-[2cqw] truncate">{example.reel.caption}</p>
        <p className="mt-[1.4cqw] flex items-center opacity-90" style={{ gap: pt(6), fontSize: pt(13) }}>
          <svg viewBox="0 0 24 24" style={{ width: pt(13), height: pt(13) }} fill="currentColor" aria-hidden="true">
            <path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zm11-2a3 3 0 1 1-3-3 3 3 0 0 1 3 3z" />
          </svg>
          {example.handle} · Original audio
        </p>
      </div>
      <div className="absolute inset-x-0" style={{ bottom: pt(22), height: pt(2.5), background: "rgba(255,255,255,0.28)" }}>
        <span data-progress="" className="block h-full origin-left bg-white" />
      </div>
    </div>
  );
}

/** The edit: time ruler, the four clips (with a frame of each), the music and the playhead. Sized in cqw of itself. */
export function EditStrip({ bus }: { bus: ReelBus }) {
  const root = useRef<HTMLDivElement>(null);
  const code = useRef<HTMLSpanElement>(null);
  const fills = ["#c98448", p.tone, "#d99a63", SHOP.ink];

  useEffect(() => {
    const el = root.current!;
    let last = -1;
    const fn = (t: number) => {
      el.style.setProperty("--p", String(t / TOTAL));
      let at = 0;
      STARTS.forEach((s, i) => t >= s && (at = i));
      if (at !== last) {
        last = at;
        el.querySelectorAll<HTMLElement>("[data-cut]").forEach((c, i) => (c.dataset.on = String(i === at)));
      }
      if (code.current) code.current.textContent = `00:0${Math.floor(t)}.${Math.floor((t % 1) * 10)}`;
    };
    bus.add(fn);
    return () => {
      bus.delete(fn);
    };
  }, [bus]);

  // the music: a fixed, made-up waveform (so it never changes between renders)
  const bars = Array.from({ length: 72 }, (_, i) => 0.28 + 0.62 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.43 + 1)));

  return (
    <div ref={root} className="relative overflow-hidden rounded-[14px] border border-ivory/10 bg-ink-2 [container-type:inline-size]" style={{ "--p": 0 } as CSSProperties}>
      <div className="px-[3.2cqw] pb-[3cqw] pt-[2.4cqw]">
        <div className="flex items-baseline justify-between text-mute" style={{ fontSize: "max(10px, 2.3cqw)" }}>
          <span>Reel · {example.reel.title}</span>
          <span ref={code} className="type-mono text-stone" style={{ fontSize: "inherit" }}>
            00:00.0
          </span>
        </div>
        <div className="relative mt-[2cqw]">
          {/* ruler */}
          <div className="flex justify-between text-mute/70 type-mono" style={{ fontSize: "max(9px, 1.9cqw)" }}>
            {[0, 2, 4, 6].map((s) => (
              <span key={s}>{s}s</span>
            ))}
          </div>
          {/* video track: a frame of each clip under its name */}
          <div className="mt-[1.2cqw] flex gap-[0.6cqw]" style={{ height: "8cqw" }}>
            {CLIPS.map((c, i) => (
              <span
                key={c.label}
                data-cut=""
                data-on="false"
                className="relative flex items-end overflow-hidden rounded-[0.9cqw] px-[1.2cqw] pb-[0.9cqw] font-medium text-white outline-offset-[-0.35cqw] transition-[outline-color] duration-300 data-[on=true]:outline data-[on=true]:outline-[0.35cqw] data-[on=true]:outline-ivory"
                style={{ flex: c.dur, background: fills[i], fontSize: "max(9px, 2cqw)", boxShadow: i === 3 ? "inset 0 0 0 1px rgba(245,241,234,0.16)" : undefined }}
              >
                {c.thumb && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={shot(c.thumb)} alt="" className="absolute inset-0 h-full w-full object-cover" />
                )}
                <span className="absolute inset-0" style={{ background: CLIP_SCRIM }} />
                <span className="relative">{c.label}</span>
              </span>
            ))}
          </div>
          {/* music track */}
          <div className="mt-[1cqw] flex items-center gap-[0.35cqw] rounded-[0.9cqw] bg-ivory/[0.05] px-[1cqw]" style={{ height: "6cqw" }}>
            {bars.map((h, i) => (
              <span key={i} className="flex-1 rounded-full bg-ivory/35" style={{ height: `${h * 100}%` }} />
            ))}
          </div>
          {/* playhead: the "now" line */}
          <span className="pointer-events-none absolute -top-[0.6cqw] bottom-0 w-[2px] -translate-x-1/2 bg-accent" style={{ left: "calc(var(--p) * 100%)" }}>
            <span className="absolute -left-[0.9cqw] -top-[0.4cqw] size-[2cqw] rounded-full bg-accent" />
          </span>
        </div>
      </div>
    </div>
  );
}

function Glyph({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" style={{ width: pt(27), height: pt(27), filter: "drop-shadow(0 0.3cqw 1cqw rgba(24,14,6,0.35))" }} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
