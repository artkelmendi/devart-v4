/**
 * Site-wide copy and links, in English (Albanian: sq.ts). Edit here — sections read from this file.
 * TODO(Art): replace the placeholder email with your real address.
 */
export const site = {
  name: "devart.",
  email: "hello@devart.build", // placeholder until the domain is bought and has a mailbox
  // the live address, used for canonical links, social cards, the sitemap and structured data.
  // Moving to devart.build once it is bought: in .github/workflows/deploy.yml set NEXT_PUBLIC_SITE_URL to
  // https://devart.build and NEXT_PUBLIC_BASE_PATH to nothing, and add the domain in the repo's Pages settings.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://artkelmendi.github.io/devart-v4",
  description:
    "devart. is the studio of a software engineer who builds motion design, full-stack products and websites for businesses.",
  socials: [{ label: "GitHub", href: "https://github.com/artkelmendi" }],
  // "#…" scrolls this page; "/…" is another page (the base path is added where it's rendered)
  nav: [
    { label: "Services", href: "#services" },
    { label: "Toolbox", href: "#toolbox" },
    { label: "Work", href: "#work" },
    { label: "Plans", href: "/plans/", mark: true }, // with the three plan colours
    { label: "Contact", href: "#contact" },
  ] as { label: string; href: string; mark?: boolean }[],
  hero: {
    lead: "Software that moves",
    words: ["signals.", "brands.", "products.", "people."],
    intro:
      "I’m a software engineer. By day I write C and C++ for baseband and radio. By night I design motion, build full-stack products and make websites for businesses.",
    primary: { label: "Start a project", href: "#contact" },
    secondary: { label: "See the work", href: "#work" },
    status: "Taking on freelance projects",
  },
  about:
    "Radio software runs on a budget of microseconds, and nothing ships until a pipeline of tests says yes. I bring that same discipline to the web: motion with physics behind it, products built end to end, and websites that make good businesses look the part.",
  aboutFacts: [
    { k: "By day", v: "Embedded software engineer in telecom R&D. C and C++ for baseband and radio, CI/CD, test automation." },
    { k: "By night", v: "devart. — an independent studio for motion design, full-stack products and business websites." },
  ],
};
