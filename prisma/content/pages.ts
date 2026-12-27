import type { Localized } from "./services";

/**
 * Pages managed in Admin → Pages. Pages without `html` use the built-in
 * sections of the website; staff can add their own text at any time.
 */
export const PAGE_TITLES: Array<{ key: string; title: Localized<string> }> = [
  { key: "home", title: { en: "Home", am: "መነሻ", om: "Fuula Duraa" } },
  { key: "about", title: { en: "About Us", am: "ስለ እኛ", om: "Waa'ee Keenya" } },
  {
    key: "services",
    title: { en: "Our Services", am: "አገልግሎቶቻችን", om: "Tajaajila Keenya" },
  },
  { key: "weddings", title: { en: "Weddings", am: "ሠርጎች", om: "Cidha" } },
  {
    key: "orthodox-celebrations",
    title: {
      en: "Orthodox Celebrations",
      am: "የኦርቶዶክስ በዓላት",
      om: "Ayyaanota Ortodoksii",
    },
  },
  {
    key: "portfolio",
    title: { en: "Our Portfolio", am: "ሥራዎቻችን", om: "Hojiiwwan Keenya" },
  },
  {
    key: "invitations",
    title: {
      en: "Digital Invitations",
      am: "ዲጂታል ጥሪዎች",
      om: "Waamicha Dijitaalaa",
    },
  },
  {
    key: "resources",
    title: { en: "Resources", am: "መረጃዎች", om: "Qabeenya Odeeffannoo" },
  },
  {
    key: "contact",
    title: { en: "Contact Us", am: "ያግኙን", om: "Nu Qunnamaa" },
  },
  {
    key: "privacy",
    title: {
      en: "Privacy Policy",
      am: "የግላዊነት ፖሊሲ",
      om: "Imaammata Mateenyaa",
    },
  },
  {
    key: "terms",
    title: {
      en: "Terms of Service",
      am: "የአገልግሎት ውሎች",
      om: "Haalawwan Tajaajilaa",
    },
  },
];

type Section = [heading: string, ...paragraphs: string[]];
const toHtml = (sections: Section[]) =>
  sections
    .map(
      ([h, ...ps]) => `<h2>${h}</h2>${ps.map((p) => `<p>${p}</p>`).join("")}`
    )
    .join("");

