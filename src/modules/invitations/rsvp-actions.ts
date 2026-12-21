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
import type { InvitationRenderData } from "./layout";
import { rsvpResponseSchema } from "./schema";

export interface RsvpSubmitResult {
  ok: boolean;
  messageKey?: string;
  fieldErrors?: Record<string, string>;
  rsvpId?: string;
}

async function getClientIp(): Promise<string> {
  const hdrs = await headers();
  const forwarded = hdrs.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() ?? "unknown";
  }
  return hdrs.get("x-real-ip") ?? "unknown";
}

async function notifyOwnerOfRsvp(input: {
  ownerEmail?: string;
  invitationNames: string;
  guestName: string;
  attending: string;
  partySize: number;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !input.ownerEmail) return;

  try {
    const resend = new Resend(apiKey);
    const fromEmail =
      process.env.RESEND_FROM_EMAIL ??
      "SEPHÉLIA <notifications@sephelia.local>";
    await resend.emails.send({
      from: fromEmail,
      to: input.ownerEmail,
      subject: `[SEPHÉLIA] New RSVP for ${input.invitationNames}`,
      text: `${input.guestName} responded "${input.attending}" (party size: ${input.partySize}) for ${input.invitationNames}.`,
    });
  } catch {
    console.error("Failed to send owner RSVP notification");
  }
}

export async function submitRsvpAction(
  input: unknown
): Promise<RsvpSubmitResult> {
  const parsed = rsvpResponseSchema.safeParse(input);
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
  if (!checkInquiryRateLimit(`rsvp:${data.invitationId}:${ipHash}`).allowed) {
    return { ok: false, messageKey: "rateLimited" };
  }

  const turnstileOk = await verifyTurnstileToken(data.turnstileToken, clientIp);
  if (!turnstileOk) {
    return { ok: false, messageKey: "captchaFailed" };
  }

  const invitation = await db.invitation.findFirst({
    where: {
      id: data.invitationId,
      status: "PUBLISHED",
      deletedAt: null,
    },
  });

  if (!invitation) {
    return { ok: false, messageKey: "invitationUnavailable" };
  }

  const now = new Date();
  if (invitation.expiresAt && invitation.expiresAt < now) {
    return { ok: false, messageKey: "invitationExpired" };
  }

  if (!invitation.rsvpEnabled) {
    return { ok: false, messageKey: "rsvpClosed" };
  }

  if (invitation.rsvpDeadline && invitation.rsvpDeadline < now) {
    return { ok: false, messageKey: "rsvpDeadlinePassed" };
  }

  // Duplicate protection: check normalized guestName + (phone/email or ipHash)
  const existing = await db.rsvpResponse.findFirst({
    where: {
      invitationId: invitation.id,
      guestName: { equals: data.guestName.trim(), mode: "insensitive" },
      OR: [
        ...(data.email
          ? [
              {
                email: {
                  equals: data.email.trim(),
                  mode: "insensitive" as const,
                },
              },
            ]
          : []),
        ...(data.phone ? [{ phone: data.phone.trim() }] : []),
        { ipHash },
      ],
    },
  });

  if (existing) {
    return { ok: false, messageKey: "alreadySubmitted" };
  }

  const rsvp = await db.rsvpResponse.create({
    data: {
      invitationId: invitation.id,
      guestName: data.guestName.trim(),
      phone: data.phone?.trim() || null,
      email: data.email?.trim() || null,
      attending: data.attending,
      partySize: data.attending === "NO" ? 1 : data.partySize,
      message: data.message?.trim() || null,
      ipHash,
    },
  });

  const invData = invitation.data as unknown as InvitationRenderData;
  if (invData.notifyOwnerOnRsvp && invData.ownerEmail) {
    await notifyOwnerOfRsvp({
      ownerEmail: invData.ownerEmail,
      invitationNames: invData.names || invitation.slug,
      guestName: data.guestName.trim(),
      attending: data.attending,
      partySize: data.partySize,
    });
  }

  return { ok: true, rsvpId: rsvp.id };
}
