import type { ReactNode } from "react";
import { LINKS, type Legal } from "@/content/legal";
import { site } from "@/content/site";

const LINK = "text-ivory underline decoration-ivory/30 underline-offset-[0.25em] transition-colors duration-300 hover:decoration-accent";

/** a line of the legal texts, with {mail}, {agency}, {github} and {meta} as links */
export function Rich({ text, words }: { text: string; words: Legal }): ReactNode {
  return text.split(/\{(\w+)\}/).map((part, i) => {
    if (i % 2 === 0) return part;
    if (part === "mail")
      return (
        <a key={i} href={`mailto:${site.email}`} className={LINK}>
          {site.email}
        </a>
      );
    const id = part as keyof typeof LINKS;
    return (
      <a key={i} href={LINKS[id]} target="_blank" rel="noreferrer" className={LINK}>
        {words.links[id]}
      </a>
    );
  });
}
