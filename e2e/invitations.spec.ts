import { expect, test } from "@playwright/test";

test.describe("Digital Invitations platform", () => {
  test("Catalog shows category filters, language badges, and filters by category", async ({
    page,
  }) => {
    await page.goto("/en/invitations");
    await expect(
      page.getByRole("heading", { level: 1, name: /Digital Invitations/i })
    ).toBeVisible();

    await expect(
      page.getByRole("link", { name: /Orthodox Wedding \(Teklil\)/i })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Baptism & Christening/i })
    ).toBeVisible();

    await expect(page.getByText("Teklil Royal Ivory Suite")).toBeVisible();
    await expect(page.locator("main").getByText("አማርኛ").first()).toBeVisible();

    await page.getByRole("link", { name: /Baptism & Christening/i }).click();
    await expect(page).toHaveURL(
      /\/en\/invitations\?category=baptism-christening/
    );
    await expect(page.getByText("Grace Christening Suite")).toBeVisible();
  });

  test("Template detail switches live preview language and renders order form", async ({
    page,
  }) => {
    await page.goto("/en/invitations/teklil-royal-ivory");
    await page.waitForLoadState("networkidle");
    await expect(
      page.getByRole("heading", { level: 1, name: /Teklil Royal Ivory Suite/i })
    ).toBeVisible();

    await expect(page.getByText(/Dawit & Sara/i)).toBeVisible();

    await page
      .getByRole("group", { name: /Preview language/i })
      .getByRole("button", { name: "አማርኛ" })
      .click();
    await expect(page.getByText(/ዳዊት እና ሳራ/)).toBeVisible();

    await expect(
      page.getByRole("button", { name: /Request This Design/i })
    ).toBeVisible();
  });
});
