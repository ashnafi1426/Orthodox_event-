import * as React from "react";
import { MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";

/**
 * Floating WhatsApp contact button. Renders only when NEXT_PUBLIC_WHATSAPP_NUMBER is configured.
 */
export function WhatsAppButton({ phoneNumber }: { phoneNumber?: string }) {
  const t = useTranslations("common");
  const rawNumber =
    phoneNumber && !phoneNumber.includes("[PLACEHOLDER") && phoneNumber.trim()
      ? phoneNumber
      : (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "");
  const sanitized = rawNumber.replace(/[^\d]/g, "");

  if (!sanitized) return null;

  return (
    <a
      href={`https://wa.me/${sanitized}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("whatsappLabel")}
      className="bg-royal-wine text-warm-ivory hover:bg-royal-wine-hover focus-visible:outline-royal-wine fixed right-5 bottom-5 z-40 inline-flex min-h-12 min-w-12 items-center gap-2 rounded-full px-4 py-3 text-sm font-medium shadow-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline">{t("whatsappLabel")}</span>
    </a>
  );
}
