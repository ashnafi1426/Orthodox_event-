"use client";

import * as React from "react";
import type { AdminRole, PermissionAction } from "@/generated/prisma/client";
import { updateRolePermissionsAction } from "@/modules/auth/permissions-actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "./ConfirmDialog";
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

export function PermissionsMatrixEditor({
  roles,
  permissions,
}: {
  roles: PermissionMatrixRole[];
  permissions: PermissionItem[];
}) {
  const { addToast } = useToast();
  const [selectedByRole, setSelectedByRole] = React.useState<
    Record<AdminRole, Set<string>>
  >(() => {
    const map = {} as Record<AdminRole, Set<string>>;
    for (const r of roles) {
      map[r.key] = new Set(r.permissionIds);
    }
    return map;
  });
  const [confirmRole, setConfirmRole] =
    React.useState<PermissionMatrixRole | null>(null);
  const [saving, setSaving] = React.useState(false);

  const modules = Array.from(new Set(permissions.map((p) => p.module))).sort();

  const togglePermission = (roleKey: AdminRole, permissionId: string) => {
    if (roleKey === "SUPER_ADMIN") return;
    setSelectedByRole((prev) => {
      const next = new Set(prev[roleKey]);
      if (next.has(permissionId)) {
        next.delete(permissionId);
      } else {
        next.add(permissionId);
      }
      return { ...prev, [roleKey]: next };
    });
  };

  const handleConfirmSave = async () => {
    if (!confirmRole) return;
    setSaving(true);
    try {
      const res = await updateRolePermissionsAction({
        roleKey: confirmRole.key,
        permissionIds: Array.from(selectedByRole[confirmRole.key] ?? []),
      });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) setConfirmRole(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6">
        {roles.map((role) => {
          const isLocked = role.key === "SUPER_ADMIN";
          const activeSet = selectedByRole[role.key] ?? new Set<string>();

          return (
            <section
              key={role.id}
              className="border-warm-ivory-border bg-warm-ivory-soft rounded-xl border p-6"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <h2 className="text-dark-espresso text-xl font-medium">
                    {role.name}
                  </h2>
                  <Badge variant={isLocked ? "wine" : "neutral"}>
                    {isLocked
                      ? "Read-only (Locked)"
                      : `${activeSet.size} permissions`}
                  </Badge>
                </div>
                {!isLocked && (
                  <Button
                    variant="primary"
                    onClick={() => setConfirmRole(role)}
                  >
                    Save {role.name}
                  </Button>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-warm-ivory-border text-dark-espresso-muted border-b uppercase">
                      <th className="py-2 pr-4">Module</th>
                      <th className="py-2">Allowed Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-warm-ivory-muted divide-y">
                    {modules.map((mod) => {
                      const modPerms = permissions.filter(
                        (p) => p.module === mod
                      );
                      return (
                        <tr key={mod}>
                          <td className="text-dark-espresso py-2.5 pr-4 font-mono font-medium">
                            {mod}
                          </td>
                          <td className="py-2.5">
                            <div className="flex flex-wrap gap-3">
                              {modPerms.map((perm) => {
                                const checked = activeSet.has(perm.id);
                                return (
                                  <label
                                    key={perm.id}
                                    className="inline-flex min-h-8 cursor-pointer items-center gap-1.5"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      disabled={isLocked}
                                      onChange={() =>
                                        togglePermission(role.key, perm.id)
                                      }
                                      className="accent-royal-wine h-4 w-4"
                                    />
                                    <span className="text-dark-espresso">
                                      {perm.action}
                                    </span>
                                  </label>
                                );
                              })}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(confirmRole)}
        onClose={() => setConfirmRole(null)}
        onConfirm={handleConfirmSave}
        busy={saving}
        title="Confirm Permission Matrix Update"
        description={`Save updated permissions for ${confirmRole?.name ?? ""}? Changes take effect immediately and are recorded in the Audit Log.`}
        confirmLabel="Save Permissions"
      />
    </div>
  );
}
