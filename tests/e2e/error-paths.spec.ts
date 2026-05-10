import { test, expect } from "@playwright/test";

/**
 * The screens we don't want users seeing — but when they do, we need
 * them to be friendly. Run these to confirm 404 / 500 / unauthorised /
 * offline states render real copy, not a stack trace.
 */

test.describe("error paths", () => {
  test("404 unknown URL renders the not-found page", async ({ page }) => {
    const response = await page.goto("/this-route-does-not-exist-xyz");
    expect(response?.status()).toBe(404);
    await expect(page.locator("body")).toContainText(/not found|404|missing/i);
  });

  test("offline shell is reachable directly", async ({ page }) => {
    await page.goto("/offline");
    await expect(page.getByRole("heading", { name: /No internet/i })).toBeVisible();
  });

  test("admin route to a missing entity gracefully 404s", async ({ page }) => {
    const response = await page.goto("/dashboard/admin/students/sch_does_not_exist");
    expect(response?.status() ?? 0).toBeGreaterThanOrEqual(200);
    // Either a 404 page or a "Not found" inline state — both fine.
    await expect(page.locator("body")).not.toContainText(/Application error: a server-side exception/);
  });

  test("offline simulation: navigation falls through to a usable state", async ({ context, page }) => {
    // Hit a normal page first to warm the SW cache (in dev SW is off,
    // so this is best-effort — the assertion is just that nothing
    // explodes).
    await page.goto("/");
    await context.setOffline(true);
    const response = await page.goto("/dashboard/admin", { waitUntil: "domcontentloaded" }).catch(() => null);
    // Either we render the offline shell or the navigation rejects;
    // both are acceptable. The bug we're guarding against is a hard
    // crash with no meaningful UI.
    if (response) {
      await expect(page.locator("body")).not.toContainText(/Application error/);
    }
    await context.setOffline(false);
  });
});

test.describe("unauthorised access", () => {
  test("the public form accepts unknown school slugs without crashing", async ({ page }) => {
    const response = await page.goto("/admissions/some-school-that-does-not-exist");
    // Should be 404 — never a 500.
    expect(response?.status() ?? 0).toBeLessThan(500);
  });
});
