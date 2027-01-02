import type { Ui } from "./ui";

/**
 * The whole site in Albanian. Plain and short: what a person would say, with the "ju" form, never
 * a word-for-word translation of an English line. Names stay as they are (Solo, Duo, Trio, tools,
 * the example shop). Shapes follow the English files; copy.ts puts them together.
 */
export const sqSite = {
  description: "devart. është studio e një inxhinieri softuerik që krijon webfaqe, sisteme, aplikacione dhe animacione për biznese.",
  nav: ["Shërbimet", "Mjetet", "Projektet", "Paketat", "Kontakti"],
  hero: {
    lead: "Webfaqe që ju sjellin",
    words: ["klientë.", "porosi.", "thirrje.", "shitje."],
    intro: "Jam inxhinier softuerik. Ditën punoj me C dhe C++ në hardware. Në mbrëmje krijoj webfaqe, sisteme, aplikacione dhe animacione për biznese.",
    primary: "Më shkruani",
    secondary: "Shihni projektet",
    status: "Pranoj projekte të reja",
  },
  about:
    "Në softuerin për radio koha matet me mikrosekonda dhe asgjë nuk del në përdorim pa i kaluar të gjitha testet. Me të njëjtin kujdes punoj edhe për web: animacione që lëvizin natyrshëm, aplikacione të ndërtuara nga fillimi deri në fund dhe webfaqe që i paraqesin bizneset ashtu siç duhet.",
  aboutFacts: [
    { k: "Ditën", v: "Inxhinier i softuerit embedded në telekom R&D. C dhe C++ për baseband dhe radio, CI/CD, testim i automatizuar." },
    { k: "Natën", v: "devart. është studio e pavarur për animacione, aplikacione web dhe webfaqe për biznese." },
  ],
};

export const sqServices = [
  {
    title: "Animacione",
    line: "Çdo lëvizje me arsye.",
    body: "Faqe që lëvizin ndërsa i lexoni, animim i logos dhe i tekstit, efekte WebGL. Lëvizja e shpjegon produktin, nuk e zbukuron kot.",
    points: ["Animacione me scroll", "Logo dhe tekst", "WebGL dhe shaders", "Detaje të vogla"],
  },
  {
    title: "Aplikacione web",
    line: "Nga databaza deri te pikseli i fundit.",
    body: "Aplikacione me llogari, pagesa, panele dhe API. Çdo ndryshim testohet automatikisht para se të arrijë te përdoruesi.",
    points: ["Next.js dhe React", "Node API", "PostgreSQL", "CI/CD"],
  },
  {
    title: "Webfaqe për biznese",
    line: "Të shpejta dhe të lehta për t’u gjetur.",
    body: "Webfaqe për biznese vendore, në shqip, në anglisht ose në të dyja. Nga skica e parë deri te hostimi dhe dorëzimi.",
    points: ["Struktura dhe teksti", "Shqip / Anglisht", "SEO dhe shpejtësi", "Hostim dhe dorëzim"],
  },
  {
    title: "Sisteme embedded",
    line: "Këtu e kam mësuar saktësinë.",
    body: "Puna ime me orar të plotë: C dhe C++ për baseband dhe radio, ku koha matet me mikrosekonda dhe çdo ndryshim kalon testet automatike para se të dalë.",
    points: ["C / C++", "Softuer në kohë reale", "Testim i automatizuar", "CI/CD"],
    note: "Puna e ditës · telekom R&D",
  },
];

export const sqTools = ["Ditën", "Natën"];

