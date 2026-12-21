import { z } from "zod";

export const mediaTypeSchema = z.enum(["IMAGE", "VIDEO"]);

export const mediaAltTextSchema = z.object({
  en: z.string().max(300).optional().default(""),
  am: z.string().max(300).optional().default(""),
  om: z.string().max(300).optional().default(""),
});

export const mediaAssetSchema = z.object({
  type: mediaTypeSchema,
  provider: z.string().min(1).default("cloudinary"),
  publicId: z.string().min(1),
  url: z.string().min(1),
  width: z.number().int().positive().optional().nullable(),
  height: z.number().int().positive().optional().nullable(),
  altText: mediaAltTextSchema.default({ en: "", am: "", om: "" }),
  caption: z.string().max(500).optional().nullable(),
  folder: z.string().max(120).optional().default("sephelia/gallery"),
  tags: z.array(z.string().max(50)).optional().default([]),
  focalX: z.number().min(0).max(1).default(0.5),
  focalY: z.number().min(0).max(1).default(0.5),
  clientApproved: z.boolean().optional().default(false),
  mimeType: z.string().min(1),
  size: z.number().int().nonnegative(),
});

export const updateMediaMetadataSchema = z.object({
  id: z.string().min(1),
  altText: mediaAltTextSchema,
  caption: z.string().max(500).optional().nullable(),
  folder: z.string().min(1).max(120).optional(),
  tags: z.array(z.string().max(50)).optional(),
  focalX: z.number().min(0).max(1),
  focalY: z.number().min(0).max(1),
  clientApproved: z.boolean().optional(),
});
