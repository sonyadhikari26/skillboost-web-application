import { test, expect } from "@playwright/test";
import { loginAs, registerViaUi, uniqueEmail } from "./helpers";

test("global search returns results for a matching query", async ({ page }) => {
  await loginAs(page, "student@skillboost.test", "Password123!");
  await page.goto("/search?q=course");
  await page.waitForLoadState("networkidle");
  await expect(page.getByText('Results for "course"')).toBeVisible();
});

test("search with no query shows the start-typing prompt", async ({ page }) => {
  await loginAs(page, "student@skillboost.test", "Password123!");
  await page.goto("/search");
  await page.waitForLoadState("networkidle");
  await expect(page.getByText("Start typing")).toBeVisible();
});

test("a student visiting /analytics is redirected to /progress", async ({ page }) => {
  await loginAs(page, "student@skillboost.test", "Password123!");
  await page.goto("/analytics");
  await page.waitForURL(/\/progress/, { timeout: 15000 });
});

test("a tutor can view the analytics page", async ({ page }) => {
  await loginAs(page, "tutor@skillboost.test", "Password123!");
  await page.goto("/analytics");
  await page.waitForLoadState("networkidle");
  await expect(page.getByText("Course performance overview")).toBeVisible();
});

test("certificates page loads with an empty state for a fresh student", async ({ page }) => {
  await registerViaUi(page, { name: "Certificates E2E Student", email: uniqueEmail("cert_student_a"), role: "student" });
  await page.goto("/certificates");
  await page.waitForLoadState("networkidle");
  await expect(page.getByText("Earned certificates")).toBeVisible();
});
