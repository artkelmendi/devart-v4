"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { copy, withCount, type Copy, type Lang } from "@/content/copy";
import { keepLang, pageHref } from "@/lib/lang";
import { rollWords } from "@/lib/roll";

type Value = {
  lang: Lang;
  /** everything the site says, in this language */
  c: Copy;
  /** "#…" stays on the page; "/…" is a page of the site, in this language and with the base path */
  href: (path: string) => string;
  /** to the other language, rolling the words over from (x, y) */
  swap: (x: number, y: number) => void;
};
const LangContext = createContext<Value | null>(null);

/** Around each page: `lang` is the language of its address, `page` its own path in English. */
export function LangProvider({ lang: first, page, children }: { lang: Lang; page: "home" | "plans"; children: ReactNode }) {
  const [lang, setLang] = useState(first);
  const swap = useCallback(
    (x: number, y: number) => {
      const next: Lang = lang === "en" ? "sq" : "en";
      rollWords(x, y, () => {
        flushSync(() => setLang(next));
        keepLang(next, page === "home" ? "/" : "/plans/", withCount(copy[next], copy[next].ui.meta[page].title));
      });
    },
    [lang, page],
  );
  const value = useMemo<Value>(() => ({ lang, c: copy[lang], href: (path) => (path.startsWith("#") ? path : pageHref(lang, path)), swap }), [lang, swap]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const v = useContext(LangContext);
  if (!v) throw new Error("useLang needs a LangProvider around the page");
  return v;
}
