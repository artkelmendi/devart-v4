"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";
import { RollText } from "@/components/motion/RollText";
import { Magnetic } from "@/components/motion/Magnetic";
import { scrollToTarget } from "@/lib/scroll";
import { ArrowUpRight } from "@/components/ui/icons";

type Variant = "solid" | "outline" | "ink" | "tint";

const variants: Record<Variant, string> = {
  solid: "bg-ivory text-ink hover:bg-accent",
  // filled with the colour in the `--tint` custom property (the plans page's plan colours)
  tint: "bg-[var(--tint)] text-ink hover:bg-ivory",
  outline: "border border-current/30 text-current hover:border-current",
  ink: "bg-ink text-ivory hover:bg-ink-2",
};

/**
 * Primary pill action. Rolls its label on hover, is magnetic, and smooth-scrolls hash links.
 */
export function PillLink({
  href,
  label,
  variant = "solid",
  size = "md",
  icon = <ArrowUpRight className="size-[1.05em]" />,
  magnetic = true,
  className = "",
  ...rest
}: {
  href: string;
  label: string;
  variant?: Variant;
  size?: "sm" | "md";
  icon?: ReactNode;
  magnetic?: boolean;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const pad = size === "sm" ? "h-10 px-4 text-label gap-2" : "h-14 px-6 text-base gap-3";
  const link = (
    <a
      href={href}
      onClick={(e) => {
        if (href.startsWith("#")) {
          e.preventDefault();
          scrollToTarget(href);
        }
      }}
      data-pill=""
      className={`roll-host inline-flex shrink-0 items-center rounded-full whitespace-nowrap font-medium tracking-[-0.01em] transition-colors duration-300 ${pad} ${variants[variant]} ${className}`}
      {...rest}
    >
      <RollText text={label} />
      {icon}
    </a>
  );
  return magnetic ? <Magnetic>{link}</Magnetic> : link;
}

/** Quiet text link with roll + arrow. */
export function TextLink({
  href,
  label,
  icon = <ArrowUpRight className="size-[1.05em]" />,
  className = "",
  ...rest
}: { href: string; label: string; icon?: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <a
      href={href}
      onClick={(e) => {
        if (href.startsWith("#")) {
          e.preventDefault();
          scrollToTarget(href);
        }
      }}
      className={`roll-host group inline-flex items-center gap-2 font-medium whitespace-nowrap ${className}`}
      {...rest}
    >
      <RollText text={label} />
      <span className="transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
        {icon}
      </span>
    </a>
  );
}
