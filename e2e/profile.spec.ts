import { test, expect } from "@playwright/test";
import { registerViaUi, uniqueEmail, loginAs } from "./helpers";

test("student can update their profile name", async ({ page }) => {
  const email = uniqueEmail("profile_student_a");
  await registerViaUi(page, { name: "Profile E2E Student A", email, role: "student" });
  await page.goto("/profile");
  await page.waitForLoadState("networkidle");

  await page.locator('input[name="name"]').fill("Renamed Profile Student A");
  await page.getByRole("button", { name: "Save Account Details" }).click();
  await expect(page.getByText(/profile updated/i)).toBeVisible({ timeout: 10000 });
});

test("student can change their password and log in with the new one", async ({ page }) => {
  const email = uniqueEmail("profile_student_b");
  await registerViaUi(page, { name: "Profile E2E Student B", email, role: "student" });
  await page.goto("/profile/password");
  await page.waitForLoadState("networkidle");

  await page.locator('input[name="currentPassword"]').fill("Password123!");
  await page.locator('input[name="password"]').fill("BrandNewPassword789!");
  await page.locator('input[name="confirmPassword"]').fill("BrandNewPassword789!");
  await page.getByRole("button", { name: "Update Password" }).click();
  await expect(page.getByText(/password updated successfully/i)).toBeVisible({ timeout: 10000 });

  await page.context().clearCookies();
  await loginAs(page, email, "BrandNewPassword789!");
  await expect(page).toHaveURL(/\/dashboard/);
});

test("changing password with the wrong current password shows an error", async ({ page }) => {
  const email = uniqueEmail("profile_student_c");
  await registerViaUi(page, { name: "Profile E2E Student C", email, role: "student" });
  await page.goto("/profile/password");
  await page.waitForLoadState("networkidle");

  await page.locator('input[name="currentPassword"]').fill("WrongPassword1!");
  await page.locator('input[name="password"]').fill("BrandNewPassword789!");
  await page.locator('input[name="confirmPassword"]').fill("BrandNewPassword789!");
  await page.getByRole("button", { name: "Update Password" }).click();
  await expect(page.getByText(/incorrect|unable to update/i)).toBeVisible({ timeout: 10000 });
});

test("profile details form shows validation error for short names", async ({ page }) => {
  const email = uniqueEmail("profile_val_name");
  await registerViaUi(page, { name: "Val Name Student", email, role: "student" });
  await page.goto("/profile");
  await page.waitForLoadState("networkidle");

  await page.locator('input[name="name"]').fill("A");
  await page.getByRole("button", { name: "Save Account Details" }).click();
  await expect(page.getByText(/at least 2 characters/i)).toBeVisible({ timeout: 10000 });
});

test("profile details form invalid email format shows validation error", async ({ page }) => {
  const email = uniqueEmail("profile_val_email");
  await registerViaUi(page, { name: "Val Email Student", email, role: "student" });
  await page.goto("/profile");
  await page.waitForLoadState("networkidle");

  const emailInput = page.locator('input[name="email"]');
  await emailInput.fill("not-an-email");
  await emailInput.evaluate((input) => input.closest("form")?.setAttribute("novalidate", "novalidate"));
  await page.getByRole("button", { name: "Save Account Details" }).click();
  // Zod email error validation check on server response
  await expect(page.getByText(/invalid email/i)).toBeVisible({ timeout: 10000 });
});

test("profile details form discard changes button restores original values", async ({ page }) => {
  const email = uniqueEmail("profile_discard");
  const originalName = "Discard Test Student";
  await registerViaUi(page, { name: originalName, email, role: "student" });
  await page.goto("/profile");
  await page.waitForLoadState("networkidle");

  const nameInput = page.locator('input[name="name"]');
  await nameInput.fill("Temporary Modification");
  await page.getByRole("button", { name: "Discard Changes" }).click();
  await expect(nameInput).toHaveValue(originalName);
});

