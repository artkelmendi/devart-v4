import { site } from "./site";
import { services } from "./services";
import { toolGroups } from "./tools";
import { projects } from "./projects";
import { plans, heroLine, intro, sizes, assurances, bigger, example, type Plan, type Size } from "./plans";
import { ui } from "./ui";
import { sqPlans, sqProjects, sqServices, sqSite, sqTools, sqUi } from "./sq";

/**
 * Everything the site says, once per language. English is written in the content files, Albanian in
 * sq.ts; colours, links, ids and pictures are shared. Components read it with useLang() (lib/lang).
 */
export type Lang = "en" | "sq";
export const LANGS: Lang[] = ["en", "sq"];

const en = { site, services, tools: toolGroups, projects, plans: { list: plans, heroLine, intro, sizes, assurances, bigger, log: example.log }, ui };
export type Copy = typeof en;

const sq: Copy = {
  site: {
    ...site,
    description: sqSite.description,
    nav: site.nav.map((n, i) => ({ ...n, label: sqSite.nav[i] })),
    hero: {
      ...sqSite.hero,
      primary: { ...site.hero.primary, label: sqSite.hero.primary },
      secondary: { ...site.hero.secondary, label: sqSite.hero.secondary },
    },
    about: sqSite.about,
    aboutFacts: site.aboutFacts.map((f, i) => ({ ...f, ...sqSite.aboutFacts[i] })),
  },
  services: services.map((s, i) => ({ ...s, ...sqServices[i] })),
  tools: toolGroups.map((g, i) => ({ ...g, label: sqTools[i] })),
  projects: projects.map((p) => ({ ...p, ...sqProjects[p.slug] })),
  plans: {
    list: plans.map((p, i) => ({ ...p, ...sqPlans.list[i] })),
    heroLine: sqPlans.heroLine,
    intro: sqPlans.intro,
    sizes: sqPlans.sizes,
    assurances: assurances.map((a, i) => ({ ...a, ...sqPlans.assurances[i] })),
    bigger: { title: sqPlans.bigger.title, paths: bigger.paths.map((p, i) => ({ ...p, ...sqPlans.bigger.paths[i] })) },
    log: sqPlans.log,
  },
  ui: sqUi,
};

export const copy: Record<Lang, Copy> = { en, sq };

/** put values into a line: fill("Ask about {name}", { name: "Solo" }) */
export const fill = (line: string, values: Record<string, string | number>) => line.replace(/\{(\w+)\}/g, (all, k) => String(values[k] ?? all));

/** a line with the number of sites in it, as a word ({count}, or {Count} to start a sentence) */
export const withCount = (c: Copy, line: string) => {
  const count = c.ui.counts[projects.length - 8] ?? String(projects.length);
  return fill(line, { count, Count: count[0].toUpperCase() + count.slice(1) });
};

const mailto = (subject: string, lines: string[]) => `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent([...lines, ""].join("\n"))}`;

/** the email a plan button opens, in the page's language */
export function planMail(c: Copy, plan: Plan | null, size: Size) {
  const m = c.ui.plans.mail;
  const v = { name: plan?.name ?? "", what: plan?.what ?? "" };
  return mailto(plan ? fill(m.subject, v) : m.subjectAny, [m.hi, "", plan ? fill(m.about, v) : m.aboutAny, c.plans.sizes[size].we, "", m.more, ""]);
}

export function biggerMail(c: Copy, path: Copy["plans"]["bigger"]["paths"][number]) {
  return mailto(path.subject, [c.ui.plans.mail.hi, "", path.body]);
}
