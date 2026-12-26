import type { Metadata } from "next";
import { site } from "@/content/site";
import { projects, siteCount } from "@/content/projects";
import { plans } from "@/content/plans";

/**
 * Search and sharing: absolute URLs, each page's metadata and its structured data (JSON-LD).
 * Everything is built from the content files, so copy changes there carry through.
 * Social cards are real captures of the two pages (public/og, 1200×630).
 */
export const SITE_URL = site.url.replace(/\/$/, "");
export const abs = (path = "/") => `${SITE_URL}${path}`;
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const STUDIO = abs("/#studio");
const PERSON = abs("/#art");
const WEBSITE = abs("/#website");

type Page = { path: string; title: string; description: string; image: string; imageAlt: string };

export const PAGES = {
  home: {
    path: "/",
    title: "devart. — Websites, products & motion by Art Kelmendi",
    description: `Art Kelmendi’s studio for business websites, full-stack products and motion design. See ${siteCount()} sites built for businesses, and the monthly plans.`,
    image: "/og/home.png",
    imageAlt: "devart.: “Software that moves brands.” over a wall of client websites",
  },
  plans: {
    path: "/plans/",
    title: "Plans for your website, Instagram & video — devart.",
    description:
      "Solo, Duo and Trio: a website kept running all year, Instagram posts designed every month and short videos edited. No price list, just a clear quote for your business.",
    image: "/og/plans.png",
    imageAlt: "devart. plans: Website + Social + Video, over three panels of colour: Solo, Duo and Trio",
  },
} satisfies Record<string, Page>;

/** a page's full metadata: canonical, Open Graph and X/Twitter card */
export function pageMeta(p: Page): Metadata {
  const image = { url: abs(p.image), width: 1200, height: 630, alt: p.imageAlt, type: "image/png" };
  return {
    title: { absolute: p.title },
    description: p.description,
    alternates: { canonical: abs(p.path) },
    openGraph: {
      type: "website",
      url: abs(p.path),
      siteName: "devart.",
      locale: "en_US",
      title: p.title,
      description: p.description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: p.title, description: p.description, images: [image] },
  };
}

/** site-wide metadata, set in the root layout */
export const rootMeta: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  applicationName: "devart.",
  authors: [{ name: site.person, url: abs("/") }],
  creator: site.person,
  publisher: "devart.",
  category: "technology",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  formatDetection: { telephone: false, email: false, address: false },
  icons: {
    icon: [
      { url: `${BASE}/icon.svg`, type: "image/svg+xml" },
      { url: `${BASE}/icon-192.png`, type: "image/png", sizes: "192x192" },
    ],
    apple: [{ url: `${BASE}/apple-touch-icon.png`, sizes: "180x180" }],
  },
  manifest: `${BASE}/manifest.webmanifest`,
  // Google Search Console: set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION in the deploy to the code it gives you
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
  ...pageMeta(PAGES.home),
};

/* ------------------------------ structured data ------------------------------ */

const person = {
  "@type": "Person",
  "@id": PERSON,
  name: site.person,
  url: abs("/"),
  jobTitle: "Software engineer",
  description: site.hero.intro,
  knowsAbout: ["Web design", "Web development", "Next.js", "React", "GSAP", "Motion design", "Full-stack development", "C", "C++", "Embedded software"],
  sameAs: site.socials.map((s) => s.href),
};

const studio = {
  "@type": "Organization",
  "@id": STUDIO,
  name: "devart.",
  url: abs("/"),
  logo: abs("/icon-512.png"),
  image: abs(PAGES.home.image),
  description: site.description,
  founder: { "@id": PERSON },
  sameAs: site.socials.map((s) => s.href),
  knowsAbout: ["Business websites", "Full-stack products", "Motion design", "Instagram design", "Short video editing"],
};

const website = {
  "@type": "WebSite",
  "@id": WEBSITE,
  url: abs("/"),
  name: "devart.",
  description: site.description,
  inLanguage: "en",
  publisher: { "@id": STUDIO },
};

const webPage = (p: Page, extra: Record<string, unknown> = {}) => ({
  "@type": "WebPage",
  "@id": `${abs(p.path)}#webpage`,
  url: abs(p.path),
  name: p.title,
  description: p.description,
  inLanguage: "en",
  isPartOf: { "@id": WEBSITE },
  about: { "@id": STUDIO },
  primaryImageOfPage: { "@type": "ImageObject", url: abs(p.image), width: 1200, height: 630 },
  ...extra,
});

export const homeLd = {
  "@context": "https://schema.org",
  "@graph": [
    website,
    studio,
    person,
    webPage(PAGES.home, { mainEntity: { "@id": `${abs("/")}#work` } }),
    {
      "@type": "ItemList",
      "@id": `${abs("/")}#work`,
      name: "Selected work",
      numberOfItems: projects.length,
      itemListElement: projects.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "WebSite",
          name: p.name,
          url: p.url,
          description: `${p.client}. ${p.summary}`,
          image: abs(`/work/thumb/${p.slug}.jpg`),
          creator: { "@id": PERSON },
          keywords: p.tags.join(", "),
        },
      })),
    },
  ],
};

export const plansLd = {
  "@context": "https://schema.org",
  "@graph": [
    website,
    studio,
    webPage(PAGES.plans, {
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "devart.", item: abs("/") },
          { "@type": "ListItem", position: 2, name: "Plans", item: abs(PAGES.plans.path) },
        ],
      },
      mainEntity: { "@id": `${abs(PAGES.plans.path)}#plans` },
    }),
    {
      "@type": "OfferCatalog",
      "@id": `${abs(PAGES.plans.path)}#plans`,
      name: "Website, Instagram and video plans",
      itemListElement: plans.map((p) => ({
        "@type": "Service",
        name: `${p.name}: ${p.what}`,
        serviceType: p.what,
        description: `${p.title} ${p.gets.join(", ")}.`,
        provider: { "@id": STUDIO },
        url: abs(PAGES.plans.path),
      })),
    },
  ],
};

/** <script type="application/ld+json"> contents, safe to inline */
export const ld = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
