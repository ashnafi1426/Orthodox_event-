import { expect, test } from "@playwright/test";

test.describe("Admin security & indexing", () => {
  test("redirects unauthenticated access to /admin routes to /admin/login with noindex", async ({
    page,
  }) => {
    for (const path of ["/admin", "/admin/users", "/admin/portfolio"]) {
      const response = await page.goto(path);
      expect(response?.headers()["x-robots-tag"]).toContain("noindex");
      await expect(page).toHaveURL(/\/admin\/login$/);
    }
  });

  test("robots.txt excludes /admin and /api", async ({ request }) => {
    const res = await request.get("/robots.txt");
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toContain("Disallow: /admin");
    expect(body).toContain("Disallow: /api");
  });
});
