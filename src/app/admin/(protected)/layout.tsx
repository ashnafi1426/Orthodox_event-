import type * as React from "react";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminAuthProvider } from "@/components/admin/AdminAuthContext";
import { getAdminUser } from "@/modules/auth/guard";
import {
  deriveReadResourcesFromPermissions,
  deriveUpdateResourcesFromPermissions,
  getEffectivePermissions,
} from "@/modules/auth/authorization";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAdminUser();
  if (!user) {
    redirect("/admin/login");
  }

  if (user.mustChangePassword) {
    redirect("/admin/change-password");
  }

  const effectivePermissions = await getEffectivePermissions(user);
  const allowedReadResources =
    deriveReadResourcesFromPermissions(effectivePermissions);
  const allowedUpdateResources =
    deriveUpdateResourcesFromPermissions(effectivePermissions);

  const newInquiriesCount = allowedReadResources.includes("inquiries")
    ? await db.inquiry.count({ where: { status: "NEW", deletedAt: null } })
    : 0;

  return (
    <AdminAuthProvider user={user} initialPermissions={effectivePermissions}>
      <AdminShell
        user={user}
        allowedReadResources={allowedReadResources}
        allowedUpdateResources={allowedUpdateResources}
        newInquiriesCount={newInquiriesCount}
      >
        {children}
      </AdminShell>
    </AdminAuthProvider>
  );
}
