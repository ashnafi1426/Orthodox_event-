import { CheckCircle2, FolderKanban, ShieldCheck } from "lucide-react";
import { db } from "@/lib/db";
import { getServerAdminI18n } from "@/lib/admin-i18n-server";
import { pickLocalizedField } from "@/lib/admin-i18n";
import { hasDbPermission, requireAdminPage } from "@/modules/auth/guard";
import { parseListQuery } from "@/modules/content/pagination";
import { deletePortfolioProjectAction } from "@/modules/portfolio/actions";
import {
  PROJECT_SORT_OPTIONS,
  parseProjectListFilters,
} from "@/modules/portfolio/admin-list";
import {
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_CATEGORY_LABELS,
} from "@/modules/portfolio/categories";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import {
  RoleDashboardHeaderCard,
  RoleKpiCard,
} from "@/components/admin/DashboardRolePrimitives";
import { AdminDataTable } from "@/components/admin/cms/AdminDataTable";

export const dynamic = "force-dynamic";

export default async function AdminPortfolioPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorized, user } = await requireAdminPage("read", "portfolio");
  if (!authorized) return <ForbiddenView />;
  const { locale, t } = await getServerAdminI18n();

  const params = await searchParams;
  const query = parseListQuery(params, []);
  const list = parseProjectListFilters(params);
  const [canCreate, canDelete] = await Promise.all([
    hasDbPermission(user, "portfolio", "create"),
    hasDbPermission(user, "portfolio", "delete"),
  ]);
  const where = {
    deletedAt: null,
    ...list.where,
    ...(query.status !== "ALL" &&
    (query.status === "DRAFT" || query.status === "PUBLISHED")
      ? { status: query.status as "DRAFT" | "PUBLISHED" }
      : {}),
    ...(query.q
      ? {
          OR: [
            { slug: { contains: query.q, mode: "insensitive" as const } },
            {
              translations: {
                some: {
                  title: { contains: query.q, mode: "insensitive" as const },
                },
              },
            },
          ],
        }
      : {}),
  };

  const [total, items, publishedCount, pendingPermCount, totalProjects] =
    await Promise.all([
      db.portfolioProject.count({ where }),
      db.portfolioProject.findMany({
        where,
        orderBy: list.orderBy,
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        include: {
          translations: true,
          _count: {
            select: { media: { where: { media: { deletedAt: null } } } },
          },
        },
      }),
      db.portfolioProject.count({
        where: { deletedAt: null, status: "PUBLISHED" },
      }),
      db.portfolioProject.count({
        where: { deletedAt: null, clientPermissionGranted: false },
      }),
      db.portfolioProject.count({ where: { deletedAt: null } }),
    ]);

  const rows = items.map((p) => {
    const localizedTitle = pickLocalizedField(
      p.translations,
      locale,
      (x) => x.title,
      p.slug
    );
    const publicUrl =
      p.status === "PUBLISHED" && p.clientPermissionGranted
        ? `/${locale}/portfolio/${p.slug}`
        : null;

    return {
      id: p.id,
      cells: {
        title: localizedTitle,
        category: PORTFOLIO_CATEGORY_LABELS[p.category],
        date: p.eventDate
          ? p.eventDate.toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              timeZone: "UTC",
            })
          : "—",
        location: p.location || "—",
        media: String(p._count.media),
        permission: {
          badge: p.clientPermissionGranted ? "Granted" : "Missing",
          variant: p.clientPermissionGranted
            ? ("gold" as const)
            : ("neutral" as const),
        },
        status: {
          badge: p.status,
          variant:
            p.status === "PUBLISHED" ? ("wine" as const) : ("neutral" as const),
        },
      },
      editHref: `/admin/portfolio/${p.id}`,
      previewHref: publicUrl,
      viewSummary: {
        title: localizedTitle,
        subtitle: `${PORTFOLIO_CATEGORY_LABELS[p.category]} · ${p.status}`,
        publicUrl,
        fields: [
          {
            label: "English",
            value:
              p.translations.find((tr) => tr.locale === "en")?.title || "—",
          },
          {
            label: "አማርኛ",
            value:
              p.translations.find((tr) => tr.locale === "am")?.title || "—",
          },
          {
            label: "Afaan Oromoo",
            value:
              p.translations.find((tr) => tr.locale === "om")?.title || "—",
          },
          { label: "Location", value: p.location || "—" },
          {
            label: "Client Permission",
            value: p.clientPermissionGranted ? "Granted" : "Missing",
          },
          { label: t("common.status", "Status"), value: p.status },
        ],
      },
      canDelete,
    };
  });

  return (
    <div className="space-y-6">
      <RoleDashboardHeaderCard
        title={t("portfolio.title", "Portfolio Management")}
        roleBadge={t("role.PORTFOLIO_MANAGER.short", "Portfolio Mgr")}
        subtitle={t(
          "portfolio.subtitle",
          "Manage portfolio projects and verify written client permission before publishing."
        )}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <RoleKpiCard
          label={t("portfolio.kpi.total", "Total Projects")}
          value={totalProjects}
          hint="All portfolio items"
          href="/admin/portfolio"
          accent="indigo"
          icon={FolderKanban}
        />
        <RoleKpiCard
          label={t("portfolio.kpi.published", "Published")}
          value={publishedCount}
          hint="Live on public site"
          href="/admin/portfolio?status=PUBLISHED"
          accent="emerald"
          icon={CheckCircle2}
        />
        <RoleKpiCard
          label={t("portfolio.kpi.awaitingConsent", "Pending Permission")}
          value={pendingPermCount}
          hint="Awaiting client release"
          href="/admin/portfolio?permission=pending"
          accent="wine"
          icon={ShieldCheck}
        />
      </div>

      <AdminDataTable
        basePath="/admin/portfolio"
        createHref="/admin/portfolio/new"
        createLabel={canCreate ? t("portfolio.new", "New Project") : undefined}
        rows={rows}
        total={total}
        page={query.page}
        pageSize={query.pageSize}
        q={query.q}
        statusFilter={query.status}
        statusOptions={[
          { value: "ALL", label: t("table.allStatuses", "All Statuses") },
          { value: "DRAFT", label: t("common.draft", "Draft") },
          { value: "PUBLISHED", label: t("common.published", "Published") },
        ]}
        filters={[
          {
            key: "category",
            label: "Category",
            value: list.category,
            options: [
              { value: "ALL", label: "All Categories" },
              ...PORTFOLIO_CATEGORIES.map((value) => ({
                value,
                label: PORTFOLIO_CATEGORY_LABELS[value],
              })),
            ],
          },
          {
            key: "permission",
            label: "Client Permission",
            value: list.permission,
            options: [
              { value: "ALL", label: "All" },
              { value: "granted", label: "Granted" },
              { value: "pending", label: "Pending" },
            ],
          },
          {
            key: "sort",
            label: "Sort by",
            value: list.sort,
            options: PROJECT_SORT_OPTIONS,
          },
        ]}
        columns={[
          { key: "title", label: "Project" },
          { key: "category", label: "Category" },
          { key: "date", label: "Event Date" },
          { key: "location", label: "Location" },
          { key: "media", label: "Files" },
          { key: "permission", label: "Permission" },
          { key: "status", label: "Status" },
        ]}
        onDelete={async (id) => {
          "use server";
          await deletePortfolioProjectAction(id);
        }}
        emptyTitle={
          totalProjects > 0
            ? "No projects match these filters"
            : "No portfolio projects yet"
        }
        emptyDescription={
          totalProjects > 0
            ? "Change or reset the filters above."
            : "Create a project and add its photos and videos."
        }
      />
    </div>
  );
}
