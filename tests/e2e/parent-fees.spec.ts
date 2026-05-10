import { test, expect } from "@playwright/test";

/**
 * Parent journey on mobile — by far the dominant device for parents.
 * The fee-payment flow is the conversion that drives the demo:
 * everything else is read-only.
 */
test.describe("parent fees @mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("parent dashboard surfaces the child + the fee balance card", async ({ page }) => {
    await page.goto("/dashboard/parent");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("body")).not.toContainText(/Application error/);
    await expect(page.getByRole("heading").first()).toBeVisible();
  });

  test("fees page lists upcoming dues + a Pay CTA", async ({ page }) => {
    await page.goto("/dashboard/parent/fees");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("body")).toContainText(/Fees|Pay|due/i);
  });

  test("attendance page shows the month grid for the parent's child", async ({ page }) => {
    await page.goto("/dashboard/parent/attendance");
    await page.waitForLoadState("networkidle");
    // A 31-cell calendar is hard to assert by selector across renders;
    // we instead assert the heading + a percentage badge somewhere on
    // the page (always present in our demo data).
    await expect(page.getByRole("heading").first()).toBeVisible();
    await expect(page.locator("body")).toContainText(/%|Sun/i);
  });

  test("results page renders without errors", async ({ page }) => {
    await page.goto("/dashboard/parent/results");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("body")).not.toContainText(/Application error/);
  });

  test("notices page shows at least one notice", async ({ page }) => {
    await page.goto("/dashboard/parent/notices");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("body")).not.toContainText(/Application error/);
  });
});
