/**
 * The plans page (/plans). Three plans, Solo, Duo and Trio, each the one before it plus one more
 * thing (the name says how many things it looks after). No prices:
 * every business gets its own quote. Edit the copy here; the page reads everything from this file.
 *
 * `size` is the visitor's own pick (small business or larger company). It changes the line that
 * says what a plan means at that size (and the email a plan button writes).
 */
export type PlanId = "site" | "social" | "video";
export type Size = "small" | "large";

export type Plan = {
  id: PlanId;
  /** its word in the "Website + Social + Video" line */
  word: string;
  /** the plan's name: Solo, Duo, Trio (one, two or three things looked after) */
  name: string;
  /** what it covers, written out */
  what: string;
  /** its own colour, used only on the plans page: its name, its mark, its button, its ticks */
  color: string;
  title: string;
  billing: string;
  /** what the plan means at each size */
  fit: Record<Size, string>;
  /** what it adds; plans 2 and 3 start with "Everything in …" */
  adds: string[];
};

export const plans: Plan[] = [
  {
    id: "site",
    word: "Website",
    name: "Solo",
    what: "Website",
    color: "var(--plan-1)",
    title: "A website that’s looked after all year.",
    billing: "Built once, then a yearly maintenance fee",
    fit: {
      small: "A clear one-page site: what you do, your hours, where to find you and a way to call.",
      large: "A full site with every service, location and team page, in Albanian, English or both.",
    },
    adds: ["Designed and built, phones first", "Domain and hosting set up", "Updates, fixes and small changes all year", "Kept fast, secure and online"],
  },
  {
    id: "social",
    word: "Social",
    name: "Duo",
    what: "Website + Social",
    color: "var(--plan-2)",
    title: "Your Instagram, designed every month.",
    billing: "One monthly payment",
    fit: {
      small: "A steady set of posts every month in one look, so your page looks like a real brand.",
      large: "A monthly plan of posts and stories across your accounts, plus campaign graphics when you need them.",
    },
    adds: ["Everything in Solo", "Posts and stories designed every month", "One consistent look for your feed", "Highlight covers and templates"],
  },
  {
    id: "video",
    word: "Video",
    name: "Trio",
    what: "Website + Social + Video",
    color: "var(--plan-3)",
    title: "And short videos that stop the scroll.",
    billing: "One monthly payment",
    fit: {
      small: "Short reels cut from clips you film on your phone, with titles, captions and music.",
      large: "Reels, product and event videos, edited and cut for Instagram, TikTok and ads.",
    },
    adds: ["Everything in Duo", "Reels and short videos edited", "Titles, captions, colour and music", "Cut for Instagram, TikTok and ads"],
  },
];

/** the plans' short introduction on the studio page (sections/PlansIntro), linking here */
export const intro = {
  title: "Looked after, all year.",
  body: "Not every business needs a big project. Most need a website that keeps working, an Instagram that keeps up and a few good videos. That’s what the plans are for: Solo, Duo and Trio, each one the one before it plus one more thing.",
  cta: "See what each plan includes",
  note: "No price list: every business gets its own quote.",
};

export const sizes: Record<Size, { label: string; who: string; promise: string }> = {
  small: {
    label: "Small business",
    who: "a small business",
    promise: "You don’t need a marketing team. Send your news and photos when you have them, and your site and your feed stay current.",
  },
  large: {
    label: "Larger company",
    who: "a larger company",
    promise: "One person across your site, your feed and your videos, so everything looks like one brand, on a schedule you can plan around.",
  },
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

/** the comparison: one row per thing you get, and which plans include it */
export const compare: { label: string; in: [boolean, boolean, boolean] }[] = [
  { label: "Your website, designed and built", in: [true, true, true] },
  { label: "Domain and hosting set up", in: [true, true, true] },
  { label: "Updates, fixes and small changes all year", in: [true, true, true] },
  { label: "Instagram posts and stories, every month", in: [false, true, true] },
  { label: "One consistent look for your feed", in: [false, true, true] },
  { label: "Reels and short videos, edited", in: [false, false, true] },
  { label: "Cut for Instagram, TikTok and ads", in: [false, false, true] },
];

/** why it's safe to pick (shown as statements, with a line each) */
export const assurances: { title: string; line: string }[] = [
  {
    title: "A clear quote before anything starts.",
    line: "There’s no price list, because a bakery and a hotel chain need different things. Tell me about your business, get a fixed quote, and nothing starts until you agree to it.",
  },
  {
    title: "You talk to the person doing the work.",
    line: "No account managers and no handoffs. The person who builds your site and designs your posts is the one who answers your messages.",
  },
  {
    title: "Everything stays yours.",
    line: "Your domain, your accounts and every file are in your name, so you’re never locked in.",
  },
  {
    title: "Start small, move up when you’re ready.",
    line: "Begin with Solo and move up to Duo or Trio later, without starting over.",
  },
];

/** what the plans cover, said where the plans are compared */
export const scope =
  "All three plans are for websites: pages, a shop on a ready-made checkout, booking and contact. An app with its own back end and database is planned on its own.";

/** past the plans: projects with a back end, and developers who want to work together */
export const bigger = {
  title: "Something bigger?",
  intro: "The plans keep business websites running. When a project needs its own back end, it gets its own plan, made with you.",
  paths: [
    {
      id: "project",
      title: "You have an app in mind.",
      line: "Customer accounts, payments, dashboards, booking or ordering systems, a database of your own. Tell me what it has to do. We scope it together, and you get a plan and a fixed quote before any code is written.",
      stack: ["Next.js & React", "Node APIs", "PostgreSQL", "CI/CD deploys"],
      cta: "Talk about a project",
      subject: "A bigger project",
      body: "I have a project that needs more than a website. Here’s what it should do:",
    },
    {
      id: "dev",
      title: "You’re a developer.",
      line: "Building something and want another pair of hands? The front end, the motion, an API, or the tests and pipelines around it: I’m happy to work together.",
      stack: [] as string[],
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
