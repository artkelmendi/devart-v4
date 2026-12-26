import type { Metadata, Viewport } from "next";
import { Archivo, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Cursor } from "@/components/motion/Cursor";
import { LoadAhead } from "@/components/motion/LoadAhead";
import { rootMeta } from "@/lib/seo";
import { THEME_SCRIPT } from "@/lib/theme";
import { BRAVE_SCRIPT } from "@/lib/brave";
import { LANG_SCRIPT } from "@/lib/lang";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  // only what the pages are written in is loaded ahead; other letters still come when they're used
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

// only the example shop on /plans/ sets type in it, so it isn't loaded ahead
const serif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

// search and sharing: see lib/seo.ts (each page sets its own title, canonical and card)
export const metadata: Metadata = rootMeta;

export const viewport: Viewport = {
  themeColor: "#0d0c0a",
  // the keyboard slides over the page instead of resizing it, so typing a name never makes it jump
  interactiveWidget: "resizes-visual",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-theme, data-brave and the Albanian pages' lang are set by the scripts below before React
    // hydrates, hence suppressHydrationWarning (tools/lang.mjs writes the lang into the built files too)
    <html lang="en" className={`${archivo.variable} ${jetbrains.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LANG_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: BRAVE_SCRIPT }} />
      </head>
      <body>
        <SmoothScroll />
        <LoadAhead />
        {/* on phones this box is what scrolls, not the page, so the browser's toolbar never
            slides in and out (see "Phones" in globals.css and lib/scroll.ts) */}
        <div id="scroller">{children}</div>
        <Cursor />
      </body>
    </html>
  );
}
