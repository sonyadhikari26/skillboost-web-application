import { test, expect } from "@playwright/test";
import { uniqueEmail } from "./helpers";

test("a new student can register and then log in", async ({ page }) => {
  const email = uniqueEmail("e2e_register_student");
  await page.goto("/register");
  await page.locator('input[type="text"]').fill("E2E Register Student");
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').nth(0).fill("Password123!");
  await page.locator('input[type="password"]').nth(1).fill("Password123!");
  await page.getByRole("button", { name: "Sign Up" }).click();
  await expect(page).toHaveURL(/\/login/);

  await page.waitForSelector("button[type=submit]:not([disabled])");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", "Password123!");
  await page.click("button[type=submit]");
  await expect(page).toHaveURL(/\/dashboard/);
});

test("registering with an already-used email shows an error", async ({ page }) => {
  await page.goto("/register");
  await page.locator('input[type="text"]').fill("Duplicate Student");
  await page.locator('input[type="email"]').fill("student@skillboost.test");
  await page.locator('input[type="password"]').nth(0).fill("Password123!");
  await page.locator('input[type="password"]').nth(1).fill("Password123!");
  await page.getByRole("button", { name: "Sign Up" }).click();
  await expect(page.getByText(/already registered|already exists|failed/i)).toBeVisible({ timeout: 10000 });
  await expect(page).toHaveURL(/\/register/);
});

test("can select the tutor role during registration", async ({ page }) => {
  const email = uniqueEmail("e2e_register_tutor");
  await page.goto("/register");
  await page.locator('input[type="text"]').fill("E2E Register Tutor");
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').nth(0).fill("Password123!");
  await page.locator('input[type="password"]').nth(1).fill("Password123!");
  await page.getByRole("button", { name: "Tutor" }).click();
  await page.getByRole("button", { name: "Sign Up" }).click();
  await expect(page).toHaveURL(/\/login/);
});
