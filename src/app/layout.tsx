import type { Metadata, Viewport } from "next";
import { Archivo, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Cursor } from "@/components/motion/Cursor";
import { LoadAhead } from "@/components/motion/LoadAhead";
import { site } from "@/content/site";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  display: "swap",
});

// only the site builder's "Warm" sketch sets type in it; not preloaded, so it costs nothing until then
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

export const metadata: Metadata = {
  title: "devart. — Art Kelmendi · Motion, products & websites",
  description: site.description,
  icons: { icon: [{ url: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icon.svg`, type: "image/svg+xml" }] },
  openGraph: {
    title: "devart. — Software that moves",
    description: site.description,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0d0c0c",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-theme is set by THEME_SCRIPT before React hydrates, hence suppressHydrationWarning
    <html lang="en" className={`${archivo.variable} ${jetbrains.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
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
