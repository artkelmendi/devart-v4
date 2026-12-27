import type { MetadataRoute } from "next";
import { LANGS } from "@/content/copy";
import { abs, alternates, page } from "@/lib/seo";

export const dynamic = "force-static";

/** when the pages' content last really changed; search engines stop trusting a date that moves with every build */
const UPDATED = "2026-12-27";

/** each page once per language, each pointing at the other */
export default function sitemap(): MetadataRoute.Sitemap {
  return (["home", "plans"] as const).flatMap((id) =>
    LANGS.map((lang) => ({
      url: abs(page(id, lang).path),
      lastModified: UPDATED,
      changeFrequency: "monthly" as const,
      priority: id === "home" ? 1 : 0.8,
      images: [abs(page(id, lang).image)],
      alternates: { languages: alternates(id) },
    })),
  );
}
