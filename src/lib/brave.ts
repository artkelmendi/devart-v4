/**
 * Brave on phones makes the page jump when its toolbar slides in or out; Safari doesn't. So in
 * Brave only, phones scroll a fixed #scroller instead of the page, which keeps the toolbar still
 * ("Phones" in globals.css, lib/scroll.ts). `data-brave` on <html> switches it on.
 */
const MARK = `if(navigator.brave||/\\bBrave\\b/.test(navigator.userAgent))document.documentElement.dataset.brave=""`;

/** Inline in <head> (layout.tsx), so the page is laid out the right way from its first paint. */
export const BRAVE_SCRIPT = `try{${MARK}}catch(e){}`;
