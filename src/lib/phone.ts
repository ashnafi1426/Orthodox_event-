/**
 * Turns a phone number into the digits WhatsApp links need. Ethiopian local
 * numbers (09..., 07...) get the country code, because wa.me rejects them.
 */
export function toWhatsAppNumber(raw: string | null | undefined): string {
  const digits = (raw ?? "").replace(/\D/g, "").replace(/^00/, "");
  if (/^0[79]\d{8}$/.test(digits)) return `251${digits.slice(1)}`;
  return digits.length >= 7 ? digits : "";
}
