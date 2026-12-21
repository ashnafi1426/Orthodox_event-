import { z } from "zod";

export const localeCodeSchema = z.enum(["en", "am", "om"]);
export const publishStatusSchema = z.enum(["DRAFT", "PUBLISHED"]);
export const blogKindSchema = z.enum(["ARTICLE", "GUIDE", "CHECKLIST", "FAQ"]);

export const pageTranslationSchema = z.object({
  locale: localeCodeSchema,
  title: z.string().min(1),
  body: z.record(z.string(), z.unknown()).default({}),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  ogImage: z.string().url().optional().nullable(),
});

export const pageSchema = z.object({
  key: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  status: publishStatusSchema.default("DRAFT"),
  sections: z.array(z.record(z.string(), z.unknown())).default([]),
  translations: z.array(pageTranslationSchema).min(1),
});

export const testimonialTranslationSchema = z.object({
  locale: localeCodeSchema,
  quote: z.string().min(1),
  location: z.string().optional().nullable(),
});

export const testimonialSchema = z
  .object({
    authorName: z.string().min(1),
    eventType: z.string().min(1),
    approved: z.boolean().default(false),
    consentGiven: z.boolean().default(false),
    order: z.number().int().min(0).default(0),
    translations: z.array(testimonialTranslationSchema).min(1),
  })
  .refine((data) => !data.approved || data.consentGiven, {
    message: "Testimonial cannot be approved without client consent.",
    path: ["approved"],
  });

export const blogPostTranslationSchema = z.object({
  locale: localeCodeSchema,
  title: z.string().min(1),
  excerpt: z.string().optional().nullable(),
  body: z.record(z.string(), z.unknown()).default({}),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
});

export const blogPostSchema = z.object({
  categoryId: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  coverImage: z.string().url().optional().nullable(),
  publishedAt: z.coerce.date().optional().nullable(),
  status: publishStatusSchema.default("DRAFT"),
  kind: blogKindSchema.default("ARTICLE"),
  translations: z.array(blogPostTranslationSchema).min(1),
});

export const siteSettingSchema = z.object({
  key: z.string().min(1),
  value: z.record(z.string(), z.unknown()),
});
