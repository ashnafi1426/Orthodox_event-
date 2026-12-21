"use server";

import { revalidatePath } from "next/cache";
import { CACHE_TAGS, revalidateContentTag } from "@/lib/cache-tags";
import { z } from "zod";
import { db } from "@/lib/db";
import { writeAuditLog } from "@/modules/auth/audit";
import { requireAdminAction } from "@/modules/auth/guard";
import { can } from "@/modules/auth/permissions";
import type { AppLocale } from "@/modules/i18n/routing";
import { sanitizeRichTextHtml } from "./sanitize";

export interface CmsActionResult {
  ok: boolean;
  message: string;
  id?: string;
}

const localeEntrySchema = z.object({
  title: z.string().trim().optional().default(""),
  bodyHtml: z.string().optional().default(""),
  seoTitle: z.string().trim().optional().default(""),
  seoDescription: z.string().trim().optional().default(""),
  ogImage: z.string().trim().optional().default(""),
});

const savePageInputSchema = z.object({
  id: z.string().optional(),
  key: z.string().trim().min(1),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Invalid slug format."),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  sections: z.record(z.string(), z.unknown()).optional().default({}),
  translations: z.object({
    en: localeEntrySchema,
    am: localeEntrySchema,
    om: localeEntrySchema,
  }),
});

export async function savePageAction(
  input: z.infer<typeof savePageInputSchema>
): Promise<CmsActionResult> {
  const action = input.id ? "update" : "create";
  const actor = await requireAdminAction(action, "pages");

  if (input.status === "PUBLISHED" && !can(actor, "publish", "pages")) {
    return {
      ok: false,
      message: "You do not have permission to publish pages.",
    };
  }

  const parsed = savePageInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid page input.",
    };
  }

  if (!parsed.data.translations.en.title) {
    return { ok: false, message: "English title is required." };
  }

  const data = parsed.data;
  const page = data.id
    ? await db.page.update({
        where: { id: data.id },
        data: {
          key: data.key,
          slug: data.slug,
          status: data.status,
          sections: JSON.parse(JSON.stringify(data.sections)),
        },
      })
    : await db.page.create({
        data: {
          key: data.key,
          slug: data.slug,
          status: data.status,
          sections: JSON.parse(JSON.stringify(data.sections)),
        },
      });

  for (const locale of ["en", "am", "om"] as AppLocale[]) {
    const tr = data.translations[locale];
    if (!tr.title && !tr.bodyHtml && !tr.seoTitle && !tr.seoDescription) {
      continue;
    }
    const cleanHtml = sanitizeRichTextHtml(tr.bodyHtml);
    await db.pageTranslation.upsert({
      where: { pageId_locale: { pageId: page.id, locale } },
      update: {
        title: tr.title || data.translations.en.title,
        body: { html: cleanHtml },
        seoTitle: tr.seoTitle || null,
        seoDescription: tr.seoDescription || null,
        ogImage: tr.ogImage || null,
      },
      create: {
        pageId: page.id,
        locale,
        title: tr.title || data.translations.en.title,
        body: { html: cleanHtml },
        seoTitle: tr.seoTitle || null,
        seoDescription: tr.seoDescription || null,
        ogImage: tr.ogImage || null,
      },
    });
  }

  await writeAuditLog({
    actorId: actor.id,
    action: data.status === "PUBLISHED" ? "PAGE_PUBLISHED" : "PAGE_SAVED",
    entity: "Page",
    entityId: page.id,
    after: { slug: page.slug, status: page.status },
  });

  revalidatePath("/admin/pages");
  revalidateContentTag(CACHE_TAGS.pages);
  return { ok: true, message: "Page saved.", id: page.id };
}

export async function deletePageAction(id: string): Promise<CmsActionResult> {
  const actor = await requireAdminAction("delete", "pages");
  await db.page.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  await writeAuditLog({
    actorId: actor.id,
    action: "PAGE_DELETED",
    entity: "Page",
    entityId: id,
  });
  revalidatePath("/admin/pages");
  revalidateContentTag(CACHE_TAGS.pages);
  return { ok: true, message: "Page deleted." };
}

