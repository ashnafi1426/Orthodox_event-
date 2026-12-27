import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { RoleDashboardHeaderCard } from "@/components/admin/DashboardRolePrimitives";
import { UsersManager } from "@/components/admin/UsersManager";

export default async function AdminUsersPage() {
  const { authorized, user } = await requireAdminPage("read", "users");
  if (!authorized) {
    return <ForbiddenView />;
  }

  const users = await db.adminUser.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      mustChangePassword: true,
      lastLoginAt: true,
      _count: { select: { sessions: true } },
    },
  });

  return (
    <div className="space-y-6">
      <RoleDashboardHeaderCard
        title="User & Role Management"
        roleBadge="Super Admin"
        subtitle="Manage administrator accounts, staff roles, sessions, and system access."
      />

      <UsersManager
        currentUserId={user.id}
        users={users.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          isActive: u.isActive,
          mustChangePassword: u.mustChangePassword,
          lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
          sessionCount: u._count.sessions,
        }))}
      />
    </div>
  );
}
