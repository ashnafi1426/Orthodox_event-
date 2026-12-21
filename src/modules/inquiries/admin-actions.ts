"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { writeAuditLog } from "@/modules/auth/audit";
import { requireAdminAction } from "@/modules/auth/guard";
import { inquiryNoteSchema, inquiryStatusUpdateSchema } from "./schema";
import { isValidStatusTransition } from "./workflow";

export async function updateInquiryStatusAction(input: {
  inquiryId: string;
  toStatus: string;
  note?: string;
}) {
  const actor = await requireAdminAction("update", "inquiries");

  const parsed = inquiryStatusUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Invalid status update." };
  }

  const inquiry = await db.inquiry.findUnique({
    where: { id: parsed.data.inquiryId },
  });
  if (!inquiry || inquiry.deletedAt) {
    return { ok: false, message: "Inquiry not found." };
  }

  if (!isValidStatusTransition(inquiry.status, parsed.data.toStatus)) {
    return {
      ok: false,
      message: `Transition from ${inquiry.status} to ${parsed.data.toStatus} is not allowed.`,
    };
  }

  await db.$transaction([
    db.inquiry.update({
      where: { id: inquiry.id },
      data: { status: parsed.data.toStatus },
    }),
    db.inquiryStatusHistory.create({
      data: {
        inquiryId: inquiry.id,
        changedById: actor.id,
        fromStatus: inquiry.status,
        toStatus: parsed.data.toStatus,
        note: parsed.data.note || null,
      },
    }),
  ]);

  await writeAuditLog({
    actorId: actor.id,
    action: "INQUIRY_STATUS_CHANGED",
    entity: "Inquiry",
    entityId: inquiry.id,
    before: { status: inquiry.status },
    after: { status: parsed.data.toStatus },
  });

  revalidatePath("/admin/inquiries");
  revalidatePath(`/admin/inquiries/${inquiry.id}`);
  revalidatePath("/admin");
  return { ok: true, message: "Status updated." };
}

export async function addInquiryNoteAction(input: {
  inquiryId: string;
  body: string;
}) {
  const actor = await requireAdminAction("update", "inquiries");

  const parsed = inquiryNoteSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Note cannot be empty." };
  }

  const inquiry = await db.inquiry.findUnique({
    where: { id: parsed.data.inquiryId },
  });
  if (!inquiry || inquiry.deletedAt) {
    return { ok: false, message: "Inquiry not found." };
  }

  await db.inquiryNote.create({
    data: {
      inquiryId: inquiry.id,
      authorId: actor.id,
      body: parsed.data.body.trim(),
    },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "INQUIRY_NOTE_ADDED",
    entity: "Inquiry",
    entityId: inquiry.id,
  });

  revalidatePath(`/admin/inquiries/${inquiry.id}`);
  return { ok: true, message: "Internal note added." };
}

export async function assignInquiryAction(
  inquiryId: string,
  assignedToId: string | null
) {
  const actor = await requireAdminAction("assign", "inquiries");

  const inquiry = await db.inquiry.findUnique({ where: { id: inquiryId } });
  if (!inquiry || inquiry.deletedAt) {
    return { ok: false, message: "Inquiry not found." };
  }

  await db.inquiry.update({
    where: { id: inquiryId },
    data: { assignedToId: assignedToId || null },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "INQUIRY_ASSIGNED",
    entity: "Inquiry",
    entityId: inquiryId,
    before: { assignedToId: inquiry.assignedToId },
    after: { assignedToId: assignedToId || null },
  });

  revalidatePath("/admin/inquiries");
  revalidatePath(`/admin/inquiries/${inquiryId}`);
  return { ok: true, message: "Assignment updated." };
}

export async function anonymizeInquiryAction(inquiryId: string) {
  const actor = await requireAdminAction("update", "inquiries");

  const inquiry = await db.inquiry.findUnique({ where: { id: inquiryId } });
  if (!inquiry) {
    return { ok: false, message: "Inquiry not found." };
  }

  await db.inquiry.update({
    where: { id: inquiryId },
    data: {
      fullName: "Anonymized",
      email: `anonymized-${inquiryId}@redacted.local`,
      phone: "REDACTED",
      message: null,
      preferredVenue: null,
      eventLocation: null,
      deletedAt: new Date(),
    },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "INQUIRY_ANONYMIZED",
    entity: "Inquiry",
    entityId: inquiryId,
  });

  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
  return { ok: true, message: "Inquiry anonymized and archived." };
}

export async function saveInquiryRetentionAction(retentionDays: number) {
  const actor = await requireAdminAction("update", "inquiries");
  const parsed = z.number().int().min(30).max(3650).safeParse(retentionDays);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Retention period must be between 30 and 3650 days.",
    };
  }

  await db.siteSetting.upsert({
    where: { key: "inquiry_retention" },
    update: { value: { retentionDays: parsed.data } },
    create: { key: "inquiry_retention", value: { retentionDays: parsed.data } },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "INQUIRY_RETENTION_UPDATED",
    entity: "SiteSetting",
    entityId: "inquiry_retention",
    after: { retentionDays: parsed.data },
  });

  revalidatePath("/admin/inquiries");
  return { ok: true, message: "Retention policy updated." };
}
