import { site } from "@/content/site";
import { projects } from "@/content/projects";
import { plans } from "@/content/plans";
import { LANGS } from "@/content/copy";
import { abs, page } from "@/lib/seo";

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
    ...LANGS.flatMap((lang) =>
      (["home", "plans"] as const).map((id) => {
        const p = page(id, lang);
        return `- [${p.title}](${abs(p.path)}): ${p.description}`;
      }),
    ),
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
