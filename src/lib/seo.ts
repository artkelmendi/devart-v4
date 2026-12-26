import type { Metadata } from "next";
import { site } from "@/content/site";
import { copy, withCount, type Lang } from "@/content/copy";

/**
 * Search and sharing: absolute URLs, each page's metadata and its structured data (JSON-LD).
 * Everything is built from the content files, so copy changes there carry through, in both languages.
 * Social cards are real captures of the pages (public/og, 1200×630).
 */
export const SITE_URL = site.url.replace(/\/$/, "");
export const abs = (path = "/") => `${SITE_URL}${path}`;
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const STUDIO = abs("/#studio");
const PERSON = abs("/#art");
const WEBSITE = abs("/#website");

type PageId = "home" | "plans";
const PATH: Record<PageId, string> = { home: "/", plans: "/plans/" };
const LOCALE: Record<Lang, string> = { en: "en_US", sq: "sq_AL" };

/** a page in one language: its address, title, description and social card */
export function page(id: PageId, lang: Lang) {
  const { title, description, imageAlt } = copy[lang].ui.meta[id];
  return {
    path: (lang === "sq" ? "/sq" : "") + PATH[id],
    title,
    description: withCount(copy[lang], description),
    image: `/og/${id}${lang === "sq" ? "-sq" : ""}.png`,
    imageAlt,
  };
}

/** the same page's address in each language, for hreflang (and the sitemap) */
export const alternates = (id: PageId) => ({ en: abs(page(id, "en").path), sq: abs(page(id, "sq").path), "x-default": abs(page(id, "en").path) });

/** a page's full metadata: canonical, its other language, Open Graph and X/Twitter card */
export function pageMeta(id: PageId, lang: Lang): Metadata {
  const p = page(id, lang);
  const image = { url: abs(p.image), width: 1200, height: 630, alt: p.imageAlt, type: "image/png" };
  return {
    title: { absolute: p.title },
    description: p.description,
    alternates: { canonical: abs(p.path), languages: alternates(id) },
    openGraph: {
      type: "website",
      url: abs(p.path),
      siteName: "devart.",
      locale: LOCALE[lang],
      alternateLocale: LOCALE[lang === "en" ? "sq" : "en"],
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
  ...pageMeta("home", "en"),
};

/* ------------------------------ structured data ------------------------------ */

const person = (lang: Lang) => ({
  "@type": "Person",
  "@id": PERSON,
  name: site.person,
  url: abs("/"),
  jobTitle: "Software engineer",
  description: copy[lang].site.hero.intro,
  knowsAbout: ["Web design", "Web development", "Next.js", "React", "GSAP", "Motion design", "Full-stack development", "C", "C++", "Embedded software"],
  sameAs: site.socials.map((s) => s.href),
});

const studio = (lang: Lang) => ({
  "@type": "Organization",
  "@id": STUDIO,
  name: "devart.",
  url: abs("/"),
  logo: abs("/icon-512.png"),
  image: abs(page("home", lang).image),
  description: copy[lang].site.description,
  founder: { "@id": PERSON },
  sameAs: site.socials.map((s) => s.href),
  knowsAbout: ["Business websites", "Full-stack products", "Motion design", "Instagram design", "Short video editing"],
});

const website = (lang: Lang) => ({
  "@type": "WebSite",
  "@id": WEBSITE,
  url: abs("/"),
  name: "devart.",
  description: copy[lang].site.description,
  inLanguage: ["en", "sq"],
  publisher: { "@id": STUDIO },
});

const webPage = (p: ReturnType<typeof page>, lang: Lang, extra: Record<string, unknown> = {}) => ({
  "@type": "WebPage",
  "@id": `${abs(p.path)}#webpage`,
  url: abs(p.path),
  name: p.title,
  description: p.description,
  inLanguage: lang,
  isPartOf: { "@id": WEBSITE },
  about: { "@id": STUDIO },
  primaryImageOfPage: { "@type": "ImageObject", url: abs(p.image), width: 1200, height: 630 },
  ...extra,
});

export const homeLd = (lang: Lang) => ({
  "@context": "https://schema.org",
  "@graph": [
    website(lang),
    studio(lang),
    person(lang),
    webPage(page("home", lang), lang, { mainEntity: { "@id": `${abs("/")}#work` } }),
    {
      "@type": "ItemList",
      "@id": `${abs("/")}#work`,
      name: copy[lang].ui.work.title,
      numberOfItems: copy[lang].projects.length,
      itemListElement: copy[lang].projects.map((p, i) => ({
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
});

export const plansLd = (lang: Lang) => ({
  "@context": "https://schema.org",
  "@graph": [
    website(lang),
    studio(lang),
    webPage(page("plans", lang), lang, {
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "devart.", item: abs(page("home", lang).path) },
          { "@type": "ListItem", position: 2, name: copy[lang].ui.plans.label, item: abs(page("plans", lang).path) },
        ],
      },
      mainEntity: { "@id": `${abs(page("plans", lang).path)}#plans` },
    }),
    {
      "@type": "OfferCatalog",
      "@id": `${abs(page("plans", lang).path)}#plans`,
      name: copy[lang].ui.meta.plans.title,
      itemListElement: copy[lang].plans.list.map((p) => ({
        "@type": "Service",
        name: `${p.name}: ${p.what}`,
        serviceType: p.what,
        description: `${p.title} ${p.gets.join(", ")}.`,
        provider: { "@id": STUDIO },
        url: abs(page("plans", lang).path),
      })),
    },
  ],
});

/** <script type="application/ld+json"> contents, safe to inline */
export const ld = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
