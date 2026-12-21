"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { writeAuditLog } from "@/modules/auth/audit";
import { requireAdminAction } from "@/modules/auth/guard";
import { can } from "@/modules/auth/permissions";
import type { AppLocale } from "@/modules/i18n/routing";
import { sanitizeRichTextHtml } from "@/modules/content/sanitize";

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

  if (input.status === "PUBLISHED" && !can(actor, "publish", "services")) {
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
    if (!tr.title && !tr.summary && !tr.descriptionHtml) continue;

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
