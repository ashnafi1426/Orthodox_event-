"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Ban,
  Check,
  Filter,
  KeyRound,
  MoreVertical,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldOff,
  Trash2,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import type { AdminRole } from "@/generated/prisma/client";
import {
  createAdminUserAction,
  deleteAdminUserAction,
  revokeUserSessionsAction,
  sendUserPasswordResetAction,
  toggleAdminUserStatusAction,
  updateAdminUserAction,
  updateAdminUserRoleAction,
} from "@/modules/auth/users-actions";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { cn } from "@/lib/cn";
import { ConfirmDialog } from "./ConfirmDialog";
import { useAdminI18n } from "./AdminI18nContext";
import { useToast } from "./ToastContext";

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
  sessionCount?: number;
}

const ROLES: AdminRole[] = [
  "SUPER_ADMIN",
  "CONTENT_ADMIN",
  "PORTFOLIO_MANAGER",
  "INQUIRY_MANAGER",
];

const ROLE_LABELS: Record<AdminRole, string> = {
  SUPER_ADMIN: "SUPER ADMIN",
  CONTENT_ADMIN: "CONTENT ADMIN",
  PORTFOLIO_MANAGER: "PORTFOLIO MGR",
  INQUIRY_MANAGER: "INQUIRY MGR",
};

