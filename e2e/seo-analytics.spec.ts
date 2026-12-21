import { expect, test } from "@playwright/test";

test.describe("SEO & Cookie Consent", () => {
  test("Cookie consent banner blocks analytics before consent and remembers choice", async ({
    page,
  }) => {
    await page.goto("/en");

    // No GA4 script before consent
    const gaScriptsBefore = await page
      .locator('script[src*="googletagmanager.com/gtag/js"]')
      .count();
    expect(gaScriptsBefore).toBe(0);

    // Cookie consent banner visible
    const banner = page.getByRole("region", { name: /Cookie Preferences/i });
    await expect(banner).toBeVisible();

    await banner.getByRole("button", { name: /Accept Analytics/i }).click();
    await expect(banner).toBeHidden();

    // Persists across reload
    await page.reload();
    await expect(banner).toBeHidden();
  });

  test("Homepage emits hreflang alternates including x-default", async ({
    page,
  }) => {
    await page.goto("/en");
    await expect(
      page.locator('link[rel="alternate"][hreflang="en"]')
    ).toHaveCount(1);
    await expect(
      page.locator('link[rel="alternate"][hreflang="am"]')
    ).toHaveCount(1);
    await expect(
      page.locator('link[rel="alternate"][hreflang="om"]')
    ).toHaveCount(1);
    await expect(
      page.locator('link[rel="alternate"][hreflang="x-default"]')
    ).toHaveCount(1);
  });

  test("Unknown localized route renders custom 404 page", async ({ page }) => {
    const res = await page.goto("/en/this-route-does-not-exist-404");
    expect(res?.status()).toBe(404);
    await expect(page.getByText("404")).toBeVisible();
  });
});
