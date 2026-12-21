import { expect, test } from "@playwright/test";

test.describe("Portfolio routes", () => {
  test("renders /en/portfolio with URL-based category filters and returns 404 for unpermitted/missing project", async ({
    page,
  }) => {
    await page.goto("/en/portfolio");
    await expect(
      page.getByRole("heading", { level: 1, name: "Our Portfolio" })
    ).toBeVisible();

    await page.getByRole("link", { name: "Orthodox Weddings" }).click();
    await expect(page).toHaveURL(/\/en\/portfolio\?category=ORTHODOX_WEDDING$/);

    await page.goto("/en/portfolio/unpermitted-or-missing-project");
    await expect(
      page.getByRole("heading", { level: 1, name: /Page Not Found/i })
    ).toBeVisible();
  });
});
