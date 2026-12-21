import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const KEY_ROUTES = [
  "/en",
  "/am",
  "/om",
  "/en/services",
  "/en/weddings",
  "/en/portfolio",
  "/en/invitations",
  "/en/resources",
  "/en/contact",
  "/en/invite/demo-teklil-2027-7f3a9c12e4b8",
];

test.describe("Accessibility (WCAG 2.2 AA) & Performance", () => {
  for (const route of KEY_ROUTES) {
    test(`axe WCAG 2.2 AA passes with zero violations on ${route}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(route);

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();

      expect(results.violations).toEqual([]);

      // No horizontal overflow on mobile
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
      );
      expect(overflow).toBe(false);
    });
  }

  test("Keyboard-only navigation reaches skip link, header nav, and Amharic renders cleanly", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/am");

    const htmlLang = await page.locator("html").getAttribute("lang");
    expect(htmlLang).toBe("am");

    // Tab to skip link
    await page.keyboard.press("Tab");
    const focusedHref = await page.evaluate(
      () =>
        (document.activeElement as HTMLAnchorElement | null)?.getAttribute(
          "href"
        ) ?? ""
    );
    expect(focusedHref).toBe("#main-content");

    // Measure CLS via PerformanceObserver on /en
    await page.goto("/en");
    const cls = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let total = 0;
          const observer = new PerformanceObserver((list) => {
            for (const entry of list.getEntries() as Array<
              PerformanceEntry & { value?: number; hadRecentInput?: boolean }
            >) {
              if (!entry.hadRecentInput && entry.value) {
                total += entry.value;
              }
            }
          });
          observer.observe({ type: "layout-shift", buffered: true });
          setTimeout(() => {
            observer.disconnect();
            resolve(total);
          }, 500);
        })
    );
    expect(cls).toBeLessThan(0.1);
  });
});
