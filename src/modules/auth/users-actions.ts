"use server";

import { revalidatePath } from "next/cache";
import { Resend } from "resend";
import { db } from "@/lib/db";
import { writeAuditLog } from "./audit";
import { requirePermission } from "./guard";
import { generateResetToken, hashPassword } from "./password";
import {
  createAdminUserSchema,
  toggleAdminUserStatusSchema,
  updateAdminUserRoleSchema,
} from "./schema";

export interface UserActionResult {
  ok: boolean;
  message: string;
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
    temporaryPassword: formData.get("temporaryPassword"),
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

  const passwordHash = await hashPassword(parsed.data.temporaryPassword);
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

  revalidatePath("/admin/users");
  return { ok: true, message: "Admin user created." };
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
  const resendKey = process.env.RESEND_API_KEY;

  if (resendKey && !resendKey.startsWith("re_dev_")) {
    const resend = new Resend(resendKey);
    await resend.emails.send({
      from: process.env.CONTACT_EMAIL_TO || "noreply@sephelia.com",
      to: target.email,
      subject: "SEPHÉLIA Admin — Password Reset",
      text: `An administrator initiated a password reset for your account. Use this single-use link (valid for 1 hour):\n\n${resetUrl}`,
    });
  }

  return {
    ok: true,
    message: "Single-use password reset link generated.",
  };
}

export async function updateAdminUserAction(input: {
  userId: string;
  name: string;
  email: string;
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

  await db.adminUser.update({
    where: { id: target.id },
    data: { name, email },
  });

  await writeAuditLog({
    actorId: actor.id,
    action: "USER_UPDATED",
    entity: "AdminUser",
    entityId: target.id,
    before: { name: target.name, email: target.email },
    after: { name, email },
  });

  revalidatePath("/admin/users");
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
