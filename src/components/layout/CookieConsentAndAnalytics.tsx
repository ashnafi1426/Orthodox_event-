"use client";

import * as React from "react";
import Script from "next/script";
import { getStoredConsent, setStoredConsent } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";

export interface CookieConsentProps {
  ga4Id?: string;
  locale: string;
}

const BANNER_COPY: Record<
  string,
  { title: string; body: string; accept: string; decline: string }
> = {
  en: {
    title: "Cookie Preferences",
    body: "We use privacy-respecting analytics only with your consent to understand how visitors explore SEPHÉLIA.",
    accept: "Accept Analytics",
    decline: "Decline",
  },
  am: {
    title: "የኩኪ ምርጫዎች",
    body: "ጎብኚዎች ድረ-ገጹን እንዴት እንደሚጠቀሙ ለመረዳት የግላዊነት ጥበቃ ያለው ትንታኔ የምንጠቀመው በእርስዎ ፈቃድ ብቻ ነው።",
    accept: "ፍቀድ",
    decline: "አትፍቀድ",
  },
  om: {
    title: "Filannoo Kuukii",
    body: "Xiinxala kabaja dhuunfaa qabu kan fayyadamnu eeyyama keessaniin qofa.",
    accept: "Eeyyami",
    decline: "Didi",
  },
};

function subscribeConsent(callback: () => void) {
  window.addEventListener("sephelia-consent-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("sephelia-consent-change", callback);
    window.removeEventListener("storage", callback);
  };
}

export function CookieConsentAndAnalytics({
  ga4Id,
  locale,
}: CookieConsentProps) {
  const consent = React.useSyncExternalStore(
    subscribeConsent,
    getStoredConsent,
    () => "denied" as const
  );

  const copy =
    locale === "am"
      ? BANNER_COPY.am!
      : locale === "om"
        ? BANNER_COPY.om!
        : BANNER_COPY.en!;
  const shouldLoadGa4 = consent === "granted" && Boolean(ga4Id?.trim());

  return (
    <>
      {shouldLoadGa4 && (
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

      {consent === "unknown" && (
        <aside
          role="region"
          aria-label={copy.title}
          className="border-antique-gold/60 bg-dark-espresso text-warm-ivory fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-2xl rounded-sm border p-5 shadow-lg"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-antique-gold text-sm font-semibold">
                {copy.title}
              </p>
              <p className="text-warm-ivory/85 text-xs leading-relaxed">
                {copy.body}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={() => setStoredConsent("denied")}
                className="border-warm-ivory/30 text-warm-ivory hover:bg-warm-ivory/10 border"
              >
                {copy.decline}
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => setStoredConsent("granted")}
              >
                {copy.accept}
              </Button>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
