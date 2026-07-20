import { test, expect } from "@playwright/test";

// BYOK contract: without a key, AI-gated features are disabled with an
// inline hint visible.
test("without a BYOK key, live AI is gated behind an inline hint", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("lead-card").filter({ hasText: "Jordan Lee" }).click();

  await expect(page.getByTestId("score-value")).toBeVisible();
  await expect(page.getByTestId("ai-hint")).toBeVisible();
  await expect(page.getByTestId("ai-hint")).toContainText(
    "Choose a provider and paste your API key in Settings to enable live AI.",
  );
});

// BYOK contract: with a key set (mock provider), AI features work with a
// mock LM returning deterministic output — no real API key required.
test("with a BYOK mock key set, live AI reasoning renders deterministic output", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("byok", JSON.stringify({ provider: "mock", apiKey: "test", model: "mock" }));
  });

  await page.goto("/");
  await page.getByTestId("lead-card").filter({ hasText: "Jordan Lee" }).click();

  await expect(page.getByTestId("ai-live-reasoning")).toBeVisible();
  await expect(page.getByTestId("ai-live-reasoning")).toContainText("Mock AI insight");
  await expect(page.getByTestId("ai-hint")).toHaveCount(0);
});
