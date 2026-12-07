import { asset } from "@/lib/asset";
import type { PhoneScreen } from "@/components/ui/PhoneMock";

/**
 * Selected work. Screenshots live in /public/work (captured from the live sites on 2026-12-06).
 * Add a project: drop the masters `<slug>.jpg` (1440×900 @1.5x) and `<slug>-m.jpg` in /public/work, then
 * the copies the page actually loads, each sized to what it is shown at: /public/work/thumb (960 and
 * 360 wide, hero wall), /public/work/laptop/<slug>.webp (1200 wide) and /public/work/phone/<slug>.webp
 * (400 wide) for the Websites card's devices, a four-screen scroll capture in /public/work/scroll
 * (800×2000) and a four-screen phone capture in /public/work/mstrip (600×4895: 440×897 pt Safari
 * screens, iPhone user agent); then add an entry. The masters themselves are never loaded.
 * `<slug>-m.jpg` is the Safari web area of an iPhone Pro Max: 440×897 pt @2x (the 59 pt status bar
 * is drawn by <PhoneMock/>), captured with an iPhone Safari user agent.
 */
export type Project = {
  slug: string;
  name: string;
  client: string;
  summary: string;
  tags: string[];
  url: string;
  domain: string;
  /** phone mock chrome: status-bar colour (the page's top colour) and whether the page is light or dark */
  phone: { bar: string; tone: "light" | "dark" };
};

export const projects: Project[] = [
  {
    slug: "ecoclean",
    name: "Eco Clean",
    client: "Industrial laundry, Kosovo",
    summary: "A cinematic site for a textile-care company: drum-video hero, sticky service stories and a wipe-to-clean canvas.",
    tags: ["Next.js", "GSAP", "Video"],
    url: "https://ecc-ks.com/",
    domain: "ecc-ks.com",
    phone: { bar: "#2c3544", tone: "dark" },
  },
  {
    slug: "baulipa",
    name: "Baulipa",
    client: "Pool builder & pool shop",
    summary: "Pool construction and a pool shop on one site: six pool styles, a four-step approach, a shop with a bag and a light/dark switch.",
    tags: ["Brand site", "Shop", "Light/dark"],
    url: "https://artkelmendi.github.io/baulipa/",
    domain: "baulipa",
    phone: { bar: "#e3f2ef", tone: "light" },
  },
  {
    slug: "curri",
    name: "Curri Architects",
    client: "Architecture practice, Peja",
    summary: "Portfolio for an independent architect, bilingual SQ/EN with a light/dark switch and a project archive.",
    tags: ["Next.js", "Bilingual", "Theming"],
    url: "https://curriarch.com/",
    domain: "curriarch.com",
    phone: { bar: "#0b0b0b", tone: "dark" },
  },
  {
    slug: "aureberries",
    name: "Aure Berries",
    client: "Blueberry farm, Pejë",
    summary: "Export-focused one-pager for a blueberry farm, with a custom wordmark and berries you can drop anywhere on the page.",
    tags: ["HTML", "GSAP", "Physics"],
    url: "https://artkelmendi.github.io/blueberries/", // TODO: switch back to http://aureberries.com/ once its DNS stops serving a GitHub Pages 404
    domain: "aureberries.com",
    phone: { bar: "#13111f", tone: "dark" },
  },
  {
    slug: "gphotel",
    name: "Great Prosperity",
    client: "Hotel supplies",
    summary: "An editorial catalogue for hotel furniture, lighting and essentials, built around room-by-room collections.",
    tags: ["Catalogue", "Editorial", "Responsive"],
    url: "https://gphotelsupplies.com/",
    domain: "gphotelsupplies.com",
    phone: { bar: "#eef3f7", tone: "light" },
  },
  {
    slug: "ziposhop",
    name: "ZIPO Mobil Shop",
    client: "Phones & e-mobility, Pejë",
    summary: "Albanian-first storefront for phones, e-scooters and electric bikes, with category browsing and search.",
    tags: ["E-commerce", "Albanian", "Search"],
    url: "https://artkelmendi.github.io/ziposhop/",
    domain: "ziposhop",
    phone: { bar: "#ffffff", tone: "light" },
  },
  {
    slug: "wolfshop",
    name: "Wolf Shop",
    client: "Menswear store",
    summary: "A storefront with bag, wishlist and dark mode, where orders are confirmed over Instagram.",
    tags: ["Storefront", "Dark mode", "Wishlist"],
    url: "https://wolfshop.style/",
    domain: "wolfshop.style",
    phone: { bar: "#fafbf9", tone: "light" },
  },
  {
    slug: "miliexpress",
    name: "MILIEXPRESS",
    client: "Independent news gazette",
    summary: "An Albanian news site set like a broadsheet: a front page of top stories, sections from politics to culture, and room for ads built in.",
    tags: ["News", "Albanian", "Editorial"],
    url: "https://artkelmendi.github.io/miliexpress/",
    domain: "miliexpress",
    phone: { bar: "#faf9f4", tone: "light" },
  },
];

/**
 * The phone-mock screen for a project: its Safari capture, host and status-bar tint. The phone is
 * at most ~130 px wide, so a 400 px copy is sharp even at 3x; the 880 px master cost the GPU
 * seven times the pixels for nothing.
 */
export function phoneScreen(p: Project): PhoneScreen {
  return {
    src: asset(`/work/phone/${p.slug}.webp`),
    url: new URL(p.url).hostname.replace(/^www\./, ""),
    bar: p.phone.bar,
    tone: p.phone.tone,
    alt: `${p.name} website on a phone`,
  };
}

/**
 * The project's desktop capture as a laptop screen (Safari toolbar tinted like the phone's status
 * bar). The laptop is at most ~530 px wide, so the 1200 px copy covers 2x screens.
 */
export function laptopScreen(p: Project): PhoneScreen {
  return { ...phoneScreen(p), src: asset(`/work/laptop/${p.slug}.webp`), alt: `${p.name} website on a laptop` };
}

/**
 * The project's phone scroll capture: four iPhone Safari screens (600×4895) for the work index's
 * phones, which scroll it by moving [data-phone-strip].
 */
export function phoneStrip(p: Project): PhoneScreen {
  return { ...phoneScreen(p), src: asset(`/work/mstrip/${p.slug}.webp`), strip: true };
}
