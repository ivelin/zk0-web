import { expect, test } from "@playwright/test";

test("homepage featured article, theme, newsletter, and get-zk0bot.sh", async ({
  page,
  request,
  isMobile,
}) => {
  await page.goto("/");
  await expect(page.locator("#featured-article")).toBeVisible();
  await expect(page.getByRole("link", { name: /Read the article/i })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Primary" }).getByText("Articles")).toBeVisible({
    visible: !isMobile,
  });

  await page.locator("#z-theme-toggle").click();
  const theme = await page.evaluate(() =>
    document.documentElement.getAttribute("data-theme"),
  );
  expect(theme === "dark" || theme === "light").toBeTruthy();

  await page.locator("#z-newsletter-email").fill("e2e@zk0.bot");
  await page.locator("#z-newsletter-form").evaluate((form) => {
    (form as HTMLFormElement).requestSubmit();
  });
  await expect(page.locator("#z-newsletter-status")).toContainText(/Check your email/i, {
    timeout: 10_000,
  });

  const script = await request.get("/get-zk0bot.sh");
  expect(script.status()).toBe(200);
  expect(script.headers()["content-type"]).toContain("text/plain");
  expect(await script.text()).toContain("#!/bin/bash");

  const bodyStyle = await page.evaluate(() => {
    const s = getComputedStyle(document.body);
    return { font: s.fontFamily, margin: s.margin };
  });
  expect(bodyStyle.font.startsWith("-apple-system")).toBeTruthy();
  expect(bodyStyle.margin).toBe("0px");

  const jsonLd = await page
    .locator('script[type="application/ld+json"]')
    .first()
    .textContent();
  expect(jsonLd).toContain('"@type":"Organization"');
  expect(jsonLd).toContain('"@type":"WebSite"');
  expect(jsonLd).toContain('"@type":"SoftwareSourceCode"');
});

test("architecture mermaid, full roadmap, and 375px overflow", async ({
  page,
}) => {
  const pageErrors: Error[] = [];
  page.on("pageerror", (err) => pageErrors.push(err));
  await page.goto("/docs/architecture/");
  await expect(page.locator(".mermaid svg")).toHaveCount(2, { timeout: 20_000 });
  const mermaidBlocks = page.locator(".mermaid");
  await expect(mermaidBlocks).toHaveCount(2);
  for (let i = 0; i < 2; i++) {
    const block = mermaidBlocks.nth(i);
    await expect(block.locator("svg")).toBeVisible();
    await expect(block.locator("svg .node").first()).toBeVisible();
    await expect(block).not.toContainText("Syntax error");
  }
  expect(pageErrors, pageErrors.map((e) => e.message).join("\n")).toHaveLength(0);
  await expect(page.locator("body")).not.toContainText("flowchart TD");

  await page.goto("/docs/roadmap/");
  await expect(page.locator("h1")).toContainText("Start slow");
  await expect(page.locator("h1")).toContainText("Compound");
  expect(await page.title()).toMatch(/Roadmap/i);
  expect(await page.content()).not.toContain("source: docs/ROADMAP.html");

  for (const path of ["/docs/installation/", "/docs/running/", "/archive/fl-era/"]) {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    expect(overflow, `${path} overflows at 375px`).toBeTruthy();
  }
});

test("confirm and unsubscribe pages expose POST forms only", async ({ page }) => {
  await page.goto("/newsletter/confirm/?token=abc");
  await expect(page.locator('form[method="POST"]')).toBeVisible();
  await expect(page.locator('input[name="token"]')).toHaveValue("abc");
  await page.goto("/newsletter/unsubscribe/?token=xyz");
  await expect(page.locator('form[method="POST"]')).toBeVisible();
  await expect(page.locator('input[name="token"]')).toHaveValue("xyz");
});
