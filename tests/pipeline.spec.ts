import { test, expect } from "@playwright/test";

// Acceptance criterion: Selecting a lead renders a three-agent timeline that
// completes with a score, tier, and reasoning. (FR2, FR4)
test("selecting a lead runs the three-agent pipeline to completion", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("lead-card").filter({ hasText: "Jordan Lee" }).click();

  await expect(page.getByTestId("step-research")).toHaveAttribute("data-status", "done");
  await expect(page.getByTestId("step-scoring")).toHaveAttribute("data-status", "done");
  await expect(page.getByTestId("step-routing")).toHaveAttribute("data-status", "done");

  await expect(page.getByTestId("score-value")).toBeVisible();
  await expect(page.getByTestId("tier-badge")).toBeVisible();
  const reasoning = await page.getByTestId("scoring-reasoning").textContent();
  expect(reasoning?.trim().length).toBeGreaterThan(0);
});

// Acceptance criterion: Agent steps appear progressively rather than all at
// once. (FR7)
test("agent steps reveal progressively rather than all at once", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("lead-card").filter({ hasText: "Jordan Lee" }).click();

  // Right after selecting, scoring/routing output must not be visible yet.
  await expect(page.getByTestId("score-value")).not.toBeVisible();
  await expect(page.getByTestId("routing-action")).not.toBeVisible();

  // Research resolves first...
  await expect(page.getByTestId("matched-snippet").first()).toBeVisible();

  // ...and scoring/routing complete afterwards.
  await expect(page.getByTestId("score-value")).toBeVisible();
  await expect(page.getByTestId("routing-action")).toBeVisible();
});
