"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { TextReveal } from "@/components/motion/TextReveal";
import { LaptopMock } from "@/components/ui/LaptopMock";
import { PhoneMock } from "@/components/ui/PhoneMock";
import { PillLink } from "@/components/ui/PillLink";
import { Sketch, KINDS, MOODS, domainFor, shownName, type KindId, type MoodId } from "@/components/builder/Sketch";
import { site } from "@/content/site";
import { onActive } from "@/lib/active";
import { onOpenBuilder } from "@/lib/builder";
import { scroll } from "@/lib/scroll";
import { prefersReducedMotion } from "@/lib/gsap";

/**
 * "Start with a name": a small site builder. The visitor types their business's name, picks
 * what it is and how it should feel, and a first sketch of its home page builds itself live on
 * the same MacBook and iPhone as the rest of the site (the address bar follows the name). The
 * sketch works: items can be added or chosen (the nav button counts them), the phone page
 * scrolls and its menu opens. The button opens an email to Art with the choices filled in.
 * Desktop: controls left, devices right. Phones: the iPhone is the preview, big, with the name
 * and kind above it and the moods below (swipe it sideways for the next mood; a toggle shows
 * the laptop instead), so every change happens in view.
 * Few people type into an empty box, so the first time it is in view it shows what it does: it
 * types three made-up names, a page building for each, then empties itself. The first click,
 * tap or focus ends that for good and hands over an empty name.
 */
const DEMO: { name: string; kind: KindId; mood: MoodId; pick: number }[] = [
  { name: "Kafe Lisë", kind: "cafe", mood: "warm", pick: 2 },
  { name: "Klinika Vesa", kind: "clinic", mood: "sharp", pick: 1 },
  { name: "Dyqani Blu", kind: "shop", mood: "bold", pick: 0 },
];
const kinds = Object.keys(KINDS) as KindId[];
const moods = Object.keys(MOODS) as MoodId[];

