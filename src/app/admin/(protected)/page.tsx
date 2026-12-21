import { requireAdminPage } from "@/modules/auth/guard";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { RoleDashboardWidgets } from "@/components/admin/RoleDashboardWidgets";

export default async function AdminDashboardPage() {
  const { authorized, user } = await requireAdminPage("read", "dashboard");
  if (!authorized) {
    return <ForbiddenView />;
  }

  return <RoleDashboardWidgets role={user.role} />;
}
