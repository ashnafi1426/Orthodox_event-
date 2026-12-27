import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { PermissionsMatrixEditor } from "@/components/admin/PermissionsMatrixEditor";

export const dynamic = "force-dynamic";

export default async function AdminPermissionsPage() {
  const { authorized, user } = await requireAdminPage("read", "users");
  if (!authorized || user.role !== "SUPER_ADMIN") {
    return <ForbiddenView />;
  }

  const [roles, permissions] = await Promise.all([
    db.role.findMany({
      orderBy: { key: "asc" },
      include: {
        permissions: { select: { permissionId: true } },
      },
    }),
    db.permission.findMany({
      orderBy: [{ module: "asc" }, { action: "asc" }],
    }),
  ]);

  return (
    <PermissionsMatrixEditor
      roles={roles.map((r) => ({
        id: r.id,
        key: r.key,
        name: r.name,
        permissionIds: r.permissions.map((p) => p.permissionId),
      }))}
      permissions={permissions.map((p) => ({
        id: p.id,
        module: p.module,
        action: p.action,
      }))}
    />
  );
}
