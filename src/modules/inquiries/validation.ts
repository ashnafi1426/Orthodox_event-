import { z } from "zod";
import { localeCodeSchema } from "@/modules/content/schema";

/**
 * Validates Ethiopian (+251, 09..., 07...) and international phone numbers.
 */
export function isValidPhoneNumber(raw: string): boolean {
  const cleaned = raw.replace(/[\s\-().]/g, "");
  if (!/^\+?\d{7,15}$/.test(cleaned)) {
    return false;
  }

  // Ethiopian local format: 09XXXXXXXX or 07XXXXXXXX (10 digits)
  if (/^0[79]\d{8}$/.test(cleaned)) {
    return true;
  }

  // Ethiopian international format: +2519XXXXXXXX or +2517XXXXXXXX (or 251...)
  if (/^\+?251[79]\d{8}$/.test(cleaned)) {
    return true;
  }

  // General international E.164 or local digits (7-15 digits, not starting with 0 unless international)
  return /^\+?[1-9]\d{6,14}$/.test(cleaned);
}

/**
 * Allows empty ("not decided") or dates today/future (UTC YYYY-MM-DD).
 */
export function isNotPastDate(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return true;
  const today = new Date().toISOString().slice(0, 10);
  return trimmed >= today;
}

const serviceIdsSchema = z.array(z.string().trim().min(1).max(60)).max(20);

export const weddingInquiryFormSchema = z.object({
  fullName: z.string().trim().min(2, "requiredField").max(120),
  email: z.string().trim().email("invalidEmail"),
  phone: z
    .string()
    .trim()
    .refine(isValidPhoneNumber, { message: "invalidPhone" }),
  weddingDate: z
    .string()
    .trim()
    .max(40)
    .optional()
    .default("")
    .refine(isNotPastDate, { message: "pastDateNotAllowed" }),
  preferredVenue: z.string().trim().max(200).optional().default(""),
  guestCountRange: z.string().trim().max(40).optional().default(""),
  ceremonyType: z.string().trim().max(60).optional().default(""),
  services: serviceIdsSchema.min(1, "selectService"),
  budgetRange: z.string().trim().max(120).optional().default(""),
  message: z.string().trim().max(4000).optional().default(""),
  locale: localeCodeSchema.default("en"),
  consentPrivacy: z.literal(true, {
    message: "privacyRequired",
  }),
  // Anti-spam metadata
  honeypot: z.string().optional().default(""),
  formLoadedAt: z.coerce.number().int().nonnegative(),
  turnstileToken: z.string().min(1, "captchaRequired"),
});

export type WeddingInquiryInput = z.infer<typeof weddingInquiryFormSchema>;

export const generalInquiryFormSchema = z.object({
  fullName: z.string().trim().min(2, "requiredField").max(120),
  email: z.string().trim().email("invalidEmail"),
  phone: z
    .string()
    .trim()
    .refine(isValidPhoneNumber, { message: "invalidPhone" }),
  eventType: z.string().trim().max(120).optional().default(""),
  eventDate: z
    .string()
    .trim()
    .max(40)
    .optional()
    .default("")
    .refine(isNotPastDate, { message: "pastDateNotAllowed" }),
  eventLocation: z.string().trim().max(200).optional().default(""),
  guestCountRange: z.string().trim().max(40).optional().default(""),
  services: serviceIdsSchema.optional().default([]),
  budgetRange: z.string().trim().max(120).optional().default(""),
  message: z.string().trim().min(5, "requiredField").max(4000),
  locale: localeCodeSchema.default("en"),
  consentPrivacy: z.literal(true, {
    message: "privacyRequired",
  }),
  honeypot: z.string().optional().default(""),
  formLoadedAt: z.coerce.number().int().nonnegative(),
  turnstileToken: z.string().min(1, "captchaRequired"),
});

export type GeneralInquiryInput = z.input<typeof generalInquiryFormSchema>;
