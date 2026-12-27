"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Filter, KeyRound, RefreshCw, Search, Shield } from "lucide-react";
import type { AdminRole, PermissionAction } from "@/generated/prisma/client";
import { cn } from "@/lib/cn";
import { useAdminI18n } from "./AdminI18nContext";

export interface PermissionMatrixRole {
  id: string;
  key: AdminRole;
  name: string;
  permissionIds: string[];
}

export interface PermissionItem {
  id: string;
  module: string;
  action: PermissionAction;
}

const ACTION_OPTIONS: Array<"ALL" | PermissionAction> = [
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

function formatPermTitle(mod: string, action: PermissionAction): string {
  const modLabel = mod.replace(/_/g, " ");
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

export function PermissionsMatrixEditor({
  roles,
  permissions,
}: {
  roles: PermissionMatrixRole[];
  permissions: PermissionItem[];
}) {
  const router = useRouter();
  const { t } = useAdminI18n();
  const [groupQuery, setGroupQuery] = React.useState("");
  const [permQuery, setPermQuery] = React.useState("");
  const [actionFilter, setActionFilter] = React.useState<
    "ALL" | PermissionAction
  >("ALL");
  const [selectedGroup, setSelectedGroup] = React.useState<string>("ALL");
  const [refreshing, setRefreshing] = React.useState(false);

  const modules = React.useMemo(
    () => Array.from(new Set(permissions.map((p) => p.module))).sort(),
    [permissions]
  );

  const visibleGroups = modules.filter((m) =>
    m.toLowerCase().includes(groupQuery.trim().toLowerCase())
  );

  const visiblePermissions = permissions.filter((p) => {
    if (selectedGroup !== "ALL" && p.module !== selectedGroup) return false;
    if (actionFilter !== "ALL" && p.action !== actionFilter) return false;
    if (!permQuery.trim()) return true;
    const q = permQuery.toLowerCase();
    return (
      p.module.toLowerCase().includes(q) ||
      p.action.toLowerCase().includes(q) ||
      formatPermTitle(p.module, p.action).toLowerCase().includes(q)
    );
  });

  const handleRefresh = () => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 450);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-700/80 dark:bg-slate-800">
        <div className="flex items-center gap-4">
          <span className="bg-royal-wine/10 text-royal-wine flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl dark:bg-rose-950/60 dark:text-rose-300">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {t("permissions.title", "Manage Permissions")}
            </h1>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              {t(
                "permissions.subtitle",
                "Fine-tune read, create, update, and delete permissions per role."
              )}{" "}
              ({roles.length})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            title="Refresh permissions"
            aria-label="Refresh permissions"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <RefreshCw
              className={cn("h-4 w-4", refreshing && "animate-spin")}
              aria-hidden="true"
            />
          </button>

          <Link
            href="/admin/roles"
            className="bg-royal-wine hover:bg-royal-wine-hover inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold text-white shadow-xs transition-colors"
          >
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Configure Role Permissions</span>
          </Link>
        </div>
      </section>

      {/* 2-Column Permission Catalog */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Column: Permission Groups */}
        <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-4 dark:border-slate-700/80 dark:bg-slate-800">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Permission Group
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
              {modules.length} Groups
            </span>
          </div>

          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={groupQuery}
              onChange={(e) => setGroupQuery(e.target.value)}
              placeholder="Search groups..."
              aria-label="Search permission groups"
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-3 pl-8 text-xs text-slate-700 placeholder:text-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            />
          </div>

          <div className="max-h-[520px] space-y-1.5 overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => setSelectedGroup("ALL")}
              className={cn(
                "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-colors",
                selectedGroup === "ALL"
                  ? "bg-royal-wine/10 text-royal-wine dark:bg-rose-950/50 dark:text-rose-300"
                  : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700/50"
              )}
            >
              <div className="flex items-center gap-2.5">
                <span className="bg-royal-wine flex h-7 w-7 items-center justify-center rounded-lg text-[10px] font-bold text-white">
                  ALL
                </span>
                <span>All Permission Groups</span>
              </div>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-slate-700 shadow-2xs dark:bg-slate-700 dark:text-slate-200">
                {permissions.length}
              </span>
            </button>

            {visibleGroups.map((mod) => {
              const count = permissions.filter((p) => p.module === mod).length;
              const active = selectedGroup === mod;
              const badgeCode = mod.slice(0, 2).toUpperCase();
              return (
                <button
                  key={mod}
                  type="button"
                  onClick={() => setSelectedGroup(mod)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-medium transition-colors",
                    active
                      ? "bg-royal-wine/10 text-royal-wine font-semibold dark:bg-rose-950/50 dark:text-rose-300"
                      : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700/50"
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-[10px] font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-200">
                      {badgeCode}
                    </span>
                    <span className="capitalize">
                      {mod.replace(/_/g, " ")} Management
                    </span>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Column: Permission Cards */}
        <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-8 dark:border-slate-700/80 dark:bg-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="bg-royal-wine flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold text-white uppercase">
                {selectedGroup === "ALL"
                  ? "ALL"
                  : selectedGroup.slice(0, 2).toUpperCase()}
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900 capitalize dark:text-white">
                  {selectedGroup === "ALL"
                    ? "All Permission Groups"
                    : `${selectedGroup.replace(/_/g, " ")} Management`}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {visiblePermissions.length} Permission
                  {visiblePermissions.length === 1 ? "" : "s"} Shown
                </p>
              </div>
            </div>
          </div>

          {/* Search & Action Filter Bar */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 dark:border-slate-700 dark:bg-slate-900/50">
            <div className="relative min-w-[200px] flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={permQuery}
                onChange={(e) => setPermQuery(e.target.value)}
                placeholder="Search permissions..."
                aria-label="Search permissions"
                className="h-9 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-8 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>

            <div className="relative flex items-center">
              <Filter
                className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400"
                aria-hidden="true"
              />
              <select
                aria-label="Filter permissions by action"
                value={actionFilter}
                onChange={(e) =>
                  setActionFilter(e.target.value as "ALL" | PermissionAction)
                }
                className="h-9 cursor-pointer rounded-xl border border-slate-200 bg-white pr-7 pl-8 text-xs font-semibold text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {ACTION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt === "ALL" ? "Filter (All)" : opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 2-Column Permission Cards Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {visiblePermissions.map((perm) => {
              const assignedCount = roles.filter((r) =>
                r.permissionIds.includes(perm.id)
              ).length;
              return (
                <div
                  key={perm.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-2xs dark:border-slate-700 dark:bg-slate-900/60"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900 capitalize dark:text-white">
                      {formatPermTitle(perm.module, perm.action)}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                      {perm.module}.{perm.action.toLowerCase()} ·{" "}
                      {assignedCount}/{roles.length} roles
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    Active
                  </span>
                </div>
              );
            })}
            {visiblePermissions.length === 0 && (
              <p className="col-span-2 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No permissions match your search or action filter.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
