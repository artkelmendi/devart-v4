"use client";

import { useLang } from "@/components/Lang";
import { Flag } from "@/components/ui/Flag";

/** The other language, its flag and two letters in a button. The words roll over from it (lib/roll.ts). */
export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, swap } = useLang();
  const to = lang === "en" ? ({ code: "SQ", lang: "sq", name: "Shqip" } as const) : ({ code: "EN", lang: "en", name: "English" } as const);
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
      className={`flex h-10 shrink-0 items-center gap-2 rounded-full border border-ivory/20 pl-2 pr-3 text-caption font-[560] text-ivory transition-[color,border-color,scale] duration-300 hover:border-ivory/60 active:scale-[0.88] active:duration-100 ${className}`}
    >
      <Flag of={to.lang} className="size-[22px]" />
      <span className="block leading-none">{to.code}</span>
    </button>
  );
}
