/**
 * The plans page (/plans). Three plans, Solo, Duo and Trio, each the one before it plus one more
 * thing (the name says how many things it looks after). No prices: every business gets its own
 * quote. The page explains itself with panels, one per thing, so the copy here stays short: names,
 * three things you get, one line. Edit it here; the page reads everything from this file.
 */
export type PlanId = "site" | "social" | "video";
export type Size = "small" | "large";

export type Plan = {
  id: PlanId;
  /** its word in the "Website + Social + Video" line, and on its panel */
  word: string;
  /** the plan's name: Solo, Duo, Trio (one, two or three things looked after) */
  name: string;
  /** what it covers, written out */
  what: string;
  /** its colour as type and ticks on the page's ground (darker in daylight) */
  color: string;
  /** its colour as a whole panel with ink type on it (the same in both themes) */
  fill: string;
  title: string;
  billing: string;
  /** what its panel brings, three at most, a few words each */
  gets: string[];
  /** its word in the "I need…" sentence */
  need: string;
};

export const plans: Plan[] = [
  {
    id: "site",
    word: "Website",
    name: "Solo",
    what: "Website",
    color: "var(--plan-1)",
    fill: "var(--solo)",
    title: "A website that’s looked after all year.",
    billing: "Built once, then a yearly fee",
    gets: ["Designed and built", "Domain and hosting", "Updates all year"],
    need: "a website",
  },
  {
    id: "social",
    word: "Social",
    name: "Duo",
    what: "Website + Social",
    color: "var(--plan-2)",
    fill: "var(--duo)",
    title: "Your Instagram, designed every month.",
    billing: "One monthly payment",
    gets: ["Posts and stories", "New every month", "One look throughout"],
    need: "Instagram",
  },
  {
    id: "video",
    word: "Video",
    name: "Trio",
    what: "Website + Social + Video",
    color: "var(--plan-3)",
    fill: "var(--trio)",
    title: "And short videos that stop the scroll.",
    billing: "One monthly payment",
    gets: ["Cut from your clips", "Titles and music", "For Reels and TikTok"],
    need: "videos",
  },
];

/** the hero's one line, under "Website + Social + Video." */
export const heroLine = "Three plans that look after your business online. Each one adds a part.";

/** how a plan is called in an address: /plans/#duo */
export const slug = (p: Plan) => p.name.toLowerCase();

/** the way into the plans on the studio page (sections/PlansDoors) */
export const intro = {
  title: "Pick a door.",
  body: "Three plans that look after your business online.",
  cta: "See the plans",
};

export const sizes: Record<Size, { who: string; line: string }> = {
  small: { who: "a small business", line: "No marketing team needed." },
  large: { who: "a larger company", line: "One look across everything." },
};

/**
 * The example the devices show: one made-up online perfume shop, done the way a real client would
 * get it (its shop, its Instagram and a reel). The bottles are 3D renders made for this page
 * (public/plans/esenca); every brand and product name is invented.
 */
export type Product = {
  id: "ambre" | "fleur" | "vetiver" | "neroli" | "oud" | "iris";
  brand: string;
  name: string;
  kind: string;
  ml: number;
  price: string;
  was?: string;
  badge?: "New" | "Bestseller" | "Sale";
  rating: number;
  reviews: number;
  /** top, heart and base notes */
  notes: [string, string, string];
  /** the colour of its campaign photo's backdrop (for type and fills set next to it) */
  tone: string;
  /** dark or light type on that backdrop */
  dark: boolean;
};

