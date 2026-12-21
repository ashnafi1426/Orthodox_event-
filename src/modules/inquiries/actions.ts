"use server";

import { headers } from "next/headers";
import { db } from "@/lib/db";
import { sendInquiryEmails } from "./email";
import {
  checkInquiryRateLimit,
  hashClientIp,
  isSpamSubmission,
  verifyTurnstileToken,
} from "./spam";
import {
  generalInquiryFormSchema,
  weddingInquiryFormSchema,
  type GeneralInquiryInput,
  type WeddingInquiryInput,
} from "./validation";

export interface InquirySubmitResult {
  ok: boolean;
  inquiryId?: string;
  errorCode?: string;
  fieldErrors?: Record<string, string>;
}

async function getClientIp(): Promise<string> {
  try {
    const h = await headers();
    return h.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  } catch {
    return "127.0.0.1";
  }
}

export async function submitWeddingInquiryAction(
  rawInput: WeddingInquiryInput
): Promise<InquirySubmitResult> {
  const ip = await getClientIp();
  const ipHash = hashClientIp(ip);

  if (!checkInquiryRateLimit(ipHash).allowed) {
    return { ok: false, errorCode: "rateLimited" };
  }

  const parsed = weddingInquiryFormSchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { ok: false, errorCode: "validationFailed", fieldErrors };
  }

  const data = parsed.data;

  if (
    isSpamSubmission({
      honeypot: data.honeypot,
      formLoadedAt: data.formLoadedAt,
    })
  ) {
    return { ok: false, errorCode: "spamRejected" };
  }

  const turnstileOk = await verifyTurnstileToken(data.turnstileToken, ip);
  if (!turnstileOk) {
    return {
      ok: false,
      errorCode: "captchaFailed",
      fieldErrors: { turnstileToken: "captchaRequired" },
    };
  }

  const eventDate = data.weddingDate ? new Date(data.weddingDate) : null;
  const validEventDate =
    eventDate && !Number.isNaN(eventDate.getTime()) ? eventDate : null;

  const created = await db.inquiry.create({
    data: {
      type: "WEDDING",
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      eventType: "Orthodox Wedding",
      eventDate: validEventDate,
      preferredVenue: data.preferredVenue || null,
      guestCountRange: data.guestCountRange || null,
      ceremonyType: data.ceremonyType || null,
      services: data.services,
      budgetRange: data.budgetRange || null,
      message: data.message || null,
      locale: data.locale,
      source: "weddings-page",
      status: "NEW",
      consentPrivacy: true,
      consentTimestamp: new Date(),
      statusHistory: {
        create: {
          fromStatus: null,
          toStatus: "NEW",
          note: "Submitted via Wedding Consultation form",
        },
      },
    },
  });

  await sendInquiryEmails({
    inquiryId: created.id,
    type: "WEDDING",
    fullName: data.fullName,
    email: data.email,
    locale: data.locale,
    eventDate: data.weddingDate || null,
  });

  return { ok: true, inquiryId: created.id };
}

export async function submitGeneralInquiryAction(
  rawInput: GeneralInquiryInput & { services?: string[] }
): Promise<InquirySubmitResult> {
  const ip = await getClientIp();
  const ipHash = hashClientIp(ip);

  if (!checkInquiryRateLimit(ipHash).allowed) {
    return { ok: false, errorCode: "rateLimited" };
  }

  const parsed = generalInquiryFormSchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { ok: false, errorCode: "validationFailed", fieldErrors };
  }

  const data = parsed.data;

  if (
    isSpamSubmission({
      honeypot: data.honeypot,
      formLoadedAt: data.formLoadedAt,
    })
  ) {
    return { ok: false, errorCode: "spamRejected" };
  }

  const turnstileOk = await verifyTurnstileToken(data.turnstileToken, ip);
  if (!turnstileOk) {
    return {
      ok: false,
      errorCode: "captchaFailed",
      fieldErrors: { turnstileToken: "captchaRequired" },
    };
  }

  const eventDate = data.eventDate ? new Date(data.eventDate) : null;
  const validEventDate =
    eventDate && !Number.isNaN(eventDate.getTime()) ? eventDate : null;

  const created = await db.inquiry.create({
    data: {
      type: "GENERAL",
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      eventType: data.eventType || null,
      eventDate: validEventDate,
      eventLocation: data.eventLocation || null,
      guestCountRange: data.guestCountRange || null,
      services: Array.isArray(rawInput.services) ? rawInput.services : [],
      budgetRange: data.budgetRange || null,
      message: data.message,
      locale: data.locale,
      source: "contact-page",
      status: "NEW",
      consentPrivacy: true,
      consentTimestamp: new Date(),
      statusHistory: {
        create: {
          fromStatus: null,
          toStatus: "NEW",
          note: "Submitted via Contact Us form",
        },
      },
    },
  });

  await sendInquiryEmails({
    inquiryId: created.id,
    type: "GENERAL",
    fullName: data.fullName,
    email: data.email,
    locale: data.locale,
    eventDate: data.eventDate || null,
  });

  return { ok: true, inquiryId: created.id };
}
