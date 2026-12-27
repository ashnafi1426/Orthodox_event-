"use client";

import * as React from "react";
import { AlertCircle, Check } from "lucide-react";
import { useTranslations } from "next-intl";
import type { AppLocale } from "@/modules/i18n/routing";
import { trackEvent } from "@/lib/analytics";
import { submitRsvpAction } from "@/modules/invitations/rsvp-actions";
import { TurnstileWidget } from "@/components/forms/TurnstileWidget";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";

export interface InviteRsvpFormProps {
  invitationId: string;
  locale: AppLocale;
  turnstileSiteKey?: string;
}

export function InviteRsvpForm({
  invitationId,
  locale,
  turnstileSiteKey,
}: InviteRsvpFormProps) {
  const t = useTranslations("invite");
  const tForms = useTranslations("forms");

  const [formStartedAt] = React.useState<number>(() => Date.now());
  const [honeypot, setHoneypot] = React.useState("");
  const [turnstileToken, setTurnstileToken] = React.useState("");

  const [guestName, setGuestName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [attending, setAttending] = React.useState<"YES" | "NO" | "MAYBE">(
    "YES"
  );
  const [partySize, setPartySize] = React.useState(1);
  const [message, setMessage] = React.useState("");

  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {}
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setFieldErrors({});

    const res = await submitRsvpAction({
      invitationId,
      guestName,
      phone,
      email,
      attending,
      partySize: Number(partySize) || 1,
      message,
      honeypot,
      formStartedAt,
      turnstileToken,
    });

    setSubmitting(false);
    if (res.ok) {
      trackEvent("rsvp_submitted", { attending });
      setSubmitted(true);
      return;
    }

    if (res.fieldErrors) {
      setFieldErrors(res.fieldErrors);
    }
    if (res.messageKey === "alreadySubmitted") {
      setErrorMsg(t("rsvpDuplicateError"));
    } else if (
      res.messageKey === "rsvpDeadlinePassed" ||
      res.messageKey === "rsvpClosed"
    ) {
      setErrorMsg(t("rsvpClosedMessage"));
    } else {
      setErrorMsg(tForms("errorSummaryBody"));
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        className="border-espresso bg-ivory rounded-sm border p-8 text-center"
      >
        <div className="bg-espresso text-ivory mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full">
          <Check className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="text-espresso text-2xl font-medium">
          {t("rsvpSuccessTitle")}
        </h3>
        <p className="text-espresso/80 mx-auto mt-2 max-w-md text-sm">
          {t("rsvpSuccessBody")}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="border-espresso/12 bg-ivory space-y-5 rounded-sm border p-6 sm:p-8"
    >
      <div className="text-center">
        <h2 className="text-wine text-2xl font-medium">{t("rsvpHeading")}</h2>
        <p className="text-espresso/80 mt-1 text-sm">{t("rsvpSubheading")}</p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="border-wine bg-ivory text-wine flex items-start gap-2.5 rounded-sm border p-4 text-sm"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="rsvp-website">Website</label>
        <input
          id="rsvp-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <FormField
        id="rsvp-name"
        label={t("guestName")}
        error={
          fieldErrors.guestName ? tForms("validation.requiredField") : undefined
        }
        required
      >
        {(props) => (
          <Input
            {...props}
            lang={locale}
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
          />
        )}
      </FormField>

      <div>
        <p className="text-espresso mb-2 text-sm font-medium">
          {t("attendingLabel")} <span className="text-wine">*</span>
        </p>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              ["YES", t("attendingYes")],
              ["MAYBE", t("attendingMaybe")],
              ["NO", t("attendingNo")],
            ] as const
          ).map(([val, label]) => {
            const active = attending === val;
            return (
              <button
                key={val}
                type="button"
                onClick={() => setAttending(val)}
                aria-pressed={active}
                className={cn(
                  "focus-visible:ring-wine min-h-11 cursor-pointer rounded-sm border px-1 py-2 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none sm:px-4",
                  val === "YES"
                    ? active
                      ? "border-wine bg-wine text-ivory ring-wine/40 ring-2 ring-offset-1"
                      : "border-wine bg-wine text-ivory hover:bg-wine/90"
                    : val === "NO"
                      ? active
                        ? "border-espresso bg-espresso/10 text-espresso font-semibold"
                        : "border-espresso bg-ivory text-espresso hover:bg-espresso/5"
                      : active
                        ? "border-espresso bg-espresso/10 text-espresso font-semibold"
                        : "border-espresso/55 bg-ivory text-espresso hover:border-espresso"
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {attending !== "NO" && (
          <FormField id="rsvp-party" label={t("partySize")}>
            {(props) => (
              <Input
                {...props}
                type="number"
                min={1}
                max={20}
                value={partySize}
                onChange={(e) => setPartySize(Number(e.target.value))}
              />
            )}
          </FormField>
        )}

        <FormField id="rsvp-phone" label={t("phoneOptional")}>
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
          id="rsvp-email"
          label={t("emailOptional")}
          error={
            fieldErrors.email ? tForms("validation.invalidEmail") : undefined
          }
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
      </div>

      <FormField id="rsvp-message" label={t("messageOptional")}>
        {(props) => (
          <Textarea
            {...props}
            lang={locale}
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        )}
      </FormField>

      <TurnstileWidget
        siteKey={turnstileSiteKey ?? ""}
        onVerify={setTurnstileToken}
      />

      <p className="text-dark-espresso-muted text-xs">{t("privacyNotice")}</p>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        disabled={submitting}
      >
        {submitting ? tForms("submitting") : t("submitRsvp")}
      </Button>
    </form>
  );
}
