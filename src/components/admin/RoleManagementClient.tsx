"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Filter,
  KeyRound,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import type { AdminRole, PermissionAction } from "@/generated/prisma/client";
import { updateRolePermissionsAction } from "@/modules/auth/permissions-actions";
import { cn } from "@/lib/cn";
import { RoleKpiCard } from "./DashboardRolePrimitives";
import { RowActionMenu } from "./RowActionMenu";
import { useAdminAuth } from "./AdminAuthContext";
import { useAdminI18n } from "./AdminI18nContext";
import { useToast } from "./ToastContext";

export interface RoleSummaryRow {
  id: string;
  key: AdminRole;
  name: string;
  description: string | null;
  userCount: number;
  permissionIds: string[];
}

export interface CatalogPermissionItem {
  id: string;
  module: string;
  action: PermissionAction;
}

const ACTION_FILTERS: Array<"ALL" | PermissionAction> = [
  "ALL",
  "READ",
  "CREATE",
  "UPDATE",
  "PUBLISH",
  "DELETE",
  "ASSIGN",
  "EXPORT",
  "APPROVE_CLIENT",
];

function formatActionLabel(moduleName: string, action: PermissionAction) {
  const modLabel = moduleName.replace(/_/g, " ");
  const actMap: Record<PermissionAction, string> = {
    CREATE: "Create",
    READ: "View",
    UPDATE: "Edit",
    PUBLISH: "Publish",
    DELETE: "Delete",
    ASSIGN: "Assign",
    EXPORT: "Export",
    APPROVE_CLIENT: "Approve Client",
  };
  return `${actMap[action]} ${modLabel}`;
}

