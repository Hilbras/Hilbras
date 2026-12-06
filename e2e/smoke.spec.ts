import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

async function expectNoHorizontalOverflow(page: import("@playwright/test").Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
}

test("home renders the content and has no console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  const response = await page.goto("/", { waitUntil: "networkidle" });
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toContainText("Build. Connect. Create.");
  await expect(page.locator("article")).toHaveCount(5);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
  await expectNoHorizontalOverflow(page);
  expect(errors).toEqual([]);
});

test("the design tokens survive the build", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });

  const pill = page.locator("[data-status]").first();
  await expect(pill).toBeVisible();
  expect(await pill.evaluate((element) => getComputedStyle(element).fontSize)).toBe("10px");

  const goldTile = page.locator(".bg-gold-soft").first();
  const background = await goldTile.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  expect(background).not.toBe("rgba(0, 0, 0, 0)");

  const bodyFont = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  expect(bodyFont).toContain("Geist");
});

test("theme toggle changes the theme", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const html = page.locator("html");
  const before = await html.getAttribute("data-theme");
  await page.locator("[data-theme-toggle]").click();
  await expect(html).not.toHaveAttribute("data-theme", before ?? "dark");
});

test("mobile navigation opens and closes", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/", { waitUntil: "networkidle" });
  await expectNoHorizontalOverflow(page);

  const panel = page.locator("[data-nav-mobile]");
  await expect(panel).toHaveAttribute("data-state", "closed");
  await page.locator("[data-nav-mobile-toggle]").click();
  await expect(panel).toHaveAttribute("data-state", "open");
  await expect(page.locator("[data-nav-mobile-toggle]")).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(panel).toHaveAttribute("data-state", "closed");
});

test("product page has its own metadata, install block and related links", async ({ page }) => {
  const response = await page.goto("/products/sdk/", { waitUntil: "networkidle" });
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveText("Hilbras SDK");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://www.hilbras.com/products/sdk/",
  );
  await expect(page.locator("body")).toContainText("npm install @hilbras/sdk");
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
  await expect(page.locator("#related article")).toHaveCount(3);
});

test("products index has one h1 and its own canonical", async ({ page }) => {
  await page.goto("/products/", { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toContainText("Everything in the ecosystem");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://www.hilbras.com/products/",
  );
});

test("Remembra uses the corrected identity and package", async ({ page }) => {
  const response = await page.goto("/products/remembra/", { waitUntil: "networkidle" });
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveText("Remembra");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://www.hilbras.com/products/remembra/",
  );
  await expect(page.locator("body")).toContainText("npm install -g @hilbras/remembra");
  await expect(page.locator("body")).toContainText("Thirteen MCP tools");
});

test("OmniCloud shows the Docker install and no npm package", async ({ page }) => {
  await page.goto("/products/omnicloud/", { waitUntil: "networkidle" });
  await expect(page.locator("body")).toContainText("docker compose up -d");
  await expect(page.locator("body")).toContainText("copy .env.example to .env");
  await expect(page.locator("body")).not.toContainText("npm package");
});

test("product pages use the project's own logo where one exists", async ({ page }) => {
  for (const [id, hasLogo] of [
    ["omnihilbras", true],
    ["omnicode", true],
    ["omnicloud", true],
    ["sdk", false],
    ["remembra", false],
  ] as const) {
    await page.goto(`/products/${id}/`, { waitUntil: "networkidle" });
    const logo = page.locator("#product-intro img");
    if (hasLogo) {
      await expect(logo).toHaveAttribute("src", `/logos/${id}.svg`);
    } else {
      await expect(logo).toHaveCount(0);
    }
  }
});

test("privacy and terms pages are published and linked", async ({ page }) => {
  for (const [path, heading] of [
    ["/privacy/", "Privacy policy"],
    ["/terms/", "Terms of use"],
  ] as const) {
    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveText(heading);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `https://www.hilbras.com${path}`,
    );
  }

  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator('footer a[href="/privacy/"]')).toHaveCount(1);
  await expect(page.locator('footer a[href="/terms/"]')).toHaveCount(1);
});

test("Google sign-in page is public and linked from the footer", async ({ page }) => {
  const response = await page.goto("/google/", { waitUntil: "networkidle" });
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toContainText("Google sign-in");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://www.hilbras.com/google/",
  );
  await expect(page.locator("body")).toContainText("openid");
  await expect(page.locator("body")).toContainText("profile");

  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator('footer a[href="/google/"]')).toHaveCount(1);
});

test("unknown routes return the 404 page", async ({ page }) => {
  const response = await page.goto("/not-a-product/", { waitUntil: "networkidle" });
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1")).toContainText("not part of the ecosystem");
});

test("home passes an axe scan", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  const blocking = results.violations.filter(
    (violation) => violation.impact === "serious" || violation.impact === "critical",
  );
  expect(blocking).toEqual([]);
});

test("product page passes an axe scan", async ({ page }) => {
  await page.goto("/products/omnicode/", { waitUntil: "networkidle" });
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  const blocking = results.violations.filter(
    (violation) => violation.impact === "serious" || violation.impact === "critical",
  );
  expect(blocking).toEqual([]);
});
