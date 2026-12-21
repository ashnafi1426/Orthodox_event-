export type AnalyticsEventName =
  | "inquiry_submitted"
  | "whatsapp_click"
  | "rsvp_submitted"
  | "invitation_view"
  | "cta_click";

export const CONSENT_STORAGE_KEY = "sephelia_cookie_consent";

export function getStoredConsent(): "granted" | "denied" | "unknown" {
  if (typeof window === "undefined") return "unknown";
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === "granted" || val === "denied") return val;
  } catch {
    // ignore storage errors
  }
  return "unknown";
}

export function setStoredConsent(choice: "granted" | "denied"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    // ignore
  }
  document.cookie = `${CONSENT_STORAGE_KEY}=${choice}; path=/; max-age=31536000; SameSite=Lax`;
  window.dispatchEvent(new Event("sephelia-consent-change"));
}

export function hasAnalyticsConsent(): boolean {
  return getStoredConsent() === "granted";
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Emits a GA4 event ONLY if the visitor has explicitly granted cookie consent.
 */
export function trackEvent(
  event: AnalyticsEventName,
  params?: Record<string, string | number | boolean>
): void {
  if (!hasAnalyticsConsent()) return;
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }
  window.gtag("event", event, params ?? {});
}
