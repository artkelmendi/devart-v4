import type { MetadataRoute } from "next";
import { LANGS } from "@/content/copy";
import { abs, alternates, page } from "@/lib/seo";

export const dynamic = "force-static";

/** each page once per language, each pointing at the other */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return (["home", "plans"] as const).flatMap((id) =>
    LANGS.map((lang) => ({
      url: abs(page(id, lang).path),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: id === "home" ? 1 : 0.8,
      images: [abs(page(id, lang).image)],
      alternates: { languages: alternates(id) },
    })),
  );
}
