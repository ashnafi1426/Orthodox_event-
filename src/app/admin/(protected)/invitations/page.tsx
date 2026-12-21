import Link from "next/link";
import type { InvitationOrderStatus } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/modules/auth/guard";
import { can } from "@/modules/auth/permissions";
import type { AppLocale } from "@/modules/i18n/routing";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { InvitationCategoryEditor } from "@/components/admin/invitations/InvitationCategoryEditor";
import { InvitationTemplatesTable } from "@/components/admin/invitations/InvitationTemplatesTable";
import { Badge } from "@/components/ui/Badge";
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
  const sp = await searchParams;

  const canManageTemplates = can(auth.user, "update", "invitation_templates");
  const canManageOrders = can(auth.user, "read", "invitation_orders");

  const defaultTab = canManageTemplates ? "templates" : "orders";
  const tab = sp.tab ?? defaultTab;
  const orderStatusFilter = sp.status ?? "ALL";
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
              ? { status: orderStatusFilter as InvitationOrderStatus }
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
    title: tpl.translations.find((t) => t.locale === "en")?.title ?? tpl.slug,
    categoryTitle:
      tpl.category.translations.find((t) => t.locale === "en")?.title ??
      tpl.category.slug,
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-dark-espresso text-2xl font-semibold">
            Digital Invitations
          </h1>
          <p className="text-dark-espresso-muted text-sm">
            Manage invitation templates, categories, and client design orders.
          </p>
        </div>

        {canManageTemplates && (
          <Link
            href="/admin/invitations/templates/new"
            className="bg-royal-wine text-warm-ivory hover:bg-royal-wine-hover inline-flex min-h-11 items-center rounded-sm px-4 py-2 text-sm font-medium"
          >
            New Template
          </Link>
        )}
      </div>

      {/* Tabs */}
      <div className="border-warm-ivory-border flex flex-wrap gap-2 border-b pb-3">
        {canManageTemplates && (
          <>
            <Link
              href="/admin/invitations?tab=templates"
              className={cn(
                "rounded-sm px-4 py-2 text-sm font-medium",
                tab === "templates"
                  ? "bg-royal-wine text-warm-ivory"
                  : "bg-warm-ivory-soft text-dark-espresso"
              )}
            >
              Templates ({templateRows.length})
            </Link>
            <Link
              href="/admin/invitations?tab=categories"
              className={cn(
                "rounded-sm px-4 py-2 text-sm font-medium",
                tab === "categories"
                  ? "bg-royal-wine text-warm-ivory"
                  : "bg-warm-ivory-soft text-dark-espresso"
              )}
            >
              Categories ({categoryItems.length})
            </Link>
          </>
        )}
        {canManageOrders && (
          <Link
            href="/admin/invitations?tab=orders"
            className={cn(
              "rounded-sm px-4 py-2 text-sm font-medium",
              tab === "orders"
                ? "bg-royal-wine text-warm-ivory"
                : "bg-warm-ivory-soft text-dark-espresso"
            )}
          >
            Orders ({orders.length})
          </Link>
        )}
        <Link
          href="/admin/invitations?tab=client-invitations"
          className={cn(
            "rounded-sm px-4 py-2 text-sm font-medium",
            tab === "client-invitations"
              ? "bg-royal-wine text-warm-ivory"
              : "bg-warm-ivory-soft text-dark-espresso"
          )}
        >
          Client Invitations ({clientInvitations.length})
        </Link>
      </div>

      {tab === "client-invitations" && (
        <div className="border-warm-ivory-border bg-warm-ivory-soft overflow-x-auto rounded-sm border">
          <table className="w-full text-left text-sm">
            <thead className="border-warm-ivory-border bg-warm-ivory text-dark-espresso-muted border-b text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Invitation</th>
                <th className="px-4 py-3">Template</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">RSVPs</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-warm-ivory-border divide-y">
              {clientInvitations.map((inv) => {
                const invData = inv.data as { names?: string };
                const tplTitle =
                  inv.template.translations.find((t) => t.locale === "en")
                    ?.title ?? inv.template.slug;
                return (
                  <tr key={inv.id}>
                    <td className="px-4 py-3 font-medium">
                      <Link
                        href={`/admin/invitations/${inv.id}`}
                        className="text-royal-wine hover:underline"
                      >
                        {invData.names || inv.slug}
                      </Link>
                      <p className="text-dark-espresso-muted font-mono text-xs">
                        /{inv.locale}/invite/{inv.slug}
                      </p>
                    </td>
                    <td className="px-4 py-3">{tplTitle}</td>
                    <td className="px-4 py-3">
                      <Badge variant="wine">{inv.status}</Badge>
                    </td>
                    <td className="px-4 py-3">{inv._count.rsvps}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/invitations/${inv.id}`}
                        className="text-royal-wine text-xs font-medium hover:underline"
                      >
                        Edit &amp; RSVPs
                      </Link>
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
      )}

      {tab === "templates" && canManageTemplates && (
        <InvitationTemplatesTable
          templates={templateRows}
          canEdit={canManageTemplates}
        />
      )}

      {tab === "categories" && canManageTemplates && (
        <InvitationCategoryEditor categories={categoryItems} />
      )}

      {tab === "orders" && canManageOrders && (
        <div className="space-y-4">
          <form className="flex flex-wrap gap-3">
            <input type="hidden" name="tab" value="orders" />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search client name, email, or phone..."
              className="border-warm-ivory-border bg-warm-ivory min-h-10 rounded-sm border px-3 text-sm"
            />
            <select
              name="status"
              defaultValue={orderStatusFilter}
              className="border-warm-ivory-border bg-warm-ivory min-h-10 rounded-sm border px-3 text-sm"
            >
              <option value="ALL">All Statuses</option>
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st.replace("_", " ")}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="bg-royal-wine text-warm-ivory min-h-10 rounded-sm px-4 text-sm font-medium"
            >
              Filter
            </button>
          </form>

          <div className="border-warm-ivory-border bg-warm-ivory-soft overflow-x-auto rounded-sm border">
            <table className="w-full text-left text-sm">
              <thead className="border-warm-ivory-border bg-warm-ivory text-dark-espresso-muted border-b text-xs uppercase">
                <tr>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Template</th>
                  <th className="px-4 py-3">Languages</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Assignee</th>
                  <th className="px-4 py-3">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-warm-ivory-border divide-y">
                {orders.map((ord) => {
                  const tplTitle =
                    ord.template.translations.find((t) => t.locale === "en")
                      ?.title ?? ord.template.slug;
                  return (
                    <tr key={ord.id}>
                      <td className="px-4 py-3 font-medium">
                        <Link
                          href={`/admin/invitations/orders/${ord.id}`}
                          className="text-royal-wine hover:underline"
                        >
                          {ord.clientName}
                        </Link>
                        <p className="text-dark-espresso-muted text-xs">
                          {ord.email}
                        </p>
                      </td>
                      <td className="px-4 py-3">{tplTitle}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {ord.preferredLocales.map((l) => (
                            <Badge key={l} variant="gold">
                              {l.toUpperCase()}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="wine">
                          {ord.status.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {ord.assignedTo?.name ?? "Unassigned"}
                      </td>
                      <td className="text-dark-espresso-muted px-4 py-3 text-xs">
                        {ord.createdAt.toISOString().slice(0, 10)}
                      </td>
                    </tr>
                  );
                })}
                {orders.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-dark-espresso-muted px-4 py-8 text-center text-sm"
                    >
                      No invitation orders match the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
