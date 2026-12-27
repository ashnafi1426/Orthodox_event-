"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { writeAuditLog } from "@/modules/auth/audit";
import { hasDbPermission, requireAdminAction } from "@/modules/auth/guard";
import type { AppLocale } from "@/modules/i18n/routing";
import { IMAGE_URL_MESSAGE, isUsableImageUrl } from "@/lib/image-url";
import {
  isEmptyRichText,
  sanitizeRichTextHtml,
  slugify,
} from "@/modules/content/sanitize";

const serviceLocaleSchema = z.object({
  title: z.string().trim().optional().default(""),
  summary: z.string().trim().optional().default(""),
  descriptionHtml: z.string().optional().default(""),
  inclusions: z.array(z.string().trim().min(1)).default([]),
  processSteps: z
    .array(
      z.object({ title: z.string().trim(), description: z.string().trim() })
    )
    .default([]),
  faqs: z
    .array(z.object({ question: z.string().trim(), answer: z.string().trim() }))
    .default([]),
  inquiryLabel: z.string().trim().optional().default(""),
});

const saveServiceInputSchema = z.object({
  id: z.string().optional(),
  categoryId: z.string().min(1),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Invalid slug format."),
  order: z.coerce.number().int().min(0).default(0),
  isFeatured: z.boolean().default(false),
  heroImage: z.string().trim().optional().default(""),
  photos: z.array(z.string().trim()).default([]),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  translations: z.object({
    en: serviceLocaleSchema,
    am: serviceLocaleSchema,
    om: serviceLocaleSchema,
  }),
});

export async function saveServiceAction(
  input: z.infer<typeof saveServiceInputSchema>
) {
  const actor = await requireAdminAction(
    input.id ? "update" : "create",
    "services"
  );

  if (
    input.status === "PUBLISHED" &&
    !(await hasDbPermission(actor, "services", "publish"))
  ) {
    return {
      ok: false,
      message: "You do not have permission to publish services.",
    };
  }

  const parsed = saveServiceInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid service input.",
    };
  }

  if (!parsed.data.translations.en.title) {
    return { ok: false, message: "English service title is required." };
  }

  const data = parsed.data;
  if (data.id) {
    const existing = await db.service.findUnique({
      where: { id: data.id },
      select: { deletedAt: true },
    });
    if (!existing || existing.deletedAt) {
      return { ok: false, message: "This service no longer exists." };
    }
  }
  if (data.heroImage && !isUsableImageUrl(data.heroImage)) {
    return { ok: false, message: IMAGE_URL_MESSAGE };
  }
  if (
    Object.values(data.translations).some((t) =>
      t.faqs.some((faq) => !faq.question || !faq.answer)
    )
  ) {
    return {
      ok: false,
      message: "Write every FAQ on one line like this: Question | Answer",
    };
  }
  const sameSlug = await db.service.findUnique({
    where: { slug: data.slug },
    select: { id: true, deletedAt: true },
  });
  if (sameSlug && sameSlug.id !== data.id) {
    if (!sameSlug.deletedAt) {
      return {
        ok: false,
        message: `Another service already uses the address "${data.slug}". Change the URL slug.`,
      };
    }
    // A deleted service must not block its old address.
    await db.service.update({
      where: { id: sameSlug.id },
      data: { slug: `${data.slug}-deleted-${sameSlug.id}` },
    });
  }
  const service = data.id
    ? await db.service.update({
        where: { id: data.id },
        data: {
          categoryId: data.categoryId,
          slug: data.slug,
          order: data.order,
          isFeatured: data.isFeatured,
          heroImage: data.heroImage || null,
          photos: data.photos,
          status: data.status,
        },
      })
    : await db.service.create({
        data: {
          categoryId: data.categoryId,
          slug: data.slug,
          order: data.order,
          isFeatured: data.isFeatured,
          heroImage: data.heroImage || null,
          photos: data.photos,
          status: data.status,
        },
      });

  for (const locale of ["en", "am", "om"] as AppLocale[]) {
    const tr = data.translations[locale];
    if (!tr.title && !tr.summary && isEmptyRichText(tr.descriptionHtml)) {
      if (data.id && locale !== "en") {
        await db.serviceTranslation.deleteMany({
          where: { serviceId: service.id, locale },
        });
      }
      continue;
    }

    await db.serviceTranslation.upsert({
      where: { serviceId_locale: { serviceId: service.id, locale } },
      update: {
        title: tr.title || data.translations.en.title,
        summary: tr.summary || data.translations.en.summary || "",
        description: sanitizeRichTextHtml(tr.descriptionHtml),
        inclusions: tr.inclusions,
        processSteps: tr.processSteps,
        faqs: tr.faqs,
        inquiryLabel: tr.inquiryLabel || null,
      },
      create: {
        serviceId: service.id,
        locale,
        title: tr.title || data.translations.en.title,
        summary: tr.summary || data.translations.en.summary || "",
        description: sanitizeRichTextHtml(tr.descriptionHtml),
        inclusions: tr.inclusions,
        processSteps: tr.processSteps,
        faqs: tr.faqs,
        inquiryLabel: tr.inquiryLabel || null,
      },
    });
  }

  await writeAuditLog({
    actorId: actor.id,
    action: data.status === "PUBLISHED" ? "SERVICE_PUBLISHED" : "SERVICE_SAVED",
    entity: "Service",
    entityId: service.id,
    after: { slug: service.slug, status: service.status },
  });

  revalidatePath("/admin/services");
  const category = await db.serviceCategory.findUnique({
    where: { id: service.categoryId },
    select: { slug: true },
  });
  for (const loc of ["en", "am", "om"] as const) {
    revalidatePath(`/${loc}/services`);
    revalidatePath(`/${loc}/orthodox-celebrations`);
    if (category) {
      revalidatePath(`/${loc}/services/${category.slug}/${service.slug}`);
    }
  }
  return { ok: true, message: "Service saved.", id: service.id };
}

