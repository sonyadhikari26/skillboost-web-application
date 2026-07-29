import { Page, expect } from "@playwright/test";

const BACKEND_URL =
  process.env.BACKEND_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://127.0.0.1:5000";
const APP_URL = process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3000";
const AUTH_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export async function loginAs(page: Page, email: string, password: string) {
  await page.context().clearCookies();
  const loginResponse = await page.request.post(`${BACKEND_URL}/api/v1/auth/login`, {
    data: { email, password },
  });
  expect(loginResponse.ok()).toBeTruthy();

  const body = await loginResponse.json();
  await setAuthCookies(page, body.data.token, body.data.user);
  await page.goto("/dashboard", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveURL(/\/dashboard/);
}

export function uniqueEmail(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1e6)}@example.com`;
}

export async function registerViaUi(
  page: Page,
  opts: { name: string; email: string; password?: string; role: "student" | "tutor" }
) {
  const password = opts.password ?? "Password123!";
  await page.context().clearCookies();

  const registerResponse = await page.request.post(`${BACKEND_URL}/api/v1/auth/register`, {
    data: {
      name: opts.name,
      email: opts.email,
      password,
      confirmPassword: password,
      role: opts.role,
    },
  });
  expect(registerResponse.ok()).toBeTruthy();

  await loginAs(page, opts.email, password);
}

async function setAuthCookies(page: Page, token: string, user: Record<string, unknown>) {
  const expires = Math.floor(Date.now() / 1000) + AUTH_COOKIE_MAX_AGE_SECONDS;

  await page.context().addCookies([
    {
      name: "auth_token",
      value: token,
      url: APP_URL,
      httpOnly: true,
      sameSite: "Lax",
      secure: false,
      expires,
    },
    {
      name: "user_data",
      value: JSON.stringify(user),
      url: APP_URL,
      httpOnly: true,
      sameSite: "Lax",
      secure: false,
      expires,
    },
  ]);
}

export async function expectNoPageErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (res) => {
    if (res.status() >= 500) errors.push(`HTTP ${res.status()} ${res.url()}`);
  });
  return () => expect(errors, `Unexpected page errors: ${errors.join(", ")}`).toHaveLength(0);
}