export function Builder() {
  const [name, setName] = useState("");
  const [kind, setKind] = useState<KindId>("cafe");
  const [mood, setMood] = useState<MoodId>("warm");
  const [picked, setPicked] = useState<number[]>([]);
  const [device, setDevice] = useState<"phone" | "laptop">("phone");
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const m = MOODS[mood];

  useEffect(() => {
    const el = form.current!;
    let yours = prefersReducedMotion(); // the visitor has taken over (or motion is off)
    let started = false;
    let seen = false;
    let timer = 0;
    const sleep = (ms: number) => new Promise<void>((ok) => (timer = window.setTimeout(ok, ms)));
    // waits out the pause, and waits longer while the section is out of view or the page is moving:
    // every letter redraws both sketches, which is work a passing scroll shouldn't pay for
    const hold = async (ms: number) => {
      await sleep(ms);
      while ((!seen || Math.abs(scroll.velocity) > 0.6) && !yours) await sleep(200);
      return !yours;
    };
    const demo = async () => {
      started = true;
      if (!(await hold(900))) return;
      for (const d of DEMO) {
        setKind(d.kind);
        setMood(d.mood);
        setPicked([]);
        if (!(await hold(700))) return;
        for (let i = 1; i <= d.name.length; i++) {
          setName(d.name.slice(0, i));
          if (!(await hold(75 + Math.random() * 85))) return;
        }
        if (!(await hold(1100))) return;
        setPicked([d.pick]);
        if (!(await hold(2300))) return;
        for (let i = d.name.length - 1; i >= 0; i--) {
          setName(d.name.slice(0, i));
          if (!(await hold(32))) return;
        }
      }
      setKind("cafe");
      setMood("warm");
      setPicked([]);
      yours = true;
    };
    const takeOver = () => {
      if (yours) return;
      yours = true;
      window.clearTimeout(timer);
      if (!started) return;
      setName("");
      setPicked([]);
    };
    const offActive = onActive(
      el,
      (on) => {
        seen = on;
        if (on && !started && !yours) demo();
      },
      "-30% 0px",
    );
    // the tenth work screen sends people here with their kind of business picked
    let focus = 0;
    const offOpen = onOpenBuilder((k) => {
      takeOver();
      setKind(k);
      setPicked([]);
      focus = window.setTimeout(() => input.current?.focus({ preventScroll: true }), 1500);
    });
    // not pointerdown: on a phone that is also how a scroll starts
    const events = ["click", "focusin", "change"] as const;
    events.forEach((e) => el.addEventListener(e, takeOver, true));
    return () => {
      yours = true;
      window.clearTimeout(timer);
      window.clearTimeout(focus);
      offActive();
      offOpen();
      events.forEach((e) => el.removeEventListener(e, takeOver, true));
    };
  }, []);
  const url = domainFor(name);

  const pick = (i: number) =>
    setPicked((p) => (KINDS[kind].pick === "one" ? (p[0] === i ? [] : [i]) : p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
  const sketch = (layout: "desktop" | "phone", delay = 0) => (
    <Sketch name={name} kind={kind} mood={mood} layout={layout} picked={picked} onPick={pick} delay={delay} />
  );

  const subject = `A website for ${shownName(name) === "Your business" ? "my business" : shownName(name)}`;
  const body = [
    "Hi Art,",
    "",
    `I'd like a website for ${name.trim() || "my business"}.`,
    `What it is: ${KINDS[kind].label}`,
    `How it should feel: ${m.label}`,
    "",
    "A bit more about it:",
    "",
  ].join("\n");
  const mail = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  const label = "text-label text-mute";

  return (
    <section id="build" className="relative z-10 pb-[var(--section-y)]">
      <div
        className="shell pt-[var(--section-y)] [--signal-x:0.955] md:[--signal-x:0.5]"
        data-signal="0.5"
        data-signal-at="0"
        data-signal-spread="12"
      >
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <TextReveal as="h2" className="type-h2 md:col-span-6">
            Start with a name
          </TextReveal>
          <TextReveal as="p" className="max-w-[38ch] text-stone md:col-span-5 md:col-start-8 md:justify-self-end" delay={0.1}>
            Type your business, pick what it is and how it should feel, and a first sketch of its site
            builds itself. Tap around in it: it works. The real one starts with a conversation.
          </TextReveal>
        </div>

        {/* one grid, two arrangements: on phones the preview sits between the choices, on desktop
            the choices stack left of it. The signal runs in the gap between them. */}
        <form
          ref={form}
          onSubmit={(e) => e.preventDefault()}
          className="mt-[clamp(2.5rem,5vw,4.5rem)] grid gap-y-8 [--signal-x:0.955] [grid-template-areas:'name'_'kind'_'stage'_'mood'_'cta'] lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:grid-rows-[1fr_auto_auto_auto_auto_1fr] lg:gap-x-[clamp(3rem,6vw,6rem)] lg:gap-y-9 lg:[--signal-x:0.36] lg:[grid-template-areas:'._stage'_'name_stage'_'kind_stage'_'mood_stage'_'cta_stage'_'._stage']"
          data-signal="0.5"
          data-signal-at="0.5"
          data-signal-spread="12"
        >
          <label className="block [grid-area:name]">
            <span className={label}>Business name</span>
            <input
              ref={input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={28}
              placeholder="Your business"
              autoComplete="off"
              autoCapitalize="words"
              spellCheck={false}
              enterKeyHint="done"
              className="mt-2 block w-full rounded-none border-b border-ivory/25 bg-transparent pb-3 font-[520] tracking-[-0.03em] text-ivory caret-accent transition-colors focus-visible:outline-offset-8 placeholder:text-ivory/30 hover:border-ivory/50 focus:border-accent"
              style={{ fontSize: "clamp(1.6rem, 1.1rem + 1.4vw, 2.25rem)", fontVariationSettings: '"wdth" 104' }}
            />
          </label>

          <fieldset className="[grid-area:kind]">
            <legend className={label}>What it is</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {kinds.map((id) => (
                <label key={id} className="cursor-pointer">
                  <input
                    type="radio"
                    name="kind"
                    value={id}
                    checked={kind === id}
                    onChange={() => {
                      setKind(id);
                      setPicked([]);
                    }}
                    className="peer sr-only"
                  />
                  <span className="inline-flex h-10 items-center rounded-full border whitespace-nowrap border-ivory/20 px-4 text-label text-stone transition-colors duration-300 hover:border-ivory/60 hover:text-ivory peer-checked:border-ivory peer-checked:bg-ivory peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                    {KINDS[id].label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* the devices: a live sketch on the laptop and the phone */}
          <div className="[grid-area:stage] max-lg:my-2">
            <div
              aria-hidden="true"
              className="relative touch-pan-y max-md:grid max-md:h-[calc(var(--bw)*2.074)] max-md:place-items-center md:pr-[17%]"
              style={{ "--bw": "min(66vw, calc((100svh - 13rem) / 2.074))" } as CSSProperties}
              onPointerDown={(e) => {
                swipe.current = e.pointerType === "mouse" ? null : { x: e.clientX, y: e.clientY };
              }}
              onPointerCancel={() => (swipe.current = null)}
              onPointerUp={(e) => {
                const s = swipe.current;
                swipe.current = null;
                if (!s) return;
                const dx = e.clientX - s.x;
                const dy = e.clientY - s.y;
                if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
                const n = moods.length;
                setMood(moods[(moods.indexOf(mood) + (dx < 0 ? 1 : n - 1)) % n]);
              }}
            >
              <div className={`w-full ${device === "phone" ? "max-md:hidden" : "max-md:animate-[sketch-in_0.6s_var(--ease-expo)_both]"}`}>
                <LaptopMock screens={[{ src: "sketch", url, bar: m.bg, tone: m.tone, content: sketch("desktop") }]} />
              </div>
              <div
                className={`max-md:w-[var(--bw)] md:absolute md:bottom-0 md:right-0 md:w-[22%] ${device === "laptop" ? "max-md:hidden" : "max-md:animate-[sketch-in_0.6s_var(--ease-expo)_both]"}`}
              >
                <PhoneMock
                  screens={[{ src: "sketch", url, bar: m.bg, tone: m.tone, content: sketch("phone", 0.08) }]}
                  className="rounded-[17.5%/8.44%] shadow-[0_30px_50px_-22px_var(--shadow-deep)]"
                />
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between gap-4 md:hidden">
              <p className="text-caption leading-snug text-mute">
                {device === "phone" ? "Scroll it, tap it, swipe it sideways for another feel." : "Tap around, or swipe for another feel."}
              </p>
              <div role="group" aria-label="Preview on" className="flex shrink-0 rounded-full border border-ivory/20 p-1 text-caption">
                {(["phone", "laptop"] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={device === d}
                    onClick={() => setDevice(d)}
                    className={`h-8 rounded-full px-3.5 transition-colors duration-300 ${device === d ? "bg-ivory text-ink" : "text-stone"}`}
                  >
                    {d === "phone" ? "Phone" : "Laptop"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <fieldset className="[grid-area:mood]">
            <legend className={label}>How it feels</legend>
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              {moods.map((id) => {
                const o = MOODS[id];
                return (
                  <label key={id} className="cursor-pointer">
                    <input type="radio" name="mood" value={id} checked={mood === id} onChange={() => setMood(id)} className="peer sr-only" />
                    <span className="block rounded-[14px] p-1.5 ring-1 ring-ivory/15 transition-shadow duration-300 hover:ring-ivory/45 peer-checked:ring-2 peer-checked:ring-ivory peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                      <span className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[9px]" style={{ background: o.swatch?.bg ?? o.bg, color: o.swatch?.ink ?? o.ink }}>
                        <span style={{ ...o.display, fontSize: "clamp(1.5rem, 1rem + 1vw, 2rem)", lineHeight: 1 }}>Aa</span>
                        <span className="absolute bottom-2 right-2 size-2 rounded-full" style={{ background: o.accent, boxShadow: `0 0 0 1px ${o.line}` }} />
                      </span>
                      <span className="block px-1 pb-0.5 pt-2 text-label text-stone">{o.label}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="[grid-area:cta]">
            <PillLink href={mail} label="Start this project" data-cursor="Write" />
            <p className="mt-3 text-caption text-mute">Opens your email with these choices filled in.</p>
          </div>
        </form>
      </div>
    </section>
  );
}
