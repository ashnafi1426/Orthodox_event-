import { Resend } from "resend";
import type { AppLocale } from "@/modules/i18n/routing";

export interface InquiryEmailPayload {
  inquiryId: string;
  type: "WEDDING" | "GENERAL";
  fullName: string;
  email: string;
  locale: AppLocale;
  eventDate?: string | null;
}

const AUTO_REPLY_COPY: Record<
  AppLocale,
  { subject: string; body: (name: string) => string }
> = {
  en: {
    subject: "Thank you for contacting SEPHÉLIA Orthodox Events",
    body: (name) =>
      `Dear ${name},\n\nThank you for reaching out to SEPHÉLIA Orthodox Events. We have received your consultation inquiry and a member of our planning team will respond shortly.\n\nWarm regards,\nSEPHÉLIA Orthodox Events`,
  },
  am: {
    subject: "ሴፌሊያ የኦርቶዶክስ ዝግጅቶችን ስላነጋገሩ እናመሰግናለን",
    body: (name) =>
      `ውድ ${name}፣\n\nሴፌሊያ የኦርቶዶክስ ዝግጅቶችን ስላነጋገሩ እናመሰግናለን። የምክክር ጥያቄዎ ደርሶናል፤ የቡድናችን አባል በቅርቡ ያገኝዎታል።\n\nከሰላምታ ጋር፣\nሴፌሊያ የኦርቶዶክስ ዝግጅቶች`,
  },
  om: {
    subject: "SEPHÉLIA Orthodox Events qunnamuu keessaniif galatoomaa",
    body: (name) =>
      `Kabajamoo ${name},\n\nSEPHÉLIA Orthodox Events qunnamuu keessaniif galatoomaa. Gaaffiin marii keessan nu qaqqabeera; gareen keenya yeroo dhiyootti isin qunnama.\n\nNagaa waliin,\nSEPHÉLIA Orthodox Events`,
  },
};

/**
 * Sends internal notification and localized client auto-reply via Resend.
 * Email errors are caught and logged without PII so the saved inquiry is never lost.
 */
export async function sendInquiryEmails(
  payload: InquiryEmailPayload
): Promise<{ adminSent: boolean; clientSent: boolean }> {
  const apiKey = process.env.RESEND_API_KEY;
  const adminEmail = process.env.CONTACT_EMAIL_TO;

  if (!apiKey || apiKey.startsWith("re_dev_") || !adminEmail) {
    return { adminSent: false, clientSent: false };
  }

  const resend = new Resend(apiKey);
  let adminSent = false;
  let clientSent = false;

  try {
    await resend.emails.send({
      from: adminEmail,
      to: adminEmail,
      subject: `[SEPHÉLIA] New ${payload.type} Inquiry (${payload.inquiryId})`,
      text: `A new ${payload.type} inquiry was submitted.\nInquiry ID: ${payload.inquiryId}\nLocale: ${payload.locale}\nView full details in the Admin Console.`,
    });
    adminSent = true;
  } catch {
    console.error(
      `Failed to send admin notification for inquiry ${payload.inquiryId}`
    );
  }

  try {
    const reply = AUTO_REPLY_COPY[payload.locale] ?? AUTO_REPLY_COPY.en;
    await resend.emails.send({
      from: adminEmail,
      to: payload.email,
      subject: reply.subject,
      text: reply.body(payload.fullName),
    });
    clientSent = true;
  } catch {
    console.error(
      `Failed to send client auto-reply for inquiry ${payload.inquiryId}`
    );
  }

  return { adminSent, clientSent };
}
