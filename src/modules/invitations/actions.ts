"use server";

import { headers } from "next/headers";
import { Resend } from "resend";
import { db } from "@/lib/db";
import {
  checkInquiryRateLimit,
  hashClientIp,
  isSpamSubmission,
  verifyTurnstileToken,
} from "@/modules/inquiries/spam";
import { invitationOrderFormSchema } from "./schema";

export interface InvitationOrderSubmitResult {
  ok: boolean;
  messageKey?: string;
  fieldErrors?: Record<string, string>;
  orderId?: string;
}

async function getClientIp(): Promise<string> {
  const hdrs = await headers();
  const forwarded = hdrs.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() ?? "unknown";
  }
  return hdrs.get("x-real-ip") ?? "unknown";
}

async function notifyStaffOfOrder(order: {
  id: string;
  templateTitle: string;
  preferredLocales: string[];
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const adminTo = process.env.CONTACT_EMAIL_TO;
  if (!apiKey || !adminTo) return;

  try {
    const resend = new Resend(apiKey);
    const fromEmail =
      process.env.RESEND_FROM_EMAIL ??
      "SEPHÉLIA <notifications@sephelia.local>";
    await resend.emails.send({
      from: fromEmail,
      to: adminTo,
      subject: `[SEPHÉLIA] New Invitation Order — ${order.templateTitle}`,
      text: `A new digital invitation order (${order.id}) was submitted for template "${order.templateTitle}" (languages: ${order.preferredLocales.join(", ")}).\n\nReview it in /admin/invitations.`,
    });
  } catch {
    // Log without PII so order is never lost
    console.error(
      `Failed to send staff email for invitation order ${order.id}`
    );
  }
}

export async function createInvitationOrderAction(
  input: unknown
): Promise<InvitationOrderSubmitResult> {
  const parsed = invitationOrderFormSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { ok: false, messageKey: "validationFailed", fieldErrors };
  }

  const data = parsed.data;

  if (
    isSpamSubmission({
      honeypot: data.honeypot,
      formLoadedAt: data.formStartedAt,
    })
  ) {
    return { ok: false, messageKey: "spamRejected" };
  }

  const clientIp = await getClientIp();
  const ipHash = hashClientIp(clientIp);
  if (!checkInquiryRateLimit(`inv-order:${ipHash}`).allowed) {
    return { ok: false, messageKey: "rateLimited" };
  }

  const turnstileOk = await verifyTurnstileToken(data.turnstileToken, clientIp);
  if (!turnstileOk) {
    return { ok: false, messageKey: "captchaFailed" };
  }

  const template = await db.invitationTemplate.findFirst({
    where: {
      id: data.templateId,
      isActive: true,
      deletedAt: null,
    },
    include: { translations: true },
  });

  if (!template) {
    return { ok: false, messageKey: "templateUnavailable" };
  }

  const parsedDate = data.eventDate ? new Date(data.eventDate) : null;
  const validEventDate =
    parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null;

  const order = await db.invitationOrder.create({
    data: {
      clientName: data.clientName,
      email: data.email,
      phone: data.phone,
      templateId: template.id,
      eventDate: validEventDate,
      preferredLocales: data.preferredLocales,
      customizationNotes: data.customizationNotes || null,
      attachedFiles: data.attachedFiles,
      status: "NEW",
    },
  });

  const enTitle =
    template.translations.find((t) => t.locale === "en")?.title ??
    template.slug;

  await notifyStaffOfOrder({
    id: order.id,
    templateTitle: enTitle,
    preferredLocales: data.preferredLocales,
  });

  return { ok: true, orderId: order.id };
}
