import type { CSSProperties, ReactNode } from "react";
import { easeGradient } from "@/lib/ease";

/**
 * A Pro Max-class iPhone showing a page in Safari: titanium band, uniform bezels, Dynamic
 * Island, side buttons, status bar tinted to the page, the iOS 26 floating Safari bar and
 * the home indicator. Everything is sized in container units, so it is crisp at any width.
 *
 *   <PhoneMock screens={[{ src, url: "ecc-ks.com", bar: "#2c3544", tone: "dark" }]} />
 *
 * Screenshots should be the Safari web area: 440×897 pt (any @x). Several `screens` stack
 * (first on top) so a parent can wipe between them via [data-phone-screen].
 * A `strip` screen is a scroll capture that many screens tall (usually four: 440×3588 pt) shown
 * from its top; a parent scrolls the page by moving [data-phone-strip] (lib/screenScroll.ts).
 * `defer` leaves the image unloaded (its URL in data-src) until a parent asks for it.
 * `content` puts live markup in the web area instead of a capture (sized in cqw of that area;
 * `src` is then only a key). `app` drops the Safari bar, for an app's screen (the plans page's
 * Instagram feed and reel).
 */

export type PhoneScreen = {
  src: string;
  /** host shown in Safari's address field */
  url: string;
  /** status-bar colour: the page's top colour */
  bar: string;
  /** light page → dark status text, light glass; dark page → the reverse */
  tone: "light" | "dark";
  alt?: string;
  /** src is a scroll capture this many screens tall, not a single screen */
  strip?: number;
  /** don't load until a parent copies data-src to src */
  defer?: boolean;
  /** live markup for the web area instead of an image; 100cqw = the page's width */
  content?: ReactNode;
  /** an app, not a page in Safari: no floating Safari bar (the content runs to the bottom) */
  app?: boolean;
};

// 1 pt of the 440 pt-wide screen, in units of the phone's width (screen = 91.6% of it)
const pt = (n: number) => `calc(${n} * 0.20818cqw)`;

const TITANIUM = easeGradient("linear", "135deg", [["#6a6d72", "0%"], ["#2e3034", "14%"], ["#1b1c1f", "42%"], ["#27292d", "64%"], ["#3c3f44", "86%"], ["#6a6d72", "100%"]]);
const KEY = easeGradient("linear", "90deg", [["#4a4d52", "0%"], ["#25272b", "60%"], ["#4a4d52", "100%"]]);
const SHEEN = easeGradient("linear", "118deg", [["rgba(255,255,255,0.07)", "0%"], ["rgba(255,255,255,0)", "34%"]]);

