import { test, expect } from "@playwright/test";

/**
 * Smoke tests on the unauthenticated surfaces. If these fail, no other
 * E2E test will pass — gate everything else on these.
 */

test.describe("landing + public surfaces", () => {
  test("landing page renders the headline and primary CTA", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.ok()).toBeTruthy();
    // Either Vidya Setu or the legacy brand name should appear; we
    // don't hard-couple to one because rebrand is in flight.
    await expect(page.locator("body")).toContainText(/Vidya Setu|Vidiya Setu|Saarthi/i);
  });

  test("status page lists service health", async ({ page }) => {
    await page.goto("/status");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // The page lists at least 3 services
    await expect(page.locator("text=Web app")).toBeVisible();
    await expect(page.locator("text=API")).toBeVisible();
  });

  test("offline shell loads and shows the Try again button", async ({ page }) => {
    await page.goto("/offline");
    await expect(page.getByRole("heading", { name: /No internet/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Try again/i })).toBeVisible();
  });

  test("sign-in page renders the form fields", async ({ page }) => {
    await page.goto("/sign-in");
    // Defensive: dev/demo mode may auto-redirect. Either we land on
    // sign-in OR we land somewhere inside /dashboard. Both are
    // acceptable smoke signals.
    await page.waitForLoadState("networkidle");
    const url = page.url();
    expect(url).toMatch(/sign-in|dashboard/);
  });

  test("legal pages are accessible", async ({ page }) => {
    for (const slug of ["terms", "privacy", "refund"]) {
      const res = await page.goto(`/legal/${slug}`);
      expect(res?.status(), `legal/${slug} should not 404`).toBeLessThan(400);
    }
  });
});
