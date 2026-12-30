import { Resend } from "resend";
import { sendSmtpMail } from "./smtp";

export interface OutgoingEmail {
  to: string;
  subject: string;
  text: string;
  html?: string;
  /** Where the client's answer goes, when it differs from the sender. */
  replyTo?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildSepheliaEmailHtml(opts: {
  eyebrow: string;
  title: string;
  greeting: string;
  body: string;
  credentials?: Array<{ label: string; value: string; mono?: boolean }>;
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote?: string;
}): string {
  const credentialRows = (opts.credentials ?? [])
    .map(
      (item) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #eadfce;font-size:12px;font-weight:600;color:#6e5b56;text-transform:uppercase;letter-spacing:0.06em;width:150px;">
          ${escapeHtml(item.label)}
        </td>
        <td style="padding:8px 0;border-bottom:1px solid #eadfce;font-size:14px;color:#33221f;${
          item.mono
            ? "font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-weight:700;letter-spacing:0.03em;"
            : "font-weight:500;"
        }">
          ${escapeHtml(item.value)}
        </td>
      </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0" /></head>
<body style="margin:0;padding:0;background-color:#F6EFE3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#33221F;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F6EFE3;padding:36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#FFFFFF;border:1px solid #E5D9C7;border-radius:16px;overflow:hidden;box-shadow:0 4px 18px rgba(51,34,31,0.06);">
          <tr>
            <td style="height:4px;background-color:#A52E3B;"></td>
          </tr>
          <tr>
            <td style="padding:28px 32px 20px 32px;border-bottom:1px solid #F0E6D6;text-align:center;">
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:700;letter-spacing:0.14em;color:#A52E3B;">SEPHÉLIA</div>
              <div style="font-size:12px;color:#33221F;margin-top:2px;">ሴፌሊያ</div>
              <div style="font-size:10px;font-weight:600;letter-spacing:0.18em;color:#C6A15B;text-transform:uppercase;margin-top:6px;">Orthodox Events</div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">
              <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;color:#A52E3B;text-transform:uppercase;">${escapeHtml(opts.eyebrow)}</div>
              <h1 style="margin:6px 0 14px 0;font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:600;color:#33221F;line-height:1.25;">${escapeHtml(opts.title)}</h1>
              <p style="margin:0 0 12px 0;font-size:14px;line-height:1.6;color:#33221F;">${escapeHtml(opts.greeting)}</p>
              <p style="margin:0 0 20px 0;font-size:14px;line-height:1.6;color:#554440;">${escapeHtml(opts.body)}</p>
              ${
                credentialRows
                  ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F6EFE3;border:1px solid #E5D9C7;border-radius:12px;padding:12px 18px;margin:0 0 22px 0;">
                      ${credentialRows}
                    </table>`
                  : ""
              }
              ${
                opts.ctaUrl && opts.ctaLabel
                  ? `<div style="margin:24px 0 8px 0;text-align:center;">
                      <a href="${escapeHtml(opts.ctaUrl)}" style="display:inline-block;background-color:#A52E3B;color:#F6EFE3;text-decoration:none;font-size:13px;font-weight:600;letter-spacing:0.04em;padding:13px 28px;border-radius:10px;">
                        ${escapeHtml(opts.ctaLabel)}
                      </a>
                    </div>`
                  : ""
              }
              ${
                opts.footerNote
                  ? `<p style="margin:18px 0 0 0;font-size:12px;line-height:1.5;color:#786762;">${escapeHtml(opts.footerNote)}</p>`
                  : ""
              }
            </td>
          </tr>
          <tr>
            <td style="padding:16px 32px;background-color:#33221F;text-align:center;font-size:11px;color:#F6EFE3;opacity:0.92;">
              © ${new Date().getFullYear()} SEPHÉLIA Orthodox Events • Administrative Console
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

function getSmtpConfig(): SmtpConfig | null {
  const user =
    process.env.SMTP_USER?.trim() || process.env.MAIL_USERNAME?.trim() || "";
  const pass =
    process.env.SMTP_PASS?.trim() || process.env.MAIL_PASSWORD?.trim() || "";
  if (!user || !pass || pass.includes("placeholder")) {
    return null;
  }
  const host =
    process.env.SMTP_HOST?.trim() ||
    process.env.MAIL_HOST?.trim() ||
    "smtp.gmail.com";
  const parsedPort = Number(process.env.SMTP_PORT || process.env.MAIL_PORT);
  const port =
    Number.isFinite(parsedPort) && parsedPort > 0
      ? parsedPort
      : host === "smtp.gmail.com"
        ? 465
        : 587;
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === "true"
      : port === 465;
  const rawFrom =
    process.env.SMTP_FROM?.trim() ||
    process.env.MAIL_FROM_ADDRESS?.trim() ||
    process.env.RESEND_FROM_EMAIL?.trim() ||
    user;
  const fromName = (
    process.env.MAIL_FROM_NAME?.trim() || "SEPHÉLIA Orthodox Events"
  ).replace(/^["']+|["']+$/g, "");
  const cleanRawFrom = rawFrom.replace(/^["']+|["']+$/g, "").trim();
  const from = cleanRawFrom.includes("<")
    ? cleanRawFrom
    : `${fromName} <${cleanRawFrom}>`;

  return { host, port, secure, user, pass, from };
}

function getResendSender(): string | null {
  const apiKey = process.env.RESEND_API_KEY;
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    process.env.CONTACT_EMAIL_TO?.trim();
  return apiKey && !apiKey.startsWith("re_dev_") && from ? from : null;
}

export function isEmailConfigured(): boolean {
  return getSmtpConfig() !== null || getResendSender() !== null;
}

/**
 * Sends one email through Gmail / SMTP (when `SMTP_USER` + `SMTP_PASS` are
 * configured) or Resend, and reports whether it was accepted.
 */
export async function sendEmail(email: OutgoingEmail): Promise<boolean> {
  if (!email.to) {
    return false;
  }

  const smtp = getSmtpConfig();
  if (smtp) {
    try {
      await sendSmtpMail({
        host: smtp.host,
        port: smtp.port,
        secure: smtp.secure,
        user: smtp.user,
        pass: smtp.pass,
        from: smtp.from,
        to: email.to,
        subject: email.subject,
        text: email.text,
        html: email.html,
        replyTo: email.replyTo,
      });
      return true;
    } catch {
      return false;
    }
  }

  const from = getResendSender();
  if (!from) {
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
