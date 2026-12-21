import { expect, test } from "@playwright/test";

test.describe("Multilingual system (en, am, om)", () => {
  test("redirects / to /en and renders hreflang alternates", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);

    const html = page.locator("html");
    await expect(html).toHaveAttribute("lang", "en");
    await expect(html).toHaveAttribute("dir", "ltr");

    await expect(
      page.locator('head link[rel="alternate"][hreflang="en"]')
    ).toHaveAttribute("href", /\/en$/);
    await expect(
      page.locator('head link[rel="alternate"][hreflang="am"]')
    ).toHaveAttribute("href", /\/am$/);
    await expect(
      page.locator('head link[rel="alternate"][hreflang="om"]')
    ).toHaveAttribute("href", /\/om$/);
    await expect(
      page.locator('head link[rel="alternate"][hreflang="x-default"]')
    ).toHaveAttribute("href", /\/en$/);
  });

  test("switching language preserves path and query, persists cookie, and loads Amharic font", async ({
    page,
    context,
  }) => {
    await page.goto("/en/design-system?section=tokens");

    const desktopSwitcher = page.getByRole("group", {
      name: /Select language/i,
    });
    if (await desktopSwitcher.isVisible()) {
      const amOption = desktopSwitcher.getByText("አማርኛ");
      if (!(await amOption.isVisible())) {
        await desktopSwitcher.getByRole("button").first().click();
      }
      await desktopSwitcher.getByText("አማርኛ").click();
    } else {
      await page.getByRole("button", { name: /Open navigation menu/i }).click();
      await page
        .getByRole("dialog")
        .getByRole("group", { name: /Select language/i })
        .getByRole("button", { name: "አማርኛ" })
        .click();
    }

    await expect(page).toHaveURL(/\/am\/design-system\?section=tokens$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "am");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");

    const cookies = await context.cookies();
    const localeCookie = cookies.find((c) => c.name === "NEXT_LOCALE");
    expect(localeCookie?.value).toBe("am");

    const fontCheck = await page.evaluate(async () => {
      await document.fonts.ready;
      const bodyFont = getComputedStyle(document.body).fontFamily;
      const heading = document.querySelector("h1");
      const headingFont = heading ? getComputedStyle(heading).fontFamily : "";
      const loadedFamilies = Array.from(document.fonts)
        .filter((f) => f.status === "loaded")
        .map((f) => f.family);
      return { bodyFont, headingFont, loadedFamilies };
    });

    expect(fontCheck.bodyFont.toLowerCase()).toContain("noto sans ethiopic");
    expect(fontCheck.headingFont.toLowerCase()).toContain(
      "noto serif ethiopic"
    );
  });
});