export const example = {
  name: "Esenca",
  what: "an online perfume shop",
  host: "esenca.shop",
  handle: "esenca.shop",
  category: "Beauty, cosmetic & personal care",
  bio: ["Original perfume, make-up and skincare.", "Delivered across Kosovo in 24 hours."],
  promo: ["Free delivery from €39", "Two free samples with every order", "Original products only"],
  nav: ["Perfume", "Women", "Men", "Niche", "Make-up", "Skincare", "Gift sets", "Brands"],
  trust: ["100% original products", "Free samples with every order", "Delivered in 24 hours", "30 days to return"],
  banners: [
    { id: "amber", kicker: "New season", title: "The amber edit", line: "Warm, golden scents for long evenings.", cta: "Shop the edit", tone: "#eaa972" },
    { id: "spring", kicker: "Just in", title: "Fresh for spring", line: "Citrus, iris and white flowers.", cta: "Discover", tone: "#c0dcea" },
  ],
  products: [
    { id: "ambre", brand: "Maison Arlé", name: "Ambre Nuit", kind: "Eau de Parfum", ml: 50, price: "€89.00", badge: "Bestseller", rating: 4.8, reviews: 412, notes: ["Bergamot", "Saffron", "Amber"], tone: "#e39c63", dark: true },
    { id: "fleur", brand: "Velin", name: "Fleur Blanche", kind: "Eau de Parfum", ml: 75, price: "€64.00", was: "€80.00", badge: "Sale", rating: 4.6, reviews: 238, notes: ["Pear", "Jasmine", "White musk"], tone: "#f3c2b7", dark: true },
    { id: "vetiver", brand: "Atelier Brume", name: "Vétiver 07", kind: "Eau de Toilette", ml: 100, price: "€72.00", rating: 4.7, reviews: 186, notes: ["Grapefruit", "Vetiver", "Cedar"], tone: "#b6c79b", dark: true },
    { id: "neroli", brand: "Côte Sel", name: "Néroli Sel", kind: "Eau de Cologne", ml: 100, price: "€58.00", badge: "New", rating: 4.5, reviews: 97, notes: ["Neroli", "Sea salt", "Vetiver"], tone: "#acd2e7", dark: true },
    { id: "oud", brand: "Noor Atelier", name: "Oud Velours", kind: "Parfum", ml: 50, price: "€145.00", badge: "New", rating: 4.9, reviews: 64, notes: ["Rose", "Oud", "Vanilla"], tone: "#5c2a35", dark: false },
    { id: "iris", brand: "Velin", name: "Iris Poudré", kind: "Eau de Parfum", ml: 50, price: "€69.00", rating: 4.7, reviews: 151, notes: ["Mandarin", "Iris", "Suede"], tone: "#dfcfea", dark: true },
  ] satisfies Product[] as Product[],
  /** the reel: the bestseller, its notes, a turn on the plinth, where to order */
  reel: { product: "ambre", title: "The amber edit", caption: "Warm, golden and made for evenings. Ambre Nuit by Maison Arlé." },
  log: [
    ["Jan", "Security updates"],
    ["Feb", "Valentine’s gift page"],
    ["Apr", "New brand added: Velin"],
    ["Jul", "Checkout sped up"],
    ["Nov", "Black Friday banner"],
  ] as [string, string][],
};
export type Example = typeof example;

/** why it's safe to pick: four short lines, each with a small moving picture between its two halves */
export const assurances: { id: "sign" | "talk" | "key" | "grow"; before: string; after: string }[] = [
  { id: "sign", before: "A fixed", after: "quote first." },
  { id: "talk", before: "You talk", after: "straight to me." },
  { id: "key", before: "It all stays", after: "yours." },
  { id: "grow", before: "Move up", after: "anytime." },
];

/** past the plans: projects with a back end, and developers who want to work together */
export const bigger = {
  title: "Something bigger?",
  paths: [
    {
      id: "project",
      title: "You have an app in mind.",
      line: "Accounts, payments, a database: planned and quoted on its own.",
      cta: "Talk about a project",
      subject: "A bigger project",
      body: "I have a project that needs more than a website. Here’s what it should do:",
    },
    {
      id: "dev",
      title: "You’re a developer.",
      line: "Front end, motion or an API: let’s build it together.",
      cta: "Let’s work together",
      subject: "Working together",
      body: "I’m a developer working on a project and would like to work together. Here’s what it is:",
    },
  ],
};

export function biggerMail(email: string, path: (typeof bigger.paths)[number]) {
  const body = ["Hi Art,", "", path.body, ""].join("\n");
  return `mailto:${email}?subject=${encodeURIComponent(path.subject)}&body=${encodeURIComponent(body)}`;
}

/** the email a plan button opens (to site.email) */
export function planMail(email: string, plan: Plan | null, size: Size) {
  const subject = plan ? `The ${plan.name} plan (${plan.what})` : "Which plan fits my business?";
  const body = [
    "Hi Art,",
    "",
    plan ? `I’m interested in ${plan.name} (${plan.what}).` : "I’d like help picking a plan.",
    `We’re ${sizes[size].who}.`,
    "",
    "A bit about the business:",
    "",
  ].join("\n");
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
