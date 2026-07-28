import { test, expect } from "@playwright/test";
import { registerViaUi, uniqueEmail } from "./helpers";

async function enrollToTriggerNotification(page: import("@playwright/test").Page) {
  const courseTitle = `E2E Notif Course ${Date.now()}`;
  const tutorEmail = uniqueEmail("notif_tutor");
  await registerViaUi(page, { name: "Notif E2E Tutor", email: tutorEmail, role: "tutor" });
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.locator('input[name="title"]').fill(courseTitle);
  await page.locator('textarea[name="description"]').fill("Notif source.");
  await page.getByRole("checkbox", { name: /publish immediately/i }).check();
  await page.getByRole("button", { name: "Save course" }).click();
  await expect(page.getByText(courseTitle)).toBeVisible({ timeout: 10000 });

  await registerViaUi(page, { name: "Notif E2E Student", email: uniqueEmail("notif_student"), role: "student" });
  await page.goto("/courses");
  await page.waitForLoadState("networkidle");
  await page.fill('input[name="search"]', courseTitle);
  await page.keyboard.press("Enter");
  await page.waitForLoadState("networkidle");
  await page.locator("article", { hasText: courseTitle }).getByRole("button", { name: "Enroll" }).click();
  await page.waitForLoadState("networkidle");
}

test("student can mark a notification read and delete it", async ({ page }) => {
  await enrollToTriggerNotification(page);

  await page.goto("/notifications");
  await page.waitForLoadState("networkidle");
  const firstNotification = page.locator("div.rounded-\\[2rem\\]").first();
  await expect(firstNotification).toBeVisible();

  const markReadBtn = firstNotification.getByRole("button", { name: "Mark as read" });
  if (await markReadBtn.count()) {
    await markReadBtn.click();
    await page.waitForLoadState("networkidle");
  }

  await firstNotification.getByRole("button", { name: "Delete" }).click();
  await page.waitForLoadState("networkidle");
});

test("student can mark all read and clear all notifications", async ({ page }) => {
  await enrollToTriggerNotification(page);

  await page.goto("/notifications");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Mark all read" }).click();
  await page.waitForLoadState("networkidle");

  await page.getByRole("button", { name: "Clear all" }).click();
  await page.waitForLoadState("networkidle");
  await expect(page.getByText("All caught up")).toBeVisible({ timeout: 10000 });
});
