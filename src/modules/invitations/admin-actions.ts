"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { CACHE_TAGS, revalidateContentTag } from "@/lib/cache-tags";
import { z } from "zod";
import { db } from "@/lib/db";
import type { AppLocale } from "@/modules/i18n/routing";
import { writeAuditLog } from "@/modules/auth/audit";
import {
  hasDbPermission,
  listStaffWhoCan,
  requireAdminAction,
} from "@/modules/auth/guard";
import { IMAGE_URL_MESSAGE, isUsableImageUrl } from "@/lib/image-url";
import { getStorageProvider } from "@/modules/media/storage";
import { invitationLayoutConfigSchema } from "./layout";
import { generateUnguessableSlug, resolveMapUrl } from "./client-helpers";
import {
  invitationCategorySchema,
  invitationOrderNoteSchema,
  invitationOrderStatusSchema,
  invitationSchema,
  invitationTemplateSchema,
  type AttachedOrderFile,
} from "./schema";
import { isValidOrderTransition } from "./workflow";

const templateSaveInputSchema = invitationTemplateSchema.extend({
  id: z.string().optional(),
  translations: z.record(
    z.enum(["en", "am", "om"]),
    z.object({
      title: z.string().trim(),
      description: z.string().trim().optional().default(""),
    })
  ),
});

export async function saveInvitationTemplateAction(
  input: z.infer<typeof templateSaveInputSchema>
) {
  const actor = await requireAdminAction("update", "invitation_templates");

  const parsed = templateSaveInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Invalid template configuration.",
    };
  }

  const data = parsed.data;
  if (!data.translations.en.title) {
    return { ok: false, message: "English title is required." };
  }

  const layoutParsed = invitationLayoutConfigSchema.safeParse(
    data.layoutConfig
  );
  if (!layoutParsed.success) {
    return { ok: false, message: "Invalid layoutConfig JSON." };
  }

  if (data.previewImage && !isUsableImageUrl(data.previewImage)) {
    return { ok: false, message: IMAGE_URL_MESSAGE };
  }
  if (data.id) {
    const existing = await db.invitationTemplate.findUnique({
      where: { id: data.id },
      select: { deletedAt: true, isActive: true },
    });
    if (!existing || existing.deletedAt) {
      return { ok: false, message: "This template no longer exists." };
    }
  }
  const sameSlug = await db.invitationTemplate.findUnique({
    where: { slug: data.slug },
    select: { id: true },
  });
  if (sameSlug && sameSlug.id !== data.id) {
    return {
      ok: false,
      message: `Another template already uses the address "${data.slug}". Change the slug.`,
    };
  }

  let templateId = data.id;

  if (templateId) {
    await db.invitationTemplate.update({
      where: { id: templateId },
      data: {
        categoryId: data.categoryId,
        slug: data.slug,
        previewImage: data.previewImage || null,
        supportedLocales: data.supportedLocales,
        styleTags: data.styleTags,
        layoutConfig: layoutParsed.data,
        isActive: data.isActive,
        order: data.order,
      },
    });
  } else {
    const created = await db.invitationTemplate.create({
      data: {
        categoryId: data.categoryId,
        slug: data.slug,
        previewImage: data.previewImage || null,
        supportedLocales: data.supportedLocales,
        styleTags: data.styleTags,
        layoutConfig: layoutParsed.data,
        isActive: data.isActive,
        order: data.order,
      },
    });
    templateId = created.id;
  }

  for (const loc of ["en", "am", "om"] as const) {
    const tr = data.translations[loc];
    if (!tr.title && !tr.description) {
      await db.invitationTemplateTranslation.deleteMany({
        where: { templateId, locale: loc },
      });
      continue;
    }
    const title = tr.title || data.translations.en.title;
    await db.invitationTemplateTranslation.upsert({
      where: {
        templateId_locale: {
          templateId,
          locale: loc,
        },
      },
      update: {
        title,
        description: tr.description || null,
      },
      create: {
        templateId,
        locale: loc,
        title,
        description: tr.description || null,
      },
    });
  }

  await writeAuditLog({
    actorId: actor.id,
    action: data.id
      ? "INVITATION_TEMPLATE_UPDATED"
      : "INVITATION_TEMPLATE_CREATED",
    entity: "InvitationTemplate",
    entityId: templateId,
    after: { slug: data.slug, isActive: data.isActive },
  });

  revalidatePath("/admin/invitations");
  revalidateContentTag(CACHE_TAGS.invitations);
  revalidatePath("/en/invitations");
  revalidatePath("/am/invitations");
  revalidatePath("/om/invitations");
  revalidatePath(`/en/invitations/${data.slug}`);
  revalidatePath(`/am/invitations/${data.slug}`);
  revalidatePath(`/om/invitations/${data.slug}`);

  return { ok: true, id: templateId, message: "Template saved." };
}

