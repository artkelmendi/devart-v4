/** set by the studio page just before it leaves for /plans/: "1" when the page's first picture is already on screen, or the
 *  plan whose door was walked through ("solo", "duo", "trio"), whose colour then fills the screen */
export const ARRIVING = "devart:to-plans";

/**
 * Runs before the plans page first paints (inline, at the top of its body). It marks <html> with
 * data-enter, and the CSS in globals.css does the rest, so nothing waits for the page's scripts:
 *   "fresh"  a direct visit: the title, the words and the three steps rise by themselves
 *   "arrive" from the studio page, which already shows all of that: only the nav comes in
 *   "door"   through one of its doors: the plan's colour (--door) covers the screen until PlansStage
 *            is at that plan and lets it shrink into the plan's panel
 * The mark comes off by itself.
 */
export const ENTER_SCRIPT = `try{var d=document.documentElement,s=sessionStorage,a=s.getItem("${ARRIVING}");s.removeItem("${ARRIVING}");if(!matchMedia("(prefers-reduced-motion: reduce)").matches){var o=/^(solo|duo|trio)$/.test(a);if(o)d.style.setProperty("--door","var(--"+a+")");d.dataset.enter=o?"door":a?"arrive":"fresh";d.dataset.enterNav="";setTimeout(function(){delete d.dataset.enter;delete d.dataset.enterNav},5000)}}catch(e){}`;
