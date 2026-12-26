import type { CSSProperties } from "react";
import { easeGradient } from "@/lib/ease";
import type { PhoneScreen } from "./PhoneMock";

/**
 * A 14-inch MacBook Pro (space black) seen straight on, showing a page in Safari: thin
 * bezels, the notch in the menu bar, Safari's toolbar tinted to the page, and the base with
 * its thumb scoop. Sized in container units, so it is crisp at any width.
 *
 *   <LaptopMock screens={[{ src, url: "ecc-ks.com", bar: "#2c3544", tone: "dark" }]} />
 *
 * Screenshots are the Safari web area of a 1512×982 pt display (1512×898 pt; a 16:10
 * capture is cropped from the bottom). Several `screens` stack (first on top) so a parent
 * can wipe between them via [data-laptop-screen]; [data-laptop-url] is each layer's host.
 * A screen with `content` shows live markup in the web area (sized in cqw of it) instead.
 */
export type LaptopScreen = PhoneScreen;

// 1 pt of the 1512 pt-wide display, in units of the display's width
const pt = (n: number) => `${((n * 100) / 1512).toFixed(4)}cqw`;
const MENU = 32; // menu bar = notch height on the 14-inch display
const TOOLBAR = 52;

const RIM = easeGradient("linear", "180deg", [["#4a4c51", "0%"], ["#2b2c30", "9%"], ["#232427", "60%"], ["#303135", "100%"]]);
const BASE = easeGradient("linear", "180deg", [["#77797e", "0%"], ["#4b4d52", "7%"], ["#35373b", "30%"], ["#25262a", "70%"], ["#151618", "100%"]]);
const HINGE = easeGradient("linear", "180deg", [["#050505", "0%"], ["#1c1d20", "100%"]]);
const SCOOP = easeGradient("linear", "180deg", [["#141517", "0%"], ["#2c2d31", "100%"]]);
const SHEEN = easeGradient("linear", "115deg", [["rgba(255,255,255,0.06)", "0%"], ["rgba(255,255,255,0)", "30%"]]);
const SYS = '"SF Pro Text",-apple-system,system-ui,"Segoe UI",sans-serif';

export function LaptopMock({ screens, className = "" }: { screens: LaptopScreen[]; className?: string }) {
  return (
    <div data-still="" className={`relative isolate [container-type:inline-size] ${className}`}>
      {/* lid: 88% of the base's width, which reads as the base's front edge being nearer */}
      <div className="relative mx-auto w-[88%] [container-type:inline-size]">
        <div
          style={{
            aspectRatio: "100 / 68.66",
            background: RIM,
            padding: "0.4cqw",
            borderRadius: "3.4cqw 3.4cqw 0.7cqw 0.7cqw",
          }}
        >
          {/* black glass with its bezel and chin */}
          <div
            className="h-full w-full bg-[#060607]"
            style={{ borderRadius: "3cqw 3cqw 0.4cqw 0.4cqw", padding: "1.55cqw 1.55cqw 3.9cqw" }}
          >
            <Display screens={screens} />
          </div>
        </div>
      </div>
      {/* hinge */}
      <div
        aria-hidden="true"
        className="mx-auto"
        style={{ width: "80%", height: "0.55cqw", background: HINGE }}
      />
      {/* base: front edge with the thumb scoop */}
      <div
        aria-hidden="true"
        className="relative"
        style={{
          height: "2.3cqw",
          background: BASE,
          borderRadius: "0.35cqw 0.35cqw 4cqw 4cqw / 0.35cqw 0.35cqw 2.3cqw 2.3cqw",
          boxShadow: "inset 0 0.12cqw 0 rgba(255,255,255,0.28)",
        }}
      >
        <span
          className="absolute left-1/2 top-0 -translate-x-1/2"
          style={{
            width: "14cqw",
            height: "0.95cqw",
            borderRadius: "0 0 1.4cqw 1.4cqw / 0 0 0.95cqw 0.95cqw",
            background: SCOOP,
            boxShadow: "inset 0 -0.1cqw 0 rgba(255,255,255,0.12)",
          }}
        />
      </div>
    </div>
  );
}

