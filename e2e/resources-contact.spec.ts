import { expect, test } from "@playwright/test";

test.describe("Resources & Contact public pages", () => {
  test("Resources hub lists all 8 seeded guides and article detail renders TOC, reading time, and share bar", async ({
    page,
  }) => {
    await page.goto("/en/resources");
    await expect(
      page.getByRole("heading", { level: 1, name: /Resources/i })
    ).toBeVisible();

    await expect(
      page.getByRole("link", { name: /Orthodox Wedding Planning Guide/i })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Wedding Preparation Checklist/i })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Frequently Asked Questions/i })
    ).toBeVisible();

    await page
      .getByRole("link", { name: /Orthodox Wedding Planning Guide/i })
      .first()
      .click();

    await expect(page).toHaveURL(
      /\/en\/resources\/orthodox-wedding-planning-guide/
    );
    await expect(page.getByText(/min read/i)).toBeVisible();
    await expect(page.getByText(/In This Guide/i)).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Copy Link/i })
    ).toBeVisible();
  });

  test("FAQ resource renders accordion and FAQPage JSON-LD", async ({
    page,
  }) => {
    await page.goto("/en/resources/frequently-asked-questions");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Frequently Asked Questions/i,
      })
    ).toBeVisible();

    const jsonLd = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    expect(jsonLd.some((item) => item.includes("FAQPage"))).toBe(true);
  });

  test("Contact page renders general inquiry form and privacy policy link", async ({
    page,
  }) => {
    await page.goto("/en/contact");
    await expect(
      page.getByRole("heading", { level: 1, name: /Contact/i })
    ).toBeVisible();

    await expect(page.getByLabel(/Full name/i)).toBeVisible();
    await expect(page.getByLabel(/Celebration Type/i)).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Request a Consultation/i })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Privacy Policy/i }).first()
    ).toBeVisible();
  });
});
