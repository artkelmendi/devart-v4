import type { CSSProperties } from "react";

/**
 * Hover text roll: each character slides up and its shadow copy slides in.
 * Pure CSS (see .roll / .roll-char / .roll-host in globals.css).
 * Put `roll-host` on the hovered parent (link/button).
 */
export function RollText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <>
      <span className={`roll ${className}`} aria-hidden="true">
        {Array.from(text).map((c, i) => (
          <span key={i} className="roll-char" style={{ "--i": i } as CSSProperties}>
            {c}
          </span>
        ))}
      </span>
      <span className="sr-only">{text}</span>
    </>
  );
}
