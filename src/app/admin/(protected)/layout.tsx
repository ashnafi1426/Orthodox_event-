import type * as React from "react";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminUser, getAllowedReadResources } from "@/modules/auth/guard";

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

  const allowedReadResources = await getAllowedReadResources(user);

  const newInquiriesCount = allowedReadResources.includes("inquiries")
    ? await db.inquiry.count({ where: { status: "NEW", deletedAt: null } })
    : 0;

  return (
    <AdminShell
      user={user}
      allowedReadResources={allowedReadResources}
      newInquiriesCount={newInquiriesCount}
    >
      {children}
    </AdminShell>
  );
}