export const sqProjects: Record<string, { client: string; summary: string; tags: string[] }> = {
  tuningshop: {
    client: "Pjesë për tuning, Kosovë",
    summary: "Katalog pjesësh për tuning, i menduar së pari për telefon: pjesët ndahen sipas markës dhe modelit, porosia dërgohet në Viber dhe pronari i shton vetë produktet.",
    tags: ["Next.js", "Supabase", "GSAP"],
  },
  fatuning: {
    client: "Pjesë për tuning, Maqedoni e Veriut",
    summary: "Dyqan pjesësh që nis nga makina jote: zgjedh markën, sheh çka i përshtatet dhe e dërgon porosinë në WhatsApp, në shqip, anglisht ose maqedonisht.",
    tags: ["Next.js", "Supabase", "Tri gjuhë"],
  },
  nando: {
    client: "Dyqan online për parfume",
    summary: "Dyqan i çelët për parfume, i ndërtuar rreth logos së vet: shishet qëndrojnë mbi podiume të kaltra, faqja ndërron ngjyrë sipas aromës që zgjidhni dhe parfumet ndahen sipas brendit, aromës dhe për kë janë.",
    tags: ["Next.js", "GSAP", "Dyqan online"],
  },
  ecoclean: {
    client: "Lavanderi industriale, Kosovë",
    summary: "Webfaqe për një kompani që pastron tekstile: video në hyrje, shërbimet të treguara hap pas hapi dhe një sipërfaqe që e pastroni vetë.",
    tags: ["Next.js", "GSAP", "Video"],
  },
  baulipa: {
    client: "Ndërtim pishinash dhe dyqan",
    summary: "Ndërtimi i pishinave dhe dyqani në një vend: gjashtë stile pishinash, puna në katër hapa, shporta dhe pamja e çelët ose e errët.",
    tags: ["Webfaqe", "Dyqan", "Dy tema"],
  },
  curri: {
    client: "Zyrë arkitekture, Pejë",
    summary: "Portofol për një arkitekt të pavarur, në shqip dhe në anglisht, me pamje të çelët dhe të errët dhe me arkiv projektesh.",
    tags: ["Next.js", "Dy gjuhë", "Dy tema"],
  },
  aureberries: {
    client: "Fermë boronicash, Pejë",
    summary: "Webfaqe e shkurtër për një fermë boronicash, e menduar për blerës nga jashtë, me logo të punuar enkas dhe boronica që mund t’i lëshoni kudo në faqe.",
    tags: ["HTML", "GSAP", "Fizikë"],
  },
  autodekorgafuri: {
    client: "Pjesë karrocerie për vetura, Pejë",
    summary: "Dyqan i errët dhe i qetë për një punishte që punon që nga viti 1991: zgjidhni veturën sipas logos, gjeni pjesën dhe shihni çfarë ka rregulluar punishtja.",
    tags: ["Next.js", "Dyqan online", "Gjetja e veturës"],
  },
  autodekorgold: {
    client: "Body kit dhe dekorim veturash, Pejë",
    summary: "Dyqan i plotë online për body kit, drita dhe folie: kërkim, shportë, porosi dhe një panel ku pronari i cakton çmimet dhe i pranon porositë.",
    tags: ["Next.js", "Cloudflare", "Dyqan online"],
  },
  gphotel: {
    client: "Furnizime për hotele",
    summary: "Katalog për mobilie, ndriçim dhe pajisje hotelesh, i ndarë sipas dhomave.",
    tags: ["Katalog", "Hotele", "Për çdo ekran"],
  },
  ziposhop: {
    client: "Telefona dhe trotinetë elektrikë, Pejë",
    summary: "Dyqan në shqip për telefona, trotinetë dhe biçikleta elektrike, me kategori dhe kërkim.",
    tags: ["Dyqan online", "Shqip", "Kërkim"],
  },
  wolfshop: {
    client: "Veshje për meshkuj",
    summary: "Dyqan me shportë, listë dëshirash dhe pamje të errët, ku porositë konfirmohen në Instagram.",
    tags: ["Dyqan online", "Pamje e errët", "Lista e dëshirave"],
  },
  eurodent: {
    client: "Klinikë dentare, Pejë",
    summary: "Webfaqe e ndritshme në dy gjuhë për një klinikë dentare: llamba e ordinancës në hyrje, gjashtë trajtime dhe buzëqeshje të vërteta para dhe pas.",
    tags: ["Next.js", "GSAP", "Dy gjuhë"],
  },
};

const once = "Ndërtohet një herë, pastaj pagesë vjetore";
const monthly = "Një pagesë mujore";

