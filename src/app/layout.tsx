import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Cursor } from "@/components/motion/Cursor";
import { site } from "@/content/site";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  display: "swap",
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
    <html lang="en" className={`${archivo.variable} ${jetbrains.variable}`}>
      <body>
        <SmoothScroll />
        {/* on phones this box is what scrolls, not the page, so the browser's toolbar never
            slides in and out (see "Phones" in globals.css and lib/scroll.ts) */}
        <div id="scroller">{children}</div>
        <Cursor />
      </body>
    </html>
  );
}
