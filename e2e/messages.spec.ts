import { test, expect } from "@playwright/test";
import { registerViaUi, uniqueEmail, loginAs } from "./helpers";

test.describe("Messaging E2E tests", () => {
  test("student can see an empty message state when no conversations exist", async ({ page }) => {
    await registerViaUi(page, { name: "No Messages Student", email: uniqueEmail("no_msg_student"), role: "student" });
    await page.goto("/messages");
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("No messages yet")).toBeVisible();
    await expect(page.getByText("Conversations appear after you enroll in a course")).toBeVisible();
  });

  test("student can send a direct message in an existing conversation", async ({ page }) => {
    await loginAs(page, "student@skillboost.test", "Password123!");
    await page.goto("/messages");
    await page.waitForLoadState("networkidle");

    // Click on Aarav Mentor's conversation
    await page.getByRole("link", { name: /aarav mentor/i }).first().click();
    await page.waitForLoadState("networkidle");

    // Send a message
    const msgText = `Hello Aarav, this is an automated message at ${Date.now()}`;
    await page.locator('input[placeholder="Type a message..."]').fill(msgText);
    await page.getByRole("button", { name: "Send" }).click();
    await page.waitForLoadState("networkidle");

    // Verify it rendered
    await expect(page.getByText(msgText)).toBeVisible();
  });

  test("tutor can view student messages and reply", async ({ page }) => {
    // Student sends a message first
    await loginAs(page, "student@skillboost.test", "Password123!");
    await page.goto("/messages");
    await page.waitForLoadState("networkidle");
    await page.getByRole("link", { name: /aarav mentor/i }).first().click();
    await page.waitForLoadState("networkidle");

    const studentMsg = `Student question ${Date.now()}`;
    await page.locator('input[placeholder="Type a message..."]').fill(studentMsg);
    await page.getByRole("button", { name: "Send" }).click();
    await page.waitForLoadState("networkidle");

    // Tutor logs in to reply
    await loginAs(page, "tutor@skillboost.test", "Password123!");
    await page.goto("/messages");
    await page.waitForLoadState("networkidle");

    // Click Demo Student's conversation
    await page.getByRole("link", { name: /demo student/i }).first().click();
    await page.waitForLoadState("networkidle");

    // Verify student's message is visible
    await expect(page.getByText(studentMsg)).toBeVisible();

    // Reply to student
    const tutorReply = `Tutor reply at ${Date.now()}`;
    await page.locator('input[placeholder="Type a message..."]').fill(tutorReply);
    await page.getByRole("button", { name: "Send" }).click();
    await page.waitForLoadState("networkidle");

    await expect(page.getByText(tutorReply)).toBeVisible();
  });
});