/** Describes what the website really does. Needs a legal review before launch. */
const privacy: Localized<Section[]> = {
  en: [
    [
      "What we collect",
      "When you send a consultation request, we store your name, email address, phone number and the event details that you write.",
      "When you order a digital invitation, we also store your chosen design, languages, notes and the files you upload.",
      "When a guest answers an invitation, we store the name, the answer, the number of guests and any message or contact detail the guest adds.",
    ],
    [
      "Why we use it",
      "We use this information to answer you, to plan your event and to show RSVP answers to the hosts. We do not sell it.",
    ],
    [
      "Protection against misuse",
      "Our forms use Cloudflare Turnstile to stop automated messages. We store the IP address only in a scrambled (hashed) form.",
    ],
    [
      "Cookies and statistics",
      "The website stores your language and your cookie choice. Google Analytics starts only if you accept it. You can change your choice with “Cookie Settings” at the bottom of the page.",
    ],
    [
      "Service providers",
      "Technical providers process data for us: hosting, email delivery (Resend) and image storage (Cloudinary). If you open WhatsApp or Google Maps from our website, the rules of those services apply.",
    ],
    [
      "Photographs",
      "We publish photographs of an event only with the permission of the client.",
    ],
    [
      "Your choices",
      "You can ask us to show, correct or delete your information. Write to us through the contact page. We keep your information only as long as we need it for your event or as the law requires.",
    ],
  ],
  am: [
    [
      "የምንሰበስበው መረጃ",
      "የምክክር ጥያቄ ሲልኩ ስምዎን፣ የኢሜይል አድራሻዎን፣ ስልክ ቁጥርዎን እና የጻፉትን የዝግጅት ዝርዝር እናስቀምጣለን።",
      "ዲጂታል ጥሪ ሲያዝዙ የመረጡትን ንድፍ፣ ቋንቋዎች፣ ማስታወሻዎች እና የላኳቸውን ፋይሎችም እናስቀምጣለን።",
      "እንግዳ ለጥሪ ምላሽ ሲሰጥ ስሙን፣ ምላሹን፣ የእንግዶችን ብዛት እንዲሁም የጨመረውን መልእክት ወይም የመገናኛ መረጃ እናስቀምጣለን።",
    ],
    [
      "ለምን እንጠቀምበታለን",
      "ይህን መረጃ የምንጠቀመው ለእርስዎ መልስ ለመስጠት፣ ዝግጅትዎን ለማቀድ እና የመገኘት ምላሾችን ለአስተናጋጆቹ ለማሳየት ነው። መረጃውን አንሸጥም።",
    ],
    [
      "አላግባብ ከመጠቀም ጥበቃ",
      "ቅጾቻችን ራስ-ሰር መልእክቶችን ለማስቆም Cloudflare Turnstile ይጠቀማሉ። የIP አድራሻን የምናስቀምጠው በተመሰጠረ (hashed) መልክ ብቻ ነው።",
    ],
    [
      "ኩኪዎች እና ስታቲስቲክስ",
      "ድረ ገጹ የመረጡትን ቋንቋ እና የኩኪ ምርጫዎን ያስቀምጣል። Google Analytics የሚጀምረው እርስዎ ከተቀበሉ ብቻ ነው። ምርጫዎን በገጹ ግርጌ በሚገኘው “የኩኪ ቅንብሮች” መቀየር ይችላሉ።",
    ],
    [
      "አገልግሎት ሰጪዎች",
      "የቴክኒክ አገልግሎት ሰጪዎች ለእኛ መረጃ ያቀናብራሉ፦ የድረ ገጽ ማስተናገጃ፣ ኢሜይል መላኪያ (Resend) እና የምስል ማስቀመጫ (Cloudinary)። ከድረ ገጻችን WhatsApp ወይም Google Maps ሲከፍቱ የእነዚያ አገልግሎቶች ደንቦች ይሠራሉ።",
    ],
    ["ፎቶግራፎች", "የዝግጅት ፎቶዎችን የምናትመው በደንበኛው ፈቃድ ብቻ ነው።"],
    [
      "የእርስዎ ምርጫዎች",
      "መረጃዎን እንድናሳይዎት፣ እንድናርም ወይም እንድንሰርዝ መጠየቅ ይችላሉ። በመገናኛ ገጹ በኩል ይጻፉልን። መረጃዎን የምናቆየው ለዝግጅትዎ እስከሚያስፈልግ ወይም ሕግ እስከሚጠይቀው ጊዜ ብቻ ነው።",
    ],
  ],
  om: [
    [
      "Odeeffannoo sassaabnu",
      "Yeroo gaaffii marii ergitan maqaa, teessoo imeelii, lakkoofsa bilbilaa fi ibsa qophii barreessitan ni kuufna.",
      "Yeroo waamicha dijitaalaa ajajjan saxaxa filattan, afaanota, yaadannoo fi faayiloota ergitan illee ni kuufna.",
      "Yeroo keessummaan waamichaaf deebii kennu maqaa, deebii, baay'ina keessummootaa, akkasumas ergaa yookaan qunnamtii inni dabalate ni kuufna.",
    ],
    [
      "Maaliif itti fayyadamna",
      "Odeeffannoo kana isiniif deebisuuf, qophii keessan karoorsuu fi deebii RSVP warra qopheessaniif agarsiisuuf fayyadamna. Hin gurgurru.",
    ],
    [
      "Eegumsa fayyadama dogoggoraa irraa",
      "Unkaaleen keenya ergaa ofumaan ergamu dhaabuuf Cloudflare Turnstile fayyadamu. Teessoo IP bifa dhokfameen (hashed) qofa kuufna.",
    ],
    [
      "Kukii fi istaatistiksii",
      "Marsariitiin kun afaan keessanii fi filannoo kukii keessan ni kuusa. Google Analytics kan jalqabu yoo isin fudhattan qofa. Filannoo keessan “Qindaa'ina Kukii” jala fuulaa jiruun jijjiiruu dandeessu.",
    ],
    [
      "Dhiyeessitoota tajaajilaa",
      "Dhiyeessitoonni teeknikaa odeeffannoo nuuf adeemsisu: keessummeessaa marsariitii, ergaa imeelii (Resend) fi kuusaa suuraa (Cloudinary). Marsariitii keenya irraa WhatsApp yookaan Google Maps yoo bantan seerri tajaajila sanaa hojjeta.",
    ],
    ["Suuraawwan", "Suuraa qophii kan maxxansinu hayyama maamilaatiin qofa."],
    [
      "Filannoo keessan",
      "Odeeffannoo keessan akka isinitti agarsiisnu, sirreessinu yookaan haqnu gaafachuu dandeessu. Karaa fuula qunnamtii nuuf barreessaa. Odeeffannoo keessan hanga qophii keessaniif barbaachisu yookaan seerri gaafatu qofa tursina.",
    ],
  ],
};

