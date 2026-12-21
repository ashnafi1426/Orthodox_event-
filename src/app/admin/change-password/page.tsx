import { redirect } from "next/navigation";
import { getAdminUser } from "@/modules/auth/guard";
import { AdminAuthSplitShell } from "@/components/admin/AdminAuthSplitShell";
import { ChangePasswordForm } from "@/components/admin/ChangePasswordForm";
import { TotpSettingsCard } from "@/components/admin/TotpSettingsCard";

export default async function ChangePasswordPage() {
  const user = await getAdminUser();
  if (!user) {
    redirect("/admin/login");
  }

  return (
    <AdminAuthSplitShell
      title="Create New Password"
      subtitle="Update your password to secure your administrator workspace."
      backHref="/admin"
      backLabel="Back to Dashboard"
    >
      <ChangePasswordForm forced={user.mustChangePassword} />
      {user.role === "SUPER_ADMIN" && !user.mustChangePassword && (
        <TotpSettingsCard initiallyEnabled={user.totpEnabled} />
      )}
    </AdminAuthSplitShell>
  );
}
