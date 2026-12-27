"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { AlertCircle, Check, MessageCircle } from "lucide-react";
import { Link } from "@/modules/i18n/navigation";
import type { AppLocale } from "@/modules/i18n/routing";
import { submitGeneralInquiryAction } from "@/modules/inquiries/actions";
import {
  INQUIRY_EVENT_TYPES,
  OTHER_EVENT_TYPE,
} from "@/modules/inquiries/event-types";
import { generalInquiryFormSchema } from "@/modules/inquiries/validation";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { TurnstileWidget } from "./TurnstileWidget";
import { TrackedAnchor } from "@/components/layout/TrackedLink";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/cn";

export interface ContactInquiryFormProps {
  turnstileSiteKey: string;
  whatsappNumber?: string;
  /** Ranges managed in Admin → Settings. Empty = free text field. */
  budgetRanges?: string[];
  prefilledSubject?: string;
}

export function ContactInquiryForm({
  turnstileSiteKey,
  whatsappNumber = "",
  budgetRanges = [],
  prefilledSubject = "",
}: ContactInquiryFormProps) {
  const locale = useLocale() as AppLocale;
  const tForms = useTranslations("forms");
  const tErrors = useTranslations("errors");
  const tEvents = useTranslations("portfolio");

  const [formLoadedAt] = React.useState(() => Date.now());
  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [eventType, setEventType] = React.useState("");
  const [eventDate, setEventDate] = React.useState("");
  const [eventLocation, setEventLocation] = React.useState("");
  const [guestCountRange, setGuestCountRange] = React.useState("");
  const [services, setServices] = React.useState<string[]>([]);
  const [budgetRange, setBudgetRange] = React.useState("");
  const [message, setMessage] = React.useState(
    prefilledSubject
      ? `${tForms("regarding", { subject: prefilledSubject })}\n`
      : ""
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
      services,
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
      const res = await submitGeneralInquiryAction(clientCheck.data);
      if (!res.ok) {
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        setBannerError(
          res.errorCode && res.errorCode !== "validationFailed"
            ? translateError(res.errorCode) || tForms("errorSummaryBody")
            : tForms("errorSummaryBody")
        );
        return;
      }
      trackEvent("inquiry_submitted", { form: "contact" });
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
        className="border-espresso bg-ivory rounded-sm border p-8 text-center"
      >
        <div className="bg-espresso text-ivory mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full">
          <Check className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="text-espresso text-2xl font-medium">
          {tForms("successTitle")}
        </h2>
        <p className="text-espresso/80 mx-auto mt-3 max-w-lg text-sm">
          {tForms("successBody")}
        </p>
        {cleanWa && (
          <div className="mt-6">
            <TrackedAnchor
              event="whatsapp_click"
              placement="contact_form_success"
              href={`https://wa.me/${cleanWa}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-wine text-ivory hover:bg-wine/90 inline-flex min-h-11 items-center gap-2 rounded-sm px-5 py-2.5 text-sm font-medium"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{tForms("whatsappFollowup")}</span>
            </TrackedAnchor>
          </div>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {bannerError && (
        <div
          role="alert"
          className="border-wine bg-ivory text-wine flex items-start gap-3 rounded-sm border p-4 text-sm"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{tForms("errorSummaryTitle")}</p>
            <p className="mt-1">{bannerError}</p>
          </div>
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
            <Select
              {...props}
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
            >
              <option value="">—</option>
              {INQUIRY_EVENT_TYPES.map(({ value, labelKey }) => (
                <option key={value} value={value}>
                  {tEvents(labelKey)}
                </option>
              ))}
              <option value={OTHER_EVENT_TYPE}>
                {tForms("eventTypeOther")}
              </option>
            </Select>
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
          {(props) =>
            budgetRanges.length > 0 ? (
              <Select
                {...props}
                value={budgetRange}
                onChange={(e) => setBudgetRange(e.target.value)}
              >
                <option value="">{tForms("budgetPreferDiscuss")}</option>
                {budgetRanges.map((range) => (
                  <option key={range} value={range}>
                    {range}
                  </option>
                ))}
              </Select>
            ) : (
              <Input
                {...props}
                maxLength={120}
                placeholder={tForms("budgetPlaceholder")}
                value={budgetRange}
                onChange={(e) => setBudgetRange(e.target.value)}
              />
            )
          }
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

      <div className="border-espresso/12 space-y-2 border-t pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <Checkbox
            id="c-consent"
            label={`${tForms("privacyConsentPrefix")} ${tForms("privacyPolicyLink")} ${tForms("privacyConsentSuffix")}`}
            checked={consentPrivacy}
            onChange={(e) => setConsentPrivacy(e.target.checked)}
          />
          <Link
            href="/privacy"
            className="text-wine inline-flex min-h-11 items-center text-xs font-medium underline underline-offset-4"
          >
            ({tForms("privacyPolicyLink")})
          </Link>
        </div>
        {fieldErrors.consentPrivacy && (
          <p
            role="alert"
            className="text-wine flex items-center gap-1.5 text-xs font-medium"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{translateError(fieldErrors.consentPrivacy)}</span>
          </p>
        )}
      </div>

      <Button type="submit" variant="primary" size="lg" disabled={submitting}>
        {submitting ? tForms("submitting") : tForms("submit")}
      </Button>
    </form>
  );
}
