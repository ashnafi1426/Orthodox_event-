"use client";

import * as React from "react";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { AdminAuthSplitShell } from "@/components/admin/AdminAuthSplitShell";
import { requestPasswordResetAction } from "@/modules/auth/actions";

export default function ForgotPasswordPage() {
  const [state, formAction, pending] = React.useActionState(
    requestPasswordResetAction,
    null
  );

  return (
    <AdminAuthSplitShell
      title="Reset Portal Password"
      subtitle="Enter your registered administrator email address and we will send you a secure password reset link."
      backHref="/admin/login"
      backLabel="Back to Sign In"
    >
      <form action={formAction} className="space-y-5">
        {state && (
          <div
            role="status"
            className="border-warm-ivory-border bg-warm-ivory text-dark-espresso rounded-md border p-3 text-sm"
          >
            {state.message}
          </div>
        )}

        <FormField id="reset-email" label="Email Address" required>
          {(props) => (
            <Input
              {...props}
              name="email"
              type="email"
              autoComplete="email"
              placeholder="admin@sephelia-events.et"
              required
            />
          )}
        </FormField>

        <div className="border-warm-ivory-border bg-warm-ivory text-dark-espresso-muted flex items-start gap-2.5 rounded-md border p-3.5 text-xs leading-relaxed">
          <Info
            className="text-antique-gold-dark mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <span>
            For security reasons, password reset links expire in 15 minutes and
            are logged in the Super Admin audit trail.
          </span>
        </div>

        <Button type="submit" variant="primary" fullWidth disabled={pending}>
          {pending ? "Sending..." : "Send Reset Link"}
        </Button>
      </form>
    </AdminAuthSplitShell>
  );
}
