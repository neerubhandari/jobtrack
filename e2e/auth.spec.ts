import { expect, test } from "@playwright/test";

import { logOut, signUp, submitAuthForm } from "./helpers";

test("a logged-out visitor is sent from the dashboard to login", async ({
  page,
}) => {
  await page.goto("/dashboard");

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
});

test("a new user can sign up, log out and log in again", async ({ page }) => {
  const user = await signUp(page);
  await logOut(page);

  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);

  await submitAuthForm(page, "Log in", user);
  await expect(page.getByText(`Signed in as ${user.email}`)).toBeVisible();
});

test("a wrong password shows an error", async ({ page }) => {
  const user = await signUp(page);
  await logOut(page);

  await submitAuthForm(page, "Log in", { ...user, password: "wrong-password" });

  // Next.js has its own empty alert for announcing page changes.
  await expect(
    page.getByRole("alert").filter({ hasText: "Invalid login credentials" }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
});