export const sqPlans = {
  list: [
    { word: "Webfaqe", what: "Webfaqe", title: "Webfaqe e mirëmbajtur gjithë vitin.", billing: once, gets: ["Dizajnim dhe ndërtim", "Domeni dhe hostimi", "Përditësime gjithë vitin"], need: "webfaqe" },
    { word: "Instagram", what: "Webfaqe + Instagram", title: "Instagrami juaj, i dizajnuar çdo muaj.", billing: monthly, gets: ["Postime dhe story", "Të reja çdo muaj", "I njëjti stil kudo"], need: "Instagram" },
    { word: "Video", what: "Webfaqe + Instagram + Video", title: "Edhe video të shkurtra që bien në sy.", billing: monthly, gets: ["Nga klipet tuaja", "Titra dhe muzikë", "Për Reels dhe TikTok"], need: "video" },
  ],
  heroLine: "Tri paketa që kujdesen për biznesin tuaj online. Secila shton një pjesë.",
  intro: { title: "Cila derë?", body: "Tri paketa që kujdesen për biznesin tuaj online.", cta: "Shihni paketat" },
  sizes: {
    small: { who: "një biznes të vogël", we: "Jemi një biznes i vogël.", line: "Nuk ju duhet ekip marketingu." },
    large: { who: "një kompani të madhe", we: "Jemi një kompani e madhe.", line: "Një pamje e njëjtë kudo." },
  },
  assurances: [
    { before: "Oferta fikse", after: "në fillim." },
    { before: "Flisni", after: "direkt me mua." },
    { before: "Gjithçka", after: "mbetet e juaja." },
    { before: "Shtoni", after: "kur të doni." },
  ],
  bigger: {
    title: "Diçka më e madhe?",
    paths: [
      {
        title: "Keni një aplikacion në mendje.",
        line: "Llogari, pagesa, databazë: planifikohet dhe ofertohet veçmas.",
        cta: "Flasim për projektin",
        subject: "Projekt më i madh",
        body: "Kam një projekt që kërkon më shumë se një webfaqe. Ja çfarë duhet të bëjë:",
      },
      {
        title: "Merreni me programim.",
        line: "Front end, animacione ose një API: e ndërtojmë bashkë.",
        cta: "Punojmë bashkë",
        subject: "Bashkëpunim",
        body: "Merrem me programim dhe dua të bashkëpunojmë në një projekt. Ja për çfarë bëhet fjalë:",
      },
    ],
  },
  log: [
    ["Jan", "Përditësime sigurie"],
    ["Shk", "Faqja e Shën Valentinit"],
    ["Pri", "Markë e re: Velin"],
    ["Kor", "Pagesa më e shpejtë"],
    ["Nën", "Baneri i Black Friday"],
  ] as [string, string][],
};

