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
});

test("confirm and unsubscribe pages expose POST forms only", async ({ page }) => {
  await page.goto("/newsletter/confirm/?token=abc");
  await expect(page.locator('form[method="POST"]')).toBeVisible();
  await expect(page.locator('input[name="token"]')).toHaveValue("abc");
  await page.goto("/newsletter/unsubscribe/?token=xyz");
  await expect(page.locator('form[method="POST"]')).toBeVisible();
  await expect(page.locator('input[name="token"]')).toHaveValue("xyz");
});
