import { expect, test } from "@playwright/test";

test("landing page loads", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /home workouts that fit real life/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /start your first workout/i })).toBeVisible();
});

test("sign-in form validation works", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page.getByText(/enter a valid email address/i)).toBeVisible();
  await expect(page.getByText(/enter your password/i)).toBeVisible();
});

test("protected app routes redirect unauthenticated users", async ({ page }) => {
  await page.goto("/app");
  await expect(page.getByText(/supabase is not configured/i).or(page.getByRole("heading", { name: /welcome back/i }))).toBeVisible();
});

test("unauthenticated users cannot view a protected workout session route", async ({ page }) => {
  await page.goto("/app/workout/00000000-0000-4000-8000-000000000001");
  await expect(page.getByRole("heading", { name: /guided workout/i })).not.toBeVisible();
  await expect(page.getByText(/supabase is not configured/i).or(page.getByRole("heading", { name: /welcome back/i }))).toBeVisible();
});

test("onboarding route redirects unauthenticated users before showing private form", async ({ page }) => {
  await page.goto("/app/onboarding");
  await expect(page.getByText(/supabase is not configured/i).or(page.getByRole("heading", { name: /welcome back/i }))).toBeVisible();
});

test("prefers-reduced-motion is available for static-first pages", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /home workouts that fit real life/i })).toBeVisible();
});
