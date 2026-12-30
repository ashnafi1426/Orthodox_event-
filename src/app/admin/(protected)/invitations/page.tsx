import Link from "next/link";
import { ExternalLink, Plus, Search } from "lucide-react";
import type { InvitationOrderStatus } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { getServerAdminI18n } from "@/lib/admin-i18n-server";
import { pickLocalizedField } from "@/lib/admin-i18n";
import { hasDbPermission, requireAdminPage } from "@/modules/auth/guard";
import type { AppLocale } from "@/modules/i18n/routing";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { RowActionMenu } from "@/components/admin/RowActionMenu";
import { CopyLinkButton } from "@/components/admin/invitations/CopyLinkButton";
import { InvitationCategoryEditor } from "@/components/admin/invitations/InvitationCategoryEditor";
import { InvitationTemplatesTable } from "@/components/admin/invitations/InvitationTemplatesTable";
import { cn } from "@/lib/cn";

export const dynamic = "force-dynamic";

const ORDER_STATUSES: InvitationOrderStatus[] = [
  "NEW",
  "IN_DESIGN",
  "PROOF_SENT",
  "APPROVED",
  "DELIVERED",
  "CANCELLED",
];

export default async function AdminInvitationsHubPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; status?: string; q?: string }>;
}) {
  const auth = await requireAdminPage("read", "invitations");
  if (!auth.authorized) return <ForbiddenView />;
  const { locale, t } = await getServerAdminI18n();
  const sp = await searchParams;

  const [canManageTemplates, canManageOrders] = await Promise.all([
    hasDbPermission(auth.user, "invitation_templates", "update"),
    hasDbPermission(auth.user, "invitation_orders", "read"),
  ]);

  const defaultTab = canManageTemplates ? "templates" : "orders";
  const tab = sp.tab ?? defaultTab;
  const orderStatusFilter =
    ORDER_STATUSES.find((status) => status === sp.status) ?? "ALL";
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
  const q = (sp.q ?? "").trim();

  const [categories, templates, orders, clientInvitations] = await Promise.all([
    db.invitationCategory.findMany({
      where: { deletedAt: null },
      orderBy: { order: "asc" },
      include: { translations: true },
    }),
    db.invitationTemplate.findMany({
      where: { deletedAt: null },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      include: {
        translations: true,
        category: { include: { translations: true } },
        _count: { select: { orders: true } },
      },
    }),
    canManageOrders
      ? db.invitationOrder.findMany({
          where: {
            deletedAt: null,
            ...(orderStatusFilter !== "ALL"
              ? { status: orderStatusFilter }
              : {}),
            ...(q
              ? {
                  OR: [
                    { clientName: { contains: q, mode: "insensitive" } },
                    { email: { contains: q, mode: "insensitive" } },
                    { phone: { contains: q, mode: "insensitive" } },
                  ],
                }
              : {}),
          },
          orderBy: { createdAt: "desc" },
          include: {
            template: { include: { translations: true } },
            assignedTo: { select: { name: true } },
          },
        })
      : Promise.resolve([]),
    db.invitation.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      include: {
        template: { include: { translations: true } },
        _count: { select: { rsvps: true } },
      },
    }),
  ]);

  const templateRows = templates.map((tpl) => ({
    id: tpl.id,
    slug: tpl.slug,
    title: pickLocalizedField(
      tpl.translations,
      locale,
      (x) => x.title,
      tpl.slug
    ),
    categoryTitle: pickLocalizedField(
      tpl.category.translations,
      locale,
      (x) => x.title,
      tpl.category.slug
    ),
    supportedLocales: tpl.supportedLocales,
    isActive: tpl.isActive,
    order: tpl.order,
    ordersCount: tpl._count.orders,
  }));

  const categoryItems = categories.map((cat) => {
    const mapLoc = (loc: AppLocale) => {
      const found = cat.translations.find((t) => t.locale === loc);
      return {
        title: found?.title ?? "",
        description: found?.description ?? "",
      };
    };
    return {
      id: cat.id,
      slug: cat.slug,
      order: cat.order,
      translations: {
        en: mapLoc("en"),
        am: mapLoc("am"),
        om: mapLoc("om"),
      },
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <h1 className="text-espresso text-2xl font-bold tracking-tight sm:text-[26px] dark:text-white">
            {tab === "categories"
              ? t("invitations.tab.categories", "Invitation Categories")
              : t("invitations.title", "Digital Invitations")}
          </h1>
          <p className="text-espresso/75 text-sm dark:text-slate-400">
            {tab === "categories"
              ? "Manage multilingual category labels and display order."
              : t(
                  "invitations.subtitle",
                  "Manage invitation templates, categories, client design orders, and live RSVP invitations."
                )}
          </p>
        </div>
        {tab === "categories" && canManageTemplates ? (
          <Link
            href="/admin/invitations?tab=categories&new=1"
            className="bg-wine text-ivory hover:bg-wine/90 focus-visible:outline-wine inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Category</span>
          </Link>
        ) : (
          <Link
            href="/en/invitations"
            target="_blank"
            rel="noopener noreferrer"
            className="border-espresso/20 bg-ivory text-espresso hover:bg-espresso/5 focus-visible:outline-wine inline-flex h-9 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("invitations.publicGallery", "Public Gallery")}</span>
          </Link>
        )}
      </div>

      {/* Summary KPI Cards (role-aware; hidden on Categories tab) */}
      {tab !== "categories" && (
        <div
          className={cn(
            "grid grid-cols-1 gap-4 sm:grid-cols-2",
            canManageTemplates ? "xl:grid-cols-4" : "xl:grid-cols-4"
          )}
        >
          {(canManageTemplates
            ? [
                {
                  label: t("invitations.kpi.templates", "Templates"),
                  value: templateRows.length,
                  href: "/admin/invitations?tab=templates",
                },
                {
                  label: t("invitations.kpi.categories", "Categories"),
                  value: categoryItems.length,
                  href: "/admin/invitations?tab=categories",
                },
                {
                  label: t("invitations.kpi.orders", "Design Orders"),
                  value: orders.length,
                  href: "/admin/invitations?tab=orders",
                },
                {
                  label: t(
                    "invitations.kpi.clientInvitations",
                    "Client Invitations"
                  ),
                  value: clientInvitations.length,
                  href: "/admin/invitations?tab=client-invitations",
                },
              ]
            : [
                {
                  label: t("invitations.kpi.orders", "Design Orders"),
                  value: orders.length,
                  href: "/admin/invitations?tab=orders",
                },
                {
                  label: t(
                    "invitations.kpi.clientInvitations",
                    "Client Invitations"
                  ),
                  value: clientInvitations.length,
                  href: "/admin/invitations?tab=client-invitations",
                },
                {
                  label: t("common.published", "Published"),
                  value: clientInvitations.filter(
                    (inv) => inv.status === "PUBLISHED"
                  ).length,
                  href: "/admin/invitations?tab=client-invitations",
                },
                {
                  label: t("common.drafts", "Drafts"),
                  value: clientInvitations.filter(
                    (inv) => inv.status === "DRAFT"
                  ).length,
                  href: "/admin/invitations?tab=client-invitations",
                },
              ]
          ).map((card) => (
            <Link
              key={card.label}
              href={card.href}
              className="block rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700/80 dark:bg-slate-800"
            >
              <p className="text-[11px] font-semibold tracking-[0.05em] text-slate-500 uppercase dark:text-slate-400">
                {card.label}
              </p>
              <p className="mt-2.5 text-[28px] leading-none font-bold tracking-tight text-slate-900 tabular-nums sm:text-[32px] dark:text-white">
                {card.value}
              </p>
            </Link>
          ))}
        </div>
      )}

      {/* Clean Underline Tabs */}
      <div className="border-espresso/12 flex flex-wrap gap-6 border-b dark:border-slate-700">
        {canManageTemplates && (
          <>
            <Link
              href="/admin/invitations?tab=templates"
              className={cn(
                "-mb-px inline-flex items-center gap-2 border-b-2 pb-3 text-sm transition-colors",
                tab === "templates"
                  ? "border-wine text-wine font-semibold"
                  : "text-espresso/70 hover:text-espresso border-transparent font-medium dark:text-slate-300"
              )}
            >
              <span>{t("invitations.tab.templates", "Templates")}</span>
              <span
                className={cn(
                  "inline-flex min-w-[22px] items-center justify-center rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                  tab === "templates"
                    ? "bg-wine/10 text-wine"
                    : "bg-espresso/8 text-espresso/70 dark:bg-slate-700 dark:text-slate-300"
                )}
              >
                {templateRows.length}
              </span>
            </Link>
            <Link
              href="/admin/invitations?tab=categories"
              className={cn(
                "-mb-px inline-flex items-center gap-2 border-b-2 pb-3 text-sm transition-colors",
                tab === "categories"
                  ? "border-wine text-wine font-semibold"
                  : "text-espresso/70 hover:text-espresso border-transparent font-medium dark:text-slate-300"
              )}
            >
              <span>{t("invitations.tab.categories", "Categories")}</span>
              <span
                className={cn(
                  "inline-flex min-w-[22px] items-center justify-center rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                  tab === "categories"
                    ? "bg-wine/10 text-wine"
                    : "bg-espresso/8 text-espresso/70 dark:bg-slate-700 dark:text-slate-300"
                )}
              >
                {categoryItems.length}
              </span>
            </Link>
          </>
        )}
        {canManageOrders && (
          <Link
            href="/admin/invitations?tab=orders"
            className={cn(
              "-mb-px inline-flex items-center gap-2 border-b-2 pb-3 text-sm transition-colors",
              tab === "orders"
                ? "border-wine text-wine font-semibold"
                : "text-espresso/70 hover:text-espresso border-transparent font-medium dark:text-slate-300"
            )}
          >
            <span>{t("invitations.tab.orders", "Orders")}</span>
            <span
              className={cn(
                "inline-flex min-w-[22px] items-center justify-center rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                tab === "orders"
                  ? "bg-wine/10 text-wine"
                  : "bg-espresso/8 text-espresso/70 dark:bg-slate-700 dark:text-slate-300"
              )}
            >
              {orders.length}
            </span>
          </Link>
        )}
        <Link
          href="/admin/invitations?tab=client-invitations"
          className={cn(
            "-mb-px inline-flex items-center gap-2 border-b-2 pb-3 text-sm transition-colors",
            tab === "client-invitations"
              ? "border-wine text-wine font-semibold"
              : "text-espresso/70 hover:text-espresso border-transparent font-medium dark:text-slate-300"
          )}
        >
          <span>
            {t("invitations.tab.clientInvitations", "Client Invitations")}
          </span>
          <span
            className={cn(
              "inline-flex min-w-[22px] items-center justify-center rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
              tab === "client-invitations"
                ? "bg-wine/10 text-wine"
                : "bg-espresso/8 text-espresso/70 dark:bg-slate-700 dark:text-slate-300"
            )}
          >
            {clientInvitations.length}
          </span>
        </Link>
      </div>

      {tab === "client-invitations" && (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left text-sm [&_th]:whitespace-nowrap">
              <thead className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold tracking-[0.04em] text-slate-500 uppercase dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">
                    {t("invitations.col.invitation", "Invitation")}
                  </th>
                  <th className="px-4 py-3.5">
                    {t("invTpl.colTemplate", "Template")}
                  </th>
                  <th className="px-4 py-3.5">
                    {t("common.status", "Status")}
                  </th>
                  <th className="px-4 py-3.5">
                    {t("invitations.col.rsvps", "RSVPs")}
                  </th>
                  <th className="px-5 py-3.5 text-right">
                    {t("common.actions", "Actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-espresso/10 divide-y dark:divide-slate-700/70">
                {clientInvitations.map((inv) => {
                  const invData = inv.data as { names?: string };
                  const tplTitle = pickLocalizedField(
                    inv.template.translations,
                    locale,
                    (x) => x.title,
                    inv.template.slug
                  );
                  return (
                    <tr
                      key={inv.id}
                      className="hover:bg-espresso/[0.03] transition-colors dark:hover:bg-slate-700/30"
                    >
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/admin/invitations/${inv.id}`}
                          className="text-espresso font-semibold hover:underline dark:text-white"
                        >
                          {invData.names || inv.slug}
                        </Link>
                        <p className="text-espresso/65 mt-0.5 font-mono text-xs dark:text-slate-400">
                          /{inv.locale}/invite/{inv.slug}
                        </p>
                      </td>
                      <td className="text-espresso/80 px-4 py-3.5 dark:text-slate-200">
                        {tplTitle}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                            inv.status === "PUBLISHED"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                              : inv.status === "DISABLED"
                                ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                                : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                          )}
                        >
                          <span
                            className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              inv.status === "PUBLISHED"
                                ? "bg-emerald-500"
                                : inv.status === "DISABLED"
                                  ? "bg-rose-500"
                                  : "bg-amber-500"
                            )}
                          />
                          {inv.status}
                        </span>
                      </td>
                      <td className="text-espresso px-4 py-3.5 font-semibold tabular-nums dark:text-slate-200">
                        {inv._count.rsvps}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <CopyLinkButton
                            url={`${siteUrl}/${inv.locale}/invite/${inv.slug}`}
                          />
                          <RowActionMenu
                            label={`Actions for ${invData.names || inv.slug}`}
                            items={[
                              {
                                label: "Edit & RSVPs",
                                icon: "edit",
                                href: `/admin/invitations/${inv.id}`,
                                tone: "warning",
                              },
                              {
                                label: "View Public Page",
                                icon: "external",
                                href: `/${inv.locale}/invite/${inv.slug}`,
                                target: "_blank",
                                tone: "primary",
                              },
                            ]}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {clientInvitations.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="text-dark-espresso-muted px-4 py-8 text-center text-sm"
                    >
                      No client invitations yet. Create one from an Invitation
                      Order.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "templates" && canManageTemplates && (
        <InvitationTemplatesTable
          templates={templateRows}
          categories={categoryItems.map((c) => ({
            id: c.id,
            title: c.translations.en.title || c.slug,
          }))}
          canEdit={canManageTemplates}
        />
      )}

      {tab === "categories" && canManageTemplates && (
        <InvitationCategoryEditor categories={categoryItems} />
      )}

      {tab === "orders" && canManageOrders && (
        <div className="space-y-4">
          <form className="flex flex-wrap items-center gap-3">
            <input type="hidden" name="tab" value="orders" />
            <div className="relative min-w-[220px] flex-1">
              <Search
                className="text-espresso/70 pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder={t(
                  "invitations.searchOrders",
                  "Search client name, email, or phone..."
                )}
                className="border-espresso/20 bg-ivory text-espresso placeholder:text-espresso/70 focus:border-wine focus:ring-wine h-10 w-full rounded-xl border pr-3.5 pl-9 text-sm focus:ring-1 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              />
            </div>
            <select
              name="status"
              defaultValue={orderStatusFilter}
              className="border-espresso/20 bg-ivory text-espresso focus:border-wine h-10 cursor-pointer rounded-xl border px-3 text-xs font-semibold focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="ALL">
                {t("table.allStatuses", "All Statuses")}
              </option>
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st.replace("_", " ")}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="bg-wine text-ivory hover:bg-wine/90 focus-visible:outline-wine h-10 cursor-pointer rounded-xl px-4 text-xs font-semibold shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {t("invitations.applyFilter", "Apply Filter")}
            </button>
          </form>

          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left text-sm [&_th]:whitespace-nowrap">
                <thead className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold tracking-[0.04em] text-slate-500 uppercase dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5">
                      {t("inq.col.client", "Client")}
                    </th>
                    <th className="px-4 py-3.5">
                      {t("invTpl.colTemplate", "Template")}
                    </th>
                    <th className="px-4 py-3.5">
                      {t("common.status", "Status")}
                    </th>
                    <th className="px-4 py-3.5">
                      {t("invitations.col.assignee", "Assignee")}
                    </th>
                    <th className="px-4 py-3.5">
                      {t("inq.col.submitted", "Submitted")}
                    </th>
                    <th className="px-5 py-3.5 text-right">
                      {t("common.actions", "Actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-espresso/10 divide-y dark:divide-slate-700/70">
                  {orders.map((ord) => {
                    const tplTitle = pickLocalizedField(
                      ord.template.translations,
                      locale,
                      (x) => x.title,
                      ord.template.slug
                    );
                    return (
                      <tr
                        key={ord.id}
                        className="hover:bg-espresso/[0.03] transition-colors dark:hover:bg-slate-700/30"
                      >
                        <td className="px-5 py-3.5">
                          <Link
                            href={`/admin/invitations/orders/${ord.id}`}
                            className="text-espresso font-semibold hover:underline dark:text-white"
                          >
                            {ord.clientName}
                          </Link>
                          <p className="text-espresso/70 mt-0.5 text-xs dark:text-slate-400">
                            {ord.email}
                          </p>
                        </td>
                        <td className="text-espresso px-4 py-3.5 dark:text-slate-200">
                          {tplTitle}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                              ord.status === "NEW"
                                ? "bg-wine text-ivory border-wine"
                                : ord.status === "CANCELLED"
                                  ? "bg-ivory text-wine border-wine"
                                  : "bg-ivory text-espresso border-espresso/40"
                            )}
                          >
                            {ord.status.replace("_", " ")}
                          </span>
                        </td>
                        <td className="text-espresso/75 px-4 py-3.5 text-xs dark:text-slate-300">
                          {ord.assignedTo?.name ?? "Unassigned"}
                        </td>
                        <td className="text-espresso/75 px-4 py-3.5 text-xs tabular-nums dark:text-slate-400">
                          {ord.createdAt.toISOString().slice(0, 10)}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <RowActionMenu
                            label={`Actions for ${ord.clientName}`}
                            items={[
                              {
                                label: "Open Order",
                                icon: "view",
                                href: `/admin/invitations/orders/${ord.id}`,
                                tone: "primary",
                              },
                            ]}
                          />
                        </td>
                      </tr>
                    );
                  })}
                  {orders.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="text-espresso/70 px-4 py-8 text-center text-sm"
                      >
                        No invitation orders match the current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
