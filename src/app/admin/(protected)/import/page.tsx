import { requireAdminPage } from "@/modules/auth/guard";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { BulkImportPanel } from "@/components/admin/cms/BulkImportPanel";

export const dynamic = "force-dynamic";

export default async function AdminBulkImportPage() {
  const { authorized } = await requireAdminPage("create", "pages");
  if (!authorized) return <ForbiddenView />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-dark-espresso text-3xl font-medium">
          Bulk Content &amp; Media Import
        </h1>
        <p className="text-dark-espresso-muted mt-1 text-sm">
          Validate and import services, resources, portfolio projects, and
          gallery images.
        </p>
      </div>
      <BulkImportPanel />
    </div>
  );
}
