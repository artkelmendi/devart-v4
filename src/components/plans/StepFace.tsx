import type { ReactNode } from "react";
import type { Plan } from "@/content/plans";

export const PLAN_NAME = "font-[600] tracking-[-0.045em] [font-variation-settings:'wdth'_106]";
export const STRINGS_AT = "absolute inset-x-0 bottom-[calc(var(--pad)+2.4rem)] lg:bottom-auto lg:top-[56%]";

/** what a plan's step shows in the hero: its name, its strings, what it adds. Placed by placeSteps. */
export function StepFace({ p, i, strings }: { p: Plan; i: number; strings?: ReactNode }) {
  return (
    <>
      <span data-step-name="" className={`${PLAN_NAME} absolute left-[var(--pad)] top-[var(--pad)] block text-[length:var(--face)] leading-[0.86]`}>
        {p.name}
      </span>
      {strings ?? <StringLines n={i + 1} className={STRINGS_AT} />}
      <span className="absolute bottom-[var(--pad)] left-[var(--pad)] block text-label font-medium lg:text-[1.25rem] lg:tracking-[-0.02em]">{i ? `+ ${p.word}` : p.word}</span>
    </>
  );
}

/** the strings themselves, straight and still (Strings makes them playable) */
export function StringLines({ n, className = "" }: { n: number; className?: string }) {
  return (
    <svg data-strings="" className={`pointer-events-none block w-full overflow-visible ${className}`} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" suppressHydrationWarning>
      {Array.from({ length: n }, (_, i) => (
        <path key={i} suppressHydrationWarning />
      ))}
    </svg>
  );
}
