"use server";

import { redirect } from "next/navigation";
import { Resend } from "resend";
import { db } from "@/lib/db";
import { auth, signOut } from "./auth";
import { writeAuditLog } from "./audit";
import {
  generateResetToken,
  hashPassword,
  hashResetToken,
  verifyPassword,
} from "./password";
import {
  changePasswordSchema,
  requestPasswordResetSchema,
  resetPasswordSchema,
} from "./schema";

export interface ActionState {
  ok: boolean;
  message: string;
}

export async function signOutAction() {
  await signOut({ redirectTo: "/admin/login" });
}

export async function changePasswordAction(
  _prev: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/admin/login");
  }

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid input.",
    };
  }

  const user = await db.adminUser.findUnique({
    where: { id: session.user.id },
  });

  if (!user || !user.isActive) {
    redirect("/admin/login");
  }

  const currentOk = await verifyPassword(
    parsed.data.currentPassword,
    user.passwordHash
  );
  if (!currentOk) {
    return { ok: false, message: "Current password is incorrect." };
  }

  const newHash = await hashPassword(parsed.data.newPassword);

  await db.adminUser.update({
    where: { id: user.id },
    data: {
      passwordHash: newHash,
      mustChangePassword: false,
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "PASSWORD_CHANGED",
    entity: "AdminUser",
    entityId: user.id,
  });

  await signOut({ redirectTo: "/admin/login?passwordChanged=1" });
  return { ok: true, message: "Password updated." };
}

export async function requestPasswordResetAction(
  _prev: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const parsed = requestPasswordResetSchema.safeParse({
    email: formData.get("email"),
  });

  const genericResponse: ActionState = {
    ok: true,
    message:
      "If an active account matches that email, a password reset link has been sent.",
  };

  if (!parsed.success) {
    return genericResponse;
  }

  const user = await db.adminUser.findUnique({
    where: { email: parsed.data.email },
  });

  if (!user || !user.isActive) {
    return genericResponse;
  }

  const { rawToken, tokenHash } = generateResetToken();
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await db.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt,
    },
  });

  await writeAuditLog({
    actorId: user.id,
    action: "PASSWORD_RESET_REQUESTED",
    entity: "AdminUser",
    entityId: user.id,
  });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const resetUrl = `${siteUrl}/admin/reset-password?token=${rawToken}`;
  const resendKey = process.env.RESEND_API_KEY;

  if (resendKey && !resendKey.startsWith("re_dev_")) {
    const resend = new Resend(resendKey);
    await resend.emails.send({
      from: process.env.CONTACT_EMAIL_TO || "noreply@sephelia.com",
      to: user.email,
      subject: "SEPHÉLIA Admin — Password Reset",
      text: `Use this single-use link (valid for 1 hour) to reset your password:\n\n${resetUrl}`,
    });
  }

  return genericResponse;
}

export async function resetPasswordWithTokenAction(
  _prev: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid reset request.",
    };
  }

  const tokenHash = hashResetToken(parsed.data.token);
  const record = await db.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (
    !record ||
    record.usedAt !== null ||
    record.expiresAt.getTime() <= Date.now() ||
    !record.user.isActive
  ) {
    return {
      ok: false,
      message: "This reset link is invalid or has expired.",
    };
  }

  const newHash = await hashPassword(parsed.data.newPassword);

  await db.$transaction([
    db.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
    db.adminUser.update({
      where: { id: record.userId },
      data: {
        passwordHash: newHash,
        mustChangePassword: false,
        failedLoginCount: 0,
        lockedUntil: null,
      },
    }),
  ]);

  await writeAuditLog({
    actorId: record.userId,
    action: "PASSWORD_RESET_COMPLETED",
    entity: "AdminUser",
    entityId: record.userId,
  });

  redirect("/admin/login?passwordReset=1");
}
