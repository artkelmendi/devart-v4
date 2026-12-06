"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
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
  const root = useRef<HTMLDivElement>(null);
  const items = SHOWN.map((s) => projects.find((p) => p.slug === s)!).filter(Boolean);

  useGSAP(
    () => {
      const el = root.current!;
      if (prefersReducedMotion() || items.length < 2) return;
      const desk = gsap.utils.toArray<HTMLElement>("[data-laptop-screen]", el);
      const phone = gsap.utils.toArray<HTMLElement>("[data-phone-screen]", el);
      const urls = gsap.utils.toArray<HTMLElement>("[data-laptop-url]", el);
      gsap.set([...desk.slice(1), ...phone.slice(1)], { clipPath: "inset(100% 0% 0% 0%)" });

      const tl = gsap.timeline({ repeat: -1 });
      items.forEach((_, k) => {
        const n = (k + 1) % items.length;
        tl.to({}, { duration: 2.6 })
          .set([desk[n], phone[n]], { zIndex: 2, clipPath: "inset(100% 0% 0% 0%)" })
          .set([desk[k], phone[k]], { zIndex: 1 })
          .to(desk[n], { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut" })
          .to(urls[n], { duration: 0.9, scrambleText: { text: items[n].domain, chars: "abcdefghijklmnopqrstuvwxyz.-", speed: 0.6 } }, "<0.15")
          .to(phone[n], { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut" }, "<0.1")
          .set([desk[k], phone[k]], { zIndex: 0 });
      });
      const io = new IntersectionObserver(([e]) => (e.isIntersecting ? tl.resume() : tl.pause()));
      io.observe(el);
      return () => io.disconnect();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="flex h-full min-h-[18rem] items-center">
      {/* the stage: phone stands in front of the laptop's right corner, a little nearer */}
      <div className="relative w-full pb-[3.5%]">
        <span aria-hidden="true" className="absolute bottom-[2.5%] left-[3%] h-[3%] w-[80%] rounded-[50%] bg-ink/35 blur-[10px]" />
        <LaptopMock className="w-[85%]" screens={items.map(laptopScreen)} />
        <span aria-hidden="true" className="absolute -bottom-[0.5%] right-[1%] h-[2.5%] w-[17%] rounded-[50%] bg-ink/45 blur-[8px]" />
        <div className="absolute bottom-0 right-0 w-[19.5%] drop-shadow-[0_14px_18px_rgba(13,12,12,0.28)]">
          <PhoneMock screens={items.map(phoneScreen)} />
        </div>
      </div>
    </div>
  );
}