export function UsersManager({
  users,
  currentUserId,
}: {
  users: AdminUserRow[];
  currentUserId: string;
}) {
  const router = useRouter();
  const { t } = useAdminI18n();
  const { addToast } = useToast();
  const [createModalOpen, setCreateModalOpen] = React.useState(false);
  const [oneTimeCredential, setOneTimeCredential] = React.useState<{
    title: string;
    subtitle: string;
    value: string;
  } | null>(null);
  const [createState, createAction, createPending] = React.useActionState(
    async (
      prev: Awaited<ReturnType<typeof createAdminUserAction>> | null,
      formData: FormData
    ) => {
      const res = await createAdminUserAction(prev, formData);
      if (res.ok) {
        setCreateModalOpen(false);
        if (res.generatedPassword) {
          setOneTimeCredential({
            title: "Generated Temporary Password",
            subtitle:
              res.message ||
              "Copy and share this one-time password securely with the user (they will be required to change it on first sign-in):",
            value: res.generatedPassword,
          });
        }
      }
      return res;
    },
    null
  );
  const [confirmToggle, setConfirmToggle] = React.useState<AdminUserRow | null>(
    null
  );
  const [confirmDelete, setConfirmDelete] = React.useState<AdminUserRow | null>(
    null
  );
  const [editingUser, setEditingUser] = React.useState<AdminUserRow | null>(
    null
  );
  const [editName, setEditName] = React.useState("");
  const [editEmail, setEditEmail] = React.useState("");
  const [editRole, setEditRole] = React.useState<AdminRole>("CONTENT_ADMIN");
  const [editIsActive, setEditIsActive] = React.useState(true);
  const [editMustChangePassword, setEditMustChangePassword] =
    React.useState(false);
  const [editRegeneratePassword, setEditRegeneratePassword] =
    React.useState(false);
  const [openMenuId, setOpenMenuId] = React.useState<string | null>(null);
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState<string>("ALL");
  const [statusFilter, setStatusFilter] = React.useState<
    "ALL" | "ACTIVE" | "INACTIVE"
  >("ALL");
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [refreshing, setRefreshing] = React.useState(false);

  React.useEffect(() => {
    if (!createState) return;
    addToast({
      title: createState.message,
      tone: createState.ok ? "success" : "error",
    });
  }, [createState, addToast]);

  const handleRefresh = () => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 450);
  };

  const handleRoleChange = async (userId: string, nextRole: string) => {
    setBusyId(userId);
    try {
      const res = await updateAdminUserRoleAction(userId, nextRole);
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleConfirm = async () => {
    if (!confirmToggle) return;
    setBusyId(confirmToggle.id);
    try {
      const res = await toggleAdminUserStatusAction(
        confirmToggle.id,
        !confirmToggle.isActive
      );
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      setConfirmToggle(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleResetLink = async (userId: string) => {
    setOpenMenuId(null);
    setBusyId(userId);
    try {
      const res = await sendUserPasswordResetAction(userId);
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok && res.resetUrl) {
        setOneTimeCredential({
          title: "One-Time Password Reset Link",
          subtitle:
            res.message ||
            "Copy and share this single-use reset link (valid for 1 hour):",
          value: res.resetUrl,
        });
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleRevokeSessions = async (userId: string) => {
    setOpenMenuId(null);
    setBusyId(userId);
    try {
      const res = await revokeUserSessionsAction(userId);
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return;
    setBusyId(confirmDelete.id);
    try {
      const res = await deleteAdminUserAction(confirmDelete.id);
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      setConfirmDelete(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleEditSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setBusyId(editingUser.id);
    try {
      const res = await updateAdminUserAction({
        userId: editingUser.id,
        name: editName,
        email: editEmail,
        role: editRole,
        isActive: editIsActive,
        mustChangePassword: editMustChangePassword,
        regeneratePassword: editRegeneratePassword,
      });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        setEditingUser(null);
        if (res.generatedPassword) {
          setOneTimeCredential({
            title: "Generated Temporary Password",
            subtitle:
              res.message ||
              "Copy and share this one-time password securely with the user:",
            value: res.generatedPassword,
          });
        }
      }
    } finally {
      setBusyId(null);
    }
  };

  const activeCount = users.filter((u) => u.isActive).length;
  const inactiveCount = users.length - activeCount;

  const filteredUsers = users.filter((u) => {
    if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
    if (statusFilter === "ACTIVE" && !u.isActive) return false;
    if (statusFilter === "INACTIVE" && u.isActive) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  });

  const handleResetFilters = () => {
    setSearchQuery("");
    setRoleFilter("ALL");
    setStatusFilter("ALL");
  };

  return (
    <div className="space-y-5">
      {/* 3 Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <p className="text-[11px] font-semibold tracking-[0.05em] text-[#64748B] uppercase dark:text-slate-400">
            Total Staff
          </p>
          <p className="mt-2 text-3xl leading-none font-bold tracking-tight text-slate-900 dark:text-white">
            {users.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <p className="text-[11px] font-semibold tracking-[0.05em] text-[#64748B] uppercase dark:text-slate-400">
            Active Accounts
          </p>
          <p className="mt-2 text-3xl leading-none font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
            {activeCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
          <p className="text-[11px] font-semibold tracking-[0.05em] text-[#64748B] uppercase dark:text-slate-400">
            Inactive Accounts
          </p>
          <p className="text-royal-wine mt-2 text-3xl leading-none font-bold tracking-tight dark:text-rose-400">
            {inactiveCount}
          </p>
        </div>
      </div>

      {/* Search & Action Toolbar */}
      {/* Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(
              "users.searchPlaceholder",
              "Search staff by name or email..."
            )}
            aria-label={t("users.searchPlaceholder", "Search users")}
            className="focus:border-wine/50 h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-3 pl-9 text-sm text-slate-700 placeholder:text-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          />
        </div>

        <button
          type="button"
          onClick={() => setFilterOpen((v) => !v)}
          aria-expanded={filterOpen}
          className={cn(
            "inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors",
            filterOpen
              ? "border-wine/30 bg-wine/10 text-wine"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
          )}
        >
          {filterOpen ? (
            <>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("common.hideFilter", "Hide Filter")}</span>
            </>
          ) : (
            <>
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("common.filter", "Filter")}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleRefresh}
          title="Refresh list"
          aria-label="Refresh user list"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <RefreshCw
            className={cn("h-4 w-4", refreshing && "animate-spin")}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={() => setCreateModalOpen(true)}
          className="bg-wine text-ivory hover:bg-espresso inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-4 text-xs font-semibold shadow-xs transition-colors"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t("users.inviteUser", "Invite User")}</span>
        </button>
      </div>

      {/* Collapsible Filter Panel */}
      {filterOpen && (
        <div className="grid grid-cols-1 items-end gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:grid-cols-3 dark:border-slate-700/80 dark:bg-slate-800">
          <div className="space-y-1.5">
            <label
              htmlFor="users-filter-role"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Role
            </label>
            <select
              id="users-filter-role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="ALL">All</option>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="users-filter-status"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Status
            </label>
            <select
              id="users-filter-status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "ALL" | "ACTIVE" | "INACTIVE")
              }
              className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Filters</span>
          </button>
        </div>
      )}

      {/* Staff Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-700/80 dark:bg-slate-800">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left text-sm [&_th]:whitespace-nowrap">
            <thead className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold tracking-[0.04em] text-slate-500 uppercase dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5">
                  {t("users.col.fullName", "Full Name")}
                </th>
                <th className="px-4 py-3.5">
                  {t("users.col.email", "Email Address")}
                </th>
                <th className="px-4 py-3.5">{t("users.col.role", "Role")}</th>
                <th className="px-4 py-3.5">
                  {t("users.col.lastLogin", "Last Login")}
                </th>
                <th className="px-4 py-3.5">{t("common.status", "Status")}</th>
                <th className="px-5 py-3.5 text-right">
                  {t("common.actions", "Actions")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/70">
              {filteredUsers.map((u) => {
                const isSelf = u.id === currentUserId;
                const isBusy = busyId === u.id;
                const initial = (u.name?.trim()[0] || "U").toUpperCase();
                return (
                  <tr
                    key={u.id}
                    className="bg-white transition-colors hover:bg-slate-50/70 dark:bg-slate-800 dark:hover:bg-slate-700/30"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="bg-wine/10 text-wine flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold dark:bg-rose-950/60 dark:text-rose-300">
                          {initial}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-espresso font-semibold dark:text-white">
                              {u.name}
                            </span>
                            {isSelf && (
                              <span className="border-espresso/20 bg-espresso/5 text-espresso rounded-full border px-2 py-0.5 text-[10px] font-semibold dark:bg-slate-700 dark:text-slate-300">
                                You
                              </span>
                            )}
                          </div>
                          {u.mustChangePassword && (
                            <span className="text-wine text-[11px] font-medium dark:text-amber-400">
                              Password change required
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="text-espresso/75 px-4 py-3.5 dark:text-slate-300">
                      {u.email}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="border-espresso/40 text-espresso inline-flex items-center gap-1.5 rounded-full border bg-transparent px-2.5 py-1 text-[11px] font-semibold dark:border-slate-500 dark:text-slate-200">
                        <Shield
                          className="h-3 w-3 shrink-0"
                          aria-hidden="true"
                        />
                        <select
                          aria-label={`Role for ${u.name}`}
                          value={u.role}
                          disabled={isSelf || isBusy}
                          onChange={(e) =>
                            handleRoleChange(u.id, e.target.value)
                          }
                          className="cursor-pointer bg-transparent pr-1 font-semibold focus:outline-none disabled:cursor-not-allowed disabled:opacity-80"
                        >
                          {ROLES.map((r) => (
                            <option
                              key={r}
                              value={r}
                              className="bg-ivory text-espresso dark:bg-slate-800 dark:text-white"
                            >
                              {ROLE_LABELS[r]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>

                    <td className="text-espresso/65 px-4 py-3.5 text-xs dark:text-slate-400">
                      {u.lastLoginAt
                        ? new Date(u.lastLoginAt).toLocaleDateString()
                        : "Never"}
                    </td>

                    <td className="px-4 py-3.5">
                      {u.isActive ? (
                        <span className="bg-espresso text-ivory inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold">
                          <Check className="h-3 w-3" aria-hidden="true" />
                          <span>Active</span>
                        </span>
                      ) : (
                        <span className="border-wine text-wine inline-flex items-center gap-1.5 rounded-full border bg-transparent px-2.5 py-1 text-[11px] font-semibold">
                          <Ban className="h-3 w-3" aria-hidden="true" />
                          <span>Suspended</span>
                        </span>
                      )}
                    </td>

                    <td className="relative px-5 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          setOpenMenuId((cur) => (cur === u.id ? null : u.id))
                        }
                        aria-label={`Actions for ${u.name}`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
                      >
                        <MoreVertical className="h-4 w-4" aria-hidden="true" />
                      </button>

                      {openMenuId === u.id && (
                        <div className="absolute right-5 z-20 mt-1 w-48 rounded-xl border border-slate-200 bg-white p-1.5 text-left shadow-lg dark:border-slate-700 dark:bg-slate-800">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              setEditingUser(u);
                              setEditName(u.name);
                              setEditEmail(u.email);
                              setEditRole(u.role);
                              setEditIsActive(u.isActive);
                              setEditMustChangePassword(u.mustChangePassword);
                              setEditRegeneratePassword(false);
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            <Pencil className="h-3.5 w-3.5 text-slate-400" />
                            <span>Edit Details</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleResetLink(u.id)}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            <KeyRound className="h-3.5 w-3.5 text-slate-400" />
                            <span>Send Password Reset</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleRevokeSessions(u.id)}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            <ShieldOff className="h-3.5 w-3.5 text-slate-400" />
                            <span>Revoke Sessions</span>
                          </button>
                          {!isSelf && (
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                setConfirmToggle(u);
                              }}
                              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700"
                            >
                              {u.isActive ? (
                                <>
                                  <UserX className="h-3.5 w-3.5 text-amber-500" />
                                  <span>Disable Account</span>
                                </>
                              ) : (
                                <>
                                  <UserCheck className="h-3.5 w-3.5 text-emerald-500" />
                                  <span>Enable Account</span>
                                </>
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={isSelf}
                            title={
                              isSelf
                                ? "You cannot delete your own account"
                                : undefined
                            }
                            onClick={() => {
                              setOpenMenuId(null);
                              setConfirmDelete(u);
                            }}
                            className={cn(
                              "text-royal-wine flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium dark:text-rose-400",
                              isSelf
                                ? "cursor-not-allowed opacity-45"
                                : "cursor-pointer hover:bg-rose-50 dark:hover:bg-rose-950/40"
                            )}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete User</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filteredUsers.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No matching administrator accounts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Create Admin User Modal */}
      {createModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-user-title"
          onClick={() => setCreateModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2
                  id="create-user-title"
                  className="text-lg font-bold text-slate-900 dark:text-white"
                >
                  Create Admin User
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Add a staff member and assign their access role.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form action={createAction} className="space-y-4">
              <FormField id="new-name" label="Full Name" required>
                {(props) => (
                  <Input {...props} name="name" placeholder="Abebe Bikila" />
                )}
              </FormField>

              <FormField id="new-email" label="Email Address" required>
                {(props) => (
                  <Input
                    {...props}
                    name="email"
                    type="email"
                    placeholder="staff@sephelia.com"
                  />
                )}
              </FormField>

              <FormField id="new-role" label="Role" required>
                {(props) => (
                  <Select {...props} name="role" defaultValue="CONTENT_ADMIN">
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </Select>
                )}
              </FormField>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300">
                A strong temporary password will be automatically generated and
                sent to the user&apos;s email address. They will be required to
                change it on their first sign-in.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setCreateModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createPending}>
                  {createPending ? "Creating..." : "Create User"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-user-title"
          onClick={() => setEditingUser(null)}
        >
          <form
            onSubmit={handleEditSave}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-800"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="edit-user-title"
                  className="text-lg font-bold text-slate-900 dark:text-white"
                >
                  Edit Administrator
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Update profile details, role, account status, and security
                  options.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="edit-user-name" label="Full Name" required>
                {(props) => (
                  <Input
                    {...props}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                )}
              </FormField>
              <FormField id="edit-user-email" label="Email Address" required>
                {(props) => (
                  <Input
                    {...props}
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                  />
                )}
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                id="edit-user-role"
                label="Role"
                hint={
                  editingUser.id === currentUserId
                    ? "You cannot change your own role."
                    : undefined
                }
              >
                {(props) => (
                  <Select
                    {...props}
                    value={editRole}
                    disabled={editingUser.id === currentUserId}
                    onChange={(e) => setEditRole(e.target.value as AdminRole)}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABELS[r]}
                      </option>
                    ))}
                  </Select>
                )}
              </FormField>

              <FormField
                id="edit-user-status"
                label="Account Status"
                hint={
                  editingUser.id === currentUserId
                    ? "You cannot disable your own account."
                    : undefined
                }
              >
                {(props) => (
                  <Select
                    {...props}
                    value={editIsActive ? "ACTIVE" : "INACTIVE"}
                    disabled={editingUser.id === currentUserId}
                    onChange={(e) =>
                      setEditIsActive(e.target.value === "ACTIVE")
                    }
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Suspended / Disabled</option>
                  </Select>
                )}
              </FormField>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-700 dark:bg-slate-900/50">
              <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={editMustChangePassword || editRegeneratePassword}
                  disabled={editRegeneratePassword}
                  onChange={(e) => setEditMustChangePassword(e.target.checked)}
                  className="accent-wine mt-0.5 h-4 w-4 rounded"
                />
                <span>
                  <span className="block font-semibold">
                    Require password change on next sign-in
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    Forces the user to set a new password after logging in.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={editRegeneratePassword}
                  onChange={(e) => setEditRegeneratePassword(e.target.checked)}
                  className="accent-wine mt-0.5 h-4 w-4 rounded"
                />
                <span>
                  <span className="block font-semibold">
                    Generate new temporary password &amp; send by email
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    Creates a fresh temporary password and emails it to the
                    address above.
                  </span>
                </span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setEditingUser(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={busyId === editingUser.id}>
                {busyId === editingUser.id ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmToggle)}
        title={
          confirmToggle?.isActive
            ? "Disable administrator account?"
            : "Enable administrator account?"
        }
        description={
          confirmToggle?.isActive
            ? `${confirmToggle?.email} will immediately lose admin access and active sessions.`
            : `${confirmToggle?.email} will be able to sign in again.`
        }
        confirmLabel={confirmToggle?.isActive ? "Disable" : "Enable"}
        busy={Boolean(busyId)}
        onConfirm={handleToggleConfirm}
        onClose={() => setConfirmToggle(null)}
      />

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete administrator account?"
        description={`This permanently removes ${confirmDelete?.email}. This cannot be undone and cannot remove the last Super Administrator.`}
        confirmLabel="Delete"
        busy={Boolean(busyId)}
        onConfirm={handleDeleteConfirm}
        onClose={() => setConfirmDelete(null)}
      />

      {oneTimeCredential && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="credential-modal-title"
          onClick={() => setOneTimeCredential(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <h2
                  id="credential-modal-title"
                  className="text-lg font-bold text-slate-900 dark:text-white"
                >
                  {oneTimeCredential.title}
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {oneTimeCredential.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOneTimeCredential(null)}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs break-all text-slate-800 select-all dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              {oneTimeCredential.value}
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  navigator.clipboard?.writeText(oneTimeCredential.value);
                  addToast({ title: "Copied to clipboard.", tone: "success" });
                }}
              >
                Copy
              </Button>
              <Button type="button" onClick={() => setOneTimeCredential(null)}>
                Done
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
