import { z } from "zod";
import {
  localeCodeSchema,
  publishStatusSchema,
} from "@/modules/content/schema";

export const portfolioCategorySchema = z.enum([
  "ORTHODOX_WEDDING",
  "BAPTISM_CHRISTENING",
  "RELIGIOUS_CELEBRATION",
  "FAMILY_EVENT",
  "CHURCH_EVENT",
  "CORPORATE_INSTITUTIONAL",
]);

export const projectTranslationSchema = z.object({
  locale: localeCodeSchema,
  title: z.string().min(1),
  description: z.string().min(1),
  concept: z.string().optional().nullable(),
  servicesProvided: z.array(z.string()).default([]),
});

export const portfolioProjectSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    category: portfolioCategorySchema,
    eventDate: z.coerce.date().optional().nullable(),
    location: z.string().optional().nullable(),
    status: publishStatusSchema.default("DRAFT"),
    isFeatured: z.boolean().default(false),
    clientPermissionGranted: z.boolean().default(false),
    permissionNote: z.string().optional().nullable(),
    translations: z.array(projectTranslationSchema).min(1),
  })
  .refine(
    (data) => data.status !== "PUBLISHED" || data.clientPermissionGranted,
    {
      message:
        "Portfolio project cannot be PUBLISHED without clientPermissionGranted = true.",
      path: ["status"],
    }
  );
