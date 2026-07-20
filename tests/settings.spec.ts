import { test, expect } from "@playwright/test";

// The Settings screen persists and clears the BYOK config in localStorage.
test("settings page saves and clears a BYOK key in localStorage", async ({ page }) => {
  await page.goto("/settings");

  await page.getByTestId("byok-provider").selectOption("openai");
  await page.getByTestId("byok-apikey").fill("sk-test-123");
  await page.getByTestId("byok-save").click();

  const saved = await page.evaluate(() => window.localStorage.getItem("byok"));
  expect(saved).not.toBeNull();
  expect(JSON.parse(saved as string)).toMatchObject({ provider: "openai", apiKey: "sk-test-123" });

  await page.getByTestId("byok-clear").click();
  const cleared = await page.evaluate(() => window.localStorage.getItem("byok"));
  expect(cleared).toBeNull();
});
