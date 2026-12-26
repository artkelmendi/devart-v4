"use client";

import type { CSSProperties } from "react";
import { useLang } from "@/components/Lang";
import { fill } from "@/content/copy";
import { asset } from "@/lib/asset";
import type { Project } from "@/content/projects";

/**
 * A client's logo in one colour (currentColor), from its mask in /public/logos. Logos come in
 * every shape, from Wolf Shop's near-square tag to Great Prosperity's long wordmark, so they are sized
 * by optical weight rather than height: `size` is the height a 4:1 logo gets, squarer ones grow
 * and longer ones shrink (height ∝ aspect^-0.4), which makes a row of them read as even.
 *   <ClientLogo p={project} size="1.25rem" className="text-mute" />
 */
export function ClientLogo({ p, size, className = "", style }: { p: Project; size: string; className?: string; style?: CSSProperties }) {
  const { work } = useLang().c.ui;
  const mask = `url(${asset(`/logos/${p.slug}.png`)}) center / contain no-repeat`;
  const h = `calc(${size} * ${Math.pow(4 / p.logo, 0.4).toFixed(3)})`;
  return (
    <span
      role="img"
      aria-label={fill(work.logo, { name: p.name })}
      className={`inline-block shrink-0 bg-current align-middle ${className}`}
      style={{ height: h, aspectRatio: String(p.logo), mask, WebkitMask: mask, ...style }}
    />
  );
}
