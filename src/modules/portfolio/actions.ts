"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { writeAuditLog } from "@/modules/auth/audit";
import { requireAdminAction } from "@/modules/auth/guard";
import { can } from "@/modules/auth/permissions";
import type { AppLocale } from "@/modules/i18n/routing";
import { sanitizeRichTextHtml } from "@/modules/content/sanitize";

const projectLocaleSchema = z.object({
  title: z.string().trim().optional().default(""),
  descriptionHtml: z.string().optional().default(""),
  concept: z.string().trim().optional().default(""),
  servicesProvided: z.array(z.string().trim().min(1)).default([]),
});

const saveProjectInputSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Invalid slug format."),
  category: z.enum([
    "ORTHODOX_WEDDING",
    "BAPTISM_CHRISTENING",
    "RELIGIOUS_CELEBRATION",
    "FAMILY_EVENT",
    "CHURCH_EVENT",
    "CORPORATE_INSTITUTIONAL",
  ]),
  eventDate: z.string().optional().default(""),
  location: z.string().trim().optional().default(""),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  isFeatured: z.boolean().default(false),
  clientPermissionGranted: z.boolean().default(false),
  permissionNote: z.string().trim().optional().default(""),
  mediaIds: z.array(z.string()).default([]),
  translations: z.object({
    en: projectLocaleSchema,
    am: projectLocaleSchema,
    om: projectLocaleSchema,
  }),
});

export async function savePortfolioProjectAction(
  input: z.infer<typeof saveProjectInputSchema>
) {
  const actor = await requireAdminAction(
    input.id ? "update" : "create",
    "portfolio"
  );

  if (input.status === "PUBLISHED" && !can(actor, "publish", "portfolio")) {
    return {
      ok: false,
      message: "You do not have permission to publish portfolio projects.",
    };
  }

  const parsed = saveProjectInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid project input.",
    };
  }

  if (
    parsed.data.status === "PUBLISHED" &&
    !parsed.data.clientPermissionGranted
  ) {
    return {
      ok: false,
      message:
        "Cannot publish portfolio project without explicit client permission.",
    };
  }

  if (!parsed.data.translations.en.title) {
    return { ok: false, message: "English project title is required." };
  }

  const data = parsed.data;
  const eventDate = data.eventDate ? new Date(data.eventDate) : null;

  const project = data.id
    ? await db.portfolioProject.update({
        where: { id: data.id },
        data: {
          slug: data.slug,
          category: data.category,
          eventDate,
          location: data.location || null,
          status: data.status,
          isFeatured: data.isFeatured,
          clientPermissionGranted: data.clientPermissionGranted,
          permissionNote: data.permissionNote || null,
        },
      })
    : await db.portfolioProject.create({
        data: {
          slug: data.slug,
          category: data.category,
          eventDate,
          location: data.location || null,
          status: data.status,
          isFeatured: data.isFeatured,
          clientPermissionGranted: data.clientPermissionGranted,
          permissionNote: data.permissionNote || null,
        },
      });

  for (const locale of ["en", "am", "om"] as AppLocale[]) {
    const tr = data.translations[locale];
    if (!tr.title && !tr.descriptionHtml) continue;

    await db.projectTranslation.upsert({
      where: { projectId_locale: { projectId: project.id, locale } },
      update: {
        title: tr.title || data.translations.en.title,
        description: sanitizeRichTextHtml(tr.descriptionHtml),
        concept: tr.concept || null,
        servicesProvided: tr.servicesProvided,
      },
      create: {
        projectId: project.id,
        locale,
        title: tr.title || data.translations.en.title,
        description: sanitizeRichTextHtml(tr.descriptionHtml),
        concept: tr.concept || null,
        servicesProvided: tr.servicesProvided,
      },
    });
  }

  // Update ordered gallery media links
  await db.projectMedia.deleteMany({ where: { projectId: project.id } });
  if (data.mediaIds.length > 0) {
    await db.projectMedia.createMany({
      data: data.mediaIds.map((mediaId, idx) => ({
        projectId: project.id,
        mediaId,
        order: idx,
      })),
    });
  }

  await writeAuditLog({
    actorId: actor.id,
    action:
      data.status === "PUBLISHED" ? "PORTFOLIO_PUBLISHED" : "PORTFOLIO_SAVED",
    entity: "PortfolioProject",
    entityId: project.id,
    after: {
      slug: project.slug,
      status: project.status,
      clientPermissionGranted: project.clientPermissionGranted,
    },
  });

  revalidatePath("/admin/portfolio");
  revalidatePath("/sitemap.xml");
  for (const loc of ["en", "am", "om"] as const) {
    revalidatePath(`/${loc}`);
    revalidatePath(`/${loc}/weddings`);
    revalidatePath(`/${loc}/portfolio`);
    revalidatePath(`/${loc}/portfolio/${project.slug}`);
  }
  return { ok: true, message: "Portfolio project saved.", id: project.id };
}

export async function deletePortfolioProjectAction(id: string) {
  const actor = await requireAdminAction("delete", "portfolio");
  const deleted = await db.portfolioProject.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  await writeAuditLog({
    actorId: actor.id,
    action: "PORTFOLIO_DELETED",
    entity: "PortfolioProject",
    entityId: id,
  });
  revalidatePath("/admin/portfolio");
  revalidatePath("/sitemap.xml");
  for (const loc of ["en", "am", "om"] as const) {
    revalidatePath(`/${loc}`);
    revalidatePath(`/${loc}/weddings`);
    revalidatePath(`/${loc}/portfolio`);
    revalidatePath(`/${loc}/portfolio/${deleted.slug}`);
  }
  return { ok: true, message: "Portfolio project deleted." };
}
