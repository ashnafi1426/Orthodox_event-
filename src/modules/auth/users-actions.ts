"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import {
  buildSepheliaEmailHtml,
  isEmailConfigured,
  sendEmail,
} from "@/lib/email";
import { writeAuditLog } from "./audit";
import { requirePermission } from "./guard";
import {
  generateResetToken,
  generateTemporaryPassword,
  hashPassword,
} from "./password";
import {
  createAdminUserSchema,
  toggleAdminUserStatusSchema,
  updateAdminUserRoleSchema,
} from "./schema";

export interface UserActionResult {
  ok: boolean;
  message: string;
  emailSent?: boolean;
  generatedPassword?: string;
  resetUrl?: string;
}

export async function createAdminUserAction(
  _prev: UserActionResult | null,
  formData: FormData
): Promise<UserActionResult> {
  const actor = await requirePermission("users", "CREATE");

  const parsed = createAdminUserSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    role: formData.get("role"),
    temporaryPassword:
      (formData.get("temporaryPassword") as string | null) ?? "",
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid user details.",
    };
  }

  const existing = await db.adminUser.findUnique({
    where: { email: parsed.data.email },
  });
  if (existing) {
    return { ok: false, message: "An account with this email already exists." };
  }

  const roleRow = await db.role.findUnique({
    where: { key: parsed.data.role },
    select: { id: true },
  });

  const temporaryPassword =
    parsed.data.temporaryPassword && parsed.data.temporaryPassword.length >= 12
      ? parsed.data.temporaryPassword
      : generateTemporaryPassword(14);

  const passwordHash = await hashPassword(temporaryPassword);
  const created = await db.adminUser.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      role: parsed.data.role,
      roleId: roleRow?.id ?? null,
      passwordHash,
      isActive: true,
      mustChangePassword: true,
    },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "USER_CREATED",
    entity: "AdminUser",
    entityId: created.id,
    after: { role: created.role, isActive: created.isActive },
  });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const loginUrl = `${siteUrl}/admin/login`;
  const sent = await sendEmail({
    to: created.email,
    subject: "SEPHÉLIA Admin — Your Account & Temporary Password",
    text: `Hello ${created.name},\n\nAn administrator created a SEPHÉLIA Admin account for you.\n\nSign-in URL: ${loginUrl}\nEmail: ${created.email}\nTemporary Password: ${temporaryPassword}\n\nYou will be asked to change this password on your first sign-in.`,
    html: buildSepheliaEmailHtml({
      eyebrow: "Account Invitation",
      title: "Welcome to SEPHÉLIA Admin",
      greeting: `Hello ${created.name},`,
      body: "An administrator has created a SEPHÉLIA Orthodox Events admin account for you. Use the credentials below to sign in:",
      credentials: [
        { label: "Email", value: created.email },
        { label: "Temporary Password", value: temporaryPassword, mono: true },
        { label: "Sign-in URL", value: loginUrl },
      ],
      ctaLabel: "Sign In to Admin Console",
      ctaUrl: loginUrl,
      footerNote:
        "For security, you will be required to change this temporary password on your first sign-in.",
    }),
  });

  revalidatePath("/admin/users");
  const emailConfigured = isEmailConfigured();
  return sent
    ? {
        ok: true,
        emailSent: true,
        message: "Admin user created and temporary password sent by email.",
      }
    : {
        ok: true,
        emailSent: false,
        generatedPassword: temporaryPassword,
        message: emailConfigured
          ? "Admin user created, but email delivery failed (check Gmail App Password / SMTP settings) — copy the generated temporary password."
          : "Admin user created. Email is not configured on this server — copy the generated temporary password.",
      };
}

