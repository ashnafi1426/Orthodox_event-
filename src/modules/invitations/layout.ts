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

export function getSampleInvitationData(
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
