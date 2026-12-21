import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Homepage (/en)", () => {
  test("renders all core sections, CTAs, JSON-LD, no horizontal overflow, and passes axe accessibility", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/en");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Celebrating Faith\. Honoring Heritage\. Creating Memories\./i,
      })
    ).toBeVisible();

    const servicesLink = page.getByRole("link", {
      name: "Explore Our Services",
    });
    await expect(servicesLink).toHaveAttribute("href", "/en/services");

    const consultLinks = page.getByRole("link", {
      name: "Request a Consultation",
    });
    expect(await consultLinks.count()).toBeGreaterThanOrEqual(2);
    await expect(consultLinks.first()).toHaveAttribute(
      "href",
      "/en/contact#consultation"
    );

    await expect(
      page.getByRole("link", { name: "Explore Digital Invitations" })
    ).toHaveAttribute("href", "/en/invitations");

    await expect(
      page.getByRole("link", { name: "View Full Portfolio" })
    ).toHaveAttribute("href", "/en/portfolio");

    // Verify JSON-LD structured data is present
    const jsonLdText = await page
      .locator('script[type="application/ld+json"]')
      .textContent();
    expect(jsonLdText).toContain("SEPHÉLIA Orthodox Events");

    // Verify zero horizontal overflow at desktop and mobile (360px)
    const desktopOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(desktopOverflow).toBe(false);

    await page.setViewportSize({ width: 360, height: 740 });
    const mobileOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(mobileOverflow).toBe(false);

    // Run axe-core WCAG 2 AA accessibility scan
    await page.setViewportSize({ width: 1280, height: 800 });
    const axeResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();

    expect(axeResults.violations).toEqual([]);
  });
});
