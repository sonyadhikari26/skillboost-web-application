import { test, expect } from "@playwright/test";
import { registerViaUi, uniqueEmail } from "./helpers";

async function enrollToTriggerNotification(page: import("@playwright/test").Page) {
  const courseTitle = `E2E Notif Course ${Date.now()}`;
  const tutorEmail = uniqueEmail("notif_tutor");
  await registerViaUi(page, { name: "Notif E2E Tutor", email: tutorEmail, role: "tutor" });
  await page.goto("/courses", { waitUntil: "domcontentloaded" });
  await expect(page.locator('input[name="title"]')).toBeVisible();
  await page.locator('input[name="title"]').fill(courseTitle);
  await page.locator('textarea[name="description"]').fill("Notif source.");
  await page.getByRole("checkbox", { name: /publish immediately/i }).check();
  await page.getByRole("button", { name: "Save course" }).click();
  await expect(page.getByText(courseTitle)).toBeVisible({ timeout: 10000 });

  await registerViaUi(page, { name: "Notif E2E Student", email: uniqueEmail("notif_student"), role: "student" });

  const searchAndEnroll = async () => {
    await page.goto("/courses", { waitUntil: "domcontentloaded" });
    await expect(page.locator('input[name="search"]')).toBeVisible();
    await page.fill('input[name="search"]', courseTitle);
    await page.keyboard.press("Enter");
    await page.waitForURL(url => url.searchParams.get("search") === courseTitle);
    await expect(page.locator("article", { hasText: courseTitle })).toBeVisible({ timeout: 10000 });
    await page.locator("article", { hasText: courseTitle }).getByRole("button", { name: "Enroll" }).click();
  };

  // enrollAction redirects to /my-learning on success. A click that beats React hydration
  // falls back to a native form submit that just reloads /courses instead, so waitForURL
  // times out in that case — retry once now that hydration has settled.
  await searchAndEnroll();
  try {
    await page.waitForURL("**/my-learning", { timeout: 8000 });
  } catch {
    await searchAndEnroll();
    await page.waitForURL("**/my-learning");
  }
}

test("student can mark a notification read and delete it", async ({ page }) => {
  test.setTimeout(60000);

  await enrollToTriggerNotification(page);

  await page.goto("/notifications");
  await expect(page.getByRole("heading", { name: "Updates and reminders" })).toBeVisible();
  const firstNotification = page.getByRole("button", { name: "Delete" }).first().locator("..").locator("..");
  await expect(firstNotification).toBeVisible();

  const markReadBtn = firstNotification.getByRole("button", { name: "Mark as read" });
  if (await markReadBtn.count()) {
    await markReadBtn.click();
    await expect(firstNotification.getByText("Read")).toBeVisible({ timeout: 10000 });
  }

  await firstNotification.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("All caught up")).toBeVisible({ timeout: 10000 });
});

test("student can mark all read and clear all notifications", async ({ page }) => {
  test.setTimeout(60000);

  await enrollToTriggerNotification(page);

  await page.goto("/notifications");
  await expect(page.getByRole("heading", { name: "Updates and reminders" })).toBeVisible();
  await page.getByRole("button", { name: "Mark all read" }).click();
  await expect(page.getByText("Read").first()).toBeVisible({ timeout: 10000 });

  await page.getByRole("button", { name: "Clear all" }).click();
  await expect(page.getByText("All caught up")).toBeVisible({ timeout: 10000 });
});