function Display({ screens }: { screens: LaptopScreen[] }) {
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-black [container-type:inline-size]"
      style={{ borderRadius: "0.9cqw 0.9cqw 0 0" }}
    >
      {/* menu bar (the system's, so it stays put while pages change) */}
      <div
        className="absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-[#0e0e10] text-white"
        style={{ height: pt(MENU), paddingInline: pt(20), fontSize: pt(13), fontFamily: SYS }}
      >
        <span className="flex items-center" style={{ gap: pt(19) }}>
          <b className="font-semibold">Safari</b>
          {["File", "Edit", "View", "History", "Bookmarks"].map((m) => (
            <span key={m} className="opacity-90">
              {m}
            </span>
          ))}
        </span>
        <span className="flex items-center" style={{ gap: pt(16) }}>
          <svg viewBox="0 0 24 12" style={{ width: pt(25), height: pt(12) }} aria-hidden="true">
            <rect x="0.5" y="0.5" width="20" height="11" rx="3" fill="none" stroke="currentColor" strokeOpacity="0.5" />
            <rect x="2" y="2" width="14" height="8" rx="1.6" fill="currentColor" />
            <rect x="21.6" y="4" width="1.6" height="4" rx="0.8" fill="currentColor" fillOpacity="0.5" />
          </svg>
          <svg viewBox="0 0 20 15" style={{ width: pt(17), height: pt(13) }} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M2 5.2a11 11 0 0 1 16 0M5 8.4a6.6 6.6 0 0 1 10 0" />
            <circle cx="10" cy="12" r="1.3" fill="currentColor" stroke="none" />
          </svg>
          <span className="tabular-nums">Tue 9:41</span>
        </span>
      </div>
      {/* the notch */}
      <span
        aria-hidden="true"
        className="absolute left-1/2 top-0 z-30 -translate-x-1/2 bg-[#060607]"
        style={{ width: pt(185), height: pt(MENU), borderRadius: `0 0 ${pt(9)} ${pt(9)}` }}
      />
      {/* page layers: Safari toolbar + page */}
      <div className="absolute inset-x-0 bottom-0" style={{ top: pt(MENU) }}>
        {screens.map((s, k) => (
          <SafariWindow key={s.src} s={s} first={k === 0} />
        ))}
      </div>
      {/* faint glass sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-40"
        style={{ background: SHEEN }}
      />
    </div>
  );
}

function SafariWindow({ s, first }: { s: LaptopScreen; first: boolean }) {
  const dark = s.tone === "dark";
  const ink = dark ? "#ffffff" : "#1d1d1f";
  const field: CSSProperties = dark
    ? { background: "rgba(255,255,255,0.09)" }
    : { background: "rgba(0,0,0,0.055)" };
  const icon = { stroke: "currentColor", fill: "none", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

  return (
    // opaque: until its capture loads, a layer shows the page colour, never the layer below
    <div data-laptop-screen="" className="absolute inset-0" style={{ zIndex: first ? 1 : 0, background: s.bar }}>
      {/* toolbar, tinted to the page like Safari does */}
      <div
        className="absolute inset-x-0 top-0 flex items-center"
        style={{
          height: pt(TOOLBAR),
          background: s.bar,
          color: ink,
          paddingInline: pt(20),
          boxShadow: dark ? "inset 0 -1px 0 rgba(255,255,255,0.07)" : "inset 0 -1px 0 rgba(0,0,0,0.09)",
          fontFamily: SYS,
        }}
      >
        <span className="flex shrink-0" style={{ gap: pt(8) }} aria-hidden="true">
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <span key={c} className="rounded-full" style={{ width: pt(12), height: pt(12), background: c }} />
          ))}
        </span>
        <span className="flex shrink-0 items-center opacity-75" style={{ marginLeft: pt(30), gap: pt(20) }} aria-hidden="true">
          <svg viewBox="0 0 20 16" style={{ width: pt(19), height: pt(15) }} {...icon}>
            <rect x="1" y="1" width="18" height="14" rx="3" />
            <path d="M7.5 1v14" />
          </svg>
          <svg viewBox="0 0 10 16" style={{ width: pt(9), height: pt(15) }} {...icon} strokeWidth={1.9}>
            <path d="M8 2 2.5 8 8 14" />
          </svg>
          <svg viewBox="0 0 10 16" style={{ width: pt(9), height: pt(15) }} {...icon} strokeWidth={1.9} opacity={0.4}>
            <path d="M2 2l5.5 6L2 14" />
          </svg>
        </span>
        {/* address field */}
        <span
          className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center"
          style={{ ...field, width: pt(600), height: pt(32), borderRadius: pt(10) }}
        >
          <span data-laptop-url="" className="font-medium" style={{ fontSize: pt(13.5), letterSpacing: "-0.005em" }}>
            {s.url}
          </span>
          <svg viewBox="0 0 20 20" className="absolute opacity-70" style={{ right: pt(11), width: pt(14), height: pt(14) }} {...icon} strokeWidth={1.9} aria-hidden="true">
            <path d="M16 10a6 6 0 1 1-1.8-4.3" />
            <path d="M15.8 3.2v3.4h-3.4" />
          </svg>
        </span>
        <span className="ml-auto flex shrink-0 items-center opacity-75" style={{ gap: pt(22) }} aria-hidden="true">
          <svg viewBox="0 0 16 20" style={{ width: pt(14), height: pt(18) }} {...icon}>
            <path d="M5 7H3.5A1.5 1.5 0 0 0 2 8.5v8A1.5 1.5 0 0 0 3.5 18h9a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 12.5 7H11M8 12V1.5M4.8 4.5 8 1.3l3.2 3.2" />
          </svg>
          <svg viewBox="0 0 16 16" style={{ width: pt(14), height: pt(14) }} {...icon} strokeWidth={1.8}>
            <path d="M8 1.5v13M1.5 8h13" />
          </svg>
          <svg viewBox="0 0 18 18" style={{ width: pt(16), height: pt(16) }} {...icon}>
            <rect x="1" y="4.5" width="12.5" height="12.5" rx="2.5" />
            <path d="M4.5 1h9A3.5 3.5 0 0 1 17 4.5v9" />
          </svg>
        </span>
      </div>
      {s.content ? (
        <div className="absolute inset-x-0 bottom-0 overflow-hidden [container-type:inline-size]" style={{ top: pt(TOOLBAR) }}>
          {s.content}
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={s.src}
          alt={first ? s.alt ?? "" : ""}
          loading="lazy"
          decoding="async"
          className="absolute inset-x-0 bottom-0 block w-full object-cover object-top"
          style={{ top: pt(TOOLBAR), height: `calc(100% - ${pt(TOOLBAR)})` }}
        />
      )}
    </div>
  );
}
