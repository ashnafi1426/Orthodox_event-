"use server";

import { revalidatePath } from "next/cache";
import { CACHE_TAGS, revalidateContentTag } from "@/lib/cache-tags";
import { z } from "zod";
import { db } from "@/lib/db";
import { writeAuditLog } from "@/modules/auth/audit";
import { hasDbPermission, requireAdminAction } from "@/modules/auth/guard";
import { flattenMessages, isSafeOverride } from "@/modules/i18n/overrides";
import { locales, type AppLocale } from "@/modules/i18n/routing";
import { isBuiltInPageKey, RESERVED_PAGE_SLUGS } from "./page-keys";
import { IMAGE_URL_MESSAGE, isUsableImageUrl } from "@/lib/image-url";
import { redirectRulesProblem } from "./redirect-rules";
import { isEmptyRichText, sanitizeRichTextHtml } from "./sanitize";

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
  key: z.string().trim().optional().default(""),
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
  input: z.input<typeof savePageInputSchema>
): Promise<CmsActionResult> {
  const action = input.id ? "update" : "create";
  const actor = await requireAdminAction(action, "pages");

  if (
    input.status === "PUBLISHED" &&
    !(await hasDbPermission(actor, "pages", "publish"))
  ) {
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

  // Built-in pages keep their key and URL; custom pages may not shadow a route.
  const existing = data.id
    ? await db.page.findUnique({ where: { id: data.id } })
    : null;
  if (data.id && (!existing || existing.deletedAt)) {
    return { ok: false, message: "This page no longer exists." };
  }
  if (existing && isBuiltInPageKey(existing.key)) {
    data.key = existing.key;
    data.slug = existing.slug;
  } else {
    data.key = existing?.key ?? (data.key || data.slug);
    if (!isBuiltInPageKey(data.key) && RESERVED_PAGE_SLUGS.has(data.slug)) {
      return {
        ok: false,
        message: `The address "/${data.slug}" is already used by the website. Choose another one.`,
      };
    }
  }
  const taken = await db.page.findFirst({
    where: {
      OR: [{ slug: data.slug }, { key: data.key }],
      ...(data.id ? { NOT: { id: data.id } } : {}),
    },
    select: { id: true },
  });
  if (taken) {
    return {
      ok: false,
      message: `Another page already uses the address "/${data.slug}".`,
    };
  }

  const heroImage = String(data.sections.heroImage ?? "").trim();
  if (heroImage && !isUsableImageUrl(heroImage)) {
    return { ok: false, message: IMAGE_URL_MESSAGE };
  }
  // Visitors cannot open an extra page that has no text.
  if (
    data.status === "PUBLISHED" &&
    !isBuiltInPageKey(data.key) &&
    isEmptyRichText(data.translations.en.bodyHtml)
  ) {
    return {
      ok: false,
      message: "Write the English page text before you publish this page.",
    };
  }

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
    if (
      !tr.title &&
      isEmptyRichText(tr.bodyHtml) &&
      !tr.seoTitle &&
      !tr.seoDescription &&
      !tr.ogImage
    ) {
      if (data.id && locale !== "en") {
        await db.pageTranslation.deleteMany({
          where: { pageId: page.id, locale },
        });
      }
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
  revalidatePath("/sitemap.xml");
  revalidateContentTag(CACHE_TAGS.pages);
  return { ok: true, message: "Page saved.", id: page.id };
}

export async function deletePageAction(id: string): Promise<CmsActionResult> {
  const actor = await requireAdminAction("delete", "pages");
  const page = await db.page.findUnique({ where: { id } });
  if (!page || page.deletedAt) {
    return { ok: false, message: "This page no longer exists." };
  }
  if (isBuiltInPageKey(page.key)) {
    return {
      ok: false,
      message: "This page is part of the website menu and cannot be deleted.",
    };
  }
  // Free the address so that a new page can use it again.
  await db.page.update({
    where: { id },
    data: {
      deletedAt: new Date(),
      key: `${page.key}-deleted-${page.id}`,
      slug: `${page.slug}-deleted-${page.id}`,
    },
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

  if (
    parsed.data.approved &&
    !(await hasDbPermission(actor, "testimonials", "publish"))
  ) {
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
  if (data.id) {
    const existing = await db.testimonial.findUnique({
      where: { id: data.id },
      select: { deletedAt: true },
    });
    if (!existing || existing.deletedAt) {
      return { ok: false, message: "This testimonial no longer exists." };
    }
  }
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
    if (!tr.quote) {
      if (data.id && locale !== "en") {
        await db.testimonialTranslation.deleteMany({
          where: { testimonialId: record.id, locale },
        });
      }
      continue;
    }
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

  if (
    input.status === "PUBLISHED" &&
    !(await hasDbPermission(actor, "blog", "publish"))
  ) {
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
  // Keep the original publication date when a published post is edited again.
  const previous = data.id
    ? await db.blogPost.findUnique({
        where: { id: data.id },
        select: { publishedAt: true, deletedAt: true },
      })
    : null;
  if (data.id && (!previous || previous.deletedAt)) {
    return { ok: false, message: "This resource no longer exists." };
  }
  if (data.coverImage && !isUsableImageUrl(data.coverImage)) {
    return { ok: false, message: IMAGE_URL_MESSAGE };
  }
  // Visitors only see a resource that has text.
  if (
    data.status === "PUBLISHED" &&
    Object.values(data.translations).every((t) => isEmptyRichText(t.bodyHtml))
  ) {
    return {
      ok: false,
      message: "Write the text of this resource before you publish it.",
    };
  }
  const sameSlug = await db.blogPost.findUnique({
    where: { slug: data.slug },
    select: { id: true, deletedAt: true },
  });
  if (sameSlug && sameSlug.id !== data.id) {
    if (!sameSlug.deletedAt) {
      return {
        ok: false,
        message: `Another resource already uses the address "${data.slug}". Change the URL slug.`,
      };
    }
    // A deleted resource must not block its old address.
    await db.blogPost.update({
      where: { id: sameSlug.id },
      data: { slug: `${data.slug}-deleted-${sameSlug.id}` },
    });
  }
  const publishedAt =
    data.status === "PUBLISHED" ? (previous?.publishedAt ?? new Date()) : null;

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
    if (!tr.title && !tr.excerpt && isEmptyRichText(tr.bodyHtml)) {
      if (data.id && locale !== "en") {
        await db.blogPostTranslation.deleteMany({
          where: { postId: post.id, locale },
        });
      }
      continue;
    }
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

/** Each admin module may only write its own settings. */
const SETTING_KEYS_BY_RESOURCE: Record<
  "seo" | "settings" | "languages",
  readonly string[]
> = {
  seo: ["seo", "redirects"],
  languages: ["language_settings"],
  settings: [
    "contact",
    "social",
    "analytics",
    "footer",
    "site_images",
    "brand_avatar",
    "language_settings",
    "budget_ranges",
  ],
};

export async function saveSiteSettingAction(
  resource: "seo" | "settings" | "languages",
  key: string,
  value: Record<string, unknown>
): Promise<CmsActionResult> {
  if (!SETTING_KEYS_BY_RESOURCE[resource]?.includes(key)) {
    throw new Error("FORBIDDEN");
  }
  const actor = await requireAdminAction("update", resource);

  if (key === "language_settings") {
    const locale = z.enum(locales).safeParse(value.defaultLocale);
    if (!locale.success) {
      return { ok: false, message: "Choose English, Amharic or Afaan Oromoo." };
    }
  }
  if (key === "redirects") {
    const problem = redirectRulesProblem(value.items);
    if (problem) return { ok: false, message: problem };
  }
  if (key === "analytics") {
    const id = String(value.ga4Id ?? "").trim();
    if (id && !/^G-[A-Z0-9]{4,20}$/i.test(id)) {
      return {
        ok: false,
        message: "The GA4 Measurement ID must look like G-XXXXXXXXXX.",
      };
    }
  }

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

const saveInterfaceTextSchema = z.object({
  key: z.string().trim().min(1).max(200),
  /** An empty value restores the original text for that language. */
  values: z.object({
    en: z.string().max(4000),
    am: z.string().max(4000),
    om: z.string().max(4000),
  }),
});

/** Saves one interface text (menu, button, heading …) in all three languages. */
export async function saveInterfaceTextAction(
  input: z.infer<typeof saveInterfaceTextSchema>
): Promise<CmsActionResult> {
  const actor = await requireAdminAction("update", "languages");
  const parsed = saveInterfaceTextSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "The text is missing or too long." };
  }
  const { key, values } = parsed.data;

  const setting = await db.siteSetting.findUnique({
    where: { key: "i18n_overrides" },
  });
  const stored = (setting?.value ?? {}) as Partial<Record<AppLocale, unknown>>;
  const next = {} as Record<AppLocale, Record<string, string>>;

  for (const locale of locales) {
    const base = flattenMessages(
      (await import(`../../../messages/${locale}.json`)).default
    );
    const original = base[key];
    if (original === undefined) {
      return { ok: false, message: "This text does not exist on the website." };
    }
    const flat = flattenMessages(stored[locale]);
    const value = values[locale].trim();
    if (!value || value === original) {
      delete flat[key];
    } else if (!isSafeOverride(original, value)) {
      return {
        ok: false,
        message: `${locale.toUpperCase()}: keep words in curly brackets, such as {year}, exactly as in the original, and do not use < or >.`,
      };
    } else {
      flat[key] = value;
    }
    next[locale] = flat;
  }

  await db.siteSetting.upsert({
    where: { key: "i18n_overrides" },
    update: { value: next },
    create: { key: "i18n_overrides", value: next },
  });
  await writeAuditLog({
    actorId: actor.id,
    action: "INTERFACE_TEXT_UPDATED",
    entity: "SiteSetting",
    entityId: "i18n_overrides",
    after: { key },
  });

  revalidatePath("/admin/languages");
  revalidateContentTag(CACHE_TAGS.settings);
  return { ok: true, message: "Text saved. It is now live on the website." };
}
