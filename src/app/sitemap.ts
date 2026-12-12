import type { MetadataRoute } from "next";
import { abs, PAGES } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: abs(PAGES.home.path), lastModified: now, changeFrequency: "monthly", priority: 1, images: [abs(PAGES.home.image)] },
    { url: abs(PAGES.plans.path), lastModified: now, changeFrequency: "monthly", priority: 0.8, images: [abs(PAGES.plans.image)] },
  ];
}
