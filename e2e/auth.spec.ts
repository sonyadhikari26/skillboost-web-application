import { test, expect } from "@playwright/test";
import { loginAs } from "./helpers";

test.describe("Login", () => {
  test("student can log in and reach the dashboard", async ({ page }) => {
    await loginAs(page, "student@skillboost.test", "Password123!");
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test("invalid credentials show an error and stay on login", async ({ page }) => {
    await page.goto("/login");
    await page.waitForSelector("button[type=submit]:not([disabled])");
    await page.fill("input[name=email]", "student@skillboost.test");
    await page.fill("input[name=password]", "WrongPassword123!");
    await page.click("button[type=submit]");
    await expect(page.getByText(/invalid|incorrect|failed/i)).toBeVisible({ timeout: 10000 });
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe("Forgot password", () => {
  test("is reachable from login and accepts a submission", async ({ page }) => {
    test.setTimeout(60000);
    await page.goto("/login");
    await page.waitForLoadState("networkidle");
    await page.getByText("Forgot password?").click();
    await expect(page).toHaveURL(/\/forgot-password/);

    await page.fill('input[type=email]', "student@skillboost.test");
    await page.getByRole("button", { name: "Send Reset Link" }).click();
    await expect(page.getByText(/reset link has been sent/i)).toBeVisible({ timeout: 30000 });
  });

  test("reset-password page without a token shows a clear message instead of a broken form", async ({ page }) => {
    await page.goto("/reset-password");
    await expect(page.getByText(/missing its token/i)).toBeVisible();
  });
});
