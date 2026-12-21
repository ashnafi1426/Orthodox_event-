"use client";

import * as React from "react";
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
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ConfirmDialog } from "./ConfirmDialog";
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

export function UsersManager({
  users,
  currentUserId,
}: {
  users: AdminUserRow[];
  currentUserId: string;
}) {
  const { addToast } = useToast();
  const [createState, createAction, createPending] = React.useActionState(
    createAdminUserAction,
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
  const [searchQuery, setSearchQuery] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState<string>("ALL");
  const [busyId, setBusyId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!createState) return;
    addToast({
      title: createState.message,
      tone: createState.ok ? "success" : "error",
    });
  }, [createState, addToast]);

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
    setBusyId(userId);
    try {
      const res = await sendUserPasswordResetAction(userId);
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
    } finally {
      setBusyId(null);
    }
  };

  const handleRevokeSessions = async (userId: string) => {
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
      if (res.ok) setConfirmDelete(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setBusyId(editingUser.id);
    try {
      const res = await updateAdminUserAction({
        userId: editingUser.id,
        name: editName,
        email: editEmail,
      });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) setEditingUser(null);
    } finally {
      setBusyId(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q);
    const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-8">
      <section className="border-warm-ivory-border bg-warm-ivory-soft rounded-xl border p-6">
        <h2 className="text-dark-espresso mb-4 text-xl font-medium">
          Create Admin User
        </h2>
        <form
          action={createAction}
          className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4"
        >
          <FormField id="new-user-name" label="Full Name" required>
            {(props) => <Input {...props} name="name" required />}
          </FormField>

          <FormField id="new-user-email" label="Email" required>
            {(props) => <Input {...props} name="email" type="email" required />}
          </FormField>

          <FormField id="new-user-role" label="Role" required>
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

          <FormField
            id="new-user-password"
            label="Temporary Password"
            hint="Min 12 chars, upper/lower/number."
            required
          >
            {(props) => (
              <Input
                {...props}
                name="temporaryPassword"
                type="password"
                required
              />
            )}
          </FormField>

          <div className="md:col-span-2 lg:col-span-4">
            <Button type="submit" variant="primary" disabled={createPending}>
              {createPending ? "Creating..." : "Create User"}
            </Button>
          </div>
        </form>
      </section>

      <section className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 overflow-x-auto rounded-xl border p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Input
            type="search"
            aria-label="Search admin users"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-xs"
          />
          <Select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-48"
          >
            <option value="ALL">All Roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>
        </div>

        {editingUser && (
          <form
            onSubmit={handleSaveEdit}
            className="border-antique-gold/40 grid grid-cols-1 gap-3 rounded-sm border bg-white p-4 md:grid-cols-3"
          >
            <Input
              aria-label="Edit user name"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              required
            />
            <Input
              aria-label="Edit user email"
              type="email"
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              required
            />
            <div className="flex gap-2">
              <Button
                type="submit"
                variant="primary"
                disabled={busyId === editingUser.id}
              >
                Save Changes
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setEditingUser(null)}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-warm-ivory-border text-dark-espresso-muted border-b text-xs uppercase">
              <th className="py-3 pr-4">Name</th>
              <th className="py-3 pr-4">Email</th>
              <th className="py-3 pr-4">Role</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-warm-ivory-muted divide-y">
            {filteredUsers.map((u) => {
              const isSelf = u.id === currentUserId;
              return (
                <tr key={u.id}>
                  <td className="text-dark-espresso py-3 pr-4 font-medium">
                    {u.name}
                  </td>
                  <td className="text-dark-espresso-muted py-3 pr-4">
                    {u.email}
                  </td>
                  <td className="py-3 pr-4">
                    <Select
                      aria-label={`Role for ${u.name}`}
                      value={u.role}
                      disabled={isSelf || busyId === u.id}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="min-w-44"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </Select>
                  </td>
                  <td className="py-3 pr-4">
                    <Badge variant={u.isActive ? "wine" : "neutral"}>
                      {u.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="ghost"
                        disabled={busyId === u.id}
                        onClick={() => {
                          setEditingUser(u);
                          setEditName(u.name);
                          setEditEmail(u.email);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="secondary"
                        disabled={busyId === u.id || !u.isActive}
                        onClick={() => handleResetLink(u.id)}
                      >
                        Reset Password
                      </Button>
                      <Button
                        variant="ghost"
                        disabled={busyId === u.id}
                        onClick={() => handleRevokeSessions(u.id)}
                      >
                        Revoke Sessions
                      </Button>
                      <Button
                        variant="ghost"
                        disabled={isSelf || busyId === u.id}
                        onClick={() => setConfirmToggle(u)}
                      >
                        {u.isActive ? "Deactivate" : "Activate"}
                      </Button>
                      <Button
                        variant="ghost"
                        disabled={isSelf || busyId === u.id}
                        onClick={() => setConfirmDelete(u)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <ConfirmDialog
        open={Boolean(confirmToggle)}
        onClose={() => setConfirmToggle(null)}
        onConfirm={handleToggleConfirm}
        busy={Boolean(busyId)}
        title={
          confirmToggle?.isActive
            ? "Deactivate Admin User"
            : "Activate Admin User"
        }
        description={
          confirmToggle?.isActive
            ? `Deactivating ${confirmToggle.name} will immediately block admin sign-in.`
            : `Reactivate ${confirmToggle?.name ?? ""}?`
        }
        confirmLabel={confirmToggle?.isActive ? "Deactivate" : "Activate"}
      />

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDeleteConfirm}
        busy={Boolean(busyId)}
        title="Delete Admin User"
        description={`Permanently delete ${confirmDelete?.name ?? ""}? This action is audited and cannot delete the last active Super Admin.`}
        confirmLabel="Delete User"
      />
    </div>
  );
}
