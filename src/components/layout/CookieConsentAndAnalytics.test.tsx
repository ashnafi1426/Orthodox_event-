import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import en from "../../../messages/en.json";
import { getStoredConsent } from "@/lib/analytics";

vi.mock("@/modules/i18n/navigation", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));

import {
  CookieConsentAndAnalytics,
  CookieSettingsButton,
} from "./CookieConsentAndAnalytics";

const view = (ga4Id: string) =>
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <CookieConsentAndAnalytics ga4Id={ga4Id} />
      <CookieSettingsButton label="Cookie Settings" />
    </NextIntlClientProvider>
  );
const banner = () =>
  screen.queryByRole("region", { name: "Cookie Preferences" });

describe("Cookie consent", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it("asks only when Google Analytics is configured", () => {
    view("");
    expect(banner()).toBeNull();
  });

  it("stores the choice and can be opened again", () => {
    view("G-TEST12345");
    expect(banner()).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Decline" }));
    expect(getStoredConsent()).toBe("denied");
    expect(banner()).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Cookie Settings" }));
    expect(banner()).not.toBeNull();
  });
});
