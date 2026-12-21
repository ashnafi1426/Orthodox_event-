"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { Check, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { AdminAuthSplitShell } from "@/components/admin/AdminAuthSplitShell";
import { resetPasswordWithTokenAction } from "@/modules/auth/actions";
import { cn } from "@/lib/cn";

function ResetPasswordFormInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [state, formAction, pending] = React.useActionState(
    resetPasswordWithTokenAction,
    null
  );
  const [newPassword, setNewPassword] = React.useState("");
  const [showNew, setShowNew] = React.useState(false);

  const hasMinLen = newPassword.length >= 12;
  const hasCase = /[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword);
  const hasNumber = /\d/.test(newPassword);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="token" value={token} />

      {state && !state.ok && (
        <div
          role="alert"
          className="border-royal-wine/40 bg-royal-wine-tint text-royal-wine rounded-md border p-3 text-sm"
        >
          {state.message}
        </div>
      )}

      <FormField id="reset-new-password" label="New Password" required>
        {(props) => (
          <div className="relative">
            <Input
              {...props}
              name="newPassword"
              type={showNew ? "text" : "password"}
              autoComplete="new-password"
              required
              className="pr-11"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowNew((prev) => !prev)}
              aria-label={showNew ? "Hide password" : "Show password"}
              className="text-dark-espresso-muted hover:text-dark-espresso absolute top-1/2 right-1.5 inline-flex min-h-9 min-w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm"
            >
              {showNew ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        )}
      </FormField>

      <FormField
        id="reset-confirm-password"
        label="Confirm New Password"
        required
      >
        {(props) => (
          <Input
            {...props}
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
          />
        )}
      </FormField>

      <ul className="border-warm-ivory-border bg-warm-ivory space-y-1.5 rounded-md border p-3.5 text-xs">
        {[
          { ok: hasMinLen, label: "At least 12 characters" },
          { ok: hasCase, label: "Uppercase & lowercase letters" },
          { ok: hasNumber, label: "At least one number" },
        ].map((rule) => (
          <li
            key={rule.label}
            className={cn(
              "flex items-center gap-2",
              rule.ok
                ? "text-dark-espresso font-medium"
                : "text-dark-espresso-muted"
            )}
          >
            <Check
              className={cn(
                "h-3.5 w-3.5 shrink-0",
                rule.ok ? "text-royal-wine" : "text-dark-espresso-muted/50"
              )}
              aria-hidden="true"
            />
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>

      <Button type="submit" variant="primary" fullWidth disabled={pending}>
        {pending ? "Updating..." : "Update Password & Sign In"}
      </Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AdminAuthSplitShell
      title="Create New Password"
      subtitle="Choose a strong password to restore access to your workspace."
      backHref="/admin/login"
      backLabel="Back to Sign In"
    >
      <React.Suspense fallback={null}>
        <ResetPasswordFormInner />
      </React.Suspense>
    </AdminAuthSplitShell>
  );
}
