import Link from "next/link";
import { db } from "@/lib/db";
import { getServerAdminI18n } from "@/lib/admin-i18n-server";
import { requireAdminPage } from "@/modules/auth/guard";
import { ForbiddenView } from "@/components/admin/ForbiddenView";
import { buttonClasses } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 25;

export default async function AdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    action?: string;
    entity?: string;
    page?: string;
  }>;
}) {
  const { authorized } = await requireAdminPage("read", "audit");
  if (!authorized) {
    return <ForbiddenView />;
  }
  const { t } = await getServerAdminI18n();

  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const actionFilter = (sp.action ?? "").trim();
  const entityFilter = (sp.entity ?? "").trim();
  const page = Math.max(1, Number(sp.page ?? "1") || 1);

  const where = {
    ...(actionFilter ? { action: actionFilter } : {}),
    ...(entityFilter ? { entity: entityFilter } : {}),
    ...(q
      ? {
          OR: [
            { action: { contains: q, mode: "insensitive" as const } },
            { entity: { contains: q, mode: "insensitive" as const } },
            { entityId: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [logs, total, distinctActions, distinctEntities] = await Promise.all([
    db.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        actor: { select: { name: true, email: true, role: true } },
      },
    }),
    db.auditLog.count({ where }),
    db.auditLog.findMany({
      distinct: ["action"],
      select: { action: true },
      orderBy: { action: "asc" },
    }),
    db.auditLog.findMany({
      distinct: ["entity"],
      select: { entity: true },
      orderBy: { entity: "asc" },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function pageHref(nextPage: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (actionFilter) params.set("action", actionFilter);
    if (entityFilter) params.set("entity", entityFilter);
    params.set("page", String(nextPage));
    return `/admin/audit?${params.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-dark-espresso font-serif text-3xl font-medium sm:text-4xl">
          {t("audit.title", "Audit Log")}
        </h1>
        <p className="text-dark-espresso-muted mt-1 text-sm">
          {t(
            "audit.subtitle",
            "Read-only record of administrative logins, content changes, permission updates, and exports"
          )}{" "}
          ({total}).
        </p>
      </div>

      <form
        method="GET"
        action="/admin/audit"
        className="border-warm-ivory-border bg-warm-ivory-soft grid grid-cols-1 gap-3 rounded-xl border p-4 md:grid-cols-4"
      >
        <Input
          name="q"
          defaultValue={q}
          placeholder="Search action, entity, or ID..."
          aria-label="Search audit logs"
        />
        <Select
          name="action"
          defaultValue={actionFilter}
          aria-label="Filter by action"
        >
          <option value="">All Actions</option>
          {distinctActions.map((a) => (
            <option key={a.action} value={a.action}>
              {a.action}
            </option>
          ))}
        </Select>
        <Select
          name="entity"
          defaultValue={entityFilter}
          aria-label="Filter by entity"
        >
          <option value="">All Entities</option>
          {distinctEntities.map((e) => (
            <option key={e.entity} value={e.entity}>
              {e.entity}
            </option>
          ))}
        </Select>
        <div className="flex gap-2">
          <button
            type="submit"
            className={buttonClasses({ variant: "primary" })}
          >
            Filter
          </button>
          <Link
            href="/admin/audit"
            className={buttonClasses({ variant: "ghost" })}
          >
            Reset
          </Link>
        </div>
      </form>

      <section className="border-espresso/12 bg-ivory rounded-2xl border p-6 shadow-xs">
        {logs.length === 0 ? (
          <p className="text-espresso/70 text-sm">
            No matching audit log entries found.
          </p>
        ) : (
          <ol className="border-gold relative ml-2 space-y-6 border-l-2 pl-6">
            {logs.map((log) => {
              const upper = log.action.toUpperCase();
              const actionBadge = upper.includes("DELETE")
                ? {
                    label: "Deleted",
                    cls: "border-wine text-wine bg-transparent",
                  }
                : upper.includes("CREATE")
                  ? {
                      label: "Created",
                      cls: "bg-espresso text-ivory border-espresso",
                    }
                  : {
                      label: "Updated",
                      cls: "border-espresso/40 text-espresso bg-transparent",
                    };
              return (
                <li key={log.id} className="relative">
                  <span
                    aria-hidden="true"
                    className="bg-gold border-ivory absolute top-1.5 -left-[31px] h-3 w-3 rounded-full border-2"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${actionBadge.cls}`}
                      >
                        {actionBadge.label}
                      </span>
                      <span className="text-espresso font-mono text-xs font-semibold">
                        {log.action}
                      </span>
                      <span className="text-espresso/80 text-xs">
                        {log.entity} ({log.entityId})
                      </span>
                    </div>
                    <time className="text-espresso/60 font-mono text-xs">
                      {log.createdAt.toISOString()}
                    </time>
                  </div>
                  <p className="text-espresso/70 mt-1 text-xs">
                    Actor:{" "}
                    <span className="text-espresso font-medium">
                      {log.actor?.name ?? "System"}
                    </span>{" "}
                    · IP: <span className="font-mono">{log.ip ?? "—"}</span>
                  </p>
                </li>
              );
            })}
          </ol>
        )}

        {totalPages > 1 && (
          <div className="border-espresso/12 text-espresso mt-6 flex items-center justify-between border-t pt-4 text-xs">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              {page > 1 && (
                <Link
                  href={pageHref(page - 1)}
                  className={buttonClasses({ variant: "secondary" })}
                >
                  Previous
                </Link>
              )}
              {page < totalPages && (
                <Link
                  href={pageHref(page + 1)}
                  className={buttonClasses({ variant: "secondary" })}
                >
                  Next
                </Link>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