export function PhoneMock({
  screens,
  className = "",
  priority = false,
}: {
  screens: PhoneScreen[];
  className?: string;
  /** eager-load the first screenshot */
  priority?: boolean;
}) {
  return (
    // isolate: the layers inside keep their z-index to themselves, so a parent can lay a shade over the phone
    <div data-still="" className={`relative isolate [container-type:inline-size] ${className}`}>
      <div className="relative" style={{ aspectRatio: "100 / 207.4" }}>
        {/* side buttons: action + volume on the left, side button + camera control on the right */}
        {[
          { side: "left", top: 37, h: 6.5 },
          { side: "left", top: 52, h: 12.5 },
          { side: "left", top: 68, h: 12.5 },
          { side: "right", top: 60, h: 19 },
          { side: "right", top: 118, h: 12, flush: true },
        ].map((b, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="absolute"
            style={{
              [b.side]: b.flush ? "-0.35cqw" : "-0.75cqw",
              top: `${b.top}cqw`,
              height: `${b.h}cqw`,
              width: b.flush ? "0.8cqw" : "1.2cqw",
              borderRadius: "0.6cqw",
              background: b.flush ? "#2a2c30" : KEY,
            }}
          />
        ))}

        {/* titanium band */}
        <div className="absolute inset-0" style={{ borderRadius: "17.5cqw", background: TITANIUM, padding: "0.9cqw" }}>
          {/* glass bezel */}
          <div className="h-full w-full bg-[#050506]" style={{ borderRadius: "16.6cqw", padding: "3.3cqw" }}>
            {/* screen */}
            <div className="relative h-full w-full overflow-hidden bg-black" style={{ borderRadius: "13.3cqw" }}>
              {screens.map((s, k) => (
                <Screen key={s.src} s={s} first={k === 0} priority={priority && k === 0} />
              ))}
              {/* Dynamic Island */}
              <span
                aria-hidden="true"
                className="absolute left-1/2 z-10 -translate-x-1/2 rounded-full bg-black"
                style={{ top: pt(11), width: pt(126), height: pt(37) }}
              />
              {/* faint glass sheen */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10"
                style={{ background: SHEEN }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Screen({ s, first, priority }: { s: PhoneScreen; first: boolean; priority: boolean }) {
  const dark = s.tone === "dark";
  const ink = dark ? "#ffffff" : "#000000";
  const glass: CSSProperties = dark
    ? { background: "rgba(28,28,30,0.58)", boxShadow: "inset 0 0 0 0.25cqw rgba(255,255,255,0.13), 0 1.2cqw 4cqw rgba(0,0,0,0.35)" }
    : { background: "rgba(250,250,250,0.66)", boxShadow: "inset 0 0 0 0.25cqw rgba(255,255,255,0.75), 0 1.2cqw 4cqw rgba(0,0,0,0.14)" };
  const blur = "blur(2.6cqw) saturate(1.8)";

  return (
    <div data-phone-screen="" className="absolute inset-0" style={{ zIndex: first ? 1 : 0, color: ink, background: s.bar }}>
      {/* status bar */}
      <div className="absolute inset-x-0 top-0" style={{ height: pt(59), background: s.bar }}>
        <span
          className="absolute font-semibold tabular-nums"
          style={{
            left: pt(54),
            top: pt(17),
            fontSize: pt(17),
            lineHeight: pt(22),
            letterSpacing: "-0.01em",
            fontFamily: '"SF Pro Text",-apple-system,system-ui,"Segoe UI",sans-serif',
          }}
        >
          9:41
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 74 13"
          className="absolute"
          style={{ right: pt(32), top: pt(22), width: pt(74), height: pt(13) }}
          fill="currentColor"
        >
          {/* cellular */}
          <rect x="0" y="8.5" width="3.2" height="4" rx="1" />
          <rect x="5" y="6" width="3.2" height="6.5" rx="1" />
          <rect x="10" y="3.5" width="3.2" height="9" rx="1" />
          <rect x="15" y="0.8" width="3.2" height="11.7" rx="1" />
          {/* wi-fi */}
          <g fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
            <path d="M23.4 4.3a10 10 0 0 1 14.2 0" />
            <path d="M26.3 7.3a6 6 0 0 1 8.4 0" />
          </g>
          <circle cx="30.5" cy="10.6" r="1.7" />
          {/* battery */}
          <rect x="45.5" y="0.5" width="24" height="12" rx="3.8" fill="none" stroke="currentColor" strokeOpacity="0.4" />
          <rect x="47.5" y="2.5" width="17" height="8" rx="2" />
          <rect x="70.6" y="4.4" width="1.6" height="4.2" rx="0.8" fillOpacity="0.4" />
        </svg>
      </div>

      {/* the page */}
      {s.content ? (
        <div className="absolute inset-x-0 bottom-0 overflow-hidden [container-type:inline-size]" style={{ top: pt(59) }}>
          {s.content}
        </div>
      ) : s.strip ? (
        // a scroll capture, clipped under the status bar so it can move without covering it
        <div className="absolute inset-x-0 bottom-0 overflow-hidden" style={{ top: pt(59) }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            data-phone-strip=""
            src={s.defer ? undefined : s.src}
            data-src={s.defer ? s.src : undefined}
            alt={first ? s.alt ?? "" : ""}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            draggable={false}
            className="block h-auto w-full max-w-none"
            style={{ aspectRatio: `440 / ${897 * s.strip}` }}
          />
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={s.src}
          alt={first ? s.alt ?? "" : ""}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="absolute inset-x-0 bottom-0 block w-full object-cover object-top"
          style={{ top: pt(59), height: `calc(100% - ${pt(59)})` }}
        />
      )}

      {/* iOS 26 Safari: floating back button, address field and more button */}
      {!s.app && (
      <div className="absolute flex items-center" style={{ left: pt(12), right: pt(12), bottom: pt(30), height: pt(48), gap: pt(8) }}>
        <span className="grid shrink-0 place-items-center rounded-full" style={{ ...glass, width: pt(48), height: pt(48), backdropFilter: blur, WebkitBackdropFilter: blur }}>
          <svg viewBox="0 0 20 20" style={{ width: pt(19), height: pt(19) }} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12.5 4 6.5 10l6 6" />
          </svg>
        </span>
        <span
          className="relative flex h-full flex-1 items-center justify-center rounded-full"
          style={{ ...glass, backdropFilter: blur, WebkitBackdropFilter: blur, paddingInline: pt(16) }}
        >
          <svg viewBox="0 0 20 20" className="absolute" style={{ left: pt(16), width: pt(18), height: pt(18) }} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <rect x="3.5" y="2.5" width="13" height="15" rx="3" />
            <path d="M7 7.5h6M7 11h6M7 14.5h3.5" />
          </svg>
          <span
            className="truncate font-medium"
            style={{ fontSize: pt(15), letterSpacing: "-0.01em", maxWidth: "70%", fontFamily: '"SF Pro Text",-apple-system,system-ui,"Segoe UI",sans-serif' }}
          >
            {s.url}
          </span>
          <svg viewBox="0 0 20 20" className="absolute" style={{ right: pt(16), width: pt(17), height: pt(17) }} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M16 10a6 6 0 1 1-1.8-4.3" />
            <path d="M15.8 3.2v3.4h-3.4" />
          </svg>
        </span>
        <span className="grid shrink-0 place-items-center rounded-full" style={{ ...glass, width: pt(48), height: pt(48), backdropFilter: blur, WebkitBackdropFilter: blur }}>
          <svg viewBox="0 0 20 20" style={{ width: pt(19), height: pt(19) }} fill="currentColor" aria-hidden="true">
            <circle cx="4.5" cy="10" r="1.7" />
            <circle cx="10" cy="10" r="1.7" />
            <circle cx="15.5" cy="10" r="1.7" />
          </svg>
        </span>
      </div>
      )}

      {/* home indicator */}
      <span
        aria-hidden="true"
        className="absolute left-1/2 -translate-x-1/2 rounded-full"
        style={{ bottom: pt(8), width: pt(134), height: pt(5), background: ink, opacity: 0.9 }}
      />
    </div>
  );
}
