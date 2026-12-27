"use client";

import * as React from "react";
import { saveSiteSettingAction } from "@/modules/content/actions";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/admin/ToastContext";

export interface SeoSettingsValues {
  defaultTitle: string;
  defaultDescription: string;
  googleSiteVerification?: string;
}

export function SeoSettingsForm({ initial }: { initial: SeoSettingsValues }) {
  const { addToast } = useToast();
  const [title, setTitle] = React.useState(initial.defaultTitle);
  const [description, setDescription] = React.useState(
    initial.defaultDescription
  );
  const [googleSiteVerification, setGoogleSiteVerification] = React.useState(
    initial.googleSiteVerification ?? ""
  );
  const [saving, setSaving] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveSiteSettingAction("seo", "seo", {
        defaultTitle: title,
        defaultDescription: description,
        googleSiteVerification: googleSiteVerification.trim(),
      });
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border-warm-ivory-border bg-warm-ivory-soft max-w-2xl space-y-5 rounded-sm border p-6"
    >
      <FormField
        id="seo-title"
        label="Global Default SEO Title (English)"
        hint="Edit the Amharic and Afaan Oromoo versions in Languages → Search engine texts."
        required
      >
        {(props) => (
          <Input
            {...props}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        )}
      </FormField>

      <FormField
        id="seo-desc"
        label="Global Default SEO Description (English)"
        required
      >
        {(props) => (
          <Textarea
            {...props}
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        )}
      </FormField>

      <FormField
        id="seo-gsc"
        label="Google Search Console Verification Token (optional)"
        hint="Content value from the Google verification meta tag."
      >
        {(props) => (
          <Input
            {...props}
            value={googleSiteVerification}
            onChange={(e) => setGoogleSiteVerification(e.target.value)}
            placeholder="e.g. abc123..."
          />
        )}
      </FormField>

      <Button type="submit" variant="primary" disabled={saving}>
        {saving ? "Saving..." : "Save SEO Defaults"}
      </Button>
    </form>
  );
}

export interface SiteSettingsValues {
  address: string;
  phone: string;
  email: string;
  whatsapp: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  ga4Id: string;
  footerDescription: string;
  /** One budget range per line. */
  budgetRanges: string;
}

export function GeneralSettingsForm({
  initial,
}: {
  initial: SiteSettingsValues;
}) {
  const { addToast } = useToast();
  const [form, setForm] = React.useState(initial);
  const [saving, setSaving] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res1 = await saveSiteSettingAction("settings", "contact", {
        address: form.address,
        phone: form.phone,
        email: form.email,
        whatsapp: form.whatsapp,
      });
      const res2 = await saveSiteSettingAction("settings", "social", {
        instagram: form.instagram,
        facebook: form.facebook,
        tiktok: form.tiktok,
      });
      const res3 = await saveSiteSettingAction("settings", "analytics", {
        ga4Id: form.ga4Id,
      });
      const res4 = await saveSiteSettingAction("settings", "footer", {
        description: form.footerDescription,
      });
      const res5 = await saveSiteSettingAction("settings", "budget_ranges", {
        items: form.budgetRanges
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
      });
      const failed = [res1, res2, res3, res4, res5].find((r) => !r.ok);
      const ok = !failed;
      addToast({
        title: failed ? failed.message : "Site settings saved.",
        tone: ok ? "success" : "error",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border-espresso/12 bg-ivory space-y-6 rounded-2xl border p-6 shadow-xs dark:border-slate-700/80 dark:bg-slate-800"
    >
      <div>
        <h2 className="text-wine text-lg font-bold tracking-tight dark:text-rose-300">
          Contact &amp; General Information
        </h2>
        <p className="text-espresso/70 mt-0.5 text-xs dark:text-slate-400">
          Update studio address, phone, social channels, analytics ID, and
          footer brand copy.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField id="set-address" label="Studio Address">
          {(props) => (
            <Input
              {...props}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          )}
        </FormField>

        <FormField id="set-phone" label="Contact Phone">
          {(props) => (
            <Input
              {...props}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          )}
        </FormField>

        <FormField id="set-email" label="Contact Email">
          {(props) => (
            <Input
              {...props}
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          )}
        </FormField>

        <FormField id="set-wa" label="WhatsApp Number">
          {(props) => (
            <Input
              {...props}
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            />
          )}
        </FormField>

        <FormField id="set-ig" label="Instagram URL">
          {(props) => (
            <Input
              {...props}
              value={form.instagram}
              onChange={(e) => setForm({ ...form, instagram: e.target.value })}
            />
          )}
        </FormField>

        <FormField id="set-fb" label="Facebook URL">
          {(props) => (
            <Input
              {...props}
              value={form.facebook}
              onChange={(e) => setForm({ ...form, facebook: e.target.value })}
            />
          )}
        </FormField>

        <FormField id="set-tt" label="TikTok URL">
          {(props) => (
            <Input
              {...props}
              value={form.tiktok}
              onChange={(e) => setForm({ ...form, tiktok: e.target.value })}
            />
          )}
        </FormField>

        <FormField id="set-ga4" label="GA4 Measurement ID">
          {(props) => (
            <Input
              {...props}
              placeholder="G-XXXXXXXXXX"
              value={form.ga4Id}
              onChange={(e) => setForm({ ...form, ga4Id: e.target.value })}
            />
          )}
        </FormField>
      </div>

      <FormField
        id="set-budget"
        label="Budget Ranges in the Inquiry Forms"
        hint="Write one range per line. When this is empty, clients type their own budget."
      >
        {(props) => (
          <Textarea
            {...props}
            rows={4}
            value={form.budgetRanges}
            onChange={(e) => setForm({ ...form, budgetRanges: e.target.value })}
          />
        )}
      </FormField>

      <FormField
        id="set-footer"
        label="Footer Brand Description (English)"
        hint="Edit the Amharic and Afaan Oromoo versions in Languages → Footer."
      >
        {(props) => (
          <Textarea
            {...props}
            rows={3}
            value={form.footerDescription}
            onChange={(e) =>
              setForm({ ...form, footerDescription: e.target.value })
            }
          />
        )}
      </FormField>

      <div className="border-espresso/12 flex flex-wrap items-center justify-end gap-3 border-t pt-4">
        <button
          type="button"
          onClick={() => setForm(initial)}
          disabled={saving}
          className="border-espresso/55 text-espresso hover:bg-espresso/5 inline-flex h-10 cursor-pointer items-center rounded-xl border bg-transparent px-4 text-xs font-semibold transition-colors disabled:opacity-50 dark:border-slate-600 dark:text-slate-200"
        >
          Cancel
        </button>
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </form>
  );
}
