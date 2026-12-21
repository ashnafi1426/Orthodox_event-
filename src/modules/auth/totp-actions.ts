"use server";

import QRCode from "qrcode";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { writeAuditLog } from "./audit";
import { getAdminUser } from "./guard";
import { generateTotpSecret, verifyTotpCode } from "./totp";

export interface TotpSetupResult {
  ok: boolean;
  message?: string;
  secret?: string;
  qrDataUrl?: string;
}

export async function beginTotpSetupAction(): Promise<TotpSetupResult> {
  const user = await getAdminUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return {
      ok: false,
      message: "Only Super Administrators can configure 2FA.",
    };
  }
  if (user.mustChangePassword) {
    return {
      ok: false,
      message: "Please change your temporary password first.",
    };
  }

  const secret = generateTotpSecret();
  await db.adminUser.update({
    where: { id: user.id },
    data: { totpSecret: secret, totpEnabled: false },
  });

  const issuer = encodeURIComponent("SEPHÉLIA Admin");
  const account = encodeURIComponent(user.email);
  const otpauthUri = `otpauth://totp/${issuer}:${account}?secret=${secret}&issuer=${issuer}`;
  const qrDataUrl = await QRCode.toDataURL(otpauthUri, {
    width: 200,
    margin: 2,
  });

  return { ok: true, secret, qrDataUrl };
}

export async function confirmTotpSetupAction(
  code: string
): Promise<{ ok: boolean; message: string }> {
  const user = await getAdminUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return { ok: false, message: "Forbidden." };
  }

  const record = await db.adminUser.findUnique({
    where: { id: user.id },
    select: { totpSecret: true },
  });
  if (!record?.totpSecret) {
    return { ok: false, message: "Start 2FA setup first." };
  }

  if (!verifyTotpCode(record.totpSecret, code)) {
    return { ok: false, message: "Invalid 6-digit verification code." };
  }

  await db.adminUser.update({
    where: { id: user.id },
    data: { totpEnabled: true },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "TOTP_ENABLED",
    entity: "AdminUser",
    entityId: user.id,
  });

  revalidatePath("/admin/change-password");
  return { ok: true, message: "Two-factor authentication is now enabled." };
}

export async function disableTotpAction(
  code: string
): Promise<{ ok: boolean; message: string }> {
  const user = await getAdminUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return { ok: false, message: "Forbidden." };
  }

  const record = await db.adminUser.findUnique({
    where: { id: user.id },
    select: { totpSecret: true, totpEnabled: true },
  });
  if (!record?.totpEnabled || !record.totpSecret) {
    return { ok: false, message: "2FA is not currently enabled." };
  }

  if (!verifyTotpCode(record.totpSecret, code)) {
    return { ok: false, message: "Invalid 6-digit code." };
  }

  await db.adminUser.update({
    where: { id: user.id },
    data: { totpEnabled: false, totpSecret: null },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "TOTP_DISABLED",
    entity: "AdminUser",
    entityId: user.id,
  });

  revalidatePath("/admin/change-password");
  return { ok: true, message: "Two-factor authentication disabled." };
}
