import { expect, test } from "@playwright/test";

test.describe("Private client invitations", () => {
  test("Published demo invitation renders noindex, share bar, ICS link, and RSVP form", async ({
    page,
  }) => {
    await page.goto("/en/invite/demo-teklil-2027-7f3a9c12e4b8");
    await expect(
      page.getByRole("heading", { level: 2, name: /Dawit & Sara/i })
    ).toBeVisible();

    const robots = await page
      .locator('meta[name="robots"]')
      .getAttribute("content");
    expect(robots).toContain("noindex");

    await expect(
      page.getByRole("link", { name: /Add to Calendar/i })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Share via WhatsApp/i })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Confirm RSVP/i })
    ).toBeVisible();
    await expect(page.getByText(/Privacy notice/i)).toBeVisible();
  });
});
