import { db } from "@/lib/db";
import { getServerAdminI18n } from "@/lib/admin-i18n-server";
import { requireAdminPage } from "@/modules/auth/guard";
import { parseListQuery } from "@/modules/content/pagination";
import { deleteTestimonialAction } from "@/modules/content/actions";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { RoleDashboardHeaderCard } from "@/components/admin/DashboardRolePrimitives";
import { AdminDataTable } from "@/components/admin/cms/AdminDataTable";

export default async function AdminTestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorized } = await requireAdminPage("read", "testimonials");
  if (!authorized) return <ForbiddenView />;
  const { t } = await getServerAdminI18n();

  const query = parseListQuery(
    await searchParams,
    ["order", "createdAt"],
    "order",
    "asc"
  );
  const where = {
    deletedAt: null,
    ...(query.status === "APPROVED"
      ? { approved: true }
      : query.status === "PENDING"
        ? { approved: false }
        : {}),
    ...(query.q
      ? {
          OR: [
            { authorName: { contains: query.q, mode: "insensitive" as const } },
            { eventType: { contains: query.q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, items, approvedCount, pendingCount] = await Promise.all([
    db.testimonial.count({ where }),
    db.testimonial.findMany({
      where,
      orderBy: { [query.sort]: query.dir },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      include: { translations: true },
    }),
    db.testimonial.count({ where: { deletedAt: null, approved: true } }),
    db.testimonial.count({ where: { deletedAt: null, approved: false } }),
  ]);

  const rows = items.map((r) => ({
    id: r.id,
    cells: {
      authorName: r.authorName,
      eventType: r.eventType,
      consent: {
        badge: r.consentGiven ? "Consented" : "No Consent",
        variant: r.consentGiven ? ("gold" as const) : ("neutral" as const),
      },
      approved: {
        badge: r.approved ? "Approved" : "Pending",
        variant: r.approved ? ("wine" as const) : ("neutral" as const),
      },
    },
    editHref: `/admin/testimonials/${r.id}`,
    viewSummary: {
      title: r.authorName,
      subtitle: `${r.eventType} · ${r.approved ? "Approved" : "Pending"}`,
      fields: [
        {
          label: "English Quote",
          value: r.translations.find((tr) => tr.locale === "en")?.quote || "—",
        },
        {
          label: "አማርኛ Quote",
          value: r.translations.find((tr) => tr.locale === "am")?.quote || "—",
        },
        {
          label: "Afaan Oromoo Quote",
          value: r.translations.find((tr) => tr.locale === "om")?.quote || "—",
        },
        {
          label: "Consent",
          value: r.consentGiven ? "Consented" : "No Consent",
        },
        {
          label: t("common.status", "Status"),
          value: r.approved ? "Approved" : "Pending",
        },
      ],
    },
  }));

  return (
    <div className="space-y-6">
      <RoleDashboardHeaderCard
        title={t("testimonials.title", "Testimonials")}
        roleBadge="Content"
        subtitle={t(
          "testimonials.subtitle",
          "Only approved testimonials with verified client consent are shown publicly."
        )}
      />

      {/* 3 Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <p className="text-[11px] font-semibold tracking-[0.05em] text-[#64748B] uppercase dark:text-slate-400">
            {t("testimonials.kpi.total", "Total Testimonials")}
          </p>
          <p className="mt-2 text-3xl leading-none font-bold tracking-tight text-slate-900 dark:text-white">
            {approvedCount + pendingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <p className="text-[11px] font-semibold tracking-[0.05em] text-[#64748B] uppercase dark:text-slate-400">
            {t("testimonials.kpi.approved", "Approved")}
          </p>
          <p className="mt-2 text-3xl leading-none font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
            {approvedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <p className="text-[11px] font-semibold tracking-[0.05em] text-[#64748B] uppercase dark:text-slate-400">
            {t("testimonials.kpi.pending", "Pending Approval")}
          </p>
          <p className="text-royal-wine mt-2 text-3xl leading-none font-bold tracking-tight dark:text-rose-400">
            {pendingCount}
          </p>
        </div>
      </div>

      <AdminDataTable
        basePath="/admin/testimonials"
        createHref="/admin/testimonials/new"
        createLabel="New Testimonial"
        rows={rows}
        total={total}
        page={query.page}
        pageSize={query.pageSize}
        q={query.q}
        statusFilter={query.status}
        statusOptions={[
          { value: "ALL", label: t("table.allStatuses", "All Statuses") },
          { value: "APPROVED", label: t("table.approved", "Approved") },
          { value: "PENDING", label: t("table.pending", "Pending") },
        ]}
        columns={[
          { key: "authorName", label: "Author" },
          { key: "eventType", label: "Event" },
          { key: "consent", label: "Consent" },
          { key: "approved", label: "Status" },
        ]}
        onDelete={async (id) => {
          "use server";
          await deleteTestimonialAction(id);
        }}
        emptyTitle={t("testimonials.emptyTitle", "No testimonials yet")}
        emptyDescription="Add client testimonials with verified consent."
      />
    </div>
  );
}
