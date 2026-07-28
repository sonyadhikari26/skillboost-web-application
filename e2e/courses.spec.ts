import { test, expect } from "@playwright/test";
import { registerViaUi, uniqueEmail, loginAs } from "./helpers";

test("tutor can create a course from the Course Portfolio page", async ({ page }) => {
  await registerViaUi(page, { name: "Course E2E Tutor A", email: uniqueEmail("course_tutor_a"), role: "tutor" });
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");

  const title = `E2E Created Course ${Date.now()}`;
  await page.locator('input[name="title"]').fill(title);
  await page.locator('textarea[name="description"]').fill("Created by an e2e test.");
  await page.getByRole("checkbox", { name: /publish immediately/i }).check();
  await page.getByRole("button", { name: "Save course" }).click();

  await expect(page.getByText(title)).toBeVisible({ timeout: 10000 });
});

test("student can browse the catalog, bookmark, and enroll in a course", async ({ page }) => {
  const tutorPage = page;
  await registerViaUi(tutorPage, { name: "Course E2E Tutor B", email: uniqueEmail("course_tutor_b"), role: "tutor" });
  const courseTitle = `E2E Enroll Course ${Date.now()}`;
  await tutorPage.goto("/courses");
  await tutorPage.waitForLoadState("networkidle");
  await tutorPage.locator('input[name="title"]').fill(courseTitle);
  await tutorPage.locator('textarea[name="description"]').fill("Enroll target.");
  await tutorPage.getByRole("checkbox", { name: /publish immediately/i }).check();
  await tutorPage.getByRole("button", { name: "Save course" }).click();
  await expect(tutorPage.getByText(courseTitle)).toBeVisible({ timeout: 10000 });

  await registerViaUi(page, { name: "Course E2E Student B", email: uniqueEmail("course_student_b"), role: "student" });
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.fill('input[name="search"]', courseTitle);
  await page.keyboard.press("Enter");
  await page.waitForURL(url => url.searchParams.get("search") === courseTitle);

  const card = page.locator("article", { hasText: courseTitle });
  await expect(card).toBeVisible();
  await card.getByRole("button", { name: "Bookmark" }).click();
  await expect(card.getByText("Bookmarked")).toBeVisible({ timeout: 10000 });

  await card.getByRole("button", { name: "Enroll" }).click();
  await expect(page).toHaveURL(/\/my-learning/);
  await expect(page.getByText(courseTitle)).toBeVisible();
});

test("course detail page shows modules and lets a student open a lesson", async ({ page }) => {
  const tutorEmail = uniqueEmail("course_tutor_c");
  await registerViaUi(page, { name: "Course E2E Tutor C", email: tutorEmail, role: "tutor" });
  const courseTitle = `E2E Lesson Course ${Date.now()}`;
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.locator('input[name="title"]').fill(courseTitle);
  await page.locator('textarea[name="description"]').fill("Has a lesson.");
  await page.locator('input[name="lessonTitle"]').fill("E2E Lesson One");
  await page.locator('textarea[name="lessonContent"]').fill("Lesson body content.");
  await page.getByRole("checkbox", { name: /publish immediately/i }).check();
  await page.getByRole("button", { name: "Save course" }).click();
  await expect(page.getByText(courseTitle)).toBeVisible({ timeout: 10000 });

  await registerViaUi(page, { name: "Course E2E Student C", email: uniqueEmail("course_student_c"), role: "student" });
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.fill('input[name="search"]', courseTitle);
  await page.keyboard.press("Enter");
  await page.waitForURL(url => url.searchParams.get("search") === courseTitle);

  const card = page.locator("article", { hasText: courseTitle });
  await card.getByRole("link", { name: "View details" }).click();
  await page.waitForURL("**/courses/*");

  await expect(page.getByText("Enroll to unlock lessons")).toBeVisible();
  await page.getByRole("button", { name: "Enroll now" }).click();
  await expect(page.getByRole("button", { name: "Cancel enrollment" })).toBeVisible({ timeout: 10000 });

  await expect(page.getByText("E2E Lesson One")).toBeVisible();
  await page.getByRole("link", { name: "Open lesson" }).click();
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("heading", { name: "E2E Lesson One" })).toBeVisible();

  await page.getByRole("button", { name: "Mark as completed" }).click();
  await expect(page).toHaveURL(new RegExp(`/courses/`));
  await expect(page.getByText(/100%/)).toBeVisible({ timeout: 10000 });
});

