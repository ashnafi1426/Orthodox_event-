import { expect, test } from "@playwright/test";

test.describe("About, Services, and Orthodox Celebrations", () => {
  test("renders About Us with BreadcrumbList JSON-LD and all core sections", async ({
    page,
  }) => {
    await page.goto("/en/about");
    await expect(
      page.getByRole("heading", { level: 1, name: "Our Story" })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "The Meaning Behind SEPHÉLIA" })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Our Core Values" })
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Our Team" })).toBeVisible();

    const jsonLd = await page
      .locator('script[type="application/ld+json"]')
      .textContent();
    expect(jsonLd).toContain("BreadcrumbList");
  });

  test("renders Services overview, Service detail with FAQPage JSON-LD, and Orthodox Celebrations", async ({
    page,
  }) => {
    await page.goto("/en/services");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Planned with Faith and Care",
      })
    ).toBeVisible();

    await page
      .getByRole("link", { name: /Full Orthodox Wedding Planning/i })
      .click();
    await expect(page).toHaveURL(
      /\/en\/services\/orthodox-weddings\/full-orthodox-wedding-planning$/,
      { timeout: 15_000 }
    );

    const scripts = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    expect(scripts.some((s) => s.includes("BreadcrumbList"))).toBe(true);
    expect(scripts.some((s) => s.includes("FAQPage"))).toBe(true);

    await expect(
      page.getByRole("link", { name: "Request a Consultation" }).last()
    ).toHaveAttribute(
      "href",
      "/en/contact?service=full-orthodox-wedding-planning#consultation"
    );

    await page.goto("/en/orthodox-celebrations");
    await expect(
      page.getByRole("heading", { level: 1, name: "Orthodox Celebrations" })
    ).toBeVisible();
  });

  test("returns 404 for unpublished or non-existent service", async ({
    page,
  }) => {
    const res = await page.goto(
      "/en/services/orthodox-weddings/does-not-exist-service"
    );
    expect(res?.status()).toBe(404);
  });
});
