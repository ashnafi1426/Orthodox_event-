import crypto from "node:crypto";

function getSecret() {
  return (
    process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "sephelia-preview"
  );
}

export function getInvitationPreviewToken(invitationId: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(invitationId)
    .digest("hex")
    .slice(0, 16);
}

export function isValidInvitationPreviewToken(
  invitationId: string,
  token: string | undefined
): boolean {
  if (!token) return false;
  const expected = getInvitationPreviewToken(invitationId);
  if (token.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}
