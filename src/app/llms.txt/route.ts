import { site } from "@/content/site";
import { projects } from "@/content/projects";
import { plans } from "@/content/plans";
import { abs, PAGES } from "@/lib/seo";

export const dynamic = "force-static";

/** a plain-text summary of the site for AI search and assistants (llmstxt.org), built from the content files */
export function GET() {
  const body = [
    `# devart.`,
    ``,
    `> ${site.description}`,
    ``,
    site.hero.intro,
    ``,
    `## Pages`,
    ``,
    `- [Studio](${abs(PAGES.home.path)}): ${PAGES.home.description}`,
    `- [Plans](${abs(PAGES.plans.path)}): ${PAGES.plans.description}`,
    ``,
    `## Plans`,
    ``,
    ...plans.map((p) => `- ${p.name} (${p.what}): ${p.title} ${p.gets.join(", ")}.`),
    ``,
    `## Selected work`,
    ``,
    ...projects.map((p) => `- [${p.name}](${p.url}): ${p.client}. ${p.summary}`),
    ``,
    `## Contact`,
    ``,
    `- Email: ${site.email}`,
    ...site.socials.map((s) => `- ${s.label}: ${s.href}`),
    ``,
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