const terms: Localized<Section[]> = {
  en: [
    [
      "About these terms",
      "These terms apply when you use this website and our digital invitations. Event planning work is agreed separately in writing.",
    ],
    [
      "Requests and agreements",
      "Sending a form is a request, not a booking. An agreement starts only when both sides confirm the scope, the date and the cost in writing.",
    ],
    [
      "Digital invitations",
      "You are responsible for the names, dates, places and photographs you give us, and for permission to use them. Please check the invitation before you share it.",
      "Anyone who has the link can open the invitation. Share it only with your guests.",
    ],
    [
      "Photographs and testimonials",
      "We show your event, your photographs or your words only after you have given permission. You can ask us to remove them.",
    ],
    [
      "Church ceremonies",
      "Decisions about church services belong to the parish and its clergy. Information on this website does not replace their guidance.",
    ],
    [
      "Content of this website",
      "The name, logo, designs and texts belong to SEPHÉLIA or are used with permission. Please ask before you copy them.",
    ],
    ["Changes", "We may update these terms. The version on this page applies."],
  ],
  am: [
    [
      "ስለ እነዚህ ውሎች",
      "እነዚህ ውሎች ይህን ድረ ገጽ እና ዲጂታል ጥሪዎቻችንን ሲጠቀሙ ይሠራሉ። የዝግጅት ሥራ በተለየ የጽሑፍ ስምምነት ይወሰናል።",
    ],
    [
      "ጥያቄዎች እና ስምምነቶች",
      "ቅጽ መላክ ጥያቄ እንጂ ቦታ ማስያዝ አይደለም። ስምምነት የሚጀምረው ሁለቱም ወገኖች የሥራውን ስፋት፣ ቀኑን እና ዋጋውን በጽሑፍ ሲያረጋግጡ ብቻ ነው።",
    ],
    [
      "ዲጂታል ጥሪዎች",
      "ለሚሰጡን ስሞች፣ ቀኖች፣ ቦታዎች እና ፎቶዎች እንዲሁም ለመጠቀሚያ ፈቃዳቸው ኃላፊነቱ የእርስዎ ነው። ጥሪውን ከማካፈልዎ በፊት እባክዎ ያረጋግጡ።",
      "አገናኙ ያለው ማንኛውም ሰው ጥሪውን መክፈት ይችላል። ለእንግዶችዎ ብቻ ያካፍሉ።",
    ],
    [
      "ፎቶዎች እና ምስክርነቶች",
      "ዝግጅትዎን፣ ፎቶዎችዎን ወይም ቃልዎን የምናሳየው ፈቃድ ከሰጡ በኋላ ብቻ ነው። እንድናነሳቸው መጠየቅ ይችላሉ።",
    ],
    [
      "የቤተክርስቲያን ሥርዓቶች",
      "ስለ ቤተክርስቲያን አገልግሎት የሚወስኑት አጥቢያው እና ካህናቱ ናቸው። በዚህ ድረ ገጽ ያለው መረጃ መመሪያቸውን አይተካም።",
    ],
    [
      "የድረ ገጹ ይዘት",
      "ስሙ፣ አርማው፣ ንድፎቹ እና ጽሑፎቹ የሴፌሊያ ናቸው ወይም በፈቃድ የተወሰዱ ናቸው። ከመቅዳትዎ በፊት እባክዎ ይጠይቁ።",
    ],
    ["ለውጦች", "እነዚህን ውሎች ልናሻሽል እንችላለን። በዚህ ገጽ ያለው ቅጂ ይሠራል።"],
  ],
  om: [
    [
      "Waa'ee waliigaltee kanaa",
      "Waliigalteen kun yeroo marsariitii kanaa fi waamicha dijitaalaa keenya fayyadamtan hojjeta. Hojiin qophii waliigaltee barreeffamaa addaatiin murtaa'a.",
    ],
    [
      "Gaaffii fi waliigaltee",
      "Unka erguun gaaffii malee qabannaa miti. Waliigalteen kan jalqabu gareen lamaan bal'ina hojii, guyyaa fi gatii barreeffamaan yoo mirkaneessan qofa.",
    ],
    [
      "Waamicha dijitaalaa",
      "Maqaa, guyyaa, bakkaa fi suuraa nuuf kennitaniif, akkasumas hayyama itti fayyadamaaf itti gaafatamummaan kan keessani. Osoo hin qoodin dura waamicha mirkaneeffadhaa.",
      "Namni geessituu qabu hundi waamicha banuu danda'a. Keessummoota keessan qofaaf qoodaa.",
    ],
    [
      "Suuraa fi ragaa maamilaa",
      "Qophii, suuraa yookaan jecha keessan kan agarsiifnu erga hayyama kennitanii qofa. Akka kaafnu gaafachuu dandeessu.",
    ],
    [
      "Sirna mana kiristaanaa",
      "Tajaajila mana kiristaanaa irratti kan murteessu mana kiristaanaa fi luboota isaati. Odeeffannoon marsariitii kanaa qajeelfama isaanii bakka hin bu'u.",
    ],
    [
      "Qabiyyee marsariitii kanaa",
      "Maqaan, mallattoon, saxaxnii fi barreeffamni kan SEPHÉLIA yookaan hayyamaan kan fayyadamamedha. Garagalchuun dura nu gaafadhaa.",
    ],
    [
      "Jijjiirama",
      "Waliigaltee kana haaromsuu dandeenya. Kan fuula kana irra jiru hojjeta.",
    ],
  ],
};

const localize = (src: Localized<Section[]>): Localized<string> => ({
  en: toHtml(src.en),
  am: toHtml(src.am),
  om: toHtml(src.om),
});

export const PAGE_HTML: Record<string, Localized<string>> = {
  privacy: localize(privacy),
  terms: localize(terms),
};
