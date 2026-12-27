import type { Localized } from "./services";

/** [title, description] for each language. */
type Text = Localized<[string, string]>;

/** Categories added so that every category of section 7 of the brief exists. */
export const NEW_INVITATION_CATEGORIES: Array<{
  slug: string;
  order: number;
  text: Text;
}> = [
  {
    slug: "birthday",
    order: 9,
    text: {
      en: ["Birthday", "Warm invitations for children and adults."],
      am: ["ልደት", "ለልጆች እና ለአዋቂዎች የልደት በዓል የጥሪ ካርዶች።"],
      om: ["Guyyaa Dhalootaa", "Waamicha ijoollee fi ga'eessotaaf."],
    },
  },
  {
    slug: "graduation",
    order: 10,
    text: {
      en: [
        "Graduation",
        "Invitations that honour the graduate and the family.",
      ],
      am: ["ምረቃ", "ተመራቂውን እና ቤተሰቡን የሚያከብሩ የጥሪ ካርዶች።"],
      om: ["Eebba", "Waamicha eebbifamaa fi maatii isaa kabaju."],
    },
  },
  {
    slug: "religious-celebration",
    order: 11,
    text: {
      en: [
        "Religious Celebration",
        "Respectful invitations for saints' days and other celebrations of faith.",
      ],
      am: ["ሃይማኖታዊ በዓል", "ለቅዱሳን በዓላት እና ለሌሎች የእምነት በዓላት የጥሪ ካርዶች።"],
      om: [
        "Ayyaana Amantii",
        "Waamicha kabajamaa guyyaa qulqullootaa fi ayyaana amantii biroof.",
      ],
    },
  },
  {
    slug: "corporate-event",
    order: 12,
    text: {
      en: [
        "Corporate Event",
        "Clear, formal invitations for companies and institutions.",
      ],
      am: ["የድርጅት ዝግጅት", "ለድርጅቶች እና ለተቋማት ግልጽ እና መደበኛ የጥሪ ካርዶች።"],
      om: [
        "Qophii Dhaabbataa",
        "Waamicha ifaa fi idilee dhaabbilee fi waajjiraaleef.",
      ],
    },
  },
];

type Theme = "ivory-wine" | "espresso-gold" | "wine-ivory";
type Variant = "editorial-framed" | "split-portrait" | "ceremonial-arch";

