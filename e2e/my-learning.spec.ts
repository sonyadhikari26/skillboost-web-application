import { test, expect } from "@playwright/test";
import { registerViaUi, uniqueEmail } from "./helpers";

test("shows an empty state before enrolling in any course", async ({ page }) => {
  await registerViaUi(page, { name: "MyLearning E2E Student A", email: uniqueEmail("mylearning_student_a"), role: "student" });
  await page.goto("/my-learning");
  await page.waitForLoadState("networkidle");
  await expect(page.getByText("No enrollments yet")).toBeVisible();
});

test("shows an enrolled course with a Resume link", async ({ page }) => {
  const courseTitle = `E2E MyLearning Course ${Date.now()}`;
  await registerViaUi(page, { name: "MyLearning E2E Tutor B", email: uniqueEmail("mylearning_tutor_b"), role: "tutor" });
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.locator('input[name="title"]').fill(courseTitle);
  await page.locator('textarea[name="description"]').fill("For my-learning.");
  await page.getByRole("checkbox", { name: /publish immediately/i }).check();
  await page.getByRole("button", { name: "Save course" }).click();
  await expect(page.getByText(courseTitle)).toBeVisible({ timeout: 10000 });

  await registerViaUi(page, { name: "MyLearning E2E Student B", email: uniqueEmail("mylearning_student_b"), role: "student" });
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.fill('input[name="search"]', courseTitle);
  await page.keyboard.press("Enter");
  await page.waitForLoadState("networkidle");
  await page.locator("article", { hasText: courseTitle }).getByRole("button", { name: "Enroll" }).click();
  await expect(page).toHaveURL(/\/my-learning/);

  await expect(page.getByText(courseTitle)).toBeVisible();
  await expect(page.getByRole("link", { name: "Resume" })).toBeVisible();
});
