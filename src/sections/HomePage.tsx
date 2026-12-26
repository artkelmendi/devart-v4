import { LangProvider } from "@/components/Lang";
import { Preloader } from "@/components/motion/Preloader";
import { SignalLines } from "@/components/motion/SignalLines";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/sections/Hero";
import { About } from "@/sections/About";
import { Services } from "@/sections/Services";
import { Toolbox } from "@/sections/Toolbox";
import { Work } from "@/sections/Work";
import { PlansDoors } from "@/sections/PlansDoors";
import { Contact } from "@/sections/Contact";
import { Dive } from "@/sections/Dive";
import { HeroBackdrop } from "@/components/hero/HeroBackdrop";
import { PlansOutro } from "@/components/plans/PlansOutro";
import type { Lang } from "@/content/copy";
import { homeLd, ld } from "@/lib/seo";

/**
 * The studio page, at / in English and at /sq/ in Albanian. Sections are self-contained; reorder
 * or remove freely. Each section steers the background signal line with data-signal attributes
 * (see components/motion/SignalLines.tsx).
 */
export function HomePage({ lang }: { lang: Lang }) {
  return (
    <LangProvider lang={lang} page="home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(homeLd(lang)) }} />
      <Preloader />
      {/* before SignalLines: same z-index, so the lines draw over it */}
      <HeroBackdrop />
      <SignalLines />
      <Nav />
      <main className="relative">
        <Hero />
        <About />
        <Services />
        <Toolbox />
        <Work />
        <PlansDoors />
        <Dive />
        <Contact landing />
      </main>
      <Footer />
      <PlansOutro />
    </LangProvider>
  );
}
