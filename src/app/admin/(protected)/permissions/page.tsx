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
    <div className="space-y-6">
      <div>
        <h1 className="text-dark-espresso font-serif text-3xl font-medium sm:text-4xl">
          Role Permission Matrix
        </h1>
        <p className="text-dark-espresso-muted mt-1 text-sm">
          SUPER_ADMIN permissions are locked read-only. Changes to other roles
          require confirmation and are written to the audit log.
        </p>
      </div>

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
    </div>
  );
}
