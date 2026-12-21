import { expect, test } from "@playwright/test";

const VIEWPORTS = [360, 390, 768, 1024, 1440] as const;

test.describe("Phase 5 Acceptance Criteria", () => {
  test("Responsive viewports (360..1440) have zero horizontal overflow and capture baselines", async ({
    page,
  }) => {
    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/en");
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
      );
      expect(overflow).toBe(false);
      await page.screenshot({
        path: `test-results/baselines/home-${width}.png`,
        fullPage: false,
      });
    }
  });

  test("Request a Consultation CTA works in both desktop header and mobile menu", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/en");
    await expect(
      page.getByRole("link", { name: "Request a Consultation" }).first()
    ).toHaveAttribute("href", "/en/contact#consultation");

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/en");
    await page.getByRole("button", { name: /Open navigation menu/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole("link", { name: "Request a Consultation" })
    ).toHaveAttribute("href", "/en/contact#consultation");
  });

  test("Unpublished/missing portfolio, service, and invitation return 404", async ({
    page,
  }) => {
    await page.goto("/en/portfolio/unpermitted-nonexistent-999");
    await expect(page.getByText(/Page Not Found|404/i).first()).toBeVisible();

    await page.goto(
      "/en/services/orthodox-weddings/unpublished-nonexistent-999"
    );
    await expect(page.getByText(/Page Not Found|404/i).first()).toBeVisible();

    await page.goto("/en/invite/draft-nonexistent-999");
    await expect(page.getByText(/Page Not Found|404/i).first()).toBeVisible();
  });

  test("sitemap.xml and robots.txt expose public routes and disallow /admin, /api, /invite", async ({
    request,
  }) => {
    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    const robotsTxt = await robotsRes.text();
    expect(robotsTxt).toContain("Disallow: /admin");
    expect(robotsTxt).toContain("Disallow: /api");
    expect(robotsTxt).toContain("Disallow: /invite");

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const xml = await sitemapRes.text();
    expect(xml).toContain("/en/weddings");
    expect(xml).toContain("/am/services");
    expect(xml).not.toContain("/admin");
    expect(xml).not.toContain("/invite/");
  });
});
