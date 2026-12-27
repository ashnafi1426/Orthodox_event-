import { db } from "@/lib/db";
import { getServerAdminI18n } from "@/lib/admin-i18n-server";
import { hasDbPermission, requireAdminPage } from "@/modules/auth/guard";
import { parseListQuery } from "@/modules/content/pagination";
import { deleteServiceAction } from "@/modules/services/actions";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { RoleDashboardHeaderCard } from "@/components/admin/DashboardRolePrimitives";
import { ServicesTableWithModal } from "@/components/admin/cms/ServicesTableWithModal";
import { ServiceCategoriesCard } from "@/components/admin/cms/ServiceCategoriesCard";
import { getServiceCategoryImage } from "@/components/sections/home/ServicesSection";

function categoryText(
  translations: Array<{
    locale: string;
    title: string;
    description: string | null;
  }>,
  locale: "en" | "am" | "om"
) {
  const found = translations.find((t) => t.locale === locale);
  return { title: found?.title ?? "", description: found?.description ?? "" };
}

export default async function AdminServicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorized, user } = await requireAdminPage("read", "services");
  if (!authorized) return <ForbiddenView />;
  const { t } = await getServerAdminI18n();

  const sp = await searchParams;
  const query = parseListQuery(sp, ["order", "slug"], "order", "asc");
  const categoryId = typeof sp.category === "string" ? sp.category : "ALL";
  const [canCreate, canUpdate, canDelete] = await Promise.all([
    hasDbPermission(user, "services", "create"),
    hasDbPermission(user, "services", "update"),
    hasDbPermission(user, "services", "delete"),
  ]);
  const where = {
    deletedAt: null,
    ...(categoryId !== "ALL" ? { categoryId } : {}),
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

  const [
    total,
    items,
    serviceCategories,
    mediaRaw,
    publishedCount,
    draftCount,
  ] = await Promise.all([
    db.service.count({ where }),
    db.service.findMany({
      where,
      orderBy: [
        { category: { order: "asc" as const } },
        { [query.sort]: query.dir },
        { id: "asc" as const },
      ],
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      include: {
        translations: true,
        category: { include: { translations: true } },
      },
    }),
    db.serviceCategory.findMany({
      where: { deletedAt: null },
      orderBy: { order: "asc" },
      include: {
        translations: true,
        _count: { select: { services: { where: { deletedAt: null } } } },
      },
    }),
    db.mediaAsset.findMany({
      where: { deletedAt: null, type: "IMAGE" },
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    db.service.count({ where: { deletedAt: null, status: "PUBLISHED" } }),
    db.service.count({ where: { deletedAt: null, status: "DRAFT" } }),
  ]);

  const categoryCards = serviceCategories.map((c) => ({
    id: c.id,
    slug: c.slug,
    title: c.translations.find((t) => t.locale === "en")?.title ?? c.slug,
    order: c.order,
    image: c.image,
    defaultImage: getServiceCategoryImage(c.slug),
    serviceCount: c._count.services,
    translations: {
      en: categoryText(c.translations, "en"),
      am: categoryText(c.translations, "am"),
      om: categoryText(c.translations, "om"),
    },
  }));

  const mediaItems = mediaRaw.map((m) => ({
    id: m.id,
    url: m.url,
    caption: m.caption,
    altText: (m.altText as { en?: string; am?: string; om?: string }) ?? {},
  }));

  const rows = items.map((s) => ({
    id: s.id,
    cells: {
      title: s.translations.find((t) => t.locale === "en")?.title ?? s.slug,
      category:
        s.category.translations.find((t) => t.locale === "en")?.title ??
        s.category.slug,
      locales: {
        badge: `${s.translations.length}/3`,
        variant: "neutral" as const,
      },
      status: {
        badge: s.status,
        variant:
          s.status === "PUBLISHED" ? ("wine" as const) : ("neutral" as const),
      },
    },
    editHref: `/admin/services/${s.id}`,
    // Drafts have no public page yet.
    previewHref:
      s.status === "PUBLISHED"
        ? `/en/services/${s.category.slug}/${s.slug}`
        : null,
    canDelete,
  }));

  return (
    <div className="space-y-6">
      <RoleDashboardHeaderCard
        title={t("services.title", "Services Management")}
        roleBadge="CMS"
        subtitle={t(
          "services.subtitle",
          "Manage service categories, inclusions, planning steps, FAQs, and cover images."
        )}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <p className="text-[11px] font-semibold tracking-[0.05em] text-[#64748B] uppercase dark:text-slate-400">
            {t("services.kpi.total", "Total Services")}
          </p>
          <p className="mt-2 text-3xl leading-none font-bold tracking-tight text-slate-900 dark:text-white">
            {publishedCount + draftCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <p className="text-[11px] font-semibold tracking-[0.05em] text-[#64748B] uppercase dark:text-slate-400">
            {t("services.kpi.published", "Published")}
          </p>
          <p className="mt-2 text-3xl leading-none font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
            {publishedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <p className="text-[11px] font-semibold tracking-[0.05em] text-[#64748B] uppercase dark:text-slate-400">
            {t("services.kpi.drafts", "Drafts")}
          </p>
          <p className="text-royal-wine mt-2 text-3xl leading-none font-bold tracking-tight dark:text-rose-400">
            {draftCount}
          </p>
        </div>
      </div>

      <ServicesTableWithModal
        defaultOpen={sp.new === "1"}
        categories={categoryCards.map((c) => ({ id: c.id, title: c.title }))}
        mediaItems={mediaItems}
        tableProps={{
          basePath: "/admin/services",
          createLabel: canCreate ? t("services.new", "New Service") : undefined,
          filters: [
            {
              key: "category",
              label: "Category",
              value: categoryId,
              options: [
                { value: "ALL", label: "All Categories" },
                ...categoryCards.map((c) => ({ value: c.id, label: c.title })),
              ],
            },
          ],
          rows,
          total,
          page: query.page,
          pageSize: query.pageSize,
          q: query.q,
          statusFilter: query.status,
          statusOptions: [
            { value: "ALL", label: "All Statuses" },
            { value: "DRAFT", label: "Draft" },
            { value: "PUBLISHED", label: "Published" },
          ],
          columns: [
            { key: "title", label: t("services.col.service", "Service") },
            { key: "category", label: t("common.category", "Category") },
            { key: "locales", label: t("common.locales", "Locales") },
            { key: "status", label: t("common.status", "Status") },
          ],
          onDelete: async (id) => {
            "use server";
            await deleteServiceAction(id);
          },
          emptyTitle: "No services found",
          emptyDescription: "Create a service, or change the filters above.",
        }}
      />

      <ServiceCategoriesCard
        categories={categoryCards}
        mediaItems={mediaItems}
        can={{ create: canCreate, update: canUpdate, delete: canDelete }}
      />
    </div>
  );
}
