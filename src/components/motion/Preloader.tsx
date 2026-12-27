"use client";

import { useRef } from "react";
import { useGSAP } from "@/lib/gsap";
import { intro } from "@/lib/intro";
import { COPY_CSS, INTRO_CSS, LANDED } from "@/lib/introMotion";
import { lockScroll } from "@/lib/scroll";

const SESSION_KEY = "devart:intro-seen";

/**
 * Runs before the page first paints: <html data-intro="full"> on the first visit, "short" when the
 * tab has seen it. Nothing at all with reduced motion, ?nointro (QA screenshots) or without
 * scripts: then the page is simply there. If the page's scripts never arrive, the mark comes off by
 * itself and the page shows.
 */
const INTRO_SCRIPT = `try{var d=document.documentElement;if(!("leaving" in d.dataset)&&!/[?&]nointro/.test(location.search)&&!matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="full";d.classList.add("scroll-locked");setTimeout(function(){if(d.dataset.intro&&!d.dataset.introOn){delete d.dataset.intro;d.classList.remove("scroll-locked")}},7000);if(sessionStorage.getItem("${SESSION_KEY}"))d.dataset.intro="short";sessionStorage.setItem("${SESSION_KEY}","1")}}catch(e){}`;

/**
 * The logo reveal. The motion itself is CSS (lib/introMotion.ts) on the hero's own wordmark and the
 * [data-ball-*] dot beside it; this holds the ground the word stands on, over the wall of sites and
 * under the hero, and once the dot has landed (and the fonts are in) lifts it like a curtain and
 * tells the rest of the page to come in (lib/intro.ts). Scrolling, pressing or typing skips ahead.
 */
export function Preloader() {
  const ground = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const html = document.documentElement;
    if (!html.dataset.intro) {
      lockScroll(false);
      intro.emit("done");
      return;
    }
    html.dataset.introOn = ""; // the page's scripts are here: the timer above can rest
    lockScroll(true);

    let gone = false;
    let timer = 0;
    const ball = document.querySelector("[data-ball-y]")?.getAnimations()[0];
    const landed = new Promise<void>((ok) => {
      const at = LANDED[html.dataset.intro as keyof typeof LANDED] ?? 0;
      timer = window.setTimeout(ok, Math.max(0, at - Number(ball?.currentTime ?? at)));
    });
    let skipped = () => {};
    const skip = new Promise<void>((ok) => (skipped = ok)).then(() =>
      document.querySelectorAll("[data-ball-x],[data-ball-y],[data-ball-s],[data-hero-wordmark] [data-rise],[data-hero-line],[data-hero-fade]").forEach((n) => n.getAnimations().forEach((a) => a.finish())),
    );
    const events = ["wheel", "touchmove", "pointerdown", "keydown"] as const;
    events.forEach((e) => window.addEventListener(e, skipped, { passive: true }));
    const quiet = () => events.forEach((e) => window.removeEventListener(e, skipped));

    const fonts = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 1500))]);
    Promise.all([Promise.race([landed, skip]), fonts]).then(() => {
      if (gone) return;
      quiet();
      html.dataset.introOut = "";
      lockScroll(false);
      intro.emit("done");
      const lift = ground.current!.animate({ transform: ["none", "translateY(-101%)"] }, { duration: 1000, easing: "cubic-bezier(0.76, 0, 0.18, 1)", fill: "forwards" });
      lift.finished
        .catch(() => {})
        .then(() => {
          delete html.dataset.intro;
          delete html.dataset.introOn;
          delete html.dataset.introOut;
        });
    });
    return () => {
      gone = true;
      window.clearTimeout(timer);
      quiet();
    };
  });

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      <style dangerouslySetInnerHTML={{ __html: INTRO_CSS + COPY_CSS }} />
      <div ref={ground} data-ground="" aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[5] hidden h-lvh bg-ink will-change-transform" />
    </>
  );
}
