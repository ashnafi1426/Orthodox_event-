import { z } from "zod";
import type { AppLocale } from "@/modules/i18n/routing";

export const invitationThemeSchema = z.enum([
  "ivory-wine",
  "espresso-gold",
  "wine-ivory",
]);

export type InvitationThemeToken = z.infer<typeof invitationThemeSchema>;

export const invitationLayoutVariantSchema = z.enum([
  "editorial-framed",
  "split-portrait",
  "ceremonial-arch",
]);

export type InvitationLayoutVariant = z.infer<
  typeof invitationLayoutVariantSchema
>;

export const invitationSlotsSchema = z.object({
  showNames: z.boolean().default(true),
  showDateTime: z.boolean().default(true),
  showChurch: z.boolean().default(true),
  showVenue: z.boolean().default(true),
  showMapLink: z.boolean().default(true),
  showPhotos: z.boolean().default(true),
  maxPhotos: z.number().int().min(0).max(3).default(1),
  showMessage: z.boolean().default(true),
  showRsvpSection: z.boolean().default(true),
});

export const invitationLayoutConfigSchema = z.object({
  version: z.literal(1).default(1),
  theme: invitationThemeSchema.default("ivory-wine"),
  layoutVariant: invitationLayoutVariantSchema.default("editorial-framed"),
  headerEyebrow: z.string().max(120).optional(),
  rsvpHeading: z.string().max(120).optional(),
  slots: invitationSlotsSchema.default({
    showNames: true,
    showDateTime: true,
    showChurch: true,
    showVenue: true,
    showMapLink: true,
    showPhotos: true,
    maxPhotos: 1,
    showMessage: true,
    showRsvpSection: true,
  }),
});

export type InvitationLayoutConfig = z.infer<
  typeof invitationLayoutConfigSchema
>;

export const DEFAULT_LAYOUT_CONFIG: InvitationLayoutConfig = {
  version: 1,
  theme: "ivory-wine",
  layoutVariant: "editorial-framed",
  slots: {
    showNames: true,
    showDateTime: true,
    showChurch: true,
    showVenue: true,
    showMapLink: true,
    showPhotos: true,
    maxPhotos: 1,
    showMessage: true,
    showRsvpSection: true,
  },
};

export function parseLayoutConfig(raw: unknown): InvitationLayoutConfig {
  const parsed = invitationLayoutConfigSchema.safeParse(raw);
  if (parsed.success) {
    return parsed.data;
  }
  return DEFAULT_LAYOUT_CONFIG;
}

export interface InvitationRenderData {
  names: string;
  date: string;
  ethiopianDateNote?: string;
  time?: string;
  church?: string;
  venue?: string;
  mapUrl?: string;
  lat?: string;
  lng?: string;
  message?: string;
  photos?: string[];
  enabledLocales?: AppLocale[];
  ownerEmail?: string;
  notifyOwnerOnRsvp?: boolean;
}

