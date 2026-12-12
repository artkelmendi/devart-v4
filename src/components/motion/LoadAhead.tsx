"use client";

import { useEffect } from "react";
import { scroller } from "@/lib/scroll";

/**
 * Lazy pictures start loading well before they scroll into view: about two and a half screens
 * ahead, rather than the browser's own lazy margin (small on iPhones, where pictures showed blank
 * for a moment and then appeared). Each `loading="lazy"` image is switched to eager once it is
 * that near. Images without a src yet (`data-src`, loaded on demand) are left alone, and so are
 * ones a horizontal row hides sideways (the phone work row loads its own).
 */
export function LoadAhead() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const img = e.target as HTMLImageElement;
          img.loading = "eager";
          io.unobserve(img);
        }),
      // on phones the page scrolls inside #scroller, so the margin has to be measured against it
      { root: scroller(), rootMargin: "250% 0px" },
    );
    const watch = () =>
      document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => {
        if (img.getAttribute("src")) io.observe(img);
      });
    // after the first paint, so the pictures on screen go first
    const t = window.setTimeout(watch, 300);
    return () => {
      window.clearTimeout(t);
      io.disconnect();
    };
  }, []);
  return null;
}