export async function toggleInvitationTemplateActiveAction(
  templateId: string,
  isActive: boolean
) {
  const actor = await requireAdminAction("publish", "invitation_templates");

  const tpl = await db.invitationTemplate.update({
    where: { id: templateId },
    data: { isActive },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: isActive
      ? "INVITATION_TEMPLATE_ACTIVATED"
      : "INVITATION_TEMPLATE_DEACTIVATED",
    entity: "InvitationTemplate",
    entityId: templateId,
    after: { isActive },
  });

  revalidatePath("/admin/invitations");
  revalidateContentTag(CACHE_TAGS.invitations);
  revalidatePath("/en/invitations");
  revalidatePath("/am/invitations");
  revalidatePath("/om/invitations");
  revalidatePath(`/en/invitations/${tpl.slug}`);

  return { ok: true };
}

export async function reorderInvitationTemplateAction(
  templateId: string,
  order: number
) {
  const actor = await requireAdminAction("update", "invitation_templates");

  await db.invitationTemplate.update({
    where: { id: templateId },
    data: { order: Math.max(0, Math.floor(order)) },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "INVITATION_TEMPLATE_REORDERED",
    entity: "InvitationTemplate",
    entityId: templateId,
    after: { order },
  });

  revalidatePath("/admin/invitations");
  revalidateContentTag(CACHE_TAGS.invitations);
  revalidatePath("/en/invitations");
  return { ok: true };
}

const categorySaveInputSchema = invitationCategorySchema.extend({
  id: z.string().optional(),
  translations: z.record(
    z.enum(["en", "am", "om"]),
    z.object({
      title: z.string().trim(),
      description: z.string().trim().optional().default(""),
    })
  ),
});

export async function saveInvitationCategoryAction(
  input: z.infer<typeof categorySaveInputSchema>
) {
  const actor = await requireAdminAction("update", "invitation_templates");

  const parsed = categorySaveInputSchema.safeParse(input);
  if (!parsed.success || !parsed.data.translations.en.title) {
    return { ok: false, message: "Invalid category data." };
  }

  const data = parsed.data;
  const sameSlug = await db.invitationCategory.findUnique({
    where: { slug: data.slug },
    select: { id: true },
  });
  if (sameSlug && sameSlug.id !== data.id) {
    return {
      ok: false,
      message: `Another category already uses the address "${data.slug}". Change the slug.`,
    };
  }
  let categoryId = data.id;

  if (categoryId) {
    await db.invitationCategory.update({
      where: { id: categoryId },
      data: { slug: data.slug, order: data.order },
    });
  } else {
    const created = await db.invitationCategory.create({
      data: { slug: data.slug, order: data.order },
    });
    categoryId = created.id;
  }

  for (const loc of ["en", "am", "om"] as const) {
    const tr = data.translations[loc];
    if (!tr.title && loc !== "en") continue;
    await db.invitationCategoryTranslation.upsert({
      where: {
        categoryId_locale: {
          categoryId,
          locale: loc,
        },
      },
      update: { title: tr.title, description: tr.description || null },
      create: {
        categoryId,
        locale: loc,
        title: tr.title,
        description: tr.description || null,
      },
    });
  }

  await writeAuditLog({
    actorId: actor.id,
    action: data.id
      ? "INVITATION_CATEGORY_UPDATED"
      : "INVITATION_CATEGORY_CREATED",
    entity: "InvitationCategory",
    entityId: categoryId,
    after: { slug: data.slug },
  });

  revalidatePath("/admin/invitations");
  revalidateContentTag(CACHE_TAGS.invitations);
  revalidatePath("/en/invitations");
  revalidatePath("/am/invitations");
  revalidatePath("/om/invitations");

  return { ok: true, id: categoryId, message: "Category saved." };
}

