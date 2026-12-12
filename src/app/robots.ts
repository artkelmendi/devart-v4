import type { MetadataRoute } from "next";
import { abs } from "@/lib/seo";

export const dynamic = "force-static";

// note: crawlers only read robots.txt at a domain's root; under a GitHub Pages sub-path this file
// is informational, and the sitemap is submitted in Search Console instead. On your own domain it
// is the real one.
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/" }], sitemap: abs("/sitemap.xml") };
}
