import type { Lang } from "./copy";

/**
 * The privacy page (cookies included) and the terms, in both languages. Only these pages load it.
 * Written from what the site really does and from Kosovo's Law No. 06/L-082 on Protection of
 * Personal Data (Article 12 lists what has to be said). If the site starts to do something new
 * (analytics, a form, another host), this has to change with it, and UPDATED too.
 * In the texts: {mail}, {agency}, {github}, {meta} become links (sections/legal/Rich.tsx).
 */
export type Doc = "privacy" | "terms";

/**
 * TODO(Art): Kosovo's Law No. 04/L-094 (Article 16) asks a business website to show the provider's
 * name, address and, if there is one, the business registration and tax numbers. Fill these in and
 * they appear under "Who is responsible"; empty ones are left out.
 */
export const provider = { name: "", address: "", register: "", tax: "" };

export type Section = { id: string; title: string; short: string; body: string[] };
type Page = { title: string; lead: string; sections: Section[] };
export type Legal = {
  updated: string;
  index: string;
  other: Record<Doc, string>;
  links: { agency: string; github: string; meta: string };
  provider: Record<keyof typeof provider, string>;
  notes: { head: [string, string, string]; rows: { key: string; name: string; why: string; until: string }[]; nothing: string; clear: string; cleared: string };
  rights: [string, string][];
  steps: { label: string; list: [string, string][] };
  privacy: Page;
  terms: Page;
};

export const LINKS = {
  agency: "https://aip.rks-gov.net/",
  github: "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement",
  meta: "https://privacycenter.instagram.com/policy",
};

