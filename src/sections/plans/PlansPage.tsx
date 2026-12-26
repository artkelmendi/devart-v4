"use client";

import { useEffect, useMemo, useState } from "react";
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
import type { Size } from "@/content/plans";
import { planMail } from "@/content/copy";
import { useLang } from "@/components/Lang";

type Key = "plans" | "pick" | "safe" | "bigger" | "studio" | "work";
const NAV: [Key, string][] = [["plans", "#plans"], ["pick", "#pick"], ["safe", "#safe"], ["bigger", "#bigger"], ["studio", "/"]];
const FOOT: [Key, string][] = [["studio", "/"], ["work", "/#work"], ["plans", "#plans"], ["pick", "#pick"]];

/**
 * /plans: the three plans (website, + social, + video), no prices, told with panels of colour and
 * very few words. The visitor's size (small business or larger company) is part of the sentence in
 * Pick and goes into the emails. No preloader here: the intro is marked done on arrival, so the
 * nav and the signal line come in straight away.
 */
export function PlansPage() {
  const [size, setSize] = useState<Size>("small");
  const { c } = useLang();
  const words = c.ui.plans;
  const nav = useMemo<NavLink[]>(() => NAV.map(([k, href]) => ({ label: words.nav[k], href })), [words]);
  useEffect(() => {
    intro.emit("done");
    // the nav has moved itself out of view by now (see ENTER_SCRIPT), so it can be shown to slide in
    delete document.documentElement.dataset.enterNav;
  }, []);

  return (
    <>
      <SignalLines palette={PLAN_COLOURS} />
      <Nav links={nav} home="/" cta={{ label: words.ask, href: "#ask" }} />
      <main className="relative">
        <PlansStage size={size} />
        <Pick size={size} setSize={setSize} />
        <Assurance />
        <Bigger />
        <Contact
          id="ask"
          title={words.contact.title}
          lead={words.contact.lead}
          mail={planMail(c, null, size)}
        />
      </main>
      <Footer links={FOOT.map(([k, href]) => ({ label: words.nav[k], href }))} />
    </>
  );
}
