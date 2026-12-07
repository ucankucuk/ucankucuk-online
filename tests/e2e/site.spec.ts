import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  { path: "/", lang: "en", career: "Career architecture", switchTo: "/tr/" },
  { path: "/tr/", lang: "tr", career: "Kariyer mimarisi", switchTo: "/" },
];

for (const p of pages) {
  test.describe(`home ${p.path}`, () => {
    test("renders localized content and SEO tags", async ({ page }) => {
      await page.goto(p.path);
      await expect(page.locator("html")).toHaveAttribute("lang", p.lang);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Utku Can\s*Küçük/);
      await expect(page.getByRole("heading", { level: 2, name: p.career })).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute(
        "href",
        "https://ucankucuk.com/",
      );
    });

    test("language link goes to the other locale", async ({ page }) => {
      await page.goto(p.path);
      await page.locator(`header a[href="${p.switchTo}"]`).click();
      await expect(page).toHaveURL(new RegExp(`${p.switchTo}$`));
    });

    test("has no detectable accessibility violations (WCAG 2.2 AA)", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(p.path);
      await expect(page.locator(".consent")).toBeVisible();
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations).toEqual([]);
    });

    test("shows no phone or email and loads nothing third-party before consent", async ({
      page,
    }) => {
      const external: string[] = [];
      page.on("request", (r) => {
        if (new URL(r.url()).hostname !== "localhost") external.push(r.url());
      });
      await page.goto(p.path);
      await page.waitForLoadState("networkidle");
      await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
      await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
      expect(external).toEqual([]);
    });
  });
}

test("employer dialog opens from the map and closes with Escape", async ({ page }) => {
  await page.goto("/");
  await page.locator(".mod", { hasText: "Finartz" }).click();
  const dialog = page.locator("#emp-dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { level: 3 })).toHaveText("Finartz");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("dialog project link scrolls to the opened project", async ({ page }) => {
  await page.goto("/");
  await page.locator(".mod", { hasText: "Finartz" }).click();
  await page.locator("#emp-dialog .plinks a").first().click();
  await expect(page.locator("#emp-dialog")).toBeHidden();
  await expect(page.locator(".proj.is-open")).toHaveCount(1);
});

test("list view and filters work", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "List", exact: true }).click();
  await expect(page.locator(".emp-row")).toHaveCount(9);
  const count = page.locator(".filters output");
  await expect(count).toHaveText("17 of 17 projects");
  await page.getByLabel("Technology").selectOption("Spring Batch");
  await expect(count).not.toHaveText("17 of 17 projects");
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(count).toHaveText("17 of 17 projects");
});

test("project details expand", async ({ page }) => {
  await page.goto("/");
  const toggle = page.locator(".proj-toggle").first();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
});

test("consent banner: decline hides it and keeps analytics off", async ({ page }) => {
  const external: string[] = [];
  page.on("request", (r) => {
    if (new URL(r.url()).hostname !== "localhost") external.push(r.url());
  });
  await page.goto("/");
  const banner = page.locator(".consent");
  await expect(banner).toBeVisible();
  await banner.getByRole("button", { name: "Decline" }).click();
  await expect(banner).toBeHidden();
  await page.reload();
  await expect(banner).toBeHidden();
  expect(external).toEqual([]);
});

test("privacy notice opens from the footer", async ({ page }) => {
  await page.goto("/tr/");
  await page.locator("footer").getByRole("link", { name: "Gizlilik" }).click();
  await expect(page.locator("#priv-dialog")).toBeVisible();
  await expect(page.locator("#priv-title")).toHaveText("Gizlilik ve çerezler");
});

test("contact form shows an error under each empty field", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Send message" }).click();
  for (const [label, text] of [
    ["Your name", "Please enter your name."],
    ["Email", "Please enter your email address."],
    ["Message", "Please write your message."],
  ]) {
    const field = page.getByLabel(label, { exact: true });
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription(text);
  }
  await expect(page.getByLabel("Your name", { exact: true })).toBeFocused();
  await expect(page.locator("[data-form-status]")).toHaveText(
    "Please correct the highlighted fields.",
  );
});

test("contact form rejects an invalid email in Turkish", async ({ page }) => {
  await page.goto("/tr/");
  const email = page.getByLabel("E-posta", { exact: true });
  await email.fill("ad@ornek");
  await page.getByRole("button", { name: "Mesajı gönder" }).click();
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#cf-email-err")).toHaveText(/geçerli bir e-posta/);
  await email.fill("ad@ornek.com");
  await expect(email).not.toHaveAttribute("aria-invalid");
  await expect(page.locator("#cf-email-err")).toBeHidden();
});

test("contact form shows a confirmation after sending", async ({ page }) => {
  await page.route("https://api.web3forms.com/submit", (route) =>
    route.fulfill({ json: { success: true } }),
  );
  await page.goto("/");
  await page.getByLabel("Your name", { exact: true }).fill("Test Person");
  await page.getByLabel("Email", { exact: true }).fill("test@example.com");
  await page.getByLabel("Message", { exact: true }).fill("Hello");
  await page.waitForTimeout(3100); // the form ignores submissions faster than 3 s
  await page.getByRole("button", { name: "Send message" }).click();
  const box = page.locator("[data-form-status]");
  await expect(box).toBeVisible();
  await expect(box).toHaveAttribute("data-kind", "ok");
  await expect(box).toHaveText(/your message was sent/);
  await expect(page.getByLabel("Message", { exact: true })).toHaveValue("");
});

test("contact form reports a failed send", async ({ page }) => {
  await page.route("https://api.web3forms.com/submit", (route) =>
    route.fulfill({ status: 500, json: { success: false } }),
  );
  await page.goto("/");
  await page.getByLabel("Your name", { exact: true }).fill("Test Person");
  await page.getByLabel("Email", { exact: true }).fill("test@example.com");
  await page.getByLabel("Message", { exact: true }).fill("Hello");
  await page.waitForTimeout(3100);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator("[data-form-status]")).toHaveAttribute("data-kind", "err");
});

test("reduced motion shows the hero without animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".hero h1")).toHaveCSS("opacity", "1");
});
