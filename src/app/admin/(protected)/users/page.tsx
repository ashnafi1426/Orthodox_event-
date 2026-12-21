import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { UsersManager } from "@/components/admin/UsersManager";

export default async function AdminUsersPage() {
  const { authorized, user } = await requireAdminPage("read", "users");
  if (!authorized || user.role !== "SUPER_ADMIN") {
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
      <div>
        <h1 className="text-dark-espresso font-serif text-3xl font-medium sm:text-4xl">
          Users &amp; Roles
        </h1>
        <p className="text-dark-espresso-muted mt-1 text-sm">
          Manage administrator accounts, roles, sessions, and password resets.
        </p>
      </div>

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