const saveTestimonialInputSchema = z.object({
  id: z.string().optional(),
  authorName: z.string().trim().min(1, "Author name is required."),
  eventType: z.string().trim().min(1, "Event type is required."),
  approved: z.boolean().default(false),
  consentGiven: z.boolean().default(false),
  order: z.coerce.number().int().min(0).default(0),
  translations: z.object({
    en: z.object({
      quote: z.string().trim().optional().default(""),
      location: z.string().trim().optional().default(""),
    }),
    am: z.object({
      quote: z.string().trim().optional().default(""),
      location: z.string().trim().optional().default(""),
    }),
    om: z.object({
      quote: z.string().trim().optional().default(""),
      location: z.string().trim().optional().default(""),
    }),
  }),
});

export async function saveTestimonialAction(
  input: z.infer<typeof saveTestimonialInputSchema>
): Promise<CmsActionResult> {
  const actor = await requireAdminAction(
    input.id ? "update" : "create",
    "testimonials"
  );

  const parsed = saveTestimonialInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid testimonial.",
    };
  }

  if (parsed.data.approved && !can(actor, "publish", "testimonials")) {
    return {
      ok: false,
      message: "You do not have permission to approve testimonials.",
    };
  }

  if (parsed.data.approved && !parsed.data.consentGiven) {
    return {
      ok: false,
      message: "Testimonial cannot be approved without client consent.",
    };
  }

  if (!parsed.data.translations.en.quote) {
    return { ok: false, message: "English quote is required." };
  }

  const data = parsed.data;
  const record = data.id
    ? await db.testimonial.update({
        where: { id: data.id },
        data: {
          authorName: data.authorName,
          eventType: data.eventType,
          approved: data.approved,
          consentGiven: data.consentGiven,
          order: data.order,
        },
      })
    : await db.testimonial.create({
        data: {
          authorName: data.authorName,
          eventType: data.eventType,
          approved: data.approved,
          consentGiven: data.consentGiven,
          order: data.order,
        },
      });

  for (const locale of ["en", "am", "om"] as AppLocale[]) {
    const tr = data.translations[locale];
    if (!tr.quote) continue;
    await db.testimonialTranslation.upsert({
      where: {
        testimonialId_locale: { testimonialId: record.id, locale },
      },
      update: { quote: tr.quote, location: tr.location || null },
      create: {
        testimonialId: record.id,
        locale,
        quote: tr.quote,
        location: tr.location || null,
      },
    });
  }

  await writeAuditLog({
    actorId: actor.id,
    action: data.approved ? "TESTIMONIAL_APPROVED" : "TESTIMONIAL_SAVED",
    entity: "Testimonial",
    entityId: record.id,
  });

  revalidatePath("/admin/testimonials");
  revalidateContentTag(CACHE_TAGS.testimonials);
  return { ok: true, message: "Testimonial saved.", id: record.id };
}

export async function deleteTestimonialAction(
  id: string
): Promise<CmsActionResult> {
  const actor = await requireAdminAction("delete", "testimonials");
  await db.testimonial.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  await writeAuditLog({
    actorId: actor.id,
    action: "TESTIMONIAL_DELETED",
    entity: "Testimonial",
    entityId: id,
  });
  revalidatePath("/admin/testimonials");
  revalidateContentTag(CACHE_TAGS.testimonials);
  return { ok: true, message: "Testimonial deleted." };
}

const blogLocaleSchema = z.object({
  title: z.string().trim().optional().default(""),
  excerpt: z.string().trim().optional().default(""),
  bodyHtml: z.string().optional().default(""),
  seoTitle: z.string().trim().optional().default(""),
  seoDescription: z.string().trim().optional().default(""),
});

