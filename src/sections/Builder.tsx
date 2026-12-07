"use client";

import { useState } from "react";
import { TextReveal } from "@/components/motion/TextReveal";
import { LaptopMock } from "@/components/ui/LaptopMock";
import { PhoneMock } from "@/components/ui/PhoneMock";
import { PillLink } from "@/components/ui/PillLink";
import { Sketch, KINDS, MOODS, domainFor, shownName, type KindId, type MoodId } from "@/components/builder/Sketch";
import { site } from "@/content/site";

/**
 * "Start with a name": a small site builder. The visitor types their business's name, picks
 * what it is and how it should feel, and a first sketch of its home page builds itself live on
 * the same MacBook and iPhone as the rest of the site (the address bar follows the name). The
 * button opens an email to Art with those choices filled in, so playing with it is the first
 * step of a real project. Desktop: controls left, devices right. Phones and tablets: the
 * devices first, then the controls.
 */
const kinds = Object.keys(KINDS) as KindId[];
const moods = Object.keys(MOODS) as MoodId[];

export function Builder() {
  const [name, setName] = useState("");
  const [kind, setKind] = useState<KindId>("cafe");
  const [mood, setMood] = useState<MoodId>("calm");
  const m = MOODS[mood];
  const url = domainFor(name);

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
            Type your business, pick what it is and how it should feel, and watch a first sketch of
            its site come together. The real one starts with a conversation.
          </TextReveal>
        </div>

        {/* the signal runs in the gap between the controls and the devices */}
        <div
          className="mt-[clamp(2.5rem,5vw,4.5rem)] grid gap-14 [--signal-x:0.955] lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-center lg:gap-x-[clamp(3rem,6vw,6rem)] lg:[--signal-x:0.36]"
          data-signal="0.5"
          data-signal-at="0.5"
          data-signal-spread="12"
        >
          {/* the devices: a live sketch on the laptop and the phone */}
          <div aria-hidden="true" className="relative pb-[4%] pr-[9%] lg:order-2">
            <LaptopMock screens={[{ src: "sketch", url, bar: m.bg, tone: m.tone, content: <Sketch name={name} kind={kind} mood={mood} layout="desktop" /> }]} />
            <div className="absolute bottom-0 right-0 w-[23%]">
              <PhoneMock
                screens={[{ src: "sketch", url, bar: m.bg, tone: m.tone, content: <Sketch name={name} kind={kind} mood={mood} layout="phone" delay={0.08} /> }]}
                className="rounded-[17.5%/8.44%] shadow-[0_30px_50px_-22px_rgba(0,0,0,0.9)]"
              />
            </div>
          </div>

          <form className="flex flex-col gap-9 lg:order-1" onSubmit={(e) => e.preventDefault()}>
            <label className="block">
              <span className="text-[0.875rem] text-mute">Business name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={28}
                placeholder="Your business"
                autoComplete="off"
                autoCapitalize="words"
                spellCheck={false}
                enterKeyHint="done"
                className="mt-2 block w-full rounded-none border-b border-ivory/25 bg-transparent pb-3 font-[520] tracking-[-0.03em] text-ivory caret-accent outline-none transition-colors placeholder:text-ivory/30 hover:border-ivory/50 focus:border-accent"
                style={{ fontSize: "clamp(1.6rem, 1.1rem + 1.4vw, 2.25rem)", fontVariationSettings: '"wdth" 104' }}
              />
            </label>

            <fieldset>
              <legend className="text-[0.875rem] text-mute">What it is</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {kinds.map((id) => (
                  <label key={id} className="cursor-pointer">
                    <input type="radio" name="kind" value={id} checked={kind === id} onChange={() => setKind(id)} className="peer sr-only" />
                    <span className="inline-flex h-10 items-center rounded-full border border-ivory/20 px-4 text-[0.9rem] text-stone transition-colors duration-300 hover:border-ivory/60 hover:text-ivory peer-checked:border-ivory peer-checked:bg-ivory peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                      {KINDS[id].label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-[0.875rem] text-mute">How it feels</legend>
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {moods.map((id) => {
                  const o = MOODS[id];
                  return (
                    <label key={id} className="cursor-pointer">
                      <input type="radio" name="mood" value={id} checked={mood === id} onChange={() => setMood(id)} className="peer sr-only" />
                      <span className="block rounded-[14px] p-1.5 ring-1 ring-ivory/15 transition-shadow duration-300 hover:ring-ivory/45 peer-checked:ring-2 peer-checked:ring-ivory peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                        <span
                          className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[9px]"
                          style={{ background: o.bg, color: o.ink }}
                        >
                          <span style={{ ...o.display, fontSize: "clamp(1.5rem, 1rem + 1vw, 2rem)", lineHeight: 1 }}>Aa</span>
                          <span className="absolute bottom-2 right-2 size-2 rounded-full" style={{ background: o.accent, boxShadow: `0 0 0 1px ${o.line}` }} />
                        </span>
                        <span className="block px-1 pb-0.5 pt-2 text-[0.875rem] text-stone">{o.label}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <PillLink href={mail} label="Start this project" data-cursor="Write" />
              <p className="mt-3 text-[0.8125rem] text-mute">Opens your email with these choices filled in.</p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
