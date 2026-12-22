"use client";

import { useEffect, useState } from "react";
import { SignalLines } from "@/components/motion/SignalLines";

/** the signal strands take the plan colours on this page (see SignalLines) */
const PLAN_COLOURS = ["--plan-1", "--plan-2", "--plan-3"];
import { Nav, type NavLink } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { Contact } from "@/sections/Contact";
import { PlansStage } from "@/sections/plans/PlansStage";
import { Pick } from "@/sections/plans/Pick";
import { Assurance } from "@/sections/plans/Assurance";
import { Bigger } from "@/sections/plans/Bigger";
import { intro } from "@/lib/intro";
import { planMail, type Size } from "@/content/plans";
import { site } from "@/content/site";

const NAV: NavLink[] = [
  { label: "Plans", href: "#plans" },
  { label: "Find yours", href: "#pick" },
  { label: "Why it’s safe", href: "#safe" },
  { label: "Bigger builds", href: "#bigger" },
  { label: "Studio", href: "/" },
];
const FOOT: NavLink[] = [
  { label: "Studio", href: "/" },
  { label: "Work", href: "/#work" },
  { label: "Plans", href: "#plans" },
  { label: "Find yours", href: "#pick" },
];

/**
 * /plans: the three plans (website, + social, + video), no prices, told with panels of colour and
 * very few words. The visitor's size (small business or larger company) is part of the sentence in
 * Pick and goes into the emails. No preloader here: the intro is marked done on arrival, so the
 * nav and the signal line come in straight away.
 */
export function PlansPage() {
  const [size, setSize] = useState<Size>("small");
  useEffect(() => {
    intro.emit("done");
    // the nav has moved itself out of view by now (see ENTER_SCRIPT), so it can be shown to slide in
    delete document.documentElement.dataset.enterNav;
  }, []);

  return (
    <>
      <SignalLines palette={PLAN_COLOURS} />
      <Nav links={NAV} home="/" cta={{ label: "Ask about a plan", href: "#ask" }} />
      <main className="relative">
        <PlansStage size={size} />
        <Pick size={size} setSize={setSize} />
        <Assurance />
        <Bigger />
        <Contact
          id="ask"
          title="Not sure which one fits?"
          lead="Tell me what your business does. I’ll suggest one and send you a quote."
          mail={planMail(site.email, null, size)}
        />
      </main>
      <Footer links={FOOT} />
    </>
  );
}