export function RoleManagementClient({
  roles,
  permissions,
  assignedUsersTotal,
}: {
  roles: RoleSummaryRow[];
  permissions: CatalogPermissionItem[];
  assignedUsersTotal: number;
}) {
  const router = useRouter();
  const { refreshPermissions } = useAdminAuth();
  const { t } = useAdminI18n();
  const { addToast } = useToast();

  const [search, setSearch] = React.useState("");
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [typeFilter, setTypeFilter] = React.useState<
    "ALL" | "LOCKED" | "EDITABLE"
  >("ALL");
  const [refreshing, setRefreshing] = React.useState(false);

  const [activeRole, setActiveRole] = React.useState<RoleSummaryRow | null>(
    null
  );
  const [draftIds, setDraftIds] = React.useState<Set<string>>(new Set());
  const [modalSearch, setModalSearch] = React.useState("");
  const [modalActionFilter, setModalActionFilter] = React.useState<
    "ALL" | PermissionAction
  >("ALL");
  const [saving, setSaving] = React.useState(false);

  const openConfigureModal = (role: RoleSummaryRow) => {
    setActiveRole(role);
    setDraftIds(new Set(role.permissionIds));
    setModalSearch("");
    setModalActionFilter("ALL");
  };

  const handleRefresh = () => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 450);
  };

  const filteredRoles = roles.filter((r) => {
    if (typeFilter === "LOCKED" && r.key !== "SUPER_ADMIN") return false;
    if (typeFilter === "EDITABLE" && r.key === "SUPER_ADMIN") return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      r.name.toLowerCase().includes(q) ||
      r.key.toLowerCase().includes(q) ||
      (r.description ?? "").toLowerCase().includes(q)
    );
  });

  const modules = React.useMemo(
    () => Array.from(new Set(permissions.map((p) => p.module))).sort(),
    [permissions]
  );

  const togglePermission = (permId: string) => {
    if (!activeRole || activeRole.key === "SUPER_ADMIN") return;
    setDraftIds((prev) => {
      const next = new Set(prev);
      if (next.has(permId)) next.delete(permId);
      else next.add(permId);
      return next;
    });
  };

  const toggleModuleAll = (modPermissions: CatalogPermissionItem[]) => {
    if (!activeRole || activeRole.key === "SUPER_ADMIN") return;
    const allSelected = modPermissions.every((p) => draftIds.has(p.id));
    setDraftIds((prev) => {
      const next = new Set(prev);
      for (const p of modPermissions) {
        if (allSelected) next.delete(p.id);
        else next.add(p.id);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    if (!activeRole || activeRole.key === "SUPER_ADMIN") return;
    setDraftIds(new Set(permissions.map((p) => p.id)));
  };

  const handleClearAll = () => {
    if (!activeRole || activeRole.key === "SUPER_ADMIN") return;
    setDraftIds(new Set());
  };

  const handleSaveModal = async () => {
    if (!activeRole) return;
    if (activeRole.key === "SUPER_ADMIN") {
      setActiveRole(null);
      return;
    }
    setSaving(true);
    try {
      const res = await updateRolePermissionsAction({
        roleKey: activeRole.key,
        permissionIds: Array.from(draftIds),
      });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        setActiveRole(null);
        await refreshPermissions();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <RoleKpiCard
          label="All Roles"
          value={roles.length}
          hint="Configured system roles"
          href="/admin/roles"
          accent="indigo"
          icon={Shield}
        />
        <RoleKpiCard
          label="Active Roles"
          value={roles.length}
          hint="Enforced server-side"
          href="/admin/roles"
          accent="emerald"
          icon={ShieldCheck}
        />
        <RoleKpiCard
          label="Assigned Users"
          value={assignedUsersTotal}
          hint="Active staff accounts"
          href="/admin/users"
          accent="wine"
          icon={Users}
        />
        <RoleKpiCard
          label="Permission Catalog"
          value={permissions.length}
          hint="Granular module actions"
          href="/admin/permissions"
          accent="amber"
          icon={KeyRound}
        />
      </div>

      {/* Section Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t("roles.title", "Manage Roles")}
        </h1>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
          {t(
            "roles.subtitle",
            "Configure staff roles, access levels, and granular module permissions."
          )}
        </p>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roles by title, key, or description..."
            aria-label="Search roles"
            className="focus:border-royal-wine/40 h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-3 pl-9 text-sm text-slate-700 placeholder:text-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          />
        </div>

        <button
          type="button"
          onClick={() => setFilterOpen((v) => !v)}
          aria-expanded={filterOpen}
          className={cn(
            "inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors",
            filterOpen
              ? "border-royal-wine/25 bg-royal-wine/10 text-royal-wine dark:border-rose-400/30 dark:bg-rose-950/50 dark:text-rose-300"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
          )}
        >
          {filterOpen ? (
            <>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hide Filter</span>
            </>
          ) : (
            <>
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Filter</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleRefresh}
          title="Refresh roles"
          aria-label="Refresh roles"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <RefreshCw
            className={cn("h-4 w-4", refreshing && "animate-spin")}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Collapsible Filter Panel */}
      {filterOpen && (
        <div className="grid grid-cols-1 items-end gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:grid-cols-2 dark:border-slate-700/80 dark:bg-slate-800">
          <div className="space-y-1.5">
            <label
              htmlFor="roles-filter-type"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Role Type
            </label>
            <select
              id="roles-filter-type"
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value as "ALL" | "LOCKED" | "EDITABLE")
              }
              className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="ALL">All Roles</option>
              <option value="EDITABLE">Editable Roles</option>
              <option value="LOCKED">Locked (Super Admin)</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setTypeFilter("ALL");
            }}
            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Filters</span>
          </button>
        </div>
      )}

      {/* Roles Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left text-sm [&_th]:whitespace-nowrap">
            <thead className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold tracking-[0.04em] text-slate-500 uppercase dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5">Permissions</th>
                <th className="px-4 py-3.5">Assigned Users</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/70">
              {filteredRoles.map((role) => (
                <tr
                  key={role.id}
                  className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-700/30"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {role.name}
                    </p>
                    <p className="mt-0.5 max-w-md truncate text-xs text-slate-500 dark:text-slate-400">
                      {role.description || role.key}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <span className="bg-royal-wine-tint text-royal-wine inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold dark:bg-rose-950/60 dark:text-rose-300">
                      <Shield className="h-3 w-3" aria-hidden="true" />
                      <span>System Role</span>
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => openConfigureModal(role)}
                      className="bg-antique-gold-tint text-dark-espresso hover:bg-antique-gold/25 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors dark:bg-amber-950/50 dark:text-amber-200 dark:hover:bg-amber-900/50"
                    >
                      <span>{role.permissionIds.length} Permissions</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      <span>{role.userCount}</span>
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span>Active</span>
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <RowActionMenu
                      label={`Actions for ${role.name}`}
                      items={[
                        {
                          label:
                            role.key === "SUPER_ADMIN"
                              ? "View Permissions"
                              : "Configure Permissions",
                          icon: role.key === "SUPER_ADMIN" ? "view" : "edit",
                          onClick: () => openConfigureModal(role),
                          tone:
                            role.key === "SUPER_ADMIN" ? "primary" : "warning",
                        },
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Configure Role Permissions Modal */}
      {activeRole && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-2 backdrop-blur-[1px] sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="configure-role-title"
          onClick={() => setActiveRole(null)}
        >
          <div
            className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:max-h-[88vh] dark:border-slate-700 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200/80 px-4 py-3.5 sm:gap-4 sm:px-6 sm:py-5 dark:border-slate-800">
              <div className="flex items-center gap-3 sm:gap-3.5">
                <span className="bg-royal-wine/10 text-royal-wine flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 dark:bg-rose-950/60 dark:text-rose-300">
                  <Shield
                    className="h-4 w-4 sm:h-5 sm:w-5"
                    aria-hidden="true"
                  />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <h2
                      id="configure-role-title"
                      className="text-base font-bold text-slate-900 sm:text-lg dark:text-white"
                    >
                      Configure Role: {activeRole.name}
                    </h2>
                    <span className="bg-royal-wine-tint text-royal-wine rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase dark:bg-rose-950/60 dark:text-rose-300">
                      SYSTEM ROLE
                    </span>
                    {activeRole.key === "SUPER_ADMIN" && (
                      <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700 uppercase dark:bg-rose-950/60 dark:text-rose-300">
                        Read-only (Locked)
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Update role privileges and configure granular module access
                    permissions.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveRole(null)}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body: Catalog, Filters & Module Permission Cards */}
            <div className="min-h-0 flex-1 overflow-y-auto">
              {/* Catalog Header & Action Filter Pills */}
              <div className="space-y-3 border-b border-slate-100 px-4 py-3.5 sm:px-6 sm:py-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 sm:gap-3 sm:px-4 dark:border-slate-700 dark:bg-slate-800/60">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                      <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-bold tracking-wider text-slate-700 uppercase dark:text-slate-200">
                      Module Permissions Catalog
                    </span>
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                      {draftIds.size} SELECTED
                    </span>
                  </div>

                  {activeRole.key !== "SUPER_ADMIN" && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleSelectAll}
                        className="border-royal-wine/25 bg-royal-wine-tint text-royal-wine hover:bg-royal-wine/15 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Select All</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleClearAll}
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Clear</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative w-full sm:w-48">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={modalSearch}
                      onChange={(e) => setModalSearch(e.target.value)}
                      placeholder="Filter module..."
                      className="h-8 w-full rounded-lg border border-slate-200 bg-white pr-2.5 pl-8 text-xs text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    />
                  </div>
                  <div className="flex flex-1 flex-wrap items-center gap-1.5">
                    {ACTION_FILTERS.map((act) => (
                      <button
                        key={act}
                        type="button"
                        onClick={() => setModalActionFilter(act)}
                        className={cn(
                          "cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors",
                          modalActionFilter === act
                            ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                        )}
                      >
                        {act === "ALL" ? "All Actions" : act.replace("_", " ")}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Module Permission Cards */}
              <div className="space-y-6 px-4 py-4 sm:px-6 sm:py-5">
                {modules.map((mod) => {
                  const modAll = permissions.filter((p) => p.module === mod);
                  const modVisible = modAll.filter((p) => {
                    if (
                      modalActionFilter !== "ALL" &&
                      p.action !== modalActionFilter
                    ) {
                      return false;
                    }
                    if (!modalSearch.trim()) return true;
                    const q = modalSearch.toLowerCase();
                    return (
                      mod.toLowerCase().includes(q) ||
                      p.action.toLowerCase().includes(q)
                    );
                  });
                  if (modVisible.length === 0) return null;

                  const selectedInMod = modAll.filter((p) =>
                    draftIds.has(p.id)
                  ).length;
                  const allInModSelected = selectedInMod === modAll.length;

                  return (
                    <div key={mod} className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="bg-royal-wine h-2 w-2 rounded-full" />
                          <h3 className="text-xs font-bold tracking-wider text-slate-800 uppercase dark:text-slate-200">
                            {mod.replace(/_/g, " ")}
                          </h3>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                            {selectedInMod} / {modAll.length}
                          </span>
                        </div>

                        {activeRole.key !== "SUPER_ADMIN" && (
                          <button
                            type="button"
                            onClick={() => toggleModuleAll(modAll)}
                            className={cn(
                              "cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors",
                              allInModSelected
                                ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            )}
                          >
                            {allInModSelected
                              ? "Deselect Module"
                              : "Select Module"}
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {modVisible.map((perm) => {
                          const checked = draftIds.has(perm.id);
                          const locked = activeRole.key === "SUPER_ADMIN";
                          return (
                            <label
                              key={perm.id}
                              className={cn(
                                "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors",
                                locked
                                  ? "cursor-not-allowed"
                                  : "cursor-pointer",
                                checked
                                  ? "border-amber-300/80 bg-amber-50/70 dark:border-amber-500/40 dark:bg-amber-950/30"
                                  : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60"
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  disabled={locked}
                                  onChange={() => togglePermission(perm.id)}
                                  className="h-4 w-4 rounded accent-amber-600"
                                />
                                <div>
                                  <p className="text-xs font-semibold text-slate-900 capitalize dark:text-white">
                                    {formatActionLabel(
                                      perm.module,
                                      perm.action
                                    )}
                                  </p>
                                  <p className="font-mono text-[11px] text-slate-400">
                                    {perm.module}.{perm.action.toLowerCase()}
                                  </p>
                                </div>
                              </div>

                              <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500 uppercase dark:bg-slate-700 dark:text-slate-300">
                                {perm.action}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-slate-200/80 bg-slate-50/70 px-4 py-3 sm:gap-3 sm:px-6 sm:py-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Selected Permissions:{" "}
                <strong className="text-royal-wine dark:text-rose-400">
                  {draftIds.size}
                </strong>
              </p>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveRole(null)}
                  className="h-10 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {activeRole.key === "SUPER_ADMIN" ? "Close" : "Cancel"}
                </button>
                {activeRole.key !== "SUPER_ADMIN" && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleSaveModal()}
                    className="bg-royal-wine hover:bg-royal-wine-hover inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-5 text-xs font-semibold text-white shadow-xs disabled:opacity-60"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{saving ? "Saving..." : "Save Changes"}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
