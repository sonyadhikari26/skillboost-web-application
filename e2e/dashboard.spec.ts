import { test, expect } from "@playwright/test";
import { loginAs } from "./helpers";

test("student dashboard loads with the expected nav and no server errors", async ({ page }) => {
  const serverErrors: string[] = [];
  page.on("response", (res) => {
    if (res.status() >= 500) serverErrors.push(`HTTP ${res.status()} ${res.url()}`);
  });

  await loginAs(page, "student@skillboost.test", "Password123!");

  const nav = page.locator("nav");
  await expect(nav.getByText("Dashboard")).toBeVisible();
  await expect(nav.getByText("Course Catalog")).toBeVisible();
  await expect(nav.getByText("Messages")).toBeVisible();
  await expect(nav.getByText("Study Groups")).toHaveCount(0);

  expect(serverErrors).toHaveLength(0);
});

test("tutor dashboard loads with no server errors", async ({ page }) => {
  const serverErrors: string[] = [];
  page.on("response", (res) => {
    if (res.status() >= 500) serverErrors.push(`HTTP ${res.status()} ${res.url()}`);
  });

  await loginAs(page, "tutor@skillboost.test", "Password123!");
  await expect(page.locator("nav").getByText("Dashboard")).toBeVisible();

  expect(serverErrors).toHaveLength(0);
});
