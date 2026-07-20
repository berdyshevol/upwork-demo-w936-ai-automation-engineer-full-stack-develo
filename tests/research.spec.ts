import { test, expect } from "@playwright/test";

// Acceptance criterion: the Research step visibly lists the KB snippets it
// retrieved for that lead. (FR3)
test("research step lists the matched knowledge-base snippets for the lead", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("lead-card").filter({ hasText: "Jordan Lee" }).click();

  const snippets = page.getByTestId("matched-snippet");
  await expect(snippets).toHaveCount(2);
  await expect(page.getByText("Fintech Scaling Signals")).toBeVisible();
  await expect(page.getByText("Fintech Compliance Playbook")).toBeVisible();
});
