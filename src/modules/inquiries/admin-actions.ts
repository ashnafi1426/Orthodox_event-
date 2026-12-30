"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { writeAuditLog } from "@/modules/auth/audit";
import { listStaffWhoCan, requireAdminAction } from "@/modules/auth/guard";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import {
  inquiryNoteSchema,
  inquiryReplySchema,
  inquiryStatusUpdateSchema,
} from "./schema";
import { buildExpiredInquiryWhere, getInquiryRetentionDays } from "./retention";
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

  if (parsed.data.toStatus === "CANCELLED" && !parsed.data.note?.trim()) {
    return {
      ok: false,
      message: "Please provide a reason when cancelling an inquiry.",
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

/** Emails the client and keeps a copy of the answer in the internal notes. */
export async function sendInquiryReplyAction(input: {
  inquiryId: string;
  subject: string;
  body: string;
}) {
  const actor = await requireAdminAction("update", "inquiries");

  const parsed = inquiryReplySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Write a subject and a message first." };
  }

  const inquiry = await db.inquiry.findUnique({
    where: { id: parsed.data.inquiryId },
  });
  if (!inquiry || inquiry.deletedAt) {
    return { ok: false, message: "Inquiry not found." };
  }

  if (!isEmailConfigured()) {
    return {
      ok: false,
      message: "Email is not set up on this website. Nothing was sent.",
    };
  }

  const sent = await sendEmail({
    to: inquiry.email,
    subject: parsed.data.subject,
    text: parsed.data.body,
    replyTo: process.env.CONTACT_EMAIL_TO?.trim() || undefined,
  });
  if (!sent) {
    console.error(`Failed to send reply for inquiry ${inquiry.id}`);
    return { ok: false, message: "The email could not be sent. Try again." };
  }

  await db.inquiryNote.create({
    data: {
      inquiryId: inquiry.id,
      authorId: actor.id,
      body: `Email sent to client\nSubject: ${parsed.data.subject}\n\n${parsed.data.body}`,
    },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "INQUIRY_REPLY_SENT",
    entity: "Inquiry",
    entityId: inquiry.id,
  });

  revalidatePath(`/admin/inquiries/${inquiry.id}`);
  return { ok: true, message: "Email sent. A copy is in the notes." };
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

  if (assignedToId) {
    const staff = await listStaffWhoCan("inquiries", "read");
    if (!staff.some((member) => member.id === assignedToId)) {
      return {
        ok: false,
        message: "This person's role cannot open inquiries.",
      };
    }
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

/**
 * Removes everything that can identify the client. Staff notes and status notes
 * go too, because they often repeat names, phone numbers and call details.
 */
function anonymizeInquiryWrites(inquiryId: string) {
  return [
    db.inquiry.update({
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
    }),
    db.inquiryNote.deleteMany({ where: { inquiryId } }),
    db.inquiryStatusHistory.updateMany({
      where: { inquiryId },
      data: { note: null },
    }),
  ];
}

export async function anonymizeInquiryAction(inquiryId: string) {
  const actor = await requireAdminAction("update", "inquiries");

  const inquiry = await db.inquiry.findUnique({ where: { id: inquiryId } });
  if (!inquiry) {
    return { ok: false, message: "Inquiry not found." };
  }

  await db.$transaction(anonymizeInquiryWrites(inquiryId));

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

/** Anonymizes completed and cancelled inquiries older than the saved retention period. */
export async function anonymizeExpiredInquiriesAction() {
  const actor = await requireAdminAction("update", "inquiries");

  const expired = await db.inquiry.findMany({
    where: buildExpiredInquiryWhere(await getInquiryRetentionDays()),
    select: { id: true },
  });

  for (const { id } of expired) {
    await db.$transaction(anonymizeInquiryWrites(id));
    await writeAuditLog({
      actorId: actor.id,
      action: "INQUIRY_ANONYMIZED",
      entity: "Inquiry",
      entityId: id,
      after: { reason: "retention period" },
    });
  }

  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
  return {
    ok: true,
    message: `${expired.length} old inquiries anonymized.`,
  };
}

export async function deleteInquiryAction(inquiryId: string) {
  const actor = await requireAdminAction("delete", "inquiries");

  const existing = await db.inquiry.findUnique({ where: { id: inquiryId } });
  if (!existing || existing.deletedAt) {
    return { ok: false, message: "Inquiry not found." };
  }

  await db.inquiry.update({
    where: { id: inquiryId },
    data: { deletedAt: new Date() },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "INQUIRY_DELETED",
    entity: "Inquiry",
    entityId: inquiryId,
    before: { fullName: existing.fullName, status: existing.status },
  });

  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
  return { ok: true, message: "Inquiry deleted." };
}
