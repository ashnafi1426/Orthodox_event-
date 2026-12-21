import { z } from "zod";
import {
  localeCodeSchema,
  publishStatusSchema,
} from "@/modules/content/schema";

export const serviceCategoryTranslationSchema = z.object({
  locale: localeCodeSchema,
  title: z.string().min(1),
  description: z.string().optional().nullable(),
});

export const serviceCategorySchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  order: z.number().int().min(0).default(0),
  icon: z.string().optional().nullable(),
  image: z.string().url().optional().nullable(),
  translations: z.array(serviceCategoryTranslationSchema).min(1),
});

export const serviceTranslationSchema = z.object({
  locale: localeCodeSchema,
  title: z.string().min(1),
  summary: z.string().min(1),
  description: z.string().min(1),
  inclusions: z.array(z.string()).default([]),
  processSteps: z
    .array(
      z.object({
        title: z.string().min(1),
        description: z.string().min(1),
      })
    )
    .default([]),
  faqs: z
    .array(
      z.object({
        question: z.string().min(1),
        answer: z.string().min(1),
      })
    )
    .default([]),
});

export const serviceSchema = z.object({
  categoryId: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  order: z.number().int().min(0).default(0),
  isFeatured: z.boolean().default(false),
  heroImage: z.string().url().optional().nullable(),
  status: publishStatusSchema.default("DRAFT"),
  translations: z.array(serviceTranslationSchema).min(1),
});