const saveBlogPostInputSchema = z.object({
  id: z.string().optional(),
  categoryId: z.string().min(1),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Invalid slug format."),
  coverImage: z.string().trim().optional().default(""),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  kind: z.enum(["ARTICLE", "GUIDE", "CHECKLIST", "FAQ"]),
  translations: z.object({
    en: blogLocaleSchema,
    am: blogLocaleSchema,
    om: blogLocaleSchema,
  }),
});

export async function saveBlogPostAction(
  input: z.infer<typeof saveBlogPostInputSchema>
): Promise<CmsActionResult> {
  const actor = await requireAdminAction(
    input.id ? "update" : "create",
    "blog"
  );

  if (input.status === "PUBLISHED" && !can(actor, "publish", "blog")) {
    return {
      ok: false,
      message: "You do not have permission to publish blog posts.",
    };
  }

  const parsed = saveBlogPostInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid blog post.",
    };
  }

  if (!parsed.data.translations.en.title) {
    return { ok: false, message: "English title is required." };
  }

  const data = parsed.data;
  const publishedAt = data.status === "PUBLISHED" ? new Date() : null;

  const post = data.id
    ? await db.blogPost.update({
        where: { id: data.id },
        data: {
          categoryId: data.categoryId,
          slug: data.slug,
          coverImage: data.coverImage || null,
          status: data.status,
          kind: data.kind,
          ...(publishedAt ? { publishedAt } : {}),
        },
      })
    : await db.blogPost.create({
        data: {
          categoryId: data.categoryId,
          slug: data.slug,
          coverImage: data.coverImage || null,
          status: data.status,
          kind: data.kind,
          publishedAt,
        },
      });

  for (const locale of ["en", "am", "om"] as AppLocale[]) {
    const tr = data.translations[locale];
    if (!tr.title && !tr.bodyHtml) continue;
    const cleanHtml = sanitizeRichTextHtml(tr.bodyHtml);
    await db.blogPostTranslation.upsert({
      where: { postId_locale: { postId: post.id, locale } },
      update: {
        title: tr.title || data.translations.en.title,
        excerpt: tr.excerpt || null,
        body: { html: cleanHtml },
        seoTitle: tr.seoTitle || null,
        seoDescription: tr.seoDescription || null,
      },
      create: {
        postId: post.id,
        locale,
        title: tr.title || data.translations.en.title,
        excerpt: tr.excerpt || null,
        body: { html: cleanHtml },
        seoTitle: tr.seoTitle || null,
        seoDescription: tr.seoDescription || null,
      },
    });
  }

  await writeAuditLog({
    actorId: actor.id,
    action: data.status === "PUBLISHED" ? "BLOG_PUBLISHED" : "BLOG_SAVED",
    entity: "BlogPost",
    entityId: post.id,
    after: { slug: post.slug, status: post.status },
  });

  revalidatePath("/admin/blog");
  revalidateContentTag(CACHE_TAGS.blog);
  return { ok: true, message: "Resource saved.", id: post.id };
}

export async function deleteBlogPostAction(
  id: string
): Promise<CmsActionResult> {
  const actor = await requireAdminAction("delete", "blog");
  await db.blogPost.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  await writeAuditLog({
    actorId: actor.id,
    action: "BLOG_DELETED",
    entity: "BlogPost",
    entityId: id,
  });
  revalidatePath("/admin/blog");
  revalidateContentTag(CACHE_TAGS.blog);
  return { ok: true, message: "Resource deleted." };
}

export async function saveSiteSettingAction(
  resource: "seo" | "settings" | "languages",
  key: string,
  value: Record<string, unknown>
): Promise<CmsActionResult> {
  const actor = await requireAdminAction("update", resource);

  await db.siteSetting.upsert({
    where: { key },
    update: { value: JSON.parse(JSON.stringify(value)) },
    create: { key, value: JSON.parse(JSON.stringify(value)) },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "SETTING_UPDATED",
    entity: "SiteSetting",
    entityId: key,
  });

  revalidatePath(`/admin/${resource}`);
  if (key === "site_images") {
    revalidatePath("/", "layout");
  }
  revalidateContentTag(CACHE_TAGS.settings);
  return { ok: true, message: "Settings saved." };
}
