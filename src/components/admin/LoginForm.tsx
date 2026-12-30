"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";

export function LoginForm({ notice }: { notice?: string }) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [totpCode, setTotpCode] = React.useState("");
  const [showTwoFactor, setShowTwoFactor] = React.useState(false);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        totpCode,
        redirect: false,
      });

      if (!result || result.error) {
        setError("Invalid credentials or account temporarily locked.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError(
        "Unable to reach the sign-in service. Refresh the page and try again."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {notice && (
        <div
          role="status"
          className="border-warm-ivory-border bg-warm-ivory text-dark-espresso rounded-md border p-3 text-sm"
        >
          {notice}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="border-royal-wine/40 bg-royal-wine-tint text-royal-wine rounded-md border p-3 text-sm"
        >
          {error}
        </div>
      )}

      <FormField id="login-email" label="Email Address" required>
        {(props) => (
          <Input
            {...props}
            type="email"
            autoComplete="email"
            required
            placeholder="admin@sephelia-events.et"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        )}
      </FormField>

      <FormField id="login-password" label="Password" required>
        {(props) => (
          <div className="relative">
            <Input
              {...props}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              className="pr-11"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="text-dark-espresso-muted hover:text-dark-espresso absolute top-1/2 right-1.5 inline-flex min-h-9 min-w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        )}
      </FormField>

      <div className="flex items-center justify-between text-xs">
        <button
          type="button"
          onClick={() => setShowTwoFactor((prev) => !prev)}
          className="text-dark-espresso-muted hover:text-royal-wine inline-flex min-h-9 cursor-pointer items-center gap-1.5 font-medium"
        >
          <ShieldCheck
            className="text-antique-gold-dark h-3.5 w-3.5"
            aria-hidden="true"
          />
          <span>{showTwoFactor ? "Hide 2FA Code" : "Use 2FA Code"}</span>
        </button>

        <Link
          href="/admin/forgot-password"
          className="text-antique-gold-dark hover:text-royal-wine inline-flex min-h-9 items-center font-medium underline-offset-4 hover:underline"
        >
          Forgot password?
        </Link>
      </div>

      {showTwoFactor && (
        <FormField
          id="login-totp"
          label="Two-Step Verification Code"
          hint="6-digit authenticator code (Super Admin, if enabled)."
        >
          {(props) => (
            <Input
              {...props}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="000000"
              className="text-center font-mono tracking-[0.35em]"
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value)}
            />
          )}
        </FormField>
      )}

      <Button type="submit" variant="primary" fullWidth disabled={busy}>
        {busy ? "Signing in..." : "Sign In to Portal"}
      </Button>

      <p className="text-dark-espresso-muted text-center text-[11px]">
        Role-based access &amp; activity logging enabled
      </p>
    </form>
  );
}
