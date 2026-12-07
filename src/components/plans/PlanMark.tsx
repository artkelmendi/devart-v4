/**
 * A plan's mark: three dots, as many filled in its colour as the things it looks after
 * (Solo ●○○, Duo ●●○, Trio ●●●). Sized in em, so it follows the type it sits with.
 */
export function PlanMark({ n, color, className = "" }: { n: number; color: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-[0.3em] ${className}`} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="block size-[0.5em] rounded-full transition-[background-color,box-shadow] duration-700"
          style={i < n ? { background: color } : { boxShadow: "inset 0 0 0 0.09em color-mix(in oklab, var(--color-ivory) 30%, transparent)" }}
        />
      ))}
    </span>
  );
}
