import { test, expect } from "@playwright/test";
import { registerViaUi, uniqueEmail } from "./helpers";

test.describe("Lesson Page E2E tests", () => {
  let courseTitle: string;
  const lessonTitle = "E2E Lesson Alpha";
  const lessonContent = "Detailed content for E2E Lesson Alpha.";

  test.beforeEach(async ({ page }) => {
    courseTitle = `E2E Lesson Course ${Date.now()}`;
    await registerViaUi(page, { name: "Lesson E2E Tutor", email: uniqueEmail("lesson_tutor"), role: "tutor" });
    await page.goto("/courses");
    await page.waitForLoadState("networkidle");
    await page.locator('input[name="title"]').fill(courseTitle);
    await page.locator('textarea[name="description"]').fill("Course with lesson.");
    await page.locator('input[name="lessonTitle"]').fill(lessonTitle);
    await page.locator('textarea[name="lessonContent"]').fill(lessonContent);
    await page.getByRole("checkbox", { name: /publish immediately/i }).check();
    await page.getByRole("button", { name: "Save course" }).click();
    await expect(page.getByText(courseTitle)).toBeVisible({ timeout: 10000 });
  });

  test("student can view lesson page details and layout", async ({ page }) => {
    await registerViaUi(page, { name: "Lesson E2E Student A", email: uniqueEmail("lesson_student_a"), role: "student" });
    await page.goto("/courses");
    await page.waitForLoadState("networkidle");
    await page.fill('input[name="search"]', courseTitle);
    await page.keyboard.press("Enter");
    await page.waitForURL(url => url.searchParams.get("search") === courseTitle);

    const card = page.locator("article", { hasText: courseTitle });
    await card.getByRole("link", { name: "View details" }).click();
    await page.waitForLoadState("networkidle");

    await page.getByRole("button", { name: "Enroll now" }).click();
    await expect(page.getByRole("button", { name: "Cancel enrollment" })).toBeVisible({ timeout: 10000 });

    await expect(page.getByText(lessonTitle)).toBeVisible();
    await page.getByRole("link", { name: "Open lesson" }).click();
    await page.waitForLoadState("networkidle");

    // Verify title and content are displayed
    await expect(page.getByRole("heading", { name: lessonTitle })).toBeVisible();
    await expect(page.getByText(lessonContent)).toBeVisible();
  });

  test("student can submit lesson completion with custom minutes", async ({ page }) => {
    await registerViaUi(page, { name: "Lesson E2E Student B", email: uniqueEmail("lesson_student_b"), role: "student" });
    await page.goto("/courses");
    await page.waitForLoadState("networkidle");
    await page.fill('input[name="search"]', courseTitle);
    await page.keyboard.press("Enter");
    await page.waitForURL(url => url.searchParams.get("search") === courseTitle);

    const card = page.locator("article", { hasText: courseTitle });
    await card.getByRole("link", { name: "View details" }).click();
    await page.waitForLoadState("networkidle");

    await page.getByRole("button", { name: "Enroll now" }).click();
    await expect(page.getByRole("button", { name: "Cancel enrollment" })).toBeVisible({ timeout: 10000 });

    await page.getByRole("link", { name: "Open lesson" }).click();
    await page.waitForLoadState("networkidle");

    // Complete lesson form
    const minutesInput = page.locator('input[name="minutesSpent"]');
    await minutesInput.fill("15");
    await page.getByRole("button", { name: "Mark as completed" }).click();
    await page.waitForLoadState("networkidle");

    // Expect redirect back to course page with 100% completion
    await expect(page).toHaveURL(new RegExp(`/courses/`));
    await expect(page.getByText(/100%/)).toBeVisible({ timeout: 10000 });
  });

  test("student can access AI chat directly from the lesson page", async ({ page }) => {
    await registerViaUi(page, { name: "Lesson E2E Student C", email: uniqueEmail("lesson_student_c"), role: "student" });
    await page.goto("/courses");
    await page.waitForLoadState("networkidle");
    await page.fill('input[name="search"]', courseTitle);
    await page.keyboard.press("Enter");
    await page.waitForURL(url => url.searchParams.get("search") === courseTitle);

    const card = page.locator("article", { hasText: courseTitle });
    await card.getByRole("link", { name: "View details" }).click();
    await page.waitForLoadState("networkidle");

    await page.getByRole("button", { name: "Enroll now" }).click();
    await expect(page.getByRole("button", { name: "Cancel enrollment" })).toBeVisible({ timeout: 10000 });

    await page.getByRole("link", { name: "Open lesson" }).click();
    await page.waitForLoadState("networkidle");

    // Click Ask AI
    await page.getByRole("link", { name: "Ask AI" }).click();
    await page.waitForLoadState("networkidle");

    // Should route to /ai-assistant page
    await expect(page).toHaveURL(/\/ai-assistant/);
  });
});
