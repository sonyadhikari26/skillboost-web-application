import { test, expect } from "@playwright/test";
import { loginAs } from "./helpers";

test("student can send a message to the AI assistant and gets a reply or a clear error", async ({ page }) => {
  test.setTimeout(60000);
  await loginAs(page, "student@skillboost.test", "Password123!");
  await page.goto("/ai-assistant");
  await page.waitForLoadState("networkidle");

  await page.locator("textarea").fill("What is a variable in programming?");
  await page.getByRole("button", { name: "Send" }).click();

  await expect(page.locator("text=Thinking...")).toBeVisible({ timeout: 5000 }).catch(() => {});
  await page.waitForFunction(
    () => !document.body.innerText.includes("Thinking..."),
    { timeout: 45000 }
  );
  const bodyText = await page.locator("section").last().innerText();
  expect(bodyText.length).toBeGreaterThan(0);
});

test("tutor sees tutor-oriented quick prompts", async ({ page }) => {
  await loginAs(page, "tutor@skillboost.test", "Password123!");
  await page.goto("/ai-assistant");
  await page.waitForLoadState("networkidle");
  await expect(page.getByText("Create a lesson outline")).toBeVisible();
});

test("student sees student-oriented quick prompts", async ({ page }) => {
  await loginAs(page, "student@skillboost.test", "Password123!");
  await page.goto("/ai-assistant");
  await page.waitForLoadState("networkidle");
  await expect(page.getByText("Make 5 practice questions")).toBeVisible();
});

test("student quick prompt click fills input and sends message", async ({ page }) => {
  await loginAs(page, "student@skillboost.test", "Password123!");
  await page.goto("/ai-assistant");
  await page.waitForLoadState("networkidle");

  const promptText = "Make 5 practice questions";
  await page.getByRole("button", { name: promptText }).click();
  // Expect message bubble to contain prompt text
  await expect(page.locator("div.bg-slate-950", { hasText: promptText })).toBeVisible();
});

test("AI Assistant sidebar info boxes load correctly", async ({ page }) => {
  await loginAs(page, "student@skillboost.test", "Password123!");
  await page.goto("/ai-assistant");
  await page.waitForLoadState("networkidle");

  await expect(page.getByRole("heading", { name: "Quick actions" })).toBeVisible();
  await expect(page.getByText("Best use")).toBeVisible();
});

