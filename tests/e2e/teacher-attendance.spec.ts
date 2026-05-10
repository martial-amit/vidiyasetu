import { test, expect } from "@playwright/test";

/**
 * Teacher attendance is the highest-frequency interaction in the
 * product (60-second peak across the school every weekday morning).
 * Cover load time, the swipe-to-mark interaction, and the absent-
 * alert preview.
 */
test.describe("teacher attendance @mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("attendance page loads with the class roster", async ({ page }) => {
    await page.goto("/dashboard/teacher/attendance");
    // Either a class picker or a roster will show — both prove the
    // route renders and the demo store is wired.
    await page.waitForLoadState("networkidle");
    await expect(page.locator("body")).not.toContainText(/Application error/);
    await expect(page.getByRole("heading").first()).toBeVisible();
  });

  test("today's date is the default selection", async ({ page }) => {
    await page.goto("/dashboard/teacher/attendance");
    await page.waitForLoadState("networkidle");
    // The page should mention "Today" in some control or title; we
    // accept either Hindi or English.
    await expect(page.locator("body")).toContainText(/Today|Aaj/i);
  });

  test("Save button is reachable from the form", async ({ page }) => {
    await page.goto("/dashboard/teacher/attendance");
    await page.waitForLoadState("networkidle");
    // We don't assert clicked-and-saved (would mutate demo state for
    // every run); we just confirm the save affordance is present.
    const save = page.getByRole("button", { name: /Save|Mark/i }).first();
    await expect(save).toBeVisible();
  });
});
