"use client";

import * as React from "react";
import { Upload, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { AppLocale } from "@/modules/i18n/routing";
import { createInvitationOrderAction } from "@/modules/invitations/actions";
import type { AttachedOrderFile } from "@/modules/invitations/schema";
import { TurnstileWidget } from "@/components/forms/TurnstileWidget";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";

const LOCALE_OPTIONS: Array<{ code: AppLocale; label: string }> = [
  { code: "en", label: "English" },
  { code: "am", label: "አማርኛ" },
  { code: "om", label: "Afaan Oromoo" },
];

export interface InvitationOrderFormProps {
  templateId: string;
  supportedLocales: AppLocale[];
  locale: AppLocale;
  turnstileSiteKey?: string;
}

export function InvitationOrderForm({
  templateId,
  supportedLocales,
  locale,
  turnstileSiteKey,
}: InvitationOrderFormProps) {
  const tInv = useTranslations("invitations");
  const tForms = useTranslations("forms");

  const [formStartedAt] = React.useState<number>(() => Date.now());
  const [honeypot, setHoneypot] = React.useState("");
  const [turnstileToken, setTurnstileToken] = React.useState("");

  const [clientName, setClientName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [eventDate, setEventDate] = React.useState("");
  const [preferredLocales, setPreferredLocales] = React.useState<AppLocale[]>(
    supportedLocales.includes(locale) ? [locale] : [supportedLocales[0] ?? "en"]
  );
  const [customizationNotes, setCustomizationNotes] = React.useState("");
  const [attachedFiles, setAttachedFiles] = React.useState<AttachedOrderFile[]>(
    []
  );

  const [uploading, setUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [bannerError, setBannerError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {}
  );

  const translateError = (key?: string): string | undefined => {
    if (!key) return undefined;
    if (key === "requiredField") return tForms("validation.requiredField");
    if (key === "invalidEmail") return tForms("validation.invalidEmail");
    if (key === "invalidPhone") return tForms("validation.invalidPhone");
    return key;
  };

  const toggleLocale = (code: AppLocale) => {
    setPreferredLocales((prev) =>
      prev.includes(code)
        ? prev.filter((item) => item !== code)
        : [...prev, code]
    );
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (attachedFiles.length >= 3) return;

    setUploading(true);
    setUploadError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/invitations/order-upload", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as {
        file?: AttachedOrderFile;
        error?: string;
      };
      if (!res.ok || !json.file) {
        setUploadError(json.error ?? "Upload failed.");
      } else {
        setAttachedFiles((prev) => [...prev, json.file!]);
      }
    } catch {
      setUploadError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setBannerError(null);
    setFieldErrors({});

    try {
      const result = await createInvitationOrderAction({
        templateId,
        clientName,
        email,
        phone,
        eventDate,
        preferredLocales,
        customizationNotes,
        attachedFiles,
        locale,
        honeypot,
        formStartedAt,
        turnstileToken,
      });

      if (result.ok) {
        setSubmitted(true);
        return;
      }

      if (result.fieldErrors) {
        setFieldErrors(result.fieldErrors);
      }
      setBannerError(tForms("errorSummaryBody"));
    } catch {
      setBannerError(tForms("errorSummaryBody"));
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        className="border-antique-gold bg-warm-ivory-soft rounded-sm border p-8 text-center"
      >
        <h3 className="text-royal-wine text-2xl font-medium">
          {tInv("orderSuccessTitle")}
        </h3>
        <p className="text-dark-espresso-muted mx-auto mt-3 max-w-lg text-sm">
          {tInv("orderSuccessBody")}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="border-antique-gold/50 bg-warm-ivory-soft space-y-5 rounded-sm border p-6 sm:p-8"
    >
      {bannerError && (
        <div
          role="alert"
          className="border-royal-wine bg-royal-wine-tint text-royal-wine rounded-sm border p-4 text-sm"
        >
          <p className="font-semibold">{tForms("errorSummaryTitle")}</p>
          <p className="mt-1">{bannerError}</p>
        </div>
      )}

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="inv-website">Website</label>
        <input
          id="inv-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField
          id="ord-name"
          label={tForms("fullName")}
          error={translateError(fieldErrors.clientName)}
          required
        >
          {(props) => (
            <Input
              {...props}
              lang={locale}
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
            />
          )}
        </FormField>

        <FormField
          id="ord-email"
          label={tForms("email")}
          error={translateError(fieldErrors.email)}
          required
        >
          {(props) => (
            <Input
              {...props}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          )}
        </FormField>

        <FormField
          id="ord-phone"
          label={tForms("phone")}
          hint={tForms("phoneHint")}
          error={translateError(fieldErrors.phone)}
          required
        >
          {(props) => (
            <Input
              {...props}
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          )}
        </FormField>

        <FormField id="ord-date" label={tForms("eventDate")}>
          {(props) => (
            <Input
              {...props}
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
            />
          )}
        </FormField>
      </div>

      <div>
        <p className="text-dark-espresso mb-2 text-sm font-medium">
          {tInv("preferredLanguages")}{" "}
          <span className="text-royal-wine">*</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {LOCALE_OPTIONS.filter((opt) =>
            supportedLocales.includes(opt.code)
          ).map((opt) => {
            const selected = preferredLocales.includes(opt.code);
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => toggleLocale(opt.code)}
                aria-pressed={selected}
                className={cn(
                  "min-h-11 rounded-sm border px-4 py-2 text-xs font-medium transition-colors",
                  selected
                    ? "border-royal-wine bg-royal-wine text-warm-ivory"
                    : "border-warm-ivory-border bg-warm-ivory text-dark-espresso hover:border-royal-wine"
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        {fieldErrors.preferredLocales && (
          <p role="alert" className="text-royal-wine mt-1 text-xs font-medium">
            {translateError(fieldErrors.preferredLocales)}
          </p>
        )}
      </div>

      <div>
        <p className="text-dark-espresso mb-2 text-sm font-medium">
          {tInv("couplePhotos")}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {attachedFiles.length < 3 && (
            <label className="border-royal-wine text-royal-wine hover:bg-royal-wine-tint inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border px-4 py-2 text-xs font-medium transition-colors">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{uploading ? tInv("uploading") : tInv("uploadPhoto")}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="sr-only"
                disabled={uploading}
                onChange={handlePhotoUpload}
              />
            </label>
          )}

          {attachedFiles.map((file, idx) => (
            <div
              key={`${file.url}-${idx}`}
              className="border-warm-ivory-border bg-warm-ivory flex items-center gap-2 rounded-sm border px-3 py-2 text-xs"
            >
              <span className="max-w-[140px] truncate">{file.fileName}</span>
              <button
                type="button"
                aria-label={`${tInv("removePhoto")} ${file.fileName}`}
                onClick={() =>
                  setAttachedFiles((prev) => prev.filter((_, i) => i !== idx))
                }
                className="text-royal-wine hover:opacity-75"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
        {uploadError && (
          <p role="alert" className="text-royal-wine mt-1 text-xs font-medium">
            {uploadError}
          </p>
        )}
      </div>

      <FormField id="ord-notes" label={tInv("customizationNotes")}>
        {(props) => (
          <Textarea
            {...props}
            lang={locale}
            rows={4}
            value={customizationNotes}
            onChange={(e) => setCustomizationNotes(e.target.value)}
          />
        )}
      </FormField>

      <TurnstileWidget
        siteKey={turnstileSiteKey ?? ""}
        onVerify={setTurnstileToken}
      />

      <Button type="submit" variant="primary" size="lg" disabled={submitting}>
        {submitting ? tForms("submitting") : tInv("submitOrder")}
      </Button>
    </form>
  );
}
