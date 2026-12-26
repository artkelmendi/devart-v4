import { asset } from "./asset";
import type { Lang } from "@/content/copy";

/**
 * English lives at / and /plans/, Albanian at /sq/ and /sq/plans/: real pages, so search engines
 * and shared links get the right language. The switch in the nav doesn't load the other page; it
 * changes the words in place (components/Lang.tsx, lib/roll.ts) and the address with them.
 */
const KEY = "devart:lang";

/** a page of the site ("/", "/plans/", "/#work") in a language, with the deploy base path */
export const pageHref = (lang: Lang, path: string) => asset(lang === "sq" ? `/sq${path}` : path);

/**
 * Inline in <head> (layout.tsx). Someone who chose Albanian, or whose browser is in Albanian and
 * who hasn't chosen yet, is taken from an English address to the same page in Albanian before
 * anything is painted. An Albanian address always opens in Albanian.
 */
export const LANG_SCRIPT = `try{var d=document.documentElement,b="${asset("")}",p=location.pathname.slice(b.length)||"/",k=localStorage.getItem("${KEY}");if(/^\\/sq(\\/|$)/.test(p))d.lang="sq";else if((k==="sq"||!k&&/^sq\\b/i.test(navigator.language))&&/^\\/(plans\\/)?$/.test(p)){d.dataset.leaving="";d.style.display="none";location.replace(b+"/sq"+p+location.search+location.hash)}}catch(e){}`;

/** the choice, kept for the next visit; the address and the tab follow it */
export function keepLang(lang: Lang, path: string, title: string) {
  document.documentElement.lang = lang;
  document.title = title;
  try {
    localStorage.setItem(KEY, lang);
  } catch {}
  history.replaceState(null, "", pageHref(lang, path) + location.search + location.hash);
}

/** canvases and layouts that measure the words listen here: told right after they have changed */
const listeners = new Set<() => void>();
export function onLang(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
export const tellLang = () => listeners.forEach((fn) => fn());
