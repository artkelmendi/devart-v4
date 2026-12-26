"use client";

import { useLang } from "@/components/Lang";

/** The other language, two letters in a round button beside the theme's. The words roll over from it (lib/roll.ts). */
export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, swap } = useLang();
  const to = lang === "en" ? { code: "SQ", lang: "sq", name: "Shqip" } : { code: "EN", lang: "en", name: "English" };
  return (
    <button
      type="button"
      lang={to.lang}
      aria-label={`${to.code}, ${to.name}`}
      title={to.name}
      onClick={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        swap(b.left + b.width / 2, b.top + b.height / 2);
      }}
      className={`grid size-10 shrink-0 place-items-center rounded-full border border-ivory/20 text-caption font-[560] text-ivory transition-[color,border-color,scale] duration-300 hover:border-ivory/60 active:scale-[0.88] active:duration-100 ${className}`}
    >
      <span className="block leading-none">{to.code}</span>
    </button>
  );
}