export async function updateAdminUserRoleAction(
  userId: string,
  role: string
): Promise<UserActionResult> {
  const actor = await requirePermission("users", "UPDATE");

  const parsed = updateAdminUserRoleSchema.safeParse({ userId, role });
  if (!parsed.success) {
    return { ok: false, message: "Invalid role selection." };
  }

  if (parsed.data.userId === actor.id) {
    return {
      ok: false,
      message: "You cannot change your own role.",
    };
  }

  const target = await db.adminUser.findUnique({
    where: { id: parsed.data.userId },
  });
  if (!target) {
    return { ok: false, message: "User not found." };
  }

  if (
    target.role === "SUPER_ADMIN" &&
    target.isActive &&
    parsed.data.role !== "SUPER_ADMIN"
  ) {
    const activeSuperAdmins = await db.adminUser.count({
      where: { role: "SUPER_ADMIN", isActive: true },
    });
    if (activeSuperAdmins <= 1) {
      return {
        ok: false,
        message: "Cannot demote the last active Super Admin.",
      };
    }
  }

  const roleRow = await db.role.findUnique({
    where: { key: parsed.data.role },
    select: { id: true },
  });

  await db.adminUser.update({
    where: { id: target.id },
    data: { role: parsed.data.role, roleId: roleRow?.id ?? target.roleId },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "USER_ROLE_CHANGED",
    entity: "AdminUser",
    entityId: target.id,
    before: { role: target.role },
    after: { role: parsed.data.role },
  });

  revalidatePath("/admin/users");
  return { ok: true, message: "Role updated." };
}

export async function toggleAdminUserStatusAction(
  userId: string,
  isActive: boolean
): Promise<UserActionResult> {
  const actor = await requirePermission("users", "UPDATE");

  const parsed = toggleAdminUserStatusSchema.safeParse({ userId, isActive });
  if (!parsed.success) {
    return { ok: false, message: "Invalid status update." };
  }

  if (parsed.data.userId === actor.id && !parsed.data.isActive) {
    return { ok: false, message: "You cannot deactivate your own account." };
  }

  const target = await db.adminUser.findUnique({
    where: { id: parsed.data.userId },
  });
  if (!target) {
    return { ok: false, message: "User not found." };
  }

  if (
    target.role === "SUPER_ADMIN" &&
    target.isActive &&
    !parsed.data.isActive
  ) {
    const activeSuperAdmins = await db.adminUser.count({
      where: { role: "SUPER_ADMIN", isActive: true },
    });
    if (activeSuperAdmins <= 1) {
      return {
        ok: false,
        message: "Cannot deactivate the last active Super Admin.",
      };
    }
  }

  await db.adminUser.update({
    where: { id: target.id },
    data: { isActive: parsed.data.isActive },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "USER_STATUS_CHANGED",
    entity: "AdminUser",
    entityId: target.id,
    before: { isActive: target.isActive },
    after: { isActive: parsed.data.isActive },
  });

  revalidatePath("/admin/users");
  return {
    ok: true,
    message: parsed.data.isActive ? "User activated." : "User deactivated.",
  };
}

export async function deleteAdminUserAction(
  userId: string
): Promise<UserActionResult> {
  const actor = await requirePermission("users", "DELETE");

  if (userId === actor.id) {
    return { ok: false, message: "You cannot delete your own account." };
  }

  const target = await db.adminUser.findUnique({
    where: { id: userId },
  });
  if (!target) {
    return { ok: false, message: "User not found." };
  }

  if (target.role === "SUPER_ADMIN" && target.isActive) {
    const activeSuperAdmins = await db.adminUser.count({
      where: { role: "SUPER_ADMIN", isActive: true },
    });
    if (activeSuperAdmins <= 1) {
      return {
        ok: false,
        message: "Cannot delete the last active Super Admin.",
      };
    }
  }

  await db.adminUser.delete({ where: { id: target.id } });

  await writeAuditLog({
    actorId: actor.id,
    action: "USER_DELETED",
    entity: "AdminUser",
    entityId: target.id,
    before: { role: target.role, isActive: target.isActive },
  });

  revalidatePath("/admin/users");
  return { ok: true, message: "User deleted." };
}

