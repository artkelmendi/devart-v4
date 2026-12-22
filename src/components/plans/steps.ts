/**
 * Where the three steps stand at the top of the plans page: the first clears the copy, the last
 * reaches up beside it. It runs in three places, so they always agree: inline, straight after the
 * stage's HTML (STEPS_SCRIPT), so the colours are there in the very first paint, before any other
 * script has arrived; in PlansStage, which carries on from these places; and in PlansOutro, the
 * studio page's way in, which ends on this exact picture.
 * Its source is copied into the page as text, so it must not use anything from outside itself.
 */
export function placeSteps(root: ParentNode) {
  const one = (s: string) => root.querySelector<HTMLElement>(s)!;
  const box = one("[data-steps]");
  const hero = one("[data-hero]");
  const title = one("[data-hero-title]");
  const copy = one("[data-hero-copy]");
  const W = box.clientWidth;
  const H = box.clientHeight;
  const wide = window.matchMedia("(min-width: 1024px)").matches;
  const g = wide ? 10 : 6;
  const top = hero.offsetTop - box.offsetTop;
  const titleEnd = top + title.offsetTop + title.offsetHeight;
  const copyEnd = top + copy.offsetTop + copy.offsetHeight;
  const cw = (W - 2 * g) / 3;
  const low = wide ? Math.max(copyEnd + 32, H * 0.63) : copyEnd + (H - copyEnd) * 0.42;
  const high = wide ? Math.max(titleEnd + 32, H * 0.37) : copyEnd + 24;
  const face = cw * (wide ? 0.26 : 0.32);
  const pad = wide ? 26 : 12;
  box.style.setProperty("--face", face + "px");
  box.style.setProperty("--pad", pad + "px");
  const steps = [low, (low + high) / 2, high].map((y, i) => ({ x: i * (cw + g), y, w: cw, h: H - y }));
  const gap = cw < 220 ? 13 : 22; // between strings
  root.querySelectorAll<HTMLElement>("[data-panel]").forEach((p, i) => {
    const s = steps[i];
    p.style.left = s.x + "px";
    p.style.top = s.y + "px";
    p.style.width = s.w + "px";
    p.style.height = s.h + "px";
    const svg = p.querySelector<SVGSVGElement>("[data-strings]");
    if (!svg) return;
    const lines = svg.querySelectorAll("path");
    svg.dataset.gap = String(gap);
    svg.style.height = 4 + (lines.length - 1) * gap + "px";
    lines.forEach((l, j) => l.setAttribute("d", "M0 " + (2 + j * gap) + "H" + cw));
  });
  return { W, H, wide, g, cw, face, pad, steps };
}

export const STEPS_SCRIPT = `try{(${placeSteps.toString()})(document)}catch(e){}`;
