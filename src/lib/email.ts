import { Resend } from "resend";

export interface OutgoingEmail {
  to: string;
  subject: string;
  text: string;
  /** Where the client's answer goes, when it differs from the sender. */
  replyTo?: string;
}

function getSender(): string | null {
  const apiKey = process.env.RESEND_API_KEY;
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    process.env.CONTACT_EMAIL_TO?.trim();
  return apiKey && !apiKey.startsWith("re_dev_") && from ? from : null;
}

export function isEmailConfigured(): boolean {
  return getSender() !== null;
}

/**
 * Sends one email through Resend and reports whether it was really accepted.
 * Resend returns `{ error }` for most failures instead of throwing, so both cases
 * are checked. The caller logs failures without personal data.
 */
export async function sendEmail(email: OutgoingEmail): Promise<boolean> {
  const from = getSender();
  if (!from || !email.to) {
    return false;
  }

  try {
    const result = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from,
      ...email,
    });
    return !result.error;
  } catch {
    return false;
  }
}
