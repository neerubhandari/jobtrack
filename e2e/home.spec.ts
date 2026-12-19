import { expect, test } from "@playwright/test";

test("the homepage buttons lead to sign up, the demo and log in", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "View Demo" }).click();
  await expect(page).toHaveURL(/#demo$/);
  await expect(page.getByRole("table")).toBeInViewport();

  await page.getByRole("link", { name: "Get Started" }).click();
  await expect(page).toHaveURL(/\/signup$/);

  await page.goto("/");
  await page.getByRole("link", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/login$/);
});
