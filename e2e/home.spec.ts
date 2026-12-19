import { expect, test } from "@playwright/test";

test("the homepage buttons lead to sign up and log in", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Get Started" }).click();
  await expect(page).toHaveURL(/\/signup$/);

  await page.goto("/");
  await page.getByRole("link", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test("the header moves between home, log in and sign up", async ({ page }) => {
  await page.goto("/login");
  const nav = page.getByRole("navigation", { name: "Main" });

  await nav.getByRole("link", { name: "Sign up" }).click();
  await expect(page).toHaveURL(/\/signup$/);
  await nav.getByRole("link", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await nav.getByRole("link", { name: "Home" }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto("/signup");
  await page.getByRole("link", { name: "JobTrack", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
});
