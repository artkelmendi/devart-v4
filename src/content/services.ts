/**
 * Stacking service cards. `demo` picks the live visual rendered on the card
 * (see src/components/demos). `theme` picks the brand-colour field.
 */
export type ServiceTheme = "accent" | "deep" | "ivory" | "ink";
export type ServiceDemo = "kinetic" | "roundtrip" | "browser" | "carrier";

export type Service = {
  id: string;
  title: string;
  line: string;
  body: string;
  points: string[];
  theme: ServiceTheme;
  demo: ServiceDemo;
  note?: string;
};

export const services: Service[] = [
  {
    id: "motion",
    title: "Motion design",
    line: "Interfaces that move with intent.",
    body: "Scroll-driven stories, logo and type animation, and shader effects, timed to the frame. Motion that explains the product instead of decorating it.",
    points: ["Scroll storytelling", "Logo & type animation", "WebGL & shaders", "Micro-interactions"],
    theme: "accent",
    demo: "kinetic",
  },
  {
    id: "fullstack",
    title: "Full-stack products",
    line: "From the schema to the last pixel.",
    body: "Web apps with real back ends: accounts, payments, dashboards and APIs, shipped through pipelines that test every push before it reaches a user.",
    points: ["Next.js & React", "Node APIs", "PostgreSQL", "CI/CD deploys"],
    theme: "deep",
    demo: "roundtrip",
  },
  {
    id: "websites",
    title: "Websites for business",
    line: "Sites that earn their keep.",
    body: "Fast, search-ready websites for local businesses, in Albanian, English or both, from the first sketch to hosting and handover.",
    points: ["Structure & copy", "Albanian / English", "SEO & performance", "Hosting & handover"],
    theme: "ivory",
    demo: "browser",
  },
  {
    id: "embedded",
    title: "Embedded systems",
    line: "Where the rigor comes from.",
    body: "My full-time work: C and C++ for baseband and radio, where timing is measured in microseconds and every change goes through automated tests before it ships.",
    points: ["C / C++", "Real-time software", "Test automation", "CI/CD pipelines"],
    theme: "ink",
    demo: "carrier",
    note: "Day job · telecom R&D",
  },
];
