"use client";

import * as React from "react";
import Script from "next/script";
import { useTranslations } from "next-intl";
import { getStoredConsent, setStoredConsent } from "@/lib/analytics";
import { Link } from "@/modules/i18n/navigation";

export const OPEN_CONSENT_EVENT = "sephelia-consent-open";

function subscribeConsent(callback: () => void) {
  window.addEventListener("sephelia-consent-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("sephelia-consent-change", callback);
    window.removeEventListener("storage", callback);
  };
}

/**
 * Asks for permission before Google Analytics is loaded. Without a GA4 ID the
 * website sets no optional cookies, so there is nothing to ask.
 */
export function CookieConsentAndAnalytics({ ga4Id }: { ga4Id: string }) {
  const t = useTranslations("consent");
  const consent = React.useSyncExternalStore(
    subscribeConsent,
    getStoredConsent,
    // The server cannot know the choice, so nothing is rendered until hydration.
    () => "denied" as const
  );
  const [reopened, setReopened] = React.useState(false);

  React.useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(OPEN_CONSENT_EVENT, open);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, open);
  }, []);

  if (!ga4Id) return null;

  const choose = (choice: "granted" | "denied") => {
    const wasGranted = consent === "granted";
    setStoredConsent(choice);
    setReopened(false);
    // Analytics that is already running can only be stopped by a fresh load.
    if (wasGranted && choice === "denied") window.location.reload();
  };

  return (
    <>
      {(consent === "unknown" || reopened) && (
        <section
          aria-label={t("title")}
          className="border-antique-gold/60 bg-warm-ivory text-dark-espresso fixed inset-x-3 bottom-3 z-50 rounded-xl border p-5 shadow-lg sm:right-auto sm:left-5 sm:max-w-md"
        >
          <h2 className="font-serif text-lg font-medium">{t("title")}</h2>
          <p className="text-dark-espresso-muted mt-1 text-sm leading-relaxed">
            {t("body")}{" "}
            <Link
              href="/privacy"
              className="text-royal-wine underline underline-offset-4"
            >
              {t("privacyLink")}
            </Link>
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => choose("granted")}
              className="border-royal-wine text-royal-wine hover:bg-royal-wine hover:text-warm-ivory inline-flex min-h-11 cursor-pointer items-center rounded-md border px-5 text-sm font-medium transition-colors"
            >
              {t("accept")}
            </button>
            <button
              type="button"
              onClick={() => choose("denied")}
              className="border-royal-wine text-royal-wine hover:bg-royal-wine hover:text-warm-ivory inline-flex min-h-11 cursor-pointer items-center rounded-md border px-5 text-sm font-medium transition-colors"
            >
              {t("decline")}
            </button>
          </div>
        </section>
      )}
      {consent === "granted" && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
            strategy="afterInteractive"
          />
          <Script id="sephelia-ga4-init" strategy="afterInteractive">
            {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', '${ga4Id}', { anonymize_ip: true });
        `}
          </Script>
        </>
      )}
    </>
  );
}

/** Footer button that lets visitors change their earlier choice. */
export function CookieSettingsButton({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
    >
      {label}
    </button>
  );
}
