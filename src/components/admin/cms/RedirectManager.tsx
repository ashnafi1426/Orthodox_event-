"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { saveSiteSettingAction } from "@/modules/content/actions";
import {
  redirectRulesProblem,
  type RedirectRule,
} from "@/modules/content/redirect-rules";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/admin/ToastContext";

export type { RedirectRule };

export function RedirectManager({ initial }: { initial: RedirectRule[] }) {
  const { addToast } = useToast();
  const [items, setItems] = React.useState<RedirectRule[]>(initial);
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const persist = async (next: RedirectRule[]) => {
    setSaving(true);
    try {
      const res = await saveSiteSettingAction("seo", "redirects", {
        items: next,
      });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) setItems(next);
      return res.ok;
    } catch {
      addToast({ title: "The redirect was not saved.", tone: "error" });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanFrom = from.trim();
    const cleanTo = to.trim();
    const next = [
      ...items.filter((r) => r.from !== cleanFrom),
      { from: cleanFrom, to: cleanTo },
    ];
    const problem = redirectRulesProblem(next);
    if (problem) {
      addToast({ title: problem, tone: "error" });
      return;
    }
    if (await persist(next)) {
      setFrom("");
      setTo("");
    }
  };

  const handleRemove = async (targetFrom: string) => {
    const next = items.filter((r) => r.from !== targetFrom);
    await persist(next);
  };

  return (
    <div className="border-warm-ivory-border bg-warm-ivory-soft max-w-2xl space-y-5 rounded-sm border p-6">
      <div>
        <h2 className="text-dark-espresso text-xl font-medium">
          301 Redirects
        </h2>
        <p className="text-dark-espresso-muted mt-1 text-xs">
          Permanent 301 redirects for legacy or renamed public paths (e.g.{" "}
          <code>/old-page</code> → <code>/en/services</code>). A change works
          after about 30 seconds.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-3 sm:grid-cols-12"
      >
        <Input
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          placeholder="/old-path"
          aria-label="Old address"
          className="sm:col-span-5"
          required
        />
        <Input
          value={to}
          onChange={(e) => setTo(e.target.value)}
          placeholder="/en/new-path"
          aria-label="New address"
          className="sm:col-span-5"
          required
        />
        <Button
          type="submit"
          variant="primary"
          disabled={saving}
          className="sm:col-span-2"
        >
          <Plus className="mr-1 h-4 w-4" />
          Add
        </Button>
      </form>

      {items.length === 0 ? (
        <p className="text-dark-espresso-muted text-xs">
          No 301 redirects configured yet.
        </p>
      ) : (
        <ul className="divide-warm-ivory-border border-warm-ivory-border bg-warm-ivory divide-y rounded-sm border">
          {items.map((r) => (
            <li
              key={r.from}
              className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
            >
              <span className="font-mono text-xs">
                {r.from} → {r.to}
              </span>
              <button
                type="button"
                aria-label={`Delete redirect ${r.from}`}
                disabled={saving}
                onClick={() => handleRemove(r.from)}
                className="text-royal-wine hover:opacity-75"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
