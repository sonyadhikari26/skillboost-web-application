import { test, expect } from "@playwright/test";
import path from "path";
import fs from "fs";
import { registerViaUi, uniqueEmail } from "./helpers";

const FIXTURE_FILE = path.join(__dirname, "fixtures", "answer.pdf");

test.beforeAll(() => {
  fs.mkdirSync(path.dirname(FIXTURE_FILE), { recursive: true });
  fs.writeFileSync(FIXTURE_FILE, "e2e test submission content");
});

test("tutor creates an assignment and a student submits it", async ({ page }) => {
  const courseTitle = `E2E Assignment Course ${Date.now()}`;
  await registerViaUi(page, { name: "Assignment E2E Tutor A", email: uniqueEmail("assign_tutor_a"), role: "tutor" });
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.locator('input[name="title"]').fill(courseTitle);
  await page.locator('textarea[name="description"]').fill("For assignments.");
  await page.getByRole("checkbox", { name: /publish immediately/i }).check();
  await page.getByRole("button", { name: "Save course" }).click();
  await expect(page.getByText(courseTitle)).toBeVisible({ timeout: 10000 });

  const assignmentTitle = `E2E Assignment ${Date.now()}`;
  await page.goto("/assignments");
  await page.waitForLoadState("networkidle");
  await page.locator('select[name="courseId"]').selectOption({ label: courseTitle });
  await page.locator('input[name="title"]').fill(assignmentTitle);
  await page.locator('input[name="dueDate"]').fill("2030-01-01");
  await page.locator('textarea[name="description"]').fill("Do the thing.");
  await page.getByRole("checkbox", { name: /publish immediately/i }).check();
  await page.getByRole("button", { name: "Save assignment" }).click();
  await expect(page.getByText(assignmentTitle)).toBeVisible({ timeout: 10000 });

  const studentEmail = uniqueEmail("assign_student_a");
  await registerViaUi(page, { name: "Assignment E2E Student A", email: studentEmail, role: "student" });
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.fill('input[name="search"]', courseTitle);
  await page.keyboard.press("Enter");
  await page.waitForURL(url => url.searchParams.get("search") === courseTitle);
  await page.locator("article", { hasText: courseTitle }).getByRole("button", { name: "Enroll" }).click();
  await page.waitForLoadState("networkidle");

  await page.goto("/assignments");
  await page.waitForLoadState("networkidle");
  const assignmentCard = page.locator("article", { hasText: assignmentTitle });
  await expect(assignmentCard).toBeVisible();
  await assignmentCard.getByRole("link", { name: "Open assignment" }).click();
  await page.waitForLoadState("networkidle");

  await page.locator('input[name="submission"]').setInputFiles(FIXTURE_FILE);
  await page.locator('textarea[name="notes"]').fill("Here is my work.");
  await page.getByRole("button", { name: "Submit assignment" }).click();
  await page.waitForLoadState("networkidle");
  await expect(page.getByText(/Status: submitted/i)).toBeVisible({ timeout: 10000 });
});