/** Example names and message for each kind of event: [names, message]. */
const SAMPLE_TEXT: Record<string, Record<AppLocale, [string, string]>> = {
  "melsi-post-wedding": {
    en: [
      "Dawit & Sara [Sample]",
      "Please join our families at the table for our Melsi.",
    ],
    am: ["ዳዊት እና ሳራ [ናሙና]", "በመልሳችን ላይ ከቤተሰቦቻችን ጋር እንዲገኙ በአክብሮት እንጋብዝዎታለን።"],
    om: [
      "Daawit fi Saaraa [Fakkeenya]",
      "Melsii keenya irratti maatii keenya waliin akka argamtan kabajaan isin affeerra.",
    ],
  },
  "mahiber-tsige": {
    en: [
      "Mahiber Gathering [Sample]",
      "We invite our members to gather for prayer and fellowship.",
    ],
    am: ["የማኅበር ስብሰባ [ናሙና]", "አባሎቻችን ለጸሎት እና ለኅብረት እንዲገኙ እንጋብዛለን።"],
    om: [
      "Walga'ii Mahiber [Fakkeenya]",
      "Miseensonni keenya kadhannaa fi tokkummaaf akka argaman ni affeerra.",
    ],
  },
  "memorial-tezkar": {
    en: [
      "In Memory of Abebe [Sample]",
      "We ask you to join our family in prayer and remembrance.",
    ],
    am: [
      "የአበበ መታሰቢያ [ናሙና]",
      "በጸሎት እና በመታሰቢያው ከቤተሰባችን ጋር እንዲገኙ በአክብሮት እንጠይቃለን።",
    ],
    om: [
      "Yaadannoo Ababaa [Fakkeenya]",
      "Kadhannaa fi yaadannoo irratti maatii keenya waliin akka argamtan kabajaan isin gaafanna.",
    ],
  },
  "engagement-shimglena": {
    en: [
      "Dawit & Sara [Sample]",
      "Our families invite you to share in the blessing of our engagement.",
    ],
    am: ["ዳዊት እና ሳራ [ናሙና]", "በእጮኝነታችን ምርቃት ላይ እንዲገኙ ቤተሰቦቻችን በአክብሮት ይጋብዝዎታል።"],
    om: [
      "Daawit fi Saaraa [Fakkeenya]",
      "Eebba kaadhimummaa keenyaa irratti akka argamtan maatiin keenya kabajaan isin affeeru.",
    ],
  },
  "family-anniversary": {
    en: [
      "Abebe & Hirut [Sample]",
      "Please celebrate our wedding anniversary with us and our family.",
    ],
    am: [
      "አበበ እና ሂሩት [ናሙና]",
      "የጋብቻችንን ዓመታዊ በዓል ከእኛ እና ከቤተሰባችን ጋር እንዲያከብሩ እንጋብዝዎታለን።",
    ],
    om: [
      "Ababaa fi Hiruut [Fakkeenya]",
      "Ayyaana waggaa gaa'ela keenyaa nu fi maatii keenya waliin akka kabajjan isin affeerra.",
    ],
  },
  "church-fundraiser-feast": {
    en: [
      "Parish Feast Day [Sample]",
      "Our parish invites you to celebrate and share a meal together.",
    ],
    am: ["የአጥቢያ በዓል [ናሙና]", "አጥቢያችን በዓሉን አብረው እንዲያከብሩ እና ማዕድ እንዲካፈሉ ይጋብዝዎታል።"],
    om: [
      "Ayyaana Mana Kiristaanaa [Fakkeenya]",
      "Manni kiristaanaa keenya akka waliin kabajjanii fi nyaata qooddattan isin affeera.",
    ],
  },
  birthday: {
    en: [
      "Meron's Birthday [Sample]",
      "Come and celebrate a joyful day with our family.",
    ],
    am: ["የሜሮን ልደት [ናሙና]", "ይህን አስደሳች ቀን ከቤተሰባችን ጋር እንዲያከብሩ እንጋብዝዎታለን።"],
    om: [
      "Guyyaa Dhaloota Meeroon [Fakkeenya]",
      "Guyyaa gammachuu kana maatii keenya waliin akka kabajjan isin affeerra.",
    ],
  },
  graduation: {
    en: [
      "Meron's Graduation [Sample]",
      "With thankful hearts, we invite you to celebrate this achievement.",
    ],
    am: ["የሜሮን ምረቃ [ናሙና]", "በምስጋና ይህን ስኬት አብረውን እንዲያከብሩ እንጋብዝዎታለን።"],
    om: [
      "Eebba Meeroon [Fakkeenya]",
      "Galata guddaadhaan milkaa'ina kana nu waliin akka kabajjan isin affeerra.",
    ],
  },
  "religious-celebration": {
    en: [
      "Saint's Day Celebration [Sample]",
      "We invite you to join us in prayer and celebration.",
    ],
    am: ["የቅዱሳን ቀን በዓል [ናሙና]", "በጸሎት እና በበዓሉ ከእኛ ጋር እንዲገኙ በአክብሮት እንጋብዝዎታለን።"],
    om: [
      "Ayyaana Guyyaa Qulqullootaa [Fakkeenya]",
      "Kadhannaa fi ayyaana irratti nu waliin akka argamtan kabajaan isin affeerra.",
    ],
  },
  "corporate-event": {
    en: [
      "Annual Gathering [Sample]",
      "We are pleased to invite you to our official event.",
    ],
    am: ["ዓመታዊ ዝግጅት [ናሙና]", "በይፋዊ ዝግጅታችን ላይ እንዲገኙ በአክብሮት እንጋብዝዎታለን።"],
    om: [
      "Qophii Waggaa [Fakkeenya]",
      "Qophii idilee keenya irratti akka argamtan kabajaan isin affeerra.",
    ],
  },
};