export async function sendUserPasswordResetAction(
  userId: string
): Promise<UserActionResult> {
  const actor = await requirePermission("users", "UPDATE");

  const target = await db.adminUser.findUnique({
    where: { id: userId },
  });
  if (!target || !target.isActive) {
    return { ok: false, message: "Active user not found." };
  }

  const { rawToken, tokenHash } = generateResetToken();
  await db.passwordResetToken.create({
    data: {
      userId: target.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "PASSWORD_RESET_REQUESTED",
    entity: "AdminUser",
    entityId: target.id,
  });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const resetUrl = `${siteUrl}/admin/reset-password?token=${rawToken}`;
  const sent = await sendEmail({
    to: target.email,
    subject: "SEPHÉLIA Admin — Password Reset",
    text: `An administrator initiated a password reset for your account. Use this single-use link (valid for 1 hour):\n\n${resetUrl}`,
    html: buildSepheliaEmailHtml({
      eyebrow: "Security Notice",
      title: "Password Reset Request",
      greeting: `Hello ${target.name},`,
      body: "An administrator initiated a password reset for your SEPHÉLIA Admin account. Click the button below to choose a new password:",
      ctaLabel: "Reset Your Password",
      ctaUrl: resetUrl,
      footerNote:
        "This single-use link is valid for 1 hour. If you did not expect this email, please contact your Super Administrator.",
    }),
  });

  const emailConfigured = isEmailConfigured();
  return sent
    ? {
        ok: true,
        emailSent: true,
        message: "The password reset link was sent by email.",
      }
    : {
        ok: true,
        emailSent: false,
        resetUrl,
        message: emailConfigured
          ? "Email delivery failed (check Gmail App Password / SMTP settings) — copy the one-time password reset link."
          : "Email is not configured on this server — copy the one-time password reset link.",
      };
}

export async function updateAdminUserAction(input: {
  userId: string;
  name: string;
  email: string;
  role?: string;
  isActive?: boolean;
  mustChangePassword?: boolean;
  regeneratePassword?: boolean;
}): Promise<UserActionResult> {
  const actor = await requirePermission("users", "UPDATE");
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  if (name.length < 2 || !email.includes("@")) {
    return { ok: false, message: "Valid name and email are required." };
  }

  const target = await db.adminUser.findUnique({ where: { id: input.userId } });
  if (!target) {
    return { ok: false, message: "User not found." };
  }

  const conflict = await db.adminUser.findFirst({
    where: { email, id: { not: target.id } },
    select: { id: true },
  });
  if (conflict) {
    return { ok: false, message: "Another account already uses this email." };
  }

  let nextRole = target.role;
  let nextRoleId = target.roleId;
  if (input.role && input.role !== target.role) {
    const parsedRole = updateAdminUserRoleSchema.safeParse({
      userId: target.id,
      role: input.role,
    });
    if (!parsedRole.success) {
      return { ok: false, message: "Invalid role selection." };
    }
    if (target.id === actor.id) {
      return { ok: false, message: "You cannot change your own role." };
    }
    if (
      target.role === "SUPER_ADMIN" &&
      target.isActive &&
      parsedRole.data.role !== "SUPER_ADMIN"
    ) {
      const activeSuperAdmins = await db.adminUser.count({
        where: { role: "SUPER_ADMIN", isActive: true },
      });
      if (activeSuperAdmins <= 1) {
        return {
          ok: false,
          message: "Cannot demote the last active Super Admin.",
        };
      }
    }
    const roleRow = await db.role.findUnique({
      where: { key: parsedRole.data.role },
      select: { id: true },
    });
    nextRole = parsedRole.data.role;
    nextRoleId = roleRow?.id ?? target.roleId;
  }

  let nextIsActive = target.isActive;
  if (
    typeof input.isActive === "boolean" &&
    input.isActive !== target.isActive
  ) {
    if (target.id === actor.id && !input.isActive) {
      return { ok: false, message: "You cannot deactivate your own account." };
    }
    if (target.role === "SUPER_ADMIN" && target.isActive && !input.isActive) {
      const activeSuperAdmins = await db.adminUser.count({
        where: { role: "SUPER_ADMIN", isActive: true },
      });
      if (activeSuperAdmins <= 1) {
        return {
          ok: false,
          message: "Cannot deactivate the last active Super Admin.",
        };
      }
    }
    nextIsActive = input.isActive;
  }

  let nextPasswordHash = target.passwordHash;
  let nextMustChangePassword =
    typeof input.mustChangePassword === "boolean"
      ? input.mustChangePassword
      : target.mustChangePassword;
  let generatedPassword: string | undefined;

  if (input.regeneratePassword) {
    generatedPassword = generateTemporaryPassword(14);
    nextPasswordHash = await hashPassword(generatedPassword);
    nextMustChangePassword = true;
  }

  await db.adminUser.update({
    where: { id: target.id },
    data: {
      name,
      email,
      role: nextRole,
      roleId: nextRoleId,
      isActive: nextIsActive,
      passwordHash: nextPasswordHash,
      mustChangePassword: nextMustChangePassword,
    },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "USER_UPDATED",
    entity: "AdminUser",
    entityId: target.id,
    before: {
      name: target.name,
      email: target.email,
      role: target.role,
      isActive: target.isActive,
    },
    after: {
      name,
      email,
      role: nextRole,
      isActive: nextIsActive,
      mustChangePassword: nextMustChangePassword,
      passwordRegenerated: Boolean(generatedPassword),
    },
  });

  revalidatePath("/admin/users");

  if (generatedPassword) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const loginUrl = `${siteUrl}/admin/login`;
    const sent = await sendEmail({
      to: email,
      subject: "SEPHÉLIA Admin — New Temporary Password",
      text: `Hello ${name},\n\nAn administrator updated your account and generated a new temporary password.\n\nSign-in URL: ${loginUrl}\nEmail: ${email}\nTemporary Password: ${generatedPassword}\n\nYou will be asked to change this password on your next sign-in.`,
      html: buildSepheliaEmailHtml({
        eyebrow: "Account Updated",
        title: "Your New Temporary Password",
        greeting: `Hello ${name},`,
        body: "An administrator updated your SEPHÉLIA Admin account and generated a new temporary password for you:",
        credentials: [
          { label: "Email", value: email },
          { label: "Temporary Password", value: generatedPassword, mono: true },
          { label: "Sign-in URL", value: loginUrl },
        ],
        ctaLabel: "Sign In to Admin Console",
        ctaUrl: loginUrl,
        footerNote:
          "For security, you will be required to change this temporary password on your next sign-in.",
      }),
    });

    const emailConfigured = isEmailConfigured();
    return sent
      ? {
          ok: true,
          emailSent: true,
          message: "User updated and new temporary password sent by email.",
        }
      : {
          ok: true,
          emailSent: false,
          generatedPassword,
          message: emailConfigured
            ? "User updated, but email delivery failed (check Gmail App Password / SMTP settings) — copy the new temporary password."
            : "User updated. Email is not configured on this server — copy the new temporary password.",
        };
  }

  return { ok: true, message: "User details updated." };
}

export async function revokeUserSessionsAction(
  userId: string
): Promise<UserActionResult> {
  const actor = await requirePermission("users", "UPDATE");

  const target = await db.adminUser.findUnique({ where: { id: userId } });
  if (!target) {
    return { ok: false, message: "User not found." };
  }

  const deleted = await db.session.deleteMany({
    where: { userId: target.id },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "USER_SESSIONS_REVOKED",
    entity: "AdminUser",
    entityId: target.id,
    after: { revokedCount: deleted.count },
  });

  revalidatePath("/admin/users");
  return {
    ok: true,
    message: `Revoked ${deleted.count} active session(s) for ${target.name}.`,
  };
}
