"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  anonymizeExpiredInquiriesAction,
  saveInquiryRetentionAction,
} from "@/modules/inquiries/admin-actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ConfirmDialog } from "./ConfirmDialog";
import { useToast } from "./ToastContext";

export function InquiryRetentionPanel({
  retentionDays,
  expiredCount,
}: {
  retentionDays: number;
  expiredCount: number;
}) {
  const router = useRouter();
  const { addToast } = useToast();
  const [days, setDays] = React.useState(String(retentionDays));
  const [busy, setBusy] = React.useState(false);
  const [confirming, setConfirming] = React.useState(false);

  const run = async (
    action: () => Promise<{ ok: boolean; message: string }>
  ) => {
    setBusy(true);
    try {
      const res = await action();
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) router.refresh();
    } catch {
      addToast({ title: "This did not work. Try again.", tone: "error" });
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <section className="border-espresso/12 bg-ivory flex flex-wrap items-end justify-between gap-4 rounded-2xl border p-5">
      <div className="max-w-xl">
        <h2 className="text-espresso text-base font-semibold">
          Client data protection
        </h2>
        <p className="text-espresso/75 mt-1 text-sm">
          {expiredCount === 0
            ? `No completed or cancelled inquiry is older than ${retentionDays} days.`
            : `${expiredCount} completed or cancelled inquiries have not changed for more than ${retentionDays} days. You can remove their client details.`}
        </p>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void run(() => saveInquiryRetentionAction(Number(days)));
          }}
          className="flex items-end gap-2"
        >
          <div>
            <label
              htmlFor="retention-days"
              className="text-espresso mb-1 block text-xs font-semibold"
            >
              Keep client data (days)
            </label>
            <Input
              id="retention-days"
              type="number"
              min={30}
              max={3650}
              value={days}
              onChange={(e) => setDays(e.target.value)}
              className="w-28"
            />
          </div>
          <Button type="submit" variant="secondary" disabled={busy}>
            Save
          </Button>
        </form>
        {expiredCount > 0 && (
          <Button
            type="button"
            variant="primary"
            disabled={busy}
            onClick={() => setConfirming(true)}
          >
            Remove old client details
          </Button>
        )}
      </div>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void run(anonymizeExpiredInquiriesAction)}
        busy={busy}
        title="Remove old client details"
        description={`This permanently removes the names, contact details, messages and notes of ${expiredCount} old inquiries. It cannot be undone.`}
        confirmLabel="Remove details"
      />
    </section>
  );
}
