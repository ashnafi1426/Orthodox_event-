import Link from "next/link";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { requireAdminPage } from "@/modules/auth/guard";
import { getServerAdminI18n } from "@/lib/admin-i18n-server";
import { runLaunchReadinessAudit } from "@/modules/content/launch-readiness";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { Badge } from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

export default async function AdminLaunchReadinessPage() {
  const { authorized } = await requireAdminPage("manage", "settings");
  if (!authorized) return <ForbiddenView />;
  const { t } = await getServerAdminI18n();

  const report = await runLaunchReadinessAudit();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-dark-espresso text-3xl font-medium">
            {t("launch.title", "Launch Readiness Check")}
          </h1>
          <p className="text-dark-espresso-muted mt-1 text-sm">
            {t(
              "launch.subtitle",
              "Verify content completeness, permissions, and production configuration."
            )}
          </p>
        </div>
        <span className="text-dark-espresso-muted text-xs">
          Checked: {new Date(report.checkedAt).toLocaleString()}
        </span>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border-royal-wine/40 bg-royal-wine-tint rounded-sm border p-5">
          <div className="text-royal-wine flex items-center gap-2">
            <XCircle className="h-5 w-5" />
            <span className="text-xs font-semibold uppercase">Blockers</span>
          </div>
          <p className="text-royal-wine mt-2 text-3xl font-semibold">
            {report.blockers}
          </p>
        </div>

        <div className="border-antique-gold/60 bg-warm-ivory-soft rounded-sm border p-5">
          <div className="text-dark-espresso flex items-center gap-2">
            <AlertTriangle className="text-burnt-orange h-5 w-5" />
            <span className="text-xs font-semibold uppercase">Warnings</span>
          </div>
          <p className="text-dark-espresso mt-2 text-3xl font-semibold">
            {report.warnings}
          </p>
        </div>

        <div className="border-warm-ivory-border bg-warm-ivory-soft rounded-sm border p-5">
          <div className="text-dark-espresso flex items-center gap-2">
            <CheckCircle2 className="text-royal-wine h-5 w-5" />
            <span className="text-xs font-semibold uppercase">Status</span>
          </div>
          <p className="text-dark-espresso mt-2 text-lg font-medium">
            {report.blockers === 0
              ? "No launch blockers"
              : "Action required before launch"}
          </p>
        </div>
      </div>

      {/* Issues Table */}
      <div className="border-warm-ivory-border bg-warm-ivory-soft overflow-x-auto rounded-sm border">
        <table className="w-full text-left text-sm">
          <thead className="border-warm-ivory-border bg-warm-ivory text-dark-espresso-muted border-b text-xs uppercase">
            <tr>
              <th className="px-4 py-3">Severity</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Issue</th>
              <th className="px-4 py-3 text-right">Fix</th>
            </tr>
          </thead>
          <tbody className="divide-warm-ivory-border divide-y">
            {report.issues.map((issue, idx) => (
              <tr key={`${issue.category}-${idx}`}>
                <td className="px-4 py-3">
                  <Badge
                    variant={issue.severity === "blocker" ? "wine" : "gold"}
                  >
                    {issue.severity.toUpperCase()}
                  </Badge>
                </td>
                <td className="px-4 py-3 font-medium">{issue.category}</td>
                <td className="px-4 py-3">
                  <p className="text-dark-espresso font-medium">
                    {issue.title}
                  </p>
                  <p className="text-dark-espresso-muted text-xs">
                    {issue.detail}
                  </p>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={issue.adminHref}
                    className="text-royal-wine text-xs font-medium hover:underline"
                  >
                    Open →
                  </Link>
                </td>
              </tr>
            ))}
            {report.issues.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="text-dark-espresso-muted px-4 py-8 text-center text-sm"
                >
                  All launch readiness checks passed!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
