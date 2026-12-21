import { z } from "zod";
import { db } from "@/lib/db";

export type ImportEntityType = "services" | "blog" | "portfolio";

const serviceImportItemSchema = z.object({
  categorySlug: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  order: z.number().int().min(0).default(0),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  heroImage: z.string().optional().nullable(),
  titleEn: z.string().min(1),
  summaryEn: z.string().default(""),
  descriptionEn: z.string().default(""),
  titleAm: z.string().optional(),
  titleOm: z.string().optional(),
});

const blogImportItemSchema = z.object({
  categorySlug: z.string().optional(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  kind: z.enum(["ARTICLE", "GUIDE", "CHECKLIST", "FAQ"]).default("ARTICLE"),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  titleEn: z.string().min(1),
  excerptEn: z.string().default(""),
  bodyEn: z.string().min(1),
  titleAm: z.string().optional(),
  titleOm: z.string().optional(),
});

const portfolioImportItemSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    category: z.enum([
      "ORTHODOX_WEDDING",
      "BAPTISM_CHRISTENING",
      "RELIGIOUS_CELEBRATION",
      "FAMILY_EVENT",
      "CHURCH_EVENT",
      "CORPORATE_INSTITUTIONAL",
    ]),
    location: z.string().optional().nullable(),
    status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
    clientPermissionGranted: z.boolean().default(false),
    permissionNote: z.string().optional().nullable(),
    titleEn: z.string().min(1),
    descriptionEn: z.string().default(""),
  })
  .refine((d) => !(d.status === "PUBLISHED" && !d.clientPermissionGranted), {
    message:
      "Portfolio project cannot be PUBLISHED without clientPermissionGranted = true.",
  });

export interface ImportRowError {
  index: number;
  identifier: string;
  message: string;
}

export interface BulkImportResult {
  dryRun: boolean;
  totalRows: number;
  validCount: number;
  importedCount: number;
  errors: ImportRowError[];
}

export function parseCsvToObjects(
  csvText: string
): Array<Record<string, string>> {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const headers = lines[0]!.split(",").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const cells = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h] = cells[i] ?? "";
    });
    return obj;
  });
}

export async function importContentBatch(input: {
  entityType: ImportEntityType;
  items: unknown[];
  dryRun: boolean;
}): Promise<BulkImportResult> {
  const errors: ImportRowError[] = [];
  let validCount = 0;
  let importedCount = 0;

  for (let i = 0; i < input.items.length; i += 1) {
    const raw = input.items[i] as Record<string, unknown>;
    const identifier = String(raw?.slug ?? `row-${i + 1}`);

    if (input.entityType === "services") {
      const parsed = serviceImportItemSchema.safeParse(raw);
      if (!parsed.success) {
        errors.push({
          index: i + 1,
          identifier,
          message: parsed.error.issues[0]?.message ?? "Invalid service row.",
        });
        continue;
      }
      const cat = await db.serviceCategory.findUnique({
        where: { slug: parsed.data.categorySlug },
      });
      if (!cat) {
        errors.push({
          index: i + 1,
          identifier,
          message: `Unknown service category "${parsed.data.categorySlug}".`,
        });
        continue;
      }
      validCount += 1;
      if (!input.dryRun) {
        const svc = await db.service.upsert({
          where: { slug: parsed.data.slug },
          update: {
            categoryId: cat.id,
            order: parsed.data.order,
            status: parsed.data.status,
            heroImage: parsed.data.heroImage || null,
          },
          create: {
            categoryId: cat.id,
            slug: parsed.data.slug,
            order: parsed.data.order,
            status: parsed.data.status,
            heroImage: parsed.data.heroImage || null,
          },
        });
        await db.serviceTranslation.upsert({
          where: { serviceId_locale: { serviceId: svc.id, locale: "en" } },
          update: {
            title: parsed.data.titleEn,
            summary: parsed.data.summaryEn,
            description: parsed.data.descriptionEn,
          },
          create: {
            serviceId: svc.id,
            locale: "en",
            title: parsed.data.titleEn,
            summary: parsed.data.summaryEn,
            description: parsed.data.descriptionEn,
          },
        });
        importedCount += 1;
      }
    } else if (input.entityType === "blog") {
      const parsed = blogImportItemSchema.safeParse(raw);
      if (!parsed.success) {
        errors.push({
          index: i + 1,
          identifier,
          message: parsed.error.issues[0]?.message ?? "Invalid blog row.",
        });
        continue;
      }
      const blogCat = await db.blogCategory.findFirst({
        where: parsed.data.categorySlug
          ? { slug: parsed.data.categorySlug }
          : undefined,
      });
      if (!blogCat) {
        errors.push({
          index: i + 1,
          identifier,
          message: "No blog category found.",
        });
        continue;
      }
      validCount += 1;
      if (!input.dryRun) {
        const post = await db.blogPost.upsert({
          where: { slug: parsed.data.slug },
          update: {
            categoryId: blogCat.id,
            kind: parsed.data.kind,
            status: parsed.data.status,
            publishedAt: parsed.data.status === "PUBLISHED" ? new Date() : null,
          },
          create: {
            categoryId: blogCat.id,
            slug: parsed.data.slug,
            kind: parsed.data.kind,
            status: parsed.data.status,
            publishedAt: parsed.data.status === "PUBLISHED" ? new Date() : null,
          },
        });
        await db.blogPostTranslation.upsert({
          where: { postId_locale: { postId: post.id, locale: "en" } },
          update: {
            title: parsed.data.titleEn,
            excerpt: parsed.data.excerptEn,
            body: parsed.data.bodyEn,
          },
          create: {
            postId: post.id,
            locale: "en",
            title: parsed.data.titleEn,
            excerpt: parsed.data.excerptEn,
            body: parsed.data.bodyEn,
          },
        });
        importedCount += 1;
      }
    } else {
      const parsed = portfolioImportItemSchema.safeParse(raw);
      if (!parsed.success) {
        errors.push({
          index: i + 1,
          identifier,
          message: parsed.error.issues[0]?.message ?? "Invalid portfolio row.",
        });
        continue;
      }
      validCount += 1;
      if (!input.dryRun) {
        const proj = await db.portfolioProject.upsert({
          where: { slug: parsed.data.slug },
          update: {
            category: parsed.data.category,
            location: parsed.data.location || null,
            status: parsed.data.status,
            clientPermissionGranted: parsed.data.clientPermissionGranted,
            permissionNote: parsed.data.permissionNote || null,
          },
          create: {
            slug: parsed.data.slug,
            category: parsed.data.category,
            location: parsed.data.location || null,
            status: parsed.data.status,
            clientPermissionGranted: parsed.data.clientPermissionGranted,
            permissionNote: parsed.data.permissionNote || null,
          },
        });
        await db.projectTranslation.upsert({
          where: { projectId_locale: { projectId: proj.id, locale: "en" } },
          update: {
            title: parsed.data.titleEn,
            description: parsed.data.descriptionEn,
          },
          create: {
            projectId: proj.id,
            locale: "en",
            title: parsed.data.titleEn,
            description: parsed.data.descriptionEn,
          },
        });
        importedCount += 1;
      }
    }
  }

  return {
    dryRun: input.dryRun,
    totalRows: input.items.length,
    validCount,
    importedCount,
    errors,
  };
}