export async function deleteServiceAction(id: string) {
  const actor = await requireAdminAction("delete", "services");
  const deleted = await db.service.update({
    where: { id },
    data: { deletedAt: new Date() },
    include: { category: { select: { slug: true } } },
  });
  await writeAuditLog({
    actorId: actor.id,
    action: "SERVICE_DELETED",
    entity: "Service",
    entityId: id,
  });
  revalidatePath("/admin/services");
  for (const loc of ["en", "am", "om"] as const) {
    revalidatePath(`/${loc}/services`);
    revalidatePath(`/${loc}/orthodox-celebrations`);
    revalidatePath(`/${loc}/services/${deleted.category.slug}/${deleted.slug}`);
  }
  return { ok: true, message: "Service deleted." };
}

const categoryTextSchema = z.object({
  title: z.string().trim().max(200),
  description: z.string().trim().max(2000),
});

const saveServiceCategoryInputSchema = z.object({
  id: z.string().optional(),
  order: z.coerce.number().int().min(0).max(999),
  image: z.string().trim(),
  translations: z.object({
    en: categoryTextSchema,
    am: categoryTextSchema,
    om: categoryTextSchema,
  }),
});

/** Creates or updates a service category. Its web address never changes. */
export async function saveServiceCategoryAction(
  input: z.input<typeof saveServiceCategoryInputSchema>
): Promise<{ ok: boolean; message: string }> {
  const actor = await requireAdminAction(
    input.id ? "update" : "create",
    "services"
  );
  const parsed = saveServiceCategoryInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "A category text is missing or too long." };
  }
  const { id, order, image, translations } = parsed.data;
  if (!translations.en.title) {
    return { ok: false, message: "English category title is required." };
  }
  if (image && !isUsableImageUrl(image)) {
    return { ok: false, message: IMAGE_URL_MESSAGE };
  }

  const values = { order, image: image || null };
  let categoryId = id;
  if (id) {
    const existing = await db.serviceCategory.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) {
      return { ok: false, message: "This category no longer exists." };
    }
    await db.serviceCategory.update({ where: { id }, data: values });
  } else {
    const slug = slugify(translations.en.title);
    if (await db.serviceCategory.findUnique({ where: { slug } })) {
      return {
        ok: false,
        message: "A category with this name exists already. Use another title.",
      };
    }
    const created = await db.serviceCategory.create({
      data: { slug, ...values },
    });
    categoryId = created.id;
  }

  for (const locale of ["en", "am", "om"] as const) {
    const { title, description } = translations[locale];
    if (!title && !description) {
      await db.serviceCategoryTranslation.deleteMany({
        where: { categoryId: categoryId!, locale },
      });
      continue;
    }
    const text = {
      title: title || translations.en.title,
      description: description || null,
    };
    await db.serviceCategoryTranslation.upsert({
      where: { categoryId_locale: { categoryId: categoryId!, locale } },
      update: text,
      create: { categoryId: categoryId!, locale, ...text },
    });
  }

  await writeAuditLog({
    actorId: actor.id,
    action: id ? "SERVICE_CATEGORY_UPDATED" : "SERVICE_CATEGORY_CREATED",
    entity: "ServiceCategory",
    entityId: categoryId!,
    after: { title: translations.en.title, order },
  });
  revalidatePath("/admin/services");
  revalidatePath("/", "layout");
  return { ok: true, message: "Category saved." };
}

export async function deleteServiceCategoryAction(
  id: string
): Promise<{ ok: boolean; message: string }> {
  const actor = await requireAdminAction("delete", "services");
  const category = await db.serviceCategory.findUnique({
    where: { id },
    include: {
      _count: { select: { services: { where: { deletedAt: null } } } },
    },
  });
  if (!category || category.deletedAt) {
    return { ok: false, message: "This category no longer exists." };
  }
  if (category._count.services > 0) {
    return {
      ok: false,
      message: `This category still has ${category._count.services} service(s). Move or delete them first.`,
    };
  }
  await db.serviceCategory.update({
    where: { id },
    data: { deletedAt: new Date(), slug: `${category.slug}-deleted-${id}` },
  });
  await writeAuditLog({
    actorId: actor.id,
    action: "SERVICE_CATEGORY_DELETED",
    entity: "ServiceCategory",
    entityId: id,
  });
  revalidatePath("/admin/services");
  revalidatePath("/", "layout");
  return { ok: true, message: "Category deleted." };
}
