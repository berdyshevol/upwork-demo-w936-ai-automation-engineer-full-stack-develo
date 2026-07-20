import { test, expect } from "@playwright/test";

// Acceptance criterion: with no API key or on API failure, the pipeline still
// completes with seeded results and shows no errors on the live URL.
test("pipeline still completes with seeded results when the triage API fails", async ({ page }) => {
  await page.route("**/api/triage", (route) => route.abort());

  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/");
  await page.getByTestId("lead-card").filter({ hasText: "Jordan Lee" }).click();

  await expect(page.getByTestId("score-value")).toBeVisible();
  await expect(page.getByTestId("tier-badge")).toBeVisible();
  await expect(page.getByTestId("routing-action")).toBeVisible();

  expect(pageErrors).toEqual([]);
});