export async function updateInvitationOrderStatusAction(input: {
  orderId: string;
  toStatus: string;
}) {
  const actor = await requireAdminAction("update", "invitation_orders");

  const statusParsed = invitationOrderStatusSchema.safeParse(input.toStatus);
  if (!statusParsed.success) {
    return { ok: false, message: "Invalid order status." };
  }

  const order = await db.invitationOrder.findUnique({
    where: { id: input.orderId },
  });
  if (!order || order.deletedAt) {
    return { ok: false, message: "Order not found." };
  }

  if (!isValidOrderTransition(order.status, statusParsed.data)) {
    return {
      ok: false,
      message: `Transition from ${order.status} to ${statusParsed.data} is not allowed.`,
    };
  }

  await db.invitationOrder.update({
    where: { id: order.id },
    data: { status: statusParsed.data },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "INVITATION_ORDER_STATUS_CHANGED",
    entity: "InvitationOrder",
    entityId: order.id,
    before: { status: order.status },
    after: { status: statusParsed.data },
  });

  revalidatePath("/admin/invitations");
  revalidateContentTag(CACHE_TAGS.invitations);
  revalidatePath(`/admin/invitations/orders/${order.id}`);

  return { ok: true, message: "Order status updated." };
}

export async function assignInvitationOrderAction(input: {
  orderId: string;
  assignedToId: string | null;
}) {
  const actor = await requireAdminAction("assign", "invitation_orders");

  const order = await db.invitationOrder.findUnique({
    where: { id: input.orderId },
  });
  if (!order || order.deletedAt) {
    return { ok: false, message: "Order not found." };
  }

  if (input.assignedToId) {
    const staff = await listStaffWhoCan("invitation_orders", "read");
    if (!staff.some((member) => member.id === input.assignedToId)) {
      return {
        ok: false,
        message: "This person's role cannot open invitation orders.",
      };
    }
  }

  await db.invitationOrder.update({
    where: { id: order.id },
    data: { assignedToId: input.assignedToId || null },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "INVITATION_ORDER_ASSIGNED",
    entity: "InvitationOrder",
    entityId: order.id,
    after: { assignedToId: input.assignedToId },
  });

  revalidatePath("/admin/invitations");
  revalidateContentTag(CACHE_TAGS.invitations);
  revalidatePath(`/admin/invitations/orders/${order.id}`);

  return { ok: true, message: "Order assigned." };
}

export async function addInvitationOrderNoteAction(input: {
  orderId: string;
  body: string;
}) {
  const actor = await requireAdminAction("update", "invitation_orders");

  const parsed = invitationOrderNoteSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Note cannot be empty." };
  }

  const order = await db.invitationOrder.findUnique({
    where: { id: parsed.data.orderId },
  });
  if (!order || order.deletedAt) {
    return { ok: false, message: "Order not found." };
  }

  const existingNotes = Array.isArray(order.internalNotes)
    ? (order.internalNotes as Array<Record<string, unknown>>)
    : [];

  const nextNotes = [
    ...existingNotes,
    {
      id: crypto.randomUUID(),
      authorId: actor.id,
      authorName: actor.name,
      body: parsed.data.body,
      createdAt: new Date().toISOString(),
    },
  ];

  await db.invitationOrder.update({
    where: { id: order.id },
    data: { internalNotes: nextNotes as unknown as object },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "INVITATION_ORDER_NOTE_ADDED",
    entity: "InvitationOrder",
    entityId: order.id,
  });

  revalidatePath(`/admin/invitations/orders/${order.id}`);
  return { ok: true, message: "Note added." };
}

