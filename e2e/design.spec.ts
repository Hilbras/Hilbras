import { expect, test } from "@playwright/test";

/**
 * Design regression guard.
 *
 * The rebuild is not allowed to change the rendered design. These snapshots
 * are the contract: same colours, typography, spacing, layout and section
 * order at the widths the project supports, in both themes.
 *
 * The decorative particle canvas is hidden because its positions are random;
 * everything else is compared with a 1% pixel tolerance.
 */
const widths = [320, 375, 768, 1440] as const;

async function prepare(page: import("@playwright/test").Page, theme: "light" | "dark", path = "/") {
  await page.addInitScript((value) => {
    localStorage.setItem("hilbras-theme", value);
  }, theme);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(path, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);

  // Random particle positions cannot be compared; the canvas is decorative.
  await page.addStyleTag({ content: "#particle-canvas { display: none !important; }" });

  // Warm every content-visibility section before the full-page capture.
  await page.evaluate(async () => {
    const step = 600;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(120);
}

for (const width of widths) {
  for (const theme of ["light", "dark"] as const) {
    test(`home ${width}px ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await prepare(page, theme);
      await expect(page).toHaveScreenshot(`home-${width}-${theme}.png`, {
        fullPage: true,
        animations: "disabled",
        caret: "hide",
        maxDiffPixelRatio: 0.01,
      });
    });
  }
}

const productIds = ["sdk", "omnihilbras", "remembra", "omnicode", "omnicloud"] as const;

for (const product of productIds) {
  for (const [width, theme] of [
    [375, "light"],
    [1440, "dark"],
  ] as const) {
    test(`product ${product} ${width}px ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await prepare(page, theme, `/products/${product}/`);
      await expect(page).toHaveScreenshot(`product-${product}-${width}-${theme}.png`, {
        fullPage: true,
        animations: "disabled",
        caret: "hide",
        maxDiffPixelRatio: 0.01,
      });
    });
  }
}

for (const [path, name] of [
  ["/products/", "products"],
  ["/not-a-product/", "404"],
] as const) {
  for (const [width, theme] of [
    [375, "light"],
    [1440, "dark"],
  ] as const) {
    test(`${name} page ${width}px ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await prepare(page, theme, path);
      await expect(page).toHaveScreenshot(`${name}-${width}-${theme}.png`, {
        fullPage: true,
        animations: "disabled",
        caret: "hide",
        maxDiffPixelRatio: 0.01,
      });
    });
  }
}

for (const [path, name] of [
  ["/privacy/", "privacy"],
  ["/terms/", "terms"],
  ["/google/", "google"],
] as const) {
  for (const [width, theme] of [
    [375, "light"],
    [1440, "dark"],
  ] as const) {
    test(`${name} page ${width}px ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await prepare(page, theme, path);
      await expect(page).toHaveScreenshot(`${name}-${width}-${theme}.png`, {
        fullPage: true,
        animations: "disabled",
        caret: "hide",
        maxDiffPixelRatio: 0.01,
      });
    });
  }
}
