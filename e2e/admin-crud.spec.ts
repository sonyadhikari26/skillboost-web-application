import { test, expect } from "@playwright/test";
import { loginAs, uniqueEmail } from "./helpers";

test("non-admin is redirected away from /admin/users", async ({ page }) => {
  await loginAs(page, "student@skillboost.test", "Password123!");
  await page.goto("/admin/users");
  await expect(page).toHaveURL(/\/dashboard/);
});

test("admin can create, edit (incl. password), and delete a user", async ({ page }) => {
  await loginAs(page, "admin@skillboost.test", "Password123!");
  await page.goto("/admin/users");
  await page.waitForLoadState("networkidle");

  const email = uniqueEmail("e2e_crud");

  await page.getByLabel("Name").fill("E2E CRUD User");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("FirstPass123!");
  await page.getByLabel("Confirm Password").fill("FirstPass123!");
  await page.getByRole("button", { name: "Create" }).click();
  await expect(page.getByText(email)).toBeVisible({ timeout: 10000 });

  const row = page.locator("table tbody tr", { hasText: email });
  await row.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Password", { exact: true }).fill("SecondPass456!");
  await page.getByLabel("Confirm Password").fill("SecondPass456!");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText(/updated successfully/i)).toBeVisible({ timeout: 10000 });

  await row.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Delete" }).last().click();
  await expect(page.getByText(email)).toHaveCount(0, { timeout: 10000 });
});

test("admin can search users in the admin table", async ({ page }) => {
  await loginAs(page, "admin@skillboost.test", "Password123!");
  await page.goto("/admin/users");
  await page.waitForLoadState("networkidle");

  const searchInput = page.locator('input[placeholder="Search name or email"]');
  await searchInput.fill("admin@skillboost.test");
  await page.getByRole("button", { name: "Search" }).click();
  await page.waitForLoadState("networkidle");

  // Only rows with the searched query should be visible or the table should load correctly
  await expect(page.locator("table tbody tr").first()).toContainText("admin@skillboost.test");
});

test("admin form toggles cleanly between create and edit modes", async ({ page }) => {
  await loginAs(page, "admin@skillboost.test", "Password123!");
  await page.goto("/admin/users");
  await page.waitForLoadState("networkidle");

  // Check form initially says "Create User"
  await expect(page.getByRole("heading", { name: "Create User" })).toBeVisible();

  // Click Edit on the first user row
  const row = page.locator("table tbody tr").first();
  await row.getByRole("button", { name: "Edit" }).click();

  // Verify form heading changes to "Edit User"
  await expect(page.getByRole("heading", { name: "Edit User" })).toBeVisible();

  // Cancel edit mode
  await page.getByRole("button", { name: "Cancel" }).click();

  // Verify form heading restores to "Create User"
  await expect(page.getByRole("heading", { name: "Create User" })).toBeVisible();
});

