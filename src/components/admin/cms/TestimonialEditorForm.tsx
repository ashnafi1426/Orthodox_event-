"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import type { AppLocale } from "@/modules/i18n/routing";
import { saveTestimonialAction } from "@/modules/content/actions";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { INQUIRY_EVENT_TYPES } from "@/modules/inquiries/event-types";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/admin/ToastContext";
import { LocaleTabs } from "./LocaleTabs";

export interface TestimonialFormValues {
  id?: string;
  authorName: string;
  eventType: string;
  approved: boolean;
  consentGiven: boolean;
  order: number;
  translations: Record<AppLocale, { quote: string; location: string }>;
}

export function TestimonialEditorForm({
  initial,
}: {
  initial: TestimonialFormValues;
}) {
  const router = useRouter();
  const { addToast } = useToast();
  const [locale, setLocale] = React.useState<AppLocale>("en");
  const [saving, setSaving] = React.useState(false);

  const form = useForm<TestimonialFormValues>({ defaultValues: initial });
  const values = form.watch();

  const completeness: Record<AppLocale, boolean> = {
    en: Boolean(values.translations.en.quote.trim()),
    am: Boolean(values.translations.am.quote.trim()),
    om: Boolean(values.translations.om.quote.trim()),
  };

  const onSubmit = form.handleSubmit(async (data) => {
    setSaving(true);
    try {
      const res = await saveTestimonialAction(data);
      addToast({ title: res.message, tone: res.ok ? "success" : "error" });
      if (res.ok) {
        router.push("/admin/testimonials");
        router.refresh();
      }
    } catch {
      addToast({
        title:
          "The testimonial was not saved. Check your connection and try again.",
        tone: "error",
      });
    } finally {
      setSaving(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="border-warm-ivory-border bg-warm-ivory-soft grid grid-cols-1 gap-4 rounded-sm border p-6 md:grid-cols-3">
        <FormField id="testi-author" label="Author Name" required>
          {(props) => (
            <Input
              {...props}
              value={values.authorName}
              onChange={(e) => form.setValue("authorName", e.target.value)}
            />
          )}
        </FormField>

        <FormField id="testi-event" label="Event Type" required>
          {(props) => (
            <Select
              {...props}
              required
              value={values.eventType}
              onChange={(e) => form.setValue("eventType", e.target.value)}
            >
              <option value="">Choose the event</option>
              {INQUIRY_EVENT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.value}
                </option>
              ))}
              {/* Keep a type that was typed by hand before this list existed. */}
              {initial.eventType &&
                !INQUIRY_EVENT_TYPES.some(
                  (type) => type.value === initial.eventType
                ) && (
                  <option value={initial.eventType}>{initial.eventType}</option>
                )}
            </Select>
          )}
        </FormField>

        <FormField id="testi-order" label="Display Order">
          {(props) => (
            <Input
              {...props}
              type="number"
              value={values.order}
              onChange={(e) => form.setValue("order", Number(e.target.value))}
            />
          )}
        </FormField>

        <div className="flex flex-wrap gap-6 md:col-span-3">
          <Checkbox
            label="Client consent granted for public display"
            checked={values.consentGiven}
            onChange={(e) => {
              form.setValue("consentGiven", e.target.checked);
              if (!e.target.checked) form.setValue("approved", false);
            }}
          />
          <Checkbox
            label="Approved for public website"
            checked={values.approved}
            disabled={!values.consentGiven}
            onChange={(e) => form.setValue("approved", e.target.checked)}
          />
        </div>
      </div>

      <LocaleTabs
        activeLocale={locale}
        onChange={setLocale}
        completeness={completeness}
      />

      <div className="border-warm-ivory-border bg-warm-ivory-soft space-y-4 rounded-sm border p-6">
        <FormField
          id={`testi-quote-${locale}`}
          label={`Quote (${locale.toUpperCase()})`}
          required={locale === "en"}
        >
          {(props) => (
            <Textarea
              {...props}
              lang={locale}
              value={values.translations[locale].quote}
              onChange={(e) =>
                form.setValue(`translations.${locale}.quote`, e.target.value)
              }
            />
          )}
        </FormField>

        <FormField
          id={`testi-location-${locale}`}
          label={`Location (${locale.toUpperCase()})`}
        >
          {(props) => (
            <Input
              {...props}
              lang={locale}
              value={values.translations[locale].location}
              onChange={(e) =>
                form.setValue(`translations.${locale}.location`, e.target.value)
              }
            />
          )}
        </FormField>
      </div>

      <div className="flex justify-end gap-3">
        <Button
          variant="ghost"
          onClick={() => router.push("/admin/testimonials")}
        >
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? "Saving..." : "Save Testimonial"}
        </Button>
      </div>
    </form>
  );
}