const en: Legal = {
  updated: "Last changed on 27 December 2026",
  index: "On this page",
  other: { privacy: "Privacy", terms: "Terms" },
  links: { agency: "Information and Privacy Agency", github: "GitHub’s privacy statement", meta: "Meta’s privacy policy" },
  provider: { name: "Name", address: "Address", register: "Business number", tax: "Tax number" },
  notes: {
    head: ["Note", "How long", "In your browser now"],
    rows: [
      { key: "devart:lang", name: "Language", why: "Opens the site in the language you chose.", until: "Until you delete it" },
      { key: "devart:intro-seen", name: "Logo animation", why: "Plays the long version only once.", until: "Until you close the tab" },
      { key: "devart:to-plans", name: "Way to the plans", why: "Makes the step to the plans page smooth.", until: "A second or two" },
    ],
    nothing: "nothing",
    clear: "Delete my notes",
    cleared: "Nothing is kept",
  },
  rights: [
    ["See it", "Get a copy of what I have about you."],
    ["Correct it", "If something isn’t right."],
    ["Delete it", "When there is no reason left to keep it."],
    ["Limit it", "Its use stops while something is being sorted out."],
    ["Take it with you", "In a file you can use somewhere else."],
    ["Object", "To any use that rests on a legitimate interest."],
  ],
  steps: {
    label: "How a project goes",
    list: [
      ["Quote", "What you get, the price and the dates, in writing."],
      ["Yes", "Work starts when you accept, not before."],
      ["Build", "You watch it grow and say what to change."],
      ["Live", "Paid for and online, it’s yours."],
      ["Care", "With a plan, I keep looking after it."],
    ],
  },
  privacy: {
    title: "Privacy",
    lead: "No cookies. No tracking. I only have what you send me yourself.",
    sections: [
      {
        id: "who",
        title: "Who is responsible.",
        short: "devart., a software studio in Kosovo.",
        body: ["devart. decides how the personal data on this page is used. In the words of the law, it is the controller. For anything about your data, write to {mail}."],
      },
      {
        id: "visit",
        title: "Visiting the site.",
        short: "Nobody follows you around.",
        body: [
          "There are no visitor statistics here, no ad pixels and no social media widgets, and no profile is made of you. The fonts, the pictures and the code all come from this site.",
          "The site is hosted on GitHub Pages, a service of GitHub, Inc. in the United States. For security, GitHub logs the IP address of every visitor. I can’t see those logs. {github} explains how it handles them.",
          "The legal reason is a legitimate interest: keeping the site online and safe (Article 5, paragraph 1.6 of Law No. 06/L-082 on Protection of Personal Data).",
        ],
      },
      {
        id: "cookies",
        title: "Cookies.",
        short: "None, so there is no banner to click away.",
        body: ["Your browser keeps up to three small notes, so the site opens the way you left it. They stay on your device, nobody else gets them, and you can delete them here."],
      },
      {
        id: "email",
        title: "Writing to me.",
        short: "What you send is used to answer you.",
        body: [
          "When you email me, I get your address, your name if you give it, and whatever you write or attach. I use it to reply, to prepare a quote and to do the work we agree on.",
          "The buttons on this site only open your own email app with a few words filled in. Nothing is sent until you press send. You don’t have to give me anything, but without an address I can’t reply.",
          "The legal reason is our contract, or the steps you ask for before there is one (Article 5, paragraph 1.2). For any other message it is my legitimate interest in answering you (paragraph 1.6). No decision about you is made automatically, and I don’t send ads you didn’t ask for.",
        ],
      },
      {
        id: "others",
        title: "Who else sees it.",
        short: "I don’t sell your data or share it for ads.",
        body: [
          "Three services carry my email: Cloudflare receives and stores it, Resend sends my replies, and Google keeps a copy in Gmail. If we work together, the services your project needs (hosting, a domain, Instagram) get only what they need to run.",
          "Some of them are outside Kosovo, mostly in the EU and the United States. Where the Agency has no adequacy decision for a country, your data goes there only when answering you, or doing the work you asked for, needs it.",
          "If you write to me on Instagram, {meta} applies there too. If the law requires it, I may have to give data to an authority.",
        ],
      },
      {
        id: "keep",
        title: "How long it stays.",
        short: "As long as there is a reason.",
        body: ["If a conversation doesn’t lead to work, I delete it within 12 months of the last message. If we work together, I keep the emails and files while the work lasts, and the invoices for as long as tax law asks."],
      },
      {
        id: "rights",
        title: "Your rights.",
        short: "Ask, and I’ll show it, correct it or delete it.",
        body: [
          "Write to {mail} and you’ll have an answer within one month, free of charge. If you agreed to something, you can take that back at any time.",
          "If you think I got it wrong, you can complain to the {agency}. If you live in the EU, you can also turn to the authority in your country.",
        ],
      },
      {
        id: "changes",
        title: "Changes.",
        short: "When this page changes, so does its date.",
        body: ["If something important changes while we’re working together, I’ll tell you by email."],
      },
    ],
  },
  terms: {
    title: "Terms",
    lead: "How we work together and what you can expect, in plain words.",
    sections: [
      {
        id: "scope",
        title: "What this covers.",
        short: "This website, and the work we do together.",
        body: ["By using devart.build you accept these terms. For a project, the quote you accepted comes first. These terms fill in what it doesn’t say."],
      },
      {
        id: "quote",
        title: "The quote.",
        short: "One fixed price, before anything starts.",
        body: [
          "Nothing on this site is a binding offer, the plans included. After we talk, you get a written quote: what is included, what it costs, what it costs per month or year after that, and when it will be ready.",
          "The agreement begins when you accept the quote in writing. An email is enough. If you later want something that isn’t in it, you get the price for that first.",
        ],
      },
      {
        id: "payment",
        title: "Payment.",
        short: "You pay what the quote says, when it says.",
        body: ["The quote names the amounts, the currency, any tax and the dates. If a payment is late, I may pause the work or the upkeep until it arrives. I’ll write to you before I do."],
      },
      {
        id: "you",
        title: "What I need from you.",
        short: "Texts, pictures and answers in time.",
        body: ["The dates in the quote count on having these. Only send things you are allowed to use: texts, photos, logos and music. If someone else has rights to them, that is for you to settle."],
      },
      {
        id: "ownership",
        title: "Who owns it.",
        short: "Once it’s paid, it’s yours.",
        body: [
          "After full payment, the design, the texts and the code made for you belong to you, together with your domain and your accounts. Things made by others, such as fonts, stock photos and open-source code, keep their own licences.",
          "I may show the finished work on this site and on Instagram. If you’d rather I didn’t, just say so.",
        ],
      },
      {
        id: "stopping",
        title: "Stopping.",
        short: "You can leave, and your site goes with you.",
        body: ["A plan runs for the period in the quote, and either of us can end it in writing at the end of that period. You pay for the work done until then, and you get your files and your access."],
      },
      {
        id: "promises",
        title: "What I can’t promise.",
        short: "Careful work, yes. Numbers, no.",
        body: ["Nobody can honestly guarantee you a place on Google, followers or sales. Hosting, domains, Instagram and other services belong to other companies, with their own rules and outages. I don’t answer for them, but I’ll help you sort it out."],
      },
      {
        id: "problems",
        title: "If something goes wrong.",
        short: "Tell me first. What I built, I’ll fix.",
        body: [
          "If something doesn’t work the way the quote describes, write to {mail} and I’ll put it right.",
          "Beyond that, I answer only for direct damage that I caused, up to the amount you paid for that work. This doesn’t limit the rights the law gives you, or any responsibility the law doesn’t allow to be limited, such as for harm done on purpose or through gross negligence.",
        ],
      },
      {
        id: "website",
        title: "This website.",
        short: "Look around, but please don’t copy it.",
        body: [
          "The design, texts and code of this site belong to devart. The names, logos and pictures of clients’ websites belong to the clients and are shown with their permission. Other product names belong to their owners.",
          "Esenca, the perfume shop in the plans, is made up. Links to other websites lead to places I don’t control.",
        ],
      },
      {
        id: "law",
        title: "The law.",
        short: "Kosovo’s, and talking comes first.",
        body: ["These terms follow the law of the Republic of Kosovo. If we disagree, we first try to solve it by talking. If that doesn’t work, the courts in Kosovo decide. If you are a consumer, you keep the protection the law of your own country gives you."],
      },
      {
        id: "changes",
        title: "Changes.",
        short: "When the terms change, so does the date.",
        body: ["For work already agreed, the version of that day applies."],
      },
    ],
  },
};

