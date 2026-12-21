"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { changePasswordAction } from "@/modules/auth/actions";

export function ChangePasswordForm({ forced }: { forced: boolean }) {
  const [state, formAction, pending] = React.useActionState(
    changePasswordAction,
    null
  );

  return (
    <form action={formAction} className="space-y-5">
      {forced && (
        <div
          role="status"
          className="border-antique-gold bg-antique-gold-tint text-dark-espresso rounded-sm border p-3 text-sm"
        >
          You must change your temporary password before accessing the admin
          console.
        </div>
      )}

      {state && !state.ok && (
        <div
          role="alert"
          className="border-royal-wine/40 bg-royal-wine-tint text-royal-wine rounded-sm border p-3 text-sm"
        >
          {state.message}
        </div>
      )}

      <FormField id="current-password" label="Current Password" required>
        {(props) => (
          <Input
            {...props}
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
          />
        )}
      </FormField>

      <FormField
        id="new-password"
        label="New Password"
        hint="At least 12 characters, including uppercase, lowercase, and a number."
        required
      >
        {(props) => (
          <Input
            {...props}
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
          />
        )}
      </FormField>

      <FormField id="confirm-password" label="Confirm New Password" required>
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

      <Button type="submit" variant="primary" fullWidth disabled={pending}>
        {pending ? "Updating..." : "Update Password"}
      </Button>
    </form>
  );
}