/** One starting design for each category that had none. */
export const NEW_INVITATION_TEMPLATES: Array<{
  category: string;
  slug: string;
  order: number;
  theme: Theme;
  variant: Variant;
  showChurch: boolean;
  tags: string[];
  text: Text;
}> = [
  {
    category: "melsi-post-wedding",
    slug: "melsi-family-table",
    order: 5,
    theme: "wine-ivory",
    variant: "editorial-framed",
    showChurch: false,
    tags: ["Family", "Royal Wine"],
    text: {
      en: ["Melsi Family Table", "A warm wine-red invitation to the Melsi."],
      am: ["የመልስ ማዕድ ጥሪ", "ለመልስ በዓል የተዘጋጀ ሞቅ ያለ የጥሪ ካርድ።"],
      om: ["Waamicha Minjaala Melsii", "Waamicha ho'aa ayyaana Melsiif."],
    },
  },
  {
    category: "mahiber-tsige",
    slug: "mahiber-gathering-card",
    order: 6,
    theme: "ivory-wine",
    variant: "editorial-framed",
    showChurch: true,
    tags: ["Simple", "Warm Ivory"],
    text: {
      en: ["Mahiber Gathering Card", "A simple card for Mahiber members."],
      am: ["የማኅበር ጥሪ", "ለማኅበር አባላት የተዘጋጀ ቀላል የጥሪ ካርድ።"],
      om: ["Waamicha Mahiber", "Waamicha salphaa miseensota Mahiberiif."],
    },
  },
  {
    category: "memorial-tezkar",
    slug: "quiet-memorial-notice",
    order: 7,
    theme: "espresso-gold",
    variant: "editorial-framed",
    showChurch: true,
    tags: ["Quiet", "Dark"],
    text: {
      en: ["Quiet Memorial Notice", "A calm notice for a memorial prayer."],
      am: ["የመታሰቢያ ማስታወቂያ", "ለመታሰቢያ ጸሎት የተዘጋጀ የተረጋጋ ማስታወቂያ።"],
      om: ["Beeksisa Yaadannoo", "Beeksisa callisaa kadhannaa yaadannoof."],
    },
  },
  {
    category: "family-anniversary",
    slug: "golden-anniversary-card",
    order: 8,
    theme: "espresso-gold",
    variant: "split-portrait",
    showChurch: false,
    tags: ["Antique Gold", "Portrait"],
    text: {
      en: [
        "Golden Anniversary Card",
        "A dark card with gold lines for wedding and family anniversaries.",
      ],
      am: ["የዓመታዊ በዓል ጥሪ", "ለጋብቻ እና ለቤተሰብ ዓመታዊ በዓላት የተዘጋጀ ካርድ።"],
      om: [
        "Waamicha Ayyaana Waggaa",
        "Waamicha ayyaana waggaa gaa'elaa fi maatii.",
      ],
    },
  },
  {
    category: "church-fundraiser-feast",
    slug: "parish-feast-card",
    order: 9,
    theme: "ivory-wine",
    variant: "ceremonial-arch",
    showChurch: true,
    tags: ["Community", "Warm Ivory"],
    text: {
      en: ["Parish Feast Card", "For parish feasts and community days."],
      am: ["የአጥቢያ በዓል ጥሪ", "ለአጥቢያ በዓላት እና ለማኅበረሰብ ቀናት።"],
      om: [
        "Waamicha Ayyaana Mana Kiristaanaa",
        "Ayyaana mana kiristaanaa fi guyyaa hawaasaatiif.",
      ],
    },
  },
  {
    category: "birthday",
    slug: "birthday-portrait-card",
    order: 10,
    theme: "wine-ivory",
    variant: "split-portrait",
    showChurch: false,
    tags: ["Portrait", "Family"],
    text: {
      en: ["Birthday Portrait Card", "A cheerful card with room for a photo."],
      am: ["የልደት ጥሪ", "ለፎቶ ቦታ ያለው አስደሳች የጥሪ ካርድ።"],
      om: [
        "Waamicha Guyyaa Dhalootaa",
        "Waamicha gammachuu bakka suuraa qabu.",
      ],
    },
  },
  {
    category: "graduation",
    slug: "graduation-honour-card",
    order: 11,
    theme: "espresso-gold",
    variant: "editorial-framed",
    showChurch: false,
    tags: ["Formal", "Antique Gold"],
    text: {
      en: ["Graduation Honour Card", "A formal card to honour a graduate."],
      am: ["የምረቃ ጥሪ", "ተመራቂን ለማክበር የተዘጋጀ መደበኛ የጥሪ ካርድ።"],
      om: ["Waamicha Eebbaa", "Waamicha idilee eebbifamaa kabajuuf."],
    },
  },
  {
    category: "religious-celebration",
    slug: "saints-day-card",
    order: 12,
    theme: "ivory-wine",
    variant: "ceremonial-arch",
    showChurch: true,
    tags: ["Church", "Warm Ivory"],
    text: {
      en: ["Saint's Day Card", "For celebrations on the day of a saint."],
      am: ["የቅዱሳን በዓል ጥሪ", "በቅዱሳን ቀን ለሚከበሩ በዓላት።"],
      om: ["Waamicha Guyyaa Qulqullootaa", "Ayyaana guyyaa qulqullootaatiif."],
    },
  },
  {
    category: "corporate-event",
    slug: "formal-event-card",
    order: 13,
    theme: "wine-ivory",
    variant: "editorial-framed",
    showChurch: false,
    tags: ["Formal", "Institution"],
    text: {
      en: ["Formal Event Card", "A clear card for official occasions."],
      am: ["መደበኛ የዝግጅት ጥሪ", "ለይፋዊ ዝግጅቶች ግልጽ የጥሪ ካርድ።"],
      om: ["Waamicha Qophii Idilee", "Waamicha ifaa qophii idileetiif."],
    },
  },
];
