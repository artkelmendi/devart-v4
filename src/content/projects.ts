import { asset } from "@/lib/asset";
import type { PhoneScreen } from "@/components/ui/PhoneMock";

/**
 * Selected work. Screenshots live in /public/work, captured from the live sites.
 * Add a project (or take its pictures again when the site changes):
 *   node tools/capture.mjs <dir> <slug>=<url>   then   python tools/pictures.py <dir> <slug>
 * makes the masters `<slug>.jpg` (1440×900 @1.5x) and `<slug>-m.jpg` in /public/work, and the copies
 * the page actually loads, each sized to what it is shown at: /public/work/thumb (960 and 360 wide,
 * hero wall), /public/work/laptop/<slug>.webp (1200 wide) and /public/work/phone/<slug>.webp (400 wide)
 * for the Websites card's devices, a scroll capture of up to four screens in /public/work/scroll
 * (800×2000) and one for phones in /public/work/mstrip (600×4895: 440×897 pt Safari screens, iPhone
 * user agent); then add an entry. A page shorter than four screens gives a shorter capture; the
 * screens stop where it ends. The masters themselves are never loaded.
 * Logos: /public/logos/<slug>.png, a white-on-transparent mask 128 px tall captured from the live
 * site's header (the clients agreed to their logos being shown); `logo` is its width ÷ height.
 * `<slug>-m.jpg` is the Safari web area of an iPhone Pro Max: 440×897 pt @2x (the 59 pt status bar
 * is drawn by <PhoneMock/>), captured with an iPhone Safari user agent.
 */
export type Project = {
  slug: string;
  name: string;
  client: string;
  summary: string;
  tags: string[];
  domain: string;
  /** phone mock chrome: status-bar colour (the page's top colour) and whether the page is light or dark */
  phone: { bar: string; tone: "light" | "dark" };
  /** width ÷ height of the client's logo, /public/logos/<slug>.png (see <ClientLogo/>) */
  logo: number;
  /** the captures' height in screens, [desktop, phone], when the page ends before the fourth */
  tall?: [number, number];
};

