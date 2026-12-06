import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  { path: "/", lang: "en", heading: /still being soldered/i, switchTo: "/tr/" },
  { path: "/tr/", lang: "tr", heading: /hâlâ lehimleniyor/i, switchTo: "/" },
];

for (const p of pages) {
  test.describe(`coming soon ${p.path}`, () => {
    test("renders localized content and SEO tags", async ({ page }) => {
      await page.goto(p.path);
      await expect(page.locator("html")).toHaveAttribute("lang", p.lang);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.heading);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
      await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute(
        "href",
        "https://ucankucuk.com/",
      );
      await expect(page.getByRole("img")).toHaveCount(1);
    });

    test("language switch goes to the other locale", async ({ page }) => {
      await page.goto(p.path);
      await page.locator(`a[href="${p.switchTo}"]`).click();
      await expect(page).toHaveURL(new RegExp(`${p.switchTo}$`));
    });

    test("has no detectable accessibility violations (WCAG 2.2 AA)", async ({ page }) => {
      await page.goto(p.path);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations).toEqual([]);
    });

    test("contains no phone link and loads no third-party script", async ({ page }) => {
      const external: string[] = [];
      page.on("request", (r) => {
        const u = new URL(r.url());
        if (u.hostname !== "localhost") external.push(u.href);
      });
      await page.goto(p.path);
      await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
      expect(external).toEqual([]);
    });
  });
}

test("reduced motion stops the animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const name = await page.locator(".draw").evaluate((el) => getComputedStyle(el).animationName);
  expect(name).toBe("none");
});