export async function createInvitationFromOrderAction(orderId: string) {
  const actor = await requireAdminAction("update", "invitation_orders");

  const order = await db.invitationOrder.findUnique({
    where: { id: orderId },
    include: {
      invitations: { where: { deletedAt: null }, take: 1 },
    },
  });
  if (!order || order.deletedAt) {
    return { ok: false, message: "Order not found." };
  }

  if (order.invitations[0]) {
    return {
      ok: true,
      invitationId: order.invitations[0].id,
      slug: order.invitations[0].slug,
    };
  }

  const baseSlug = order.clientName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 20);
  const slug = generateUnguessableSlug(baseSlug || "invite");
  const primaryLocale: AppLocale =
    (order.preferredLocales[0] as AppLocale | undefined) ?? "en";

  const attached = Array.isArray(order.attachedFiles)
    ? (order.attachedFiles as Array<{ url?: string }>)
        .map((f) => f.url)
        .filter((u): u is string => Boolean(u))
    : [];

  const created = await db.invitation.create({
    data: {
      orderId: order.id,
      templateId: order.templateId,
      slug,
      locale: primaryLocale,
      status: "DRAFT",
      data: {
        names: order.clientName,
        date: order.eventDate
          ? order.eventDate.toISOString().slice(0, 10)
          : "TBD",
        // The client's notes are for staff. They must never reach the guests.
        message: "",
        photos: attached,
      },
    },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "INVITATION_CREATED_FROM_ORDER",
    entity: "Invitation",
    entityId: created.id,
    after: { orderId: order.id, slug: created.slug },
  });

  revalidatePath("/admin/invitations");
  revalidateContentTag(CACHE_TAGS.invitations);
  revalidatePath(`/admin/invitations/orders/${order.id}`);

  return { ok: true, invitationId: created.id, slug: created.slug };
}

export async function saveClientInvitationAction(
  input: z.infer<typeof invitationSchema> & { id: string }
) {
  const actor = await requireAdminAction("update", "invitations");

  const parsed = invitationSchema
    .extend({ id: z.string().min(1) })
    .safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid invitation data.",
    };
  }

  const existing = await db.invitation.findUnique({
    where: { id: parsed.data.id },
  });
  if (!existing || existing.deletedAt) {
    return { ok: false, message: "Invitation not found." };
  }

  if (parsed.data.status === "PUBLISHED") {
    const canPublish = await requireAdminAction("publish", "invitations").catch(
      () => null
    );
    if (!canPublish) {
      return { ok: false, message: "Not permitted to publish invitations." };
    }
  }

  // Staff who may not see client contact details get an empty owner email in the
  // editor, so their save must keep the stored one.
  const canSeeClientData = await hasDbPermission(
    actor,
    "invitation_orders",
    "read"
  );
  const storedOwnerEmail = (existing.data as { ownerEmail?: string } | null)
    ?.ownerEmail;

  const resolvedMapUrl = resolveMapUrl({
    mapUrl: parsed.data.data.mapUrl,
    lat: parsed.data.data.lat,
    lng: parsed.data.data.lng,
  });

  const nextData = {
    ...parsed.data.data,
    mapUrl: resolvedMapUrl ?? "",
    ...(canSeeClientData ? {} : { ownerEmail: storedOwnerEmail ?? "" }),
  };

  const updated = await db.invitation.update({
    where: { id: existing.id },
    data: {
      templateId: parsed.data.templateId,
      locale: parsed.data.locale,
      data: nextData,
      status: parsed.data.status,
      publishedAt:
        parsed.data.status === "PUBLISHED" && !existing.publishedAt
          ? new Date()
          : existing.publishedAt,
      expiresAt: parsed.data.expiresAt ?? null,
      rsvpEnabled: parsed.data.rsvpEnabled,
      rsvpDeadline: parsed.data.rsvpDeadline ?? null,
    },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "INVITATION_UPDATED",
    entity: "Invitation",
    entityId: updated.id,
    before: { status: existing.status },
    after: { status: updated.status, slug: updated.slug },
  });

  revalidatePath("/admin/invitations");
  revalidateContentTag(CACHE_TAGS.invitations);
  revalidatePath(`/admin/invitations/${updated.id}`);
  revalidatePath(`/admin/invitations/editor/${updated.id}`);
  revalidatePath(`/en/invite/${updated.slug}`);
  revalidatePath(`/am/invite/${updated.slug}`);
  revalidatePath(`/om/invite/${updated.slug}`);

  return { ok: true, message: "Invitation saved." };
}

export async function regenerateInvitationSlugAction(invitationId: string) {
  const actor = await requireAdminAction("update", "invitations");

  const existing = await db.invitation.findUnique({
    where: { id: invitationId },
  });
  if (!existing || existing.deletedAt) {
    return { ok: false, message: "Invitation not found." };
  }

  const newSlug = generateUnguessableSlug("invite");
  await db.invitation.update({
    where: { id: existing.id },
    data: { slug: newSlug },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "INVITATION_SLUG_REGENERATED",
    entity: "Invitation",
    entityId: existing.id,
    before: { slug: existing.slug },
    after: { slug: newSlug },
  });

  revalidatePath(`/admin/invitations/${existing.id}`);
  revalidatePath(`/admin/invitations/editor/${existing.id}`);
  return { ok: true, slug: newSlug, message: "Invitation link regenerated." };
}

