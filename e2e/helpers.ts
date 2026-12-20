import { randomUUID } from "node:crypto";

import { expect, type Page } from "@playwright/test";

// Next.js keeps the previous page in the DOM, hidden. Role locators skip hidden
// elements. Password and date inputs have no role, so filter those by hand.
export function field(page: Page, label: string) {
  return page.getByLabel(label, { exact: true }).filter({ visible: true });
}

export function newUser() {
  return { email: `e2e-${randomUUID()}@example.com`, password: "e2e-password" };
}

type User = ReturnType<typeof newUser>;

export async function submitAuthForm(
  page: Page,
  button: "Sign up" | "Log in",
  { email, password }: User,
) {
  await field(page, "Email").fill(email);
  await field(page, "Password").fill(password);
  await page.getByRole("button", { name: button }).click();
}

export async function signUp(page: Page) {
  const user = newUser();
  await page.goto("/signup");
  await submitAuthForm(page, "Sign up", user);
  await expect(page.getByText(`Signed in as ${user.email}`)).toBeVisible();
  return user;
}

export async function logOut(page: Page) {
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login$/);
}

export async function openApplications(page: Page) {
  await page.getByRole("link", { name: "Job Applications" }).click();
  await expect(page).toHaveURL(/\/dashboard\/applications$/);
}

export async function addApplication(
  page: Page,
  company: string,
  role: string,
) {
  await page.getByRole("link", { name: "Add application" }).click();
  await field(page, "Company").fill(company);
  await field(page, "Job title").fill(role);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("row", { name: company })).toBeVisible();
}