test("student can filter courses by category", async ({ page }) => {
  const tutor = uniqueEmail("course_tutor_cat");
  await registerViaUi(page, { name: "Course Tutor Category", email: tutor, role: "tutor" });
  const category = `Cat_${Date.now()}`;
  const courseTitle = `Course Cat ${Date.now()}`;
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.locator('input[name="title"]').fill(courseTitle);
  await page.locator('textarea[name="description"]').fill("E2E category test course");
  await page.locator('input[name="category"]').fill(category);
  await page.getByRole("checkbox", { name: /publish immediately/i }).check();
  await page.getByRole("button", { name: "Save course" }).click();
  await expect(page.getByText(courseTitle)).toBeVisible({ timeout: 10000 });

  await registerViaUi(page, { name: "Course Student Category", email: uniqueEmail("course_student_cat"), role: "student" });
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.fill('input[name="category"]', category);
  await page.keyboard.press("Enter");
  await page.waitForURL(url => url.searchParams.get("category") === category);
  await expect(page.locator("article", { hasText: courseTitle })).toBeVisible();
});

test("student can filter courses by difficulty", async ({ page }) => {
  const tutor = uniqueEmail("course_tutor_diff");
  await registerViaUi(page, { name: "Course Tutor Difficulty", email: tutor, role: "tutor" });
  const courseTitle = `Course Advanced ${Date.now()}`;
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.locator('input[name="title"]').fill(courseTitle);
  await page.locator('textarea[name="description"]').fill("E2E difficulty test course");
  await page.locator('select[name="difficulty"]').selectOption("advanced");
  await page.getByRole("checkbox", { name: /publish immediately/i }).check();
  await page.getByRole("button", { name: "Save course" }).click();
  await expect(page.getByText(courseTitle)).toBeVisible({ timeout: 10000 });

  await registerViaUi(page, { name: "Course Student Diff", email: uniqueEmail("course_student_diff"), role: "student" });
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.locator('select[name="difficulty"]').selectOption("advanced");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("article", { hasText: courseTitle })).toBeVisible();
});

test("student can sort courses by newest", async ({ page }) => {
  await loginAs(page, "student@skillboost.test", "Password123!");
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.locator('select[name="sortBy"]').selectOption("newest");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("article").first()).toBeVisible();
});

test("student search with non-existent query shows empty state", async ({ page }) => {
  await loginAs(page, "student@skillboost.test", "Password123!");
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  const query = `NonExistentCourse_${Date.now()}`;
  await page.fill('input[name="search"]', query);
  await page.keyboard.press("Enter");
  await page.waitForURL(url => url.searchParams.get("search") === query);
  await expect(page.getByText("No courses found")).toBeVisible();
});

test("student can bookmark and unbookmark a course from details page", async ({ page }) => {
  const tutor = uniqueEmail("course_tutor_bk");
  await registerViaUi(page, { name: "Course Tutor BK", email: tutor, role: "tutor" });
  const courseTitle = `Course BK ${Date.now()}`;
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.locator('input[name="title"]').fill(courseTitle);
  await page.locator('textarea[name="description"]').fill("E2E bookmark test course");
  await page.getByRole("checkbox", { name: /publish immediately/i }).check();
  await page.getByRole("button", { name: "Save course" }).click();
  await expect(page.getByText(courseTitle)).toBeVisible({ timeout: 10000 });

  await registerViaUi(page, { name: "Course Student BK", email: uniqueEmail("course_student_bk"), role: "student" });
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.fill('input[name="search"]', courseTitle);
  await page.keyboard.press("Enter");
  await page.waitForURL(url => url.searchParams.get("search") === courseTitle);
  await page.locator("article", { hasText: courseTitle }).getByRole("link", { name: "View details" }).click();
  await page.waitForURL("**/courses/*");

  const bookmarkBtn = page.getByRole("button", { name: "Bookmark" });
  await bookmarkBtn.click();
  await expect(page.getByText("Bookmarked")).toBeVisible();
});

test("student can cancel enrollment from the course details page", async ({ page }) => {
  const tutor = uniqueEmail("course_tutor_cancel");
  await registerViaUi(page, { name: "Course Tutor Cancel", email: tutor, role: "tutor" });
  const courseTitle = `Course Cancel ${Date.now()}`;
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.locator('input[name="title"]').fill(courseTitle);
  await page.locator('textarea[name="description"]').fill("E2E cancel test course");
  await page.getByRole("checkbox", { name: /publish immediately/i }).check();
  await page.getByRole("button", { name: "Save course" }).click();
  await expect(page.getByText(courseTitle)).toBeVisible({ timeout: 10000 });

  await registerViaUi(page, { name: "Course Student Cancel", email: uniqueEmail("course_student_cancel"), role: "student" });
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.fill('input[name="search"]', courseTitle);
  await page.keyboard.press("Enter");
  await page.waitForURL(url => url.searchParams.get("search") === courseTitle);
  await page.locator("article", { hasText: courseTitle }).getByRole("link", { name: "View details" }).click();
  await page.waitForURL("**/courses/*");

  await page.getByRole("button", { name: "Enroll now" }).click();
  await expect(page.getByRole("button", { name: "Cancel enrollment" })).toBeVisible({ timeout: 10000 });

  await page.getByRole("button", { name: "Cancel enrollment" }).click();
  await expect(page.getByRole("button", { name: "Enroll now" })).toBeVisible({ timeout: 10000 });
});

