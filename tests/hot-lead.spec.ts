import { test, expect } from "@playwright/test";

// Acceptance criterion: a Hot lead produces both a Slack-style brief card and
// a CRM log row. (FR5, FR6)
test("a Hot lead produces a Slack brief card and a CRM log row", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("lead-card").filter({ hasText: "Jordan Lee" }).click();

  await expect(page.getByTestId("tier-badge")).toHaveText("Hot");
  await expect(page.getByTestId("routing-action")).toHaveText("Notify sales");

  await expect(page.getByTestId("slack-brief")).toBeVisible();
  await expect(page.getByTestId("slack-brief")).toContainText("Jordan Lee");

  const row = page.getByTestId("crm-row").first();
  await expect(row).toContainText("Jordan Lee");
  await expect(row).toContainText("Notify sales");
});
