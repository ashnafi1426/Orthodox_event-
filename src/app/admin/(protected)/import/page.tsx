import { requireAdminPage } from "@/modules/auth/guard";
import { getServerAdminI18n } from "@/lib/admin-i18n-server";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { BulkImportPanel } from "@/components/admin/cms/BulkImportPanel";

export const dynamic = "force-dynamic";

export default async function AdminBulkImportPage() {
  const { authorized } = await requireAdminPage("create", "pages");
  if (!authorized) return <ForbiddenView />;
  const { t } = await getServerAdminI18n();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-dark-espresso text-3xl font-medium">
          {t("import.title", "Bulk Content & Media Import")}
        </h1>
        <p className="text-dark-espresso-muted mt-1 text-sm">
          {t(
            "import.subtitle",
            "Bulk import structured pages, services, and translations."
          )}
        </p>
      </div>
      <BulkImportPanel />
    </div>
  );
}
