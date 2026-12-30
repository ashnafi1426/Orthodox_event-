"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Filter,
  KeyRound,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  X,
} from "lucide-react";
import type { AdminRole, PermissionAction } from "@/generated/prisma/client";
import {
  createPermissionAction,
  createPermissionGroupAction,
  deletePermissionGroupAction,
  deletePermissionsAction,
  renamePermissionGroupAction,
} from "@/modules/auth/permissions-actions";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { cn } from "@/lib/cn";
import { useAdminI18n } from "./AdminI18nContext";
import { ConfirmDialog } from "./ConfirmDialog";
import { RowActionMenu } from "./RowActionMenu";
import { useToast } from "./ToastContext";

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

const ALL_ACTIONS: PermissionAction[] = [
  "READ",
  "CREATE",
  "UPDATE",
  "PUBLISH",
  "DELETE",
  "ASSIGN",
  "EXPORT",
  "APPROVE_CLIENT",
];

const ACTION_OPTIONS: Array<"ALL" | PermissionAction> = ["ALL", ...ALL_ACTIONS];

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
  const { addToast } = useToast();

  const [groupQuery, setGroupQuery] = React.useState("");
  const [permQuery, setPermQuery] = React.useState("");
  const [actionFilter, setActionFilter] = React.useState<
    "ALL" | PermissionAction
  >("ALL");
  const [selectedGroup, setSelectedGroup] = React.useState<string>("ALL");
  const [selectedPermIds, setSelectedPermIds] = React.useState<string[]>([]);
  const [refreshing, setRefreshing] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  // Add Group Modal
  const [addGroupOpen, setAddGroupOpen] = React.useState(false);
  const [newGroupName, setNewGroupName] = React.useState("");
  const [newGroupActions, setNewGroupActions] = React.useState<
    PermissionAction[]
  >(["READ", "CREATE", "UPDATE", "DELETE"]);

  // Rename Group Modal
  const [renamingGroup, setRenamingGroup] = React.useState<string | null>(null);
  const [renameValue, setRenameValue] = React.useState("");

  // Add Permission Modal
  const [addPermOpen, setAddPermOpen] = React.useState(false);
  const [permModule, setPermModule] = React.useState("");
  const [permAction, setPermAction] = React.useState<PermissionAction>("READ");
  const [permDesc, setPermDesc] = React.useState("");

  // Delete Confirmations
  const [confirmDeleteGroup, setConfirmDeleteGroup] = React.useState<
    string | null
  >(null);
  const [confirmDeletePermIds, setConfirmDeletePermIds] = React.useState<
    string[] | null
  >(null);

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

  const allVisibleSelected =
    visiblePermissions.length > 0 &&
    visiblePermissions.every((p) => selectedPermIds.includes(p.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(visiblePermissions.map((p) => p.id));
      setSelectedPermIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      const merged = new Set([
        ...selectedPermIds,
        ...visiblePermissions.map((p) => p.id),
      ]);
      setSelectedPermIds(Array.from(merged));
    }
  };

  const togglePermSelected = (id: string) => {
    setSelectedPermIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleRefresh = () => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 450);
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await createPermissionGroupAction({
        name: newGroupName,
        actions: newGroupActions,
      });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        setAddGroupOpen(false);
        setNewGroupName("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRenameGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingGroup) return;
    setBusy(true);
    try {
      const res = await renamePermissionGroupAction({
        oldModule: renamingGroup,
        newName: renameValue,
      });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        if (selectedGroup === renamingGroup) setSelectedGroup("ALL");
        setRenamingGroup(null);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteGroupConfirm = async () => {
    if (!confirmDeleteGroup) return;
    setBusy(true);
    try {
      const res = await deletePermissionGroupAction(confirmDeleteGroup);
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        if (selectedGroup === confirmDeleteGroup) setSelectedGroup("ALL");
        setConfirmDeleteGroup(null);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCreatePermission = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await createPermissionAction({
        module: permModule,
        action: permAction,
        description: permDesc,
      });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        setAddPermOpen(false);
        setPermDesc("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePermsConfirm = async () => {
    if (!confirmDeletePermIds || confirmDeletePermIds.length === 0) return;
    setBusy(true);
    try {
      const res = await deletePermissionsAction(confirmDeletePermIds);
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        const deletedSet = new Set(confirmDeletePermIds);
        setSelectedPermIds((prev) => prev.filter((id) => !deletedSet.has(id)));
        setConfirmDeletePermIds(null);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const openAddPermissionModal = () => {
    setPermModule(selectedGroup !== "ALL" ? selectedGroup : (modules[0] ?? ""));
    setPermAction("READ");
    setPermDesc("");
    setAddPermOpen(true);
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
            <button
              type="button"
              onClick={() => setAddGroupOpen(true)}
              className="bg-royal-wine hover:bg-royal-wine-hover inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-3 text-xs font-semibold text-white shadow-2xs transition-colors"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add New Group</span>
            </button>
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
                <span className="bg-royal-wine flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold text-white">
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
                <div
                  key={mod}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-xl px-3 py-2 transition-colors",
                    active
                      ? "bg-royal-wine/10 text-royal-wine font-semibold dark:bg-rose-950/50 dark:text-rose-300"
                      : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700/50"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedGroup(mod)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left text-xs"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[10px] font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-200">
                      {badgeCode}
                    </span>
                    <span className="truncate capitalize">
                      {mod.replace(/_/g, " ")} Management
                    </span>
                  </button>
                  <div className="flex shrink-0 items-center gap-1">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                      {count}
                    </span>
                    <RowActionMenu
                      label={`Actions for ${mod} group`}
                      items={[
                        {
                          label: "Rename Group",
                          icon: "edit",
                          onClick: () => {
                            setRenamingGroup(mod);
                            setRenameValue(mod.replace(/_/g, " "));
                          },
                          tone: "warning",
                        },
                        {
                          label: "Delete Group",
                          icon: "delete",
                          onClick: () => setConfirmDeleteGroup(mod),
                          tone: "danger",
                        },
                      ]}
                    />
                  </div>
                </div>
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
                  {visiblePermissions.length === 1 ? "" : "s"} Created
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openAddPermissionModal}
              className="bg-royal-wine hover:bg-royal-wine-hover inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white shadow-xs transition-colors"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add New Permission</span>
            </button>
          </div>

          {/* Select All + Search & Action Filter Bar */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 dark:border-slate-700 dark:bg-slate-900/50">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={allVisibleSelected}
                onChange={toggleSelectAll}
                className="accent-royal-wine h-4 w-4 rounded"
              />
              <span>Select All</span>
            </label>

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

            {selectedPermIds.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmDeletePermIds(selectedPermIds)}
                className="border-royal-wine/30 text-royal-wine inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border bg-rose-50 px-3 text-xs font-semibold transition-colors hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete ({selectedPermIds.length})</span>
              </button>
            )}
          </div>

          {/* 2-Column Permission Cards Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {visiblePermissions.map((perm) => {
              const assignedCount = roles.filter((r) =>
                r.permissionIds.includes(perm.id)
              ).length;
              const isChecked = selectedPermIds.includes(perm.id);
              return (
                <div
                  key={perm.id}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3.5 shadow-2xs transition-colors dark:bg-slate-900/60",
                    isChecked
                      ? "border-royal-wine/40 bg-royal-wine/[0.03]"
                      : "border-slate-200/80 dark:border-slate-700"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => togglePermSelected(perm.id)}
                      aria-label={`Select ${formatPermTitle(perm.module, perm.action)}`}
                      className="accent-royal-wine h-4 w-4 shrink-0 rounded"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900 capitalize dark:text-white">
                        {formatPermTitle(perm.module, perm.action)}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                        {perm.module}.{perm.action.toLowerCase()} ·{" "}
                        {assignedCount}/{roles.length} roles
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      Active
                    </span>
                    <RowActionMenu
                      label={`Actions for ${perm.module}.${perm.action}`}
                      items={[
                        {
                          label: "Delete Permission",
                          icon: "delete",
                          onClick: () => setConfirmDeletePermIds([perm.id]),
                          tone: "danger",
                        },
                      ]}
                    />
                  </div>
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

      {/* Add New Group Modal */}
      {addGroupOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-group-title"
          onClick={() => setAddGroupOpen(false)}
        >
          <form
            onSubmit={handleCreateGroup}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-800"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="add-group-title"
                  className="text-lg font-bold text-slate-900 dark:text-white"
                >
                  Add New Permission Group
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Create a new module group and its initial permissions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddGroupOpen(false)}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <FormField id="new-group-name" label="Group Name" required>
              {(props) => (
                <Input
                  {...props}
                  placeholder="e.g. Audit Logs or Checkin"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                />
              )}
            </FormField>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Initial Actions
              </p>
              <div className="grid grid-cols-2 gap-2">
                {ALL_ACTIONS.map((act) => {
                  const checked = newGroupActions.includes(act);
                  return (
                    <label
                      key={act}
                      className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700 dark:border-slate-700 dark:text-slate-200"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setNewGroupActions((prev) =>
                            checked
                              ? prev.filter((a) => a !== act)
                              : [...prev, act]
                          )
                        }
                        className="accent-royal-wine h-3.5 w-3.5 rounded"
                      />
                      <span>{act}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setAddGroupOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? "Creating..." : "Create Group"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Rename Group Modal */}
      {renamingGroup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rename-group-title"
          onClick={() => setRenamingGroup(null)}
        >
          <form
            onSubmit={handleRenameGroup}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-800"
          >
            <h2
              id="rename-group-title"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              Rename Permission Group
            </h2>
            <FormField id="rename-group-input" label="Group Name" required>
              {(props) => (
                <Input
                  {...props}
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                />
              )}
            </FormField>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setRenamingGroup(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Add New Permission Modal */}
      {addPermOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-perm-title"
          onClick={() => setAddPermOpen(false)}
        >
          <form
            onSubmit={handleCreatePermission}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-800"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="add-perm-title"
                  className="text-lg font-bold text-slate-900 dark:text-white"
                >
                  Add New Permission
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Add an action permission to a group.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddPermOpen(false)}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <FormField id="perm-group-select" label="Permission Group" required>
              {(props) => (
                <Select
                  {...props}
                  value={permModule}
                  onChange={(e) => setPermModule(e.target.value)}
                >
                  {modules.map((m) => (
                    <option key={m} value={m}>
                      {m.replace(/_/g, " ")} Management
                    </option>
                  ))}
                </Select>
              )}
            </FormField>

            <FormField id="perm-action-select" label="Action" required>
              {(props) => (
                <Select
                  {...props}
                  value={permAction}
                  onChange={(e) =>
                    setPermAction(e.target.value as PermissionAction)
                  }
                >
                  {ALL_ACTIONS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>

            <FormField id="perm-desc" label="Description (Optional)">
              {(props) => (
                <Input
                  {...props}
                  placeholder="Optional description..."
                  value={permDesc}
                  onChange={(e) => setPermDesc(e.target.value)}
                />
              )}
            </FormField>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setAddPermOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? "Adding..." : "Add Permission"}
              </Button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeleteGroup)}
        title="Delete permission group?"
        description={`This deletes "${confirmDeleteGroup?.replace(/_/g, " ")}" and all permissions inside it.`}
        confirmLabel="Delete Group"
        busy={busy}
        onConfirm={handleDeleteGroupConfirm}
        onClose={() => setConfirmDeleteGroup(null)}
      />

      <ConfirmDialog
        open={Boolean(confirmDeletePermIds)}
        title="Delete selected permission(s)?"
        description={`This permanently removes ${confirmDeletePermIds?.length ?? 0} permission(s) from the catalog and all roles.`}
        confirmLabel="Delete"
        busy={busy}
        onConfirm={handleDeletePermsConfirm}
        onClose={() => setConfirmDeletePermIds(null)}
      />
    </div>
  );
}
