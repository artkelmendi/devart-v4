"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { onActive } from "@/lib/active";
import { scroller } from "@/lib/scroll";
import { useLang } from "@/components/Lang";
import { fill } from "@/content/copy";
import { projects, phoneScreen, laptopScreen } from "@/content/projects";
import { LaptopMock } from "@/components/ui/LaptopMock";
import { PhoneMock } from "@/components/ui/PhoneMock";

const SHOWN = ["ecoclean", "curri", "aureberries", "gphotel"];

/**
 * Websites card demo: a MacBook Pro with an iPhone standing beside it, both in Safari,
 * cycling through real client sites. Each change wipes up the laptop first, then the phone,
 * while the new host decodes in the address field.
 */
export function BrowserDemo() {
  const { work } = useLang().c.ui;
  const root = useRef<HTMLDivElement>(null);
  const items = SHOWN.map((s) => projects.find((p) => p.slug === s)!).filter(Boolean);

  useGSAP(
    () => {
      const el = root.current!;
      if (prefersReducedMotion() || items.length < 2) return;
      const desk = gsap.utils.toArray<HTMLElement>("[data-laptop-screen]", el);
      const phone = gsap.utils.toArray<HTMLElement>("[data-phone-screen]", el);
      const urls = gsap.utils.toArray<HTMLElement>("[data-laptop-url]", el);
      // hidden screens never lazy-load by themselves, so once the card is near, fetch and decode
      // every screen ahead of time: each wipe then shows a ready image, decoded off the main thread
      const near = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          near.disconnect();
          gsap.utils.toArray<HTMLImageElement>("img", el).forEach((img) => {
            img.loading = "eager";
            img.decode().catch(() => {});
          });
        },
        // root: on phones the page scrolls inside #scroller, whose clip a viewport margin can't reach
        { root: scroller(), rootMargin: "100% 0px" },
      );
      near.observe(el);
      // only the screen showing and the one wiping in are drawn: the rest are hidden, so the
      // browser doesn't repaint four stacked pages (and twelve frosted-glass bars) as the card moves
      gsap.set([...desk.slice(1), ...phone.slice(1)], { clipPath: "inset(100% 0% 0% 0%)", visibility: "hidden" });

      const tl = gsap.timeline({ repeat: -1 });
      items.forEach((_, k) => {
        const n = (k + 1) % items.length;
        tl.to({}, { duration: 2.6 })
          .set([desk[n], phone[n]], { zIndex: 2, clipPath: "inset(100% 0% 0% 0%)", visibility: "visible" })
          .set([desk[k], phone[k]], { zIndex: 1 })
          .to(desk[n], { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut" })
          .to(urls[n], { duration: 0.9, scrambleText: { text: items[n].domain, chars: "abcdefghijklmnopqrstuvwxyz.-", speed: 0.6 } }, "<0.15")
          .to(phone[n], { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut" }, "<0.1")
          .set([desk[k], phone[k]], { zIndex: 0, visibility: "hidden" });
      });
      const stopActive = onActive(el, (on) => (on ? tl.resume() : tl.pause()));
      return () => {
        near.disconnect();
        stopActive();
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className="flex h-full md:min-h-[18rem] items-center">
      {/* the stage: phone stands in front of the laptop's right corner, a little nearer */}
      <div className="relative w-full pb-[3.5%]">
        <span aria-hidden="true" className="absolute bottom-[2.5%] left-[3%] h-[3%] w-[80%] rounded-[50%] bg-[var(--shadow-card)] opacity-35 blur-[10px]" />
        <LaptopMock className="w-[85%]" screens={items.map((p) => laptopScreen(p, fill(work.onLaptop, { name: p.name })))} />
        <span aria-hidden="true" className="absolute -bottom-[0.5%] right-[1%] h-[2.5%] w-[17%] rounded-[50%] bg-[var(--shadow-card)] opacity-45 blur-[8px]" />
        <div className="absolute bottom-0 right-0 w-[19.5%]">
          <PhoneMock screens={items.map((p) => phoneScreen(p, fill(work.onPhone, { name: p.name })))} className="rounded-[17.5%/8.44%] shadow-[0_14px_24px_-4px_color-mix(in_srgb,var(--shadow-card)_34%,transparent)]" />
        </div>
      </div>
    </div>
  );
}
