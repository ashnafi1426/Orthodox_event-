"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, MessageCircle } from "lucide-react";
import { Link } from "@/modules/i18n/navigation";
import type { AppLocale } from "@/modules/i18n/routing";
import { submitWeddingInquiryAction } from "@/modules/inquiries/actions";
import { weddingInquiryFormSchema } from "@/modules/inquiries/validation";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { TurnstileWidget } from "./TurnstileWidget";
import { cn } from "@/lib/cn";

export interface WeddingInquiryFormProps {
  turnstileSiteKey: string;
  whatsappNumber?: string;
}

export function WeddingInquiryForm({
  turnstileSiteKey,
  whatsappNumber = "",
}: WeddingInquiryFormProps) {
  const locale = useLocale() as AppLocale;
  const tForms = useTranslations("forms");
  const tErrors = useTranslations("errors");

  const [formLoadedAt] = React.useState(() => Date.now());
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [weddingDate, setWeddingDate] = React.useState("");
  const [preferredVenue, setPreferredVenue] = React.useState("");
  const [guestCountRange, setGuestCountRange] = React.useState("");
  const [ceremonyType, setCeremonyType] = React.useState("");
  const [services, setServices] = React.useState<string[]>([]);
  const [budgetRange, setBudgetRange] = React.useState("prefer-to-discuss");
  const [message, setMessage] = React.useState("");
  const [consentPrivacy, setConsentPrivacy] = React.useState(false);
  const [honeypot, setHoneypot] = React.useState("");
  const [turnstileToken, setTurnstileToken] = React.useState("");

  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {}
  );
  const [bannerError, setBannerError] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [submittedId, setSubmittedId] = React.useState<string | null>(null);

  const serviceOptions = [
    { id: "planning", label: tForms("svcPlanning") },
    { id: "church", label: tForms("svcChurch") },
    { id: "programme", label: tForms("svcProgramme") },
    { id: "reception", label: tForms("svcReception") },
    { id: "vendor", label: tForms("svcVendor") },
    { id: "wedding-day", label: tForms("svcWeddingDay") },
    { id: "invitations", label: tForms("svcInvitations") },
  ];

  const toggleService = (id: string) => {
    setServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const translateError = (code?: string): string | undefined => {
    if (!code) return undefined;
    const known = [
      "requiredField",
      "invalidEmail",
      "invalidPhone",
      "selectService",
      "privacyRequired",
      "captchaRequired",
      "rateLimited",
      "spamRejected",
      "generic",
    ];
    return known.includes(code) ? tErrors(code) : tErrors("generic");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBannerError("");
    setFieldErrors({});

    const payload = {
      fullName,
      email,
      phone,
      weddingDate,
      preferredVenue,
      guestCountRange,
      ceremonyType,
      services,
      budgetRange,
      message,
      locale,
      consentPrivacy: consentPrivacy as true,
      honeypot,
      formLoadedAt,
      turnstileToken,
    };

    const clientCheck = weddingInquiryFormSchema.safeParse(payload);
    if (!clientCheck.success) {
      const errs: Record<string, string> = {};
      for (const issue of clientCheck.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      setBannerError(tForms("errorSummaryBody"));
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitWeddingInquiryAction(clientCheck.data);
      if (!res.ok) {
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        setBannerError(
          res.errorCode && res.errorCode !== "validationFailed"
            ? translateError(res.errorCode) || tForms("errorSummaryBody")
            : tForms("errorSummaryBody")
        );
        return;
      }
      setSubmittedId(res.inquiryId ?? "received");
    } catch {
      setBannerError(tErrors("generic"));
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    const cleanWa = whatsappNumber.replace(/[^\d]/g, "");
    return (
      <div
        role="status"
        className="border-antique-gold bg-warm-ivory-soft rounded-sm border p-8 text-center"
      >
        <h3 className="text-royal-wine text-2xl font-medium">
          {tForms("successTitle")}
        </h3>
        <p className="text-dark-espresso-muted mx-auto mt-3 max-w-lg text-sm">
          {tForms("successBody")}
        </p>
        {cleanWa && (
          <div className="mt-6">
            <a
              href={`https://wa.me/${cleanWa}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-royal-wine text-warm-ivory hover:bg-royal-wine-hover inline-flex min-h-11 items-center gap-2 rounded-sm px-5 py-2.5 text-sm font-medium"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{tForms("whatsappFollowup")}</span>
            </a>
          </div>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="border-antique-gold/50 bg-warm-ivory-soft space-y-6 rounded-sm border p-6 sm:p-10"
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

      {/* Honeypot */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="wedding-company-site">Website</label>
        <input
          id="wedding-company-site"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <FormField
          id="w-fullname"
          label={tForms("fullName")}
          error={translateError(fieldErrors.fullName)}
          required
        >
          {(props) => (
            <Input
              {...props}
              lang={locale}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          )}
        </FormField>

        <FormField
          id="w-email"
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
          id="w-phone"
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

        <FormField
          id="w-date"
          label={tForms("weddingDate")}
          hint={tForms("weddingDateHint")}
          error={translateError(fieldErrors.weddingDate)}
        >
          {(props) => (
            <Input
              {...props}
              type="date"
              value={weddingDate}
              onChange={(e) => setWeddingDate(e.target.value)}
            />
          )}
        </FormField>

        <FormField
          id="w-venue"
          label={tForms("preferredVenue")}
          error={translateError(fieldErrors.preferredVenue)}
        >
          {(props) => (
            <Input
              {...props}
              lang={locale}
              value={preferredVenue}
              onChange={(e) => setPreferredVenue(e.target.value)}
            />
          )}
        </FormField>

        <FormField
          id="w-guests"
          label={tForms("guestCount")}
          error={translateError(fieldErrors.guestCountRange)}
        >
          {(props) => (
            <Select
              {...props}
              value={guestCountRange}
              onChange={(e) => setGuestCountRange(e.target.value)}
            >
              <option value="">—</option>
              <option value="under-100">{tForms("guestsUnder100")}</option>
              <option value="100-250">{tForms("guests100to250")}</option>
              <option value="250-500">{tForms("guests250to500")}</option>
              <option value="500-plus">{tForms("guests500plus")}</option>
            </Select>
          )}
        </FormField>

        <FormField
          id="w-ceremony"
          label={tForms("ceremonyType")}
          error={translateError(fieldErrors.ceremonyType)}
        >
          {(props) => (
            <Select
              {...props}
              value={ceremonyType}
              onChange={(e) => setCeremonyType(e.target.value)}
            >
              <option value="">—</option>
              <option value="teklil">{tForms("ceremonyTeklil")}</option>
              <option value="teklil-melsi">
                {tForms("ceremonyTeklilMelsi")}
              </option>
              <option value="reception">
                {tForms("ceremonyCivilReception")}
              </option>
              <option value="other">{tForms("ceremonyOther")}</option>
            </Select>
          )}
        </FormField>

        <FormField
          id="w-budget"
          label={tForms("budgetRange")}
          error={translateError(fieldErrors.budgetRange)}
        >
          {(props) => (
            <Select
              {...props}
              value={budgetRange}
              onChange={(e) => setBudgetRange(e.target.value)}
            >
              <option value="prefer-to-discuss">
                {tForms("budgetPreferDiscuss")}
              </option>
              <option value="placeholder-tier-1">
                [PLACEHOLDER – replace budget tier 1]
              </option>
              <option value="placeholder-tier-2">
                [PLACEHOLDER – replace budget tier 2]
              </option>
            </Select>
          )}
        </FormField>
      </div>

      {/* Required Services Multi-Select */}
      <fieldset className="space-y-2">
        <legend className="text-dark-espresso text-sm font-medium">
          {tForms("requiredServices")}{" "}
          <span aria-hidden="true" className="text-royal-wine">
            *
          </span>
        </legend>
        <p className="text-dark-espresso-muted text-xs">
          {tForms("requiredServicesHint")}
        </p>
        <div className="flex flex-wrap gap-2.5 pt-1">
          {serviceOptions.map((svc) => {
            const active = services.includes(svc.id);
            return (
              <button
                key={svc.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleService(svc.id)}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border px-3.5 text-sm font-medium transition-colors",
                  active
                    ? "border-royal-wine bg-royal-wine text-warm-ivory"
                    : "border-warm-ivory-border bg-warm-ivory text-dark-espresso hover:bg-warm-ivory-muted"
                )}
              >
                {active && <Check className="h-4 w-4" aria-hidden="true" />}
                <span>{svc.label}</span>
              </button>
            );
          })}
        </div>
        {fieldErrors.services && (
          <p role="alert" className="text-royal-wine text-xs font-medium">
            {translateError(fieldErrors.services)}
          </p>
        )}
      </fieldset>

      <FormField
        id="w-message"
        label={tForms("message")}
        error={translateError(fieldErrors.message)}
      >
        {(props) => (
          <Textarea
            {...props}
            lang={locale}
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        )}
      </FormField>

      <TurnstileWidget
        siteKey={turnstileSiteKey}
        onVerify={setTurnstileToken}
      />

      <div className="border-warm-ivory-border space-y-2 border-t pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <Checkbox
            id="w-consent"
            label={`${tForms("privacyConsentPrefix")} ${tForms("privacyPolicyLink")} ${tForms("privacyConsentSuffix")}`}
            checked={consentPrivacy}
            onChange={(e) => setConsentPrivacy(e.target.checked)}
          />
          <Link
            href="/privacy"
            className="text-royal-wine text-xs font-medium underline underline-offset-4"
          >
            ({tForms("privacyPolicyLink")})
          </Link>
        </div>
        {fieldErrors.consentPrivacy && (
          <p role="alert" className="text-royal-wine text-xs font-medium">
            {translateError(fieldErrors.consentPrivacy)}
          </p>
        )}
      </div>

      <Button type="submit" variant="primary" size="lg" disabled={submitting}>
        {submitting ? tForms("submitting") : tForms("submit")}
      </Button>
    </form>
  );
}
