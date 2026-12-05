import { expect, test } from "@playwright/test";

async function warmPage(page: import("@playwright/test").Page) {
  await page.evaluate(async () => {
    const step = 600;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    window.scrollTo(0, 0);
  });
}

const widths = [320, 375, 768, 1440];

for (const width of widths) {
  test(`home layout holds at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);

    await expect(page.locator("main > section")).toHaveCount(10);
    await expect(page.locator("header")).toBeVisible();
    await expect(page.locator("footer")).toBeVisible();

    const headingSize = await page
      .locator("h1")
      .evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));
    expect(headingSize).toBeGreaterThanOrEqual(40);

    await warmPage(page);
    await page.screenshot({ path: testInfo.outputPath(`home-${width}.png`), fullPage: true });
  });
}

test("both themes render at desktop and mobile widths", async ({ page }, testInfo) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    for (const theme of ["light", "dark"] as const) {
      await page.evaluate((nextTheme) => {
        document.documentElement.dataset.theme = nextTheme;
        localStorage.setItem("hilbras-theme", nextTheme);
      }, theme);
      await page.waitForTimeout(80);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${theme}@${width}`).toBeLessThanOrEqual(1);

      const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      expect(background).not.toBe("rgba(0, 0, 0, 0)");

      await warmPage(page);
      await page.screenshot({
        path: testInfo.outputPath(`home-${width}-${theme}.png`),
        fullPage: true,
      });
    }
  }
});

test("product page holds at mobile width", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/products/omnicloud/", { waitUntil: "networkidle" });

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
  await expect(page.locator("h1")).toHaveText("OmniCloud");
  await expect(page.locator("footer")).toBeVisible();

  await warmPage(page);
  await page.screenshot({ path: testInfo.outputPath("product-375.png"), fullPage: true });
});
