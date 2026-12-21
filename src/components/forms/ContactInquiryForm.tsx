"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, MessageCircle } from "lucide-react";
import { Link } from "@/modules/i18n/navigation";
import type { AppLocale } from "@/modules/i18n/routing";
import { submitGeneralInquiryAction } from "@/modules/inquiries/actions";
import { generalInquiryFormSchema } from "@/modules/inquiries/validation";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { TurnstileWidget } from "./TurnstileWidget";
import { cn } from "@/lib/cn";

export interface ContactInquiryFormProps {
  turnstileSiteKey: string;
  whatsappNumber?: string;
  prefilledSubject?: string;
}

export function ContactInquiryForm({
  turnstileSiteKey,
  whatsappNumber = "",
  prefilledSubject = "",
}: ContactInquiryFormProps) {
  const locale = useLocale() as AppLocale;
  const tForms = useTranslations("forms");
  const tErrors = useTranslations("errors");

  const [formLoadedAt] = React.useState(() => Date.now());
  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [eventType, setEventType] = React.useState("");
  const [eventDate, setEventDate] = React.useState("");
  const [eventLocation, setEventLocation] = React.useState("");
  const [guestCountRange, setGuestCountRange] = React.useState("");
  const [services, setServices] = React.useState<string[]>([]);
  const [budgetRange, setBudgetRange] = React.useState("prefer-to-discuss");
  const [message, setMessage] = React.useState(
    prefilledSubject ? `Regarding: ${prefilledSubject}\n` : ""
  );
  const [consentPrivacy, setConsentPrivacy] = React.useState(false);
  const [honeypot, setHoneypot] = React.useState("");
  const [turnstileToken, setTurnstileToken] = React.useState("");

  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {}
  );
  const [bannerError, setBannerError] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const serviceOptions = [
    { id: "planning", label: tForms("svcPlanning") },
    { id: "church", label: tForms("svcChurch") },
    { id: "reception", label: tForms("svcReception") },
    { id: "vendor", label: tForms("svcVendor") },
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
      phone,
      email,
      eventType,
      eventDate,
      eventLocation,
      guestCountRange,
      budgetRange,
      message,
      locale,
      consentPrivacy: consentPrivacy as true,
      honeypot,
      formLoadedAt,
      turnstileToken,
    };

    const clientCheck = generalInquiryFormSchema.safeParse(payload);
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
      const res = await submitGeneralInquiryAction({
        ...clientCheck.data,
        services,
      });
      if (!res.ok) {
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        setBannerError(
          res.errorCode && res.errorCode !== "validationFailed"
            ? translateError(res.errorCode) || tForms("errorSummaryBody")
            : tForms("errorSummaryBody")
        );
        return;
      }
      setSubmitted(true);
    } catch {
      setBannerError(tErrors("generic"));
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const cleanWa = whatsappNumber.replace(/[^\d]/g, "");
    return (
      <div
        role="status"
        className="border-antique-gold bg-warm-ivory-soft rounded-sm border p-8 text-center"
      >
        <h2 className="text-royal-wine text-2xl font-medium">
          {tForms("successTitle")}
        </h2>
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
      className="border-antique-gold/50 bg-warm-ivory-soft space-y-6 rounded-sm border p-6 sm:p-8"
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
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <FormField
          id="c-fullname"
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
          id="c-phone"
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
          id="c-email"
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

        <FormField id="c-event-type" label={tForms("eventType")}>
          {(props) => (
            <Input
              {...props}
              lang={locale}
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
            />
          )}
        </FormField>

        <FormField id="c-date" label={tForms("eventDate")}>
          {(props) => (
            <Input
              {...props}
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
            />
          )}
        </FormField>

        <FormField id="c-location" label={tForms("location")}>
          {(props) => (
            <Input
              {...props}
              lang={locale}
              value={eventLocation}
              onChange={(e) => setEventLocation(e.target.value)}
            />
          )}
        </FormField>

        <FormField id="c-guests" label={tForms("guestCount")}>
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

        <FormField id="c-budget" label={tForms("budgetRange")}>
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

      <fieldset className="space-y-2">
        <legend className="text-dark-espresso text-sm font-medium">
          {tForms("requiredServices")}
        </legend>
        <div className="flex flex-wrap gap-2 pt-1">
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
      </fieldset>

      <FormField
        id="c-message"
        label={tForms("message")}
        error={translateError(fieldErrors.message)}
        required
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
            id="c-consent"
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
