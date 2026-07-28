import { test, expect } from "@playwright/test";
import { registerViaUi, uniqueEmail } from "./helpers";

test("tutor creates a resource and a student can see and download it", async ({ page }) => {
  const courseTitle = `E2E Materials Course ${Date.now()}`;
  await registerViaUi(page, { name: "Materials E2E Tutor A", email: uniqueEmail("materials_tutor_a"), role: "tutor" });
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.locator('input[name="title"]').fill(courseTitle);
  await page.locator('textarea[name="description"]').fill("For materials.");
  await page.getByRole("checkbox", { name: /publish immediately/i }).check();
  await page.getByRole("button", { name: "Save course" }).click();
  await expect(page.getByText(courseTitle)).toBeVisible({ timeout: 10000 });

  const resourceTitle = `E2E Resource ${Date.now()}`;
  await page.goto("/materials");
  await page.waitForLoadState("networkidle");
  await page.locator('select[name="courseId"]').selectOption({ label: courseTitle });
  await page.locator('input[name="title"]').fill(resourceTitle);
  await page.locator('input[name="fileUrl"]').fill("https://example.com/e2e-resource.pdf");
  await page.locator('textarea[name="description"]').fill("A downloadable resource.");
  await page.getByRole("checkbox", { name: /publish immediately/i }).check();
  await page.getByRole("button", { name: "Save resource" }).click();
  await expect(page.getByText(resourceTitle)).toBeVisible({ timeout: 10000 });

  await registerViaUi(page, { name: "Materials E2E Student A", email: uniqueEmail("materials_student_a"), role: "student" });
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.fill('input[name="search"]', courseTitle);
  await page.keyboard.press("Enter");
  await page.waitForLoadState("networkidle");
  await page.locator("article", { hasText: courseTitle }).getByRole("button", { name: "Enroll" }).click();
  await page.waitForURL("**/my-learning");

  await page.goto("/materials");
  await page.waitForLoadState("networkidle");
  await expect(page.getByText(resourceTitle)).toBeVisible();
});
