import { redirect } from "next/navigation";
import { getAdminUser } from "@/modules/auth/guard";
import { AdminAuthSplitShell } from "@/components/admin/AdminAuthSplitShell";
import { LoginForm } from "@/components/admin/LoginForm";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ passwordChanged?: string; passwordReset?: string }>;
}) {
  const user = await getAdminUser();
  if (user) {
    redirect(user.mustChangePassword ? "/admin/change-password" : "/admin");
  }

  const params = await searchParams;
  let notice: string | undefined;
  if (params.passwordChanged) {
    notice = "Password updated. Please sign in with your new password.";
  } else if (params.passwordReset) {
    notice = "Password reset complete. You may now sign in.";
  }

  return (
    <AdminAuthSplitShell
      title="Admin Portal Sign In"
      subtitle="Enter your credentials to access your assigned workspace"
      backHref="/en"
      backLabel="Return to Public Website"
    >
      <LoginForm notice={notice} />
    </AdminAuthSplitShell>
  );
}
