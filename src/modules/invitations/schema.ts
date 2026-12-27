import { z } from "zod";
import { localeCodeSchema } from "@/modules/content/schema";
import { isValidPhoneNumber } from "@/modules/inquiries/validation";
import { invitationLayoutConfigSchema } from "./layout";

export const invitationOrderStatusSchema = z.enum([
  "NEW",
  "IN_DESIGN",
  "PROOF_SENT",
  "APPROVED",
  "DELIVERED",
  "CANCELLED",
]);

export const invitationStatusSchema = z.enum([
  "DRAFT",
  "PUBLISHED",
  "DISABLED",
]);
export const rsvpAttendingSchema = z.enum(["YES", "NO", "MAYBE"]);

export const invitationCategorySchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  order: z.number().int().min(0).default(0),
});

export const invitationTemplateSchema = z.object({
  categoryId: z.string().min(1),
  slug: z
    .string()
    .regex(
      /^[a-z0-9-]+$/,
      "The slug may only have small letters, numbers and dashes."
    ),
  previewImage: z.string().min(1).optional().nullable(),
  supportedLocales: z.array(localeCodeSchema).min(1),
  styleTags: z.array(z.string()).default([]),
  layoutConfig: invitationLayoutConfigSchema,
  isActive: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
});

export const attachedOrderFileSchema = z.object({
  url: z.string().min(1),
  publicId: z.string().optional(),
  fileName: z.string().min(1),
  mimeType: z.string().min(1),
  size: z.number().int().nonnegative(),
});

export type AttachedOrderFile = z.infer<typeof attachedOrderFileSchema>;

export const invitationOrderSchema = z.object({
  clientName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().refine(isValidPhoneNumber, "invalidPhone"),
  templateId: z.string().min(1),
  eventDate: z.coerce.date().optional().nullable(),
  preferredLocales: z.array(localeCodeSchema).min(1).default(["en"]),
  customizationNotes: z.string().max(4000).optional().nullable(),
  attachedFiles: z.array(attachedOrderFileSchema).max(3).default([]),
  status: invitationOrderStatusSchema.default("NEW"),
});

export const invitationOrderFormSchema = z.object({
  templateId: z.string().min(1),
  clientName: z.string().trim().min(2, "requiredField").max(120),
  email: z.string().trim().email("invalidEmail"),
  phone: z
    .string()
    .trim()
    .min(5, "requiredField")
    .refine(isValidPhoneNumber, "invalidPhone"),
  eventDate: z.string().trim().optional().default(""),
  preferredLocales: z.array(localeCodeSchema).min(1, "requiredField"),
  customizationNotes: z.string().trim().max(4000).optional().default(""),
  attachedFiles: z.array(attachedOrderFileSchema).max(3).default([]),
  locale: localeCodeSchema.default("en"),
  honeypot: z.string().max(200).optional().default(""),
  formStartedAt: z.number().int().positive(),
  turnstileToken: z.string().optional().default(""),
});

export const invitationOrderNoteSchema = z.object({
  orderId: z.string().min(1),
  body: z.string().trim().min(1).max(3000),
});

export const invitationDataSchema = z.object({
  names: z.string().min(1),
  date: z.string().min(1),
  ethiopianDateNote: z.string().optional(),
  time: z.string().optional(),
  church: z.string().optional(),
  venue: z.string().optional(),
  mapUrl: z
    .string()
    .url()
    .refine(
      (val) => /^https?:\/\//i.test(val),
      "Map URL must start with http:// or https://"
    )
    .optional()
    .or(z.literal("")),
  lat: z.string().optional(),
  lng: z.string().optional(),
  message: z.string().optional(),
  photos: z.array(z.string().min(1)).default([]),
  enabledLocales: z.array(localeCodeSchema).optional(),
  ownerEmail: z.string().email().optional().or(z.literal("")),
  notifyOwnerOnRsvp: z.boolean().optional(),
});

export const invitationSchema = z.object({
  orderId: z.string().optional().nullable(),
  templateId: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  locale: localeCodeSchema.default("en"),
  data: invitationDataSchema,
  status: invitationStatusSchema.default("DRAFT"),
  publishedAt: z.coerce.date().optional().nullable(),
  expiresAt: z.coerce.date().optional().nullable(),
  rsvpEnabled: z.boolean().default(true),
  rsvpDeadline: z.coerce.date().optional().nullable(),
});

export const rsvpResponseSchema = z.object({
  invitationId: z.string().min(1),
  guestName: z.string().trim().min(2, "requiredField").max(120),
  phone: z.string().trim().max(40).optional().nullable(),
  email: z
    .string()
    .trim()
    .email("invalidEmail")
    .optional()
    .or(z.literal(""))
    .nullable(),
  attending: rsvpAttendingSchema,
  partySize: z.number().int().min(1).max(20).default(1),
  message: z.string().trim().max(1000).optional().nullable(),
  honeypot: z.string().max(200).optional().default(""),
  formStartedAt: z.number().int().positive(),
  turnstileToken: z.string().optional().default(""),
});
