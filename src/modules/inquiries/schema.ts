import { z } from "zod";
import { localeCodeSchema } from "@/modules/content/schema";

export const inquiryTypeSchema = z.enum(["WEDDING", "GENERAL"]);

export const inquiryStatusSchema = z.enum([
  "NEW",
  "CONTACTED",
  "CONSULTATION_SCHEDULED",
  "PROPOSAL_SENT",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
]);

export const inquirySchema = z.object({
  type: inquiryTypeSchema,
  fullName: z.string().min(2),
  phone: z.string().min(5),
  email: z.string().email(),
  eventType: z.string().optional().nullable(),
  eventDate: z.coerce.date().optional().nullable(),
  eventLocation: z.string().optional().nullable(),
  preferredVenue: z.string().optional().nullable(),
  guestCountRange: z.string().optional().nullable(),
  ceremonyType: z.string().optional().nullable(),
  services: z.array(z.string()).default([]),
  budgetRange: z.string().optional().nullable(),
  message: z.string().max(5000).optional().nullable(),
  locale: localeCodeSchema.default("en"),
  source: z.string().optional().nullable(),
  consentPrivacy: z.literal(true, {
    message: "Privacy consent is required.",
  }),
});

export const inquiryNoteSchema = z.object({
  inquiryId: z.string().min(1),
  body: z.string().min(1).max(5000),
});

export const inquiryReplySchema = z.object({
  inquiryId: z.string().min(1),
  subject: z.string().trim().min(1).max(200),
  body: z.string().trim().min(1).max(4500),
});

export const inquiryStatusUpdateSchema = z.object({
  inquiryId: z.string().min(1),
  toStatus: inquiryStatusSchema,
  note: z.string().max(1000).optional().nullable(),
});