export async function toggleRsvpDuplicateAction(input: {
  invitationId: string;
  rsvpId: string;
  isDuplicate: boolean;
}) {
  const actor = await requireAdminAction("update", "invitations");

  const invitation = await db.invitation.findUnique({
    where: { id: input.invitationId },
  });
  if (!invitation || invitation.deletedAt) {
    return { ok: false, message: "Invitation not found." };
  }

  const cfg = (invitation.guestListConfig ?? {}) as {
    markedDuplicateIds?: string[];
  };
  const current = new Set(cfg.markedDuplicateIds ?? []);
  if (input.isDuplicate) {
    current.add(input.rsvpId);
  } else {
    current.delete(input.rsvpId);
  }

  await db.invitation.update({
    where: { id: invitation.id },
    data: {
      guestListConfig: {
        ...cfg,
        markedDuplicateIds: Array.from(current),
      },
    },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "INVITATION_RSVP_DUPLICATE_TOGGLED",
    entity: "Invitation",
    entityId: invitation.id,
    after: { rsvpId: input.rsvpId, isDuplicate: input.isDuplicate },
  });

  revalidatePath(`/admin/invitations/${invitation.id}`);
  revalidatePath(`/admin/invitations/editor/${invitation.id}`);
  return { ok: true };
}

/** Deletes one guest reply, for example when a guest asks for their data to be removed. */
export async function deleteRsvpAction(input: {
  invitationId: string;
  rsvpId: string;
}) {
  const actor = await requireAdminAction("update", "invitations");
  if (!(await hasDbPermission(actor, "invitation_orders", "read"))) {
    return { ok: false, message: "Your role cannot manage guest replies." };
  }

  const { count } = await db.rsvpResponse.deleteMany({
    where: { id: input.rsvpId, invitationId: input.invitationId },
  });
  if (count === 0) {
    return { ok: false, message: "Guest reply not found." };
  }

  await writeAuditLog({
    actorId: actor.id,
    action: "INVITATION_RSVP_DELETED",
    entity: "Invitation",
    entityId: input.invitationId,
    after: { rsvpId: input.rsvpId },
  });

  revalidatePath(`/admin/invitations/${input.invitationId}`);
  revalidatePath(`/admin/invitations/editor/${input.invitationId}`);
  return { ok: true, message: "Guest reply deleted." };
}

/**
 * Removes a client's details, uploaded photos, invitation and guest replies.
 * The order row stays, without personal data, so order numbers stay correct.
 */
export async function anonymizeInvitationOrderAction(orderId: string) {
  const actor = await requireAdminAction("update", "invitation_orders");

  const order = await db.invitationOrder.findUnique({
    where: { id: orderId },
    include: { invitations: { select: { id: true, slug: true } } },
  });
  if (!order || order.deletedAt) {
    return { ok: false, message: "Order not found." };
  }

  const invitationIds = order.invitations.map((inv) => inv.id);
  await db.$transaction([
    db.invitationOrder.update({
      where: { id: order.id },
      data: {
        clientName: "Anonymized",
        email: `anonymized-${order.id}@redacted.local`,
        phone: "REDACTED",
        customizationNotes: null,
        attachedFiles: [],
        internalNotes: [],
        deletedAt: new Date(),
      },
    }),
    db.rsvpResponse.deleteMany({
      where: { invitationId: { in: invitationIds } },
    }),
    db.invitation.updateMany({
      where: { id: { in: invitationIds } },
      data: {
        status: "DISABLED",
        data: { names: "Anonymized", date: "TBD", photos: [] },
        deletedAt: new Date(),
      },
    }),
  ]);

  const failedFiles = await deleteOrderFiles(order.attachedFiles);

  await writeAuditLog({
    actorId: actor.id,
    action: "INVITATION_ORDER_ANONYMIZED",
    entity: "InvitationOrder",
    entityId: order.id,
    after: { invitations: invitationIds.length, failedFiles },
  });

  revalidatePath("/admin/invitations");
  revalidateContentTag(CACHE_TAGS.invitations);
  for (const { slug } of order.invitations) {
    for (const locale of ["en", "am", "om"]) {
      revalidatePath(`/${locale}/invite/${slug}`);
    }
  }
  return {
    ok: true,
    message:
      failedFiles === 0
        ? "Client details removed."
        : `Client details removed, but ${failedFiles} uploaded photos could not be deleted from storage.`,
  };
}

