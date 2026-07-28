import { Page, expect } from "@playwright/test";

export async function loginAs(page: Page, email: string, password: string) {
  // Same reasoning as registerViaUi: proxy.ts redirects an authenticated session away
  // from /login, so switching personas mid-test needs a clean slate first.
  await page.context().clearCookies();
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await page.fill("input[name=email]", email);
  await page.fill("input[name=password]", password);
  await page.click("button[type=submit]");
  await page.waitForURL("**/dashboard");
}

export function uniqueEmail(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1e6)}@example.com`;
}

export async function registerViaUi(
  page: Page,
  opts: { name: string; email: string; password?: string; role: "student" | "tutor" }
) {
  const password = opts.password ?? "Password123!";
  // The app's middleware (proxy.ts) redirects an already-authenticated session away from
  // /register back to /dashboard, so switching personas mid-test requires a clean slate.
  await page.context().clearCookies();
  await page.goto("/register");
  await page.waitForLoadState("networkidle");
  await page.locator('input[type="text"]').fill(opts.name);
  await page.locator('input[type="email"]').fill(opts.email);
  await page.locator('input[type="password"]').nth(0).fill(password);
  await page.locator('input[type="password"]').nth(1).fill(password);
  await page.getByRole("button", { name: opts.role === "tutor" ? "Tutor" : "Student" }).click();
  await page.getByRole("button", { name: "Sign Up" }).click();
  await page.waitForURL("**/login");
  await loginAs(page, opts.email, password);
}

export async function expectNoPageErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (res) => {
    if (res.status() >= 500) errors.push(`HTTP ${res.status()} ${res.url()}`);
  });
  return () => expect(errors, `Unexpected page errors: ${errors.join(", ")}`).toHaveLength(0);
}
