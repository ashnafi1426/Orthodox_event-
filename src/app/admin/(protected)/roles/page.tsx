import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { RoleManagementClient } from "@/components/admin/RoleManagementClient";

export const dynamic = "force-dynamic";

export default async function AdminRolesPage() {
  const { authorized, user } = await requireAdminPage("read", "users");
  if (!authorized || user.role !== "SUPER_ADMIN") {
    return <ForbiddenView />;
  }

  const [roles, permissions, activeAdminsCount] = await Promise.all([
    db.role.findMany({
      orderBy: { key: "asc" },
      include: {
        permissions: { select: { permissionId: true } },
        _count: { select: { users: true } },
      },
    }),
    db.permission.findMany({
      orderBy: [{ module: "asc" }, { action: "asc" }],
    }),
    db.adminUser.count({ where: { isActive: true } }),
  ]);

  return (
    <RoleManagementClient
      roles={roles.map((r) => ({
        id: r.id,
        key: r.key,
        name: r.name,
        description: r.description,
        userCount: r._count.users,
        permissionIds: r.permissions.map((p) => p.permissionId),
      }))}
      permissions={permissions.map((p) => ({
        id: p.id,
        module: p.module,
        action: p.action,
      }))}
      assignedUsersTotal={activeAdminsCount}
    />
  );
}