/**
 * The file list comes from the public order form, so a file is deleted only when
 * it is an order upload and not a picture of the website's own media library.
 */
async function deleteOrderFiles(files: unknown): Promise<number> {
  if (!Array.isArray(files)) return 0;
  const storage = getStorageProvider();
  let failed = 0;
  for (const file of files as AttachedOrderFile[]) {
    if (!file.publicId) continue;
    try {
      const inLibrary = await db.mediaAsset.count({
        where: { OR: [{ publicId: file.publicId }, { url: file.url }] },
      });
      const isOrderUpload =
        storage.name === "local"
          ? file.url === storage.getUrl(file.publicId)
          : file.publicId.startsWith("invitation-orders/");
      if (inLibrary > 0 || !isOrderUpload) {
        failed += 1;
        continue;
      }
      await storage.delete(file.publicId, "image");
    } catch {
      failed += 1;
    }
  }
  return failed;
}

export async function deleteInvitationTemplateAction(id: string) {
  const actor = await requireAdminAction("delete", "invitation_templates");
  const existing = await db.invitationTemplate.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    return { ok: false, message: "Template not found." };
  }

  await db.invitationTemplate.update({
    where: { id },
    data: { deletedAt: new Date(), isActive: false },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "INVITATION_TEMPLATE_DELETED",
    entity: "InvitationTemplate",
    entityId: id,
    before: { slug: existing.slug },
  });

  revalidatePath("/admin/invitations");
  revalidateContentTag(CACHE_TAGS.invitations);
  return { ok: true, message: "Template deleted." };
}

export async function deleteInvitationCategoryAction(id: string) {
  const actor = await requireAdminAction("delete", "invitation_templates");
  const existing = await db.invitationCategory.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    return { ok: false, message: "Category not found." };
  }

  const activeTemplates = await db.invitationTemplate.count({
    where: { categoryId: id, deletedAt: null },
  });
  if (activeTemplates > 0) {
    return {
      ok: false,
      message: `Cannot delete category with ${activeTemplates} active template(s). Reassign or delete them first.`,
    };
  }

  await db.invitationCategory.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "INVITATION_CATEGORY_DELETED",
    entity: "InvitationCategory",
    entityId: id,
    before: { slug: existing.slug },
  });

  revalidatePath("/admin/invitations");
  revalidateContentTag(CACHE_TAGS.invitations);
  return { ok: true, message: "Category deleted." };
}

export async function deleteInvitationOrderAction(orderId: string) {
  const actor = await requireAdminAction("delete", "invitation_orders");
  const existing = await db.invitationOrder.findUnique({
    where: { id: orderId },
  });
  if (!existing || existing.deletedAt) {
    return { ok: false, message: "Order not found." };
  }

  await db.invitationOrder.update({
    where: { id: orderId },
    data: { deletedAt: new Date() },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "INVITATION_ORDER_DELETED",
    entity: "InvitationOrder",
    entityId: orderId,
    before: { clientName: existing.clientName, status: existing.status },
  });

  revalidatePath("/admin/invitations");
  return { ok: true, message: "Invitation order deleted." };
}

export async function deleteClientInvitationAction(invitationId: string) {
  const actor = await requireAdminAction("delete", "invitations");
  const existing = await db.invitation.findUnique({
    where: { id: invitationId },
  });
  if (!existing || existing.deletedAt) {
    return { ok: false, message: "Invitation not found." };
  }

  await db.invitation.update({
    where: { id: invitationId },
    data: { deletedAt: new Date(), status: "DISABLED" },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "CLIENT_INVITATION_DELETED",
    entity: "Invitation",
    entityId: invitationId,
    before: { slug: existing.slug, status: existing.status },
  });

  revalidatePath("/admin/invitations");
  revalidateContentTag(CACHE_TAGS.invitations);
  for (const locale of ["en", "am", "om"]) {
    revalidatePath(`/${locale}/invite/${existing.slug}`);
  }
  return { ok: true, message: "Client invitation deleted." };
}
