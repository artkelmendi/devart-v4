"use client";

import { gsap, motion } from "@/lib/gsap";
import { tokenRgba } from "@/lib/palette";

/**
 * The toolbox's names act out what the tool does: Git branches and merges, PostgreSQL sorts
 * itself, Bash hits, C++ increments. Each act is a short timeline over the name's letters that
 * ends with the name as it was. Transforms and opacity only, one name at a time.
 *   const stop = act("git", word, letters, onDone);  stop() puts the name back at once
 */
type Cast = {
  word: HTMLElement;
  /** the letters */
  c: HTMLElement[];
  /** the name's font size, px */
  em: number;
  /** adds a prop to the scene (a caret, a frame); it is taken away afterwards */
  prop: (css: string, text?: string) => HTMLElement;
};
type Act = (cast: Cast, tl: gsap.core.Timeline) => void;

const accent = (a = 1) => tokenRgba("--color-accent", a, "#8fb8ff");
const ivory = () => tokenRgba("--color-ivory", 1, "#f5f1ea");

const ACTS = {
  /* ---- by day ---- */
  // turns once, like the cog it is
  c: ({ c }, tl) => tl.to(c, { rotate: 360, duration: 1.1, ease: "expo.inOut" }),
  // increments, twice
  cpp: ({ c, em }, tl) =>
    tl
      .set(c.slice(1), { scale: 0, transformOrigin: "50% 60%" })
      .to(c[1], { scale: 1, duration: 0.5, ease: "back.out(3)" }, 0.25)
      .to(c[0], { y: -em * 0.1, duration: 0.1, yoyo: true, repeat: 1 }, 0.25)
      .to(c[2], { scale: 1, duration: 0.5, ease: "back.out(3)" }, 0.65)
      .to(c[0], { y: -em * 0.1, duration: 0.1, yoyo: true, repeat: 1 }, 0.65),
  // slithers
  python: ({ c, em }, tl) => {
    const s = { t: 0 };
    tl.to(s, {
      t: 1,
      duration: 1.9,
      ease: "none",
      onUpdate: () => {
        const size = Math.sin(Math.PI * s.t);
        c.forEach((el, i) => {
          const a = s.t * 15 - i * 0.85;
          el.style.transform = `translateY(${Math.sin(a) * size * em * 0.17}px) rotate(${Math.cos(a) * size * 13}deg)`;
        });
      },
    });
  },
  // boots: hex first, then letters
  linux: ({ c }, tl) => {
    const real = c.map((el) => el.textContent);
    c.forEach((el) => {
      el.style.width = `${el.offsetWidth}px`; // a digit is another width; the name must not move
      el.style.textAlign = "center";
    });
    const s = { t: 0 };
    let shown = -1;
    tl.to(s, {
      t: 1,
      duration: 1.3,
      ease: "none",
      onUpdate: () => {
        const frame = Math.floor(s.t * 22);
        if (frame === shown) return;
        shown = frame;
        c.forEach((el, i) => (el.textContent = s.t > 0.35 + (i / c.length) * 0.6 ? real[i] : motion.hex[Math.floor(Math.random() * 16)]));
      },
    });
  },
  // branches, then merges
  git: ({ c, em }, tl) =>
    tl
      .to(c, { y: (i) => (i % 2 ? 0.3 : -0.3) * em, color: (i) => (i % 2 ? ivory() : accent()), duration: 0.55, stagger: 0.05, ease: "expo.out" })
      .to(c, { y: 0, color: ivory(), duration: 0.6, stagger: 0.05, ease: "expo.inOut" }, "+=0.25"),
  // builds, part by part
  cmake: ({ c, em }, tl) => tl.fromTo(c, { y: -em * 0.9, opacity: 0 }, { y: 0, duration: 0.6, stagger: 0.12, ease: "bounce.out" }).to(c, { opacity: 1, duration: 0.12, stagger: 0.12 }, 0),
  // hits
  bash: ({ word, em }, tl) =>
    tl
      .fromTo(word, { scale: 1 }, { scale: 1.22, duration: 0.3, ease: "power2.out", transformOrigin: "50% 60%" })
      .to(word, { scale: 1, duration: 0.12, ease: "power4.in" })
      .to(word, { keyframes: { x: [0, em * 0.07, -em * 0.06, em * 0.04, -em * 0.02, 0], rotate: [0, 1.4, -1.2, 0.7, -0.3, 0] }, duration: 0.45, ease: "none" }),
  // loads containers, one at a time
  docker: ({ c, em }, tl) =>
    c.forEach((el, i) => {
      const at = i * 0.17;
      tl.fromTo(el, { boxShadow: `inset 0 0 0 1px ${accent(0)}` }, { boxShadow: `inset 0 0 0 1px ${accent()}`, duration: 0.15 }, at)
        .to(el, { y: -em * 0.42, duration: 0.28, ease: "power2.out" }, at)
        .to(el, { y: 0, duration: 0.3, ease: "bounce.out" }, at + 0.32)
        .to(el, { boxShadow: `inset 0 0 0 1px ${accent(0)}`, duration: 0.4 }, 1.75);
    }),
  // the build goes through its stages
  jenkins: ({ c, em }, tl) => tl.to(c, { keyframes: { color: [ivory(), accent(), ivory()], y: [0, em * 0.09, 0] }, duration: 0.5, stagger: 0.13, ease: "none" }),
  // CI plugs in and everything shifts to take it
  gitlab: ({ c, em }, tl) =>
    tl
      .fromTo(c.slice(-2), { x: em * 0.7, opacity: 0 }, { x: 0, opacity: 1, duration: 0.55, ease: "expo.in" })
      .to(c.slice(0, -2), { x: -em * 0.09, duration: 0.12, stagger: { each: 0.018, from: "end" }, yoyo: true, repeat: 1, ease: "power2.out" }, 0.53),
  // one push sets off the rest
  actions: ({ c }, tl) =>
    tl
      .to(c, { rotate: 20, transformOrigin: "80% 85%", duration: 0.22, stagger: 0.055, ease: "power2.in" })
      .to(c, { rotate: 0, duration: 0.7, stagger: 0.03, ease: "elastic.out(1, 0.5)" }, "+=0.12"),

  /* ---- by night ---- */
  // typed
  typescript: ({ c, em, prop }, tl) => {
    const caret = prop(`left:0;top:${em * 0.13}px;width:${Math.max(2, em * 0.06)}px;height:${em * 0.92}px;background:var(--color-accent)`);
    tl.set(c, { opacity: 0 }, 0);
    c.forEach((el, i) => {
      const at = 0.25 + i * 0.085 + (i > 3 ? 0.16 : 0);
      tl.set(el, { opacity: 1 }, at).set(caret, { x: el.offsetLeft + el.offsetWidth + em * 0.03 }, at);
    });
    tl.to(caret, { opacity: 0, duration: 0.01, repeat: 3, yoyo: true, repeatDelay: 0.22 }, "+=0.2");
  },
  // becomes its own tag
  react: ({ c, em, prop }, tl) => {
    const a = prop(`right:100%;top:0;color:var(--color-accent)`, "<");
    const b = prop(`left:100%;top:0;color:var(--color-accent)`, ">");
    tl.fromTo([a, b], { x: (i) => (i ? 1 : -1) * em * 0.35, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: "expo.out" })
      .to(c, { scale: 0.92, duration: 0.18, yoyo: true, repeat: 1, stagger: { each: 0.03, from: "center" } }, 0.12)
      .to([a, b], { x: (i) => (i ? 1 : -1) * em * 0.35, opacity: 0, duration: 0.4, ease: "power2.in" }, 1.25);
  },
  // one page goes, the next one comes
  next: ({ c, em }, tl) =>
    tl
      .to(c, { x: -em * 0.5, opacity: 0, duration: 0.32, stagger: 0.03, ease: "power2.in" })
      .set(c, { x: em * 0.7 })
      .to(c, { x: 0, opacity: 1, duration: 0.75, stagger: 0.035, ease: "expo.out" }),
  // nobody waits for anybody
  node: ({ c, em }, tl) =>
    gsap.utils.shuffle([...c]).forEach((el, i) => {
      const up = gsap.utils.random(0.2, 0.5);
      tl.to(el, { y: -em * up, duration: 0.18 + up * 0.35, ease: "power2.out", yoyo: true, repeat: 1 }, i * 0.11);
    }),
  // squash, stretch, bounce
  gsap: ({ c, em }, tl) =>
    c.forEach((el, i) => {
      const at = i * 0.09;
      tl.to(el, { scaleY: 0.62, scaleX: 1.16, transformOrigin: "50% 88%", duration: 0.2, ease: "power2.out" }, at)
        .to(el, { y: -em * 0.52, scaleY: 1.14, scaleX: 0.92, duration: 0.3, ease: "power2.out" }, at + 0.2)
        .to(el, { y: 0, duration: 0.75, ease: "bounce.out" }, at + 0.5)
        .to(el, { scaleY: 1, scaleX: 1, duration: 0.6, ease: "elastic.out(1, 0.45)" }, at + 0.72);
    }),
  // has a third dimension
  three: ({ c }, tl) => tl.fromTo(c, { rotateY: 0, transformPerspective: 420 }, { rotateY: 360, duration: 1.4, stagger: 0.06, ease: "power2.inOut" }),
  // a ripple of light from the middle
  webgl: ({ c }, tl) =>
    tl.to(c, { keyframes: { scale: [1, 1.28, 0.95, 1], color: [ivory(), accent(), accent(), ivory()] }, duration: 1.1, stagger: { each: 0.1, from: "center" }, ease: "none" }),
  // there is a wind
  tailwind: ({ c, em }, tl) =>
    tl
      .to(c, { skewX: -24, x: em * 0.16, transformOrigin: "50% 90%", duration: 0.5, stagger: { each: 0.03 }, ease: "power2.out" })
      .to(c, { skewX: -17, x: em * 0.12, duration: 0.16, yoyo: true, repeat: 3, stagger: 0.02, ease: "sine.inOut" }, 0.5)
      .to(c, { skewX: 0, x: 0, duration: 0.9, stagger: 0.02, ease: "elastic.out(1, 0.5)" }, 1.25),
  // ORDER BY letter, then back
  postgres: ({ c }, tl) => {
    const from = c.map((el) => el.offsetLeft);
    let x = from[0];
    const to: number[] = [];
    c.map((el, i) => ({ el, i }))
      .sort((a, b) => a.el.textContent!.localeCompare(b.el.textContent!, "en", { sensitivity: "base" }) || a.i - b.i)
      .forEach(({ el, i }) => {
        to[i] = x;
        x += el.offsetWidth;
      });
    tl.to(c, { x: (i) => to[i] - from[i], duration: 0.8, stagger: 0.02, ease: "expo.inOut" }).to(c, { x: 0, duration: 0.8, stagger: 0.02, ease: "expo.inOut" }, "+=0.45");
  },
  // selected, nudged, dropped
  figma: ({ word, c, em, prop }, tl) => {
    const box = prop(`inset:${em * 0.08}px ${-em * 0.08}px;border:1.5px solid var(--color-accent)`);
    for (const at of ["left:-4px;top:-4px", "right:-4px;top:-4px", "left:-4px;bottom:-4px", "right:-4px;bottom:-4px"]) {
      const h = document.createElement("span");
      h.style.cssText = `position:absolute;${at};width:7px;height:7px;background:var(--color-ink);border:1.5px solid var(--color-accent)`;
      box.append(h);
    }
    void word;
    tl.fromTo(box, { opacity: 0 }, { opacity: 1, duration: 0.12 })
      .to([box, ...c], { x: em * 0.16, y: -em * 0.12, duration: 0.45, ease: "power3.inOut" }, 0.3)
      .to([box, ...c], { x: 0, y: 0, duration: 0.5, ease: "power3.inOut" }, 0.95)
      .to(box, { opacity: 0, duration: 0.25 }, 1.65);
  },
  // the V is already the logo, upside down
  vercel: ({ c }, tl) =>
    tl
      .to(c[0], { rotate: 180, duration: 0.8, ease: "expo.inOut", transformOrigin: "50% 54%" })
      .to(c.slice(1), { opacity: 0.25, duration: 0.4 }, 0.2)
      .to(c[0], { rotate: 360, duration: 0.8, ease: "expo.inOut" }, 1.25)
      .to(c.slice(1), { opacity: 1, duration: 0.4 }, 1.5),
} satisfies Record<string, Act>;

export type ActId = keyof typeof ACTS;

/** Plays a name's act. Returns a stop that puts the name back as it was. */
export function act(id: ActId, word: HTMLElement, c: HTMLElement[], onDone: () => void) {
  const real = c.map((el) => el.textContent);
  const props: HTMLElement[] = [];
  const prop: Cast["prop"] = (css, text = "") => {
    const el = document.createElement("span");
    el.style.cssText = `position:absolute;pointer-events:none;${css}`;
    el.textContent = text;
    word.append(el);
    props.push(el);
    return el;
  };
  let over = false;
  const stop = () => {
    if (over) return;
    over = true;
    tl.kill();
    props.forEach((el) => el.remove());
    gsap.set([word, ...c], { clearProps: "all" });
    c.forEach((el, i) => (el.textContent = real[i]));
  };
  const tl = gsap.timeline({
    onComplete: () => {
      stop();
      onDone();
    },
  });
  (ACTS[id] as Act)({ word, c, em: parseFloat(getComputedStyle(word).fontSize), prop }, tl);
  return stop;
}
