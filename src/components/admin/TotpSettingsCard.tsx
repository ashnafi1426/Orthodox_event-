"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  beginTotpSetupAction,
  confirmTotpSetupAction,
  disableTotpAction,
} from "@/modules/auth/totp-actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function TotpSettingsCard({
  initiallyEnabled,
}: {
  initiallyEnabled: boolean;
}) {
  const router = useRouter();
  const [enabled, setEnabled] = React.useState(initiallyEnabled);
  const [qrDataUrl, setQrDataUrl] = React.useState<string | null>(null);
  const [secret, setSecret] = React.useState<string | null>(null);
  const [code, setCode] = React.useState("");
  const [message, setMessage] = React.useState<string | null>(null);
  const [isError, setIsError] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const handleStartSetup = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await beginTotpSetupAction();
      if (!res.ok || !res.qrDataUrl || !res.secret) {
        setIsError(true);
        setMessage(res.message ?? "Could not start 2FA setup.");
        return;
      }
      setQrDataUrl(res.qrDataUrl);
      setSecret(res.secret);
      setIsError(false);
    } finally {
      setBusy(false);
    }
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const res = await confirmTotpSetupAction(code);
      setIsError(!res.ok);
      setMessage(res.message);
      if (res.ok) {
        setEnabled(true);
        setQrDataUrl(null);
        setSecret(null);
        setCode("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDisable = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const res = await disableTotpAction(code);
      setIsError(!res.ok);
      setMessage(res.message);
      if (res.ok) {
        setEnabled(false);
        setCode("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border-warm-ivory-border mt-6 border-t pt-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-dark-espresso font-serif text-xl font-medium">
          Two-Factor Authentication (2FA)
        </h2>
        <Badge variant={enabled ? "wine" : "neutral"}>
          {enabled ? "Enabled" : "Disabled"}
        </Badge>
      </div>
      <p className="text-dark-espresso-muted mt-1 text-xs">
        Protect your Super Administrator account with an authenticator app.
      </p>

      {message && (
        <p
          role="alert"
          className={`mt-3 rounded-sm border px-3 py-2 text-xs ${
            isError
              ? "border-royal-wine/40 bg-royal-wine-tint text-royal-wine"
              : "border-antique-gold/40 bg-warm-ivory-soft text-dark-espresso"
          }`}
        >
          {message}
        </p>
      )}

      {!enabled && !qrDataUrl && (
        <div className="mt-4">
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={handleStartSetup}
          >
            {busy ? "Generating..." : "Set Up Two-Factor Login"}
          </Button>
        </div>
      )}

      {!enabled && qrDataUrl && secret && (
        <form onSubmit={handleConfirm} className="mt-4 space-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrDataUrl}
            alt="2FA QR Code"
            width={160}
            height={160}
            className="border-warm-ivory-border rounded-sm border bg-white p-2"
          />
          <p className="text-dark-espresso-muted text-xs">
            Manual key:{" "}
            <code className="text-dark-espresso font-mono font-semibold">
              {secret}
            </code>
          </p>
          <div className="flex gap-2">
            <Input
              aria-label="6-digit authenticator code"
              placeholder="6-digit code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              maxLength={6}
              required
            />
            <Button type="submit" variant="primary" disabled={busy}>
              Verify &amp; Enable
            </Button>
          </div>
        </form>
      )}

      {enabled && (
        <form onSubmit={handleDisable} className="mt-4 flex gap-2">
          <Input
            aria-label="Enter current 6-digit code to disable 2FA"
            placeholder="6-digit code to disable"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            maxLength={6}
            required
          />
          <Button type="submit" variant="ghost" disabled={busy}>
            Disable 2FA
          </Button>
        </form>
      )}
    </div>
  );
}