const sq: Legal = {
  updated: "Ndryshuar më 27 dhjetor 2026",
  index: "Në këtë faqe",
  other: { privacy: "Privatësia", terms: "Kushtet" },
  links: { agency: "Agjencia për Informim dhe Privatësi", github: "deklarata e privatësisë e GitHub", meta: "politika e privatësisë e Metës" },
  provider: { name: "Emri", address: "Adresa", register: "Numri i biznesit", tax: "Numri fiskal" },
  notes: {
    head: ["Shënimi", "Sa kohë", "Tani në shfletuesin tuaj"],
    rows: [
      { key: "devart:lang", name: "Gjuha", why: "Faqja hapet në gjuhën që keni zgjedhur.", until: "Derisa ta fshini" },
      { key: "devart:intro-seen", name: "Animacioni i logos", why: "Versioni i gjatë shfaqet vetëm një herë.", until: "Derisa ta mbyllni skedën" },
      { key: "devart:to-plans", name: "Kalimi te paketat", why: "Që kalimi te faqja e paketave të jetë i butë.", until: "Një a dy sekonda" },
    ],
    nothing: "asgjë",
    clear: "Fshini shënimet",
    cleared: "Nuk ruhet asgjë",
  },
  rights: [
    ["T’i shihni", "Merrni një kopje të asaj që kam për ju."],
    ["T’i korrigjoni", "Nëse diçka nuk është e saktë."],
    ["T’i fshini", "Kur nuk ka më arsye të ruhen."],
    ["T’i kufizoni", "Përdorimi ndalet derisa të sqarohet diçka."],
    ["T’i merrni me vete", "Në një skedar që mund ta përdorni diku tjetër."],
    ["Të kundërshtoni", "Çdo përdorim që bazohet në interes legjitim."],
  ],
  steps: {
    label: "Si shkon një projekt",
    list: [
      ["Oferta", "Çfarë merrni, çmimi dhe afatet, me shkrim."],
      ["Pajtimi", "Puna nis kur ju pranoni, jo më herët."],
      ["Ndërtimi", "E shihni si rritet dhe thoni çfarë të ndryshohet."],
      ["Online", "E paguar dhe online, është e juaja."],
      ["Kujdesi", "Me paketë, mirëmbajtja vazhdon."],
    ],
  },
  privacy: {
    title: "Privatësia",
    lead: "Pa cookies. Pa përcjellje. Kam vetëm atë që ma dërgoni vetë.",
    sections: [
      {
        id: "who",
        title: "Kush përgjigjet.",
        short: "devart., studio softueri në Kosovë.",
        body: ["devart. vendos si përdoren të dhënat personale të përmendura këtu. Në gjuhën e ligjit, është kontrolluesi i tyre. Për çdo gjë rreth të dhënave tuaja, shkruani te {mail}."],
      },
      {
        id: "visit",
        title: "Kur e vizitoni faqen.",
        short: "Askush nuk ju përcjell.",
        body: [
          "Këtu nuk ka statistika për vizitorët, reklama që ju ndjekin apo butona të rrjeteve sociale, dhe për ju nuk krijohet asnjë profil. Shkronjat, fotot dhe kodi vijnë të gjitha nga kjo faqe.",
          "Faqja mbahet në GitHub Pages, shërbim i GitHub, Inc. në SHBA. Për siguri, GitHub e regjistron adresën IP të çdo vizitori. Unë nuk i shoh ato regjistrime. Si i trajton ai, e shpjegon {github}.",
          "Arsyeja ligjore është interesi legjitim: që faqja të jetë online dhe e sigurt (neni 5, paragrafi 1.6 i Ligjit Nr. 06/L-082 për Mbrojtjen e të Dhënave Personale).",
        ],
      },
      {
        id: "cookies",
        title: "Cookies.",
        short: "Nuk ka, prandaj nuk ka as njoftim për t’u mbyllur.",
        body: ["Shfletuesi juaj ruan deri në tri shënime të vogla, që faqja të hapet ashtu siç e keni lënë. Ato mbeten në pajisjen tuaj, nuk i merr askush tjetër dhe mund t’i fshini këtu."],
      },
      {
        id: "email",
        title: "Kur më shkruani.",
        short: "Atë që dërgoni e përdor për t’ju përgjigjur.",
        body: [
          "Kur më shkruani me email, marr adresën tuaj, emrin nëse e jepni dhe atë që shkruani ose bashkëngjitni. I përdor për t’ju përgjigjur, për ta përgatitur ofertën dhe për ta bërë punën për të cilën merremi vesh.",
          "Butonat në këtë faqe vetëm e hapin emailin tuaj me disa fjalë të shkruara. Asgjë nuk dërgohet pa e shtypur ju dërgimin. Nuk jeni të detyruar të më jepni asgjë, por pa një adresë nuk mund t’ju përgjigjem.",
          "Arsyeja ligjore është kontrata mes nesh ose hapat që i kërkoni para saj (neni 5, paragrafi 1.2). Për mesazhet e tjera është interesi im legjitim për t’ju përgjigjur (paragrafi 1.6). Asnjë vendim për ju nuk merret automatikisht dhe nuk dërgoj reklama që nuk i keni kërkuar.",
        ],
      },
      {
        id: "others",
        title: "Kush tjetër i sheh.",
        short: "Të dhënat tuaja nuk i shes dhe nuk i jap për reklama.",
        body: [
          "Emaili im kalon nëpër tri shërbime: Cloudflare e pranon dhe e ruan, Resend i dërgon përgjigjet e mia, kurse Google e mban një kopje në Gmail. Nëse punojmë bashkë, shërbimet që i duhen projektit tuaj (hostimi, domeni, Instagrami) marrin vetëm aq sa u duhet.",
          "Disa prej tyre janë jashtë Kosovës, kryesisht në BE dhe në SHBA. Kur Agjencia nuk ka vendim përshtatshmërie për një vend, të dhënat shkojnë atje vetëm kur kjo duhet për t’ju përgjigjur ose për ta bërë punën që keni kërkuar.",
          "Nëse më shkruani në Instagram, aty vlen edhe {meta}. Nëse e kërkon ligji, mund të më duhet t’ia jap të dhënat një autoriteti.",
        ],
      },
      {
        id: "keep",
        title: "Sa kohë qëndrojnë.",
        short: "Për aq kohë sa ka arsye.",
        body: ["Nëse biseda nuk çon në punë, e fshij brenda 12 muajve nga mesazhi i fundit. Nëse punojmë bashkë, emailat dhe skedarët i ruaj sa zgjat puna, kurse faturat aq sa e kërkon ligji për tatimet."],
      },
      {
        id: "rights",
        title: "Të drejtat tuaja.",
        short: "Kërkoni, dhe jua tregoj, i korrigjoj ose i fshij.",
        body: [
          "Shkruani te {mail} dhe përgjigjen e keni brenda një muaji, pa pagesë. Nëse keni dhënë pëlqimin për diçka, mund ta tërhiqni në çdo kohë.",
          "Nëse mendoni se kam gabuar, mund të paraqisni ankesë te {agency}. Nëse jetoni në BE, mund t’i drejtoheni edhe autoritetit të vendit tuaj.",
        ],
      },
      {
        id: "changes",
        title: "Ndryshimet.",
        short: "Kur ndryshon kjo faqe, ndryshon edhe data.",
        body: ["Nëse ndryshon diçka e rëndësishme derisa punojmë bashkë, ju njoftoj me email."],
      },
    ],
  },
  terms: {
    title: "Kushtet",
    lead: "Si punojmë bashkë dhe çfarë mund të prisni, me fjalë të thjeshta.",
    sections: [
      {
        id: "scope",
        title: "Për çfarë vlejnë.",
        short: "Për këtë faqe dhe për punën që bëjmë bashkë.",
        body: ["Duke e përdorur devart.build, i pranoni këto kushte. Për një projekt, së pari vlen oferta që keni pranuar. Këto kushte plotësojnë atë që nuk e thotë ajo."],
      },
      {
        id: "quote",
        title: "Oferta.",
        short: "Një çmim fiks, para se të nisë puna.",
        body: [
          "Asgjë në këtë faqe nuk është ofertë detyruese, as paketat. Pasi të flasim, merrni një ofertë me shkrim: çfarë përfshihet, sa kushton, sa kushton pastaj në muaj ose në vit dhe kur do të jetë gati.",
          "Marrëveshja nis kur e pranoni ofertën me shkrim. Mjafton një email. Nëse më vonë doni diçka që nuk është në të, së pari e merrni çmimin për të.",
        ],
      },
      {
        id: "payment",
        title: "Pagesa.",
        short: "Paguani aq sa thotë oferta, kur e thotë ajo.",
        body: ["Në ofertë shkruhen shumat, valuta, tatimi nëse ka dhe datat. Nëse pagesa vonohet, mund ta ndal punën ose mirëmbajtjen derisa të arrijë. Para se ta bëj këtë, ju shkruaj."],
      },
      {
        id: "you",
        title: "Çfarë më duhet nga ju.",
        short: "Tekste, foto dhe përgjigje me kohë.",
        body: ["Afatet në ofertë vlejnë kur i kam këto. Dërgoni vetëm gjëra që keni të drejtë t’i përdorni: tekste, foto, logo dhe muzikë. Nëse dikush tjetër ka të drejta mbi to, këtë duhet ta zgjidhni ju."],
      },
      {
        id: "ownership",
        title: "Kujt i takon.",
        short: "Pasi paguhet, është e juaja.",
        body: [
          "Pas pagesës së plotë, dizajni, tekstet dhe kodi i bërë për ju ju takojnë juve, bashkë me domenin dhe llogaritë tuaja. Gjërat e bëra nga të tjerët, si fontet, fotot e blera dhe kodi me burim të hapur, i mbajnë licencat e veta.",
          "Punën e përfunduar mund ta tregoj në këtë faqe dhe në Instagram. Nëse nuk dëshironi, më thoni.",
        ],
      },
      {
        id: "stopping",
        title: "Kur doni të ndaleni.",
        short: "Mund të largoheni, dhe faqja vjen me ju.",
        body: ["Paketa zgjat sa shkruan në ofertë dhe secili prej nesh mund ta ndërpresë me shkrim në fund të asaj periudhe. Paguani për punën e bërë deri atëherë dhe i merrni skedarët dhe qasjet."],
      },
      {
        id: "promises",
        title: "Çfarë nuk mund të premtoj.",
        short: "Punë me kujdes, po. Numra, jo.",
        body: ["Askush nuk mund t’ju garantojë me ndershmëri vendin në Google, ndjekës ose shitje. Hostimi, domeni, Instagrami dhe shërbimet e tjera u takojnë kompanive të tjera, me rregullat dhe ndërprerjet e tyre. Për to nuk përgjigjem unë, por ju ndihmoj ta zgjidhni."],
      },
      {
        id: "problems",
        title: "Nëse diçka nuk shkon.",
        short: "Më thoni mua së pari. Atë që e kam ndërtuar, e rregulloj.",
        body: [
          "Nëse diçka nuk punon ashtu siç shkruan në ofertë, shkruani te {mail} dhe e rregulloj.",
          "Përtej kësaj, përgjigjem vetëm për dëmin e drejtpërdrejtë që e kam shkaktuar unë, deri në shumën që keni paguar për atë punë. Kjo nuk i kufizon të drejtat që jua jep ligji, as përgjegjësinë që ligji nuk lejon të kufizohet, si për dëmin me qëllim ose nga pakujdesia e rëndë.",
        ],
      },
      {
        id: "website",
        title: "Kjo faqe.",
        short: "Shikojeni lirisht, por ju lutem mos e kopjoni.",
        body: [
          "Dizajni, tekstet dhe kodi i kësaj faqeje i takojnë devart. Emrat, logot dhe pamjet e webfaqeve të klientëve u takojnë klientëve dhe shfaqen me lejen e tyre. Emrat e produkteve të tjera u takojnë pronarëve të vet.",
          "Esenca, dyqani i parfumeve te paketat, është i sajuar. Lidhjet për webfaqe të tjera çojnë në vende që nuk i kontrolloj unë.",
        ],
      },
      {
        id: "law",
        title: "Ligji.",
        short: "Ligji i Kosovës, por së pari flasim.",
        body: ["Për këto kushte vlen ligji i Republikës së Kosovës. Nëse nuk pajtohemi, së pari mundohemi ta zgjidhim me bisedë. Nëse nuk arrijmë, vendosin gjykatat në Kosovë. Nëse jeni konsumator, e ruani mbrojtjen që jua jep ligji i vendit tuaj."],
      },
      {
        id: "changes",
        title: "Ndryshimet.",
        short: "Kur ndryshojnë kushtet, ndryshon edhe data.",
        body: ["Për punën e dakorduar më herët vlen versioni i asaj dite."],
      },
    ],
  },
};

export const legal: Record<Lang, Legal> = { en, sq };
