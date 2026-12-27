/**
 * The small words around the content (headings, buttons, labels, page titles), in English. The
 * content itself is in the files beside this one; its Albanian is all in sq.ts, these included.
 * `{name}` and the like are filled in where they are used (`fill` in copy.ts).
 */
export const ui = {
  /** page titles and descriptions (lib/seo.ts); {count} is how many sites there are */
  meta: {
    home: {
      title: "Websites & software for businesses in Kosovo — devart.",
      description: "Websites, systems, apps and motion design for businesses, built by a software engineer. See {count} live sites and the Solo, Duo and Trio plans.",
      imageAlt: "devart.: “Software that moves brands.” over a wall of client websites",
    },
    plans: {
      title: "Plans for your website, Instagram & video — devart.",
      description:
        "Solo, Duo and Trio: a website kept running all year, Instagram posts every month and short videos. Ask for a clear quote for your business.",
      imageAlt: "devart. plans: Website + Social + Video, over three panels of colour: Solo, Duo and Trio",
    },
    privacy: {
      title: "Privacy and cookies — devart.",
      description: "No cookies and no tracking on devart.build. What happens to the emails you send, how long they stay and what you can ask for.",
      imageAlt: "devart.: “Software that moves brands.” over a wall of client websites",
    },
    terms: {
      title: "Terms of use and service — devart.",
      description: "How a project with devart. works: the written quote, payment, who owns the work, what happens when you want to stop, and the rules for this site.",
      imageAlt: "devart.: “Software that moves brands.” over a wall of client websites",
    },
  },
  /** eight to fifteen, for running text */
  counts: ["eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen"],
  and: "and",
  newTab: "(opens in a new tab)",

  nav: {
    menu: "Menu",
    close: "Close",
    primary: "Primary",
    mobile: "Mobile",
    toTop: "devart. — back to top",
    toHome: "devart. — home",
  },
  /** what the cursor says over large areas */
  cursor: { visit: "Visit", view: "View", write: "Write", change: "Change", open: "Open", enter: "Come in", plans: "See the plans" },

  hero: { day: "Embedded C/C++ by day · freelance by night", scroll: "Scroll" },
  about: { title: "About" },
  services: {
    title: "What I build",
    lead: "Three services for clients, and the day job that keeps them sharp.",
    note: "Freelance",
    includes: "{name} capabilities",
  },
  demos: {
    motion: "The word motion stacked in five rows, its letters swelling in weight and width in a travelling wave",
    bits: "devart., sent one bit at a time",
    carrier: "A radio carrier scrolling past a marker; its phase flips with each bit of the text",
    orders: {
      label: "Interactive demo: an orders screen, the API request it sends and the database rows it changes",
      title: "Orders",
      latest: "latest {n}",
      add: "New order",
      done: "Order {id}: {status}",
      next: "Order {id}: {status}. Mark as {next}",
      status: { paid: "Paid", packed: "Packed", shipped: "Shipped", delivered: "Delivered" },
    },
  },
  toolbox: { title: "The toolbox", lead: "From registers to rendering: what I reach for by day and by night." },
  work: {
    title: "Selected work",
    lead: "{Count} recent builds for businesses, from a blueberry farm to a body kit shop. Each one is running live below.",
    inList: "{name}, in the list below",
    yourLogo: "Your logo",
    yourLogoLabel: "Your logo here: this one’s yours, in the list below",
    page: "{name} website, home page",
    onPhone: "{name} website on a phone",
    onLaptop: "{name} website on a laptop",
    logo: "{name} logo",
    swipe: "Swipe left or right to see more of the work",
    tap: "Tap to visit",
    show: "Show {name}",
    /** the visitor's own screen: "Your" and the word that types itself, in the language's order */
    your: "Your",
    yourFirst: true,
    yours: ["café", "clinic", "shop", "studio", "gym", "hotel"],
    yoursTitle: "This one’s yours",
    yoursLine: "Three plans, from just the website to your Instagram and videos too.",
  },
  dive: {
    caps: ["From across the room, it’s a website.", "Lean in, and it’s a few thousand decisions.", "All the way down, it’s one pixel."],
    title: "Placed on purpose.",
    line: "Every site I build gets that attention, down to the last pixel.",
    alt: "This site, devart., open in Safari on a MacBook",
  },
  contact: {
    // the last word and its full stop are where the dive's pixel lands
    title: "Let’s make something that moves.",
    lead: "Tell me about your project: motion, a product, or a website for your business.",
    copy: "Copy email",
    copied: "Copied",
  },
  footer: { index: "Index", contact: "Contact", top: "Back to top", legal: "Legal", privacy: "Privacy", cookies: "Cookies", terms: "Terms" },

  plans: {
    nav: { plans: "Plans", pick: "Find yours", safe: "Why it’s safe", bigger: "Bigger builds", studio: "Studio", work: "Work" },
    ask: "Ask about a plan",
    label: "Plans",
    show: "{plan} Show this plan",
    example: "Example: Esenca",
    exampleWhat: ", a perfume shop",
    askAbout: "Ask about {name}",
    askShort: "Ask",
    care: "Maintenance this year",
    pick: { label: "Which plan is yours", run: "I run", need: "and I need", change: ", change", thats: "That’s {name}: {what}.", quote: "Get my quote" },
    safe: { label: "Why it’s safe", sites: "Sites already built and running", live: "{name}, live site" },
    contact: { title: "Not sure which one fits?", lead: "Tell me what your business does. I’ll suggest one and send you a quote." },
    mail: {
      hi: "Hi,",
      subject: "The {name} plan ({what})",
      subjectAny: "Which plan fits my business?",
      about: "I’m interested in {name} ({what}).",
      aboutAny: "I’d like help picking a plan.",
      more: "A bit about the business:",
    },
  },
};
export type Ui = typeof ui;
