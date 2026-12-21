import { Preloader } from "@/components/motion/Preloader";
import { SignalLines } from "@/components/motion/SignalLines";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/sections/Hero";
import { About } from "@/sections/About";
import { Services } from "@/sections/Services";
import { Toolbox } from "@/sections/Toolbox";
import { Work } from "@/sections/Work";
import { Builder } from "@/sections/Builder";
import { PlansIntro } from "@/sections/PlansIntro";
import { Contact } from "@/sections/Contact";
import { Dive } from "@/sections/Dive";
import { HeroBackdrop } from "@/components/hero/HeroBackdrop";
import { PlansOutro } from "@/components/plans/PlansOutro";
import { homeLd, ld } from "@/lib/seo";

/**
 * Page composition. Sections are self-contained; reorder or remove freely.
 * Each section steers the background signal line with data-signal attributes
 * (see components/motion/SignalLines.tsx).
 */
export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(homeLd) }} />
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
        <PlansIntro />
        <Builder />
        <Dive />
        <Contact landing />
      </main>
      <Footer />
      <PlansOutro />
    </>
  );
}