export function getSampleInvitationData(
  locale: AppLocale,
  categorySlug?: string
): InvitationRenderData {
  const base = getBaseSampleData(locale, categorySlug);
  const own = categorySlug ? SAMPLE_TEXT[categorySlug]?.[locale] : undefined;
  return own ? { ...base, names: own[0], message: own[1] } : base;
}

function getBaseSampleData(
  locale: AppLocale,
  categorySlug?: string
): InvitationRenderData {
  const isBaptism = categorySlug?.includes("baptism");

  if (locale === "am") {
    return {
      names: isBaptism ? "ሕፃን ሳሙኤል አበበ [ናሙና]" : "ዳዊት እና ሳራ [ናሙና]",
      date: "ቅዳሜ፣ መጋቢት 18 ቀን 2019 ዓ.ም.",
      ethiopianDateNote: "March 27, 2027",
      time: "ከጠዋቱ 3:00 ሰዓት",
      church: isBaptism
        ? "ቅድስት ሥላሴ ካቴድራል [ናሙና]"
        : "መንበረ ጸባዖት ቅድስት ሥላሴ ካቴድራል [ናሙና]",
      venue: "አዲስ አበባ የግብዣ አዳራሽ [ናሙና]",
      mapUrl: "https://maps.google.com",
      message: isBaptism
        ? "በልጃችን የክርስትና በዓል ላይ ከቤተሰባችን ጋር በደስታ እንዲካፈሉ በአክብሮት እንጋብዝዎታለን።"
        : "በእግዚአብሔር ፈቃድ በተክሊል ሥርዓታችን ላይ ከቤተሰባችን ጋር እንዲገኙ በአክብሮት እንጋብዝዎታለን።",
      photos: [],
    };
  }

  if (locale === "om") {
    return {
      names: isBaptism
        ? "Saamu'eel Ababaa [Fakkeenya]"
        : "Daawit fi Saaraa [Fakkeenya]",
      date: "Sanbata Duraa, Bitootessa 27, 2027",
      ethiopianDateNote: "Bara 2019 ALH",
      time: "Ganama sa'aatii 3:00",
      church: "Mana Kiristaanaa Qulqulluu Sillaasee [Fakkeenya]",
      venue: "Galma Affeerraa Finfinnee [Fakkeenya]",
      mapUrl: "https://maps.google.com",
      message: isBaptism
        ? "Ayyaana cuuphaa mucaa keenyaa irratti nu waliin akka hirmaattan kabajaan isin affeerra."
        : "Sirna Tekliil fi affeerraa cidhaa keenya irratti nu waliin akka argamtan kabajaan isin affeerra.",
      photos: [],
    };
  }

  return {
    names: isBaptism ? "Baby Samuel Abebe [Sample]" : "Dawit & Sara [Sample]",
    date: "Saturday, March 27, 2027",
    ethiopianDateNote: "Megabit 18, 2019 E.C.",
    time: "9:00 AM",
    church: "Holy Trinity Cathedral [Sample]",
    venue: "Addis Ababa Reception Hall [Sample]",
    mapUrl: "https://maps.google.com",
    message: isBaptism
      ? "With gratitude to God, we joyfully invite you to join our family for the christening celebration."
      : "With the blessing of our families, we joyfully invite you to share in our Orthodox Teklil ceremony and reception.",
    photos: [],
  };
}
