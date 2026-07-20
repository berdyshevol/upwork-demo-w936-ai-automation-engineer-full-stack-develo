import { test, expect } from "@playwright/test";

// FR1 — the dashboard displays the seeded lead list
test("dashboard displays the seeded lead list", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("lead-card")).toHaveCount(5);
  await expect(page.getByText("Jordan Lee")).toBeVisible();
  await expect(page.getByText("Northwind Capital")).toBeVisible();
  await expect(page.getByText("Dana Ostrowski")).toBeVisible();
});