export const sqUi: Ui = {
  meta: {
    home: {
      title: "Krijimi i webfaqeve për biznese në Kosovë — devart.",
      description: "Webfaqe, sisteme, aplikacione dhe animacione për biznese në Kosovë. Shihni {count} webfaqe dhe paketat Solo, Duo dhe Trio.",
      imageAlt: "devart.: “Webfaqe që ju sjellin klientë.” mbi një mur me webfaqe klientësh",
    },
    plans: {
      title: "Paketa për webfaqe, Instagram dhe video — devart.",
      description:
        "Solo, Duo dhe Trio: webfaqe e mirëmbajtur gjithë vitin, postime në Instagram çdo muaj dhe video të shkurtra. Kërkoni ofertë për biznesin tuaj.",
      imageAlt: "Paketat devart.: Webfaqe + Instagram + Video, mbi tri panele me ngjyra: Solo, Duo dhe Trio",
    },
    privacy: {
      title: "Privatësia dhe cookies — devart.",
      description: "Pa cookies dhe pa përcjellje në devart.build. Çfarë ndodh me emailat që dërgoni, sa kohë qëndrojnë dhe çfarë mund të kërkoni.",
      imageAlt: "devart.: “Webfaqe që ju sjellin klientë.” mbi një mur me webfaqe klientësh",
    },
    terms: {
      title: "Kushtet e përdorimit dhe të punës — devart.",
      description: "Si shkon një projekt me devart.: oferta me shkrim, pagesa, kujt i takon puna, çfarë ndodh kur doni të ndaleni dhe rregullat e kësaj faqeje.",
      imageAlt: "devart.: “Webfaqe që ju sjellin klientë.” mbi një mur me webfaqe klientësh",
    },
  },
  counts: ["tetë", "nëntë", "dhjetë", "njëmbëdhjetë", "dymbëdhjetë", "trembëdhjetë", "katërmbëdhjetë", "pesëmbëdhjetë"],
  and: "dhe",

  nav: {
    menu: "Menu",
    close: "Mbyll",
    primary: "Menuja kryesore",
    mobile: "Menuja",
    toTop: "devart. — në krye të faqes",
    toHome: "devart. — faqja kryesore",
  },
  cursor: { view: "Shihni", write: "Shkruani", change: "Ndryshoni", open: "Hapeni", enter: "Hyni", plans: "Shihni paketat" },

  hero: { day: "Ditën C/C++ · në mbrëmje webfaqe", scroll: "Më poshtë" },
  about: { title: "Rreth meje" },
  services: {
    title: "Çfarë bëj",
    lead: "Tri shërbime për klientët dhe puna ime e përditshme.",
    note: "Freelance",
    includes: "{name}: çfarë përfshin",
  },
  demos: {
    motion: "Fjala motion në pesë rreshta, me shkronja që trashen dhe zgjerohen si valë",
    bits: "devart., e dërguar bit pas biti",
    carrier: "Një valë radioje që kalon pranë një shenje; faza ndryshon me çdo bit të tekstit",
    orders: {
      label: "Demo që mund ta provoni: ekrani i porosive, kërkesa që dërgon në API dhe rreshtat që ndryshon në databazë",
      title: "Porositë",
      latest: "{n} të fundit",
      add: "Porosi e re",
      done: "Porosia {id}: {status}",
      next: "Porosia {id}: {status}. Shënojeni si {next}",
      status: { paid: "Paguar", packed: "Paketuar", shipped: "Dërguar", delivered: "Dorëzuar" },
    },
  },
  toolbox: { title: "Mjetet", lead: "Me çfarë punoj ditën dhe natën." },
  work: {
    title: "Projekte të zgjedhura",
    lead: "{Count} webfaqe për biznese, nga një fermë boronicash te një dyqan për body kit. Shihni si duket secila.",
    inList: "{name}, në listën më poshtë",
    yourLogo: "Logoja juaj",
    yourLogoLabel: "Logoja juaj këtu: ky vend është për ju, në listën më poshtë",
    page: "Webfaqja {name}, faqja kryesore",
    onPhone: "Webfaqja {name} në telefon",
    onLaptop: "Webfaqja {name} në laptop",
    logo: "Logoja {name}",
    swipe: "Rrëshqitni majtas ose djathtas për më shumë",
    show: "Shfaqni {name}",
    your: "juaj",
    yourFirst: false,
    yours: ["Kafeneja", "Klinika", "Dyqani", "Studioja", "Palestra", "Hoteli"],
    yoursTitle: "Ky vend është për ju",
    yoursLine: "Tri paketa: vetëm webfaqja, ose edhe Instagrami dhe videot.",
  },
  dive: {
    caps: ["Nga larg, është një webfaqe.", "Nga afër, janë mijëra vendime.", "Në fund, është një piksel."],
    title: "I vendosur enkas.",
    line: "Me këtë kujdes e bëj çdo webfaqe, deri te pikseli i fundit.",
    alt: "Kjo faqe, devart., e hapur në Safari në një MacBook",
  },
  contact: {
    title: "Flasim për projektin tuaj.",
    lead: "Webfaqe, aplikacion ose animacion: më shkruani me pak fjalë çfarë ju duhet.",
    copy: "Kopjoni emailin",
    copied: "U kopjua",
  },
  footer: { index: "Përmbajtja", contact: "Kontakti", top: "Në krye", legal: "Rregullat", privacy: "Privatësia", cookies: "Cookies", terms: "Kushtet" },

  plans: {
    nav: { plans: "Paketat", pick: "Zgjidhni", safe: "Siguria", bigger: "Projekte të mëdha", studio: "Studioja", work: "Projektet" },
    ask: "Pyetni për paketat",
    label: "Paketat",
    show: "{plan} Shihni këtë paketë",
    example: "Shembull: Esenca",
    exampleWhat: ", parfume",
    askAbout: "Pyetni për {name}",
    askShort: "Pyetni",
    care: "Mirëmbajtja këtë vit",
    pick: { label: "Cila paketë është për ju", run: "Kam", need: "dhe dua", change: ", ndryshoni", thats: "Kjo është {name}: {what}.", quote: "Kërkoni ofertë" },
    safe: { label: "Pse është e sigurt", sites: "Webfaqe të ndërtuara" },
    contact: { title: "Nuk e dini cila ju përshtatet?", lead: "Më tregoni me çfarë merret biznesi juaj. Ju sugjeroj njërën dhe ju dërgoj ofertë." },
    mail: {
      hi: "Përshëndetje,",
      subject: "Paketa {name} ({what})",
      subjectAny: "Cila paketë i përshtatet biznesit tim?",
      about: "Më intereson paketa {name} ({what}).",
      aboutAny: "Dua ndihmë për të zgjedhur një paketë.",
      more: "Pak fjalë për biznesin:",
    },
  },
};
