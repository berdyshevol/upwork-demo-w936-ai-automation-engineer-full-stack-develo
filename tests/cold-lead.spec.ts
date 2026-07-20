import { test, expect } from "@playwright/test";

// Acceptance criterion: a Cold lead produces an archive row with no Slack
// brief. (FR5, FR6)
test("a Cold lead produces a CRM archive row with no Slack brief", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("lead-card").filter({ hasText: "Dana Ostrowski" }).click();

  await expect(page.getByTestId("tier-badge")).toHaveText("Cold");
  await expect(page.getByTestId("routing-action")).toHaveText("Archive");
  await expect(page.getByTestId("slack-brief")).toHaveCount(0);

  const row = page.getByTestId("crm-row").first();
  await expect(row).toContainText("Dana Ostrowski");
  await expect(row).toContainText("Archive");
});