export const projects: Project[] = [
  {
    slug: "tuningshop",
    name: "Tuning Shop",
    client: "Car tuning parts, Kosovo",
    summary: "A phone-first catalogue of tuning parts sorted by make and model, with an order list sent over Viber and its own admin for adding new products.",
    tags: ["Next.js", "Supabase", "GSAP"],
    domain: "tuningshop-ks.com",
    phone: { bar: "#000000", tone: "dark" },
    logo: 10.305,
  },
  {
    slug: "fatuning",
    name: "FA Tuning",
    client: "Car tuning parts, North Macedonia",
    summary: "A parts shop that starts with your car: pick the make, see what fits and send the order over WhatsApp, in Albanian, English or Macedonian.",
    tags: ["Next.js", "Supabase", "Three languages"],
    domain: "fatuning-mk.com",
    phone: { bar: "#143c54", tone: "dark" },
    logo: 5.633,
    tall: [3.806, 3.639],
  },
  {
    slug: "nando",
    name: "Nando Perfumes",
    client: "Online perfume shop",
    summary: "A bright perfume shop built around its own bottle logo: perfumes on blue plinths, a page that changes colour with the scent you pick, and filters by brand, scent and who it is for.",
    tags: ["Next.js", "GSAP", "E-commerce"],
    domain: "nandoperfumes",
    phone: { bar: "#ffffff", tone: "light" },
    logo: 5.906,
  },
  {
    slug: "ecoclean",
    name: "Eco Clean",
    client: "Industrial laundry, Kosovo",
    summary: "A cinematic site for a textile-care company: drum-video hero, sticky service stories and a wipe-to-clean canvas.",
    tags: ["Next.js", "GSAP", "Video"],
    domain: "ecc-ks.com",
    phone: { bar: "#2c3544", tone: "dark" },
    logo: 3.93,
  },
  {
    slug: "baulipa",
    name: "Baulipa",
    client: "Pool builder & pool shop",
    summary: "Pool construction and a pool shop on one site: six pool styles, a four-step approach, a shop with a bag and a light/dark switch.",
    tags: ["Brand site", "Shop", "Light/dark"],
    domain: "baulipa",
    phone: { bar: "#e3f2ef", tone: "light" },
    logo: 3.359,
  },
  {
    slug: "curri",
    name: "Curri Architects",
    client: "Architecture practice, Peja",
    summary: "Portfolio for an independent architect, bilingual SQ/EN with a light/dark switch and a project archive.",
    tags: ["Next.js", "Bilingual", "Theming"],
    domain: "curriarch.com",
    phone: { bar: "#0b0b0b", tone: "dark" },
    logo: 5.422,
  },
  {
    slug: "aureberries",
    name: "Aure Berries",
    client: "Blueberry farm, Pejë",
    summary: "Export-focused one-pager for a blueberry farm, with a custom wordmark and berries you can drop anywhere on the page.",
    tags: ["HTML", "GSAP", "Physics"],
    domain: "aureberries.com",
    phone: { bar: "#13111f", tone: "dark" },
    logo: 3.164,
  },
  {
    slug: "autodekorgafuri",
    name: "Auto Dekor Gafuri",
    client: "Car body parts, Pejë",
    summary: "A dark, quiet shop for a workshop that has been at it since 1991: pick your car by its badge, find the part, and see what the workshop has rebuilt.",
    tags: ["Next.js", "E-commerce", "Car finder"],
    domain: "autodekorgafuri",
    phone: { bar: "#060709", tone: "dark" },
    logo: 9.133,
  },
  {
    slug: "autodekorgold",
    name: "Auto Dekor Gold",
    client: "Body kits and car styling, Pejë",
    summary: "A full online shop for body kits, lights and wraps: search, a bag and checkout, and an admin where the owner sets the prices and gets the orders.",
    tags: ["Next.js", "Cloudflare", "E-commerce"],
    domain: "autodekorgold",
    phone: { bar: "#12110e", tone: "dark" },
    logo: 10.727,
    tall: [3.472, 3.567],
  },
  {
    slug: "gphotel",
    name: "Great Prosperity",
    client: "Hotel supplies",
    summary: "An editorial catalogue for hotel furniture, lighting and essentials, built around room-by-room collections.",
    tags: ["Catalogue", "Editorial", "Responsive"],
    domain: "gphotelsupplies.com",
    phone: { bar: "#eef3f7", tone: "light" },
    logo: 5.758,
  },
  {
    slug: "ziposhop",
    name: "ZIPO Mobil Shop",
    client: "Phones & e-mobility, Pejë",
    summary: "Albanian-first storefront for phones, e-scooters and electric bikes, with category browsing and search.",
    tags: ["E-commerce", "Albanian", "Search"],
    domain: "ziposhop",
    phone: { bar: "#ffffff", tone: "light" },
    logo: 4.953,
  },
  {
    slug: "wolfshop",
    name: "Wolf Shop",
    client: "Menswear store",
    summary: "A storefront with bag, wishlist and dark mode, where orders are confirmed over Instagram.",
    tags: ["Storefront", "Dark mode", "Wishlist"],
    domain: "wolfshop.style",
    phone: { bar: "#fafbf9", tone: "light" },
    logo: 1.219,
  },
  {
    slug: "eurodent",
    name: "EuroDent",
    client: "Dental clinic, Pejë",
    summary: "A bright, bilingual site for a dental clinic: a lit operating-lamp hero, six treatments to scroll through and real before-and-after smiles.",
    tags: ["Next.js", "GSAP", "Bilingual"],
    domain: "eurodent",
    phone: { bar: "#eff3f6", tone: "light" },
    logo: 4.805,
  },
];

/** what the address bar says: the site's own domain, or its name while it has none. The sites are shown, never linked */
const address = (p: Project) => (p.domain.includes(".") ? p.domain : p.name);

/**
 * The phone-mock screen for a project: its Safari capture, host and status-bar tint. The phone is
 * at most ~130 px wide, so a 400 px copy is sharp even at 3x; the 880 px master cost the GPU
 * seven times the pixels for nothing.
 */
export function phoneScreen(p: Project, alt = ""): PhoneScreen {
  return {
    src: asset(`/work/phone/${p.slug}.webp`),
    url: address(p),
    bar: p.phone.bar,
    tone: p.phone.tone,
    alt,
  };
}

/**
 * The project's desktop capture as a laptop screen (Safari toolbar tinted like the phone's status
 * bar). The laptop is at most ~530 px wide, so the 1200 px copy covers 2x screens.
 */
export function laptopScreen(p: Project, alt = ""): PhoneScreen {
  return { ...phoneScreen(p, alt), src: asset(`/work/laptop/${p.slug}.webp`) };
}

/**
 * The project's phone scroll capture: up to four iPhone Safari screens (600×4895) for the work
 * index's phones, which scroll it by moving [data-phone-strip].
 */
export function phoneStrip(p: Project): PhoneScreen {
  return { ...phoneScreen(p), src: asset(`/work/mstrip/${p.slug}.webp`), strip: p.tall?.[1] ?? 4 };
}
